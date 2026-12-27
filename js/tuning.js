// Everything about how often things happen, in one place.
// While testing is true, Settings offers a "Fast" speed, with its own collection.
// The game always opens at real speed the first time. Set testing to false before handing it over.

const tuning = {
  testing: true,

  real: { first: [10, 10], every: [110, 130], pace: 1, grow: 300, fact: [75, 110], rest: 25 }, // seconds: somebody new about every 2 quiet minutes
  test: { first: [.4, .8], every: [2.6, 3.4], pace: .2, grow: 16, fact: [14, 20], rest: 5 }, // pace shrinks every timeout as well

  // Messages are kept few, short and slow, because he needs time to look, read and think:
  // one card at a time, up for as long as a young child needs to read it, then "rest" seconds of nothing.
  reading: { settle: 3.5, word: .65, least: 8, longest: 19 }, // seconds: find the card, then about 90 words a minute

  most: 100, // on stage at once, twins included

  // chance out of 100 that the next arrival is one of these
  rarity: {
    common: { name: 'Common', chance: 70, about: 'These turn up often.' },
    uncommon: { name: 'Uncommon', chance: 22, about: 'Stay quiet a bit longer for these.' },
    rare: { name: 'Rare', chance: 7, about: 'About 1 in 14. Only one can visit at a time.' },
    legendary: { name: 'Legendary', chance: 1, about: 'About 1 in 100. You need a lot of quiet to see one!' },
    made: { name: 'Made, not found', chance: 0, about: 'These never just turn up. Other characters have to turn into them.' }
  },

  cast: {
    body: { common: ['redcell', 'whitecell', 'platelet', 'germ', 'oxy', 'sugar', 'snot'], uncommon: ['cold', 'acid', 'burp', 'goodbug', 'muscle'], rare: ['antibody', 'bonebuilder', 'memory'], legendary: ['neuron'] },
    lab: { common: ['hydrogen', 'oxygen', 'carbon', 'nitrogen', 'sodium', 'chlorine'], uncommon: ['helium', 'iron', 'neon'], rare: ['gold', 'silver', 'mercury'], legendary: ['diamond'], made: ['water', 'salt', 'fizz'] },
    bugs: { common: ['ant', 'ladybird', 'bee', 'greenfly', 'caterpillar', 'worm', 'woodlouse'], uncommon: ['hopper', 'spider', 'dung', 'firefly'], rare: ['stag', 'mantis', 'dragonfly'], legendary: ['atlas'], made: ['butterfly'] },
    clouds: { common: ['raindrop', 'sunbeam', 'wind', 'cloud', 'snowflake', 'puddle', 'fog'], uncommon: ['thunder', 'lightning', 'hail', 'icicle'], rare: ['frost', 'snowman', 'tornado'], legendary: ['aurora'], made: ['rainbow'] },
    kitchen: { common: ['flour', 'yeast', 'egg', 'butter', 'milk', 'honey', 'lemon'], uncommon: ['oil', 'chilli', 'chocolate', 'ice'], rare: ['onion', 'bicarb', 'mushroom'], legendary: ['popcorn'], made: ['bread'] },
    studio: { common: ['drum', 'guitar', 'bell', 'whistle', 'maraca', 'triangle', 'ear'], uncommon: ['trumpet', 'piano', 'fork', 'echo'], rare: ['whisper', 'owl', 'bat'], legendary: ['whale'], made: ['tune'] }
  }
};
const everyoneIn = scene => Object.values(tuning.cast[scene]).flat();
const rarityOf = id => Object.keys(tuning.rarity).find(r => tuning.cast[crew[id].in][r]?.includes(id));
const walkIns = scene => everyoneIn(scene).filter(id => rarityOf(id) !== 'made');
