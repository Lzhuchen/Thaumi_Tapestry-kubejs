// 秘术织锦 — 飞行药水 Tooltip 时长修正（客户端直接替换原版药水时长显示 + 自定义 NBT 兜底提示）
// 对应 server_scripts/tt_flight_potion_cap.js，覆盖普通/喷溅/滞留/药箭及 JEI/EMI 展示，无需反射。
(function () {
  var POTION_DURATION_OVERRIDES = {
    'apothic_attributes:flying': { oldTicks: 9600, newTicks: 3600 },             // 08:00 -> 03:00
    'apothic_attributes:long_flying': { oldTicks: 18000, newTicks: 6000 },       // 15:00 -> 05:00
    'apothic_attributes:extra_long_flying': { oldTicks: 36000, newTicks: 9600 }, // 30:00 -> 08:00
    'astral_dimension:flight_potion': { oldTicks: 8000, newTicks: 7200 }         // 06:40 -> 06:00
  }

  var EFFECT_CAPS = {
    'apothic_attributes:flying': { ticks: 9600, label: '08:00' },
    'astral_dimension:flight': { ticks: 7200, label: '06:00' }
  }

  var $EventPriority = Java.loadClass('net.neoforged.bus.api.EventPriority')
  var $BuiltInRegistries = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries')
  var $DataComponents = Java.loadClass('net.minecraft.core.component.DataComponents')
  var $Component = Java.loadClass('net.minecraft.network.chat.Component')
  var $ItemTooltipEvent = Java.loadClass('net.neoforged.neoforge.event.entity.player.ItemTooltipEvent')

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

  function potionIdOf(contents) {
    if (contents == null) return ''
    try {
      var optPotion = contents.potion()
      if (optPotion != null && optPotion.isPresent()) {
        var holder = optPotion.get()
        if (holder != null) {
          var optKey = holder.unwrapKey()
          if (optKey != null && optKey.isPresent()) {
            return String(optKey.get().identifier())
          }
        }
      }
    } catch (e) { }
    return ''
  }

  function scaleForStack(stack) {
    try {
      var key = $BuiltInRegistries.ITEM.getKey(stack.getItem())
      if (key != null) {
        var id = String(key)
        if (id === 'minecraft:lingering_potion') return 0.25
        if (id === 'minecraft:tipped_arrow') return 0.125
      }
    } catch (e) { }
    return 1.0
  }

  function formatDuration(ticks, padMinute) {
    var totalSec = Math.floor(ticks / 20)
    var m = Math.floor(totalSec / 60)
    var s = totalSec % 60
    var mStr = (padMinute && m < 10) ? ('0' + m) : ('' + m)
    var sStr = s < 10 ? ('0' + s) : ('' + s)
    return mStr + ':' + sStr
  }

  function replaceDurationToken(text, oldTicks, newTicks) {
    var oldPadded = formatDuration(oldTicks, true)
    var oldPlain = formatDuration(oldTicks, false)
    var newPadded = formatDuration(newTicks, true)

    var candidates = [
      { from: '(' + oldPadded + ')', to: '(' + newPadded + ')' },
      { from: '（' + oldPadded + '）', to: '（' + newPadded + '）' }
    ]
    if (oldPlain !== oldPadded) {
      candidates.push({ from: '(' + oldPlain + ')', to: '(' + newPadded + ')' })
      candidates.push({ from: '（' + oldPlain + '）', to: '（' + newPadded + '）' })
    }

    var i
    var c
    for (i = 0; i < candidates.length; i++) {
      c = candidates[i]
      if (text.indexOf(c.from) >= 0) {
        return text.replace(c.from, c.to)
      }
    }
    return null
  }

  function isCreativeFlightAttrLine(text) {
    return text.indexOf('创造模式飞行') >= 0 ||
      text.indexOf('Creative Flight') >= 0 ||
      text.indexOf('creative_flight') >= 0
  }

  function isWhenAppliedHeader(text) {
    var trimmed = text.trim()
    return trimmed === '当生效后：' ||
      trimmed === '当生效后:' ||
      trimmed === '当饮用后：' ||
      trimmed === 'When Applied:'
  }

  function stripCreativeFlightLines(tooltip) {
    var removedIdx = -1
    var i
    var line
    var text
    for (i = tooltip.size() - 1; i >= 0; i--) {
      line = tooltip.get(i)
      if (line == null) continue
      text = String(line.getString())
      if (isCreativeFlightAttrLine(text)) {
        tooltip.remove(i)
        removedIdx = i
      }
    }
    if (removedIdx < 0) return

    // 若「当生效后：」下方已无其他属性加成行，一并清理标题行及其前一个空行
    for (i = tooltip.size() - 1; i >= 0; i--) {
      if (i >= tooltip.size()) continue
      line = tooltip.get(i)
      if (line == null) continue
      text = String(line.getString())
      if (!isWhenAppliedHeader(text)) continue
      var nextIsEmptyOrMod = false
      if (i + 1 >= tooltip.size()) {
        nextIsEmptyOrMod = true
      } else {
        var nextText = String(tooltip.get(i + 1).getString()).trim()
        // 移除后的属性行紧跟空行或模组名行（无 + / - / 启用 等属性前缀）
        if (nextText === '' || (
          nextText.indexOf('+') !== 0 &&
          nextText.indexOf('-') !== 0 &&
          nextText.indexOf('启用') !== 0 &&
          nextText.indexOf('Enables') !== 0 &&
          nextText.indexOf('禁用') !== 0
        )) {
          nextIsEmptyOrMod = true
        }
      }
      if (nextIsEmptyOrMod) {
        tooltip.remove(i)
        if (i - 1 >= 0 && i - 1 < tooltip.size() && String(tooltip.get(i - 1).getString()).trim() === '') {
          tooltip.remove(i - 1)
          i--
        }
      }
    }
  }

  NativeEvents.onEvent($EventPriority.LOW, $ItemTooltipEvent, function (event) {
    var stack = event.getItemStack()
    if (stack == null) return
    try { if (stack.isEmpty()) return } catch (e) { return }

    var contents = null
    try { contents = stack.get($DataComponents.POTION_CONTENTS) } catch (e2) { return }
    if (contents == null) return

    var tooltip = event.getToolTip()
    if (tooltip == null) return

    // 1. 注册表飞行药水：直接改写原版时长文本（保留原样式/颜色）并去掉创造飞行属性行
    var pid = potionIdOf(contents)
    var override = POTION_DURATION_OVERRIDES[pid]
    var shouldStripCreative = (
      pid === 'apothic_attributes:flying' ||
      pid === 'apothic_attributes:long_flying' ||
      pid === 'apothic_attributes:extra_long_flying'
    )
    if (override !== undefined) {
      var scale = scaleForStack(stack)
      var oldTicks = Math.floor(override.oldTicks * scale)
      var newTicks = Math.floor(override.newTicks * scale)
      var ti
      var line
      var text
      var replaced
      for (ti = 0; ti < tooltip.size(); ti++) {
        line = tooltip.get(ti)
        if (line == null) continue
        text = String(line.getString())
        replaced = replaceDurationToken(text, oldTicks, newTicks)
        if (replaced !== null) {
          tooltip.set(ti, $Component.literal(replaced).setStyle(line.getStyle()))
          break
        }
      }
    }

    // 2. 自定义 NBT 飞行效果兜底提示 + 创造飞行替换提示检查
    var custom = null
    try { custom = contents.customEffects() } catch (e3) { custom = null }
    if (custom != null && !custom.isEmpty()) {
      var i
      var inst
      var eid
      var capInfo
      var warnedCap = false
      for (i = 0; i < custom.size(); i++) {
        inst = custom.get(i)
        if (inst == null) continue
        eid = effectIdOf(inst)
        if (eid === 'apothic_attributes:flying') shouldStripCreative = true
        if (warnedCap) continue
        capInfo = EFFECT_CAPS[eid]
        if (!capInfo) continue
        try {
          if (!Boolean(inst.isInfiniteDuration()) && Number(inst.getDuration()) > capInfo.ticks) {
            tooltip.add($Component.literal('§e[时长上限] 飞行效果最多持续 ' + capInfo.label))
            warnedCap = true
          }
        } catch (e4) { }
      }
    }

    if (shouldStripCreative) {
      stripCreativeFlightLines(tooltip)
    }
  })
})()
