// 09. 贪嘴的拟态怪手镯（默认伪装为「寻宝金纹镯」）— 命名效果定义
(function () {
  CurioScripts.define('tt:gilded_treasure_bangle', {
    onTick: function (ctx) {
      if (global.ttDnd) global.ttDnd.tickBangle(ctx)
    },
    onActivate: function (ctx) {
      if (global.ttDnd) global.ttDnd.activateBangle(ctx)
    }
  })
})()
