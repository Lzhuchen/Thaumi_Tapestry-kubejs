// D&D 主题饰品第二批（tt: 11–20）— 客户端同步、二段跳按键检测与攀爬预测
(function () {
  var $Minecraft = Java.loadClass('net.minecraft.client.Minecraft')
  var $CompoundTag = Java.loadClass('net.minecraft.nbt.CompoundTag')
  var $BlockPos = Java.loadClass('net.minecraft.core.BlockPos')
  var $Blocks = Java.loadClass('net.minecraft.world.level.block.Blocks')

  var wasJumpDown = false
  var airJumped = false

  function getClientState() {
    if (typeof global !== 'undefined' && global) {
      var api = global.ttDnd2 || (typeof global.get === 'function' ? global.get('ttDnd2') : null)
      if (api && typeof api.getClientState === 'function') return api.getClientState()
    }
    return null
  }

  function isSlippery(block) {
    return block === $Blocks.ICE || block === $Blocks.PACKED_ICE || block === $Blocks.BLUE_ICE || block === $Blocks.SLIME_BLOCK
  }

  function canClientClimb(player, level) {
    var box = player.getBoundingBox()
    var below = new $BlockPos(Math.floor(player.getX()), Math.floor(box.minY - 0.08), Math.floor(player.getZ()))
    if (isSlippery(level.getBlockState(below).getBlock())) return false
    var minX = Math.floor(box.minX - 0.14)
    var maxX = Math.floor(box.maxX + 0.14)
    var minZ = Math.floor(box.minZ - 0.14)
    var maxZ = Math.floor(box.maxZ + 0.14)
    var minY = Math.floor(box.minY + 0.1)
    var maxY = Math.floor(box.maxY - 0.1)
    var bx
    var by
    var bz
    var bp
    var state
    var blk
    var found = false
    for (bx = minX; bx <= maxX; bx++) {
      for (bz = minZ; bz <= maxZ; bz++) {
        var inX = bx >= Math.floor(box.minX + 0.02) && bx <= Math.floor(box.maxX - 0.02)
        var inZ = bz >= Math.floor(box.minZ + 0.02) && bz <= Math.floor(box.maxZ - 0.02)
        if (inX && inZ) continue
        for (by = minY; by <= maxY; by++) {
          bp = new $BlockPos(bx, by, bz)
          state = level.getBlockState(bp)
          if (state.isAir()) continue
          blk = state.getBlock()
          if (isSlippery(blk)) return false
          if (!state.getCollisionShape(level, bp).isEmpty()) found = true
        }
      }
    }
    return found
  }

  NetworkEvents.dataReceived('tt:dnd2_sync', function (event) {
    if (typeof global.ttDnd2SetClientState === 'function') {
      global.ttDnd2SetClientState(event.getData(), event.getPlayer())
    }
  })

  ClientEvents.loggedOut(function () {
    wasJumpDown = false
    airJumped = false
    if (typeof global.ttDnd2SetClientState === 'function') {
      global.ttDnd2SetClientState(null, null)
    }
  })

  ClientEvents.tick(function () {
    try {
      var mc = $Minecraft.getInstance()
      if (mc == null || mc.player == null || mc.level == null) return
      var player = mc.player
      var st = getClientState()
      if (st == null) return

      var jumpDown = Boolean(mc.options.keyJump.isDown())
      var abil = player.getAbilities()
      var flying = abil != null && Boolean(abil.flying)

      // 12 浮羽落云披风：空中二段跳按键检测
      if (st.featherEquipped) {
        if (player.onGround() || player.isInWater() || player.isSwimming() || player.onClimbable() || player.isFallFlying() || player.isPassenger() || flying) {
          airJumped = false
        } else if (jumpDown && !wasJumpDown && !airJumped && mc.screen == null) {
          airJumped = true
          var vel = player.getDeltaMovement()
          player.setDeltaMovement(vel.x(), 0.48, vel.z())
          if (typeof Client !== 'undefined' && Client && Client.player) {
            Client.player.sendData('tt:dnd2_double_jump', new $CompoundTag())
          } else {
            player.sendData('tt:dnd2_double_jump', new $CompoundTag())
          }
        }
      } else {
        airJumped = false
      }
      wasJumpDown = jumpDown

      // 13 灵动蛛行履：客户端运动预测（服务端校验并扣饱食度）
      if (st.spiderEquipped && mc.screen == null && !player.isInWater() && !player.isSwimming() && !player.isFallFlying() && !player.isPassenger() && !flying) {
        var fd = player.getFoodData()
        if (fd != null && Number(fd.getFoodLevel()) > 0 && !mc.level.isRainingAt(player.blockPosition())) {
          var fwd = Boolean(mc.options.keyUp.isDown())
          var snk = Boolean(mc.options.keyShift.isDown())
          if ((fwd || snk) && canClientClimb(player, mc.level)) {
            var cv = player.getDeltaMovement()
            if (snk && !player.onGround()) {
              player.setDeltaMovement(cv.x() * 0.5, 0.0, cv.z() * 0.5)
            } else if (fwd && player.horizontalCollision) {
              player.setDeltaMovement(cv.x(), 0.2, cv.z())
            }
          }
        }
      }
    } catch (e) {}
  })
})()
