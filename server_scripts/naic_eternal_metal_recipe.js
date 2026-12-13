// naic_eternal_metal_recipe.js — 永恒金属锭的注魔配方
// 中央：炼金黄铜锭；台座：时钟 ×1 + 云铁锭 ×2 + 浮空石锭 ×2 + 凯瑞特齿轮 ×2
// 源质：交换 64 / 秩序 64 / 机械 64 / 魔法 32；不稳定度 12
// 研究页：naic:eternal_metal（炼金分类，前置：金属提纯 @3）
(function () {
  ServerEvents.recipes(event => {
    event.recipes.thaumaturge.infusion(
      'naic:eternal_metal_ingot',
      'thaumaturge:ingot_brass',
      [
        'upfall:nimbusite_ingot', 'upfall:nimbusite_ingot',
        'upfall:levitite_ingot', 'upfall:levitite_ingot',
        'upfall:kairite_gear', 'upfall:kairite_gear',
        'minecraft:clock'
      ],
      {
        'thaumaturge:permutatio': 64,
        'thaumaturge:ordo': 64,
        'thaumaturge:machina': 64,
        'thaumaturge:praecantatio': 32
      }
    )
      .instability(12)
      .id('naic:eternal_metal_ingot_infusion')
      .research('naic:eternal_metal', 1)
  })
})()
