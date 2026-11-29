'use strict';
/* ===================== bosses: one framework, seven personalities =====================
   Every boss has an arena room, a sealed exit (L.needBoss) and 3 hits of health.
   Each one has a moment when it is vulnerable (dizzy, tired, open, stuck...). Stomp or
   slash it then. Touching it any other time is a one-hit death, as usual. */
const BOSS_CHARS = { Q: 'king', '0': 'golem', '4': 'batqueen', '5': 'totem', '6': 'puffer', '7': 'press', '8': 'gull', '9': 'knight', '+': 'spider' };
const BOSS_SAFE = new Set(['wait', 'intro', 'hurt', 'dead', 'gone', 'takeoff', 'vanish', 'hidden']);
const toward = b => (P.x + PW / 2 < b.x ? -1 : 1);
const pcx = () => P.x + PW / 2, pcy = () => P.y + PH / 2;
function bossShot(b, k, x, y, vx, vy, o) { G.shots.push(Object.assign({ k, x, y, vx, vy, w: 8, h: 8, room: b.room, l: 6 }, o || {})); }

const BOSSES = {
  /* ===== Part 2 guardians: 4 hits, and they change tactics at half health ===== */
  /* ---- Looking-Glass Knight (Part 2, Temple 2): steps into a mirror, lunges out of another, gets its sword stuck. Stomp it. ---- */
  knight: {
    name: 'The Looking-Glass Knight', hp: 4, intro: 'Halt! None may pass the Hall of Mirrors. Well, none but ME. And me. And me.', introVoice: 'hmph', hurtVoice: 'kow', dieVoice: 'noo', tauntVoice: 'laugh',
    hurtLines: ['My reflection!', 'You cracked my visor!', 'Seven years of bad luck for YOU!'],
    taunts: ['Reflect on that.', 'Mirror, mirror: I win.'],
    defeat: 'I yield! But the Queen will hear of this\u2026', endMusic: 'mirror',
    box: b => b.st === 'hidden' ? [b.x, b.y, 0, 0] : [b.x - 11, b.y - 30, 22, 30], center: b => [b.x, b.y - 15], vuln: b => b.st === 'stuck',
    mirrors: rm => [[rm.x + 26, rm.y + 74], [rm.x + rm.w - 26, rm.y + 74], [rm.x + 26, rm.y + 150], [rm.x + rm.w - 26, rm.y + 150]],
    update(b, here, rm) {
      const p2 = b.hp <= b.maxHp / 2, lo = rm.x + TS + 12, hi = rm.x + rm.w - TS - 12;
      switch (b.st) {
        case 'idle': b.st = 'stalk'; b.t = 0; break;
        case 'stalk': b.face = toward(b); b.x = clamp(b.x + b.face * (p2 ? 1.25 : 0.85) * Math.min(1.3, b.mul), lo, hi); if (here && b.t > (p2 ? 1.1 : 1.7)) { b.st = 'vanish'; b.t = 0; SFX.play('portal'); } break;
        case 'vanish': if (b.t > 0.45) { b.st = 'hidden'; b.t = 0; } break;
        case 'hidden': if (b.t > 0.55) {
          const M = this.mirrors(rm).sort((a, c) => Math.hypot(c[0] - pcx(), c[1] - pcy()) - Math.hypot(a[0] - pcx(), a[1] - pcy())), m = M[Math.random() < 0.6 ? 0 : 1];
          b.x = m[0]; b.y = m[1] + 15; b.face = toward(b); b.st = 'emerge'; b.t = 0; SFX.play('portal'); SFX.voice('bosshup', 300);
        } break;
        case 'emerge': b.tx = pcx(); b.ty = P.y + PH; b.face = toward(b); if (b.t > 0.55) {
          const dx = b.tx - b.x, dy = b.ty - b.y, d = Math.hypot(dx, dy) || 1, sp = 4.4 * Math.min(1.25, b.mul);
          b.vx = dx / d * sp; b.vy = dy / d * sp; b.left = d; b.st = 'lunge'; b.t = 0; SFX.play('dash');
          if (p2) for (const a of [-0.45, 0.45]) { const c = Math.cos(a), sn = Math.sin(a); bossShot(b, 'glass', b.x, b.y - 15, (dx * c - dy * sn) / d * 2.4, (dx * sn + dy * c) / d * 2.4, { w: 7, h: 7, l: 4 }); }
        } break;
        case 'lunge': {
          b.x += b.vx; b.y += b.vy; b.left -= Math.hypot(b.vx, b.vy);
          if (b.x < lo || b.x > hi) { b.x = clamp(b.x, lo, hi); b.vx = 0; }
          if (b.left <= 0 || b.vx === 0) { b.vx *= 0.4; b.vy = Math.max(b.vy, 0); b.st = 'drop'; b.t = 0; }
          if (b.y >= b.sy) { b.y = b.sy; b.st = 'stuck'; b.t = 0; G.shake = 7; SFX.play('clang'); dust(b.x, b.sy, 10); }
          break; }
        case 'drop': b.vy += 0.35; b.x = clamp(b.x + b.vx, lo, hi); b.y += b.vy; if (b.y >= b.sy) { b.y = b.sy; b.st = 'stuck'; b.t = 0; G.shake = 7; SFX.play('clang'); SFX.play('dizzy'); dust(b.x, b.sy, 10); } break;
        case 'stuck': if (b.t > (p2 ? 1.8 : 2.3)) { b.st = 'recover'; b.t = 0; } break;
        case 'recover': if (b.t > 0.4) { b.st = 'stalk'; b.t = 0; } break;
      }
    }
  },
  /* ---- Jam Spider (Part 2, Temple 3): spits jam from the ceiling, then drops and gets stuck in it. Stomp it. ---- */
  spider: {
    name: 'The Jam Spider', hp: 4, intro: 'Ooh, a visitor! You look like you need more JAM.', introVoice: 'hehe', hurtVoice: 'eep', dieVoice: 'wail', tauntVoice: 'hehe',
    hurtLines: ['Not my legs! All eight of them!', 'Sticky situation!', 'Ow ow ow ow ow ow ow ow!'],
    taunts: ['Jammed it!', 'Spread thin!'],
    defeat: 'Fine! Keep your toast. I\u2019m going to sulk in the cupboard.', endMusic: 'pantry',
    box: b => [b.x - 13, b.y - 11, 26, 22], center: b => [b.x, b.y], vuln: b => b.st === 'stuck',
    reset(b) { const rm = G.rooms[b.room]; b.hangY = rm.y + 46; b.y = b.hangY; b.drop = 1; },
    hurtUpdate(b) { b.y = Math.max(b.hangY, b.y - 1.4); },
    update(b, here, rm) {
      const p2 = b.hp <= b.maxHp / 2, lo = rm.x + TS + 14, hi = rm.x + rm.w - TS - 14, floorY = b.sy - 11;
      switch (b.st) {
        case 'idle': b.st = 'hang'; b.t = 0; break;
        case 'hang':
          b.x = clamp(b.x + clamp(pcx() - b.x, -1.1, 1.1) * Math.min(1.3, b.mul), lo, hi); b.y += (b.hangY - b.y) * 0.1; b.face = toward(b);
          b.drop -= 1 / 60;
          if (here && b.drop <= 0) { b.drop = (p2 ? 0.75 : 1.1) / b.mul; for (const vx of p2 ? [-1.1, 0, 1.1] : [0]) bossShot(b, 'jam', b.x, b.y + 10, vx, 0.6, { g: 0.17, w: 8, h: 8, l: 5 }); SFX.play('spit'); }
          if (here && b.t > (p2 ? 2.6 : 3.4)) { b.st = 'warn'; b.t = 0; SFX.play('charge'); }
          break;
        case 'warn': if (b.t > 0.45) { b.st = 'fall'; b.t = 0; b.vy = 1; } break;
        case 'fall': b.vy += 0.5; b.y += b.vy; if (b.y >= floorY) { b.y = floorY; b.st = 'stuck'; b.t = 0; G.shake = 8; SFX.play('thud'); SFX.play('dizzy'); dust(b.x, b.sy, 12);
          if (p2) for (const d of [-1, 1]) bossShot(b, 'wave', b.x + d * 16, b.sy, d * 2.2, 0, { w: 10, h: 10, jam: 1 }); } break;
        case 'stuck': if (b.t > (p2 ? 1.9 : 2.4)) { b.st = 'climb'; b.t = 0; } break;
        case 'climb': b.y -= 1.7; if (b.y <= b.hangY) { b.y = b.hangY; b.st = 'hang'; b.t = 0; b.drop = 0.5; } break;
      }
    }
  },

  /* ---- The Pickle King (Temple 9): hops, shockwaves, pickle jars, then dizzy ---- */
  king: {
    name: 'The Pickle King', intro: 'So. You came for ALL my pickles. En garde!', introVoice: 'hmph', hurtVoice: 'kow', dieVoice: 'noo', tauntVoice: 'laugh',
    hurtLines: ['OW! My crown!', 'That was my GOOD side!', 'Now I’m really steamed!'],
    taunts: ['Long live the Pickle King!', 'Ha! Try again, tomb robber.'],
    defeat: 'FINE! You win! Take the pickles. Take ALL the pickles!', defeatToast: 'The Pickle King gives up! The exit is open.', endMusic: null,
    box: b => [b.x - 12, b.y - 36, 24, 36], center: b => [b.x, b.y - 20], vuln: b => b.st === 'dizzy',
    update(b, here, rm) {
      switch (b.st) {
        case 'idle': b.face = toward(b); if (here && b.t > 0.75 / b.mul) { b.st = 'jump'; b.t = 0; b.vy = -6.3; b.vx = clamp((pcx() - b.x) / 50, -2.4, 2.4) * Math.min(1.3, b.mul); b.squash = 1.25; SFX.play('jump'); SFX.voice('bosshup', 400); } break;
        case 'jump': {
          b.vy += 0.28; b.x += b.vx; b.y += b.vy;
          const lo = rm.x + TS + 13, hi = rm.x + rm.w - TS - 13; if (b.x < lo) { b.x = lo; b.vx = Math.abs(b.vx); } if (b.x > hi) { b.x = hi; b.vx = -Math.abs(b.vx); }
          if (b.vy > 0 && b.y >= b.sy) {
            b.y = b.sy; b.st = 'land'; b.t = 0; b.squash = 0.7; G.shake = 9; SFX.play('thud');
            for (const d of [-1, 1]) bossShot(b, 'wave', b.x + d * 14, b.sy, d * 2.5, 0, { w: 10, h: 10 });
            dust(b.x, b.sy, 14);
          }
          break; }
        case 'land': if (b.t > 0.45) { b.st = 'throw'; b.t = 0; b.n = 0; } break;
        case 'throw':
          b.face = toward(b);
          if (b.t > 0.42 / b.mul) {
            b.t = 0; b.n++;
            bossShot(b, 'jar', b.x + b.face * 10, b.y - 30, clamp((pcx() - b.x) / 48, -3.4, 3.4) + rnd(-0.3, 0.3), -4.3, { g: 0.2, w: 9, h: 10, l: 5 });
            SFX.play('throw');
            if (b.n >= (b.hp >= 3 ? 2 : 3)) { b.st = 'dizzy'; b.t = 0; SFX.play('dizzy'); }
          }
          break;
        case 'dizzy': if (b.t > 2.3) { b.st = 'idle'; b.t = 0; } break;
      }
    }
  },

  /* ---- Laundry Golem (Temple 2): charges, crashes into the wall, sits dizzy. Stomp it. ---- */
  golem: {
    name: 'The Laundry Golem', intro: 'Who tracked mud on my clean laundry?! SPIN CYCLE!', introVoice: 'groan', hurtVoice: 'mmf', dieVoice: 'groandie', tauntVoice: 'groan',
    hurtLines: ['My buttons!', 'That was my best sock!', 'Rinse and REPEAT!'],
    taunts: ['Folded!', 'Pre-soaked and pressed!'],
    defeat: 'Fine… I’ll go fold myself.', endMusic: 'lava',
    box: b => [b.x - 15, b.y - 30, 30, 30], center: b => [b.x, b.y - 15], vuln: b => b.st === 'dizzy',
    update(b, here, rm) {
      switch (b.st) {
        case 'idle': b.face = toward(b); if (here && b.t > 0.9 / b.mul) { b.st = 'windup'; b.t = 0; SFX.play('charge'); } break;
        case 'windup':
          if (Math.random() < 0.4) G.parts.push({ x: b.x + rnd(-10, 10), y: b.y - 30, vx: rnd(-0.3, 0.3), vy: rnd(-1.2, -0.5), l: 0.6, m: 0.6, s: rnd(2, 4), c: 'rgba(240,240,250,.6)', g: -0.01, type: 'dust' });
          if (b.t > 0.55) { b.st = 'charge'; b.t = 0; b.vx = b.face * 3 * Math.min(1.4, b.mul); SFX.voice('bosshup', 300); }
          break;
        case 'charge': {
          b.x += b.vx; if ((G.t * 10 | 0) % 2) dust(b.x - Math.sign(b.vx) * 12, b.y, 1);
          const front = b.x + Math.sign(b.vx) * 16, lo = rm.x + TS, hi = rm.x + rm.w - TS;
          if (isSolid(Math.floor(front / TS), Math.floor((b.y - 8) / TS)) || front < lo || front > hi) {
            b.x = clamp(b.x, lo + 15, hi - 15); b.st = 'dizzy'; b.t = 0; b.squash = 0.7; G.shake = 10; SFX.play('thud'); SFX.play('dizzy');
            for (let i = 0; i < 1 + (b.hp < 3 ? 1 : 0); i++) bossShot(b, 'sock', rm.x + TS * 2 + Math.random() * (rm.w - TS * 4), rm.y + TS * 1.5, 0, 0, { g: 0.12, w: 9, h: 9, l: 4 });
          }
          break; }
        case 'dizzy': if (b.t > 2.2) { b.st = 'idle'; b.t = 0; } break;
      }
    }
  },

  /* ---- Frost Bat Queen (Temple 4): flies, drops ice shards, swoops twice, then rests. Stomp her. ---- */
  batqueen: {
    name: 'The Frost Bat Queen', intro: 'Shhh! I was HIBERNATING. Now you’re going to be FROZEN!', introVoice: 'eep', hurtVoice: 'squeak', dieVoice: 'wail', tauntVoice: 'eep',
    hurtLines: ['Eek! My wings!', 'So rude!', 'Brrrat!'],
    taunts: ['Chilly reception, isn’t it?', 'Eep eep eep!'],
    defeat: 'Fine, fine. Back to sleep… wake me in spring.', endMusic: 'ice',
    box: b => [b.x - 14, b.y - 10, 28, 20], center: b => [b.x, b.y], vuln: b => b.st === 'tired',
    reset(b) { b.y = b.sy - 60; b.hy = b.sy - 112; },
    update(b, here, rm) {
      const cx = rm.x + rm.w / 2;
      switch (b.st) {
        case 'idle': b.st = 'hover'; b.t = 0; b.n = 0; b.drop = 0; break;
        case 'hover': {
          const tx = cx + Math.sin(b.t * 0.9) * 130, ty = b.hy + Math.sin(b.t * 1.8) * 12;
          b.x += (tx - b.x) * 0.05; b.y += (ty - b.y) * 0.05; b.face = toward(b);
          b.drop -= 1 / 60; if (here && b.drop <= 0) { b.drop = 0.85 / b.mul; bossShot(b, 'shard', b.x, b.y + 8, 0, 0.5, { g: 0.2, w: 6, h: 10, l: 4 }); SFX.play('crack'); }
          if (b.t > 3.6) { b.st = 'aim'; b.t = 0; SFX.voice('eep', 200); }
          break; }
        case 'aim': b.tx = pcx(); b.ty = pcy(); if (b.t > 0.55) { b.st = 'swoop'; b.t = 0; SFX.play('dash'); } break;
        case 'swoop': {
          const dx = b.tx - b.x, dy = b.ty - b.y, d = Math.hypot(dx, dy) || 1, sp = 4.2 * Math.min(1.3, b.mul);
          b.x += dx / d * sp; b.y += dy / d * sp; b.face = Math.sign(dx) || b.face;
          if (d < 8 || b.y > b.sy - 14 || b.t > 2) { b.st = 'rise'; b.t = 0; b.n++; }
          break; }
        case 'rise': b.y += (b.hy - b.y) * 0.06; if (b.t > 0.9) { b.t = 0; b.st = b.n >= 2 ? 'fall' : 'hover'; if (b.st === 'hover') b.t = 1.8; } break;
        case 'fall': b.vy = (b.vy || 0) + 0.25; b.y += b.vy; if (b.y >= b.sy - 10) { b.y = b.sy - 10; b.vy = 0; b.st = 'tired'; b.t = 0; G.shake = 5; SFX.play('thud'); SFX.play('dizzy'); dust(b.x, b.sy, 10); } break;
        case 'tired': if (b.t > 2.4) { b.st = 'rise'; b.t = 0; b.n = 0; } break;
      }
    }
  },

  /* ---- Overgrown Totem (Temple 5): three stacked heads spit volleys, then the top head opens. Slash or stomp it. ---- */
  totem: {
    name: 'The Overgrown Totem', intro: 'WHO DISTURBS THE TOTEM? (That’s me. I’m the totem.)', introVoice: 'hmph', hurtVoice: 'mmf', dieVoice: 'groandie', tauntVoice: 'hmph',
    hurtLines: ['Ow, my face! One of them.', 'I had THREE heads. Have you seen my head?', 'Timber!'],
    taunts: ['The totem is unimpressed.', 'Ha! Stone beats tomb robber.'],
    defeat: 'Okay. You may pass. Please don’t tell the other totems.', endMusic: 'jungle',
    box: b => { const h = 14 + Math.max(b.hp, 1) * 16; return [b.x - 14, b.y - h, 28, h]; },
    bladeBox: b => { const h = 14 + Math.max(b.hp, 1) * 16; return [b.x - 14, b.y - h, 28, 18]; },
    center: b => [b.x, b.y - 14 - b.hp * 8], vuln: b => b.st === 'open',
    update(b, here, rm) {
      b.face = toward(b);
      switch (b.st) {
        case 'idle': b.st = 'volley'; b.t = 0; b.n = 0; break;
        case 'volley':
          if (here && b.t > 0.65 / b.mul) {
            b.t = 0; const head = b.n % Math.max(b.hp, 1), y = b.y - 22 - head * 16, dx = pcx() - b.x, dy = pcy() - y, d = Math.hypot(dx, dy) || 1;
            bossShot(b, 'glob', b.x + b.face * 12, y, dx / d * 2.3, dy / d * 2.3, { w: 7, h: 7, l: 6 }); SFX.play('spit'); b.n++;
            if (b.n >= 4 + (3 - b.hp)) { b.st = 'opening'; b.t = 0; }
          }
          break;
        case 'opening': if (b.t > 0.55) { b.st = 'open'; b.t = 0; SFX.play('dizzy'); } break;
        case 'open': if (b.t > 2.4) { b.st = 'volley'; b.t = 0; b.n = 0; } break;
      }
    },
    onHurt(b) { const y = b.y - 14 - (b.hp + 1) * 16; for (let i = 0; i < 14; i++) G.parts.push({ x: b.x, y: y + 8, vx: rnd(-2.5, 2.5), vy: rnd(-3.5, -1), l: rnd(0.6, 1.1), m: 1.1, s: rnd(2, 4), c: i % 2 ? '#87905e' : '#5d6a42', g: 0.2, type: 'rock', r: rnd(0, 6), vr: rnd(-0.3, 0.3) }); }
  },

  /* ---- Grand Puffer (Temple 6, underwater): chases, puffs up and fires spines, then goes limp. Slash it. ---- */
  puffer: {
    name: 'The Grand Puffer', intro: 'Blub! This is MY bath! Prepare to get POKED!', introVoice: 'boo', hurtVoice: 'glub', dieVoice: 'wail', tauntVoice: 'glub',
    hurtLines: ['Pfff! My spines!', 'Bloop!', 'Not the face!'],
    taunts: ['Blub blub blub!', 'Too spiky for you?'],
    defeat: 'Fine… I’ll go deflate somewhere quiet.', endMusic: 'shrine',
    r: b => b.st === 'puffed' ? 22 : b.st === 'inflate' ? 12 + b.t / 0.4 * 10 : 13,
    box(b) { const r = this.r(b); return [b.x - r, b.y - r, r * 2, r * 2]; }, center: b => [b.x, b.y], vuln: b => b.st === 'limp',
    reset(b) { b.y = b.sy - 40; },
    update(b, here, rm) {
      switch (b.st) {
        case 'idle': b.st = 'chase'; b.t = 0; break;
        case 'chase': {
          const dx = pcx() - b.x, dy = pcy() - b.y, d = Math.hypot(dx, dy) || 1, sp = 0.55 * b.mul;
          b.x += dx / d * sp; b.y += dy / d * sp; b.face = Math.sign(dx) || b.face;
          b.x = clamp(b.x, rm.x + TS + 14, rm.x + rm.w - TS - 14); b.y = clamp(b.y, (rm.wy || rm.y) + 18, rm.y + rm.h - TS - 14);
          if (b.t > 2.6) { b.st = 'inflate'; b.t = 0; SFX.play('charge'); }
          break; }
        case 'inflate': if (b.t > 0.4) { b.st = 'puffed'; b.t = 0; SFX.play('poof'); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; bossShot(b, 'spine', b.x + Math.cos(a) * 22, b.y + Math.sin(a) * 22, Math.cos(a) * 2.2, Math.sin(a) * 2.2, { w: 6, h: 6, l: 3 }); } } break;
        case 'puffed': if (b.t > 1.5) { b.st = 'limp'; b.t = 0; SFX.play('dizzy'); } break;
        case 'limp': b.y = Math.min(b.y + 0.25, rm.y + rm.h - TS - 14); if (b.t > 2.2) { b.st = 'chase'; b.t = 0; } break;
      }
    }
  },

  /* ---- Pickle Press (Temple 7): tracks you from the ceiling, slams, gets stuck. Stomp the bolt on top. ---- */
  press: {
    name: 'The Pickle Press', intro: 'Welcome to the Pickle Press. You’re about to get very, very flat.', introVoice: 'hmph', hurtVoice: 'mmf', dieVoice: 'noo', tauntVoice: 'laugh',
    hurtLines: ['Clank!', 'My gaskets!', 'That’s going on your permanent record!'],
    taunts: ['Pressed and dressed!', 'Next!'],
    defeat: 'Out of order… out of… order…', endMusic: 'clock',
    box: b => [b.x - 20, b.y - 34, 40, 34], center: b => [b.x, b.y - 17], vuln: b => b.st === 'stuck',
    reset(b, first) { b.top = b.sy - 112; b.y = b.top; },
    hurtUpdate(b) { b.y += (b.top - b.y) * 0.12; },
    update(b, here, rm) {
      switch (b.st) {
        case 'idle': b.st = 'track'; b.t = 0; break;
        case 'track': {
          const lo = rm.x + TS + 20, hi = rm.x + rm.w - TS - 20;
          b.x += clamp(pcx() - b.x, -1.5 * b.mul, 1.5 * b.mul); b.x = clamp(b.x, lo, hi); b.y += (b.top - b.y) * 0.1;
          if (here && b.t > 1.7 / b.mul) { b.st = 'warn'; b.t = 0; SFX.play('click'); }
          break; }
        case 'warn': if (b.t > 0.5) { b.st = 'slam'; b.t = 0; b.vy = 1; } break;
        case 'slam':
          b.vy += 0.9; b.y += b.vy;
          if (b.y >= b.sy) { b.y = b.sy; b.st = 'stuck'; b.t = 0; G.shake = 11; SFX.play('thud'); SFX.play('crush'); for (const d of [-1, 1]) bossShot(b, 'wave', b.x + d * 22, b.sy, d * 2.3, 0, { w: 10, h: 10 }); dust(b.x, b.sy, 16); }
          break;
        case 'stuck': if (b.t > 1.9) { b.st = 'rise'; b.t = 0; } break;
        case 'rise': b.y -= 1.6; if (b.y <= b.top) { b.y = b.top; b.st = 'track'; b.t = 0; } break;
      }
    }
  },

  /* ---- Gale Gull (Temple 8): passes overhead with gusts and feathers, then roosts on the pillar. Stomp or slash it. ---- */
  gull: {
    name: 'The Gale Gull', intro: 'SQUAWK! This is MY spire! Hold onto your hat!', introVoice: 'eek', hurtVoice: 'squeak', dieVoice: 'wail', tauntVoice: 'hehe',
    hurtLines: ['My feathers!', 'SQUAWK!', 'Not the tail feathers!'],
    taunts: ['Blown away!', 'SQUAWK-ha-ha!'],
    defeat: 'Fine! I’m migrating! South! Far, far south!', endMusic: 'sky',
    box: b => [b.x - 14, b.y - 12, 28, 22], center: b => [b.x, b.y], vuln: b => b.st === 'roost',
    reset(b) { b.y = b.sy - 90; b.dir = 1; },
    update(b, here, rm) {
      const top = rm.y + TS * 2.6, lo = rm.x + TS * 2, hi = rm.x + rm.w - TS * 2;
      G.gust = 0;
      switch (b.st) {
        case 'idle': b.st = 'takeoff'; b.t = 0; break;
        case 'pass': {
          b.x += b.dir * 2.2 * Math.min(1.4, b.mul); b.y += (top + Math.sin(b.t * 5) * 10 - b.y) * 0.1; b.face = b.dir;
          if (here) G.gust = b.dir * 0.9;
          b.drop -= 1 / 60; if (here && b.drop <= 0) { b.drop = 0.45 / b.mul; bossShot(b, 'feather', b.x, b.y + 8, b.dir * 0.8, 1.1, { w: 8, h: 6, l: 5 }); SFX.play('throw'); }
          if ((b.dir > 0 && b.x >= hi) || (b.dir < 0 && b.x <= lo)) { b.dir = -b.dir; b.n++; if (b.n >= 3) { b.st = 'land'; b.t = 0; } }
          break; }
        case 'land': b.x += (b.sx - b.x) * 0.06; b.y += (b.sy - 8 - b.y) * 0.06; if (Math.abs(b.y - (b.sy - 8)) < 2 && Math.abs(b.x - b.sx) < 3) { b.x = b.sx; b.y = b.sy - 8; b.st = 'roost'; b.t = 0; SFX.play('dizzy'); } break;
        case 'roost': if (b.t > 2.4) { b.st = 'takeoff'; b.t = 0; } break;
        case 'takeoff': b.y += (top - b.y) * 0.07; if (b.t > 0.8) { b.st = 'pass'; b.t = 0; b.n = 0; b.drop = 0.6; b.dir = pcx() < b.x ? 1 : -1; SFX.voice('eek', 300); } break;
      }
    }
  }
};

function resetBoss(first) {
  const b = G.boss, D = BOSSES[b.type];
  Object.assign(b, { x: b.sx, y: b.sy, vx: 0, vy: 0, hp: D.hp || 3, maxHp: D.hp || 3, st: first ? 'wait' : 'idle', t: 0, face: -1, flash: 0, mul: 1, hit: -1, squash: 1, n: 0, dir: 1, drop: 0 });
  if (!b.anchor) b.anchor = { get x() { return b.x; }, get y() { const bx = BOSSES[b.type].box(b); return bx[1] + 46; } };
  if (D.reset) D.reset(b, first);
  G.gust = 0;
}
const bossHit = () => BOSSES[G.boss.type].box(G.boss);
const bossVulnerable = () => BOSSES[G.boss.type].vuln(G.boss);
const bossFighting = () => !!G.boss && G.boss.room === G.room && !G.bossDone && G.boss.st !== 'wait';
function updateBoss() {
  const b = G.boss; if (!b) return; const D = BOSSES[b.type];
  if (b.flash > 0) b.flash--;
  b.squash += (1 - b.squash) * 0.2;
  const here = G.state === 'play' && G.room === b.room, rm = G.rooms[b.room];
  b.t += 1 / 60;
  if (b.st === 'wait') { if (here && !G.demo) { b.st = 'intro'; b.t = 0; G.bossStart = G.time; say(D.intro, 3.4, b.anchor); SFX.play('king'); SFX.voice(D.introVoice); Music.play('boss'); } return; }
  if (b.st === 'intro') { if (b.t > 2.6) { b.st = 'idle'; b.t = 0; } return; }
  if (b.st === 'hurt') { if (D.hurtUpdate) D.hurtUpdate(b); if (b.t > 0.75) { if (b.hp <= 0) defeatBoss(); else { b.st = 'idle'; b.t = 0; } } return; }
  if (b.st === 'dead') { b.t = Math.min(b.t, 99); return; }
  D.update(b, here, rm);
}
function hurtBoss() {
  const b = G.boss, D = BOSSES[b.type]; if (!D.vuln(b)) return;
  b.hp--; b.st = 'hurt'; b.t = 0; b.flash = 30; b.mul += 0.28; G.hitstop = 6; G.shake = 10; G.gust = 0;
  SFX.play('bosshit'); SFX.voice(b.hp > 0 ? D.hurtVoice : D.dieVoice, 200);
  const c = D.center(b); sparkle(c[0], c[1], '#fff2b0', 20);
  if (b.hp > 0) say(pick(D.hurtLines), 2.2, b.anchor);
  if (D.onHurt) D.onHurt(b);
}
function defeatBoss() {
  const b = G.boss, D = BOSSES[b.type];
  b.st = 'dead'; b.t = 0; G.bossDone = true; G.bossTime = G.time - (G.bossStart != null ? G.bossStart : G.time); G.gust = 0;
  say(D.defeat, 5.5, b.anchor); Music.play(D.endMusic); SFX.play('pickle');
  G.shots = G.shots.filter(s => s.room !== b.room);
  const c = D.center(b); sparkle(c[0], c[1], '#ffe066', 50);
  toast(D.defeatToast || D.name + ' is beaten! The exit is open.');
}
