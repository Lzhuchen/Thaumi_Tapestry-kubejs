// 15. 至圣辉印戒 — 命名效果定义
CurioScripts.define('tt:smite_signet', {
  onActivate: function (ctx) {
    var api = (typeof ttDnd2 !== 'undefined' && ttDnd2) || (typeof global !== 'undefined' && global && (global.ttDnd2 || (typeof global.get === 'function' ? global.get('ttDnd2') : null))) || null
    if (api && typeof api.activateSmiteSignet === 'function') {
      api.activateSmiteSignet(ctx)
    } else if (typeof global !== 'undefined' && global && !global._ttDnd2Missing_smite) {
      global._ttDnd2Missing_smite = true
      console.error('[tt_dnd2] 运行时 ttDnd2 未就绪，无法执行 tt:smite_signet.onActivate')
    }
  }
})
