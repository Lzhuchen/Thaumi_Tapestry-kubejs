// D&D 主题饰品第二批（tt: 11–20）— LootJS 独立附加池（11 / 13 / 19）
// 不修改第一批 server_scripts/tt_dnd_loot.js。
(function () {
  var Identifier = Java.loadClass('net.minecraft.resources.Identifier')
  var BuiltInRegistries = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries')
  var Items = Java.loadClass('net.minecraft.world.item.Items')

  var ENTRIES = [
    {
      key: 'displacer_cloak',
      item: 'tt:displacer_cloak',
      chance: 0.006,
      tables: [
        'minecraft:chests/nether_bridge',
        'minecraft:chests/end_city_treasure',
        'twilightforest:chests/tower_library',
        'twilightforest:chests/tower_enchanting',
        'twilightforest:chests/darktower_cache',
        'twilightforest:chests/darktower_boss'
      ]
    },
    {
      key: 'spider_climb_boots',
      item: 'tt:spider_climb_boots',
      chance: 0.0085,
      tables: [
        'minecraft:chests/abandoned_mineshaft',
        'minecraft:chests/jungle_temple',
        'minecraft:chests/woodland_mansion',
        'minecraft:chests/simple_dungeon',
        'minecraft:chests/stronghold_corridor',
        'minecraft:chests/underwater_ruin_big'
      ]
    },
    {
      key: 'prestidigitation_prism',
      item: 'tt:prestidigitation_prism',
      chance: 0.01,
      tables: [
        'minecraft:chests/village/village_plains_house',
        'minecraft:chests/village/village_desert_house',
        'minecraft:chests/village/village_snowy_house',
        'minecraft:chests/village/village_taiga_house',
        'minecraft:chests/village/village_cartographer',
        'minecraft:chests/shipwreck_treasure',
        'minecraft:chests/shipwreck_supply',
        'minecraft:chests/ruined_portal',
        'minecraft:chests/buried_treasure',
        'minecraft:chests/desert_pyramid'
      ]
    }
  ]

  function addBonusPool(event, tableId, poolName, item, chance) {
    var tid = Identifier.parse(tableId)
    if (!event.hasLootTable(tid)) {
      console.warn('[tt_dnd2] 跳过不存在的战利品表: ' + tableId)
      return false
    }
    event.getLootTable(tid).createPool(function (pool) {
      pool.name(poolName)
      pool.when(function (c) {
        c.randomChance(chance)
      })
      pool.addEntry(LootEntry.of(item))
    })
    return true
  }

  LootJS.lootTables(function (event) {
    var injected = 0
    var i
    var j
    var entry
    var item
    var tableId
    var poolName
    for (i = 0; i < ENTRIES.length; i++) {
      entry = ENTRIES[i]
      item = BuiltInRegistries.ITEM.getValue(Identifier.parse(entry.item))
      if (item == null || item === Items.AIR) {
        console.error('[tt_dnd2] 战利品注入找不到物品: ' + entry.item)
        continue
      }
      for (j = 0; j < entry.tables.length; j++) {
        tableId = entry.tables[j]
        poolName = 'tt_dnd2_' + entry.key + '_' + j
        try {
          if (addBonusPool(event, tableId, poolName, item, entry.chance)) {
            injected++
          }
        } catch (e) {
          console.error('[tt_dnd2] 注入战利品表失败 ' + tableId + ' (' + entry.item + '): ' + e)
        }
      }
    }
    console.info('[tt_dnd2] LootJS 已注入 ' + injected + ' 个第二批宝箱附加池')
  })
})()
