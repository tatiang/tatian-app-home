'use strict';
/* ===================== engine: world, physics, rules ===================== */
const TS = 16, RW = 24, RH = 14, PW = 10, PH = 20;
const PHY = { run: 2.1, accG: 0.34, decG: 0.48, turnG: 0.6, accA: 0.21, decA: 0.06, jump: 4.75, gUp: 0.25, gRel: 0.64, gDown: 0.37,
  maxFall: 6.6, coyote: 6, buffer: 8, climb: 1.55, rope: 1.35, conv: 1.05, fall: 104, warn: 76, lift: 0.8,
  swim: 1.4, wind: 1.35, iceAcc: 0.07, iceDec: 0.022, iceTurn: 0.12, iceRun: 2.35, dj: 0.9, dash: 5.6, dashT: 12, spring: 7.4 };
const IN = { x: 0, y: 0, held: false, jp: 0, atkP: 0, dashP: 0 };
const VIEW = { w: 384, h: 224 };
const P = { scarf: [] };
const ABIL = { boots: false, blade: false, cape: false, mitts: false };
let G = null;

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const approach = (v, t, a) => v < t ? Math.min(v + a, t) : Math.max(v - a, t);
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[(Math.random() * a.length) | 0];
const ov = (ax, ay, aw, ah, bx, by, bw, bh) => ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
function hash(x, y) { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return (h ^ (h >>> 16)) >>> 0; }

/* keys: colour + a shape, so they read without colour vision */
const KEYCOL = { r: '#ff4f6d', b: '#4aa8ff', y: '#ffd23f' };
const KEYSYM = { r: '▲', b: '●', y: '★' };
const KEYNAME = { r: 'red\u00A0\u25B2', b: 'blue\u00A0\u25CF', y: 'yellow\u00A0\u2605' };
const KEYGLOW = { r: 'rgba(255,79,109,1)', b: 'rgba(74,168,255,1)', y: 'rgba(255,210,63,1)' };
const ITEMS = {
  '1': { k: 'boots', name: 'Spring Boots', touch: 'Tap JUMP again in mid-air to double-jump.', keys: 'Press jump again in mid-air to double-jump.' },
  '2': { k: 'blade', name: 'Butter Blade', touch: 'Tap the BLADE button to slash enemies, projectiles and cracked walls.', keys: 'Press X or J to slash enemies, projectiles and cracked walls.' },
  '3': { k: 'cape', name: 'Dash Cape', touch: 'Tap the DASH button to zip forward, once per jump.', keys: 'Press C, K or Shift to dash forward, once per jump.' },
  'T': { k: 'mitts', name: 'Sticky Mittens', touch: 'Push into a wall while falling to slide down it. Tap JUMP to kick off and climb between walls.', keys: 'Hold toward a wall while falling to slide down it. Press jump to kick off and climb between walls.' }
};
const DEATH = {
  splat: ['SPLAT! Gravity wins again.', 'That was a little too far down.', 'Pip forgot about the floor.'],
  spike: ['Ouch. Pointy.', 'Spiked! Jump clear of those.'],
  lava: ['Toasty!', 'Hot hot hot. Mostly hot.'],
  laser: ['Steamed and pressed.', 'Wait for the gap!'],
  fire: ['Flame-grilled.', 'The vents puff on a beat. Wait for it.'],
  dart: ['Darted!', 'Hop the darts as they fly past.'],
  icicle: ['Brain freeze.', 'Keep moving when icicles shake.'],
  glob: ['Slimed by an idol.', 'Slash the spit, or jump it.'],
  S: ['Party foul.', 'The skull wanted a hug.'],
  N: ['Hisss. That means “gotcha”.'],
  W: ['Spider hug. Unwanted.', 'Eight legs, zero manners.'],
  V: ['Bonk! A bat.'],
  U: ['Mummified.', 'Guards take two hits.'],
  Z: ['Do not hug the idol.'],
  G: ['Boo!', 'Ghosts drift through walls.'],
  boss: ['Squashed by royalty.', 'Hit him while he’s dizzy!'],
  jar: ['Pickle jar to the face.'],
  wave: ['Knocked flat. Jump the shockwave!'],
  brine: ['Brined like a cucumber.', 'Pickled!'],
  acid: ['Too sour! Wait for low tide.', 'Vinegared!'],
  glass: ['Shattered by a mirror shard.', 'Bad luck: seven years of it.'],
  jam: ['Jammed!', 'Sticky end.'],
  drown: ['Out of air! Find the bubbles.', 'Glub. Mind your air.'],
  crush: ['Flattened!', 'Pancaked. Time the crushers.'],
  sock: ['Buried in laundry.', 'Death by sock.'],
  shard: ['Ice to see you. Bonk.', 'Shard luck!'],
  spine: ['Poked!', 'Puffer spines hurt.'],
  feather: ['Tickled to death.', 'Feathered!'],
  p: ['Puffed!', 'Pufferfish are pointy.'],
  fall: ['Into the big nothing.']
};

/* ---------- loading ---------- */
function loadLevel(idx, demo) {
  const L = LEVELS[idx], gh = L.grid.length, gw = L.grid[0].length, tw = gw * RW, th = gh * RH;
  G = { L, idx, tw, th, wpx: tw * TS, hpx: th * TS, tiles: new Array(tw * th).fill('#'), rooms: {}, items: [], enemies: [], plats: [],
    lasers: [], vents: [], traps: [], springs: [], icicles: [], shots: [], torches: [], signs: [], exits: [], kings: [], crumble: new Map(),
    fans: [], crushers: [], levers: [], bvents: [], tides: [], portals: [], pads: [], sw: false, air: 1, gust: 0, kills: 0, bossDeaths: 0, bossTime: null, bossStart: null,
    doorAnims: [], stops: new Set(), parts: [], log: [], opened: [], boss: null, bossDone: false, itemGet: null,
    time: 0, t: 0, deaths: 0, gems: 0, gemsTotal: 0, keys: { r: 0, b: 0, y: 0 }, lantern: !L.dark, pickle: false,
    abil: Object.assign({}, ABIL),
    room: null, cp: null, cpPending: false, fl: null, state: demo ? 'demo' : 'play', shake: 0, hitstop: 0,
    toast: null, kingMsg: null, said: {}, lockCd: 0, signNear: null, cam: { x: 0, y: 0 }, deadT: 0, doneT: 0, demo: !!demo, ver: 0 };
  let start = null;
  const cells = [];
  for (let ry = 0; ry < gh; ry++) for (let rx = 0; rx < gw; rx++) {
    const id = L.grid[ry][rx]; if (!id) continue;
    const R = L.rooms[id];
    G.rooms[id] = { id, rx, ry, x: rx * RW * TS, y: ry * RH * TS, w: RW * TS, h: RH * TS, wy: R.water != null ? ry * RH * TS + R.water * TS + 4 : Infinity };
    if (R.tide) { const [hi, lo, period, phase, rise] = R.tide; G.tides.push({ room: id, x: rx * RW * TS, w: RW * TS, top: ry * RH * TS + hi * TS + 4, bot: ry * RH * TS + lo * TS + 4, period, phase: phase || 0, rise: !!rise, t0: 0 }); }
    let si = 0;
    for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) {
      const ch = R.map[y][x], wx = rx * RW + x, wy = ry * RH + y, px = wx * TS, py = wy * TS;
      let t = '.';
      if ('#-H|^~<>RBYcIX{}Aaw%&zn'.includes(ch) || ch === 'u') t = ch;
      if (ch === 'j' || ch === 'k' || ch === 'J') G.portals.push({ ch, x: px + 8, y: py + 16, room: id });
      if (ch === 'w') G.fans.push({ tx: wx, ty: wy, x: px + 8, y1: py, room: id });
      else if (ch === '%' || ch === '&') G.crushers.push({ tx: wx, ty: wy, x: px + 8, ph: ch === '%' ? 0 : 1, room: id });
      else if (ch === 'l') G.levers.push({ x: px + 8, y: py + 16, room: id, latch: false });
      else if (ch === 'o') G.bvents.push({ x: px + 8, y: py + 16, room: id });
      else if (ch === '[' || ch === ']') { t = ch; G.traps.push({ tx: wx, ty: wy, dir: ch === '[' ? 1 : -1, ph: (wx * 0.37 + wy * 0.61) % 1, room: id, t: 1 }); }
      else if (ch === 'f' || ch === 'F') { t = ch; G.vents.push({ tx: wx, ty: wy, ph: ch === 'f' ? 0 : 1, room: id }); }
      else if (ch === 's') G.springs.push({ x: px + 8, y: py + 16, t: 0, room: id });
      else if (ch === 'v') G.icicles.push({ x: px + 8, y0: py, y: py, vy: 0, s: 0, t: 0, g: 1, room: id });
      else if (ch === '!' || ch === ';') G.lasers.push({ tx: wx, ty: wy, ph: ch === '!' ? 0 : 1, room: id });
      else if (ch === 'm' || ch === 'M') cells.push({ wx, wy, ch });
      else if (ch === ':') G.stops.add(wy * tw + wx);
      else if ('rbyL*P123T'.includes(ch)) {
        if (ITEMS[ch] && G.abil[ITEMS[ch].k] && !demo) { /* already owned */ }
        else { G.items.push({ k: ch, x: px + 8, y: py + 8, room: id, got: false, ph: Math.random() * 6 }); if (ch === '*') G.gemsTotal++; }
      }
      else if (ch === 't') G.torches.push({ x: px + 8, y: py + 9, room: id, ph: Math.random() * 6 });
      else if (ch === 'i') G.signs.push({ x: px + 8, y: py + 16, text: R.signs[si++] || '', room: id, a: 0 });
      else if (ch === 'E') G.exits.push({ x: px + 8, y: py + 16, room: id });
      else if (ch === 'K') G.kings.push({ x: px + 8, y: py + 16, room: id, msg: L.king && L.king[id], look: 0 });
      else if (BOSS_CHARS[ch]) G.boss = { type: BOSS_CHARS[ch], sx: px + 8, sy: py + 16, room: id };
      else if (ch === '@') start = { x: px + 8 - PW / 2, y: py + 16 - PH };
      else if ('SNWVUZGp'.includes(ch)) G.enemies.push({ k: ch, sx: px + 8, sy: py + ('SNUZ'.includes(ch) ? 16 : 8), room: id });
      G.tiles[wy * tw + wx] = t;
    }
  }
  for (const ch of ['j', 'k', 'J']) { const ps = G.portals.filter(p => p.ch === ch); for (let i = 0; i + 1 < ps.length; i += 2) { ps[i].other = ps[i + 1]; ps[i + 1].other = ps[i]; } }
  const used = new Set();
  for (const c of cells) {
    const key = c.wy * tw + c.wx; if (used.has(key)) continue;
    let n = 0; while (cells.some(d => d.wx === c.wx + n && d.wy === c.wy && d.ch === c.ch)) { used.add(c.wy * tw + c.wx + n); n++; }
    const blocked = (x, y) => isSolidStatic(x, y) || G.stops.has(y * tw + x);
    const p = { x: c.wx * TS, y: c.wy * TS, w: n * TS, axis: c.ch === 'm' ? 'x' : 'y', dir: c.ch === 'm' ? 1 : -1, dx: 0, dy: 0, px: 0, py: 0 };
    if (p.axis === 'x') {
      let a = c.wx; while (!blocked(a - 1, c.wy)) a--;
      let b = c.wx + n - 1; while (!blocked(b + 1, c.wy)) b++;
      p.min = a * TS; p.max = (b + 1) * TS - p.w;
    } else {
      let lo = -1e9, hi = 1e9;
      for (let x = c.wx; x < c.wx + n; x++) { let a = c.wy; while (!blocked(x, a - 1)) a--; let b = c.wy; while (!blocked(x, b + 1)) b++; lo = Math.max(lo, a); hi = Math.min(hi, b); }
      p.min = lo * TS; p.max = hi * TS;
    }
    p.sx = p.x; p.sy = p.y; G.plats.push(p);
  }
  for (const l of G.lasers) { let r = l.ty + 1; while (r < th && !isSolidStatic(l.tx, r)) r++; l.x = l.tx * TS + 8; l.y0 = l.ty * TS + 11; l.y1 = r * TS; }
  for (const f of G.fans) { let r = f.ty - 1, n = 0; while (n < 9 && r >= 0 && !isSolidStatic(f.tx, r)) { r--; n++; } f.ytop = f.y1 - n * TS; }
  for (const c of G.crushers) { let r = c.ty + 1; while (r < th && !isSolidStatic(c.tx, r)) r++; c.y0 = (c.ty + 1) * TS; c.y1 = r * TS; }
  for (const v of G.bvents) v.top = G.rooms[v.room].wy;
  for (const v of G.vents) { let r = v.ty - 1, n = 0; while (n < 3 && r >= 0 && !isSolidStatic(v.tx, r)) { r--; n++; } v.x = v.tx * TS + 8; v.y1 = v.ty * TS; v.y0 = v.y1 - n * TS + 2; }
  for (const e of G.enemies) resetEnemy(e);
  if (G.boss) resetBoss(true);
  if (L.flood) {
    const a = G.rooms[L.flood.from], b = G.rooms[L.flood.to];
    G.floodCfg = { y0: a.y + L.flood.startRow * TS + 6, y1: b.y + L.flood.stopRow * TS, speed: L.flood.speed };
  }
  Object.assign(P, { x: start.x, y: start.y, vx: 0, vy: 0, st: 'normal', gr: true, face: 1, grav: 1, maxY: start.y, wallT: 0, wjT: 0, wallD: 0, sliding: false, portal: null, coy: 0, buf: 0, cd: 0, dropT: 0, minY: start.y,
    plat: null, sx: 1, sy: 1, runPh: 0, climbPh: 0, blink: 2, idle: 0, inv: 0, stepD: 0, panic: 0, cheer: 0, ladX: 0,
    dj: true, canDash: true, dashT: 0, dashCd: 0, atkT: 0, atkCd: 0, swing: 0, springRef: null, springing: false });
  P.scarf = []; for (let i = 0; i < 7; i++) P.scarf.push({ x: P.x, y: P.y + 8, px: P.x, py: P.y + 8 });
  enterRoom(roomAt(P.x + PW / 2, P.y + PH / 2));
  G.cp = snapshot(); G.cpPending = false;
  updateCamera(true);
  G.ver++;
}
function resetEnemy(e) {
  Object.assign(e, { x: e.sx, y: e.sy, dead: false, t: 0, rf: 0, ph: Math.random() * 6, dir: (e.sx / TS | 0) % 2 ? 1 : -1, hp: 2, kb: 0, flash: 0, hit: -1, cool: 1.2 + Math.random() });
  if (e.k === 'S') e.spd = 0.55;
  if (e.k === 'V') { e.spd = 0.9; e.y0 = e.sy; }
  if (e.k === 'W') {
    const tx = Math.floor(e.sx / TS); let r = Math.floor(e.sy / TS) + 1; while (r < G.th && !isSolidStatic(tx, r)) r++;
    e.ya = e.sy - 6; e.range = Math.max(10, Math.min(120, r * TS - e.ya - 12)); e.ph = Math.random() * 6;
    let c = Math.floor(e.sy / TS); while (c > 0 && !isSolidStatic(tx, c - 1)) c--; e.anchor = c * TS;
  }
  if (e.k === 'Z') e.face = 1;
  if (e.k === 'p') { e.off = (e.sx * 0.013) % 4; e.pt = 0; e.puff = 0; }
}

/* ---------- tiles ---------- */
function tile(x, y) { if (x < 0 || y < 0 || x >= G.tw || y >= G.th) return '#'; return G.tiles[y * G.tw + x]; }
const SOLIDS = '#<>RBYcIX[]fFw%&';
function isSolidStatic(x, y) { return SOLIDS.includes(tile(x, y)); }
function isSolid(x, y) {
  const t = tile(x, y);
  if (t === '.') return false;
  if (t === 'A') return G.sw; if (t === 'a') return !G.sw;
  if (t === 'c') { const c = G.crumble.get(y * G.tw + x); return !c || c.s < 2; }
  return SOLIDS.includes(t);
}
const isLadder = (x, y) => tile(x, y) === 'H';
const isLadderTop = (x, y) => tile(x, y) === 'H' && tile(x, y - 1) !== 'H';
const isPlatTop = (x, y) => tile(x, y) === '-' || isLadderTop(x, y);
function roomAt(px, py) { const row = G.L.grid[Math.floor(py / (RH * TS))]; return (row && row[Math.floor(px / (RW * TS))]) || null; }

/* ---------- Part 2: acid tides, portals, gravity pads, wall slides ---------- */
/* a cycling tide, or (rise) one that starts filling the moment Pip walks in and doesn't stop */
function tideLevel(td) {
  if (td.rise) return td.t0 ? td.bot + (td.top - td.bot) * clamp((G.t - td.t0 - 1.5) / td.period, 0, 1) : td.bot; const f = ((G.t / td.period + td.phase) % 1 + 1) % 1, s = clamp(1.6 * (0.5 - 0.5 * Math.cos(f * Math.PI * 2)) - 0.3, 0, 1); return td.bot + (td.top - td.bot) * s; }
function tideAt(px, py) { const id = roomAt(px, py); if (!id) return null; for (const td of G.tides) if (td.room === id) return td; return null; }
function inAcid(px, py) { const td = tideAt(px, py); return !!td && py > tideLevel(td); }
function checkPortals() {
  const cx = P.x + PW / 2, cy = P.y + PH / 2;
  if (P.portal) { const q = P.portal; if (Math.abs(cx - q.x) > 9 || cy < q.y - 34 || cy > q.y + 2) P.portal = null; else return; }
  for (const p of G.portals) if (p.other && Math.abs(cx - p.x) < 5 && cy > p.y - 32 && cy < p.y) {
    const o = p.other; P.x += o.x - p.x; P.y += o.y - p.y; P.portal = o; P.minY = P.y; P.maxY = P.y; P.plat = null; P.springRef = null;
    if (P.st === 'normal' && P.gr && !(P.grav < 0 ? ceilCheck() : groundCheck())) P.gr = false;
    SFX.play('portal'); sparkle(p.x, p.y - 16, PORTALCOL[p.ch], 10); sparkle(o.x, o.y - 16, PORTALCOL[o.ch], 14);
    for (const s of P.scarf) { s.x += o.x - p.x; s.y += o.y - p.y; s.px += o.x - p.x; s.py += o.y - p.y; }
    return;
  }
}
const PORTALCOL = { j: '#ff9f43', k: '#3fc9b4', J: '#b48cff' };
function checkPads() {
  const t = tile(Math.floor((P.x + PW / 2) / TS), Math.floor((P.y + PH / 2) / TS));
  if (t === 'n' && P.grav !== -1) { setGrav(-1); } else if (t === 'u' && P.grav === -1) setGrav(1);
}
function setGrav(g) {
  P.grav = g; P.flipFall = true; P.gr = false; P.plat = null; P.coy = 0; P.vy = -g * 1.2; P.minY = P.y; P.maxY = P.y; P.dj = true; P.canDash = true; P.dashT = 0;
  if (P.st !== 'normal') P.st = 'normal';
  SFX.play('flip'); sparkle(P.x + PW / 2, P.y + PH / 2, g < 0 ? '#ff7eb6' : '#7ed6ff', 12); G.shake = Math.max(G.shake, 2);
  if (!G.saidFlip) { G.saidFlip = 1; toast(g < 0 ? 'Whoa! Gravity flipped. Pip walks on the ceiling now.' : 'Gravity is back to normal.'); }
}
function ceilCheck() {
  const tyf = P.y / TS, ty = Math.round(tyf) - 1;
  if (Math.abs(tyf - (ty + 1)) > 0.02) return false;
  const x0 = Math.floor((P.x + 0.01) / TS), x1 = Math.floor((P.x + PW - 0.01) / TS);
  for (let tx = x0; tx <= x1; tx++) if (isSolid(tx, ty)) { P.y = (ty + 1) * TS; return true; }
  return false;
}
function moveYFlip(dy) {
  const oldT = P.y; P.y += dy;
  const x0 = Math.floor((P.x + 0.01) / TS), x1 = Math.floor((P.x + PW - 0.01) / TS);
  if (dy < 0) {
    if (P.y < 0) { P.y = 0; return true; }
    const ty = Math.floor(P.y / TS);
    for (let tx = x0; tx <= x1; tx++) if (isSolid(tx, ty) && oldT >= (ty + 1) * TS - 0.5) { P.y = (ty + 1) * TS; return true; }
  } else if (dy > 0) {
    const ty = Math.floor((P.y + PH - 0.01) / TS);
    for (let tx = x0; tx <= x1; tx++) if (isSolid(tx, ty)) { P.y = ty * TS - PH; P.vy = 0; break; }
  }
  return false;
}
/* upside-down: the same moves, mirrored. Ladders, ropes, springs and one-way ledges don't work on the ceiling. */
function flipUpdate(ix, iy) {
  if (ix) P.face = ix;
  P.vx = approach(P.vx, ix * PHY.run, P.gr ? (ix ? (P.vx * ix < 0 ? PHY.turnG : PHY.accG) : PHY.decG) : (ix ? PHY.accA : PHY.decA));
  if (P.buf > 0) {
    if (P.gr || P.coy > 0) { doJump(1); P.vy = PHY.jump; P.maxY = P.y; }
    else if (G.abil.boots && P.dj) { P.dj = false; doJump(PHY.dj); P.vy = PHY.jump * PHY.dj; SFX.play('djump'); ring(P.x + PW / 2, P.y); }
  }
  if (!P.gr) { let g = P.vy > 0 ? (IN.held ? PHY.gUp : PHY.gRel) : PHY.gDown; if (IN.held && Math.abs(P.vy) < 0.8) g *= 0.55; P.vy = Math.max(P.vy - g, -PHY.maxFall); }
  moveX(P.vx);
  if (P.gr) { if (!ceilCheck()) { P.gr = false; P.coy = PHY.coyote; P.vy = 0; P.maxY = P.y; } }
  else {
    if (P.coy > 0) P.coy--;
    const landed = moveYFlip(P.vy);
    if (P.y > P.maxY) P.maxY = P.y;
    if (landed) {
      if (P.maxY - P.y > PHY.fall && !P.flipFall) { die('splat'); return; }
      P.flipFall = false;
      const s = clamp(-P.vy / 6.6, 0.15, 1); P.gr = true; P.vy = 0; P.coy = 0; P.dj = true; P.canDash = true;
      P.sx = 1 + 0.35 * s; P.sy = 1 - 0.3 * s; SFX.play('land', s); dust(P.x + PW / 2, P.y, 3 + (s * 6 | 0));
    }
  }
}
function wallTouch(d) {
  const x = d > 0 ? P.x + PW + 0.6 : P.x - 0.6, tx = Math.floor(x / TS);
  return isSolid(tx, Math.floor((P.y + 4) / TS)) && isSolid(tx, Math.floor((P.y + PH - 4) / TS));
}

/* ---------- water, wind, fans, crushers, switches ---------- */
function inWater(px, py) { const id = roomAt(px, py); return !!id && py > G.rooms[id].wy; }
function flowAt(px, py) { const t = tile(Math.floor(px / TS), Math.floor(py / TS)); return t === '{' ? -1 : t === '}' ? 1 : 0; }
function inUpdraft() { const cx = P.x + PW / 2, b = P.y + PH; return G.fans.find(f => Math.abs(cx - f.x) < 12 && b > f.ytop && b <= f.y1 + 1); }
function crusherState(c) { const t = (G.t + c.ph * 1.6) % 3.2; return t < 1.5 ? 0 : t < 2.0 ? 1 : t < 2.12 ? 2 : t < 2.6 ? 3 : 4; }
function crusherY(c) {
  const t = (G.t + c.ph * 1.6) % 3.2, up = c.y0 + 14, dn = c.y1;
  if (t < 2.0) return up; if (t < 2.12) return up + (dn - up) * ((t - 2.0) / 0.12); if (t < 2.6) return dn; return dn + (up - dn) * ((t - 2.6) / 0.6);
}
function overlapsSolid() { const x0 = Math.floor((P.x + 0.5) / TS), x1 = Math.floor((P.x + PW - 0.5) / TS), y0 = Math.floor((P.y + 0.5) / TS), y1 = Math.floor((P.y + PH - 0.5) / TS); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (isSolid(x, y)) return true; return false; }
function flipSwitch(lv) {
  G.sw = !G.sw; G.ver++; SFX.play('lever'); sparkle(lv.x, lv.y - 8, G.sw ? '#ff9f43' : '#4fd8c4', 14);
  if (!G.saidSwitch) { G.saidSwitch = 1; toast('Clunk! The striped orange and dotted teal blocks swapped places.'); }
  for (let n = 0; n < 48 && overlapsSolid(); n++) P.y -= 1;
  for (const e of G.enemies) if (e.k === 'S' || e.k === 'U') { const tx = Math.floor(e.x / TS), ty = Math.floor((e.y - 4) / TS); if (isSolid(tx, ty)) e.y = ty * TS; }
}

/* ---------- main update ---------- */
function update() {
  if (G.hitstop > 0) { G.hitstop--; return; }
  G.t += 1 / 60;
  if (G.state === 'play') G.time += 1 / 60;
  if (G.lockCd > 0) G.lockCd--;
  updatePlats(); updateCrumbles(); updateEnemies(); updateTraps(); updateIcicles(); updateShots(); updateBoss(); updateDoors();
  for (const s of G.springs) if (s.t > 0) s.t = Math.max(0, s.t - 0.08);
  if (G.state === 'play') updatePlayer();
  else if (G.state === 'dead') updateDead();
  else if (G.state === 'done') updateDone();
  else if (G.state === 'demo') { P.blink -= 1 / 60; if (P.blink < -0.12) P.blink = rnd(2, 4.5); }
  updateFlood(); updateScarf(); updateParts(); updateAmbient();
  if (G.toast && (G.toast.t -= 1 / 60) <= 0) G.toast = null;
  if (G.kingMsg && (G.kingMsg.t -= 1 / 60) <= 0) G.kingMsg = null;
  if (G.shake > 0) G.shake = Math.max(0, G.shake - 0.6);
  updateCamera(false);
}

/* ---------- player ---------- */
function snapshot() { return { x: P.x, y: P.y, st: P.st, gr: P.gr, ladX: P.ladX, ropeX: P.ropeX, ropeT: P.ropeT, ropeB: P.ropeB, face: P.face }; }
function updatePlayer() {
  const ix = IN.x, iy = IN.y;
  if (IN.jp > 0) { P.buf = PHY.buffer; IN.jp = 0; }
  if (P.buf > 0) P.buf--;
  if (P.cd > 0) P.cd--;
  if (P.dropT > 0) P.dropT--;
  if (P.inv > 0) P.inv--;
  if (P.dashCd > 0) P.dashCd--;
  if (P.atkCd > 0) P.atkCd--;
  if (IN.atkP) { IN.atkP = 0; if (G.abil.blade && P.atkCd === 0 && P.st !== 'ladder') { P.atkT = 15; P.atkCd = 19; P.swing++; SFX.play('slash'); } }
  if (IN.dashP) { IN.dashP = 0; if (G.abil.cape && P.st === 'normal' && P.dashCd === 0 && P.dashT === 0 && (P.gr || P.canDash)) startDash(ix); }
  if (P.st === 'ladder') ladderUpdate(ix, iy);
  else if (P.st === 'rope') ropeUpdate(ix, iy);
  else normalUpdate(ix, iy);
  if (G.state !== 'play') return;
  if (P.atkT > 0) { P.atkT--; if (P.atkT <= 12 && P.atkT >= 5) bladeHits(); if (G.state !== 'play') return; }
  P.sx += (1 - P.sx) * 0.2; P.sy += (1 - P.sy) * 0.2;
  if (P.gr && Math.abs(P.vx) > 0.15) { P.runPh += Math.abs(P.vx) * 0.2; P.stepD += Math.abs(P.vx); if (P.stepD > 22) { P.stepD = 0; SFX.play('step'); if (Math.abs(P.vx) > 1.6) dust(P.x + PW / 2, P.y + PH, 1); } }
  P.blink -= 1 / 60; if (P.blink < -0.12) P.blink = rnd(2, 4.5);
  P.idle = (ix || iy || !P.gr) ? 0 : P.idle + 1 / 60;
  const ref = P.springRef != null ? Math.max(P.minY, P.springRef) : P.minY;
  P.panic = P.st === 'normal' && !P.gr && P.vy > 0 && P.grav > 0 ? (P.y - ref > PHY.fall ? 2 : P.y - ref > PHY.warn ? 1 : 0) : 0;
  if (P.panic === 2 && !P.whistle) { P.whistle = 1; SFX.play('whistle'); } else if (!P.panic) P.whistle = 0;
  if (inWater(P.x + PW / 2, P.y + 4)) {
    const refill = G.bvents.some(v => Math.abs(v.x - (P.x + PW / 2)) < 12 && P.y < v.y && P.y + PH > v.top);
    if (refill) { if (G.air < 1) G.air = Math.min(1, G.air + 0.035); } else G.air -= 1 / 60 / 8;
    if (G.air < 0.34 && ((G.t * 2.5) | 0) !== G.airBeep) { G.airBeep = (G.t * 2.5) | 0; SFX.play('air'); }
    if (G.air <= 0) { G.air = 1; die('drown'); return; }
  } else if (G.air < 1) G.air = Math.min(1, G.air + 1 / 50);
  postMove();
}
function onIce() {
  const ty = Math.round((P.y + PH) / TS), x0 = Math.floor((P.x + 0.01) / TS), x1 = Math.floor((P.x + PW - 0.01) / TS);
  let ice = false; for (let tx = x0; tx <= x1; tx++) { const t = tile(tx, ty); if (t === 'I') ice = true; else if (isSolid(tx, ty)) return false; }
  return ice;
}
function normalUpdate(ix, iy) {
  if (P.dashT > 0) { dashUpdate(); return; }
  if (P.grav < 0) { flipUpdate(ix, iy); return; }
  if (inWater(P.x + PW / 2, P.y + PH * 0.55)) { swimUpdate(ix, iy); return; }
  P.swim = false;
  if (P.wjT > 0) { P.wjT--; ix = 0; } // just kicked off a wall: keep the push for a moment
  if (ix) P.face = ix;
  const ice = P.gr && !P.plat && onIce();
  const target = ix * (ice ? PHY.iceRun : PHY.run);
  let a;
  if (P.gr) a = ice ? (ix ? (P.vx * ix < 0 ? PHY.iceTurn : PHY.iceAcc) : PHY.iceDec) : (ix ? (P.vx * ix < 0 ? PHY.turnG : PHY.accG) : PHY.decG);
  else a = ix ? PHY.accA : PHY.decA;
  P.vx = approach(P.vx, target, a);
  if (P.buf > 0) {
    if (P.gr && iy > 0 && onOneWay()) { P.buf = 0; P.dropT = 14; P.gr = false; P.plat = null; P.y += 1; P.vy = 0.5; P.minY = P.y; }
    else if (P.gr || P.coy > 0) doJump(1);
    else if (G.abil.mitts && P.wallT > 0) { const d = P.wallD; doJump(0.92); P.vx = -d * 2.5; P.face = -d; P.wjT = 9; P.wallT = 0; P.dj = true; SFX.play('walljump'); dust(P.x + (d > 0 ? PW : 0), P.y + PH / 2, 4); }
    else if (G.abil.boots && P.dj) { P.dj = false; doJump(PHY.dj); SFX.play('djump'); SFX.voice('hup', 500); ring(P.x + PW / 2, P.y + PH); }
  }
  if (P.wallT > 0) P.wallT--;
  if (!P.gr && G.abil.mitts && ix && P.vy > -0.5 && !P.springing && wallTouch(ix)) {
    P.wallT = 7; P.wallD = ix; P.face = ix;
    if (P.vy > 1.3) P.vy = 1.3;
    P.minY = P.y; P.springRef = null; P.dj = true; P.canDash = true; P.sliding = true;
    if (Math.random() < 0.3) G.parts.push({ x: P.x + (ix > 0 ? PW : 0), y: P.y + 4, vx: -ix * 0.3, vy: -0.2, l: 0.35, m: 0.35, s: 1.6, c: 'rgba(240,230,210,.7)', g: 0, type: 'dust' });
  } else P.sliding = false;
  if (!P.gr) {
    if (P.springing && P.vy >= 0) P.springing = false;
    let g = P.vy < 0 ? (IN.held || P.springing ? PHY.gUp : PHY.gRel) : PHY.gDown;
    if (IN.held && Math.abs(P.vy) < 0.8) g *= 0.55;
    P.vy = Math.min(P.vy + g, P.sliding ? 1.3 : PHY.maxFall);
  }
  const fan = inUpdraft();
  if (fan) { const k = clamp((P.y + PH - fan.ytop) / 36, 0, 1); P.vy = Math.max(P.vy - 0.86 * k - (P.vy > 0 ? 0.2 : 0), -3.2); P.gr = false; P.plat = null; P.minY = P.y; P.springRef = null; P.dj = true; P.canDash = true; if (Math.random() < 0.3) SFX.play('whoosh'); }
  const conv = P.gr ? convUnder() * PHY.conv : 0, wind = flowAt(P.x + PW / 2, P.y + PH / 2) * PHY.wind + (G.gust || 0);
  moveX(P.vx + conv + wind);
  if (P.gr) {
    if (springUnder()) return;
    if (!groundCheck()) { P.gr = false; P.plat = null; P.coy = PHY.coyote; P.vy = 0; P.minY = P.y; }
  } else {
    if (P.coy > 0) P.coy--;
    const landed = moveY(P.vy);
    if (P.y < P.minY) P.minY = P.y;
    if (landed === 'spring') return;
    if (landed) { land(); if (G.state !== 'play') return; }
  }
  if (iy < 0 && tryLadder(true)) return;
  if (iy > 0 && P.gr && tryLadder(false)) return;
  if (!P.gr && P.cd === 0 && iy <= 0) tryRope();
}
function swimUpdate(ix, iy) {
  const rm = G.rooms[roomAt(P.x + PW / 2, P.y + PH / 2)] || G.rooms[G.room], surf = rm ? rm.wy : -1e9;
  if (!P.swim) { P.swim = true; P.vy *= 0.3; P.vx *= 0.6; SFX.play('splash'); for (let i = 0; i < 10; i++) G.parts.push({ x: P.x + PW / 2 + rnd(-6, 6), y: surf, vx: rnd(-1.2, 1.2), vy: rnd(-2.2, -0.6), l: 0.5, m: 0.5, s: rnd(1.5, 3), c: 'rgba(200,240,255,.85)', g: 0.15, type: 'dot' }); }
  if (ix) P.face = ix;
  P.vx = approach(P.vx, ix * PHY.swim, 0.14);
  if (P.buf > 0) {
    P.buf = 0;
    if (P.y < surf + 8) { P.vy = -4.7; P.sx = 0.8; P.sy = 1.25; SFX.play('jump'); }
    else { P.vy = Math.min(P.vy, -2.6); P.sx = 0.84; P.sy = 1.16; SFX.play('swim'); }
    for (let i = 0; i < 4; i++) G.parts.push({ x: P.x + PW / 2 + rnd(-4, 4), y: P.y + PH - 2, vx: rnd(-0.4, 0.4), vy: rnd(-0.9, -0.3), l: rnd(0.6, 1), m: 1, s: rnd(1, 2.2), c: 'rgba(220,250,255,.8)', g: -0.02, type: 'bubble', top: surf });
  }
  if (iy < 0 && P.vy > -1.7) P.vy = Math.max(P.vy - 0.12, -1.7);
  else if (iy > 0) P.vy = Math.min(P.vy + 0.12, 2);
  else P.vy = Math.min(P.vy + 0.06, 1.2);
  if (P.vy < -1.8 && P.y > surf + 10) P.vy *= 0.97;
  for (const v of G.bvents) if (Math.abs(v.x - (P.x + PW / 2)) < 12 && P.y < v.y && P.y + PH > v.top) P.vy = Math.max(P.vy - 0.08, -1.6);
  moveX(P.vx + flowAt(P.x + PW / 2, P.y + PH / 2) * 1.2);
  const landed = moveY(P.vy);
  if (landed === 'spring') { P.swim = false; return; }
  P.gr = landed === true || (P.vy >= 0 && groundCheck()); if (P.gr) P.vy = 0;
  P.minY = P.y; P.springRef = null; P.dj = true; P.canDash = true; P.coy = P.y < surf + 10 ? PHY.coyote : 0; P.plat = null;
  if (Math.random() < 0.025) G.parts.push({ x: P.x + PW / 2 + P.face * 4, y: P.y + 6, vx: 0, vy: -0.6, l: 1.2, m: 1.2, s: rnd(1, 1.8), c: 'rgba(220,250,255,.8)', g: -0.01, type: 'bubble', top: surf });
  if (iy < 0 && tryLadder(true)) return;
  if (iy > 0 && P.gr && tryLadder(false)) return;
}
function startDash(ix) {
  if (ix) P.face = ix;
  P.dashT = PHY.dashT; P.vy = 0; P.vx = P.face * PHY.dash; P.dashCd = 26; P.minY = P.y; P.springing = false;
  if (!P.gr) P.canDash = false;
  P.gr = false; P.plat = null; P.coy = 0;
  SFX.play('dash'); G.shake = Math.max(G.shake, 2);
}
function dashUpdate() {
  P.dashT--;
  G.parts.push({ x: P.x + PW / 2, y: P.y + PH, vx: 0, vy: 0, l: 0.22, m: 0.22, s: 1, c: '#b48cff', g: 0, type: 'after', face: P.face });
  if (moveX(P.vx)) P.dashT = 0;
  if (P.dashT <= 0) { P.vx = P.face * PHY.run * 1.15; P.vy = 0; P.minY = P.y; P.maxY = P.y; if (P.grav < 0 ? ceilCheck() : groundCheck()) { P.gr = true; } }
}
function ring(x, y) { for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; G.parts.push({ x, y, vx: Math.cos(a) * 1.6, vy: Math.sin(a) * 0.6 + 0.3, l: 0.35, m: 0.35, s: 2, c: 'rgba(200,240,255,.8)', g: 0, type: 'dust' }); } }
function doJump(mult) {
  P.vy = -PHY.jump * mult; P.gr = false; P.plat = null; P.coy = 0; P.buf = 0; P.minY = P.y; P.springing = false;
  P.sx = 0.78; P.sy = 1.26; if (mult === 1) { SFX.play('jump'); dust(P.x + PW / 2, P.y + PH, 5); }
}
function land() {
  const ref = P.springRef != null ? Math.max(P.minY, P.springRef) : P.minY;
  const fall = P.y - ref, impact = P.vy;
  P.springRef = null; P.springing = false;
  if (fall > PHY.fall && !P.flipFall) { die('splat'); return; }
  P.flipFall = false; P.gr = true; P.vy = 0; P.coy = 0; P.dj = true; P.canDash = true;
  const s = clamp(impact / 6.6, 0.15, 1);
  P.sx = 1 + 0.35 * s; P.sy = 1 - 0.3 * s;
  SFX.play('land', s); dust(P.x + PW / 2, P.y + PH, 3 + (s * 6 | 0));
  if (fall > 60) { G.shake = Math.max(G.shake, 3); SFX.voice('umf', 600); }
}
function bounceSpring(sp) {
  P.y = sp.y - 7 - PH; P.vy = -PHY.spring; P.gr = false; P.plat = null; P.coy = 0; P.springRef = P.y; P.minY = P.y; P.springing = true;
  P.dj = true; P.canDash = true; sp.t = 1; P.sx = 0.75; P.sy = 1.3;
  SFX.play('spring'); dust(sp.x, sp.y, 6);
}
function springUnder() {
  const cx = P.x + PW / 2;
  for (const sp of G.springs) if (Math.abs(cx - sp.x) < PW / 2 + 5 && Math.abs(P.y + PH - sp.y) < 2) { bounceSpring(sp); return true; }
  return false;
}
function onOneWay() { const ty = Math.round((P.y + PH) / TS); const x0 = Math.floor((P.x + 0.01) / TS), x1 = Math.floor((P.x + PW - 0.01) / TS); let any = false; for (let tx = x0; tx <= x1; tx++) { if (isSolid(tx, ty)) return false; if (tile(tx, ty) === '-') any = true; } return any || !!P.plat; }
function convUnder() {
  const ty = Math.round((P.y + PH) / TS), x0 = Math.floor((P.x + 0.01) / TS), x1 = Math.floor((P.x + PW - 0.01) / TS);
  for (let tx = x0; tx <= x1; tx++) { const t = tile(tx, ty); if (t === '<') return -1; if (t === '>') return 1; }
  return 0;
}
function moveX(dx) {
  if (!dx) return false;
  P.x += dx;
  const y0 = Math.floor((P.y + 0.01) / TS), y1 = Math.floor((P.y + PH - 0.01) / TS);
  const tx = dx > 0 ? Math.floor((P.x + PW - 0.01) / TS) : Math.floor(P.x / TS);
  for (let ty = y0; ty <= y1; ty++) if (isSolid(tx, ty)) {
    P.x = dx > 0 ? tx * TS - PW : (tx + 1) * TS; if (P.vx * dx > 0) P.vx = 0; touchDoor(tx, ty); return true;
  }
  return false;
}
function moveY(dy) {
  const oldB = P.y + PH;
  P.y += dy;
  const x0 = Math.floor((P.x + 0.01) / TS), x1 = Math.floor((P.x + PW - 0.01) / TS);
  if (dy > 0) {
    const b = P.y + PH, ty = Math.floor((b - 0.01) / TS), cx = P.x + PW / 2;
    for (const sp of G.springs) { const top = sp.y - 7; if (Math.abs(cx - sp.x) < PW / 2 + 5 && oldB <= top + 0.6 && b >= top) { bounceSpring(sp); return 'spring'; } }
    for (let tx = x0; tx <= x1; tx++) if (isSolid(tx, ty) && oldB <= ty * TS + 0.5) { P.y = ty * TS - PH; return true; }
    if (P.dropT === 0 && oldB <= ty * TS + 0.5) for (let tx = x0; tx <= x1; tx++) if (isPlatTop(tx, ty)) { P.y = ty * TS - PH; return true; }
    if (P.dropT === 0) for (const p of G.plats) if (P.x + PW > p.x + 1 && P.x < p.x + p.w - 1 && oldB <= p.py + 0.6 && b >= p.y) { P.y = p.y - PH; P.plat = p; return true; }
  } else if (dy < 0) {
    if (P.y < 0) { P.y = 0; P.vy = 0; return false; }
    const ty = Math.floor(P.y / TS);
    for (let tx = x0; tx <= x1; tx++) if (isSolid(tx, ty)) { P.y = (ty + 1) * TS; P.vy = 0; break; }
  }
  return false;
}
function groundCheck() {
  const b = P.y + PH;
  if (P.plat) { const p = P.plat; if (P.x + PW > p.x + 1 && P.x < p.x + p.w - 1 && Math.abs(b - p.y) < 2) { P.y = p.y - PH; return true; } P.plat = null; }
  const tyf = b / TS, ty = Math.round(tyf);
  if (Math.abs(tyf - ty) < 0.02) {
    const x0 = Math.floor((P.x + 0.01) / TS), x1 = Math.floor((P.x + PW - 0.01) / TS);
    for (let tx = x0; tx <= x1; tx++) if (isSolid(tx, ty) || (P.dropT === 0 && isPlatTop(tx, ty))) { P.y = ty * TS - PH; return true; }
  }
  for (const p of G.plats) if (P.x + PW > p.x + 1 && P.x < p.x + p.w - 1 && Math.abs(b - p.y) < 2) { P.plat = p; P.y = p.y - PH; return true; }
  return false;
}
function tryLadder(up) {
  const cx = P.x + PW / 2, tx = Math.floor(cx / TS);
  for (const c of [tx, tx - 1, tx + 1]) {
    const lc = c * TS + 8; if (Math.abs(cx - lc) > 7) continue;
    if (up) { const r0 = Math.floor((P.y + 2) / TS), r1 = Math.floor((P.y + PH - 1) / TS); let ok = false; for (let r = r0; r <= r1; r++) if (isLadder(c, r)) ok = true; if (!ok) continue; }
    else { if (!isLadder(c, Math.floor((P.y + PH + 1) / TS))) continue; }
    P.st = 'ladder'; P.ladX = lc; P.vx = 0; P.vy = 0; P.gr = false; P.plat = null; P.buf = 0; if (!up) P.y += 2; P.minY = P.y; P.climbPh = 0;
    P.dj = true; P.canDash = true; P.springRef = null; P.dashT = 0;
    SFX.play('grab'); return true;
  }
  return false;
}
function ladderTopY(tx) {
  let r = Math.floor((P.y + PH - 1) / TS);
  if (!isLadder(tx, r)) return (r + 1) * TS;
  while (r >= 0 && isLadder(tx, r)) r--;
  return r < 0 ? null : (r + 1) * TS;
}
function ladderUpdate(ix, iy) {
  P.x += (P.ladX - PW / 2 - P.x) * 0.4;
  const tx = Math.floor(P.ladX / TS);
  if (ix) P.face = ix;
  if (P.buf > 0) { P.buf = 0; P.st = 'normal'; P.gr = false; P.vy = -PHY.jump * 0.72; P.vx = ix * PHY.run; P.cd = 10; P.minY = P.y; P.sy = 1.2; P.sx = 0.85; SFX.play('jump'); return; }
  if (iy < 0) {
    P.y -= PHY.climb; P.climbPh += 0.2;
    const top = ladderTopY(tx);
    if (top !== null && P.y + PH <= top) { P.y = top - PH; P.st = 'normal'; P.gr = true; P.vy = 0; P.minY = P.y; return; }
    if (P.y < 0) P.y = 0;
  } else if (iy > 0) {
    P.y += PHY.climb; P.climbPh += 0.2;
    const b = P.y + PH, ty = Math.floor((b - 0.01) / TS);
    if (!isLadder(tx, ty) && isSolid(tx, ty)) { P.y = ty * TS - PH; P.st = 'normal'; P.gr = true; P.minY = P.y; return; }
    const r0 = Math.floor((P.y + 2) / TS), r1 = Math.floor((P.y + PH - 1) / TS); let on = false;
    for (let r = r0; r <= r1; r++) if (isLadder(tx, r)) on = true;
    if (!on) { P.st = 'normal'; P.gr = false; P.vy = 0; P.minY = P.y; return; }
  } else if (ix) {
    const b = P.y + PH, ty = Math.round(b / TS);
    if (Math.abs(b / TS - ty) < 0.15 && (isSolid(tx, ty) || isLadderTop(tx, ty))) { P.y = ty * TS - PH; P.st = 'normal'; P.gr = true; P.minY = P.y; return; }
  }
  if (iy && (P.climbPh % 2.4) < 0.2) SFX.play('climb');
}
function tryRope() {
  const cx = P.x + PW / 2, tx = Math.floor(cx / TS), ty = Math.floor((P.y + 4) / TS);
  if (tile(tx, ty) !== '|' || Math.abs(cx - (tx * TS + 8)) > 7) return false;
  let a = ty, b = ty; while (tile(tx, a - 1) === '|') a--; while (tile(tx, b + 1) === '|') b++;
  Object.assign(P, { st: 'rope', ropeX: tx * TS + 8, ropeT: a * TS, ropeB: (b + 1) * TS, vy: 0, gr: false, minY: P.y, climbPh: 0, dj: true, canDash: true, springRef: null, dashT: 0, springing: false });
  P.swing = clamp(P.vx, -2, 2); P.vx = 0; SFX.play('rope'); return true;
}
function ropeUpdate(ix, iy) {
  P.x += (P.ropeX - PW / 2 - P.x) * 0.4;
  P.swing *= 0.94;
  if (ix) P.face = ix;
  if (P.buf > 0) { P.buf = 0; const d = ix || P.face; P.st = 'normal'; P.gr = false; P.vy = -PHY.jump * 0.86; P.vx = d * PHY.run; P.face = d; P.cd = 16; P.minY = P.y; P.sy = 1.2; P.sx = 0.85; SFX.play('jump'); return; }
  if (iy < 0) { if (P.y - PHY.rope >= P.ropeT - 4) { P.y -= PHY.rope; P.climbPh += 0.2; } }
  else if (iy > 0) { P.y += PHY.rope; P.climbPh += 0.2; if (P.y + 4 > P.ropeB) { P.st = 'normal'; P.gr = false; P.vy = 0; P.cd = 16; P.minY = P.y; } }
  P.minY = Math.min(P.minY, P.y);
  if (iy && (P.climbPh % 2.4) < 0.2) SFX.play('climb');
}
function postMove() {
  if (G.portals.length) checkPortals();
  checkPads();
  const id = roomAt(P.x + PW / 2, P.y + PH / 2);
  if (id && id !== G.room) enterRoom(id);
  if (G.cpPending && P.st === 'normal' && P.gr && !P.plat && safeGround()) { G.cp = snapshot(); G.cpPending = false; }
  hazards(); if (G.state !== 'play') return;
  pickups();
  for (const lv of G.levers) { const on = ov(P.x, P.y, PW, PH, lv.x - 6, lv.y - 16, 12, 16); if (on && !lv.latch) { lv.latch = true; flipSwitch(lv); } else if (!on) lv.latch = false; }
  G.signNear = null;
  for (const s of G.signs) if (Math.abs(s.x - (P.x + PW / 2)) < 18 && Math.abs(s.y - (P.y + PH)) < 30) { G.signNear = s; if (!s.seen) { s.seen = 1; } break; }
  for (const k of G.kings) k.look = clamp((P.x + PW / 2 - k.x) / 60, -1, 1);
}
function safeGround() {
  if (P.grav < 0) return false;
  const td = tideAt(P.x + PW / 2, P.y + PH / 2); if (td && P.y + PH * 0.55 > td.top - 6) return false;
  const ty = Math.round((P.y + PH) / TS), x0 = Math.floor((P.x + 0.01) / TS), x1 = Math.floor((P.x + PW - 0.01) / TS);
  for (let tx = x0; tx <= x1; tx++) { const t = tile(tx, ty); if (t !== '#' && t !== '-' && t !== 'I' && !isLadderTop(tx, ty)) return false; if (tile(tx, ty - 1) === '^' || tile(tx - 1, ty - 1) === '^' || tile(tx + 1, ty - 1) === '^') return false; }
  for (const sp of G.springs) if (Math.abs(sp.x - (P.x + PW / 2)) < 24 && Math.abs(sp.y - (P.y + PH)) < 4) return false;
  return true;
}
function say(text, t, k) { G.kingMsg = { text, t: t || 5.5, k }; logMsg(text, 'king'); }
function logMsg(text, kind) { if (!G.room || G.demo) return; const last = G.log[G.log.length - 1]; if (last && last.text === text && last.room === G.room) return; G.log.push({ room: G.room, text, kind }); if (G.log.length > 80) G.log.shift(); }
function enterRoom(id) {
  for (const td of G.tides) if (td.rise && td.room === id && !td.t0) { td.t0 = G.t; if (!G.demo) { SFX.play('flood'); toast('The vinegar is rising! Climb!'); } }
  G.room = id; G.cp = snapshot(); G.cpPending = true;
  if (!G.demo && G.idx === 0 && !G.exitSeen && G.exits.some(e => e.room === id)) { G.exitSeen = 1; toast('There\u2019s the exit! Walk into the glowing door to escape.'); }
  for (const tr of G.traps) if (tr.room === id) tr.t = 0.7 + tr.ph * 1.5;
  for (const k of G.kings) if (k.room === id && k.msg && !G.said[id] && !G.demo) { G.said[id] = 1; say(k.msg, 5.5, k); SFX.play('king'); }
}

/* ---------- hazards, items, doors ---------- */
function hazards() {
  const hx = P.x + 2, hy = P.y + 3, hw = PW - 4, hh = PH - 5;
  const x0 = Math.floor(hx / TS), x1 = Math.floor((hx + hw) / TS), y0 = Math.floor(hy / TS), y1 = Math.floor((hy + hh) / TS);
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
    const t = tile(tx, ty);
    if (t === '^' && ov(hx, hy, hw, hh, tx * TS + 2, ty * TS + 9, 12, 7)) return die('spike');
    if (t === 'z' && ov(hx, hy, hw, hh, tx * TS + 2, ty * TS, 12, 7)) return die('spike');
    if (t === '~' && ov(hx, hy, hw, hh, tx * TS, ty * TS + 6, 16, 10)) return die(G.L.theme === 'palace' ? 'brine' : 'lava');
  }
  for (const l of G.lasers) if (laserState(l) === 2 && ov(hx, hy, hw, hh, l.x - 3, l.y0, 6, l.y1 - l.y0)) return die('laser');
  for (const v of G.vents) if (ventState(v) === 2 && ov(hx, hy, hw, hh, v.x - 5, v.y0, 10, v.y1 - v.y0)) return die('fire');
  if (G.fl && P.y + PH * 0.55 > G.fl.y) return die('brine');
  if (G.tides.length && inAcid(P.x + PW / 2, P.y + PH * 0.55)) return die('acid');
  for (const c of G.crushers) { const s = crusherState(c); if ((s === 2 || s === 3) && ov(hx, hy, hw, hh, c.x - 7, c.y0, 14, crusherY(c) - c.y0)) return die('crush'); }
  if (P.y > G.hpx) return die('fall');
  if (P.inv > 0) return;
  for (const ic of G.icicles) if (ic.s === 1 || ic.s === 2 || (ic.s === 0 && ic.g >= 1)) { if (ov(hx, hy, hw, hh, ic.x - 3, ic.y, 6, 12)) return die('icicle'); }
  for (const s of G.shots) if (ov(hx, hy, hw, hh, s.x - s.w / 2, s.y - s.h / 2, s.w, s.h)) return die(s.k);
  for (const e of G.enemies) {
    if (e.dead) continue;
    const h = ehit(e);
    if (!ov(hx, hy, hw, hh, h[0], h[1], h[2], h[3])) continue;
    if (e.k === 'S' && P.st === 'normal' && P.vy > 0 && P.y + PH - P.vy <= h[1] + 6) { stomp(e); return; }
    return die(e.k);
  }
  const b = G.boss;
  if (b && b.room === G.room && b.st !== 'dead' && b.st !== 'wait' && b.st !== 'gone') {
    const h = bossHit();
    if (ov(hx, hy, hw, hh, h[0], h[1], h[2], h[3])) {
      const v = bossVulnerable();
      /* a stomp is any downward contact landing in the top half; coming in from the side counts too */
      const up = P.grav < 0, falling = up ? P.vy < 0 : P.vy > 0, feet = up ? P.y : P.y + PH, edge = up ? h[1] + h[3] : h[1], half = Math.max(10, h[3] * 0.55);
      if (v && P.st === 'normal' && falling && (up ? (feet - P.vy >= edge - 8 || feet >= edge - half) : (feet - P.vy <= edge + 8 || feet <= edge + half))) { hurtBoss(); P.vy = (IN.held ? -5.6 : -4.4) * (up ? -1 : 1); P.gr = false; P.minY = P.y; P.maxY = P.y; P.dj = true; P.swim = false; return; }
      if (!v && !BOSS_SAFE.has(b.st)) return die('boss');
    }
  }
}
function ehit(e) {
  switch (e.k) {
    case 'S': { const hop = Math.abs(Math.sin(e.ph)) * 4; return [e.x - 6, e.y - 12 - hop, 12, 11]; }
    case 'N': return [e.x - 5, e.y - 17, 10, 17];
    case 'W': return [e.x - 6, e.y - 1, 12, 10];
    case 'V': return [e.x - 6, e.y - 4, 12, 7];
    case 'U': return [e.x - 6, e.y - 21, 12, 21];
    case 'Z': return [e.x - 7, e.y - 15, 14, 15];
    case 'G': return [e.x - 6, e.y - 7, 12, 13];
    case 'p': { const r = 6 + (e.puff || 0) * 6; return [e.x - r, e.y - r, r * 2, r * 2]; }
  }
  return [0, 0, 0, 0];
}
function stomp(e) {
  shatter(e); SFX.voice('eek', 150);
  P.vy = IN.held ? -5.3 : -3.9; P.gr = false; P.minY = P.y; P.sy = 1.25; P.sx = 0.8; P.dj = true; P.canDash = true;
  SFX.play('stomp');
}
function shatter(e) {
  e.dead = true; e.t = 4.2; G.kills++;
  G.hitstop = 3; G.shake = Math.max(G.shake, 4);
  for (let i = 0; i < 10; i++) G.parts.push({ x: e.x, y: e.y - 8, vx: rnd(-2.2, 2.2), vy: rnd(-3.5, -1), l: rnd(0.8, 1.3), m: 1.3, s: rnd(1.6, 3), c: i % 3 ? '#f3eee2' : pick(['#e85d9c', '#ffd34d', '#5ad1ff']), g: 0.2, type: 'bone', r: rnd(0, 6), vr: rnd(-0.3, 0.3) });
}
function bladeBox() { const w = 20, h = 18; return [P.face > 0 ? P.x + PW - 3 : P.x - w + 3, P.y + 1, w, h]; }
function bladeHits() {
  const [bx, by, bw, bh] = bladeBox(), sw = P.swing;
  for (const e of G.enemies) { if (e.dead || e.hit === sw) continue; const h = ehit(e); if (ov(bx, by, bw, bh, h[0], h[1], h[2], h[3])) { e.hit = sw; hitEnemy(e); } }
  for (let i = G.shots.length - 1; i >= 0; i--) { const s = G.shots[i]; if (s.k !== 'wave' && ov(bx, by, bw, bh, s.x - s.w / 2 - 2, s.y - s.h / 2 - 2, s.w + 4, s.h + 4)) { sparkle(s.x, s.y, '#fff2b0', 8); G.shots.splice(i, 1); SFX.play('clang'); } }
  for (const ic of G.icicles) if ((ic.s === 0 || ic.s === 1 || ic.s === 2) && ov(bx, by, bw, bh, ic.x - 4, ic.y, 8, 12)) breakIcicle(ic);
  const x0 = Math.floor(bx / TS), x1 = Math.floor((bx + bw) / TS), y0 = Math.floor(by / TS), y1 = Math.floor((by + bh) / TS);
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if (tile(tx, ty) === 'X') breakWall(tx, ty);
  const b = G.boss;
  if (b && b.room === G.room && b.hit !== sw && !BOSS_SAFE.has(b.st) && bossVulnerable()) { const D = BOSSES[b.type], h = D.bladeBox ? D.bladeBox(b) : bossHit(); if (ov(bx, by, bw, bh, h[0], h[1], h[2], h[3])) { b.hit = sw; hurtBoss(); } }
  for (const lv of G.levers) if (lv.room === G.room && lv.sw !== sw && ov(bx, by, bw, bh, lv.x - 6, lv.y - 16, 12, 16)) { lv.sw = sw; flipSwitch(lv); }
}
function hitEnemy(e) {
  G.hitstop = 2;
  if (e.k === 'Z') { SFX.play('clang'); sparkle(e.x, e.y - 10, '#fff2b0', 6); return; }
  if (e.k === 'S') { shatter(e); SFX.play('stomp'); SFX.voice('eek', 150); return; }
  if (e.k === 'U') {
    e.hp--; e.flash = 10; e.kb = 12; e.kbDir = Math.sign(e.x - (P.x + PW / 2)) || 1; SFX.play('thwack');
    if (e.hp > 0) { SFX.voice('mmf', 200); return; }
    SFX.voice('groandie', 400);
    e.dead = true; e.t = 7; G.kills++;
    for (let i = 0; i < 14; i++) G.parts.push({ x: e.x, y: e.y - 10, vx: rnd(-2, 2), vy: rnd(-3, -0.5), l: rnd(0.7, 1.2), m: 1.2, s: rnd(2, 4), c: i % 2 ? '#e8dcc0' : '#bfae86', g: 0.15, type: 'rock', r: rnd(0, 6), vr: rnd(-0.3, 0.3) });
    return;
  }
  e.dead = true; e.t = e.k === 'G' ? 5 : Infinity; G.kills++;
  SFX.play('poof'); SFX.voice({ N: 'hiss', W: 'squeak', V: 'eep', G: 'wail' }[e.k], 150);
  const col = { N: '#5cb85c', W: '#9a6ac4', V: '#7b68b0', G: '#d8f6ff' }[e.k] || '#fff';
  for (let i = 0; i < 14; i++) { const a = rnd(0, 6.3), s = rnd(0.5, 2.2); G.parts.push({ x: e.x, y: e.y - 6, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: rnd(0.4, 0.8), m: 0.8, s: rnd(2, 4), c: col, g: 0, type: 'dust' }); }
}
function breakWall(tx, ty) {
  G.tiles[ty * G.tw + tx] = '.'; G.opened.push(ty * G.tw + tx); G.ver++; G.maskDirty = true;
  for (let i = 0; i < 12; i++) G.parts.push({ x: tx * TS + rnd(2, 14), y: ty * TS + rnd(2, 14), vx: rnd(-1.5, 1.5), vy: rnd(-2.5, 0), l: rnd(0.6, 1.1), m: 1.1, s: rnd(2, 4.5), c: G.themeStone || '#b48a5a', g: 0.22, type: 'rock', r: rnd(0, 6), vr: rnd(-0.3, 0.3) });
  SFX.play('crumble'); G.shake = Math.max(G.shake, 4);
}
function pickups() {
  for (const it of G.items) {
    if (it.got || !ov(P.x, P.y, PW, PH, it.x - 7, it.y - 7, 14, 14)) continue;
    it.got = true; G.ver++;
    if (it.k === '*') { G.gems++; SFX.play('gem'); sparkle(it.x, it.y, '#7ff3ff', 14); P.cheer = 0.5; }
    else if ('rby'.includes(it.k)) { G.keys[it.k]++; SFX.play('key'); SFX.voice('ooh'); sparkle(it.x, it.y, KEYCOL[it.k], 18); toast('Got the ' + KEYNAME[it.k] + ' key! Find the ' + KEYNAME[it.k] + ' door.'); }
    else if (it.k === 'L') { G.lantern = true; SFX.play('key'); sparkle(it.x, it.y, '#ffd88a', 22); toast('Lantern! Now you can see your own feet.'); }
    else if (it.k === 'P') grabPickle(it);
    else if (ITEMS[it.k]) { const I = ITEMS[it.k]; G.abil[I.k] = true; ABIL[I.k] = true; G.itemGet = it.k; SFX.play('item'); SFX.voice('yay'); sparkle(it.x, it.y, '#ffe08a', 40); G.shake = 5; P.cheer = 2; logMsg(I.name + ': ' + I.touch, 'note'); }
  }
  for (const ex of G.exits) {
    if (!ov(P.x, P.y, PW, PH, ex.x - 6, ex.y - 30, 12, 30)) continue;
    if (G.L.needPickle && !G.pickle) { if (G.lockCd <= 0) { toast('Sealed tight. Find the Golden Pickle first!'); SFX.play('locked'); G.lockCd = 150; } }
    else if (G.L.needBoss && !G.bossDone) { if (G.lockCd <= 0) { toast(G.boss && G.boss.type !== 'king' ? 'Sealed! Beat ' + BOSSES[G.boss.type].name + ' first.' : 'Sealed by royal decree. Beat the Pickle King first!'); SFX.play('locked'); G.lockCd = 150; } }
    else { complete(); return; }
  }
}
function exitOpen() { return !(G.L.needPickle && !G.pickle) && !(G.L.needBoss && !G.bossDone); }
function touchDoor(tx, ty) {
  const t = tile(tx, ty); if (t !== 'R' && t !== 'B' && t !== 'Y') return;
  const k = t.toLowerCase();
  if (G.doorAnims.some(d => d.tx === tx && !d.opened)) return;
  if (G.keys[k] <= 0) { if (G.lockCd <= 0) { toast('Locked. This ' + KEYNAME[k] + ' door needs the ' + KEYNAME[k] + ' key.'); SFX.play('locked'); SFX.voice('hmm', 1500); G.lockCd = 150; } return; }
  G.keys[k]--; G.ver++;
  let a = ty, b = ty; while (tile(tx, a - 1) === t) a--; while (tile(tx, b + 1) === t) b++;
  /* the key flies into the lock, turns, then the door rumbles up into the ceiling */
  G.doorAnims.push({ tx, a, b, k, t: 0, opened: false, kx: P.x + PW / 2, ky: P.y + 8, lx: tx * TS + 8, ly: (a + b + 1) * TS / 2 });
  SFX.play('unlock'); P.cheer = 0.8; P.vx = 0;
}
const DOOR_OPEN_T = 0.42;
function updateDoors() {
  for (const d of G.doorAnims) {
    d.t += 1 / 60;
    if (!d.opened && d.t >= DOOR_OPEN_T) {
      d.opened = true;
      for (let y = d.a; y <= d.b; y++) { G.tiles[y * G.tw + d.tx] = '.'; G.opened.push(y * G.tw + d.tx); }
      G.ver++; G.shake = Math.max(G.shake, 8); G.hitstop = 5;
      SFX.play('door'); toast('The ' + KEYNAME[d.k] + ' door grinds open!');
      sparkle(d.lx, d.ly, KEYCOL[d.k], 36); sparkle(d.lx, d.ly, '#ffffff', 14);
      for (let i = 0; i < 18; i++) { const a = rnd(0, Math.PI * 2), s = rnd(1.5, 3.4); G.parts.push({ x: d.lx, y: d.ly, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1, l: rnd(0.5, 0.9), m: 0.9, s: rnd(2, 3.5), c: KEYCOL[d.k], g: 0.12, type: 'conf', r: rnd(0, 6), vr: rnd(-0.3, 0.3) }); }
    }
    if (d.opened && d.t < 1.3 && Math.random() < 0.6) G.parts.push({ x: d.lx + rnd(-7, 7), y: (d.b + 1) * TS - 2, vx: rnd(-1, 1), vy: rnd(-0.9, -0.2), l: rnd(0.4, 0.8), m: 0.8, s: rnd(2, 4), c: 'rgba(235,215,180,.6)', g: -0.01, type: 'dust' });
  }
  G.doorAnims = G.doorAnims.filter(d => d.t < 1.7);
}
function grabPickle(it) {
  G.pickle = true; G.ver++; SFX.play('pickle'); sparkle(it.x, it.y, '#ffe066', 40); G.shake = 6;
  const k = G.kings.find(q => q.room === G.room);
  if (G.floodCfg) {
    G.fl = { y: G.floodCfg.y0, delay: 1.8 };
    G.cp = snapshot(); G.cpPending = false; G.floodCp = snapshot();
    if (k) say('MY PICKLE! Fine. Then SWIM for it!', 4, k);
    toast('The vault is flooding! Climb back up to the exit!');
    Music.play('flood');
  } else complete();
}
function toast(text) { G.toast = { text, t: 4 }; logMsg(text, 'note'); }

/* ---------- lifts, crumbles, timed hazards, flood ---------- */
function updatePlats() {
  for (const p of G.plats) {
    p.px = p.x; p.py = p.y;
    if (p.axis === 'x') { p.x += p.dir * PHY.lift; if (p.x <= p.min) { p.x = p.min; p.dir = 1; } if (p.x >= p.max) { p.x = p.max; p.dir = -1; } }
    else { p.y += p.dir * PHY.lift * 0.85; if (p.y <= p.min) { p.y = p.min; p.dir = 1; } if (p.y >= p.max) { p.y = p.max; p.dir = -1; } }
    p.dx = p.x - p.px; p.dy = p.y - p.py;
  }
  if (G.state === 'play' && P.st === 'normal' && P.gr && P.plat) {
    const p = P.plat; if (p.dx) moveX(p.dx); P.y = p.y - PH;
  }
}
function updateCrumbles() {
  if (G.state === 'play' && P.st === 'normal' && P.gr && !P.plat) {
    const ty = Math.round((P.y + PH) / TS), x0 = Math.floor((P.x + 0.01) / TS), x1 = Math.floor((P.x + PW - 0.01) / TS);
    for (let tx = x0; tx <= x1; tx++) if (tile(tx, ty) === 'c') {
      const key = ty * G.tw + tx; let c = G.crumble.get(key);
      if (!c) { c = { s: 0, t: 0 }; G.crumble.set(key, c); }
      if (c.s === 0) { c.s = 1; c.t = 0; SFX.play('crack'); }
    }
  }
  for (const [key, c] of G.crumble) {
    c.t += 1 / 60;
    if (c.s === 1 && c.t > 0.42) {
      c.s = 2; c.t = 0; const tx = key % G.tw, ty = (key / G.tw) | 0;
      for (let i = 0; i < 8; i++) G.parts.push({ x: tx * TS + rnd(2, 14), y: ty * TS + rnd(2, 12), vx: rnd(-0.6, 0.6), vy: rnd(-0.5, 0.5), l: rnd(0.6, 1), m: 1, s: rnd(2, 4), c: G.themeStone || '#b48a5a', g: 0.25, type: 'rock', r: rnd(0, 6), vr: rnd(-0.2, 0.2) });
      SFX.play('crumble');
    } else if (c.s === 2 && c.t > 3) {
      const tx = key % G.tw, ty = (key / G.tw) | 0;
      if (!ov(P.x, P.y, PW, PH, tx * TS, ty * TS, TS, TS)) G.crumble.delete(key);
    }
  }
}
function laserState(l) { const per = 2.8, on = 1.3, t = (G.t + l.ph * 1.4) % per; return t < on ? 2 : (t > per - 0.5 ? 1 : 0); }
function ventState(v) { const per = 2.6, on = 1.0, t = (G.t + v.ph * 1.3) % per; return t < on ? 2 : (t > per - 0.55 ? 1 : 0); }
function updateTraps() {
  if (G.state !== 'play' && G.state !== 'dead') return;
  for (const tr of G.traps) {
    if (tr.room !== G.room) continue;
    const before = tr.t; tr.t -= 1 / 60;
    if (before > 0.4 && tr.t <= 0.4) SFX.play('click');
    if (tr.t <= 0) { tr.t = 2.4; G.shots.push({ k: 'dart', x: tr.tx * TS + 8 + tr.dir * 10, y: tr.ty * TS + 9, vx: tr.dir * 3.2, vy: 0, w: 10, h: 3, room: tr.room, l: 6 }); SFX.play('dart'); }
  }
}
function updateIcicles() {
  for (const ic of G.icicles) {
    if (ic.s === 0) {
      if (ic.g < 1) { ic.g = Math.min(1, ic.g + 0.02); continue; }
      if (G.state === 'play' && ic.room === G.room && Math.abs(P.x + PW / 2 - ic.x) < 20 && P.y > ic.y0) {
        const tx = Math.floor(ic.x / TS); let clear = true; for (let r = Math.floor(ic.y0 / TS) + 1; r < Math.floor(P.y / TS); r++) if (isSolid(tx, r)) clear = false;
        if (clear) { ic.s = 1; ic.t = 0; SFX.play('crack'); }
      }
    } else if (ic.s === 1) { ic.t += 1 / 60; if (ic.t > 0.32) { ic.s = 2; ic.vy = 0; } }
    else if (ic.s === 2) {
      ic.vy = Math.min(ic.vy + 0.32, 7); ic.y += ic.vy;
      if (isSolid(Math.floor(ic.x / TS), Math.floor((ic.y + 12) / TS)) || ic.y > G.hpx) breakIcicle(ic);
    } else if (ic.s === 3) { ic.t += 1 / 60; if (ic.t > 3.5) { ic.s = 0; ic.y = ic.y0; ic.g = 0; } }
  }
}
function breakIcicle(ic) {
  ic.s = 3; ic.t = 0;
  for (let i = 0; i < 9; i++) G.parts.push({ x: ic.x, y: ic.y + 10, vx: rnd(-1.6, 1.6), vy: rnd(-2.4, -0.4), l: rnd(0.4, 0.8), m: 0.8, s: rnd(1.5, 3), c: i % 2 ? '#e8fbff' : '#9fd8f0', g: 0.2, type: 'rock', r: rnd(0, 6), vr: rnd(-0.3, 0.3) });
  SFX.play('shatter');
}
function updateShots() {
  for (let i = G.shots.length - 1; i >= 0; i--) {
    const s = G.shots[i];
    s.l -= 1 / 60; s.x += s.vx; s.y += s.vy; if (s.g) s.vy += s.g;
    if (s.k === 'glob') s.y += Math.sin(G.t * 10 + i) * 0.3;
    let dead = s.l <= 0;
    const rm = G.rooms[s.room];
    if (rm && (s.x < rm.x - 8 || s.x > rm.x + rm.w + 8 || s.y > rm.y + rm.h + 8)) dead = true;
    if (s.k === 'wave') { const fx = s.x + Math.sign(s.vx) * 6; if (isSolid(Math.floor(fx / TS), Math.floor((s.y - 4) / TS)) || !isSolid(Math.floor(s.x / TS), Math.floor((s.y + 2) / TS))) dead = true; else if (Math.random() < 0.5) G.parts.push({ x: s.x, y: s.y - 2, vx: rnd(-0.5, 0.5), vy: rnd(-1.5, -0.4), l: 0.4, m: 0.4, s: rnd(2, 3.5), c: 'rgba(230,210,160,.7)', g: 0.05, type: 'dust' }); }
    else if (isSolid(Math.floor(s.x / TS), Math.floor(s.y / TS))) {
      dead = true;
      if (s.k === 'jar') { for (let j = 0; j < 12; j++) G.parts.push({ x: s.x, y: s.y - 4, vx: rnd(-2, 2), vy: rnd(-2.5, -0.5), l: rnd(0.4, 0.8), m: 0.8, s: rnd(1.5, 3), c: j % 3 ? '#9fe07a' : '#d9f7c6', g: 0.18, type: 'dot' }); SFX.play('splash'); }
      else sparkle(s.x, s.y, s.k === 'glob' ? '#b6ff7a' : '#e0d0b0', 5);
    }
    if (dead) G.shots.splice(i, 1);
  }
}
function updateFlood() {
  if (!G.fl) return;
  if (G.state === 'play' || G.state === 'demo') {
    if (G.fl.delay > 0) G.fl.delay -= 1 / 60;
    else G.fl.y = Math.max(G.floodCfg.y1, G.fl.y - G.floodCfg.speed / 60);
  }
  if (Math.random() < 0.5) G.parts.push({ x: G.cam.x + rnd(0, VIEW.w), y: G.fl.y + rnd(6, 60), vx: 0, vy: -rnd(0.3, 0.8), l: rnd(0.6, 1.2), m: 1.2, s: rnd(1, 2.5), c: 'rgba(220,255,190,.7)', g: 0, type: 'bubble', top: G.fl.y });
}

/* ---------- enemies ---------- */
function walkBlocked(e, nx, half) {
  const rm = G.rooms[e.room], front = nx + e.dir * half, ftx = Math.floor(front / TS), br = Math.floor((e.y - 6) / TS), fr = Math.floor(e.y / TS), bt = tile(ftx, br);
  return isSolid(ftx, br) || bt === '^' || bt === '~' || !(isSolid(ftx, fr) || isPlatTop(ftx, fr)) || front < rm.x + 2 || front > rm.x + rm.w - 2 || G.springs.some(s => Math.abs(s.x - front) < 6 && Math.abs(s.y - e.y) < 4);
}
function updateEnemies() {
  const play = G.state === 'play', pcx = P.x + PW / 2, pcy = P.y + PH / 2;
  for (const e of G.enemies) {
    if (e.flash > 0) e.flash--;
    if (e.dead) { if (e.t !== Infinity) { e.t -= 1 / 60; if (e.t <= 0) { const keep = e.k === 'G' ? { x: e.sx, y: e.sy } : { x: e.x, y: e.y }; e.dead = false; e.rf = 1; e.hp = 2; e.x = keep.x; e.y = keep.y; } } continue; }
    if (e.rf > 0) e.rf = Math.max(0, e.rf - 0.04);
    if (e.k === 'S') {
      const nx = e.x + e.dir * e.spd;
      if (walkBlocked(e, nx, 7)) e.dir = -e.dir; else e.x = nx;
      e.ph += 0.13;
    } else if (e.k === 'U') {
      if (e.kb > 0) { e.kb--; const nx = e.x + e.kbDir * 1.7, d = e.dir; e.dir = e.kbDir; if (!walkBlocked(e, nx, 6)) e.x = nx; e.dir = d; continue; }
      const chase = play && e.room === G.room && Math.abs(pcx - e.x) < 7 * TS && Math.abs(P.y + PH - e.y) < 30;
      if (chase) e.dir = Math.sign(pcx - e.x) || e.dir;
      if (chase && !e.chase) SFX.voice('groan', 2500);
      const spd = chase ? 0.85 : 0.35, nx = e.x + e.dir * spd;
      if (walkBlocked(e, nx, 6)) { if (!chase) e.dir = -e.dir; } else e.x = nx;
      e.ph += spd * 0.16; e.chase = chase;
    } else if (e.k === 'Z') {
      e.ph += 0.05;
      if (play && e.room === G.room) {
        e.face = pcx < e.x ? -1 : 1;
        e.cool -= 1 / 60;
        if (e.cool <= 0.45 && e.cool + 1 / 60 > 0.45) SFX.play('charge');
        if (e.cool <= 0) { e.cool = 2.4; if (Math.abs(pcy - (e.y - 10)) < 52 && Math.abs(pcx - e.x) < 16 * TS) { G.shots.push({ k: 'glob', x: e.x + e.face * 9, y: e.y - 10, vx: e.face * 2.1, vy: 0, w: 7, h: 7, room: e.room, l: 7 }); SFX.play('spit'); } }
      }
    } else if (e.k === 'G') {
      e.ph += 0.05;
      if (play && e.room === G.room) { const dx = pcx - e.x, dy = pcy - e.y, d = Math.hypot(dx, dy) || 1; e.x += dx / d * 0.42; e.y += dy / d * 0.42; e.dir = Math.sign(dx) || 1; }
      else { e.x += (e.sx - e.x) * 0.01; e.y += (e.sy - e.y) * 0.01; }
    } else if (e.k === 'p') {
      e.ph += 0.05; e.pt += 1 / 60; const cyc = (e.pt + e.off) % 4; e.puff = cyc > 2.6 ? Math.min(1, (cyc - 2.6) / 0.2) : 0;
      if (e.puff === 1 && !e.puffed) { e.puffed = 1; if (e.room === G.room) SFX.play('poof'); } else if (!e.puff) e.puffed = 0;
      const nx = e.x + e.dir * (e.puff ? 0.15 : 0.5), fr = nx + e.dir * 10, rm = G.rooms[e.room];
      if (isSolid(Math.floor(fr / TS), Math.floor(e.y / TS)) || !inWater(fr, e.y) || fr < rm.x + 2 || fr > rm.x + rm.w - 2) e.dir = -e.dir; else e.x = nx;
      e.y = e.sy + Math.sin(e.ph) * 5;
    } else if (e.k === 'N') e.ph += 0.035;
    else if (e.k === 'W') { e.ph += 0.03; e.y = e.ya + e.range * (0.5 - 0.5 * Math.cos(e.ph)); }
    else if (e.k === 'V') {
      const rm = G.rooms[e.room], nx = e.x + e.dir * e.spd, front = nx + e.dir * 8;
      if (isSolid(Math.floor(front / TS), Math.floor(e.y0 / TS)) || front < rm.x + 4 || front > rm.x + rm.w - 4) e.dir = -e.dir; else e.x = nx;
      e.ph += 0.09; e.y = e.y0 + Math.sin(e.ph) * 5;
    }
  }
}

/* ---------- death & respawn ---------- */
function die(cause) {
  if (G.state !== 'play') return;
  G.state = 'dead'; G.deadT = 0; G.deaths++; G.deathCause = cause; G.respawned = false;
  G.hitstop = 5; G.shake = cause === 'splat' ? 14 : 9;
  const cx = P.x + PW / 2, cy = P.y + PH / 2;
  const cols = ['#d9b46a', '#f4c7a1', '#e2453c', '#5a3b26', '#efe3b8'];
  for (let i = 0; i < 26; i++) { const a = rnd(0, Math.PI * 2), s = rnd(1, 4); G.parts.push({ x: cx, y: cy, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1.5, l: rnd(0.6, 1.1), m: 1.1, s: rnd(1.5, 3.5), c: pick(cols), g: 0.15, type: 'dot' }); }
  G.parts.push({ x: cx, y: P.y + 2, vx: rnd(-1, 1), vy: -4.5, l: 1.4, m: 1.4, s: 1, c: '#efe3b8', g: 0.2, type: 'hat', r: 0, vr: rnd(-0.25, 0.25) });
  SFX.play(cause === 'splat' ? 'splat' : 'die');
  const PIPV = { splat: 'splat', spike: 'ow', dart: 'ow', lava: 'yow', fire: 'yow', laser: 'yow', brine: 'glub', drown: 'glub', icicle: 'brr', shard: 'brr', crush: 'splat', spine: 'ow', p: 'ow', fall: 'wah' };
  SFX.voice(PIPV[cause] || 'oof', 200);
  const bv = G.boss ? BOSSES[G.boss.type].tauntVoice : 'laugh';
  const CULPRIT = { S: 'hehe', N: 'hiss', W: 'squeak', V: 'eep', U: 'groan', G: 'boo', p: 'glub', boss: bv, jar: bv, wave: bv, sock: bv, shard: bv, spine: bv, feather: bv, glob: G.boss && G.boss.room === G.room ? bv : null };
  if (CULPRIT[cause]) setTimeout(() => SFX.voice(CULPRIT[cause], 200), 260);
  G.toast = { text: pick(DEATH[cause] || DEATH.fall), t: 1.6, death: 1 };
  const k = G.kings.find(q => q.room === G.room);
  if (k && G.pickle === false && !G.demo) setTimeout(() => SFX.voice('laugh', 800), 380);
  if (k && G.pickle === false && !G.demo) G.kingMsg = { text: pick(G.idx >= 3 ? ['Hee hee hee!', 'Delightful. Do it again.', 'Ha! Gravity works for ME.'] : ['Hee hee hee!', 'Delightful. Do it again.', 'My pickle stays with ME.']), t: 2.2, k };
  if (bossFighting()) { G.bossDeaths++; G.kingMsg = { text: pick(BOSSES[G.boss.type].taunts), t: 2.2, k: G.boss.anchor }; }
}
function updateDead() {
  G.deadT += 1 / 60;
  if (G.deadT >= 0.85 && !G.respawned) respawn();
  if (G.deadT >= 1.25) { G.state = 'play'; G.deadT = 0; }
}
function respawn() {
  G.respawned = true;
  const c = (G.fl && G.floodCp) || G.cp;
  Object.assign(P, { x: c.x, y: c.y, st: c.st, gr: c.gr, ladX: c.ladX, ropeX: c.ropeX, ropeT: c.ropeT, ropeB: c.ropeB, face: c.face,
    vx: 0, vy: 0, coy: 0, buf: 0, cd: 0, dropT: 0, plat: null, minY: c.y, sx: 1, sy: 1, inv: 50, panic: 0,
    dj: true, canDash: true, dashT: 0, atkT: 0, springRef: null, springing: false, grav: 1, maxY: c.y, wallT: 0, wjT: 0, portal: null, flipFall: false });
  if (P.st === 'normal' && !groundCheck()) P.gr = false;
  for (const s of P.scarf) { s.x = s.px = P.x + PW / 2; s.y = s.py = P.y + 8; }
  for (const e of G.enemies) if (e.room === G.room) resetEnemy(e);
  for (const ic of G.icicles) if (ic.room === G.room) { ic.s = 0; ic.y = ic.y0; ic.g = 1; }
  G.shots.length = 0;
  for (const tr of G.traps) if (tr.room === G.room) tr.t = 0.9 + tr.ph * 1.5;
  G.air = 1; G.gust = 0; P.swim = false;
  for (const [key] of G.crumble) { const tx = key % G.tw, ty = (key / G.tw) | 0; if (roomAt(tx * TS + 8, ty * TS + 8) === G.room) G.crumble.delete(key); }
  if (G.fl) G.fl = { y: G.floodCfg.y0, delay: 1.4 };
  if (G.boss && G.boss.room === G.room && !G.bossDone) resetBoss(false);
  G.room = roomAt(P.x + PW / 2, P.y + PH / 2) || G.room;
  // a rising tide drains when Pip respawns and starts rising again (with the usual grace) if he's back in its room
  for (const td of G.tides) if (td.rise) td.t0 = td.room === G.room ? G.t : 0;
  updateCamera(true);
}
/* ---------- resume a temple mid-run (saved at each checkpoint) ---------- */
function runSnapshot() {
  if (!G || G.demo || G.state === 'done' || G.fl || !G.cp) return null;
  return { idx: G.idx, key: G.L.key, at: Date.now(), room: roomAt(G.cp.x + PW / 2, G.cp.y + PH / 2) || G.room, gemsTotal: G.gemsTotal, cp: G.cp, time: G.time, deaths: G.deaths, gems: G.gems, keys: Object.assign({}, G.keys), lantern: G.lantern, pickle: G.pickle, sw: G.sw, kills: G.kills, bossDeaths: G.bossDeaths, bossTime: G.bossTime,
    got: G.items.filter(it => it.got).map(it => it.k + '@' + it.x + ',' + it.y), opened: G.opened.slice(), said: Object.assign({}, G.said), bossDone: G.bossDone };
}
function restoreRun(r) {
  loadLevel(r.idx, false);
  const got = new Set(r.got || []);
  for (const it of G.items) if (got.has(it.k + '@' + it.x + ',' + it.y)) it.got = true;
  for (const t of r.opened || []) G.tiles[t] = '.';
  Object.assign(G, { time: r.time || 0, deaths: r.deaths || 0, gems: r.gems || 0, keys: Object.assign({ r: 0, b: 0, y: 0 }, r.keys), lantern: !!r.lantern || !G.L.dark, pickle: !!r.pickle, said: Object.assign({}, r.said), bossDone: !!r.bossDone, opened: (r.opened || []).slice(), sw: !!r.sw, kills: r.kills || 0, bossDeaths: r.bossDeaths || 0, bossTime: r.bossTime != null ? r.bossTime : null });
  const c = r.cp;
  Object.assign(P, { x: c.x, y: c.y, st: c.st, gr: c.gr, ladX: c.ladX, ropeX: c.ropeX, ropeT: c.ropeT, ropeB: c.ropeB, face: c.face, vx: 0, vy: 0, minY: c.y, inv: 50, grav: 1, maxY: c.y, wallT: 0, wjT: 0, portal: null, flipFall: false });
  if (P.st === 'normal' && !groundCheck()) P.gr = false;
  for (const s of P.scarf) { s.x = s.px = P.x + PW / 2; s.y = s.py = P.y + 8; }
  G.room = roomAt(P.x + PW / 2, P.y + PH / 2) || G.room; G.cp = c; G.cpPending = false;
  if (G.boss && G.bossDone) G.boss.st = 'dead';
  for (const td of G.tides) if (td.rise) td.t0 = td.room === G.room ? G.t : 0;
  G.ver++; updateCamera(true);
}
function complete() {
  if (G.state !== 'play') return;
  G.state = 'done'; G.doneT = 0; P.vx = 0; P.cheer = 3;
  if (G.fl) G.fl.delay = 999;
  SFX.play('win'); SFX.voice('yay'); Music.play(null);
  for (let i = 0; i < 60; i++) G.parts.push({ x: P.x + PW / 2, y: P.y, vx: rnd(-3, 3), vy: rnd(-5, -1.5), l: rnd(1, 2), m: 2, s: rnd(2, 3.5), c: pick(['#ffd34d', '#ff6f91', '#7ff3ff', '#a5e26e', '#ffffff']), g: 0.08, type: 'conf', r: rnd(0, 6), vr: rnd(-0.3, 0.3) });
  G.result = { stars: [true, G.gems >= G.gemsTotal, G.time <= G.L.par], time: G.time, gems: G.gems, gemsTotal: G.gemsTotal, deaths: G.deaths, flawless: G.deaths === 0, kills: G.kills, boss: G.boss ? G.boss.type : null, bossDeaths: G.bossDeaths, bossTime: G.bossTime };
}
function updateDone() {
  G.doneT += 1 / 60;
  if (P.gr || P.st !== 'normal') { if (P.st === 'normal' && P.gr && G.doneT > 0.2 && G.doneT < 1.2 && Math.random() < 0.06) { P.vy = -3; P.gr = false; P.minY = P.y; } }
  if (P.st === 'normal' && !P.gr) { P.vy = Math.min(P.vy + PHY.gDown, PHY.maxFall); if (moveY(P.vy)) { P.gr = true; P.vy = 0; } }
}

/* ---------- camera, scarf, particles, ambience ---------- */
function updateCamera(snap) {
  const rm = G.rooms[G.room]; if (!rm) return;
  const vw = VIEW.w, vh = VIEW.h; let tx, ty;
  if (vw >= rm.w) tx = rm.x + rm.w / 2 - vw / 2; else tx = clamp(P.x + PW / 2 - vw / 2 + P.face * 18, rm.x, rm.x + rm.w - vw);
  if (vh >= rm.h) ty = rm.y + rm.h / 2 - vh / 2; else ty = clamp(P.y + PH / 2 - vh / 2, rm.y, rm.y + rm.h - vh);
  if (snap) { G.cam.x = tx; G.cam.y = ty; } else { G.cam.x += (tx - G.cam.x) * 0.13; G.cam.y += (ty - G.cam.y) * 0.13; }
}
function updateScarf() {
  const s = P.scarf; if (!s.length) return;
  const climbing = P.st === 'ladder' || P.st === 'rope';
  s[0].x = P.x + PW / 2 - P.face * (climbing ? 0 : 2); s[0].y = P.y + 8;
  for (let i = 1; i < s.length; i++) {
    const q = s[i], vx = (q.x - q.px) * 0.86, vy = (q.y - q.py) * 0.86;
    q.px = q.x; q.py = q.y;
    q.x += vx - P.face * 0.05 + Math.sin(G.t * 3 + i) * 0.03; q.y += vy + 0.12;
  }
  for (let k = 0; k < 3; k++) for (let i = 1; i < s.length; i++) {
    const a = s[i - 1], b = s[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, seg = 2.4;
    const f = (d - seg) / d; b.x -= dx * f; b.y -= dy * f;
  }
}
function updateParts() {
  const ps = G.parts;
  for (let i = ps.length - 1; i >= 0; i--) {
    const p = ps[i]; p.l -= 1 / 60;
    if (p.l <= 0 || (p.type === 'bubble' && p.y < p.top)) { ps.splice(i, 1); continue; }
    p.vy += p.g; p.x += p.vx; p.y += p.vy; if (p.vr) p.r += p.vr;
    if (p.type === 'dust' || p.type === 'conf') { p.vx *= 0.96; if (p.type === 'conf') p.vy = Math.min(p.vy, 1.2); }
    if (p.type === 'ember') p.vx += Math.sin(G.t * 4 + p.s * 7) * 0.02;
  }
  if (ps.length > 420) ps.splice(0, ps.length - 420);
}
const MOTE = { lava: ['#ff9a4a', 0.35, -0.35], vault: ['#bfffd0', 0.12, 0], sand: ['#ffe6b0', 0.12, 0], ice: ['#ffffff', 0.4, 0.35], jungle: ['#d4ff8a', 0.18, 0], palace: ['#ffe27a', 0.2, -0.1], shrine: ['#bff6ff', 0.15, -0.2], works: ['#ffc04d', 0.15, 0.1], spire: ['#ffffff', 0.3, 0.05] };
function updateAmbient() {
  if (!G.room) return;
  const th = G.L.theme, m = MOTE[th] || MOTE.sand;
  for (const tch of G.torches) if (tch.room === G.room && Math.random() < 0.06) G.parts.push({ x: tch.x + rnd(-1.5, 1.5), y: tch.y - 6, vx: rnd(-0.15, 0.15), vy: rnd(-0.7, -0.35), l: rnd(0.6, 1.2), m: 1.2, s: rnd(0.8, 1.6), c: th === 'ice' ? '#bdf4ff' : '#ffcf6a', g: 0, type: 'ember' });
  for (const v of G.vents) if (v.room === G.room && ventState(v) === 2 && Math.random() < 0.5) G.parts.push({ x: v.x + rnd(-4, 4), y: v.y0 + rnd(0, 10), vx: rnd(-0.3, 0.3), vy: rnd(-1.4, -0.6), l: rnd(0.3, 0.6), m: 0.6, s: rnd(1, 2), c: '#ffd35a', g: 0, type: 'ember' });
  const rm = G.rooms[G.room];
  if (Math.random() < m[1]) G.parts.push({ x: rm.x + rnd(0, rm.w), y: rm.y + (th === 'ice' ? rnd(0, 30) : rnd(0, rm.h)), vx: rnd(-0.15, 0.15) + (th === 'ice' ? -0.15 : 0), vy: m[2] ? m[2] * rnd(0.6, 1.4) : rnd(-0.08, 0.08), l: rnd(2, 4), m: 4, s: rnd(0.6, th === 'ice' ? 1.8 : 1.3), c: m[0], g: 0, type: 'mote' });
}
function dust(x, y, n) { for (let i = 0; i < n; i++) G.parts.push({ x: x + rnd(-4, 4), y: y - 1, vx: rnd(-0.8, 0.8), vy: rnd(-0.6, -0.1), l: rnd(0.3, 0.55), m: 0.55, s: rnd(1.5, 3), c: 'rgba(235,215,180,.55)', g: -0.01, type: 'dust' }); }
function sparkle(x, y, c, n) { for (let i = 0; i < n; i++) { const a = rnd(0, Math.PI * 2), s = rnd(0.6, 2.6); G.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: rnd(0.4, 0.9), m: 0.9, s: rnd(1, 2.4), c, g: 0.02, type: 'spark' }); } }
