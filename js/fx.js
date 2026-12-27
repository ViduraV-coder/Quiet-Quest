// Sparks, smoke, hearts and confetti on one canvas, plus the little props characters use.

const paint = $('fx').getContext('2d');
let bits = [];
const rnd = (a, b) => a + Math.random() * (b - a);
const party = ['#ff5d6d', '#ffd23e', '#46c6bd', '#5aa7f5', '#ff8fc0', '#9b6ff0'];

// v speed, up lift, g gravity, s size, t seconds
const kinds = {
  spark: { look: 'dash', colours: ['#fff', '#ffe256', '#ffb02e'], v: 300, up: 60, g: 500, s: [3, 5], t: .45 },
  star: { look: 'star', colours: ['#ffe256', '#fff6c2', '#ffb7dc'], v: 120, up: 110, g: 160, s: [6, 13], t: 1.1 },
  heart: { look: 'heart', colours: ['#ff5d8a', '#ff8fb3'], v: 50, up: 95, g: -30, s: [9, 16], t: 1.5 },
  puff: { look: 'cloud', colours: ['#fff', '#e9eef5'], v: 90, up: 20, g: -40, s: [14, 28], t: .8 },
  smoke: { look: 'cloud', colours: ['#dfe5ee', '#c4cedb'], v: 24, up: 45, g: -50, s: [9, 18], t: 1.4 },
  dust: { look: 'cloud', colours: ['#e8d9bd', '#d8c6a4'], v: 70, up: 24, g: -10, s: [6, 13], t: .6 },
  dirt: { look: 'dot', colours: ['#8a5a3a', '#b07a4c'], v: 110, up: 190, g: 700, s: [4, 8], t: .8 },
  water: { look: 'dot', colours: ['#8fd6ff', '#49b6ff', '#fff'], v: 26, up: 0, g: 620, s: [4, 7], t: .8 },
  leaf: { look: 'leaf', colours: ['#5cb548', '#2f9a63', '#a5d65a'], v: 70, up: 50, g: 160, s: [6, 11], t: 1.1 },
  ember: { look: 'dot', colours: ['#ffd64a', '#ff8a1f', '#ff5a2a'], v: 60, up: 110, g: -20, s: [3, 7], t: 1.4 },
  gem: { look: 'gem', colours: ['#8ff0ff', '#ff8fe0', '#ffffff', '#5fdcf5'], v: 150, up: 120, g: 420, s: [6, 12], t: 1 },
  bubble: { look: 'ring', colours: ['#ffffff', '#d6f3ff', '#a5e6f7'], v: 50, up: 90, g: -60, s: [5, 13], t: 1.5 },
  slime: { look: 'dot', colours: ['#c4ea5c', '#8dbb2e', '#e6ff9a'], v: 120, up: 130, g: 560, s: [5, 10], t: .9 },
  pollen: { look: 'dot', colours: ['#ffd23e', '#ffe88a'], v: 40, up: 30, g: 60, s: [3, 6], t: 1.4 },
  petal: { look: 'leaf', colours: ['#ff8fc0', '#ffd6e8', '#ffffff'], v: 70, up: 60, g: 70, s: [6, 11], t: 1.8 },
  crumb: { look: 'dot', colours: ['#ffd23e', '#ffe88a'], v: 60, up: 40, g: 500, s: [3, 5], t: .6 },
  coin: { look: 'coin', colours: ['#ffd23e', '#ffe88a'], v: 130, up: 300, g: 800, s: [7, 10], t: 1.1 },
  snow: { look: 'dot', colours: ['#ffffff', '#c9e8fa', '#a5d8f5'], v: 45, up: 10, g: 60, s: [3, 7], t: 2 },
  note: { look: 'note', colours: ['#ff5d6d', '#7a63f0', '#2f9fd8', '#f09a1c'], v: 45, up: 85, g: -20, s: [8, 13], t: 1.8 },
  sound: { look: 'wave', colours: ['#7a63f0', '#2f9fd8', '#ff7a9a'], v: 0, up: 0, g: 0, s: [12, 16], t: 1.3 }, // a sound, drawn as a ring spreading out
  confetti: { look: 'paper', colours: party, v: 190, up: 220, g: 330, s: [6, 11], t: 2 }
};

function fx(kind, x, y, n = 6, aim = {}) {
  const burst = kind.startsWith('burst-'), k = kinds[burst ? kind.slice(6) : kind], z = clamp(game.base, .45, 1.6);
  if (calmMotion) n = Math.ceil(n / 4);
  if (bits.length > 420) return;
  while (n--) {
    const a = Math.random() * 6.283, v = burst ? rnd(120, 330) : Math.random() * k.v;
    bits.push({ look: k.look, x, y, vx: (aim.vx || 0) + Math.cos(a) * v * z, vy: (aim.vy || 0) + (sin(a) * v - (burst ? 0 : k.up)) * z, g: (burst ? 190 : k.g) * z, s: rnd(...k.s) * z, c: pickFrom(burst && kind !== 'burst-ember' ? party : k.colours), t: 0, end: k.t * (burst ? 1.3 : 1) * rnd(.7, 1.15), r: rnd(0, 6), spin: rnd(-6, 6) });
  }
}

const looks = {
  dot: b => { paint.beginPath(); paint.arc(0, 0, b.s, 0, 7); paint.fill(); },
  ring: b => { paint.beginPath(); paint.arc(0, 0, b.s, 0, 7); paint.strokeStyle = b.c; paint.lineWidth = 2.5; paint.stroke(); paint.fillStyle = '#ffffff55'; paint.fill(); },
  wave: b => { paint.globalAlpha *= .6; paint.beginPath(); paint.arc(0, 0, b.s * (1 + b.t / b.end * 7), 0, 7); paint.strokeStyle = b.c; paint.lineWidth = 4; paint.stroke(); },
  note: b => { const s = b.s; paint.rotate(-.2); paint.beginPath(); paint.ellipse(-s * .4, s * .7, s * .6, s * .45, 0, 0, 7); paint.fill(); paint.fillRect(0, -s * 1.3, s * .24, s * 2); paint.beginPath(); paint.moveTo(0, -s * 1.3); paint.quadraticCurveTo(s * .3, -s * .7, s * 1.1, -s * .5); paint.lineTo(s * .24, -s * .5); paint.fill(); },
  cloud: b => { paint.beginPath(); paint.arc(0, 0, b.s * (.6 + b.t / b.end), 0, 7); paint.fill(); },
  dash: b => { paint.rotate(Math.atan2(b.vy, b.vx)); paint.fillRect(-b.s * 3, -b.s / 2, b.s * 6, b.s); },
  paper: b => { paint.rotate(b.r); paint.scale(1, Math.cos(b.r * 2)); paint.fillRect(-b.s / 2, -b.s / 3, b.s, b.s * .7); },
  gem: b => { const s = b.s; paint.rotate(b.r * .3); paint.beginPath(); paint.moveTo(0, -s); paint.lineTo(s * .8, 0); paint.lineTo(0, s); paint.lineTo(-s * .8, 0); paint.fill(); },
  leaf: b => { paint.rotate(b.r); paint.beginPath(); paint.ellipse(0, 0, b.s, b.s * .45, 0, 0, 7); paint.fill(); },
  coin: b => { paint.scale(Math.cos(b.r * 2) || .1, 1); paint.beginPath(); paint.arc(0, 0, b.s, 0, 7); paint.fill(); paint.fillStyle = '#e09a00'; paint.fillRect(-b.s * .2, -b.s * .5, b.s * .4, b.s); },
  star: b => { paint.rotate(b.r); paint.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? b.s * .45 : b.s; paint.lineTo(Math.cos(i * .628) * r, sin(i * .628) * r); } paint.fill(); },
  heart: b => { const s = b.s; paint.beginPath(); paint.moveTo(0, s * .9); paint.bezierCurveTo(-s * 1.5, -s * .1, -s * .7, -s * 1.1, 0, -s * .35); paint.bezierCurveTo(s * .7, -s * 1.1, s * 1.5, -s * .1, 0, s * .9); paint.fill(); }
};
let clean = true;
function drawFx(dt) {
  if (!bits.length && clean) return;
  paint.setTransform(game.dpr, 0, 0, game.dpr, 0, 0);
  paint.clearRect(0, 0, game.w, game.h);
  clean = !bits.length;
  bits = bits.filter(b => (b.t += dt) < b.end);
  for (const b of bits) {
    b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.spin * dt;
    paint.save();
    paint.globalAlpha = Math.min(1, (1 - b.t / b.end) * 2);
    paint.fillStyle = b.c;
    paint.translate(b.x, b.y);
    looks[b.look](b);
    paint.restore();
  }
}

/* ---------- props, drawn round 0,0 with the ground at y = 0 ---------- */

const both0 = s => s + `<g transform="scale(-1 1)">${s}</g>`;
const propArt = {
  bigleaf: () => solid('M-50 2Q-22-46 34-38Q58-34 50-12Q12 24-50 2z', '#74cf52', 5) + line('M-50 2Q0-10 46-26M-14-6l10-20M10-13l14-18M-6-7l14 16M18-16l16 10', '#3f8f34', 3.5),
  web: () => many(8, i => move(0, -70, line('M0 0V-82', '#ffffff', 3.5), 1, i * 45)) + many(4, r => move(0, -70, line(many(9, i => { const a = i * .785, d = 18 + r * 19; return `${i ? 'L' : 'M'}${f1(Math.sin(a) * d)} ${f1(-Math.cos(a) * d)}`; }), '#ffffff', 2.8))) + orb(26, -96, 4, 4, '#c4eefc', 2) + orb(-30, -58, 3.5, 3.5, '#c4eefc', 2),
  cut: () => solid('M-54-6Q-20-24 10-12T54-8Q20 12-8 4T-54-6z', '#c23a48', 5) + shape('M-42-6Q-18-16 10-7T42-7Q16 3-8 0T-42-6z', '#7a1626'),
  clot: () => solid('M-56-6Q-24-34 10-22T56-8Q24 18-8 8T-56-6z', '#d2575c', 5) + many(7, i => orb(-39 + i * 13, -9 + (i % 2) * 7, 9, 8, i % 2 ? '#ffda72' : '#ffc946', 3)),
  chrysalis: () => tube('M-24-122Q0-114 24-122', '#a5703f', 6) + line('M0-117V-98', '#7a5a34', 4) + solid('M0-102Q36-88 30-44Q22-6 0 2Q-22-6-30-44Q-36-88 0-102z', '#9be04e', 6) + line('M-24-64Q0-52 24-66M-26-42Q0-28 26-44M-19-20Q0-10 19-22', '#5fae2c', 4) + oval(-9, -80, 4, 4, '#ffd83e') + oval(9, -80, 4, 4, '#ffd83e') + gloss(-13, -56, 5, 15, 8),
  honeydew: () => solid('M0-34Q14-16 11-7A11 11 0 0 1-11-7Q-14-16 0-34z', '#ffcf5c', 4) + oval(-4, -10, 3, 5, '#fff'),
  dungball: () => orb(0, -31, 30, 30, '#a06c3e', 6) + spots([[-12, -42, 7, 5], [10, -24, 8, 5], [-8, -18, 5, 4]], '#7c4f2a') + gloss(-10, -50, 8, 4),
  barbell: () => brickOf(-54, -8, 108, 7, '#a9b4c4', 3, 4) + both0(brickOf(-66, -34, 15, 60, '#4a5568', 6, 5) + brickOf(-49, -25, 10, 42, '#ef5a5f', 4, 4)),
  letter: () => brickOf(-26, -37, 52, 36, '#fff', 5, 4) + line('M-24-35L0-15L24-35', '#a878f5', 4) + star(0, -10, 8, '#ffd23e'),
  bonebrick: () => brickOf(-31, -23, 62, 21, '#f8f0da', 9, 5) + spots([[-14, -13, 3], [6, -15, 4], [18, -10, 2.5]], '#dccfa9'),
  pan: () => solid('M52-20H128Q136-14 128-8H50z', '#4a5568', 4) + solid('M-62-24H62L50 2Q0 12-50 2z', '#5b6780', 5) + oval(0, -24, 62, 11, '#3a4458', 'stroke="#2b3345" stroke-width="4"'),
  kite: () => line('M0 0Q26 30 4 56T14 104', '#ffffff', 3) + many(3, i => move([13, 8, 6][i], [26, 52, 80][i], shape('M0 0l-11-7v14zM0 0l11-7v14z', lampInk[i + 1]))) + solid('M0-56L36-14L0 34L-36-14z', '#ff6b8b', 5) + shape('M0-52L32-14H0z', '#ffd23e') + shape('M0 30L-32-14H0z', '#5fc8f0'),
  orange: () => move(0, -26, orb(0, 0, 26, 26, '#ff9f38', 5) + gloss(-9, -13, 7, 4) + oval(-6, -1, 3.5, 4, INK) + oval(9, -1, 3.5, 4, INK) + line('M-4 8q6 5 11 0', INK, 3) + solid('M2-24Q12-40 26-34Q20-20 2-24z', '#5cb548', 3)),
  quaver: () => tube('M16 0V-52', '#7a63f0', 6) + solid('M14-56Q18-42 40-36Q50-28 42-12Q38-26 14-30z', '#7a63f0', 4) + orb(0, 2, 20, 15, '#9b86ff', 5) + oval(-5, 1, 3, 4, INK) + oval(7, 1, 3, 4, INK) + line('M-2 8q4 3 7 0', INK, 2.5),
  pea: () => move(0, -26, orb(0, 0, 25, 25, '#9be04e', 5) + gloss(-9, -13, 7, 4) + oval(-6, -1, 3.5, 4, INK) + oval(9, -1, 3.5, 4, INK) + line('M-4 8q6 5 11 0', INK, 3)),
  bubble: () => oval(0, 0, 32, 32, '#c8f2ff', 'opacity=".5"') + oval(0, 0, 32, 32, 'none', 'stroke="#fff" stroke-width="4"') + gloss(-12, -14, 10, 6, -32, .95) + oval(14, 14, 4, 4, '#fff', 'opacity=".7"'),
  seed: () => line('M0 0V-44', '#a87a48', 3) + many(11, i => { const a = -1.25 + i * .25, x = Math.sin(a) * 38, y = -44 - Math.cos(a) * 36; return line(`M0-44L${f1(x)} ${f1(y)}`, '#fff', 2.5) + many(3, k => line(`M${f1(x)} ${f1(y)}l${f1(Math.sin(a + (k - 1) * .6) * 8)} ${f1(-Math.cos(a + (k - 1) * .6) * 8)}`, '#fff', 2)); }) + orb(0, 4, 4, 9, '#a5703f', 3)
};
const spinsRoundMiddle = { pea: -26, orange: -26, dungball: -30 };
let props = [];
function prop(kind, x, y, scale) {
  const el = document.createElement('div');
  el.className = 'prop';
  el.innerHTML = `<svg viewBox="-50 -100 100 100">${propArt[kind]()}</svg>`;
  $('cast').append(el);
  const p = { el, put(px, py, k = 1, turn = 0) { const c = (spinsRoundMiddle[kind] || 0) * scale; el.style.transform = `translate3d(${px}px,${py}px,0) translateY(${c}px) rotate(${turn}deg) translateY(${-c}px) scale(${scale * k})`; el.style.zIndex = Math.round(py) + 12; } };
  p.put(x, y);
  props.push(p);
  return p;
}
