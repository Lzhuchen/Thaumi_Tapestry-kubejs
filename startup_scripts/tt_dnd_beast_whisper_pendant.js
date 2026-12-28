// 18. 兽语林哨坠 — 命名效果定义
CurioScripts.define('tt:beast_whisper_pendant', {
  onTick: function (ctx) {
    var api = (typeof ttDnd2 !== 'undefined' && ttDnd2) || (typeof global !== 'undefined' && global && (global.ttDnd2 || (typeof global.get === 'function' ? global.get('ttDnd2') : null))) || null
    if (api && typeof api.tickWhisper === 'function') {
      api.tickWhisper(ctx)
    }
  },
  onActivate: function (ctx) {
    var api = (typeof ttDnd2 !== 'undefined' && ttDnd2) || (typeof global !== 'undefined' && global && (global.ttDnd2 || (typeof global.get === 'function' ? global.get('ttDnd2') : null))) || null
    if (api && typeof api.activateBeastWhisper === 'function') {
      api.activateBeastWhisper(ctx)
    } else if (typeof global !== 'undefined' && global && !global._ttDnd2Missing_whisper) {
      global._ttDnd2Missing_whisper = true
      console.error('[tt_dnd2] 运行时 ttDnd2 未就绪，无法执行 tt:beast_whisper_pendant.onActivate')
    }
  }
})
