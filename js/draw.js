// Small drawing helpers shared by the characters, props and scenery.
// Everything is plain SVG text, so there are no image files to load.
// Light always comes from the top left.

const oval = (x, y, rx, ry, c, more = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" ${more}/>`;
const shape = (d, c, more = '') => `<path d="${d}" fill="${c}" ${more}/>`;
const slab = (x, y, w, h, c, r = 0, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${more}/>`;
const line = (d, c, w = 4) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const flip = s => `<g transform="matrix(-1 0 0 1 200 0)">${s}</g>`;
const both = s => s + flip(s);
const move = (x, y, s, size = 1, turn = 0) => `<g transform="translate(${x} ${y})${turn ? ` rotate(${turn})` : ''}${size === 1 ? '' : ` scale(${size})`}">${s}</g>`;
const many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');

// steady "random" numbers, so the scenery looks the same every time
const wob = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5; return v - Math.floor(v); };

// darker below zero, lighter above
const tone = (hex, by) => '#' + [1, 3, 5].map(i => {
  const full = hex.length === 4 ? hex.replace(/[^#]/g, '$&$&') : hex, v = parseInt(full.slice(i, i + 2), 16);
  return Math.round(by < 0 ? v * (1 + by) : v + (255 - v) * by).toString(16).padStart(2, '0');
}).join('');

const star = (x, y, s, c, more = '') => shape(`M${x} ${y - s}l${s * .3} ${s * .65} ${s * .7} ${s * .1}-${s * .5} ${s * .5} ${s * .13} ${s * .7}-${s * .63}-${s * .34}-${s * .63} ${s * .34} ${s * .13}-${s * .7}-${s * .5}-${s * .5} ${s * .7}-${s * .1}z`, c, more);

/* ---------- solid things: an outline in their own dark colour, and soft shading on top ---------- */
// "sheen" is one shared gradient in index.html. It works on any shape and any colour.

const edge = c => tone(c, -.42);
const rim = (c, w) => `stroke="${edge(c)}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const solid = (d, c, w = 6) => shape(d, c, rim(c, w)) + shape(d, 'url(#sheen)');
const orb = (x, y, rx, ry, c, w = 6) => oval(x, y, rx, ry, c, rim(c, w)) + oval(x, y, rx, ry, 'url(#sheen)');
const brickOf = (x, y, w, h, c, r = 8, k = 6) => slab(x, y, w, h, c, r, rim(c, k)) + slab(x, y, w, h, 'url(#sheen)', r);
const tube = (d, c, w) => line(d, edge(c), w + 7) + line(d, c, w); // a line with an outline: legs, feelers, stalks
const gloss = (x, y, rx = 14, ry = 8, turn = -28, o = .7) => `<ellipse rx="${rx}" ry="${ry}" fill="#fff" opacity="${o}" transform="translate(${x} ${y}) rotate(${turn})"/>`;

const f1 = n => n.toFixed(1);
// a ring of round bumps, like a cloud
const bumpy = (cx, cy, r, n, k = .62, from = 0) => {
  const p = i => { const a = from + i / n * 6.2832; return `${f1(cx + Math.cos(a) * r)} ${f1(cy + Math.sin(a) * r)}`; }, b = f1(2 * r * Math.sin(3.1416 / n) * k);
  return `M${p(0)}${many(n, i => `A${b} ${b} 0 0 1 ${p(i + 1)}`)}z`;
};
// a ring of soft points, like a sun
const spiky = (cx, cy, r, out, n) => {
  const p = (a, q) => `${f1(cx + Math.cos(a) * q)} ${f1(cy + Math.sin(a) * q)}`, s = 6.2832 / n;
  return `M${p(0, r)}${many(n, i => `Q${p(i * s + s * .32, r)} ${p(i * s + s * .5, out)}Q${p(i * s + s * .68, r)} ${p((i + 1) * s, r)}`)}z`;
};
