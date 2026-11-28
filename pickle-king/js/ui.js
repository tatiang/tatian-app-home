'use strict';
/* ===================== ui: screens, input, loop, saves ===================== */
{
const $ = id => document.getElementById(id);
const UI = { state: 'title', idx: 0, shown: false, hud: {}, toastObj: null, safe: { t: 0, b: 0, l: 0, r: 0 } };
let save = { unlocked: 1, lv: {}, music: true, sfx: true, tip: 0, abil: {}, runs: {}, ended: {}, last: null, t: 0 };
try { Object.assign(save, JSON.parse(localStorage.getItem('pkr2') || '{}')); } catch (e) {}
save.runs = save.runs || {}; save.ended = save.ended || {}; save.abil = save.abil || {}; save.lv = save.lv || {};
if (save.run) { save.runs[save.run.idx] = save.run; save.last = save.run.idx; delete save.run; }
const localPersist = () => { try { localStorage.setItem('pkr2', JSON.stringify(save)); } catch (e) {} };
const persist = () => { save.t = Date.now(); localPersist(); CL.dirty = true; cloudPush(); };

/* ---------- cloud copy of the save: the player's own private slot on claude.ai ---------- */
const CL = { ref: null, busy: false, dirty: false };
function cloudPush() {
  if (!CL.ref || CL.busy || !CL.dirty) return;
  CL.busy = true; CL.dirty = false;
  CL.ref.set({ v: 2, save: JSON.stringify(save) })
    .catch(e => { const c = e && e.code; if (c === 'unavailable' || c === 'resource_exhausted') CL.dirty = true; else CL.ref = null; })
    .then(() => { CL.busy = false; if (CL.dirty) setTimeout(cloudPush, 2500); });
}
function mergeSave(o) {
  if (!o || typeof o !== 'object') return;
  save.unlocked = Math.max(save.unlocked || 1, +o.unlocked || 1);
  for (const id in o.lv || {}) {
    const a = save.lv[id], b = o.lv[id]; if (!b || !Array.isArray(b.stars)) continue;
    if (!a) save.lv[id] = b; else { a.stars = a.stars.map((s, i) => s || b.stars[i] ? 1 : 0); if (b.best) a.best = a.best ? Math.min(a.best, b.best) : b.best; if (b.flawless) a.flawless = true; if (b.fewest != null) a.fewest = a.fewest == null ? b.fewest : Math.min(a.fewest, b.fewest); }
  }
  for (const k in o.abil || {}) if (o.abil[k]) save.abil[k] = true;
  for (const i in o.ended || {}) save.ended[i] = Math.max(save.ended[i] || 0, +o.ended[i] || 0);
  for (const i in o.runs || {}) { const a = save.runs[i], b = o.runs[i]; if (b && b.cp && (!a || (b.at || 0) > (a.at || 0))) save.runs[i] = b; }
  for (const i in save.runs) if ((save.runs[i].at || 0) <= (save.ended[i] || 0)) delete save.runs[i];
  if ((o.t || 0) > (save.t || 0) && o.last !== undefined) save.last = o.last;
}
(async () => {
  try {
    if (!window.claude || typeof window.claude.use !== 'function') return;
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
    if (!db || !user) return;
    const id = await user.id(); if (!id) return;
    const ref = db.doc('data/users/' + id + '/save');
    const snap = await Promise.race([ref.get(), new Promise(r => setTimeout(() => r(null), 10000))]);
    if (!snap) return;
    if (snap.exists) { try { mergeSave(JSON.parse(snap.data().save)); } catch (e) {} localPersist(); }
    CL.ref = ref; CL.dirty = true; cloudPush();
    if (UI.state === 'title') syncTitle(); else if (UI.state === 'levels') buildCards();
  } catch (e) {}
})();
AX.music = save.music !== false; AX.sfx = save.sfx !== false;
const isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
const fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

/* ---------- screens ---------- */
const screens = ['sTitle', 'sLevels', 'sPause', 'sResults', 'sItem', 'sLog', 'sAsk', 'sItems', 'sHelp', 'sSaves'];

/* key names become coloured chips ("red ▲") wherever text is shown */
const KEYRE = /(red[ \u00A0]\u25B2|blue[ \u00A0]\u25CF|yellow[ \u00A0]\u2605|\u25B2|\u25CF|\u2605)/;
function richText(el, text) {
  el.textContent = '';
  text.split(KEYRE).forEach((p, i) => {
    if (!p) return;
    if (i % 2) { const s = document.createElement('span'); s.className = 'kc ' + (p.includes('\u25B2') ? 'r' : p.includes('\u25CF') ? 'b' : 'y'); s.textContent = p; el.appendChild(s); }
    else el.appendChild(document.createTextNode(p));
  });
}
/* small canvas icons drawn with the game's own art */
function icon(draw, mystery, px = 56) {
  const cv = document.createElement('canvas'), d = 2; cv.width = cv.height = px * d; cv.style.width = cv.style.height = px + 'px'; cv.className = 'ico';
  const g = cv.getContext('2d'); g.setTransform(d * px / 24, 0, 0, d * px / 24, px * d / 2, px * d / 2); draw(g);
  if (mystery) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#2a2034'; g.fillRect(0, 0, cv.width, cv.height);
    g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(255,240,200,.75)'; g.font = '700 ' + (px * 0.9) + 'px Fredoka, ui-rounded, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', cv.width / 2, cv.height / 2 + px * 0.06);
  }
  return cv;
}
const drawGemIcon = g => { g.save(); g.scale(1.5, 1.5); drawItem(g, { k: '*', x: 0, y: 0, ph: -G.t * 2.2 }); g.restore(); };
function drawCrownIcon(g) {
  g.fillStyle = '#ffcf4a'; g.beginPath(); g.moveTo(-8, 5); g.lineTo(-8, -3); g.lineTo(-4, 1); g.lineTo(0, -6); g.lineTo(4, 1); g.lineTo(8, -3); g.lineTo(8, 5); g.closePath(); g.fill();
  g.fillStyle = '#e2a72c'; g.fillRect(-8, 3, 16, 2.4); g.fillStyle = '#e74c3c'; g.beginPath(); g.arc(0, 1, 1.6, 0, 6.3); g.fill(); g.fillStyle = '#3498db'; g.beginPath(); g.arc(-4.5, 3, 1, 0, 6.3); g.arc(4.5, 3, 1, 0, 6.3); g.fill();
}
function drawExitIcon(g) { const f = window.exitOpen; window.exitOpen = () => true; g.save(); g.scale(0.66, 0.66); try { drawExit(g, { x: 0, y: 16 }); } finally { window.exitOpen = f; g.restore(); } }
function drawKeyDoorIcon(g) { g.save(); g.scale(0.8, 0.8); drawItem(g, { k: 'b', x: -6, y: 1, ph: 0 }); drawDoor(g, 4, -8, 'b', true, true); g.restore(); }

/* ---------- items: relics (found / still a mystery), treasures, what you're carrying ---------- */
const RELICS = [['1', 'boots', 'Hidden somewhere frozen\u2026'], ['2', 'blade', 'Hidden somewhere overgrown\u2026'], ['3', 'cape', 'Hidden somewhere royal\u2026']];
function itemCard(cv, name, desc, tag, tagCls) {
  const d = document.createElement('div'); d.className = 'inv' + (tagCls === 'myst' ? ' myst' : ''); d.appendChild(cv);
  const t = document.createElement('div'); const b = document.createElement('b'); b.textContent = name; t.appendChild(b);
  if (tag) { const s = document.createElement('em'); s.className = tagCls; s.textContent = tag; b.appendChild(s); }
  const p = document.createElement('span'); richText(p, desc); t.appendChild(p); d.appendChild(t); return d;
}
function openItems() {
  const from = UI.state; if (!['title', 'levels', 'game', 'pause'].includes(from)) return;
  if (from === 'game' && G.state === 'done') return;
  UI.back = from; const inGame = from === 'game' || from === 'pause';
  const box = $('itemList'); box.innerHTML = '';
  const head = t => { const h = document.createElement('h3'); h.textContent = t; box.appendChild(h); };
  if (inGame) {
    head('Carrying in this temple');
    const row = document.createElement('div'); row.className = 'carry';
    const add = (cv, txt) => { const s = document.createElement('div'); s.appendChild(cv); const t = document.createElement('span'); richText(t, txt); s.appendChild(t); row.appendChild(s); };
    add(icon(drawGemIcon, false, 36), G.gems + ' / ' + G.gemsTotal + ' crystals');
    for (const k of ['r', 'b', 'y']) if (G.keys[k] > 0) add(icon(g => drawItem(g, { k, x: 2, y: 0, ph: 0 }), false, 36), KEYNAME[k] + ' key' + (G.keys[k] > 1 ? ' \u00D7' + G.keys[k] : ''));
    if (G.L.dark && G.lantern) add(icon(g => drawLantern(g, 0, 0, 2), false, 36), 'Lantern');
    if (G.pickle) add(icon(g => drawPickle(g, 0, 0, 1.1), false, 36), 'Golden Pickle');
    box.appendChild(row);
  }
  head('Relics');
  for (const [k, ab, hint] of RELICS) {
    const I = ITEMS[k], found = (inGame ? G.abil[ab] : false) || !!save.abil[ab] || (LEVELS.some((L, j) => L.item === I.name && save.lv[L.id]));
    box.appendChild(found ? itemCard(icon(g => drawRelic(g, k, 0, 0, 0.99), false), I.name, isTouch ? I.touch : I.keys, 'Equipped', 'eq') : itemCard(icon(g => drawRelic(g, k, 0, 0, 0.99), true), '???', hint, 'Not found yet', 'myst'));
  }
  head('Treasures');
  const pickle = !!save.lv[3] || (inGame && G.pickle);
  box.appendChild(pickle ? itemCard(icon(g => drawPickle(g, 0, 0, 1.1), false), 'The Golden Pickle', 'Pinched from the Pickle Vault. The Pickle King wants it back.', 'Found', 'eq') : itemCard(icon(g => drawPickle(g, 0, 0, 1.1), true), '???', 'Something very precious, deep in a dark vault\u2026', 'Not found yet', 'myst'));
  const crown = !!save.lv[6];
  box.appendChild(crown ? itemCard(icon(drawCrownIcon, false), 'The Pickle Crown', 'Surrendered by the Pickle King himself. Long live Pip!', 'Won', 'eq') : itemCard(icon(drawCrownIcon, true), '???', 'Worn by royalty. Not given up easily\u2026', 'Not found yet', 'myst'));
  show('sItems'); setState('items'); SFX.play('ui');
}
/* ---------- how to play ---------- */
function openHelp() {
  const from = UI.state; if (!['title', 'levels', 'game', 'pause'].includes(from)) return;
  UI.back = from; const box = $('helpList'); box.innerHTML = '';
  const rows = [
    [drawExitIcon, 'Find the exit door', 'Each temple ends at a glowing golden door. Walk into it to escape. A few exits stay sealed until you finish that temple\u2019s big job.'],
    [drawGemIcon, 'Crystals are treasure', 'They\u2019re optional. Collect every crystal in a temple to earn a star, and some are tucked in tricky spots.'],
    [drawKeyDoorIcon, 'Keys open matching doors', 'A key opens the door with the same color and shape: red \u25B2, blue \u25CF or yellow \u2605.'],
    [g => drawRelic(g, '1', 0, 0, 0.99), 'Relics give Pip new moves', 'mystery', 'Later temples hide relics. Check what you\u2019ve found under Items.'],
    [g => { g.strokeStyle = '#7dffa0'; g.lineWidth = 2.6; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(-6, 0.5); g.lineTo(-1.5, 5); g.lineTo(7, -5); g.stroke(); }, 'Checkpoints', 'Every room saves you on the first safe ground you land on. A mistake only sends you back there.']
  ];
  for (const row of rows) { const myst = row[2] === 'mystery', r = myst ? [row[0], row[1], row[3]] : row; box.appendChild(itemCard(icon(r[0], myst, 48), r[1], r[2])); }
  const st = document.createElement('p'); st.className = 'stars3'; st.textContent = 'Stars per temple: escape \u00B7 every crystal \u00B7 beat the par time \u00B7 plus a platinum star for no deaths'; box.appendChild(st);
  show('sHelp'); setState('help'); SFX.play('ui');
}
function closePanel() {
  const b = UI.back || 'title'; SFX.play('ui');
  if (b === 'game') { show(null); setState('game'); } else if (b === 'pause') { show('sPause'); setState('pause'); }
  else if (b === 'levels') { show('sLevels'); setState('levels'); } else { show('sTitle'); setState('title'); }
}
function show(id) { for (const s of screens) $(s).classList.toggle('hidden', s !== id); }
function setState(s) {
  UI.state = s;
  const inGame = s === 'game';
  $('hud').classList.toggle('hidden', !(s === 'game' || s === 'pause' || s === 'log' || s === 'item' || ((s === 'items' || s === 'help') && (UI.back === 'game' || UI.back === 'pause'))));
  $('touch').classList.toggle('hidden', !(inGame && isTouch));
  if (!inGame) releaseAll();
  if (s === 'title' || s === 'levels' || s === 'results' || s === 'ask' || s === 'saves') { $('toast').classList.remove('show'); $('saved').classList.remove('show'); }
  AX.muted = s === 'pause'; audioApply();
}
function toTitle() {
  loadLevel(0, true); Music.play('title'); show('sTitle'); setState('title'); syncTitle();
}
/* where Continue goes: the temple you were last in, else your newest saved spot, else the next temple to clear */
function continueTarget() {
  if (save.last != null && save.runs[save.last] && LEVELS[save.last]) return { idx: +save.last, run: save.runs[save.last] };
  let best = null;
  for (const i in save.runs) if (LEVELS[i] && (!best || (save.runs[i].at || 0) > (best.run.at || 0))) best = { idx: +i, run: save.runs[i] };
  if (best) return best;
  const next = Math.min((save.unlocked || 1) - 1, LEVELS.length - 1);
  if (next > 0 && !save.lv[LEVELS[next].id]) return { idx: next, run: null };
  return null;
}
const runText = r => 'Room ' + (r.room || '?') + ' · ' + (r.gems || 0) + '/' + (r.gemsTotal || '?') + ' crystals · ' + fmt(r.time || 0);
function syncTitle() {
  const t = continueTarget(), c = $('bCont'), p = $('bPlay');
  c.classList.toggle('hidden', !t); $('sTitle').classList.toggle('hascont', !!t); p.className = t ? 'sec' : 'cta'; p.textContent = t ? 'Choose a temple' : 'Play';
  $('bSaves').classList.toggle('hidden', !Object.keys(save.runs).length);
  if (!t) return;
  const L = LEVELS[t.idx]; c.textContent = 'Continue';
  const sm = document.createElement('small'); sm.textContent = t.run ? 'Temple ' + L.id + ' · ' + L.name + ' · ' + runText(t.run) : 'Next up: Temple ' + L.id + ' · ' + L.name; c.appendChild(sm);
}
function continueGame() { const t = continueTarget(); if (t) startLevel(t.idx, !!t.run); else toLevels(); }
function clearRun(i) { if (save.runs[i]) { delete save.runs[i]; save.ended[i] = Date.now(); } }
function saveRun(note) {
  if (UI.state !== 'game' && UI.state !== 'pause') return; const r = runSnapshot(); if (!r) return;
  save.runs[r.idx] = r; save.last = r.idx; persist();
  if (note && !$('tip').classList.contains('show')) { const el = $('saved');
    /* keep the chip clear of the HUD and speech bubbles: bottom-centre, between the thumb controls */
    el.style.top = 'auto'; el.style.bottom = (UI.safe.b + (RD.portrait ? 18 : 14)) + 'px'; el.style.left = '50%'; el.style.marginLeft = -(el.offsetWidth || 150) / 2 + 'px';
    el.classList.remove('show'); void el.offsetWidth; el.classList.add('show'); clearTimeout(UI.savedT); UI.savedT = setTimeout(() => el.classList.remove('show'), 1700); }
}
function toLevels() {
  if (!G || !G.demo) loadLevel(0, true);
  Music.play('title'); buildCards(); show('sLevels'); setState('levels');
}
/* relics found in earlier temples always come along, so every temple stays beatable */
function grantAbilities(i) {
  for (const k in ABIL) ABIL[k] = !!(save.abil && save.abil[k]);
  for (let j = 0; j < i; j++) { const it = Object.values(ITEMS).find(q => q.name === LEVELS[j].item); if (it) ABIL[it.k] = true; }
}
function startLevel(i, resume) {
  const r = resume && save.runs[i] && save.runs[i].cp ? save.runs[i] : null;
  save.last = i;
  UI.idx = i; UI.shown = false; grantAbilities(i); if (r) restoreRun(r); else loadLevel(i, false); UI.lastCp = G.cp; show(null); setState('game'); syncAbilButtons();
  Music.play(LEVELS[i].music);
  const L = LEVELS[i], b = $('banner');
  const hint = r ? 'Welcome back! Picking up where you left off.' : i === 0 ? (isTouch ? 'Left thumb: run & climb · Right thumb: jump' : 'Arrows or WASD to move · Space to jump') : L.dark ? 'Bring a light.' : L.item ? 'A relic is hidden here: the ' + L.item + '.' : L.needBoss ? 'The Pickle King is waiting.' : '';
  b.innerHTML = '<small>Temple ' + L.id + '</small><b>' + L.name + '</b>' + (hint ? '<em>' + hint + '</em>' : '');
  b.classList.remove('go'); void b.offsetWidth; b.classList.add('go');
  if (RD.portrait && isTouch && !save.tip) { save.tip = 1; persist(); const t = $('tip'); t.textContent = 'Tip: turn your phone sideways to see the whole room'; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 4200); }
  UI.hud = {};
  if (i === 0 && !r && !save.tut) { save.tut = 1; persist(); openHelp(); }
}
function controlsText() {
  if (isTouch) { const a = []; if (G.abil.boots) a.push('tap jump again in mid-air to double-jump'); if (G.abil.blade) a.push('yellow button slashes'); if (G.abil.cape) a.push('purple button dashes'); return a.length ? 'Relics: ' + a.join(' · ') : 'Left thumb runs and climbs · right thumb jumps · down + jump drops through ledges'; }
  const a = ['Move: arrows / WASD', 'Jump: Space / Z']; if (G.abil.blade) a.push('Blade: X / J'); if (G.abil.cape) a.push('Dash: C / K / Shift'); a.push('Messages: M'); a.push('Items: I'); return a.join(' · ');
}
/* every way into a temple goes through here, so a saved game is never replaced without asking */
function startOrAsk(i, back) { if (save.runs[i] && save.runs[i].cp) askRun(i, back); else startLevel(i); }
function askRun(i, back) {
  const L = LEVELS[i], r = save.runs[i]; UI.askIdx = i; UI.askBack = back || 'levels';
  $('askTitle').textContent = 'Temple ' + L.id + ' · ' + L.name;
  $('askInfo').textContent = 'You have a saved game here: room ' + (r.room || '?') + ', ' + (r.gems || 0) + ' of ' + (r.gemsTotal || '?') + ' crystals, ' + fmt(r.time || 0) + ' in. Starting over replaces it.';
  show('sAsk'); setState('ask');
}
function askBack() {
  const b = UI.askBack;
  if (b === 'results') { show('sResults'); setState('results'); } else if (b === 'saves') openSaves(UI.savesBack); else if (b === 'title') toTitle(); else { show('sLevels'); setState('levels'); }
}
/* ---------- saved games: every temple's saved spot, newest first ---------- */
function ago(t) {
  const s = (Date.now() - (t || 0)) / 1000;
  if (!t || s < 0) return ''; if (s < 60) return 'just now'; if (s < 3600) return Math.floor(s / 60) + ' min ago'; if (s < 86400) return Math.floor(s / 3600) + ' hr ago';
  return new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}
function openSaves(back) {
  UI.savesBack = back || UI.state; const box = $('saveList'); box.innerHTML = '';
  const list = Object.keys(save.runs).filter(i => LEVELS[i] && save.runs[i].cp).sort((a, b) => (save.runs[b].at || 0) - (save.runs[a].at || 0));
  if (!list.length) { const d = document.createElement('p'); d.className = 'empty'; d.textContent = 'No saved games yet. Your spot saves at each room\u2019s checkpoint, and when you pause or leave.'; box.appendChild(d); }
  for (const i of list) {
    const L = LEVELS[i], r = save.runs[i], row = document.createElement('div'); row.className = 'saverow';
    const th = thumb(L); th.className = 'savethumb'; row.appendChild(th);
    const info = document.createElement('div'); info.className = 'saveinfo';
    const t = document.createElement('b'); t.textContent = 'Temple ' + L.id + ' · ' + L.name; info.appendChild(t);
    const m = document.createElement('span'); m.textContent = runText(r); info.appendChild(m);
    const keys = ['r', 'b', 'y'].filter(k => r.keys && r.keys[k] > 0).map(k => KEYNAME[k] + ' key');
    if (keys.length) { const k = document.createElement('span'); richText(k, 'Carrying ' + keys.join(', ')); info.appendChild(k); }
    const w = document.createElement('small'); w.textContent = 'Saved ' + ago(r.at); info.appendChild(w);
    row.appendChild(info);
    const btns = document.createElement('div'); btns.className = 'savebtns';
    const go = document.createElement('button'); go.className = 'cta'; go.textContent = 'Continue'; go.onclick = () => { audioInit(); SFX.play('ui'); startLevel(+i, true); };
    const del = document.createElement('button'); del.className = 'sec'; del.textContent = 'Delete';
    del.onclick = () => {
      if (!del.dataset.armed) { del.dataset.armed = '1'; del.textContent = 'Tap again to delete'; del.classList.add('danger'); SFX.play('locked'); setTimeout(() => { if (del.isConnected) { delete del.dataset.armed; del.textContent = 'Delete'; del.classList.remove('danger'); } }, 3000); return; }
      clearRun(+i); if (save.last == i) save.last = null; persist(); SFX.play('ui'); openSaves(UI.savesBack);
    };
    btns.appendChild(go); btns.appendChild(del); row.appendChild(btns); box.appendChild(row);
  }
  show('sSaves'); setState('saves');
}
function closeSaves() { SFX.play('ui'); if (UI.savesBack === 'levels') toLevels(); else toTitle(); }
function pause() { if (UI.state !== 'game' || G.state === 'done') return; saveRun(); $('pauseInfo').textContent = LEVELS[UI.idx].name + ' · ' + G.gems + '/' + G.gemsTotal + ' crystals · ' + fmt(G.time); $('ctrlInfo').textContent = controlsText(); show('sPause'); setState('pause'); syncChips(); }
function resume() { show(null); setState('game'); }

/* ---------- re-read messages for the current room ---------- */
function roomMessages() {
  const out = [];
  for (const sg of G.signs) if (sg.room === G.room && sg.text) out.push({ kind: 'sign', text: sg.text });
  for (const m of G.log) if (m.room === G.room && !out.some(o => o.text === m.text)) out.push(m);
  return out;
}
function openLog() {
  if (UI.state !== 'game' || G.state === 'done') return;
  const box = $('logList'); box.innerHTML = '';
  const ms = roomMessages();
  if (!ms.length) { const d = document.createElement('div'); d.className = 'empty'; d.textContent = 'No messages in this room yet.'; box.appendChild(d); }
  for (const m of ms) { const d = document.createElement('div'); if (m.kind === 'king') d.className = 'king'; const sm = document.createElement('small'); sm.textContent = m.kind === 'sign' ? 'Sign' : m.kind === 'king' ? 'The Pickle King' : 'Note'; d.appendChild(sm); const tx = document.createElement('span'); richText(tx, m.text); d.appendChild(tx); box.appendChild(d); }
  show('sLog'); setState('log'); SFX.play('ui');
}
function closeLog() { if (UI.state !== 'log') return; SFX.play('ui'); show(null); setState('game'); }

/* ---------- relic found ---------- */
function openItem() {
  const k = G.itemGet, I = ITEMS[k]; G.itemGet = null;
  save.abil = save.abil || {}; save.abil[I.k] = true; persist();
  $('iTitle').textContent = 'You found the ' + I.name + '!';
  $('iText').textContent = isTouch ? I.touch : I.keys;
  const cv = $('relicCv'), g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
  g.setTransform(6, 0, 0, 6, 96, 100); drawRelic(g, k, 0, 0, 1);
  syncAbilButtons(); show('sItem'); setState('item');
}
function closeItem() { if (UI.state !== 'item') return; SFX.play('ui'); show(null); setState('game'); }

/* ---------- level cards ---------- */
function thumb(L) {
  const gh = L.grid.length, gw = L.grid[0].length, w = gw * RW, h = gh * RH, cv = document.createElement('canvas'), th = THEMES[L.theme];
  cv.width = w * 4; cv.height = h * 4; const g = cv.getContext('2d');
  g.fillStyle = th.bg; g.fillRect(0, 0, cv.width, cv.height);
  for (let ry = 0; ry < gh; ry++) for (let rx = 0; rx < gw; rx++) {
    const id = L.grid[ry][rx]; if (!id) continue; const m = L.rooms[id].map;
    for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) {
      const ch = m[y][x], X = (rx * RW + x) * 4, Y = (ry * RH + y) * 4;
      const col = ch === '#' || ch === '[' || ch === ']' ? th.stone : ch === 'I' ? '#8fd0f0' : ch === 'X' ? th.stoneLo : ch === 'f' || ch === 'F' ? '#6d6378' : ch === 's' ? '#ff7aa8' : '123'.includes(ch) ? '#ffe08a' : ch === 'Q' ? '#5fae4d' : ch === '~' && th.lava ? th.lava[2] : ch === '~' ? '#ff6a2a' : ch === '^' ? '#c9d1dc' : '<>'.includes(ch) ? '#4b4e5a' : ch === 'c' ? th.stoneHi : 'RBY'.includes(ch) ? KEYCOL[ch.toLowerCase()] : ch === 'H' || ch === '-' ? th.woodHi : ch === '|' ? '#d8b06a' : ch === '*' ? '#7ff3ff' : ch === 'E' || ch === 'P' ? '#ffcf4a' : 'rby'.includes(ch) ? KEYCOL[ch] : ch === 't' ? '#ffb35c' : th.back;
      g.fillStyle = col; g.fillRect(X, Y, 4, 4);
      if (ch === '#') { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(X, Y + 3, 4, 1); }
    }
  }
  return cv;
}
function buildCards() {
  const box = $('cards'); box.innerHTML = '';
  let total = 0;
  LEVELS.forEach((L, i) => {
    const rec = save.lv[L.id] || {}, st = rec.stars || [0, 0, 0], locked = i + 1 > save.unlocked; total += st.filter(Boolean).length;
    const b = document.createElement('button'); b.className = 'card' + (locked ? ' locked' : ''); b.setAttribute('aria-label', 'Temple ' + L.id + ': ' + L.name + (locked ? ', locked' : ''));
    b.appendChild(thumb(L));
    const info = document.createElement('div'); info.className = 'info';
    const sm = document.createElement('small'); sm.textContent = 'Temple ' + L.id; info.appendChild(sm);
    const nm = document.createElement('b'); nm.textContent = L.name; info.appendChild(nm);
    const meta = document.createElement('div'); meta.className = 'meta';
    const inRun = !locked && !!save.runs[i];
    if (locked) { const p = document.createElement('span'); p.className = 'lockmsg'; p.textContent = 'Clear temple ' + i + ' to unlock'; meta.appendChild(p); }
    else if (inRun) { const p = document.createElement('span'); p.className = 'resume'; p.textContent = 'In progress · ' + runText(save.runs[i]); meta.appendChild(p); }
    else {
      const stars = document.createElement('div'); stars.className = 'stars'; st.forEach(s => { const e = document.createElement('i'); e.className = 'star' + (s ? ' on' : ''); stars.appendChild(e); });
      const pe = document.createElement('i'); pe.className = 'star plat' + (rec.flawless ? ' on' : ''); pe.title = rec.flawless ? 'Finished with no deaths' : 'Finish with no deaths for a platinum star'; stars.appendChild(pe); meta.appendChild(stars);
      const t = document.createElement('span'); t.textContent = rec.best ? 'Best ' + fmt(rec.best) : 'Par ' + fmt(L.par); meta.appendChild(t);
    }
    info.appendChild(meta); b.appendChild(info);
    b.addEventListener('click', () => { audioInit(); if (locked) { SFX.play('locked'); return; } SFX.play('ui'); startOrAsk(i, 'levels'); });
    box.appendChild(b);
  });
  const plat = LEVELS.filter(L => save.lv[L.id] && save.lv[L.id].flawless).length;
  const tot = $('tot'); tot.textContent = '★ ' + total + ' / ' + LEVELS.length * 3;
  if (plat) { const sp = document.createElement('span'); sp.className = 'platc'; sp.textContent = ' ✦ ' + plat + ' / ' + LEVELS.length; sp.title = 'Temples finished with no deaths'; tot.appendChild(sp); }
}

/* ---------- results ---------- */
function showResults() {
  UI.shown = true; const r = G.result, L = LEVELS[UI.idx];
  const rec = save.lv[L.id] || { stars: [0, 0, 0] }; rec.stars = rec.stars.map((s, i) => s || r.stars[i] ? 1 : 0); rec.best = rec.best ? Math.min(rec.best, r.time) : r.time;
  if (r.flawless) rec.flawless = true; rec.fewest = rec.fewest == null ? r.deaths : Math.min(rec.fewest, r.deaths);
  save.lv[L.id] = rec; save.unlocked = Math.max(save.unlocked, UI.idx + 2); clearRun(UI.idx); save.last = null; persist();
  const last = UI.idx === LEVELS.length - 1;
  $('rTitle').textContent = L.win || 'Temple cleared!';
  $('rSub').textContent = L.winSub || L.name + ' is behind you.';
  const labels = ['Escaped', 'All crystals ' + r.gems + '/' + r.gemsTotal, 'Under ' + fmt(L.par), r.flawless ? 'No deaths!' : 'No deaths'];
  const got = [r.stars[0], r.stars[1], r.stars[2], r.flawless];
  const sbox = $('rStars'); sbox.innerHTML = '';
  labels.forEach((t, i) => { const d = document.createElement('div'); d.className = 'bs' + (i === 3 ? ' plat' : ''); d.innerHTML = '<i class="star' + (i === 3 ? ' plat' : '') + (got[i] ? ' on' : '') + '"></i><span></span>'; d.querySelector('span').textContent = t; sbox.appendChild(d);
    setTimeout(() => { d.classList.add(got[i] ? 'on' : 'off'); if (got[i]) { if (i === 3) { SFX.play('platinum'); SFX.voice('yay', 0); } else SFX.play('star', i); } }, 350 + i * 380 + (i === 3 ? 200 : 0)); });
  $('rStats').innerHTML = '';
  [['Time', fmt(r.time)], ['Crystals', r.gems + '/' + r.gemsTotal], [r.deaths === 0 ? 'Deaths · flawless!' : r.deaths === 1 ? 'Death' : 'Deaths', r.deaths]].forEach(([a, b], i) => { const d = document.createElement('div'); if (i === 2 && r.deaths === 0) d.className = 'flaw'; d.innerHTML = '<b></b><span></span>'; d.querySelector('b').textContent = b; d.querySelector('span').textContent = a; $('rStats').appendChild(d); });
  $('bNext').classList.toggle('hidden', last); $('bNext').textContent = 'Next temple';
  show('sResults'); setState('results');
}

/* ---------- HUD & toast ---------- */
function hud() {
  if (!(UI.state === 'game' || UI.state === 'pause')) return;
  const h = UI.hud;
  const g = G.gems + '|' + G.gemsTotal; if (h.g !== g) { h.g = g; $('gN').textContent = G.gems; $('gT').textContent = '/' + G.gemsTotal; }
  const kk = G.keys.r + ',' + G.keys.b + ',' + G.keys.y + ',' + (G.L.dark && G.lantern) + ',' + G.pickle;
  if (h.k !== kk) {
    h.k = kk; const box = $('pKeys'); box.innerHTML = '';
    for (const c of ['r', 'b', 'y']) for (let i = 0; i < G.keys[c]; i++) { const e = document.createElement('span'); e.className = 'kk'; e.style.color = KEYCOL[c]; e.setAttribute('aria-label', KEYNAME[c] + ' key'); e.innerHTML = '<svg viewBox="0 0 24 24">' + SHAPE_SVG[c] + '</svg><i></i>'; box.appendChild(e); }
    if (G.L.dark && G.lantern) { const e = document.createElement('i'); e.className = 'lamp'; box.appendChild(e); }
    if (G.pickle) { const e = document.createElement('i'); e.className = 'gem'; e.style.background = 'linear-gradient(160deg,#fff3b0,#ffd34d 50%,#d99a1c)'; e.style.clipPath = 'ellipse(40% 50%)'; box.appendChild(e); }
    box.classList.toggle('hidden', !box.children.length);
  }
  const t = fmt(G.time); if (h.t !== t) { h.t = t; $('pTime').textContent = t; }
  const n = G.room ? roomMessages().length : 0, ln = $('logN'); if (h.n !== n) { h.n = n; ln.textContent = n; ln.classList.toggle('hidden', !n); }
  const tt = $('toast');
  // never cover Pip: below the game view in portrait; in landscape flip to the bottom when he is near the top
  let top;
  if (RD.portrait) top = RD.view.y + RD.view.h + 12;
  else { const py = (P.y * RD.k - RD.oy) / RD.dpr, hi = UI.safe.t + 58 + (tt.offsetHeight || 44) + 16; top = py < hi ? innerHeight - UI.safe.b - (tt.offsetHeight || 44) - 18 : UI.safe.t + 58; }
  if (UI.toastTop !== top) { UI.toastTop = top; tt.style.top = top + 'px'; }
  if (G.toast !== UI.toastObj) {
    UI.toastObj = G.toast;
    if (G.toast) { richText(tt, G.toast.text); tt.classList.toggle('death', !!G.toast.death); tt.classList.add('show'); }
    else tt.classList.remove('show');
  }
}

const SHAPE_SVG = {
  r: '<path d="M12 2.5L22 20H2z" fill="currentColor" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/>',
  b: '<circle cx="12" cy="12" r="9" fill="currentColor" stroke="#fff" stroke-width="2.2"/>',
  y: '<path d="M12 1.8l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9l7.1-.6z" fill="currentColor" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>'
};

/* ---------- input ---------- */
const KB = { l: 0, r: 0, u: 0, d: 0, j: 0 };
const KMAP = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd' };
const JKEYS = ['Space', 'KeyZ'], AKEYS = ['KeyX', 'KeyJ'], DKEYS = ['KeyC', 'KeyK', 'ShiftLeft', 'ShiftRight'];
addEventListener('keydown', e => {
  audioInit();
  if (KMAP[e.code]) { KB[KMAP[e.code]] = 1; e.preventDefault(); return; }
  if (UI.state === 'item' && (JKEYS.includes(e.code) || e.code === 'Enter' || e.code === 'Escape')) { e.preventDefault(); if (!e.repeat) closeItem(); return; }
  if (UI.state === 'log' && (e.code === 'KeyM' || e.code === 'Enter' || e.code === 'Escape' || JKEYS.includes(e.code))) { e.preventDefault(); if (!e.repeat) closeLog(); return; }
  if (JKEYS.includes(e.code)) { e.preventDefault(); if (!e.repeat) { KB.j = 1; IN.jp = 1; if (UI.state === 'title') { SFX.play('ui'); toLevels(); } } return; }
  if (AKEYS.includes(e.code)) { e.preventDefault(); if (!e.repeat && UI.state === 'game') IN.atkP = 1; return; }
  if (DKEYS.includes(e.code)) { e.preventDefault(); if (!e.repeat && UI.state === 'game') IN.dashP = 1; return; }
  if ((UI.state === 'items' || UI.state === 'help') && (e.code === 'Escape' || e.code === 'Enter' || e.code === 'KeyI' || JKEYS.includes(e.code))) { e.preventDefault(); if (!e.repeat) closePanel(); return; }
  if (e.code === 'KeyM' && UI.state === 'game') { openLog(); return; }
  if (e.code === 'KeyI' && (UI.state === 'game' || UI.state === 'pause' || UI.state === 'title')) { openItems(); return; }
  if (e.code === 'Escape' || e.code === 'KeyP') { if (UI.state === 'game') pause(); else if (UI.state === 'pause') resume(); }
  if (UI.state === 'ask' && e.code === 'Escape') { e.preventDefault(); askBack(); return; }
  if (UI.state === 'saves' && e.code === 'Escape') { e.preventDefault(); closeSaves(); return; }
  if (e.code === 'Enter') { if (UI.state === 'title') continueGame(); else if (UI.state === 'ask') startLevel(UI.askIdx, true); else if (UI.state === 'pause') resume(); else if (UI.state === 'results') { if (UI.idx < LEVELS.length - 1) startOrAsk(UI.idx + 1, 'results'); else toLevels(); } }
});
addEventListener('keyup', e => { if (KMAP[e.code]) KB[KMAP[e.code]] = 0; if (JKEYS.includes(e.code)) KB.j = 0; });
addEventListener('blur', () => { for (const k in KB) KB[k] = 0; releaseAll(); if (UI.state === 'game') pause(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && UI.state === 'game') pause(); });

const tz = $('touch'), stick = $('stick'), knob = $('knob'), jb = $('jbtn'), ab = $('abtn'), db = $('dbtn');
function syncAbilButtons() { ab.classList.toggle('hidden', !G.abil.blade); db.classList.toggle('hidden', !G.abil.cape); }
const near = (e, x, y, r) => Math.hypot(e.clientX - x, e.clientY - y) < r;
const ST = { id: null, ox: 0, oy: 0, x: 0, y: 0, R: 46 }; const jumpIds = new Set();
let rest = { sx: 0, sy: 0, jx: 0, jy: 0, ax: 0, ay: 0, dx: 0, dy: 0 };
function placeStick(x, y) { stick.style.left = x + 'px'; stick.style.top = y + 'px'; }
function setKnob(dx, dy) { knob.style.transform = `translate(${dx}px,${dy}px)`; }
function releaseAll() { ST.id = null; ST.x = ST.y = 0; jumpIds.clear(); stick.classList.remove('on'); placeStick(rest.sx, rest.sy); setKnob(0, 0); jb.classList.remove('on'); }
tz.addEventListener('pointerdown', e => {
  e.preventDefault(); audioInit();
  try { tz.setPointerCapture(e.pointerId); } catch (_) {}
  if (G.abil.blade && near(e, rest.ax, rest.ay, 38)) { IN.atkP = 1; ab.classList.add('on'); setTimeout(() => ab.classList.remove('on'), 120); return; }
  if (G.abil.cape && near(e, rest.dx, rest.dy, 38)) { IN.dashP = 1; db.classList.add('on'); setTimeout(() => db.classList.remove('on'), 120); return; }
  if (e.clientX < innerWidth * 0.5 && ST.id === null) { ST.id = e.pointerId; ST.ox = e.clientX; ST.oy = e.clientY; ST.x = ST.y = 0; placeStick(ST.ox, ST.oy); setKnob(0, 0); stick.classList.add('on'); }
  else if (e.clientX >= innerWidth * 0.5) { jumpIds.add(e.pointerId); IN.jp = 1; jb.classList.add('on'); }
}, { passive: false });
tz.addEventListener('pointermove', e => {
  if (e.pointerId !== ST.id) return; e.preventDefault();
  let dx = e.clientX - ST.ox, dy = e.clientY - ST.oy; const d = Math.hypot(dx, dy), R = ST.R;
  if (d > R) { const f = (d - R) / d; ST.ox += dx * f; ST.oy += dy * f; dx = e.clientX - ST.ox; dy = e.clientY - ST.oy; placeStick(ST.ox, ST.oy); }
  setKnob(dx, dy); ST.x = dx / R; ST.y = dy / R;
}, { passive: false });
function pEnd(e) {
  if (e.pointerId === ST.id) { ST.id = null; ST.x = ST.y = 0; stick.classList.remove('on'); placeStick(rest.sx, rest.sy); setKnob(0, 0); }
  if (jumpIds.delete(e.pointerId) && !jumpIds.size) jb.classList.remove('on');
}
tz.addEventListener('pointerup', pEnd); tz.addEventListener('pointercancel', pEnd); tz.addEventListener('lostpointercapture', pEnd);
document.addEventListener('touchmove', e => { if (!e.target.closest || !e.target.closest('#sLevels')) e.preventDefault(); }, { passive: false });
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('contextmenu', e => e.preventDefault());
for (const ev of ['touchend', 'pointerup', 'click']) addEventListener(ev, audioInit, { passive: true });
function syncInput() {
  const sx = ST.id !== null ? ST.x : 0, sy = ST.id !== null ? ST.y : 0;
  IN.x = ST.id !== null ? (sx < -0.32 ? -1 : sx > 0.32 ? 1 : 0) : (KB.r - KB.l);
  IN.y = ST.id !== null ? (sy < -0.5 ? -1 : sy > 0.55 ? 1 : 0) : (KB.d - KB.u);
  IN.held = jumpIds.size > 0 || !!KB.j;
}

/* ---------- buttons ---------- */
function syncChips() { for (const [id, on, label] of [['bMusic', AX.music, 'Music'], ['bMusic2', AX.music, 'Music'], ['bSfx', AX.sfx, 'Sounds'], ['bSfx2', AX.sfx, 'Sounds']]) { $(id).textContent = label + (on ? ' on' : ' off'); $(id).setAttribute('aria-pressed', on); } }
function toggle(which) { audioInit(); AX[which] = !AX[which]; save[which] = AX[which]; persist(); audioApply(); syncChips(); SFX.play('ui'); }
$('bMusic').onclick = $('bMusic2').onclick = () => toggle('music');
$('bSfx').onclick = $('bSfx2').onclick = () => toggle('sfx');
$('bPlay').onclick = () => { audioInit(); SFX.play('ui'); toLevels(); };
$('bCont').onclick = () => { audioInit(); SFX.play('ui'); continueGame(); };
$('bAskGo').onclick = () => { SFX.play('ui'); startLevel(UI.askIdx, true); };
$('bAskNew').onclick = () => { SFX.play('ui'); clearRun(UI.askIdx); persist(); startLevel(UI.askIdx); };
$('bAskBack').onclick = () => { SFX.play('ui'); askBack(); };
$('bBack').onclick = () => { SFX.play('ui'); toTitle(); };
$('bPause').onclick = () => { SFX.play('ui'); pause(); };
$('bResume').onclick = () => { SFX.play('ui'); resume(); };
$('bBag').onclick = () => openItems();
$('bItems').onclick = $('bItems2').onclick = () => openItems();
$('bHelp').onclick = $('bHelp2').onclick = () => openHelp();
$('bItemsClose').onclick = $('bHelpClose').onclick = () => closePanel();
$('bRestart').onclick = () => { SFX.play('ui'); clearRun(UI.idx); persist(); startLevel(UI.idx); };
$('bQuit').onclick = () => { SFX.play('ui'); toLevels(); };
$('bNext').onclick = () => { SFX.play('ui'); startOrAsk(Math.min(UI.idx + 1, LEVELS.length - 1), 'results'); };
$('bReplay').onclick = () => { SFX.play('ui'); startOrAsk(UI.idx, 'results'); };
$('bSaves').onclick = () => { audioInit(); SFX.play('ui'); openSaves('title'); };
$('bSaves2').onclick = () => { SFX.play('ui'); openSaves('levels'); };
$('bSavesBack').onclick = () => closeSaves();
$('bLevels').onclick = () => { SFX.play('ui'); toLevels(); };
$('bLog').onclick = () => openLog();
$('bLogClose').onclick = () => closeLog();
$('bItem').onclick = () => closeItem();

/* ---------- layout ---------- */
function layout() {
  const s = $('safe').getBoundingClientRect(); UI.safe = { t: s.top, b: innerHeight - s.bottom, l: s.left, r: innerWidth - s.right };
  rdResize(UI.safe);
  const W = innerWidth, H = innerHeight;
  if (RD.portrait) { const top = RD.view.y + RD.view.h, mid = top + (H - UI.safe.b - top) / 2 + 6, jx = W - Math.max(78, W * 0.22); rest = { sx: Math.max(86, W * 0.24), sy: mid, jx, jy: mid + 14, ax: jx - 84, ay: mid + 34, dx: jx + 4, dy: mid - 72 }; }
  else { const jx = W - UI.safe.r - 62, jy = H - UI.safe.b - 66; rest = { sx: UI.safe.l + 76, sy: H - UI.safe.b - 78, jx, jy, ax: jx - 86, ay: jy + 12, dx: jx - 8, dy: jy - 86 }; }
  if (ST.id === null) placeStick(rest.sx, rest.sy);
  jb.style.left = rest.jx + 'px'; jb.style.top = rest.jy + 'px';
  ab.style.left = rest.ax + 'px'; ab.style.top = rest.ay + 'px'; db.style.left = rest.dx + 'px'; db.style.top = rest.dy + 'px';
}
addEventListener('resize', layout); addEventListener('orientationchange', () => setTimeout(layout, 300));
if (window.visualViewport) visualViewport.addEventListener('resize', layout);

/* ---------- loop ---------- */
rdInit($('cv')); syncChips(); layout(); toTitle();
if (document.fonts && document.fonts.load) document.fonts.load('600 16px Fredoka').catch(() => {});
let last = performance.now(), acc = 0;
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(0.1, (now - last) / 1000); last = now;
  if (!window.PKT || !PKT.manual) {
    if (UI.state === 'game' || UI.state === 'title' || UI.state === 'levels' || UI.state === 'results') {
      acc += dt; let n = 0;
      while (acc >= 1 / 60 && n < 6) { syncInput(); update(); acc -= 1 / 60; n++; }
      if (n >= 6) acc = 0;
    }
  }
  Music.tick(); render(); hud();
  if (UI.state === 'game' && G.state === 'done' && G.doneT > 1.6 && !UI.shown) showResults();
  if (UI.state === 'game' && G.itemGet) openItem();
  /* iOS can report the safe area (status bar, notch) late, especially as a Home Screen app: re-check it now and then */
  if ((UI.frames = (UI.frames || 0) + 1) % 30 === 0) { const s = $('safe').getBoundingClientRect(); if (Math.abs(s.top - UI.safe.t) > 1 || Math.abs((innerHeight - s.bottom) - UI.safe.b) > 1 || Math.abs(s.left - UI.safe.l) > 1 || Math.abs((innerWidth - s.right) - UI.safe.r) > 1) layout(); }
  if (UI.state === 'game' && !G.demo && G.cp !== UI.lastCp && !G.cpPending && G.state === 'play') { UI.lastCp = G.cp; saveRun(true); }
}
requestAnimationFrame(t => { last = t; frame(t); });
window.PKT = { manual: false, UI, KB, startLevel, toLevels, toTitle, openLog, closeLog, closeItem, openItem, step(n) { for (let i = 0; i < (n || 1); i++) { syncInput(); update(); } }, get save() { return save; }, showResults, pause };
}
