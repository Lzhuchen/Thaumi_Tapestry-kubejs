// 01. 预兆棱骰 — 命名效果定义
(function () {
  CurioScripts.define('tt:portent_die', {
    onTick: function (ctx) {
      if (global.ttDnd) global.ttDnd.tickPortent(ctx)
    }
  })
})()
