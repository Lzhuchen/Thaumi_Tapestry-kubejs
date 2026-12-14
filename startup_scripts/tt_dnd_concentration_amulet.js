// 03. 专注护心镜 — 命名效果定义
(function () {
  CurioScripts.define('tt:concentration_amulet', {
    onActivate: function (ctx) {
      if (global.ttDnd) global.ttDnd.activateConcentration(ctx)
    }
  })
})()
