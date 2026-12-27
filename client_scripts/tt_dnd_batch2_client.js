// D&D 主题饰品第二批（tt: 11–20）— 客户端同步、二段跳按键检测与攀爬预测
(function () {
  var $Minecraft = Java.loadClass('net.minecraft.client.Minecraft')
  var $CompoundTag = Java.loadClass('net.minecraft.nbt.CompoundTag')
  var $BlockPos = Java.loadClass('net.minecraft.core.BlockPos')
  var $Blocks = Java.loadClass('net.minecraft.world.level.block.Blocks')
  var $Vec3 = Java.loadClass('net.minecraft.world.phys.Vec3')
  var $CuriosApi = Java.loadClass('top.theillusivec4.curios.api.CuriosApi')
  var $BuiltInRegistries = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries')
  var $Identifier = Java.loadClass('net.minecraft.resources.Identifier')

  var wasJumpDown = false
  var airJumped = false
  var releasedInAir = false
  var clientTickCount = 0
  var hasFeather = false
  var hasSpider = false
  var featherItem = null
  var spiderItem = null
  var tickErrCount = 0

  function logClientErr(msg) {
    tickErrCount = tickErrCount + 1
    if (tickErrCount <= 5) console.error('[tt_dnd2][client] ' + msg + ' (#' + tickErrCount + ')')
  }

  function refreshClientCurios(player) {
    try {
      if (featherItem == null) featherItem = $BuiltInRegistries.ITEM.getValue($Identifier.parse('tt:feather_fall_cape'))
      if (spiderItem == null) spiderItem = $BuiltInRegistries.ITEM.getValue($Identifier.parse('tt:spider_climb_boots'))
      var opt = $CuriosApi.getCuriosInventory(player)
      if (opt == null || !opt.isPresent()) {
        hasFeather = false
        hasSpider = false
        return
      }
      var inv = opt.get()
      hasFeather = featherItem != null && Boolean(inv.findFirstCurio(featherItem).isPresent())
      hasSpider = spiderItem != null && Boolean(inv.findFirstCurio(spiderItem).isPresent())
    } catch (e) {
      logClientErr('读取 Curios 失败: ' + e)
    }
  }

  function isSlippery(block) {
    return block === $Blocks.ICE || block === $Blocks.PACKED_ICE || block === $Blocks.BLUE_ICE || block === $Blocks.SLIME_BLOCK
  }

  function facingXZ(player) {
    try {
      var rot = player.getRotationVector()
      if (rot != null) {
        var yawRad = Number(rot.y) * Math.PI / 180.0
        return { x: -Math.sin(yawRad), z: Math.cos(yawRad) }
      }
    } catch (e) {}
    try {
      var look = player.getLookAngle()
      if (look != null) {
        var hl = Math.sqrt(look.x() * look.x() + look.z() * look.z())
        if (hl > 1e-6) return { x: look.x() / hl, z: look.z() / hl }
      }
    } catch (e2) {}
    return { x: 0.0, z: 1.0 }
  }

  function canClientClimb(player, level) {
    var box = player.getBoundingBox()
    var px = Number(player.getX())
    var pz = Number(player.getZ())
    var below = new $BlockPos(Math.floor(px), Math.floor(box.minY - 0.08), Math.floor(pz))
    if (isSlippery(level.getBlockState(below).getBlock())) return { ok: false, frontOk: false }
    var face = facingXZ(player)

    // 悬停探测盒（四周外扩 0.18）
    var hx0 = box.minX - 0.18
    var hy0 = box.minY + 0.08
    var hz0 = box.minZ - 0.18
    var hx1 = box.maxX + 0.18
    var hy1 = box.maxY - 0.08
    var hz1 = box.maxZ + 0.18

    // 爬升前向探测盒（沿水平朝向前移 0.20，并内缩 0.07 防贴墙平行行走误触发）
    var fx0 = box.minX + 0.07 + face.x * 0.20
    var fy0 = hy0
    var fz0 = box.minZ + 0.07 + face.z * 0.20
    var fx1 = box.maxX - 0.07 + face.x * 0.20
    var fy1 = hy1
    var fz1 = box.maxZ - 0.07 + face.z * 0.20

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
    var found = false
    var foundFront = false
    var hoverSlippery = false
    var frontSlippery = false

    for (bx = minX; bx <= maxX; bx++) {
      for (bz = minZ; bz <= maxZ; bz++) {
        for (by = minY; by <= maxY; by++) {
          bp = new $BlockPos(bx, by, bz)
          state = level.getBlockState(bp)
          if (state.isAir()) continue
          shape = state.getCollisionShape(level, bp)
          if (shape.isEmpty()) continue
          slippery = isSlippery(state.getBlock())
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
              else found = true
            }
            if (hitFront) {
              if (slippery) frontSlippery = true
              else foundFront = true
            }
          }
        }
      }
    }
    return {
      ok: found && !hoverSlippery,
      frontOk: foundFront && !frontSlippery
    }
  }

  NetworkEvents.dataReceived('tt:dnd2_sync', function (event) {
    if (typeof global.ttDnd2SetClientState === 'function') {
      global.ttDnd2SetClientState(event.getData(), event.getPlayer())
    }
  })

  ClientEvents.loggedOut(function () {
    wasJumpDown = false
    airJumped = false
    releasedInAir = false
    clientTickCount = 0
    hasFeather = false
    hasSpider = false
    if (typeof global.ttDnd2SetClientState === 'function') {
      global.ttDnd2SetClientState(null, null)
    }
  })

  ClientEvents.tick(function () {
    try {
      var mc = $Minecraft.getInstance()
      if (mc == null || mc.player == null || mc.level == null) return
      var player = mc.player

      // 直接从本地 Curios 栏刷新佩戴状态（每 5 tick），不依赖 tt:dnd2_sync 或 onEquip 时序
      clientTickCount = clientTickCount + 1
      if (clientTickCount % 5 === 1) {
        refreshClientCurios(player)
      }

      var jumpDown = Boolean(mc.options.keyJump.isDown())
      var abil = player.getAbilities()
      var flying = abil != null && Boolean(abil.flying)

      // 12 浮羽落云披风：空中松开空格后再次按下空格触发二段跳
      if (hasFeather) {
        if (player.onGround() || player.isInWater() || player.isSwimming() || player.onClimbable() || player.isFallFlying() || player.isPassenger() || flying) {
          airJumped = false
          releasedInAir = false
        } else if (!jumpDown) {
          releasedInAir = true
        } else if (!wasJumpDown && releasedInAir && !airJumped && mc.screen == null) {
          airJumped = true
          releasedInAir = false
          var jumpFace = facingXZ(player)
          var vel = player.getDeltaMovement()
          player.setDeltaMovement(new $Vec3(vel.x() + jumpFace.x * 0.24, 0.58, vel.z() + jumpFace.z * 0.24))
          try {
            if (typeof Client !== 'undefined' && Client && Client.player) {
              Client.player.sendData('tt:dnd2_double_jump', new $CompoundTag())
            } else {
              player.sendData('tt:dnd2_double_jump', new $CompoundTag())
            }
          } catch (eSend) {
            logClientErr('发送二段跳包失败: ' + eSend)
          }
        }
      } else {
        airJumped = false
        releasedInAir = false
      }
      wasJumpDown = jumpDown

      // 13 灵动蛛行履：客户端运动预测（爬升需面向墙体；潜行悬停贴靠任意实心墙即可；服务端校验并扣饱食度）
      if (hasSpider && mc.screen == null && !player.isInWater() && !player.isSwimming() && !player.isFallFlying() && !player.isPassenger() && !flying) {
        var fd = player.getFoodData()
        var raining = false
        try { raining = Boolean(mc.level.isRainingAt(player.blockPosition())) } catch (eR) {}
        if (fd != null && Number(fd.getFoodLevel()) > 0 && !raining) {
          var fwd = Boolean(mc.options.keyUp.isDown())
          var snk = Boolean(mc.options.keyShift.isDown())
          if (fwd || snk) {
            var climb = canClientClimb(player, mc.level)
            var cv = player.getDeltaMovement()
            if (snk && !player.onGround() && climb.ok) {
              player.setDeltaMovement(new $Vec3(cv.x() * 0.5, 0.0, cv.z() * 0.5))
            } else if (fwd && climb.frontOk) {
              player.setDeltaMovement(new $Vec3(cv.x(), 0.2, cv.z()))
            }
          }
        }
      }
    } catch (e) {
      logClientErr('ClientEvents.tick 异常: ' + e)
    }
  })
})()
