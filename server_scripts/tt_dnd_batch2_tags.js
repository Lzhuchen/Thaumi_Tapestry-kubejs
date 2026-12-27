// D&D 主题饰品第二批（tt: 11–20）— Curios 槽位物品标签
(function () {
  ServerEvents.tags('item', function (event) {
    event.add('curios:back', [
      'tt:displacer_cloak',
      'tt:feather_fall_cape'
    ])
    event.add('curios:feet', [
      'tt:spider_climb_boots',
      'tt:misty_step_boots'
    ])
    event.add('curios:ring', 'tt:smite_signet')
    event.add('curios:bracelet', 'tt:berserker_bracers')
    event.add('curios:hands', 'tt:ogre_power_gauntlets')
    event.add('curios:necklace', 'tt:beast_whisper_pendant')
    event.add('curios:charm', 'tt:prestidigitation_prism')
    event.add('curios:head', 'tt:identify_monocle')
  })
})()
