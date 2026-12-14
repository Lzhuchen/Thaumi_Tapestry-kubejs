// 04. 猎印徽记 — 命名效果定义
(function () {
  CurioScripts.define('tt:hunters_mark_brooch', {
    onActivate: function (ctx) {
      if (global.ttDnd) global.ttDnd.activateHuntersMark(ctx)
    }
  })
})()
