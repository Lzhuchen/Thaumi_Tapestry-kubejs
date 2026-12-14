// 03. 专注护心镜 — 命名效果定义
CurioScripts.define('tt:concentration_amulet', {
  onActivate: function (ctx) {
    var api = (typeof ttDnd !== 'undefined' && ttDnd) || (typeof global !== 'undefined' && global && (global.ttDnd || (typeof global.get === 'function' ? global.get('ttDnd') : null))) || null
    if (api && typeof api.activateConcentration === 'function') {
      api.activateConcentration(ctx)
    } else if (typeof global !== 'undefined' && global && !global._ttDndMissing_conc_onActivate) {
      global._ttDndMissing_conc_onActivate = true
      console.error('[tt_dnd] 运行时 ttDnd 未就绪，无法执行 tt:concentration_amulet.onActivate')
    }
  }
})
