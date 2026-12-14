// 02. 圣契双匣（tt:warding_bond_box）— 右键拆封生成 2 件共享独立 pair_id 的圣契同心链
(function () {
  var UUID = Java.loadClass('java.util.UUID')
  var Identifier = Java.loadClass('net.minecraft.resources.Identifier')
  var BuiltInRegistries = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries')
  var Items = Java.loadClass('net.minecraft.world.item.Items')
  var ItemStack = Java.loadClass('net.minecraft.world.item.ItemStack')
  var DataComponents = Java.loadClass('net.minecraft.core.component.DataComponents')
  var CustomData = Java.loadClass('net.minecraft.world.item.component.CustomData')
  var CompoundTag = Java.loadClass('net.minecraft.nbt.CompoundTag')
  var Component = Java.loadClass('net.minecraft.network.chat.Component')
  var Sounds = Java.loadClass('net.minecraft.sounds.SoundEvents')
  var SoundSource = Java.loadClass('net.minecraft.sounds.SoundSource')
  var Particles = Java.loadClass('net.minecraft.core.particles.ParticleTypes')

  function unwrapSound(s) {
    return typeof s.value === 'function' ? s.value() : s
  }

  function makePairedBond(bondItem, pairId, pairCode) {
    var stack = new ItemStack(bondItem, 1)
    var tag = new CompoundTag()
    tag.putString('pair_id', pairId)
    tag.putString('pair_code', pairCode)
    stack.set(DataComponents.CUSTOM_DATA, CustomData.of(tag))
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

    cooldowns['addCooldown(net.minecraft.world.item.ItemStack,int)'](consumable, 5)
    if (!player.isCreative()) {
      consumable.shrink(1)
    }

    giveOrDrop(player, makePairedBond(bondItem, pairId, pairCode))
    giveOrDrop(player, makePairedBond(bondItem, pairId, pairCode))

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
