// 秘术织锦 — 创造范围升级注魔配方
// 放置路径：kubejs/server_scripts/tt_creative_range_upgrade_recipe.js
// 中心：refinedstorage:range_upgrade
// 基座：稳定中子锭 ×1、无线发射器 ×1、奥术镜 ×2、星云宝石 ×2、高级处理器 ×2
// 源质：交换 64 / 机械 64 / 秩序 64 / 移动 48 / 魔法 32
// 不稳定度：0（可忽略，最稳定）
(function () {
  ServerEvents.recipes(function (event) {
    try {
      event.recipes.thaumaturge.infusion(
        'refinedstorage:creative_range_upgrade',
        'refinedstorage:range_upgrade',
        [
          'anvilcraft:stable_neutronium_ingot',
          'refinedstorage:wireless_transmitter',
          'thaumaturge:mirror',
          'thaumaturge:mirror',
          'enderscape:nebulite',
          'enderscape:nebulite',
          'refinedstorage:advanced_processor',
          'refinedstorage:advanced_processor'
        ],
        {
          'thaumaturge:permutatio': 64,
          'thaumaturge:machina': 64,
          'thaumaturge:ordo': 64,
          'thaumaturge:motus': 48,
          'thaumaturge:praecantatio': 32
        }
      )
        .instability(0)
        .id('tt:creative_range_upgrade_infusion')
    } catch (error) {
      console.error('[tt_creative_range_upgrade] 注魔配方注册失败，请检查 Thaumaturge + KubeThaum 版本: ' + error)
    }
  })
})()
