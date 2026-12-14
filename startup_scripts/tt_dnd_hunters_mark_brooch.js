// 04. 猎印徽记 — 命名效果定义
CurioScripts.define('tt:hunters_mark_brooch', {
  onActivate: function (ctx) {
    var api = (typeof ttDnd !== 'undefined' && ttDnd) || (typeof global !== 'undefined' && global && (global.ttDnd || (typeof global.get === 'function' ? global.get('ttDnd') : null))) || null
    if (api && typeof api.activateHuntersMark === 'function') {
      api.activateHuntersMark(ctx)
    } else if (typeof global !== 'undefined' && global && !global._ttDndMissing_mark_onActivate) {
      global._ttDndMissing_mark_onActivate = true
      console.error('[tt_dnd] 运行时 ttDnd 未就绪，无法执行 tt:hunters_mark_brooch.onActivate')
    }
  }
})
