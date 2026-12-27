// Cloud Town: little houses on top of the clouds, with a weather station. How backgrounds work: see the top of scenes.js.

const heap = (x, y, s, c) => move(x, y, shape(bumpy(0, 0, 60, 8, .66), c) + shape(bumpy(82, 18, 44, 7, .66), c) + shape(bumpy(-80, 20, 42, 7, .66), c) + shape(bumpy(146, 34, 28, 6, .66), c) + shape(bumpy(-140, 36, 26, 6, .66), c) + slab(-160, 24, 330, 50, c, 24), s);
const cottage = (x, y, s, wall, roof, night) => move(x, y, brickOf(-44, -78, 88, 82, wall, 6, 5) + brickOf(22, -138, 18, 40, '#e9c9b4', 3, 4) + solid('M-60-74Q-30-96 0-134Q30-96 60-74Q0-62-60-74z', roof, 6) + solid('M-14 4V-30Q0-48 14-30V4z', '#9a6b4a', 4) + oval(8, -14, 2.5, 2.5, '#ffe08a') + [-29, 29].map(k => slab(k - 9, -54, 18, 20, night ? '#FFE27A' : '#d5f1fb', 4, 'stroke="#ffffff" stroke-width="4"')).join(''), s);
const balloon = (c, d) => solid('M0-150Q58-146 56-88Q50-44 16-18H-16Q-50-44-56-88Q-58-146 0-150z', c, 5) + shape('M0-148Q26-140 24-88Q20-46 6-20H-6Q-20-46-24-88Q-26-140 0-148z', d) + line('M-14-18L-10 6M14-18L10 6', '#7a5a3a', 3) + brickOf(-14, 4, 28, 20, '#c98f5a', 5, 4);
// a cloud with something falling out of it
const shower = (x, y, s, c, drops) => [...some(6, i => moving('fall', x + (i - 2.5) * 24 * s, y + 24 * s, drops(i), 2.4 + (i % 3) * .5, i * .9)), moving('breathe', x, y, cloudy(0, 0, s).replaceAll('"#fff"', `"${c}"`), 7)];

Object.assign(scenes, {
  clouds: {
    name: 'Cloud Town', about: 'Rain, wind, snow and rainbows', face: 'raindrop', passer: 'kite', hole: null,
    spots: [{ x: 500, y: 490, pose: 'look' }, { x: 1110, y: 500, pose: 'sit' }, { x: 800, y: 470, pose: 'scope' }, { x: 640, y: 660, pose: 'sleep' }],
    front: () => [[20, 904, 1], [190, 926, .7], [1420, 926, .7], [1586, 904, 1]].map(([x, y, s]) => heap(x, y, s, '#ffffff')).join(''),
    draw: night => [
      `<defs>${(night ? grad('high', '#0B1440', '#24387E', '#5A74B8') : grad('high', '#5aa9ee', '#a4dcfa', '#fdf1dc')) + grad('deck', '#cfe5f6', '#e2f0fb') + glow('beams', night ? '#FFF4C8' : '#fff3b0')}</defs>` + fillAll('high') + `<circle cx="1010" cy="96" r="${night ? 210 : 330}" fill="url(#beams)" opacity="${night ? .5 : 1}"/>` + (night ? stars(80, 0, 1600, 0, 280) : ''),
      ...(night ? [moving('still', 1010, 96, moonArt(44), 1), ...some(8, i => moving('twinkle', 90 + i * 200 + wob(i, 41) * 90, 24 + wob(i, 42) * 150, star(0, 0, 8, '#FFFBEA'), 5, i * 1.1))]
        : [moving('spin', 1010, 96, many(12, i => move(0, 0, shape('M-9-60L0-92L9-60z', '#ffe98f'), 1, i * 30)) + oval(0, 0, 48, 48, '#ffe066') + oval(-6, -6, 38, 38, '#fff0a0'), 90)]),
      ...[[250, 66, .7], [820, 52, .5], [1330, 150, .6], [40, 180, .55]].map((c, i) => moving('hover', c[0], c[1], cloudy(0, 0, c[2]), 42 + i * 9, i * 14)),
      ...[[660, 210, .72, '#ff7d8f', '#ffd0d6'], [1190, 176, .52, '#ffc53d', '#fff0b0'], [150, 240, .6, '#7f8df0', '#d3d9ff']].map((b, i) => moving('float2', b[0], b[1], move(0, 0, balloon(b[3], b[4]), b[2]), 11 + i * 3, i * 4)),
      // cloud banks far away
      [[80, 300, 1.2], [420, 312, 1], [760, 306, 1.1], [1120, 312, 1], [1480, 298, 1.25]].map(c => heap(c[0], c[1], c[2], '#d5e9f8')).join('') + slab(0, 330, 1600, 80, '#d5e9f8'),
      ...shower(450, 150, .8, '#a9b8cf', () => solid('M0-9Q6 0 5 4A5 5 0 0 1-5 4Q-6 0 0-9z', '#5fb4f0', 2)),
      ...shower(850, 176, .66, '#c3d0e2', i => many(3, k => line('M0-6V6', '#ffffff', 2.500).replace('<path', `<path transform="rotate(${k * 60 + i * 9})"`))),
      // the town
      cottage(300, 372, .84, '#ffe3c0', '#ef7f6d', night) + cottage(560, 366, .7, '#d9e8ff', '#6f8fe6', night) + cottage(940, 366, .74, '#ffd9e6', '#b57fd6', night) + cottage(1340, 372, .86, '#e2f5d3', '#4fae8b', night) + cottage(100, 376, .7, '#fff0c9', '#f0a53d', night) + cottage(1530, 374, .72, '#ffe3c0', '#6f8fe6', night) +
      // the weather station: a white box on legs, a rain gauge and a thermometer
      move(716, 372, line('M-22 4L-18-36M22 4L18-36', '#a9875c', 6) + brickOf(-28, -84, 56, 48, '#ffffff', 4, 4) + many(4, i => slab(-20, -76 + i * 10, 40, 4, '#c5d3e2', 2)) + solid('M-36-82L0-102L36-82z', '#ef7f6d', 4)) + move(786, 372, slab(-9, -52, 18, 54, '#effcff', 6, 'stroke="#7fa3bf" stroke-width="3"') + slab(-6, -22, 12, 21, '#5fb4f0', 4) + many(4, i => line(`M2 ${-44 + i * 10}h5`, '#7fa3bf', 2))) +
      line('M1092 376V214', '#a9875c', 8) + line('M432 376V226', '#a9875c', 7) + slab(1210, 270, 14, 108, '#c5d3e2', 5),
      // things the wind moves: a windsock, a weather vane and a wind turbine
      moving('sway', 1094, 224, many(4, i => solid(`M${i * 25}-${17 - i * 3}H${(i + 1) * 25}V${14 - i * 3}H${i * 25}z`, i % 2 ? '#ffffff' : '#ff7d5c', 3)), 3),
      moving('vane', 432, 224, line('M-36 0H36', '#56627a', 5) + shape('M36-11L56 0L36 11z', '#56627a') + shape('M-36-12H-22L-30 0L-22 12H-36z', '#56627a') + orb(0, 0, 7, 7, '#ffd23e', 3), 9),
      moving('spin', 1217, 268, many(3, i => move(0, 0, solid('M-6 0Q-12-40 0-84Q12-40 6 0z', '#ffffff', 3), 1, i * 120)) + orb(0, 0, 9, 9, '#c5d3e2', 3), 14),
      // near clouds, then the soft floor
      [[10, 396, .9], [214, 400, .6], [430, 400, .7], [650, 404, .55], [860, 402, .6], [1070, 402, .66], [1240, 402, .6], [1440, 398, .7], [1600, 396, .9]].map(c => heap(c[0], c[1], c[2], '#eef7fd')).join('') + `<path fill="url(#deck)" d="M0 ${HORIZON + 6}h1600v500H0z"/>` + many(24, i => oval(i * 70, HORIZON + 10, 52, 13, '#eef7fd')) +
      scatter(34, 47, i => shape('M-60 0Q-52-16-34-10Q-22-26 0-16Q20-28 34-10Q54-14 60 0z', i % 2 ? '#eef7fd' : '#bfdaf0', `opacity="${i % 2 ? .9 : .5}"`)) +
      // a frozen pond with a snowy edge
      oval(800, 690, 330, 104, '#f7fcff') + oval(800, 688, 304, 90, '#b5dcf4') + line('M620 680q60-22 120-14M880 720q50 6 110-14M700 716l40-6', '#e3f4fd', 6),
      ...(night ? some(12, i => moving('float', 80 + i * 126, 250 + wob(i, 44) * 170, glint(3.5, '#FFF3B8'), 8 + i % 5, i * 2.3)) : [...some(3, i => moving('wander', [380, 900, 1290][i], [110, 250, 90][i], line('M-22-8Q-10-18 0 0Q10-18 22-8', '#ffffff', 5), 24 + i * 6, i * 8)), ...some(4, i => moving('across', -80, 130 + wob(i, 45) * 200, solid('M0 0Q14-14 30-6Q22 10 0 0z', ['#ffb35c', '#ff8f7a', '#a9d86a'][i % 3], 2), 56 + i * 9, i * 17))])
    ]
  }
});
