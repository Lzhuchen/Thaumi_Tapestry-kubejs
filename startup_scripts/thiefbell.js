// 盗铃者之戒 — 物品注册（启动脚本，改动后必须完全重启游戏/服务器）
// 槽位复用整合包已有的 ring；物品通过 curios:ring 物品标签获得装备资格。
// 整个文件包在 IIFE 里，避免和其他启动脚本的顶层变量重名。
(function () {
  const $MobEffects = Java.loadClass('net.minecraft.world.effect.MobEffects')
  const $Component = Java.loadClass('net.minecraft.network.chat.Component')

  // ---- 提示样式：默认只显示精简摘要，按住 Shift 展开分组说明 ----
  const SHIFT_TITLE = $Component.literal('详细说明').withColor(0xD8DEE9)
  const C_INFO = 0xC8D3E0
  const C_GOOD = 0x7AE582
  const C_GOLD = 0xFFE6A0
  const C_CYAN = 0x45E3FF
  const C_WARN = 0xFBBF24
  const C_BAD = 0xF87171
  const C_LORE = 0x9AA5B1

  // 单行文字 + 颜色（italic 为 true 时斜体，用作风味文案）
  function styled(text, color, italic) {
    const comp = $Component.literal(text).withColor(color)
    return comp.setStyle(comp.getStyle().withItalic(italic === true))
  }

  // 风味文案：斜体灰
  function lore(text) {
    return styled(text, C_LORE, true)
  }

  // 一行「[标签] 内容」：标签用主色，内容用浅色
  function detail(color, label, text) {
    return styled('[' + label + '] ', color, false).append(styled(text, C_INFO, false))
  }

  StartupEvents.registry('item', event => {
    // 第二个参数 'kubecurios:curio' 表示使用 KubeCurios 的饰品 Builder
    event.create('thiefbell:thief_bell_ring', 'kubecurios:curio')
      // 声明可放入 ring 功能格，同时把物品加入 KubeCurios 的槽位白名单
      .slot('ring')
      // 物品显示名（会写入语言文件）
      .displayName('盗铃者之戒')
      // 自定义贴图：assets/thiefbell/textures/item/thief_bell_ring.png
      // KubeJS 会自动生成 items/ 下的物品模型定义和 models/item/ 下的模型
      .texture('thiefbell:item/thief_bell_ring')
      // 默认折叠：只显示 2 行精简摘要 + KubeCurios 自动生成的「按住 Shift 查看 详细说明」
      .dynamicTooltip(ctx => {
        ctx.line(styled('潜行：隐身、移速 +5%、周围生物失明 III', C_GOOD, false))
        ctx.line(styled('偷取：击落携带物 50% · 掷战利品 40%', C_GOLD, false))
      })
      // 按住 Shift 展开：按功能分组、分色、逐条说明
      .holdDynamicTooltip('shift', SHIFT_TITLE, ctx => {
        ctx.line(lore('铃声把你的脚步藏进别人耳朵里。'))
        ctx.blank()
        ctx.line(detail(C_GOOD, '潜行', '自身隐身并失明 III，移速 +5%'))
        ctx.line(detail(C_GOOD, '潜行', '周围 20 格生物失明 III，并被白色描边（仅你可见）'))
        ctx.line(detail(C_CYAN, '侦测', '敌对生物察觉距离 -50%（常驻）'))
        ctx.line(detail(C_GOLD, '偷取', '潜行攻击：50% 击落目标一件携带物'))
        ctx.line(detail(C_GOLD, '偷取', '潜行攻击：40% 掷一次目标战利品表'))
        ctx.line(detail(C_WARN, '上限', '每只生物战利品最多成功 2 次；最大生命 ≥200 无效'))
        ctx.line(detail(C_BAD, '背刺', '背后潜行攻击伤害 ×2，击杀掉落翻倍'))
        ctx.line(detail(C_CYAN, '按 V', '隐身 30 秒，效果结束后冷却 30 秒'))
        ctx.line(detail(C_CYAN, '按 V', '立即并持续清除 32 格内生物仇恨'))
        ctx.line(detail(C_CYAN, '按 V', '附近怪物追击范围压到最短，更快丢失仇恨'))
        ctx.line(detail(C_INFO, '冷却', '冷却期间潜行、偷取等其他效果照常生效'))
        ctx.line(detail(C_WARN, '限制', '隐身期间手持物与盔甲仍可见'))
      })
      // 敌对怪物察觉距离 -50%（常驻，KubeCurios 没有“随潜行开关”的接口）
      .hostileDetectionRangePercent(-50)
      // 主动技能：隐身 30 秒（600 tick）；冷却从激活起算 60 秒（1200 tick），即效果结束后再冷却 30 秒
      .activeSkillCooldown(1200)
      // 卸下戒指时：清理潜行效果和主动隐身，避免永久隐身或残留仇恨状态
      .onUnequip(ctx => {
        const wearer = ctx.entity()
        if (wearer.entityTags().contains('thiefbell_sneak_fx')) {
          wearer.removeEffect($MobEffects.INVISIBILITY)
          wearer.removeEffect($MobEffects.BLINDNESS)
          wearer.removeTag('thiefbell_sneak_fx')
        }
        if (wearer.entityTags().contains('thiefbell_veil_active')) {
          wearer.removeTag('thiefbell_veil_active')
          wearer.removeEffect($MobEffects.INVISIBILITY)
        }
      })
      // 绑定命名效果；这里的 ID 必须和 CurioScripts.define 里的完全一致
      .script('thiefbell:thief_bell_ring')

    // 启动日志：确认物品注册成功，方便排查
    console.info('[thiefbell] 已注册物品 thiefbell:thief_bell_ring')
  })
})()
