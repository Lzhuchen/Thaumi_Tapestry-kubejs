// 07. 毒舌羽饰 — 命名效果定义
(function () {
  CurioScripts.define('tt:vicious_mockery_plume', {
    onActivate: function (ctx) {
      if (global.ttDnd) global.ttDnd.activateViciousMockery(ctx)
    }
  })
})()
