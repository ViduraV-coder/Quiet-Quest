// Buttons, panels, the microphone and the noise rules.

/* ---------- the scene ---------- */

const sheet = art => `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice">${art}</svg>`;
const nightInk = { body: [.5, 22, 6, 44], lab: [.42, 6, 22, 48], bugs: [.37, 6, 24, 62], clouds: [.42, 10, 22, 62], kitchen: [.5, 16, 14, 40], studio: [.46, 14, 12, 46] }; // how much colour is kept, then the blue or purple added
function paintBackdrop() {
  const s = scenes[store.scene], dim = art => game.night ? dusk(art, nightInk[store.scene]) : art;
  let html = '', still = '', loose = '';
  const flat = () => { if (still) html += sheet(still); still = ''; }, bits = () => { if (loose) html += `<div class="bits">${loose}</div>`; loose = ''; };
  for (const layer of s.draw(game.night)) layer.piece ? (flat(), loose += layer.piece) : (bits(), still += layer);
  flat(); bits();
  $('sky').innerHTML = dim(html);
  $('front').innerHTML = dim(sheet(s.front()));
  $('stage').classList.toggle('late', game.night);
}
function paintScene() {
  $('stage').className = store.scene;
  paintBackdrop();
  measureStage();
  clearStage();
  fillScene();
}
function changeScene(id) {
  if (id === store.scene) return;
  hideBoard();
  saveScene();
  store.scene = id;
  save();
  paintPickers();
  paintScene();
}
const countPals = n => { $('count').textContent = `${n} here`; $('full').hidden = !(game.live && n >= tuning.most); $('squadBtn').setAttribute('aria-label', game.live ? `${n} in this scene. Open my collection` : 'My collection'); };
function checkTime() {
  const h = new Date().getHours(), night = store.light === 'night' || (store.light === 'auto' && (h >= 19 || h < 7));
  if (night === game.night) return;
  game.night = night;
  paintBackdrop();
  if (!calmMotion) $('sky').animate([{ opacity: .2 }, { opacity: 1 }], 1500);
}

/* ---------- microphone ---------- */

let audio = null, stream = null, ear = null, wave = null, timer = 0, lastHeard = 0, awake = null;
const room = { level: 0, over: 0, near: 0, calm: 0, murk: 0, hushed: 0, loud: false, leave: 0, waves: 0, stars: 0, noisy: false, tuning: false, turn: 0 };

async function openMic(id) {
  if (!navigator.mediaDevices?.getUserMedia) throw new DOMException('', isSecureContext ? 'NotSupportedError' : 'SecurityError');
  // turn off the browser's clean-up, it would flatten the very thing we measure
  stream = await navigator.mediaDevices.getUserMedia({ audio: { deviceId: id ? { exact: id } : undefined, echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  audio = new (window.AudioContext || window.webkitAudioContext)();
  await audio.resume();
  ear = audio.createAnalyser();
  ear.fftSize = 2048;
  wave = new Float32Array(ear.fftSize);
  // mostly the range voices are in: a fan's rumble is below it, a cheap microphone's hiss is above it
  const low = audio.createBiquadFilter(), high = audio.createBiquadFilter();
  low.type = 'highpass'; low.frequency.value = 250; high.type = 'lowpass'; high.frequency.value = 5000;
  audio.createMediaStreamSource(stream).connect(low).connect(high).connect(ear);
  hum.heard = []; hum.count = 0;
  stream.getAudioTracks()[0].addEventListener('ended', () => { if (game.live) { finish(); noMic('NotFoundError'); } });
}
function closeMic() {
  stream?.getTracks().forEach(t => t.stop());
  if (audio && audio.state !== 'closed') audio.close();
  stream = audio = ear = wave = null;
}
// The steady sound that's always there: a fan, a heater, the microphone's own hiss. It's learned while playing
// and the volume is measured from it. A fan stays level and a voice goes up and down, which is how they're told
// apart, so talking for a long time never turns into background.
const hum = { heard: [], level: -64, count: 0 };
const share = (list, part) => [...list].sort((a, b) => a - b)[Math.floor((list.length - 1) * part)];
function learnHum(db) { // ten times a second, looking back over 8 seconds
  hum.heard.push(db); if (hum.heard.length > 80) hum.heard.shift();
  hum.count++;
  const quietest = clamp(share(hum.heard, .2), -64, -24), lately = hum.heard.slice(-40);
  if (hum.count <= 20) hum.level = quietest; // the first two seconds
  else if (quietest < hum.level) hum.level = Math.max(quietest, hum.level - .4);
  else if (lately.length === 40 && share(lately, .9) - share(lately, .1) < 4) hum.level = Math.min(clamp(share(lately, .2), -64, -24), hum.level + .6); // four level seconds: something has been switched on
}
function loudness() {
  if (game.deaf) return room.noisy ? 88 : 14 + sin(performance.now() / 700) * 4;
  ear.getFloatTimeDomainData(wave);
  let sum = 0;
  for (const v of wave) sum += v * v;
  const db = 20 * Math.log10(Math.sqrt(sum / wave.length) + 1e-7);
  if (db < -95) return 0; // nothing coming in yet, or the microphone is muted
  learnHum(db);
  return clamp(15 + (db - hum.level) * 85 / (-10 - hum.level), 0, 100); // 15 is just the background, 100 is shouting (-10dB)
}

const reasons = {
  NotAllowedError: "The microphone isn't available. If you've only just allowed it, press Try again. Some apps can't share a microphone, so if you opened this inside one, open it in your browser instead.",
  NotFoundError: 'No microphone was found. Plug one in, or choose a different one below and try again.',
  OverconstrainedError: 'That microphone is no longer available. Choose a different one below and try again.',
  NotReadableError: 'Another app is using the microphone. Close it and try again.',
  SecurityError: 'The microphone only works on a secure (https) address.'
};
async function noMic(name) {
  $('micWhy').textContent = reasons[name] || "The microphone wouldn't start. Please try again.";
  $('startCard').hidden = true;
  $('micCard').hidden = false;
  $('retry').focus();
  try {
    const mics = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'audioinput' && d.deviceId && d.deviceId !== 'default');
    $('micPick').replaceChildren(new Option('Default microphone', ''), ...mics.map((d, i) => new Option(d.label || `Microphone ${i + 1}`, d.deviceId)));
  } catch { /* the default is fine */ }
}
async function start(practice) {
  if (game.live) return;
  $('start').disabled = $('retry').disabled = true;
  try { if (!practice) await openMic($('micPick').value); begin(practice); }
  catch (e) { closeMic(); noMic(e.name); }
  finally { $('start').disabled = $('retry').disabled = false; }
}

/* ---------- a session ---------- */

function begin(practice) {
  Object.assign(room, { level: 0, over: 0, near: 0, calm: 0, murk: 0, hushed: 0, loud: false, stars: 0, noisy: false, tuning: false });
  game.live = true; game.deaf = practice; game.paused = false;
  document.body.classList.add('playing');
  $('home').hidden = true; $('startCard').hidden = false; $('micCard').hidden = true;
  $('dock').hidden = false; $('noise').hidden = !practice;
  $('pause').setAttribute('aria-label', 'Pause'); $('pause').classList.remove('on');
  board.queue = []; board.told = []; board.rest = 0; board.factIn = between(speed().fact); hideBoard();
  measureStage(); clearStage(); fillScene();
  lastHeard = performance.now();
  clearInterval(timer);
  timer = setInterval(listen, 100);
  stayAwake(); showControls();
}
function finish() {
  saveScene();
  clearInterval(timer); room.turn++;
  game.live = game.deaf = game.paused = false;
  closeMic();
  awake?.release().catch(() => {}); awake = null;
  document.body.classList.remove('playing', 'bare');
  $('murk').style.opacity = 0; $('dock').hidden = $('tune').hidden = true; $('home').hidden = false;
  $('stage').classList.remove('disco'); board.queue = []; hideBoard();
  measureStage(); clearStage();
  $('start').focus();
}
function listen() {
  const now = performance.now(), dt = Math.min((now - lastHeard) / 1000, 1), r = room;
  lastHeard = now;
  const raw = game.paused && !r.tuning ? 0 : loudness();
  r.level += (raw - r.level) * (raw > r.level ? .45 : .18);
  $('fill').style.transform = `scaleX(${(r.level / 100).toFixed(3)})`;
  $('meter').classList.toggle('over', r.level > store.goal);
  if (game.paused || r.tuning) return;
  runTimer(dt);
  runBoard(dt);

  const past = r.level - store.goal;
  r.over = past > 0 ? r.over + dt : 0;
  r.near = past > -7 ? r.near + dt : 0;
  r.hushed -= dt;
  if (!r.loud) {
    if (r.near > .6 && r.hushed <= 0 && past < 15) { r.hushed = 12; hush(); tell('Shh, nearly too loud'); }
    if (r.over > (past > 15 ? 1 : 6)) { r.loud = true; r.under = 0; r.leave = .9; r.waves = 0; r.calm = 0; freeze(); tell('Too loud!'); }
  } else {
    r.murk = Math.min(.72, r.murk + dt * .8);
    r.under = past <= 0 ? r.under + dt : 0;
    if (r.under > 1.5) { r.loud = false; r.over = 0; thaw(); tell('Nice and quiet'); } // a breath between words isn't quiet yet
    else if (past > 0 && store.mode === 'hide' && (r.leave -= dt) <= 0) { scareOff(r.waves ? 3 : 1); r.waves++; r.leave = 5; }
  }
  if (!r.loud) {
    r.murk = Math.max(0, r.murk - dt * .3);
    if (past <= 0) r.calm += dt;
    const next = milestones()[r.stars];
    if (next && r.calm >= next) { surprise(r.stars); r.stars++; }
    else if (!next && r.calm > milestones()[2] * 1.5) { r.calm = milestones()[2] + 1; surprise(1); }
  }
  $('murk').style.opacity = r.murk.toFixed(2);
}
const tell = words => { $('news').textContent = words; };
async function stayAwake() {
  try { if (game.live && !awake) { awake = await navigator.wakeLock.request('screen'); awake.addEventListener('release', () => { awake = null; }); } } catch { /* not supported, no harm done */ }
}
setInterval(saveScene, 5000);
addEventListener('pagehide', saveScene);
document.addEventListener('visibilitychange', () => { if (document.hidden) saveScene(); if (!document.hidden && game.live) { audio?.resume(); stayAwake(); } });

/* ---------- measuring the room ---------- */

async function hear(words, turn) {
  const heard = [];
  $('tuneText').textContent = words;
  for (let n = 5; n > 0; n--) {
    $('tuneNum').textContent = n;
    for (let i = 0; i < 10; i++) { await new Promise(r => setTimeout(r, 100)); if (turn !== room.turn) return null; if (n < 5) heard.push(room.level); }
  }
  return heard.sort((a, b) => a - b)[Math.floor(heard.length * .7)];
}
async function measureRoom() {
  if (!game.live || game.deaf || room.tuning) return;
  $('setDlg').close();
  const turn = ++room.turn;
  room.tuning = true; $('tune').hidden = false;
  const low = await hear('Everyone as quiet as you can', turn), high = low === null ? null : await hear('Now talk at a normal volume', turn);
  if (high === null) return;
  const clear = high - low > 6;
  if (clear) setGoal(low + (high - low) * .5);
  $('tuneText').textContent = clear ? 'All set. The goal now fits this room.' : "Those two sounded the same, so the goal hasn't changed. Try moving closer.";
  $('tuneNum').textContent = '';
  await new Promise(r => setTimeout(r, 2600));
  if (turn !== room.turn) return;
  $('tune').hidden = true; room.tuning = false; room.over = room.near = 0;
}

/* ---------- buttons ---------- */

const levels = [['Silent', 26], ['Whispers', 42], ['Quiet talking', 58]];
function setGoal(v) {
  store.goal = Math.round(clamp(v, 8, 92));
  $('goal').value = store.goal;
  $('levels').querySelectorAll('input').forEach(i => { i.checked = Number(i.value) === store.goal; });
  save();
}
function options(box, list, now, change) {
  $(box).innerHTML = list.map(([name, v]) => `<label><input type="radio" name="${box}" id="${box}-${String(v).replace('.', '')}" value="${v}"${v === now ? ' checked' : ''}><span>${name}</span></label>`).join('');
  $(box).addEventListener('change', e => { change(e.target.value); save(); });
}
options('levels', levels, store.goal, v => setGoal(Number(v)));
options('speeds', [['Real speed', 'real'], ['Fast, for testing', 'fast']], store.speed, v => { store.speed = v; clockwork.nextPal = between(speed().every); });
$('speedBox').hidden = !tuning.testing;
options('modes', [['They run away', 'hide'], ['The scene pauses', 'wait']], store.mode, v => { store.mode = v; });
options('lights', [['Match the clock', 'auto'], ['Always day', 'day'], ['Always night', 'night']], store.light, v => { store.light = v; checkTime(); });
$('goal').addEventListener('input', e => setGoal(Number(e.target.value)));

$('start').onclick = $('retry').onclick = () => start(false);
$('practice').onclick = () => start(true);
$('pause').onclick = () => { game.paused = !game.paused; $('pause').classList.toggle('on', game.paused); $('pause').setAttribute('aria-label', game.paused ? 'Resume' : 'Pause'); };
$('tuneBtn').onclick = measureRoom;

const noise = $('noise');
noise.addEventListener('pointerdown', e => { noise.setPointerCapture(e.pointerId); room.noisy = true; });
noise.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); room.noisy = true; } });
for (const type of ['pointerup', 'pointercancel', 'keyup', 'blur']) noise.addEventListener(type, () => { room.noisy = false; });
noise.addEventListener('contextmenu', e => e.preventDefault());

/* ---------- full screen: just the scene and the messages ---------- */

// The controls slip away. A tap, a key or moving the mouse brings them back for a few seconds.
let peek = 0;
const isFull = () => document.body.classList.contains('full');
function showControls() {
  clearTimeout(peek);
  document.body.classList.remove('bare');
  if (!isFull() || !game.live) return;
  peek = setTimeout(() => {
    const busy = document.querySelector('dialog[open]') || room.noisy || room.tuning || game.paused || Object.values(pops).some(p => !$(p).hidden);
    if (busy) showControls(); else { document.activeElement?.blur(); document.body.classList.add('bare'); }
  }, 3500);
}
function setFull(yes) {
  document.body.classList.toggle('full', yes);
  $('fullBtn').setAttribute('aria-label', yes ? 'Leave full screen' : 'Full screen');
  measureStage(); showControls();
}
$('fullBtn').onclick = async () => {
  if (isFull()) { if (document.fullscreenElement) await document.exitFullscreen().catch(() => {}); setFull(false); return; }
  try { await document.documentElement.requestFullscreen(); } catch { /* some tablets won't: hiding the controls still works */ }
  setFull(true);
};
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) setFull(false); });
document.addEventListener('click', showControls);
document.addEventListener('keydown', showControls);
document.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && (e.movementX || e.movementY)) showControls(); });

/* ---------- reset and timer ---------- */

let sure = 0;
$('reset').onclick = () => {
  if (!sure) { $('reset').textContent = 'Sure?'; sure = setTimeout(() => { sure = 0; $('reset').textContent = 'Reset'; }, 2600); return; }
  clearTimeout(sure); sure = 0;
  $('reset').textContent = 'Reset';
  hideBoard();
  Object.assign(room, { calm: 0, stars: 0, loud: false, murk: 0, over: 0 });
  clearStage();
  saveScene();
};

const clock = { left: 0 };
$('minutes').innerHTML = [5, 10, 15, 20, 30].map(m => `<button data-min="${m}">${m} min</button>`).join('') + '<button data-min="0">Off</button>';
$('minutes').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; clock.left = Number(b.dataset.min) * 60; showTimer(); popups(); });
function showTimer() { const s = Math.ceil(clock.left); $('clock').hidden = !clock.left; $('clock').className = ''; $('clock').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
function runTimer(dt) {
  if (!clock.left) return;
  clock.left = Math.max(0, clock.left - dt);
  showTimer();
  if (!clock.left) { $('clock').hidden = false; $('clock').className = 'done'; $('clock').textContent = "Time's up, well done!"; surprise(1); setTimeout(() => { if (!clock.left) $('clock').hidden = true; }, 7000); }
}

/* ---------- the board: facts, captions and new friends ---------- */

// One card at the top of the screen, one thing at a time. It comes and goes by itself: nothing to press or answer.
// It stays up long enough to read, then there's a rest before the next one, so there's time to watch and think.
const board = { left: 0, rest: 0, showing: '', queue: [], factIn: 0, told: [] };
const boardFree = () => !board.showing && board.rest <= 0 && !board.queue.length;
const readTime = words => { const r = tuning.reading; return clamp(r.settle + words.split(' ').length * r.word, r.least, r.longest); };
function hideBoard() { if (board.showing) board.rest = speed().rest; $('board').hidden = true; $('board').className = ''; board.left = 0; board.showing = ''; }
function showBoard(kind, who, words, name = '') {
  $('board').className = kind;
  $('boardBody').innerHTML = `<div class="who">${who.map(portrait).join('')}</div><p>${name ? `<b>${name}</b>` : ''}${words}</p>`; // only ever our own words from lessons.js
  $('board').hidden = false;
  board.showing = kind; board.left = readTime(`${name} ${words}`.trim());
}
function pointOut(id) { // the one on the card gives a wave, so he can find them. False if they've gone
  const them = pals.filter(c => c.id === id && c.state !== 'flee');
  const c = them.findLast(p => p.state === 'free');
  if (c) play(function* () { c.do('wave'); fx('star', ...c.at(0, 170), 6); yield 2.4; }, [c], 'solo');
  return them.length > 0;
}
function teach(key, cast) { // what's happening in a meeting, in one line. Skipped if he's still reading or resting
  if (!game.live || !Object.hasOwn(lessons, key) || !boardFree()) return;
  // the pictures must match the words: "meets anyone" lessons are only about the first one, not whoever was passing
  showBoard('lesson', !cast ? ['butterfly'] : key.endsWith('*') ? [key.split('+')[0]] : [...new Set(cast.map(c => c.id))], lessons[key]);
}
function introduce(id) { // someone he's never met: wait in line for the board, two at most
  board.queue.push(id);
  if (board.queue.length > 2) board.queue.shift();
}
function tellFact() { // about somebody he can see, starting with the ones he hasn't heard about
  const here = [...new Set(pals.filter(c => c.state !== 'flee').map(c => c.id))];
  if (!here.length) return;
  if (here.every(id => board.told.includes(id))) board.told = [];
  const id = pickFrom(here.filter(x => !board.told.includes(x)));
  board.told.push(id);
  pointOut(id);
  showBoard('fact', [id], facts[id], crew[id].name);
}
function runBoard(dt) {
  if (document.querySelector('dialog[open]')) return;
  if (board.showing) { if ((board.left -= dt) <= 0) hideBoard(); } else board.rest -= dt;
  if (room.loud) { if (board.showing) hideBoard(); return; }
  board.factIn -= dt;
  if (board.showing || board.rest > 0 || running('meet') || running('show') || running('grow')) return; // never talk over a story
  if (board.queue.length) {
    const id = board.queue.shift();
    if (crew[id].in === store.scene && pointOut(id)) { board.told.push(id); showBoard('new', [id], facts[id], `New: ${crew[id].name}!`); }
  } else if (board.factIn <= 0) { tellFact(); board.factIn = between(speed().fact); }
}

/* ---------- scene menus and small popups ---------- */

const tints = { body: '#ff9fb0', lab: '#8fe0cc', bugs: '#a8dd8a', clouds: '#a9d8f5', kitchen: '#ffd08a', studio: '#c9b8f7' };
const sceneRow = id => `<i style="background:${tints[id]}">${portrait(scenes[id].face)}</i><span><b>${scenes[id].name}</b><small>${scenes[id].about}</small></span>`;
function paintPickers() {
  $('sceneBtn').innerHTML = sceneRow(store.scene) + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10l5 5 5-5"/></svg>';
  $('sceneBtn').setAttribute('aria-label', `Change scene: ${scenes[store.scene].name}`);
  const rows = Object.keys(scenes).map(id => `<button role="menuitemradio" aria-checked="${id === store.scene}" data-id="${id}">${sceneRow(id)}${id === store.scene ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>' : ''}</button>`).join('');
  $('sceneList').innerHTML = $('hopList').innerHTML = rows;
}
const pops = { sceneBtn: 'sceneList', hopBtn: 'hopList', timerBtn: 'timerPop' };
function popups(show) { // opens one, closes the rest
  for (const [btn, box] of Object.entries(pops)) { const yes = btn === show && $(box).hidden; $(box).hidden = !yes; $(btn).setAttribute('aria-expanded', yes); if (yes) ($(box).querySelector('[aria-checked=true]') || $(box).querySelector('input,button')).focus(); }
}
for (const [btn, box] of Object.entries(pops)) {
  $(btn).onclick = () => popups(btn);
  $(box).addEventListener('keydown', e => {
    if (e.key === 'Escape') { popups(); $(btn).focus(); }
    const all = [...$(box).querySelectorAll('[role=menuitemradio]')], at = all.indexOf(document.activeElement), to = { ArrowDown: at + 1, ArrowUp: at - 1 }[e.key];
    if (all.length && to !== undefined) { e.preventDefault(); all[(to + all.length) % all.length].focus(); }
  });
}
for (const [box, btn] of [['sceneList', 'sceneBtn'], ['hopList', 'hopBtn']]) $(box).addEventListener('click', e => { const id = e.target.closest('button')?.dataset.id; if (id) { changeScene(id); popups(); $(btn).focus(); } });
document.addEventListener('click', e => { if (!e.target.closest('.pop') && !Object.keys(pops).some(b => $(b).contains(e.target))) popups(); });

/* ---------- the collection ---------- */

let shelf = '';
const info = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="8"/><path d="M8 7v5M8 4v.1"/></svg>';
function paintAlbum() {
  const seen = collection(), all = everyoneIn(shelf), got = all.filter(id => seen[id]).length;
  $('squadSum').textContent = `${got} of ${all.length} spotted. Tap anyone to find out more.`;
  $('about').hidden = true; $('album').hidden = $('shelves').hidden = false;
  $('shelves').innerHTML = Object.keys(scenes).map(s => `<button data-shelf="${s}" aria-pressed="${s === shelf}">${scenes[s].name}</button>`).join('');
  $('album').innerHTML = Object.entries(tuning.rarity).filter(([kind]) => tuning.cast[shelf][kind]).map(([kind, r]) => `<h3>${r.name}<button class="info" data-kind="${kind}" aria-label="About ${r.name.toLowerCase()} characters" aria-expanded="false">${info}</button></h3><p class="about" id="about-${kind}" hidden>${r.about}</p><ul class="${kind}">` +
    tuning.cast[shelf][kind].map(id => { const n = Number(seen[id]) || 0; return `<li><button class="tile${n ? '' : ' miss'}" data-id="${id}">${portrait(id)}<b>${crew[id].name}</b><small>${n ? `Seen ${n}x` : 'Not seen yet'}</small></button></li>`; }).join('') + '</ul>').join('');
}
$('shelves').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { shelf = b.dataset.shelf; paintAlbum(); $('album').scrollTop = 0; } });
$('album').addEventListener('click', e => {
  const i = e.target.closest('.info'), t = e.target.closest('button.tile');
  if (i) { const p = $(`about-${i.dataset.kind}`); p.hidden = !p.hidden; i.setAttribute('aria-expanded', !p.hidden); }
  if (t) paintAbout(t.dataset.id);
});
function friendsOf(id) { // everybody they have a special meeting with
  const names = Object.keys(meetings).map(k => k.split('+')).filter(([a, b]) => (a === id || b === id) && b !== '*').map(([a, b]) => a === id ? b : a);
  return [...new Set(names)].map(n => n === id ? `another ${crew[n].name.toLowerCase()}` : crew[n].name.toLowerCase());
}
function paintAbout(id) {
  const n = Number(collection()[id]) || 0, kind = rarityOf(id), pals = friendsOf(id);
  $('about').className = `${kind}${n ? '' : ' miss'}`;
  $('about').innerHTML = `<button id="aboutBack">Back</button>${portrait(id)}<h3>${crew[id].name}</h3><p class="kind">${tuning.rarity[kind].name}</p>` +
    (recipes[id] ? `<p class="recipe">${recipes[id]}</p>` : '') +
    (n ? `<p>${facts[id] || tuning.rarity[kind].about}</p>` : `<p>${recipes[id] ? 'Can you make it happen?' : 'Not seen yet. Stay quiet and they might turn up.'}</p>`) +
    (pals.length ? `<p class="kind">Watch what happens when they meet ${pals.join(' or ')}.</p>` : '') +
    (testing() && game.live ? `<button class="dark" id="fetch" data-id="${id}">Testing: bring them in</button>` : '');
  $('about').hidden = false; $('album').hidden = $('shelves').hidden = true;
  $('aboutBack').focus();
}
$('about').addEventListener('click', e => {
  if (e.target.id === 'aboutBack') { $('about').hidden = true; $('album').hidden = $('shelves').hidden = false; }
  if (e.target.id === 'fetch' && testing()) { $('squadDlg').close(); changeScene(shelf); bringIn(e.target.dataset.id); }
});

/* ---------- panels ---------- */

const opens = (btn, dlg, first) => { $(btn).onclick = () => { first?.(); $(dlg).showModal(); }; };
opens('helpBtn', 'helpDlg');
for (const b of ['privacyBtn', 'privacyBtn2']) opens(b, 'privacyDlg', () => $('helpDlg').close());
for (const b of ['squadBtn', 'albumBtn']) opens(b, 'squadDlg', () => { shelf = store.scene; paintAlbum(); });
opens('setBtn', 'setDlg', () => { const ok = game.live && !game.deaf; $('tuneBtn').disabled = !ok; $('tuneHint').textContent = ok ? 'Five seconds of quiet, then five of normal talking.' : game.deaf ? 'This needs a microphone.' : 'Press Start first, then come back here.'; });
document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); }));

/* ---------- off we go ---------- */

$('hero').innerHTML = `<clipPath id="ring"><circle cx="100" cy="88" r="94"/></clipPath><g clip-path="url(#ring)">${shape('M0-6h200v200H0z', '#ffd25e') + shape('M0 150Q50 126 100 142T200 136V200H0z', '#8fd46a')}${move(52, 52, buildPal('oxygen'), .5) + move(-14, 26, buildPal('whitecell'), .66) + move(98, 64, buildPal('ladybird'), .56)}</g>`;
$('badge').innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3.4 13.2 6.6 3.4 13.6 8Q16 7.3 18.4 8L25.4 3.4 28.6 13.2Q30 16.5 30 20.4 30 28.8 16 28.8 2 28.8 2 20.4 2 16.5 3.4 13.2Z" fill="#FFB547" stroke="#FFB547" stroke-width="1.4" stroke-linejoin="round"/><path d="M6.9 9.2 7.3 6.4 10 8.1zM25.1 9.2 24.7 6.4 22 8.1z" fill="#FFE2A8"/><g stroke="#1A1740" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7.4 15.4 11 23.4 14.6 15.4"/><path d="M17.4 15.4 21 23.4 24.6 15.4"/></g></svg>'; // the viduvish.dev logo
let settleSize = 0;
addEventListener('resize', () => { clearTimeout(settleSize); settleSize = setTimeout(measureStage, 80); measureStage(); });
checkTime();
setInterval(checkTime, 60000);
paintPickers();
setGoal(store.goal);
paintScene();
requestAnimationFrame(frame);
