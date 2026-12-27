// How a character is put together, then the cast of Inside You.
// (crew-lab.js has the elements, crew-bugs.js has the bugs.)
//
// Everyone is drawn on a 200 x 250 sheet, feet at the bottom, facing slightly right, in loose parts:
//   tail, wing, legB, legF, body, head    SVG text. "wing" is the right-hand one, the left is its mirror image
//   arms                                  not drawn here: where the shoulders are and what the arms look like
// game.js turns the parts at JOINTS and bends the arms (see reach below).
// Anything that teaches something is drawn true to life: insects get six legs, spiders eight, atoms textbook colours.

const JOINTS = { head: [100, 146], legB: [80, 200], legF: [120, 200], tail: [70, 196], wing: [116, 150] };

/* ---------- faces ---------- */

const INK = '#1d1a33';
const eye = (x, y, r, skin) => `<g class="open">${oval(x, y, r, r * 1.16, INK) + oval(x - r * .3, y - r * .42, r * .42, r * .42, '#fff') + oval(x + r * .34, y + r * .46, r * .2, r * .2, '#fff', 'opacity=".75"')}</g><g class="lid">${line(`M${x - r} ${y + 1}q${r} ${r * .9} ${r * 2} 0`, INK, 4.5)}</g>`;
const eyes = (gap, y, r, skin) => eye(100 - gap, y, r, skin) + eye(100 + gap, y, r, skin);
const whites = (gap, y, r) => both(oval(100 - gap, y, r * 1.55, r * 1.65, '#fff', `stroke="${INK}" stroke-opacity=".22" stroke-width="3"`)); // behind the eyes of dark characters
const cheeks = (gap, y, c = '#ff6f86') => both(oval(100 - gap, y, 9.5, 6.5, c, 'opacity=".5"'));
const brows = (gap, y, tilt, c = INK) => both(line(`M${100 - gap - 11} ${y - tilt}L${100 - gap + 11} ${y + tilt}`, c, 5.5)); // tilt above zero looks cross, below looks worried
const smile = (y, w = 14, c = INK) => line(`M${100 - w} ${y}q${w} ${w * .95} ${w * 2} 0`, c, 5);
const grin = (y, w = 20, c = '#6b1f3a') => shape(`M${100 - w} ${y}Q100 ${y + 6} ${100 + w} ${y}Q${100 + w * .9} ${y + w * 1.15} 100 ${y + w * 1.15}Q${100 - w * .9} ${y + w * 1.15} ${100 - w} ${y}z`, c) + shape(`M${100 - w + 4} ${y + 1}Q100 ${y + 7} ${100 + w - 4} ${y + 1}l-2 6q${-w + 2} 5 ${-2 * w + 12} 0z`, '#fff') + oval(100, y + w * .92, w * .5, w * .24, '#ff7f93');
const face = s => move(6, 0, s); // turns the face a touch towards where they're heading

// writing on a character has to stay the right way round when they turn, so game.js flips it back
const label = (x, y, words, size = 38, c = '#fff', rimmed = INK) => `<g class="label" data-x="${x}"><text x="${x}" y="${y}" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-weight="800" font-size="${size}" fill="${c}" ${rimmed ? `stroke="${rimmed}" stroke-width="7" stroke-linejoin="round" paint-order="stroke"` : ''}>${words}</text></g>`;

/* ---------- arms and legs ---------- */

// x: how far the shoulders are from the middle, y: how high they are, len and w: length and thickness,
// up: the highest a hand is lifted (lower for big heads, so it goes round the head and not over the face),
// mouth, brow, belly: heights for poses that touch the body, side: how far out the head goes, hug: for groups, how far out their own face is, held: something in the near hand
const arms = (c, more = {}) => ({ c, x: 68, y: 142, len: 62, w: 13, up: 150, mouth: 136, brow: 92, belly: 180, ...more });
const small = { size: .8 }, big = { size: 1.14 };

const leg = (x, c, w = 15) => line(`M${x} 196V234`, edge(c), w + 8) + line(`M${x} 196V234`, c, w) + orb(x + 5, 239, 16, 9, tone(c, -.1), 5);
const legs = c => ({ legB: leg(80, tone(c, -.14)), legF: leg(120, c) });

// Where an arm goes. side is 1 for the near arm, -1 for the far one, turn is how far the body is tilted.
function shoulder(rig, side, turn = 0) {
  const x = side * rig.x, y = rig.y - 146, a = turn * .01745, c = Math.cos(a), s = Math.sin(a);
  return [100 + x * c - y * s, 146 + x * s + y * c];
}
function aim(rig, side, hand, from) { // a pose's hand position as [angle, reach]
  if (typeof hand[0] === 'number') return [hand[0] > 90 ? 90 + (hand[0] - 90) * (rig.up - 90) / 60 : hand[0], hand[1]];
  // salutes stay beside the head, hands at the mouth sit just under it
  const out = (hand[0] === 'brow' ? rig.side || rig.x : Math.max(rig.hug || -99, 6 * side + hand[1])) - (from[0] - 100) * side, down = rig[hand[0]] + hand[2] - from[1] + (hand[0] === 'mouth' ? rig.w * .8 : 0);
  const turn = Math.atan2(out, down) * 57.2958;
  return [hand[0] === 'brow' && turn < 0 ? turn + 360 : turn, Math.min(1.25, Math.hypot(out, down) / rig.len)];
}
function reach(rig, side, angle, far, from) { // a soft curve from shoulder to hand, elbow kept out of the way
  const a = angle * .01745, l = rig.len * far, out = Math.sin(a) * side, down = Math.cos(a);
  const x = from[0] + out * l, y = from[1] + down * l, tuck = Math.min(1, (-angle - 14) / 40);
  if (tuck > 0) return { x, y, d: `M${f1(from[0])} ${f1(from[1])}Q${f1(x + side * (6 + (1 - tuck) * 20))} ${f1(Math.max(from[1], y) + 16 + tuck * 34)} ${f1(x)} ${f1(y)}` }; // reaching in: the elbow drops, so the arm goes under the face
  const which = angle < 10 ? 1 : angle > 80 ? -1 : 1 - (angle - 10) / 35;
  const bend = Math.sqrt(Math.max(0, rig.len * rig.len - l * l)) * which * .95;
  return { x, y, d: `M${f1(from[0])} ${f1(from[1])}Q${f1((from[0] + x) / 2 + down * side * bend)} ${f1((from[1] + y) / 2 - Math.sin(a) * bend)} ${f1(x)} ${f1(y)}` };
}
const mitt = (c, r) => oval(0, 0, r, r, c, rim(c, 4)) + oval(-r * .25, -r * .3, r * .4, r * .3, '#fff', 'opacity=".35"') + `<g class="finger">${line(`M0 0V${-r * 1.9}`, edge(c), r * .9 + 5) + line(`M0 0V${-r * 1.9}`, c, r * .9)}${oval(0, 0, r * .8, r * .8, c)}</g>`;
function drawArm(rig, side, now) {
  const c = side > 0 ? rig.c : tone(rig.c, -.12), at = now || reach(rig, side, 22, .92, shoulder(rig, side));
  return `<g data-p="${side > 0 ? 'armF' : 'armB'}"><path d="${at.d}" fill="none" stroke="${edge(c)}" stroke-width="${rig.w + 7}" stroke-linecap="round"/><path d="${at.d}" fill="none" stroke="${c}" stroke-width="${rig.w}" stroke-linecap="round"/><g transform="translate(${f1(at.x)} ${f1(at.y)})">${side > 0 && rig.held ? `<g class="held">${rig.held}</g>` : ''}${rig.hand ? (side > 0 ? rig.hand : `<g transform="scale(-1 1)">${rig.hand}</g>`) : mitt(rig.glove || tone(c, .14), rig.w * .78)}</g></g>`;
}

const part = (name, s) => s ? `<g data-p="${name}">${s}</g>` : '';
function buildPal(id) {
  const r = { tail: '', wing: '', legB: '', legF: '', body: '', head: '', arms: null, ...crew[id].art() };
  return part('tail', r.tail) + (r.wing ? part('wingB', flip(r.wing)) + part('wingF', r.wing) : '') +
    `<g data-p="behind">${r.arms ? drawArm(r.arms, -1) + drawArm(r.arms, 1) : ''}</g>` +
    part('legB', r.legB) + part('legF', r.legF) + part('body', r.body) + part('head', r.head) + '<g data-p="infront"></g>';
}
const portrait = id => `<svg viewBox="${crew[id].view || '-14 -8 228 268'}" aria-hidden="true">${buildPal(id)}</svg>`;

/* ---------- Inside You ---------- */

const germBody = (c, y = 60, h = 140) => many(10, i => { const a = i * .6283 + .3, x = 100 + Math.cos(a) * 56, k = y + h / 2 + Math.sin(a) * (h / 2 - 2); return line(`M${f1(x)} ${f1(k)}q${f1(Math.cos(a) * 12 + 5)} ${f1(Math.sin(a) * 12)} ${f1(Math.cos(a) * 24)} ${f1(Math.sin(a) * 24 + 5)}`, edge(c), 6); }) + brickOf(42, y, 116, h, c, 57);
const drop = 'M100 6C112 44 170 84 170 136A70 66 0 0 1 30 136C30 84 88 44 100 6z';

const crew = {
  redcell: { name: 'Red blood cell', in: 'body', gait: 'march', art: () => ({ ...legs('#e2383f'), arms: arms('#ee4a4d', { x: 76 }), head: orb(100, 122, 84, 73, '#f0494c', 7) + oval(103, 126, 56, 45, '#cc2f38') + oval(104, 130, 51, 39, '#df4045') + gloss(50, 82, 20, 10) + face(eyes(23, 118, 14, '#df4045') + cheeks(42, 137, '#ffb9b9') + smile(136, 14, '#5e0f1b')) }) },
  // the bodyguards of the blood, so they get a cap with a badge
  whitecell: { name: 'White blood cell', in: 'body', gait: 'stomp', ...big, art: () => ({ ...legs('#cfc8ef'), arms: arms('#e4dffa', { x: 74, mouth: 140, brow: 94 }), head: solid(bumpy(100, 124, 70, 9, .66, .35), '#f5f2ff', 6) + oval(66, 168, 17, 12, '#c9b0ec') + oval(96, 178, 19, 13, '#b996e3') + oval(130, 168, 17, 12, '#c9b0ec') + face(eyes(26, 116, 14, '#f5f2ff') + brows(27, 95, 4, '#6a5a8e') + cheeks(45, 136) + grin(134, 19)) + solid('M42 70Q36 24 100 20Q164 24 158 70Q100 54 42 70z', '#3f6fd8') + solid('M46 72Q104 52 172 76Q152 88 104 74Q66 66 46 72z', '#28488f', 5) + star(102, 42, 13, '#ffd94a') }) },
  // sticky and spiky once they get to work, with a plaster to show the job
  platelet: { name: 'Platelet', in: 'body', gait: 'zoom', ...small, art: () => ({ ...legs('#eda92a'), arms: arms('#f7bb3c', { x: 62 }), head: solid(spiky(100, 122, 68, 96, 11), '#ffc946', 6) + oval(100, 124, 56, 52, '#ffda72') + gloss(66, 88, 15, 8) + face(eyes(24, 120, 14, '#ffda72') + cheeks(41, 139) + smile(138, 13, '#7a4708')) + move(130, 86, slab(-24, -9, 48, 18, '#f6c9a4', 9, rim('#e0a478', 4)) + slab(-9, -9, 18, 18, '#fff3e6', 3) + oval(-3, -3, 1.8, 1.8, '#c98a5e') + oval(4, 3, 1.8, 1.8, '#c98a5e'), 1, 32) }) },
  germ: { name: 'Germ', in: 'body', gait: 'waddle', ...small, art: () => ({ ...legs('#6fb52e'), arms: arms('#86cc3c', { x: 54, mouth: 146 }), head: germBody('#98dc48') + oval(70, 182, 12, 8, '#6fb52e') + oval(124, 184, 9, 6, '#6fb52e') + oval(136, 88, 7, 6, '#6fb52e') + gloss(66, 82, 14, 8) + face(whites(25, 112, 13) + eyes(25, 113, 12, '#98dc48') + brows(26, 87, 6, '#2f5410') + shape('M70 141Q100 134 130 141Q124 168 100 168Q76 168 70 141z', '#2c3a10') + shape('M78 140l7 12 8-13zM108 139l8 12 7-11z', '#fff') + oval(102, 161, 13, 5.5, '#ff7f93')) }) },
  cold: { name: 'Cold virus', in: 'body', gait: 'hop', ...small, art: () => ({ ...legs('#7d55c9'), arms: arms('#8f66da', { x: 60, mouth: 146 }), head: many(11, i => move(100, 122, tube('M0-58V-76', '#8f66da', 7) + orb(0, -84, 13, 9, '#ff8fbd', 4), 1, i * 32.73 + 16)) + orb(100, 122, 66, 64, '#a681ec') + gloss(66, 84, 15, 8) + face(eyes(25, 114, 13, '#a681ec') + brows(26, 91, -5, '#4b2a92') + oval(100, 131, 13, 11, '#ff6f86', rim('#ff6f86', 3)) + shape('M96 140q-5 20 4 26q8-4 5-15q-1-7-2-11z', '#c9f56a', 'stroke="#7fae22" stroke-width="3"') + line('M112 158q8-6 16 0', '#3b1f7c', 5)) }) },
  oxy: { name: 'Oxygen bubble', in: 'body', gait: 'walk', fly: 46, ...small, art: () => ({ arms: arms('#7fd0f5', { x: 74, y: 140, mouth: 138 }), head: orb(100, 126, 80, 78, '#bfeaff', 6) + oval(106, 134, 60, 58, '#dcf5ff', 'opacity=".8"') + gloss(56, 82, 21, 11, -32, .95) + gloss(42, 112, 6, 9, 0, .8) + face(eyes(25, 116, 14, '#dcf5ff') + cheeks(44, 135) + smile(133, 14, '#145a86')) + label(100, 190, 'O₂', 36, '#fff', '#1f7fb4') }) },
  sugar: { name: 'Sugar cube', in: 'body', gait: 'hop', ...small, art: () => ({ ...legs('#f59cc3'), arms: arms('#ffb3d3', { x: 58, y: 146, mouth: 148, brow: 104 }), head: solid('M42 82L66 58H166L148 82z', '#fff', 5) + solid('M148 82L166 58V170L148 196z', '#e8c5da', 5) + slab(42, 82, 106, 114, '#fff4fa', 8, rim('#e8a8c8', 6)) + many(14, i => slab(48 + wob(i, 1) * 90, 90 + wob(i, 2) * 96, 6, 6, i % 2 ? '#ffd3e6' : '#fff', 2)) + star(60, 96, 9, '#fff') + move(-4, 0, eyes(24, 130, 14, '#fff4fa') + cheeks(40, 150) + smile(148, 14, '#8f2f62')) }) },
  snot: { name: 'Snot blob', in: 'body', gait: 'ooze', art: () => ({ arms: arms('#a9d83c', { x: 58, y: 162, mouth: 156, brow: 104, belly: 200, len: 58 }), head: solid('M26 248Q10 222 38 204Q28 150 48 104Q66 60 100 60Q136 60 152 104Q170 150 162 204Q190 222 174 248z', '#c0e94e', 7) + shape('M52 206q3 26 12 26t10-26zM118 204q3 34 13 34t11-34z', '#9ccc34') + gloss(70, 90, 18, 10) + oval(146, 186, 7, 9, '#e6ffa0') + oval(58, 176, 5, 6, '#e6ffa0') + face(eyes(26, 128, 15, '#c0e94e') + cheeks(46, 149) + grin(150, 18, '#4d6614')) }) },
  acid: { name: 'Tummy acid', in: 'body', gait: 'zoom', art: () => ({ ...legs('#e3bd18'), arms: arms('#f3d02a', { x: 64, y: 144, mouth: 150, brow: 104 }), head: solid(drop, '#ffe243', 7) + [[62, 172, 10], [84, 188, 6], [140, 174, 11], [122, 190, 6], [152, 146, 6], [46, 146, 5]].map(b => oval(b[0], b[1], b[2], b[2], '#fffbd0', 'stroke="#d6ae0a" stroke-width="2.500"')).join('') + gloss(76, 74, 9, 20, 24) + face(eyes(25, 126, 14, '#ffe243') + brows(26, 104, 5, '#7a5a00') + grin(147, 20, '#6b4a00')) }) },
  burp: { name: 'Burp', in: 'body', gait: 'walk', fly: 38, art: () => ({ arms: arms('#d6c170', { x: 74, y: 140, mouth: 154 }), tail: oval(38, 214, 12, 9, '#ece0a4') + oval(22, 232, 7, 5, '#ece0a4'), head: solid(bumpy(100, 124, 66, 8, .7, .2), '#ecdf9c', 6) + gloss(64, 80, 18, 10) + face(eyes(27, 112, 14, '#ecdf9c') + both(oval(52, 140, 18, 15, '#f3a673', 'opacity=".8"')) + oval(100, 148, 17, 19, '#5b3a12') + oval(100, 158, 11, 7, '#ff7f93')) }) },
  goodbug: { name: 'Friendly gut bug', in: 'body', gait: 'march', ...small, art: () => ({ ...legs('#1fae9b'), arms: arms('#35cbb6', { x: 54, mouth: 132, brow: 88 }), head: germBody('#54e0ca') + shape('M56 152Q100 166 144 152V176Q140 197 100 197Q60 197 56 176z', '#fff', 'stroke="#1c9b8a" stroke-width="4"') + shape('M100 192q-24-14-17-26q9-9 17 2q8-11 17-2q7 12-17 26z', '#ff5d8a') + gloss(66, 82, 14, 8) + solid('M104 58Q100 38 118 28Q146 26 146 42Q130 60 104 58z', '#7ccf4a', 4) + face(eyes(25, 112, 14, '#54e0ca') + cheeks(41, 131) + smile(128, 15, '#0b4a42')) }) },
  muscle: { name: 'Muscle', in: 'body', gait: 'stomp', ...big, art: () => ({ legB: leg(80, '#b93640', 21), legF: leg(120, '#d6454d', 21), arms: arms('#ec5f64', { side: 58, x: 50, y: 146, len: 74, w: 25, up: 122, mouth: 106, brow: 74, belly: 180, glove: '#ffb7a8' }), body: solid('M44 142Q46 122 72 122H128Q154 122 156 142L138 208Q100 222 62 208z', '#ea5a60', 6) + line('M100 132V206M62 148Q80 162 98 150M138 148Q120 162 102 150M74 176q26 8 52 0M78 194q22 7 44 0', '#b8323d', 4.5), head: orb(100, 84, 50, 45, '#f27074') + solid('M50 72Q100 50 150 72L148 58Q100 36 52 58z', '#ffd23e', 5) + face(eyes(22, 88, 12, '#f27074') + brows(23, 74, 3, '#7a1a22') + grin(103, 17)) }) },
  // a real antibody is shaped like a Y, and the two tips are the sticky part
  antibody: { name: 'Antibody', in: 'body', gait: 'zoom', view: '-24 -18 248 278', art: () => ({ ...legs('#e89a1c'), arms: arms('#f9b534', { side: 50, x: 36, y: 160, len: 54, up: 112, mouth: 144, brow: 108, belly: 186 }), head: solid('M66 206V130Q64 112 50 92L24 50Q18 34 34 28Q50 24 58 38L88 86Q100 100 112 86L142 38Q150 24 166 28Q182 34 176 50L150 92Q136 112 134 130V206Q132 220 100 220Q68 220 66 206z', '#ffc33a', 7) + solid('M22 50L10 30L28 34L36 12L46 26L62 20L58 40Q42 62 22 50z', '#ff8a5c', 5) + solid('M178 50L190 30L172 34L164 12L154 26L138 20L142 40Q158 62 178 50z', '#ff8a5c', 5) + face(eyes(18, 128, 13, '#ffc33a') + cheeks(28, 146) + smile(145, 11, '#7a4708')) + star(100, 188, 13, '#fff', 'opacity=".95"') }) },
  bonebuilder: { name: 'Bone builder', in: 'body', gait: 'march', art: () => { const c = '#f8f0da'; return { ...legs('#dccfa9'), arms: arms('#efe4c6', { side: 66, x: 48, y: 146, mouth: 144, brow: 104, held: slab(-4, -40, 8, 46, '#b5743f', 3, rim('#b5743f', 4)) + slab(-20, -54, 40, 20, '#8f9db0', 5, rim('#8f9db0', 4)) }), head: solid('M60 98Q36 96 36 76Q38 56 60 58Q78 58 82 72H118Q122 58 140 58Q162 56 164 76Q164 96 140 98V172Q166 174 164 194Q162 214 140 212Q122 212 118 198H82Q78 212 60 212Q38 214 36 194Q34 174 60 172z', c, 6) + solid('M46 68Q46 14 100 14Q154 14 154 68z', '#ffb02e', 6) + slab(90, 14, 20, 50, '#ffd27a', 7) + solid('M36 72Q36 62 48 62H156Q168 62 168 72Q168 80 156 80H48Q36 80 36 72z', '#ff9a1f', 5) + face(eyes(22, 122, 14, c) + cheeks(33, 141) + smile(140, 13, '#5b4a28')) }; } },
  memory: { name: 'Memory cell', in: 'body', gait: 'tiptoe', art: () => ({ ...legs('#4f94da'), arms: arms('#74b4ee', { x: 68, mouth: 142, held: move(4, -8, slab(-20, -26, 42, 52, '#fff', 4, rim('#d9464e', 4)) + slab(-24, -28, 40, 54, '#f0565e', 5, rim('#f0565e', 4)) + slab(-16, -18, 24, 5, '#ffd9d9', 2) + slab(-16, -8, 17, 5, '#ffd9d9', 2)) }), head: orb(100, 122, 74, 73, '#92caf8', 6) + oval(104, 178, 36, 13, '#5fa5e6') + gloss(58, 78, 18, 10) + face(eyes(28, 116, 13, '#92caf8') + `<g fill="#fff" fill-opacity=".18" stroke="#26334d" stroke-width="6"><circle cx="72" cy="115" r="24"/><circle cx="128" cy="115" r="24"/></g>` + line('M96 112q4-4 8 0M48 110l-12-5M152 110l8-4', '#26334d', 6) + cheeks(46, 146) + smile(145, 12, '#143a63')) }) },
  neuron: { name: 'Brain cell', in: 'body', gait: 'walk', fly: 36, view: '-60 -26 290 300', art: () => ({ tail: tube('M72 178Q34 184 26 212T-20 240', '#8a4fe0', 11) + many(3, i => orb([52, 27, 6][i], [186, 207, 233][i], 12, 10, '#ffc6ec', 4)) + tube('M-20 240l-20-10M-20 240l-22 6M-20 240l-10 15', '#b98aff', 5), arms: arms('#a878f5', { x: 58, y: 142, mouth: 150, brow: 100 }), head: tube('M70 76Q60 44 40 34M58 56Q44 58 32 72M100 62Q100 30 92 8M97 32Q112 26 116 10M130 76Q140 44 160 34M142 54Q158 58 168 72', '#a878f5', 10) + [[38, 32], [30, 74], [91, 5], [118, 8], [163, 32], [171, 74]].map(p => orb(p[0], p[1], 9, 9, '#ffe95c', 4)).join('') + solid('M100 54Q158 56 166 118Q168 190 100 198Q32 190 34 118Q42 56 100 54z', '#c39bff', 7) + line('M58 96q10-14 24-10M122 82q18-2 24 14M62 176q12 8 22 0M118 178q12 6 22-4', '#a474f0', 5) + gloss(66, 84, 15, 8) + face(eyes(27, 124, 16, '#c39bff') + cheeks(47, 146) + grin(147, 16, '#3b1573')) }) }
};
