// 20. 辨识单片镜 — 命名效果定义
CurioScripts.define('tt:identify_monocle', {
  onTick: function (ctx) {
    var api = (typeof ttDnd2 !== 'undefined' && ttDnd2) || (typeof global !== 'undefined' && global && (global.ttDnd2 || (typeof global.get === 'function' ? global.get('ttDnd2') : null))) || null
    if (api && typeof api.tickMonocle === 'function') {
      api.tickMonocle(ctx)
    }
  },
  onActivate: function (ctx) {
    var api = (typeof ttDnd2 !== 'undefined' && ttDnd2) || (typeof global !== 'undefined' && global && (global.ttDnd2 || (typeof global.get === 'function' ? global.get('ttDnd2') : null))) || null
    if (api && typeof api.activateIdentifyMonocle === 'function') {
      api.activateIdentifyMonocle(ctx)
    } else if (typeof global !== 'undefined' && global && !global._ttDnd2Missing_monocle) {
      global._ttDnd2Missing_monocle = true
      console.error('[tt_dnd2] 运行时 ttDnd2 未就绪，无法执行 tt:identify_monocle.onActivate')
    }
  }
})
