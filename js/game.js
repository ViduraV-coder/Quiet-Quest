// The stage: who is on it, where they walk, and when the plays in acts.js begin.

// ground: how far down the screen depth d is
const game = { lag: .016, w: 0, h: 0, base: 1, zoom: 1, dpr: 1, night: false, spots: [], hole: null, live: false, held: false, deaf: false, crowd: 1, ground: d => game.back + (game.front - game.back) * d };
let pals = [], plays = [], runaways = [];

function onStage(x, y) { return [game.w / 2 + (x - 800) * game.zoom, game.h - (900 - y) * game.zoom]; }

function measureStage() {
  game.w = innerWidth; game.h = innerHeight;
  game.zoom = Math.max(game.w / 1600, game.h / 900);
  game.base = Math.min(game.h * .2, game.w * .25) / 250; // small enough for a hundred of them, see game.crowd below
  game.back = game.h - (900 - HORIZON - 34) * game.zoom;
  game.front = $('dock').hidden ? game.h - 26 : game.h - (document.body.classList.contains('full') ? 40 : 80);
  const [ox, oy] = onStage(0, 0); // the moving bits of scenery follow the same sheet
  $('sky').style.setProperty('--sheet', `translate(${ox}px,${oy}px) scale(${game.zoom})`);
  game.dpr = Math.min(devicePixelRatio || 1, 2);
  $('fx').width = game.w * game.dpr; $('fx').height = game.h * game.dpr;
  game.spots = scenes[store.scene].spots.map(s => { const [px, py] = onStage(s.x, s.y); return { ...s, u: px / game.w, d: clamp((py - game.back) / (game.front - game.back), 0, 1) }; }).filter(s => s.u > .08 && s.u < .92);
  const hole = scenes[store.scene].hole, at = hole && onStage(hole.x, hole.y);
  game.hole = at && at[0] > game.w * .06 && at[0] < game.w * .94 ? [at[0] / game.w, clamp((at[1] - game.back) / (game.front - game.back), 0, 1)] : null;
}

/* ---------- one character ---------- */

const PARTS = ['head', 'legF', 'legB', 'tail'];
class Pal {
  constructor(id) {
    Object.assign(this, { id, info: crew[id], x: Math.random() < .5 ? -.08 : 1.08, d: rnd(.05, .95), dir: 1, stride: rnd(0, 6), pose: 'idle', since: 0, state: 'free', moving: false, wait: rnd(.5, 2), lift: 0, tiny: 1, big: (crew[id].size || 1) * (rarityOf(id) === 'legendary' ? 1.15 : 1), age: 0, now: {}, met: -99, lonely: 0, high: 0, air: null, blink: rnd(1, 5), beat: rnd(0, 6) });
    this.dir = this.x < .5 ? 1 : -1;
    this.high = this.info.fly || 0;
    const art = this.info.art();
    this.rig = art.arms; this.legSwing = art.legSwing || 1; this.round = !art.body;
    this.el = document.createElement('div');
    this.el.className = 'pal';
    this.el.innerHTML = `<svg viewBox="0 0 200 250"><ellipse class="shade" cx="100" cy="247" rx="58" ry="11"/><g>${buildPal(id)}</g></svg>`;
    this.svg = this.el.firstChild;
    this.shadow = this.svg.querySelector('.shade');
    this.whole = this.svg.lastChild;
    this.labels = [...this.svg.querySelectorAll('.label')];
    this.ring = this.svg.querySelector('.ring');
    this.p = Object.fromEntries([...this.svg.querySelectorAll('[data-p]')].map(g => [g.dataset.p, g]));
    $('cast').append(this.el);
    this.place();
  }
  get scale() { return game.base * game.crowd * (.68 + .32 * this.d) * this.tiny * this.big; }
  get size() { return this.scale * 200; }
  at(dx, dy) { return [this.px + dx * this.dir * this.scale, this.py - (dy + this.high + this.lift) * this.scale]; }
  do(pose) { if (this.pose !== pose) { this.pose = pose; this.since = 0; } }
  go(x, d, gait = this.info.gait, hurry = 1) {
    Object.assign(this, { tx: x, td: clamp(d, 0, 1), gait, hurry: gait === 'run' ? hurry * 2.5 : hurry, moving: true, walked: 0 });
  }
  say(words, secs = 1.1) { // bubbles live in their own layer, so they stay readable and on top of the crowd
    if (!this.bubble) {
// two can talk in a story. Idle chatter waits its turn: one voice, after a pause, never while he's reading a card
      const story = this.state === 'busy' && ['meet', 'show', 'grow', 'arrive', 'hush'].includes(this.part);
      if (story ? talkers() >= 2 : talkers() || board.showing || clockwork.secs - clockwork.lastTalk < 20 * pace()) return;
      this.bubble = document.createElement('b'); this.bubble.className = 'say'; $('talk').append(this.bubble);
    }
    this.bubble.textContent = words; this.talk = Math.max(secs, 1.2 + words.split(' ').length * .5); // long enough to read
  }
  quiet() { if (this.bubble) clockwork.lastTalk = clockwork.secs; this.bubble?.remove(); this.bubble = null; this.talk = 0; }
  drop() { this.quiet(); this.el.remove(); } // off the stage for good
  hide(yes) { this.el.style.visibility = yes ? 'hidden' : ''; }
  settle() { // back to normal after a play
    Object.assign(this, { state: 'free', wait: rnd(.6, 2.2), air: null, perch: false, moving: false, tiny: 1 });
    this.do('idle'); this.el.style.opacity = ''; this.hide(false);
  }
  leave(scared) {
    if (this.state === 'flee') return;
    this.state = 'flee';
    if (scared) runaways.push(this.id);
    if (this.info.fly) { this.air = 260; } // fliers go up and away, everyone else runs for the nearest side
    this.go(this.x < .5 ? -.12 : 1.12, this.d, scared ? 'run' : undefined, scared ? 1.7 : 1.3);
  }
  update(dt) {
    this.since += dt;
    if (this.rusty > 0) { this.rusty -= dt; this.svg.classList.toggle('rusty', this.rusty > 0); }
    if (this.talk > 0 && (this.talk -= dt) <= 0) this.quiet();
    const frozen = game.held && this.state !== 'flee';
    if (this.moving && !frozen) {
      const dx = (this.tx - this.x) * game.w, dy = (this.td - this.d) * (game.front - game.back), far = Math.hypot(dx, dy * 1.4), pace = .72 * this.size * this.hurry * dt;
      if (Math.abs(dx) > 3) this.dir = dx > 0 ? 1 : -1;
      if (far <= pace + 1 || (this.walked += dt) > 40) { this.x = this.tx; this.d = this.td; this.moving = false; if (this.state === 'flee') this.gone = true; if (this.state === 'free') this.do('idle'); }
      else { this.x += dx / far * pace / game.w; this.d += (this.td - this.d) * pace / far; this.stride += dt * (this.gait === 'run' ? 14 : 7.5) * Math.min(1.3, this.hurry); }
    }
    const roof = (this.py - 60) / this.scale - 235, high = this.air ?? (this.info.fly || 0); // stay under the top edge
    this.high += (Math.max(0, Math.min(high, roof)) - this.high) * Math.min(1, dt * 3);
    this.place();
    this.bend(dt, frozen);
  }
  place() {
    this.px = this.x * game.w; this.py = game.ground(this.d);
    const spot = `translate3d(${this.px.toFixed(1)}px,${this.py.toFixed(1)}px,0) scale(${this.scale.toFixed(3)})`;
    if (spot !== this.was) {
      this.was = spot; this.el.style.transform = spot;
      const z = Math.round(this.py) + 10 + (this.perch ? 3 : 0);
      if (z !== this.z) this.el.style.zIndex = this.z = z;
    }
    if (this.bubble) {
      const w = this.bubble.offsetWidth / 2 + 6, y = this.py - (this.perch || this.info.fly ? 250 : 238) * this.scale - Math.max(0, this.high + this.lift) * this.scale - 10;
      this.bubble.style.transform = `translate(${clamp(this.px, w, game.w - w).toFixed(1)}px,${Math.max(70, y).toFixed(1)}px) translate(-50%,-100%)`;
    }
  }
  bend(dt, frozen) {
    this.owed = (this.owed || 0) + dt;
    if (this.resting) return; // on a full stage, limbs are redrawn every few frames
    dt = this.owed; this.owed = 0; this.beat += dt;
    if (this.labels.length && this.faced !== this.dir) { // letters mustn't end up back to front
      this.faced = this.dir;
      this.labels.forEach(l => l.setAttribute('transform', this.dir < 0 ? `matrix(-1 0 0 1 ${2 * l.dataset.x} 0)` : ''));
    }
    const want = frozen ? poses.scared(this.since) : this.moving ? (gaits[this.gait] ? gaits[this.gait](this) : poses[this.gait](this.since)) : poses[this.pose](this.since, this);
    const n = this.now, ease = Math.min(1, dt * 13), blend = (k, rest, to = want[k]) => n[k] = (n[k] ?? rest) + ((to ?? rest) - (n[k] ?? rest)) * ease;
    for (const k of PARTS) if (this.p[k]) { const turn = blend(k, 0) * (k[0] === 'l' ? this.legSwing : 1); this.p[k].setAttribute('transform', `rotate(${turn.toFixed(1)} ${JOINTS[k][0]} ${JOINTS[k][1]})`); }
    if (this.rig) { this.arm(1, want.F, blend); this.arm(-1, want.B, blend); }
    if (this.p.wingF) this.flap(want);
    if (this.ring) this.whizz();
    const y = blend('y', 0), rot = this.pose === 'tumble' && !this.moving ? n.rot = want.rot : blend('rot', 0), sx = blend('sx', 1), sy = blend('sy', 1);
    const float = this.info.fly && !this.perch ? sin(this.beat * 2) * 6 : 0, up = this.high + this.lift - float;
    this.whole.setAttribute('transform', `translate(100 ${(250 + y - up).toFixed(1)}) rotate(${(rot * this.dir).toFixed(1)}) scale(${(sx * this.dir).toFixed(3)} ${sy.toFixed(3)}) translate(-100 -250)`);
    this.shadow.setAttribute('opacity', clamp(.22 - up / 1200, .06, .22).toFixed(2));
    if ((this.blink -= dt) < -.13) this.blink = rnd(2.5, 6);
    const shut = !frozen && (!!want.shut || this.blink < 0), point = !!want.point && !this.moving;
    if (shut !== this.shut) this.svg.classList.toggle('shut', this.shut = shut);
    if (point !== this.point) this.svg.classList.toggle('point', this.point = point);
  }
  arm(side, hand = [22, .92], blend) { // turn the pose's hand position into a bent arm
    const k = side > 0 ? 'F' : 'B', from = shoulder(this.rig, side, this.round ? this.now.head : 0), [angle, far] = aim(this.rig, side, hand, from);
    const a = blend('a' + k, 22, angle), r = blend('r' + k, .92, far), at = reach(this.rig, side, a, r, from), g = this.p['arm' + k], [rim, skin, end] = g.children;
    rim.setAttribute('d', at.d); skin.setAttribute('d', at.d);
    end.setAttribute('transform', `translate(${f1(at.x)} ${f1(at.y)})${this.rig.held && side > 0 || this.rig.hand ? ` rotate(${f1(clamp(a - 30, -20, 110) * side * .5)})` : ''}`);
    const front = a < -14; // only hands touching the face or tummy are drawn over the body
    if (front !== (g.parentNode === this.p.infront)) (front ? this.p.infront : this.p.behind).append(g);
  }
  flap(want) {
    const fold = this.info.wings === 'fold', still = want.shut || this.perch, t = this.beat, [x, y] = JOINTS.wing;
    const move = fold ? `scale(${f1(100 * (still ? .55 : .8 + sin(t * (this.moving ? 9 : 4)) * .22)) / 100} 1)` : `rotate(${f1(still ? 18 : sin(t * 34) * 9)})`;
    this.p.wingF.setAttribute('transform', `translate(${x} ${y}) ${move} translate(${-x} ${-y})`);
    this.p.wingB.setAttribute('transform', `translate(${200 - x} ${y}) ${fold ? move : `rotate(${f1(still ? -18 : sin(t * 34) * -9)})`} translate(${x - 200} ${-y})`);
  }
  whizz() { // two electrons going round, disappearing behind the atom
    const r = Number(this.ring.dataset.r);
    [this.ring.children[1], this.ring.children[2]].forEach((e, i) => { const a = this.beat * 1.7 + i * 3.1416, x = Math.cos(a) * r, y = sin(a) * 24; e.setAttribute('cx', f1(100 + x * .961 + y * .276)); e.setAttribute('cy', f1(126 - x * .276 + y * .961)); });
  }
}
const talkers = () => $('talk').childElementCount;

/* ---------- running the plays ---------- */

let nowPlaying = null;
const free = () => pals.filter(c => c.state === 'free');
function play(make, cast, kind, args = cast) {
  const it = { run: make(...args), cast, kind, until: 0, spent: 0 };
  cast.forEach(c => { c.part = kind; c.state = 'busy'; c.moving = false; c.do('idle'); });
  it.props = [];
  plays.push(it);
  return it;
}
function stopPlay(it) {
  plays = plays.filter(p => p !== it);
  it.props.forEach(p => p.el.remove());
  props = props.filter(p => !it.props.includes(p));
  it.cast.forEach(c => { c.lift = 0; if (c.state === 'busy') c.settle(); });
}
function runPlays(dt) {
  for (const it of [...plays]) {
    if (!plays.includes(it)) continue;
    it.spent += dt;
    const ready = typeof it.until === 'function' ? it.until(dt) || it.spent > 25 : (it.until -= dt) <= 0;
    if (!ready) continue;
    nowPlaying = it;
    const before = props.length, { value, done } = it.run.next();
    nowPlaying = null;
    it.props.push(...props.slice(before));
    if (done) stopPlay(it); else { it.until = typeof value === 'number' && it.kind === 'meet' ? value * 1.3 : value ?? 0; /* stories go a little slower */ it.spent = 0; }
  }
}
const running = kind => plays.some(p => p.kind === kind);
const busyWith = kind => plays.filter(p => p.kind === kind).length;
const crowded = () => pals.length / 25; // 0 when empty, 4 when there are a hundred

function shake(secs) {
  if (calmMotion) return;
  game.shake = Math.max(game.shake || 0, secs);
}

/* ---------- deciding what happens next ---------- */

const clockwork = { secs: 0, lastTalk: -99, met: {}, lastMeet: -99, meetGap: 8, nextPal: 0, group: 60, passer: 35, check: 0, steps: 0 };
const pace = () => speed().pace;
const between = ([lo, hi]) => rnd(lo, hi);

let queue = [];
function chooseNext() {
  const cast = tuning.cast[store.scene], here = pals.map(c => c.id), one = id => here.includes(id);
  if (!game.live) { // behind the start card everybody gets a turn, in a shuffled order
    queue = queue.filter(id => crew[id].in === store.scene);
    if (!queue.length) queue = walkIns(store.scene).sort(() => Math.random() - .5);
    return queue.pop();
  }
  let roll = Math.random() * 100, kind = 'common';
  for (const [name, r] of Object.entries(tuning.rarity)) { if (roll < r.chance) { kind = name; break; } roll -= r.chance; }
  const special = kind === 'rare' || kind === 'legendary'; // only one of each of these at a time
  const last = pals[pals.length - 1]?.id; // never the same one twice running
  const options = cast[kind].filter(id => id !== last && (!special || !one(id)));
  if (!options.length) return pickFrom(cast.common.filter(id => id !== last));
  // twins are fine, but lean a little towards someone who has a friend here
  const friends = options.filter(id => here.some(h => [`${id}+${h}`, `${h}+${id}`].some(k => Object.hasOwn(meetings, k) && !clockwork.met[k])));
  return pickFrom(friends.length && !special && Math.random() < .35 ? friends : options);
}
const tryout = {}; // without a microphone nothing counts towards his real collection
function remember(id) { // tick them off in the collection, and make a fuss the first time
  if (!game.live) return;
  const box = !testing() && game.deaf ? tryout : collection(), first = !box[id];
  box[id] = (box[id] || 0) + 1;
  save();
  if (first) introduce(id);
}
function bringIn(id = chooseNext(), how = arrive, again = false) {
  const c = new Pal(id);
  pals.push(c);
  play(how, [c], 'arrive');
  if (!again) remember(id);
  return c;
}

function maybeMeet() {
  const k = clockwork, now = k.secs;
  // one story at a time so he can follow it, two at the very most once it's crowded
  if (busyWith('meet') >= (pals.length > 50 ? 2 : 1) || running('show') || running('grow') || now - k.lastMeet < k.meetGap * pace()) return;
  const who = free();
  for (let i = 0; i < who.length; i++) for (let j = i + 1; j < who.length; j++) {
    const a = who[i], b = who[j];
    if (Math.abs(a.px - b.px) > 1.7 * a.size) continue;
    if (Math.hypot(a.px - b.px, (a.py - b.py) * 1.7) > 1.7 * a.size) continue;
    if (now - Math.min(a.met, b.met) < 0 || now - Math.max(a.met, b.met) < 45 * pace()) continue;
    const m = findMeeting(a, b), key = m ? m.key : [a.id, b.id].sort().join('~');
    if (k.met[key] !== undefined && now - k.met[key] < 180 * pace()) continue;
    const fresh = m && k.met[key] === undefined;
    if (fresh && Object.hasOwn(lessons, key) && !boardFree()) continue; // save it for when there's room to explain it
    if (!fresh && Math.random() > .34) { // just a nod in passing
      [a, b].forEach(c => { c.met = now - 30 * pace(); });
      play(function* () { a.dir = a.x < b.x ? 1 : -1; b.dir = -a.dir; a.do('nod'); b.do(pickFrom(['nod', 'wave'])); yield 1.1; }, [a, b], 'nod');
      return;
    }
    k.met[key] = k.lastMeet = now; k.meetGap = rnd(20, 40);
    a.met = b.met = now; a.lonely = b.lonely = 0;
    play(m ? m.play : sayHello, m ? m.cast : [a, b], 'meet');
    teach(key, m?.cast);
    return;
  }
}

function idleChoice(c) {
  const k = clockwork, dull = c.lonely > (game.night ? 28 : 55) * (testing() ? .5 : 1);
  if (dull && busyWith('nap') <= crowded() * 2) { c.lonely = 0; play(nodOff, [c], 'nap'); return; }
  const roll = Math.random(), spot = pickFrom(game.spots.filter(s => (!s.who || s.who === c.id) && !pals.some(o => o !== c && Math.hypot((o.x - s.u) * game.w, o.py - game.ground(s.d)) < o.size * .6)));
  if (roll < .24 && busyWith('solo') < 4) play(habits[c.id], [c], 'solo');
  else if (roll < .37 && spot && !c.info.fly) play(visit, [c], 'solo', [c, spot]);
  else if (roll < .45) { c.do(pickFrom(['look', 'sit', 'hop'])); c.wait = rnd(1.4, 3); }
  else if (roll < .66) { // drift towards someone they've something to do with
    const pal = free().find(o => { const m = o !== c && findMeeting(o, c); return m && !(k.secs - k.met[m.key] < 180 * pace()); });
    if (pal) c.go(clamp(pal.x + (c.x < pal.x ? -.07 : .07), .07, .93), pal.d); else c.go(...landSpot(c));
  } else { // somewhere with a bit of room
    const room = ([x, d]) => Math.min(9999, ...pals.filter(o => o !== c).map(o => Math.hypot((o.x - x) * game.w, (o.d - d) * (game.front - game.back) * 1.6)));
    c.go(...[0, 1, 2, 3, 4].map(() => landSpot(c)).map(s => [room(s), s]).sort((a, b) => b[0] - a[0])[0][1]);
  }
}
const elbowRoom = dt => { // take a step aside if somebody is standing in the same place
  const still = free().filter(c => !c.moving);
  for (let i = 0; i < still.length; i++) for (let j = i + 1; j < still.length; j++) {
    const a = still[i], b = still[j], near = (a.size + b.size) * .36;
    if (Math.abs(a.px - b.px) > near || Math.hypot(a.px - b.px, (a.py - b.py) * 2.2) > near || a.moving || b.moving || Math.random() > dt * 1.5) continue;
    const s = a.px < b.px ? -1 : 1, v = a.d < b.d ? -1 : 1, step = near / game.w;
    a.go(clamp(a.x + s * step, .04, .96), a.d + v * .1, undefined, .8);
  }
};

function direct(dt) { // only while it's quiet
  const k = clockwork;
  k.secs += dt;
  if ((k.nextPal -= dt) <= 0) {
    if (pals.length < tuning.most) bringIn(); // once they're here they stay, only noise sends them away
    k.nextPal = game.live ? between(speed().every) : 4;
  }
  const ready = game.live && !running('show') && !running('grow') && !running('meet') && boardFree() && free().find(c => c.id === 'caterpillar' && c.age > speed().grow);
  if (ready) play(growUp, [ready], 'grow');
  for (const c of pals) c.age += dt;
  for (const c of free()) { c.lonely += dt; if (!c.moving && (c.wait -= dt) <= 0) { c.wait = rnd(1, 3.5) * (1 + crowded()); idleChoice(c); } }
  elbowRoom(dt);
  if ((k.check -= dt) <= 0) { k.check = .3; maybeMeet(); }
  if (!game.live) return;
  if ((k.group -= dt) <= 0 && free().length >= 3 && !running('meet') && !running('show') && !board.showing) { k.group = rnd(240, 340) * pace(); const three = free().slice(0, 5); Math.random() < .6 ? play(parade, three, 'show', [three]) : play(wavey, three, 'show', [three]); }
  if ((k.passer -= dt) <= 0 && free().length && !running('passer') && !running('meet') && !running('show') && !board.showing) { k.passer = rnd(100, 160) * pace() + 6; play(passer, [pickFrom(free())], 'passer'); }
}

// 2, 5 and 10 quiet minutes
const milestones = () => testing() ? [18, 40, 65] : [120, 300, 600];
function surprise(n) {
  plays.filter(p => p.kind !== 'arrive').forEach(stopPlay);
  const cast = free();
  if (n === 0 && cast.length > 1) play(parade, cast.slice(0, 6), 'show', [cast.slice(0, 6)]);
  else if (n === 2 && game.night) cast.slice(0, 12).forEach(c => play(nodOff, [c], 'nap')); // ten quiet minutes at bedtime: they drop off too
  else play(skyShow, cast, 'show', [cast]);
}

/* ---------- noise ---------- */

function hush() { // nearly too loud: a finger to the lips
  plays.filter(p => p.kind !== 'arrive' && p.kind !== 'show').forEach(stopPlay);
  free().forEach((c, i) => play(function* () { yield Math.min(.8, i * .08); c.do('shh'); if (i < 3) c.say('Shh...', 1.8); yield 2.2; }, [c], 'hush'));
}
function freeze() { [...plays].forEach(stopPlay); $('stage').classList.remove('disco', 'grand'); game.held = true; pals.forEach(c => { c.moving = false; c.since = 0; if (c.state !== 'flee' && Math.random() < 3 / pals.length) c.say('!', 1); }); }
function thaw() {
  game.held = false;
  pals.forEach(c => c.state !== 'flee' && c.settle());
  const back = runaways.splice(0).slice(-2);
  clockwork.nextPal = Math.max(clockwork.nextPal, testing() ? 5 : 30);
  setTimeout(() => { if (game.live && !game.held) back.forEach(id => pals.length < tuning.most && bringIn(id, creepBack, true)); }, 2600);
}
const scareOff = n => pals.filter(c => c.state !== 'flee').sort(() => Math.random() - .5).slice(0, n).forEach(c => c.leave(true));

/* ---------- the loop ---------- */

// each scene remembers who was in it, so he can hop between them, reload the page or come back tomorrow
const keep = () => crowds[game.deaf ? 'practice' : 'real'];
const tidy = n => Math.round(n * 1000) / 1000;
function saveScene() {
  if (!game.live) return;
  keep()[store.scene] = pals.filter(c => c.state !== 'flee').map(c => [c.id, tidy(c.x), tidy(c.d), Math.round(c.age)]);
  saveCrowds();
}
function fillScene() {
  if (!game.live) return;
  for (const [id, x, d, age] of keep()[store.scene] || []) { const c = new Pal(id); c.x = clamp(x, .06, .94); c.d = clamp(d, 0, 1); c.age = age; c.high = c.info.fly || 0; c.place(); pals.push(c); }
}
function clearStage() {
  [...plays].forEach(stopPlay);
  $('stage').classList.remove('disco', 'grand');
  pals.forEach(c => c.drop());
  pals = []; plays = []; bits = []; runaways = []; game.held = false; clean = false;
  Object.assign(clockwork, { secs: 0, lastTalk: -99, met: {}, lastMeet: -99, meetGap: 4, nextPal: game.live ? between(speed().first) : .4, group: 200 * pace(), passer: 80 * pace() });
}
let lastFrame = 0, beat = 0, counted = -1;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min((now - lastFrame) / 1000, .06);
  lastFrame = now;
  if (dt <= 0 || game.paused) return;
  if (!game.held) { runPlays(dt); if (game.live || pals.length < 4) direct(dt); else { const n = clockwork.nextPal; clockwork.nextPal = 9; direct(dt); clockwork.nextPal = n; } }
  const want = clamp(1.04 - pals.length * .005, .54, 1); // shrink gently as it fills up
  game.crowd += (want - game.crowd) * Math.min(1, dt * 1.5);
  beat++;
  // someone standing still needs fewer redraws than someone on the move
  game.lag += (dt - game.lag) * .03; // a slow tablet gets fewer redraws, not a slower game
  const lazy = (game.lag > .045 ? 5 : game.lag > .034 ? 3 : game.lag > .024 ? 1 : 0) + (pals.length > 60 ? 4 : pals.length > 25 ? 3 : pals.length > 12 ? 2 : 1);
  pals.forEach((c, i) => { const every = c.moving || c.state !== 'free' ? Math.ceil(lazy / 2) : Math.min(9, lazy * 2 - 1); c.resting = (beat + i) % every > 0; c.update(dt); });
  if (counted !== pals.length) { counted = pals.length; countPals(counted); }
  pals = pals.filter(c => { if (c.gone) c.drop(); return !c.gone; });
  if (game.shake > 0) { game.shake -= dt; $('stage').style.transform = game.shake > 0 ? `translate(${rnd(-4, 4)}px,${rnd(-3, 3)}px)` : ''; }
  drawFx(dt);
}
