// 19. 万象戏法棱镜 — 命名效果定义
CurioScripts.define('tt:prestidigitation_prism', {
  onActivate: function (ctx) {
    var api = (typeof ttDnd2 !== 'undefined' && ttDnd2) || (typeof global !== 'undefined' && global && (global.ttDnd2 || (typeof global.get === 'function' ? global.get('ttDnd2') : null))) || null
    if (api && typeof api.activatePrismTrick === 'function') {
      api.activatePrismTrick(ctx)
    } else if (typeof global !== 'undefined' && global && !global._ttDnd2Missing_prism) {
      global._ttDnd2Missing_prism = true
      console.error('[tt_dnd2] 运行时 ttDnd2 未就绪，无法执行 tt:prestidigitation_prism.onActivate')
    }
  }
})
