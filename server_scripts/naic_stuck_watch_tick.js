// naic_stuck_watch_tick.js — 卡住的表：伤害债务 + 时停（tick freeze）
// 债务：不随摘除/重登作废，服务端每秒扣一次，三次扣完；创造与假死期间暂停；死亡作废。
// 时停：onActivate 写 naicStopAt（毫秒），3 秒后解冻。
// 时间戳统一用 Date.now()（1.3.7 起有 ctx.gameTime()，后续可迁）；函数内部一律 var。

(function () {

  const DEBT_INTERVAL_MS = 1000
  const DEBT_STEPS = 3
  const STOP_MS = 3000
  // 时间戳脏数据（时钟跳变、旧版本单位）时最多冻结 10 秒，绝不让 NaN 进 Timer
  const STOP_MAX_MS = 10000

  // 这个 KubeJS 里 persistentData 读不存在的键返回 undefined（不是 0），
  // 所以「有没有值」一律用 !(x > 0) 判断，不能用 x === 0 / x <= 0。
  function posMs(v) {
    if (v === null || v === undefined) return 0
    var n = Number(v)
    if (!(n > 0) || n !== n) return 0
    return n
  }

  var throttle = 0
  let frozenUntil = 0
  let casterId = null
  // 看门狗：冻结后即使 Timer 失败，也由它兜底解冻
  var serverRef = null
  var frozenAt = 0
  var watchdogStarted = false
  var dogTimer = null

  const $Timer = Java.loadClass('java.util.Timer')
  const $TimerTask = Java.loadClass('java.util.TimerTask')
  const $Component = Java.loadClass('net.minecraft.network.chat.Component')
  const $MobEffectInstance = Java.loadClass('net.minecraft.world.effect.MobEffectInstance')
  const $MobEffects = Java.loadClass('net.minecraft.world.effect.MobEffects')
  const $SoundEvents = Java.loadClass('net.minecraft.sounds.SoundEvents')
  const $SoundSource = Java.loadClass('net.minecraft.sounds.SoundSource')
  const $Registries = Java.loadClass('net.minecraft.core.registries.Registries')
  const $ResourceKey = Java.loadClass('net.minecraft.resources.ResourceKey')
  const $Identifier = Java.loadClass('net.minecraft.resources.Identifier')
  // 26.1.2 的 withPermission 要 PermissionSet，不是整数等级
  const $PermLevels = Java.loadClass('net.minecraft.server.permissions.LevelBasedPermissionSet')
  const DOOM_TYPE = $ResourceKey.create($Registries.DAMAGE_TYPE, $Identifier.parse('naic:clock_stop'))

  function listPlayers(srv) {
    var arr = srv.players
    var isJava = arr.size !== undefined
    return { arr: arr, isJava: isJava, len: isJava ? arr.size() : arr.length }
  }

  function getPlayer(srv, uuid) {
    if (!uuid) return null
    var info = listPlayers(srv)
    var i
    var pl
    for (i = 0; i < info.len; i++) {
      pl = info.isJava ? info.arr.get(i) : info.arr[i]
      if (String(pl.uuid) === uuid) return pl
    }
    return null
  }

  function setFrozen(srv, on) {
    try {
      srv.tickRateManager().setFrozen(on)
    } catch (e) {
      console.warn('[naic] 切换 tick 冻结失败：' + e)
    }
  }

  // 这个版本里 displayClientMessage(c, true) 不显示，动作栏要走 sendOverlayMessage
  function bar(p, text) {
    if (!p) return
    try {
      p.sendOverlayMessage($Component.literal(text))
    } catch (e) {
      console.warn('[naic-watch] 动作栏失败: ' + e)
    }
  }

  // 服务端对象只能在主线程碰：Timer 线程里一律用 srv.execute 切回去
  const $Runnable = Java.loadClass('java.lang.Runnable')
  function onServer(srv, fn) {
    try {
      srv.execute(new JavaAdapter($Runnable, { run: fn }))
    } catch (e) {
      console.warn('[naic-watch] 切回主线程失败：' + e)
    }
  }
  function scheduleThaw(srv, ms) {
    var stay = posMs(ms)
    if (stay === 0) stay = 500
    try {
      var timer = new $Timer(true)
      var task = new JavaAdapter($TimerTask, {
        run: function () {
          onServer(srv, function () { try { srv.tickRateManager().setFrozen(false) } catch (e) {} })
          try { timer.cancel() } catch (e2) {}
        }
      })
      timer.schedule(task, stay + 500)
    } catch (e) {
      console.warn('[naic] 定时解冻不可用，交给看门狗：' + e)
    }
  }

  // 看门狗：每秒检查一次。冻结超过上限 + 5 秒仍在冻结，就强制解冻。
  function startWatchdog() {
    if (watchdogStarted) return
    watchdogStarted = true
    try {
      dogTimer = new $Timer(true)
      var task = new JavaAdapter($TimerTask, {
        run: function () {
          try {
            var srv = serverRef
            if (!srv) return
            if (!srv.tickRateManager().isFrozen()) return
            var now = Date.now()
            if (frozenAt > 0 && now - frozenAt > STOP_MAX_MS + 5000) {
              onServer(srv, function () {
                try { srv.tickRateManager().setFrozen(false) } catch (e) {}
                frozenUntil = 0
                frozenAt = 0
                casterId = null
                console.warn('[naic-watch] 冻结超时，看门狗强制解冻')
              })
            }
          } catch (e) {}
        }
      })
      dogTimer.schedule(task, 1000, 1000)
      console.info('[naic-watch] 看门狗已启动')
    } catch (e) {
      console.warn('[naic-watch] 看门狗启动失败：' + e)
    }
  }


  function isFeigning(p) {
    var mark = p.persistentData.getLong('naicFeignUntil').orElse(0)
    if (mark > 0 && mark > Date.now()) return true
    try {
      return p.hasEffect($MobEffects.BLINDNESS) && p.getHealth() <= 1.5
    } catch (e) {
      return false
    }
  }

  // 死亡结算：债务作废、借来的时间作废。
  // 挡灾与主动技能的冷却**不归零**——否则「开技能无伤打 boss → 故意死 → 冷却清空」
  // 可以无限循环，把 4:11 的代价完全架空。
  function clearOnDeath(pl) {
    if (!pl.isDeadOrDying()) return
    pl.persistentData.putFloat('stuckWatchPool', 0)
    pl.persistentData.putLong('stuckWatchDoomAt', 0)
    clearFastFlag(pl)
    pl.persistentData.putFloat('naicBellPool', 0)
    pl.persistentData.putInt('naicBellStep', 0)

    // 技能窗口在死亡瞬间结束：否则死后还会继续发无敌/隐身/发光。
    // 但冷却不白给——从死亡时刻重新计 4:11，避免「开技能→故意死→冷却清空」的循环。
    // 只在「技能还在持续」时截断；已经进入冷却阶段的不要平白延长
    var ready0 = pl.persistentData.getLong('stuckWatchSkillReady').orElse(0)
    if (ready0 > Date.now() + SKILL_CD_MS) {
      pl.persistentData.putLong('stuckWatchSkillReady', Date.now() + SKILL_CD_MS)
    }
  }

  // 借来的 4:11：到点就死，天塌了也得死
  var doomSec = {}

  function tickSound(pl, vol) {
    try {
      pl.level.playSound(null, pl.x, pl.y, pl.z, $SoundEvents.NOTE_BLOCK_HAT.value(), $SoundSource.PLAYERS, vol, 1.7)
    } catch (e) {}
  }

  // 通用音效：sound 为 SoundEvent，可带音量与音调
  function sfx(pl, sound, vol, pitch) {
    try {
      pl.level.playSound(null, pl.x, pl.y, pl.z, sound, $SoundSource.PLAYERS, vol, pitch)
    } catch (e) {}
  }

  // 每人上次播放时间（相位滴答 / 心跳）
  var lastTickAt = {}
  var lastBeatAt = {}

  const SKILL_MS = 251000
  const SKILL_CD_MS = 251000
  const INVUL_ID = 'anvilcraft:invulnerable'
  var phaseState = {}
  var doomHalf = {}

  const $BuiltIn = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries')

  // 优先直接 addEffect（不经过命令解析器）；第三方效果拿不到就退回命令
  function giveEffect(pl, id, ticks, amp) {
    try {
      var eff = $BuiltIn.MOB_EFFECT.getValue($Identifier.parse(id))
      if (!eff) throw new Error('unknown effect')
      var holder = $BuiltIn.MOB_EFFECT.wrapAsHolder(eff)
      pl.addEffect(new $MobEffectInstance(holder, ticks, amp, false, false, false))
    } catch (e) {
      try { runCmd(pl, 'effect give @s ' + id + ' ' + Math.ceil(ticks / 20) + ' ' + amp + ' true') } catch (e2) {}
    }
  }

  function runCmd(pl, cmd) {
    try {
      var src = pl.createCommandSourceStack().withSuppressedOutput()
      // 提权：非 OP 玩家也能执行兜底命令；拿不到就用原始命令源
      try { src = src.withPermission($PermLevels.GAMEMASTER) } catch (e0) {}
      return pl.server.commands.performPrefixedCommand(src, cmd)
    } catch (e) {
      console.warn('[naic-watch] 命令失败 ' + cmd + ' : ' + e)
      return -1
    }
  }

  // 技能窗口：每 10 秒前 5 秒无敌 + 隐身，其余发光
  // 只在标记为 true 时才落盘，避免每 5 tick 对所有人反复写 NBT
  function clearFastFlag(pl) {
    try {
      if (pl.persistentData.getBoolean('naicWatchFast').orElse(false)) {
        pl.persistentData.putBoolean('naicWatchFast', false)
      }
    } catch (e0) {}
  }

  function checkSkillPhase(pl) {
    var id = String(pl.uuid)
    // 已经摘掉怀表就不要再发相位效果（否则摘了还能吃满 4:11 的无敌）
    var on = pl.persistentData.getLong('naicWatchOn').orElse(0)
    if (!(on > 0) || Date.now() - on > 3000) { phaseState[id] = -1; clearFastFlag(pl); return }
    var ready = pl.persistentData.getLong('stuckWatchSkillReady').orElse(0)
    if (!(ready > 0)) { phaseState[id] = -1; clearFastFlag(pl); return }
    var start = ready - SKILL_MS - SKILL_CD_MS
    var now = Date.now()
    if (now < start || now >= start + SKILL_MS) { phaseState[id] = -1; clearFastFlag(pl); return }

    var side = ((now - start) % 10000) < 4950 ? 0 : 1

    // 相位内滴答：静止期 1 秒一次低音；流过期 0.5 秒一次高音
    // 技能窗口前 3 秒统一慢速，之后再按相位分快慢（渐入，不突兀）
    var wantGap = (now - start) < 3000 ? 1000 : (side === 0 ? 1000 : 500)
    var last = lastTickAt[id] || 0
    if (now - last >= wantGap) {
      lastTickAt[id] = now
      if (side === 0) {
        sfx(pl, $SoundEvents.NOTE_BLOCK_BASS.value(), 0.35, 0.6)
      } else {
        sfx(pl, $SoundEvents.NOTE_BLOCK_HAT.value(), 0.3, 1.9)
      }
    }

    if (phaseState[id] === side) return
    phaseState[id] = side
    // 切换瞬间的分界音：静止低沉、流过清脆
    if (side === 0) {
      sfx(pl, $SoundEvents.NOTE_BLOCK_BELL.value(), 0.6, 0.7)
    } else {
      sfx(pl, $SoundEvents.NOTE_BLOCK_BELL.value(), 0.5, 1.4)
    }
    if (side === 0) {
      // 时间对自己静止：无敌 + 隐身，但几乎动不了
      // 相位每 4.95 秒切换一次，效果给 96 tick（4.8 秒），比相位短一点，避免跨相残留
      giveEffect(pl, INVUL_ID, 96, 0)
      try { pl.addEffect(new $MobEffectInstance($MobEffects.INVISIBILITY, 96, 0, false, false, false)) } catch (e6) {}
      try { pl.addEffect(new $MobEffectInstance($MobEffects.SLOWNESS, 96, 3, false, true, true)) } catch (e8) {}
      try { pl.persistentData.putBoolean('naicWatchFast', false) } catch (e9) {}
    } else {
      // 时间快速流过：能行动，但挨的伤进池子翻倍
      try { pl.addEffect(new $MobEffectInstance($MobEffects.GLOWING, 96, 0, false, false, false)) } catch (e7) {}
      try { pl.addEffect(new $MobEffectInstance($MobEffects.SPEED, 96, 1, false, true, true)) } catch (eA) {}
      try { pl.persistentData.putBoolean('naicWatchFast', true) } catch (eB) {}
    }
  }

  function checkDoom(pl) {
  
    var doom = pl.persistentData.getLong('stuckWatchDoomAt').orElse(0)
    if (!(doom > 0)) return
    var left = doom - Date.now()
    var id = String(pl.uuid)
    if (left > 0) {
      // 每秒走一格：动作栏倒计时 + 滴答
      var sec = Math.ceil(left / 1000)
      if (doomSec[id] !== sec) {
        doomSec[id] = sec
        var mm = Math.floor(sec / 60)
        var ss = sec % 60
        bar(pl, '滴答… ' + mm + ':' + (ss < 10 ? '0' + ss : ss))
      }
      // 倒计时音独立计时（最后 60 秒 0.5 秒一下，之后每秒一下）
      var gapMs = left <= 60000 ? 500 : 1000
      var total = SKILL_MS
      var prog = 1 - Math.max(0, left) / total
      if (Date.now() - (doomHalf[id] || 0) >= gapMs) {
        doomHalf[id] = Date.now()
        sfx(pl, $SoundEvents.NOTE_BLOCK_HAT.value(), 0.25 + prog * 0.55, 1.2 + prog * 0.9)
      }
      return
    }
    doomSec[id] = 0
    pl.persistentData.putLong('stuckWatchDoomAt', 0)
    bar(pl, '指针最后停在了4分11秒')
    // 自定义伤害类型带 bypasses_invulnerability 标签，绕开怀表自己的挡灾
    try {
      pl.hurtServer(pl.level, pl.damageSources().source(DOOM_TYPE), 1000000)
    } catch (e) {
      console.warn('[naic-watch] 自定义死亡失败，退回 kill: ' + e)
      try { pl.kill(pl.level) } catch (e2) {}
    }
  }

  // 债务结算：每秒扣 剩余/剩余步数，三次扣完；扣死就结清，不循环
  // 心跳：独立检查，不依赖扣血节奏（>50% 每秒，>80% 每 0.5 秒）
  function checkHeartbeat(pl) {
    var pool = pl.persistentData.getFloat('stuckWatchPool').orElse(0)
    if (!(pool > 0.01)) return
    var maxHp = pl.getMaxHealth()
    var gap = 0
    if (pool > maxHp * 0.8) gap = 500
    else if (pool > maxHp * 0.5) gap = 1000
    if (gap <= 0) return
    var bid = String(pl.uuid)
    var now = Date.now()
    if (now - (lastBeatAt[bid] || 0) >= gap) {
      lastBeatAt[bid] = now
      sfx(pl, $SoundEvents.NOTE_BLOCK_BASEDRUM.value(), 0.5, 0.8)
    }
  }
  function settleDebt(pl) {
    // 血量被写坏（NaN）就拉回满血，否则会出现打不死
    var hp0 = pl.getHealth()
    if (!(hp0 >= 0)) {
      try { pl.setHealth(pl.getMaxHealth()) } catch (e) {}
    }

    var pool = pl.persistentData.getFloat('stuckWatchPool').orElse(0)

    // NaN 和负数都当脏数据：旧版本可能写进过 NaN，会每 tick 扣血还杀不死
    if (!(pool > 0.001)) {
      if (!(pool === pool) || pool !== 0) {
        pl.persistentData.putFloat('stuckWatchPool', 0)
        pl.persistentData.putInt('stuckWatchPoolStep', 0)
        pl.persistentData.putLong('stuckWatchPoolAt', 0)
      }
      return
    }

    if (isFeigning(pl)) return
    if (pl.isCreative()) return

    var now = Date.now()
    var at = pl.persistentData.getLong('stuckWatchPoolAt').orElse(0)

    // 旧版本用游戏 tick 写时间戳（数值远小于毫秒），或缺失/未来：重置，别每 tick 扣
    if (!(at > 1000000000000) || at > now + 10000 || now - at > 600000) {
      pl.persistentData.putLong('stuckWatchPoolAt', now)
      return
    }
    if (now - at < DEBT_INTERVAL_MS) return

    var step = pl.persistentData.getInt('stuckWatchPoolStep').orElse(0)
    if (!(step >= 1) || !(step <= 100)) step = DEBT_STEPS

    var drain = pool / step
    var newHp = pl.getHealth() - drain

    if (newHp <= 0) {
      pl.persistentData.putFloat('stuckWatchPool', 0)
      pl.persistentData.putInt('stuckWatchPoolStep', 0)
      // 债务结算的致死是刻意的：欠下的账不能被免死饰品或图腾赖掉
      try {
        pl.kill(pl.level)
      } catch (e) {
        try { pl.hurtServer(pl.level, pl.damageSources().fellOutOfWorld(), 1000000) } catch (e2) {}
      }
      return
    }

    pl.setHealth(newHp)
    var left = pool - drain
    pl.persistentData.putFloat('stuckWatchPool', left < 0.001 ? 0 : left)


    pl.persistentData.putInt('stuckWatchPoolStep', step - 1)
    pl.persistentData.putLong('stuckWatchPoolAt', now)
  }

  // 缚时之钟（一阶）的延迟伤害结算：放在全局 tick 里，
  // 这样摘掉钟也照样还账，不能被「摘下躲债」
  function settleBellDebt(pl) {
    if (isFeigning(pl)) return
    var pool = pl.persistentData.getFloat('naicBellPool').orElse(0)
    if (!(pool > 0.01)) return
    if (pl.isCreative()) return

    var at = pl.persistentData.getLong('naicBellAt').orElse(0)
    var now = Date.now()
    if (!(at > 0)) { pl.persistentData.putLong('naicBellAt', now); return }
    if (now - at < 900) return

    var step = pl.persistentData.getInt('naicBellStep').orElse(0)
    if (!(step >= 1) || step > 100) step = 2

    var drain = pool / step
    var newHp = pl.getHealth() - drain
    if (newHp <= 0) {
      pl.persistentData.putFloat('naicBellPool', 0)
      pl.persistentData.putInt('naicBellStep', 0)
      try { pl.hurtServer(pl.level, pl.damageSources().magic(), pl.getMaxHealth() * 2 + 100) } catch (e) {}
      return
    }
    pl.setHealth(newHp)
    var left = pool - drain
    pl.persistentData.putFloat('naicBellPool', left < 0.01 ? 0 : left)
    pl.persistentData.putInt('naicBellStep', step - 1)
    pl.persistentData.putLong('naicBellAt', now)
  }
  ServerEvents.tick(event => {
    // 上游规范：tick 轮询要限频。5 tick 一次，债务本就按真实时间结算，时停最多晚 0.25 秒
    throttle = throttle + 1
    if (throttle % 5 !== 0) return
    var srv = event.server
    var info = listPlayers(srv)
    var i
    var pl
    var at
    var stayMs
    var m

    for (i = 0; i < info.len; i++) {
      pl = info.isJava ? info.arr.get(i) : info.arr[i]
      clearOnDeath(pl)
      checkDoom(pl)
      checkSkillPhase(pl)
      settleDebt(pl)
      settleBellDebt(pl)
      checkHeartbeat(pl)
    }

    // 0 / undefined / NaN 都当「没有冻结」；用 ===0 会把 NaN 当成正在冻结，永远解不开
    if (!(frozenUntil > 0)) {
      for (i = 0; i < info.len; i++) {
        pl = info.isJava ? info.arr.get(i) : info.arr[i]
        at = posMs(pl.persistentData.getLong('naicStopAt').orElse(0))
        if (at === 0) continue

        stayMs = at - Date.now()
        pl.persistentData.putLong('naicStopAt', 0)
        // 重登后可能读到上一局的旧时间戳：已经过去就不冻结，直接清掉
        if (!(stayMs > 0)) continue
        if (stayMs > STOP_MAX_MS) stayMs = STOP_MS
        casterId = String(pl.uuid)

        frozenUntil = Date.now() + stayMs
        frozenAt = Date.now()
        serverRef = srv


        setFrozen(srv, true)
        scheduleThaw(srv, stayMs)
        bar(pl, '时间慢慢变慢了')
        // 同一 5 tick 窗口内只处理一个触发者，避免重复冻结覆盖 casterId
        break

      }
      return
    }

    if (!(Date.now() < frozenUntil)) {
      setFrozen(srv, false)
      bar(getPlayer(srv, casterId), '时间重新流动')
      frozenUntil = 0
      frozenAt = 0
      casterId = null
    }
  })

  ServerEvents.loaded(event => {
    serverRef = event.server
    startWatchdog()
    setFrozen(event.server, false)
    frozenUntil = 0
    casterId = null
  })

  ServerEvents.unloaded(event => {
    try {
      event.server.tickRateManager().setFrozen(false)
    } catch (e) {}
    try { if (dogTimer) dogTimer.cancel() } catch (e2) {}
    dogTimer = null
    watchdogStarted = false
    frozenUntil = 0
    frozenAt = 0
    casterId = null
  })

})()
