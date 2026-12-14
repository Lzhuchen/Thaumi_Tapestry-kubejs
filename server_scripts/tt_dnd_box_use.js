// 02. 圣契双匣（tt:warding_bond_box）— 右键拆封生成 2 件共享独立 pair_id 的圣契同心链
(function () {
  var UUID = Java.loadClass('java.util.UUID')
  var Identifier = Java.loadClass('net.minecraft.resources.Identifier')
  var BuiltInRegistries = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries')
  var Items = Java.loadClass('net.minecraft.world.item.Items')
  var ItemStack = Java.loadClass('net.minecraft.world.item.ItemStack')
  var DataComponents = Java.loadClass('net.minecraft.core.component.DataComponents')
  var DataComponentPatch = Java.loadClass('net.minecraft.core.component.DataComponentPatch')
  var CustomData = Java.loadClass('net.minecraft.world.item.component.CustomData')
  var CompoundTag = Java.loadClass('net.minecraft.nbt.CompoundTag')
  var Component = Java.loadClass('net.minecraft.network.chat.Component')
  var Sounds = Java.loadClass('net.minecraft.sounds.SoundEvents')
  var SoundSource = Java.loadClass('net.minecraft.sounds.SoundSource')
  var Particles = Java.loadClass('net.minecraft.core.particles.ParticleTypes')

  function unwrapSound(s) {
    return typeof s.value === 'function' ? s.value() : s
  }

  function writeCustomData(stack, tag) {
    var err1 = null
    try {
      CustomData.set(DataComponents.CUSTOM_DATA, stack, tag)
      return true
    } catch (e1) {
      err1 = e1
    }
    try {
      var patch = DataComponentPatch.builder().set(DataComponents.CUSTOM_DATA, CustomData.of(tag)).build()
      stack.applyComponents(patch)
      return true
    } catch (e2) {
      console.error('[tt_dnd] 圣契双匣写入 CUSTOM_DATA 失败: ' + err1 + ' | fallback: ' + e2)
      return false
    }
  }

  function readPairId(stack) {
    var comps = stack.getComponents()
    var cd = comps != null ? comps.get(DataComponents.CUSTOM_DATA) : null
    if (cd == null) return ''
    return String(cd.copyTag().getStringOr('pair_id', ''))
  }

  function makePairedBond(bondItem, pairId, pairCode) {
    var stack = new ItemStack(bondItem, 1)
    var tag = new CompoundTag()
    tag.putString('pair_id', pairId)
    tag.putString('pair_code', pairCode)
    if (!writeCustomData(stack, tag)) return null
    if (readPairId(stack) !== pairId) {
      console.error('[tt_dnd] 圣契双匣回读 pair_id 校验失败')
      return null
    }
    return stack
  }

  function giveOrDrop(player, stack) {
    if (!player.getInventory().add(stack)) {
      player.drop(stack, false)
    }
  }

  ItemEvents.rightClicked('tt:warding_bond_box', event => {
    var player = event.getPlayer()
    if (player == null) return
    var level = player.level
    if (level.isClientSide()) return

    var consumable = event.getItem()
    if (consumable == null || consumable.isEmpty()) return
    var cooldowns = player.getCooldowns()
    if (cooldowns.isOnCooldown(consumable)) return

    var bondItem = BuiltInRegistries.ITEM.getValue(Identifier.parse('tt:warding_bond'))
    if (bondItem == null || bondItem === Items.AIR) {
      console.error('[tt_dnd] 找不到物品 tt:warding_bond，无法拆封圣契双匣')
      return
    }

    var pairId = String(UUID.randomUUID().toString())
    var pairCode = pairId.replace(/-/g, '').substring(0, 4).toUpperCase()
    var bondA = null
    var bondB = null

    try {
      bondA = makePairedBond(bondItem, pairId, pairCode)
      bondB = bondA != null ? makePairedBond(bondItem, pairId, pairCode) : null
    } catch (e) {
      console.error('[tt_dnd] 启封圣契双匣异常: ' + e)
      bondA = null
      bondB = null
    }

    if (bondA == null || bondB == null) {
      try {
        player.sendOverlayMessage(Component.literal('启封圣契双匣失败，匣子未消耗（请查看日志）。').withColor(0xFF7B7B))
      } catch (e2) {}
      event.cancel()
      return
    }

    // 确认两件成对项链均已写入并回读通过后，再进入冷却并消耗匣子
    cooldowns['addCooldown(net.minecraft.world.item.ItemStack,int)'](consumable, 5)
    if (!player.isCreative()) {
      consumable.shrink(1)
    }

    giveOrDrop(player, bondA)
    giveOrDrop(player, bondB)

    try {
      level['playSound(net.minecraft.world.entity.Entity,double,double,double,net.minecraft.sounds.SoundEvent,net.minecraft.sounds.SoundSource,float,float)'](
        null, player.getX(), player.getY() + 0.8, player.getZ(),
        unwrapSound(Sounds.AMETHYST_BLOCK_CHIME), SoundSource.PLAYERS, 0.9, 1.25
      )
      level['playSound(net.minecraft.world.entity.Entity,double,double,double,net.minecraft.sounds.SoundEvent,net.minecraft.sounds.SoundSource,float,float)'](
        null, player.getX(), player.getY() + 0.8, player.getZ(),
        unwrapSound(Sounds.CHEST_OPEN), SoundSource.PLAYERS, 0.45, 1.4
      )
    } catch (e) {}

    try {
      level.sendParticles(Particles.END_ROD, player.getX(), player.getY() + 1.1, player.getZ(), 14, 0.35, 0.35, 0.35, 0.04)
    } catch (e) {}

    try {
      player.sendOverlayMessage(Component.literal('已启封圣契双匣 · 契约短码 #' + pairCode).withColor(0xFFE6A0))
    } catch (e) {}

    event.cancel()
  })
})()
