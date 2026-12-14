// 06. 狂野魔潮戒 — 命名效果定义
(function () {
  CurioScripts.define('tt:wild_magic_ring', {
    onActivate: function (ctx) {
      if (global.ttDnd) global.ttDnd.activateWildMagicRing(ctx)
    }
  })
})()
