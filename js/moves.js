// Body language. Each pose takes the seconds since it began (and the character) and says how to
// hold each part. Anything a pose leaves out goes back to neutral.
//
// Legs, head and tail are turned in degrees. Arms are different: F (the near arm) and B (the far one) say
// where the HAND goes, and game.js bends the arm to reach. Each is one of
//   [angle, reach]        angle away from the body: 0 hangs down, 90 straight out, 170 straight up. Reach 0 to 1
//   ['mouth', out, down]  a place on the body (mouth, brow or belly), nudged outwards and down
// Shoulders sit on the edge of the body, so a hand only crosses the front when a pose asks for a place on it.

const sin = Math.sin, abs = Math.abs;
const step = (c, swing, lift, lean) => { const s = sin(c.stride); return { legF: s * swing, legB: -s * swing, F: [26 - s * swing * .5, .92], B: [26 + s * swing * .5, .92], y: -abs(s) * lift, rot: lean, tail: s * 5 }; };

const gaits = {
  walk: c => step(c, 26, 6, 2),
  march: c => ({ ...step(c, 34, 8, 0), head: 0 }),
  tiptoe: c => ({ ...step(c, 20, 12, 7), F: [78, .7], B: [70, .7] }),
  waddle: c => ({ ...step(c, 18, 4, 0), rot: sin(c.stride) * 7 }),
  stomp: c => ({ ...step(c, 28, 11, 0), rot: sin(c.stride) * 4 }),
  zoom: c => ({ ...step(c, 42, 8, 8), F: [60 + sin(c.stride) * 25, .75], B: [60 - sin(c.stride) * 25, .75] }),
  hop: c => ({ y: -abs(sin(c.stride * .7)) * 28, legF: -16, legB: 14, F: [48 + abs(sin(c.stride * .7)) * 40, .9], B: [48 + abs(sin(c.stride * .7)) * 40, .9], sy: 1 + sin(c.stride * 1.4) * .04 }),
  ooze: c => ({ sx: 1 + sin(c.stride) * .09, sy: 1 - sin(c.stride) * .09, rot: sin(c.stride) * 2, F: [40, .8], B: [40, .8] }),
  run: c => ({ ...step(c, 48, 13, 10), F: [110 + sin(c.stride) * 30, .9], B: [110 - sin(c.stride) * 30, .9] })
};

const up = (t, speed, sway) => 148 + sin(t * speed) * sway;
const poses = {
  idle: t => ({ F: [22 + sin(t * 2) * 4, .92], B: [22 + sin(t * 2) * 4, .92], sy: 1 + sin(t * 2.4) * .014, head: sin(t * .9) * 2.5, tail: sin(t * 1.6) * 5 }),
  look: t => ({ head: -11 + sin(t * 1.2) * 3, F: [30, .9], B: [30, .9] }),
  wave: t => ({ F: [up(t, 9, 20), .96], B: [16, .66], head: sin(t * 4.5) * 4, rot: sin(t * 4.5) * 2 }),
  nod: t => ({ head: Math.max(0, sin(t * 7)) * 11, F: [34, .8], B: [34, .8] }),
  cheer: t => ({ F: [up(t, 10, 12), .98], B: [up(t, 10, 12), .98], y: -abs(sin(t * 5)) * 20, legF: -9, legB: 9 }),
  shh: t => ({ F: ['mouth', 6, 4], B: [16, .66], head: 3, rot: 2, sy: 1 + sin(t * 3) * .01, point: true }),
  scared: t => ({ F: [138, .9], B: [138, .9], rot: sin(t * 40) * 1.4, sy: 1.04, sx: .97 }),
  peek: t => ({ rot: 10 + sin(t * 2) * 4, head: 5, F: [70, .7], B: [30, .8] }),
  sit: t => ({ y: 24, legF: -70, legB: -56, head: sin(t * .8) * 4, F: [30, .72], B: [34, .8] }),
  sleep: t => ({ y: 24, legF: -70, legB: -56, head: 11 + sin(t * 1.5) * 3, sy: 1 + sin(t * 1.5) * .022, F: [14, .85], B: [14, .85], shut: true }),
  yawn: t => ({ head: -9, F: ['mouth', 12, 6], B: [Math.min(1, t * 2) * 135, .95], sy: 1.04, shut: true }),
  guard: t => ({ F: [14, .64], B: [14, .64], head: sin(t * .9) * 6, sy: 1 + sin(t * 2) * .01 }), // hands on hips
  salute: () => ({ F: ['brow', 30, 0], B: [10, .95], head: -2 }),
  swing: t => ({ F: [95 + sin(t * 8) * 40, .97], B: [40, .8], rot: sin(t * 8) * -6, legF: -14, legB: 14 }),
  strain: t => ({ F: [108 + sin(t * 28) * 2, .7], B: [108 - sin(t * 28) * 2, .7], rot: sin(t * 24) * 1.3, legF: -14, legB: 14, sy: .98 }),
  bow: t => ({ rot: 15 * Math.min(1, t * 3), head: 12, F: ['belly', 0, 0], B: [60, .9], y: 3 }),
  jump: t => ({ y: -abs(sin(t * 5)) * 64, legF: -26, legB: 22, F: [128, .95], B: [128, .95] }),
  hop: t => ({ y: -abs(sin(t * 5)) * 26, F: [60, .85], B: [60, .85] }),
  spin: t => ({ sx: Math.cos(t * 9), F: [88, .95], B: [88, .95], y: -8 }),
  tumble: t => ({ rot: (t * 380) % 360, y: -34, F: [40, .5], B: [40, .5], sy: .92 }),
  flop: t => ({ rot: -78, y: 10, legF: -34 + sin(t * 7) * 10, legB: -16 - sin(t * 7) * 10, F: [110, .9], B: [70, .9] }),
  roar: t => ({ head: -13 + sin(t * 30) * 2, rot: -5, F: [112, .85], B: [112, .85], sy: 1.05 }),
  dig: t => ({ rot: 10, F: [70 + sin(t * 8) * 34, .95], B: [44 - sin(t * 8) * 20, .8], head: 6 }),
  eat: t => ({ head: 5 + sin(t * 8) * 4, F: ['mouth', 13, 12 + sin(t * 8) * 4], B: ['mouth', 15, 12 + sin(t * 8) * 4] }),
  warm: t => ({ F: [84 + sin(t * 3) * 6, .92], B: [30, .8], head: sin(t * 1.5) * 4, sy: 1 + sin(t * 2) * .01 }),
  wash: t => ({ F: ['mouth', 30 + sin(t * 8) * 6, -8 + sin(t * 8) * 9], B: [30, .8], head: 5 + sin(t * 5) * 3, shut: true }),
  scope: t => ({ F: ['brow', 34, 2], B: [16, .66], head: sin(t * 1.4) * 5, rot: sin(t * 1.4) * 2 }), // hand shading the eyes
  juggle: t => ({ F: [92 + sin(t * 9) * 26, .82], B: [92 - sin(t * 9) * 26, .82], head: -6, y: -abs(sin(t * 9)) * 4 }),
  dance: t => ({ rot: sin(t * 6) * 8, y: -abs(sin(t * 6)) * 14, F: [92 + sin(t * 6) * 50, .92], B: [92 - sin(t * 6) * 50, .92], legF: sin(t * 6) * 16, legB: sin(t * 6) * 16, head: sin(t * 6) * -6 }),
  float: t => ({ y: -52 + sin(t * 2) * 14, rot: sin(t * 1.3) * 11, legF: -18 + sin(t * 2) * 9, legB: 14, F: [82 + sin(t * 2) * 12, .95], B: [82 - sin(t * 2) * 12, .95] }),
  stop: t => ({ F: [92, 1], B: [14, .64], sy: 1 + sin(t * 3) * .01 }),
  push: t => ({ rot: 11 + sin(t * 5) * 3, legF: -22 + sin(t * 9) * 10, legB: 26 - sin(t * 9) * 10, head: 8, F: [82, .92], B: [40, .8] }),
  nuzzle: t => ({ rot: 7, head: sin(t * 5) * 5, F: [66, .85], B: [30, .85], shut: true }),
  throw: t => ({ F: [40 + 100 * Math.min(1, t * 6), 1], B: [60, .9], rot: -4, y: -6 }),
  dizzy: t => ({ rot: sin(t * 5) * 10, head: sin(t * 5 + 1) * 10, F: [50 + sin(t * 5) * 15, .85], B: [50 - sin(t * 5) * 15, .85], shut: true }),
  squash: t => ({ sy: .7 + abs(sin(t * 5)) * .36, sx: 1.22 - abs(sin(t * 5)) * .25, F: [60, .85], B: [60, .85] }),
  split: t => ({ sx: 1.14 + sin(t * 6) * .2, sy: .9 - sin(t * 6) * .13, F: [60, .85], B: [60, .85] }),
  shrug: t => ({ F: [74, .74], B: [74, .74], head: sin(t * 4) * 7, y: -4 })
};
