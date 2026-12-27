// D&D 主题饰品（tt:）— 核心运行时与自定义正面 MobEffect 注册
// 遵循 MC 26.1.2 / NeoForge 26.1.2 / KubeJS 26.1.2-8.0.8 / Rhino 2101.2.8 / KubeCurios 1.3.7 边界。
var ttDnd = (function () {
  var UUID = Java.loadClass('java.util.UUID')
  var CuriosCapability = Java.loadClass('top.theillusivec4.curios.api.CuriosCapability')
  var ServerPlayer = Java.loadClass('net.minecraft.server.level.ServerPlayer')
  var Player = Java.loadClass('net.minecraft.world.entity.player.Player')
  var LivingEntity = Java.loadClass('net.minecraft.world.entity.LivingEntity')
  var Mob = Java.loadClass('net.minecraft.world.entity.Mob')
  var Enemy = Java.loadClass('net.minecraft.world.entity.monster.Enemy')
  var NeutralMob = Java.loadClass('net.minecraft.world.entity.NeutralMob')
  var TamableAnimal = Java.loadClass('net.minecraft.world.entity.TamableAnimal')
  var OwnableEntity = Java.loadClass('net.minecraft.world.entity.OwnableEntity')
  var ArmorStand = Java.loadClass('net.minecraft.world.entity.decoration.ArmorStand')
  var Villager = Java.loadClass('net.minecraft.world.entity.npc.villager.Villager')
  var AbstractHorse = Java.loadClass('net.minecraft.world.entity.animal.equine.AbstractHorse')
  var Projectile = Java.loadClass('net.minecraft.world.entity.projectile.Projectile')
  var EntityType = Java.loadClass('net.minecraft.world.entity.EntityType')
  var EntitySpawnReason = Java.loadClass('net.minecraft.world.entity.EntitySpawnReason')
  var RemovalReason = Java.loadClass('net.minecraft.world.entity.Entity$RemovalReason')
  var DyeColor = Java.loadClass('net.minecraft.world.item.DyeColor')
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
  var DamageTypes = Java.loadClass('net.minecraft.world.damagesource.DamageTypes')
  var Registries = Java.loadClass('net.minecraft.core.registries.Registries')
  var BuiltInRegistries = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries')
  var ResourceKey = Java.loadClass('net.minecraft.resources.ResourceKey')
  var Identifier = Java.loadClass('net.minecraft.resources.Identifier')
  var DataComponents = Java.loadClass('net.minecraft.core.component.DataComponents')
  var DataComponentPatch = Java.loadClass('net.minecraft.core.component.DataComponentPatch')
  var CustomData = Java.loadClass('net.minecraft.world.item.component.CustomData')
  var CompoundTag = Java.loadClass('net.minecraft.nbt.CompoundTag')
  var Component = Java.loadClass('net.minecraft.network.chat.Component')
  var ClipContext = Java.loadClass('net.minecraft.world.level.ClipContext')
  var ClipBlock = Java.loadClass('net.minecraft.world.level.ClipContext$Block')
  var ClipFluid = Java.loadClass('net.minecraft.world.level.ClipContext$Fluid')
  var HitResultType = Java.loadClass('net.minecraft.world.phys.HitResult$Type')
  var Vec3 = Java.loadClass('net.minecraft.world.phys.Vec3')
  var AABB = Java.loadClass('net.minecraft.world.phys.AABB')
  var Priority = Java.loadClass('net.neoforged.bus.api.EventPriority')

  var ID = {
    PORTENT: 'tt:portent_die',
    BOND: 'tt:warding_bond',
    BOND_BOX: 'tt:warding_bond_box',
    CONC: 'tt:concentration_amulet',
    MARK: 'tt:hunters_mark_brooch',
    LYRE: 'tt:bards_lyre',
    RING: 'tt:wild_magic_ring',
    PLUME: 'tt:vicious_mockery_plume',
    BUCKLE: 'tt:immovable_buckle',
    BANGLE: 'tt:gilded_treasure_bangle',
    RAGE: 'tt:bloodrage_fang_gauntlets'
  }

  var EFFECT_CONC_ID = Identifier.parse('tt:arcane_concentration')
  var EFFECT_RAGE_ID = Identifier.parse('tt:bloodrage')
  var SYNC_CHANNEL = 'tt:dnd_sync'
  var MARK_GLOW_KEY = 'tt:hunters_mark'
  var MIMIC_REVEALED_MODEL_ID = Identifier.parse('tt:gilded_treasure_bangle_revealed')
  var MIMIC_REVEALED_NAME_KEY = 'item.tt.gilded_treasure_bangle_revealed'
  var MIMIC_REVEALED_NAME_FALLBACK = '贪嘴的拟态怪手镯'
  var BED_REST_TICKS = 60
  var MIN_REST_GUARD_TICKS = 200
  var TEMP_SHEEP_TAG = 'tt_dnd_temp_sheep'
  var ANCHOR_RECOVERY_TAG = 'tt_dnd_was_anchored'
  var PERSIST_ROOT = 'PlayerPersisted'
  var PERSIST_KEY = 'tt_dnd'

  var DMG_BOND_SYNC = ResourceKey.create(Registries.DAMAGE_TYPE, Identifier.parse('tt:warding_bond_sync'))
  var DMG_BOND_BACKLASH = ResourceKey.create(Registries.DAMAGE_TYPE, Identifier.parse('tt:warding_bond_backlash'))
  var DMG_CHAOS_BOLT = ResourceKey.create(Registries.DAMAGE_TYPE, Identifier.parse('tt:chaos_bolt'))

  var MOD_PORTENT_SPEED = Identifier.parse('tt:portent_speed')
  var MOD_PORTENT_LUCK = Identifier.parse('tt:portent_luck')
  var MOD_BOND_ARMOR = Identifier.parse('tt:warding_bond_armor')
  var MOD_BOND_TOUGH = Identifier.parse('tt:warding_bond_toughness')
  var MOD_CONC_SPEED = Identifier.parse('tt:arcane_concentration_speed')
  var MOD_CONC_BLOCK_REACH = Identifier.parse('tt:arcane_concentration_block_reach')
  var MOD_CONC_ENTITY_REACH = Identifier.parse('tt:arcane_concentration_entity_reach')
  var MOD_RING_SCALE = Identifier.parse('tt:wild_magic_scale')
  var MOD_ANCHOR_SPEED = Identifier.parse('tt:immovable_speed')
  var MOD_ANCHOR_JUMP = Identifier.parse('tt:immovable_jump')
  var MOD_ANCHOR_KB = Identifier.parse('tt:immovable_kb_res')
  var MOD_ANCHOR_ARMOR = Identifier.parse('tt:immovable_armor')
  var MOD_BANGLE_LUCK = Identifier.parse('tt:bangle_luck')
  var MOD_BANGLE_REACH = Identifier.parse('tt:bangle_reach')
  var MOD_RAGE_KB = Identifier.parse('tt:bloodrage_kb_res')

  var PLAY_SOUND_SIG = 'playSound(net.minecraft.world.entity.Entity,double,double,double,net.minecraft.sounds.SoundEvent,net.minecraft.sounds.SoundSource,float,float)'
  var REMOVE_MOD_SIG = 'removeModifier(net.minecraft.resources.Identifier)'

  var WARD_SUBS = [
    { key: 'fire', name: '炽焰庇护', badge: '焰', desc: '火焰与岩浆伤害 -15%', color: 0xFB923C },
    { key: 'proj', name: '矢羽庇护', badge: '矢', desc: '弹射物伤害 -15%', color: 0x93C5FD },
    { key: 'expl', name: '震爆庇护', badge: '震', desc: '爆炸伤害 -15%', color: 0xFACC15 },
    { key: 'magic', name: '秘法庇护', badge: '秘', desc: '魔法伤害 -15%', color: 0xC084FC },
    { key: 'fall', name: '坠羽庇护', badge: '羽', desc: '摔落伤害 -15%', color: 0xA7F3D0 }
  ]

  var MOCKERY_QUOTES = [
    '你这身护甲缝得像是僵尸拿脚啃出来的！',
    '连史莱姆的跳跃弧线都比你的招式有尊严！',
    '宝箱怪咬人都比你挥手像样！',
    '你刚才那一下，是在帮我扇风吗？',
    '骷髅射歪了还能怪风大，你歪了能怪谁？',
    '你的智商掷 d20，大概能掷出负数吧！',
    '快别晃了，村口铁傀儡看你都想叹气！',
    '就这架势也敢守箱子？里面怕不是只有腐肉！'
  ]

  var CHAOS_ELEMENTS = [
    { key: 'fire', label: '火', color: 0xFF5A1F },
    { key: 'frost', label: '霜', color: 0x5CE1FF },
    { key: 'lightning', label: '雷', color: 0xA6F4FF },
    { key: 'poison', label: '毒', color: 0x55EE55 }
  ]

  var FIREWORK_COLORS = [0xFF595E, 0xFFCA3A, 0x8AC926, 0x1982C4, 0xB5179E]

  var concAttrFallback = false
  var rageAttrFallback = false

  // 注册 2 个自定义正面 MobEffect（若某版 KubeJS 的 modifyAttribute 签名不匹配，则安全退回临时属性修饰符）
  StartupEvents.registry('mob_effect', event => {
    var concBuilder = event.create('tt:arcane_concentration')
      .beneficial()
      .color(0x45E3FF)
      .displayName('奥术专注')
    try {
      concBuilder
        .modifyAttribute(Identifier.parse('minecraft:movement_speed'), MOD_CONC_SPEED, 0.10, Operation.ADD_MULTIPLIED_BASE)
        .modifyAttribute(Identifier.parse('minecraft:block_interaction_range'), MOD_CONC_BLOCK_REACH, 0.75, Operation.ADD_VALUE)
        .modifyAttribute(Identifier.parse('minecraft:entity_interaction_range'), MOD_CONC_ENTITY_REACH, 0.75, Operation.ADD_VALUE)
    } catch (e) {
      concAttrFallback = true
      console.warn('[tt_dnd] tt:arcane_concentration.modifyAttribute 回退至临时属性修饰符: ' + e)
    }

    var rageBuilder = event.create('tt:bloodrage')
      .beneficial()
      .color(0xC81E1E)
      .displayName('血怒狂暴')
    try {
      rageBuilder
        .modifyAttribute(Identifier.parse('minecraft:knockback_resistance'), MOD_RAGE_KB, 0.50, Operation.ADD_VALUE)
    } catch (e) {
      rageAttrFallback = true
      console.warn('[tt_dnd] tt:bloodrage.modifyAttribute 回退至临时属性修饰符: ' + e)
    }
  })

  // 运行时内存状态表（仅服务端维护）
  var activeBonds = new Map()       // uuid -> { partnerId, partnerName, pairId, pairCode, dist, k, dim }
  var bondConflicts = new Set()     // uuid
  var bondConflictNotify = new Map()// uuid -> lastTick
  var bondTracked = new Set()       // uuid (曾挂有圣契属性修饰符)
  var bondsDirty = false
  var pendingBondDamage = new Map() // uuid -> exact float amount
  var backlashGuard = new Map()     // pairId -> expireTick
  var bondSyncDepth = 0

  var concActive = new Map()        // uuid -> { expireAt, lastRollTick, lastRaw, lastRawTick, ending }
  var marks = new Map()             // uuid -> { targetUuid, targetName, dim, expireAt, dist }
  var markWindows = new Map()       // uuid -> { windowExpireAt }
  var ringLastElem = new Map()      // uuid -> { label, expireAt }
  var anchors = new Map()           // uuid -> { expireAt, dim }
  var bangleLastTick = new Map()    // uuid -> lastOverworldTick
  var bangleWasRevealed = new Map() // uuid -> boolean
  var rageActive = new Map()        // uuid -> { capAt, decayAt, ending }
  var scaleBuffs = new Map()        // uuid -> expireAt
  var tempSheep = []                // [{ entity, expireAt }]
  var pendingTasks = []             // [{ runAt, fn }]
  var recentDeaths = new Map()      // uuid -> gameTime
  var bedRestState = new Map()      // uuid -> { ticks, triggered }

  // 客户端展示缓存
  var clientState = null

  global.ttDndSetClientState = function (tag, player) {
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
      portentName: String(tag.getStringOr('pName', '')),
      portentBadge: String(tag.getStringOr('pBadge', '')),
      portentDesc: String(tag.getStringOr('pDesc', '')),
      portentRoll: Number(tag.getIntOr('pRoll', 0)),
      portentColor: Number(tag.getIntOr('pColor', 0xFFE6A0)),
      portentRem: Number(tag.getIntOr('pRem', 0)),
      bondActive: Boolean(tag.getBooleanOr('bAct', false)),
      bondConflict: Boolean(tag.getBooleanOr('bConf', false)),
      bondPartner: String(tag.getStringOr('bName', '')),
      bondCode: String(tag.getStringOr('bCode', '')),
      bondDist: Number(tag.getDoubleOr('bDist', 0)),
      bondK: Number(tag.getDoubleOr('bK', 0)),
      concRem: Number(tag.getIntOr('cRem', 0)),
      markName: String(tag.getStringOr('mName', '')),
      markDist: Number(tag.getDoubleOr('mDist', 0)),
      markRem: Number(tag.getIntOr('mRem', 0)),
      markWinRem: Number(tag.getIntOr('mWin', 0)),
      lyreInit: Boolean(tag.getBooleanOr('lInit', false)),
      lyreDice: Number(tag.getIntOr('lDice', 4)),
      lyreNextRem: Number(tag.getIntOr('lNext', 0)),
      ringElem: String(tag.getStringOr('rElem', '')),
      ringElemRem: Number(tag.getIntOr('rRem', 0)),
      anchorRem: Number(tag.getIntOr('aRem', 0))
    }
  }
  try {
    if (typeof global.put === 'function') global.put('ttDndSetClientState', global.ttDndSetClientState)
  } catch (e) {}

  // ===== 通用工具函数 =====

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

  function safeSound(name) {
    try { return SoundEvents[name] || null } catch (e) { return null }
  }

  function entityUuid(entity) {
    if (entity == null) return ''
    try {
      if (entity.uuid != null) return String(entity.uuid)
    } catch (e) {}
    try {
      if (typeof entity.getUUID === 'function') {
        var u = entity.getUUID()
        if (u != null) return String(u.toString())
      }
    } catch (e) {}
    return ''
  }

  function playerNameOf(player) {
    if (player == null) return ''
    try { return String(player.getName().getString()) } catch (e) {}
    try {
      if (player.username != null) return String(player.username)
    } catch (e) {}
    return ''
  }

  function sourceEntityOf(src) {
    if (src == null) return null
    try {
      if (typeof src.getActual === 'function') return src.getActual()
    } catch (e) {}
    try {
      if (typeof src.getEntity === 'function') return src.getEntity()
    } catch (e) {}
    return null
  }

  function directEntityOf(src) {
    if (src == null) return null
    try {
      if (typeof src.getImmediate === 'function') return src.getImmediate()
    } catch (e) {}
    try {
      if (typeof src.getDirectEntity === 'function') return src.getDirectEntity()
    } catch (e) {}
    return null
  }

  function boxCenter(entity) {
    var b = entity.getBoundingBox()
    return new Vec3((b.minX + b.maxX) * 0.5, (b.minY + b.maxY) * 0.5, (b.minZ + b.maxZ) * 0.5)
  }

  function setEntityNoGravity(entity, flag) {
    if (entity == null) return
    try {
      if (typeof entity.setNoGravity === 'function') entity.setNoGravity(flag)
      else entity.noGravity = flag
    } catch (e) {}
  }

  function isServerPlayer(entity) {
    return entity instanceof ServerPlayer && !entity.isSpectator() && !entity.isRemoved()
  }

  var diagErrCounts = {}
  function logThrottled(key, msg) {
    var c = (diagErrCounts[key] || 0) + 1
    diagErrCounts[key] = c
    if (c <= 10) {
      console.error('[tt_dnd] ' + msg + ' (#' + c + ')')
    }
  }

  function overworldNow(server) {
    if (server == null) return 0
    try {
      var ow = server.overworld()
      if (ow != null) {
        var ld = ow.getLevelData()
        if (ld != null) return Number(ld.getGameTime())
      }
    } catch (e) {
      logThrottled('overworldNow', '读取主世界 getLevelData().getGameTime() 失败: ' + e)
    }
    try {
      return Number(server.getTickCount())
    } catch (e2) {}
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

  function overworldDayIndex(level) {
    if (level == null) return -1
    try {
      var ld = level.getLevelData()
      if (ld != null && typeof ld.getDayTime === 'function') {
        var dt = Number(ld.getDayTime())
        if (isFinite(dt) && dt >= 0) return Math.floor(dt / 24000)
      }
    } catch (e) {}
    return -1
  }

  function canTriggerRest(data, prefix, now, dayIdx) {
    var lastAt = Number(data.getLongOr(prefix + '_rest_at', 0))
    var lastDay = Number(data.getLongOr(prefix + '_rest_day', -1))
    if (lastAt <= 0 || now < lastAt) return true
    if ((now - lastAt) < MIN_REST_GUARD_TICKS) return false
    if (dayIdx >= 0 && lastDay >= 0 && dayIdx !== lastDay) return true
    return (now - lastAt) >= 24000
  }

  function postHealthDamage(event) {
    if (typeof event.getHealthDamage === 'function') return Number(event.getHealthDamage())
    if (typeof event.getOriginalDamage === 'function') return Number(event.getOriginalDamage())
    return 0
  }

  function dimId(level) {
    if (level == null) return ''
    try { return String(level.dimension().identifier()) } catch (e) {}
    try { return String(level.getDimension()) } catch (e) {}
    return ''
  }

  function rollDie(sides) {
    return Math.floor(Math.random() * sides) + 1
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v)
  }

  function fmt1(v) {
    return (Math.round(v * 10) / 10).toFixed(1)
  }

  function getDisplayName(entity) {
    try {
      return String(entity.getDisplayName().getString())
    } catch (e) {
      return String(entity.getName().getString())
    }
  }

  var actionBarWarned = false
  function sendActionBar(player, text, color) {
    if (!isServerPlayer(player) || !text) return
    try {
      player.sendOverlayMessage(Component.literal(text).withColor(color || 0xFFFFFF))
    } catch (e) {
      if (!actionBarWarned) {
        actionBarWarned = true
        console.warn('[tt_dnd] 发送动作栏消息失败: ' + e)
      }
    }
  }

  var chatWarned = false
  function deliverChat(player, comp) {
    var lastErr = null
    try {
      player.sendSystemMessage(comp)
      return
    } catch (e1) {
      lastErr = e1
    }
    try {
      player.sendSystemMessage(comp, false)
      return
    } catch (e2) {
      lastErr = e2
    }
    try {
      player.tell(comp)
      return
    } catch (e3) {
      lastErr = e3
    }
    if (!chatWarned) {
      chatWarned = true
      console.warn('[tt_dnd] 发送聊天消息失败: ' + lastErr)
    }
  }

  function sendChat(player, text, color) {
    if (!isServerPlayer(player) || !text) return
    deliverChat(player, Component.literal(text).withColor(color || 0xFFFFFF))
  }

  function getLevelPlayers(level) {
    var out = []
    if (level == null) return out
    var targetDim = dimId(level)
    try {
      var srv = level.getServer()
      if (srv != null) {
        var all = srv.getPlayerList().getPlayers()
        var i
        var p
        for (i = 0; i < all.size(); i++) {
          p = all.get(i)
          if (!(p instanceof ServerPlayer)) continue
          if (p.level === level || (targetDim && dimId(p.level) === targetDim)) {
            out.push(p)
          }
        }
        return out
      }
    } catch (e) {
      logThrottled('getLevelPlayers', '读取服务端玩家列表失败: ' + e)
    }
    try {
      var lp = level.players
      if (lp != null && typeof lp.size === 'function') {
        var j
        var q
        for (j = 0; j < lp.size(); j++) {
          q = lp.get(j)
          if (q instanceof ServerPlayer) out.push(q)
        }
      }
    } catch (e2) {}
    return out
  }

  function broadcastNear(level, center, radius, text, color) {
    var players = getLevelPlayers(level)
    var r2 = radius * radius
    var cx = center.x()
    var cy = center.y()
    var cz = center.z()
    var comp = Component.literal(text).withColor(color || 0xFFFFFF)
    var i
    var p
    for (i = 0; i < players.length; i++) {
      p = players[i]
      if (p.distanceToSqr(cx, cy, cz) <= r2) {
        deliverChat(p, comp)
      }
    }
  }

  function unwrapSound(s) {
    if (s == null) return null
    return typeof s.value === 'function' ? s.value() : s
  }

  function playSound(level, x, y, z, sound, volume, pitch) {
    var ev = unwrapSound(sound)
    if (ev == null) return
    try {
      level[PLAY_SOUND_SIG](null, x, y, z, ev, SoundSource.PLAYERS, volume, pitch)
    } catch (e) {}
  }

  function getEffectHolder(id) {
    try {
      return BuiltInRegistries.MOB_EFFECT.get(id).orElse(null)
    } catch (e) {
      return null
    }
  }

  function effectMatches(holder, targetId) {
    if (holder == null) return false
    try {
      var keyOpt = holder.unwrapKey()
      if (keyOpt != null && keyOpt.isPresent()) {
        return String(keyOpt.get().identifier()) === String(targetId)
      }
    } catch (e) {}
    try {
      var target = getEffectHolder(targetId)
      return target != null && target.equals(holder)
    } catch (e) {
      return false
    }
  }

  function giveEffect(entity, holder, ticks, amp, visible) {
    if (entity == null || holder == null) return
    var show = visible !== false
    entity.addEffect(new MobEffectInstance(holder, ticks, amp, false, show, show))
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

  function getAttrValue(entity, attrHolder) {
    var inst = entity.getAttribute(attrHolder)
    return inst != null ? Number(inst.getValue()) : 0.0
  }

  function getActiveStacks(player, slot, itemId) {
    var list = []
    if (player == null || player.isSpectator() || player.isRemoved()) return list
    var inv = player.getCapability(CuriosCapability.INVENTORY)
    if (inv == null) return list
    var handler = inv.getCurios().get(slot)
    if (handler == null) return list
    var stacks = handler.getStacks()
    var count = stacks.getSlots()
    var i
    var stack
    for (i = 0; i < count; i++) {
      if (!inv.isSlotActive(slot, i)) continue
      stack = stacks.getStackInSlot(i)
      if (stack == null || stack.isEmpty()) continue
      if (CuriosUtils.itemId(stack) === itemId) {
        list.push(stack)
      }
    }
    return list
  }

  function getFirstActiveStack(player, slot, itemId) {
    var list = getActiveStacks(player, slot, itemId)
    return list.length > 0 ? list[0] : null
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
      logThrottled('readStackTag', '读取 CUSTOM_DATA 失败: ' + e)
      return new CompoundTag()
    }
  }

  function getStackComponent(stack, compType) {
    if (stack == null || stack.isEmpty()) return null
    try {
      var comps = stack.getComponents()
      return comps != null ? comps.get(compType) : null
    } catch (e) {
      logThrottled('getStackComponent', '读取物品组件失败: ' + e)
      return null
    }
  }

  function componentValueMatches(actual, expected) {
    if (actual == null && expected == null) return true
    if (actual == null || expected == null) return false
    if (actual === expected) return true
    try {
      if (Boolean(actual.equals(expected))) return true
    } catch (e) {}
    try {
      if (String(actual.toString()) === String(expected.toString())) return true
    } catch (e2) {}
    return false
  }

  function writeStackTag(stack, tag) {
    if (stack == null || stack.isEmpty()) return false
    var err1 = null
    try {
      CustomData.set(DataComponents.CUSTOM_DATA, stack, tag)
      return true
    } catch (e1) {
      err1 = e1
    }
    if (setStackComponent(stack, DataComponents.CUSTOM_DATA, CustomData.of(tag))) {
      return true
    }
    logThrottled('writeStackTag', '写入 CUSTOM_DATA 失败: ' + err1)
    return false
  }

  function hasStackComponent(stack, compType) {
    if (stack == null || stack.isEmpty()) return false
    try {
      var comps = stack.getComponents()
      return comps != null ? Boolean(comps.has(compType)) : false
    } catch (e) {
      logThrottled('hasStackComponent', '检查物品组件失败: ' + e)
      return false
    }
  }

  var SIG_COMP_SET = 'set(net.minecraft.core.component.DataComponentType,java.lang.Object)'
  var SIG_APPLY_PATCH_VAL = 'applyComponentsAndValidate(net.minecraft.core.component.DataComponentPatch)'
  var SIG_APPLY_PATCH = 'applyComponents(net.minecraft.core.component.DataComponentPatch)'
  var SIG_MAP_APPLY_PATCH = 'applyPatch(net.minecraft.core.component.DataComponentPatch)'

  function buildSingleComponentPatch(compType, value, errs) {
    var b = DataComponentPatch.builder()
    try {
      return b[SIG_COMP_SET](compType, value).build()
    } catch (ep1) {
      errs.push('patch(sig): ' + ep1)
    }
    try {
      return DataComponentPatch.builder().set(compType, value).build()
    } catch (ep2) {
      errs.push('patch(plain): ' + ep2)
    }
    return null
  }

  function setStackComponent(stack, compType, value) {
    if (stack == null || stack.isEmpty()) return false
    var errs = []
    var comps = null
    try {
      comps = stack.getComponents()
    } catch (ec) {
      errs.push('getComponents: ' + ec)
    }
    // 禁止直接经 ItemStack 调用 set/kjs$set：KubeJS 26.1.2-8.0.8 会路由到 DataComponentAccessor 并抛出
    // 不可被 Rhino try/catch 捕获的 JVM Error (IncompatibleClassChangeError: ItemStack.kjs$self)
    // Tier 1 & 2: 直接写入底层 PatchedDataComponentMap（原生类无 MutableDataComponentHolder 混入冲突）
    if (comps != null) {
      try {
        comps[SIG_COMP_SET](compType, value)
        if (componentValueMatches(getStackComponent(stack, compType), value)) return true
        errs.push('T1(comps.set sig): 回读未生效')
      } catch (e1) {
        errs.push('T1(comps.set sig): ' + e1)
      }
      try {
        comps.set(compType, value)
        if (componentValueMatches(getStackComponent(stack, compType), value)) return true
        errs.push('T2(comps.set): 回读未生效')
      } catch (e2) {
        errs.push('T2(comps.set): ' + e2)
      }
    }
    // Tier 3–5: DataComponentPatch 补丁应用（优先底层 PatchedDataComponentMap#applyPatch，再回退 ItemStack 补丁方法）
    var patch = buildSingleComponentPatch(compType, value, errs)
    if (patch != null) {
      if (comps != null) {
        try {
          comps[SIG_MAP_APPLY_PATCH](patch)
          if (componentValueMatches(getStackComponent(stack, compType), value)) return true
          errs.push('T3(comps.applyPatch): 回读未生效')
        } catch (e3) {
          errs.push('T3(comps.applyPatch): ' + e3)
        }
      }
      try {
        stack[SIG_APPLY_PATCH_VAL](patch)
        if (componentValueMatches(getStackComponent(stack, compType), value)) return true
        errs.push('T4(applyComponentsAndValidate): 回读未生效')
      } catch (e4) {
        errs.push('T4(applyComponentsAndValidate): ' + e4)
      }
      try {
        stack[SIG_APPLY_PATCH](patch)
        if (componentValueMatches(getStackComponent(stack, compType), value)) return true
        errs.push('T5(applyComponents): 回读未生效')
      } catch (e5) {
        errs.push('T5(applyComponents): ' + e5)
      }
    }
    logThrottled('setStackComponent_' + String(compType), '写入物品组件全部路径失败 (' + compType + '): ' + errs.join(' | '))
    return false
  }

  function readPersist(player) {
    var root = player.getPersistentData()
    var persisted = root.getCompoundOrEmpty(PERSIST_ROOT)
    return persisted.getCompoundOrEmpty(PERSIST_KEY)
  }

  function writePersist(player, sub) {
    var root = player.getPersistentData()
    var persisted = root.getCompoundOrEmpty(PERSIST_ROOT)
    persisted.put(PERSIST_KEY, sub)
    root.put(PERSIST_ROOT, persisted)
  }

  function isBondDamage(src) {
    return src.is(DMG_BOND_SYNC) || src.is(DMG_BOND_BACKLASH)
  }

  function isProjectileSource(src) {
    return (directEntityOf(src) instanceof Projectile) || src.is(DamageTypeTags.IS_PROJECTILE)
  }

  function isMagicSource(src) {
    return src.is(DamageTypes.MAGIC) || src.is(DamageTypes.INDIRECT_MAGIC) || src.is(DamageTypeTags.WITCH_RESISTANT_TO)
  }

  function isDirectMelee(src, attacker) {
    if (directEntityOf(src) !== attacker || sourceEntityOf(src) !== attacker) return false
    if (src.is(DamageTypeTags.IS_PROJECTILE)) return false
    if (isMagicSource(src)) return false
    if (src.is(DMG_CHAOS_BOLT) || isBondDamage(src)) return false
    if (src.is(DamageTypeTags.IS_EXPLOSION) || src.is(DamageTypeTags.IS_FIRE)) return false
    if (src.is(DamageTypes.THORNS)) return false
    return true
  }

  function isTamedOrOwned(entity) {
    if (entity == null) return false
    if (entity instanceof TamableAnimal) {
      try { if (entity.isTame()) return true } catch (e) {}
    }
    if (entity instanceof AbstractHorse) {
      try { if (entity.isTamed()) return true } catch (e) {}
    }
    if (entity instanceof OwnableEntity) {
      try {
        if (typeof entity.getOwnerReference === 'function' && entity.getOwnerReference() != null) return true
      } catch (e) {}
      try {
        if (typeof entity.getOwnerUUID === 'function' && entity.getOwnerUUID() != null) return true
      } catch (e) {}
      try {
        if (typeof entity.getOwner === 'function' && entity.getOwner() != null) return true
      } catch (e) {}
    }
    return false
  }

  function raycastLiving(player, maxRange, inflate, predicate) {
    var level = player.level
    var start = player.getEyePosition()
    var look = player.getLookAngle().normalize()
    var maxEnd = start.add(look.scale(maxRange))
    var clip = new ClipContext(start, maxEnd, ClipBlock.COLLIDER, ClipFluid.NONE, player)
    var blockHit = level.clip(clip)
    var end = (blockHit != null && blockHit.getType() !== HitResultType.MISS) ? blockHit.getLocation() : maxEnd
    var bestDistSqr = start.distanceToSqr(end)
    var searchBox = new AABB(start, end).inflate(inflate + 1.0)
    var candidates = level.getEntitiesOfClass(LivingEntity, searchBox)
    var bestEntity = null
    var bestPos = end
    var i
    var cand
    var box
    var hitOpt
    var hitPos
    var d2
    for (i = 0; i < candidates.size(); i++) {
      cand = candidates.get(i)
      if (cand === player || !cand.isAlive() || cand.isSpectator()) continue
      if (!predicate(cand)) continue
      box = cand.getBoundingBox().inflate(inflate)
      if (box.contains(start)) {
        return { entity: cand, pos: start }
      }
      hitOpt = box.clip(start, end)
      if (hitOpt != null && hitOpt.isPresent()) {
        hitPos = hitOpt.get()
        d2 = start.distanceToSqr(hitPos)
        if (d2 < bestDistSqr) {
          bestDistSqr = d2
          bestEntity = cand
          bestPos = hitPos
        }
      }
    }
    return { entity: bestEntity, pos: bestPos }
  }

  function spawnJaggedBeam(level, start, end, color, radius, ticks) {
    var segments = Math.random() < 0.5 ? 3 : 4
    var prev = start
    var i
    var t
    var bx
    var by
    var bz
    var next
    for (i = 1; i <= segments; i++) {
      if (i === segments) {
        next = end
      } else {
        t = i / segments
        bx = start.x() + (end.x() - start.x()) * t + (Math.random() - 0.5) * 0.50
        by = start.y() + (end.y() - start.y()) * t + (Math.random() - 0.5) * 0.50
        bz = start.z() + (end.z() - start.z()) * t + (Math.random() - 0.5) * 0.50
        next = new Vec3(bx, by, bz)
      }
      try {
        CuriosUtils.spawnBeam(level, prev, next, color, radius, ticks)
      } catch (e) {}
      prev = next
    }
  }

  function setFullCooldownSeconds(player, itemId, seconds) {
    if (!isServerPlayer(player)) return
    try {
      CuriosUtils.resetActiveSkillCooldown(player, itemId)
      if (seconds > 0) {
        CuriosUtils.setActiveSkillCooldownSeconds(player, itemId, seconds)
      }
    } catch (e) {}
  }

  function dealNonLethal(player, amount) {
    if (!isServerPlayer(player) || !player.isAlive()) return
    var hp = Number(player.getHealth())
    if (hp > 1.0) {
      var nextHp = Math.max(1.0, hp - amount)
      player.setHealth(nextHp)
      playSound(player.level, player.getX(), player.getY() + 1.0, player.getZ(), safeSound('PLAYER_HURT'), 0.55, 1.15)
    }
  }

  function findWardSub(key) {
    var i
    for (i = 0; i < WARD_SUBS.length; i++) {
      if (WARD_SUBS[i].key === key) return WARD_SUBS[i]
    }
    return WARD_SUBS[0]
  }

  function describePortent(type, sub) {
    if (type === 'wild') return { name: '狂澜之兆', badge: '厄', desc: '攻击 +15%，受伤 +15%', color: 0xDC2626 }
    if (type === 'bastion') return { name: '壁垒之兆', badge: '盾', desc: '受伤 -10%，攻击 -5%', color: 0x60A5FA }
    if (type === 'edge') return { name: '锋刃之兆', badge: '刃', desc: '攻击 +10%，受伤 +5%', color: 0xF87171 }
    if (type === 'gale') return { name: '疾风之兆', badge: '风', desc: '移速 +10%', color: 0x2DD4BF }
    if (type === 'star') return { name: '星辉之兆', badge: '星', desc: '攻 +8%、减伤 +8%、移速 +10%、幸运 +1', color: 0xFDE047 }
    if (type === 'ward') {
      var ws = findWardSub(sub)
      return { name: ws.name, badge: ws.badge, desc: ws.desc, color: ws.color }
    }
    return null
  }

  function getActivePortent(player, now) {
    var data = readPersist(player)
    var type = String(data.getStringOr('portent_type', ''))
    if (!type) return null
    var exp = Number(data.getLongOr('portent_exp', 0))
    if (exp <= now) return null
    return {
      type: type,
      sub: String(data.getStringOr('portent_sub', '')),
      roll: Number(data.getIntOr('portent_roll', 0)),
      exp: exp,
      rem: exp - now
    }
  }

  function applyPortentAttrs(player, now) {
    if (!isServerPlayer(player)) return
    if (isEquipped(player, 'charm', ID.PORTENT)) {
      var p = getActivePortent(player, now)
      if (p != null && (p.type === 'gale' || p.type === 'star')) {
        setTransientAttr(player, Attributes.MOVEMENT_SPEED, MOD_PORTENT_SPEED, 0.10, Operation.ADD_MULTIPLIED_BASE)
      } else {
        removeTransientAttr(player, Attributes.MOVEMENT_SPEED, MOD_PORTENT_SPEED)
      }
      if (p != null && p.type === 'star') {
        setTransientAttr(player, Attributes.LUCK, MOD_PORTENT_LUCK, 1.0, Operation.ADD_VALUE)
      } else {
        removeTransientAttr(player, Attributes.LUCK, MOD_PORTENT_LUCK)
      }
    } else {
      removeTransientAttr(player, Attributes.MOVEMENT_SPEED, MOD_PORTENT_SPEED)
      removeTransientAttr(player, Attributes.LUCK, MOD_PORTENT_LUCK)
    }
  }

  function refreshLyreDice(player, now, persistIfInit) {
    var data = readPersist(player)
    var init = Boolean(data.getBooleanOr('lyre_init', false))
    if (!init) {
      if (!persistIfInit) {
        return { init: false, dice: 4, last: now, nextRem: 0 }
      }
      data.putBoolean('lyre_init', true)
      data.putInt('lyre_dice', 4)
      data.putLong('lyre_last', now)
      writePersist(player, data)
      return { init: true, dice: 4, last: now, nextRem: 0 }
    }
    var dice = Number(data.getIntOr('lyre_dice', 4))
    var last = Number(data.getLongOr('lyre_last', now))
    var changed = false
    if (dice >= 4) {
      dice = 4
      if (last !== now) {
        last = now
        changed = true
      }
    } else {
      if (last <= 0 || last > now) {
        last = now
        changed = true
      } else {
        var elapsed = now - last
        if (elapsed >= 3600) {
          var gain = Math.floor(elapsed / 3600)
          dice = Math.min(4, dice + gain)
          last = dice >= 4 ? now : last + gain * 3600
          changed = true
        }
      }
    }
    if (changed) {
      data.putInt('lyre_dice', dice)
      data.putLong('lyre_last', last)
      writePersist(player, data)
    }
    var nextRem = dice < 4 ? Math.max(0, 3600 - (now - last)) : 0
    return { init: true, dice: dice, last: last, nextRem: nextRem }
  }

  // 同步仅用于展示的状态给客户端（不包含 10 号血怒的隐藏断怒计时器）
  function syncClient(player) {
    if (!isServerPlayer(player)) return
    var now = playerNow(player)
    var uuid = entityUuid(player)
    var tag = new CompoundTag()

    var p = getActivePortent(player, now)
    if (p != null) {
      var info = describePortent(p.type, p.sub)
      if (info != null) {
        tag.putString('pName', info.name)
        tag.putString('pBadge', info.badge)
        tag.putString('pDesc', info.desc)
        tag.putInt('pRoll', p.roll)
        tag.putInt('pColor', info.color)
        tag.putInt('pRem', Math.min(p.rem, 24000))
      }
    }

    var bond = activeBonds.get(uuid)
    if (bond != null) {
      tag.putBoolean('bAct', true)
      tag.putString('bName', bond.partnerName)
      tag.putString('bCode', bond.pairCode)
      tag.putDouble('bDist', bond.dist)
      tag.putDouble('bK', bond.k)
    }
    if (bondConflicts.has(uuid)) {
      tag.putBoolean('bConf', true)
    }

    var conc = concActive.get(uuid)
    if (conc != null && conc.expireAt > now) {
      tag.putInt('cRem', Math.max(0, conc.expireAt - now))
    }

    var mark = marks.get(uuid)
    if (mark != null && mark.expireAt > now) {
      tag.putString('mName', mark.targetName)
      tag.putDouble('mDist', mark.dist || 0)
      tag.putInt('mRem', Math.max(0, mark.expireAt - now))
    }
    var mWin = markWindows.get(uuid)
    if (mWin != null && mWin.windowExpireAt > now) {
      tag.putInt('mWin', Math.max(0, mWin.windowExpireAt - now))
    }

    var lyre = refreshLyreDice(player, now, false)
    if (lyre.init) {
      tag.putBoolean('lInit', true)
      tag.putInt('lDice', lyre.dice)
      tag.putInt('lNext', lyre.nextRem)
    }

    var rElem = ringLastElem.get(uuid)
    if (rElem != null && rElem.expireAt > now) {
      tag.putString('rElem', rElem.label)
      tag.putInt('rRem', Math.max(0, rElem.expireAt - now))
    }

    var anc = anchors.get(uuid)
    if (anc != null && anc.expireAt > now) {
      tag.putInt('aRem', Math.max(0, anc.expireAt - now))
    }

    try {
      player.sendData(SYNC_CHANNEL, tag)
    } catch (e) {}
  }

  function findPlayerByUuid(server, uuidStr) {
    if (server == null || !uuidStr) return null
    try {
      var found = server.getPlayerList().getPlayer(UUID.fromString(uuidStr))
      if (found != null) return found
    } catch (e) {}
    try {
      var list = server.getPlayerList().getPlayers()
      var i
      var pl
      for (i = 0; i < list.size(); i++) {
        pl = list.get(i)
        if (entityUuid(pl) === uuidStr) return pl
      }
    } catch (e) {}
    return null
  }

  function findLevelByDim(server, dimKey) {
    if (server == null || !dimKey) return null
    try {
      var levelKey = ResourceKey.create(Registries.DIMENSION, Identifier.parse(dimKey))
      var lvl = server.getLevel(levelKey)
      if (lvl != null) return lvl
    } catch (e) {
      logThrottled('findLevelByDim', '按 ResourceKey 查找维度失败 (' + dimKey + '): ' + e)
    }
    try {
      var it = server.getAllLevels().iterator()
      var cand
      while (it.hasNext()) {
        cand = it.next()
        if (dimId(cand) === dimKey) return cand
      }
    } catch (e2) {
      logThrottled('findLevelByDimAll', '遍历服务端维度列表失败 (' + dimKey + '): ' + e2)
    }
    return null
  }

  function findEntityInDim(server, dimKey, entityUuidStr, targetId) {
    if (server == null || !dimKey || (!entityUuidStr && (targetId == null || targetId < 0))) return null
    var level = findLevelByDim(server, dimKey)
    if (level == null) return null
    if (targetId != null && targetId >= 0) {
      try {
        var byId = level['getEntity(int)'](targetId)
        if (byId != null && (!entityUuidStr || entityUuid(byId) === entityUuidStr)) {
          return byId
        }
      } catch (e1) {
        logThrottled('findEntityById', '按实体 ID 查找失败 (' + targetId + '): ' + e1)
      }
    }
    if (entityUuidStr) {
      try {
        return level['getEntity(java.util.UUID)'](UUID.fromString(entityUuidStr))
      } catch (e2) {
        logThrottled('findEntityByUuid', '按实体 UUID 查找失败 (' + entityUuidStr + '): ' + e2)
      }
    }
    return null
  }

  // ===== 02. 圣契同心链：配对刷新与死亡连带 =====

  function clearBondAttrs(player) {
    if (player == null) return
    removeTransientAttr(player, Attributes.ARMOR, MOD_BOND_ARMOR)
    removeTransientAttr(player, Attributes.ARMOR_TOUGHNESS, MOD_BOND_TOUGH)
    bondTracked.delete(entityUuid(player))
  }

  function recomputeBonds(server, now) {
    var players = server.getPlayerList().getPlayers()
    var prevArr = mapKeys(activeBonds)
    var confArr = setValues(bondConflicts)
    var groups = new Map() // dim|pairId -> [{ player, uuid, pairId, pairCode }]
    var playerMap = new Map()
    var i
    var j
    var p
    var uuid
    var dim
    var stacks
    var counts
    var codes
    var stack
    var tag
    var pid
    var pcode
    var gk
    var arr

    for (i = 0; i < players.size(); i++) {
      p = players.get(i)
      if (!isServerPlayer(p) || !p.isAlive()) continue
      uuid = entityUuid(p)
      playerMap.set(uuid, p)
      stacks = getActiveStacks(p, 'necklace', ID.BOND)
      if (stacks.length === 0) continue

      counts = {}
      codes = {}
      for (j = 0; j < stacks.length; j++) {
        stack = stacks[j]
        tag = readStackTag(stack)
        pid = String(tag.getStringOr('pair_id', ''))
        if (!pid) continue
        counts[pid] = (counts[pid] || 0) + 1
        pcode = String(tag.getStringOr('pair_code', ''))
        if (!pcode) pcode = pid.replace(/-/g, '').substring(0, 4).toUpperCase()
        codes[pid] = pcode
      }

      dim = dimId(p.level)
      var pidKeys = Object.keys(counts)
      pidKeys.sort()
      for (j = 0; j < pidKeys.length; j++) {
        pid = pidKeys[j]
        // 同一玩家同时佩戴 2 件相同 pair_id 不生效
        if (counts[pid] >= 2) continue
        gk = dim + '|' + pid
        arr = groups.get(gk)
        if (arr == null) {
          arr = []
          groups.set(gk, arr)
        }
        arr.push({ player: p, uuid: uuid, dim: dim, pairId: pid, pairCode: codes[pid] })
      }
    }

    activeBonds.clear()
    bondConflicts.clear()

    var groupKeys = mapKeys(groups)
    groupKeys.sort()
    var g
    var a
    var b
    var d
    var k
    var lastWarn
    for (i = 0; i < groupKeys.length; i++) {
      g = groups.get(groupKeys[i])
      if (g.length >= 3) {
        for (j = 0; j < g.length; j++) {
          bondConflicts.add(g[j].uuid)
          lastWarn = bondConflictNotify.get(g[j].uuid) || -999
          if (now - lastWarn >= 100) {
            bondConflictNotify.set(g[j].uuid, now)
            sendActionBar(g[j].player, '圣契同心链 #' + g[j].pairCode + ' 冲突：同维度超过 2 人佩戴，该组已失效。', 0xFF6B6B)
          }
        }
        continue
      }
      if (g.length !== 2) continue
      a = g[0]
      b = g[1]
      // 每名玩家最多同时生效 1 条有效联结
      if (activeBonds.has(a.uuid) || activeBonds.has(b.uuid)) continue
      d = Number(a.player.position().distanceTo(b.player.position()))
      if (d >= 20.0) continue
      k = clamp((20.0 - d) / 10.0, 0.0, 1.0)
      if (k <= 0) continue

      activeBonds.set(a.uuid, {
        partnerId: b.uuid,
        partnerName: playerNameOf(b.player),
        pairId: a.pairId,
        pairCode: a.pairCode,
        dist: d,
        k: k,
        dim: a.dim
      })
      activeBonds.set(b.uuid, {
        partnerId: a.uuid,
        partnerName: playerNameOf(a.player),
        pairId: b.pairId,
        pairCode: b.pairCode,
        dist: d,
        k: k,
        dim: b.dim
      })
      setTransientAttr(a.player, Attributes.ARMOR, MOD_BOND_ARMOR, 6.0 * k, Operation.ADD_VALUE)
      setTransientAttr(a.player, Attributes.ARMOR_TOUGHNESS, MOD_BOND_TOUGH, 6.0 * k, Operation.ADD_VALUE)
      setTransientAttr(b.player, Attributes.ARMOR, MOD_BOND_ARMOR, 6.0 * k, Operation.ADD_VALUE)
      setTransientAttr(b.player, Attributes.ARMOR_TOUGHNESS, MOD_BOND_TOUGH, 6.0 * k, Operation.ADD_VALUE)
      bondTracked.add(a.uuid)
      bondTracked.add(b.uuid)

      try {
        CuriosUtils.spawnEntityBeam(a.player, b.player, 0xFFE6A0, 0.045, 16)
      } catch (e) {}

      syncClient(a.player)
      syncClient(b.player)
    }

    var trackedArr = setValues(bondTracked)
    for (i = 0; i < trackedArr.length; i++) {
      uuid = trackedArr[i]
      if (!activeBonds.has(uuid)) {
        p = playerMap.get(uuid) || findPlayerByUuid(server, uuid)
        if (p != null) {
          clearBondAttrs(p)
          syncClient(p)
        } else {
          bondTracked.delete(uuid)
        }
      }
    }

    for (i = 0; i < prevArr.length; i++) {
      uuid = prevArr[i]
      if (!activeBonds.has(uuid)) {
        p = playerMap.get(uuid)
        if (p != null) syncClient(p)
      }
    }
    for (i = 0; i < confArr.length; i++) {
      uuid = confArr[i]
      if (!bondConflicts.has(uuid)) {
        p = playerMap.get(uuid)
        if (p != null) syncClient(p)
      }
    }
  }

  function dealExactBondDamage(partner, dmgKey, amount) {
    if (!isServerPlayer(partner) || !partner.isAlive() || !(amount > 0)) return
    var pUuid = entityUuid(partner)
    var prevInv = partner.invulnerableTime
    var level = partner.level
    var source = level.damageSources().source(dmgKey)
    bondSyncDepth++
    pendingBondDamage.set(pUuid, amount)
    try {
      partner.invulnerableTime = 0
      partner.hurtServer(level, source, amount)
    } finally {
      pendingBondDamage.delete(pUuid)
      partner.invulnerableTime = prevInv
      bondSyncDepth--
    }
  }

  // ===== 03. 专注护心镜 =====

  function clearConcFallbackAttrs(player) {
    removeTransientAttr(player, Attributes.MOVEMENT_SPEED, MOD_CONC_SPEED)
    removeTransientAttr(player, Attributes.BLOCK_INTERACTION_RANGE, MOD_CONC_BLOCK_REACH)
    removeTransientAttr(player, Attributes.ENTITY_INTERACTION_RANGE, MOD_CONC_ENTITY_REACH)
  }

  function applyConcFallbackAttrs(player) {
    if (!concAttrFallback) return
    setTransientAttr(player, Attributes.MOVEMENT_SPEED, MOD_CONC_SPEED, 0.10, Operation.ADD_MULTIPLIED_BASE)
    setTransientAttr(player, Attributes.BLOCK_INTERACTION_RANGE, MOD_CONC_BLOCK_REACH, 0.75, Operation.ADD_VALUE)
    setTransientAttr(player, Attributes.ENTITY_INTERACTION_RANGE, MOD_CONC_ENTITY_REACH, 0.75, Operation.ADD_VALUE)
  }

  function activateConcentration(ctx) {
    var player = ctx.entity()
    if (!isServerPlayer(player)) return
    var uuid = entityUuid(player)
    var holder = getEffectHolder(EFFECT_CONC_ID)
    if (holder == null) {
      ctx.resetActiveSkillCooldown()
      console.error('[tt_dnd] 找不到药水效果 tt:arcane_concentration')
      return
    }
    var now = playerNow(player)
    concActive.set(uuid, {
      expireAt: now + 600,
      lastRollTick: -100,
      lastRaw: 0,
      lastRawTick: -100,
      ending: false
    })
    giveEffect(player, holder, 600, 0, true)
    applyConcFallbackAttrs(player)
    playSound(player.level, player.getX(), player.getY() + 1.1, player.getZ(), safeSound('AMETHYST_BLOCK_RESONATE'), 0.9, 1.35)
    try {
      player.level.sendParticles(ParticleTypes.END_ROD, player.getX(), player.getY() + 1.1, player.getZ(), 12, 0.35, 0.45, 0.35, 0.03)
    } catch (e) {}
    sendActionBar(player, '奥术专注已开启（30 秒 · 全伤害 +25%）', 0x45E3FF)
    syncClient(player)
  }

  function endConcentration(player, reason, msg) {
    if (player == null) return
    var uuid = entityUuid(player)
    var st = concActive.get(uuid)
    if (st == null || st.ending) return
    st.ending = true
    concActive.delete(uuid)

    var holder = getEffectHolder(EFFECT_CONC_ID)
    if (holder != null && player.hasEffect(holder)) {
      player.removeEffect(holder)
    }
    clearConcFallbackAttrs(player)

    var cdSeconds = reason === 'natural' ? 30 : 180
    setFullCooldownSeconds(player, ID.CONC, cdSeconds)
    if (reason === 'broken') {
      playSound(player.level, player.getX(), player.getY() + 1.1, player.getZ(), safeSound('GLASS_BREAK'), 0.9, 1.25)
    }
    if (msg) {
      sendActionBar(player, msg, reason === 'natural' ? 0x93C5FD : 0xFF6B6B)
    }
    syncClient(player)
  }

  // ===== 04. 猎印徽记 =====

  function clearMarkOnly(player, uuid, server) {
    var m = marks.get(uuid)
    if (m == null) return null
    marks.delete(uuid)
    var ref = m.targetRef
    m.targetRef = null
    if (player != null) {
      var srv = server || (player.level != null ? player.level.getServer() : null)
      var found = findEntityInDim(srv, m.dim, m.targetUuid, m.targetId)
      var cands = []
      if (found != null) cands.push(found)
      if (ref != null && ref !== found) {
        var sameId = false
        try {
          sameId = found != null && Number(ref.getId()) === Number(found.getId())
        } catch (ei) {}
        if (!sameId) cands.push(ref)
      }
      var i
      var clearedAny = false
      for (i = 0; i < cands.length; i++) {
        try {
          CuriosUtils.clearEntityGlow(player, cands[i], MARK_GLOW_KEY)
          clearedAny = true
        } catch (e) {
          logThrottled('markGlowClear', '清除猎印描边失败: ' + e)
        }
      }
      if (!clearedAny && cands.length === 0) {
        logThrottled('markGlowMissing', '清除猎印描边时未定位到目标实体 (' + m.targetName + ')，将由 60 秒服务端描边上限兜底过期。')
      }
    }
    return m
  }

  function failMark(player, reasonText) {
    if (!isServerPlayer(player)) return
    var uuid = entityUuid(player)
    var cleared = clearMarkOnly(player, uuid, player.level.getServer())
    if (cleared == null) return
    if (player.isAlive()) {
      giveEffect(player, MobEffects.WEAKNESS, 3600, 0, true)
    }
    playSound(player.level, player.getX(), player.getY() + 1.0, player.getZ(), safeSound('ELDER_GUARDIAN_CURSE'), 0.35, 1.6)
    sendActionBar(player, '狩猎失败（' + reasonText + '）：陷入 180 秒虚弱 I。', 0xFF5555)
    syncClient(player)
  }

  function activateHuntersMark(ctx) {
    var player = ctx.entity()
    if (!isServerPlayer(player)) return
    var uuid = entityUuid(player)
    var existing = marks.get(uuid)
    if (existing != null) {
      ctx.resetActiveSkillCooldown()
      sendActionBar(player, '已有活跃猎印（' + existing.targetName + '），不可手动切换目标。', 0xFF9966)
      return
    }
    var hit = raycastLiving(player, 32.0, 0.45, function (e) {
      return !(e instanceof Player) && (e instanceof Enemy)
    })
    if (hit.entity == null) {
      ctx.resetActiveSkillCooldown()
      sendActionBar(player, '视线 32 格内未锁定敌对生物。', 0xCCCCCC)
      return
    }
    var target = hit.entity
    var now = playerNow(player)
    var name = getDisplayName(target)
    var dist = Number(player.position().distanceTo(target.position()))
    markWindows.delete(uuid)
    marks.set(uuid, {
      targetUuid: entityUuid(target),
      targetId: Number(target.getId()),
      targetRef: target,
      targetName: name,
      dim: dimId(player.level),
      expireAt: now + 1200,
      dist: dist
    })
    try {
      CuriosUtils.setEntityGlow(player, target, 0xDC143C, 1200, MARK_GLOW_KEY)
    } catch (e) {
      logThrottled('markGlowSet', '设置猎印描边失败: ' + e)
    }
    playSound(player.level, player.getX(), player.getY() + 1.1, player.getZ(), safeSound('ARROW_HIT_PLAYER'), 0.75, 0.75)
    sendActionBar(player, '已标记猎物：' + name + '（60 秒 · 伤害 +20% / 其他 -15%）', 0xEF4444)
    syncClient(player)
  }

  // ===== 05. 吟游之琴 =====

  function activateBardsLyre(ctx) {
    var player = ctx.entity()
    if (!isServerPlayer(player)) return
    var now = playerNow(player)
    var st = refreshLyreDice(player, now, true)
    if (st.dice <= 0) {
      ctx.resetActiveSkillCooldown()
      var waitSec = Math.ceil(st.nextRem / 20.0)
      sendActionBar(player, '生命骰已耗尽（约 ' + waitSec + ' 秒后回复 1 颗）。', 0xFF9966)
      syncClient(player)
      return
    }

    var level = player.level
    var players = getLevelPlayers(level)
    var nearby = []
    var anyHurt = Number(player.getHealth()) < Number(player.getMaxHealth()) - 0.001
    var px = player.getX()
    var py = player.getY()
    var pz = player.getZ()
    var i
    var other
    for (i = 0; i < players.length; i++) {
      other = players[i]
      if (other === player || !isServerPlayer(other) || !other.isAlive()) continue
      if (other.distanceToSqr(px, py, pz) <= 100.0) {
        nearby.push(other)
        if (Number(other.getHealth()) < Number(other.getMaxHealth()) - 0.001) {
          anyHurt = true
        }
      }
    }

    if (!anyHurt) {
      ctx.resetActiveSkillCooldown()
      sendActionBar(player, '自身与 10 格内玩家均已满血，无需弹奏。', 0xCCCCCC)
      return
    }

    var wasFull = st.dice >= 4
    var nextDice = st.dice - 1
    var data = readPersist(player)
    data.putBoolean('lyre_init', true)
    data.putInt('lyre_dice', nextDice)
    if (wasFull) {
      data.putLong('lyre_last', now)
    }
    writePersist(player, data)

    var selfHeal = rollDie(8) + 4
    player.heal(selfHeal)
    try {
      level.sendParticles(ParticleTypes.NOTE, px, py + 1.8, pz, 6, 0.5, 0.3, 0.5, 0.5)
      level.sendParticles(ParticleTypes.HEART, px, py + 1.2, pz, 5, 0.45, 0.4, 0.45, 0.02)
    } catch (e) {}

    var allyHeal
    var senderName = playerNameOf(player)
    for (i = 0; i < nearby.length; i++) {
      other = nearby[i]
      allyHeal = rollDie(6) + 2
      other.heal(allyHeal)
      try {
        level.sendParticles(ParticleTypes.NOTE, other.getX(), other.getY() + 1.8, other.getZ(), 4, 0.4, 0.3, 0.4, 0.5)
        level.sendParticles(ParticleTypes.HEART, other.getX(), other.getY() + 1.2, other.getZ(), 4, 0.4, 0.4, 0.4, 0.02)
      } catch (e) {}
      sendActionBar(other, '聆听了 ' + senderName + ' 的吟游之琴：+' + allyHeal + ' 生命', 0x7AE582)
    }

    playSound(level, px, py + 1.0, pz, safeSound('NOTE_BLOCK_HARP'), 0.9, 1.0)
    playSound(level, px, py + 1.0, pz, safeSound('NOTE_BLOCK_HARP'), 0.85, 1.26)
    playSound(level, px, py + 1.0, pz, safeSound('NOTE_BLOCK_HARP'), 0.85, 1.5)

    var msg = '弹奏吟游之琴：自身 +' + selfHeal + ' 生命'
    if (nearby.length > 0) msg += '，惠及 ' + nearby.length + ' 名玩家'
    msg += '（剩余骰 ' + nextDice + '/4）'
    sendActionBar(player, msg, 0x7AE582)
    syncClient(player)
  }

  // ===== 06. 狂野魔潮戒 =====

  function pickChaosElement() {
    return CHAOS_ELEMENTS[Math.floor(Math.random() * CHAOS_ELEMENTS.length)]
  }

  function applyChaosHit(level, player, originPos, target, elem, d1, d2, resetInv) {
    var dmg = d1 + d2
    var src = level.damageSources().source(DMG_CHAOS_BOLT, player)
    var prevInv = target.invulnerableTime
    try {
      if (resetInv) target.invulnerableTime = 0
      target.hurtServer(level, src, dmg)
    } finally {
      if (resetInv) target.invulnerableTime = prevInv
    }

    var tx = target.getX()
    var ty = target.getY() + target.getBbHeight() * 0.5
    var tz = target.getZ()
    if (elem.key === 'fire') {
      if (target.isAlive()) {
        target.setRemainingFireTicks(Math.max(Number(target.getRemainingFireTicks()), 60))
      }
      playSound(level, tx, ty, tz, safeSound('BLAZE_SHOOT'), 0.65, 1.25)
      try { level.sendParticles(ParticleTypes.FLAME, tx, ty, tz, 14, 0.35, 0.35, 0.35, 0.06) } catch (e) {}
    } else if (elem.key === 'frost') {
      if (target.isAlive()) giveEffect(target, MobEffects.SLOWNESS, 60, 1, true)
      playSound(level, tx, ty, tz, safeSound('GLASS_BREAK'), 0.7, 1.35)
      try { level.sendParticles(ParticleTypes.SNOWFLAKE, tx, ty, tz, 16, 0.35, 0.35, 0.35, 0.06) } catch (e) {}
    } else if (elem.key === 'lightning') {
      if (target.isAlive()) {
        var dx = originPos.x() - tx
        var dz = originPos.z() - tz
        if (dx * dx + dz * dz < 0.0001) dx = 0.1
        target.knockback(0.45, dx, dz)
      }
      playSound(level, tx, ty, tz, safeSound('LIGHTNING_BOLT_THUNDER'), 0.45, 1.9)
      try { level.sendParticles(ParticleTypes.ELECTRIC_SPARK, tx, ty, tz, 18, 0.4, 0.4, 0.4, 0.08) } catch (e) {}
    } else {
      if (target.isAlive()) giveEffect(target, MobEffects.POISON, 80, 0, true)
      playSound(level, tx, ty, tz, safeSound('SPLASH_POTION_BREAK'), 0.65, 1.15)
      try { level.sendParticles(ParticleTypes.ITEM_SLIME, tx, ty, tz, 14, 0.35, 0.35, 0.35, 0.06) } catch (e) {}
    }
  }

  function scheduleChaosBounce(playerUuid, dimKey, fromPos, prevTargetUuid, bounceIndex, runAt) {
    pendingTasks.push({
      runAt: runAt,
      fn: function (server, now) {
        var player = findPlayerByUuid(server, playerUuid)
        if (!isServerPlayer(player) || !player.isAlive()) return
        if (dimId(player.level) !== dimKey) return
        var level = player.level
        var box = new AABB(
          fromPos.x() - 8.0, fromPos.y() - 8.0, fromPos.z() - 8.0,
          fromPos.x() + 8.0, fromPos.y() + 8.0, fromPos.z() + 8.0
        )
        var list = level.getEntitiesOfClass(LivingEntity, box)
        var best = null
        var bestD2 = 64.0
        var i
        var cand
        var d2
        for (i = 0; i < list.size(); i++) {
          cand = list.get(i)
          if (cand === player || (cand instanceof Player)) continue
          if (!(cand instanceof Enemy) || !cand.isAlive() || cand.isSpectator()) continue
          if (entityUuid(cand) === prevTargetUuid) continue
          d2 = cand.position().distanceToSqr(fromPos)
          if (d2 <= bestD2) {
            bestD2 = d2
            best = cand
          }
        }
        if (best == null) return
        var nextPos = boxCenter(best)
        var elem = pickChaosElement()
        var d1 = rollDie(8)
        var d2Roll = rollDie(8)
        spawnJaggedBeam(level, fromPos, nextPos, elem.color, 0.05, 5)
        playSound(level, nextPos.x(), nextPos.y(), nextPos.z(), safeSound('NOTE_BLOCK_CHIME'), 0.85, 1.2 + bounceIndex * 0.22)
        applyChaosHit(level, player, fromPos, best, elem, d1, d2Roll, true)
        var doubleHit = (d1 === d2Roll)
        sendActionBar(player, '混沌矢跳弹 #' + bounceIndex + ' · ' + elem.label + ' [' + d1 + '+' + d2Roll + '=' + (d1 + d2Roll) + ']' + (doubleHit && bounceIndex < 3 ? ' 继续连锁！' : ''), elem.color)
        if (doubleHit && bounceIndex < 3) {
          scheduleChaosBounce(playerUuid, dimKey, nextPos, entityUuid(best), bounceIndex + 1, now + 3)
        }
      }
    })
  }

  function triggerWildMagicSurge(player, ctx, now) {
    var level = player.level
    var pos = player.position()
    var pName = playerNameOf(player)
    var pick = rollDie(5)
    var i
    if (pick === 1) {
      ctx.resetActiveSkillCooldown()
      giveEffect(player, MobEffects.SPEED, 160, 1, true)
      giveEffect(player, MobEffects.REGENERATION, 80, 1, true)
      playSound(level, pos.x(), pos.y() + 1.0, pos.z(), safeSound('PLAYER_LEVELUP'), 0.7, 1.4)
      broadcastNear(level, pos, 24.0, '「狂野浪涌 · 魔潮回涌」' + pName + ' 清空了魔潮戒冷却，并涌起疾风与再生！', 0x55FF88)
    } else if (pick === 2) {
      giveEffect(player, MobEffects.LEVITATION, 60, 1, true)
      giveEffect(player, MobEffects.SLOW_FALLING, 160, 0, true)
      playSound(level, pos.x(), pos.y() + 1.0, pos.z(), safeSound('FIREWORK_ROCKET_LAUNCH'), 0.8, 1.2)
      playSound(level, pos.x(), pos.y() + 1.8, pos.z(), safeSound('FIREWORK_ROCKET_TWINKLE'), 0.9, 1.1)
      try {
        level.sendParticles(ParticleTypes.FIREWORK, pos.x(), pos.y() + 1.2, pos.z(), 30, 0.6, 0.6, 0.6, 0.14)
        for (i = 0; i < FIREWORK_COLORS.length; i++) {
          level.sendParticles(new DustParticleOptions(FIREWORK_COLORS[i], 1.2), pos.x(), pos.y() + 1.4, pos.z(), 8, 0.7, 0.5, 0.7, 0.05)
        }
      } catch (e) {}
      broadcastNear(level, pos, 24.0, '「狂野浪涌 · 蒲公英浮光」一阵无害彩焰把 ' + pName + ' 轻轻托上了半空！', 0xFDE047)
    } else if (pick === 3) {
      var shrink = Math.random() < 0.5
      var delta = shrink ? -0.50 : 0.35
      setTransientAttr(player, Attributes.SCALE, MOD_RING_SCALE, delta, Operation.ADD_MULTIPLIED_BASE)
      scaleBuffs.set(entityUuid(player), now + 400)
      playSound(level, pos.x(), pos.y() + 1.0, pos.z(), safeSound('CHORUS_FRUIT_TELEPORT'), 0.75, shrink ? 1.65 : 0.65)
      broadcastNear(level, pos, 24.0, '「狂野浪涌 · 爱丽丝畸变」' + pName + ' 的体型骤然变为 ' + (shrink ? '0.5' : '1.35') + ' 倍（持续 20 秒）！', 0xD8B4FE)
    } else if (pick === 4) {
      try {
        var sheep = EntityType.SHEEP.create(level, EntitySpawnReason.EVENT)
        if (sheep == null) sheep = EntityType.SHEEP.create(level, EntitySpawnReason.COMMAND)
        if (sheep != null) {
          var dyeVals = DyeColor.values()
          sheep.setColor(dyeVals[Math.floor(Math.random() * dyeVals.length)])
          sheep.setCustomName(Component.literal('误入位面的羊'))
          sheep.setCustomNameVisible(true)
          sheep.addTag(TEMP_SHEEP_TAG)
          sheep.setPos(pos.x(), pos.y(), pos.z())
          if (level.addFreshEntity(sheep)) {
            tempSheep.push({ entity: sheep, expireAt: now + 400 })
            level.sendParticles(ParticleTypes.CLOUD, pos.x(), pos.y() + 0.6, pos.z(), 14, 0.4, 0.3, 0.4, 0.04)
          }
        }
      } catch (e) {
        console.warn('[tt_dnd] 生成临时羊失败: ' + e)
      }
      playSound(level, pos.x(), pos.y() + 0.8, pos.z(), safeSound('SHEEP_AMBIENT'), 1.0, 1.1)
      broadcastNear(level, pos, 24.0, '「狂野浪涌 · 误入位面的羊」一只困惑的彩色绵羊凭空掉在了 ' + pName + ' 脚边！', 0xF9A8D4)
    } else {
      var look = player.getLookAngle()
      var rx = -look.x()
      var rz = -look.z()
      var len = Math.sqrt(rx * rx + rz * rz)
      if (len < 0.001) {
        rx = 1.0
        rz = 0.0
      } else {
        rx = rx / len
        rz = rz / len
      }
      player.push(rx * 1.45, 0.32, rz * 1.45)
      player.hurtMarked = true
      giveEffect(player, MobEffects.SLOWNESS, 120, 1, true)
      playSound(level, pos.x(), pos.y() + 0.8, pos.z(), safeSound('GENERIC_EXPLODE'), 0.45, 1.4)
      broadcastNear(level, pos, 24.0, '「狂野浪涌 · 反冲铅靴」魔力反震将 ' + pName + ' 掀退数步，双脚灌了铅般沉重！', 0xFB923C)
    }
  }

  function activateWildMagicRing(ctx) {
    var player = ctx.entity()
    if (!isServerPlayer(player)) return
    var level = player.level
    var now = playerNow(player)
    var look = player.getLookAngle().normalize()
    var right = new Vec3(-look.z(), 0, look.x())
    if (right.lengthSqr() > 0.0001) right = right.normalize().scale(0.18)
    var start = player.getEyePosition().add(0, -0.14, 0).add(right).add(look.scale(0.35))
    var hit = raycastLiving(player, 24.0, 0.45, function (e) {
      return !(e instanceof Player) && !(e instanceof ArmorStand) && !(e instanceof Villager) && !isTamedOrOwned(e)
    })
    var elem = pickChaosElement()
    var end = hit.entity != null ? boxCenter(hit.entity) : hit.pos

    playSound(level, start.x(), start.y(), start.z(), safeSound('AMETHYST_BLOCK_BREAK'), 0.35, 1.65)
    spawnJaggedBeam(level, start, end, elem.color, 0.055, 5)

    if (hit.entity == null) {
      ctx.setActiveSkillCooldown(50)
      try {
        level.sendParticles(new DustParticleOptions(elem.color, 0.9), end.x(), end.y(), end.z(), 8, 0.15, 0.15, 0.15, 0.03)
      } catch (e) {}
      sendActionBar(player, '混沌矢未命中（冷却折半为 2.5 秒）。', 0xB8A1D9)
      return
    }

    var d1 = rollDie(8)
    var d2 = rollDie(8)
    var doubleHit = (d1 === d2)
    ringLastElem.set(entityUuid(player), { label: elem.label, expireAt: now + 100 })
    applyChaosHit(level, player, start, hit.entity, elem, d1, d2, false)
    sendActionBar(player, '混沌矢 · ' + elem.label + ' [' + d1 + '+' + d2 + '=' + (d1 + d2) + ']' + (doubleHit ? ' 连锁跳跃！' : ''), elem.color)
    syncClient(player)

    if (doubleHit) {
      scheduleChaosBounce(entityUuid(player), dimId(level), end, entityUuid(hit.entity), 1, now + 3)
    }

    // 仅首发射中非玩家生物时判定 5%（1d20 = 1）安全浪涌
    if (rollDie(20) === 1) {
      triggerWildMagicSurge(player, ctx, now)
    }
  }

  // ===== 07. 毒舌羽饰 =====

  function activateViciousMockery(ctx) {
    var player = ctx.entity()
    if (!isServerPlayer(player)) return
    var hit = raycastLiving(player, 16.0, 0.45, function (e) {
      return !(e instanceof Player) && !(e instanceof ArmorStand) && !isTamedOrOwned(e)
    })
    if (hit.entity == null) {
      ctx.resetActiveSkillCooldown()
      sendActionBar(player, '视线 16 格内没有可吐槽的目标。', 0xCCCCCC)
      return
    }
    var level = player.level
    var target = hit.entity
    var targetName = getDisplayName(target)
    var playerName = playerNameOf(player)
    var dmg = rollDie(4)
    var src = level.damageSources().indirectMagic(player, player)
    target.hurtServer(level, src, dmg)
    if (target.isAlive()) {
      giveEffect(target, MobEffects.WEAKNESS, 200, 0, true)
      giveEffect(target, MobEffects.SLOWNESS, 200, 0, true)
    }

    // 音符粒子弧线
    var start = player.getEyePosition().add(0, -0.1, 0)
    var end = boxCenter(target).add(0, 0.3, 0)
    var steps = 8
    var i
    var t
    var arcY
    try {
      for (i = 1; i < steps; i++) {
        t = i / steps
        arcY = Math.sin(t * Math.PI) * 0.55
        level.sendParticles(
          ParticleTypes.NOTE,
          start.x() + (end.x() - start.x()) * t,
          start.y() + (end.y() - start.y()) * t + arcY,
          start.z() + (end.z() - start.z()) * t,
          1, 0, 0, 0, (i % 6) / 6.0
        )
      }
    } catch (e) {}

    playSound(level, player.getX(), player.getY() + 1.2, player.getZ(), safeSound('NOTE_BLOCK_BIT'), 0.85, 1.55)
    playSound(level, player.getX(), player.getY() + 1.2, player.getZ(), safeSound('NOTE_BLOCK_BANJO'), 0.75, 1.35)

    try {
      var quote = MOCKERY_QUOTES[Math.floor(Math.random() * MOCKERY_QUOTES.length)]
      broadcastNear(level, player.position(), 20.0, '「' + playerName + ' → ' + targetName + '」' + quote, 0xF0ABFC)
      if (!target.isAlive()) {
        broadcastNear(level, player.position(), 20.0, '「' + targetName + ' 被 ' + playerName + ' 活活骂破防了！」', 0xFDE047)
      }
    } catch (eb) {
      logThrottled('mockeryBroadcast', '毒舌羽饰播报异常: ' + eb)
    }

    // 以佩戴者为中心半径 12 格群嘲敌对与中立生物（排除已驯服宠物与纯被动）
    var mobList = level.getEntitiesOfClass(LivingEntity, player.getBoundingBox().inflate(12.0))
    var mob
    var taunted = 0
    var isCreative = Boolean(player.isCreative())
    for (i = 0; i < mobList.size(); i++) {
      mob = mobList.get(i)
      if (mob === player || (mob instanceof Player) || (mob instanceof ArmorStand)) continue
      if (!mob.isAlive() || mob.isSpectator() || isTamedOrOwned(mob)) continue
      if (!(mob instanceof Enemy) && !(mob instanceof NeutralMob)) continue
      if (mob.distanceToSqr(player.getX(), player.getY(), player.getZ()) > 144.0) continue
      try {
        var aggroOk = Boolean(CuriosUtils.setAggro(mob, player))
        if ((mob instanceof Mob) && !isCreative && mob.canAttack(player)) {
          try { mob.setLastHurtByMob(player) } catch (e2) {}
          if (!aggroOk) {
            try {
              mob.setTarget(player)
              aggroOk = (mob.getTarget() === player)
            } catch (e3) {}
          }
        }
        if (aggroOk) taunted++
      } catch (e) {
        console.warn('[tt_dnd] 毒舌羽饰嘲讽异常: ' + e)
      }
    }
    var barMsg = '恶言相向：' + dmg + ' 点魔法伤害，吸引 ' + taunted + ' 只生物仇恨'
    if (isCreative && taunted === 0) {
      barMsg += '（创造模式下生物不会锁定玩家仇恨）'
    }
    sendActionBar(player, barMsg, 0xF0ABFC)
  }

  // ===== 08. 拟态不动扣 =====

  function clearAnchorAttrs(player) {
    removeTransientAttr(player, Attributes.MOVEMENT_SPEED, MOD_ANCHOR_SPEED)
    removeTransientAttr(player, Attributes.JUMP_STRENGTH, MOD_ANCHOR_JUMP)
    removeTransientAttr(player, Attributes.KNOCKBACK_RESISTANCE, MOD_ANCHOR_KB)
    removeTransientAttr(player, Attributes.ARMOR, MOD_ANCHOR_ARMOR)
    player.removeTag(ANCHOR_RECOVERY_TAG)
    setEntityNoGravity(player, false)
    player.fallDistance = 0
    try { player.resetFallDistance() } catch (e) {}
  }

  function endAnchor(player, cdSeconds, msg, snapped) {
    if (player == null) return
    var uuid = entityUuid(player)
    if (!anchors.has(uuid)) return
    anchors.delete(uuid)
    clearAnchorAttrs(player)
    setFullCooldownSeconds(player, ID.BUCKLE, cdSeconds)
    if (snapped) {
      playSound(player.level, player.getX(), player.getY() + 0.9, player.getZ(), safeSound('SHIELD_BREAK'), 0.95, 0.85)
    } else if (player.isAlive()) {
      playSound(player.level, player.getX(), player.getY() + 0.9, player.getZ(), safeSound('STONE_BUTTON_CLICK_OFF'), 0.75, 0.8)
    }
    if (msg) {
      sendActionBar(player, msg, snapped ? 0xFF5555 : 0xE2B35A)
    }
    syncClient(player)
  }

  function activateImmovableBuckle(ctx) {
    var player = ctx.entity()
    if (!isServerPlayer(player)) return
    var uuid = entityUuid(player)
    if (anchors.has(uuid)) {
      endAnchor(player, 60, '已手动解除不动锚定（冷却 60 秒）', false)
      return
    }
    if (player.isPassenger()) {
      ctx.resetActiveSkillCooldown()
      sendActionBar(player, '骑乘状态下无法启动拟态不动扣。', 0xCCCCCC)
      return
    }
    var now = playerNow(player)
    anchors.set(uuid, { expireAt: now + 160, dim: dimId(player.level) })
    player.addTag(ANCHOR_RECOVERY_TAG)
    setEntityNoGravity(player, true)
    player.setDeltaMovement(new Vec3(0, 0, 0))
    player.hurtMarked = true
    player.fallDistance = 0
    try { player.resetFallDistance() } catch (e) {}
    try { player.connection.aboveGroundTickCount = 0 } catch (e) {}
    setTransientAttr(player, Attributes.MOVEMENT_SPEED, MOD_ANCHOR_SPEED, -1.0, Operation.ADD_MULTIPLIED_TOTAL)
    setTransientAttr(player, Attributes.JUMP_STRENGTH, MOD_ANCHOR_JUMP, -1.0, Operation.ADD_MULTIPLIED_TOTAL)
    setTransientAttr(player, Attributes.KNOCKBACK_RESISTANCE, MOD_ANCHOR_KB, 1.0, Operation.ADD_VALUE)
    setTransientAttr(player, Attributes.ARMOR, MOD_ANCHOR_ARMOR, 4.0, Operation.ADD_VALUE)
    playSound(player.level, player.getX(), player.getY() + 0.9, player.getZ(), safeSound('STONE_BUTTON_CLICK_ON'), 0.8, 0.7)
    playSound(player.level, player.getX(), player.getY() + 0.9, player.getZ(), safeSound('ANVIL_PLACE'), 0.3, 1.75)
    sendActionBar(player, '拟态不动扣已锁定（最长 8 秒 · 再按 V 或潜行解除）', 0xE2B35A)
    syncClient(player)
  }

  // ===== 09. 贪嘴的拟态怪手镯（计时仅佩戴期间推进，存于 CUSTOM_DATA） =====

  function makeMimicRevealedName() {
    try {
      if (typeof Component.translatableWithFallback === 'function') {
        return Component.translatableWithFallback(MIMIC_REVEALED_NAME_KEY, MIMIC_REVEALED_NAME_FALLBACK)
      }
    } catch (e) {}
    return Component.literal(MIMIC_REVEALED_NAME_FALLBACK)
  }

  function ensureMimicVisuals(stack) {
    if (stack == null || stack.isEmpty()) return
    var wantName = makeMimicRevealedName()
    if (!componentValueMatches(getStackComponent(stack, DataComponents.ITEM_NAME), wantName)) {
      setStackComponent(stack, DataComponents.ITEM_NAME, wantName)
    }
    if (!componentValueMatches(getStackComponent(stack, DataComponents.ITEM_MODEL), MIMIC_REVEALED_MODEL_ID)) {
      setStackComponent(stack, DataComponents.ITEM_MODEL, MIMIC_REVEALED_MODEL_ID)
    }
  }

  function syncBangleAttrs(player, stack, tag) {
    if (!isServerPlayer(player)) return
    if (stack == null) {
      removeTransientAttr(player, Attributes.LUCK, MOD_BANGLE_LUCK)
      removeTransientAttr(player, Attributes.BLOCK_INTERACTION_RANGE, MOD_BANGLE_REACH)
      return
    }
    var revealed = Boolean(tag.getBooleanOr('revealed', false))
    var bitten = Boolean(tag.getBooleanOr('bitten', false))
    var fed = Number(tag.getIntOr('fed_ticks', 0))
    var luckVal = 1.5
    if (revealed) {
      if (bitten) luckVal = -1.0
      else if (fed > 0) luckVal = 2.5
    }
    setTransientAttr(player, Attributes.LUCK, MOD_BANGLE_LUCK, luckVal, Operation.ADD_VALUE)
    setTransientAttr(player, Attributes.BLOCK_INTERACTION_RANGE, MOD_BANGLE_REACH, 1.0, Operation.ADD_VALUE)
    bangleWasRevealed.set(entityUuid(player), revealed)
  }

  function tickBangle(ctx) {
    var player = ctx.entity()
    if (!isServerPlayer(player) || !player.isAlive()) return
    var now = playerNow(player)
    var uuid = entityUuid(player)
    var prev = bangleLastTick.get(uuid)
    // 同款限 1 件推进计时
    if (prev === now) return
    var dt = prev == null ? 20 : clamp(now - prev, 1, 40)
    bangleLastTick.set(uuid, now)

    var stack = getFirstActiveStack(player, 'bracelet', ID.BANGLE)
    if (stack == null) {
      syncBangleAttrs(player, null, null)
      return
    }

    var tag = readStackTag(stack)
    var revealed = Boolean(tag.getBooleanOr('revealed', false))
    var px = player.getX()
    var py = player.getY() + 1.0
    var pz = player.getZ()

    if (!revealed) {
      var wear = Number(tag.getIntOr('wear_ticks', 0)) + dt
      if (wear >= 1200) {
        tag.putBoolean('revealed', true)
        tag.putInt('wear_ticks', 1200)
        tag.putInt('hunger_ticks', 0)
        tag.putBoolean('hungry', false)
        tag.putInt('nibble_ticks', 0)
        tag.putBoolean('bitten', false)
        ensureMimicVisuals(stack)
        playSound(player.level, px, py, pz, safeSound('CHEST_OPEN'), 0.75, 1.35)
        playSound(player.level, px, py, pz, safeSound('WOOD_HIT'), 0.6, 1.2)
        sendActionBar(player, '手镯轻轻打了个哈欠，露出了一排整齐的小木牙……', 0xFBBF24)
      } else {
        tag.putInt('wear_ticks', wear)
      }
      writeStackTag(stack, tag)
      syncBangleAttrs(player, stack, tag)
      return
    }

    ensureMimicVisuals(stack)
    var fed = Number(tag.getIntOr('fed_ticks', 0))
    if (fed > 0) {
      fed = Math.max(0, fed - dt)
      tag.putInt('fed_ticks', fed)
    }

    var hungry = Boolean(tag.getBooleanOr('hungry', false))
    if (!hungry) {
      var hTicks = Number(tag.getIntOr('hunger_ticks', 0)) + dt
      if (hTicks >= 6000) {
        tag.putBoolean('hungry', true)
        tag.putInt('hunger_ticks', 0)
        tag.putInt('nibble_ticks', 0)
        playSound(player.level, px, py, pz, safeSound('CHEST_CLOSE'), 0.75, 0.7)
        playSound(player.level, px, py, pz, safeSound('WOODEN_TRAPDOOR_OPEN'), 0.6, 0.65)
        sendActionBar(player, '贪嘴的拟态怪手镯咔哒作响，它饿了（手持金粒按 V 投喂）。', 0xFF7B7B)
      } else {
        tag.putInt('hunger_ticks', hTicks)
      }
    } else {
      var nTicks = Number(tag.getIntOr('nibble_ticks', 0)) + dt
      if (nTicks >= 1200) {
        tag.putInt('nibble_ticks', 0)
        tag.putBoolean('bitten', true)
        dealNonLethal(player, 1.0)
        playSound(player.level, px, py, pz, safeSound('GENERIC_EAT'), 0.8, 1.25)
        sendActionBar(player, '贪嘴的拟态怪手镯轻咬了你的手腕！（总幸运降为 -1，快喂金粒）', 0xFF5555)
      } else {
        tag.putInt('nibble_ticks', nTicks)
      }
    }

    writeStackTag(stack, tag)
    syncBangleAttrs(player, stack, tag)
  }

  function activateBangle(ctx) {
    var player = ctx.entity()
    if (!isServerPlayer(player)) return
    var stack = getFirstActiveStack(player, 'bracelet', ID.BANGLE)
    if (stack == null) {
      ctx.resetActiveSkillCooldown()
      return
    }
    var tag = readStackTag(stack)
    if (!Boolean(tag.getBooleanOr('revealed', false))) {
      // 伪装期静默取消，避免提前剧透
      ctx.resetActiveSkillCooldown()
      return
    }
    if (!Boolean(tag.getBooleanOr('hungry', false))) {
      ctx.resetActiveSkillCooldown()
      sendActionBar(player, '手镯满足地合着嘴，现在还不饿。', 0xEAB308)
      return
    }
    var main = player.getMainHandItem()
    var off = player.getOffhandItem()
    var foodStack = null
    if (main != null && !main.isEmpty() && CuriosUtils.itemId(main) === 'minecraft:gold_nugget') {
      foodStack = main
    } else if (off != null && !off.isEmpty() && CuriosUtils.itemId(off) === 'minecraft:gold_nugget') {
      foodStack = off
    }
    if (foodStack == null) {
      ctx.resetActiveSkillCooldown()
      sendActionBar(player, '它盯着你空荡荡的手吧唧了下嘴——主手或副手需要持有金粒。', 0xFF9966)
      return
    }
    tag.putBoolean('hungry', false)
    tag.putBoolean('bitten', false)
    tag.putInt('hunger_ticks', 0)
    tag.putInt('nibble_ticks', 0)
    tag.putInt('fed_ticks', 2400)
    var wrote = writeStackTag(stack, tag)
    var verify = wrote ? readStackTag(stack) : null
    if (!wrote || verify == null || Boolean(verify.getBooleanOr('hungry', true)) || Number(verify.getIntOr('fed_ticks', 0)) <= 0) {
      ctx.resetActiveSkillCooldown()
      sendActionBar(player, '手镯数据写入失败，未消耗金粒（请查看日志）。', 0xFF7B7B)
      return
    }
    if (!player.isCreative()) {
      foodStack.shrink(1)
    }
    syncBangleAttrs(player, stack, tag)
    giveEffect(player, MobEffects.HASTE, 2400, 0, true)
    playSound(player.level, player.getX(), player.getY() + 1.0, player.getZ(), safeSound('GENERIC_EAT'), 0.9, 1.1)
    playSound(player.level, player.getX(), player.getY() + 1.0, player.getZ(), safeSound('CHEST_CLOSE'), 0.65, 1.35)
    sendActionBar(player, '手镯一口吞下金粒，满意地合上了盖子（急迫 I · 总幸运 +2.5，2 分钟）。', 0xFDE047)
  }

  // ===== 10. 血怒獠牙护手（仅在原版药水栏显示 25s 封顶倒计时） =====

  function clearRageFallbackAttr(player) {
    removeTransientAttr(player, Attributes.KNOCKBACK_RESISTANCE, MOD_RAGE_KB)
  }

  function applyRageFallbackAttr(player) {
    if (!rageAttrFallback) return
    setTransientAttr(player, Attributes.KNOCKBACK_RESISTANCE, MOD_RAGE_KB, 0.50, Operation.ADD_VALUE)
  }

  function activateBloodrage(ctx) {
    var player = ctx.entity()
    if (!isServerPlayer(player)) return
    var holder = getEffectHolder(EFFECT_RAGE_ID)
    if (holder == null) {
      ctx.resetActiveSkillCooldown()
      console.error('[tt_dnd] 找不到药水效果 tt:bloodrage')
      return
    }
    var now = playerNow(player)
    rageActive.set(entityUuid(player), {
      capAt: now + 500,
      decayAt: now + 120,
      ending: false
    })
    giveEffect(player, holder, 500, 0, true)
    applyRageFallbackAttr(player)
    playSound(player.level, player.getX(), player.getY() + 1.0, player.getZ(), safeSound('RAVAGER_ROAR'), 0.55, 1.2)
    playSound(player.level, player.getX(), player.getY() + 1.0, player.getZ(), safeSound('PLAYER_ATTACK_CRIT'), 0.8, 0.7)
    try {
      player.level.sendParticles(new DustParticleOptions(0xC81E1E, 1.3), player.getX(), player.getY() + 1.1, player.getZ(), 18, 0.45, 0.5, 0.45, 0.05)
    } catch (e) {}
    sendActionBar(player, '血怒狂暴激活！近战 +45% · 物理减伤 25%', 0xEF4444)
  }

  function endBloodrage(player, applyExhaustion, msg) {
    if (player == null) return
    var uuid = entityUuid(player)
    var st = rageActive.get(uuid)
    if (st == null || st.ending) return
    st.ending = true
    rageActive.delete(uuid)

    var holder = getEffectHolder(EFFECT_RAGE_ID)
    if (holder != null && player.hasEffect(holder)) {
      player.removeEffect(holder)
    }
    clearRageFallbackAttr(player)

    if (applyExhaustion && player.isAlive()) {
      giveEffect(player, MobEffects.SLOWNESS, 200, 0, true)
      giveEffect(player, MobEffects.MINING_FATIGUE, 200, 0, true)
      giveEffect(player, MobEffects.WEAKNESS, 200, 0, true)
      playSound(player.level, player.getX(), player.getY() + 1.0, player.getZ(), safeSound('FIRE_EXTINGUISH'), 0.45, 0.7)
    }
    setFullCooldownSeconds(player, ID.RAGE, 120)
    if (msg) {
      sendActionBar(player, msg, 0xF87171)
    }
  }

  // ===== 统一原生事件挂钩 =====

  var nativeErrCounts = {}

  function onNative(priority, className, cb) {
    NativeEvents.onEvent(priority, Java.loadClass('net.neoforged.neoforge.event.' + className), function (event) {
      try {
        cb(event)
      } catch (e) {
        var c = (nativeErrCounts[className] || 0) + 1
        nativeErrCounts[className] = c
        if (c <= 10) {
          console.error('[tt_dnd] 事件异常 (' + className + ' #' + c + '): ' + e)
        }
      }
    })
  }

  function fmtWaitMinSec(ticks) {
    var sec = Math.max(1, Math.ceil(ticks / 20.0))
    var m = Math.floor(sec / 60)
    var s = sec % 60
    return m > 0 ? (m + ' 分 ' + s + ' 秒') : (s + ' 秒')
  }

  function tryTriggerOverworldRest(player, now, fromBedTimer) {
    if (!isServerPlayer(player)) return
    if (dimId(player.level) !== 'minecraft:overworld') return
    var dayIdx = overworldDayIndex(player.level)
    var changed = false

    if (isEquipped(player, 'charm', ID.PORTENT)) {
      var data = readPersist(player)
      if (canTriggerRest(data, 'portent', now, dayIdx)) {
        var roll = rollDie(20)
        var type = 'edge'
        var sub = ''
        if (roll === 1) type = 'wild'
        else if (roll <= 6) type = 'bastion'
        else if (roll <= 11) type = 'edge'
        else if (roll <= 15) type = 'gale'
        else if (roll <= 19) {
          type = 'ward'
          sub = WARD_SUBS[Math.floor(Math.random() * WARD_SUBS.length)].key
        } else {
          type = 'star'
        }
        data.putString('portent_type', type)
        data.putString('portent_sub', sub)
        data.putInt('portent_roll', roll)
        data.putLong('portent_exp', now + 24000)
        data.putLong('portent_rest_at', now)
        data.putLong('portent_rest_day', dayIdx)
        writePersist(player, data)
        applyPortentAttrs(player, now)

        var info = describePortent(type, sub)
        playSound(player.level, player.getX(), player.getY() + 1.0, player.getZ(), safeSound('AMETHYST_BLOCK_CHIME'), 0.85, roll === 20 ? 1.5 : 1.05)
        var pLine = '【预兆棱骰】d20 = ' + roll + ' · ' + info.name + '（' + info.desc + '）'
        sendActionBar(player, pLine, info.color)
        sendChat(player, pLine, info.color)
        changed = true
      } else if (fromBedTimer) {
        var lastAt = Number(data.getLongOr('portent_rest_at', 0))
        var remTicks = Math.max(0, 24000 - (now - lastAt))
        sendActionBar(player, '【预兆棱骰】本游戏日已占卜过预兆，请待次日或约 ' + fmtWaitMinSec(remTicks) + ' 后再试。', 0xCCCCCC)
      }
    }

    var wearingLyre = isEquipped(player, 'belt', ID.LYRE)
    var lyre = refreshLyreDice(player, now, wearingLyre)
    if (lyre.init && lyre.dice < 4) {
      var lData = readPersist(player)
      if (canTriggerRest(lData, 'lyre', now, dayIdx)) {
        var nextDice = Math.min(4, lyre.dice + 2)
        lData.putInt('lyre_dice', nextDice)
        if (nextDice >= 4) lData.putLong('lyre_last', now)
        lData.putLong('lyre_rest_at', now)
        lData.putLong('lyre_rest_day', dayIdx)
        writePersist(player, lData)
        if (wearingLyre) {
          sendChat(player, '【吟游之琴】短暂休整回复了生命骰（当前 ' + nextDice + ' / 4）。', 0x7AE582)
        }
        changed = true
      }
    }

    if (changed) syncClient(player)
  }

  // 1. 主世界睡醒兜底（兼容瞬睡跳过夜晚的模组；与 3 秒躺床计时通过 bedRestState / canTriggerRest 去重）
  onNative(Priority.NORMAL, 'entity.player.PlayerWakeUpEvent', event => {
    var player = event.getEntity()
    if (!isServerPlayer(player)) return
    var uuid = entityUuid(player)
    var rec = bedRestState.get(uuid)
    bedRestState.delete(uuid)
    if (rec != null && rec.triggered) return
    if (event.wakeImmediately() || event.updateLevel()) return
    if (dimId(player.level) !== 'minecraft:overworld') return
    tryTriggerOverworldRest(player, playerNow(player), false)
  })

  // 2. 捕获减伤前原始伤害（供 03 专注护心镜暗骰使用）
  onNative(Priority.HIGHEST, 'entity.living.LivingIncomingDamageEvent', event => {
    var target = event.getEntity()
    if (!isServerPlayer(target)) return
    var st = concActive.get(entityUuid(target))
    if (st == null || st.ending) return
    var src = event.getSource()
    if (isBondDamage(src)) return
    if (sourceEntityOf(src) == null && directEntityOf(src) == null) return
    var amt = Number(event.getAmount())
    if (amt > 0) {
      st.lastRaw = amt
      st.lastRawTick = playerNow(target)
    }
  })

  // 3a. 圣契直接同步 / 死亡反噬：强制精确等额伤害（跳过二次护甲/抗性/保护，仍保留图腾与 onFatalDamage）
  onNative(Priority.HIGHEST, 'entity.living.LivingDamageEvent$Pre', event => {
    var target = event.getEntity()
    if (!isServerPlayer(target)) return
    var src = event.getSource()
    if (!isBondDamage(src)) return
    var uuid = entityUuid(target)
    if (pendingBondDamage.has(uuid)) {
      event.setNewDamage(pendingBondDamage.get(uuid))
    }
  })

  // 3b. 统一伤害结算（跨饰品百分比加伤严格加算；02 同步/反噬伤害跳过）
  onNative(Priority.LOW, 'entity.living.LivingDamageEvent$Pre', event => {
    var src = event.getSource()
    if (isBondDamage(src)) return
    var target = event.getEntity()
    var orig = Number(event.getNewDamage())
    if (!(orig > 0)) return
    var dmg = orig

    var attacker = sourceEntityOf(src)
    if (isServerPlayer(attacker)) {
      var aUuid = entityUuid(attacker)
      var aNow = playerNow(attacker)
      var addBonus = 0.0

      if (isEquipped(attacker, 'charm', ID.PORTENT)) {
        var ap = getActivePortent(attacker, aNow)
        if (ap != null) {
          if (ap.type === 'wild') addBonus += 0.15
          else if (ap.type === 'bastion') addBonus -= 0.05
          else if (ap.type === 'edge') addBonus += 0.10
          else if (ap.type === 'star') addBonus += 0.08
        }
      }

      var aBond = activeBonds.get(aUuid)
      if (aBond != null) {
        addBonus += 0.10 * aBond.k
      }

      if (concActive.has(aUuid)) {
        addBonus += 0.25
      }

      var aMark = marks.get(aUuid)
      if (aMark != null && isEquipped(attacker, 'head', ID.MARK)) {
        if (entityUuid(target) === aMark.targetUuid) addBonus += 0.20
        else addBonus -= 0.15
      }

      if (anchors.has(aUuid)) {
        addBonus -= 0.20
      }

      if (rageActive.has(aUuid) && isDirectMelee(src, attacker)) {
        addBonus += 0.45
      }

      if (addBonus !== 0.0) {
        dmg = dmg * Math.max(0.1, 1.0 + addBonus)
      }
    }

    if (isServerPlayer(target)) {
      var tUuid = entityUuid(target)
      var tNow = playerNow(target)
      var inMult = 1.0

      if (isEquipped(target, 'charm', ID.PORTENT)) {
        var tp = getActivePortent(target, tNow)
        if (tp != null) {
          if (tp.type === 'wild') inMult *= 1.15
          else if (tp.type === 'bastion') inMult *= 0.90
          else if (tp.type === 'edge') inMult *= 1.05
          else if (tp.type === 'star') inMult *= 0.92
          else if (tp.type === 'ward') {
            if (
              (tp.sub === 'fire' && src.is(DamageTypeTags.IS_FIRE)) ||
              (tp.sub === 'proj' && isProjectileSource(src)) ||
              (tp.sub === 'expl' && src.is(DamageTypeTags.IS_EXPLOSION)) ||
              (tp.sub === 'magic' && isMagicSource(src)) ||
              (tp.sub === 'fall' && src.is(DamageTypeTags.IS_FALL))
            ) {
              inMult *= 0.85
            }
          }
        }
      }

      var tBond = activeBonds.get(tUuid)
      if (tBond != null) {
        inMult *= Math.max(0.0, 1.0 - 0.60 * tBond.k)
      }

      if (rageActive.has(tUuid)) {
        if (isMagicSource(src) || isProjectileSource(src)) {
          inMult *= 1.25
        } else if (sourceEntityOf(src) != null || directEntityOf(src) != null) {
          inMult *= 0.75
        }
      }

      if (inMult !== 1.0) {
        dmg = dmg * inMult
      }
    }

    if (dmg !== orig) {
      event.setNewDamage(dmg)
    }
  })

  // 4. 伤害生效后：02 同步承伤、03 破专注暗骰、08 锚定 >40% 弹出、10 血怒续怒
  onNative(Priority.LOWEST, 'entity.living.LivingDamageEvent$Post', event => {
    var actual = postHealthDamage(event)
    if (!(actual > 0)) return
    var src = event.getSource()
    var bondDmg = isBondDamage(src)
    var hasEntitySource = !bondDmg && (sourceEntityOf(src) != null || directEntityOf(src) != null)
    var target = event.getEntity()

    // 10. 攻击非玩家生物造成非零伤害 → 刷新隐藏断怒至 4 秒
    var attacker = sourceEntityOf(src)
    if (!bondDmg && isServerPlayer(attacker) && !(target instanceof Player)) {
      var aRage = rageActive.get(entityUuid(attacker))
      if (aRage != null && !aRage.ending) {
        var aNow = playerNow(attacker)
        aRage.decayAt = Math.min(aRage.capAt, aNow + 80)
      }
    }

    if (!isServerPlayer(target)) return
    var tUuid = entityUuid(target)
    var now = playerNow(target)

    // 08. 单次减伤后实掉血 > 最大生命 40%（含 02 同步承伤）强制崩开
    if (anchors.has(tUuid) && actual > Number(target.getMaxHealth()) * 0.40) {
      endAnchor(target, 120, '受到重创，不动扣崩开！（冷却 120 秒）', true)
    }

    // 03. 有源非零伤害触发专注暗骰（0.2 秒内置冷却，d20=20 必破）
    if (hasEntitySource && target.isAlive()) {
      var conc = concActive.get(tUuid)
      if (conc != null && !conc.ending && now - conc.lastRollTick >= 4) {
        var raw = (conc.lastRawTick === now && conc.lastRaw > 0) ? conc.lastRaw : (typeof event.getOriginalDamage === 'function' ? Number(event.getOriginalDamage()) : postHealthDamage(event))
        if (raw > 0) {
          conc.lastRollTick = now
          var d20 = rollDie(20)
          var threshold = getAttrValue(target, Attributes.ARMOR) + getAttrValue(target, Attributes.ARMOR_TOUGHNESS)
          if (d20 === 20 || raw + d20 > threshold) {
            endConcentration(
              target,
              'broken',
              '专注被打破！（原伤 ' + fmt1(raw) + ' + d20[' + d20 + '] ' + (d20 === 20 ? '大失败' : '> ' + fmt1(threshold)) + '，冷却 180 秒）'
            )
          } else {
            sendActionBar(target, '守住专注（原伤 ' + fmt1(raw) + ' + d20[' + d20 + '] ≤ ' + fmt1(threshold) + '）', 0x45E3FF)
          }
        }
      }
    }

    // 10. 受到有源非零伤害 → 刷新隐藏断怒至 4 秒（忽略无源环境伤与 02 同步）
    if (hasEntitySource && target.isAlive()) {
      var tRage = rageActive.get(tUuid)
      if (tRage != null && !tRage.ending) {
        tRage.decayAt = Math.min(tRage.capAt, now + 80)
      }
    }

    // 02. 直接同步等额实际掉血 H 给联结同伴（加重入锁）
    if (!bondDmg && bondSyncDepth === 0) {
      var bond = activeBonds.get(tUuid)
      if (bond != null) {
        var partner = findPlayerByUuid(target.level.getServer(), bond.partnerId)
        if (isServerPlayer(partner) && partner.isAlive() && dimId(partner.level) === dimId(target.level)) {
          if (Number(partner.position().distanceTo(target.position())) < 20.0) {
            dealExactBondDamage(partner, DMG_BOND_SYNC, actual)
          }
        }
      }
    }
  })

  // 5. 真正死亡结算（LOWEST，已被图腾或 onFatalDamage 拦下的不触发）
  onNative(Priority.LOWEST, 'entity.living.LivingDeathEvent', event => {
    if (event.isCanceled()) return
    var entity = event.getEntity()
    if (entity == null || entity.level == null || entity.level.isClientSide()) return
    var server = entity.level.getServer()
    var now = overworldNow(server)
    var deadUuid = entityUuid(entity)

    // 04. 检查被猎印的目标是否死亡（含队友补刀）
    if (marks.size > 0) {
      var markKeys = mapKeys(marks)
      var i
      var ownerUuid
      var m
      var owner
      for (i = 0; i < markKeys.length; i++) {
        ownerUuid = markKeys[i]
        m = marks.get(ownerUuid)
        if (m == null || m.targetUuid !== deadUuid) continue
        owner = findPlayerByUuid(server, ownerUuid)
        marks.delete(ownerUuid)
        if (isServerPlayer(owner)) {
          try { CuriosUtils.clearEntityGlow(owner, entity, MARK_GLOW_KEY) } catch (e) {}
          if (
            owner.isAlive() &&
            dimId(owner.level) === dimId(entity.level) &&
            now <= m.expireAt &&
            Number(owner.position().distanceTo(entity.position())) <= 100.0
          ) {
            setFullCooldownSeconds(owner, ID.MARK, 0)
            markWindows.set(ownerUuid, { windowExpireAt: now + 120 })
            playSound(owner.level, owner.getX(), owner.getY() + 1.0, owner.getZ(), safeSound('EXPERIENCE_ORB_PICKUP'), 0.9, 1.35)
            sendActionBar(owner, '狩猎成功！6 秒内可免费移印下一个目标。', 0x55FF88)
          }
          syncClient(owner)
        }
      }
    }

    if (!(entity instanceof ServerPlayer)) return
    recentDeaths.set(deadUuid, now)

    // 03. 死亡中断专注 → 180 秒冷却
    if (concActive.has(deadUuid)) {
      endConcentration(entity, 'death', null)
    }

    // 04. 佩戴者死亡 → 无惩罚清除
    if (marks.has(deadUuid)) {
      clearMarkOnly(entity, deadUuid, server)
    }
    markWindows.delete(deadUuid)

    // 08. 死亡解除锚定 → 120 秒冷却
    if (anchors.has(deadUuid)) {
      endAnchor(entity, 120, null, false)
    }

    // 10. 死亡结束血怒 → 无力竭惩罚，120 秒冷却
    if (rageActive.has(deadUuid)) {
      endBloodrage(entity, false, null)
    }

    // 06. 死亡清理体型畸变
    if (scaleBuffs.has(deadUuid)) {
      scaleBuffs.delete(deadUuid)
      removeTransientAttr(entity, Attributes.SCALE, MOD_RING_SCALE)
    }

    // 02. 同维度 <= 20 格真正死亡连带：10 点穿甲伤害 + 20 秒虚弱 I（一次性 pair 防重入）
    var bond = activeBonds.get(deadUuid)
    if (bond != null) {
      var partner = findPlayerByUuid(server, bond.partnerId)
      var pairId = bond.pairId
      activeBonds.delete(deadUuid)
      activeBonds.delete(bond.partnerId)
      clearBondAttrs(entity)
      if (partner != null) clearBondAttrs(partner)

      var guardUntil = backlashGuard.get(pairId) || -1
      if (guardUntil <= now && isServerPlayer(partner) && partner.isAlive() && dimId(partner.level) === dimId(entity.level)) {
        if (Number(partner.position().distanceTo(entity.position())) <= 20.0) {
          backlashGuard.set(pairId, now + 10)
          dealExactBondDamage(partner, DMG_BOND_BACKLASH, 10.0)
          if (partner.isAlive()) {
            giveEffect(partner, MobEffects.WEAKNESS, 400, 0, true)
            playSound(partner.level, partner.getX(), partner.getY() + 1.0, partner.getZ(), safeSound('GLASS_BREAK'), 1.0, 0.6)
            sendActionBar(partner, '圣契断裂！同伴陨落引发 10 点穿甲反噬与 20 秒虚弱 I。', 0xFF5555)
          }
          syncClient(partner)
        }
      }
      bondsDirty = true
    }

    syncClient(entity)
  })

  // 6. 禁止 06 临时羊产生任何掉落物与经验
  onNative(Priority.HIGHEST, 'entity.living.LivingDropsEvent', event => {
    var entity = event.getEntity()
    if (entity != null && entity.entityTags().contains(TEMP_SHEEP_TAG)) {
      event.getDrops().clear()
      event.setCanceled(true)
    }
  })

  onNative(Priority.HIGHEST, 'entity.living.LivingExperienceDropEvent', event => {
    var entity = event.getEntity()
    if (entity != null && entity.entityTags().contains(TEMP_SHEEP_TAG)) {
      event.setDroppedExperience(0)
      event.setCanceled(true)
    }
  })

  // 7. 04 猎物自然刷没（DISCARDED）→ 无惩罚解除
  onNative(Priority.NORMAL, 'entity.EntityLeaveLevelEvent', event => {
    if (marks.size === 0) return
    var level = event.getLevel()
    if (level == null || level.isClientSide()) return
    var entity = event.getEntity()
    if (entity == null || entity.getRemovalReason() !== RemovalReason.DISCARDED) return
    var leftUuid = entityUuid(entity)
    var server = level.getServer()
    var keys = mapKeys(marks)
    var i
    var ownerUuid
    var m
    var owner
    for (i = 0; i < keys.length; i++) {
      ownerUuid = keys[i]
      m = marks.get(ownerUuid)
      if (m != null && m.targetUuid === leftUuid) {
        marks.delete(ownerUuid)
        owner = findPlayerByUuid(server, ownerUuid)
        if (isServerPlayer(owner)) {
          sendActionBar(owner, '猎物已自然消失，猎印无惩罚解除。', 0xCCCCCC)
          syncClient(owner)
        }
      }
    }
  })

  // 8. 03 / 10 药水被提前清除（喝牛奶/净化/命令）或自然到期
  function extractEffectHolder(event) {
    var inst = event.getEffectInstance()
    if (inst != null) return inst.getEffect()
    if (typeof event.getEffect === 'function') return event.getEffect()
    return null
  }

  onNative(Priority.LOWEST, 'entity.living.MobEffectEvent$Remove', event => {
    if (event.isCanceled()) return
    var entity = event.getEntity()
    if (!isServerPlayer(entity)) return
    var holder = extractEffectHolder(event)
    var uuid = entityUuid(entity)
    if (concActive.has(uuid) && effectMatches(holder, EFFECT_CONC_ID)) {
      endConcentration(entity, entity.isAlive() ? 'interrupted' : 'death', entity.isAlive() ? '奥术专注被提前清除（冷却 180 秒）' : null)
    } else if (rageActive.has(uuid) && effectMatches(holder, EFFECT_RAGE_ID)) {
      var alive = entity.isAlive()
      endBloodrage(entity, alive, alive ? '血怒狂暴被提前清除，陷入 10 秒力竭（冷却 120 秒）' : null)
    }
  })

  onNative(Priority.LOWEST, 'entity.living.MobEffectEvent$Expired', event => {
    var entity = event.getEntity()
    if (!isServerPlayer(entity)) return
    var holder = extractEffectHolder(event)
    var uuid = entityUuid(entity)
    if (concActive.has(uuid) && effectMatches(holder, EFFECT_CONC_ID)) {
      endConcentration(entity, 'natural', '奥术专注自然结束（冷却 30 秒）')
    } else if (rageActive.has(uuid) && effectMatches(holder, EFFECT_RAGE_ID)) {
      endBloodrage(entity, true, '血怒狂暴到达 25 秒上限，陷入 10 秒力竭（冷却 120 秒）')
    }
  })

  // 9. 登录 / 重生 / 切维 / 登出 生命周期清理与状态同步
  onNative(Priority.NORMAL, 'entity.player.PlayerEvent$PlayerLoggedInEvent', event => {
    var player = event.getEntity()
    if (!isServerPlayer(player)) return
    var now = playerNow(player)
    if (player.entityTags().contains(ANCHOR_RECOVERY_TAG)) {
      clearAnchorAttrs(player)
    }
    removeTransientAttr(player, Attributes.SCALE, MOD_RING_SCALE)
    clearConcFallbackAttrs(player)
    clearRageFallbackAttr(player)
    clearBondAttrs(player)
    applyPortentAttrs(player, now)
    var bangle = getFirstActiveStack(player, 'bracelet', ID.BANGLE)
    var bTag = bangle != null ? readStackTag(bangle) : null
    if (bangle != null && bTag != null && Boolean(bTag.getBooleanOr('revealed', false))) {
      ensureMimicVisuals(bangle)
    }
    syncBangleAttrs(player, bangle, bTag)
    bondsDirty = true
    syncClient(player)
  })

  onNative(Priority.NORMAL, 'entity.player.PlayerEvent$PlayerRespawnEvent', event => {
    var player = event.getEntity()
    if (!isServerPlayer(player)) return
    var now = playerNow(player)
    clearAnchorAttrs(player)
    removeTransientAttr(player, Attributes.SCALE, MOD_RING_SCALE)
    applyPortentAttrs(player, now)
    var bangle = getFirstActiveStack(player, 'bracelet', ID.BANGLE)
    var bTag = bangle != null ? readStackTag(bangle) : null
    if (bangle != null && bTag != null && Boolean(bTag.getBooleanOr('revealed', false))) {
      ensureMimicVisuals(bangle)
    }
    syncBangleAttrs(player, bangle, bTag)
    bondsDirty = true
    syncClient(player)
  })

  onNative(Priority.NORMAL, 'entity.player.PlayerEvent$PlayerChangedDimensionEvent', event => {
    var player = event.getEntity()
    if (!isServerPlayer(player)) return
    var uuid = entityUuid(player)
    bedRestState.delete(uuid)
    if (anchors.has(uuid)) {
      endAnchor(player, 60, '切换维度解除了不动锚定（冷却 60 秒）', false)
    }
    if (marks.has(uuid)) {
      failMark(player, '离开猎物所在维度')
    }
    bondsDirty = true
    syncClient(player)
  })

  onNative(Priority.NORMAL, 'entity.player.PlayerEvent$PlayerLoggedOutEvent', event => {
    var player = event.getEntity()
    if (!(player instanceof ServerPlayer)) return
    var uuid = entityUuid(player)
    if (anchors.has(uuid)) {
      endAnchor(player, 60, null, false)
    }
    if (concActive.has(uuid)) {
      endConcentration(player, 'logout', null)
    }
    if (rageActive.has(uuid)) {
      endBloodrage(player, false, null)
    }
    if (marks.has(uuid)) {
      clearMarkOnly(player, uuid, player.level.getServer())
    }
    markWindows.delete(uuid)
    ringLastElem.delete(uuid)
    bangleLastTick.delete(uuid)
    bangleWasRevealed.delete(uuid)
    bedRestState.delete(uuid)
    if (scaleBuffs.has(uuid)) {
      scaleBuffs.delete(uuid)
      removeTransientAttr(player, Attributes.SCALE, MOD_RING_SCALE)
    }
    clearBondAttrs(player)
    bondsDirty = true
  })

  // 停服清理：清空所有模块级临时 Map/Set 与延迟队列，避免单人切存档残留
  onNative(Priority.NORMAL, 'server.ServerStoppingEvent', function () {
    var i
    for (i = 0; i < tempSheep.length; i++) {
      try {
        if (tempSheep[i] && tempSheep[i].entity) tempSheep[i].entity.discard()
      } catch (eSheep) { }
    }
    tempSheep.length = 0
    pendingTasks.length = 0
    activeBonds.clear()
    bondConflicts.clear()
    bondConflictNotify.clear()
    bondTracked.clear()
    pendingBondDamage.clear()
    backlashGuard.clear()
    concActive.clear()
    marks.clear()
    markWindows.clear()
    ringLastElem.clear()
    anchors.clear()
    bangleLastTick.clear()
    bangleWasRevealed.clear()
    rageActive.clear()
    scaleBuffs.clear()
    recentDeaths.clear()
    bedRestState.clear()
    bondsDirty = true
  })

  // 10. 服务端 Tick（无活跃锚定/延迟跳弹时零逐帧开销；常规检查限频 5 / 10 / 20 tick）
  onNative(Priority.NORMAL, 'tick.ServerTickEvent$Post', event => {
    var server = event.getServer()
    var now = overworldNow(server)
    var i
    var keys
    var uuid
    var p

    // 逐 tick 仅处理：06 延迟跳弹队列
    if (pendingTasks.length > 0) {
      var remain = []
      var task
      for (i = 0; i < pendingTasks.length; i++) {
        task = pendingTasks[i]
        if (now >= task.runAt) {
          try { task.fn(server, now) } catch (e) { console.error('[tt_dnd] 延迟任务异常: ' + e) }
        } else {
          remain.push(task)
        }
      }
      pendingTasks = remain
    }

    // 逐 tick 仅处理：08 正在锚定中的玩家
    if (anchors.size > 0) {
      keys = mapKeys(anchors)
      var anc
      for (i = 0; i < keys.length; i++) {
        uuid = keys[i]
        anc = anchors.get(uuid)
        p = findPlayerByUuid(server, uuid)
        if (!isServerPlayer(p)) {
          anchors.delete(uuid)
          continue
        }
        if (!p.isAlive() || !isEquipped(p, 'belt', ID.BUCKLE)) {
          endAnchor(p, 120, p.isAlive() ? '摘下不动扣解除锚定（冷却 120 秒）' : null, false)
        } else if (dimId(p.level) !== anc.dim) {
          endAnchor(p, 60, '切换维度解除了不动锚定（冷却 60 秒）', false)
        } else if (p.isShiftKeyDown()) {
          endAnchor(p, 60, '已潜行解除不动锚定（冷却 60 秒）', false)
        } else if (now >= anc.expireAt) {
          endAnchor(p, 60, '不动锚定时间已到（冷却 60 秒）', false)
        } else {
          if (p.isPassenger()) p.stopRiding()
          setEntityNoGravity(p, true)
          p.setDeltaMovement(new Vec3(0, 0, 0))
          p.hurtMarked = true
          p.fallDistance = 0
          try { p.resetFallDistance() } catch (e) {}
          try { p.connection.aboveGroundTickCount = 0 } catch (e) {}
        }
      }
    }

    // 每 5 tick：10 隐藏断怒计时与 03 专注兜底
    if (now % 5 === 0) {
      if (rageActive.size > 0) {
        var rageHolder = getEffectHolder(EFFECT_RAGE_ID)
        keys = mapKeys(rageActive)
        var rst
        for (i = 0; i < keys.length; i++) {
          uuid = keys[i]
          rst = rageActive.get(uuid)
          if (rst == null || rst.ending) continue
          p = findPlayerByUuid(server, uuid)
          if (!isServerPlayer(p)) {
            rageActive.delete(uuid)
            continue
          }
          if (!p.isAlive()) {
            endBloodrage(p, false, null)
          } else if (now >= rst.capAt) {
            endBloodrage(p, true, '血怒狂暴到达 25 秒上限，陷入 10 秒力竭（冷却 120 秒）')
          } else if (now >= rst.decayAt) {
            endBloodrage(p, true, '战斗中断，血怒消退并陷入 10 秒力竭（冷却 120 秒）')
          } else if (rageHolder != null && !p.hasEffect(rageHolder)) {
            endBloodrage(p, true, '血怒狂暴被中断，陷入 10 秒力竭（冷却 120 秒）')
          }
        }
      }

      if (concActive.size > 0) {
        var concHolder = getEffectHolder(EFFECT_CONC_ID)
        keys = mapKeys(concActive)
        var cst
        for (i = 0; i < keys.length; i++) {
          uuid = keys[i]
          cst = concActive.get(uuid)
          if (cst == null || cst.ending) continue
          p = findPlayerByUuid(server, uuid)
          if (!isServerPlayer(p)) {
            concActive.delete(uuid)
            continue
          }
          if (!p.isAlive()) {
            endConcentration(p, 'death', null)
          } else if (now >= cst.expireAt) {
            endConcentration(p, 'natural', '奥术专注自然结束（冷却 30 秒）')
          } else if (concHolder != null && !p.hasEffect(concHolder)) {
            endConcentration(p, 'interrupted', '奥术专注被中断（冷却 180 秒）')
          }
        }
      }

      // 主世界躺床满 3 秒（60 tick）触发 01 预兆棱骰与 05 吟游之琴休整回复
      var allOnline = server.getPlayerList().getPlayers()
      var bedRec
      for (i = 0; i < allOnline.size(); i++) {
        p = allOnline.get(i)
        uuid = entityUuid(p)
        if (!uuid) continue
        if (isServerPlayer(p) && p.isAlive() && dimId(p.level) === 'minecraft:overworld' && Boolean(p.isSleeping())) {
          bedRec = bedRestState.get(uuid)
          if (bedRec == null) {
            bedRec = { ticks: 5, triggered: false }
            bedRestState.set(uuid, bedRec)
          } else {
            bedRec.ticks += 5
          }
          if (bedRec.ticks >= BED_REST_TICKS && !bedRec.triggered) {
            bedRec.triggered = true
            tryTriggerOverworldRest(p, now, true)
          }
        } else if (bedRestState.has(uuid)) {
          bedRestState.delete(uuid)
        }
      }
    }

    // 每 10 tick：02 圣契配对 + 04 猎印距离/时限 + 6s 免费移印窗口
    if (bondsDirty || now % 10 === 0) {
      bondsDirty = false
      recomputeBonds(server, now)

      if (marks.size > 0) {
        keys = mapKeys(marks)
        var mk
        var tgt
        var dist
        for (i = 0; i < keys.length; i++) {
          uuid = keys[i]
          mk = marks.get(uuid)
          if (mk == null) continue
          p = findPlayerByUuid(server, uuid)
          if (!isServerPlayer(p)) {
            marks.delete(uuid)
            continue
          }
          if (!p.isAlive()) {
            clearMarkOnly(p, uuid, server)
            syncClient(p)
            continue
          }
          if (!isEquipped(p, 'head', ID.MARK)) {
            failMark(p, '主动摘下猎印徽记')
            continue
          }
          if (now >= mk.expireAt) {
            failMark(p, '超过 60 秒未击杀')
            continue
          }
          if (dimId(p.level) !== mk.dim) {
            failMark(p, '双方不在同一维度')
            continue
          }
          tgt = findEntityInDim(server, mk.dim, mk.targetUuid, mk.targetId)
          if (tgt != null) {
            if (!tgt.isAlive()) continue
            dist = Number(p.position().distanceTo(tgt.position()))
            if (dist > 100.0) {
              failMark(p, '超出 100 格牵引距离')
              continue
            }
            mk.dist = dist
            syncClient(p)
          }
        }
      }

      if (markWindows.size > 0) {
        keys = mapKeys(markWindows)
        var mw
        for (i = 0; i < keys.length; i++) {
          uuid = keys[i]
          mw = markWindows.get(uuid)
          if (mw != null && now >= mw.windowExpireAt) {
            markWindows.delete(uuid)
            p = findPlayerByUuid(server, uuid)
            if (p != null) syncClient(p)
          }
        }
      }
    }

    // 每 20 tick：06 体型畸变到期 & 临时羊清理 & 过期防重入表清理
    if (now % 20 === 0) {
      if (scaleBuffs.size > 0) {
        keys = mapKeys(scaleBuffs)
        for (i = 0; i < keys.length; i++) {
          uuid = keys[i]
          if (now >= scaleBuffs.get(uuid)) {
            scaleBuffs.delete(uuid)
            p = findPlayerByUuid(server, uuid)
            if (p != null) {
              removeTransientAttr(p, Attributes.SCALE, MOD_RING_SCALE)
              sendActionBar(p, '爱丽丝畸变消退，体型恢复正常。', 0xD8B4FE)
            }
          }
        }
      }

      if (tempSheep.length > 0) {
        var keepSheep = []
        var rec
        for (i = 0; i < tempSheep.length; i++) {
          rec = tempSheep[i]
          if (rec.entity == null || rec.entity.isRemoved() || !rec.entity.isAlive()) continue
          if (now >= rec.expireAt) {
            try {
              rec.entity.level.sendParticles(
                ParticleTypes.CLOUD,
                rec.entity.getX(), rec.entity.getY() + 0.6, rec.entity.getZ(),
                12, 0.35, 0.3, 0.35, 0.03
              )
              rec.entity.discard()
            } catch (e) {}
          } else {
            keepSheep.push(rec)
          }
        }
        tempSheep = keepSheep
      }

      if (backlashGuard.size > 0) {
        keys = mapKeys(backlashGuard)
        for (i = 0; i < keys.length; i++) {
          if (now >= backlashGuard.get(keys[i])) backlashGuard.delete(keys[i])
        }
      }
    }
  })

  function safeHook(name, fn, isActivate) {
    return function () {
      try {
        return fn.apply(null, arguments)
      } catch (e) {
        logThrottled('hook:' + name, '回调异常 (' + name + '): ' + e)
        if (isActivate && arguments.length > 0 && arguments[0] != null) {
          try { arguments[0].resetActiveSkillCooldown() } catch (e2) {}
        }
        return undefined
      }
    }
  }

  // 对外暴露给 tt_dnd.js 与各单件命名效果脚本（同时挂载共享作用域 var ttDnd 与 global.ttDnd）
  var apiObj = {
    getClientState: function () {
      return clientState
    },
    syncForEntity: safeHook('syncForEntity', function (entity) {
      if (isServerPlayer(entity)) syncClient(entity)
    }, false),
    markBondsDirty: safeHook('markBondsDirty', function () {
      bondsDirty = true
    }, false),
    onPortentEquipChange: safeHook('onPortentEquipChange', function (entity) {
      if (!isServerPlayer(entity)) return
      applyPortentAttrs(entity, playerNow(entity))
      syncClient(entity)
    }, false),
    tickPortent: safeHook('tickPortent', function (ctx) {
      var entity = ctx.entity()
      if (!isServerPlayer(entity)) return
      var now = playerNow(entity)
      applyPortentAttrs(entity, now)
      if (now % 100 < 20) syncClient(entity)
    }, false),
    onBondUnequip: safeHook('onBondUnequip', function (entity) {
      if (!isServerPlayer(entity)) return
      if (!isEquipped(entity, 'necklace', ID.BOND)) {
        clearBondAttrs(entity)
      }
      bondsDirty = true
      syncClient(entity)
    }, false),
    activateConcentration: safeHook('activateConcentration', activateConcentration, true),
    onConcUnequip: safeHook('onConcUnequip', function (entity) {
      if (!isServerPlayer(entity)) return
      var uuid = entityUuid(entity)
      if (concActive.has(uuid) && !isEquipped(entity, 'necklace', ID.CONC) && entity.isAlive() && !entity.isDeadOrDying()) {
        endConcentration(entity, 'unequip', '摘下护心镜打断专注（冷却 180 秒）')
      }
    }, false),
    activateHuntersMark: safeHook('activateHuntersMark', activateHuntersMark, true),
    onMarkUnequip: safeHook('onMarkUnequip', function (entity) {
      if (!isServerPlayer(entity)) return
      var uuid = entityUuid(entity)
      if (marks.has(uuid) && !isEquipped(entity, 'head', ID.MARK) && entity.isAlive() && !entity.isDeadOrDying()) {
        failMark(entity, '主动摘下猎印徽记')
      }
    }, false),
    activateBardsLyre: safeHook('activateBardsLyre', activateBardsLyre, true),
    tickBardsLyre: safeHook('tickBardsLyre', function (ctx) {
      var entity = ctx.entity()
      if (!isServerPlayer(entity)) return
      var now = playerNow(entity)
      if (now % 100 < 20) {
        refreshLyreDice(entity, now, true)
        syncClient(entity)
      }
    }, false),
    activateWildMagicRing: safeHook('activateWildMagicRing', activateWildMagicRing, true),
    activateViciousMockery: safeHook('activateViciousMockery', activateViciousMockery, true),
    activateImmovableBuckle: safeHook('activateImmovableBuckle', activateImmovableBuckle, true),
    onAnchorUnequip: safeHook('onAnchorUnequip', function (entity) {
      if (!isServerPlayer(entity)) return
      var uuid = entityUuid(entity)
      if (anchors.has(uuid) && !isEquipped(entity, 'belt', ID.BUCKLE) && entity.isAlive() && !entity.isDeadOrDying()) {
        endAnchor(entity, 120, '摘下不动扣解除锚定（冷却 120 秒）', false)
      }
    }, false),
    onBangleEquip: safeHook('onBangleEquip', function (entity) {
      if (!isServerPlayer(entity)) return
      var stack = getFirstActiveStack(entity, 'bracelet', ID.BANGLE)
      var tag = stack != null ? readStackTag(stack) : null
      if (stack != null && tag != null && Boolean(tag.getBooleanOr('revealed', false))) {
        ensureMimicVisuals(stack)
      }
      syncBangleAttrs(entity, stack, tag)
      bangleLastTick.set(entityUuid(entity), playerNow(entity))
    }, false),
    onBangleUnequip: safeHook('onBangleUnequip', function (entity) {
      if (!isServerPlayer(entity)) return
      if (isEquipped(entity, 'bracelet', ID.BANGLE)) return
      var uuid = entityUuid(entity)
      var now = playerNow(entity)
      var wasRev = bangleWasRevealed.get(uuid) === true
      var diedJustNow = (recentDeaths.get(uuid) != null && now - recentDeaths.get(uuid) <= 5)
      bangleWasRevealed.delete(uuid)
      bangleLastTick.delete(uuid)
      syncBangleAttrs(entity, null, null)
      if (wasRev && !diedJustNow && entity.isAlive() && Number(entity.getHealth()) > 0 && !entity.isDeadOrDying()) {
        dealNonLethal(entity, 2.0)
        playSound(entity.level, entity.getX(), entity.getY() + 1.0, entity.getZ(), safeSound('GENERIC_EAT'), 0.85, 0.85)
        sendActionBar(entity, '手镯不满地咬了你一口才松开！（非致命 2 点伤害）', 0xFF7B7B)
      }
    }, false),
    tickBangle: safeHook('tickBangle', tickBangle, false),
    activateBangle: safeHook('activateBangle', activateBangle, true),
    activateBloodrage: safeHook('activateBloodrage', activateBloodrage, true),
    onRageUnequip: safeHook('onRageUnequip', function (entity) {
      if (!isServerPlayer(entity)) return
      var uuid = entityUuid(entity)
      if (rageActive.has(uuid) && !isEquipped(entity, 'hands', ID.RAGE) && entity.isAlive() && !entity.isDeadOrDying()) {
        endBloodrage(entity, true, '摘下护手打断血怒，陷入 10 秒力竭（冷却 120 秒）')
      }
    }, false)
  }
  global.ttDnd = apiObj
  try {
    if (typeof global.put === 'function') global.put('ttDnd', apiObj)
  } catch (e) {}
  console.info('[tt_dnd] 核心运行时已就绪（ttDnd / global.ttDnd 已挂载）')
  return apiObj
})()
