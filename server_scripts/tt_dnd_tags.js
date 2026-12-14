// D&D 主题饰品（tt:）— Curios 槽位物品标签（不覆盖现有 data/curios/tags/item/*.json）
(function () {
  ServerEvents.tags('item', event => {
    event.add('curios:charm', 'tt:portent_die')
    event.add('curios:necklace', [
      'tt:warding_bond',
      'tt:concentration_amulet'
    ])
    event.add('curios:head', [
      'tt:hunters_mark_brooch',
      'tt:vicious_mockery_plume'
    ])
    event.add('curios:belt', [
      'tt:bards_lyre',
      'tt:immovable_buckle'
    ])
    event.add('curios:ring', 'tt:wild_magic_ring')
    event.add('curios:bracelet', 'tt:gilded_treasure_bangle')
    event.add('curios:hands', 'tt:bloodrage_fang_gauntlets')
  })
})()
