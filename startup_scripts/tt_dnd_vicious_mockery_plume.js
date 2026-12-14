// 07. 毒舌羽饰 — 命名效果定义
CurioScripts.define('tt:vicious_mockery_plume', {
  onActivate: function (ctx) {
    var api = (typeof ttDnd !== 'undefined' && ttDnd) || (typeof global !== 'undefined' && global && (global.ttDnd || (typeof global.get === 'function' ? global.get('ttDnd') : null))) || null
    if (api && typeof api.activateViciousMockery === 'function') {
      api.activateViciousMockery(ctx)
    } else if (typeof global !== 'undefined' && global && !global._ttDndMissing_plume_onActivate) {
      global._ttDndMissing_plume_onActivate = true
      console.error('[tt_dnd] 运行时 ttDnd 未就绪，无法执行 tt:vicious_mockery_plume.onActivate')
    }
  }
})
