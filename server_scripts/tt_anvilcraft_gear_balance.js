// 秘术织锦 — 铁砧工艺飘升机背包（anvilcraft:ionocraft_backpack）飞行耗电轻度加耗
// 武器伤害与耐候航天套护甲/韧性回调已迁至 startup_scripts/tt_anvilcraft_gear_balance.js（ItemAttributeModifierEvent）。
(function () {
  var $EquipmentSlot = Java.loadClass('net.minecraft.world.entity.EquipmentSlot')
  var $BuiltInRegistries = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries')

  var IONOCRAFT_BACKPACK_ID = 'anvilcraft:ionocraft_backpack'
  var FLIGHT_TIME_EXTRA_DRAIN_TICKS = 20 // 每 40 tick 额外扣减 1 秒（20 ticks）

  var $ModComponents = null
  var $FlightTime = null
  var flightComponentInit = false
  var warnedErrors = {}

  function warnOnce(key, msg) {
    if (warnedErrors[key] === true) return
    warnedErrors[key] = true
    console.warn('[tt_anvilcraft_balance] ' + msg)
  }

  function levelOf(entity) {
    if (entity == null) return null
    try {
      if (typeof entity.level === 'function') return entity.level()
    } catch (e) { }
    try {
      if (entity.level) return entity.level
    } catch (e2) { }
    return null
  }

  function isClientLevel(lvl) {
    if (lvl == null) return true
    try {
      if (typeof lvl.isClientSide === 'function') return Boolean(lvl.isClientSide())
      return Boolean(lvl.isClientSide)
    } catch (e) {
      return true
    }
  }

  function itemIdOf(stack) {
    if (stack == null) return ''
    try {
      if (stack.isEmpty()) return ''
    } catch (e) {
      return ''
    }
    try {
      var key = $BuiltInRegistries.ITEM.getKey(stack.getItem())
      if (key != null) return String(key)
    } catch (e2) { }
    return ''
  }

  function isExemptMode(player) {
    if (player == null) return true
    try {
      if (typeof player.isCreative === 'function' && Boolean(player.isCreative())) return true
    } catch (e) { }
    try {
      if (typeof player.isSpectator === 'function' && Boolean(player.isSpectator())) return true
    } catch (e2) { }
    return false
  }

  function initFlightComponentClasses() {
    if (flightComponentInit) return
    flightComponentInit = true
    try {
      $ModComponents = Java.loadClass('dev.dubhe.anvilcraft.init.item.ModComponents')
      $FlightTime = Java.loadClass('dev.dubhe.anvilcraft.item.property.component.FlightTime')
    } catch (e) {
      warnOnce('loadFlightComp', '无法加载 FlightTime 组件类，跳过飘升机背包额外耗电: ' + e)
    }
  }

  function drainIonocraftFlightTime(player) {
    if (player == null || isExemptMode(player)) return
    var flying = false
    try {
      var abilities = player.getAbilities()
      flying = Boolean(abilities != null && abilities.flying)
    } catch (e) {
      return
    }
    if (!flying) return

    var chest = null
    try { chest = player.getItemBySlot($EquipmentSlot.CHEST) } catch (e2) { return }
    if (itemIdOf(chest) !== IONOCRAFT_BACKPACK_ID) return

    initFlightComponentClasses()
    if ($ModComponents == null || $FlightTime == null) return

    try {
      var compType = $ModComponents.FLIGHT_TIME
      if (compType == null) return
      var ft = chest.get(compType)
      if (ft == null) return
      var curVal = Number(ft.value())
      if (curVal > 1) {
        var nextVal = Math.max(1, curVal - FLIGHT_TIME_EXTRA_DRAIN_TICKS)
        chest.set(compType, new $FlightTime(nextVal))
      }
    } catch (e3) {
      warnOnce('drainFlightTime', '扣减 anvilcraft:flight_time 组件失败，已跳过: ' + e3)
    }
  }

  PlayerEvents.tick(function (event) {
    var player = event.player
    if (player == null || player.tickCount % 40 !== 0) return
    if (isClientLevel(levelOf(player))) return
    drainIonocraftFlightTime(player)
  })
})()
