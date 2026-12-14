// 09. 贪嘴的拟态怪手镯（默认伪装为「寻宝金纹镯」）— 命名效果定义
CurioScripts.define('tt:gilded_treasure_bangle', {
  onTick: function (ctx) {
    var api = (typeof ttDnd !== 'undefined' && ttDnd) || (typeof global !== 'undefined' && global && (global.ttDnd || (typeof global.get === 'function' ? global.get('ttDnd') : null))) || null
    if (api && typeof api.tickBangle === 'function') {
      api.tickBangle(ctx)
    } else if (typeof global !== 'undefined' && global && !global._ttDndMissing_bangle_onTick) {
      global._ttDndMissing_bangle_onTick = true
      console.error('[tt_dnd] 运行时 ttDnd 未就绪，无法执行 tt:gilded_treasure_bangle.onTick')
    }
  },
  onActivate: function (ctx) {
    var api = (typeof ttDnd !== 'undefined' && ttDnd) || (typeof global !== 'undefined' && global && (global.ttDnd || (typeof global.get === 'function' ? global.get('ttDnd') : null))) || null
    if (api && typeof api.activateBangle === 'function') {
      api.activateBangle(ctx)
    } else if (typeof global !== 'undefined' && global && !global._ttDndMissing_bangle_onActivate) {
      global._ttDndMissing_bangle_onActivate = true
      console.error('[tt_dnd] 运行时 ttDnd 未就绪，无法执行 tt:gilded_treasure_bangle.onActivate')
    }
  }
})
