// D&D 主题饰品（tt:）— 物品注册（10 件饰品 + 1 个封装匣）
// 所有运行时逻辑与状态托管在 startup_scripts/tt_dnd_core.js 的 global.ttDnd，
// 回调内均按需读取 global.ttDnd，不依赖启动脚本文件名加载顺序。
(function () {
  var Component = Java.loadClass('net.minecraft.network.chat.Component')

  var SHIFT_TITLE = Component.literal('详细说明').withColor(0xD8DEE9)
  var COLOR_LORE = 0x9AA5B1
  var COLOR_HEAD = 0xE5E9F0
  var COLOR_INFO = 0xC8D3E0
  var COLOR_GOOD = 0x7AE582
  var COLOR_WARN = 0xFBBF24
  var COLOR_BAD = 0xF87171
  var COLOR_GOLD = 0xFFE6A0
  var COLOR_CYAN = 0x45E3FF
  var COLOR_CRIMSON = 0xEF4444
  var COLOR_ARCANE = 0xD8B4FE

  function styled(text, color, italic) {
    var comp = Component.literal(text).withColor(color)
    return comp.setStyle(comp.getStyle().withItalic(italic === true))
  }

  function lore(text) {
    return styled(text, COLOR_LORE, true)
  }

  function detail(color, label, text) {
    return styled('[' + label + '] ', color, false)
      .append(styled(text, COLOR_INFO, false))
  }

  function api() {
    if (typeof ttDnd !== 'undefined' && ttDnd) return ttDnd
    if (typeof global !== 'undefined' && global) {
      if (global.ttDnd) return global.ttDnd
      if (typeof global.get === 'function') return global.get('ttDnd')
    }
    return null
  }

  function clientState() {
    var a = api()
    return a ? a.getClientState() : null
  }

  function clientRemTicks(st, key, player) {
    if (!st || !player || !player.level) return 0
    var base = st[key] || 0
    if (base <= 0) return 0
    var elapsed = player.level.getLevelData().getGameTime() - (st.recvTick || 0)
    if (elapsed < 0) elapsed = 0
    return Math.max(0, base - elapsed)
  }

  function fmtSec(ticks) {
    return (ticks / 20.0).toFixed(1) + ' 秒'
  }

  function fmtMinSec(ticks) {
    var total = Math.ceil(ticks / 20.0)
    var m = Math.floor(total / 60)
    var s = total % 60
    if (m <= 0) return s + ' 秒'
    return m + ' 分 ' + (s < 10 ? '0' : '') + s + ' 秒'
  }

  function wornHint(ctx, color) {
    if (ctx.equipped()) {
      ctx.line(styled('状态：已佩戴生效（同款仅生效 1 件）', color || COLOR_GOOD, false))
    }
  }

  StartupEvents.registry('item', event => {
    // 01. 预兆棱骰（纯被动）
    event.create('tt:portent_die', 'kubecurios:curio')
      .slot('charm')
      .rarity('uncommon')
      .displayName('预兆棱骰')
      .texture('tt:item/portent_die')
      .hideAttribute()
      .hudDisplay()
      .slotBadge(ctx => {
        if (!ctx.equipped()) return null
        var st = clientState()
        if (!st || !st.portentBadge) return null
        return clientRemTicks(st, 'portentRem', ctx.player()) > 0 ? st.portentBadge : null
      }, 0xFFE6A0)
      .slotBar(ctx => {
        if (!ctx.equipped()) return -1
        var st = clientState()
        if (!st || !st.portentBadge) return -1
        var rem = clientRemTicks(st, 'portentRem', ctx.player())
        return rem > 0 ? rem / 24000.0 : -1
      }, 0x7AA2F7)
      .dynamicTooltip(ctx => {
        var st = clientState()
        var rem = st ? clientRemTicks(st, 'portentRem', ctx.player()) : 0
        if (st && st.portentName && rem > 0) {
          ctx.line(styled('今日预兆：' + st.portentName + '（' + st.portentRoll + ' 点）', st.portentColor || COLOR_GOLD, false))
          ctx.line(styled(st.portentDesc + (ctx.equipped() ? '' : '（未戴暂停）'), COLOR_INFO, false))
          ctx.line(styled('剩余：' + fmtMinSec(rem), COLOR_LORE, false))
        } else {
          ctx.line(styled('在主世界床上躺 3 秒，抽取今日增益', COLOR_INFO, false))
        }
      })
      .holdDynamicTooltip('shift', SHIFT_TITLE, ctx => {
        ctx.line(lore('睡一觉，提前看看今天的运气。'))
        ctx.blank()
        ctx.line(detail(COLOR_GOLD, '触发', '主世界躺床 3 秒掷 1d20，持续 20 分钟（每日 1 次）'))
        ctx.line(detail(COLOR_BAD, '1 狂澜', '攻击 +15%，受伤 +15%'))
        ctx.line(detail(COLOR_CYAN, '2–6 壁垒', '受伤 -10%，攻击 -5%'))
        ctx.line(detail(COLOR_CRIMSON, '7–11 锋刃', '攻击 +10%，受伤 +5%'))
        ctx.line(detail(COLOR_GOOD, '12–15 疾风', '移速 +10%'))
        ctx.line(detail(COLOR_ARCANE, '16–19 庇护', '随机一类伤害 -15%'))
        ctx.line(detail(COLOR_GOLD, '20 星辉', '攻 +8% · 减伤 +8% · 移速 +10% · 幸运 +1'))
        ctx.line(detail(COLOR_HEAD, '说明', '摘下只暂停效果，不清空点数'))
      })
      .onEquip(ctx => {
        var a = api()
        if (a) a.onPortentEquipChange(ctx.entity())
      })
      .onUnequip(ctx => {
        var a = api()
        if (a) a.onPortentEquipChange(ctx.entity())
      })
      .script('tt:portent_die')

    // 02a. 圣契双匣（封装消耗品）
    event.create('tt:warding_bond_box')
      .rarity('rare')
      .maxStackSize(16)
      .displayName('圣契双匣')
      .texture('tt:item/warding_bond_box')
      .tooltip(styled('右键打开：获得一对同号「圣契同心链」', COLOR_GOLD, false))
      .tooltip(lore('把命拴在一起的誓言。'))

    // 02b. 圣契同心链（被动双生配对）
    event.create('tt:warding_bond', 'kubecurios:curio')
      .slot('necklace')
      .rarity('rare')
      .displayName('圣契同心链')
      .texture('tt:item/warding_bond')
      .hideAttribute()
      .hudDisplay()
      .slotBadge(ctx => {
        if (!ctx.equipped()) return null
        var st = clientState()
        if (!st || !st.bondActive) return null
        var code = ctx.getString('pair_code', '')
        if (code && st.bondCode && code !== st.bondCode) return null
        return '连'
      }, 0xFFE6A0)
      .slotBar(ctx => {
        if (!ctx.equipped()) return -1
        var st = clientState()
        if (!st || !st.bondActive) return -1
        var code = ctx.getString('pair_code', '')
        if (code && st.bondCode && code !== st.bondCode) return -1
        return st.bondK > 0 ? st.bondK : -1
      }, 0xFFE6A0)
      .dynamicTooltip(ctx => {
        var code = ctx.getString('pair_code', '')
        if (code) {
          ctx.line(styled('编号：#' + code, COLOR_GOLD, false))
        } else {
          ctx.line(styled('未绑定（请打开圣契双匣获取）', COLOR_BAD, false))
        }
        var st = clientState()
        if (ctx.equipped() && st && st.bondActive && (!st.bondCode || st.bondCode === code)) {
          var k = st.bondK || 0
          ctx.line(styled('已连：' + st.bondPartner + '（' + (st.bondDist || 0).toFixed(1) + ' 格）', COLOR_GOOD, false))
          ctx.line(styled('护甲/韧性 +' + (6 * k).toFixed(1) + ' · 减伤 ' + Math.round(60 * k) + '% · 伤害 +' + Math.round(10 * k) + '%', COLOR_INFO, false))
        } else if (ctx.equipped() && st && st.bondConflict) {
          ctx.line(styled('冲突：超过 2 人戴了同号链', COLOR_BAD, false))
        } else {
          ctx.line(styled('未连接（需队友 20 格内戴同号链）', COLOR_LORE, false))
        }
      })
      .holdDynamicTooltip('shift', SHIFT_TITLE, ctx => {
        ctx.line(lore('有福同享，有伤同扛。'))
        ctx.blank()
        ctx.line(detail(COLOR_GOLD, '距离', '10 格内满额，10~20 格衰减，20 格断开'))
        ctx.line(detail(COLOR_GOOD, '满额', '护甲 +6 · 韧性 +6 · 全减伤 60% · 伤害 +10%'))
        ctx.line(detail(COLOR_WARN, '共担', '一方掉血，另一方同步掉同等血量'))
        ctx.line(detail(COLOR_BAD, '连带', '队友 20 格内死亡，受 10 穿甲伤 + 20s 虚弱'))
      })
      .onEquip(ctx => {
        var a = api()
        if (a) a.markBondsDirty()
      })
      .onUnequip(ctx => {
        var a = api()
        if (a) a.onBondUnequip(ctx.entity())
      })

    // 03. 专注护心镜（主动 + 正面 MobEffect）
    event.create('tt:concentration_amulet', 'kubecurios:curio')
      .slot('necklace')
      .rarity('rare')
      .displayName('专注护心镜')
      .texture('tt:item/concentration_amulet')
      .hideAttribute()
      .activeSkillCooldown(600)
      .slotGlow(0x45E3FF, 'ready')
      .hudDisplay()
      .slotBadge(ctx => {
        if (!ctx.equipped()) return null
        var st = clientState()
        return (st && clientRemTicks(st, 'concRem', ctx.player()) > 0) ? '专' : null
      }, 0x45E3FF)
      .slotBar(ctx => {
        var st = clientState()
        var rem = (ctx.equipped() && st) ? clientRemTicks(st, 'concRem', ctx.player()) : 0
        if (rem > 0) return rem / 600.0
        if (ctx.onCooldown()) return ctx.cooldownProgress()
        return -1
      }, 0x45E3FF)
      .dynamicTooltip(ctx => {
        var st = clientState()
        var rem = (ctx.equipped() && st) ? clientRemTicks(st, 'concRem', ctx.player()) : 0
        if (rem > 0) {
          ctx.line(styled('专注中：' + fmtSec(rem), COLOR_CYAN, false))
        } else if (ctx.onCooldown()) {
          ctx.line(styled('冷却：' + fmtMinSec(ctx.cooldownTicks()), COLOR_WARN, false))
        } else {
          ctx.line(styled('主动 [V]：30s 专注增益', COLOR_CYAN, false))
        }
      })
      .holdDynamicTooltip('shift', SHIFT_TITLE, ctx => {
        ctx.line(lore('聚精会神时很强，但挨揍容易打断。'))
        ctx.blank()
        ctx.line(detail(COLOR_CYAN, '增益', '全伤害 +25% · 距离 +0.75 · 移速 +10%（30s）'))
        ctx.line(detail(COLOR_WARN, '打断', '受伤时可能破专注（护甲韧性越高越稳）'))
        ctx.line(detail(COLOR_HEAD, '冷却', '自然结束 30s；打断/摘下/净化/死亡 180s'))
      })
      .onUnequip(ctx => {
        var a = api()
        if (a) a.onConcUnequip(ctx.entity())
      })
      .script('tt:concentration_amulet')

    // 04. 猎印徽记（主动追猎）
    event.create('tt:hunters_mark_brooch', 'kubecurios:curio')
      .slot('head')
      .rarity('uncommon')
      .displayName('猎印徽记')
      .texture('tt:item/hunters_mark_brooch')
      .hideAttribute()
      .activeSkillCooldown(600)
      .slotGlow(0xDC143C, 'ready')
      .hudDisplay()
      .slotBadge(ctx => {
        if (!ctx.equipped()) return null
        var st = clientState()
        if (!st) return null
        if (st.markName && clientRemTicks(st, 'markRem', ctx.player()) > 0) return '猎'
        if (clientRemTicks(st, 'markWinRem', ctx.player()) > 0) return '移'
        return null
      }, 0xFF6B6B)
      .slotBar(ctx => {
        var st = clientState()
        if (ctx.equipped() && st) {
          var mRem = st.markName ? clientRemTicks(st, 'markRem', ctx.player()) : 0
          if (mRem > 0) return mRem / 1200.0
          var wRem = clientRemTicks(st, 'markWinRem', ctx.player())
          if (wRem > 0) return wRem / 120.0
        }
        if (ctx.onCooldown()) return ctx.cooldownProgress()
        return -1
      }, 0xDC143C)
      .dynamicTooltip(ctx => {
        var st = clientState()
        var mRem = (ctx.equipped() && st && st.markName) ? clientRemTicks(st, 'markRem', ctx.player()) : 0
        var wRem = (ctx.equipped() && st) ? clientRemTicks(st, 'markWinRem', ctx.player()) : 0
        if (mRem > 0) {
          ctx.line(styled('猎物：' + st.markName + '（' + (st.markDist || 0).toFixed(1) + ' 格）', COLOR_CRIMSON, false))
          ctx.line(styled('剩余：' + fmtSec(mRem), COLOR_WARN, false))
        } else if (wRem > 0) {
          ctx.line(styled('免费换标：' + fmtSec(wRem), COLOR_GOOD, false))
        } else if (ctx.onCooldown()) {
          ctx.line(styled('冷却：' + fmtSec(ctx.cooldownTicks()), COLOR_WARN, false))
        } else {
          ctx.line(styled('主动 [V]：标记敌人 60s（32 格内）', COLOR_CRIMSON, false))
        }
      })
      .holdDynamicTooltip('shift', SHIFT_TITLE, ctx => {
        ctx.line(lore('盯上谁，就别放它跑了。'))
        ctx.blank()
        ctx.line(detail(COLOR_CRIMSON, '标记', '打它 +20%，打别的 -15%（不可手换）'))
        ctx.line(detail(COLOR_GOOD, '击杀', '60s 且 100 格内击杀，得 6s 免费换标'))
        ctx.line(detail(COLOR_BAD, '失败', '超时/太远/切维度/摘下：180s 虚弱'))
        ctx.line(detail(COLOR_HEAD, '冷却', '30s（死亡或目标消失不惩罚）'))
      })
      .onUnequip(ctx => {
        var a = api()
        if (a) a.onMarkUnequip(ctx.entity())
      })
      .script('tt:hunters_mark_brooch')

    // 05. 吟游之琴（主动群奶 + 生命骰）
    event.create('tt:bards_lyre', 'kubecurios:curio')
      .slot('belt')
      .rarity('uncommon')
      .displayName('吟游之琴')
      .texture('tt:item/bards_lyre')
      .hideAttribute()
      .activeSkillCooldown(200)
      .slotGlow(0x7AE582, 'ready')
      .hudDisplay()
      .slotBadge(ctx => {
        var st = clientState()
        if (!st || !st.lyreInit) return '4'
        return String(st.lyreDice)
      }, 0x7AE582)
      .slotBar(ctx => {
        if (ctx.onCooldown()) return ctx.cooldownProgress()
        var st = clientState()
        if (st && st.lyreInit && st.lyreDice < 4) {
          var rem = clientRemTicks(st, 'lyreNextRem', ctx.player())
          return Math.max(0, Math.min(1, 1.0 - rem / 3600.0))
        }
        return -1
      }, 0x7AE582)
      .dynamicTooltip(ctx => {
        var st = clientState()
        var dice = (st && st.lyreInit) ? st.lyreDice : 4
        ctx.line(styled('充能：' + dice + ' / 4', dice > 0 ? COLOR_GOOD : COLOR_BAD, false))
        if (st && st.lyreInit && dice < 4) {
          var nextRem = clientRemTicks(st, 'lyreNextRem', ctx.player())
          ctx.line(styled('下格回充：' + fmtMinSec(nextRem), COLOR_LORE, false))
        }
        if (ctx.onCooldown()) {
          ctx.line(styled('冷却：' + fmtSec(ctx.cooldownTicks()), COLOR_WARN, false))
        } else {
          ctx.line(styled('主动 [V]：消耗 1 格群奶', COLOR_GOOD, false))
        }
      })
      .holdDynamicTooltip('shift', SHIFT_TITLE, ctx => {
        ctx.line(lore('一曲提神，队友都能多撑一会儿。'))
        ctx.blank()
        ctx.line(detail(COLOR_GOOD, '治疗', '自己回 5~12 血，10 格队友回 3~8 血'))
        ctx.line(detail(COLOR_CYAN, '充能', '上限 4；每 3 分钟 +1，躺床 3 秒 +2'))
        ctx.line(detail(COLOR_HEAD, '说明', '冷却 10s；全员满血不消耗'))
      })
      .onEquip(ctx => {
        var a = api()
        if (a) a.syncForEntity(ctx.entity())
      })
      .script('tt:bards_lyre')

    // 06. 狂野魔潮戒（主动混沌矢）
    event.create('tt:wild_magic_ring', 'kubecurios:curio')
      .slot('ring')
      .rarity('uncommon')
      .displayName('狂野魔潮戒')
      .texture('tt:item/wild_magic_ring')
      .hideAttribute()
      .activeSkillCooldown(100)
      .slotGlow(0xC77DFF, 'ready')
      .hudDisplay()
      .slotBadge(ctx => {
        if (!ctx.equipped()) return null
        var st = clientState()
        if (!st || !st.ringElem) return null
        return clientRemTicks(st, 'ringElemRem', ctx.player()) > 0 ? st.ringElem : null
      }, 0xE9D5FF)
      .slotBar(ctx => {
        return ctx.onCooldown() ? ctx.cooldownProgress() : -1
      }, 0xC77DFF)
      .dynamicTooltip(ctx => {
        if (ctx.onCooldown()) {
          ctx.line(styled('冷却：' + fmtSec(ctx.cooldownTicks()), COLOR_WARN, false))
        } else {
          ctx.line(styled('主动 [V]：发射随机元素法矢', COLOR_ARCANE, false))
        }
      })
      .holdDynamicTooltip('shift', SHIFT_TITLE, ctx => {
        ctx.line(lore('谁也不知道下一发是什么属性。'))
        ctx.blank()
        ctx.line(detail(COLOR_ARCANE, '法矢', '24 格，造成 2~16 伤害并附火/霜/雷/毒'))
        ctx.line(detail(COLOR_GOLD, '弹射', '双骰同点时跳弹 8 格内敌人，最多 3 次'))
        ctx.line(detail(COLOR_WARN, '彩蛋', '5% 触发随机安全效果（不拆地形）'))
        ctx.line(detail(COLOR_HEAD, '冷却', '命中 5s，空射 2.5s'))
      })
      .script('tt:wild_magic_ring')

    // 07. 毒舌羽饰（主动吐槽拉仇恨）
    event.create('tt:vicious_mockery_plume', 'kubecurios:curio')
      .slot('head')
      .rarity('common')
      .displayName('毒舌羽饰')
      .texture('tt:item/vicious_mockery_plume')
      .hideAttribute()
      .activeSkillCooldown(240)
      .slotGlow(0xD946EF, 'ready')
      .hudDisplay()
      .slotBar(ctx => {
        return ctx.onCooldown() ? ctx.cooldownProgress() : -1
      }, 0xE879F9)
      .dynamicTooltip(ctx => {
        if (ctx.onCooldown()) {
          ctx.line(styled('冷却：' + fmtSec(ctx.cooldownTicks()), COLOR_WARN, false))
        } else {
          ctx.line(styled('主动 [V]：毒舌嘲讽前方目标', 0xF0ABFC, false))
        }
      })
      .holdDynamicTooltip('shift', SHIFT_TITLE, ctx => {
        ctx.line(lore('伤害不高，但侮辱性极强。'))
        ctx.blank()
        ctx.line(detail(0xF0ABFC, '目标', '16 格内：1~4 穿甲伤 + 10s 虚弱/缓慢'))
        ctx.line(detail(COLOR_WARN, '嘲讽', '拉来 12 格内怪的仇恨（不拉宠物）'))
        ctx.line(detail(COLOR_HEAD, '冷却', '12s（空放不进冷却）'))
      })
      .script('tt:vicious_mockery_plume')

    // 08. 拟态不动扣（主动空间锚定）
    event.create('tt:immovable_buckle', 'kubecurios:curio')
      .slot('belt')
      .rarity('common')
      .displayName('拟态不动扣')
      .texture('tt:item/immovable_buckle')
      .hideAttribute()
      .activeSkillCooldown(10)
      .slotGlow(0xCD9B4A, 'ready')
      .hudDisplay()
      .slotBadge(ctx => {
        if (!ctx.equipped()) return null
        var st = clientState()
        return (st && clientRemTicks(st, 'anchorRem', ctx.player()) > 0) ? '锚' : null
      }, 0xE2B35A)
      .slotBar(ctx => {
        var st = clientState()
        var rem = (ctx.equipped() && st) ? clientRemTicks(st, 'anchorRem', ctx.player()) : 0
        if (rem > 0) return rem / 160.0
        if (ctx.onCooldown()) return ctx.cooldownProgress()
        return -1
      }, 0xCD9B4A)
      .dynamicTooltip(ctx => {
        var st = clientState()
        var rem = (ctx.equipped() && st) ? clientRemTicks(st, 'anchorRem', ctx.player()) : 0
        if (rem > 0) {
          ctx.line(styled('定身中：' + fmtSec(rem) + '（再按 V 或潜行解除）', 0xE2B35A, false))
        } else if (ctx.onCooldown()) {
          ctx.line(styled('冷却：' + fmtMinSec(ctx.cooldownTicks()), COLOR_WARN, false))
        } else {
          ctx.line(styled('主动 [V]：原地锁身 8s（空中可用）', 0xE2B35A, false))
        }
      })
      .holdDynamicTooltip('shift', SHIFT_TITLE, ctx => {
        ctx.line(lore('一动不动，稳如磐石。'))
        ctx.blank()
        ctx.line(detail(COLOR_GOLD, '效果', '无法移动 · 免击退 · 护甲 +4 · 攻击 -20%'))
        ctx.line(detail(COLOR_GOOD, '说明', '可转视角/攻击/放方块；结束免摔伤'))
        ctx.line(detail(COLOR_HEAD, '冷却', '正常 60s；掉血 >40%/摘下/死亡 120s'))
      })
      .onUnequip(ctx => {
        var a = api()
        if (a) a.onAnchorUnequip(ctx.entity())
      })
      .script('tt:immovable_buckle')

    // 09. 贪嘴的拟态怪手镯（默认伪装为「寻宝金纹镯」，无静态 glow 防剧透）
    event.create('tt:gilded_treasure_bangle', 'kubecurios:curio')
      .slot('bracelet')
      .rarity('uncommon')
      .displayName('寻宝金纹镯')
      .texture('tt:item/gilded_treasure_bangle')
      .hideAttribute()
      .activeSkillCooldown(10)
      .slotBadge(ctx => {
        if (!ctx.getBoolean('revealed', false)) return null
        return ctx.getBoolean('hungry', false) ? '饿' : null
      }, 0xFF5555)
      .slotBar(ctx => {
        if (!ctx.getBoolean('revealed', false)) return -1
        var fed = ctx.getInt('fed_ticks', 0)
        return fed > 0 ? fed / 2400.0 : -1
      }, 0xFDE047)
      .dynamicTooltip(ctx => {
        var revealed = ctx.getBoolean('revealed', false)
        if (!revealed) {
          ctx.line(styled('幸运 +1.5', COLOR_GOOD, false))
          ctx.line(styled('方块交互距离 +1', COLOR_GOOD, false))
          return
        }
        var hungry = ctx.getBoolean('hungry', false)
        var bitten = ctx.getBoolean('bitten', false)
        var fed = ctx.getInt('fed_ticks', 0)
        if (bitten) {
          ctx.line(styled('咬人中！持金粒按 V 投喂', COLOR_BAD, false))
          ctx.line(styled('幸运 -1.0 · 触及 +1', COLOR_WARN, false))
        } else if (hungry) {
          ctx.line(styled('饿了（持金粒按 V 投喂）', COLOR_WARN, false))
          ctx.line(styled('幸运 +1.5 · 触及 +1', COLOR_INFO, false))
        } else if (fed > 0) {
          ctx.line(styled('饱足：' + fmtMinSec(fed), COLOR_GOLD, false))
          ctx.line(styled('幸运 +2.5 · 触及 +1', COLOR_GOOD, false))
        } else {
          var nextHunger = Math.max(0, 6000 - ctx.getInt('hunger_ticks', 0))
          ctx.line(styled('打盹中（' + fmtMinSec(nextHunger) + ' 后饿）', COLOR_INFO, false))
          ctx.line(styled('幸运 +1.5 · 触及 +1', COLOR_GOOD, false))
        }
      })
      .holdDynamicTooltip('shift', SHIFT_TITLE, ctx => {
        if (!ctx.getBoolean('revealed', false)) {
          ctx.line(lore('戴上它，连箱锁都仿佛松了几分。'))
          ctx.blank()
          ctx.line(detail(COLOR_GOLD, '寻宝', '幸运 +1.5 · 方块触及 +1'))
          return
        }
        ctx.line(lore('不喂金粒，它就啃你手腕。'))
        ctx.blank()
        ctx.line(detail(COLOR_GOLD, '喂食', '每 5 分钟饿一次；持金粒按 V 喂得 2 分钟急迫 I + 幸运 +2.5'))
        ctx.line(detail(COLOR_WARN, '饥饿', '60s 不喂扣 1 血（不致死），幸运降至 -1'))
        ctx.line(detail(COLOR_HEAD, '摘下', '显形后摘下扣 2 血（不致死）'))
      })
      .onEquip(ctx => {
        var a = api()
        if (a) a.onBangleEquip(ctx.entity())
      })
      .onUnequip(ctx => {
        var a = api()
        if (a) a.onBangleUnequip(ctx.entity())
      })
      .script('tt:gilded_treasure_bangle')

    // 10. 血怒獠牙护手（主动 + 正面 MobEffect；仅在原版药水栏显示 25s 封顶倒计时，不做额外断怒条）
    event.create('tt:bloodrage_fang_gauntlets', 'kubecurios:curio')
      .slot('hands')
      .rarity('rare')
      .displayName('血怒獠牙护手')
      .texture('tt:item/bloodrage_fang_gauntlets')
      .hideAttribute()
      .activeSkillCooldown(500)
      .slotGlow(0xC81E1E, 'ready')
      .dynamicTooltip(ctx => {
        if (ctx.onCooldown()) {
          ctx.line(styled('冷却：' + fmtMinSec(ctx.cooldownTicks()), COLOR_WARN, false))
        } else {
          ctx.line(styled('主动 [V]：进入血怒（最长 25s）', COLOR_CRIMSON, false))
        }
      })
      .holdDynamicTooltip('shift', SHIFT_TITLE, ctx => {
        ctx.line(lore('越打越上头，打完腿发软。'))
        ctx.blank()
        ctx.line(detail(COLOR_CRIMSON, '狂暴', '近战 +45% · 物理减伤 25% · 抗击退 +50%'))
        ctx.line(detail(COLOR_WARN, '代价', '受魔法与箭矢伤害 +25%'))
        ctx.line(detail(COLOR_HEAD, '续怒', '初始 6s，打怪或挨打续到 4s，最长 25s'))
        ctx.line(detail(COLOR_BAD, '力竭', '结束 10s 缓慢/疲劳/虚弱，冷却 120s'))
      })
      .onUnequip(ctx => {
        var a = api()
        if (a) a.onRageUnequip(ctx.entity())
      })
      .script('tt:bloodrage_fang_gauntlets')

    console.info('[tt_dnd] 已注册 10 件 D&D 主题饰品与 tt:warding_bond_box')
  })
})()
