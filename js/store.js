// Little helpers and the settings kept in this browser.

const $ = id => document.getElementById(id);
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const pickFrom = list => list[Math.floor(Math.random() * list.length)];
const calmMotion = matchMedia('(prefers-reduced-motion:reduce)').matches;

const KEY = 'shh-squad-2';
const store = { scene: 'body', goal: 42, mode: 'hide', light: 'auto', speed: 'real', found: {}, testFound: {} };
try {
  const old = JSON.parse(localStorage.getItem(KEY));
  if (old && typeof old === 'object') {
    if (Object.hasOwn(scenes, old.scene)) store.scene = old.scene;
    if (Number.isFinite(old.goal)) store.goal = clamp(old.goal, 8, 92);
    if (old.speed === 'fast') store.speed = 'fast';
    if (old.mode === 'wait') store.mode = 'wait';
    if (['day', 'night'].includes(old.light)) store.light = old.light;
    for (const box of ['found', 'testFound']) for (const id of Object.keys(crew)) if (old[box]?.[id] > 0) store[box][id] = Math.floor(old[box][id]);
  }
} catch { /* nothing saved yet, or storage is blocked */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* carry on without it */ } };

// testing keeps its own collection, so his starts empty
const testing = () => tuning.testing && store.speed === 'fast';
const speed = () => testing() ? tuning.test : tuning.real;
const collection = () => store[testing() ? 'testFound' : 'found'];
