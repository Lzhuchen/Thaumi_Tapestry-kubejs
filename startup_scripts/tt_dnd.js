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
          ctx.line(styled('今日预兆：' + st.portentName + '（d20 = ' + st.portentRoll + '）', st.portentColor || COLOR_GOLD, false))
          ctx.line(styled('效果：' + st.portentDesc + (ctx.equipped() ? '' : '（未佩戴暂停）'), COLOR_INFO, false))
          ctx.line(styled('剩余时长：' + fmtMinSec(rem), COLOR_LORE, false))
        } else {
          ctx.line(styled('在主世界床上连续躺满 3 秒后降下今日预兆', COLOR_INFO, false))
        }
      })
      .holdDynamicTooltip('shift', SHIFT_TITLE, ctx => {
        ctx.line(lore('命运早在你睁眼前掷完了一轮，它只是好心让你提前看一眼点数。'))
        ctx.blank()
        ctx.line(detail(COLOR_GOLD, '触发', '佩戴并在主世界床上躺满 3 秒掷 1d20，持续 1 游戏日（20 分钟）；每日（或满 20 分钟）限一次。'))
        ctx.line(detail(COLOR_BAD, '1 狂澜', '攻击伤害 +15%，受到伤害 +15%。'))
        ctx.line(detail(COLOR_CYAN, '2–6 壁垒', '受到伤害 -10%，攻击伤害 -5%。'))
        ctx.line(detail(COLOR_CRIMSON, '7–11 锋刃', '攻击伤害 +10%，受到伤害 +5%。'))
        ctx.line(detail(COLOR_GOOD, '12–15 疾风', '移动速度 +10%。'))
        ctx.line(detail(COLOR_ARCANE, '16–19 庇护', '随机火焰/弹射物/爆炸/魔法/摔落其一受伤 -15%。'))
        ctx.line(detail(COLOR_GOLD, '20 星辉', '攻 +8%、减伤 +8%、移速 +10%、幸运 +1。'))
        ctx.line(detail(COLOR_HEAD, '保留', '摘下不洗掉已抽预兆，仅暂停生效。'))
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
      .tooltip(styled('右键启封：获得 2 件共享独立契约号的圣契同心链', COLOR_GOLD, false))
      .tooltip(lore('启封前是一句未立的誓言，启封后便是两段拴在一起的命。'))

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
          ctx.line(styled('契约短码：#' + code, COLOR_GOLD, false))
        } else {
          ctx.line(styled('契约短码：未绑定（请从圣契双匣启封获取）', COLOR_BAD, false))
        }
        var st = clientState()
        if (ctx.equipped() && st && st.bondActive && (!st.bondCode || st.bondCode === code)) {
          var k = st.bondK || 0
          ctx.line(styled('联结同伴：' + st.bondPartner + '（距离 ' + (st.bondDist || 0).toFixed(1) + ' 格）', COLOR_GOOD, false))
          ctx.line(styled('当前加成：护甲/韧性 +' + (6 * k).toFixed(1) + ' · 全抗 ' + Math.round(60 * k) + '% · 伤害 +' + Math.round(10 * k) + '%', COLOR_INFO, false))
        } else if (ctx.equipped() && st && st.bondConflict) {
          ctx.line(styled('联结冲突：同维度超过 2 名玩家佩戴同号饰品', COLOR_BAD, false))
        } else {
          ctx.line(styled('联结状态：未连接（需同维度队友 20 格内佩戴同码饰品）', COLOR_LORE, false))
        }
      })
      .holdDynamicTooltip('shift', SHIFT_TITLE, ctx => {
        ctx.line(lore('我分你一半盾牌，你也别想独自吞下那一整记重击。'))
        ctx.blank()
        ctx.line(detail(COLOR_GOLD, '衰减', '≤10 格满额，10–20 格线性衰减，≥20 格断开；每人限 1 条联结。'))
        ctx.line(detail(COLOR_GOOD, '满额', '盔甲 +6、韧性 +6、全伤抗性 +60%、攻击伤害 +10%。'))
        ctx.line(detail(COLOR_WARN, '共担', '任一方实际掉血 H，另一方直接同步承受等额 H（无视护甲/不二次减伤）。'))
        ctx.line(detail(COLOR_BAD, '连带', '20 格内一方真正死亡时，另一方承受 10 点穿甲伤害并虚弱 I 20 秒（可触发免死）。'))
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
          ctx.line(styled('奥术专注生效中：剩余 ' + fmtSec(rem), COLOR_CYAN, false))
        } else if (ctx.onCooldown()) {
          ctx.line(styled('冷却中：' + fmtMinSec(ctx.cooldownTicks()), COLOR_WARN, false))
        } else {
          ctx.line(styled('主动 [V]：开启 30 秒「奥术专注」', COLOR_CYAN, false))
        }
        wornHint(ctx, COLOR_CYAN)
      })
      .holdDynamicTooltip('shift', SHIFT_TITLE, ctx => {
        ctx.line(lore('镜面能映出最缜密的咒纹，却从来经不起一记结实的肘击。'))
        ctx.blank()
        ctx.line(detail(COLOR_CYAN, '增益', '全伤害 +25%、交互距离 +0.75、移动速度 +10%（持续 30 秒）。'))
        ctx.line(detail(COLOR_WARN, '暗骰', '受有源非零伤害时：原伤 + 1d20 > 护甲 + 韧性（或 d20=20）立即打破专注。'))
        ctx.line(detail(COLOR_HEAD, '冷却', '自然结束 30 秒；打破、摘下、净化或死亡中断 180 秒。'))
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
          ctx.line(styled('当前猎物：' + st.markName + '（' + (st.markDist || 0).toFixed(1) + ' 格）', COLOR_CRIMSON, false))
          ctx.line(styled('剩余追猎时间：' + fmtSec(mRem), COLOR_WARN, false))
        } else if (wRem > 0) {
          ctx.line(styled('免费移印窗口：剩余 ' + fmtSec(wRem), COLOR_GOOD, false))
        } else if (ctx.onCooldown()) {
          ctx.line(styled('冷却中：' + fmtSec(ctx.cooldownTicks()), COLOR_WARN, false))
        } else {
          ctx.line(styled('主动 [V]：锁定 32 格内视线敌对目标（60 秒）', COLOR_CRIMSON, false))
        }
      })
      .holdDynamicTooltip('shift', SHIFT_TITLE, ctx => {
        ctx.line(lore('一旦刻下印记，荒野里就只剩两件事：猎物倒下，或者你先力竭。'))
        ctx.blank()
        ctx.line(detail(COLOR_CRIMSON, '猎印', '对标记目标伤害 +20%，对其他生物伤害 -15%；不可手动换标。'))
        ctx.line(detail(COLOR_GOOD, '成功', '60 秒且 100 格内击杀目标（含队友补刀）开启 6 秒免费移印窗口。'))
        ctx.line(detail(COLOR_BAD, '失败', '超时、超距 100 格、切维度或主动摘下，罚 180 秒虚弱 I。'))
        ctx.line(detail(COLOR_HEAD, '冷却', '常规 30 秒；佩戴者死亡或目标自然刷没无惩罚清除。'))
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
        ctx.line(styled('生命骰：' + dice + ' / 4', dice > 0 ? COLOR_GOOD : COLOR_BAD, false))
        if (st && st.lyreInit && dice < 4) {
          var nextRem = clientRemTicks(st, 'lyreNextRem', ctx.player())
          ctx.line(styled('下颗自然回充：' + fmtMinSec(nextRem), COLOR_LORE, false))
        }
        if (ctx.onCooldown()) {
          ctx.line(styled('弹奏间隔：' + fmtSec(ctx.cooldownTicks()), COLOR_WARN, false))
        } else {
          ctx.line(styled('主动 [V]：消耗 1 颗骰子瞬发群体治疗', COLOR_GOOD, false))
        }
      })
      .holdDynamicTooltip('shift', SHIFT_TITLE, ctx => {
        ctx.line(lore('琴弦合不上伤口，但足够让倒下前的人再咬牙多站一回合。'))
        ctx.blank()
        ctx.line(detail(COLOR_GOOD, '回复', '自身 1d8+4 生命；10 格内其他玩家 1d6+2 生命（纯回血）。'))
        ctx.line(detail(COLOR_CYAN, '充能', '上限 4 颗（绑定玩家）；每 3 分钟回 1 颗，主世界躺床 3 秒（或睡醒）+2 颗。'))
        ctx.line(detail(COLOR_HEAD, '间隔', '10 秒；自身与周围玩家均满血时不消耗也不进冷却。'))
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
          ctx.line(styled('冷却中：' + fmtSec(ctx.cooldownTicks()), COLOR_WARN, false))
        } else {
          ctx.line(styled('主动 [V]：瞬发 24 格四元素混沌矢（2d8）', COLOR_ARCANE, false))
        }
      })
      .holdDynamicTooltip('shift', SHIFT_TITLE, ctx => {
        ctx.line(lore('施法者从不保证下一发是什么元素，也不对现场多出来的羊负责。'))
        ctx.blank()
        ctx.line(detail(COLOR_ARCANE, '混沌矢', '不穿墙命中非玩家造成 2d8（吃护甲），随机火/霜/雷/毒特效。'))
        ctx.line(detail(COLOR_GOLD, '跳弹', '双 d8 同点时折射至 8 格内敌对生物，最多连锁 3 次。'))
        ctx.line(detail(COLOR_WARN, '浪涌', '首发射中生物时 5% 触发安全狂野浪涌（5 选 1，不拆地形）。'))
        ctx.line(detail(COLOR_HEAD, '冷却', '5 秒；空射折半为 2.5 秒且不判浪涌。'))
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
          ctx.line(styled('冷却中：' + fmtSec(ctx.cooldownTicks()), COLOR_WARN, false))
        } else {
          ctx.line(styled('主动 [V]：吐槽 16 格内目标并嘲讽周围 12 格', 0xF0ABFC, false))
        }
      })
      .holdDynamicTooltip('shift', SHIFT_TITLE, ctx => {
        ctx.line(lore('利剑只能伤到护甲以内，好台词能精准捅进自尊心最软的地方。'))
        ctx.blank()
        ctx.line(detail(0xF0ABFC, '主目标', '1d4 穿甲魔法伤害 + 10 秒虚弱 I 与缓慢 I。'))
        ctx.line(detail(COLOR_WARN, '群嘲', '吸引自身周围 12 格敌对与中立生物仇恨（排除已驯服宠物）。'))
        ctx.line(detail(COLOR_HEAD, '冷却', '12 秒；未命中有效目标不触发、不进冷却。'))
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
          ctx.line(styled('空间锚定中：剩余 ' + fmtSec(rem) + '（再按 V 或潜行解除）', 0xE2B35A, false))
        } else if (ctx.onCooldown()) {
          ctx.line(styled('冷却中：' + fmtMinSec(ctx.cooldownTicks()), COLOR_WARN, false))
        } else {
          ctx.line(styled('主动 [V]：原地锚定自身（最长 8 秒，空中可用）', 0xE2B35A, false))
        }
      })
      .holdDynamicTooltip('shift', SHIFT_TITLE, ctx => {
        ctx.line(lore('扣上的那一刻，不是你抓住了空气，而是世界暂时不敢推动你。'))
        ctx.blank()
        ctx.line(detail(COLOR_GOLD, '锚定', '无法位移，击退抗性 +100%、盔甲 +4、攻击伤害 -20%。'))
        ctx.line(detail(COLOR_GOOD, '安全', '允许转视角、攻击与放方块；解除时清空摔落距离（骑乘禁触发）。'))
        ctx.line(detail(COLOR_HEAD, '冷却', '手动/潜行/到期 60 秒；单次实掉血 > 40% 最大生命、摘下或死亡 120 秒。'))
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
          ctx.line(styled('状态：饥饿咬人中（主/副手持金粒按 V 投喂）', COLOR_BAD, false))
          ctx.line(styled('当前幸运：-1.0 · 方块交互距离 +1', COLOR_WARN, false))
        } else if (hungry) {
          ctx.line(styled('状态：饥饿（主/副手持金粒按 V 投喂）', COLOR_WARN, false))
          ctx.line(styled('当前幸运：+1.5 · 方块交互距离 +1', COLOR_INFO, false))
        } else if (fed > 0) {
          ctx.line(styled('状态：饱足愉快（剩余 ' + fmtMinSec(fed) + '）', COLOR_GOLD, false))
          ctx.line(styled('当前幸运：+2.5 · 方块交互距离 +1', COLOR_GOOD, false))
        } else {
          var nextHunger = Math.max(0, 6000 - ctx.getInt('hunger_ticks', 0))
          ctx.line(styled('状态：安静打盹（约 ' + fmtMinSec(nextHunger) + ' 后发饿）', COLOR_INFO, false))
          ctx.line(styled('当前幸运：+1.5 · 方块交互距离 +1', COLOR_GOOD, false))
        }
      })
      .holdDynamicTooltip('shift', SHIFT_TITLE, ctx => {
        if (!ctx.getBoolean('revealed', false)) {
          ctx.line(lore('金纹已被历任收藏家摩挲得温润发亮，戴上它，连箱锁似乎都松了几分。'))
          ctx.blank()
          ctx.line(detail(COLOR_GOLD, '寻宝', '佩戴提供幸运 +1.5 与方块交互距离 +1。'))
          return
        }
        ctx.line(lore('好消息是它不挑食，坏消息是忘了投喂金粒时，它觉得你的手腕也不错。'))
        ctx.blank()
        ctx.line(detail(COLOR_GOLD, '喂食', '每佩戴 5 分钟进入饥饿态；手持金粒按 V 投喂，得 2 分钟急迫 I 与总幸运 +2.5。'))
        ctx.line(detail(COLOR_WARN, '催咬', '饥饿 60 秒未喂会轻咬 1 点非致命伤害并把总幸运压至 -1（不吞物品）。'))
        ctx.line(detail(COLOR_HEAD, '摘下', '显形后摘下抗议轻咬 2 点非致命伤害；所有计时仅佩戴期间推进。'))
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
          ctx.line(styled('冷却中：' + fmtMinSec(ctx.cooldownTicks()), COLOR_WARN, false))
        } else {
          ctx.line(styled('主动 [V]：激发「血怒狂暴」（上限 25 秒）', COLOR_CRIMSON, false))
        }
      })
      .holdDynamicTooltip('shift', SHIFT_TITLE, ctx => {
        ctx.line(lore('打完架连镐子都拎不动，但打的时候确实解气。'))
        ctx.blank()
        ctx.line(detail(COLOR_CRIMSON, '狂暴', '直接近战 +45%、有源物理减伤 25%、击退抗性 +50%。'))
        ctx.line(detail(COLOR_WARN, '鲁莽', '受到魔法与弹射物伤害 +25%。'))
        ctx.line(detail(COLOR_HEAD, '续怒', '初始保底 6 秒，命中非玩家或受有源非零伤刷新至 4 秒，封顶 25 秒。'))
        ctx.line(detail(COLOR_BAD, '力竭', '结束/摘下/净化后 10 秒缓慢 I、挖掘疲劳 I、虚弱 I（死亡免罚），冷却 120 秒。'))
      })
      .onUnequip(ctx => {
        var a = api()
        if (a) a.onRageUnequip(ctx.entity())
      })
      .script('tt:bloodrage_fang_gauntlets')

    console.info('[tt_dnd] 已注册 10 件 D&D 主题饰品与 tt:warding_bond_box')
  })
})()
