// The three backgrounds, painted from back to front. The characters walk on top.
// draw(night) gives a list: plain drawings, and moving(...) pieces that sway, float or twinkle by themselves.
// Whatever comes later in the list is in front, so the sun and moon come first, behind the hills and flowers.
// At night every colour is darkened by dusk() below, except the ones in CAPITALS: those are lit up and stay bright.
// Numbers are on a 1600 x 900 sheet with the horizon at y = 400, so more than half is floor:
// there has to be room for a hundred of them. Floors are pale and plain so the crowd stands out.
// Tall screens only see the middle, so anything important sits between x = 400 and 1200.

const HORIZON = 400;
const grad = (id, ...stops) => `<linearGradient id="${id}" x2="0" y2="1">${stops.map((c, i) => `<stop offset="${i / (stops.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const glow = (id, c) => `<radialGradient id="${id}"><stop stop-color="${c}" stop-opacity=".8"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
const fillAll = id => `<path fill="url(#${id})" d="M0 0h1600v900H0z"/>`;
const both2 = s => s + `<g transform="matrix(-1 0 0 1 1600 0)">${s}</g>`; // the same again on the other side
const lit = c => c.toUpperCase();
const dusk = (art, [keep, r, g, b]) => art.replace(/"(#[0-9a-f]{3,6})"/g, (_, c) => { const [x, y, z] = [1, 3, 5].map(i => parseInt(tone(c, 0).slice(i, i + 2), 16)); return `"rgb(${Math.round(x * keep + r)},${Math.round(y * keep + g)},${Math.round(z * keep + b)})"`; });
// one moving piece. (x, y) is the point it sways, beats or turns around. secs: how long one go takes, late: where in it to begin
const moving = (kind, x, y, art, secs, late = 0) => ({ piece: `<div class="bit ${kind}" style="left:${f1(x)}px;top:${f1(y)}px;animation-duration:${secs}s;animation-delay:${f1(-late)}s"><svg viewBox="0 0 1 1">${art}</svg></div>` });
const some = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)); // like many(), but a list
const glint = (r, c) => `<circle r="${r * 3}" fill="${c}" opacity=".22"/><circle r="${r}" fill="${c}"/>`;
const stars = (n, x0, x1, y0, y1) => many(n, i => oval(f1(x0 + wob(i, 71) * (x1 - x0)), f1(y0 + wob(i, 72) * (y1 - y0)), f1(1.2 + wob(i, 73) * 1.8), f1(1.2 + wob(i, 73) * 1.8), '#FFF8E0', `opacity="${f1(.4 + wob(i, 74) * .5)}"`));
const moonArt = r => move(0, 0, `<circle r="${r}" fill="#FFF3C4"/>` + oval(-r * .3, -r * .2, r * .22, r * .2, '#F0DFA0') + oval(r * .32, r * .22, r * .28, r * .25, '#F0DFA0') + oval(r * .22, -r * .45, r * .13, r * .12, '#F0DFA0') + oval(-r * .25, r * .48, r * .14, r * .12, '#F0DFA0'));
const bold = (x, y, words, size, c) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-weight="800" font-size="${size}" fill="${c}">${words}</text>`;
// things scattered over the floor: small at the back, bigger at the front
const scatter = (n, seed, fn) => many(n, i => { const deep = (i + .5) / n, y = HORIZON + 30 + deep * deep * 440 + deep * 30, x = wob(i, seed) * 1600; return move(f1(x), f1(y), fn(i), f1(.45 + deep * .75)); });

/* ---------- Inside You ---------- */

const lung = solid('M150 6Q60-40 16 60Q-36 190-6 286Q12 312 76 296Q142 276 158 232Q170 110 150 6z', '#f79ab2', 7) + line('M196-40Q176 30 120 74M150 50Q100 60 60 116M126 84Q124 150 78 200M92 112Q40 116 14 180M100 160Q116 200 104 250', '#ffdbe2', 11) + [[56, 118], [78, 204], [12, 184], [104, 254], [36, 90]].map(p => oval(p[0], p[1], 14, 14, '#ffdbe2')).join('');
const drifter = i => [oval(0, 0, 30, 19, '#e8586a', 'stroke="#b5344c" stroke-width="4"') + oval(0, 2, 15, 7, '#c93f55'), shape(bumpy(0, 0, 20, 8, .6), '#f6dcea') + oval(-3, 2, 10, 9, '#d3a6cf'), shape(spiky(0, 0, 9, 17, 7), '#f7b25c')][i % 3];
const nerve = 'M96-10Q120 60 84 120T110 230T70 330M100 86Q150 100 176 70M90 150Q40 160 20 130M108 226Q160 236 180 280';
const villus = (x, y, h, w, c) => solid(`M${x - w} ${y + 30}V${y - h}a${w} ${w} 0 0 1 ${w * 2} 0V${y + 30}z`, c, 4) + oval(x - w * .35, y - h - w * .2, w * .22, w * .4, '#fff', 'opacity=".4"');

/* ---------- Element Lab ---------- */

const jar = (x, y, w, h, c, level = .6) => slab(x, y, w, h, '#effcff', 7, 'stroke="#7fb4bf" stroke-width="3"') + slab(x + 4, y + h * (1 - level), w - 8, h * level - 4, lit(c), 5) + slab(x + 7, y + 6, 4, h - 14, '#fff', 2) + slab(x - 3, y - 8, w + 6, 11, '#66768c', 4);
const flask = (x, y, s, c) => move(x, y, shape('M-20-170H20V-100L74-14Q82 4 60 4H-60Q-82 4-74-14L-20-100z', '#effcff', 'stroke="#7fb4bf" stroke-width="6" stroke-linejoin="round"') + shape('M-46-58H46L68-14Q72-2 58-2H-58Q-72-2-68-14z', lit(c)) + shape('M-46-58H46L51-48H-51z', tone(c, .4)) + slab(-27, -180, 54, 15, '#d5eff5', 7, 'stroke="#7fb4bf" stroke-width="5"') + shape('M-10-150H-3V-92L-44-26L-51-32z', '#fff', 'opacity=".8"'), s);
const tile = (x, y, sym, c) => slab(x, y, 50, 38, tone(c, -.25), 6) + slab(x, y, 50, 34, c, 6) + bold(x + 25, y + 26, sym, 21, '#fff');

const wire = 'M-10 6Q120 52 250 14T500 10', bulbs = [[40, 27], [92, 39], [146, 39], [200, 27], [258, 14], [316, 9], [376, 11], [438, 15]];
const lampInk = ['#ff6b8b', '#ffd23e', '#5ad1a0', '#6bb7ff', '#b48bff'];

/* ---------- Bug World ---------- */

const blade = (x, w, h, lean, c, y = HORIZON + 16) => shape(`M${f1(x - w / 2)} ${y}Q${f1(x - w / 2 + lean * .3)} ${f1(y - h * .5)} ${f1(x + lean)} ${f1(y - h)}Q${f1(x + w / 2 + lean * .5)} ${f1(y - h * .45)} ${f1(x + w / 2)} ${y}z`, c) + line(`M${f1(x)} ${y}Q${f1(x + lean * .35)} ${f1(y - h * .5)} ${f1(x + lean)} ${f1(y - h + 16)}`, tone(c, .22), 3);
const daisy = (x, y, s, c, mid = '#ffd23e', stem = 240) => move(x, y, line(`M0 0Q-14 ${stem * .45} 6 ${stem}`, '#3a8f45', 13) + solid(`M2 ${stem * .6}Q60 ${stem * .42} 92 ${stem * .55}Q64 ${stem * .72} 4 ${stem * .68}z`, '#5fbe5e', 4) + many(12, i => move(0, 0, oval(0, -60, 19, 42, i % 2 ? c : tone(c, -.07), `stroke="${tone(c, -.2)}" stroke-width="3"`), 1, i * 30)) + orb(0, 0, 34, 34, mid, 5) + many(9, i => oval((wob(i, 31) - .5) * 38, (wob(i, 32) - .5) * 38, 3, 3, tone(mid, -.25))), s);
const toadstool = (x, y, s, c) => move(x, y, solid('M-30 0Q-20-70-28-120H28Q20-70 34 0Q2 10-30 0z', '#fff3dc', 6) + solid('M-116-110Q-104-228 0-232Q106-228 116-110Q0-84-116-110z', c, 7) + spots([[-60, -158, 19, 15], [-6, -196, 16, 12], [48, -150, 21, 17], [2, -136, 10, 8]], '#fff') + gloss(-52, -196, 20, 9), s);
// flowers are drawn around the foot of the stem, so they can sway
const flower = (x, y, s, c, mid, i) => moving('sway', x, y + 240 * s, daisy(0, -240 * s, s, c, mid), 6 + i % 3, i * 1.3);
const tulip = (x, h, s, c, i) => moving('sway', x, 408, move(0, 0, line(`M0 0Q-8 ${-h / 2} 0 ${-h}`, '#3a8f45', 10) + solid(`M0-8Q-46-40-40-96Q-14-60 0-10z`, '#5fbe5e', 4) + move(0, -h, solid('M-34-6Q-42-52-32-76Q-18-60-12-50Q-6-74 0-84Q8-72 12-50Q20-62 32-76Q42-52 34-6Q0 22-34-6z', c, 5)), s), 5 + i % 3, i * 1.7);
const puffball = (x, h, s, i) => moving('sway', x, 408, move(0, 0, line(`M0 0Q10 ${-h / 2} 0 ${-h}`, '#6fae5a', 7) + oval(0, -h, 46, 46, '#ffffff', 'opacity=".45"') + many(14, k => move(0, -h, line('M0 0V-40', '#ffffff', 2.500) + oval(0, -42, 5, 5, '#ffffff'), 1, k * 25.7)) + oval(0, -h, 9, 9, '#c9b98a'), s), 7, i * 2);
const flutter = (c, i) => [-1, 1].map(k => `<g transform="scale(${k} 1)"><g class="flap">${solid('M2 0Q12-34 40-28Q50-8 26 2Q42 14 28 28Q10 30 2 6z', c, 3) + oval(28, -14, 6, 6, tone(c, .5))}</g></g>`).join('') + line('M0-12V16', '#5a3a28', 6);
const home = (x, y, s, c, night) => toadstool(x, y, s, c) + move(x, y, solid('M-15 2V-34Q0-54 15-34V2z', '#a5673a', 4) + oval(8, -18, 2.500, 2.500, '#ffe08a') + oval(0, -84, 13, 13, night ? '#FFE27A' : '#bfe8f7', 'stroke="#7a4a28" stroke-width="5"') + line('M0-96V-72M-12-84H12', '#7a4a28', 3), s);
const lamps = [[372, 262], [424, 286], [480, 296], [536, 288], [590, 266], [1042, 266], [1094, 288], [1150, 296], [1206, 286], [1256, 262]];
const dew = (x, y, r) => oval(x, y, r, r * 1.1, '#c4eefc', 'stroke="#7fc4dc" stroke-width="2"') + oval(x - r * .3, y - r * .4, r * .28, r * .2, '#fff');
const cloudy = (x, y, s) => move(x, y, shape(bumpy(0, 0, 44, 7, .68), '#fff') + shape(bumpy(62, 10, 30, 6, .68), '#fff') + shape(bumpy(-58, 12, 28, 6, .68), '#fff') + slab(-86, 14, 178, 34, '#fff', 17), s);

const scenes = {
  body: {
    name: 'Inside You', about: 'Blood cells, germs and snot', face: 'whitecell', passer: 'pea', hole: { x: 1090, y: 560 },
    spots: [{ x: 520, y: 500, pose: 'look' }, { x: 1150, y: 520, pose: 'peek' }, { x: 800, y: 470, pose: 'warm' }, { x: 640, y: 640, pose: 'sit' }],
    front: () => many(8, i => villus([12, 62, 112, 156, 1448, 1494, 1544, 1592][i], 900, [66, 44, 58, 26, 28, 52, 42, 70][i], 26, i % 2 ? '#e8688a' : '#f07f9b')),
    draw: night => [
      `<defs>${grad('flesh', '#8a2a50', '#d05a72', '#f7a797') + grad('lining', '#ffc9bd', '#ffd9cc') + grad('stream', '#ef5560', '#d9404e') + glow('warmth', '#ffe0c4')}</defs>` + fillAll('flesh') + `<circle cx="800" cy="230" r="430" fill="url(#warmth)" opacity=".75"/>` +
      // soft shapes and blood vessels far behind
      many(12, i => oval(wob(i, 81) * 1600, 30 + wob(i, 82) * 330, 60 + wob(i, 83) * 70, 44 + wob(i, 84) * 40, i % 2 ? '#ffb0a8' : '#6d1f48', 'opacity=".13"')) + both2(line('M-10 60Q130 40 210 130T420 190M210 130Q220 230 330 300M90 60Q120 200 40 300', '#a8304f', 17) + line('M-10 60Q130 40 210 130T420 190M210 130Q220 230 330 300M90 60Q120 200 40 300', '#e2566c', 9)),
      // cells floating by, far away
      ...some(9, i => moving('across', -80, 50 + wob(i, 85) * 280, `<g opacity=".8" transform="scale(${f1(.6 + wob(i, 86) * .6)})">${drifter(i)}</g>`, 70 + wob(i, 87) * 50, i * 13)),
      // ribs and backbone
      many(5, i => both2(line(`M800 ${40 + i * 74}Q${440 - i * 10} ${-6 + i * 78} ${150 + i * 26} ${120 + i * 72}`, '#c98f86', 24) + line(`M800 ${38 + i * 74}Q${440 - i * 10} ${-8 + i * 78} ${150 + i * 26} ${116 + i * 72}`, '#ffeadb', 17))) +
      many(8, i => slab(778, 4 + i * 50, 44, 34, '#ffeadb', 11, 'stroke="#d8a89a" stroke-width="4"')) +
      // nerves, down both sides
      both2(move(344, 0, line(nerve, '#c98a2e', 9) + line(nerve, '#ffd873', 5) + [[176, 70], [20, 130], [180, 280]].map(p => oval(p[0], p[1], 8, 8, '#ffd873', 'stroke="#c98a2e" stroke-width="3"')).join(''))),
      ...some(6, i => { const [x, y] = [[440, 62], [364, 130], [524, 280], [1160, 62], [1236, 130], [1076, 280]][i]; return moving('twinkle', x, y, glint(7, '#FFF3A8'), 5, i * 1.7); }),
      // two lungs, breathing in and out
      moving('breathe', 666, 86, move(-110, 0, lung), 3.6), moving('breathe', 934, 86, move(110, 0, `<g transform="scale(-1 1)">${lung}</g>`), 3.6),
      // windpipe, and the big pipes to and from the heart
      line('M800 0V74Q780 92 752 60M800 74Q820 92 848 60', '#d98a9c', 34) + line('M800 0V74Q780 92 752 60M800 74Q820 92 848 60', '#ffdbe2', 25) + many(3, i => line(`M790 ${10 + i * 20}h20`, '#eaa2b3', 5)) +
      line('M776 210Q756 160 784 138', '#3c6cc4', 28) + line('M776 210Q756 160 784 138', '#5b8fe6', 21) + line('M812 204Q806 144 852 130', '#a81f38', 30) + line('M812 204Q806 144 852 130', '#f25862', 23) +
      // the tummy, with its acid
      solid('M1200 118Q1206 92 1228 96Q1246 104 1240 132Q1246 160 1296 152Q1400 142 1408 236Q1404 346 1296 352Q1212 350 1206 296Q1200 262 1222 236Q1210 176 1200 118z', '#f08aa2', 7) + shape('M1222 274Q1262 262 1306 274T1392 268Q1384 334 1296 336Q1228 336 1222 296z', '#ffe243') + shape('M1222 274Q1262 262 1306 274T1392 268L1391 280Q1346 290 1306 284T1222 286z', '#fff6a8') + move(1230, 106, face(eyes(22, 82, 11, '#f08aa2') + cheeks(38, 100, '#ffd0d0') + smile(100, 12))) +
      // a leg bone and a muscle on the other side
      move(286, 236, solid('M-16-110Q-46-116-44-142Q-36-166-12-154Q0-172 22-160Q40-142 18-116V84Q42 92 38 118Q26 142 4 130Q-18 146-38 126Q-48 96-16 86z', '#fff3dd', 7) + line('M-6-90V60', '#e8d5b0', 6), 1, 14),
      moving('squeeze', 190, 236, move(0, 0, solid('M0-130Q46-60 34 0Q44 66 0 130Q-44 66-34 0Q-46-60 0-130z', '#e8606a', 7) + line('M0-108V108M-16-60Q-22 0-14 62M16-60Q22 0 14 62', '#c23f4d', 5) + brickOf(-9, -150, 18, 30, '#fff3dd', 7, 4) + brickOf(-9, 120, 18, 30, '#fff3dd', 7, 4), 1, -8), 6),
      ...some(5, i => moving('bubble', 1262 + i * 20, 322, oval(0, 0, 5 + i % 3 * 2, 5 + i % 3 * 2, '#fffbd0', 'stroke="#e0bd2a" stroke-width="2"'), 4 + i % 3, i * 1.3)),
      moving('beat', 800, 290, move(-800, -290, solid('M800 384Q680 316 692 236Q710 184 766 200Q792 208 804 234Q822 196 868 200Q922 214 910 278Q890 340 800 384z', '#f25862', 7) + shape('M716 246Q726 218 758 222Q732 236 728 268z', '#fff', 'opacity=".5"') + line('M806 250Q790 292 812 316T802 360', '#c93445', 5) + move(706, 164, face(eyes(24, 104, 12, '#f25862') + cheeks(41, 122, '#ffd0d0') + smile(121, 13)))), 1.2),
      // the soft lining they walk on, waving gently like the inside of a gut
      ...some(14, k => moving('sway', k * 120 + 40, 424, many(3, j => { const i = k * 3 + j; return villus(j * 40 - 40, -20, 14 + wob(i, 3) * 20, 21, i % 2 ? '#f08aa2' : '#f59bb0'); }), 5, k * .45)),
      shape('M0 408Q400 392 800 406Q1200 392 1600 408V900H0z', 'url(#lining)') + shape('M0 408Q400 392 800 406Q1200 392 1600 408V422Q1200 408 800 420Q400 408 0 422z', '#ffe6dc') +
      // big soft folds, and thin blood vessels under the skin
      many(9, i => oval([120, 380, 1010, 1300, 1520, 210, 1180, 60, 1420][i], [500, 640, 470, 520, 660, 800, 820, 700, 850][i], 150 + i * 6, 34 + i * 2, i % 2 ? '#ffe9df' : '#fdbfb3', 'opacity=".55"')) +
      line('M560 560Q420 560 330 500T90 480M330 500Q300 450 360 430M470 690Q340 700 260 760T40 770M260 760Q230 820 270 880M780 720Q920 700 1000 760T1260 730M1000 760Q1020 840 1120 880M1260 730Q1380 700 1560 740M880 480Q960 450 1060 460', '#f5a39c', 7) +
      scatter(34, 41, i => oval(0, 0, 34, 12, '#f7b3a8', 'opacity=".55"') + oval(-4, -3, 23, 7, '#ffeae2')) +
      // a stream of blood
      shape('M724 404Q776 398 834 404Q880 470 770 540Q650 620 740 720Q820 800 780 900H470Q520 800 470 716Q420 600 610 520Q740 466 724 404z', '#f29b95') + shape('M738 404Q778 400 820 404Q858 468 750 536Q622 620 710 722Q786 806 746 900H506Q554 800 502 712Q456 606 632 524Q762 464 738 404z', 'url(#stream)') + line('M776 410Q800 470 690 532Q540 620 606 720Q664 806 630 896', '#ff8d92', 7) +
      // a little pool of tummy acid
      oval(1090, 566, 112, 30, '#eda59a') + oval(1090, 562, 100, 25, '#f1cf2a') + oval(1086, 559, 88, 19, '#fff078'),
      // red cells riding down the stream
      ...some(12, i => moving('flow', i % 3 * 26 - 26, 0, oval(0, 0, 21, 11, '#ff7f86', 'stroke="#b92a3c" stroke-width="3"') + oval(0, 1, 10, 4.5, '#d9404e'), 30, i * 2.5)),
      ...some(4, i => moving('pop', 1040 + i * 34, 562 + i % 2 * 6, oval(0, 0, 9, 6, '#fffde0', 'stroke="#e0bd2a" stroke-width="2"'), 4, i * 1.1)),
      ...(night ? some(9, i => moving('float', 200 + wob(i, 91) * 1200, 130 + wob(i, 92) * 240, glint(3.5, '#FFD9A0'), 9 + i % 4, i * 2)) : [])
    ]
  },
  lab: {
    name: 'Element Lab', about: 'Watch them mix and make new things', face: 'sodium', passer: 'bubble', hole: null,
    spots: [{ x: 520, y: 500, pose: 'look' }, { x: 1080, y: 500, pose: 'dig' }, { x: 800, y: 470, pose: 'look' }, { x: 640, y: 660, pose: 'sit' }],
    front: () => [[30, '#ff5d8a'], [74, '#46c6bd'], [118, '#ffd23e'], [1482, '#7a63f0'], [1526, '#ff8a3d'], [1570, '#5cb83e']].map((t, i) => /* test tubes in the corners */ slab(t[0] - 15, 836, 30, 100, '#effcff', 15, 'stroke="#7fb4bf" stroke-width="3"') + slab(t[0] - 11, 858 + (i % 3) * 9, 22, 70, lit(t[1]), 11) + slab(t[0] - 8, 842, 4, 60, '#fff', 2) + slab(t[0] - 19, 830, 38, 10, '#d5eff5', 5, 'stroke="#7fb4bf" stroke-width="3"')).join(''),
    draw: night => [
      `<defs>${grad('labwall', '#1f8f9e', '#4cc0bb', '#a5e8d8') + grad('labfloor', '#dff6ee', '#f3fcf8') + glow('labglow', '#f4fff9') + (night ? grad('outside', '#0E1A4A', '#3A4F96') : grad('outside', '#6cc6f2', '#d8f4fb'))}</defs>` + fillAll('labwall') + `<circle cx="800" cy="180" r="480" fill="url(#labglow)" opacity=".55"/>` +
      many(23, i => slab(i * 72 - 1, 0, 2, 340, '#ffffff', 0, 'opacity=".22"')) + many(5, i => slab(0, 40 + i * 72, 1600, 2, '#ffffff', 0, 'opacity=".22"')) +
      // the sky through the window
      slab(292, 62, 186, 176, 'url(#outside)', 20) + (night ? stars(16, 300, 470, 70, 190) + move(428, 108, moonArt(22)) : oval(432, 106, 21, 21, '#ffe98a')),
      moving('hover', 350, 128, cloudy(0, 0, .4), 24),
      shape('M292 238V196Q330 172 372 190Q420 168 478 192V238z', '#6fc07a') + `<path fill="none" stroke="#fbfffd" stroke-width="11" d="M385 62v176M292 150h186"/><rect x="288" y="58" width="194" height="184" rx="22" fill="none" stroke="#d9954a" stroke-width="13"/>` + slab(276, 238, 218, 13, '#b5743f', 5) + move(312, 238, solid('M-17-30H17L12 0H-12z', '#f0765a', 4) + many(5, i => move(0, -30, oval(0, -17, 7, 19, i % 2 ? '#4fae55' : '#6cc96a', 'stroke="#2f7a3a" stroke-width="2"'), 1, i * 36 - 72))) +
      // a real periodic table with the empty columns squeezed out, so everyone sits in their true row and group
      slab(508, 14, 584, 290, '#0f5566', 14) + slab(518, 24, 564, 270, '#f8fdfb', 9) +
      many(60, i => { const c = i % 10, r = Math.floor(i / 10); return (r === 0 && c > 0 && c < 9) || (r < 3 && c > 1 && c < 5) ? '' : slab(527 + c * 55, 33 + r * 43, 50, 38, '#dbeae7', 6); }) +
      [[0, 0, 'H', '#7f9cc8'], [9, 0, 'He', '#2fb4cf'], [5, 1, 'C', '#5b6475'], [6, 1, 'N', '#4d78f0'], [7, 1, 'O', '#f4473f'], [9, 1, 'Ne', '#ff5583'], [0, 2, 'Na', '#a35fe8'], [8, 2, 'Cl', '#4fb648'], [2, 3, 'Fe', '#8a94a3'], [3, 4, 'Ag', '#9aa8bb'], [3, 5, 'Au', '#e9a90c'], [4, 5, 'Hg', '#7f8da3']].map(t => tile(527 + t[0] * 55, 33 + t[1] * 43, t[2], t[3])).join('') +
      // shelves of jars, both sides
      many(4, k => { const x = [70, 0, 0, 1390][k], w = [190, 0, 0, 170][k]; return w ? many(2, r => brickOf(x, 120 + r * 108, w, 11, '#d9954a', 3, 3) + many(k === 3 ? 3 : 4, i => { const h = 40 + wob(i + r * 4, k + 3) * 26, c = ['#ff8fc0', '#7a63f0', '#46c6bd', '#ffb42e', '#5cb83e', '#ff5d5d', '#49b6ff', '#ffd23e'][(i * 3 + r * 5 + k) % 8]; return jar(x + 12 + i * 45, 118 + r * 108 - h, 32, h, c, .45 + wob(i, r + 9) * .35); })) : ''; }) +
      // blackboard with the recipe for water
      slab(1124, 74, 236, 160, '#b5743f', 9) + slab(1133, 83, 218, 142, '#24695a', 5) + orb(1178, 132, 18, 18, '#eef4fb', 3) + orb(1178, 178, 18, 18, '#eef4fb', 3) + line('M1208 155h18M1217 146v18', '#fff', 4) + orb(1256, 155, 22, 22, '#f4473f', 3) + line('M1288 150h16M1288 161h16', '#fff', 4) + move(1328, 154, solid('M0-26Q9-6 15 6Q18 24 0 25Q-18 24-15 6Q-9-6 0-26z', '#62c1ff', 3)) + bold(1178, 139, 'H', 19, '#4b7fc4') + bold(1178, 185, 'H', 19, '#4b7fc4') + bold(1256, 163, 'O', 22, '#fff') + slab(1150, 224, 44, 8, '#fff', 3) +
      // the bench
      flask(150, 336, .5, '#ff5d8a') + flask(330, 336, .38, '#46d9a0') + jar(400, 288, 40, 48, '#ffb42e', .5) + line('M170 252Q240 190 286 260T322 268', '#d5eff5', 9) + line('M170 252Q240 190 286 260T322 268', '#ff9dbb', 4) + flask(1150, 336, .4, '#7a63f0') + slab(1232, 328, 36, 8, '#56627a', 3) + flask(1330, 336, .46, '#49b6ff') + flask(1450, 336, .36, '#ffd23e') + jar(1510, 292, 34, 44, '#5cb83e', .6) +
      // a rack of test tubes, and a light bulb
      many(5, i => slab(846 + i * 19, 304, 13, 30, '#effcff', 6, 'stroke="#7fb4bf" stroke-width="2"') + slab(848 + i * 19, 314, 9, 18, lit(lampInk[i]), 4)) + slab(838, 318, 104, 6, '#d9954a', 3) +
      slab(1032, 324, 26, 10, '#56627a', 3) + oval(1045, 311, 14, 14, lit('#ffe98a'), 'stroke="#7fb4bf" stroke-width="2"') +
      // a microscope
      move(520, 336, brickOf(-34, -10, 68, 12, '#56627a', 5, 4) + line('M18-10Q40-50 8-74', '#3a4458', 17) + line('M18-10Q40-50 8-74', '#8b9ab3', 11) + move(0, -62, brickOf(-10, -32, 20, 56, '#eef4fb', 5, 4) + brickOf(-7, 22, 14, 14, '#56627a', 3, 3), 1, 18) + brickOf(-26, -26, 34, 6, '#8b9ab3', 2, 3)) +
      slab(0, 334, 1600, 20, '#fbfffd') + slab(0, 352, 1600, 6, '#a9d6d0') + slab(0, 358, 1600, 46, '#177084') + many(14, i => slab(14 + i * 116, 366, 92, 28, ['#2a93a8', '#e9826b', '#efb84e', '#6f9fe0', '#8f80d8'][i % 5], 6) + slab(46 + i * 116, 376, 28, 5, '#f4fffb', 2)) +
      // tiled floor
      `<path fill="url(#labfloor)" d="M0 ${HORIZON}h1600v500H0z"/>` + many(8, r => many(24, i => { if ((i + r) % 2) return ''; const ys = [0, 26, 60, 104, 160, 230, 316, 420, 540], y0 = HORIZON + ys[r], y1 = HORIZON + ys[r + 1], x = (k, y) => 800 + (k - 12) * 92 * (1 + (y - HORIZON) / 420); return shape(`M${f1(x(i, y0))} ${y0}H${f1(x(i + 1, y0))}L${f1(x(i + 1, y1))} ${y1}H${f1(x(i, y1))}z`, '#c9ede3'); })) + slab(0, HORIZON, 1600, 7, '#0f5566', 0, 'opacity=".25"') +
      // light from the window, and a big round rug with an atom on it
      shape('M330 412H500L700 560H470z', night ? '#cfe0ff' : '#fff3b8', 'opacity=".45"') +
      oval(800, 690, 372, 128, '#a9dcd2') + oval(800, 686, 360, 121, '#d2f0e9') + oval(800, 686, 318, 103, '#bfe7de') + [0, 24, -24].map(a => `<ellipse rx="262" ry="42" fill="none" stroke="#f0fbf8" stroke-width="8" transform="translate(800 686) rotate(${a})"/>`).join('') + oval(800, 686, 36, 19, '#f8c9b8') + [[546, 686], [1040, 581], [562, 581]].map(p => oval(p[0], p[1] + 12, 13, 8, '#f8c9b8')).join(''),
      // fairy lights
      both2(line(wire, '#0f5566', 3)) + bulbs.map((b, i) => [b[0], 1600 - b[0]].map(x => oval(x, b[1] + 9, 7, 10, lit(lampInk[i % 5]))).join('')).join(''),
      ...bulbs.map((b, i) => moving('twinkle', b[0], b[1] + 9, glint(8, lit(lampInk[i % 5])), 6, i * 1.3)), ...bulbs.map((b, i) => moving('twinkle', 1600 - b[0], b[1] + 9, glint(8, lit(lampInk[i % 5])), 6, i * 1.7)),
      // the elements light up softly, one after another
      ...some(12, i => { const [c, r] = [[0, 0], [9, 0], [5, 1], [6, 1], [7, 1], [9, 1], [0, 2], [8, 2], [2, 3], [3, 4], [3, 5], [4, 5]][i]; return moving('shine', 527 + c * 55, 33 + r * 43, slab(0, 0, 50, 38, '#FFFFFF', 6), 36, i * 3); }),
      moving('flame', 1250, 330, solid('M0 0Q-20-24 0-54Q20-24 0 0z', '#FF8A2B', 3) + shape('M0-2Q-10-18 0-32Q10-18 0-2z', '#FFE256'), .5),
      // bubbles in the flasks, steam above them, and drops running along the glass tube
      ...[[150, 332, '#FFB3CC', 26], [330, 332, '#B9F5DB', 20], [1150, 332, '#C9BEFF', 21], [1330, 332, '#BFE4FF', 24], [1450, 332, '#FFF0AE', 19]].flatMap((f, k) => [...some(3, i => moving('fizz', f[0] + (i - 1) * f[3] * .6, f[1] - 4, `<circle r="${3 + i % 2 * 1.5}" fill="${f[2]}"/>`, 2.6 + i * .5, i * 1.1 + k)), moving('steam', f[0], 336 - [90, 68, 72, 83, 65][k], oval(0, 0, 11, 9, '#ffffff', 'opacity=".55"') + oval(9, 5, 7, 6, '#ffffff', 'opacity=".55"'), 7, k * 1.6)]),
      ...some(3, i => moving('drip', 0, 0, oval(0, 0, 6, 6, '#FF5D8A'), 6, i * 2)),
      // a row of swinging balls: one goes tick, the other goes tock
      line('M660 332V296H748V332', '#56627a', 5) + many(3, i => line(`M${690 + i * 14} 298V318`, '#8b9ab3', 2) + oval(690 + i * 14, 322, 7, 7, '#c3cedd', 'stroke="#56627a" stroke-width="2"')),
      ...[676, 732].map((x, i) => moving(i ? 'tock' : 'tick', x, 298, line('M0 0V20', '#8b9ab3', 2) + oval(0, 24, 7, 7, '#c3cedd', 'stroke="#56627a" stroke-width="2"'), 1.8))
    ]
  },
  bugs: {
    name: 'Bug World', about: 'Bees, beetles and butterflies', face: 'ladybird', passer: 'seed', hole: { x: 1010, y: 540 },
    spots: [{ x: 480, y: 480, pose: 'eat' }, { x: 1130, y: 480, pose: 'sit' }, { x: 1010, y: 550, pose: 'dig', who: 'worm' }, { x: 800, y: 640, pose: 'wash' }],
    front: () => many(18, i => { const x = i < 9 ? i * 22 : 1424 + (i - 9) * 22, h = 34 + wob(i, 3) * 50; return blade(x, 17, h, (wob(i, 6) - .5) * 34, i % 2 ? '#4fae55' : '#67c063', 904); }) + dew(150, 878, 7) + dew(1446, 876, 8),
    draw: night => [
      `<defs>${(night ? grad('meadow', '#0C1745', '#22387C', '#5670AE') : grad('meadow', '#4db6ee', '#aee6f6', '#fff6d6')) + grad('lawn', '#b5e08c', '#cdeba4') + glow('sunny', night ? '#FFF4C8' : '#fff6b8')}</defs>` + fillAll('meadow') + `<circle cx="960" cy="100" r="${night ? 210 : 340}" fill="url(#sunny)" opacity="${night ? .55 : 1}"/>` + (night ? stars(70, 0, 1600, 0, 260) : ''),
      ...(night ? [moving('still', 960, 100, moonArt(46), 1), ...some(8, i => moving('twinkle', 90 + i * 200 + wob(i, 75) * 90, 24 + wob(i, 76) * 150, star(0, 0, 8, '#FFFBEA'), 5, i * 1.1))]
        : [moving('spin', 960, 100, many(12, i => move(0, 0, shape('M-9-60L0-92L9-60z', '#ffe98f'), 1, i * 30)) + oval(0, 0, 50, 50, '#ffe066') + oval(-6, -6, 40, 40, '#fff0a0'), 90)]),
      ...[[430, 84, .85], [860, 58, .5], [1390, 112, .75], [120, 130, .6], [640, 150, .42]].map((c, i) => moving('hover', c[0], c[1], cloudy(0, 0, c[2]), 40 + i * 9, i * 14)),
      // hills far away with little round trees, then hedges, then taller and taller grass
      shape(`M0 ${HORIZON}V236Q180 170 380 232Q560 176 760 236Q960 180 1130 230Q1340 164 1600 232V${HORIZON}z`, '#a9dfd0') + shape(`M0 ${HORIZON}V280Q240 206 470 268Q720 216 900 270Q1120 210 1330 262Q1480 222 1600 262V${HORIZON}z`, '#b4e6b0') +
      many(13, i => { const x = 40 + i * 126, y = 268 - wob(i, 95) * 20, r = 15 + wob(i, 96) * 12; return slab(x - 3, y, 6, 26, '#a98a5c', 2) + shape(bumpy(x, y - 6, r, 7, .62), i % 3 ? '#86cf93' : '#f7b7c8'); }) +
      shape(`M0 ${HORIZON}V300Q100 262 210 296Q330 246 460 292Q600 250 740 294Q880 254 1010 292Q1150 248 1280 294Q1420 256 1600 300V430H0z`, '#c0e8a4') +
      many(38, i => blade(i * 43 - 6, 34, 100 + wob(i, 2) * 90, (wob(i, 4) - .5) * 100, '#a3da88')) + many(32, i => blade(i * 52 + 14, 40, 80 + wob(i, 7) * 100, (wob(i, 9) - .5) * 110, '#7ccb6e')),
      // flowers and a few tall blades, all swaying a little out of step
      ...some(9, i => moving('sway', 60 + i * 185, 410, blade(0, 38, 190 + wob(i, 13) * 60, (wob(i, 14) - .5) * 120, i % 2 ? '#8fd37c' : '#6fc265', 0), 7, i * 1.1)),
      flower(330, 196, .62, '#ffffff', '#ffd23e', 0), flower(560, 256, .42, '#c9a5ff', '#ffd23e', 1), flower(740, 226, .5, '#ff9cc8', '#ffd23e', 2), flower(1046, 256, .4, '#ffffff', '#ffd23e', 3), flower(1200, 212, .58, '#ffb35c', '#a5542f', 4), flower(1430, 232, .56, '#ff8fc0', '#ffd23e', 5), flower(110, 252, .48, '#ffb35c', '#a5542f', 6), flower(900, 280, .32, '#c9a5ff', '#ffd23e', 7),
      tulip(452, 210, .62, '#ff6f7d', 0), tulip(650, 190, .56, '#ffc93e', 1), tulip(830, 200, .6, '#ff7fb0', 2), tulip(1120, 190, .56, '#ff6f7d', 3), tulip(1520, 220, .62, '#b48bff', 4), tulip(30, 210, .6, '#ff7fb0', 5),
      puffball(980, 200, .6, 0), puffball(498, 250, .6, 1), puffball(1380, 230, .6, 2),
      many(26, i => blade(i * 64 - 20, 44, 44 + wob(i, 11) * 76, (wob(i, 12) - .5) * 80, '#59b45b')) + dew(415, 300, 7) + dew(690, 318, 8) + dew(1120, 306, 7) + dew(1290, 330, 6) +
      // toadstool houses, and strings of lanterns between two sticks
      [[372, 590], [1042, 1256]].map(([a, b]) => line(`M${a} 410V246M${b} 410V246`, '#9a6b3e', 8) + line(`M${a} 252Q${(a + b) / 2} 318 ${b} 252`, '#7a5230', 3)).join('') + lamps.filter((_, i) => i % 5 && i % 5 < 4).map(([x, y], i) => oval(x, y + 10, 11, 14, lit(lampInk[i % 5]), 'stroke="#7a5230" stroke-width="2"') + slab(x - 5, y - 6, 10, 5, '#7a5230', 2)).join('') +
      home(214, 397, .56, '#f2434a', night) + toadstool(290, 420, .3, '#f2434a') + home(1330, 396, .54, '#ff8f3d', night) + toadstool(1520, 424, .42, '#f2434a') +
      // a mown lawn with a sandy path across it
      shape('M0 408Q200 390 420 408Q700 394 900 408Q1200 390 1600 408V900H0z', 'url(#lawn)') +
      many(6, i => { const y = [418, 452, 500, 566, 656, 776][i], h = [16, 24, 32, 44, 58, 76][i]; return shape(`M0 ${y}Q400 ${y - 14} 800 ${y}T1600 ${y}V${y + h}Q1200 ${y + h + 14} 800 ${y + h}T0 ${y + h}z`, '#c6eb9c', 'opacity=".6"'); }) +
      shape('M0 408Q200 390 420 408Q700 394 900 408Q1200 390 1600 408V420Q1200 402 900 420Q700 406 420 420Q200 402 0 420z', '#d9f2b8') +
      shape('M590 407Q640 402 700 406Q700 470 870 520Q1080 590 1010 700Q940 800 1040 900H640Q560 790 700 690Q800 606 660 540Q560 490 590 407z', '#c3b07a', 'opacity=".55"') + shape('M602 407Q640 403 688 406Q690 474 856 526Q1050 594 984 700Q916 802 1006 900H674Q596 790 730 694Q836 610 690 536Q580 486 602 407z', '#f3e2b3') +
      scatter(46, 51, i => line('M-9 2Q-10-10-15-17M0 2V-22M9 2Q10-10 15-16', i % 3 ? '#9ccf74' : '#86c065', 5)) +
      // little clumps of flowers, kept off the path
      [[90, 470], [250, 540], [420, 450], [130, 690], [360, 760], [480, 640], [70, 850], [1160, 470], [1330, 530], [1500, 470], [1180, 640], [1420, 690], [1540, 800], [1230, 830]].map(([x, y], k) => many(4, i => move(f1(x + (wob(i + k * 5, 21) - .5) * 90), f1(y + (wob(i + k * 5, 22) - .5) * 26), line('M0 2V-18', '#6fb55a', 4) + many(5, j => move(0, -24, oval(0, -8, 5, 7, ['#ffffff', '#ffb8d6', '#fff2a8', '#d5bcff'][k % 4]), 1, j * 72)) + oval(0, -24, 5, 5, '#ffc931'), f1(.4 + (y - 400) / 620)))).join('') +
      many(17, i => { const y = 430 + i * 27, x = 790 + (wob(i, 23) - .5) * 210, r = 5 + wob(i, 24) * 7 + i * .4; return oval(f1(x), y + 2, f1(r), f1(r * .6), '#c2ab78') + oval(f1(x), y, f1(r), f1(r * .6), ['#e3cf9c', '#fbf0cf', '#d6c08c'][i % 3]); }) +
      // the worm's hole and two fallen leaves
      oval(1010, 546, 50, 14, '#b08a54') + oval(1010, 543, 42, 11, '#5a3a20') + move(330, 600, solid('M0 0Q40-36 98-25Q120-12 100 15Q52 34 0 0z', '#f0a04b', 4) + line('M0 0Q52-2 106-9M36-2l12-18M60-5l14-18M42 0l15 15M68-4l15 14', '#b86a1f', 3)) + move(1240, 700, solid('M0 0Q40-36 98-25Q120-12 100 15Q52 34 0 0z', '#e8674c', 4) + line('M0 0Q52-2 106-9M36-2l12-18M60-5l14-18M42 0l15 15', '#a3341f', 3), 1.15, 12),
      // butterflies and floating seeds by day, glowing lanterns and fireflies by night
      ...(night ? [...lamps.filter((_, i) => i % 5 && i % 5 < 4).map(([x, y], i) => moving('twinkle', x, y + 10, glint(12, lit(lampInk[i % 5])), 7, i * 1.2)), ...some(14, i => moving('float', 80 + i * 108, 250 + wob(i, 78) * 170, glint(4, '#F4FF9A'), 8 + i % 5, i * 2.3))]
        : [...some(3, i => moving('wander', [300, 760, 1180][i], [230, 190, 240][i], move(0, 0, flutter(['#ffffff', '#ffe27a', '#ffb3d6'][i], i), .5), 26 + i * 7, i * 9)), ...some(6, i => moving('across', -80, 120 + wob(i, 79) * 220, line('M0 0V16', '#ffffff', 2) + many(5, k => move(0, 0, line('M0 0V-13', '#ffffff', 1.5), 1, k * 30 - 60)) + oval(0, 17, 2.500, 4, '#a98a5c'), 60 + i * 8, i * 14))])
    ]
  }
};
