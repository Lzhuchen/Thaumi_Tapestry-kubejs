// D&D 主题饰品第二批（tt: 11–20）— 3×3 普通工作台有序合成表（12 / 14 / 15 / 16 / 17 / 18 / 20）
// 其余 3 件（11 / 13 / 19）由 server_scripts/tt_dnd_batch2_loot.js 注入宝箱。
(function () {
  function registerShaped(event, id, result, pattern, key) {
    try {
      event.shaped(result, pattern, key).id(id)
    } catch (e) {
      console.error('[tt_dnd2] 注册合成表失败 ' + id + ': ' + e)
    }
  }

  ServerEvents.recipes(function (event) {
    // 12. 浮羽落云披风
    registerShaped(event, 'tt:feather_fall_cape', 'tt:feather_fall_cape', [
      'FNF',
      'PWP',
      'F F'
    ], {
      F: 'minecraft:feather',
      N: 'minecraft:gold_nugget',
      P: 'minecraft:phantom_membrane',
      W: '#minecraft:wool'
    })

    // 14. 迷踪步靴
    registerShaped(event, 'tt:misty_step_boots', 'tt:misty_step_boots', [
      'AEA',
      'SBS',
      'I I'
    ], {
      A: 'minecraft:amethyst_shard',
      E: 'minecraft:ender_pearl',
      S: '#c:ingots/silver',
      B: 'minecraft:leather_boots',
      I: 'minecraft:blue_ice'
    })

    // 15. 至圣辉印戒
    registerShaped(event, 'tt:smite_signet', 'tt:smite_signet', [
      'GLG',
      'QMQ',
      ' G '
    ], {
      G: 'minecraft:gold_ingot',
      L: 'minecraft:glowstone_dust',
      Q: 'minecraft:quartz',
      M: 'minecraft:lapis_lazuli'
    })

    // 16. 狂战士护腕
    registerShaped(event, 'tt:berserker_bracers', 'tt:berserker_bracers', [
      'BPL',
      'IRI',
      'LPB'
    ], {
      B: 'minecraft:bone_block',
      P: 'minecraft:blaze_powder',
      L: 'minecraft:leather',
      I: 'minecraft:iron_ingot',
      R: 'minecraft:redstone_block'
    })

    // 17. 食人魔力量护手
    registerShaped(event, 'tt:ogre_power_gauntlets', 'tt:ogre_power_gauntlets', [
      'IPI',
      'LRL',
      'QLQ'
    ], {
      I: 'minecraft:iron_ingot',
      P: 'minecraft:blaze_powder',
      L: 'minecraft:leather',
      R: 'minecraft:redstone_block',
      Q: 'minecraft:quartz'
    })

    // 18. 兽语林哨坠
    registerShaped(event, 'tt:beast_whisper_pendant', 'tt:beast_whisper_pendant', [
      'CBC',
      'WES',
      ' T '
    ], {
      C: 'minecraft:copper_ingot',
      B: 'minecraft:bone',
      W: 'minecraft:wheat',
      E: 'minecraft:emerald',
      S: 'minecraft:sweet_berries',
      T: 'minecraft:stick'
    })

    // 20. 辨识单片镜
    registerShaped(event, 'tt:identify_monocle', 'tt:identify_monocle', [
      'GAG',
      'LSL',
      ' G '
    ], {
      G: 'minecraft:gold_ingot',
      A: 'minecraft:amethyst_shard',
      L: 'minecraft:lapis_lazuli',
      S: 'minecraft:spyglass'
    })
  })
})()
