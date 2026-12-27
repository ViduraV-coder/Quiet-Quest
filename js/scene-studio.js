// Sound Studio: a little music stage. Loudspeakers send out rings, because sound can be drawn but must never be played here.

const speaker = (x, y, s) => move(x, y, brickOf(-52, -190, 104, 192, '#4d4668', 10, 7) + orb(0, -142, 28, 28, '#2f2a44', 5) + orb(0, -142, 11, 11, '#8a7fb8', 3) + orb(0, -58, 40, 40, '#2f2a44', 6) + oval(0, -58, 29, 29, '#5d5580'), s);
const drape = c => solid('M0 0H176Q150 120 124 200Q96 300 104 420H0z', c, 6) + many(4, i => line(`M${24 + i * 32} 8Q${22 + i * 27} 180 ${14 + i * 24} 414`, tone(c, i % 2 ? -.18 : .16), 9)) + shape('M0 250Q70 262 114 236L112 262Q70 288 0 276z', '#ffd23e', 'stroke="#b98a12" stroke-width="4"');
const rings = (c, r = 40) => `<circle r="${r}" fill="none" stroke="${c}" stroke-width="5"/>`;
const noteOf = (c, two) => two ? line('M-12 14V-22H16V8', c, 5) + line('M-12-18H16', c, 9) + oval(-18, 15, 9, 7, c) + oval(10, 9, 9, 7, c) : line('M8 10V-26Q14-14 24-12', c, 5) + oval(0, 11, 10, 8, c);

Object.assign(scenes, {
  studio: {
    name: 'Sound Studio', about: 'See how sound works, without a sound', face: 'drum', passer: 'quaver', hole: null,
    spots: [{ x: 500, y: 490, pose: 'dance' }, { x: 1110, y: 500, pose: 'scope' }, { x: 800, y: 480, pose: 'bow' }, { x: 640, y: 660, pose: 'sit' }],
    front: () => some(12, i => 40 + i * 24).flatMap((x, i) => i < 6 ? [x, 1600 - x] : []).map((x, i) => oval(x, 890, 13, 9, '#4d4668') + oval(x, 884, 9, 9, lit(lampInk[(i >> 1) % 5]))).join(''),
    draw: night => [
      `<defs>${grad('hall', '#5b4a9c', '#8b76cf', '#cbb9f0') + grad('boards', '#f3ddb4', '#fcefd2') + glow('spotlit', '#fff4cf')}</defs>` + fillAll('hall') + `<circle cx="800" cy="200" r="430" fill="url(#spotlit)" opacity=".6"/>` +
      // padded walls, like in a real studio: the soft bumps soak up echoes
      many(4, r => many(26, i => { const x = 180 + i * 50, y = 20 + r * 50; return x > 540 && x < 1020 ? '' : slab(x, y, 46, 46, '#7a66bd', 7) + shape(`M${x + 4} ${y + 42}L${x + 23} ${y + 20}L${x + 42} ${y + 42}z`, '#6b58ad') + shape(`M${x + 4} ${y + 4}L${x + 23} ${y + 22}L${x + 4} ${y + 42}z`, '#8d7ad0'); })) +
      // a big round window in the back wall, with a picture of a sound wave under it
      orb(800, 140, 116, 116, '#e0a562', 9) + oval(800, 140, 104, 104, night ? '#101A4C' : '#9fdcf7') + (night ? stars(22, 716, 884, 60, 220) + move(836, 104, moonArt(26)) : oval(842, 102, 24, 24, '#ffe98a')),
      moving('hover', 780, 160, cloudy(0, 0, .5), 28),
      line('M800 40V240M700 140H900', '#e0a562', 8) +
      slab(596, 270, 408, 62, '#3b3358', 12, 'stroke="#2a2440" stroke-width="5"') + line('M612 301H988', '#5d5580', 2) + line(many(48, i => `${i ? 'L' : 'M'}${612 + i * 8} ${f1(301 + Math.sin(i * .9) * 22 * Math.sin(i / 47 * 3.14))}`), '#6FF0C0', 4) +
      // organ pipes on the left, a gong on the right
      many(7, i => { const h = 120 + [0, 26, 50, 70, 50, 26, 0][i]; return brickOf(382 + i * 24, 334 - h, 19, h, i % 2 ? '#e9c25a' : '#ffd976', 7, 4) + slab(387 + i * 24, 306, 9, 8, '#7a5a12', 3); }) + brickOf(386, 344, 156, 46, '#8a5230', 4, 5) + slab(398, 356, 132, 22, '#a5673a', 4) + brickOf(374, 326, 180, 20, '#a5673a', 5, 4) +
      line('M1062 388V176H1210V388', '#a5673a', 11) + line('M1100 180V206M1172 180V206', '#7a4a28', 3),
      moving('sway', 1136, 180, orb(0, 78, 54, 54, '#f0b83a', 6) + oval(0, 78, 38, 38, 'none', 'stroke="#c48a18" stroke-width="4"') + oval(0, 78, 15, 15, '#ffdb7a'), 6),
      speaker(296, 392, .96) + speaker(1312, 392, .96) + move(960, 392, line('M-20 2L0-60L20 2M0-60V-128', '#4d4668', 6) + line('M0-126L-26-142', '#4d4668', 6) + orb(-34, -148, 14, 14, '#8b9ab3', 4)) + move(640, 392, line('M-22 2L0-50L22 2M0-50V-84', '#4d4668', 6) + move(0, -96, brickOf(-34, -24, 68, 44, '#fffdf5', 3, 4) + many(4, i => line(`M-27 ${-15 + i * 9}H27`, '#b9b0c4', 1.5)) + oval(-14, 2, 5, 4, '#3b3358') + oval(8, -7, 5, 4, '#3b3358') + line('M-9 2V-13M13-7V-20', '#3b3358', 2.500), 1, -6)),
      // rings from the loudspeakers and the gong
      ...[[296, 336, 0], [1312, 336, 1.5], [296, 256, 2.6], [1312, 256, 3.4]].flatMap(([x, y, t], k) => some(2, i => moving('ripple', x, y, rings(lit(['#ffd9f0', '#cfe6ff'][k % 2]), k < 2 ? 62 : 44), 4.8, t + i * 2.4))), ...some(2, i => moving('ripple', 1136, 258, rings(lit('#ffe9a8'), 78), 7, i * 3.5)),
      moving('beat', 296, 336, oval(0, 0, 14, 14, '#ffb3d1'), 2.4), moving('beat', 1312, 336, oval(0, 0, 14, 14, '#a5d3ff'), 2.4),
      // the stage: a step along the back, then pale boards
      slab(0, 384, 1600, 22, '#a5673a') + slab(0, 384, 1600, 6, '#d99a5c') + `<path fill="url(#boards)" d="M0 ${HORIZON + 4}h1600v500H0z"/>` + many(25, i => line(`M${800 + (i - 12) * 74} ${HORIZON + 8}L${800 + (i - 12) * 172} 900`, '#e6c795', 2.500)) + many(26, i => { const y = HORIZON + 24 + wob(i, 31) * 440, k = Math.floor(wob(i, 32) * 24) - 12, w = 74 + (y - HORIZON) / 500 * 98; return line(`M${f1(800 + k * w)} ${f1(y)}h${f1(w)}`, '#e6c795', 2.500); }) +
      // a round rug with rings on it, like a sound spreading out
      oval(800, 690, 372, 126, '#a893df') + oval(800, 686, 360, 119, '#e3d8fa') + [300, 226, 152, 78].map((r, i) => `<ellipse cx="800" cy="686" rx="${r}" ry="${f1(r * .33)}" fill="none" stroke="${['#c9b8f0', '#f5c3dc', '#bcdcf5', '#f7dc9c'][i]}" stroke-width="10"/>`).join('') + oval(800, 686, 22, 9, '#c9b8f0'),
      // velvet curtains, bunting and hanging stars
      both2(drape('#d9415a')) + shape('M0 0H1600V26Q1500 62 1400 28Q1300 62 1200 28Q1100 62 1000 28Q900 62 800 28Q700 62 600 28Q500 62 400 28Q300 62 200 28Q100 62 0 26z', '#c2344d', 'stroke="#7d1f33" stroke-width="5"') + many(8, i => line(`M${40 + i * 200} 40Q${100 + i * 200} 58 ${160 + i * 200} 40`, '#ffd23e', 5)),
      ...[[430, 74], [530, 104], [1070, 96], [1180, 66]].map(([x, h], i) => moving('sway', x, 40, line(`M0 0V${h - 40}`, '#f3e6c0', 2) + star(0, h - 28, 15, lit('#ffe27a'), 'stroke="#d9a31a" stroke-width="3" stroke-linejoin="round"'), 6 + i, i * 1.4)),
      ...some(9, i => moving('float', 260 + i * 134, 130 + wob(i, 34) * 200, move(0, 0, noteOf(lit(['#fff3c4', '#ffd0e4', '#cdeaff'][i % 3]), i % 2), .8), 8 + i % 4, i * 1.9)),
      ...(night ? [...[420, 800, 1180].map((x, i) => moving('breathe', x, 0, shape('M-14 0H14L130 610Q0 690-130 610z', lit(['#ffd0e4', '#fff1b8', '#cdeaff'][i]), 'opacity=".16"'), 6, i * 2)), ...some(8, i => moving('twinkle', 220 + i * 165, 66 + (i % 2) * 26, glint(6, lit(lampInk[i % 5])), 6, i * 1.4))] : [])
    ]
  }
});
