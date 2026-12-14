// 05. 吟游之琴 — 命名效果定义
CurioScripts.define('tt:bards_lyre', {
  onActivate: function (ctx) {
    var api = (typeof ttDnd !== 'undefined' && ttDnd) || (typeof global !== 'undefined' && global && (global.ttDnd || (typeof global.get === 'function' ? global.get('ttDnd') : null))) || null
    if (api && typeof api.activateBardsLyre === 'function') {
      api.activateBardsLyre(ctx)
    } else if (typeof global !== 'undefined' && global && !global._ttDndMissing_bards_lyre_onActivate) {
      global._ttDndMissing_bards_lyre_onActivate = true
      console.error('[tt_dnd] 运行时 ttDnd 未就绪，无法执行 tt:bards_lyre.onActivate')
    }
  },
  onTick: function (ctx) {
    var api = (typeof ttDnd !== 'undefined' && ttDnd) || (typeof global !== 'undefined' && global && (global.ttDnd || (typeof global.get === 'function' ? global.get('ttDnd') : null))) || null
    if (api && typeof api.tickBardsLyre === 'function') {
      api.tickBardsLyre(ctx)
    } else if (typeof global !== 'undefined' && global && !global._ttDndMissing_bards_lyre_onTick) {
      global._ttDndMissing_bards_lyre_onTick = true
      console.error('[tt_dnd] 运行时 ttDnd 未就绪，无法执行 tt:bards_lyre.onTick')
    }
  }
})
