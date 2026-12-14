// 01. 预兆棱骰 — 命名效果定义
CurioScripts.define('tt:portent_die', {
  onTick: function (ctx) {
    var api = (typeof ttDnd !== 'undefined' && ttDnd) || (typeof global !== 'undefined' && global && (global.ttDnd || (typeof global.get === 'function' ? global.get('ttDnd') : null))) || null
    if (api && typeof api.tickPortent === 'function') {
      api.tickPortent(ctx)
    } else if (typeof global !== 'undefined' && global && !global._ttDndMissing_portent_onTick) {
      global._ttDndMissing_portent_onTick = true
      console.error('[tt_dnd] 运行时 ttDnd 未就绪，无法执行 tt:portent_die.onTick')
    }
  }
})
