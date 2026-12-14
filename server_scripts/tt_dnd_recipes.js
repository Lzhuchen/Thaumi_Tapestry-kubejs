// D&D 主题饰品（tt:）— 3×3 普通工作台有序合成表（02 / 04 / 05 / 10）
// 其余 6 件（01 / 03 / 06 / 07 / 08 / 09）由 server_scripts/tt_dnd_loot.js 通过 LootJS 注入宝箱。
(function () {
  function registerShaped(event, id, result, pattern, key) {
    try {
      event.shaped(result, pattern, key).id(id)
    } catch (e) {
      console.error('[tt_dnd] 注册合成表失败 ' + id + ': ' + e)
    }
  }

  ServerEvents.recipes(event => {
    // 02. 圣契双匣（右键拆封获得 2 件同 pair_id 的圣契同心链）
    registerShaped(event, 'tt:warding_bond_box', 'tt:warding_bond_box', [
      'GCG',
      'MSM',
      'GBG'
    ], {
      G: 'additionaladditions:rose_gold_ingot',
      C: 'minecraft:iron_chain',
      M: 'botania:manasteel_ingot',
      S: 'thaumaturge:salis_mundus',
      B: '#c:chests/wooden'
    })

    // 04. 猎印徽记
    registerShaped(event, 'tt:hunters_mark_brooch', 'tt:hunters_mark_brooch', [
      ' F ',
      'LAL',
      'RCR'
    ], {
      F: 'twilightforest:raven_feather',
      L: 'twilightforest:liveroot',
      A: 'thaumaturge:amber',
      R: 'minecraft:redstone',
      C: 'minecraft:compass'
    })

    // 05. 吟游之琴（#c:ingots/silver 兼容 anvilcraft:silver_ingot 等模组银锭）
    registerShaped(event, 'tt:bards_lyre', 'tt:bards_lyre', [
      'WTW',
      'TMT',
      'SNS'
    ], {
      W: 'botania:livingwood_twig',
      T: 'botania:mana_string',
      M: 'minecraft:glistering_melon_slice',
      S: '#c:ingots/silver',
      N: 'minecraft:note_block'
    })

    // 10. 血怒獠牙护手
    registerShaped(event, 'tt:bloodrage_fang_gauntlets', 'tt:bloodrage_fang_gauntlets', [
      'BPB',
      'LRL',
      'DLD'
    ], {
      B: 'minecraft:bone',
      P: 'minecraft:blaze_powder',
      L: 'minecraft:leather',
      R: 'anvilcraft:ruby',
      D: 'graveyard:dark_iron_ingot'
    })
  })
})()
