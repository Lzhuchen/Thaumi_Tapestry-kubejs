// 秘术织锦 — 铁砧工艺（AnvilCraft）基础二级 / 高级材料产出翻倍
// 范围边界：
// - 不修改任何原版/模组矿石倍矿配方（super_heating/raw/*、super_heating/metal_block/*、time_warp/raw_*、smelting/blasting/item_crush 等）
// - 不修改任何粒↔锭↔块可逆互转与充放电循环（如 transcendium_ingot、negative_matter、neutronium_ingot ↔ charged_neutronium_ingot），杜绝刷物品闭环
// - 浮霜/余烬金属（time_warp 16 变体）、稳定中子锭与多相超限物已在 tt_progression_recipes.js 同步翻倍
(function () {
  ServerEvents.generateData('after_mods', function (event) {
    // 基础二级合金 / 玻璃 / 胶合板
    event.json('anvilcraft:recipe/super_heating/brass_ingot', {
      type: 'anvilcraft:super_heating',
      ingredients: [
        { count: 2, items: '#c:ingots/copper' },
        { items: '#c:ingots/zinc' }
      ],
      results: [{ count: 6, id: 'anvilcraft:brass_ingot' }]
    })

    event.json('anvilcraft:recipe/super_heating/bronze_ingot', {
      type: 'anvilcraft:super_heating',
      ingredients: [
        { count: 2, items: '#c:ingots/copper' },
        { items: '#c:ingots/tin' }
      ],
      results: [{ count: 6, id: 'anvilcraft:bronze_ingot' }]
    })

    event.json('anvilcraft:recipe/super_heating/royal_steel_ingot_base', {
      type: 'anvilcraft:super_heating',
      ingredients: [
        { count: 2, items: '#c:ingots/iron' },
        { items: '#c:gems/diamond' },
        { items: '#anvilcraft:gems' }
      ],
      results: [{ count: 2, id: 'anvilcraft:royal_steel_ingot' }]
    })
    event.json('anvilcraft:recipe/super_heating/royal_steel_ingot_bonus_1', {
      type: 'anvilcraft:super_heating',
      ingredients: [
        { count: 2, items: '#c:ingots/iron' },
        { items: '#c:gems/diamond' },
        { items: '#anvilcraft:gems' },
        { items: '#c:gems/amethyst' }
      ],
      results: [{ count: 4, id: 'anvilcraft:royal_steel_ingot' }]
    })
    event.json('anvilcraft:recipe/super_heating/royal_steel_ingot_bonus_2', {
      type: 'anvilcraft:super_heating',
      ingredients: [
        { count: 2, items: '#c:ingots/iron' },
        { items: '#c:gems/diamond' },
        { items: '#anvilcraft:gems' },
        { count: 2, items: '#c:gems/amethyst' }
      ],
      results: [{ count: 6, id: 'anvilcraft:royal_steel_ingot' }]
    })

    event.json('anvilcraft:recipe/super_heating/royal_steel_block_base', {
      type: 'anvilcraft:super_heating',
      ingredients: [
        { count: 2, items: '#c:storage_blocks/iron' },
        { items: '#c:storage_blocks/diamond' },
        { items: '#anvilcraft:gem_blocks' }
      ],
      results: [{ count: 2, id: 'anvilcraft:royal_steel_block' }]
    })
    event.json('anvilcraft:recipe/super_heating/royal_steel_block_bonus_1', {
      type: 'anvilcraft:super_heating',
      ingredients: [
        { count: 2, items: '#c:storage_blocks/iron' },
        { items: '#c:storage_blocks/diamond' },
        { items: '#anvilcraft:gem_blocks' },
        { items: 'minecraft:amethyst_block' }
      ],
      results: [{ count: 4, id: 'anvilcraft:royal_steel_block' }]
    })
    event.json('anvilcraft:recipe/super_heating/royal_steel_block_bonus_2', {
      type: 'anvilcraft:super_heating',
      ingredients: [
        { count: 2, items: '#c:storage_blocks/iron' },
        { items: '#c:storage_blocks/diamond' },
        { items: '#anvilcraft:gem_blocks' },
        { count: 2, items: 'minecraft:amethyst_block' }
      ],
      results: [{ count: 6, id: 'anvilcraft:royal_steel_block' }]
    })

    event.json('anvilcraft:recipe/super_heating/tempering_glass', {
      type: 'anvilcraft:super_heating',
      ingredients: [
        { count: 8, items: 'anvilcraft:quartz_sand' },
        { items: 'anvilcraft:royal_steel_ingot' }
      ],
      results: [{ count: 16, id: 'anvilcraft:tempering_glass' }]
    })
    event.json('anvilcraft:recipe/super_heating/frost_glass', {
      type: 'anvilcraft:super_heating',
      ingredients: [
        { count: 8, items: 'anvilcraft:quartz_sand' },
        { items: '#c:ingots/frost_metal' }
      ],
      results: [{ count: 16, id: 'anvilcraft:frost_glass' }]
    })
    event.json('anvilcraft:recipe/super_heating/ember_glass', {
      type: 'anvilcraft:super_heating',
      ingredients: [
        { count: 8, items: 'anvilcraft:quartz_sand' },
        { items: 'anvilcraft:ember_metal_ingot' }
      ],
      results: [{ count: 16, id: 'anvilcraft:ember_glass' }]
    })

    // 磁铁与胶合板
    event.json('anvilcraft:recipe/charger_charging/magnet_ingot', {
      type: 'anvilcraft:charger_charging',
      ingredient: '#c:ingots/iron',
      power: -4,
      result: { count: 2, id: 'anvilcraft:magnet_ingot' },
      time: 40
    })
    event.json('anvilcraft:recipe/charger_charging/magnet_block', {
      type: 'anvilcraft:charger_charging',
      ingredient: '#c:storage_blocks/iron',
      power: -20,
      result: { count: 2, id: 'anvilcraft:magnet_block' },
      time: 80
    })
    event.json('anvilcraft:recipe/charger_charging/magnet_block_from_ferrite_core_magnet_block', {
      type: 'anvilcraft:charger_charging',
      ingredient: 'anvilcraft:ferrite_core_magnet_block',
      power: -4,
      result: { count: 2, id: 'anvilcraft:magnet_block' },
      time: 40
    })

    event.json('anvilcraft:recipe/item_compress/plywood', {
      type: 'anvilcraft:item_compress',
      ingredients: [
        { count: 4, items: 'anvilcraft:wood_fiber' },
        { items: '#c:resin' }
      ],
      priority: 12,
      results: [{ count: 32, id: 'anvilcraft:plywood' }]
    })

    // 工作台二级 / 高级组件
    event.json('anvilcraft:recipe/circuit_board', {
      type: 'minecraft:crafting_shaped',
      category: 'misc',
      key: {
        R: 'anvilcraft:hardened_resin',
        W: 'anvilcraft:redstone_wire'
      },
      pattern: ['W', 'R'],
      result: { count: 2, id: 'anvilcraft:circuit_board' }
    })
    event.json('anvilcraft:recipe/magnetoelectric_core', {
      type: 'minecraft:crafting_shaped',
      category: 'misc',
      key: {
        A: '#c:ingots/copper',
        B: '#c:glass_blocks/colorless',
        C: 'anvilcraft:hollow_magnet_block'
      },
      pattern: ['ABA', 'BCB', 'ABA'],
      result: { count: 2, id: 'anvilcraft:magnetoelectric_core' }
    })
    event.json('anvilcraft:recipe/empty_capacitor', {
      type: 'minecraft:crafting_shaped',
      category: 'misc',
      key: {
        A: '#c:plates/copper',
        B: '#c:resin'
      },
      pattern: ['A', 'B', 'A'],
      result: { count: 2, id: 'anvilcraft:empty_capacitor' }
    })
    event.json('anvilcraft:recipe/lens', {
      type: 'minecraft:crafting_shaped',
      category: 'misc',
      key: {
        A: 'anvilcraft:royal_steel_ingot',
        B: '#c:glass_blocks/colorless'
      },
      pattern: ['AAA', 'ABA', 'AAA'],
      result: { count: 2, id: 'anvilcraft:lens' }
    })
    event.json('anvilcraft:recipe/ruby_prism', {
      type: 'minecraft:crafting_shaped',
      category: 'misc',
      key: {
        A: 'anvilcraft:royal_steel_ingot',
        B: '#c:storage_blocks/ruby',
        C: '#c:gems/ruby'
      },
      pattern: ['ACA', 'CBC', 'AAA'],
      result: { count: 2, id: 'anvilcraft:ruby_prism' }
    })
    event.json('anvilcraft:recipe/piezoelectric_crystal', {
      type: 'minecraft:crafting_shaped',
      category: 'misc',
      group: 'anvilcraft:piezoelectric_crystal',
      key: {
        A: '#c:ingots/copper',
        B: 'minecraft:quartz_block'
      },
      pattern: ['ABA', ' B ', 'ABA'],
      result: { count: 8, id: 'anvilcraft:piezoelectric_crystal' }
    })
    event.json('anvilcraft:recipe/piezoelectric_crystal_amethyst', {
      type: 'minecraft:crafting_shaped',
      category: 'misc',
      group: 'anvilcraft:piezoelectric_crystal',
      key: {
        A: '#c:ingots/copper',
        B: 'minecraft:amethyst_block'
      },
      pattern: ['ABA', ' B ', 'ABA'],
      result: { count: 8, id: 'anvilcraft:piezoelectric_crystal' }
    })
    event.json('anvilcraft:recipe/heavy_halberd_core', {
      type: 'minecraft:crafting_shaped',
      category: 'misc',
      key: {
        H: 'anvilcraft:heavy_iron_block',
        M: 'anvilcraft:multiphase_matter'
      },
      pattern: ['HHH', 'HMH', 'HHH'],
      result: { count: 2, id: 'anvilcraft:heavy_halberd_core' }
    })
    event.json('anvilcraft:recipe/resonator_core', {
      type: 'minecraft:crafting_shaped',
      category: 'misc',
      key: {
        A: '#c:gems/amethyst',
        E: 'minecraft:echo_shard',
        M: 'anvilcraft:multiphase_matter'
      },
      pattern: ['AEA', 'EME', 'AEA'],
      result: { count: 2, id: 'anvilcraft:resonator_core' }
    })
    event.json('anvilcraft:recipe/monolith_core', {
      type: 'minecraft:crafting_shaped',
      category: 'misc',
      key: {
        A: 'minecraft:anvil',
        M: 'anvilcraft:monolith'
      },
      pattern: ['MAM', ' M '],
      result: { count: 2, id: 'anvilcraft:monolith_core' }
    })
    event.json('anvilcraft:recipe/weatherproof_core', {
      type: 'minecraft:crafting_shaped',
      category: 'equipment',
      key: {
        L: '#c:ingots/lead',
        M: 'anvilcraft:multiphase_matter',
        T: '#c:ingots/titanium'
      },
      pattern: ['LTL', 'TMT', 'LTL'],
      result: { count: 2, id: 'anvilcraft:weatherproof_core' }
    })
  })
})()
