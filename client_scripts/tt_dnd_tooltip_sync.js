// D&D 主题饰品（tt:）— 客户端状态同步（仅用于 dynamicTooltip / slotBadge / slotBar 展示）
(function () {
  NetworkEvents.dataReceived('tt:dnd_sync', event => {
    if (typeof global.ttDndSetClientState === 'function') {
      global.ttDndSetClientState(event.getData(), event.getPlayer())
    }
  })

  ClientEvents.loggedOut(() => {
    if (typeof global.ttDndSetClientState === 'function') {
      global.ttDndSetClientState(null, null)
    }
  })
})()
