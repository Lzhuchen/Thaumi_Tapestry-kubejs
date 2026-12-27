// D&D 主题饰品第二批（tt: 11–20）— 服务端网络包接收（12 浮羽落云披风二段跳）
(function () {
  NetworkEvents.dataReceived('tt:dnd2_double_jump', function (event) {
    var player = event.getPlayer()
    var api = (typeof global !== 'undefined' && global && (global.ttDnd2 || (typeof global.get === 'function' ? global.get('ttDnd2') : null))) || null
    if (api && typeof api.handleDoubleJump === 'function') {
      api.handleDoubleJump(player)
    }
  })
})()
