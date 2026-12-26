// 秘术织锦 — 飞行药水时长调整（服务端运行期生效，无需反射或修改注册表）
// - apothic_attributes:flying            -> 3:00 (3600 ticks)
// - apothic_attributes:long_flying       -> 5:00 (6000 ticks)
// - apothic_attributes:extra_long_flying -> 8:00 (9600 ticks)
// - astral_dimension:flight_potion       -> 6:00 (7200 ticks)
// 兼容普通/喷溅/滞留/药箭及自定义 NBT 药水（不干涉无限时长 duration = -1）。
(function () {
  var EXACT_DURATION_MAP = {
    'apothic_attributes:flying': {
      9600: 3600,  // flying 普通/喷溅: 08:00 -> 03:00
      18000: 6000, // long_flying 普通/喷溅: 15:00 -> 05:00
      36000: 9600, // extra_long_flying 普通/喷溅: 30:00 -> 08:00
      2400: 900,   // flying 滞留 (0.25x): 02:00 -> 00:45
      9000: 2400,  // extra_long_flying 滞留 (0.25x): 07:30 -> 02:00
      1200: 450,   // flying 药箭 (0.125x): 01:00 -> 00:22
      2250: 750,   // long_flying 药箭 (0.125x): 01:52 -> 00:37
      4500: 1500   // long_flying 滞留 (0.25x): 03:45 -> 01:15（与 extra_long_flying 药箭同为 4500t）
    },
    'astral_dimension:flight': {
      8000: 7200,  // flight_potion 普通/喷溅: 06:40 -> 06:00
      2000: 1800,  // 滞留 (0.25x): 01:40 -> 01:30
      1000: 900    // 药箭 (0.125x): 00:50 -> 00:45
    }
  }

  var EFFECT_CAPS = {
    'apothic_attributes:flying': 9600, // 8 分钟上限（替换时兜底）
    'astral_dimension:flight': 7200    // 6 分钟上限（兜底其他未知来源）
  }

  var ASTRAL_FLIGHT_ID_STR = 'astral_dimension:flight'

  var $Priority = Java.loadClass('net.neoforged.bus.api.EventPriority')
  var $MobEffectEventApplicable = Java.loadClass('net.neoforged.neoforge.event.entity.living.MobEffectEvent$Applicable')
  var $ApplicableResult = Java.loadClass('net.neoforged.neoforge.event.entity.living.MobEffectEvent$Applicable$Result')
  var $MobEffectInstance = Java.loadClass('net.minecraft.world.effect.MobEffectInstance')
  var $BuiltInRegistries = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries')
  var $Identifier = Java.loadClass('net.minecraft.resources.Identifier')

  var ASTRAL_FLIGHT_ID = $Identifier.parse(ASTRAL_FLIGHT_ID_STR)
  var cachedAstralFlight = null
  var warnedMissing = false
  var inReplace = false

  function getAstralFlightHolder() {
    if (cachedAstralFlight != null) return cachedAstralFlight
    try {
      var opt = $BuiltInRegistries.MOB_EFFECT['get(net.minecraft.resources.Identifier)'](ASTRAL_FLIGHT_ID)
      if (opt != null && opt.isPresent()) {
        cachedAstralFlight = opt.get()
        return cachedAstralFlight
      }
    } catch (e) {
      if (!warnedMissing) {
        warnedMissing = true
        console.warn('[tt_flight_cap] 获取 astral_dimension:flight 失败: ' + e)
      }
    }
    if (!warnedMissing) {
      warnedMissing = true
      console.warn('[tt_flight_cap] 未找到 astral_dimension:flight 效果，跳过替换')
    }
    return null
  }

  function effectIdOf(inst) {
    if (inst == null) return ''
    try {
      var holder = inst.getEffect()
      if (holder == null) return ''
      var opt = holder.unwrapKey()
      if (opt != null && opt.isPresent()) {
        return String(opt.get().identifier())
      }
    } catch (e) { }
    return ''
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

  NativeEvents.onEvent($Priority.HIGH, $MobEffectEventApplicable, function (event) {
    if (inReplace) return
    var entity = event.getEntity()
    if (entity == null) return
    var lvl = null
    try { lvl = typeof entity.level === 'function' ? entity.level() : entity.level } catch (e) { }
    if (isClientLevel(lvl)) return

    var inst = event.getEffectInstance()
    if (inst == null) return
    var eid = effectIdOf(inst)
    var cap = EFFECT_CAPS[eid]
    if (cap === undefined) return

    var isCreativeFlying = (eid === 'apothic_attributes:flying')
    var isInfinite = false
    try { isInfinite = Boolean(inst.isInfiniteDuration()) } catch (e2) { }

    var dur = 0
    try { dur = Number(inst.getDuration()) } catch (e3) { return }
    var targetDur = dur

    if (!isInfinite) {
      var map = EXACT_DURATION_MAP[eid]
      if (map && map[dur] !== undefined) {
        targetDur = map[dur]
      } else if (dur > cap) {
        targetDur = cap
      }
    }

    if (!isCreativeFlying && targetDur === dur) return

    // 将神化「创造模式飞行」统一替换为星界维度「飞行」（astral_dimension:flight）
    var targetHolder = inst.getEffect()
    if (isCreativeFlying) {
      var astralHolder = getAstralFlightHolder()
      if (astralHolder != null) {
        targetHolder = astralHolder
      } else if (targetDur === dur) {
        return
      }
    }

    event.setResult($ApplicableResult.DO_NOT_APPLY)
    inReplace = true
    try {
      entity.addEffect(new $MobEffectInstance(
        targetHolder,
        targetDur,
        inst.getAmplifier(),
        inst.isAmbient(),
        inst.isVisible(),
        inst.showIcon()
      ))
    } finally {
      inReplace = false
    }
  })
})()
