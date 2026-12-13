// naic_bound_time_bell.js — 缚时之钟（一阶饰品，naic 命名空间）
// 被动：受到伤害的 33% 延迟到之后 2 秒内结算（每秒一半），其余立即结算
// 主动 V：世界时间停止 1 秒，冷却 8 分 22 秒
// 没有债务累积、没有借来的 4:11、没有相位无敌——这些留给二阶「卡住的表」
(function () {

  const $Rarity = Java.loadClass('net.minecraft.world.item.Rarity')
  const $DC = Java.loadClass('net.minecraft.core.component.DataComponents')
  const $Comp = Java.loadClass('net.minecraft.network.chat.Component')
  const $DTags = Java.loadClass('net.minecraft.tags.DamageTypeTags')

  const ID = 'naic:bound_time_bell'
  const DELAY_RATIO = 0.33      // 延迟结算比例
  const DELAY_STEPS = 2         // 分两步，每步约 1 秒（onTick 每 20 tick 一次）
  const STOP_MS = 1000          // 时停 1 秒
  const SKILL_CD_TICKS = 10040  // 8 分 22 秒（与二阶一致）

  const W = {}

  function nowMs() { return Date.now() }

  function poolOf(p) {
    var v = p.persistentData.getFloat('naicBellPool').orElse(0)
    if (!(v > 0)) v = 0
    return v
  }

  CurioScripts.define(ID, {

    modifyIncomingDamage(ctx) {
      W.p = ctx.entity()
      if (!W.p) return
      // 必死伤害不参与延迟结算
      if (ctx.damageSource().is($DTags.BYPASSES_INVULNERABILITY)) return

      W.amount = ctx.damage()
      if (!(W.amount > 0)) return

      var before = poolOf(W.p)
      W.p.persistentData.putFloat('naicBellPool', before + W.amount * DELAY_RATIO)
      // 只有从「没账」变成「有账」时才开新的一轮计时
      if (!(before > 0)) {
        W.p.persistentData.putInt('naicBellStep', DELAY_STEPS)
        W.p.persistentData.putLong('naicBellAt', nowMs())
      }
      return CurioEffects.multiplyDamage(1 - DELAY_RATIO)
    },


    onActivate(ctx) {
      W.p = ctx.entity()
      if (!W.p) return
      // 与二阶共用同一个时停冷却时间戳：换项链也不能连发
      var ready = W.p.persistentData.getLong('naicStopReady').orElse(0)
      if (ready > nowMs()) return
      W.p.persistentData.putLong('naicStopReady', nowMs() + SKILL_CD_TICKS * 50)
      // 交给 tick 脚本处理全局冻结（与二阶同一套）
      W.p.persistentData.putLong('naicStopAt', nowMs() + STOP_MS)
    }
  })

  StartupEvents.registry('item', event => {
    event.create(ID, 'kubecurios:curio')
      .slot('necklace')
      .displayName('缚时之钟')
      .parentModel('minecraft:item/generated')
      .texture('naic:item/bound_time_bell')
      .component($DC.RARITY, $Rarity.RARE)
      .tooltip('用魔力铸就的钟，有暂时扯住一小片时间流的力量。')
      .tooltip($Comp.literal('【被动】').withColor(0x80e3df)
        .append($Comp.literal('受到伤害的 33% 延迟到之后 2 秒内结算。').withColor(0xe5e9f2)))
      .tooltip($Comp.literal('【主动·V】').withColor(0xd8a9ff)
        .append($Comp.literal('世界时间停止 1 秒，冷却 8 分 22 秒。').withColor(0xe5e9f2)))
      .tooltip($Comp.literal('【进阶】').withColor(0xffd678)
        .append($Comp.literal('在泰拉凝聚板上与兔子怀表、回溯图腾、回溯沙漏合成「卡住的表」。').withColor(0xe5e9f2)))
      .activeSkillCooldown(SKILL_CD_TICKS)
      .script(ID)
  })

  console.info('[naic] 缚时之钟注册完成：naic:bound_time_bell（一阶饰品）')
})()
