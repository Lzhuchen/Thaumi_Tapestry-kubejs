// 06. 狂野魔潮戒 — 命名效果定义
CurioScripts.define('tt:wild_magic_ring', {
  onActivate: function (ctx) {
    var api = (typeof ttDnd !== 'undefined' && ttDnd) || (typeof global !== 'undefined' && global && (global.ttDnd || (typeof global.get === 'function' ? global.get('ttDnd') : null))) || null
    if (api && typeof api.activateWildMagicRing === 'function') {
      api.activateWildMagicRing(ctx)
    } else if (typeof global !== 'undefined' && global && !global._ttDndMissing_ring_onActivate) {
      global._ttDndMissing_ring_onActivate = true
      console.error('[tt_dnd] 运行时 ttDnd 未就绪，无法执行 tt:wild_magic_ring.onActivate')
    }
  }
})
