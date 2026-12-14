// 05. 吟游之琴 — 命名效果定义
(function () {
  CurioScripts.define('tt:bards_lyre', {
    onActivate: function (ctx) {
      if (global.ttDnd) global.ttDnd.activateBardsLyre(ctx)
    },
    onTick: function (ctx) {
      if (global.ttDnd) global.ttDnd.tickBardsLyre(ctx)
    }
  })
})()
