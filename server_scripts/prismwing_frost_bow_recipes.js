// 三阶主线毕业武器《霜虹巨弓》— 合成配方与全三阶附魔继承
// I 阶使用原版工作台（配合 ServerEvents.modifyRecipeResult 继承 minecraft:bow 附魔）；
// II / III 阶使用 Thaumaturge 注魔祭坛（配合 InfusionCraftedEvent 继承上一阶弓的附魔）。
(function () {
  var $BuiltInRegistries = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries')
  var $EnchantmentHelper = Java.loadClass('net.minecraft.world.item.enchantment.EnchantmentHelper')
  var $ItemStack = Java.loadClass('net.minecraft.world.item.ItemStack')
  var $InfusionCraftedEvent = Java.loadClass('com.leclowndu93150.thaumaturge.api.infusion.InfusionCraftedEvent')

  var MODIFY_KEY_T1 = 'prismwing:frost_bow_t1_inherit'

  function itemIdOf(stack) {
    if (stack == null || stack.isEmpty()) return ''
    try {
      var key = $BuiltInRegistries.ITEM.getKey(stack.getItem())
      return key == null ? '' : String(key)
    } catch (e) {
      return ''
    }
  }

  function copyEnchantments(srcStack, dstStack) {
    if (srcStack == null || srcStack.isEmpty() || dstStack == null || dstStack.isEmpty()) return false
    try {
      var ench = $EnchantmentHelper.getEnchantmentsForCrafting(srcStack)
      if (ench == null || ench.isEmpty()) return false
      $EnchantmentHelper.setEnchantments(dstStack, ench)
      return true
    } catch (e) {
      console.error('[PrismWing][FrostBow] 继承附魔失败: ' + e)
      return false
    }
  }

  ServerEvents.recipes(function (event) {
    var thaum = event.recipes.thaumaturge

    // I 阶：霜虹雏弓（原版 3×3 合成台，材料不变，支持继承原版弓附魔）
    event.shaped('prismwing:frost_rainbow_bow_t1', [
      'FLF',
      'DBD',
      'TVT'
    ], {
      B: 'minecraft:bow',
      F: 'anvilcraft:frost_metal_ingot',
      L: 'anvilcraft:lens',
      D: 'botania:dragonstone',
      T: 'thaumaturge:ingot_thaumium',
      V: 'thaumaturge:ingot_void'
    }).modifyResult(MODIFY_KEY_T1).id('prismwing:frost_rainbow_bow_t1')

    // II 阶：霜虹长弓（高阶注魔祭坛，16 件对称台座，不稳定度 8）
    thaum.infusion('prismwing:frost_rainbow_bow_t2', 'prismwing:frost_rainbow_bow_t1', [
      'anvilcraft:frost_metal_block', 'anvilcraft:frost_metal_block',
      'anvilcraft:lens', 'anvilcraft:lens',
      'twilightforest:alpha_yeti_fur', 'twilightforest:alpha_yeti_fur',
      'botania:terrasteel_ingot', 'botania:terrasteel_ingot',
      'thaumaturge:ingot_void', 'thaumaturge:ingot_void',
      'minecraft:dragon_breath', 'minecraft:dragon_breath',
      'enderscape:nebulite', 'enderscape:nebulite',
      'thaumaturgetinker:ichor',
      'upfall:mistglow_crystal'
    ], {
      'thaumaturge:gelum': 96,
      'thaumaturge:lux': 80,
      'thaumaturge:praecantatio': 80,
      'thaumaturge:alienis': 48,
      'thaumaturge:aer': 48,
      'thaumaturge:vitreus': 32
    }).instability(8).id('prismwing:frost_rainbow_bow_t2')

    // III 阶：霜虹巨弓（终局注魔祭坛，16 件台座，不稳定度 11；以 macabre:dead_god_egg 作为最终材料）
    thaum.infusion('prismwing:frost_rainbow_bow_t3', 'prismwing:frost_rainbow_bow_t2', [
      'macabre:dead_god_egg',
      'thaumaturge:primordial_pearl',
      'thaumaturgetinker:ichorium', 'thaumaturgetinker:ichorium',
      'thaumaturgetinker:sky_pearl', 'thaumaturgetinker:sky_pearl',
      'anvilcraft:frost_metal_block', 'anvilcraft:frost_metal_block',
      'anvilcraft:singularity_crystal', 'anvilcraft:singularity_crystal',
      'botania:gaia_ingot', 'botania:gaia_ingot',
      'botania:rune_winter',
      'minecraft:dragon_head',
      'upfall:levitite_ingot',
      'upfall:fold_heart'
    ], {
      'thaumaturge:gelum': 192,
      'thaumaturge:lux': 192,
      'thaumaturge:praecantatio': 160,
      'thaumaturge:alienis': 128,
      'thaumaturge:ordo': 96,
      'thaumaturge:auram': 64
    }).instability(11).id('prismwing:frost_rainbow_bow_t3')
  })

  // I 阶合成台：从合成格的 minecraft:bow 复制附魔到 frost_rainbow_bow_t1
  // KubeJS 8 的 MODIFY_RECIPE_RESULT 必须通过 event.exit(...) 返回非空 ItemStack，
  // 否则 PASS.value() 为 null，会令 Thaumaturge CraftingAspectContributor.beginBuild NPE 崩服。
  ServerEvents.modifyRecipeResult(MODIFY_KEY_T1, function (event) {
    var grid = event.grid
    if (grid == null || event.item == null || event.item.isEmpty()) {
      event.exit(event.item == null ? $ItemStack.EMPTY : event.item)
      return
    }
    var size = grid.size()
    var i
    var slotStack
    var srcBow = null
    for (i = 0; i < size; i++) {
      slotStack = grid.getItem(i)
      if (itemIdOf(slotStack) === 'minecraft:bow') {
        srcBow = slotStack
        break
      }
    }
    if (srcBow == null) {
      event.exit(event.item)
      return
    }
    var out = event.item.copy()
    if (copyEnchantments(srcBow, out)) {
      event.item = out
      event.exit(out)
      return
    }
    event.exit(event.item)
  })

  // II / III 阶注魔祭坛：通过 Thaumaturge 官方事件从中心催化剂复制附魔到新弓
  NativeEvents.onEvent($InfusionCraftedEvent, function (event) {
    var cat = event.getCatalyst()
    var res = event.getResult()
    var catId = itemIdOf(cat)
    var resId = itemIdOf(res)
    var matched =
      (catId === 'prismwing:frost_rainbow_bow_t1' && resId === 'prismwing:frost_rainbow_bow_t2') ||
      (catId === 'prismwing:frost_rainbow_bow_t2' && resId === 'prismwing:frost_rainbow_bow_t3')
    if (!matched) return
    var out = res.copy()
    if (copyEnchantments(cat, out)) {
      event.setResult(out)
    }
  })
})()
