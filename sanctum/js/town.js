// Sanctum shared classic-script runtime; load in index.html order.
/* ============================================================================
   9. CHARACTER CREATION & TOWN HUB (OAKHAVEN)
   ============================================================================ */
let charDraft = [];
let townTab = 'inn';
// Shuffle bag: all names are used before any repeat, excluding current party names.
const RANDOM_NAMES = [...new Set(('Alaric Brynna Caelum Daria Eldon Freya Garrick Helena Isolde Jareth Kaelen Lysa Marek Nadia Orin Petra Rowan Sable Theron Vesper Aelwyn Aderyn Aerin Althea Amara Ansel Arden Arlen Asha Ashren Astor Audra Bastian Bellan Bereth Briar Brinna Cade Calan Calla Caspian Cerys Cian Corin Dain Daven Delia Deryn Dorian Draven Eamon Eira Elara Elian Elowen Ember Emrys Eren Eska Evren Fenna Finnian Fiora Galen Garan Gwendra Halden Harlan Hester Idris Ilara Iona Ivar Jora Joren Kaia Kestrel Kiran Kora Kyran Lark Leander Leora Liora Lucan Lyanna Maelin Maren Merek Mira Mirren Neris Nessa Niall Niven Nyra Odelia Oren Oriana Osric Perren Rael Raina Riven Roran Runa Rylan Saela Selene Soren Sylva Talan Talia Tamsin Taran Teagan Thalia Toren Tristan Una Valen Vanya Verin Viola Wren Yara Ysra Zarek Zephyr Zora Aven Aster Aurel Belen Cadra Celandine Clove Dalen Dovrin Edrin Elsin Evara Fern Farren Haldra Ilyen Jessa Lumen Mavin Myra Noren Olen Phaedra Quill Rhoswen Safira Saran Seren Sivra Tanwen Tovin Valora Veyra Wynna Ysol Vireo Ambrin Berian Caris Dariel Elrik Fiala Gethin Halia Isran Jorin Keira Lorin Melian Nerys Othran Perrin Rielle Salen Talin Ulric Vaela Verran Wyn Sarya Thorne Alden Brielle Cedric Denna Eleri Faelan Gilda Hiran Isen Jolene Kellan Liora Meriel Noemi Olwen Rian Siona Tavra Ulden Varis Willa Zerin').split(' '))];
let draftNameBag=[];
function nextDraftName(){
 const current=new Set(charDraft.map(h=>h.name.toLowerCase()));
 let i=draftNameBag.findIndex(n=>!current.has(n.toLowerCase()));
 if(i<0){
  draftNameBag=[...RANDOM_NAMES];
  for(let k=draftNameBag.length-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[draftNameBag[k],draftNameBag[j]]=[draftNameBag[j],draftNameBag[k]];}
  i=draftNameBag.findIndex(n=>!current.has(n.toLowerCase()));
 }
 return draftNameBag.splice(i,1)[0];
}
const DRAFT_GUIDE={
 Fighter:{role:'Heavy melee and durable frontline defense.',row:'front',primary:['str','vit'],secondary:['dex'],weights:['str','vit','str','vit','dex']},
 Rogue:{role:'Quick dagger attacks, critical hits, evasion and disruption. Detects and disarms nearby traps.',row:'front',primary:['dex'],secondary:['spd','vit'],weights:['dex','dex','spd','dex','vit']},
 Cleric:{role:'Healing, divine magic and protection; INT powers both damage and recovery.',row:'back',primary:['int'],secondary:['vit','spd'],weights:['int','int','vit','int','spd']},
 Mage:{role:'Elemental spells, area damage and control; INT also scales staff attacks.',row:'back',primary:['int'],secondary:['spd','vit'],weights:['int','int','spd','int','vit']},
 Ranger:{role:'Ranged precision and scouting; detects and disarms nearby traps. Mark Prey makes the next two damaging actions hit harder.',row:'back',primary:['dex'],secondary:['spd','int'],weights:['dex','dex','spd','dex','int']},
 Warden:{role:'Protective frontline tank. Guard and ward allies against physical and magical attacks.',row:'front',primary:['vit','int'],secondary:['str'],weights:['vit','int','vit','int','str']},
 Duelist:{role:'Quick rapier strikes, evasion and interrupts; both STR and DEX power the rapier.',row:'front',primary:['str','dex'],secondary:['spd'],weights:['dex','str','dex','str','spd']},
 Shaman:{role:'Spirit healing, radiant damage, lightning and magical support.',row:'back',primary:['int'],secondary:['spd','vit'],weights:['int','int','spd','int','vit']}
};
const DRAFT_STAT_NAMES={str:'Strength',dex:'Dexterity',int:'Intelligence',vit:'Vitality',spd:'Speed'};
function draftStatBenefit(role,key){
 const weight=weaponScaling(CLASS_TEMPLATES[role].equip.weapon)[key]||0;
 return [weight?'+'+weight+' ATK':'',...({str:[],dex:['+2% CRIT','+2% EVA'],int:['+2 MAG','+1 RES','+6 MP'],vit:['+10 HP','+1 DEF'],spd:['+2 SPD']}[key])].filter(Boolean).join(' · ')||'No ATK gain with this weapon';
}
function suggestedDraftAllocation(d){
 const result={str:0,dex:0,int:0,vit:0,spd:0},weights=DRAFT_GUIDE[d.role].weights;
 for(let i=0;i<d.rolledMax;i++)result[weights[i%weights.length]]++;
 return result;
}
function applyDraftSuggestion(idx){
 const d=charDraft[idx];if(!d)return;
 d.bonus=suggestedDraftAllocation(d);d.pts=0;renderCharCreate();
}
function randomizeDraftName(idx){if(!charDraft[idx])return;charDraft[idx].name=nextDraftName();renderCharCreate();}


function openCharCreate(fromPicker=false) {
  draftCampaign=fromPicker?selectedCampaign:'sanctum';draftPreserve=fromPicker;if(!campaignUnlocked(draftCampaign))return false;
  charDraft = [
    { name: 'Vaelen', role: 'Fighter', row: 'front', pts: 4, rolledMax: 4, bonus: { str: 0, dex: 0, int: 0, vit: 0, spd: 0 }, randBase: { str: 0, dex: 0, int: 0, vit: 0, spd: 0 } },
    { name: 'Lyra', role: 'Rogue', row: 'front', pts: 4, rolledMax: 4, bonus: { str: 0, dex: 0, int: 0, vit: 0, spd: 0 }, randBase: { str: 0, dex: 0, int: 0, vit: 0, spd: 0 } },
    { name: 'Seraphina', role: 'Cleric', row: 'back', pts: 4, rolledMax: 4, bonus: { str: 0, dex: 0, int: 0, vit: 0, spd: 0 }, randBase: { str: 0, dex: 0, int: 0, vit: 0, spd: 0 } },
    { name: 'Aldric', role: 'Mage', row: 'back', pts: 4, rolledMax: 4, bonus: { str: 0, dex: 0, int: 0, vit: 0, spd: 0 }, randBase: { str: 0, dex: 0, int: 0, vit: 0, spd: 0 } },
  ];
  // Give each character an initial random roll right away
  charDraft.forEach((h, i) => {h.name=nextDraftName();rollBonusPoints(i, true);});
  document.getElementById('title-screen').classList.add('hidden');
  document.getElementById('char-create-screen').classList.remove('hidden');
  renderCharCreate();
}

function rollBonusPoints(idx, silent = false) {
  const d = charDraft[idx];
  const r = Math.random();
  let total;
  // Classic Wizardry-style: roll random base stats + a few bonus points to allocate
  if (r < 0.06) total = 10 + Math.floor(Math.random() * 5); // 10-14 (rare!)
  else if (r < 0.25) total = 6 + Math.floor(Math.random() * 4); // 6-9 (great)
  else total = 2 + Math.floor(Math.random() * 4); // 2-5 (standard)

  d.randBase = {
    str: Math.floor(Math.random() * 4) - 1, // -1 to +2
    dex: Math.floor(Math.random() * 4) - 1,
    int: Math.floor(Math.random() * 4) - 1,
    vit: Math.floor(Math.random() * 4) - 1,
    spd: Math.floor(Math.random() * 4) - 1,
  };
  d.rolledMax = total;
  d.pts = total;
  d.bonus = { str: 0, dex: 0, int: 0, vit: 0, spd: 0 };
  if (!silent) {
    playSfx(total >= 10 ? 'chest' : 'step');
    renderCharCreate();
  }
}

function closeCharCreate() {
  document.getElementById('char-create-screen').classList.add('hidden');
  document.getElementById('title-screen').classList.remove('hidden');
}

function randomizePartyNames() {
  charDraft.forEach(h => {h.name=nextDraftName();});
  renderCharCreate();
}

function createDraftHero(d,i) {
    const tpl = CLASS_TEMPLATES[d.role];
    const rb = d.randBase || { str: 0, dex: 0, int: 0, vit: 0, spd: 0 };
    const b = {
      str: rb.str + d.bonus.str,
      dex: rb.dex + d.bonus.dex,
      int: rb.int + d.bonus.int,
      vit: rb.vit + d.bonus.vit,
      spd: rb.spd + d.bonus.spd,
    };
    return {
      id: `hero_${i}`,
      name: (d.name || d.role).trim(),
      role: d.role,
      creationMods: {...b},
      portrait: portraitIndex(d),
      promo: null,
      sp: 1,
      tree: {},
      gearPins: {}, trainedSkills: {}, respecs: 0, poison: 0,
      row: d.row,
      lv: 1, xp: 0, nextXp: 80,
      hp: Math.max(20, tpl.maxHp + b.vit * 10),
      maxHp: Math.max(20, tpl.maxHp + b.vit * 10),
      mp: Math.max(10, tpl.maxMp + b.int * 6),
      maxMp: Math.max(10, tpl.maxMp + b.int * 6),
      base: {
        atk: Math.max(1, tpl.base.atk + b.str * 2),
        def: Math.max(1, tpl.base.def + b.vit * 1),
        mag: Math.max(1, tpl.base.mag + b.int * 2),
        res: Math.max(1, tpl.base.res + b.int * 1),
        spd: Math.max(1, tpl.base.spd + b.spd * 2),
        crit: Math.max(0, tpl.base.crit + b.dex * 2),
        eva: Math.max(0, tpl.base.eva + b.dex * 2),
      },
      equip: { ...tpl.equip },
      skills: [...tpl.skills],
      color: tpl.color
    };
}

function renderCharCreate() {
  const grid = document.getElementById('char-create-grid');
  grid.innerHTML = charDraft.map((d, idx) => {
    const tpl = CLASS_TEMPLATES[d.role];
    const statKeys = ['str','dex','int','vit','spd'],guide=DRAFT_GUIDE[d.role],suggested=suggestedDraftAllocation(d);
    const preview=getHeroStats(createDraftHero(d,idx),false);
    // Class baseline primary stats for displaying actual Wizardry-style numbers
    const classBase=Object.fromEntries(statKeys.map((k,i)=>[k,CLASS_PRIMARY[d.role][i]]));
    return `<div class="draft-card glass-panel rounded-xl p-3.5 flex flex-col gap-2.5 border border-amber-500/30">
      <div class="flex items-center justify-between gap-2">
        <button class="portrait-picker" onclick="cycleDraftPortrait(${idx})" title="Change portrait" aria-label="Change portrait">${portraitHTML(d,"portrait-draft")}<span>↻</span></button>
        <input type="text" value="${escapeSaveText(d.name)}" aria-label="Hero ${idx+1} name" maxlength="14" oninput="charDraft[${idx}].name=this.value" class="draft-name min-w-0 flex-1 bg-black/50 border border-amber-500/30 rounded px-2.5 py-1 text-sm font-display font-bold text-amber-200 focus:outline-none focus:border-amber-300" />
        <button onclick="randomizeDraftName(${idx})" class="nav-btn draft-name-roll" title="Randomize this name" aria-label="Randomize hero ${idx+1} name">🎲</button>
        <button onclick="charDraft[${idx}].row=charDraft[${idx}].row==='front'?'back':'front';renderCharCreate()" class="nav-btn px-2 py-1 rounded text-[10px] font-bold uppercase">${d.row} Row</button>
      </div>
      <div class="flex flex-wrap gap-1.5">
        ${Object.keys(CLASS_TEMPLATES).map(cls => `
          <button onclick="charDraft[${idx}].role='${cls}';delete charDraft[${idx}].portrait;renderCharCreate()" class="px-2.5 py-1 rounded text-xs font-bold border ${d.role === cls ? 'bg-amber-900/55 border-amber-300 text-amber-100' : 'bg-black/45 border-white/10 text-zinc-400'}">${CLASS_TEMPLATES[cls].icon} ${cls}</button>
        `).join('')}
      </div>
      <div class="draft-guidance"><div><b>${tpl.role}</b><button class="draft-row-hint" onclick="charDraft[${idx}].row='${guide.row}';renderCharCreate()" title="Set recommended row">${guide.row==='front'?'Front':'Back'} row recommended${guide.row===d.row?' ✓':' ↔'}</button></div><p>${guide.role}</p><small>${weaponScalingText(ITEMS[tpl.equip.weapon])} · ${ITEMS[tpl.equip.weapon].name}</small></div>
      <div class="flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-400">
        <span>Bonus Points Left: <b class="${(d.rolledMax || 4) >= 10 ? 'text-emerald-300' : 'text-amber-300'}">${d.pts}</b>${(d.rolledMax || 4) >= 10 ? ' <span class="text-emerald-400 font-bold">✦ High Roll!</span>' : ''}</span>
        <div class="flex items-center gap-1.5">
          <button onclick="rollBonusPoints(${idx})" class="gold-btn px-2 py-0.5 rounded text-[10px] font-bold">🎲 Roll</button>
          <button onclick="charDraft[${idx}].pts=charDraft[${idx}].rolledMax||4;charDraft[${idx}].bonus={str:0,dex:0,int:0,vit:0,spd:0};renderCharCreate()" class="text-[10px] text-amber-400/80 hover:underline">Reset</button>
        </div>
      </div>
      <div class="draft-stats grid grid-cols-5 gap-1.5 text-center">
        ${statKeys.map(k => {
          const rb = (d.randBase && d.randBase[k]) || 0;
          const totalMod = rb + d.bonus[k];
          const actualVal = Math.max(1, classBase[k] + totalMod);
          const priority=guide.primary.includes(k)?'primary':guide.secondary.includes(k)?'secondary':'optional';
          return `
          <div class="draft-stat draft-priority-${priority} bg-black/45 rounded p-1.5 border border-white/10 flex flex-col items-center gap-1">
            <span title="${DRAFT_STAT_NAMES[k]} — ${draftStatBenefit(d.role,k)}" class="draft-stat-label text-[10px] uppercase text-zinc-400 font-bold">${k}</span>
            <span class="draft-priority-label">${priority}</span>
            <span class="draft-stat-value text-sm font-bold tabular-nums ${d.bonus[k] > 0 ? 'text-amber-300' : rb > 0 ? 'text-emerald-300' : rb < 0 ? 'text-rose-300' : 'text-zinc-100'}">${actualVal}</span>
            <span class="draft-stat-mod">Roll ${rb>0?'+':''}${rb}${d.bonus[k]?' · +'+d.bonus[k]+' spent':''}</span>
            <div class="flex gap-1">
              <button onclick="modDraftStat(${idx},'${k}',-1)" aria-label="Decrease ${k}" ${d.bonus[k]<=0?"disabled":""} class="draft-adjust w-5 h-5 rounded bg-zinc-800 hover:bg-zinc-700 text-xs font-bold">-</button>
              <button onclick="modDraftStat(${idx},'${k}',1)" aria-label="Increase ${k}" ${d.pts<=0?"disabled":""} class="draft-adjust w-5 h-5 rounded bg-amber-800/80 hover:bg-amber-700 text-xs font-bold">+</button>
            </div>
            <span class="draft-stat-benefit">${draftStatBenefit(d.role,k)}</span>
          </div>`;
        }).join('')}
      </div>
      <div class="draft-suggestion"><span><b>Suggested:</b> ${statKeys.filter(k=>suggested[k]).map(k=>'+'+suggested[k]+' '+k.toUpperCase()).join(' · ')}</span><button class="nav-btn" onclick="applyDraftSuggestion(${idx})" title="Replace the current bonus allocation with the suggested build">Apply suggestion</button></div>
      <div class="draft-preview" aria-label="Starting combat stats">${[['HP',preview.maxHp],['MP',preview.maxMp],['ATK',preview.atk],['DEF',preview.def],['MAG',preview.mag],['RES',preview.res],['SPD',preview.spd],['CRIT',preview.crit+'%'],['EVA',preview.eva+'%']].map(([label,n])=>`<div><span>${label}</span><b>${n}</b></div>`).join('')}</div>
    </div>`;
  }).join('');
}

function modDraftStat(idx, key, delta) {
  const d = charDraft[idx];
  if (delta > 0 && d.pts <= 0) return;
  if (delta < 0 && d.bonus[key] <= 0) return;
  d.bonus[key] += delta;
  d.pts -= delta;
  renderCharCreate();
}

function finishCharCreate() {
  if(!campaignUnlocked(draftCampaign)||draftPreserve&&!preservePreviousCampaign())return false;
  resetDungeonDoors();
  state = normalizeExpedition(createInitialState());merchantHeroIndex=0;merchantCompareId=null;
  state.party = charDraft.map(createDraftHero);
  state.party.forEach(h=>initializeProgression(h,true));prepareCampaign(state,draftCampaign);normalizeExpedition(state);
  camX = state.x + 0.5; camY = state.y + 0.5; camAngle = angleToTarget(state.dir);
  markExplored();
  document.getElementById('char-create-screen').classList.add('hidden');
  initAudio();
  resizeCanvas();
  markAutoGear();
  openTownHub('inn');
}

const TOWN_SERVICE_COPY={
 inn:['♜','The Gilded Lantern Inn','Rest, recover, review guild contracts and prepare your party.'],
 merchant:['⚖','Oakhaven Exchange','Compare equipment, buy supplies and sell recovered gear.'],
 forge:['⚒','The Iron & Ember Forge','Identify relics, enchant equipment and purchase permanent masterwork charms.'],
 alchemy:['⚗','The Amber Still','Brew curatives and mana restoratives.'],
 academy:['✦','The Oathlight Academy','Inspect, learn and exchange spells.'],
 temple:['✧','The Dawn Chapel','Restore fallen allies and receive blessings.'],
 quests:['✧','Hall of Records','Read quest leads and decide the fate of evidence.'],
 roster:['♜','Adventurer Roster','Manage active heroes, reserves and recruited companions.'],
 guild:['♜','The Adventurers’ Guild','Accept challenges and review contracts.']
};
function openTownHub(tab) {
  if (!state || battle) return;
  if (tab&&TOWN_TABS.includes(tab)) townTab = tab;
 const service=TOWN_SERVICE_COPY[townTab]||['◈','Oakhaven','Prepare for the next descent.'];
 document.getElementById('town-service-icon').textContent=service[0];document.getElementById('town-service-name').textContent=service[1];document.getElementById('town-service-description').textContent=service[2];
  closeModal();
  document.getElementById('town-screen').classList.remove('hidden');
  document.getElementById('town-gold').textContent = state.gold;
  document.getElementById('town-descend').textContent='Return to '+(state.floor===6?'Archive of Lost Names':FLOORS[state.floor].code);document.getElementById('town-archive-entry').classList.toggle('hidden',!archiveUnlocked()||state.floor===6);
  document.getElementById('town-bless-badge').classList.toggle('hidden', !state.blessed);
  TOWN_TABS.forEach(t => {
    const btn = document.getElementById(`town-tab-${t}`);
    if (btn) btn.className = `px-3.5 py-2 rounded-t-lg text-xs font-display font-bold border border-b-0 whitespace-nowrap ${townTab === t ? 'bg-amber-900/45 border-amber-400 text-amber-200' : 'bg-black/40 border-amber-500/20 text-zinc-400 hover:text-amber-100'}`;
  });
  renderTownBody();
  updateHUD();
  saveGame(false);
}

function setTownTab(tab) {
  if(!TOWN_TABS.includes(tab))return;
  townTab = tab;
  openTownHub();
}

function descendFromTown() {
  document.getElementById('town-screen').classList.add('hidden');
  resizeCanvas();
  updateHUD();
  showMessage(`Entered ${FLOORS[state.floor].name}`, 2400);
  saveGame(false);
}

let merchantHeroIndex=0,merchantCompareId=null;
const GEAR_SLOTS=['weapon','armor','offhand','accessory'];
function merchantGearDelta(hero,id){
  const item=ITEMS[id];if(!item||!GEAR_SLOTS.includes(item.type))return [];
  const before=getHeroStats(hero),after=getHeroStats({...hero,equip:{...hero.equip,[item.type]:id}});
  return ['atk','def','mag','res','spd','crit','eva','maxHp','maxMp'].filter(k=>after[k]!==before[k]).map(k=>({label:k==='maxHp'?'HP':k==='maxMp'?'MP':k.toUpperCase(),value:after[k]-before[k]}));
}
function selectMerchantHero(i){if(!state.party[i])return;merchantHeroIndex=i;refreshMerchantGear();}
function compareMerchantItem(id){if(id!==null&&(!ITEMS[id]||!GEAR_SLOTS.includes(ITEMS[id].type)))return;merchantCompareId=merchantCompareId===id?null:id;refreshMerchantGear(true);}
function refreshMerchantGear(scroll=false){
  const panel=document.getElementById(inQuestTown()?'town-merchant-gear-panel':'living-merchant-gear-panel');if(panel){panel.innerHTML=merchantGearHTML();if(scroll)panel.scrollIntoView?.({block:'nearest',behavior:'smooth'});}
}
function merchantInventory(){selectedInvHero=merchantHeroIndex;openModal('inventory');}
function returnToMerchant(){if(inQuestTown()){openTownHub('merchant');return;}const e=livingHere();if(e?.kind==='merchant')renderLivingEncounter(e);}
function merchantGearHTML(){
  const h=state.party[merchantHeroIndex]||state.party[0],st=getHeroStats(h),item=ITEMS[merchantCompareId];
  const tabs=state.party.map((hero,i)=>`<button onclick="selectMerchantHero(${i})" aria-pressed="${hero===h}" class="merchant-hero-tab nav-btn rounded-lg p-2 text-left ${hero===h?'border-amber-300 bg-amber-900/35':''}"><b class="block text-amber-100">${escapeSaveText(hero.name)}</b><span class="block text-xs text-zinc-400">${hero.promo||hero.role} · Lv${hero.lv}</span></button>`).join('');
  return `<section class="merchant-equipment glass-panel rounded-xl border border-amber-500/25 p-3 flex flex-col gap-3"><div class="flex items-center justify-between gap-2"><h3 class="font-display text-amber-200 font-bold">Party equipment</h3><span class="text-xs text-zinc-400">${escapeSaveText(h.name)}</span></div><div class="grid grid-cols-2 gap-2">${tabs}</div><div class="grid grid-cols-4 gap-1 text-center text-xs">${[['ATK',st.atk],['DEF',st.def],['MAG',st.mag],['RES',st.res]].map(([k,v])=>`<div class="rounded bg-black/40 py-2"><span class="block text-zinc-400">${k}</span><b class="text-amber-100 text-sm">${v}</b></div>`).join('')}</div>
    <div class="flex flex-col gap-2">${GEAR_SLOTS.map(slot=>{const it=ITEMS[h.equip[slot]];return `<div class="merchant-slot rounded-lg border ${item?.type===slot?'border-amber-400/60':'border-white/10'} bg-black/40 p-2"><span class="text-xs text-zinc-400 capitalize">${slot}</span><b class="block ${it?'rarity-'+it.rarity:'text-zinc-500'}"> ${it?.name||'Empty'}</b>${itemRarityHTML(it)}${it?`<p class="text-xs text-zinc-300">${itemStatsText(it)||it.desc}</p>`:''}</div>`;}).join('')}</div>
    ${item?`<div class="rounded-lg border border-sky-500/40 bg-sky-950/25 p-3"><div class="flex items-start justify-between gap-2"><div class="min-w-0"><b class="rarity-${item.rarity}">${item.name}</b>${itemLabelsHTML(item)}</div><button class="nav-btn px-2 py-1 rounded text-xs" onclick="compareMerchantItem(null)" aria-label="Clear comparison">Clear</button></div><div class="text-xs text-zinc-400 mt-1">If equipped instead of ${ITEMS[h.equip[item.type]]?.name||'empty '+item.type} ${itemRarityHTML(ITEMS[h.equip[item.type]])}</div><div class="flex flex-wrap gap-2 mt-2">${merchantGearDelta(h,item.id).map(d=>`<span class="${d.value>0?'text-emerald-300':'text-rose-300'} text-sm font-bold">${d.label} ${d.value>0?'+':''}${d.value}</span>`).join('')||'<span class="text-xs text-zinc-300">No stat change</span>'}</div>${itemTraitText(item)?`<p class="text-sm text-sky-200 mt-2">${itemTraitText(item)}</p>`:''}${itemTraitText(ITEMS[h.equip[item.type]])?`<p class="text-xs text-zinc-400 mt-1">Current effect: ${itemTraitText(ITEMS[h.equip[item.type]])}</p>`:''}</div>`:'<p class="text-xs text-zinc-400">Choose Compare on an item to see the effect of replacing equipped gear.</p>'}
    <button onclick="merchantInventory()" class="nav-btn py-2 rounded-lg text-sm">Manage gear & pack</button></section>`;
}
function merchantCompareButton(id){return GEAR_SLOTS.includes(ITEMS[id]?.type)?`<button onclick="compareMerchantItem('${id}')" class="nav-btn px-2 py-1.5 rounded text-xs shrink-0">Compare</button>`:'';}
function renderTownBody() {
  const body = document.getElementById('town-body');
  if(townTab==='forge'){body.innerHTML=forgeHTML()+heritageForgeHTML()+forgeExpansionHTML();}
  else if(townTab==='alchemy'){body.innerHTML=alchemyHTML();}
  else if(townTab==='academy'){body.innerHTML=academyHTML();}
  else if(townTab==='roster'){body.innerHTML=rosterHTML();}
  else if(townTab==='quests'){body.innerHTML=questJournalHTML();}
  else if (townTab === 'inn') {
    const cost = innCost();
    body.innerHTML = `<div class="glass-panel rounded-xl p-5 flex flex-col gap-3 max-w-xl mx-auto text-center">
      <div class="text-4xl">🍺</div>
      <h3 class="font-display text-xl font-bold text-amber-200">The Gilded Lantern Inn</h3>
      <p class="text-xs sm:text-sm text-zinc-300">Town travel is free at each floor’s upward-stair gate. Rest to restore <b>100% HP & MP</b> and revive all fallen party members. Prices rise with the active party’s average level and current dungeon depth.</p>
      <button onclick="townRest(${cost})" ${state.gold < cost ? 'disabled' : ''} class="gold-btn py-2.5 px-6 rounded-lg font-display font-bold text-sm mx-auto mt-2">
        Rest for the Night (${cost}G)
      </button>
    </div><div class="grid md:grid-cols-2 gap-3 mt-4">${rumorHTML()}${contractsHTML()}</div>${vaultRumorsHTML()}`;
  } else if (townTab === 'temple') {
    const blessCost = templeBlessCost();
    const revCost = templeReviveCost();
    const fallen = state.party.filter(h => h.hp <= 0);
    body.innerHTML = `<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div class="glass-panel rounded-xl p-4 flex flex-col gap-3 text-center">
        <div class="text-3xl">✦</div>
        <h3 class="font-display text-lg font-bold text-cyan-200">Blessing of Dawn</h3>
        <p class="text-xs text-zinc-300">Imbues the party with <b>+10% ATK & DEF</b> for your dungeon descent.</p>
        <button onclick="townBless(${blessCost})" ${state.blessed || state.gold < blessCost ? 'disabled' : ''} class="gold-btn py-2 px-4 rounded-lg text-xs font-bold mx-auto">
          ${state.blessed ? 'Already Blessed' : `Receive Blessing (${blessCost}G)`}
        </button>
      </div>
      <div class="glass-panel rounded-xl p-4 flex flex-col gap-2">
        <h3 class="font-display text-lg font-bold text-amber-200 text-center">Resurrection Altar</h3>
        ${fallen.length === 0 ? `<p class="text-xs text-emerald-300 text-center my-4">All party members are alive and well.</p>` : fallen.map(h => `
          <div class="flex items-center justify-between p-2 rounded bg-black/45 border border-rose-500/30 text-xs">
            <span class="font-bold text-rose-200">${h.name}</span>
            <button onclick="townRevive('${h.id}', ${revCost})" ${state.gold < revCost ? 'disabled' : ''} class="gold-btn px-3 py-1 rounded text-[11px] font-bold">Revive (${revCost}G)</button>
          </div>
        `).join('')}
      </div>
    </div><section class="glass-panel rounded-xl p-4 mt-4"><h3 class="font-display text-lg text-amber-200 font-bold">Cleanse cursed gear</h3><p class="text-sm text-zinc-300 mb-3">Remove the Thornbound curse permanently for 45G. The item becomes an Unbound Ring.</p>${allOwnedGear().filter(e=>e.id==='cursed_band').map(e=>`<div class="flex justify-between items-center gap-3 p-3 bg-black/40 rounded-lg border border-white/10 mb-2"><span>Thornbound Ring ${itemRarityHTML(ITEMS[e.id])} · ${escapeSaveText(e.label)}</span><button class="gold-btn rounded px-3 py-2" onclick="cleanseGear('${e.owner}')" ${state.gold<45?'disabled':''}>45G</button></div>`).join('')||'<p class="text-zinc-400">No cursed gear.</p>'}</section>`;
  } else if (townTab === 'merchant') {
    const buyList = [...MERCHANT_STOCK,...specialTownStock(),...depthSupplyStock()].map(id => {
      const it = ITEMS[id];
      const price = townPurchasePrice(id);
      const stats=itemStatsText(it);
      return `<div class="flex items-center justify-between gap-2 p-2 rounded bg-black/45 border border-white/10 text-xs">
        <div class="min-w-0">
          <div class="font-semibold rarity-${it.rarity}">${it.name}${itemLabelsHTML(it)}${SPECIAL_STOCK[id]!==undefined?'<span class="text-xs text-sky-300 ml-2">One in stock</span>':DEPTH_SUPPLIES[id]?'<span class="text-xs text-sky-300 ml-2">'+depthSupplyRemaining(id)+' in stock · expands with depth</span>':''}</div>
          <div class="text-xs text-zinc-400">${stats || it.desc}</div>
        </div>
        <div class="flex flex-wrap justify-end gap-1">${merchantCompareButton(id)}<button onclick="townBuy('${id}', ${price})" ${state.gold < price || DEPTH_SUPPLIES[id]&&depthSupplyRemaining(id)===0 ? 'disabled' : ''} class="gold-btn px-2.5 py-1 rounded text-[11px] font-bold shrink-0">${price}G</button></div>
      </div>`;
    }).join('');
    const sellList = state.inventory.filter(e => ITEMS[e.id] && ITEMS[e.id].type !== 'key').map(e => {
      const it = ITEMS[e.id];
      const sellPrice = townSalePrice(e.id);
      return `<div class="flex items-center justify-between gap-2 p-2 rounded bg-black/45 border border-white/10 text-xs">
        <div class="min-w-0">
          <div class="font-semibold rarity-${it.rarity}">${it.name} <span class="text-zinc-400">x${e.qty}</span>${itemLabelsHTML(it)}</div>
        </div>
        <div class="flex flex-wrap justify-end gap-1">${merchantCompareButton(e.id)}<button onclick="townSell('${e.id}', ${sellPrice})" class="nav-btn px-2.5 py-1 rounded text-[11px] font-bold text-amber-300 shrink-0">Sell ${sellPrice}G</button></div>
      </div>`;
    }).join('');
    body.innerHTML = `<div class="merchant-layout"><div class="merchant-lists">
      <div class="flex flex-col gap-1.5">
        <div class="font-display text-xs text-amber-300 uppercase tracking-wider mb-1">Buy Wares</div>
        <div class="flex flex-col gap-1.5">${buyList}</div>
      </div>
      <div class="flex flex-col gap-1.5">
        <div class="font-display text-xs text-amber-300 uppercase tracking-wider mb-1">Sell from Pack</div>
        <div class="flex flex-col gap-1.5">${sellList || `<div class="text-xs text-zinc-500 italic">Nothing to sell.</div>`}</div>
      </div>
    </div><aside id="town-merchant-gear-panel" class="merchant-gear-side">${merchantGearHTML()}</aside></div>`;
  } else if (townTab === 'guild') {
    // Retain an unobtrusive recovery route for existing reserve heroes only.
    body.innerHTML = (state.town.reserve.length?'<button onclick="openTownHub(\'roster\')" class="nav-btn rounded px-3 py-2 mb-3">Manage reserve heroes ('+state.town.reserve.length+')</button>':'')+renderPromotionOptions(false)+challengeHTML();
  }
  const reaction=storyTownReaction(townTab);if(reaction)body.insertAdjacentHTML("afterbegin",reaction);
}

function renderPromotionOptions(inModal,selectedIndex=null) {
  return `<div class="flex flex-col gap-3">
      <div class="flex items-center justify-between">
        <p class="text-xs text-zinc-300">Heroes at <b>Level 3+</b> may choose one of three advanced classes. This choice is permanent.</p>
        <button onclick="openSkillProgress(${selectedIndex??''})" class="nav-btn px-3 py-1 rounded text-xs font-bold text-amber-200">Open Skill Trees</button>
      </div>
      <div class="grid grid-cols-1 ${inModal?'':'md:grid-cols-2'} gap-3">${state.party.map((h, i) => {
        if(inModal&&selectedIndex!==null&&i!==selectedIndex)return '';
        const opts = PROMOTIONS[h.role] || [];
        return `<div class="glass-panel rounded-xl p-3.5 flex flex-col gap-2">
          ${inModal?'':heroStatSummary(h)}
          ${h.promo ? `<div class="text-xs text-emerald-300">Class upgraded to <b>${h.promo}</b>. Promotion mastery unlocks at level 5; your exclusive Tier 4 path opens at level 8.</div>`
            : `${h.lv<3?'<p class="text-xs text-zinc-400">Preview your options now. Reach Level 3 to choose.</p>':''}<div class="promotion-grid">${opts.map((p, oi) => `
              <button onclick="promoteHero(${i}, ${oi}, ${inModal})" ${h.lv<3?'disabled':''} class="gold-btn p-2 rounded-lg text-left flex flex-col gap-0.5">
                <span class="font-display text-xs font-bold text-amber-100">${p.name}</span>
                <span class="text-xs text-zinc-300 leading-tight">${p.desc}</span><span class="text-xs text-emerald-200">${Object.entries(p.bonus).map(([k,v])=>k.toUpperCase()+' +'+v).join(' · ')}</span>${targetBadge(SKILLS[p.skill])}<span class="promotion-signature">${SKILLS[p.skill].name} · ${SKILLS[p.skill].mp} MP</span><span class="text-xs text-zinc-300">${escapeSaveText(SKILLS[p.skill].desc)}</span>
              </button>
            `).join('')}</div>`}
        </div>`;
      }).join('')}</div>
    </div>`;
}

function activePartyLevel(){return Math.max(1,state.party.reduce((sum,h)=>sum+h.lv,0)/state.party.length);}
function innCost(){return Math.round((35+Math.max(0,activePartyLevel()-1)*8+state.floor*5)*(state.difficulty==="story"?.8:state.difficulty==="veteran"?1.15:1)*(1-standingModifier(questStanding().guild,.20)));}
function townRest(cost) {
  if (!townAction("inn")||cost!==innCost()||state.gold < cost) return;
  state.gold -= cost;state.expedition.rests++;state.stepsSinceBattle=0;
  state.party.forEach(h => {
    const st = getHeroStats(h);
    h.hp = st.maxHp; h.mp = st.maxMp;h.poison=0;
  });
  playSfx('heal');
  saveGame(false);
  openTownHub('inn');
  showMessage('The party wakes fully restored!');
}

function templeBlessCost(){return Math.round(50*(1-standingModifier(questStanding().keepers,.20)));}
function townBless(cost) {
  if (!townAction("temple")||cost!==templeBlessCost()||state.gold < cost || state.blessed) return;
  state.gold -= cost;
  state.blessed = true;
  playSfx('heal');
  saveGame(false);
  openTownHub('temple');
  showMessage('Dawn’s blessing bolsters the party (+10% ATK/DEF)!');
}

function templeReviveCost(){return Math.round(40+Math.max(0,activePartyLevel()-1)*5);}
function townRevive(heroId, cost) {
  if (!townAction('temple')||cost!==templeReviveCost()||state.gold < cost) return;
  const h = state.party.find(x => x.id === heroId);
  if (!h||h.hp>0) return;
  state.gold -= cost;
  h.hp = Math.floor(getHeroStats(h).maxHp * 0.6);
  playSfx('heal');
  saveGame(false);
  openTownHub('temple');
}

function townBuy(itemId, price) {
  if (battle||!state||townTab!=='merchant'||!inQuestTown()||(!MERCHANT_STOCK.includes(itemId)&&!specialTownStock().includes(itemId)&&!depthSupplyRemaining(itemId))||price!==townPurchasePrice(itemId)||state.gold < price) return;
  if(SPECIAL_STOCK[itemId]!==undefined)state.town.purchased[itemId]=true;
  if(DEPTH_SUPPLIES[itemId])state.town.supplies[itemId]=(state.town.supplies[itemId]||0)+1;
  state.gold -= price;
  addItemToInventory(itemId, 1);
  playSfx('chest');
  saveGame(false);
  openTownHub('merchant');
}

function townSell(itemId, price) {
  if(battle||!state||townTab!=='merchant'||!inQuestTown()||!ITEMS[itemId]||ITEMS[itemId].type==='key'||price!==townSalePrice(itemId))return;
  if((itemId==='heritage_fragment'||HERITAGE_RECIPES.some(r=>r.id===(ITEMS[itemId].baseId||itemId)))&&!window.confirm('Sell this finite Heritage item? It cannot be replaced in this expedition.'))return;
  if (removeItemFromInventory(itemId, 1)) {
    state.gold += price;
    playSfx('chest');
    saveGame(false);
    openTownHub('merchant');
  }
}

function promoteHero(heroIdx, optionIdx, inModal=false) {
  if(battle||!state)return;
  const hero = state.party[heroIdx];
  const opt = (PROMOTIONS[hero?.role] || [])[optionIdx];
  if (!hero || !opt || hero.lv < 3 || hero.promo) return;
  if(!window.confirm(`Upgrade ${hero.name} to ${opt.name}? This class choice is permanent.`))return;
  hero.promo = opt.name;
  hero.sp = (hero.sp || 0) + 1;
  Object.keys(opt.bonus).forEach(k => {
    if (k === 'hp') { hero.maxHp += opt.bonus.hp; if(hero.hp>0)hero.hp = Math.min(getHeroStats(hero).maxHp,hero.hp+opt.bonus.hp); }
    else if (k === 'mp') { hero.maxMp += opt.bonus.mp; if(hero.hp>0)hero.mp = Math.min(getHeroStats(hero).maxMp,hero.mp+opt.bonus.mp); }
    else hero.base[k] = (hero.base[k] || 0) + opt.bonus[k];
  });
  if (opt.skill && !hero.skills.includes(opt.skill)){hero.skills.push(opt.skill);trackLearnedSpell(hero,opt.skill);}
  playSfx('victory');
  saveGame(false);
  if(inModal){renderPartyStrip();openPartySection('promotion',heroIdx);}
  else openTownHub('guild');
  showMessage(`${hero.name} has been promoted to ${opt.name}! (+1 SP)`, 3200);
}

