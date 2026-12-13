// naic_eternal_metal.js — 永恒金属锭（naic 命名空间）
// 一阶饰品「缚时之钟」的核心材料；注魔配方见 server_scripts/naic_eternal_metal_recipe.js。
(function () {

  const $Rarity = Java.loadClass('net.minecraft.world.item.Rarity')
  const $DC = Java.loadClass('net.minecraft.core.component.DataComponents')
  const $Comp = Java.loadClass('net.minecraft.network.chat.Component')

  StartupEvents.registry('item', event => {
    event.create('naic:eternal_metal_ingot')
      .displayName('永恒金属锭')
      .parentModel('minecraft:item/generated')
      .texture('naic:item/eternal_metal_ingot')
      .component($DC.RARITY, $Rarity.EPIC)
      .tooltip('冷却之后凝出的金属，指针靠近它会自己往回走。')
      .tooltip($Comp.literal('炼金黄铜、天空金属与机械齿轮的合铸产物。').withColor(0x888888))
  })

  console.info('[naic] 永恒金属锭注册完成：naic:eternal_metal_ingot')
})()
