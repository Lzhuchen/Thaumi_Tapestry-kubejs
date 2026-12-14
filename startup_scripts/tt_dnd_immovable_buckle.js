// 08. 拟态不动扣 — 命名效果定义
CurioScripts.define('tt:immovable_buckle', {
  onActivate: function (ctx) {
    var api = (typeof ttDnd !== 'undefined' && ttDnd) || (typeof global !== 'undefined' && global && (global.ttDnd || (typeof global.get === 'function' ? global.get('ttDnd') : null))) || null
    if (api && typeof api.activateImmovableBuckle === 'function') {
      api.activateImmovableBuckle(ctx)
    } else if (typeof global !== 'undefined' && global && !global._ttDndMissing_buckle_onActivate) {
      global._ttDndMissing_buckle_onActivate = true
      console.error('[tt_dnd] 运行时 ttDnd 未就绪，无法执行 tt:immovable_buckle.onActivate')
    }
  }
})
