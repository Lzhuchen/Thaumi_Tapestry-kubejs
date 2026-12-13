// naic_bound_time_bell_recipe.js — 缚时之钟的注魔配方
// 中央：相位怀表；台座：永恒金属锭 ×2 + 神秘锭 ×2
// 源质：交换 100 / 秩序 100 / 机械 100 / 移动 100 / 魔法 11；不稳定度 15
(function () {
  ServerEvents.recipes(event => {
    event.recipes.thaumaturge.infusion(
      'naic:bound_time_bell',
      'upfall:phase_watch',
      [
        'naic:eternal_metal_ingot', 'naic:eternal_metal_ingot',
        'thaumaturge:ingot_thaumium', 'thaumaturge:ingot_thaumium'
      ],
      {
        'thaumaturge:permutatio': 100,
        'thaumaturge:ordo': 100,
        'thaumaturge:machina': 100,
        'thaumaturge:motus': 100,
        'thaumaturge:praecantatio': 11
      }
    )
      .instability(15)
      .id('naic:bound_time_bell_infusion')
      .research('naic:eternal_metal', 2)
  })
})()
