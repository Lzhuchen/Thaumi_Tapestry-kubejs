// 10. 血怒獠牙护手 — 命名效果定义
CurioScripts.define('tt:bloodrage_fang_gauntlets', {
  onActivate: function (ctx) {
    var api = (typeof ttDnd !== 'undefined' && ttDnd) || (typeof global !== 'undefined' && global && (global.ttDnd || (typeof global.get === 'function' ? global.get('ttDnd') : null))) || null
    if (api && typeof api.activateBloodrage === 'function') {
      api.activateBloodrage(ctx)
    } else if (typeof global !== 'undefined' && global && !global._ttDndMissing_bloodrage_onActivate) {
      global._ttDndMissing_bloodrage_onActivate = true
      console.error('[tt_dnd] 运行时 ttDnd 未就绪，无法执行 tt:bloodrage_fang_gauntlets.onActivate')
    }
  }
})
