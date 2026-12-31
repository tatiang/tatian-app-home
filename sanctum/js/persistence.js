// Sanctum shared classic-script runtime; load in index.html order.
/* ============================================================================
   10. SAVE / LOAD & STARTUP
   ============================================================================ */
const SAVE_KEY = 'sanctum_mad_overlord_save_v1'; // Existing autosave, kept compatible.
const SAVE_SCHEMA=1; // Unversioned snapshots are legacy schema 0.
const AUTOSAVE_BACKUP_KEY='sanctum_autosave_recovery_v1';
const NAMED_SAVE_KEY = 'sanctum_mad_overlord_named_saves_v1';
const LEGACY_MIGRATION_KEY = 'sanctum_mad_overlord_legacy_archived_v1';
let saveSequence = 0;
let storageWarningShown = false;

function escapeSaveText(value) {
  return String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
}

function validSnapshot(s) {
  return !!s && (s.saveSchema===undefined||s.saveSchema===0||s.saveSchema===SAVE_SCHEMA) && Number.isInteger(s.floor) && s.floor >= 0 && s.floor < FLOORS.length &&
    Number.isInteger(s.x) && Number.isInteger(s.y) && s.x >= 0 && s.x < MAP_SIZE && s.y >= 0 && s.y < MAP_SIZE &&
    Number.isInteger(s.dir) && s.dir >= 0 && s.dir < 4 && Number.isFinite(s.gold) &&
    Array.isArray(s.party) && s.party.length === 4 && s.party.every(h =>
      h && typeof h.name === 'string' && CLASS_TEMPLATES[h.role] && h.base && h.equip &&
      Array.isArray(h.skills) && Number.isFinite(h.lv) && Number.isFinite(h.hp) && Number.isFinite(h.mp)) &&
    Array.isArray(s.inventory) && Array.isArray(s.explored) &&
    ((s.dungeonVersion===DUNGEON_VERSION&&[6,FLOORS.length].includes(s.explored.length)&&s.floor<s.explored.length&&s.explored.every(f=>Array.isArray(f)&&f.length===MAP_SIZE&&f.every(row=>Array.isArray(row)&&row.length===MAP_SIZE)))||
    (s.dungeonVersion!==DUNGEON_VERSION&&s.floor<3&&s.x<12&&s.y<12&&s.explored.length===3&&s.explored.every(f=>Array.isArray(f)&&f.length===12&&f.every(row=>Array.isArray(row)&&row.length===12))));
}

function readAutosave() {
  const raw = localStorage.getItem(SAVE_KEY);
  if (!raw) return null;
  const saved = JSON.parse(raw);
  if (!validSnapshot(saved)) throw new Error('The autosave is not a valid game.');
  return saved;
}

// Recovery is explicit: never silently prefer an earlier position to a current save.
function readRecoverySave(){
  const raw=localStorage.getItem(AUTOSAVE_BACKUP_KEY);if(!raw)return null;
  const saved=JSON.parse(raw);if(!validSnapshot(saved))throw Error('Invalid recovery checkpoint');return saved;
}
function writeAutosave(snapshot){
  if(!validSnapshot(snapshot))throw Error('Invalid current snapshot');
  const next=JSON.stringify(snapshot),old=localStorage.getItem(SAVE_KEY);
  if(old&&old!==next){
    // Only rotate a verified predecessor; damaged data can never poison recovery.
    try{const prior=JSON.parse(old);if(validSnapshot(prior)){const a={...prior,_save:{...prior._save,savedAt:''}},b={...snapshot,_save:{...snapshot._save,savedAt:''}};if(JSON.stringify(a)!==JSON.stringify(b))localStorage.setItem(AUTOSAVE_BACKUP_KEY,old);}}catch(e){/* Storage quota or corrupt old autosave: keep existing backup. */}
  }
  localStorage.setItem(SAVE_KEY,next);
}
function restoreRecoverySave(){
  try{const saved=readRecoverySave();if(!saved||battle)return false;
    if(!confirmRestore('Previous autosave recovery checkpoint'))return false;
    restoreSnapshot(saved,'Previous autosave recovery checkpoint');return true;
  }catch(e){saveManagerMessage('Unable to restore the recovery checkpoint.',true);return false;}
}
function readNamedSaves() {
  const raw = localStorage.getItem(NAMED_SAVE_KEY);
  if (!raw) return [];
  const slots = JSON.parse(raw);
  if (!Array.isArray(slots) || slots.some(s => !s || !/^[a-zA-Z0-9_-]+$/.test(s.id) ||
    typeof s.name !== 'string' || !validSnapshot(s.snapshot))) {
    throw new Error('Saved-game data could not be read.');
  }
  return slots;
}

function writeNamedSaves(slots) {
  localStorage.setItem(NAMED_SAVE_KEY, JSON.stringify(slots));
}

function migrateLegacySave() {
  // Preserve the single save created by older builds before the next autosave replaces it.
  if (localStorage.getItem(LEGACY_MIGRATION_KEY)) return;
  const previous = readAutosave();
  if (previous && !previous._save) {
    const slots = readNamedSaves();
    if (!slots.some(s => s.id === 'legacy-v1')) {
      slots.push({id:'legacy-v1', name:'Previous browser save', snapshot:previous});
      writeNamedSaves(slots);
    }
  }
  localStorage.setItem(LEGACY_MIGRATION_KEY, '1');
}

function snapshotGame() {
  const snapshot = JSON.parse(JSON.stringify(state));
  snapshot.saveSchema=SAVE_SCHEMA;
  snapshot._save = {
    savedAt: new Date().toISOString(),
    screen: !document.getElementById('end-screen').classList.contains('hidden') ? (endVictory ? 'victory' : 'defeat')
      : !document.getElementById('town-screen').classList.contains('hidden') ? 'town' : 'dungeon',
    townTab
  };
  return snapshot;
}

function saveGame(showToast = false) {
  if (!state || battle) return false;
  flushAutoGear();
  try {
    migrateLegacySave();
    writeAutosave(snapshotGame());
    storageWarningShown = false;
    if (showToast) showMessage('Autosave updated.', 1800);
    return true;
  } catch (e) {
    if (showToast || !storageWarningShown) showMessage('Unable to save in this browser. Check available storage.', 3200);
    storageWarningShown = true;
    return false;
  }
}

// Preview each snapshot using the actual raycaster and minimap, at reduced resolution.
// All shared renderer references are restored synchronously in finally; no saved
// game is restored, no progress is changed, and no thumbnail bytes are persisted.
function renderSavedPreview(snapshot,scene,map){
 if(!snapshot||!scene||!map)return false;
 const active=state,grids=FLOORS.map(f=>f.grid),camera=[camX,camY,camAngle,bobPhase,zBuffer];
 try{
  state=normalizeExpedition(JSON.parse(JSON.stringify(snapshot)));
  state.openedChests||={};state.unlockedDoors||={};resetDungeonDoors(state.unlockedDoors);applyQuestShortcut();applyExplorationLayout();
  camX=state.x+.5;camY=state.y+.5;camAngle=angleToTarget(state.dir);bobPhase=0;
  renderDungeon(0,scene,true);drawMinimap(map);return true;
 }catch(e){return false;}
 finally{state=active;FLOORS.forEach((f,i)=>f.grid=grids[i]);[camX,camY,camAngle,bobPhase,zBuffer]=camera;}
}
function savePreviewHTML(id){
 return '<div class="save-previews" aria-label="Saved dungeon preview and explored map"><figure><canvas id="save-scene-'+id+'" width="192" height="116" role="img" aria-label="Dungeon scene at saved position"></canvas><figcaption>Dungeon</figcaption></figure><figure><canvas id="save-map-'+id+'" width="116" height="116" role="img" aria-label="Explored map at saved position"></canvas><figcaption>Map</figcaption></figure></div>';
}
function suggestSaveName(slots=[],date=new Date()){
 if(!state)return '';
 const loc=!document.getElementById('town-screen').classList.contains('hidden')?'Oakhaven':FLOORS[state.floor].code+' ('+state.x+', '+state.y+')';
 const base=loc+' · '+date.toLocaleDateString([],{month:'short',day:'numeric'})+' '+date.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});
 let name=base,n=2;const names=new Set(slots.map(s=>s.name.toLocaleLowerCase()));
 while(names.has(name.toLocaleLowerCase()))name=base+' ('+(n++)+')';
 return name.slice(0,60);
}
const TARGET_LABEL={enemy:'1 foe',ally:'1 ally',all_enemies:'All foes',all_allies:'All allies',field:'Field'};
const EFFECT_ICONS={
 mark:['◎','Marks enemy'],mana:['◉','Restores mana'],heal:['♥','Healing'],revive:['✚','Revival'],fire:['🔥','Fire damage'],frost:['❄','Frost damage'],lightning:['ϟ','Lightning damage'],holy:['☀','Radiant damage'],shadow:['☾','Shadow damage'],arcane:['✦','Arcane damage'],slash:['⚔','Slashing damage'],pierce:['➶','Piercing damage'],blunt:['⚒','Blunt damage'],guard:['⛨','Protection'],cure:['✚','Cleanse'],control:['⌛','Control'],buff:['↑','Enhancement'],reveal:['◉','Reveal secrets'],returnGate:['↶','Return to town gate']
};
function spellEffectKeys(sk){
 if(!sk)return [];
 const keys=[];
 if(sk.heal||sk.selfHeal||sk.lifesteal)keys.push('heal');
 if(sk.reviveAll||sk.revive)keys.push('revive');
 if(sk.power||sk.scrollDamage)keys.push(sk.element||SKILL_TYPES[sk.id]||(sk.stat==='atk'?'slash':'arcane'));
 if(sk.guard||sk.ward||sk.id==='holy_aegis')keys.push('guard');
 if(sk.cure)keys.push('cure');
 if(sk.stunChance||sk.delay||sk.sleep||sk.silence||sk.id==='shield_bash'||['silence','blind','fear'].includes((sk.status41||SKILL_STATUS[sk.id])?.[0]))keys.push('control');
 if(sk.buff||sk.haste||sk.advance)keys.push('buff');
 if(sk.mark)keys.push('mark');if(sk.manaRestore)keys.push('mana');
 if(sk.field==='reveal')keys.push('reveal');
 if(sk.returnGate||sk.field==='return_gate')keys.push('returnGate');
 if(!keys.length&&sk.learn&&SKILLS[sk.learn])return spellEffectKeys(SKILLS[sk.learn]);
 return [...new Set(keys)].filter(k=>EFFECT_ICONS[k]);
}
function spellEffectBadges(sk){
 return spellEffectKeys(sk).map(k=>{const [symbol,label]=EFFECT_ICONS[k];return '<span class="spell-effect effect-'+k+'" title="'+label+'" aria-label="'+label+'">'+symbol+'</span>';}).join('');
}
function targetBadge(sk){
 if(!sk||!TARGET_LABEL[sk.target])return '';
 const group=sk.target.startsWith('all_'),field=sk.target==='field';
 const symbol=field?'◇':group?'●●●':'●';
 return spellEffectBadges(sk)+'<span class="target-badge '+(group?'target-group':field?'target-field':'target-single')+'" title="'+escapeSaveText(field?'Exploration only':group?'Group target':'Single target')+'"><span aria-hidden="true">'+symbol+'</span> '+TARGET_LABEL[sk.target]+'</span>';
}
// Focus is separate from buying a skill. Every node, including locked ones, is inspectable.
let treeFocusByHero={};
const TREE_STAT_ICONS={atk:'⚔',def:'⛨',mag:'✦',res:'☀',spd:'ϟ',crit:'✧',eva:'◈',maxHp:'♥',maxMp:'◉'};
function treeNodeLevel(h,n){return n.type==='skill'&&h.skills.includes(n.skillId)?n.max:Math.max(0,h.tree?.[n.id]||0);}
function treeNodeState(h,n){const level=treeNodeLevel(h,n);return level>=n.max?'mastered':skillNodeLocked(h,n)?'locked':level>0?'learned':'available';}
function treeIcon(n){if(n.type==='skill'){const keys=spellEffectKeys(SKILLS[n.skillId]);return EFFECT_ICONS[keys[0]]?.[0]||'✦';}return TREE_STAT_ICONS[n.stat]||'✦';}
function focusTreeNode(id){const h=state?.party[selectedTreeHero];if(!h||battle||!treeDefinitions(h).some(n=>n.id===id))return;treeFocusByHero[h.id+'-'+h.role]=id;const focus=document.getElementById('tree-focus-details');if(focus){focus.innerHTML=treeDetails(h,treeDefinitions(h).find(n=>n.id===id));document.querySelectorAll?.('.graph-node').forEach(el=>{const selected=el.dataset?.node===id;el.classList.toggle('selected',selected);el.setAttribute('aria-pressed',String(selected));});if(window.matchMedia?.('(max-width: 900px)').matches)focus.scrollIntoView?.({block:'nearest'});}else openModal('party');}
function treeNodeHTML(hero,n,selected=false){
 const level=treeNodeLevel(hero,n),status=treeNodeState(hero,n);
 const label={mastered:'Mastered',locked:'Locked',learned:'Learned',available:'Available'}[status],symbol={mastered:'✓',locked:'🔒',learned:'✓',available:'◇'}[status];
 return '<button type="button" class="graph-node '+status+(selected?' selected':'')+'" data-node="'+n.id+'" aria-pressed="'+selected+'" onclick="focusTreeNode(\''+n.id+'\')" title="'+escapeSaveText(skillNodeRequirement(n))+'"><span class="graph-medallion" aria-hidden="true">'+treeIcon(n)+'<i>'+symbol+'</i></span><span class="graph-node-copy"><b>'+escapeSaveText(n.name)+'</b><small>Skill Level '+level+'/'+n.max+' · '+label+'</small><small>Hero Level '+SKILL_LEVELS[n.tier]+(n.promo?' · '+n.promo:'')+'</small></span></button>';
}
function treeDetails(h,n){
 if(!n)return '';
 if(renovatedTree41(h)&&n.level!=null)return talentDetails41(h,n);
 const level=treeNodeLevel(h,n),status=treeNodeState(h,n),locked=status==='locked',maxed=level>=n.max,statLabel={maxHp:'Max HP',maxMp:'Max MP'}[n.stat]||n.stat?.toUpperCase();
 const current=n.type==='passive'?'+'+(level*n.perRank)+' '+statLabel:level?'Technique learned':'Not learned';
 const next=n.type==='passive'?'+'+(Math.min(n.max,level+1)*n.perRank)+' '+statLabel:'Unlock '+SKILLS[n.skillId].name;
 return '<div class="tree-detail-icon">'+treeIcon(n)+'</div><h4 class="font-display">'+escapeSaveText(n.name)+'</h4><p class="text-zinc-300">'+(n.type==='passive'?'Passive':'Active technique')+' · Skill Level '+level+'/'+n.max+'</p><p class="tree-detail-description">'+escapeSaveText(n.desc.replace(/per rank/g,'per skill level'))+'</p>'+(n.type==='skill'?'<p>'+targetBadge(SKILLS[n.skillId])+' · '+SKILLS[n.skillId].mp+' MP</p>':'')+'<dl><dt>Current</dt><dd>'+current+'</dd><dt>Next level</dt><dd>'+next+'</dd><dt>Requirements</dt><dd>'+escapeSaveText(skillNodeRequirement(n))+'</dd><dt>Cost</dt><dd>1 skill point</dd></dl><button class="gold-btn graph-buy" onclick="spendSkillPoint('+selectedTreeHero+',\''+n.id+'\')" '+(locked||maxed||!(h.sp>0)?'disabled':'')+'>'+(maxed?'Mastered':locked?'Requirements not met':h.sp<=0?'No skill points':'Learn Skill Level '+(level+1))+'</button>';
}
function treeLayout(hero){
 if(renovatedTree41(hero))return talentTreeLayout41(hero);
 const nodes=SKILL_TREES[hero.role]||[],promotions=PROMOTIONS[hero.role]||[],focusKey=hero.id+'-'+hero.role;
 const focus=nodes.find(n=>n.id===treeFocusByHero[focusKey])||nodes.find(n=>!skillNodeLocked(hero,n)&&treeNodeLevel(hero,n)<n.max)||nodes[0];
 treeFocusByHero[focusKey]=focus?.id;
 const stats=getHeroStats(hero);
 const branches=TREE_DISCIPLINES[hero.role].map((name,i)=>{
  const list=nodes.filter(n=>n.discipline===i).sort((a,b)=>a.tier-b.tier);
  const rows=list.map((n,j)=>{
   const parent=list.findIndex(p=>p.id===n.requires);
   const connector=parent>=0&&parent<j?'<span class="graph-connector" aria-hidden="true" style="--span:'+(j-parent)+';--lane:'+(j%3)+'"></span>':'';
   return '<div class="graph-row">'+connector+treeNodeHTML(hero,n,n.id===focus?.id)+'</div>';
  }).join('');
  return '<section class="graph-branch discipline-'+i+'"><h4>'+['⛨','⚔','✦'][i]+' '+name+'</h4><div class="graph-rows">'+rows+'</div></section>';
 }).join('');
 const pinfo=promotions.map(p=>'<span class="tree-promo-chip '+(hero.promo===p.name?'chosen':'')+'">'+p.name+(hero.promo===p.name?' ✓':'')+'</span>').join('');
 const bar=(label,v,max)=>'<div class="tree-resource"><span>'+label+'</span><b>'+Math.max(0,v)+'/'+max+'</b><i><em style="width:'+Math.max(0,Math.min(100,v/max*100))+'%"></em></i></div>';
 return legacyTreeBanner41(hero)+'<div class="progression-workbench"><aside class="tree-hero-panel">'+portraitHTML(hero,'portrait-feature')+'<button onclick="cycleHeroPortrait('+selectedTreeHero+')" class="nav-btn portrait-change">Change portrait</button><h3 class="font-display">'+escapeSaveText(hero.name)+'</h3><p>'+escapeSaveText(hero.promo||hero.role)+' · Level '+hero.lv+'</p>'+bar('HP',hero.hp,stats.maxHp)+bar('MP',hero.mp,stats.maxMp)+'<div class="tree-hero-stats">'+['atk','def','mag','res','spd','crit','eva'].map(k=>'<span>'+TREE_STAT_ICONS[k]+' '+k.toUpperCase()+' <b>'+stats[k]+(['crit','eva'].includes(k)?'%':'')+'</b></span>').join('')+'</div><div class="tree-available">Available SP <b>'+(hero.sp||0)+' SP</b></div>'+(spellcaster(hero)?'<p class="text-sky-200">'+(hero.spellPicks||0)+' spell choices</p>':'')+'<p class="text-xs text-zinc-400">XP '+hero.xp+'/'+hero.nextXp+'</p>'+(inQuestTown()?'<button class="nav-btn rounded p-1.5 text-xs w-full mt-2" onclick="resetTraining('+selectedTreeHero+')">Respec · 90G · '+(2-(hero.respecs||0))+' left</button>':'')+'</aside><main class="tree-board"><h3 class="font-display">'+hero.role+' — Skill Tree</h3><p class="tree-subtitle">Shared training · Shared mastery · Advanced paths Level 8+</p><div class="graph-branches">'+branches+'</div><div class="tree-specializations">'+pinfo+'<button onclick="openPartySection(\'promotion\','+selectedTreeHero+')" class="gold-btn rounded px-3 py-2">Compare class upgrades</button></div><details class="tree-guide"><summary>How skill trees work</summary><p>Gain one SP per hero level and one on promotion. Select a node to inspect it, then spend one point per skill level. Lines represent real prerequisites; independent nodes do not require buying a node above it. Invest across disciplines. At hero level 3 choose a permanent specialization. Existing training and promotions are retained.</p></details></main><aside class="tree-details"><div id="tree-focus-details">'+treeDetails(hero,focus)+'</div><div class="tree-legend"><span>✓ Learned / mastered</span><span>◇ Available</span><span>🔒 Locked</span></div></aside></div>';
}

function saveInfo(snapshot) {
  const at = snapshot._save?.savedAt;
  const date = at && !Number.isNaN(new Date(at).getTime()) ? new Date(at).toLocaleString([], {year:'numeric',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}) : 'Date unavailable (legacy save)';
  const location = snapshot._save?.screen === 'town' ? 'Oakhaven • Town' : snapshot._save?.screen === 'victory' ? 'Sanctum Cleansed' : snapshot._save?.screen === 'defeat' ? 'Party Fallen' : `${FLOORS[snapshot.floor].code} • (${snapshot.x}, ${snapshot.y})`;
  return `<div class="text-[11px] text-zinc-400">${escapeSaveText(date)} · ${escapeSaveText(location)} · ${snapshot.gold}G · ${escapeSaveText(CAMPAIGNS[campaignId(snapshot)].name)} · ${snapshot.replay?.cycle?'NG+ '+snapshot.replay.cycle+' · ':''}${(DIFFICULTIES[snapshot.difficulty]||DIFFICULTIES.adventurer).label}</div>
    <div class="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-amber-100">${snapshot.party.map(h => `<span>${escapeSaveText(h.name)} <b class="text-amber-300">Lv.${h.lv}</b></span>`).join('')}</div>`;
}

function saveManagerMessage(message, error = false) {
  const el = document.getElementById('save-status');
  if (el) {
    el.textContent = message;
    el.className = error ? 'text-xs text-rose-300' : 'text-xs text-emerald-300';
  }
}

function renderSaveManager(message = '') {
  const body = document.getElementById('modal-body');
  let slots = [], auto = null, error = '';
  try { migrateLegacySave(); } catch (e) { error = 'Existing save could not be archived. No saved data was removed.'; }
  try { slots = readNamedSaves(); } catch (e) { error = 'Named saved games could not be read. Existing data has been left untouched.'; }
  try { auto = readAutosave(); } catch (e) { error = 'The autosave could not be read.'; }
  let recovery=null;try{recovery=readRecoverySave();}catch(e){}
  const canSave = !!state && !battle;
  const sorted = [...slots].sort((a,b) => (b.snapshot._save?.savedAt || '').localeCompare(a.snapshot._save?.savedAt || ''));
  const cards = sorted.map(slot => `<div class="save-card rounded-lg border border-amber-500/25 bg-black/45 p-3">
    ${savePreviewHTML(slot.id)}
    <div class="min-w-0"><div class="font-display font-bold text-sm text-amber-100 break-words">${escapeSaveText(slot.name.replace(/^B([1-8])F (?=\(\d{1,2}, \d{1,2}\) · )/,'Level $1 '))}</div>${saveInfo(slot.snapshot)}</div>
    <div class="flex gap-2 shrink-0"><button onclick="restoreNamedGame('${slot.id}')" class="gold-btn px-3 py-2 rounded-lg text-xs font-bold">Restore</button>
    <button onclick="deleteNamedGame('${slot.id}')" class="nav-btn px-3 py-2 rounded-lg text-xs" aria-label="Delete ${escapeSaveText(slot.name.replace(/^B([1-8])F (?=\(\d{1,2}, \d{1,2}\) · )/,'Level $1 '))}">Delete</button></div></div>`).join('');
  body.innerHTML = `<div class="flex flex-col gap-4">
    ${canSave ? `<form onsubmit="event.preventDefault();saveNamedGame()" class="rounded-lg border border-amber-400/40 bg-amber-950/20 p-3 flex flex-col gap-2">
      <label for="save-name" class="font-display font-bold text-amber-200 text-sm">Save current game</label>
      <div class="flex flex-wrap gap-2"><input id="save-name" maxlength="60" required autocomplete="off" value="${escapeSaveText(suggestSaveName(slots))}" placeholder="Name your saved game"
        class="flex-1 min-w-[160px] rounded-lg border border-amber-500/50 bg-black/55 px-3 py-2 text-sm text-amber-100 focus:outline-none focus:border-amber-200">
        <button type="submit" class="gold-btn rounded-lg px-4 py-2 text-xs font-bold">Save named game</button></div>
      <p class="text-[11px] text-zinc-400">Named saves keep a fixed snapshot. Saving with an existing name asks before replacing it.</p>
    </form>` : ''}
    <p id="save-status" role="status" aria-live="polite" class="text-xs ${error ? 'text-rose-300' : 'text-emerald-300'}">${escapeSaveText(error || message)}</p>
    <section class="flex flex-col gap-2"><h4 class="font-display font-bold text-amber-200 text-sm">Saved games <span class="font-mono text-xs text-zinc-400">(${slots.length})</span></h4>
      ${cards || '<p class="text-xs text-zinc-400">No named saved games yet.</p>'}
    </section>
    <section class="flex flex-col gap-2 border-t border-amber-500/25 pt-3"><h4 class="font-display font-bold text-amber-200 text-sm">Autosave</h4>
      ${auto ? `<div class="save-card rounded-lg border border-emerald-500/25 bg-emerald-950/20 p-3">
        ${savePreviewHTML('autosave')}<div><div class="font-bold text-emerald-200 text-xs">Latest progress</div>${saveInfo(auto)}</div>
        <button onclick="restoreFromSave()" class="nav-btn px-3 py-2 rounded-lg text-xs font-bold shrink-0">Restore autosave</button>
      </div>` : '<p class="text-xs text-zinc-400">No autosave yet.</p>'}
      ${recovery?`<div class="rounded-lg border border-amber-500/25 p-3 flex flex-wrap gap-2 items-center justify-between"><div><b class="text-amber-200 text-xs">Previous autosave · recovery</b>${saveInfo(recovery)}</div><button onclick="restoreRecoverySave()" class="nav-btn rounded px-3 py-2 text-xs">Restore previous autosave</button></div>`:''}
      <p class="text-[11px] text-zinc-400">Autosave is updated during play. A new game replaces it, but never replaces named saves. Saves are stored in this browser on this device.</p>
    </section>
    <details class="border-t border-amber-500/25 pt-3">
      <summary class="cursor-pointer font-display font-bold text-amber-200 text-sm">Import / export backup code</summary>
      <div class="flex flex-col gap-2 mt-3">
        ${canSave ? '<button onclick="exportSaveCode()" class="nav-btn px-3 py-2 rounded-lg text-xs font-bold self-start">Copy current game backup</button>' : ''}
        <label for="save-json-box" class="text-xs text-zinc-400">Paste a previously exported JSON backup:</label>
        <textarea id="save-json-box" rows="3" placeholder="Backup code" class="w-full rounded-lg bg-black/60 border border-amber-500/35 p-2.5 text-xs font-mono text-zinc-200"></textarea>
        <button onclick="importSaveCode()" class="nav-btn px-3 py-2 rounded-lg text-xs font-bold self-start">Import & restore</button>
      </div>
    </details>
    <div class="flex justify-between items-center"><button onclick="showCampaignMenu()" class="nav-btn rounded px-3 py-2 text-xs">Campaigns</button><p class="text-right text-[10px] text-zinc-500">v4.1.1</p></div>
  </div>`;
  for(const slot of [...sorted,...(auto?[{id:'autosave',snapshot:auto}]:[])])renderSavedPreview(slot.snapshot,document.getElementById('save-scene-'+slot.id),document.getElementById('save-map-'+slot.id));
  body.scrollTop=0;
}

function saveNamedGame(nameOverride) {
  if (!state || battle) return false;
  const name = String(nameOverride ?? document.getElementById('save-name')?.value ?? '').trim();
  if (!name || name.length > 60) { saveManagerMessage('Enter a name, up to 60 characters.', true); return false; }
  try {
    migrateLegacySave();
    const slots = readNamedSaves();
    let index = slots.findIndex(s => s.name.toLocaleLowerCase() === name.toLocaleLowerCase());
    if (index !== -1 && !window.confirm(`Replace the saved game “${slots[index].name}” with your current progress?`)) return false;
    const snapshot = snapshotGame();
    if (index === -1) {
      let id;
      do { id = 'save-' + Date.now().toString(36) + '-' + (++saveSequence).toString(36); } while (slots.some(s=>s.id===id));
      slots.push({id, name, snapshot});
    } else {
      slots[index] = {...slots[index], name, snapshot};
    }
    writeNamedSaves(slots);
    renderSaveManager(`Saved “${name}”.`);
    return true;
  } catch (e) {
    saveManagerMessage('Unable to save. Existing saved games were not replaced.', true);
    return false;
  }
}

function deleteNamedGame(id) {
  try {
    const slots = readNamedSaves();
    const slot = slots.find(s=>s.id===id);
    if (!slot || !window.confirm(`Delete saved game “${slot.name}”? This cannot be undone.`)) return false;
    writeNamedSaves(slots.filter(s=>s.id!==id));
    renderSaveManager(`Deleted “${slot.name}”.`);
    return true;
  } catch (e) { saveManagerMessage('Unable to delete this saved game.', true); return false; }
}

function restoreSnapshot(snapshot, label) {
  if (battle || !validSnapshot(snapshot)) throw new Error('Cannot restore this snapshot.');
  autoGearPendingState=null;
  state = normalizeExpedition(JSON.parse(JSON.stringify(snapshot))); // Never mutate a named snapshot in storage.
  selectDifficulty(state.difficulty);
  document.getElementById('difficulty-picker').value=state.difficulty;
  state.openedChests ||= {};
  state.unlockedDoors ||= {};
  resetDungeonDoors(state.unlockedDoors);applyQuestShortcut();applyExplorationLayout();merchantHeroIndex=0;merchantCompareId=null;
  battle = null;
  selectedInvHero = selectedTreeHero = selectedSpellHero = 0;partyModalTab='stats';packCategory=packRarity="all";packSort="original";
  camX = state.x + 0.5;
  camY = state.y + 0.5;
  camAngle = angleToTarget(state.dir);
  ['title-screen','char-create-screen','end-screen','town-screen','battle-overlay'].forEach(id => document.getElementById(id).classList.add('hidden'));
  closeModal();
  initAudio();
  resizeCanvas();
  updateHUD();
  const screen = state._save?.screen;
  if (screen === 'town') openTownHub(state._save.townTab==='roster'?'guild':TOWN_TABS.includes(state._save.townTab) ? state._save.townTab : 'inn');
  else if (screen === 'victory' || screen === 'defeat') showEndScreen(screen === 'victory');
  saveGame(false);
  showMessage(`Restored “${label}”.`, 2400);
}

function confirmRestore(label) {
  return !state || window.confirm(`Restore “${label}”? Your current unsaved progress will be replaced. Named saves will not change.`);
}

function restoreNamedGame(id) {
  try {
    const slot = readNamedSaves().find(s => s.id === id);
    if (!slot) throw new Error('Save not found.');
    if (!confirmRestore(slot.name)) return false;
    restoreSnapshot(slot.snapshot, slot.name);
    return true;
  } catch (e) { saveManagerMessage('Unable to restore that saved game.', true); return false; }
}

function startNewGame(id='sanctum') {
  if(!campaignUnlocked(id))return false;
  closeModal();
  resetDungeonDoors();
  state = normalizeExpedition(prepareCampaign(createInitialState(),id));merchantHeroIndex=0;merchantCompareId=null;
  camX = state.x + 0.5;
  camY = state.y + 0.5;
  camAngle = angleToTarget(state.dir);
  markExplored();
  ['title-screen','end-screen','town-screen','char-create-screen','battle-overlay'].forEach(id => document.getElementById(id).classList.add('hidden'));
  battle = null;
  markAutoGear();
  initAudio();
  resizeCanvas();
  saveGame(false);
  updateHUD();
  showMessage('Expedition begins: '+CAMPAIGNS[campaignId()].name+'.');return true;
}

function restoreFromSave() {
  try {
    const saved = readAutosave();
    if (!saved) throw new Error('No autosave.');
    if (!confirmRestore('Autosave')) return false;
    restoreSnapshot(saved, 'Autosave');
    return true;
  } catch (e) { saveManagerMessage('Unable to restore the autosave.', true); return false; }
}

function exportSaveCode() {
  if (!state || battle) return;
  const code = JSON.stringify(snapshotGame());
  const box = document.getElementById('save-json-box');
  if (box) {
    box.value = code;
    box.select();
    let copied = false;
    try { copied = document.execCommand('copy'); } catch (e) {}
    saveManagerMessage(copied ? 'Backup code copied to clipboard.' : 'Backup code selected. Copy it manually.');
  }
}

function importSaveCode() {
  const box = document.getElementById('save-json-box');
  if (!box || !box.value.trim() || battle) return;
  try {
    const parsed = JSON.parse(box.value.trim());
    if (!validSnapshot(parsed)) throw new Error('Invalid save');
    if (!confirmRestore('Imported backup')) return;
    restoreSnapshot(parsed, 'Imported backup');
  } catch (e) {
    saveManagerMessage('Invalid backup code. Your named saves were not changed.', true);
  }
}

function continueGame() {
  openModal('save');
}

// Combat entry guard: keyboard only; pointer controls remain responsive.
const heldExplorationKeys=new Set();
let combatBlockedKeys=new Set(),combatKeyQuietUntil=0;
function armCombatKeyboardGuard(){combatBlockedKeys=new Set(heldExplorationKeys);combatKeyQuietUntil=Date.now()+550;}
function combatKeyboardAllowed(e,k){
 if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return false;
 if(combatBlockedKeys.has(k)||Date.now()<combatKeyQuietUntil){combatKeyQuietUntil=Date.now()+350;return false;}
 return true;
}
window.addEventListener('keyup',e=>{const k=e.key.toLowerCase();heldExplorationKeys.delete(k);combatBlockedKeys.delete(k);});
window.addEventListener('pointerdown',()=>{dungeonTabFocus411=false;},true);
window.addEventListener('blur',()=>{dungeonTabFocus411=false;heldExplorationKeys.clear();combatBlockedKeys.clear();combatKeyQuietUntil=Date.now()+350;});
// Keyboard controls
window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if(k==='tab'){dungeonTabFocus411=canExplore();if(trapModalTab39(e))return;}
  if (!isModalClosed()) {
    if (k === 'escape') { closeModal(); return; }
    // Only the explicit field-item target chooser owns digits 1–4. Do not
    // intercept typing, repeated or modified shortcuts, or unrelated modals.
    if(fieldItemChoice && fieldItemChoice.state===state && !battle && /^[1-4]$/.test(k)
       && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey
       && !e.target?.matches?.('input,textarea,select,[contenteditable]')){
      e.preventDefault?.();applyFieldItem(Number(k)-1);
    }
    return;
  }
  if (!state || !document.getElementById('title-screen').classList.contains('hidden')) return;
  if (!document.getElementById('char-create-screen').classList.contains('hidden')) return;
  if (e.ctrlKey||e.metaKey||e.altKey||e.target?.matches?.('input,textarea,select,[contenteditable]')) return;
  const exploring=canExplore();
  // Native button activation remains available after deliberate Tab navigation,
  // and on every non-dungeon screen. Stale focus is not gameplay intent.
  if((k===' '||k==='enter')&&(!exploring||dungeonTabFocus411)&&e.target?.matches?.('button:focus-visible,a[href]:focus-visible,summary:focus-visible'))return;

  // Battle keyboard shortcuts. Every command checks the current actor and mode.
  if (battle) {
    if(!combatKeyboardAllowed(e,k)){e.preventDefault?.();return;}
    if(k==='f'){toggleAutoFight();return;}
    if(battle.autoFight){if(k==='escape')stopAutoFight();return;}
    if (battle.mode==='enemy' || battle.mode==='resolving') return;
    if (k==='escape') {cancelBattleChoice();return;}
    if(battle.mode==='main'){
      if(k==='a')cmdAttack();else if(k==='s')cmdSkills();else if(k==='i')cmdItems();else if(k==='d')cmdDefend();else if(k==='r')cmdFlee();else if(k==='p')cmdProtect();else if(k==='y')acceptSurrender();else if(k==='?')cmdTactics();
    } else if(/^[1-9]$/.test(k)){
      const idx=Number(k)-1;
      if(battle.mode==='target_enemy')selectEnemyTarget(idx);
      else if(battle.mode==='target_ally')executeHeroAction(idx);
      else if(battle.mode==='protect_target')protectAlly(idx);
      else if(battle.mode==='item_target')applyBattleItem(idx);
      else if(battle.mode==='skills'){const id=combatSkills(currentHero())[(battle.skillPage||0)*9+idx];if(id)pickSkill(id);}
      else if(battle.mode==='items'){const entry=battleItems()[idx];if(entry)useBattleItem(entry.id);}
    } return;
  }

  if (k === 'escape') { closeModal(); return; }
  if (k === 'i') { openModal('inventory'); return; }
  if (k === 'c') { openPartySection('stats'); return; }
  if (k === 'm') { openModal('map'); return; }
  if (k === 't') { requestTown(); return; }
  if (k === 'j') { openModal('journal'); return; }
  if (k === 'b') { openModal('bestiary'); return; }
  if (!document.getElementById('town-screen').classList.contains('hidden')) return;
  if (!isModalClosed()) return;
  const action=movementForKey39(k),activate=k===' '||k==='enter';
  if(!action&&!activate)return;
  dungeonTabFocus411=false;
  e.preventDefault?.(); // Even while input is throttled, suppress native clicks.
  if (Date.now() < battleEndGuardUntil) return;
  heldExplorationKeys.add(k);
  if (keyLock) return;
  keyLock = true;
  setTimeout(() => { keyLock = false; }, 110);
  if(action==='forward')moveStep(1,0);
  else if(action==='back')moveStep(-1,0);
  else if(action==='left')turnPlayer(-1);
  else if(action==='right')turnPlayer(1);
  else if(action==='strafeLeft')moveStep(0,-1);
  else if(action==='strafeRight')moveStep(0,1);
  else if(activate)interact();
});

window.addEventListener('resize', resizeCanvas);

let lastFrame=-Infinity;
const renderDiagnostics={samples:[],frames:0};
function recordRenderTime(ms){if(!Number.isFinite(ms)||ms<0)return;renderDiagnostics.frames++;renderDiagnostics.samples.push(ms);if(renderDiagnostics.samples.length>120)renderDiagnostics.samples.shift();}
function renderTimingSummary(){const a=[...renderDiagnostics.samples].sort((a,b)=>a-b);return {frames:renderDiagnostics.frames,mean:a.length?a.reduce((s,n)=>s+n,0)/a.length:0,p95:a.length?a[Math.floor((a.length-1)*.95)]:0};}
function performancePanelHTML(){const d=renderTimingSummary();return '<details class="border border-amber-500/25 rounded-lg p-3 text-xs"><summary class="cursor-pointer text-amber-200 font-semibold">Renderer diagnostics</summary><p class="mt-2 text-zinc-300">'+(d.frames?'Render time: '+d.mean.toFixed(1)+' ms mean · '+d.p95.toFixed(1)+' ms p95 ('+Math.min(d.frames,120)+' recent frames)':'Explore the dungeon to collect frame timings.')+'</p><p class="text-zinc-400">Canvas '+canvas.width+' × '+canvas.height+' · Local session only. Target p95 ≤ 30 ms (auto/low), ≤ 15 ms (high). These measure drawing, not total display latency.</p></details>';}

function gameLoop(time) {
  const visible=!document.hidden&&state&&['title-screen','town-screen','end-screen','char-create-screen','battle-overlay'].every(id=>document.getElementById(id).classList.contains('hidden'));
  syncAmbience();
  if(visible&&isModalClosed()&&time-lastFrame>=(presentation.quality==='high'?15:30)){const t=typeof performance!=='undefined'?performance.now():Date.now();renderDungeon(time);recordRenderTime((typeof performance!=='undefined'?performance.now():Date.now())-t);lastFrame=time;}
  requestAnimationFrame(gameLoop);
}

window.onload = function () {
  restorePresentation();initAccessibility39();resizeCanvas();
  window.matchMedia?.('(prefers-reduced-motion: reduce)').addEventListener?.('change',applyPresentation);
  document.addEventListener('visibilitychange',syncAmbience);
  try { migrateLegacySave();setCombatPacing(localStorage.getItem('sanctum_combat_pacing')); } catch (e) { /* The save manager will show the error. */ }
  refreshCampaignSelector();rememberCampaignUnlocks();
  document.querySelectorAll?.("[data-startup40]").forEach(el=>{el.disabled=false;});
  document.getElementById("startup-status40")?.classList.add("hidden");
  requestAnimationFrame(gameLoop);
};
