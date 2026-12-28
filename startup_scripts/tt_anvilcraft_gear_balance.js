// 秘术织锦 — 铁砧工艺（@anvilcraft）武器伤害与耐候航天套属性回调
// 置于 startup_scripts：在双端通过 ItemAttributeModifierEvent @ HIGH 优先级统一修改内置属性修饰符，
// 写法与 tt_thaumaturgetinker_buff.js 一致（原生同步面板数值，无需额外 Tooltip 脚本）。
(function () {
  var WEAPON_DAMAGE_MULT = {
    'anvilcraft:amethyst_sword': 0.67,
    'anvilcraft:amethyst_axe': 0.67,
    'anvilcraft:anvil_hammer': 0.67,
    'anvilcraft:royal_anvil_hammer': 0.67,
    'anvilcraft:frost_anvil_hammer': 0.67,
    'anvilcraft:ember_anvil_hammer': 0.67,
    'anvilcraft:transcendence_anvil_hammer': 0.67,
    'anvilcraft:royal_steel_sword': 0.5695,
    'anvilcraft:royal_steel_axe': 0.5695,
    'anvilcraft:frost_metal_sword': 0.536,
    'anvilcraft:frost_metal_axe': 0.536,
    'anvilcraft:frost_metal_heavy_halberd': 0.536,
    'anvilcraft:frost_metal_resonator': 0.536,
    'anvilcraft:ember_metal_sword': 0.536,
    'anvilcraft:ember_metal_axe': 0.536,
    'anvilcraft:ember_metal_heavy_halberd': 0.536,
    'anvilcraft:ember_metal_resonator': 0.536,
    'anvilcraft:transcendence_heavy_halberd': 0.5025,
    'anvilcraft:transcendence_resonator': 0.5025
  }

  var WEATHERPROOF_PIECES = {
    'anvilcraft:weatherproof_spacesuit_helmet': true,
    'anvilcraft:weatherproof_spacesuit_chestplate': true,
    'anvilcraft:weatherproof_spacesuit_leggings': true,
    'anvilcraft:weatherproof_spacesuit_boots': true
  }

  var WEATHERPROOF_ARMOR_DELTA = {
    'minecraft:armor': -1.0,
    'minecraft:armor_toughness': -0.5
  }

  var WEATHERPROOF_ARMOR_MULT = {
    'minecraft:armor': 1.0,
    'minecraft:armor_toughness': 0.5
  }

  var $EventPriority = Java.loadClass('net.neoforged.bus.api.EventPriority')
  var $ItemAttributeModifierEvent = Java.loadClass('net.neoforged.neoforge.event.ItemAttributeModifierEvent')
  var $BuiltInRegistries = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries')
  var $AttributeModifier = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier')

  var warnedErrors = {}

  function warnOnce(key, msg) {
    if (warnedErrors[key] === true) return
    warnedErrors[key] = true
    console.warn('[tt_ac_gear] ' + msg)
  }

  function attrIdOf(attrHolder) {
    if (attrHolder == null) return ''
    try {
      var optKey = attrHolder.unwrapKey()
      if (optKey != null && optKey.isPresent()) {
        return String(optKey.get().identifier())
      }
    } catch (e) {
      warnOnce('attrKey', '读取属性 ID 失败: ' + e)
    }
    return ''
  }

  NativeEvents.onEvent($EventPriority.HIGH, $ItemAttributeModifierEvent, function (event) {
    var stack = event.getItemStack()
    if (stack == null) return
    try {
      if (stack.isEmpty()) return
    } catch (e) {
      return
    }

    var item = null
    try { item = stack.getItem() } catch (e2) { return }
    if (item == null) return

    var itemId = ''
    try {
      var key = $BuiltInRegistries.ITEM.getKey(item)
      if (key != null) itemId = String(key)
    } catch (e3) {
      warnOnce('itemKey', '读取物品 ID 失败: ' + e3)
      return
    }

    var dmgMult = WEAPON_DAMAGE_MULT[itemId]
    var isWeatherproof = (WEATHERPROOF_PIECES[itemId] === true)
    if (dmgMult === undefined && !isWeatherproof) return

    var mods = null
    try { mods = event.getModifiers() } catch (e4) {
      warnOnce('getMods', '读取 getModifiers 失败: ' + e4)
      return
    }
    if (mods == null) return

    var count = 0
    try { count = Number(mods.size()) } catch (e5) { return }
    if (count <= 0) return

    var toReplace = []
    var i
    var entry
    var attrHolder
    var attrId
    var mod
    var amt
    var nextAmt
    var delta
    for (i = 0; i < count; i++) {
      entry = mods.get(i)
      if (entry == null) continue
      attrHolder = entry.attribute()
      attrId = attrIdOf(attrHolder)
      mod = entry.modifier()
      if (mod == null) continue
      amt = Number(mod.amount())
      if (!(amt > 0)) continue

      if (dmgMult !== undefined && attrId === 'minecraft:attack_damage') {
        nextAmt = amt * dmgMult
      } else if (isWeatherproof && WEATHERPROOF_ARMOR_DELTA[attrId] !== undefined) {
        delta = WEATHERPROOF_ARMOR_DELTA[attrId]
        nextAmt = Math.max(0, amt + delta) * (WEATHERPROOF_ARMOR_MULT[attrId] !== undefined ? WEATHERPROOF_ARMOR_MULT[attrId] : 1.0)
      } else {
        continue
      }

      toReplace.push({
        attr: attrHolder,
        id: mod.id(),
        amount: nextAmt,
        op: mod.operation(),
        slot: entry.slot()
      })
    }

    for (i = 0; i < toReplace.length; i++) {
      var r = toReplace[i]
      try {
        event.replaceModifier(r.attr, new $AttributeModifier(r.id, r.amount, r.op), r.slot)
      } catch (e6) {
        warnOnce('replaceMod', 'replaceModifier 失败 (' + itemId + '): ' + e6)
      }
    }
  })
})()
