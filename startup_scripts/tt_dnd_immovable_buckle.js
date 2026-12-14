// 08. 拟态不动扣 — 命名效果定义
(function () {
  CurioScripts.define('tt:immovable_buckle', {
    onActivate: function (ctx) {
      if (global.ttDnd) global.ttDnd.activateImmovableBuckle(ctx)
    }
  })
})()
