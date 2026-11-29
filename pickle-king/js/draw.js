'use strict';
/* ===================== renderer: tiles, characters, light ===================== */
const THEMES = {
  sand: { bg: '#140d1c', back: '#3b2a3e', backLine: '#2c1f30', glyph: '#4d3752', stone: '#c98f55', stoneHi: '#f2c27d', stoneLo: '#7a4b2b', stoneIn: '#8d5f3a', lip: '#f3dc9a', lip2: '#a9c25f',
    wood: '#9a6233', woodHi: '#d29a5c', amb: [18, 8, 30], ambA: 0.5, beam: '#8ff3ff', torch: '#ffb35c' },
  lava: { bg: '#130707', back: '#3a1c1a', backLine: '#2a1110', glyph: '#552826', stone: '#7e5a54', stoneHi: '#b98a7c', stoneLo: '#3b2422', stoneIn: '#5a3e3b', lip: '#ff9a52', lip2: '#ffd05a',
    wood: '#6b4a3a', woodHi: '#a8775d', amb: [34, 6, 4], ambA: 0.56, beam: '#ffd6f0', torch: '#ff8a3c' },
  vault: { bg: '#040b0b', back: '#17302c', backLine: '#0f2320', glyph: '#24463f', stone: '#4f8571', stoneHi: '#94d3b0', stoneLo: '#23413a', stoneIn: '#386456', lip: '#b5ea7a', lip2: '#64bf5a',
    wood: '#5e5f3e', woodHi: '#959a66', amb: [2, 7, 9], ambA: 0.95, beam: '#c9ff9a', torch: '#ffc76a' },
  ice: { bg: '#06111b', back: '#1d3550', backLine: '#142841', glyph: '#2d4f70', stone: '#7fb3d4', stoneHi: '#dff6ff', stoneLo: '#36607e', stoneIn: '#5687a8', lip: '#ffffff', lip2: '#c8efff',
    wood: '#6c5c52', woodHi: '#a08e80', amb: [4, 12, 30], ambA: 0.46, beam: '#bff6ff', torch: '#7fd8ff', flame: ['#3aa8ff', '#9fe6ff', '#ffffff'] },
  jungle: { bg: '#06120a', back: '#203522', backLine: '#162818', glyph: '#2f4c31', stone: '#87905e', stoneHi: '#c4cf92', stoneLo: '#424c2e', stoneIn: '#636d45', lip: '#6fc844', lip2: '#c4f06a',
    wood: '#6b4a2a', woodHi: '#a3763e', amb: [5, 18, 8], ambA: 0.52, beam: '#d8ff9a', torch: '#ffb35c', rope: '#4f8f34', ropeHi: '#8fd45a' },
  vats: { bg: '#0d1206', back: '#33401c', backLine: '#252f14', glyph: '#4b5c28', stone: '#8c9a5a', stoneHi: '#d8e8a0', stoneLo: '#3f4a22', stoneIn: '#65733c', lip: '#d4ff5a', lip2: '#ffe08a',
    wood: '#6b5a34', woodHi: '#a8915a', amb: [16, 22, 4], ambA: 0.5, beam: '#f0ffb0', torch: '#d8ff6a', flame: ['#9be22a', '#e6ff7a', '#ffffff'] },
  mirror: { bg: '#0c0a16', back: '#2e2a48', backLine: '#211e36', glyph: '#463f6e', stone: '#a9a6c8', stoneHi: '#f2f0ff', stoneLo: '#4c4870', stoneIn: '#7a76a0', lip: '#c9b8ff', lip2: '#9ff3ff',
    wood: '#6a5a7a', woodHi: '#a898bc', amb: [10, 6, 24], ambA: 0.5, beam: '#f4eeff', torch: '#d8c8ff', flame: ['#9a7cff', '#e0d4ff', '#ffffff'] },
  pantry: { bg: '#140a08', back: '#4a2e22', backLine: '#361f17', glyph: '#64402e', stone: '#b98a62', stoneHi: '#f4d2a6', stoneLo: '#5a3a26', stoneIn: '#8c6444', lip: '#ff7eb6', lip2: '#ffd34d',
    wood: '#8a5a32', woodHi: '#c08a54', amb: [24, 10, 6], ambA: 0.5, beam: '#ffe6d0', torch: '#ffb070' },
  palace: { bg: '#110a1d', back: '#3a2552', backLine: '#2a1a3d', glyph: '#5a3d78', stone: '#a68ec6', stoneHi: '#ece0ff', stoneLo: '#55417a', stoneIn: '#7c66a2', lip: '#ffd34d', lip2: '#fff0a6',
    wood: '#7a4a78', woodHi: '#b27ab0', amb: [16, 6, 26], ambA: 0.5, beam: '#ffd6f0', torch: '#ffc05c',
    lava: ['#2f8f3a', '#1f6a2a', '#62d14d', '#a6f06a', '#e6ffc0', 'rgba(140,255,90,1)'] },
  shrine: { bg: '#03101a', back: '#123247', backLine: '#0c2434', glyph: '#1d4a62', stone: '#5f9db0', stoneHi: '#bdeef5', stoneLo: '#28536a', stoneIn: '#40788c', lip: '#7fe3c8', lip2: '#f5b4d0',
    wood: '#5a6a6a', woodHi: '#8fa6a3', amb: [2, 14, 26], ambA: 0.5, beam: '#bff6ff', torch: '#7fffd8', flame: ['#2fd0b0', '#9ff8e6', '#ffffff'], rope: '#3f8f6a', ropeHi: '#7fd4a0' },
  works: { bg: '#120c06', back: '#3a2c1c', backLine: '#2a1f13', glyph: '#54402a', stone: '#9c7f5c', stoneHi: '#e2c493', stoneLo: '#4c3a25', stoneIn: '#735c40', lip: '#ffc04d', lip2: '#e0e6ee',
    wood: '#7a5a3a', woodHi: '#b88a58', amb: [22, 12, 4], ambA: 0.52, beam: '#ffe6b0', torch: '#ffb347' },
  spire: { bg: '#0b1426', back: '#34476e', backLine: '#26375a', glyph: '#4a5f8c', stone: '#c3c9dc', stoneHi: '#ffffff', stoneLo: '#6c7594', stoneIn: '#9aa2bc', lip: '#ffe9a8', lip2: '#a8e8ff',
    wood: '#8a6c56', woodHi: '#c29e82', amb: [10, 16, 36], ambA: 0.38, beam: '#ffffff', torch: '#ffd28a' }
};
const SYMBOL_FILL = { r: '#ff4f6d', b: '#4aa8ff', y: '#ffd23f' };
/* key shapes: red = triangle, blue = circle, yellow = star. Readable in any colour vision. */
function keyShape(c, k, x, y, r) {
  c.beginPath();
  if (k === 'r') { c.moveTo(x, y - r * 1.12); c.lineTo(x + r * 1.05, y + r * 0.72); c.lineTo(x - r * 1.05, y + r * 0.72); c.closePath(); }
  else if (k === 'b') c.arc(x, y, r * 0.9, 0, 6.3);
  else { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.48 : r * 1.12; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); }
}
function badge(c, k, x, y, r) {
  keyShape(c, k, x, y, r + 1.5); c.fillStyle = '#ffffff'; c.fill();
  keyShape(c, k, x, y, r + 0.6); c.fillStyle = '#140c18'; c.fill();
  keyShape(c, k, x, y, r - 0.2); c.fillStyle = KEYCOL[k]; c.fill();
  keyShape(c, k, x - r * 0.12, y - r * 0.16, r * 0.42); c.fillStyle = 'rgba(255,255,255,.45)'; c.fill();
}
/* text with colour-chip key names ("red ▲") for canvas bubbles */
const KEYTOK = /(red[ \u00A0]\u25B2|blue[ \u00A0]\u25CF|yellow[ \u00A0]\u2605|\u25B2|\u25CF|\u2605)/;
const tokKey = s => s.includes('\u25B2') ? 'r' : s.includes('\u25CF') ? 'b' : 'y';
function richLine(c, line, x, y, fs) {
  const parts = line.split(KEYTOK);
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i]; if (!p) continue; const w = c.measureText(p).width;
    if (i % 2) { const k = tokKey(p); c.fillStyle = KEYCOL[k]; rr(c, x - fs * 0.18, y - fs * 0.06, w + fs * 0.36, fs * 1.16, fs * 0.32); c.fill(); c.fillStyle = '#1a1020'; c.fillText(p, x, y); x += w + fs * 0.2; c.fillStyle = '#2a1d24'; }
    else { c.fillText(p, x, y); x += w; }
  }
}
const RD = { sides: {}, layers: new Map(), cv: null, ctx: null, dpr: 1, W: 1, H: 1, cw: 1, ch: 1, k: 2, scale: 1, tpx: 32, view: { x: 0, y: 0, w: 1, h: 1 }, atlas: new Map(), atlasKey: '', lc: null, lx: null, vig: null, portrait: false, mask: null, maskVer: -1, sprites: {} };

function rdInit(cv) {
  RD.cv = cv; RD.ctx = cv.getContext('2d');
  RD.lc = document.createElement('canvas'); RD.lx = RD.lc.getContext('2d');
  const s = document.createElement('canvas'); s.width = s.height = 128; const g = s.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,.82)'); gr.addColorStop(0.7, 'rgba(255,255,255,.3)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); RD.sprites.light = s; RD.sprites.glow = {};
}
function glowSprite(col) {
  if (RD.sprites.glow[col]) return RD.sprites.glow[col];
  const s = document.createElement('canvas'); s.width = s.height = 128; const g = s.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return RD.sprites.glow[col] = s;
}
function rdResize(safe) {
  const dpr = Math.min(2, window.devicePixelRatio || 1), W = window.innerWidth, H = window.innerHeight;
  RD.dpr = dpr; RD.W = W; RD.H = H; RD.cw = Math.round(W * dpr); RD.ch = Math.round(H * dpr);
  RD.cv.width = RD.cw; RD.cv.height = RD.ch; RD.cv.style.width = W + 'px'; RD.cv.style.height = H + 'px';
  RD.portrait = H > W * 1.1;
  RD.hudB = safe.t + 10 + 44;   /* bottom edge of the HUD buttons, in CSS px */
  let v, sc;
  if (RD.portrait) {
    const top = safe.t + 62, h = Math.min(H * 0.56, H - top - 250);
    v = { x: 0, y: top, w: W, h: Math.max(200, h) }; sc = Math.min(v.h / 224, W / (13 * 16));
  } else { v = { x: 0, y: 0, w: W, h: H }; sc = Math.min(H / 224, W / 384); }
  RD.tpx = Math.max(8, Math.round(16 * sc * dpr)); RD.k = RD.tpx / 16; RD.scale = RD.k / dpr; RD.view = v;
  VIEW.w = v.w / RD.scale; VIEW.h = v.h / RD.scale;
  RD.lc.width = Math.ceil(RD.cw / 4); RD.lc.height = Math.ceil(RD.ch / 4);
  const vg = document.createElement('canvas'); vg.width = RD.cw; vg.height = RD.ch; const g = vg.getContext('2d');
  const cx = RD.cw / 2, cy = (v.y + v.h / 2) * dpr, r = Math.hypot(RD.cw, RD.ch) * 0.62;
  const gr = g.createRadialGradient(cx, cy, r * 0.45, cx, cy, r); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.55)');
  g.fillStyle = gr; g.fillRect(0, 0, RD.cw, RD.ch); RD.vig = vg;
  RD.atlas.clear();
  if (G) updateCamera(true);
}

/* ---------- tile sprites ---------- */
function tsprite(key, fn) {
  let s = RD.atlas.get(key); if (s) return s;
  s = document.createElement('canvas'); s.width = s.height = RD.tpx; const g = s.getContext('2d'); g.scale(RD.tpx / 16, RD.tpx / 16);
  fn(g); RD.atlas.set(key, s); return s;
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function stoneTile(g, th, m, v) {
  g.fillStyle = th.stoneIn; g.fillRect(0, 0, 16, 16);
  const rows = [[0, 8, v & 1 ? 6 : 10], [8, 8, v & 2 ? 3 : 12]];
  for (const [y, h, j] of rows) {
    for (const [x0, x1] of [[0, j], [j, 16]]) {
      g.fillStyle = th.stone; rr(g, x0 + 0.5, y + 0.5, x1 - x0 - 1, h - 1, 1.4); g.fill();
      g.fillStyle = 'rgba(255,255,255,.10)'; g.fillRect(x0 + 1, y + 1, x1 - x0 - 2, 1);
      g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(x0 + 1, y + h - 2, x1 - x0 - 2, 1);
    }
  }
  for (let i = 0; i < 5; i++) { const h = hash(v * 7 + i, i * 13 + v); g.fillStyle = i & 1 ? 'rgba(0,0,0,.16)' : 'rgba(255,255,255,.12)'; g.fillRect(1 + h % 14, 1 + (h >> 5) % 14, 1, 1); }
  if (!m) { g.fillStyle = 'rgba(0,0,0,.30)'; g.fillRect(0, 0, 16, 16); return; }
  g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, 0, 16, 16);
  if (m & 1) { g.fillStyle = th.stoneHi; g.fillRect(0, 0, 16, 2.2); g.fillStyle = th.lip; for (let x = 0; x < 16; x += 2) { const h = 0.6 + ((hash(v, x) % 10) / 10) * 1.4; g.fillRect(x, 0, 2, h); } if (v % 3 === 0) { g.fillStyle = th.lip2; g.fillRect(3 + v % 7, 0, 4, 1.4); } }
  if (m & 4) { g.fillStyle = th.stoneLo; g.fillRect(0, 13, 16, 3); }
  if (m & 8) { g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(0, 0, 1.4, 16); }
  if (m & 2) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(14.4, 0, 1.6, 16); }
  g.globalCompositeOperation = 'destination-out';
  const cut = (x, y) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x + (x ? -2.6 : 2.6), y); g.lineTo(x, y + (y ? -2.6 : 2.6)); g.closePath(); g.fill(); };
  if ((m & 9) === 9) cut(0, 0); if ((m & 3) === 3) cut(16, 0); if ((m & 12) === 12) cut(0, 16); if ((m & 6) === 6) cut(16, 16);
  g.globalCompositeOperation = 'source-over';
}
function backTile(g, th, v) {
  g.fillStyle = th.back; g.fillRect(0, 0, 16, 16);
  g.fillStyle = th.backLine; g.fillRect(0, 7.5, 16, 1); g.fillRect(0, 15.5, 16, 0.5);
  g.fillRect(v & 1 ? 4 : 11, 0, 1, 7.5); g.fillRect(v & 2 ? 2 : 13, 8.5, 1, 7);
  g.fillStyle = 'rgba(255,255,255,.03)'; g.fillRect(0, 0, 16, 1);
  if (v >= 10) {
    g.strokeStyle = th.glyph; g.lineWidth = 1.1; g.lineCap = 'round'; g.beginPath();
    const k = v - 10;
    if (k === 0) { g.ellipse(8, 8, 4, 2.4, 0, 0, 6.3); g.moveTo(9.2, 8); g.arc(8, 8, 1.2, 0, 6.3); }
    else if (k === 1) { g.arc(8, 8, 3, 0, 6.3); for (let a = 0; a < 6.3; a += 0.8) { g.moveTo(8 + Math.cos(a) * 4.2, 8 + Math.sin(a) * 4.2); g.lineTo(8 + Math.cos(a) * 5.6, 8 + Math.sin(a) * 5.6); } }
    else if (k === 2) { g.moveTo(3, 6); for (let x = 3; x <= 13; x += 2.5) g.lineTo(x + 1.25, x % 5 < 2 ? 4 : 8); g.moveTo(3, 11); g.lineTo(13, 11); }
    else if (k === 3) { g.ellipse(8, 8, 2.4, 4.6, 0.3, 0, 6.3); g.moveTo(6, 4); g.lineTo(5, 2.5); g.moveTo(9.5, 3.8); g.lineTo(11, 2.4); }
    else if (k === 4) { g.moveTo(4, 12); g.lineTo(8, 4); g.lineTo(12, 12); g.closePath(); }
    else { g.moveTo(4, 5); g.lineTo(12, 5); g.moveTo(8, 5); g.lineTo(8, 12); g.moveTo(5, 12); g.lineTo(11, 12); }
    g.stroke();
  }
}
function getMask(x, y) {
  const s = (a, b) => { const t = tile(a, b); return t === '#' || t === '<' || t === '>'; };
  return (s(x, y - 1) ? 0 : 1) | (s(x + 1, y) ? 0 : 2) | (s(x, y + 1) ? 0 : 4) | (s(x - 1, y) ? 0 : 8);
}

/* ---------- frame ---------- */
function render() {
  const c = RD.ctx, th = THEMES[G.L.theme], k = RD.k, tp = RD.tpx;
  G.themeStone = th.stone;
  if (RD.atlasKey !== G.L.theme + tp + '|' + G.idx || RD.maskVer !== G) { RD.atlas.clear(); RD.layers.clear(); RD.atlasKey = G.L.theme + tp + '|' + G.idx; }
  if (RD.maskVer !== G) { RD.maskVer = G; RD.mask = new Uint8Array(G.tw * G.th); for (let y = 0; y < G.th; y++) for (let x = 0; x < G.tw; x++) RD.mask[y * G.tw + x] = getMask(x, y); }
  const sh = G.shake, shx = sh ? (Math.random() - 0.5) * sh * k * 0.5 : 0, shy = sh ? (Math.random() - 0.5) * sh * k * 0.5 : 0;
  const ox = Math.round(G.cam.x * k - RD.view.x * RD.dpr + shx), oy = Math.round(G.cam.y * k - RD.view.y * RD.dpr + shy);
  RD.ox = ox; RD.oy = oy;
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  c.fillStyle = th.bg; c.fillRect(0, 0, RD.cw, RD.ch);
  const tx0 = Math.max(0, Math.floor(ox / tp)), ty0 = Math.max(0, Math.floor(oy / tp)), tx1 = Math.min(G.tw - 1, Math.floor((ox + RD.cw) / tp)), ty1 = Math.min(G.th - 1, Math.floor((oy + RD.ch) / tp));
  const T = G.L.theme;
  const gh = G.L.grid.length, gw = G.L.grid[0].length;
  for (let ry = 0; ry < gh; ry++) for (let rx = 0; rx < gw; rx++) {
    const dx = rx * RW * tp - ox, dy = ry * RH * tp - oy;
    if (dx > RD.cw || dy > RD.ch || dx + RW * tp < 0 || dy + RH * tp < 0) continue;
    c.drawImage(roomLayer(rx, ry, th), dx, dy);
  }
  c.setTransform(k, 0, 0, k, -ox, -oy);
  const vx0 = ox / k - 32, vy0 = oy / k - 32, vx1 = (ox + RD.cw) / k + 32, vy1 = (oy + RD.ch) / k + 32;
  const vis = (x, y) => x > vx0 && x < vx1 && y > vy0 && y < vy1;
  for (let y = ty0; y <= ty1; y++) for (let x = tx0; x <= tx1; x++) {
    const t = G.tiles[y * G.tw + x];
    if (t === '~') drawLava(c, x * TS, y * TS, tile(x, y - 1) !== '~', th);
    else if (t === 'X') drawCracked(c, x * TS, y * TS, th);
    else if (t === '<' || t === '>') drawConveyor(c, x * TS, y * TS, t === '>' ? 1 : -1, th);
    else if (t === 'c') drawCrumble(c, x, y, th);
    else if (t === 'R' || t === 'B' || t === 'Y') drawDoor(c, x * TS, y * TS, t.toLowerCase(), tile(x, y - 1) !== t, tile(x, y + 1) !== t);
    else if (t === 'A' || t === 'a') drawSwitchBlock(c, x * TS, y * TS, t === 'A', t === 'A' ? G.sw : !G.sw);
    else if (t === 'w') drawFan(c, x * TS, y * TS, th);
    else if (t === '%' || t === '&') drawHousing(c, x * TS, y * TS, th, t === '&');
    else if (t === '{' || t === '}') drawWind(c, x * TS, y * TS, t === '}' ? 1 : -1, x, y);
    else if (t === 'n' || t === 'u') drawPad(c, x * TS, y * TS, t === 'n' ? -1 : 1);
  }
  for (const p of G.portals) if (vis(p.x, p.y)) drawPortal(c, p);
  for (const f of G.fans) if (vis(f.x, f.y1)) drawUpdraft(c, f);
  for (const cr of G.crushers) if (vis(cr.x, cr.y0)) drawCrusher(c, cr, th);
  for (const lv of G.levers) if (vis(lv.x, lv.y)) drawLever(c, lv);
  for (const bv of G.bvents) if (vis(bv.x, bv.y)) drawBubbleVent(c, bv);
  for (const d of G.doorAnims) drawDoorAnim(c, d);
  for (const t of G.torches) if (vis(t.x, t.y)) drawTorch(c, t, th);
  for (const s of G.signs) if (vis(s.x, s.y)) drawSign(c, s, th);
  for (const e of G.exits) if (vis(e.x, e.y)) drawExit(c, e);
  for (const l of G.lasers) if (vis(l.x, l.y0) || vis(l.x, l.y1)) drawLaser(c, l, th);
  for (const kg of G.kings) if (vis(kg.x, kg.y)) drawKing(c, kg);
  for (const p of G.plats) if (vis(p.x, p.y)) drawLift(c, p, th);
  for (const sp of G.springs) if (vis(sp.x, sp.y)) drawSpring(c, sp);
  for (const v of G.vents) if (vis(v.x, v.y1)) drawVent(c, v);
  for (const tr of G.traps) if (tr.t < 0.4 && tr.room === G.room) { const a = (G.t * 16 | 0) % 2 ? 1 : 0.4; c.fillStyle = 'rgba(255,80,60,' + a + ')'; c.beginPath(); c.arc(tr.tx * TS + 8 + tr.dir * 6, tr.ty * TS + 9, 1.7, 0, 6.3); c.fill(); }
  for (const ic of G.icicles) if (vis(ic.x, ic.y)) drawIcicle(c, ic);
  if (G.boss && vis(G.boss.x, G.boss.y)) drawBoss(c, G.boss);
  for (const it of G.items) if (!it.got && vis(it.x, it.y)) drawItem(c, it);
  for (const e of G.enemies) if (vis(e.x, e.y)) drawEnemy(c, e);
  if (G.state !== 'dead' && !G.demoHide) { drawScarf(c); drawPip(c); }
  for (const s of G.shots) if (s.g && vis(s.x, s.y)) shotShadow(c, s);
  for (const s of G.shots) if (vis(s.x, s.y)) drawShot(c, s);
  drawParts(c, vis);
  drawWater(c, vx0, vx1, vy1);
  if (G.tides.length) drawTides(c, vx0, vx1, vy1);
  if (G.air < 0.999 && G.state === 'play') drawAir(c);
  if (G.fl) drawFlood(c, vx0, vx1, vy1);
  lighting(th, ox, oy);
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.drawImage(RD.vig, 0, 0);
  bubbles(c);
  if (RD.portrait) {
    const d = RD.dpr, top = RD.view.y * d, bot = (RD.view.y + RD.view.h) * d;
    c.fillStyle = 'rgba(12,8,18,.9)'; c.fillRect(0, 0, RD.cw, top); c.fillRect(0, bot, RD.cw, RD.ch - bot);
    const gr = c.createLinearGradient(0, bot, 0, bot + 40 * d); gr.addColorStop(0, 'rgba(0,0,0,.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(0, bot, RD.cw, 40 * d);
    c.fillStyle = 'rgba(255,236,200,.12)'; c.fillRect(0, bot, RD.cw, d);
  }
  if (G.state === 'dead') { const t = G.deadT, a = t < 0.55 ? 0 : t < 0.85 ? (t - 0.55) / 0.3 : Math.max(0, 1 - (t - 0.85) / 0.4); if (a > 0) { c.fillStyle = 'rgba(6,3,10,' + (a * 0.92) + ')'; c.fillRect(0, 0, RD.cw, RD.ch); } }
  if (G.state === 'done') { const a = Math.max(0, 0.5 - G.doneT * 0.8); if (a > 0) { c.fillStyle = 'rgba(255,240,200,' + a + ')'; c.fillRect(0, 0, RD.cw, RD.ch); } }
}

function staticTile(g, x, y, th, dx, dy) {
  const t = G.tiles[y * G.tw + x];
  if (t === '#') { const m = RD.mask[y * G.tw + x], v = hash(x, y) % 6; g.drawImage(tsprite('s' + m + '_' + v, q => stoneTile(q, th, m, v)), dx, dy); return; }
  if (!roomAt(x * TS + 8, y * TS + 8)) return;
  const hv = hash(x + 3, y + 7) % 64, bv = hv < 6 ? 10 + hv : hv & 3;
  g.drawImage(tsprite('b' + bv, q => backTile(q, th, bv)), dx, dy);
  if (t === 'H') g.drawImage(tsprite('H', q => ladderTile(q, th)), dx, dy);
  else if (t === '|') { g.drawImage(tsprite('|', q => ropeTile(q, th)), dx, dy); if (th.rope && hash(x, y) % 3 === 0) g.drawImage(tsprite('leaf', q => leafTile(q, th)), dx, dy); }
  else if (t === 'I') { const top = tile(x, y - 1) !== 'I' && !isSolidStatic(x, y - 1); g.drawImage(tsprite('I' + (top ? 1 : 0) + (hash(x, y) % 3), q => iceTile(q, top, hash(x, y) % 3)), dx, dy); }
  else if (t === '[' || t === ']') g.drawImage(tsprite('tr' + t, q => trapTile(q, th, t === '[' ? 1 : -1)), dx, dy);
  else if (t === 'f' || t === 'F') g.drawImage(tsprite('vent', q => ventTile(q, th)), dx, dy);
  else if (t === '-') g.drawImage(tsprite('-', q => plankTile(q, th)), dx, dy);
  else if (t === '^') g.drawImage(tsprite('^', spikeTile), dx, dy);
  else if (t === 'z') g.drawImage(tsprite('z', q => { q.save(); q.translate(0, 16); q.scale(1, -1); spikeTile(q); q.restore(); }), dx, dy);
}
function roomLayer(rx, ry, th) {
  const key = RD.atlasKey + '|' + rx + ',' + ry;
  let cv = RD.layers.get(key); if (cv) return cv;
  const tp = RD.tpx; cv = document.createElement('canvas'); cv.width = RW * tp; cv.height = RH * tp; const g = cv.getContext('2d');
  for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) staticTile(g, rx * RW + x, ry * RH + y, th, x * tp, y * tp);
  RD.layers.set(key, cv); return cv;
}

/* ---------- static tile art ---------- */
function ladderTile(g, th) {
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(3.4, 0, 10, 16);
  for (const y of [2.5, 7.5, 12.5]) { g.fillStyle = th.wood; rr(g, 2.5, y, 11, 1.9, 0.8); g.fill(); g.fillStyle = th.woodHi; g.fillRect(3, y, 10, 0.6); }
  for (const x of [2, 12.4]) { g.fillStyle = th.wood; g.fillRect(x, 0, 1.8, 16); g.fillStyle = th.woodHi; g.fillRect(x, 0, 0.6, 16); }
}
function ropeTile(g, th) {
  for (let y = 0; y < 16; y += 4) { g.fillStyle = th.rope || '#b98a4c'; g.beginPath(); g.moveTo(6.8, y); g.lineTo(8.8, y); g.lineTo(9.2, y + 4); g.lineTo(7.2, y + 4); g.fill(); g.fillStyle = th.ropeHi || '#e3bd79'; g.beginPath(); g.moveTo(7.2, y); g.lineTo(8, y); g.lineTo(9.2, y + 2.6); g.lineTo(8.4, y + 2.6); g.fill(); }
}
function leafTile(g, th) {
  g.fillStyle = th.ropeHi; g.beginPath(); g.ellipse(11, 6, 3.2, 1.5, -0.5, 0, 6.3); g.fill();
  g.fillStyle = th.rope; g.beginPath(); g.ellipse(5, 11, 2.8, 1.3, 0.6, 0, 6.3); g.fill();
}
function iceTile(g, top, v) {
  g.fillStyle = '#5fa8d2'; g.fillRect(0, 0, 16, 16);
  g.fillStyle = '#8fd0f0'; rr(g, 0.5, 0.5, 15, 15, 2); g.fill();
  g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.moveTo(3 + v, 15); g.lineTo(7 + v, 15); g.lineTo(13, 3); g.lineTo(10, 3); g.fill();
  g.fillStyle = 'rgba(30,80,120,.35)'; g.fillRect(0, 14, 16, 2);
  if (top) { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 16, 2.6); for (let x = 1; x < 16; x += 5) { g.beginPath(); g.arc(x + v, 2.4, 1.3, 0, 3.2); g.fill(); } g.fillStyle = '#d4f2ff'; g.fillRect(0, 2.6, 16, 0.8); }
}
function trapTile(g, th, dir) {
  g.fillStyle = th.stoneIn; g.fillRect(0, 0, 16, 16);
  g.fillStyle = th.stone; rr(g, 0.5, 0.5, 15, 15, 2); g.fill();
  g.fillStyle = th.stoneHi; g.fillRect(1, 1, 14, 1.2);
  g.fillStyle = th.stoneLo; g.fillRect(1, 13.5, 14, 2);
  g.save(); if (dir < 0) { g.translate(16, 0); g.scale(-1, 1); }
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(4, 4.5, 3, 2); g.fillRect(4, 10.5, 3, 2);
  g.fillStyle = th.stoneLo; rr(g, 9, 6.5, 7, 5, 2); g.fill();
  g.fillStyle = '#120a10'; g.beginPath(); g.arc(14, 9, 1.9, 0, 6.3); g.fill();
  g.restore();
}
function ventTile(g, th) {
  g.fillStyle = '#2b2630'; g.fillRect(0, 0, 16, 16);
  g.fillStyle = '#4a4252'; rr(g, 0.5, 0.5, 15, 15, 1.5); g.fill();
  g.fillStyle = '#6d6378'; g.fillRect(1, 0.6, 14, 1.2);
  g.fillStyle = '#160d10'; for (const x of [3, 7, 11]) rr(g, x, 2.5, 2, 6, 1), g.fill();
  g.fillStyle = 'rgba(255,120,40,.5)'; for (const x of [3, 7, 11]) g.fillRect(x + 0.4, 7, 1.2, 1.4);
  g.fillStyle = '#ffd34d'; g.fillRect(1, 11, 14, 1.4); g.fillStyle = '#140c10'; for (let x = 1; x < 15; x += 3) g.fillRect(x, 11, 1.5, 1.4);
}
function plankTile(g, th) {
  g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(0, 5, 16, 1.6);
  g.fillStyle = th.wood; g.fillRect(0, 0, 16, 5); g.fillStyle = th.woodHi; g.fillRect(0, 0, 16, 1.2);
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(7.6, 0.5, 0.8, 4.5); g.fillStyle = '#d9d0b8'; g.fillRect(2.5, 2.4, 1, 1); g.fillRect(12.5, 2.4, 1, 1);
}
function spikeTile(g) {
  g.fillStyle = '#4a4f5a'; g.fillRect(0, 13.5, 16, 2.5);
  for (let i = 0; i < 3; i++) {
    const x = 0.6 + i * 5.2; g.fillStyle = '#c9d1dc'; g.beginPath(); g.moveTo(x, 14); g.lineTo(x + 2.4, 5.5); g.lineTo(x + 4.8, 14); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(x + 1.2, 14); g.lineTo(x + 2.4, 5.5); g.lineTo(x + 2.4, 14); g.fill();
    g.fillStyle = '#7d8796'; g.beginPath(); g.moveTo(x + 2.4, 5.5); g.lineTo(x + 4.8, 14); g.lineTo(x + 3.6, 14); g.fill();
  }
}

/* ---------- dynamic tiles ---------- */
const LAVA = ['#c4300f', '#a3200f', '#ff5a1f', '#ff9a2c', '#ffe27a', 'rgba(255,110,40,1)'];
function drawLava(c, x, y, top, th) {
  const t = G.t, L = (th && th.lava) || LAVA;
  c.fillStyle = L[0]; c.fillRect(x, y + 9, 16, 7); c.fillStyle = L[1]; c.fillRect(x, y + 13, 16, 3);
  c.fillStyle = L[2]; c.beginPath();
  if (top) { c.moveTo(x, y + 10); for (let i = 0; i <= 16; i += 4) c.lineTo(x + i, y + 5 + Math.sin(t * 3 + (x + i) * 0.25) * 1.3); c.lineTo(x + 16, y + 10); }
  else c.rect(x, y, 16, 10);
  c.fill(); if (top) { c.fillStyle = L[3]; c.fillRect(x, y + 6.5, 16, 1.6); }
  if (top) { c.strokeStyle = L[4]; c.lineWidth = 0.9; c.beginPath(); for (let i = 0; i <= 16; i += 4) c[i ? 'lineTo' : 'moveTo'](x + i, y + 5 + Math.sin(t * 3 + (x + i) * 0.25) * 1.3); c.stroke();
    if (Math.random() < 0.012) G.parts.push({ x: x + rnd(2, 14), y: y + 5, vx: rnd(-0.3, 0.3), vy: rnd(-1.6, -0.6), l: rnd(0.4, 0.8), m: 0.8, s: rnd(1, 2), c: L[4], g: 0.06, type: 'ember' }); }
}
function drawConveyor(c, x, y, dir, th) {
  c.fillStyle = '#3a3c46'; rr(c, x, y, 16, 16, 1.5); c.fill();
  c.fillStyle = '#23242b'; c.fillRect(x, y + 4.5, 16, 1);
  for (const cx of [x + 4, x + 12]) { c.fillStyle = '#5f6372'; c.beginPath(); c.arc(cx, y + 10, 2.6, 0, 6.3); c.fill(); c.fillStyle = '#2b2d34'; c.beginPath(); c.arc(cx, y + 10, 0.9, 0, 6.3); c.fill(); }
  c.fillStyle = '#4b4e5a'; c.fillRect(x, y, 16, 4.5);
  const o = ((G.t * 24 * dir) % 8 + 8) % 8;
  c.fillStyle = '#ffc94a';
  for (let i = -8; i < 16; i += 8) { const px = x + i + o; c.save(); c.beginPath(); c.rect(x, y, 16, 4.5); c.clip(); c.beginPath(); c.moveTo(px, y + 0.8); c.lineTo(px + 2.2 * dir, y + 2.25); c.lineTo(px, y + 3.7); c.lineTo(px + 1.4, y + 3.7); c.lineTo(px + 1.4 + 2.2 * dir, y + 2.25); c.lineTo(px + 1.4, y + 0.8); c.fill(); c.restore(); }
}
function drawCrumble(c, x, y, th) {
  const cr = G.crumble.get(y * G.tw + x), px = x * TS, py = y * TS;
  if (cr && cr.s === 2) { c.strokeStyle = 'rgba(255,255,255,.12)'; c.setLineDash([1.5, 2]); c.lineWidth = 0.6; c.strokeRect(px + 1, py + 1, 14, 6); c.setLineDash([]); return; }
  const j = cr && cr.s === 1 ? (Math.random() - 0.5) * 1.6 : 0;
  c.save(); c.translate(px + j, py + Math.abs(j) * 0.5);
  c.fillStyle = th.stone; rr(c, 0.5, 0.5, 15, 8, 1.6); c.fill();
  c.fillStyle = th.stoneHi; c.fillRect(1, 0.6, 14, 1.4);
  c.fillStyle = th.stoneLo; c.fillRect(1, 7, 14, 1.5);
  c.strokeStyle = 'rgba(30,10,0,.55)'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(4, 1); c.lineTo(6, 4); c.lineTo(5, 8); c.moveTo(6, 4); c.lineTo(9.5, 5); c.moveTo(11, 1.5); c.lineTo(10, 4.5); c.lineTo(12.5, 8); c.stroke();
  c.restore();
}
function drawDoor(c, x, y, k, top, bot) {
  const col = KEYCOL[k], dark = { r: '#9a2238', b: '#1f4f8f', y: '#a07510' }[k];
  c.fillStyle = '#231c28'; c.fillRect(x + 1, y, 14, 16);
  c.fillStyle = col; c.fillRect(x + 2.4, y, 11.2, 16);
  c.fillStyle = dark; for (const bx of [5.9, 9.6]) c.fillRect(x + bx, y, 0.9, 16);
  c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x + 2.4, y, 1.1, 16);
  c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(x + 12.5, y, 1.1, 16);
  c.fillStyle = '#3a3040'; c.fillRect(x + 2.4, y + 2.4, 11.2, 1.5); c.fillRect(x + 2.4, y + 12, 11.2, 1.5);
  c.fillStyle = '#a99fb4'; for (const bx of [3.6, 12.2]) { c.fillRect(x + bx, y + 2.7, 0.9, 0.9); c.fillRect(x + bx, y + 12.3, 0.9, 0.9); }
  if (top) { c.fillStyle = '#4a3f4f'; c.fillRect(x, y, 16, 2.4); }
  if (bot) { c.fillStyle = '#4a3f4f'; c.fillRect(x, y + 13.6, 16, 2.4); }
  if (!top && !bot || (top && bot)) { c.fillStyle = 'rgba(10,6,12,.6)'; c.beginPath(); c.arc(x + 8, y + 8, 6.8, 0, 6.3); c.fill(); badge(c, k, x + 8, y + 8.3, 4.2); }
  else badge(c, k, x + 8, y + (top ? 9.5 : 6.5), 2.6);
}
function drawDoorAnim(c, d) {
  const col = KEYCOL[d.k], h = (d.b - d.a + 1) * TS;
  if (!d.opened) {
    // the key arcs from Pip into the lock, then turns
    const p = Math.min(1, d.t / 0.26), e = 1 - (1 - p) * (1 - p);
    const x = d.kx + (d.lx - d.kx) * e, y = d.ky + (d.ly - d.ky) * e - Math.sin(p * Math.PI) * 16;
    const glow = Math.min(1, d.t / DOOR_OPEN_T);
    c.globalCompositeOperation = 'lighter'; c.fillStyle = col; c.globalAlpha = 0.25 * glow; c.beginPath(); c.arc(d.lx, d.ly, 6 + glow * 10, 0, 6.3); c.fill(); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    c.save(); c.translate(x, y); c.rotate(p < 1 ? p * 6.3 : Math.PI / 2 * Math.min(1, (d.t - 0.26) / 0.12)); c.scale(1.2, 1.2);
    c.fillStyle = '#140c18'; c.fillRect(-0.6, -1.7, 8.4, 3.4); c.fillStyle = col; c.fillRect(0, -1, 7.2, 2); c.fillRect(3.8, 0.5, 1.2, 2.6);
    badge(c, d.k, -3.4, 0, 4); c.restore();
    return;
  }
  const u = Math.min(1, (d.t - DOOR_OPEN_T) / 0.75), off = (1 - Math.pow(1 - u, 3)) * h, shake = u < 1 ? (Math.random() - 0.5) * 1.4 : 0;
  if (u < 1) { c.save(); c.beginPath(); c.rect(d.tx * TS - 2, d.a * TS, 20, h); c.clip(); for (let y = d.a; y <= d.b; y++) drawDoor(c, d.tx * TS + shake, y * TS - off, d.k, y === d.a, y === d.b); c.restore(); }
  const w = d.t - DOOR_OPEN_T;
  if (w < 0.5) {
    const a = 1 - w / 0.5;
    c.strokeStyle = col; c.globalAlpha = a; c.lineWidth = 3 * a + 0.5; c.beginPath(); c.arc(d.lx, d.ly, 6 + w * 110, 0, 6.3); c.stroke();
    c.strokeStyle = '#ffffff'; c.lineWidth = 1.2 * a; c.beginPath(); c.arc(d.lx, d.ly, 4 + w * 70, 0, 6.3); c.stroke();
    c.globalCompositeOperation = 'lighter'; c.fillStyle = col; c.globalAlpha = a * 0.5; c.beginPath(); c.arc(d.lx, d.ly, 14 + w * 20, 0, 6.3); c.fill(); c.globalCompositeOperation = 'source-over';
    c.globalAlpha = a; badge(c, d.k, d.lx, d.ly - w * 26, 4.2 + w * 8); c.globalAlpha = 1;
  }
}
function drawCracked(c, x, y, th) {
  c.fillStyle = th.stoneLo; c.fillRect(x, y, 16, 16);
  c.fillStyle = th.stone; rr(c, x + 0.5, y + 0.5, 15, 7, 1.4); c.fill(); rr(c, x + 0.5, y + 8.5, 15, 7, 1.4); c.fill();
  c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(x + 1, y + 1, 14, 1); c.fillRect(x + 1, y + 9, 14, 1);
  c.strokeStyle = '#1a0e08'; c.lineWidth = 1.1; c.lineJoin = 'round'; c.beginPath();
  c.moveTo(x + 3, y + 1); c.lineTo(x + 7, y + 6); c.lineTo(x + 5, y + 10); c.lineTo(x + 9, y + 15); c.moveTo(x + 7, y + 6); c.lineTo(x + 13, y + 4); c.moveTo(x + 5, y + 10); c.lineTo(x + 1, y + 12); c.moveTo(x + 9, y + 11); c.lineTo(x + 14, y + 13); c.stroke();
  if (G.abil.blade) { const p = 0.5 + 0.5 * Math.sin(G.t * 4 + x); c.strokeStyle = 'rgba(255,240,170,' + (0.2 + p * 0.35) + ')'; c.lineWidth = 0.8; c.stroke(); }
}

/* ---------- decor ---------- */
function drawTorch(c, t, th) {
  const fl = (th && th.flame) || ['#ff7a2c', '#ffd35a', '#fff6d0'];
  c.fillStyle = '#3a2c2c'; c.fillRect(t.x - 1.2, t.y - 1, 2.4, 6); c.fillStyle = '#5a4646'; c.beginPath(); c.moveTo(t.x - 3, t.y - 2); c.lineTo(t.x + 3, t.y - 2); c.lineTo(t.x + 1.6, t.y + 1); c.lineTo(t.x - 1.6, t.y + 1); c.fill();
  const f = Math.sin(G.t * 11 + t.ph) * 0.6 + Math.sin(G.t * 17 + t.ph * 2) * 0.4;
  const h = 7 + f;
  c.fillStyle = fl[0]; c.beginPath(); c.moveTo(t.x - 2.8, t.y - 2); c.quadraticCurveTo(t.x - 3, t.y - h * 0.6, t.x + f * 0.6, t.y - h - 2); c.quadraticCurveTo(t.x + 3, t.y - h * 0.6, t.x + 2.8, t.y - 2); c.fill();
  c.fillStyle = fl[1]; c.beginPath(); c.moveTo(t.x - 1.6, t.y - 2); c.quadraticCurveTo(t.x - 1.6, t.y - h * 0.5, t.x + f * 0.4, t.y - h + 0.5); c.quadraticCurveTo(t.x + 1.6, t.y - h * 0.5, t.x + 1.6, t.y - 2); c.fill();
  c.fillStyle = fl[2]; c.beginPath(); c.ellipse(t.x, t.y - 3, 0.9, 1.6, 0, 0, 6.3); c.fill();
}
function drawSign(c, s, th) {
  c.fillStyle = '#5c3a22'; c.fillRect(s.x - 0.9, s.y - 9, 1.8, 9);
  c.fillStyle = '#a8713f'; rr(c, s.x - 6.5, s.y - 15, 13, 8, 1.5); c.fill();
  c.fillStyle = '#cf9a5e'; c.fillRect(s.x - 6, s.y - 14.6, 12, 1);
  c.fillStyle = '#4a2c18'; c.font = '700 7px Fredoka, ui-rounded, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  const b = G.signNear === s ? Math.sin(G.t * 8) * 0.4 : 0; c.fillText('!', s.x, s.y - 10.8 + b);
}
function drawExit(c, e) {
  const sealed = !exitOpen(), x = e.x, y = e.y;
  c.fillStyle = '#2a2230'; c.beginPath(); c.moveTo(x - 10, y); c.lineTo(x - 10, y - 22); c.arc(x, y - 22, 10, Math.PI, 0); c.lineTo(x + 10, y); c.fill();
  c.fillStyle = sealed ? '#3d3444' : '#ffcf4a'; c.beginPath(); c.moveTo(x - 7, y); c.lineTo(x - 7, y - 22); c.arc(x, y - 22, 7, Math.PI, 0); c.lineTo(x + 7, y); c.fill();
  if (!sealed) { const p = 0.5 + 0.5 * Math.sin(G.t * 3); c.fillStyle = 'rgba(255,255,220,' + (0.35 + p * 0.3) + ')'; c.beginPath(); c.moveTo(x - 5, y); c.lineTo(x - 5, y - 22); c.arc(x, y - 22, 5, Math.PI, 0); c.lineTo(x + 5, y); c.fill(); c.fillStyle = '#8a5a12'; c.fillRect(x - 0.6, y - 26, 1.2, 26); }
  else { c.strokeStyle = '#8b8194'; c.lineWidth = 1.2; c.beginPath(); c.arc(x, y - 14, 2.6, Math.PI, 0); c.stroke(); c.fillStyle = '#b3a9bd'; rr(c, x - 3.4, y - 14, 6.8, 5.4, 1); c.fill(); }
  c.fillStyle = '#4a3f4f'; c.fillRect(x - 11, y - 1.5, 22, 1.5);
}
function drawLaser(c, l, th) {
  const s = laserState(l), x = l.x;
  c.fillStyle = '#4f4651'; rr(c, x - 5, l.ty * TS + 2, 10, 9, 2); c.fill();
  c.fillStyle = '#6b6070'; c.fillRect(x - 4, l.ty * TS + 3, 8, 1.4);
  c.fillStyle = s === 2 ? '#ffffff' : s === 1 ? th.beam : '#2a2330'; c.beginPath(); c.arc(x, l.ty * TS + 8, 1.8, 0, 6.3); c.fill();
  if (s === 2) {
    c.globalCompositeOperation = 'lighter';
    c.fillStyle = 'rgba(160,240,255,.25)'; c.fillRect(x - 4, l.y0, 8, l.y1 - l.y0);
    c.fillStyle = th.beam; c.globalAlpha = 0.8 + Math.random() * 0.2; c.fillRect(x - 1.6, l.y0, 3.2, l.y1 - l.y0);
    c.fillStyle = '#ffffff'; c.fillRect(x - 0.6, l.y0, 1.2, l.y1 - l.y0);
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    if (Math.random() < 0.3) G.parts.push({ x: x + rnd(-2, 2), y: l.y1 - 1, vx: rnd(-1, 1), vy: rnd(-1.2, -0.3), l: 0.3, m: 0.3, s: 1, c: th.beam, g: 0.05, type: 'spark' });
  } else if (s === 1 && (G.t * 20 | 0) % 2) { c.fillStyle = th.beam; c.globalAlpha = 0.5; c.fillRect(x - 0.4, l.y0, 0.8, l.y1 - l.y0); c.globalAlpha = 1; }
}
function drawLift(c, p, th) {
  const x = p.x, y = p.y, w = p.w;
  c.fillStyle = 'rgba(0,0,0,.25)'; rr(c, x + 1, y + 2, w - 2, 7, 2); c.fill();
  c.fillStyle = th.stoneLo; rr(c, x, y, w, 7, 2.2); c.fill();
  c.fillStyle = th.stone; rr(c, x, y, w, 5, 2.2); c.fill();
  c.fillStyle = '#ffcf4a'; c.fillRect(x + 1.5, y + 0.6, w - 3, 1);
  for (let i = 0; i < w / 16; i++) { const gx = x + 8 + i * 16, on = (Math.sin(G.t * 4 + i) + 1) / 2; c.fillStyle = `rgba(255,220,120,${0.4 + on * 0.6})`; c.beginPath(); c.arc(gx, y + 3.2, 1, 0, 6.3); c.fill(); }
  if (p.axis === 'y') { c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x + 4, y); c.lineTo(x + 4, p.min - 8); c.moveTo(x + w - 4, y); c.lineTo(x + w - 4, p.min - 8); c.stroke(); }
}
function drawItem(c, it) {
  const b = Math.sin(G.t * 3 + it.ph) * 1.5, x = it.x, y = it.y + b;
  if (it.k === '*') {
    const s = Math.cos(G.t * 2.2 + it.ph);
    c.save(); c.translate(x, y); c.scale(Math.max(0.15, Math.abs(s)), 1);
    c.fillStyle = '#2a9bb5'; c.beginPath(); c.moveTo(0, -5.5); c.lineTo(5, -1.2); c.lineTo(0, 5.5); c.lineTo(-5, -1.2); c.fill();
    c.fillStyle = s > 0 ? '#5fe6f7' : '#47c6dd'; c.beginPath(); c.moveTo(0, -5.5); c.lineTo(5, -1.2); c.lineTo(0, 0.8); c.lineTo(-5, -1.2); c.fill();
    c.fillStyle = '#d9fdff'; c.beginPath(); c.moveTo(0, -5.5); c.lineTo(-2.4, -1.4); c.lineTo(0, -0.8); c.fill();
    c.restore();
    if (((G.t * 1.3 + it.ph) % 2) < 0.14) { c.fillStyle = '#fff'; star(c, x + 3, y - 4, 2.2); }
  } else if ('rby'.includes(it.k)) {
    const col = KEYCOL[it.k]; c.save(); c.translate(x, y); c.rotate(Math.sin(G.t * 2 + it.ph) * 0.15);
    c.fillStyle = '#140c18'; c.fillRect(-0.6, -1.7, 8.4, 3.4); c.fillRect(3.2, 0, 2.4, 3.8); c.fillRect(5.8, 0, 2, 3.2);
    c.fillStyle = col; c.fillRect(0, -1, 7.2, 2); c.fillRect(3.8, 0.5, 1.2, 2.6); c.fillRect(6.4, 0.5, 0.8, 2);
    c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(0, -1, 6.8, 0.6);
    badge(c, it.k, -3.4, 0, 4);
    c.restore();
  } else if (it.k === 'L') drawLantern(c, x, y, 1.3);
  else if (ITEMS[it.k]) drawRelic(c, it.k, x, y - 1, 1);
  else if (it.k === 'P') drawPickle(c, x, y - 2, 1);
}
function drawRelic(c, k, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (s === 1) { c.save(); c.rotate(G.t * 0.6); c.fillStyle = 'rgba(255,230,140,.16)'; for (let i = 0; i < 6; i++) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(0, 0); c.lineTo(-3, -16); c.lineTo(3, -16); c.fill(); } c.restore(); }
  if (k === '1') {
    for (const [ox, d] of [[-3.2, 0], [3, 1]]) { c.save(); c.translate(ox, d); c.fillStyle = '#2f9a80'; rr(c, -2.4, -6, 4.8, 7, 1.6); c.fill(); c.fillStyle = '#4fd8b4'; rr(c, -2.4, -0.5, 6, 3, 1.4); c.fill(); c.fillStyle = '#c9f7ea'; c.fillRect(-2, -5.5, 4, 1);
      c.strokeStyle = '#ffd34d'; c.lineWidth = 0.9; c.beginPath(); for (let i = 0; i < 4; i++) c.lineTo(-1.6 + (i % 2) * 3.2, 3 + i * 0.9); c.stroke(); c.restore(); }
  } else if (k === '2') {
    c.rotate(-0.75 + Math.sin(G.t * 2) * 0.08);
    c.fillStyle = '#5a3a22'; rr(c, -1.3, 3, 2.6, 6, 1); c.fill(); c.fillStyle = '#ffd34d'; rr(c, -4, 1.6, 8, 2, 1); c.fill();
    c.fillStyle = '#fff2b0'; c.beginPath(); c.moveTo(-2, 1.6); c.lineTo(-2, -8); c.quadraticCurveTo(0, -11.5, 2, -8); c.lineTo(2, 1.6); c.fill();
    c.fillStyle = '#ffffff'; c.fillRect(-1.2, -8, 0.9, 9); c.fillStyle = '#ffe27a'; rr(c, 0.2, -4.5, 3.2, 2.4, 0.6); c.fill();
  } else if (k === 'T') {
    for (const [ox, r] of [[-3.5, -0.25], [3.5, 0.25]]) { c.save(); c.translate(ox, 0); c.rotate(r);
      c.fillStyle = '#e05a3a'; rr(c, -3.2, -5, 6.4, 8, 3); c.fill(); rr(c, -5.2, -2.5, 2.6, 4.5, 1.3); c.fill();
      c.fillStyle = '#ffd34d'; c.fillRect(-3.2, 2, 6.4, 2.6); c.fillStyle = '#ff9a7a'; c.beginPath(); c.arc(-1, -3, 1.1, 0, 6.3); c.arc(1.4, -1, 0.8, 0, 6.3); c.fill(); c.restore(); }
  } else {
    const w = Math.sin(G.t * 3) * 1.2;
    c.fillStyle = '#5a3592'; c.beginPath(); c.moveTo(-3.5, -6); c.lineTo(3.5, -6); c.quadraticCurveTo(6 + w, 1, 6.5 + w, 7); c.lineTo(-6.5 + w, 7); c.quadraticCurveTo(-6 + w, 1, -3.5, -6); c.fill();
    c.fillStyle = '#9a6ad8'; c.beginPath(); c.moveTo(-3, -6); c.lineTo(3, -6); c.quadraticCurveTo(4.5 + w, 1, 5 + w, 6); c.lineTo(-4.5 + w, 6); c.quadraticCurveTo(-4.5 + w, 1, -3, -6); c.fill();
    c.fillStyle = '#ffd34d'; c.beginPath(); c.arc(0, -6, 1.6, 0, 6.3); c.fill();
  }
  c.restore();
}
function star(c, x, y, r) { c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr2 = i % 2 ? r * 0.3 : r; c.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } c.fill(); }
function drawLantern(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.strokeStyle = '#3a2c22'; c.lineWidth = 0.8; c.beginPath(); c.arc(0, -4.6, 1.8, Math.PI, 0); c.stroke();
  c.fillStyle = '#5a4030'; c.fillRect(-2.6, -4.4, 5.2, 1.4); c.fillRect(-2.6, 2.6, 5.2, 1.4);
  c.fillStyle = '#ffe08a'; c.fillRect(-2, -3, 4, 5.6); c.fillStyle = '#fff6d6'; c.fillRect(-0.7, -2, 1.4, 3);
  c.restore();
}
function drawPickle(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(-0.3 + Math.sin(G.t * 2) * 0.08);
  c.fillStyle = 'rgba(255,220,90,.25)'; c.beginPath(); c.arc(0, 0, 10 + Math.sin(G.t * 4), 0, 6.3); c.fill();
  c.fillStyle = '#d99a1c'; c.beginPath(); c.ellipse(0, 0, 3.8, 8, 0, 0, 6.3); c.fill();
  c.fillStyle = '#ffd34d'; c.beginPath(); c.ellipse(-0.6, -0.4, 3.1, 7.3, 0, 0, 6.3); c.fill();
  c.fillStyle = '#fff3b0'; for (const [a, b] of [[-1.5, -4], [1, -1], [-1.2, 2.5], [1.2, 4.5]]) { c.beginPath(); c.arc(a, b, 0.7, 0, 6.3); c.fill(); }
  c.fillStyle = '#7a4a10'; c.beginPath(); c.arc(-1.3, -2.2, 0.55, 0, 6.3); c.arc(0.9, -2.2, 0.55, 0, 6.3); c.fill();
  c.strokeStyle = '#7a4a10'; c.lineWidth = 0.5; c.beginPath(); c.arc(-0.2, -1.2, 1, 0.3, 2.8); c.stroke();
  c.restore();
}
function drawKing(c, kg) {
  const holo = !(G.L.theme === 'vault' && kg.room === 'E'), x = kg.x, y = kg.y, lk = kg.look;
  c.save(); c.translate(x, y);
  if (holo) {
    c.fillStyle = '#4a4252'; rr(c, -8, -4, 16, 4, 1); c.fill(); c.fillStyle = '#7ff3ff'; c.beginPath(); c.arc(0, -4, 1.6, 0, 6.3); c.fill();
    c.fillStyle = 'rgba(127,243,255,.08)'; c.beginPath(); c.moveTo(-2, -4); c.lineTo(-13, -40); c.lineTo(13, -40); c.lineTo(2, -4); c.fill();
    c.globalAlpha = 0.55 + Math.sin(G.t * 9) * 0.06; c.translate(0, -4 + Math.sin(G.t * 2) * 1.2);
  } else {
    c.fillStyle = '#b8862a'; rr(c, -14, -46, 28, 42, 5); c.fill(); c.fillStyle = '#ffcf4a'; rr(c, -12, -44, 24, 38, 4); c.fill();
    c.fillStyle = '#c0392b'; c.beginPath(); c.arc(0, -39, 2.4, 0, 6.3); c.fill();
    c.fillStyle = '#8f2d2d'; rr(c, -13, -10, 26, 10, 2); c.fill();
  }
  kingBody(c, lk, holo ? { body: '#8ff0d0', bump: '#c8fff0', dk: '#4fb59a', must: '#2b6b5c' } : { body: '#5fae4d', bump: '#8fd46f', dk: '#3f8536', must: '#5a3a1e' }, 0, false);
  if (holo) { c.globalAlpha = 0.25; c.fillStyle = '#000'; for (let yy = -46; yy < 0; yy += 2) c.fillRect(-12, yy + ((G.t * 20) % 2), 24, 0.6); }
  c.restore();
}
function kingBody(c, lk, pal, tilt, dizzy) {
  const body = pal.body, bump = pal.bump, dk = pal.dk;
  c.fillStyle = dk; rr(c, -9, -35, 18, 31, 9); c.fill();
  c.fillStyle = body; rr(c, -9, -35, 17, 30, 9); c.fill();
  c.fillStyle = bump; for (const [a, b] of [[-5, -12], [4, -9], [-3, -30], [5, -17], [-6, -22]]) { c.beginPath(); c.arc(a, b, 1, 0, 6.3); c.fill(); }
  c.save(); c.translate(0, -37); c.rotate(tilt); c.translate(0, 37);
  c.fillStyle = '#ffcf4a'; c.fillRect(-6.5, -38.5, 13, 3.6);
  c.beginPath(); c.moveTo(-6.5, -38.5); c.lineTo(-5.5, -43); c.lineTo(-3, -38.5); c.lineTo(0, -44.5); c.lineTo(3, -38.5); c.lineTo(5.5, -43); c.lineTo(6.5, -38.5); c.fill();
  c.fillStyle = '#e74c3c'; c.beginPath(); c.arc(0, -36.8, 1, 0, 6.3); c.fill(); c.fillStyle = '#3498db'; c.beginPath(); c.arc(-4, -36.8, 0.8, 0, 6.3); c.arc(4, -36.8, 0.8, 0, 6.3); c.fill();
  c.restore();
  c.fillStyle = '#fff'; c.beginPath(); c.ellipse(-3.4, -27, 2.4, 2.8, 0, 0, 6.3); c.ellipse(3.4, -27, 2.4, 2.8, 0, 0, 6.3); c.fill();
  if (dizzy) { c.strokeStyle = '#1a1a1a'; c.lineWidth = 0.7; for (const ex of [-3.4, 3.4]) { c.beginPath(); for (let a = 0; a < 9; a += 0.5) c.lineTo(ex + Math.cos(a + G.t * 8) * a * 0.18, -26.8 + Math.sin(a + G.t * 8) * a * 0.18); c.stroke(); } }
  else { c.fillStyle = '#1a1a1a'; c.beginPath(); c.arc(-3.4 + lk * 1.1, -26.6, 1.1, 0, 6.3); c.arc(3.4 + lk * 1.1, -26.6, 1.1, 0, 6.3); c.fill(); }
  c.strokeStyle = '#1a1a1a'; c.lineWidth = 1.1; c.lineCap = 'round'; c.beginPath(); c.moveTo(-6, -31.5); c.lineTo(-1.6, -30); c.moveTo(6, -31.5); c.lineTo(1.6, -30); c.stroke();
  c.strokeStyle = pal.must; c.lineWidth = 1.8; c.beginPath(); c.moveTo(0, -21.5); c.quadraticCurveTo(-4, -23.5, -6.5, -21.5); c.quadraticCurveTo(-8, -20, -7, -19); c.moveTo(0, -21.5); c.quadraticCurveTo(4, -23.5, 6.5, -21.5); c.quadraticCurveTo(8, -20, 7, -19); c.stroke();
  c.strokeStyle = '#1a1a1a'; c.lineWidth = 0.8; c.beginPath(); c.arc(0, -16.5, 2.2, 1.2 * Math.PI, 1.8 * Math.PI); c.stroke();
  c.fillStyle = body; c.beginPath(); c.ellipse(-9.5, -15, 1.8, 3, 0.3, 0, 6.3); c.ellipse(9.5, -15, 1.8, 3, -0.3, 0, 6.3); c.fill();
}
function drawBoss(c, b) {
  if (b.st === 'gone') return;
  if (b.type !== 'king') { (BOSS_ART[b.type])(c, b); bossPips(c, b); return; }
  const fl = b.flash > 0 && (b.flash >> 1) % 2, sq = b.squash, lk = clamp((P.x + PW / 2 - b.x) / 60, -1, 1) * b.face;
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(b.x, b.sy - 0.5, 11 * (1 + (b.sy - b.y) / -200), 2, 0, 0, 6.3); c.fill();
  c.save(); c.translate(b.x, b.y); c.scale(b.face / sq, sq);
  if (b.st === 'dead') { c.rotate(0); }
  c.fillStyle = '#2f5a26'; c.beginPath(); c.ellipse(-4.5, -2.2, 3.4, 2.2, 0, 0, 6.3); c.ellipse(4.5, -2.2, 3.4, 2.2, 0, 0, 6.3); c.fill();
  c.fillStyle = '#8f2d2d'; c.beginPath(); c.moveTo(-9, -30); c.quadraticCurveTo(-15, -14, -13, -3); c.lineTo(-6, -4); c.fill();
  c.fillStyle = '#f2e6c8'; for (let y = -26; y < -4; y += 4) { c.beginPath(); c.arc(-12 + (y + 26) * 0.04, y, 1, 0, 6.3); c.fill(); }
  const pal = fl ? { body: '#ffffff', bump: '#ffffff', dk: '#f0f0f0', must: '#ffffff' } : { body: '#5fae4d', bump: '#8fd46f', dk: '#3f8536', must: '#5a3a1e' };
  kingBody(c, lk, pal, (3 - b.hp) * 0.16 * (b.st === 'dead' ? 2 : 1), b.st === 'dizzy' || b.st === 'dead');
  if (b.st === 'throw' && b.t < 0.22) { c.fillStyle = 'rgba(200,240,220,.7)'; rr(c, 6, -46, 7, 8, 2); c.fill(); c.fillStyle = '#ffd34d'; c.fillRect(5.6, -47.4, 7.8, 2); }
  if (b.st === 'idle' && b.t > 0.75 / b.mul - 0.3) { c.fillStyle = '#ffffff'; c.font = '700 9px Fredoka, ui-rounded, sans-serif'; c.textAlign = 'center'; c.fillText('!', 0, -50); }
  c.restore();
  if (b.st === 'dizzy' || b.st === 'dead') { c.fillStyle = '#ffe27a'; for (let i = 0; i < 3; i++) { const a = G.t * 4 + i * 2.1; star(c, b.x + Math.cos(a) * 9, b.y - 48 + Math.sin(a) * 2.5, 2.4); } }
  if (b.st !== 'wait' && b.st !== 'dead') for (let i = 0; i < 3; i++) { const x = b.x - 7 + i * 7, y = b.y - 56; c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.arc(x, y, 2.6, 0, 6.3); c.fill(); if (i < b.hp) { c.fillStyle = '#ffd34d'; c.beginPath(); c.arc(x, y, 1.9, 0, 6.3); c.fill(); } }
}

const bossFl = b => b.flash > 0 && (b.flash >> 1) % 2;
function bossPips(c, b) {
  if (b.st === 'wait' || b.st === 'dead') return;
  const h = BOSSES[b.type].box(b), y = h[1] - 12;
  const n = b.maxHp || 3; for (let i = 0; i < n; i++) { const x = b.x - (n - 1) * 3.5 + i * 7; c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.arc(x, y, 2.6, 0, 6.3); c.fill(); if (i < b.hp) { c.fillStyle = b.hp <= n / 2 && n > 3 ? '#ff8a5a' : '#ffd34d'; c.beginPath(); c.arc(x, y, 1.9, 0, 6.3); c.fill(); } }
  if (BOSSES[b.type].vuln(b) || b.st === 'dead') { c.fillStyle = '#ffe27a'; for (let i = 0; i < 3; i++) { const a = G.t * 4 + i * 2.1; star(c, b.x + Math.cos(a) * 9, y - 7 + Math.sin(a) * 2.5, 2.2); } }
}
function eyes(c, x, y, r, lk, dizzy, col) {
  c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x - r * 1.3, y, r, r * 1.15, 0, 0, 6.3); c.ellipse(x + r * 1.3, y, r, r * 1.15, 0, 0, 6.3); c.fill();
  if (dizzy) { c.strokeStyle = '#1a1a1a'; c.lineWidth = 0.7; for (const ex of [x - r * 1.3, x + r * 1.3]) { c.beginPath(); for (let a = 0; a < 9; a += 0.5) c.lineTo(ex + Math.cos(a + G.t * 8) * a * r * 0.08, y + Math.sin(a + G.t * 8) * a * r * 0.08); c.stroke(); } }
  else { c.fillStyle = col || '#1a1a1a'; c.beginPath(); c.arc(x - r * 1.3 + lk * r * 0.45, y + 0.3, r * 0.48, 0, 6.3); c.arc(x + r * 1.3 + lk * r * 0.45, y + 0.3, r * 0.48, 0, 6.3); c.fill(); }
}
const BOSS_ART = {
  knight(c, b) {
    const rm = G.rooms[b.room], M = BOSSES.knight.mirrors(rm);
    for (const [mx, my] of M) { // the mirrors it travels through
      const glow = (b.st === 'hidden' || b.st === 'vanish') ? 0.5 + Math.sin(G.t * 10) * 0.3 : 0.15, near = Math.hypot(b.x - mx, b.y - 15 - my) < 4 && b.st === 'emerge';
      c.fillStyle = '#4c4870'; rr(c, mx - 9, my - 17, 18, 34, 8); c.fill(); c.fillStyle = near ? '#ffffff' : '#bfe8ff'; rr(c, mx - 7, my - 15, 14, 30, 6); c.fill();
      c.fillStyle = 'rgba(160,120,255,' + glow + ')'; rr(c, mx - 7, my - 15, 14, 30, 6); c.fill(); c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(mx - 4, my - 11, 1.5, 12);
    }
    if (b.st === 'hidden') return;
    const fl = bossFl(b), stuck = b.st === 'stuck' || b.st === 'dead', a = b.st === 'vanish' ? 1 - b.t / 0.45 : b.st === 'emerge' ? Math.min(1, b.t / 0.3) : 1;
    c.save(); c.globalAlpha = Math.max(0.05, a);
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(b.x, b.sy - 0.5, 11, 2, 0, 0, 6.3); c.fill();
    c.translate(b.x, b.y); c.scale(b.face, 1); if (b.st === 'lunge' || b.st === 'drop') c.rotate(0.25);
    const body = fl ? '#fff' : '#c9c6e8', dark = fl ? '#fff' : '#6c68a0';
    c.fillStyle = dark; c.fillRect(-6, -9, 4, 9); c.fillRect(2, -9, 4, 9);
    c.fillStyle = body; rr(c, -8, -24, 16, 16, 4); c.fill(); c.fillStyle = dark; c.fillRect(-8, -14, 16, 2);
    c.fillStyle = body; rr(c, -7, -33, 14, 11, 5); c.fill(); c.fillStyle = '#1a1626'; c.fillRect(-5, -29, 10, 2.4);
    c.fillStyle = stuck ? '#ffe066' : '#9ff3ff'; c.fillRect(-4 + (stuck ? 0 : 2), -28.6, 2, 1.6); c.fillRect(1 + (stuck ? 0 : 2), -28.6, 2, 1.6);
    c.fillStyle = '#b48cff'; c.beginPath(); c.moveTo(-2, -33); c.quadraticCurveTo(-1, -40, 4, -38); c.quadraticCurveTo(1, -36, 1, -33); c.fill();
    c.fillStyle = fl ? '#fff' : '#e8f6ff'; rr(c, -12, -24, 6, 14, 3); c.fill(); c.fillStyle = '#9ff3ff'; c.fillRect(-11, -21, 1.2, 8);
    if (stuck) { c.fillStyle = '#d8dde6'; c.save(); c.translate(9, -2); c.rotate(0.3); c.fillRect(-1, -4, 2, 14); c.fillStyle = '#ffd34d'; c.fillRect(-3, -5, 6, 2); c.restore(); }
    else { c.fillStyle = '#d8dde6'; c.save(); c.translate(8, -18); c.rotate(b.st === 'lunge' ? 1.3 : -0.4); c.fillRect(-1, -16, 2, 16); c.fillStyle = '#ffd34d'; c.fillRect(-3, -1, 6, 2); c.restore(); }
    c.restore();
    if (b.st === 'emerge') { c.fillStyle = '#fff'; c.font = '700 9px Fredoka, ui-rounded, sans-serif'; c.textAlign = 'center'; c.fillText('!', b.x, b.y - 42); }
  },
  spider(c, b) {
    const rm = G.rooms[b.room], fl = bossFl(b), stuck = b.st === 'stuck' || b.st === 'dead', wob = b.st === 'warn' ? Math.sin(G.t * 50) * 1.2 : 0;
    c.strokeStyle = 'rgba(255,240,240,.7)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(b.x, rm.y + TS); c.lineTo(b.x, b.y - 8); c.stroke();
    if (stuck) { c.fillStyle = 'rgba(200,30,80,.75)'; c.beginPath(); c.ellipse(b.x, b.sy - 1, 22, 3.5, 0, 0, 6.3); c.fill(); }
    c.save(); c.translate(b.x + wob, b.y);
    c.strokeStyle = fl ? '#fff' : '#3a1a24'; c.lineWidth = 1.6; c.lineCap = 'round';
    for (let i = 0; i < 4; i++) for (const d of [-1, 1]) { const ph = Math.sin(G.t * 9 + i) * (stuck ? 0.5 : 2); c.beginPath(); c.moveTo(d * 6, -2 + i * 2); c.quadraticCurveTo(d * 14, -10 + i * 4 + ph, d * (17 - i), 6 + i * 2); c.stroke(); }
    c.fillStyle = fl ? '#fff' : '#c8325a'; c.beginPath(); c.ellipse(0, 0, 10, 9, 0, 0, 6.3); c.fill();
    c.fillStyle = fl ? '#fff' : '#ff7eb6'; c.beginPath(); c.ellipse(-3, -3, 4, 3, -0.4, 0, 6.3); c.fill();
    c.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(-4.5 + i * 3, 2, 1.4, 0, 6.3); c.fill(); }
    eyes(c, 0, 2, 1.3, clamp((P.x - b.x) / 60, -1, 1), stuck);
    c.fillStyle = '#ffd34d'; c.beginPath(); c.moveTo(-4, -8); c.lineTo(-2, -12); c.lineTo(0, -9); c.lineTo(2, -12); c.lineTo(4, -8); c.fill();
    c.restore();
    if (b.st === 'warn') { c.fillStyle = '#fff'; c.font = '700 9px Fredoka, ui-rounded, sans-serif'; c.textAlign = 'center'; c.fillText('!', b.x, b.y - 16); }
  },
  golem(c, b) {
    const fl = bossFl(b), dz = b.st === 'dizzy' || b.st === 'dead', sq = b.squash, wob = b.st === 'windup' ? Math.sin(G.t * 40) * 1.2 : 0;
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(b.x, b.sy - 0.5, 16, 2.4, 0, 0, 6.3); c.fill();
    c.save(); c.translate(b.x + wob, b.y); c.scale(b.face / sq, sq);
    const cols = fl ? ['#fff', '#fff', '#fff', '#fff'] : ['#e05a8a', '#4aa8ff', '#ffd23f', '#9ad27a'];
    c.fillStyle = fl ? '#fff' : '#d9d4e8'; rr(c, -15, -30, 30, 28, 10); c.fill();
    for (let i = 0; i < 9; i++) { const a = i * 2.39, rx = Math.cos(a) * (6 + i % 3 * 3), ry = -16 + Math.sin(a) * (7 + i % 2 * 3); c.fillStyle = cols[i % 4]; rr(c, rx - 4, ry - 2.5, 8, 5, 2); c.fill(); }
    c.fillStyle = fl ? '#fff' : '#bdb6d2'; c.beginPath(); c.ellipse(-8, -2, 5, 2.6, 0, 0, 6.3); c.ellipse(8, -2, 5, 2.6, 0, 0, 6.3); c.fill();
    c.fillStyle = 'rgba(40,30,60,.85)'; rr(c, -9, -25, 18, 10, 4); c.fill();
    eyes(c, 0, -20.5, 2.6, clamp((P.x - b.x) / 60, -1, 1) * b.face, dz);
    c.strokeStyle = '#1a1a1a'; c.lineWidth = 1; c.beginPath(); c.moveTo(-6, -25.5); c.lineTo(-1.5, -24); c.moveTo(6, -25.5); c.lineTo(1.5, -24); c.stroke();
    c.fillStyle = '#f2ead6'; c.beginPath(); c.ellipse(0, -31, 6, 2.2, 0, 0, 6.3); c.fill(); c.fillStyle = '#e05a8a'; c.fillRect(-1, -35, 2, 4);
    if (b.st === 'windup' || b.st === 'idle' && b.t > 0.9 / b.mul - 0.3) { c.fillStyle = '#fff'; c.font = '700 9px Fredoka, ui-rounded, sans-serif'; c.textAlign = 'center'; c.fillText('!', 0, -40); }
    c.restore();
  },
  batqueen(c, b) {
    const fl = bossFl(b), tired = b.st === 'tired' || b.st === 'dead', flap = tired ? 0.15 : Math.sin(G.t * (b.st === 'swoop' ? 26 : 14));
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(b.x, b.sy - 0.5, 10, 2, 0, 0, 6.3); c.fill();
    c.save(); c.translate(b.x, b.y); c.scale(b.face, 1);
    const wing = fl ? '#fff' : '#5b7fb8', wing2 = fl ? '#fff' : '#9ec8f0';
    for (const d of [-1, 1]) { c.fillStyle = wing; c.beginPath(); c.moveTo(d * 5, -3); c.quadraticCurveTo(d * 16, -14 + flap * 9, d * 24, -4 + flap * 10); c.lineTo(d * 19, 0 + flap * 5); c.lineTo(d * 15, -1 + flap * 3); c.lineTo(d * 10, 3); c.closePath(); c.fill(); c.strokeStyle = wing2; c.lineWidth = 0.7; c.beginPath(); c.moveTo(d * 6, -2); c.lineTo(d * 19, -4 + flap * 8); c.stroke(); }
    c.fillStyle = fl ? '#fff' : '#3a4f7a'; c.beginPath(); c.ellipse(0, 0, 8, 9, 0, 0, 6.3); c.fill();
    c.fillStyle = fl ? '#fff' : '#cfe8ff'; c.beginPath(); c.ellipse(0, 3, 4.5, 5, 0, 0, 6.3); c.fill();
    c.fillStyle = fl ? '#fff' : '#3a4f7a'; c.beginPath(); c.moveTo(-6, -6); c.lineTo(-4.5, -13); c.lineTo(-2, -7); c.moveTo(6, -6); c.lineTo(4.5, -13); c.lineTo(2, -7); c.fill();
    c.fillStyle = '#bff6ff'; c.beginPath(); c.moveTo(-4, -8); c.lineTo(-2.5, -13); c.lineTo(0, -9); c.lineTo(2.5, -13); c.lineTo(4, -8); c.fill();
    eyes(c, 0, -2.5, 2, clamp((P.x - b.x) / 60, -1, 1) * b.face, tired, '#c0392b');
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-2, 2.5); c.lineTo(-1.2, 4.6); c.lineTo(-0.4, 2.5); c.moveTo(0.4, 2.5); c.lineTo(1.2, 4.6); c.lineTo(2, 2.5); c.fill();
    if (b.st === 'aim') { c.fillStyle = '#fff'; c.font = '700 9px Fredoka, ui-rounded, sans-serif'; c.textAlign = 'center'; c.fillText('!', 0, -18); }
    c.restore();
    if (tired && b.st !== 'dead') { c.fillStyle = 'rgba(220,240,255,.8)'; c.font = '700 7px Fredoka, ui-rounded, sans-serif'; c.textAlign = 'center'; c.fillText('z', b.x + 10 + Math.sin(G.t * 2) * 2, b.y - 14 - (G.t * 6) % 6); }
  },
  totem(c, b) {
    const fl = bossFl(b), n = Math.max(b.hp, b.st === 'dead' ? 0 : 1), cols = [['#87905e', '#c4cf92'], ['#7a6a4a', '#c0a870'], ['#5d7a6a', '#a8d0b8']];
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(b.x, b.sy - 0.5, 15, 2.4, 0, 0, 6.3); c.fill();
    c.save(); c.translate(b.x, b.y);
    c.fillStyle = '#4f3a22'; rr(c, -15, -14, 30, 14, 3); c.fill(); c.fillStyle = '#6fc844'; for (let i = -12; i < 14; i += 5) { c.beginPath(); c.ellipse(i, -13, 3, 1.6, 0.4, 0, 6.3); c.fill(); }
    for (let i = 0; i < n; i++) {
      const y = -14 - (i + 1) * 16, cc = cols[i % 3], open = i === n - 1 && b.st === 'open';
      c.fillStyle = fl ? '#fff' : cc[0]; rr(c, -13, y, 26, 16, 3); c.fill(); c.fillStyle = fl ? '#fff' : cc[1]; c.fillRect(-13, y, 26, 2.5);
      c.fillStyle = '#26200f'; rr(c, -9, y + 4, 7, 5, 1.5); c.fill(); rr(c, 2, y + 4, 7, 5, 1.5); c.fill();
      const glow = open ? '#ffe066' : (b.st === 'volley' && (b.n % n) === i && b.t > 0.4 / b.mul) ? '#b6ff7a' : '#e05a3a';
      c.fillStyle = glow; c.beginPath(); c.arc(-5.5, y + 6.5, 1.5, 0, 6.3); c.arc(5.5, y + 6.5, 1.5, 0, 6.3); c.fill();
      c.fillStyle = '#26200f'; rr(c, -6, y + 11, 12, 3, 1); c.fill();
      if (open) { c.fillStyle = '#ffe066'; c.globalAlpha = 0.5 + Math.sin(G.t * 10) * 0.3; rr(c, -14, y - 1, 28, 18, 4); c.strokeStyle = '#ffe066'; c.lineWidth = 1.2; c.stroke(); c.globalAlpha = 1; }
      c.fillStyle = '#4f8f34'; c.beginPath(); c.ellipse(i % 2 ? 11 : -11, y + 13, 3.4, 1.5, i % 2 ? -0.5 : 0.5, 0, 6.3); c.fill();
    }
    if (n) { const y = -14 - n * 16; c.fillStyle = '#6fc844'; for (let i = 0; i < 5; i++) { c.save(); c.translate(-6 + i * 3, y); c.rotate(-0.8 + i * 0.4); c.beginPath(); c.ellipse(0, -5, 1.8, 5, 0, 0, 6.3); c.fill(); c.restore(); } }
    c.restore();
  },
  puffer(c, b) {
    const fl = bossFl(b), r = BOSSES.puffer.r(b), limp = b.st === 'limp' || b.st === 'dead';
    c.save(); c.translate(b.x, b.y); c.scale(b.face, 1); if (limp) c.rotate(Math.sin(G.t * 2) * 0.2 + 0.3);
    c.fillStyle = fl ? '#fff' : '#e0a040'; c.beginPath(); c.moveTo(-r + 1, 0); c.lineTo(-r - 7, -6); c.lineTo(-r - 5, 0); c.lineTo(-r - 7, 6); c.fill();
    if (r > 15) { c.fillStyle = fl ? '#fff' : '#f5e6b0'; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; c.beginPath(); c.moveTo(Math.cos(a - 0.12) * r, Math.sin(a - 0.12) * r); c.lineTo(Math.cos(a) * (r + 5), Math.sin(a) * (r + 5)); c.lineTo(Math.cos(a + 0.12) * r, Math.sin(a + 0.12) * r); c.fill(); } }
    c.fillStyle = fl ? '#fff' : '#f0c050'; c.beginPath(); c.arc(0, 0, r, 0, 6.3); c.fill();
    c.fillStyle = fl ? '#fff' : '#fff1c8'; c.beginPath(); c.ellipse(0, r * 0.35, r * 0.75, r * 0.5, 0, 0, 6.3); c.fill();
    c.fillStyle = 'rgba(160,100,30,.6)'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(-r * 0.4 + i * r * 0.2, -r * 0.45 + (i % 2) * 3, 1.3, 0, 6.3); c.fill(); }
    eyes(c, r * 0.25, -r * 0.2, Math.max(2.2, r * 0.17), 0.6, limp);
    c.fillStyle = '#c0392b'; c.beginPath(); c.ellipse(r * 0.75, r * 0.15, 2, b.st === 'inflate' ? 2.6 : 1.4, 0, 0, 6.3); c.fill();
    c.fillStyle = fl ? '#fff' : '#e0a040'; c.beginPath(); c.ellipse(-r * 0.1, r * 0.3, 4, 2, 0.8 + Math.sin(G.t * 9) * 0.3, 0, 6.3); c.fill();
    c.restore();
  },
  press(c, b) {
    const fl = bossFl(b), stuck = b.st === 'stuck' || b.st === 'dead', rm = G.rooms[b.room], top = rm.y + TS;
    c.fillStyle = '#4c3a25'; c.fillRect(b.x - 3, top, 6, b.y - 34 - top); c.fillStyle = '#e2c493'; c.fillRect(b.x - 1, top, 1.2, b.y - 34 - top);
    c.fillStyle = '#5a4430'; c.fillRect(rm.x + TS, top, rm.w - TS * 2, 4); c.fillStyle = '#9c7f5c'; rr(c, b.x - 8, top - 1, 16, 7, 2); c.fill();
    c.save(); c.translate(b.x + (b.st === 'warn' ? Math.sin(G.t * 50) : 0), b.y);
    c.fillStyle = fl ? '#fff' : '#7a6248'; rr(c, -20, -34, 40, 26, 4); c.fill();
    c.fillStyle = fl ? '#fff' : '#c79a5a'; c.fillRect(-20, -34, 40, 3);
    c.fillStyle = fl ? '#fff' : '#4a3a2a'; rr(c, -21, -9, 42, 9, 2); c.fill(); c.fillStyle = '#e0e6ee'; for (let x = -18; x < 20; x += 6) c.fillRect(x, -2, 3, 2);
    c.fillStyle = '#2b2118'; rr(c, -14, -28, 28, 13, 3); c.fill();
    eyes(c, 0, -21.5, 3, clamp((P.x - b.x) / 60, -1, 1), stuck);
    c.strokeStyle = '#1a1a1a'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-9, -27); c.lineTo(-3, -25); c.moveTo(9, -27); c.lineTo(3, -25); c.stroke();
    c.fillStyle = stuck ? '#ffe066' : '#b0b8c4'; c.beginPath(); c.arc(0, -36, 4, Math.PI, 0); c.fill(); c.fillStyle = stuck ? '#fff6c0' : '#e0e6ee'; c.fillRect(-1, -39, 2, 3);
    if (b.st === 'warn') { c.fillStyle = (G.t * 12 | 0) % 2 ? '#ff4f6d' : '#ffd23f'; c.beginPath(); c.arc(-16, -30, 2, 0, 6.3); c.arc(16, -30, 2, 0, 6.3); c.fill(); }
    if (stuck && b.st !== 'dead') { c.fillStyle = '#fff'; c.font = '700 6px Fredoka, ui-rounded, sans-serif'; c.textAlign = 'center'; c.fillText('BOLT', 0, -42); }
    c.restore();
  },
  gull(c, b) {
    const fl = bossFl(b), roost = b.st === 'roost' || b.st === 'dead', flap = roost ? 0 : Math.sin(G.t * 16);
    c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(b.x, b.sy - 0.5, 9, 1.8, 0, 0, 6.3); c.fill();
    c.save(); c.translate(b.x, b.y); c.scale(b.face, 1);
    const wcol = fl ? '#fff' : '#9aa2bc';
    if (roost) { c.fillStyle = wcol; c.beginPath(); c.ellipse(-3, -1, 10, 5, -0.2, 0, 6.3); c.fill(); c.strokeStyle = '#ffb347'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(-2, 6); c.lineTo(-2, 10); c.moveTo(3, 6); c.lineTo(3, 10); c.stroke(); }
    else for (const d of [-1, 1]) { c.fillStyle = wcol; c.beginPath(); c.moveTo(d * 3, -2); c.quadraticCurveTo(d * 12, -12 + flap * 10, d * 24, -6 + flap * 12); c.quadraticCurveTo(d * 14, 0, d * 3, 3); c.fill(); c.fillStyle = '#3a4058'; c.beginPath(); c.moveTo(d * 20, -5 + flap * 11); c.lineTo(d * 24, -6 + flap * 12); c.lineTo(d * 19, -2 + flap * 8); c.fill(); }
    c.fillStyle = fl ? '#fff' : '#f4f6fb'; c.beginPath(); c.ellipse(0, 0, 9, 7, 0, 0, 6.3); c.fill(); c.beginPath(); c.arc(7, -6, 5, 0, 6.3); c.fill();
    c.fillStyle = '#ffb347'; c.beginPath(); c.moveTo(11, -7); c.lineTo(17, -5); c.lineTo(11, -4); c.fill(); c.fillStyle = '#e05a3a'; c.beginPath(); c.arc(14.5, -5, 0.9, 0, 6.3); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(8, -7.5, 2.2, 0, 6.3); c.fill();
    if (roost) { c.strokeStyle = '#1a1a1a'; c.lineWidth = 0.7; c.beginPath(); for (let a = 0; a < 9; a += 0.5) c.lineTo(8 + Math.cos(a + G.t * 8) * a * 0.18, -7.5 + Math.sin(a + G.t * 8) * a * 0.18); c.stroke(); }
    else { c.fillStyle = '#1a1a1a'; c.beginPath(); c.arc(8.8, -7.5, 1.1, 0, 6.3); c.fill(); c.strokeStyle = '#1a1a1a'; c.lineWidth = 1; c.beginPath(); c.moveTo(5.5, -10.5); c.lineTo(10.5, -9); c.stroke(); }
    c.fillStyle = '#3a4058'; c.beginPath(); c.moveTo(-8, -1); c.lineTo(-15, -3); c.lineTo(-14, 2); c.fill();
    c.restore();
  }
};

/* ---------- Part 2 mechanics ---------- */
const PORTAL_SYM = { j: 'tri', k: 'dot', J: 'star' };
function drawPortal(c, p) {
  const col = PORTALCOL[p.ch], x = p.x, y = p.y - 16, w = 1 + Math.sin(G.t * 3 + p.x) * 0.04;
  c.save(); c.translate(x, y);
  c.fillStyle = 'rgba(10,6,20,.85)'; c.beginPath(); c.ellipse(0, 0, 6.5 * w, 15, 0, 0, 6.3); c.fill();
  for (let i = 0; i < 3; i++) { const a = G.t * 2.2 + i * 2.1; c.strokeStyle = col; c.globalAlpha = 0.35 + i * 0.15; c.lineWidth = 1; c.beginPath(); c.ellipse(0, 0, 4.5 - i, 12 - i * 3, 0, a, a + 3.5); c.stroke(); }
  c.globalAlpha = 1; c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); c.ellipse(0, 0, 7 * w, 16, 0, 0, 6.3); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 0.7; c.beginPath(); c.ellipse(0, 0, 7 * w, 16, 0, -2.6, -1.4); c.stroke();
  c.fillStyle = col; const sym = PORTAL_SYM[p.ch];
  if (sym === 'tri') { c.beginPath(); c.moveTo(0, -21); c.lineTo(3, -16.5); c.lineTo(-3, -16.5); c.fill(); }
  else if (sym === 'dot') { c.beginPath(); c.arc(0, -19, 2.2, 0, 6.3); c.fill(); }
  else star(c, 0, -19, 2.8);
  c.restore();
}
function drawPad(c, x, y, dir) {
  const on = dir < 0 ? '#ff7eb6' : '#7ed6ff', ph = (G.t * 1.4) % 1;
  c.fillStyle = dir < 0 ? 'rgba(255,126,182,.12)' : 'rgba(126,214,255,.12)'; c.fillRect(x, y, 16, 16);
  c.strokeStyle = on; c.lineWidth = 1.4; c.lineJoin = 'round';
  for (let i = 0; i < 2; i++) { const o = ((ph + i * 0.5) % 1) * 12, yy = dir < 0 ? y + 14 - o : y + 2 + o; c.globalAlpha = Math.sin(((ph + i * 0.5) % 1) * Math.PI); c.beginPath(); c.moveTo(x + 4, yy - 3 * dir); c.lineTo(x + 8, yy); c.lineTo(x + 12, yy - 3 * dir); c.stroke(); }
  c.globalAlpha = 1;
}
function drawTides(c, x0, x1, y1) {
  for (const td of G.tides) {
    if (td.x > x1 || td.x + td.w < x0) continue;
    const top = tideLevel(td), r = G.rooms[td.room], bot = r.y + r.h; if (top > bot) continue;
    const ty0 = Math.floor(top / TS), tx0 = td.x / TS, gr = c.createLinearGradient(0, top, 0, bot);
    gr.addColorStop(0, 'rgba(190,230,60,.55)'); gr.addColorStop(1, 'rgba(90,120,20,.8)'); c.fillStyle = gr;
    for (let ty = ty0; ty < bot / TS; ty++) for (let tx = tx0; tx < tx0 + RW; tx++) {
      if (isSolidStatic(tx, ty)) continue; let n = 1; while (tx + n < tx0 + RW && !isSolidStatic(tx + n, ty)) n++;
      const y = ty === ty0 ? top : ty * TS; c.fillRect(tx * TS, y, n * TS, (ty + 1) * TS - y); tx += n - 1;
    }
    c.strokeStyle = 'rgba(235,255,150,.9)'; c.lineWidth = 1.2; c.beginPath();
    for (let tx = tx0; tx < tx0 + RW; tx++) { if (isSolidStatic(tx, ty0)) continue; const xa = tx * TS; c.moveTo(xa, top + Math.sin(G.t * 3 + xa * 0.12) * 1.2); for (let k = 4; k <= 16; k += 4) c.lineTo(xa + k, top + Math.sin(G.t * 3 + (xa + k) * 0.12) * 1.2); }
    c.stroke();
    if (Math.random() < 0.15) { const bx = td.x + Math.random() * td.w; if (!isSolidStatic(Math.floor(bx / TS), ty0)) G.parts.push({ x: bx, y: top + 2, vx: 0, vy: -rnd(0.2, 0.6), l: 0.5, m: 0.5, s: rnd(1, 2), c: 'rgba(230,255,140,.8)', g: 0, type: 'dot' }); }
  }
}

/* ---------- new mechanics ---------- */
function drawSwitchBlock(c, x, y, orange, solid) {
  const col = orange ? '#ff9f43' : '#3fc9b4', dk = orange ? '#8a4a14' : '#17665a';
  if (solid) {
    c.fillStyle = dk; c.fillRect(x, y, 16, 16); c.fillStyle = col; c.fillRect(x + 1, y + 1, 14, 14);
    c.save(); c.beginPath(); c.rect(x + 1, y + 1, 14, 14); c.clip(); c.fillStyle = dk;
    if (orange) for (let i = -16; i < 16; i += 6) { c.beginPath(); c.moveTo(x + i, y + 16); c.lineTo(x + i + 3, y + 16); c.lineTo(x + i + 19, y); c.lineTo(x + i + 16, y); c.fill(); }
    else for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { c.beginPath(); c.arc(x + 3.5 + i * 4.5, y + 3.5 + j * 4.5, 1.2, 0, 6.3); c.fill(); }
    c.restore(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x + 1, y + 1, 14, 1.5);
  } else {
    c.strokeStyle = col; c.globalAlpha = 0.55; c.lineWidth = 1; c.setLineDash([2, 2]); c.strokeRect(x + 1.5, y + 1.5, 13, 13); c.setLineDash([]);
    c.fillStyle = col; if (orange) { c.fillRect(x + 5, y + 7.5, 6, 1); } else { c.beginPath(); c.arc(x + 8, y + 8, 1.2, 0, 6.3); c.fill(); }
    c.globalAlpha = 1;
  }
}
function drawLever(c, lv) {
  const x = lv.x, y = lv.y, a = G.sw ? 0.6 : -0.6;
  c.fillStyle = '#4a3a2a'; rr(c, x - 6, y - 4, 12, 4, 1.5); c.fill();
  c.save(); c.translate(x, y - 3); c.rotate(a); c.strokeStyle = '#d8dde6'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -11); c.stroke();
  c.fillStyle = G.sw ? '#ff9f43' : '#3fc9b4'; c.beginPath(); c.arc(0, -11.5, 2.6, 0, 6.3); c.fill(); c.restore();
}
function drawFan(c, x, y, th) {
  c.fillStyle = '#3a4058'; c.fillRect(x, y, 16, 16); c.fillStyle = '#6c7594'; c.fillRect(x + 1, y + 1, 14, 4);
  const a = G.t * 22; c.fillStyle = '#d0d6e8';
  for (let i = 0; i < 3; i++) { const w = Math.cos(a + i * 2.09) * 6; c.fillRect(x + 8 - Math.abs(w) / 2 + w / 2 - (w < 0 ? 0 : 0), y + 1.5, Math.max(1, Math.abs(w)), 2.5); }
  c.fillStyle = '#ffe9a8'; c.fillRect(x + 7, y + 1.5, 2, 2.5);
  c.fillStyle = '#26304a'; for (let i = 0; i < 4; i++) c.fillRect(x + 2 + i * 3.5, y + 7, 2, 7);
}
function drawUpdraft(c, f) {
  c.globalAlpha = 0.35; c.strokeStyle = '#d8f4ff'; c.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    const h = f.y1 - f.ytop, off = ((G.t * 70 + i * h / 4) % h), y = f.y1 - off, x = f.x - 5 + i * 3.3 + Math.sin(G.t * 4 + i) * 1.2;
    c.globalAlpha = 0.45 * Math.min(1, off / 20, (h - off) / 30); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 7); c.stroke();
  }
  c.globalAlpha = 1;
}
function drawWind(c, x, y, dir, tx, ty) {
  c.strokeStyle = 'rgba(230,245,255,.4)'; c.lineWidth = 0.8;
  for (let i = 0; i < 2; i++) {
    const ph = (G.t * 1.6 + hash(tx, ty + i) % 100 / 100) % 1, sx = x + (dir > 0 ? ph * 16 : 16 - ph * 16), sy = y + 4 + i * 8 + (hash(tx + i, ty) % 4);
    c.globalAlpha = Math.sin(ph * Math.PI); c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx - dir * 6, sy); c.stroke();
  }
  c.globalAlpha = 1;
}
function drawHousing(c, x, y, th, alt) {
  c.fillStyle = '#3a2c1c'; c.fillRect(x, y, 16, 16); c.fillStyle = alt ? '#8a6a44' : '#9c7f5c'; rr(c, x + 1, y + 1, 14, 14, 2); c.fill();
  c.fillStyle = '#e0e6ee'; for (const [a, b] of [[3, 3], [13, 3], [3, 13], [13, 13]]) { c.beginPath(); c.arc(x + a, y + b, 1, 0, 6.3); c.fill(); }
  c.fillStyle = '#2b2118'; c.fillRect(x + 5, y + 12, 6, 4);
}
function drawCrusher(c, cr, th) {
  const s = crusherState(cr), yb = crusherY(cr), jit = s === 1 ? (Math.random() - 0.5) * 1.4 : 0, x = cr.x + jit;
  c.fillStyle = '#6c7380'; c.fillRect(x - 2.5, cr.y0, 5, yb - cr.y0 - 7); c.fillStyle = '#b8c0cc'; c.fillRect(x - 1.5, cr.y0, 1, yb - cr.y0 - 7);
  c.fillStyle = '#4c3a25'; rr(c, x - 8, yb - 8, 16, 8, 1.5); c.fill(); c.fillStyle = '#c79a5a'; c.fillRect(x - 8, yb - 8, 16, 2);
  c.fillStyle = '#e0e6ee'; for (let i = -6; i < 7; i += 4) { c.beginPath(); c.moveTo(x + i - 1.5, yb); c.lineTo(x + i, yb + 2); c.lineTo(x + i + 1.5, yb); c.fill(); }
  c.fillStyle = s === 1 ? ((G.t * 14 | 0) % 2 ? '#ff4f6d' : '#ffd23f') : s >= 2 && s <= 3 ? '#ff4f6d' : '#5fd068'; c.beginPath(); c.arc(x, yb - 4.5, 1.4, 0, 6.3); c.fill();
}
function drawBubbleVent(c, v) {
  c.fillStyle = '#28536a'; rr(c, v.x - 6, v.y - 3, 12, 3, 1); c.fill(); c.fillStyle = '#bdeef5'; c.fillRect(v.x - 4, v.y - 3.5, 8, 1);
  if (Math.random() < 0.25) G.parts.push({ x: v.x + rnd(-4, 4), y: v.y - 4, vx: rnd(-0.15, 0.15), vy: rnd(-1.4, -0.8), l: 3, m: 3, s: rnd(1, 2.6), c: 'rgba(220,250,255,.85)', g: -0.005, type: 'bubble', top: v.top });
}
function drawWater(c, x0, x1, y1) {
  for (const id in G.rooms) {
    const r = G.rooms[id]; if (r.wy === Infinity || r.wy > y1 || r.x > x1 || r.x + r.w < x0) continue;
    const top = r.wy, bot = r.y + r.h, ty0 = Math.floor(top / TS), tx0 = r.x / TS, gr = c.createLinearGradient(0, top, 0, bot);
    gr.addColorStop(0, 'rgba(70,170,210,.34)'); gr.addColorStop(1, 'rgba(10,50,100,.55)'); c.fillStyle = gr;
    for (let ty = ty0; ty < (r.y + r.h) / TS; ty++) for (let tx = tx0; tx < tx0 + RW; tx++) {
      if (isSolidStatic(tx, ty)) continue;
      let n = 1; while (tx + n < tx0 + RW && !isSolidStatic(tx + n, ty)) n++;
      const y = ty === ty0 ? top : ty * TS; c.fillRect(tx * TS, y, n * TS, (ty + 1) * TS - y); tx += n - 1;
    }
    c.strokeStyle = 'rgba(210,250,255,.7)'; c.lineWidth = 1; c.beginPath();
    for (let tx = tx0; tx < tx0 + RW; tx++) { if (isSolidStatic(tx, ty0)) continue; const xa = tx * TS; c.moveTo(xa, top + Math.sin(G.t * 2.4 + xa * 0.09) * 1.3); for (let k = 4; k <= 16; k += 4) c.lineTo(xa + k, top + Math.sin(G.t * 2.4 + (xa + k) * 0.09) * 1.3); }
    c.stroke();
  }
}
function drawAir(c) {
  const n = 6, f = Math.max(0, G.air) * n, x = P.x + PW / 2 - (n - 1) * 3, y = P.y - 10, low = G.air < 0.34;
  for (let i = 0; i < n; i++) {
    const a = clamp(f - i, 0, 1); if (a <= 0) continue;
    c.strokeStyle = low ? ((G.t * 8 | 0) % 2 ? '#ff6b8a' : '#ffffff') : 'rgba(220,250,255,.95)'; c.lineWidth = 0.8; c.fillStyle = 'rgba(180,235,255,.35)';
    c.beginPath(); c.arc(x + i * 6, y, 2.4 * a, 0, 6.3); c.fill(); c.stroke();
  }
}

/* ---------- enemies ---------- */
function drawEnemy(c, e) {
  if (e.dead && e.k !== 'S' && e.k !== 'U') return;
  if (e.k === 'S') {
    if (e.dead) { if (e.t > 0.8 || (G.t * 10 | 0) % 2) { c.fillStyle = '#e8e0cf'; c.fillRect(e.x - 5, e.y - 2, 4, 1.6); c.fillRect(e.x + 1, e.y - 2.6, 4, 1.6); c.fillStyle = '#e85d9c'; c.beginPath(); c.moveTo(e.x - 2, e.y); c.lineTo(e.x + 2, e.y); c.lineTo(e.x + 0.5, e.y - 4); c.fill(); } return; }
    const hop = Math.abs(Math.sin(e.ph)) * 4, s = 1 - e.rf * 0.7 + Math.sin(e.rf * 12) * e.rf * 0.2;
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(e.x, e.y - 0.5, 5 - hop * 0.4, 1.3, 0, 0, 6.3); c.fill();
    c.save(); c.translate(e.x, e.y - hop); c.scale(e.dir * s, s); c.rotate(Math.sin(e.ph) * 0.12);
    c.fillStyle = '#ddd4c0'; rr(c, -4.2, -4, 8.4, 4, 1.6); c.fill();
    c.strokeStyle = '#9b9080'; c.lineWidth = 0.5; c.beginPath(); for (const tx of [-2, 0, 2]) { c.moveTo(tx, -4); c.lineTo(tx, -1.4); } c.stroke();
    c.fillStyle = '#f6f1e4'; c.beginPath(); c.arc(0, -7.6, 6, 0, 6.3); c.fill();
    c.fillStyle = 'rgba(0,0,0,.08)'; c.beginPath(); c.arc(1.5, -6.5, 5, -0.3, 2.2); c.fill();
    c.fillStyle = '#3a2a3a'; c.beginPath(); c.ellipse(-0.2, -7.8, 1.6, 2, 0, 0, 6.3); c.ellipse(3.6, -7.8, 1.5, 1.9, 0, 0, 6.3); c.fill();
    c.fillStyle = '#fff'; c.fillRect(0.2, -8.8, 0.7, 0.7); c.fillRect(3.9, -8.8, 0.7, 0.7);
    c.fillStyle = '#3a2a3a'; c.beginPath(); c.moveTo(1.7, -5.8); c.lineTo(2.6, -4.6); c.lineTo(0.9, -4.6); c.fill();
    c.fillStyle = '#e85d9c'; c.beginPath(); c.moveTo(-4, -12); c.lineTo(3, -13); c.lineTo(-1.8, -21); c.fill();
    c.fillStyle = '#ffd34d'; c.beginPath(); c.moveTo(-3.2, -14.2); c.lineTo(1.6, -14.8); c.lineTo(0.9, -16.2); c.lineTo(-2.6, -15.6); c.fill(); c.beginPath(); c.moveTo(-2.2, -17.6); c.lineTo(-0.2, -17.9); c.lineTo(-0.7, -19); c.lineTo(-1.9, -18.8); c.fill();
    c.fillStyle = '#5ad1ff'; c.beginPath(); c.arc(-1.8, -21.4, 1.5, 0, 6.3); c.fill();
    c.restore();
  } else if (e.k === 'N') {
    const sw = Math.sin(e.ph) * 2.2, f = P.x + PW / 2 < e.x ? -1 : 1;
    c.save(); c.translate(e.x, e.y); c.scale(f, 1);
    c.fillStyle = '#2f7a39'; c.beginPath(); c.ellipse(0, -2.4, 6.8, 2.6, 0, 0, 6.3); c.fill();
    c.fillStyle = '#5cb85c'; c.beginPath(); c.ellipse(0, -3.3, 6.2, 2.2, 0, 0, 6.3); c.fill();
    c.strokeStyle = '#5cb85c'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-2, -4); c.bezierCurveTo(-5, -9, sw * 0.5 + 3, -10, sw + 1.6, -14); c.stroke();
    c.strokeStyle = '#b6e68f'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-1.2, -4.5); c.bezierCurveTo(-3.8, -9, sw * 0.5 + 3.8, -10, sw + 2.6, -13.5); c.stroke();
    const bx = sw * 0.6 + 0.6, by = -10.5; c.fillStyle = '#e2453c'; c.beginPath(); c.moveTo(bx, by); c.lineTo(bx - 3, by - 1.8); c.lineTo(bx - 3, by + 1.8); c.closePath(); c.moveTo(bx, by); c.lineTo(bx + 3, by - 1.8); c.lineTo(bx + 3, by + 1.8); c.closePath(); c.fill(); c.fillStyle = '#ff7a6a'; c.beginPath(); c.arc(bx, by, 0.9, 0, 6.3); c.fill();
    c.fillStyle = '#5cb85c'; c.beginPath(); c.ellipse(sw + 2.6, -15.4, 3.8, 2.7, 0.1, 0, 6.3); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(sw + 3.4, -16.4, 1.3, 0, 6.3); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(sw + 3.8, -16.2, 0.65, 0, 6.3); c.fill();
    if ((G.t * 1.3 + e.sx * 0.1) % 2 < 0.25) { c.strokeStyle = '#ff4d6d'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(sw + 6, -15); c.lineTo(sw + 8.6, -14.8); c.lineTo(sw + 9.6, -15.8); c.moveTo(sw + 8.6, -14.8); c.lineTo(sw + 9.6, -13.9); c.stroke(); }
    c.restore();
  } else if (e.k === 'W') {
    c.strokeStyle = 'rgba(220,230,240,.55)'; c.lineWidth = 0.5; c.beginPath(); c.moveTo(e.x, e.anchor); c.lineTo(e.x, e.y); c.stroke();
    c.save(); c.translate(e.x, e.y + 4);
    c.strokeStyle = '#3b2350'; c.lineWidth = 1.1; c.lineCap = 'round';
    for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) { const a = (i - 1.5) * 0.45, w = Math.sin(G.t * 9 + i * 1.7 + sd) * 0.8; c.beginPath(); c.moveTo(sd * 2.5, 0); c.lineTo(sd * (6 + w), a * 6 - 2.5); c.lineTo(sd * (8 + w), a * 8 + 2); c.stroke(); }
    c.fillStyle = '#7a4aa0'; c.beginPath(); c.arc(0, -1.5, 4.6, 0, 6.3); c.fill(); c.fillStyle = '#9a6ac4'; c.beginPath(); c.arc(-1.4, -3, 1.6, 0, 6.3); c.fill();
    c.fillStyle = '#6a3f8e'; c.beginPath(); c.arc(0, 2.6, 2.8, 0, 6.3); c.fill();
    const lx = clamp((P.x + PW / 2 - e.x) / 40, -0.6, 0.6), ly = clamp((P.y - e.y) / 40, -0.5, 0.5);
    c.fillStyle = '#fff'; c.beginPath(); c.arc(-1.4, 2.4, 1.5, 0, 6.3); c.arc(1.4, 2.4, 1.5, 0, 6.3); c.fill();
    c.fillStyle = '#111'; c.beginPath(); c.arc(-1.4 + lx, 2.4 + ly, 0.7, 0, 6.3); c.arc(1.4 + lx, 2.4 + ly, 0.7, 0, 6.3); c.fill();
    c.restore();
  } else if (e.k === 'V') {
    const fl = Math.sin(G.t * 15 + e.sx);
    c.save(); c.translate(e.x, e.y); c.scale(e.dir, 1);
    c.fillStyle = '#6b5aa8';
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 2, -1); c.quadraticCurveTo(sd * 6, -5 - fl * 4, sd * 10.5, -2 - fl * 4.5); c.quadraticCurveTo(sd * 9, 0, sd * 8.5, 1.5 - fl * 2); c.quadraticCurveTo(sd * 6.5, 0.5, sd * 5.5, 2 - fl); c.quadraticCurveTo(sd * 4, 1, sd * 2, 1.5); c.fill(); }
    c.fillStyle = '#4b3c7a'; c.beginPath(); c.ellipse(0, 0, 3.3, 3.5, 0, 0, 6.3); c.fill();
    c.beginPath(); c.moveTo(-2.4, -2); c.lineTo(-1.8, -5); c.lineTo(-0.6, -2.8); c.moveTo(2.4, -2); c.lineTo(1.8, -5); c.lineTo(0.6, -2.8); c.fill();
    c.fillStyle = '#ffd34d'; c.beginPath(); c.arc(-1.1, -0.6, 0.8, 0, 6.3); c.arc(1.5, -0.6, 0.8, 0, 6.3); c.fill();
    c.fillStyle = '#fff'; c.fillRect(-0.6, 1.6, 0.5, 1); c.fillRect(0.7, 1.6, 0.5, 1);
    c.restore();
  } else if (e.k === 'U') {
    if (e.dead) { c.fillStyle = '#cbbd98'; c.beginPath(); c.ellipse(e.x, e.y - 1.6, 6.5, 2.2, 0, 0, 6.3); c.fill(); c.fillStyle = '#e8dcc0'; c.beginPath(); c.ellipse(e.x - 1, e.y - 2.6, 4, 1.4, 0.2, 0, 6.3); c.fill(); if (e.t < 1.2 && (G.t * 10 | 0) % 2) { c.fillStyle = '#ffcf3a'; c.fillRect(e.x - 2, e.y - 3.4, 1.2, 1.2); c.fillRect(e.x + 1, e.y - 3.4, 1.2, 1.2); } return; }
    const s = 1 - e.rf * 0.6, w = Math.sin(e.ph * 3) * 1.6, fl = e.flash > 0 && (e.flash >> 1) % 2;
    const wrapA = fl ? '#ffffff' : '#e3d7b8', wrapB = fl ? '#ffffff' : '#cbbd98', line = '#a8996f';
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(e.x, e.y - 0.5, 6, 1.3, 0, 0, 6.3); c.fill();
    c.save(); c.translate(e.x, e.y); c.scale(e.dir * s, s);
    limb(c, -1.6, -8, -1.6 - w, -1, 3, wrapB); limb(c, 1.6, -8, 1.6 + w, -1, 3, wrapA);
    c.fillStyle = wrapB; c.beginPath(); c.moveTo(-4, -16); c.quadraticCurveTo(-10, -14 + Math.sin(G.t * 6 + e.sx) * 2, -11, -9 + Math.sin(G.t * 5 + e.sx) * 2); c.lineTo(-9.5, -9); c.quadraticCurveTo(-8, -13, -4, -14); c.fill();
    c.fillStyle = wrapA; rr(c, -5, -19, 10, 12, 4); c.fill();
    c.strokeStyle = line; c.lineWidth = 0.6; c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(-5, -17 + i * 3); c.lineTo(5, -18.5 + i * 3 + (i % 2) * 2); } c.stroke();
    const ay = e.chase ? -15 : -12, ax = e.chase ? 9 : 4;
    limb(c, 2, -16, ax, ay + Math.sin(G.t * 5) * 0.6, 2.4, wrapA);
    c.fillStyle = wrapA; c.beginPath(); c.arc(0.6, -21.5, 4.4, 0, 6.3); c.fill();
    c.strokeStyle = line; c.beginPath(); c.moveTo(-3.6, -23.5); c.lineTo(4.8, -22.5); c.moveTo(-3.6, -19.5); c.lineTo(4.8, -20.5); c.stroke();
    c.fillStyle = '#241a24'; rr(c, -2, -22.6, 7, 2.6, 1); c.fill();
    c.fillStyle = e.chase ? '#ff6a3a' : '#ffcf3a'; c.fillRect(0.5, -21.9, 1.4, 1.2); c.fillRect(3.2, -21.9, 1.4, 1.2);
    if (e.hp < 2) { c.fillStyle = wrapB; c.beginPath(); c.moveTo(4, -12); c.lineTo(8, -6 + w); c.lineTo(6.5, -5.5 + w); c.lineTo(3, -11); c.fill(); }
    c.restore();
  } else if (e.k === 'Z') {
    const ch = e.cool < 0.45 ? 1 - e.cool / 0.45 : 0;
    c.save(); c.translate(e.x, e.y); c.scale(e.face || 1, 1);
    c.fillStyle = '#3e4a2c'; rr(c, -7.5, -4, 15, 4, 1); c.fill();
    c.fillStyle = '#4f8f34'; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 2.6 - 1.6, -14); c.lineTo(i * 3.4, -19 - (2 - Math.abs(i)) * 1.5); c.lineTo(i * 2.6 + 1.6, -14); c.fill(); }
    c.fillStyle = '#6f7a4c'; rr(c, -6.5, -15, 13, 11.5, 3); c.fill();
    c.fillStyle = '#9aa66c'; c.fillRect(-5.5, -14.3, 11, 1.2);
    c.fillStyle = '#4a5434'; c.fillRect(-6, -11.6, 12, 1.6);
    c.fillStyle = ch ? 'rgba(200,255,120,' + (0.5 + ch * 0.5) + ')' : '#20261a'; rr(c, -4, -9.8, 3, 2.2, 0.6); c.fill(); rr(c, 1.6, -9.8, 3, 2.2, 0.6); c.fill();
    c.fillStyle = '#1a2014'; rr(c, -1, -6.6, 7.5, 3.4 + ch * 1.2, 1.2); c.fill();
    c.fillStyle = '#d8d0a8'; for (let i = 0; i < 3; i++) c.fillRect(0 + i * 2.2, -6.6, 1, 1);
    if (ch) { c.fillStyle = 'rgba(180,255,110,' + ch + ')'; c.beginPath(); c.arc(4.5, -5, 1.4 + ch * 1.4, 0, 6.3); c.fill(); }
    c.restore();
  } else if (e.k === 'p') {
    const r = 6 + e.puff * 6;
    c.save(); c.translate(e.x, e.y); c.scale(e.dir || 1, 1);
    c.fillStyle = '#e07a40'; c.beginPath(); c.moveTo(-r + 1, 0); c.lineTo(-r - 4, -3.5); c.lineTo(-r - 3, 0); c.lineTo(-r - 4, 3.5); c.fill();
    if (e.puff > 0.5) { c.fillStyle = '#fff1c8'; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; c.beginPath(); c.moveTo(Math.cos(a - 0.18) * r, Math.sin(a - 0.18) * r); c.lineTo(Math.cos(a) * (r + 3), Math.sin(a) * (r + 3)); c.lineTo(Math.cos(a + 0.18) * r, Math.sin(a + 0.18) * r); c.fill(); } }
    c.fillStyle = '#f09a50'; c.beginPath(); c.arc(0, 0, r, 0, 6.3); c.fill(); c.fillStyle = '#ffe6c0'; c.beginPath(); c.ellipse(0, r * 0.35, r * 0.7, r * 0.45, 0, 0, 6.3); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(r * 0.35, -r * 0.25, 2, 0, 6.3); c.fill(); c.fillStyle = '#1a1a1a'; c.beginPath(); c.arc(r * 0.45, -r * 0.25, 1, 0, 6.3); c.fill();
    c.restore();
  } else if (e.k === 'G') {
    const bob = Math.sin(e.ph * 2) * 1.5, a = (0.6 + Math.sin(G.t * 3 + e.sx) * 0.12) * (1 - e.rf);
    c.save(); c.translate(e.x, e.y + bob); c.scale(e.dir || 1, 1); c.globalAlpha = Math.max(0.1, a);
    c.fillStyle = '#e6fbff'; c.beginPath(); c.moveTo(-6.5, 6); c.lineTo(-6.5, -1.5); c.arc(0, -1.5, 6.5, Math.PI, 0); c.lineTo(6.5, 6);
    for (let i = 0; i < 4; i++) { const x0 = 6.5 - i * 3.25; c.quadraticCurveTo(x0 - 1.6, 6 + (i % 2 ? -2.4 : 2.4) * Math.sin(G.t * 6 + e.sx), x0 - 3.25, 6); }
    c.fill();
    c.fillStyle = '#9fd8f0'; c.beginPath(); c.ellipse(-3, 1, 2, 3.5, 0, 0, 6.3); c.fill();
    c.globalAlpha = Math.min(1, a + 0.3); c.fillStyle = '#26364c'; c.beginPath(); c.ellipse(0.4, -2.2, 1.3, 1.9, 0, 0, 6.3); c.ellipse(3.6, -2.2, 1.3, 1.9, 0, 0, 6.3); c.fill();
    c.beginPath(); c.ellipse(2, 2.2, 1.2, 1.5, 0, 0, 6.3); c.fill();
    c.restore(); c.globalAlpha = 1;
  }
}
function drawSpring(c, sp) {
  const x = sp.x, y = sp.y, h = 2 + Math.sin(sp.t * Math.PI) * 6;
  c.fillStyle = '#3d4250'; rr(c, x - 6.5, y - 2.2, 13, 2.2, 0.8); c.fill();
  c.strokeStyle = '#d4dae4'; c.lineWidth = 1.2; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - 4, y - 2.2);
  for (let i = 1; i <= 4; i++) c.lineTo(x + (i % 2 ? 4 : -4), y - 2.2 - h * i / 4); c.stroke();
  const ty = y - 4.2 - h + 2;
  c.fillStyle = '#c23d6a'; rr(c, x - 7, ty - 3, 14, 3.4, 1.2); c.fill();
  c.fillStyle = '#ff7aa8'; rr(c, x - 7, ty - 3, 14, 2, 1); c.fill();
  c.fillStyle = '#fff2b0'; c.beginPath(); c.moveTo(x - 2.4, ty - 1.4); c.lineTo(x, ty - 2.9); c.lineTo(x + 2.4, ty - 1.4); c.fill();
}
function drawVent(c, v) {
  const s = ventState(v), x = v.x;
  if (s === 2) {
    c.globalCompositeOperation = 'lighter';
    const cols = ['rgba(255,80,30,.7)', 'rgba(255,180,60,.8)', 'rgba(255,250,210,.9)'];
    for (let i = 0; i < 3; i++) {
      const w = [6, 3.8, 1.8][i]; c.fillStyle = cols[i]; c.beginPath(); c.moveTo(x - w, v.y1);
      for (let y = v.y1; y >= v.y0; y -= 4) c.lineTo(x - w * (0.7 + 0.3 * Math.sin(G.t * 21 + y * 0.9 + i)), y);
      c.lineTo(x, v.y0 - 5 + Math.sin(G.t * 30) * 2);
      for (let y = v.y0; y <= v.y1; y += 4) c.lineTo(x + w * (0.7 + 0.3 * Math.sin(G.t * 24 + y * 1.3 + i)), y);
      c.fill();
    }
    c.globalCompositeOperation = 'source-over';
  } else if (s === 1) {
    const f = (G.t * 14 | 0) % 2; c.fillStyle = f ? 'rgba(255,190,70,.9)' : 'rgba(255,110,40,.7)'; c.beginPath(); c.ellipse(x, v.y1 - 2, 3.4, 1.6 + f * 1.6, 0, 0, 6.3); c.fill();
    if (Math.random() < 0.2) G.parts.push({ x: x + rnd(-3, 3), y: v.y1 - 3, vx: rnd(-0.2, 0.2), vy: rnd(-0.8, -0.3), l: 0.6, m: 0.6, s: rnd(2, 3), c: 'rgba(120,110,120,.5)', g: -0.01, type: 'dust' });
  }
}
function drawIcicle(c, ic) {
  if (ic.s === 3) return;
  const j = ic.s === 1 ? (Math.random() - 0.5) * 1.6 : 0, g = ic.s === 0 ? ic.g : 1;
  c.save(); c.translate(ic.x + j, ic.y); c.scale(g, g);
  c.fillStyle = '#7fc4e4'; c.beginPath(); c.moveTo(-4, 0); c.lineTo(4, 0); c.lineTo(0.4, 13); c.fill();
  c.fillStyle = '#e8fbff'; c.beginPath(); c.moveTo(-2.8, 0); c.lineTo(-0.4, 0); c.lineTo(-0.2, 10); c.fill();
  c.fillStyle = '#ffffff'; c.fillRect(-4, 0, 8, 1.4);
  c.restore();
}
/* falling things cast a shadow where they'll land, so you can step aside */
function shotShadow(c, s) {
  const tx = Math.floor(s.x / TS); let ty = Math.floor(s.y / TS) + 1, n = 0;
  while (n < 16 && !isSolid(tx, ty)) { ty++; n++; } if (n >= 16) return;
  const fy = ty * TS, d = fy - s.y; if (d < 4) return; const a = clamp(1 - d / 220, 0.15, 0.6);
  c.fillStyle = 'rgba(0,0,0,' + a + ')'; c.beginPath(); c.ellipse(s.x, fy - 0.5, 5 + 3 * a, 1.6, 0, 0, 6.3); c.fill();
}
function drawShot(c, s) {
  c.save(); c.translate(s.x, s.y);
  if (s.k === 'dart') {
    c.scale(Math.sign(s.vx) || 1, 1);
    c.fillStyle = '#140c10'; c.fillRect(-6, -1.2, 10, 2.4);
    c.fillStyle = '#e8d8b0'; c.fillRect(-5.5, -0.6, 9, 1.2);
    c.fillStyle = '#d0d6e0'; c.beginPath(); c.moveTo(3.5, -1.6); c.lineTo(6.5, 0); c.lineTo(3.5, 1.6); c.fill();
    c.fillStyle = '#ff4f6d'; c.beginPath(); c.moveTo(-6, 0); c.lineTo(-8, -2.4); c.lineTo(-4, 0); c.lineTo(-8, 2.4); c.fill();
  } else if (s.k === 'glob') {
    const w = 1 + Math.sin(G.t * 18) * 0.12;
    c.fillStyle = '#3f8a26'; c.beginPath(); c.ellipse(0, 0, 4.2 * w, 4.2 / w, 0, 0, 6.3); c.fill();
    c.fillStyle = '#9ef05a'; c.beginPath(); c.ellipse(-0.4, -0.4, 3.2 * w, 3.2 / w, 0, 0, 6.3); c.fill();
    c.fillStyle = '#eaffc8'; c.beginPath(); c.arc(-1.2, -1.4, 1, 0, 6.3); c.fill();
  } else if (s.k === 'jar') {
    c.rotate(G.t * 9 * Math.sign(s.vx || 1));
    c.fillStyle = 'rgba(200,240,220,.55)'; rr(c, -4.2, -5, 8.4, 10, 2.4); c.fill();
    c.fillStyle = '#5fae4d'; c.beginPath(); c.ellipse(0, 0.6, 2.2, 3.8, 0.3, 0, 6.3); c.fill();
    c.fillStyle = '#ffd34d'; rr(c, -4.6, -6.6, 9.2, 2.4, 0.8); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(-2.8, -3); c.lineTo(-2.8, 3); c.stroke();
  } else if (s.k === 'sock') {
    c.rotate(G.t * 6 + s.x * 0.1); const col = ['#e05a8a', '#4aa8ff', '#ffd23f'][(s.x | 0) % 3];
    c.fillStyle = col; rr(c, -2.5, -5, 5, 8, 2); c.fill(); rr(c, -2.5, 1, 7, 4, 2); c.fill(); c.fillStyle = '#fff'; c.fillRect(-2.5, -5, 5, 1.8);
  } else if (s.k === 'shard') {
    c.fillStyle = '#7fc4e4'; c.beginPath(); c.moveTo(-3, -5); c.lineTo(3, -5); c.lineTo(0.3, 6); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-2, -5); c.lineTo(-0.3, -5); c.lineTo(-0.2, 3); c.fill();
  } else if (s.k === 'spine') {
    c.rotate(Math.atan2(s.vy, s.vx)); c.fillStyle = '#fff1c8'; c.beginPath(); c.moveTo(-4, -1.3); c.lineTo(4.5, 0); c.lineTo(-4, 1.3); c.fill(); c.fillStyle = '#e0a040'; c.fillRect(-4.5, -1, 2, 2);
  } else if (s.k === 'feather') {
    c.rotate(Math.sin(G.t * 6 + s.x * 0.05) * 0.6); c.fillStyle = '#f4f6fb'; c.beginPath(); c.ellipse(0, 0, 5, 1.9, 0.3, 0, 6.3); c.fill(); c.strokeStyle = '#9aa2bc'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(-5.5, -1.5); c.lineTo(4.5, 1.5); c.stroke();
  } else if (s.k === 'glass') {
    c.rotate(G.t * 12); c.fillStyle = '#e8f6ff'; c.beginPath(); c.moveTo(0, -5); c.lineTo(4, 2); c.lineTo(-3, 4); c.fill(); c.fillStyle = '#b48cff'; c.beginPath(); c.moveTo(0, -5); c.lineTo(1, 1); c.lineTo(-3, 4); c.fill();
  } else if (s.k === 'jam') {
    c.fillStyle = '#c8325a'; c.beginPath(); c.arc(0, 0, 4, 0, 6.3); c.fill(); c.beginPath(); c.moveTo(-3, -2); c.quadraticCurveTo(0, -8, 3, -2); c.fill(); c.fillStyle = '#ff9ac0'; c.beginPath(); c.arc(-1.3, -1.3, 1.2, 0, 6.3); c.fill();
  } else if (s.k === 'wave') {
    c.scale(Math.sign(s.vx) || 1, 1);
    c.fillStyle = s.jam ? 'rgba(200,50,90,.9)' : 'rgba(245,225,170,.85)'; c.beginPath(); c.moveTo(-5, 0); c.quadraticCurveTo(0, -12, 5, 0); c.quadraticCurveTo(1, -6, -5, 0); c.fill();
    c.fillStyle = 'rgba(255,250,230,.9)'; c.beginPath(); c.moveTo(-2, 0); c.quadraticCurveTo(2, -9, 5, 0); c.quadraticCurveTo(2, -4, -2, 0); c.fill();
  }
  c.restore();
}

/* ---------- Pip ---------- */
function limb(c, x0, y0, x1, y1, w, col) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
function drawScarf(c) {
  const s = P.scarf; if (!s.length) return;
  for (let i = 1; i < s.length; i++) { const a = s[i - 1], b = s[i]; c.strokeStyle = i % 2 ? '#e2453c' : '#c9362e'; c.lineWidth = 2.6 - i * 0.22; c.lineCap = 'round'; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); }
}
function drawPip(c) {
  const x = P.x + PW / 2, y = P.y + PH, climbing = P.st === 'ladder' || P.st === 'rope', run = P.st === 'normal' && P.gr && Math.abs(P.vx) > 0.2;
  if (P.inv > 0 && (P.inv >> 2) % 2) return;
  c.save(); if (P.grav < 0) { c.translate(x, P.y); c.scale(1, -1); } else c.translate(x, y);
  if (P.st === 'rope') c.rotate(Math.sin(G.t * 2.2) * 0.05 + (P.swing || 0) * 0.06);
  c.scale(P.face * P.sx, P.sy);
  const ph = P.runPh, skin = '#f6c9a3', pant = '#5d3d28', pantB = '#4a3020', shirt = '#d6ad63';
  let fl = 1.6, bl = -1.6, fly = 0, bly = 0, fa = 0.35, ba = -0.35;
  if (climbing) { const s = Math.sin(P.climbPh * 1.4); fl = 1.4; bl = -1.4; fly = -2 - s * 2; bly = -2 + s * 2; }
  else if (!P.gr) { fl = 2.6; bl = -1.4; fly = -3.2; bly = -1.2; fa = -1.6; ba = -2.2; }
  else if (run) { fl = Math.sin(ph) * 3.4; bl = -fl; fly = -Math.max(0, Math.cos(ph)) * 2.2; bly = -Math.max(0, -Math.cos(ph)) * 2.2; fa = -Math.sin(ph) * 0.9; ba = -fa; }
  if (G.state === 'done' && P.cheer > 0) { fa = -2.6; ba = -2.3; }
  // legs
  const bootA = G.abil.boots ? '#2f9a80' : '#2f1e14', bootB = G.abil.boots ? '#4fd8b4' : '#3a2618';
  if (G.abil.cape && !climbing) { const w = clamp(Math.abs(P.vx) * 1.2, 0, 4) + (P.gr ? 0 : 1.5), wv = Math.sin(G.t * 7) * 0.8; c.fillStyle = '#5a3592'; c.beginPath(); c.moveTo(-2.8, -13); c.quadraticCurveTo(-5 - w, -9, -6 - w * 1.3 + wv, -3.5 + w * 0.5); c.lineTo(-1.8 - w * 0.6 + wv, -4.5); c.lineTo(0.4, -12.6); c.fill(); c.fillStyle = '#9a6ad8'; c.beginPath(); c.moveTo(-2.6, -12.8); c.quadraticCurveTo(-4.4 - w, -9, -5 - w * 1.2 + wv, -4.4 + w * 0.5); c.lineTo(-2.4 - w * 0.5 + wv, -5); c.fill(); }
  if (G.abil.blade && P.atkT <= 0 && !climbing) { c.strokeStyle = '#5a3a22'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-3.6, -15.6); c.lineTo(-1.8, -13.4); c.stroke(); c.fillStyle = '#ffd34d'; c.fillRect(-4.4, -16.4, 2, 1.2); }
  limb(c, -0.9, -7.5, bl * 0.9, -1.4 + bly, 2.4, pantB); c.fillStyle = bootA; c.beginPath(); c.ellipse(bl + 0.6, -0.9 + bly, 1.8, 1.1, 0, 0, 6.3); c.fill();
  // back arm
  if (climbing) { const s = Math.sin(P.climbPh * 1.4); limb(c, -1, -12, -2.2, -19 + s * 2, 1.9, '#c49a52'); }
  else limb(c, -0.5, -12, -0.5 + Math.sin(ba) * 4.6, -12 + Math.cos(ba) * 4.6, 1.9, '#c49a52');
  limb(c, 0.9, -7.5, fl * 0.9, -1.4 + fly, 2.4, pant); c.fillStyle = bootB; c.beginPath(); c.ellipse(fl + 0.6, -0.9 + fly, 1.8, 1.1, 0, 0, 6.3); c.fill();
  // torso
  c.fillStyle = shirt; rr(c, -3.7, -13.4, 7.4, 7.6, 2.4); c.fill();
  c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(-2.6, -12.8, 1.2, 5.6);
  c.fillStyle = '#6e4424'; c.fillRect(-3.7, -7.6, 7.4, 1.4); c.fillStyle = '#f2c94c'; c.fillRect(0.6, -7.7, 1.6, 1.6);
  c.strokeStyle = '#8a5a2b'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-3, -13); c.lineTo(2.8, -7.8); c.stroke();
  // lantern
  if (G.lantern && G.L.dark) { const sw = Math.sin(G.t * 3) * 0.5; drawLantern(c, -3.6 + sw, -6.5, 0.7); }
  // front arm
  if (climbing) { const s = Math.sin(P.climbPh * 1.4); limb(c, 1, -12, 2.4, -19 - s * 2, 1.9, shirt); c.fillStyle = skin; c.beginPath(); c.arc(2.4, -19.3 - s * 2, 1.1, 0, 6.3); c.fill(); }
  else { const hx = 0.6 + Math.sin(fa) * 4.6, hy = -12 + Math.cos(fa) * 4.6; limb(c, 0.6, -12, hx, hy, 1.9, shirt); c.fillStyle = skin; c.beginPath(); c.arc(hx, hy, 1.1, 0, 6.3); c.fill(); }
  // head
  c.fillStyle = skin; c.beginPath(); c.arc(0.7, -16.8, 4.7, 0, 6.3); c.fill();
  c.fillStyle = 'rgba(230,120,110,.45)'; c.beginPath(); c.arc(2.2, -14.9, 1.1, 0, 6.3); c.fill();
  c.fillStyle = '#e9a985'; c.beginPath(); c.arc(5.1, -16.2, 1, 0, 6.3); c.fill();
  const look = P.st === 'normal' && !P.gr ? (P.vy > 0 ? 0.6 : -0.4) : climbing ? -0.6 : 0;
  if (P.panic) {
    c.fillStyle = '#fff'; c.beginPath(); c.arc(3, -17.6, 1.9, 0, 6.3); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(3.2, -17.4, 0.8, 0, 6.3); c.fill();
    c.fillStyle = '#5a2a1a'; c.beginPath(); c.ellipse(3.2, -14.2, 0.9, 1.3, 0, 0, 6.3); c.fill();
  } else if (P.blink < 0) { c.strokeStyle = '#2a1a10'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(2.1, -17.4); c.lineTo(3.9, -17.4); c.stroke(); }
  else { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(3, -17.4, 1.25, 1.6, 0, 0, 6.3); c.fill(); c.fillStyle = '#1a1010'; c.beginPath(); c.arc(3.35, -17.2 + look, 0.75, 0, 6.3); c.fill(); c.fillStyle = '#fff'; c.fillRect(3.4, -17.9 + look, 0.4, 0.4); }
  if (!P.panic) { c.strokeStyle = '#7a3a24'; c.lineWidth = 0.6; c.beginPath(); if (P.cheer > 0 || G.state === 'done') c.arc(3, -14.9, 1.2, 0.1, Math.PI - 0.1); else c.arc(3, -15.3, 1, 0.4, Math.PI - 0.6); c.stroke(); }
  // hat
  c.fillStyle = '#d8c690'; c.beginPath(); c.ellipse(0.9, -19.6, 7.2, 1.6, 0, 0, 6.3); c.fill();
  c.fillStyle = '#f1e4bd'; c.beginPath(); c.ellipse(0.4, -20.1, 4.9, 3.9, 0, Math.PI, 0); c.fill();
  c.fillStyle = '#8a5a2b'; c.fillRect(-4.4, -21, 9.6, 1.3);
  c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(-1.2, -22.4, 1.5, 0.8, -0.4, 0, 6.3); c.fill();
  if (P.atkT > 0) {
    const p = 1 - P.atkT / 15, a0 = -2.1, a = a0 + Math.min(1, p * 1.6) * 3.0, cx = 1.5, cy = -11;
    c.globalAlpha = Math.max(0, 1 - p * 0.8) * 0.9; c.fillStyle = '#fff6c8'; c.beginPath(); c.arc(cx, cy, 18, a0, a); c.arc(cx, cy, 9, a, a0, true); c.fill();
    c.strokeStyle = '#ffffff'; c.lineWidth = 1.4; c.beginPath(); c.arc(cx, cy, 18, a0 + (a - a0) * 0.35, a); c.stroke(); c.globalAlpha = 1;
    c.save(); c.translate(cx, cy); c.rotate(a + Math.PI / 2);
    c.fillStyle = '#5a3a22'; c.fillRect(-0.9, -1, 1.8, 3.6); c.fillStyle = '#ffd34d'; c.fillRect(-2.6, -1.6, 5.2, 1.3);
    c.fillStyle = '#fff2b0'; c.beginPath(); c.moveTo(-1.4, -1.6); c.lineTo(-1.4, -12); c.quadraticCurveTo(0, -14.5, 1.4, -12); c.lineTo(1.4, -1.6); c.fill();
    c.fillStyle = '#ffffff'; c.fillRect(-0.9, -12, 0.7, 10);
    c.restore();
  }
  c.restore();
}

/* ---------- particles, flood, light ---------- */
function drawParts(c, vis) {
  for (const p of G.parts) {
    if (!vis(p.x, p.y)) continue;
    const a = Math.min(1, p.l / (p.m * 0.5));
    c.globalAlpha = p.type === 'mote' ? Math.min(1, p.l, (p.m - p.l) * 2) * 0.55 : a;
    c.fillStyle = p.c;
    if (p.type === 'bone' || p.type === 'rock' || p.type === 'conf') { c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); c.restore(); }
    else if (p.type === 'hat') { c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.fillStyle = '#d8c690'; c.beginPath(); c.ellipse(0, 1, 6, 1.4, 0, 0, 6.3); c.fill(); c.fillStyle = '#f1e4bd'; c.beginPath(); c.ellipse(0, 0.6, 4.2, 3.4, 0, Math.PI, 0); c.fill(); c.fillStyle = '#8a5a2b'; c.fillRect(-4, -0.4, 8, 1.1); c.restore(); }
    else if (p.type === 'spark') { star(c, p.x, p.y, p.s); }
    else if (p.type === 'after') { c.globalAlpha = a * 0.45; c.beginPath(); c.arc(p.x + p.face * 0.7, p.y - 16.8, 4.7, 0, 6.3); c.fill(); rr(c, p.x - 3.7, p.y - 13.4, 7.4, 12.5, 2.4); c.fill(); c.beginPath(); c.ellipse(p.x + 0.9 * p.face, p.y - 19.6, 7.2, 1.6, 0, 0, 6.3); c.fill(); }
    else if (p.type === 'bubble') { c.strokeStyle = p.c; c.lineWidth = 0.5; c.beginPath(); c.arc(p.x, p.y, p.s, 0, 6.3); c.stroke(); }
    else { c.beginPath(); c.arc(p.x, p.y, p.s / 2, 0, 6.3); c.fill(); }
  }
  c.globalAlpha = 1;
}
function drawFlood(c, x0, x1, y1) {
  const y = G.fl.y; if (y > y1) return;
  const gr = c.createLinearGradient(0, y, 0, y + 120); gr.addColorStop(0, 'rgba(140,215,80,.62)'); gr.addColorStop(1, 'rgba(40,110,40,.85)');
  c.fillStyle = gr; c.beginPath(); c.moveTo(x0, y1);
  for (let x = Math.floor(x0 / 8) * 8; x <= x1 + 8; x += 8) c.lineTo(x, y + Math.sin(G.t * 3 + x * 0.08) * 1.6);
  c.lineTo(x1 + 8, y1); c.fill();
  c.strokeStyle = 'rgba(230,255,190,.8)'; c.lineWidth = 1; c.beginPath();
  for (let x = Math.floor(x0 / 8) * 8; x <= x1 + 8; x += 8) c[x === Math.floor(x0 / 8) * 8 ? 'moveTo' : 'lineTo'](x, y + Math.sin(G.t * 3 + x * 0.08) * 1.6);
  c.stroke();
}
function lighting(th, ox, oy) {
  const lc = RD.lc, lx = RD.lx, kl = RD.k / 4, a = th.ambA, dark = !!G.L.dark;
  lx.globalCompositeOperation = 'source-over'; lx.globalAlpha = 1;
  lx.fillStyle = `rgba(${th.amb[0]},${th.amb[1]},${th.amb[2]},${a})`; lx.clearRect(0, 0, lc.width, lc.height); lx.fillRect(0, 0, lc.width, lc.height);
  lx.globalCompositeOperation = 'destination-out';
  const L = RD.sprites.light, glows = [];
  const add = (x, y, r, i, col, gi) => { const sx = x * kl - ox / 4, sy = y * kl - oy / 4, sr = r * kl; if (sx + sr < 0 || sy + sr < 0 || sx - sr > lc.width || sy - sr > lc.height) return; lx.globalAlpha = i; lx.drawImage(L, sx - sr, sy - sr, sr * 2, sr * 2); if (col) glows.push([x, y, r * 0.8, col, gi || 0.25]); };
  const px = P.x + PW / 2, py = P.y + PH / 2;
  if (G.state !== 'dead' || G.deadT > 0.85) add(px, py, dark ? (G.lantern ? 118 : 34) : 78, dark ? 1 : 0.85, dark && G.lantern ? 'rgba(255,214,140,1)' : null, 0.16);
  for (const t of G.torches) { const f = Math.sin(G.t * 9 + t.ph) * 4 + Math.sin(G.t * 23 + t.ph) * 2; add(t.x, t.y - 4, 92 + f, 1, th.torch, 0.3); }
  for (const e of G.exits) { const open = exitOpen(); add(e.x, e.y - 16, open ? 70 : 26, 0.9, open ? 'rgba(255,214,110,1)' : null, 0.25); }
  for (const it of G.items) if (!it.got && ITEMS[it.k]) add(it.x, it.y, 64, 1, 'rgba(255,226,140,1)', 0.3);
  for (const d of G.doorAnims) if (d.t < 1.2) add(d.lx, d.ly, 40 + Math.min(1, d.t) * 50, 1, KEYGLOW[d.k], 0.45 * (1 - Math.max(0, d.t - 0.5) / 0.7));
  for (const it of G.items) if (!it.got && 'rby'.includes(it.k)) add(it.x, it.y, 26, 0.8, KEYGLOW[it.k], 0.22);
  for (const v of G.vents) { const s = ventState(v); if (s === 2) add(v.x, v.y1 - 20, 56, 0.9, 'rgba(255,140,50,1)', 0.25); else if (s === 1) add(v.x, v.y1 - 4, 16, 0.6); }
  for (const s of G.shots) if (s.k === 'glob') add(s.x, s.y, 18, 0.7, 'rgba(170,255,100,1)', 0.25);
  for (const e of G.enemies) if (!e.dead && (e.k === 'G' || e.k === 'Z')) add(e.x, e.y - (e.k === 'Z' ? 9 : 0), e.k === 'G' ? 30 : 16, 0.55, e.k === 'G' ? 'rgba(200,245,255,1)' : null, 0.1);
  for (const tr of G.traps) if (tr.room === G.room && tr.t < 0.4) add(tr.tx * TS + 8 + tr.dir * 6, tr.ty * TS + 9, 14, 0.8, 'rgba(255,90,60,1)', 0.3);
  if (G.boss && G.boss.st === 'dizzy') add(G.boss.x, G.boss.y - 48, 26, 0.8, 'rgba(255,240,140,1)', 0.2);
  for (const it of G.items) if (!it.got) add(it.x, it.y, it.k === 'P' ? 80 : it.k === 'L' ? 60 : 30, it.k === 'P' ? 1 : 0.7, it.k === '*' ? 'rgba(120,240,255,1)' : it.k === 'P' ? 'rgba(255,220,100,1)' : it.k === 'L' ? 'rgba(255,220,140,1)' : KEYCOL[it.k], 0.2);
  for (const l of G.lasers) { const s = laserState(l); if (s === 2) for (let y = l.y0; y < l.y1; y += 24) add(l.x, y + 12, 30, 0.75, th.beam, 0.12); else add(l.x, l.ty * TS + 8, 14, 0.5); }
  for (const k of G.kings) add(k.x, k.y - 20, 54, 0.8, 'rgba(160,255,200,1)', 0.1);
  for (const s of G.signs) if (G.signNear === s) add(s.x, s.y - 10, 30, 0.6);
  const tx0 = Math.max(0, Math.floor(ox / RD.tpx) - 2), tx1 = Math.min(G.tw - 1, Math.floor((ox + RD.cw) / RD.tpx) + 2), ty0 = Math.max(0, Math.floor(oy / RD.tpx) - 2), ty1 = Math.min(G.th - 1, Math.floor((oy + RD.ch) / RD.tpx) + 2);
  for (let y = ty0; y <= ty1; y++) for (let x = tx0; x <= tx1; x += 2) if (G.tiles[y * G.tw + x] === '~' && G.tiles[(y - 1) * G.tw + x] !== '~') add(x * TS + 8, y * TS + 4, 46, 0.75, (th.lava || LAVA)[5], 0.22);
  if (G.fl) { for (let x = Math.floor(G.cam.x / 40) * 40; x < G.cam.x + VIEW.w + 40; x += 40) add(x, G.fl.y, 44, 0.45, 'rgba(150,240,90,1)', 0.12); }
  for (const p of G.parts) if (p.type === 'ember' || p.type === 'spark') add(p.x, p.y, 8, 0.3);
  const c = RD.ctx; c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = true;
  c.drawImage(lc, 0, 0, lc.width, lc.height, 0, 0, lc.width * 4, lc.height * 4);
  c.setTransform(RD.k, 0, 0, RD.k, -ox, -oy); c.globalCompositeOperation = 'lighter';
  for (const [x, y, r, col, i] of glows) { c.globalAlpha = i; c.drawImage(glowSprite(col), x - r, y - r, r * 2, r * 2); }
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
}

/* ---------- speech bubbles ---------- */
function wrap(c, text, maxW) { const words = text.split(' '), lines = []; let cur = ''; for (const w of words) { const t = cur ? cur + ' ' + w : w; if (c.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; } if (cur) lines.push(cur); return lines; }
function bubble(c, text, ax, ay, col, alpha) {
  const d = RD.dpr, k = RD.k, fs = 13 * d, pad = 9 * d, maxW = Math.min(230 * d, RD.cw * 0.6);
  text = text.replace(/(red|blue|yellow) (\u25B2|\u25CF|\u2605)/g, '$1\u00A0$2');
  c.font = `600 ${fs}px Fredoka, ui-rounded, system-ui, sans-serif`; const lines = wrap(c, text, maxW);
  const w = Math.max(...lines.map(l => c.measureText(l).width + (l.split(KEYTOK).length - 1) / 2 * fs * 0.4)) + pad * 2, h = lines.length * fs * 1.22 + pad * 1.6;
  const vt = Math.max(RD.view.y + 8, (RD.hudB || 54) + 8) * d, vb = (RD.view.y + RD.view.h) * d - 8 * d, vl = 8 * d, vr = RD.cw - 8 * d;
  // keep-out box around Pip, stretched upward by a full jump while he can still jump
  const m = 8 * d, pl = P.x * k - RD.ox - m, pr = (P.x + PW) * k - RD.ox + m;
  const pt = (P.y - (P.gr || P.st !== 'normal' ? 48 : 14)) * k - RD.oy - m, pb = (P.y + PH) * k - RD.oy + m;
  const sx = ax * k - RD.ox, sy = ay * k - RD.oy, gap = 10 * d;
  const cands = [
    ['up', sx - w / 2, Math.min(sy, pt) - h - gap],
    ['right', pr + gap, (pt + pb) / 2 - h / 2],
    ['left', pl - gap - w, (pt + pb) / 2 - h / 2],
    ['down', sx - w / 2, pb + gap]
  ];
  // fixed preference (above, right, left, below); keep last frame's side while it stays clear so the bubble doesn't hop around
  const placed = cands.map(([side, x0, y0]) => { const x = clamp(x0, vl, vr - w), y = clamp(y0, vt, vb - h);
    return [side, x, y, Math.max(0, Math.min(x + w, pr) - Math.max(x, pl)) * Math.max(0, Math.min(y + h, pb) - Math.max(y, pt))]; });
  const prev = RD.sides[text], keep = placed.find(q => q[0] === prev && q[3] === 0);
  const best = keep || placed.find(q => q[3] === 0) || placed.reduce((a, q) => q[3] < a[3] ? q : a);
  RD.sides[text] = best[0];
  const [side, bx, by] = best;
  RD.lastBubble = { x: bx, y: by, w, h, player: [pl + m, pt + m, pr - m, pb - m] };
  c.globalAlpha = alpha; c.fillStyle = col || 'rgba(255,250,240,.96)'; rr(c, bx, by, w, h, 10 * d); c.fill();
  c.beginPath();
  if (side === 'up' || side === 'down') {
    const tx = clamp(sx, bx + 14 * d, bx + w - 14 * d), ey = side === 'up' ? by + h - 1 : by + 1, ty = side === 'up' ? by + h + 7 * d : by - 7 * d;
    if ((side === 'up' && sy > by + h) || (side === 'down' && sy < by)) { c.moveTo(tx - 6 * d, ey); c.lineTo(tx, ty); c.lineTo(tx + 6 * d, ey); }
  } else {
    const ty = clamp(sy, by + 12 * d, by + h - 12 * d), ex = side === 'right' ? bx + 1 : bx + w - 1, tx = side === 'right' ? bx - 7 * d : bx + w + 7 * d;
    c.moveTo(ex, ty - 6 * d); c.lineTo(tx, ty); c.lineTo(ex, ty + 6 * d);
  }
  c.fill();
  c.fillStyle = '#2a1d24'; c.textAlign = 'left'; c.textBaseline = 'top';
  lines.forEach((l, i) => richLine(c, l, bx + pad, by + pad * 0.8 + i * fs * 1.22, fs));
  c.globalAlpha = 1;
}
function bubbles(c) {
  for (const s of G.signs) { s.a += ((G.signNear === s ? 1 : 0) - s.a) * 0.18; if (s.a > 0.02) bubble(c, s.text, s.x, s.y - 16, null, s.a); }
  if (G.kingMsg) { const k = G.kingMsg.k, a = Math.min(1, G.kingMsg.t * 2); bubble(c, G.kingMsg.text, k.x, k.y - 46, 'rgba(210,255,225,.96)', a); }
}
