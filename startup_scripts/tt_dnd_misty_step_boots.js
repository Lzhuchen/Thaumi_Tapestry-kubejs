// 14. 迷踪步靴 — 命名效果定义
CurioScripts.define('tt:misty_step_boots', {
  onActivate: function (ctx) {
    var api = (typeof ttDnd2 !== 'undefined' && ttDnd2) || (typeof global !== 'undefined' && global && (global.ttDnd2 || (typeof global.get === 'function' ? global.get('ttDnd2') : null))) || null
    if (api && typeof api.activateMistyStep === 'function') {
      api.activateMistyStep(ctx)
    } else if (typeof global !== 'undefined' && global && !global._ttDnd2Missing_misty) {
      global._ttDnd2Missing_misty = true
      console.error('[tt_dnd2] 运行时 ttDnd2 未就绪，无法执行 tt:misty_step_boots.onActivate')
    }
  }
})
