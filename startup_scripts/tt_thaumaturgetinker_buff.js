// 秘术织锦 — 神秘工匠（@thaumaturgetinker）武器伤害与装备防御 +100%（×2.0）
// 置于 startup_scripts：在双端通过 ItemAttributeModifierEvent @ HIGH 优先级统一缩放内置属性修饰符
// 注：仅缩放属性修饰符，不改模组 JAR 内的 KamiArmor.getDefense()，避免额外减伤公式（20×0.0425=85%）溢出至 100% 免疫
(function () {
  var MOD_PREFIX = 'thaumaturgetinker:'
  var BOOST_ATTRS = {
    'minecraft:attack_damage': 2.0,
    'minecraft:armor': 2.0,
    'minecraft:armor_toughness': 2.0
  }

  var $EventPriority = Java.loadClass('net.neoforged.bus.api.EventPriority')
  var $ItemAttributeModifierEvent = Java.loadClass('net.neoforged.neoforge.event.ItemAttributeModifierEvent')
  var $BuiltInRegistries = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries')
  var $Identifier = Java.loadClass('net.minecraft.resources.Identifier')
  var $EquipmentSlotGroup = Java.loadClass('net.minecraft.world.entity.EquipmentSlotGroup')
  var $Attributes = Java.loadClass('net.minecraft.world.entity.ai.attributes.Attributes')
  var $AttributeModifier = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier')
  var $Operation = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier$Operation')

  // 觉醒灵宝四件套额外附加固定 +4 护甲韧性（不参与上述 2.0× 缩放）
  var EXTRA_TOUGHNESS_ITEMS = {
    'thaumaturgetinker:ichorcloth_helm_gem': {
      slot: $EquipmentSlotGroup.HEAD,
      id: $Identifier.parse('tt:ichorcloth_gem_toughness_head'),
      amount: 4.0
    },
    'thaumaturgetinker:ichorcloth_chest_gem': {
      slot: $EquipmentSlotGroup.CHEST,
      id: $Identifier.parse('tt:ichorcloth_gem_toughness_chest'),
      amount: 4.0
    },
    'thaumaturgetinker:ichorcloth_legs_gem': {
      slot: $EquipmentSlotGroup.LEGS,
      id: $Identifier.parse('tt:ichorcloth_gem_toughness_legs'),
      amount: 4.0
    },
    'thaumaturgetinker:ichorcloth_boots_gem': {
      slot: $EquipmentSlotGroup.FEET,
      id: $Identifier.parse('tt:ichorcloth_gem_toughness_feet'),
      amount: 4.0
    }
  }

  var warnedErrors = {}

  function warnOnce(key, msg) {
    if (warnedErrors[key] === true) return
    warnedErrors[key] = true
    console.warn('[tt_tt_buff] ' + msg)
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
    if (itemId.indexOf(MOD_PREFIX) !== 0) return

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
    var mult
    var mod
    var amt
    for (i = 0; i < count; i++) {
      entry = mods.get(i)
      if (entry == null) continue
      attrHolder = entry.attribute()
      attrId = attrIdOf(attrHolder)
      mult = BOOST_ATTRS[attrId]
      if (mult === undefined) continue
      mod = entry.modifier()
      if (mod == null) continue
      amt = Number(mod.amount())
      if (!(amt > 0)) continue
      toReplace.push({
        attr: attrHolder,
        id: mod.id(),
        amount: amt * mult,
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

    var extra = EXTRA_TOUGHNESS_ITEMS[itemId]
    if (extra !== undefined) {
      try {
        event.removeModifier($Attributes.ARMOR_TOUGHNESS, extra.id)
        event.addModifier(
          $Attributes.ARMOR_TOUGHNESS,
          new $AttributeModifier(extra.id, extra.amount, $Operation.ADD_VALUE),
          extra.slot
        )
      } catch (e7) {
        warnOnce('extraToughness', '附加护甲韧性失败 (' + itemId + '): ' + e7)
      }
    }
  })
})()
