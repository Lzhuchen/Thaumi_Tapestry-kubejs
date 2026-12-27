// D&D 主题饰品第二批（tt: 11–20）— 物品注册
// 严格遵循 HUD/角标约束：
// - 12 / 13 / 16 / 17 纯被动：不调用 hudDisplay / slotBadge / slotBar
// - 仅 20 辨识单片镜调用 slotBadge（计数为 0 时返回 null 隐藏）
// - 文案简短直白
(function () {
  var Component = Java.loadClass('net.minecraft.network.chat.Component')

  var SHIFT_TITLE = Component.literal('详细说明').withColor(0xD8DEE9)
  var C_LORE = 0x9AA5B1
  var C_INFO = 0xC8D3E0
  var C_GOOD = 0x7AE582
  var C_WARN = 0xFBBF24
  var C_BAD = 0xF87171
  var C_GOLD = 0xFFE6A0
  var C_ARCANE = 0xD8B4FE
  var C_SILVER = 0xE2E8F0

  function styled(text, color, italic) {
    var comp = Component.literal(text).withColor(color)
    return comp.setStyle(comp.getStyle().withItalic(italic === true))
  }

  function api() {
    if (typeof ttDnd2 !== 'undefined' && ttDnd2) return ttDnd2
    if (typeof global !== 'undefined' && global) {
      if (global.ttDnd2) return global.ttDnd2
      if (typeof global.get === 'function') return global.get('ttDnd2')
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

  StartupEvents.registry('item', function (event) {
    // 11. 移位兽皮斗篷（back · rare · 护甲前分档 + 破幻 60s）
    event.create('tt:displacer_cloak', 'kubecurios:curio')
      .slot('back')
      .rarity('rare')
      .displayName('移位兽皮斗篷')
      .texture('tt:item/displacer_cloak')
      .hideAttribute()
      .hudDisplay()
      .slotBar(function (ctx) {
        if (!ctx.equipped()) return -1
        var st = clientState()
        var rem = st ? clientRemTicks(st, 'cloakBrokenRem', ctx.player()) : 0
        return rem > 0 ? rem / 1200.0 : -1
      }, 0xC084FC)
      .curioVfx(function (vfx) {
        vfx.geometry({
          bone: 'body',
          layers: [{
            type: 'ring',
            offset: [0, 0.35, 0],
            rot: [90, 0, 0],
            radius: 0.56,
            samples: 24,
            width: 0.022,
            color: 0xC084FC,
            coreColor: 0xF3E8FF,
            alpha: 'itemdata("phase_alpha", 1) * (0.14 + 0.12 * sin(t * 2.2))',
            spin: 't * 0.45',
            emissive: true
          }]
        })
      })
      .dynamicTooltip(function (ctx) {
        var st = clientState()
        var rem = (ctx.equipped() && st) ? clientRemTicks(st, 'cloakBrokenRem', ctx.player()) : 0
        if (rem > 0) {
          ctx.line(styled('幻影破散：' + fmtSec(rem) + ' 后重聚', C_WARN, false))
        } else {
          ctx.line(styled('护甲前分档闪避与减伤（掉血破幻 60 秒）', C_ARCANE, false))
        }
      })
      .holdDynamicTooltip('shift', SHIFT_TITLE, function (ctx) {
        ctx.line(styled('护甲前：<8 完全闪避 · 8~12 减半 · >12 20% 概率 ×0.7', C_INFO, false))
        ctx.line(styled('受任意实际生命伤害后破幻 60 秒（受击不重置）。', C_LORE, false))
      })
      .onEquip(function (ctx) {
        var a = api()
        if (a) a.onCloakEquip(ctx.entity())
      })

    // 12. 浮羽落云披风（back · uncommon · 纯被动，不占 HUD）
    event.create('tt:feather_fall_cape', 'kubecurios:curio')
      .slot('back')
      .rarity('uncommon')
      .displayName('浮羽落云披风')
      .texture('tt:item/feather_fall_cape')
      .hideAttribute()
      .dynamicTooltip(function (ctx) {
        ctx.line(styled('空中二段跳 · 免疫摔落伤害', C_SILVER, false))
      })
      .onEquip(function (ctx) {
        var a = api()
        if (a) a.onFeatherChange(ctx.entity())
      })
      .onUnequip(function (ctx) {
        var a = api()
        if (a) a.onFeatherChange(ctx.entity())
      })

    // 13. 灵动蛛行履（feet · uncommon · 纯被动，不占 HUD）
    event.create('tt:spider_climb_boots', 'kubecurios:curio')
      .slot('feet')
      .rarity('uncommon')
      .displayName('灵动蛛行履')
      .texture('tt:item/spider_climb_boots')
      .hideAttribute()
      .dynamicTooltip(function (ctx) {
        ctx.line(styled('贴墙前行攀爬 · 潜行悬停（耗饱食）', C_GOOD, false))
      })
      .holdDynamicTooltip('shift', SHIFT_TITLE, function (ctx) {
        ctx.line(styled('水中、露雨或冰/黏液块打滑；饱食归零坠落。', C_LORE, false))
      })
      .onEquip(function (ctx) {
        var a = api()
        if (a) a.onSpiderEquip(ctx.entity())
      })
      .onUnequip(function (ctx) {
        var a = api()
        if (a) a.onSpiderUnequip(ctx.entity())
      })

    // 14. 迷踪步靴（feet · rare · 主动 18s / 专注 14s）
    event.create('tt:misty_step_boots', 'kubecurios:curio')
      .slot('feet')
      .rarity('rare')
      .displayName('迷踪步靴')
      .texture('tt:item/misty_step_boots')
      .hideAttribute()
      .activeSkillCooldown(360)
      .hudDisplay()
      .slotBar(function (ctx) {
        return ctx.onCooldown() ? ctx.cooldownProgress() : -1
      }, 0xE2E8F0)
      .dynamicTooltip(function (ctx) {
        if (ctx.onCooldown()) {
          ctx.line(styled('冷却中：' + fmtSec(ctx.cooldownTicks()), C_WARN, false))
        } else {
          ctx.line(styled('主动 [V]：瞬移至 10 格内安全点（18s / 专注 14s）', C_SILVER, false))
        }
      })
      .holdDynamicTooltip('shift', SHIFT_TITLE, function (ctx) {
        ctx.line(styled('不穿实心墙；落地移速 +15%（2 秒）。', C_LORE, false))
      })
      .script('tt:misty_step_boots')

    // 15. 至圣辉印戒（ring · rare · 主动 22s · 耗 15 经验点）
    event.create('tt:smite_signet', 'kubecurios:curio')
      .slot('ring')
      .rarity('rare')
      .displayName('至圣辉印戒')
      .texture('tt:item/smite_signet')
      .hideAttribute()
      .activeSkillCooldown(440)
      .hudDisplay()
      .slotBar(function (ctx) {
        var st = clientState()
        var rem = (ctx.equipped() && st) ? clientRemTicks(st, 'smiteRem', ctx.player()) : 0
        if (rem > 0) return rem / 160.0
        return ctx.onCooldown() ? ctx.cooldownProgress() : -1
      }, 0xFDE68A)
      .dynamicTooltip(function (ctx) {
        var st = clientState()
        var rem = (ctx.equipped() && st) ? clientRemTicks(st, 'smiteRem', ctx.player()) : 0
        if (rem > 0) {
          ctx.line(styled('圣辉蓄势中：' + fmtSec(rem), C_GOLD, false))
        } else if (ctx.onCooldown()) {
          ctx.line(styled('冷却中：' + fmtSec(ctx.cooldownTicks()), C_WARN, false))
        } else {
          ctx.line(styled('主动 [V]：耗 15 经验点，下次近战 +2d8（22s）', C_GOLD, false))
        }
      })
      .holdDynamicTooltip('shift', SHIFT_TITLE, function (ctx) {
        ctx.line(styled('亡灵追加 +1d8、发光 3 秒与轻击退；超时返半冷却。', C_LORE, false))
      })
      .onUnequip(function (ctx) {
        var a = api()
        if (a) a.onSmiteUnequip(ctx.entity())
      })
      .script('tt:smite_signet')

    // 16. 狂战士护腕（bracelet · rare · 纯被动，不占 HUD）
    event.create('tt:berserker_bracers', 'kubecurios:curio')
      .slot('bracelet')
      .rarity('rare')
      .displayName('狂战士护腕')
      .texture('tt:item/berserker_bracers')
      .hideAttribute()
      .dynamicTooltip(function (ctx) {
        ctx.line(styled('无甲：护甲 +14 · 韧性 +4 · 攻击 +4', C_BAD, false))
        ctx.line(styled('有甲：仅护甲 +4', C_LORE, false))
      })
      .onEquip(function (ctx) {
        var a = api()
        if (a) a.onBerserkerChange(ctx.entity())
      })
      .onUnequip(function (ctx) {
        var a = api()
        if (a) a.onBerserkerChange(ctx.entity())
      })

    // 17. 食人魔力量护手（hands · rare · 纯被动原生属性，零 tick，不占 HUD）
    event.create('tt:ogre_power_gauntlets', 'kubecurios:curio')
      .slot('hands')
      .rarity('rare')
      .displayName('食人魔力量护手')
      .texture('tt:item/ogre_power_gauntlets')
      .attribute('minecraft:attack_damage', 1.5, 'add_value')
      .attribute('minecraft:block_break_speed', 0.15, 'add_multiplied_base')

    // 18. 兽语林哨坠（necklace · common · 主动 45s）
    event.create('tt:beast_whisper_pendant', 'kubecurios:curio')
      .slot('necklace')
      .rarity('common')
      .displayName('兽语林哨坠')
      .texture('tt:item/beast_whisper_pendant')
      .hideAttribute()
      .activeSkillCooldown(900)
      .hudDisplay()
      .slotBar(function (ctx) {
        return ctx.onCooldown() ? ctx.cooldownProgress() : -1
      }, 0x34D399)
      .dynamicTooltip(function (ctx) {
        if (ctx.onCooldown()) {
          ctx.line(styled('冷却中：' + fmtSec(ctx.cooldownTicks()), C_WARN, false))
        } else {
          ctx.line(styled('主动 [V]：高亮 32 格动物并安抚 12 格（45s）', C_GOOD, false))
        }
      })
      .holdDynamicTooltip('shift', SHIFT_TITLE, function (ctx) {
        ctx.line(styled('被动：中立动物不主动仇恨；靠近聆听低语。', C_LORE, false))
      })
      .onEquip(function (ctx) {
        var a = api()
        if (a) a.onWhisperEquip(ctx.entity())
      })
      .onUnequip(function (ctx) {
        var a = api()
        if (a) a.onWhisperUnequip(ctx.entity())
      })
      .script('tt:beast_whisper_pendant')

    // 19. 万象戏法棱镜（charm · common · 主动 8s）
    event.create('tt:prestidigitation_prism', 'kubecurios:curio')
      .slot('charm')
      .rarity('common')
      .displayName('万象戏法棱镜')
      .texture('tt:item/prestidigitation_prism')
      .hideAttribute()
      .activeSkillCooldown(160)
      .hudDisplay()
      .slotBar(function (ctx) {
        return ctx.onCooldown() ? ctx.cooldownProgress() : -1
      }, 0xF9A8D4)
      .dynamicTooltip(function (ctx) {
        if (ctx.onCooldown()) {
          ctx.line(styled('冷却中：' + fmtSec(ctx.cooldownTicks()), C_WARN, false))
        } else {
          ctx.line(styled('主动 [V]：施放无害小戏法（8s）', 0xF9A8D4, false))
        }
      })
      .holdDynamicTooltip('shift', SHIFT_TITLE, function (ctx) {
        ctx.line(styled('优先：灭火 → 暗处潜行夜视 → 副手调味 → 星尘烟花。', C_LORE, false))
      })
      .script('tt:prestidigitation_prism')

    // 20. 辨识单片镜（head · uncommon · 全批唯一使用 slotBadge）
    event.create('tt:identify_monocle', 'kubecurios:curio')
      .slot('head')
      .rarity('uncommon')
      .displayName('辨识单片镜')
      .texture('tt:item/identify_monocle')
      .hideAttribute()
      .activeSkillCooldown(1200)
      .hudDisplay()
      .slotBadge(function (ctx) {
        if (!ctx.equipped()) return null
        var cnt = ctx.getInt('unopened_count', 0)
        return cnt > 0 ? String(cnt) : null
      }, 0xFFD966)
      .slotBar(function (ctx) {
        var st = clientState()
        var rem = (ctx.equipped() && st) ? clientRemTicks(st, 'monocleRem', ctx.player()) : 0
        if (rem > 0) return rem / 600.0
        return ctx.onCooldown() ? ctx.cooldownProgress() : -1
      }, 0xFFD966)
      .dynamicTooltip(function (ctx) {
        var cnt = ctx.getInt('unopened_count', 0)
        if (cnt > 0) {
          ctx.line(styled('周围 20 格未开启战利品：' + cnt, C_GOLD, false))
        }
        if (ctx.onCooldown()) {
          ctx.line(styled('冷却中：' + fmtSec(ctx.cooldownTicks()), C_WARN, false))
        } else {
          ctx.line(styled('主动 [V]：透视锁定最近未开战利品（60s）', C_GOLD, false))
        }
      })
      .holdDynamicTooltip('shift', SHIFT_TITLE, function (ctx) {
        ctx.line(styled('按本人独立统计与透视 Lootr 容器及矿车。', C_LORE, false))
      })
      .onEquip(function (ctx) {
        var a = api()
        if (a) a.onMonocleEquip(ctx.entity())
      })
      .onUnequip(function (ctx) {
        var a = api()
        if (a) a.onMonocleUnequip(ctx.entity())
      })
      .script('tt:identify_monocle')

    console.info('[tt_dnd2] 已注册第二批 10 件 D&D 主题饰品（11–20）')
  })
})()
