// 10. 血怒獠牙护手 — 命名效果定义
(function () {
  CurioScripts.define('tt:bloodrage_fang_gauntlets', {
    onActivate: function (ctx) {
      if (global.ttDnd) global.ttDnd.activateBloodrage(ctx)
    }
  })
})()
