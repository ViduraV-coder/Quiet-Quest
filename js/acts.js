// What the characters do, written as little plays.
// "yield 1.5" waits, "yield there(a)" waits until a has arrived.
// If the room gets loud the game drops the play and tidies up, so nothing here has to check.

const there = (...who) => () => who.every(c => !c.moving);
const over = (secs, each) => { let t = 0; return dt => { t += dt; const k = Math.min(1, t / secs); each(k); return k >= 1; }; };
const mid = (a, b, dy = 120) => [(a.px + b.px) / 2, (a.py + b.py) / 2 - dy * a.scale];

// bring two characters face to face
function* meet(a, b, gap = .8) {
  const [l, r] = a.x <= b.x ? [a, b] : [b, a];
  const half = gap * l.size / game.w / 2, cx = clamp((l.x + r.x) / 2, .1 + half, .9 - half), d = clamp((l.d + r.d) / 2, .15, .95);
  l.go(cx - half, d); r.go(cx + half, d);
  yield there(l, r);
  l.dir = 1; r.dir = -1;
  yield .3;
}

// anyone without a special meeting
function* sayHello(a, b) {
  yield* meet(a, b, 1.2);
  if (Math.random() < .5) { a.do('wave'); yield .4; b.do('wave'); yield 1.2; }
  else { a.do('hop'); b.do('hop'); yield .6; fx('star', ...mid(a, b, 170), 8); yield .8; }
}
function findMeeting(a, b) { // a meeting made for these two beats one that works with anybody
  for (const other of [b.id, '*']) for (const [one, two] of [[a, b], [b, a]]) { const key = `${one.id}+${other === '*' ? '*' : two.id}`; if (Object.hasOwn(meetings, key)) return { key, cast: [one, two], play: meetings[key] }; }
  return null;
}

const pose = (name, secs, after) => function* (c) { c.do(name); if (after) after(c); yield secs; };
const puffing = (name, secs, kind, dx, dy, every = .4) => function* (c) { c.do(name); for (let t = 0; t < secs; t += every) { fx(kind, ...c.at(dx, dy), 2); yield every; } };

function* visit(c, spot) {
  c.go(spot.u, spot.d); yield there(c);
  if (spot.pose === 'sleep') { c.do('yawn'); yield 1.2; c.say('Zzz', 3); }
  if (spot.pose === 'fuel') c.say('Glug glug');
  c.do(spot.pose);
  for (let i = 0; i < 5; i++) { if (spot.pose === 'dig') fx('dust', ...c.at(40, 4), 3); if (spot.pose === 'warm') fx('ember', ...c.at(60, 20), 1); yield .9; }
}
function* nodOff(c) { c.do('sit'); yield 3; c.do('yawn'); yield 1.5; c.do('sleep'); const long = game.night ? 26 : 13; for (let t = 0; t < long; t += 3) { c.say('Zzz', 2); yield 3; } }

/* ---------- three or more together ---------- */

function* parade(cast) {
  const [words, gait] = troop[store.scene], right = cast[0].x < .5, gap = Math.min(.75 * cast[0].size / game.w, .5 / cast.length);
  cast.sort((a, b) => a.x - b.x); if (!right) cast.reverse(); // whoever is nearest the back goes last
  const lead = cast[cast.length - 1];
  cast.forEach((c, i) => c.go(right ? .08 + i * gap : .92 - i * gap, .62)); yield there(...cast);
  lead.say(words, 1.5); cast.forEach(c => { c.dir = right ? 1 : -1; c.do('salute'); }); yield 1.1;
  cast.forEach((c, i) => c.go(right ? .92 - (cast.length - 1 - i) * gap : .08 + (cast.length - 1 - i) * gap, .62, gait, 1.1));
  yield () => { if (Math.random() < .2) fx('dust', lead.px, lead.py, 1); return cast.every(c => !c.moving); };
  cast.forEach(c => { c.do('cheer'); }); fx('confetti', lead.px, lead.py - 200 * lead.scale, 26); yield 1.7;
}
function* wavey(cast) { // a stadium wave
  cast.sort((a, b) => a.x - b.x);
  for (let n = 0; n < 3; n++) for (const c of n % 2 ? [...cast].reverse() : cast) { c.do('cheer'); yield .22; setTimeout(() => c.state === 'busy' && c.do('idle'), 700); }
  yield .8;
}

/* ---------- quiet for a while ---------- */

function* skyShow(cast) {
  const { sky, word, night } = shows[store.scene];
  if (night && game.night) { yield* night(cast); return; }
  cast.forEach(c => c.do('look')); if (cast[0]) cast[0].say(word, 2);
  for (let i = 0; i < 12; i++) { fx('burst-' + sky, game.w * (.12 + Math.random() * .76), game.h * (.1 + Math.random() * .25), 26); if (i === 4) cast.forEach(c => c.do('dance')); yield .5; }
  cast.forEach(c => c.do('cheer')); yield 1.4;
}

/* ---------- something passes through ---------- */

function* passer(c) {
  const kind = scenes[store.scene].passer, right = Math.random() < .5, from = right ? -60 : game.w + 60, to = right ? game.w + 60 : -60, flies = !['pea', 'orange'].includes(kind);
  const p = prop(kind, from, 0, game.base * .9), ground = game.ground(c.d + .06);
  c.say(chatter[kind]); let caught = 0;
  yield over(7, k => {
    const x = from + (to - from) * k; let y = ground;
    if (flies) y -= (190 + sin(k * 30) * 40) * game.base; else y -= abs(sin(k * 22)) * 26 * game.base;
    p.put(x, y, 1, flies ? 0 : k * 1400 * (right ? 1 : -1));
    const u = clamp(x / game.w - (right ? .09 : -.09), .06, .94); if (abs(u - c.x) < .5) c.go(u, c.d, 'run'); 
  });
  c.do('shrug'); yield 1.2;
}

/* ---------- coming and going ---------- */

const landSpot = c => { // somewhere to stand: not too far for anyone already here
  const near = c && c.x > 0 && c.x < 1 && c.state !== 'busy';
  return [near ? clamp(c.x + rnd(-.3, .3), .05, .95) : rnd(.05, .95), near ? clamp(c.d + rnd(-.45, .45), 0, 1) : Math.random()];
};
const fromHole = (kind, words) => function* (c) { const [x, d] = game.hole || landSpot(); c.x = x; c.d = d; c.place(); c.do('jump'); fx(kind, c.px, c.py, 14); if (words) c.say(words); yield 1.2; c.go(...landSpot()); yield there(c); };
const fromSky = (words, pose) => function* (c) { const [x, d] = landSpot(); c.x = x; c.d = d; c.place(); const top = (c.py + 40) / c.scale; c.do(pose); yield over(2, k => { c.lift = (1 - k) * (1 - k) * top; }); fx('dust', c.px, c.py, 6); if (words) c.say(words); yield .5; };
function* arrive(c) {
  if (arrivals[c.id]) { yield* arrivals[c.id](c); return; }
  c.go(...landSpot(c)); yield there(c); c.do('wave'); yield 1.2;
}
function* creepBack(c) { // after a fright: peek round the edge first
  c.x = c.x < .5 ? .015 : .985; c.dir = c.x < .5 ? 1 : -1; c.do('peek'); c.say('Is it safe?', 1.8); yield 2.1;
  c.go(...landSpot(c), 'tiptoe'); yield there(c); c.do('cheer'); yield .9;
}
// a big entrance for the legendary ones
function grandEntrance(kind, words) {
  return function* (c) {
    c.x = -.14;
    $('stage').classList.add('grand');
    c.go(.5, .6, undefined, 1.5);
    yield () => { fx(kind, ...c.at(-50, 60), 2); return !c.moving; };
    shake(.8); c.say(words, 2.2); c.do('cheer');
    for (let i = 0; i < 6; i++) { fx('burst-confetti', game.w * rnd(.2, .8), game.h * rnd(.1, .4), 18); yield .35; }
    $('stage').classList.remove('grand');
  };
}
