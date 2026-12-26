// 秘术织锦 — 铁砧工艺（AnvilCraft）全阶段「非科技 / 魔法探索替代合成」
// 原则：全部为新增工作台配方（不删除原有科技产线配方），统一使用 tt:anvilcraft_alt/* ID 前缀。
(function () {
  ServerEvents.recipes(function (event) {
    // 1. 磁铁锭 ×2（无序）
    event.shapeless(Item.of('anvilcraft:magnet_ingot', 2), [
      'minecraft:iron_ingot',
      'minecraft:iron_ingot',
      'minecraft:redstone',
      'minecraft:redstone',
      'botania:manasteel_ingot'
    ]).id('tt:anvilcraft_alt/magnet_ingot')

    // 2. 诅咒金锭 ×2（无序）
    event.shapeless(Item.of('anvilcraft:cursed_gold_ingot', 2), [
      'minecraft:gold_ingot',
      'minecraft:gold_ingot',
      'minecraft:gold_ingot',
      'minecraft:gold_ingot',
      'graveyard:corruption',
      'graveyard:corruption',
      'thaumaturge:salis_mundus'
    ]).id('tt:anvilcraft_alt/cursed_gold_ingot')

    // 3. 皇家钢锭 ×2（有序 3×3）
    event.shaped(Item.of('anvilcraft:royal_steel_ingot', 2), [
      'IGI',
      'D N',
      'IGI'
    ], {
      I: 'minecraft:iron_ingot',
      G: 'minecraft:gold_ingot',
      D: 'minecraft:diamond',
      N: 'twilightforest:naga_scale'
    }).id('tt:anvilcraft_alt/royal_steel_ingot')

    // 4. 浮霜金属锭 ×2（有序 3×3）
    event.shaped(Item.of('anvilcraft:frost_metal_ingot', 2), [
      'BYB',
      'R R',
      ' M '
    ], {
      R: 'anvilcraft:royal_steel_ingot',
      Y: 'twilightforest:alpha_yeti_fur',
      B: 'minecraft:blue_ice',
      M: 'botania:manasteel_ingot'
    }).id('tt:anvilcraft_alt/frost_metal_ingot')

    // 5. 余烬金属锭 ×2（有序 3×3）
    event.shaped(Item.of('anvilcraft:ember_metal_ingot', 2), [
      'FBF',
      'TNT',
      ' B '
    ], {
      N: 'minecraft:netherite_ingot',
      F: 'twilightforest:fiery_ingot',
      T: 'thaumaturge:ingot_thaumium',
      B: 'minecraft:blaze_rod'
    }).id('tt:anvilcraft_alt/ember_metal_ingot')

    // 6. 稳态中子锭 ×1（有序 3×3）
    event.shaped('anvilcraft:stable_neutronium_ingot', [
      'VLV',
      'NSN',
      'ELE'
    ], {
      V: 'thaumaturge:ingot_void',
      L: 'upfall:levitite_ingot',
      N: 'enderscape:nebulite',
      E: '#botania:elementium_ingots',
      S: 'minecraft:nether_star'
    }).id('tt:anvilcraft_alt/stable_neutronium_ingot')

    // 7. 超限合金锭 ×1（有序 3×3）
    event.shaped('anvilcraft:transcendium_ingot', [
      'SPS',
      'AVA',
      'TBT'
    ], {
      S: 'anvilcraft:stable_neutronium_ingot',
      V: 'the_deep_void:voidrium_alloy',
      A: 'astral_dimension:astranite_ingot',
      T: 'botania:terrasteel_ingot',
      B: 'minecraft:netherite_block',
      P: 'thaumaturge:primordial_pearl'
    }).id('tt:anvilcraft_alt/transcendium_ingot')

    // 8. 多相超限合金 ×1（有序 3×3）
    event.shaped('anvilcraft:multiphase_transcendium', [
      'TCT',
      'IFI',
      'TCT'
    ], {
      T: 'anvilcraft:transcendium_ingot',
      C: '#tt:act4_abyss_catalyst',
      I: 'thaumaturgetinker:ichor',
      F: 'upfall:fold_heart'
    }).id('tt:anvilcraft_alt/multiphase_transcendium')
  })
})()
