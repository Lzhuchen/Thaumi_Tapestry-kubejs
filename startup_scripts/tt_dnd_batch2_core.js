// D&D 主题饰品第二批（tt: 11–20）— 核心运行时逻辑
// 遵循 MC 26.1.2 / NeoForge 26.1.2.130 / KubeJS 26.1.2-8.0.8 / Rhino 2101.2.8 / KubeCurios 1.5.0
// 独立于第一批 tt_dnd_core.js，不改动第一批 01–10 的任何行为。
var ttDnd2 = (function () {
  var UUID = Java.loadClass('java.util.UUID')
  var Collections = Java.loadClass('java.util.Collections')
  var CuriosCapability = Java.loadClass('top.theillusivec4.curios.api.CuriosCapability')
  var CurioGlow = Java.loadClass('com.aurelith.kubecurios.visual.CurioGlow')
  var ServerPlayer = Java.loadClass('net.minecraft.server.level.ServerPlayer')
  var Player = Java.loadClass('net.minecraft.world.entity.player.Player')
  var LivingEntity = Java.loadClass('net.minecraft.world.entity.LivingEntity')
  var Entity = Java.loadClass('net.minecraft.world.entity.Entity')
  var Mob = Java.loadClass('net.minecraft.world.entity.Mob')
  var Animal = Java.loadClass('net.minecraft.world.entity.animal.Animal')
  var Enemy = Java.loadClass('net.minecraft.world.entity.monster.Enemy')
  var NeutralMob = Java.loadClass('net.minecraft.world.entity.NeutralMob')
  var TamableAnimal = Java.loadClass('net.minecraft.world.entity.TamableAnimal')
  var OwnableEntity = Java.loadClass('net.minecraft.world.entity.OwnableEntity')
  var AbstractHorse = Java.loadClass('net.minecraft.world.entity.animal.equine.AbstractHorse')
  var Villager = Java.loadClass('net.minecraft.world.entity.npc.villager.Villager')
  var ArmorStand = Java.loadClass('net.minecraft.world.entity.decoration.ArmorStand')
  var EquipmentSlot = Java.loadClass('net.minecraft.world.entity.EquipmentSlot')
  var MobEffects = Java.loadClass('net.minecraft.world.effect.MobEffects')
  var MobEffectInstance = Java.loadClass('net.minecraft.world.effect.MobEffectInstance')
  var Attributes = Java.loadClass('net.minecraft.world.entity.ai.attributes.Attributes')
  var AttributeModifier = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier')
  var Operation = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier$Operation')
  var ParticleTypes = Java.loadClass('net.minecraft.core.particles.ParticleTypes')
  var DustParticleOptions = Java.loadClass('net.minecraft.core.particles.DustParticleOptions')
  var SoundEvents = Java.loadClass('net.minecraft.sounds.SoundEvents')
  var SoundSource = Java.loadClass('net.minecraft.sounds.SoundSource')
  var DamageTypeTags = Java.loadClass('net.minecraft.tags.DamageTypeTags')
  var EntityTypeTags = Java.loadClass('net.minecraft.tags.EntityTypeTags')
  var Registries = Java.loadClass('net.minecraft.core.registries.Registries')
  var BuiltInRegistries = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries')
  var ResourceKey = Java.loadClass('net.minecraft.resources.ResourceKey')
  var Identifier = Java.loadClass('net.minecraft.resources.Identifier')
  var DataComponents = Java.loadClass('net.minecraft.core.component.DataComponents')
  var CustomData = Java.loadClass('net.minecraft.world.item.component.CustomData')
  var CompoundTag = Java.loadClass('net.minecraft.nbt.CompoundTag')
  var Component = Java.loadClass('net.minecraft.network.chat.Component')
  var BlockPos = Java.loadClass('net.minecraft.core.BlockPos')
  var Blocks = Java.loadClass('net.minecraft.world.level.block.Blocks')
  var ClipContext = Java.loadClass('net.minecraft.world.level.ClipContext')
  var ClipBlock = Java.loadClass('net.minecraft.world.level.ClipContext$Block')
  var ClipFluid = Java.loadClass('net.minecraft.world.level.ClipContext$Fluid')
  var HitResultType = Java.loadClass('net.minecraft.world.phys.HitResult$Type')
  var Vec3 = Java.loadClass('net.minecraft.world.phys.Vec3')
  var AABB = Java.loadClass('net.minecraft.world.phys.AABB')
  var Priority = Java.loadClass('net.neoforged.bus.api.EventPriority')

  var LootrAPI = null
  var ILootrBlockEntity = null
  var ILootrEntity = null
  var LootrItemFrame = null
  try {
    LootrAPI = Java.loadClass('noobanidus.mods.lootr.common.api.LootrAPI')
    ILootrBlockEntity = Java.loadClass('noobanidus.mods.lootr.common.api.data.blockentity.ILootrBlockEntity')
    ILootrEntity = Java.loadClass('noobanidus.mods.lootr.common.api.data.entity.ILootrEntity')
    try {
      LootrItemFrame = Java.loadClass('noobanidus.mods.lootr.common.entity.LootrItemFrame')
    } catch (eFrame) {
      LootrItemFrame = null
    }
  } catch (eLootr) {
    console.warn('[tt_dnd2] 未检测到 Lootr API，辨识单片镜将无法扫描战利品容器: ' + eLootr)
  }

  var ID = {
    CLOAK: 'tt:displacer_cloak',
    FEATHER: 'tt:feather_fall_cape',
    SPIDER: 'tt:spider_climb_boots',
    MISTY: 'tt:misty_step_boots',
    SMITE: 'tt:smite_signet',
    BERSERKER: 'tt:berserker_bracers',
    OGRE: 'tt:ogre_power_gauntlets',
    WHISPER: 'tt:beast_whisper_pendant',
    PRISM: 'tt:prestidigitation_prism',
    MONOCLE: 'tt:identify_monocle'
  }

  var SYNC_CHANNEL = 'tt:dnd2_sync'
  var EFFECT_CONC_ID = Identifier.parse('tt:arcane_concentration')
  var DMG_BOND_SYNC = ResourceKey.create(Registries.DAMAGE_TYPE, Identifier.parse('tt:warding_bond_sync'))
  var DMG_BOND_BACKLASH = ResourceKey.create(Registries.DAMAGE_TYPE, Identifier.parse('tt:warding_bond_backlash'))

  var MOD_MISTY_SPEED = Identifier.parse('tt:misty_step_speed')
  var MOD_BERSERKER_ARMOR = Identifier.parse('tt:berserker_armor')
  var MOD_BERSERKER_TOUGH = Identifier.parse('tt:berserker_toughness')
  var MOD_BERSERKER_DMG = Identifier.parse('tt:berserker_damage')

  var REMOVE_MOD_SIG = 'removeModifier(net.minecraft.resources.Identifier)'
  var PLAY_SOUND_SIG = 'playSound(net.minecraft.world.entity.Entity,double,double,double,net.minecraft.sounds.SoundEvent,net.minecraft.sounds.SoundSource,float,float)'
  var WHISPER_GLOW_KEY = 'tt:beast_whisper'

  var ARMOR_SLOTS = [EquipmentSlot.HEAD, EquipmentSlot.CHEST, EquipmentSlot.LEGS, EquipmentSlot.FEET]

  var ANIMAL_QUOTES = {
    wolf: ['“风里有骨头的香味。”', '“你不是头狼，但勉强还行。”'],
    cat: ['“高处的箱子挺暖和。”', '“呼噜……今天勉强准你摸一下。”'],
    fox: ['“有浆果吗？没有我就睡觉了。”', '“你的靴子带很亮呢。”'],
    bee: ['“嗡……花蜜快满了，别慌。”', '“你闻起来像阳光下的蒲公英。”'],
    cow: ['“哞——今天的草格外嫩。”', '“别总盯着我的铃铛看。”'],
    sheep: ['“这身羊毛刚好能挡住寒风。”', '“咩，你今天换了新斗篷？”'],
    pig: ['“地下好像有什么香喷喷的根茎。”', '“哼哧，有胡萝卜吗？”'],
    chicken: ['“咯咯，刚才那片羽毛算送你的。”', '“天要亮了，早点出发吧。”'],
    horse: ['“马蹄痒了，想跑一趟远路。”', '“风向不错，适合疾驰。”'],
    llama: ['“嗯，你的披风品味还可以。”', '“别挤，我需要优雅的社交距离。”'],
    panda: ['“咔嚓……竹子真甜。”', '“打个滚比战斗重要多了。”'],
    polar_bear: ['“冰下的鱼群正往北游。”', '“离幼崽远一点，其余都好说。”'],
    goat: ['“这面悬崖看起来很好跳。”', '“咩——要来比比谁先上山顶？”'],
    parrot: ['“叽！刚才有脚步声！”', '“学我叫一声，就一声！”'],
    rabbit: ['“耳朵听见三里外有风吹草动。”', '“别动，草丛里好像有蒲公英。”'],
    turtle: ['“海浪会记得每一片沙滩。”', '“慢一点，反而能活很久。”'],
    axolotl: ['“气泡真好玩，咕噜。”', '“你看起来不太会游泳呢。”'],
    frog: ['“呱，今晚的萤火虫一定很肥。”', '“荷叶摇摇晃晃的，挺舒服。”'],
    camel: ['“沙子烫脚，还是慢悠悠走吧。”', '“坐稳了，别打瞌睡。”'],
    sniffer: ['“古老的泥土里有花朵的气息。”', '“呼……这片味道很熟悉。”'],
    armadillo: ['“遇事不决先缩成球。”', '“壳擦得锃亮，不怕磕碰。”'],
    default: ['“它歪着头，似乎听懂了你的招呼。”', '“林间的微风捎来一声轻快的呜咽。”']
  }

  var TRICK_QUOTES = [
    '指尖绽开一簇彩色星屑，又在风里化作雾气。',
    '空气里忽然多出一丝焦糖爆米花的甜香。',
    '一串细碎的铃音绕着你转了一圈后悄然散去。',
    '几片虚幻的彩虹花瓣在面前打了个旋儿。',
    '你的袖口短暂飘起一阵清爽的薄荷凉风。',
    '掌心浮现一朵小小的光火花，眨眼熄灭。'
  ]

  // 服务端运行时状态表（均在登出 / 停服时清理）
  var cloakBrokenUntil = new Map()   // uuid -> tick
  var cloakDodgeIcd = new Map()      // uuid -> tick
  var featherAirJumped = new Set()   // uuid (滞空已二段跳)
  var spiderWearers = new Set()      // uuid
  var spiderWarnAt = new Map()       // uuid -> tick
  var mistySpeedUntil = new Map()    // uuid -> tick
  var smiteActive = new Map()        // uuid -> { expireAt, vfxId }
  var pendingSmite = new Map()       // attackerUuid -> { targetUuid, extra, isUndead, tick }
  var berserkerState = new Map()     // uuid -> 'none' | 'naked' | 'armored'
  var whisperWearers = new Set()     // uuid
  var whisperLastQuote = new Map()   // uuid -> tick
  var provokedAnimals = new Map()    // playerUuid|mobUuid -> expireAt
  var monocleScanCache = new Map()   // uuid -> count
  var monocleLastScan = new Map()    // uuid -> tick
  var monocleTracking = new Map()    // uuid -> { dim, boxId, lineId, scanId, dataId, pos, entityId, isEntity, expireAt, lastUpd }

  var clientState = null

  global.ttDnd2SetClientState = function (tag, player) {
    if (tag == null) {
      clientState = null
      return
    }
    var recv = 0
    try {
      if (player != null && player.level != null) {
        recv = Number(player.level.getLevelData().getGameTime())
      }
    } catch (e) {}
    clientState = {
      recvTick: recv,
      cloakBrokenRem: Number(tag.getIntOr('clRem', 0)),
      featherEquipped: Boolean(tag.getBooleanOr('feEq', false)),
      spiderEquipped: Boolean(tag.getBooleanOr('spEq', false)),
      smiteRem: Number(tag.getIntOr('smRem', 0)),
      monocleRem: Number(tag.getIntOr('moRem', 0))
    }
  }
  try {
    if (typeof global.put === 'function') global.put('ttDnd2SetClientState', global.ttDnd2SetClientState)
  } catch (e) {}

  // ===== 通用工具 =====

  var errCounts = {}
  function logErr(key, msg) {
    var c = (errCounts[key] || 0) + 1
    errCounts[key] = c
    if (c <= 10) console.error('[tt_dnd2] ' + msg + ' (#' + c + ')')
  }

  function mapKeys(m) {
    var out = []
    if (m == null) return out
    m.forEach(function (_, k) { out.push(k) })
    return out
  }

  function setValues(s) {
    var out = []
    if (s == null) return out
    s.forEach(function (v) { out.push(v) })
    return out
  }

  function entityUuid(entity) {
    if (entity == null) return ''
    try { if (entity.uuid != null) return String(entity.uuid) } catch (e) {}
    try {
      if (typeof entity.getUUID === 'function') {
        var u = entity.getUUID()
        if (u != null) return String(u.toString())
      }
    } catch (e2) {}
    return ''
  }

  function getPitchYaw(entity) {
    if (entity == null) return { pitch: 0.0, yaw: 0.0 }
    try {
      var rot = entity.getRotationVector()
      if (rot != null) return { pitch: Number(rot.x), yaw: Number(rot.y) }
    } catch (e) {}
    try {
      var look = entity.getLookAngle()
      if (look != null) {
        var horiz = Math.sqrt(look.x() * look.x() + look.z() * look.z())
        return {
          pitch: Math.atan2(-look.y(), Math.max(1e-6, horiz)) * 180.0 / Math.PI,
          yaw: Math.atan2(-look.x(), look.z()) * 180.0 / Math.PI
        }
      }
    } catch (e2) {}
    return { pitch: 0.0, yaw: 0.0 }
  }

  function isServerPlayer(entity) {
    return entity instanceof ServerPlayer && !entity.isSpectator() && !entity.isRemoved()
  }

  function overworldNow(server) {
    if (server == null) return 0
    try {
      var ow = server.overworld()
      if (ow != null) {
        var ld = ow.getLevelData()
        if (ld != null) return Number(ld.getGameTime())
      }
    } catch (e) {}
    try { return Number(server.getTickCount()) } catch (e2) {}
    return 0
  }

  function playerNow(player) {
    if (player == null || player.level == null) return 0
    var srv = player.level.getServer()
    if (srv != null) return overworldNow(srv)
    try {
      var ld = player.level.getLevelData()
      if (ld != null) return Number(ld.getGameTime())
    } catch (e) {}
    return 0
  }

  function dimId(level) {
    if (level == null) return ''
    try { return String(level.dimension().identifier()) } catch (e) {}
    try { return String(level.getDimension()) } catch (e2) {}
    return ''
  }

  function findPlayerByUuid(server, uuidStr) {
    if (server == null || !uuidStr) return null
    try {
      var found = server.getPlayerList().getPlayer(UUID.fromString(uuidStr))
      if (found != null) return found
    } catch (e) {}
    return null
  }

  function findLevelByDim(server, dimKey) {
    if (server == null || !dimKey) return null
    try {
      var lk = ResourceKey.create(Registries.DIMENSION, Identifier.parse(dimKey))
      var lvl = server.getLevel(lk)
      if (lvl != null) return lvl
    } catch (e) {}
    return null
  }

  function sendActionBar(player, text, color) {
    if (!isServerPlayer(player) || !text) return
    try {
      player.sendOverlayMessage(Component.literal(text).withColor(color || 0xFFFFFF))
    } catch (e) {
      logErr('actionBar', '发送动作栏失败: ' + e)
    }
  }

  function safeSound(name) {
    try { return SoundEvents[name] || null } catch (e) { return null }
  }

  function unwrapSound(s) {
    if (s == null) return null
    return typeof s.value === 'function' ? s.value() : s
  }

  function playSound(level, x, y, z, sound, volume, pitch) {
    var ev = unwrapSound(sound)
    if (ev == null || level == null) return
    try {
      level[PLAY_SOUND_SIG](null, x, y, z, ev, SoundSource.PLAYERS, volume, pitch)
    } catch (e) {}
  }

  function sourceEntityOf(src) {
    if (src == null) return null
    try { if (typeof src.getActual === 'function') return src.getActual() } catch (e) {}
    try { if (typeof src.getEntity === 'function') return src.getEntity() } catch (e2) {}
    return null
  }

  function directEntityOf(src) {
    if (src == null) return null
    try { if (typeof src.getImmediate === 'function') return src.getImmediate() } catch (e) {}
    try { if (typeof src.getDirectEntity === 'function') return src.getDirectEntity() } catch (e2) {}
    return null
  }

  function isBondDamage(src) {
    if (src == null) return false
    try { return Boolean(src.is(DMG_BOND_SYNC) || src.is(DMG_BOND_BACKLASH)) } catch (e) { return false }
  }

  function isDirectMelee(src, attacker) {
    if (src == null || attacker == null) return false
    if (directEntityOf(src) !== attacker || sourceEntityOf(src) !== attacker) return false
    if (src.is(DamageTypeTags.IS_PROJECTILE) || src.is(DamageTypeTags.IS_EXPLOSION) || src.is(DamageTypeTags.IS_FIRE)) return false
    if (isBondDamage(src)) return false
    return true
  }

  function postHealthDamage(event) {
    if (typeof event.getHealthDamage === 'function') return Number(event.getHealthDamage())
    if (typeof event.getOriginalDamage === 'function') return Number(event.getOriginalDamage())
    return 0
  }

  function setTransientAttr(entity, attrHolder, modId, amount, op) {
    if (entity == null) return
    var inst = entity.getAttribute(attrHolder)
    if (inst == null) return
    inst.addOrUpdateTransientModifier(new AttributeModifier(modId, amount, op))
  }

  function removeTransientAttr(entity, attrHolder, modId) {
    if (entity == null) return
    var inst = entity.getAttribute(attrHolder)
    if (inst == null) return
    inst[REMOVE_MOD_SIG](modId)
  }

  function getFirstActiveStack(player, slot, itemId) {
    if (player == null || player.isSpectator() || player.isRemoved()) return null
    var inv = player.getCapability(CuriosCapability.INVENTORY)
    if (inv == null) return null
    var handler = inv.getCurios().get(slot)
    if (handler == null) return null
    var stacks = handler.getStacks()
    var count = stacks.getSlots()
    var i
    var stack
    for (i = 0; i < count; i++) {
      if (!inv.isSlotActive(slot, i)) continue
      stack = stacks.getStackInSlot(i)
      if (stack == null || stack.isEmpty()) continue
      if (CuriosUtils.itemId(stack) === itemId) return stack
    }
    return null
  }

  function isEquipped(player, slot, itemId) {
    return getFirstActiveStack(player, slot, itemId) != null
  }

  function readStackTag(stack) {
    if (stack == null || stack.isEmpty()) return new CompoundTag()
    try {
      var comps = stack.getComponents()
      var cd = comps != null ? comps.get(DataComponents.CUSTOM_DATA) : null
      return cd != null ? cd.copyTag() : new CompoundTag()
    } catch (e) {
      return new CompoundTag()
    }
  }

  function writeStackTag(stack, tag) {
    if (stack == null || stack.isEmpty()) return false
    try {
      CustomData.set(DataComponents.CUSTOM_DATA, stack, tag)
      return true
    } catch (e) {
      logErr('writeTag', '写入 CUSTOM_DATA 失败: ' + e)
      return false
    }
  }

  function setItemFloat(stack, key, val) {
    if (stack == null || stack.isEmpty()) return
    var tag = readStackTag(stack)
    tag.putDouble(key, val)
    writeStackTag(stack, tag)
  }

  function setItemInt(stack, key, val) {
    if (stack == null || stack.isEmpty()) return
    var tag = readStackTag(stack)
    if (Number(tag.getIntOr(key, -1)) === val) return
    tag.putInt(key, val)
    writeStackTag(stack, tag)
  }

  function setFullCooldownSeconds(player, itemId, seconds) {
    if (!isServerPlayer(player)) return
    try {
      CuriosUtils.resetActiveSkillCooldown(player, itemId)
      if (seconds > 0) CuriosUtils.setActiveSkillCooldownSeconds(player, itemId, seconds)
    } catch (e) {}
  }

  function getEffectHolder(id) {
    try { return BuiltInRegistries.MOB_EFFECT.get(id).orElse(null) } catch (e) { return null }
  }

  function rollDie(sides) {
    return Math.floor(Math.random() * sides) + 1
  }

  function entityTypeId(entity) {
    if (entity == null) return ''
    try {
      var k = BuiltInRegistries.ENTITY_TYPE.getKey(entity.getType())
      return k != null ? String(k) : ''
    } catch (e) { return '' }
  }

  function isTamedOrOwned(entity) {
    if (entity == null) return false
    if (entity instanceof TamableAnimal) {
      try { if (entity.isTame()) return true } catch (e) {}
    }
    if (entity instanceof AbstractHorse) {
      try { if (entity.isTamed()) return true } catch (e2) {}
    }
    if (entity instanceof OwnableEntity) {
      try {
        if (typeof entity.getOwnerReference === 'function' && entity.getOwnerReference() != null) return true
      } catch (e3) {}
      try {
        if (typeof entity.getOwnerUUID === 'function' && entity.getOwnerUUID() != null) return true
      } catch (e4) {}
    }
    return false
  }

  function removeVfxQuiet(level, id) {
    if (level == null || !id) return
    try { CuriosVfx.remove(level, id) } catch (e) {}
  }

  function syncClient(player) {
    if (!isServerPlayer(player)) return
    var now = playerNow(player)
    var uuid = entityUuid(player)
    var tag = new CompoundTag()

    var brk = cloakBrokenUntil.get(uuid) || 0
    if (brk > now) tag.putInt('clRem', Math.min(brk - now, 12000))

    if (isEquipped(player, 'back', ID.FEATHER)) tag.putBoolean('feEq', true)
    if (isEquipped(player, 'feet', ID.SPIDER)) tag.putBoolean('spEq', true)

    var sm = smiteActive.get(uuid)
    if (sm != null && sm.expireAt > now) tag.putInt('smRem', Math.max(0, sm.expireAt - now))

    var mo = monocleTracking.get(uuid)
    if (mo != null && mo.expireAt > now) tag.putInt('moRem', Math.max(0, mo.expireAt - now))

    try { player.sendData(SYNC_CHANNEL, tag) } catch (e) {}
  }

  // ===== 经验点数计算（避免 totalExperience 漂移） =====

  function xpForLevel(lvl) {
    if (lvl <= 16) return lvl * lvl + 6 * lvl
    if (lvl <= 31) return Math.floor(2.5 * lvl * lvl - 40.5 * lvl + 360)
    return Math.floor(4.5 * lvl * lvl - 162.5 * lvl + 2220)
  }

  function xpNeededForNext(lvl) {
    if (lvl <= 15) return 2 * lvl + 7
    if (lvl <= 30) return 5 * lvl - 38
    return 9 * lvl - 158
  }

  function totalXpPoints(player) {
    var lvl = Math.max(0, Number(player.experienceLevel))
    var prog = Math.max(0, Math.min(1, Number(player.experienceProgress)))
    return xpForLevel(lvl) + Math.round(prog * xpNeededForNext(lvl))
  }

  // ===== 11. 移位兽皮斗篷 =====

  function syncCloakPhase(player, now) {
    var uuid = entityUuid(player)
    var stack = getFirstActiveStack(player, 'back', ID.CLOAK)
    if (stack == null) return
    var brk = cloakBrokenUntil.get(uuid) || 0
    var want = brk > now ? 0.0 : 1.0
    var tag = readStackTag(stack)
    var cur = tag.contains('phase_alpha') ? Number(tag.getDoubleOr('phase_alpha', 1.0)) : 1.0
    if (cur !== want) {
      tag.putDouble('phase_alpha', want)
      writeStackTag(stack, tag)
    }
  }

  function triggerCloakBreak(player, now) {
    var uuid = entityUuid(player)
    if (!isEquipped(player, 'back', ID.CLOAK)) return
    var brk = cloakBrokenUntil.get(uuid) || 0
    // 破幻期间受击不重置计时
    if (brk > now) return
    cloakBrokenUntil.set(uuid, now + 1200)
    var stack = getFirstActiveStack(player, 'back', ID.CLOAK)
    if (stack != null) setItemFloat(stack, 'phase_alpha', 0.0)
    playSound(player.level, player.getX(), player.getY() + 1.0, player.getZ(), safeSound('GLASS_BREAK'), 0.7, 1.45)
    sendActionBar(player, '移位幻影破散（60 秒后重聚）', 0xC084FC)
    syncClient(player)
  }

  // ===== 12. 浮羽落云披风（二段跳） =====

  function handleDoubleJump(player) {
    if (!isServerPlayer(player) || !player.isAlive()) return
    if (!isEquipped(player, 'back', ID.FEATHER)) return
    var uuid = entityUuid(player)
    if (featherAirJumped.has(uuid)) return
    if (player.onGround() || player.isInWater() || player.isSwimming() || player.onClimbable() || player.isFallFlying() || player.isPassenger()) return
    var abil = player.getAbilities()
    if (abil != null && abil.flying) return

    featherAirJumped.add(uuid)
    var yawRad = getPitchYaw(player).yaw * Math.PI / 180.0
    var fx = -Math.sin(yawRad)
    var fz = Math.cos(yawRad)
    var vel = player.getDeltaMovement()
    // 0.58 垂直初速约可跃起 2.2 格；叠加 0.24 水平前冲力
    player.setDeltaMovement(new Vec3(vel.x() + fx * 0.24, 0.58, vel.z() + fz * 0.24))
    player.hurtMarked = true
    player.fallDistance = 0
    try { player.resetFallDistance() } catch (e) {}

    playSound(player.level, player.getX(), player.getY(), player.getZ(), safeSound('PHANTOM_FLAP'), 0.55, 1.45)
    try {
      CuriosVfx.shockwave(player.level, player.position(), {
        radius: 1.55,
        rings: 1,
        color: 0xF8FAFC,
        coreColor: 0xFFFFFF,
        width: 0.045,
        duration: 14,
        fadeIn: 1,
        fadeOut: 11,
        yOffset: 0.06,
        follow: false
      })
    } catch (e2) {}
    try {
      player.level.sendParticles(ParticleTypes.CLOUD, player.getX(), player.getY() + 0.08, player.getZ(), 10, 0.32, 0.05, 0.32, 0.04)
      player.level.sendParticles(ParticleTypes.END_ROD, player.getX(), player.getY() + 0.12, player.getZ(), 5, 0.25, 0.05, 0.25, 0.02)
    } catch (eP) {}
  }

  // ===== 13. 灵动蛛行履 =====

  function isSlipperyBlock(block) {
    return block === Blocks.ICE || block === Blocks.PACKED_ICE || block === Blocks.BLUE_ICE || block === Blocks.SLIME_BLOCK
  }

  function hasClimbableWall(player, allowSlipperyCheck) {
    var level = player.level
    var box = player.getBoundingBox()
    var px = Number(player.getX())
    var pz = Number(player.getZ())
    // 检查脚下方块是否打滑
    if (allowSlipperyCheck) {
      var below = new BlockPos(Math.floor(px), Math.floor(box.minY - 0.08), Math.floor(pz))
      if (isSlipperyBlock(level.getBlockState(below).getBlock())) {
        return { ok: false, frontOk: false, slippery: true }
      }
    }
    var yawRad = getPitchYaw(player).yaw * Math.PI / 180.0
    var fx = -Math.sin(yawRad)
    var fz = Math.cos(yawRad)

    // 悬停探测盒（四周略微外扩）
    var hx0 = box.minX - 0.18
    var hy0 = box.minY + 0.08
    var hz0 = box.minZ - 0.18
    var hx1 = box.maxX + 0.18
    var hy1 = box.maxY - 0.08
    var hz1 = box.maxZ + 0.18

    // 爬升前向探测盒（沿水平朝向前移 0.20，并内缩 0.07 以防贴墙平行行走误触发，同时兼容薄墙/栅栏/台阶等非整格碰撞箱）
    var fx0 = box.minX + 0.07 + fx * 0.20
    var fy0 = hy0
    var fz0 = box.minZ + 0.07 + fz * 0.20
    var fx1 = box.maxX - 0.07 + fx * 0.20
    var fy1 = hy1
    var fz1 = box.maxZ - 0.07 + fz * 0.20

    var minX = Math.floor(Math.min(hx0, fx0))
    var maxX = Math.floor(Math.max(hx1, fx1))
    var minY = Math.floor(hy0)
    var maxY = Math.floor(hy1)
    var minZ = Math.floor(Math.min(hz0, fz0))
    var maxZ = Math.floor(Math.max(hz1, fz1))

    var bx
    var by
    var bz
    var bp
    var state
    var shape
    var aabbs
    var ai
    var ab
    var wx0
    var wy0
    var wz0
    var wx1
    var wy1
    var wz1
    var hitHover
    var hitFront
    var slippery
    var foundWall = false
    var foundFrontWall = false
    var hoverSlippery = false
    var frontSlippery = false

    for (bx = minX; bx <= maxX; bx++) {
      for (bz = minZ; bz <= maxZ; bz++) {
        for (by = minY; by <= maxY; by++) {
          bp = new BlockPos(bx, by, bz)
          state = level.getBlockState(bp)
          if (state.isAir()) continue
          shape = state.getCollisionShape(level, bp)
          if (shape.isEmpty()) continue
          slippery = isSlipperyBlock(state.getBlock())
          aabbs = shape.toAabbs()
          for (ai = 0; ai < aabbs.size(); ai++) {
            ab = aabbs.get(ai)
            wx0 = bx + ab.minX
            wy0 = by + ab.minY
            wz0 = bz + ab.minZ
            wx1 = bx + ab.maxX
            wy1 = by + ab.maxY
            wz1 = bz + ab.maxZ
            hitHover = wx0 < hx1 && wx1 > hx0 && wy0 < hy1 && wy1 > hy0 && wz0 < hz1 && wz1 > hz0
            hitFront = wx0 < fx1 && wx1 > fx0 && wy0 < fy1 && wy1 > fy0 && wz0 < fz1 && wz1 > fz0
            if (hitHover) {
              if (slippery) hoverSlippery = true
              else foundWall = true
            }
            if (hitFront) {
              if (slippery) frontSlippery = true
              else foundFrontWall = true
            }
          }
        }
      }
    }
    return {
      ok: foundWall && !hoverSlippery,
      frontOk: foundFrontWall && !frontSlippery,
      slippery: hoverSlippery || frontSlippery
    }
  }

  function tickSpiderClimb(player, now) {
    if (!isServerPlayer(player) || !player.isAlive()) return
    if (player.isInWater() || player.isSwimming() || player.isFallFlying() || player.isPassenger()) return
    var abil = player.getAbilities()
    if (abil != null && abil.flying) return
    if (player.level.isRainingAt(player.blockPosition())) return

    var input = null
    try { input = player.getLastClientInput() } catch (e) {}
    var pressingForward = input != null && Boolean(input.forward())
    var pressingShift = Boolean(player.isShiftKeyDown()) || (input != null && Boolean(input.shift()))
    if (!pressingForward && !pressingShift) return

    var wall = hasClimbableWall(player, true)
    var wantHover = pressingShift && !player.onGround() && wall.ok
    var wantClimb = pressingForward && wall.frontOk
    if (!wantHover && !wantClimb) return

    var fd = player.getFoodData()
    if (Number(fd.getFoodLevel()) <= 0) {
      var uuid = entityUuid(player)
      var lastW = spiderWarnAt.get(uuid) || -999
      if (now - lastW >= 60) {
        spiderWarnAt.set(uuid, now)
        sendActionBar(player, '饥饿耗尽，无法继续攀爬！', 0xF87171)
      }
      return
    }

    var vel = player.getDeltaMovement()
    if (wantHover) {
      player.setDeltaMovement(new Vec3(vel.x() * 0.5, 0.0, vel.z() * 0.5))
      player.resetFallDistance()
      player.causeFoodExhaustion(0.015)
    } else if (wantClimb) {
      player.setDeltaMovement(new Vec3(vel.x(), 0.2, vel.z()))
      player.resetFallDistance()
      player.causeFoodExhaustion(0.03)
    }
  }

  // ===== 14. 迷踪步靴 =====

  function isSafeLanding(level, player, x, y, z) {
    var hw = Number(player.getBbWidth()) * 0.5 - 0.02
    var hh = Number(player.getBbHeight()) - 0.02
    var box = new AABB(x - hw, y, z - hw, x + hw, y + hh, z + hw)
    if (!level.noCollision(player, box)) return false
    var bx = Math.floor(x)
    var bz = Math.floor(z)
    var bp1 = new BlockPos(bx, Math.floor(y - 0.2), bz)
    var bp2 = new BlockPos(bx, Math.floor(y - 1.2), bz)
    if (!level.getBlockState(bp1).getCollisionShape(level, bp1).isEmpty()) return true
    if (!level.getBlockState(bp2).getCollisionShape(level, bp2).isEmpty()) return true
    return false
  }

  function activateMistyStep(ctx) {
    var player = ctx.entity()
    if (!isServerPlayer(player)) return
    var level = player.level
    var origin = player.position()
    var eye = player.getEyePosition()
    var look = player.getLookAngle().normalize()
    var maxEnd = eye.add(look.scale(10.0))
    var clip = new ClipContext(eye, maxEnd, ClipBlock.COLLIDER, ClipFluid.NONE, player)
    var hit = level.clip(clip)
    var hitPos = (hit != null && hit.getType() !== HitResultType.MISS) ? hit.getLocation() : maxEnd
    var maxDist = Number(eye.distanceTo(hitPos))
    var safePos = null
    var d
    var cx
    var cy
    var cz
    // 沿视线从终点往回找最后一个合法落点（严禁穿墙）
    for (d = maxDist; d >= 1.0; d -= 0.25) {
      cx = eye.x() + look.x() * d
      cy = eye.y() + look.y() * d - 0.5
      cz = eye.z() + look.z() * d
      if (isSafeLanding(level, player, cx, cy, cz)) {
        safePos = new Vec3(cx, cy, cz)
        break
      }
      if (isSafeLanding(level, player, cx, Math.floor(cy + 0.5), cz)) {
        safePos = new Vec3(cx, Math.floor(cy + 0.5), cz)
        break
      }
    }
    if (safePos == null) {
      ctx.resetActiveSkillCooldown()
      sendActionBar(player, '前方 10 格内无安全落脚点', 0xCBD5E1)
      return
    }

    var now = playerNow(player)
    var uuid = entityUuid(player)
    var concHolder = getEffectHolder(EFFECT_CONC_ID)
    var focused = concHolder != null && player.hasEffect(concHolder)
    var cdSec = focused ? 14 : 18

    // 起点与落点银白法阵 + 短瞬轨迹
    try {
      ctx.vfx().magicCircle(origin, {
        radius: 0.95,
        rings: 2,
        color: 0xE2E8F0,
        coreColor: 0xFFFFFF,
        width: 0.032,
        duration: 24,
        fadeIn: 2,
        fadeOut: 14,
        yOffset: 0.08,
        follow: false
      })
      ctx.vfx().magicCircle(safePos, {
        radius: 0.95,
        rings: 2,
        color: 0xE2E8F0,
        coreColor: 0xFFFFFF,
        width: 0.032,
        duration: 24,
        fadeIn: 2,
        fadeOut: 14,
        yOffset: 0.08,
        follow: false
      })
      CuriosUtils.spawnBeam(level, origin.add(0, 0.9, 0), safePos.add(0, 0.9, 0), 0xE2E8F0, 0.05, 12, {
        coreColor: 0xFFFFFF,
        fadeInTicks: 1,
        fadeOutTicks: 10
      })
    } catch (eVfx) {}

    var py = getPitchYaw(player)
    player.teleportTo(safePos.x(), safePos.y(), safePos.z(), py.yaw, py.pitch)
    player.resetFallDistance()
    playSound(level, safePos.x(), safePos.y() + 0.8, safePos.z(), safeSound('ENDERMAN_TELEPORT'), 0.6, 1.35)

    setTransientAttr(player, Attributes.MOVEMENT_SPEED, MOD_MISTY_SPEED, 0.15, Operation.ADD_MULTIPLIED_BASE)
    mistySpeedUntil.set(uuid, now + 40)
    setFullCooldownSeconds(player, ID.MISTY, cdSec)
  }

  // ===== 15. 至圣辉印戒 =====

  function clearSmite(player, refundHalfCd, msg) {
    if (player == null) return
    var uuid = entityUuid(player)
    var st = smiteActive.get(uuid)
    if (st == null) return
    smiteActive.delete(uuid)
    removeVfxQuiet(player.level, st.vfxId)
    if (refundHalfCd) {
      setFullCooldownSeconds(player, ID.SMITE, 11)
    }
    if (msg) sendActionBar(player, msg, 0xFDE68A)
    syncClient(player)
  }

  function activateSmiteSignet(ctx) {
    var player = ctx.entity()
    if (!isServerPlayer(player)) return
    var uuid = entityUuid(player)
    if (smiteActive.has(uuid)) {
      ctx.resetActiveSkillCooldown()
      sendActionBar(player, '圣辉蓄势已激活', 0xFDE68A)
      return
    }
    if (totalXpPoints(player) < 15) {
      ctx.resetActiveSkillCooldown()
      sendActionBar(player, '需要至少 15 点经验值', 0xF87171)
      return
    }
    player.giveExperiencePoints(-15)
    var now = playerNow(player)
    var vfxId = 'tt:smite_orbit_' + uuid
    removeVfxQuiet(player.level, vfxId)
    try {
      ctx.vfx().geometry(player, {
        id: vfxId,
        follow: true,
        yOffset: 0.25,
        duration: 160,
        fadeIn: 4,
        fadeOut: 12,
        layers: [{
          type: 'orbit_trail',
          count: 2,
          samples: 14,
          radius: 0.65,
          exposure: 0.7,
          width: 0.03,
          color: 0xFDE68A,
          coreColor: 0xFFFFFF,
          alpha: 0.75,
          emissive: true,
          angle: 't * 3.2 + i * pi'
        }]
      })
    } catch (eVfx) {}

    smiteActive.set(uuid, { expireAt: now + 160, vfxId: vfxId })
    playSound(player.level, player.getX(), player.getY() + 1.0, player.getZ(), safeSound('BEACON_POWER_SELECT'), 0.6, 1.5)
    sendActionBar(player, '圣辉蓄势（8 秒 · 下次满蓄力近战 +2d8，亡灵 +1d8）', 0xFDE68A)
    syncClient(player)
  }

  // ===== 16. 狂战士护腕 =====

  function syncBerserker(player, changedSlot, newItem) {
    if (!isServerPlayer(player)) return
    var uuid = entityUuid(player)
    if (!isEquipped(player, 'bracelet', ID.BERSERKER)) {
      if (berserkerState.has(uuid)) {
        berserkerState.delete(uuid)
        removeTransientAttr(player, Attributes.ARMOR, MOD_BERSERKER_ARMOR)
        removeTransientAttr(player, Attributes.ARMOR_TOUGHNESS, MOD_BERSERKER_TOUGH)
        removeTransientAttr(player, Attributes.ATTACK_DAMAGE, MOD_BERSERKER_DMG)
      }
      return
    }
    var i
    var slot
    var stack
    var naked = true
    for (i = 0; i < ARMOR_SLOTS.length; i++) {
      slot = ARMOR_SLOTS[i]
      stack = (changedSlot != null && slot === changedSlot) ? newItem : player.getItemBySlot(slot)
      if (stack != null && !stack.isEmpty()) {
        naked = false
        break
      }
    }
    var want = naked ? 'naked' : 'armored'
    if (berserkerState.get(uuid) === want) return
    berserkerState.set(uuid, want)
    if (naked) {
      setTransientAttr(player, Attributes.ARMOR, MOD_BERSERKER_ARMOR, 14.0, Operation.ADD_VALUE)
      setTransientAttr(player, Attributes.ARMOR_TOUGHNESS, MOD_BERSERKER_TOUGH, 4.0, Operation.ADD_VALUE)
      setTransientAttr(player, Attributes.ATTACK_DAMAGE, MOD_BERSERKER_DMG, 4.0, Operation.ADD_VALUE)
    } else {
      setTransientAttr(player, Attributes.ARMOR, MOD_BERSERKER_ARMOR, 4.0, Operation.ADD_VALUE)
      removeTransientAttr(player, Attributes.ARMOR_TOUGHNESS, MOD_BERSERKER_TOUGH)
      removeTransientAttr(player, Attributes.ATTACK_DAMAGE, MOD_BERSERKER_DMG)
    }
  }

  // ===== 18. 兽语林哨坠 =====

  function pickAnimalQuote(entity) {
    var tid = entityTypeId(entity)
    var shortName = tid.indexOf(':') >= 0 ? tid.substring(tid.indexOf(':') + 1) : tid
    var pool = ANIMAL_QUOTES[shortName] || ANIMAL_QUOTES.default
    return pool[Math.floor(Math.random() * pool.length)]
  }

  function isFriendlyAnimal(entity) {
    return entity instanceof Animal && !(entity instanceof Enemy) && entity.isAlive()
  }

  function activateBeastWhisper(ctx) {
    var player = ctx.entity()
    if (!isServerPlayer(player)) return
    var level = player.level
    var uuid = entityUuid(player)
    var glowBox = player.getBoundingBox().inflate(32.0)
    var animals = level.getEntitiesOfClass(Animal, glowBox)
    var highlighted = 0
    var calmed = 0
    var i
    var a
    var d2
    for (i = 0; i < animals.size(); i++) {
      a = animals.get(i)
      if (!isFriendlyAnimal(a)) continue
      d2 = a.distanceToSqr(player.getX(), player.getY(), player.getZ())
      if (d2 <= 1024.0) {
        try {
          CurioGlow.set(player, a, 0x34D399, 240, WHISPER_GLOW_KEY)
          highlighted++
        } catch (eGlow) {}
      }
      if (d2 <= 144.0) {
        var mobKey = uuid + '|' + entityUuid(a)
        provokedAnimals.delete(mobKey)
        try {
          if (a instanceof NeutralMob) {
            a.stopBeingAngry()
          }
          if (a instanceof Mob && a.getTarget() === player) {
            a.setTarget(null)
            calmed++
          }
          CuriosUtils.clearAggro(a, player)
        } catch (eCalm) {}
      }
    }
    try {
      ctx.vfx().terrainField(player, {
        mode: 'wave',
        shape: 'circle',
        style: 'both',
        radius: 12,
        bandWidth: 1.8,
        fillColor: 0x34D399,
        edgeColor: 0xA7F3D0,
        fillAlpha: 0.14,
        edgeWidth: 0.04,
        alpha: 0.55,
        duration: 45,
        fadeIn: 4,
        fadeOut: 16,
        viewer: player,
        viewerOnly: true
      })
    } catch (eVfx) {}

    playSound(level, player.getX(), player.getY() + 1.0, player.getZ(), safeSound('NOTE_BLOCK_FLUTE'), 0.75, 1.35)
    sendActionBar(player, '兽语哨声：高亮 ' + highlighted + ' 只生灵' + (calmed > 0 ? '，安抚 ' + calmed + ' 只' : ''), 0x6EE7B7)
  }

  // ===== 19. 万象戏法棱镜 =====

  function activatePrismTrick(ctx) {
    var player = ctx.entity()
    if (!isServerPlayer(player)) return
    var level = player.level

    // 1. 着火 → 扑灭
    if (Number(player.getRemainingFireTicks()) > 0) {
      player.clearFire()
      playSound(level, player.getX(), player.getY() + 0.8, player.getZ(), safeSound('FIRE_EXTINGUISH'), 0.65, 1.3)
      try { level.sendParticles(ParticleTypes.CLOUD, player.getX(), player.getY() + 1.0, player.getZ(), 10, 0.35, 0.45, 0.35, 0.04) } catch (e1) {}
      sendActionBar(player, '戏法：扑灭自身火焰', 0x7DD3FC)
      return
    }

    // 2. 潜行且光照 <= 4 → 15 秒夜视
    if (player.isShiftKeyDown()) {
      var light = 15
      try { light = Number(level.getMaxLocalRawBrightness(player.blockPosition())) } catch (eL) {}
      if (light <= 4) {
        player.addEffect(new MobEffectInstance(MobEffects.NIGHT_VISION, 300, 0, false, true, true))
        playSound(level, player.getX(), player.getY() + 1.1, player.getZ(), safeSound('AMETHYST_BLOCK_CHIME'), 0.65, 1.5)
        sendActionBar(player, '戏法：微光照明（夜视 15 秒）', 0xFDE047)
        return
      }
    }

    // 3. 默认：面前彩色星尘玫瑰线（2 秒）
    var look = player.getLookAngle().normalize()
    var anchor = player.getEyePosition().add(look.scale(1.9))
    try {
      ctx.vfx().geometry(anchor, {
        follow: false,
        duration: 40,
        fadeIn: 4,
        fadeOut: 14,
        layers: [{
          type: 'curve',
          r: '0.62 + 0.24 * sin(5 * theta + t * 2.5)',
          closed: true,
          samples: 56,
          width: 0.028,
          rot: [90, -getPitchYaw(player).yaw, 0],
          color: 0xF9A8D4,
          coreColor: 0xFFFFFF,
          hue: 'fract(u + t * 0.45)',
          colorMix: 0.45,
          alpha: 0.85,
          emissive: true
        }]
      })
      level.sendParticles(ParticleTypes.FIREWORK, anchor.x(), anchor.y(), anchor.z(), 12, 0.3, 0.3, 0.3, 0.05)
    } catch (eVfx) {}
    playSound(level, anchor.x(), anchor.y(), anchor.z(), safeSound('FIREWORK_ROCKET_TWINKLE'), 0.55, 1.4)
    sendActionBar(player, TRICK_QUOTES[Math.floor(Math.random() * TRICK_QUOTES.length)], 0xE879F9)
  }

  // ===== 20. 辨识单片镜（纯 Lootr 寻宝，严格按佩戴者本人判定） =====

  function wrapLootrBlockEntity(be) {
    if (be == null || LootrAPI == null) return null
    try {
      var wrapped = LootrAPI.wrapBlockEntity(be)
      if (wrapped != null) return wrapped
    } catch (e) {}
    return (ILootrBlockEntity != null && be instanceof ILootrBlockEntity) ? be : null
  }

  function wrapLootrEntity(ent) {
    if (ent == null || LootrAPI == null) return null
    if (LootrItemFrame != null && ent instanceof LootrItemFrame) return null
    try {
      var wrapped = LootrAPI.wrapEntity(ent)
      if (wrapped != null) return wrapped
    } catch (e) {}
    return (ILootrEntity != null && ent instanceof ILootrEntity) ? ent : null
  }

  function hasLootrContent(inst) {
    if (inst == null) return false
    try {
      if (typeof inst.hasLootTable === 'function' && Boolean(inst.hasLootTable())) return true
    } catch (e1) {}
    try {
      if (typeof inst.isDataReferenceInventory === 'function' && Boolean(inst.isDataReferenceInventory())) return true
    } catch (e2) {}
    return false
  }

  function isLootrUnopenedBy(inst, player) {
    if (inst == null || LootrAPI == null || player == null) return false
    try {
      var store = LootrAPI.getData(inst)
      if (store == null) return true
      if (typeof store.isDecayed === 'function' && Boolean(store.isDecayed())) return false
      // 注意：Lootr 1.23.x 的 IHasOpeners.hasServerOpened(UUID) 会抛 NotImplementedException，
      // 且 Rhino 对 ServerPlayer 调用双重载会报 ambiguous，必须显式指定 (Player) 重载签名。
      return !Boolean(store['hasServerOpened(net.minecraft.world.entity.player.Player)'](player))
    } catch (e) {
      logErr('lootrOpened', '读取 Lootr 开启状态失败: ' + e)
      return false
    }
  }

  function scanUnopenedLootr(player, radius) {
    var out = []
    if (!isServerPlayer(player) || LootrAPI == null) return out
    var level = player.level
    var r2 = radius * radius
    var px = player.getX()
    var py = player.getY()
    var pz = player.getZ()

    // 1. 仅扫描覆盖范围的已加载区块方块实体（严禁遍历整块立方体）
    var minCX = Math.floor(px - radius) >> 4
    var maxCX = Math.floor(px + radius) >> 4
    var minCZ = Math.floor(pz - radius) >> 4
    var maxCZ = Math.floor(pz + radius) >> 4
    var chunkSource = level.getChunkSource()
    var cx
    var cz
    var chunk
    var beIt
    var be
    var inst
    var bp
    var dx
    var dy
    var dz
    var d2
    for (cx = minCX; cx <= maxCX; cx++) {
      for (cz = minCZ; cz <= maxCZ; cz++) {
        chunk = chunkSource.getChunkNow(cx, cz)
        if (chunk == null) continue
        beIt = chunk.getBlockEntities().values().iterator()
        while (beIt.hasNext()) {
          be = beIt.next()
          inst = wrapLootrBlockEntity(be)
          if (inst == null || !hasLootrContent(inst)) continue
          bp = be.getBlockPos()
          dx = (bp.getX() + 0.5) - px
          dy = (bp.getY() + 0.5) - py
          dz = (bp.getZ() + 0.5) - pz
          d2 = dx * dx + dy * dy + dz * dz
          if (d2 > r2) continue
          if (!isLootrUnopenedBy(inst, player)) continue
          out.push({
            inst: inst,
            bp: bp.immutable(),
            isEntity: false,
            entityId: -1,
            pos: new Vec3(bp.getX() + 0.5, bp.getY() + 0.5, bp.getZ() + 0.5),
            box: new AABB(bp.getX(), bp.getY(), bp.getZ(), bp.getX() + 1, bp.getY() + 1, bp.getZ() + 1),
            d2: d2
          })
        }
      }
    }

    // 2. Lootr 矿车等容器实体（排除展示框）
    if (ILootrEntity != null) {
      var ents = level.getEntitiesOfClass(Entity, player.getBoundingBox().inflate(radius))
      var i
      var ent
      var eInst
      for (i = 0; i < ents.size(); i++) {
        ent = ents.get(i)
        eInst = wrapLootrEntity(ent)
        if (eInst == null || !hasLootrContent(eInst)) continue
        if (!ent.isAlive() || ent.isRemoved()) continue
        d2 = ent.distanceToSqr(px, py, pz)
        if (d2 > r2) continue
        if (!isLootrUnopenedBy(eInst, player)) continue
        out.push({
          inst: eInst,
          bp: null,
          isEntity: true,
          entityId: Number(ent.getId()),
          pos: new Vec3(ent.getX(), ent.getY() + 0.45, ent.getZ()),
          box: ent.getBoundingBox(),
          d2: d2
        })
      }
    }
    return out
  }

  function clearMonocleTracking(player, server, msg) {
    var uuid = entityUuid(player)
    var tr = monocleTracking.get(uuid)
    if (tr == null) return
    monocleTracking.delete(uuid)
    var lvl = (player != null && dimId(player.level) === tr.dim) ? player.level : findLevelByDim(server, tr.dim)
    removeVfxQuiet(lvl, tr.boxId)
    removeVfxQuiet(lvl, tr.lineId)
    removeVfxQuiet(lvl, tr.scanId)
    if (player != null) {
      if (msg) sendActionBar(player, msg, 0xFDE68A)
      syncClient(player)
    }
  }

  function updateMonocleBadge(player, now, force) {
    if (!isServerPlayer(player)) return
    var uuid = entityUuid(player)
    var last = monocleLastScan.get(uuid) || -999
    if (!force && now - last < 30) return
    monocleLastScan.set(uuid, now)
    var stack = getFirstActiveStack(player, 'head', ID.MONOCLE)
    if (stack == null) return
    var list = scanUnopenedLootr(player, 20.0)
    var count = list.length
    monocleScanCache.set(uuid, count)
    setItemInt(stack, 'unopened_count', count)
  }

  function activateIdentifyMonocle(ctx) {
    var player = ctx.entity()
    if (!isServerPlayer(player)) return
    var level = player.level
    var uuid = entityUuid(player)
    var now = playerNow(player)
    var list = scanUnopenedLootr(player, 20.0)
    monocleScanCache.set(uuid, list.length)
    var stack = getFirstActiveStack(player, 'head', ID.MONOCLE)
    if (stack != null) setItemInt(stack, 'unopened_count', list.length)

    if (list.length === 0) {
      ctx.resetActiveSkillCooldown()
      sendActionBar(player, '20 格内没有未开启的战利品容器', 0xCBD5E1)
      return
    }
    var best = list[0]
    var i
    for (i = 1; i < list.length; i++) {
      if (list[i].d2 < best.d2) best = list[i]
    }
    clearMonocleTracking(player, level.getServer(), null)

    var boxId = 'tt:monocle_box_' + uuid
    var lineId = 'tt:monocle_line_' + uuid
    var scanId = 'tt:monocle_scan_' + uuid
    var dx = best.pos.x() - player.getX()
    var dy = best.pos.y() - (player.getY() + 1.0)
    var dz = best.pos.z() - player.getZ()

    try {
      ctx.vfx().box(best.box, {
        id: boxId,
        color: 0xFFD966,
        coreColor: 0xFFFFFF,
        lineWidth: 0.04,
        fillColor: 0xFFD966,
        fillAlpha: 0.08,
        throughWalls: true,
        alpha: 0.4,
        duration: 600,
        fadeIn: 6,
        fadeOut: 20,
        viewer: player,
        viewerOnly: true
      })
      ctx.vfx().radarScan(player, {
        id: scanId,
        radius: 20,
        duration: 36,
        bandWidth: 1.5,
        fillColor: 0xFFD966,
        edgeColor: 0xFFF3B0,
        fillAlpha: 0.05,
        edgeWidth: 0.03,
        alpha: 0.30,
        viewer: player,
        viewerOnly: true
      })
      ctx.vfx().geometry(player, {
        id: lineId,
        follow: true,
        yOffset: 1.0,
        duration: 600,
        fadeIn: 6,
        fadeOut: 20,
        viewer: player,
        viewerOnly: true,
        uniforms: { dx: dx, dy: dy, dz: dz },
        layers: [{
          type: 'curve',
          x: 'u * uniform("dx", 0)',
          y: 'u * uniform("dy", 0)',
          z: 'u * uniform("dz", 0)',
          closed: false,
          samples: 12,
          width: 0.035,
          color: 0xFFD966,
          coreColor: 0xFFFFFF,
          alpha: 0.4,
          emissive: true
        }]
      })
    } catch (eVfx) {
      logErr('monocleVfx', '单片镜 VFX 生成失败: ' + eVfx)
    }

    monocleTracking.set(uuid, {
      dim: dimId(level),
      boxId: boxId,
      lineId: lineId,
      scanId: scanId,
      inst: best.inst,
      bp: best.bp,
      pos: best.pos,
      entityId: best.entityId,
      isEntity: best.isEntity,
      expireAt: now + 600,
      lastDx: dx,
      lastDy: dy,
      lastDz: dz
    })
    playSound(level, player.getX(), player.getY() + 1.4, player.getZ(), safeSound('SPYGLASS_USE'), 0.7, 1.35)
    sendActionBar(player, '已锁定最近战利品（' + Math.sqrt(best.d2).toFixed(1) + ' 格 · 30 秒）', 0xFFD966)
    syncClient(player)
  }

  function updateMonocleLine(player) {
    var uuid = entityUuid(player)
    var tr = monocleTracking.get(uuid)
    if (tr == null) return
    var level = player.level
    if (dimId(level) !== tr.dim) return
    if (tr.isEntity) {
      var ent = null
      try { ent = level['getEntity(int)'](tr.entityId) } catch (e) {}
      if (ent != null && !ent.isRemoved() && ent.isAlive()) {
        tr.pos = new Vec3(ent.getX(), ent.getY() + 0.45, ent.getZ())
      }
    }
    var dx = tr.pos.x() - player.getX()
    var dy = tr.pos.y() - (player.getY() + 1.0)
    var dz = tr.pos.z() - player.getZ()
    if (Math.abs(dx - tr.lastDx) < 0.002 && Math.abs(dy - tr.lastDy) < 0.002 && Math.abs(dz - tr.lastDz) < 0.002) return
    tr.lastDx = dx
    tr.lastDy = dy
    tr.lastDz = dz
    try {
      CuriosVfx.update(level, tr.lineId, { dx: dx, dy: dy, dz: dz }, 0.0)
    } catch (eU) {}
  }

  function refreshTrackingAndCheckOpen(player, now) {
    var uuid = entityUuid(player)
    var tr = monocleTracking.get(uuid)
    if (tr == null) return
    var level = player.level
    if (!player.isAlive() || dimId(level) !== tr.dim || now >= tr.expireAt || !isEquipped(player, 'head', ID.MONOCLE)) {
      clearMonocleTracking(player, level.getServer(), null)
      return
    }
    if (tr.isEntity) {
      var ent = null
      try { ent = level['getEntity(int)'](tr.entityId) } catch (e) {}
      var eInst = wrapLootrEntity(ent)
      if (ent == null || ent.isRemoved() || !ent.isAlive() || eInst == null || !isLootrUnopenedBy(eInst, player)) {
        clearMonocleTracking(player, level.getServer(), '目标战利品已开启')
        updateMonocleBadge(player, now, true)
        return
      }
      tr.pos = new Vec3(ent.getX(), ent.getY() + 0.45, ent.getZ())
    } else {
      var curBe = tr.bp != null ? level.getBlockEntity(tr.bp) : null
      var curInst = wrapLootrBlockEntity(curBe)
      if (curInst == null || !isLootrUnopenedBy(curInst, player)) {
        clearMonocleTracking(player, level.getServer(), '目标战利品已开启')
        updateMonocleBadge(player, now, true)
        return
      }
    }
  }

  // ===== 原生事件注册 =====

  var nativeErrCounts = {}
  function onNative(priority, className, cb) {
    NativeEvents.onEvent(priority, Java.loadClass('net.neoforged.neoforge.event.' + className), function (event) {
      try {
        cb(event)
      } catch (e) {
        var c = (nativeErrCounts[className] || 0) + 1
        nativeErrCounts[className] = c
        if (c <= 10) console.error('[tt_dnd2] 事件异常 (' + className + ' #' + c + '): ' + e)
      }
    })
  }

  // 12 摔落免疫 + 15 圣辉加伤注入（HIGH：受护甲与 Boss 配额约束）
  onNative(Priority.HIGH, 'entity.living.LivingIncomingDamageEvent', function (event) {
    var target = event.getEntity()
    var src = event.getSource()
    if (src == null || isBondDamage(src)) return

    if (isServerPlayer(target) && src.is(DamageTypeTags.IS_FALL) && isEquipped(target, 'back', ID.FEATHER)) {
      event.setCanceled(true)
      return
    }

    var attacker = sourceEntityOf(src)
    if (isServerPlayer(attacker)) {
      var aUuid = entityUuid(attacker)
      // 18: 玩家主动攻击动物 → 记录激怒状态 60 秒（仍会反击）
      if (isFriendlyAnimal(target)) {
        provokedAnimals.set(aUuid + '|' + entityUuid(target), playerNow(attacker) + 1200)
      }

      // 15: 圣辉蓄势 + 满蓄力直接近战 + 非玩家
      var sm = smiteActive.get(aUuid)
      if (sm != null && !(target instanceof Player) && isDirectMelee(src, attacker)) {
        var aNow = playerNow(attacker)
        if (sm.expireAt > aNow && Number(attacker.getAttackStrengthScale(0.5)) >= 0.9) {
          var isUndead = false
          try { isUndead = Boolean(target.getType().is(EntityTypeTags.UNDEAD)) } catch (eU) {}
          var extra = rollDie(8) + rollDie(8) + (isUndead ? rollDie(8) : 0)
          var rawAmt = Number(event.getAmount())
          if (rawAmt > 0) {
            event.setAmount(rawAmt + extra)
            pendingSmite.set(aUuid, {
              targetUuid: entityUuid(target),
              extra: extra,
              isUndead: isUndead,
              tick: aNow
            })
          }
        }
      }
    }
  })

  // 11 护甲前分档闪避 / 减伤（LOWEST：读取维度修正后、护甲前伤害）
  onNative(Priority.LOWEST, 'entity.living.LivingIncomingDamageEvent', function (event) {
    if (event.isCanceled()) return
    var target = event.getEntity()
    if (!isServerPlayer(target)) return
    if (!isEquipped(target, 'back', ID.CLOAK)) return
    var src = event.getSource()
    if (src == null || isBondDamage(src)) return
    var srcEnt = sourceEntityOf(src)
    var dirEnt = directEntityOf(src)
    if (srcEnt === target || (srcEnt == null && dirEnt == null)) return

    var now = playerNow(target)
    var uuid = entityUuid(target)
    if ((cloakBrokenUntil.get(uuid) || 0) > now) return

    var amt = Number(event.getAmount())
    if (!(amt > 0)) return

    if (amt < 8.0) {
      var icd = cloakDodgeIcd.get(uuid) || -999
      if (now - icd < 20) return
      cloakDodgeIcd.set(uuid, now)
      event.setCanceled(true)
      playSound(target.level, target.getX(), target.getY() + 1.0, target.getZ(), safeSound('ENDERMAN_TELEPORT'), 0.45, 1.7)
      try {
        CuriosVfx.shockwave(target.level, target.position(), {
          radius: 1.4,
          rings: 1,
          color: 0xC084FC,
          coreColor: 0xF3E8FF,
          width: 0.04,
          duration: 14,
          fadeIn: 1,
          fadeOut: 11,
          yOffset: 0.9,
          follow: false
        })
      } catch (eVfx) {}
      sendActionBar(target, '移位幻影闪避了攻击', 0xD8B4FE)
    } else if (amt <= 12.0) {
      event.setAmount(amt * 0.5)
    } else {
      if (Math.random() < 0.2) {
        event.setAmount(amt * 0.7)
      }
    }
  })

  // 15 圣辉命中收尾 + 11 实际掉血破幻
  onNative(Priority.LOWEST, 'entity.living.LivingDamageEvent$Post', function (event) {
    var actual = postHealthDamage(event)
    var target = event.getEntity()
    var src = event.getSource()
    var attacker = sourceEntityOf(src)

    if (isServerPlayer(attacker)) {
      var aUuid = entityUuid(attacker)
      var ps = pendingSmite.get(aUuid)
      if (ps != null) {
        var aNow = playerNow(attacker)
        if (ps.tick === aNow && ps.targetUuid === entityUuid(target)) {
          pendingSmite.delete(aUuid)
          if (actual > 0 && smiteActive.has(aUuid)) {
            clearSmite(attacker, false, null)
            setFullCooldownSeconds(attacker, ID.SMITE, 22)
            if (ps.isUndead && target.isAlive()) {
              target.addEffect(new MobEffectInstance(MobEffects.GLOWING, 60, 0, false, true, true))
              var dx = attacker.getX() - target.getX()
              var dz = attacker.getZ() - target.getZ()
              if (dx * dx + dz * dz < 0.0001) dx = 0.1
              try { target.knockback(0.35, dx, dz) } catch (eKb) {}
            }
            var tPos = target.position()
            try {
              CuriosUtils.spawnBeam(attacker.level, tPos, tPos.add(0, 4.5, 0), 0xFDE68A, 0.14, 16, {
                coreColor: 0xFFFFFF,
                fadeInTicks: 1,
                fadeOutTicks: 12
              })
              CuriosVfx.geometry(attacker.level, tPos, {
                follow: false,
                yOffset: 0.08,
                duration: 24,
                fadeIn: 2,
                fadeOut: 14,
                layers: [{
                  type: 'star',
                  points: 6,
                  step: 2,
                  radius: 1.5,
                  width: 0.038,
                  color: 0xFDE68A,
                  coreColor: 0xFFFFFF,
                  spin: 't * 1.4',
                  emissive: true
                }]
              })
              CuriosVfx.shockwave(attacker.level, tPos, {
                radius: 2.2,
                rings: 1,
                color: 0xFDE68A,
                coreColor: 0xFFFFFF,
                width: 0.045,
                duration: 18,
                fadeIn: 1,
                fadeOut: 14,
                yOffset: 0.1,
                follow: false
              })
            } catch (eVfx) {}
            playSound(attacker.level, tPos.x(), tPos.y() + 1.0, tPos.z(), safeSound('AMETHYST_BLOCK_RESONATE'), 0.8, 1.1)
            sendActionBar(attacker, '至圣辉印命中！+' + ps.extra + (ps.isUndead ? '（亡灵破邪）' : ''), 0xFDE68A)
          }
        }
      }
    }

    if (actual > 0 && isServerPlayer(target)) {
      triggerCloakBreak(target, playerNow(target))
    }
  })

  // 16 护甲槽穿脱即时切换
  onNative(Priority.NORMAL, 'entity.living.LivingEquipmentChangeEvent', function (event) {
    var entity = event.getEntity()
    if (!isServerPlayer(entity)) return
    var slot = event.getSlot()
    if (slot === EquipmentSlot.HEAD || slot === EquipmentSlot.CHEST || slot === EquipmentSlot.LEGS || slot === EquipmentSlot.FEET) {
      syncBerserker(entity, slot, event.getTo())
    }
  })

  // 18 中立动物不主动仇恨佩戴者
  onNative(Priority.HIGH, 'entity.living.LivingChangeTargetEvent', function (event) {
    if (whisperWearers.size === 0) return
    var newTarget = event.getNewAboutToBeSetTarget()
    if (!isServerPlayer(newTarget)) return
    var uuid = entityUuid(newTarget)
    if (!whisperWearers.has(uuid)) return
    var ent = event.getEntity()
    if (!isFriendlyAnimal(ent)) return
    var now = playerNow(newTarget)
    var pExp = provokedAnimals.get(uuid + '|' + entityUuid(ent)) || 0
    if (pExp > now) return
    try { event.setCanceled(true) } catch (e1) {
      try { event.setNewAboutToBeSetTarget(null) } catch (e2) {}
    }
  })

  // 20 打开容器时即时复核
  onNative(Priority.NORMAL, 'entity.player.PlayerContainerEvent$Open', function (event) {
    var player = event.getEntity()
    if (!isServerPlayer(player)) return
    var uuid = entityUuid(player)
    if (!monocleTracking.has(uuid) && !isEquipped(player, 'head', ID.MONOCLE)) return
    var now = playerNow(player)
    if (monocleTracking.has(uuid)) refreshTrackingAndCheckOpen(player, now)
    updateMonocleBadge(player, now, true)
  })

  // 生命周期事件
  onNative(Priority.NORMAL, 'entity.player.PlayerEvent$PlayerLoggedInEvent', function (event) {
    var player = event.getEntity()
    if (!isServerPlayer(player)) return
    var uuid = entityUuid(player)
    var now = playerNow(player)
    if (isEquipped(player, 'feet', ID.SPIDER)) spiderWearers.add(uuid)
    if (isEquipped(player, 'necklace', ID.WHISPER)) whisperWearers.add(uuid)
    syncCloakPhase(player, now)
    syncBerserker(player, null, null)
    updateMonocleBadge(player, now, true)
    syncClient(player)
  })

  onNative(Priority.NORMAL, 'entity.player.PlayerEvent$PlayerRespawnEvent', function (event) {
    var player = event.getEntity()
    if (!isServerPlayer(player)) return
    var uuid = entityUuid(player)
    var now = playerNow(player)
    featherAirJumped.delete(uuid)
    mistySpeedUntil.delete(uuid)
    removeTransientAttr(player, Attributes.MOVEMENT_SPEED, MOD_MISTY_SPEED)
    berserkerState.delete(uuid)
    syncBerserker(player, null, null)
    clearSmite(player, false, null)
    clearMonocleTracking(player, player.level.getServer(), null)
    if (isEquipped(player, 'feet', ID.SPIDER)) spiderWearers.add(uuid)
    else spiderWearers.delete(uuid)
    if (isEquipped(player, 'necklace', ID.WHISPER)) whisperWearers.add(uuid)
    else whisperWearers.delete(uuid)
    syncCloakPhase(player, now)
    syncClient(player)
  })

  onNative(Priority.NORMAL, 'entity.player.PlayerEvent$PlayerChangedDimensionEvent', function (event) {
    var player = event.getEntity()
    if (!isServerPlayer(player)) return
    var uuid = entityUuid(player)
    if (isEquipped(player, 'feet', ID.SPIDER)) spiderWearers.add(uuid)
    else spiderWearers.delete(uuid)
    clearMonocleTracking(player, player.level.getServer(), null)
    syncCloakPhase(player, playerNow(player))
    syncBerserker(player, null, null)
    syncClient(player)
  })

  onNative(Priority.NORMAL, 'entity.player.PlayerEvent$PlayerLoggedOutEvent', function (event) {
    var player = event.getEntity()
    if (!(player instanceof ServerPlayer)) return
    var uuid = entityUuid(player)
    cloakDodgeIcd.delete(uuid)
    featherAirJumped.delete(uuid)
    spiderWearers.delete(uuid)
    spiderWarnAt.delete(uuid)
    mistySpeedUntil.delete(uuid)
    removeTransientAttr(player, Attributes.MOVEMENT_SPEED, MOD_MISTY_SPEED)
    clearSmite(player, false, null)
    pendingSmite.delete(uuid)
    berserkerState.delete(uuid)
    removeTransientAttr(player, Attributes.ARMOR, MOD_BERSERKER_ARMOR)
    removeTransientAttr(player, Attributes.ARMOR_TOUGHNESS, MOD_BERSERKER_TOUGH)
    removeTransientAttr(player, Attributes.ATTACK_DAMAGE, MOD_BERSERKER_DMG)
    whisperWearers.delete(uuid)
    whisperLastQuote.delete(uuid)
    monocleScanCache.delete(uuid)
    monocleLastScan.delete(uuid)
    clearMonocleTracking(player, player.level.getServer(), null)
  })

  onNative(Priority.NORMAL, 'server.ServerStoppingEvent', function () {
    cloakBrokenUntil.clear()
    cloakDodgeIcd.clear()
    featherAirJumped.clear()
    spiderWearers.clear()
    spiderWarnAt.clear()
    mistySpeedUntil.clear()
    smiteActive.clear()
    pendingSmite.clear()
    berserkerState.clear()
    whisperWearers.clear()
    whisperLastQuote.clear()
    provokedAnimals.clear()
    monocleScanCache.clear()
    monocleLastScan.clear()
    monocleTracking.clear()
  })

  // 服务端 Tick（仅迭代活跃 Set/Map，常态接近零开销）
  onNative(Priority.NORMAL, 'tick.ServerTickEvent$Post', function (event) {
    var server = event.getServer()
    var now = overworldNow(server)
    var i
    var keys
    var uuid
    var p

    // 13 攀爬（每 tick 仅遍历佩戴者；仅在玩家真正离线时移除，避免切旁观/传送时永久失效）
    if (spiderWearers.size > 0) {
      keys = setValues(spiderWearers)
      for (i = 0; i < keys.length; i++) {
        uuid = keys[i]
        p = findPlayerByUuid(server, uuid)
        if (p == null) {
          spiderWearers.delete(uuid)
          continue
        }
        if (!isServerPlayer(p)) continue
        tickSpiderClimb(p, now)
      }
    }

    // 12 落地重置二段跳
    if (featherAirJumped.size > 0) {
      keys = setValues(featherAirJumped)
      for (i = 0; i < keys.length; i++) {
        uuid = keys[i]
        p = findPlayerByUuid(server, uuid)
        if (!isServerPlayer(p)) {
          featherAirJumped.delete(uuid)
          continue
        }
        if (p.onGround() || p.isInWater() || p.isSwimming() || p.onClimbable() || p.isFallFlying() || p.isPassenger() || (p.getAbilities() != null && p.getAbilities().flying)) {
          featherAirJumped.delete(uuid)
        }
      }
    }

    // 20 透视连线终点逐 tick 精确同步（零 lerp 滞后，仅在位置变化时发包；未追踪时零开销）
    if (monocleTracking.size > 0) {
      keys = mapKeys(monocleTracking)
      for (i = 0; i < keys.length; i++) {
        uuid = keys[i]
        p = findPlayerByUuid(server, uuid)
        if (!isServerPlayer(p)) {
          monocleTracking.delete(uuid)
          continue
        }
        updateMonocleLine(p)
      }
    }

    // 14 2秒移速到期 + 15 蓄势超时 + 20 透视刷新（每 4 tick）
    if (now % 4 === 0) {
      if (mistySpeedUntil.size > 0) {
        keys = mapKeys(mistySpeedUntil)
        for (i = 0; i < keys.length; i++) {
          uuid = keys[i]
          if (now >= mistySpeedUntil.get(uuid)) {
            mistySpeedUntil.delete(uuid)
            p = findPlayerByUuid(server, uuid)
            if (p != null) removeTransientAttr(p, Attributes.MOVEMENT_SPEED, MOD_MISTY_SPEED)
          }
        }
      }
      if (smiteActive.size > 0) {
        keys = mapKeys(smiteActive)
        for (i = 0; i < keys.length; i++) {
          uuid = keys[i]
          var sm = smiteActive.get(uuid)
          if (sm != null && now >= sm.expireAt) {
            p = findPlayerByUuid(server, uuid)
            if (p != null) clearSmite(p, true, '圣辉蓄势消散（返还一半冷却）')
            else smiteActive.delete(uuid)
          }
        }
      }
      if (monocleTracking.size > 0) {
        keys = mapKeys(monocleTracking)
        for (i = 0; i < keys.length; i++) {
          uuid = keys[i]
          p = findPlayerByUuid(server, uuid)
          if (!isServerPlayer(p)) {
            monocleTracking.delete(uuid)
            continue
          }
          refreshTrackingAndCheckOpen(p, now)
        }
      }
    }

    // 11 破幻重聚 + 18 过期仇恨清理（每 20 tick）
    if (now % 20 === 0) {
      if (cloakBrokenUntil.size > 0) {
        keys = mapKeys(cloakBrokenUntil)
        for (i = 0; i < keys.length; i++) {
          uuid = keys[i]
          if (now >= cloakBrokenUntil.get(uuid)) {
            cloakBrokenUntil.delete(uuid)
            p = findPlayerByUuid(server, uuid)
            if (p != null) {
              syncCloakPhase(p, now)
              sendActionBar(p, '移位幻影已重聚', 0xD8B4FE)
              syncClient(p)
            }
          }
        }
      }
      if (provokedAnimals.size > 0) {
        keys = mapKeys(provokedAnimals)
        for (i = 0; i < keys.length; i++) {
          if (now >= provokedAnimals.get(keys[i])) provokedAnimals.delete(keys[i])
        }
      }
    }
  })

  function safeHook(name, fn, isActivate) {
    return function () {
      try {
        return fn.apply(null, arguments)
      } catch (e) {
        logErr('hook:' + name, '回调异常 (' + name + '): ' + e)
        if (isActivate && arguments.length > 0 && arguments[0] != null) {
          try { arguments[0].resetActiveSkillCooldown() } catch (e2) {}
        }
        return undefined
      }
    }
  }

  var apiObj = {
    getClientState: function () { return clientState },
    handleDoubleJump: safeHook('handleDoubleJump', handleDoubleJump, false),
    onCloakEquip: safeHook('onCloakEquip', function (e) {
      if (!isServerPlayer(e)) return
      syncCloakPhase(e, playerNow(e))
      syncClient(e)
    }, false),
    onFeatherChange: safeHook('onFeatherChange', function (e) {
      if (!isServerPlayer(e)) return
      featherAirJumped.delete(entityUuid(e))
      syncClient(e)
    }, false),
    onSpiderEquip: safeHook('onSpiderEquip', function (e) {
      if (!isServerPlayer(e)) return
      spiderWearers.add(entityUuid(e))
      syncClient(e)
    }, false),
    onSpiderUnequip: safeHook('onSpiderUnequip', function (e) {
      if (!isServerPlayer(e)) return
      if (!isEquipped(e, 'feet', ID.SPIDER)) spiderWearers.delete(entityUuid(e))
      syncClient(e)
    }, false),
    activateMistyStep: safeHook('activateMistyStep', activateMistyStep, true),
    activateSmiteSignet: safeHook('activateSmiteSignet', activateSmiteSignet, true),
    onSmiteUnequip: safeHook('onSmiteUnequip', function (e) {
      if (!isServerPlayer(e)) return
      if (!isEquipped(e, 'ring', ID.SMITE)) clearSmite(e, true, null)
    }, false),
    onBerserkerChange: safeHook('onBerserkerChange', function (e) {
      syncBerserker(e, null, null)
    }, false),
    onWhisperEquip: safeHook('onWhisperEquip', function (e) {
      if (!isServerPlayer(e)) return
      whisperWearers.add(entityUuid(e))
    }, false),
    onWhisperUnequip: safeHook('onWhisperUnequip', function (e) {
      if (!isServerPlayer(e)) return
      if (!isEquipped(e, 'necklace', ID.WHISPER)) whisperWearers.delete(entityUuid(e))
    }, false),
    tickWhisper: safeHook('tickWhisper', function (ctx) {
      var p = ctx.entity()
      if (!isServerPlayer(p)) return
      var now = playerNow(p)
      var uuid = entityUuid(p)
      var last = whisperLastQuote.get(uuid) || -9999
      if (now - last < 600) return
      var near = p.level.getEntitiesOfClass(Animal, p.getBoundingBox().inflate(6.0))
      var i
      for (i = 0; i < near.size(); i++) {
        if (isFriendlyAnimal(near.get(i))) {
          whisperLastQuote.set(uuid, now)
          sendActionBar(p, pickAnimalQuote(near.get(i)), 0xA7F3D0)
          return
        }
      }
    }, false),
    activateBeastWhisper: safeHook('activateBeastWhisper', activateBeastWhisper, true),
    activatePrismTrick: safeHook('activatePrismTrick', activatePrismTrick, true),
    tickMonocle: safeHook('tickMonocle', function (ctx) {
      var p = ctx.entity()
      if (!isServerPlayer(p)) return
      updateMonocleBadge(p, playerNow(p), false)
    }, false),
    onMonocleEquip: safeHook('onMonocleEquip', function (e) {
      if (!isServerPlayer(e)) return
      updateMonocleBadge(e, playerNow(e), true)
      syncClient(e)
    }, false),
    onMonocleUnequip: safeHook('onMonocleUnequip', function (e) {
      if (!isServerPlayer(e)) return
      if (!isEquipped(e, 'head', ID.MONOCLE)) {
        clearMonocleTracking(e, e.level.getServer(), null)
      }
    }, false),
    activateIdentifyMonocle: safeHook('activateIdentifyMonocle', activateIdentifyMonocle, true)
  }

  global.ttDnd2 = apiObj
  try {
    if (typeof global.put === 'function') global.put('ttDnd2', apiObj)
  } catch (e) {}
  console.info('[tt_dnd2] 第二批 D&D 饰品核心运行时已就绪')
  return apiObj
})()
