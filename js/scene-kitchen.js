// Magic Kitchen: an old-fashioned kitchen with bread in the oven and soup on the hob.

const potOf = (x, y, w, h, c) => brickOf(x - w / 2, y - h, w, h, c, 8, 5) + slab(x - w / 2 - 6, y - h - 4, w + 12, 9, tone(c, .25), 4, rim(c, 3)) + line(`M${x - w / 2 - 4} ${y - h * .6}h-13M${x + w / 2 + 4} ${y - h * .6}h13`, tone(c, -.35), 7);
const ladle = (kind, c) => line('M0 0V56', '#8b6a4c', 6) + (kind === 0 ? solid('M-22 56H22Q24 86 0 88Q-24 86-22 56z', c, 4) : kind === 1 ? oval(0, 84, 30, 30, c, rim(c, 5)) + oval(0, 84, 20, 20, tone(c, .22)) : brickOf(-14, 54, 28, 42, c, 6, 4) + line('M-5 62v26M5 62v26', tone(c, -.35), 4));

Object.assign(scenes, {
  kitchen: {
    name: 'Magic Kitchen', about: 'Popping, melting and fizzing food', face: 'egg', passer: 'orange', hole: null,
    spots: [{ x: 500, y: 490, pose: 'warm' }, { x: 1110, y: 500, pose: 'look' }, { x: 800, y: 480, pose: 'eat' }, { x: 640, y: 660, pose: 'sit' }],
    front: () => [[34, '#ff6b5e'], [88, '#ffc53d'], [1512, '#8bc94f'], [1566, '#ff6b5e']].map(([x, c], i) => orb(x, 884 - (i % 2) * 8, 30, 28, c, 5) + gloss(x - 10, 868 - (i % 2) * 8, 8, 5) + line(`M${x} ${858 - (i % 2) * 8}q2-10 10-14`, '#5f8f3a', 5)).join(''),
    draw: night => [
      `<defs>${grad('plaster', '#f7b267', '#fbcf92', '#fde7c2') + grad('kfloor', '#fbeedd', '#fff8ee') + glow('klamp', '#fff6d8') + (night ? grad('yard', '#0E1A4A', '#3A4F96') : grad('yard', '#79ccf4', '#dcf5fb'))}</defs>` + fillAll('plaster') + `<circle cx="800" cy="150" r="460" fill="url(#klamp)" opacity=".7"/>` +
      many(3, r => many(28, i => slab(i * 60 - (r % 2) * 30, 232 + r * 34, 56, 30, (i * 5 + r * 3) % 7 === 0 ? '#ffc27a' : '#fff3df', 5))).replaceAll('/>', ' opacity=".8"/>') +
      // the window, with the garden outside
      slab(700, 40, 210, 176, 'url(#yard)', 16) + (night ? stars(16, 712, 898, 50, 150) + move(858, 84, moonArt(20)) : oval(862, 84, 20, 20, '#ffe98a')),
      moving('hover', 780, 100, cloudy(0, 0, .4), 26),
      shape('M700 216V168Q740 146 790 168Q850 146 910 172V216z', '#7cc77f') + `<path fill="none" stroke="#fffaf0" stroke-width="11" d="M805 42v174M702 122h206"/><rect x="696" y="36" width="218" height="184" rx="18" fill="none" stroke="#c9793a" stroke-width="13"/>` + slab(684, 216, 242, 13, '#a85f2c', 5) +
      solid('M690 36Q760 44 744 118Q716 126 700 110z', '#ff8b7a', 4) + solid('M920 36Q850 44 866 118Q894 126 910 110z', '#ff8b7a', 4) + slab(676, 26, 258, 12, '#a85f2c', 6) +
      [[728, '#ff7f9f'], [772, '#ffd23e'], [848, '#8bc94f']].map(([x, c]) => move(x, 216, solid('M-13-24H13L9 0H-9z', '#e8825a', 3) + many(5, i => move(0, -24, oval(0, -12, 5, 13, i % 2 ? '#4fae55' : '#6cc96a'), 1, i * 34 - 68)) + orb(0, -40, 7, 7, c, 2))).join('') +
      // shelves: jars of beans, pasta and rice on the left, plates and mugs on the right
      [[420, 96], [420, 196]].map(([x, y], r) => brickOf(x, y, 226, 11, '#c9793a', 3, 3) + many(5, i => { const h = 44 + wob(i + r * 5, 61) * 22; return jar(x + 12 + i * 43, y - 2 - h, 32, h, ['#e8564e', '#ffd98a', '#8bc94f', '#a5673a', '#ffb35c', '#fff0c9', '#c98d62', '#ff9f38', '#f7e3b0', '#7a9c3a'][i + r * 5], .55 + wob(i, 62 + r) * .3); })).join('') +
      brickOf(966, 196, 220, 11, '#c9793a', 3, 3) + many(3, i => orb(996 + i * 46, 172, 21, 21, ['#8fc9ee', '#ffb3c4', '#ffe08a'][i], 4) + oval(996 + i * 46, 172, 12, 12, '#ffffff', 'opacity=".55"')) + [1132, 1166].map((x, i) => brickOf(x - 13, 170, 25, 25, ['#5ab5a5', '#ef7f6d'][i], 5, 4) + line(`M${x + 14} 177q10 6 0 13`, ['#3a8a7c', '#b85545'][i], 4)).join('') +
      // a rail for the pans, and a cooker hood
      line('M968 60H1186', '#8a5a34', 8) + solid('M1236 0H1424L1468 118H1192z', '#d96f52', 6) + slab(1186, 112, 288, 20, '#b9543a', 6) + line('M236 246V330', '#c9793a', 1) +
      // a fridge with magnets and a drawing
      brickOf(70, 62, 170, 320, '#8fd3c8', 20, 7) + line('M74 178H236', '#4f988c', 5) + slab(212, 96, 9, 54, '#f1fbf9', 5) + slab(212, 200, 9, 74, '#f1fbf9', 5) + slab(98, 206, 76, 58, '#fffdf5', 4) + oval(120, 228, 9, 9, '#ffc53d') + shape('M100 262Q134 226 172 262z', '#8bc94f') + star(104, 100, 10, '#ff6b5e') + orb(130, 108, 7, 7, '#ffd23e', 2) + orb(156, 98, 7, 7, '#8fa3f0', 2),
      ...[[1000, 0, '#8b9ab3'], [1056, 1, '#5b6780'], [1114, 2, '#c3ccd9'], [1160, 0, '#e0a562']].map((p, i) => moving('sway', p[0], 60, ladle(p[1], p[2]), 5 + i, i * 1.3)),
      // a clock whose hands really go round
      orb(590, 34, 1, 1, '#c9793a', 1) + orb(330, 120, 48, 48, '#ffffff', 9) + many(12, i => move(330, 120, line('M0-38V-33', '#8a5a34', 4), 1, i * 30)),
      moving('minute', 330, 120, line('M0 4V-31', '#5a3a28', 5), 60), moving("minute", 330, 120, line("M0 4V-20", "#d9583a", 6), 720, 60), oval(330, 120, 5, 5, '#5a3a28'),
      // the worktop, with a mixing bowl, eggs, a rolling pin and a tray of bread
      slab(0, 334, 1600, 20, '#fff6e6') + slab(0, 352, 1600, 6, '#dcb98c') + slab(0, 358, 1600, 46, '#b8653a') + many(14, i => slab(14 + i * 116, 366, 92, 28, i % 2 ? '#cf7d4a' : '#c87342', 6) + slab(46 + i * 116, 376, 28, 5, '#ffe3b0', 2)) +
      move(560, 334, solid('M-56-52H56Q52 0 22 0H-22Q-52 0-56-52z', '#6fb3e6', 5) + oval(0, -52, 56, 11, '#fff3d6', 'stroke="#3f6b8f" stroke-width="4"') + line('M20-56L58-112', '#a5673a', 9)) + move(672, 334, brickOf(-34, -12, 68, 12, '#c98f5a', 4, 3) + [-20, 2, 23].map(x => oval(x, -20, 10, 13, '#fff3df', 'stroke="#c9ab80" stroke-width="3"')).join('')) +
      move(840, 330, line('M-62 0H62', '#8a5a34', 9) + brickOf(-42, -11, 84, 20, '#e0a562', 9, 4)) + move(1000, 334, brickOf(-52, -8, 104, 9, '#8b9ab3', 3, 3) + [-30, 0, 30].map(x => solid(`M${x - 17}-8Q${x - 18}-32 ${x}-33Q${x + 18}-32 ${x + 17}-8z`, '#d99650', 4) + line(`M${x - 6}-27l5 9M${x + 3}-28l5 9`, '#fbe3b4', 3)).join('')) + move(440, 334, brickOf(-16, -50, 32, 50, '#ffffff', 6, 4) + shape('M-13-34H13V-4H-13z', '#ffe08a')) + move(1120, 334, orb(-14, -16, 17, 15, '#ff6b5e', 4) + orb(16, -17, 17, 16, '#8bc94f', 4)) +
      // the cooker, with a loaf rising in the oven
      brickOf(1212, 306, 236, 96, '#f3f6fa', 8, 6) + slab(1204, 298, 252, 14, '#4a5568', 5) + many(5, i => orb(1240 + i * 45, 326, 8, 8, '#d9583a', 3)) + slab(1238, 342, 184, 50, '#3a2a30', 8, 'stroke="#8b9ab3" stroke-width="5"') + slab(1244, 348, 172, 38, '#FF9A3D', 5, 'opacity=".85"') + shape('M1296 384V368Q1290 354 1312 354H1350Q1370 354 1364 368V384z', '#C97A35') +
      potOf(1272, 298, 74, 50, '#5a8fd6') + potOf(1388, 298, 60, 34, '#ef6f5e'),
      // under the cooker hood: gas flames, steam and a bubbling pot
      ...some(5, i => moving('flame', 1246 + i * 13, 304, shape('M0 0Q-6-8 0-16Q6-8 0 0z', '#5FA8FF'), .4 + i * .07)), ...some(4, i => moving('flame', 1370 + i * 12, 304, shape('M0 0Q-6-8 0-16Q6-8 0 0z', '#5FA8FF'), .45 + i * .06)),
      ...some(4, i => moving('steam', 1254 + (i % 2) * 34, 242, oval(0, 0, 14, 11, '#ffffff', 'opacity=".6"') + oval(12, 6, 9, 7, '#ffffff', 'opacity=".6"'), 6, i * 1.5)), ...some(2, i => moving('steam', 1382 + i * 14, 258, oval(0, 0, 11, 9, '#ffffff', 'opacity=".6"'), 7, i * 3.4)), ...some(3, i => moving('steam', 972 + i * 30, 298, oval(0, 0, 8, 7, '#ffffff', 'opacity=".55"'), 8, i * 2.6)),
      moving('squeeze', 1331, 386, shape('M-32 0V-14Q-38-30-16-30H18Q40-30 34-14V0z', '#E0964A') + shape('M-22-18Q0-28 24-18', '#F5BE78'), 5),
      moving('breathe', 1331, 367, slab(-86, -19, 172, 38, '#FFD27A', 5, 'opacity=".3"'), 3),
      // wooden floorboards you can hardly see, and a checked rug
      `<path fill="url(#kfloor)" d="M0 ${HORIZON}h1600v500H0z"/>` + many(8, r => many(24, i => { if ((i + r) % 2) return ''; const ys = [0, 26, 60, 104, 160, 230, 316, 420, 540], y0 = HORIZON + ys[r], y1 = HORIZON + ys[r + 1], x = (k, y) => 800 + (k - 12) * 92 * (1 + (y - HORIZON) / 420); return shape(`M${f1(x(i, y0))} ${y0}H${f1(x(i + 1, y0))}L${f1(x(i + 1, y1))} ${y1}H${f1(x(i, y1))}z`, '#f8dfc0'); })) + slab(0, HORIZON, 1600, 7, '#8a4a28', 0, 'opacity=".25"') +
      shape('M716 412H890L960 560H670z', night ? '#cfe0ff' : '#fff3b8', 'opacity=".5"') +
      oval(800, 690, 372, 126, '#e9a58c') + oval(800, 686, 360, 119, '#fbd9c8') + oval(800, 686, 322, 102, '#f4bfa9') + oval(800, 686, 300, 93, '#fde8dc') + many(18, i => { const a = i * .349; return oval(f1(800 + Math.cos(a) * 341), f1(686 + Math.sin(a) * 110), 9, 5, '#fff6ee'); }),
      // lamps over the worktop: they glow at night
      ...[500, 1090].flatMap((x, i) => [moving('sway', x, -6, line('M0 0V26', '#8a5a34', 4) + solid('M-34 54Q-30 24 0 22Q30 24 34 54z', '#5ab5a5', 4) + oval(0, 56, 13, 9, lit('#ffe98a')) + (night ? `<circle cy="62" r="110" fill="url(#klamp)" opacity=".5"/>` : ''), 8, i * 3)]),
      ...(night ? some(8, i => moving('float', 260 + i * 150, 200 + wob(i, 64) * 160, glint(3, '#FFE2A0'), 9 + i % 4, i * 2)) : some(5, i => moving('float', 420 + i * 170, 150 + wob(i, 65) * 160, glint(2.5, '#ffffff'), 9 + i, i * 2)))
    ]
  }
});
