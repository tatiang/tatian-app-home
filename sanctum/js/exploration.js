// Sanctum shared classic-script runtime; load in index.html order.
/* ============================================================================
   5. NAVIGATION, EXPLORATION & AUTO-MAP
   ============================================================================ */
function markExplored() {
  const f = state.floor;
  state.quests.deepest=Math.max(state.quests.deepest,f);
  const radius=eclipseDark()?0:1;
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      const nx = state.x + dx;
      const ny = state.y + dy;
      if (nx >= 0 && nx < MAP_SIZE && ny >= 0 && ny < MAP_SIZE) {
        state.explored[f][ny][nx] = true;
      }
    }
  }
  observeExploration();
}

function drawMinimap(targetCanvas, fullMode = false) {
  const mctx = targetCanvas.getContext('2d');
  const w = targetCanvas.width;
  const h = targetCanvas.height;
  const cell = w / MAP_SIZE;
  const floor = FLOORS[state.floor];

  mctx.fillStyle = '#07090d';
  mctx.fillRect(0, 0, w, h);

  for (let y = 0; y < MAP_SIZE; y++) {
    for (let x = 0; x < MAP_SIZE; x++) {
      if (!state.explored[state.floor][y][x]) continue;
      const t = floor.grid[y][x];
      if (t === 1 || t === 2) mctx.fillStyle = t === 2 ? '#34473b' : '#2a2f3a';
      else if (t === 3 || t === 4) mctx.fillStyle = t === 4 ? '#b45309' : '#78350f';
      else mctx.fillStyle = '#141923';
      mctx.fillRect(x * cell, y * cell, cell - 0.5, cell - 0.5);

      const discovery=EXPEDITION_EVENTS.find(e=>e.floor===state.floor&&e.x===x&&e.y===y&&!state.events[e.id]);
      const presence=livingAt(state.floor,x,y);
      if(presence){const contactQuest=questContactAt(state.floor,x,y);if(contactQuest?.id===state.quests.tracked){mctx.strokeStyle='#fef08a';mctx.lineWidth=Math.max(1,cell*.10);mctx.strokeRect(x*cell+cell*.12,y*cell+cell*.12,cell*.76,cell*.76);}mctx.fillStyle=['patrol','camp','stranger'].includes(presence.kind)?'#fb7185':presence.kind==='merchant'?'#fbbf24':'#5eead4';mctx.beginPath();mctx.arc((x+.5)*cell,(y+.5)*cell,cell*.30,0,Math.PI*2);mctx.fill();}
      else if(questAt(state.floor,x,y)||questContactAt(state.floor,x,y)){const marker=questAt(state.floor,x,y)||questContactAt(state.floor,x,y);mctx.fillStyle=marker.id===state.quests.tracked?'#fef08a':'#a5b4fc';mctx.beginPath();mctx.moveTo((x+.5)*cell,(y+.14)*cell);mctx.lineTo((x+.86)*cell,(y+.5)*cell);mctx.lineTo((x+.5)*cell,(y+.86)*cell);mctx.lineTo((x+.14)*cell,(y+.5)*cell);mctx.closePath();mctx.fill();}
      else if(storyAt(state.floor,x,y)){mctx.fillStyle='#a5b4fc';mctx.beginPath();mctx.moveTo((x+.5)*cell,(y+.15)*cell);mctx.lineTo((x+.85)*cell,(y+.5)*cell);mctx.lineTo((x+.5)*cell,(y+.85)*cell);mctx.lineTo((x+.15)*cell,(y+.5)*cell);mctx.closePath();mctx.fill();}
      else if(discovery) {
        mctx.fillStyle='#f0abfc'; mctx.fillRect(x*cell+cell*.32,y*cell+cell*.32,cell*.36,cell*.36);
      } else if (explorationMarker(explorationAt(state.floor,x,y))) {
        const q=explorationAt(state.floor,x,y),symbols={clue:'i',hazard:'!',puzzle:'?',portal:'↔',secret:'S',cache:'◆',trial:'X',shift:'↕'};
        mctx.fillStyle=explorationActive(q)?EXPLORATION_COLORS[q.kind]:'#64748b';
        mctx.fillRect(x*cell+cell*.12,y*cell+cell*.12,cell*.76,cell*.76);
        mctx.fillStyle='#101119';mctx.font='bold '+Math.max(6,Math.floor(cell*.65))+'px sans-serif';mctx.textAlign='center';mctx.textBaseline='middle';mctx.fillText(symbols[q.kind],(x+.5)*cell,(y+.52)*cell);
      } else if (t === 5 && !state.openedChests[`${state.floor}:${x},${y}`]) {
        mctx.fillStyle = '#facc15';
        mctx.fillRect(x * cell + cell * 0.28, y * cell + cell * 0.28, cell * 0.44, cell * 0.44);
      } else if (t === 6) {
        mctx.fillStyle = (state.shrines[state.floor]||0)>=difficulty().shrine?'#64748b':'#38bdf8';
        mctx.beginPath(); mctx.arc(x * cell + cell / 2, y * cell + cell / 2, cell * 0.28, 0, Math.PI * 2); mctx.fill();
      } else if ((t===7||t===9)&&guardianPending()) {
        mctx.fillStyle='#ef4444';mctx.beginPath();mctx.arc(x*cell+cell/2,y*cell+cell/2,cell*.34,0,Math.PI*2);mctx.fill();
      } else if (t === 7 || t === 8) {
        mctx.fillStyle = t === 7 ? '#a855f7' : '#f0d080';
        mctx.fillRect(x * cell + cell * 0.22, y * cell + cell * 0.22, cell * 0.56, cell * 0.56);
      }
      if(atTownReturnPoint(state.floor,x,y)){
        mctx.strokeStyle='#5eead4';mctx.lineWidth=Math.max(1,cell*.12);mctx.strokeRect(x*cell+cell*.12,y*cell+cell*.12,cell*.76,cell*.76);
        mctx.fillStyle='#fef08a';mctx.fillRect(x*cell+cell*.29,y*cell+cell*.29,cell*.42,cell*.42);
      }
      if(state.exploration.notes[state.floor+':'+x+','+y]){mctx.fillStyle='#fef3c7';mctx.fillRect(x*cell+cell*.71,y*cell+cell*.08,cell*.22,cell*.22);}
    }
  }

  // Player arrow
  const px = (state.x + 0.5) * cell;
  const py = (state.y + 0.5) * cell;
  mctx.save();
  mctx.translate(px, py);
  // Subtle cyan halo and larger high-contrast gold arrow remain distinct from map icons.
  mctx.beginPath();
  mctx.arc(0,0,cell*.63,0,Math.PI*2);
  mctx.fillStyle='rgba(8,19,29,.94)';
  mctx.fill();
  mctx.strokeStyle='#10141b';mctx.lineWidth=Math.max(2.5,cell*.20);mctx.stroke();
  mctx.strokeStyle='#59b9ca';
  mctx.lineWidth=Math.max(1.15,cell*.09);
  mctx.shadowColor='rgba(93,220,255,.26)';
  mctx.shadowBlur=Math.max(1,cell*.12);
  mctx.stroke();
  mctx.shadowBlur=0;
  mctx.rotate(angleToTarget(state.dir) + Math.PI / 2);
  mctx.fillStyle = '#f0d080';
  mctx.beginPath();
  mctx.moveTo(0, -cell * 0.46);
  mctx.lineTo(-cell * 0.34, cell * 0.32);
  mctx.lineTo(cell * 0.34, cell * 0.32);
  mctx.closePath();
  mctx.fill();
  mctx.restore();
}

function updateHUD() {
  const roomLabel=document.getElementById('crypt-room-title');
  if(roomLabel&&state){roomLabel.classList.remove('hidden');roomLabel.textContent=dungeonRegion(state.floor,state.x,state.y).name;}

  const floor = FLOORS[state.floor];
  document.getElementById('hud-floor').textContent = floor.name;
  document.getElementById('minimap-floor').textContent = floor.code;
  document.getElementById('hud-gold').textContent = state.gold;
  document.getElementById('hud-compass').textContent = DIR_VEC[state.dir].label;
  const compass=document.getElementById('dungeon-compass'),heading=['North','East','South','West'][state.dir];
  compass.setAttribute('data-facing',DIR_VEC[state.dir].label);
  compass.setAttribute('aria-label','Party facing '+heading);
  compass.style.setProperty('--heading-angle',(state.dir*90)+'deg');
  document.getElementById('compass-facing').textContent=heading.toUpperCase();
  document.getElementById('hud-coords').textContent = `(${state.x}, ${state.y})`;
  const pressure=encounterPressure();
  document.getElementById('threat-meter').style.width=(pressure*100)+'%';
  document.getElementById('threat-label').textContent=pressure>.74?'Danger close':pressure>.3?'Uneasy':'Quiet';
  drawMinimap(document.getElementById('minimap-canvas'));
  renderPartyStrip();
}

// Door motion is cosmetic, never persisted or used for collision.
let doorMotion=null;
let doorIntent=null;
function intendedDoor(front){return doorIntent?.ref===state&&doorIntent.x===front.x&&doorIntent.y===front.y;}
function animateOpenedDoor(x,y){if(state.floor===0&&!reducedMotion())doorMotion={ref:state,x,y,started:Date.now()};}
function turnPlayer(delta) {
  if (!canExplore()) return;
  doorIntent=null;
  state.dir = (state.dir + delta + 4) % 4;
  playSfx('step');
  updateHUD();
  saveGame(false);
}

function moveStep(fwd, strafe) {
  if (!canExplore()) return;
  const f = DIR_VEC[state.dir];
  const r = DIR_VEC[(state.dir + 1) % 4];
  const nx = state.x + f.x * fwd + r.x * strafe;
  const ny = state.y + f.y * fwd + r.y * strafe;
  if (nx < 0 || nx >= MAP_SIZE || ny < 0 || ny >= MAP_SIZE) return;

  const tile = FLOORS[state.floor].grid[ny][nx];
  if (tile === 1 || tile === 2) {
    const secret=explorationAt(state.floor,nx,ny);
    if(secret?.kind==='secret'&&explorationActive(secret)&&explorationKnown(secret)){showMessage('A false wall shimmers. Inspect with SPACE.',1800);return;}
    showMessage('Blocked by solid stone.', 1000);
    return;
  }
  if (tile === 3 || tile === 4) {
    if(fwd===1&&strafe===0){doorIntent={ref:state,x:nx,y:ny};updateContextPrompt();}
    showMessage(tile === 4 ? 'A locked iron door blocks the way. Press SPACE.' : 'A wooden door blocks the way. Press SPACE.', 1400);
    return;
  }

  doorIntent=null;
  state.x = nx;
  state.y = ny;
  state.stepsSinceBattle++;
  state.stats.steps++;expeditionRecord().steps++;
  playSfx('step');
  markExplored();
  updateHUD();

  if(!livingHere()&&explorationOnStep()){saveGame(false);return;}

  if (tile===9 && guardianPending()) {
    beginGuardian();
    return;
  }

  advancePatrol();
  const encounter=livingHere();
  if(encounter){
    showMessage(encounter.title+' — interact with SPACE.',2400);
    if(encounter.kind==='patrol'){openLivingEncounter();updateHUD();return;}
    updateHUD();saveGame(false);return;
  }
  const quest=questAt(state.floor,state.x,state.y)||questContactAt(state.floor,state.x,state.y);
  if(quest){showMessage(quest.title+' — investigate with SPACE.',2800);updateHUD();saveGame(false);return;}
  const story=storyAt(state.floor,state.x,state.y);if(story){showMessage(story.site.title+' — investigate with SPACE.',3200);updateHUD();saveGame(false);return;}
  // Escalating encounter pressure leaves breathing room after each fight.
  const {min,max}=encounterWindow();
  const pressure=encounterPressure();
  if(currentEvent()) showMessage('An unusual presence. Investigate with SPACE.',2500);
  if (tile === 0 && !currentEvent() && state.stepsSinceBattle >= min &&
      (state.stepsSinceBattle>=max || Math.random() < 0.14+pressure*0.42)) {
    if(Math.random()<.36&&spawnLivingEncounter()){state.stepsSinceBattle=0;openLivingEncounter();updateHUD();return;}
    const {foes:formation,rare}=chooseRoamingFormation();startBattle(formation,false,null,null,true);
    if(rare&&battle)battleMessage('Rare formation: a coordinated hunting party. Break the support line first.');
  } else {
    if(state.stepsSinceBattle===max-2)showMessage('Something stirs in the darkness...',1800);
    saveGame(false);
  }
}

function getFrontTile() {
  const f = DIR_VEC[state.dir];
  const fx = state.x + f.x;
  const fy = state.y + f.y;
  if (fx < 0 || fx >= MAP_SIZE || fy < 0 || fy >= MAP_SIZE) return { tile: -1, x: fx, y: fy };
  return { tile: FLOORS[state.floor].grid[fy][fx], x: fx, y: fy };
}

function updateContextPrompt() {
  const wrap = document.getElementById('context-prompt');
  const txt = document.getElementById('context-prompt-text');
  if (!canExplore()) {
    wrap.classList.add('hidden');
    return;
  }
  const here = FLOORS[state.floor].grid[state.y][state.x];
  const front = getFrontTile();
  if((front.tile===3||front.tile===4)&&intendedDoor(front)){txt.textContent=front.tile===4?'Unlock Door':'Open Door';wrap.classList.remove('hidden');}
  else if (livingHere()) { txt.textContent=livingHere().kind==='merchant'?'Trade':'Encounter';wrap.classList.remove('hidden'); }
  else if (questAt(state.floor,state.x,state.y)||questContactAt(state.floor,state.x,state.y)) {txt.textContent='Quest';wrap.classList.remove('hidden');}
  else if(storyAt(state.floor,state.x,state.y)){txt.textContent='Investigate testimony';wrap.classList.remove('hidden');}
  else if (currentEvent()) { txt.textContent='Investigate'; wrap.classList.remove('hidden'); }
  else if(explorationTarget()){txt.textContent=explorationTarget().kind==='secret'?'Inspect Wall':explorationTarget().title;wrap.classList.remove('hidden');}
  else if (here === 5 && !state.openedChests[`${state.floor}:${state.x},${state.y}`]) { txt.textContent = 'Open Chest'; wrap.classList.remove('hidden'); }
  else if (here === 6) { txt.textContent = (state.shrines[state.floor]||0)>=difficulty().shrine?'Shrine Exhausted':'Drink from Shrine'; wrap.classList.remove('hidden'); }
  else if (here===9&&(guardianPending()||state.floor===5&&state.bossDefeated)) {txt.textContent=guardianPending()?'Challenge '+MONSTERS[FLOORS[state.floor].guardian].name:'Enter Archive of Lost Names';wrap.classList.remove('hidden');}
  else if (here === 7) { txt.textContent = guardianPending()?'Challenge '+MONSTERS[FLOORS[state.floor].guardian].name:'Descend Stairs'; wrap.classList.remove('hidden'); }
  else if (here === 8) { txt.textContent = state.floor===0||state.floor===6&&campaignId()==='archive'?'Return to Oakhaven':'Ascend Stairs · Town [T]'; wrap.classList.remove('hidden'); }
  else if(front.tile===3||front.tile===4){txt.textContent=front.tile===4?'Unlock Door':'Open Door';wrap.classList.remove('hidden');}
  else { wrap.classList.add('hidden'); }
}

function interact() {
  if (!canExplore()) return;
  // Optional contacts/inscriptions must not trap the party at a door.
  // Attempting forward movement selects the door even when an optional feature shares the square.
  if(intendedDoor(getFrontTile())&&interactFacingDoor())return;
  if (livingHere()) {openLivingEncounter();return;}
  const quest=questAt(state.floor,state.x,state.y);if(quest){openQuestSite(quest);return;}
  const lead=questContactAt(state.floor,state.x,state.y);if(lead){activateQuest(lead.id);openQuestDetail(lead.id);return;}
  if (storyAt(state.floor,state.x,state.y)){openStoryAt();return;}
  if (currentEvent()) {openExpeditionEvent();return;}
  const feature=explorationTarget();if(feature){openExplorationSite(feature);return;}
  const floor = FLOORS[state.floor];
  const here = floor.grid[state.y][state.x];
  const front = getFrontTile();

  // Standing on interactive tile
  if (here === 5 && !state.openedChests[`${state.floor}:${state.x},${state.y}`]) {
    openTreasureChest();
    return;
  }
  if (here === 6) {
    if((state.shrines[state.floor]||0)>=difficulty().shrine){showMessage('The shrine has gone silent.',2000);return;}
    state.shrines[state.floor]=(state.shrines[state.floor]||0)+1;
    state.party.forEach(h => {
      const st = getHeroStats(h);
      h.hp = st.maxHp;
      h.mp = st.maxMp;h.poison=0;
    });
    logJourney(floor.code+' — Restored at the shrine.');
    playSfx('heal');
    showMessage('The shrine’s radiant waters restore the party!', 3000);
    saveGame(false);
    updateHUD();
    return;
  }
  if (here === 8 && (state.floor === 0||state.floor===6&&campaignId()==='archive')) {
    requestTown();
    return;
  }
  if ((here===7||here===9)&&guardianPending()){beginGuardian();return;}
  if ((here === 7 || here===9&&state.floor===5&&state.bossDefeated) && state.floor < FLOORS.length - 1) {
    state.floor++;
    state.stepsSinceBattle=0;
    const nf = FLOORS[state.floor];
    logJourney('Descended to '+nf.name);
    state.x = nf.startX; state.y = nf.startY; state.dir = nf.startDir;
    camX = state.x + 0.5; camY = state.y + 0.5; camAngle = angleToTarget(state.dir);
    markExplored();
    playSfx('door');
    showMessage(`Descended to ${nf.name} · ${FLOOR_EXPLORATION[state.floor].name}`, 3200);
    saveGame(false);
    updateHUD();
    return;
  }
  if (here === 8 && state.floor > 0) {
    state.floor--;
    state.stepsSinceBattle=0;
    const nf = FLOORS[state.floor];
    const y=nf.grid.findIndex(row=>row.includes(7));
    state.x = y>=0?nf.grid[y].indexOf(7):nf.exit.x; state.y = y>=0?y:nf.exit.y;
    const facing=DIR_VEC.findIndex(v=>[0,5,6,7,8].includes(nf.grid[state.y+v.y]?.[state.x+v.x]));state.dir=facing>=0?facing:nf.startDir;
    camX = state.x + 0.5; camY = state.y + 0.5; camAngle = angleToTarget(state.dir);
    markExplored();
    playSfx('door');
    showMessage(`Ascended to ${nf.name}`, 2800);
    saveGame(false);
    updateHUD();
    return;
  }

  interactFacingDoor();
}

function interactFacingDoor(){
  const floor=FLOORS[state.floor],front=getFrontTile();
  if(front.tile!==3&&front.tile!==4)return false;
  doorIntent=null;
  if (front.tile === 3) {
    animateOpenedDoor(front.x,front.y);
    floor.grid[front.y][front.x] = 0;
    state.unlockedDoors[`${state.floor}:${front.x},${front.y}`] = true;
    saveGame(false);
    playSfx('door');
    showMessage('The wooden door creaks open.');
    updateHUD();
  } else if (front.tile === 4) {
    const hasKey = state.inventory.some(i => i.id === 'iron_key');
    if (hasKey) {
      animateOpenedDoor(front.x,front.y);
    floor.grid[front.y][front.x] = 0;
      state.unlockedDoors[`${state.floor}:${front.x},${front.y}`] = true;
      saveGame(false);
      playSfx('chest');
      showMessage('Unlocked with the Crypt Key!', 2600);
      updateHUD();
    } else {
      showMessage('Locked! Find the Crypt Key on Level 1.', 2600);
    }
  }
  return true;
}

