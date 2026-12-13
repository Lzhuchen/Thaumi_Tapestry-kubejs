// naic_eternal_metal_research.js — 永恒金属的研究页（炼金分类）
// 前置：金属提纯（thaumaturge:metal_purification）—— 它只有 1 段，直接引用即可
// 坐标 (4, 3)：避开现有炼金条目（metallurgy 2,2；metal_purification 2,4）
(function () {
  ThaumaturgeEvents.research(event => {
    event.create('naic:eternal_metal')
      .category('thaumaturge:alchemy')
      .title('research.naic.eternal_metal')
      .position(4, 3)
      .icon('naic:eternal_metal_ingot')
      .parent('thaumaturge:metal_purification')
      .noteAspect('thaumaturge:permutatio', 4)
      .noteAspect('thaumaturge:ordo', 4)
      .noteAspect('thaumaturge:machina', 3)
      .noteAspect('thaumaturge:praecantatio', 2)
      .complexity(3)
      .stage(stage => {
        stage.text('research.naic.eternal_metal.stage.0')
        stage.obtain('upfall:nimbusite_ingot', 1)
        stage.obtain('upfall:levitite_ingot', 1)
        stage.obtain('upfall:kairite_gear', 1)
      })
      .stage(stage => {
        stage.text('research.naic.eternal_metal.stage.1')
        stage.recipe('naic:eternal_metal_ingot_infusion')
        stage.craft('naic:eternal_metal_ingot')
      })
      .stage(stage => {
        stage.text('research.naic.eternal_metal.stage.2')
        stage.recipe('naic:bound_time_bell_infusion')
        stage.craft('naic:bound_time_bell')
      })
  })
})()
