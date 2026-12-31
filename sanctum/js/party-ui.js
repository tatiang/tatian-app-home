// Sanctum shared classic-script runtime; load in index.html order.
/* ============================================================================
   6. PARTY STRIP RENDERING
   ============================================================================ */
function renderPartyStrip() {
  const strip = document.getElementById('party-strip');
  const activeHeroId = battle && battle.turnQueue[0]?.side === 'hero' ? battle.turnQueue[0].id : null;

  strip.innerHTML = state.party.map(h => {
    const st = getHeroStats(h);
    const hpPct = Math.max(0, Math.min(100, Math.round((h.hp / st.maxHp) * 100)));
    const mpPct = Math.max(0, Math.min(100, Math.round((h.mp / st.maxMp) * 100)));
    const isActive = h.id === activeHeroId;
    const isDead = h.hp <= 0;
    const classIcon = (CLASS_TEMPLATES[h.role] && CLASS_TEMPLATES[h.role].icon) || '⚔️';

    const index=state.party.indexOf(h),targetable=partyCardTargetable(index);
    return `
      <button type="button" aria-label="${escapeSaveText(h.name)} · ${h.promo||h.role} · Level ${h.lv} · HP ${h.hp}/${st.maxHp} · MP ${h.mp}/${st.maxMp}" ${targetable?'':'disabled'} id="hero-card-${state.party.indexOf(h)}" class="hero-card ${isActive ? 'active-turn' : ''} ${isDead ? 'dead' : ''} rounded-lg p-2 flex flex-col gap-1 text-left min-w-0 ${targetable?'cursor-pointer':'cursor-default'}" onclick="partyCardClick(${state.party.indexOf(h)})">
        <div class="flex items-center justify-between gap-1">
          <div class="flex items-center gap-1.5 min-w-0">
            ${portraitHTML(h,"portrait-strip")}
            <span class="text-xs leading-none shrink-0" title="${h.promo || h.role}">${classIcon}</span>
            <span class="font-display text-xs font-bold text-amber-100 truncate">${h.name}</span>
          </div>
          <div class="flex items-center gap-1 shrink-0">
            <span class="text-[9px] uppercase px-1 rounded bg-black/50 border border-amber-500/20 text-zinc-300">${h.row === 'front' ? 'FRT' : 'BCK'}</span>
            <span class="text-[10px] font-bold text-amber-300 tabular-nums">Lv${h.lv}</span>
            ${!battle&&h.spellPicks>0&&availableSpells(h).length?`<span class="text-[9px] font-bold text-sky-300" title="New spells available">${h.spellPicks}✦</span>`:''}
            ${!battle&&h.lv>=3&&!h.promo?'<span class="text-[9px] font-bold text-purple-300" title="Class upgrade available">↑CLASS</span>':''}
            ${!battle&&h.sp>0?`<span class="text-[9px] font-bold text-yellow-300" title="Unspent skill points">${h.sp}SP</span>`:''}
            ${h.poison?'<span class="text-[9px] text-emerald-300" title="Poisoned">POISON</span>':''}
            ${battle?.defending.has(h.id)?'<span class="text-[9px] text-sky-300" title="Guarding">GUARD</span>':''}
            ${battle?.wards[h.id]>0?'<span class="text-[9px] text-sky-300" title="Magic ward active">WARD</span>':''}
          </div>
        </div>
        ${battle?'<div class="flex gap-1 flex-wrap">'+statusBadges(battle.heroEffects[h.id]||{})+(Object.values(battle.protectors).includes(h.id)?'<span class="text-[9px] text-emerald-300">PROTECTING</span>':'')+(battle.protectors[h.id]?'<span class="text-[9px] text-emerald-300">PROTECTED</span>':'')+'</div>':''}
        <div class="flex flex-col gap-0.5 tabular-nums">
          <div class="flex items-center justify-between text-[10px]">
            <span class="text-rose-300 font-semibold">HP</span>
            <span class="text-zinc-200">${Math.max(0, Math.floor(h.hp))}/${st.maxHp}</span>
          </div>
          <div class="h-1.5 w-full bg-zinc-900 rounded-full overflow-hidden border border-white/10">
            <div class="h-full bg-gradient-to-r from-rose-600 to-emerald-500 transition-all duration-300" style="width:${hpPct}%"></div>
          </div>
          <div class="flex items-center justify-between text-[10px] mt-0.5">
            <span class="text-sky-300 font-semibold">MP</span>
            <span class="text-zinc-200">${Math.max(0, Math.floor(h.mp))}/${st.maxMp}</span>
          </div>
          <div class="h-1 w-full bg-zinc-900 rounded-full overflow-hidden">
            <div class="h-full bg-gradient-to-r from-blue-600 to-cyan-400 transition-all duration-300" style="width:${mpPct}%"></div>
          </div>
        </div>
      </button>
    `;
  }).join('');
}

/* ============================================================================
   7. MODALS: INVENTORY / GEAR, PARTY STATS, FULL MAP
   ============================================================================ */
function isModalClosed() {
  return document.getElementById('modal-overlay').classList.contains('hidden');
}

function closeModal() {
  dungeonTabFocus411=false;
  fieldItemChoice=null;
  document.getElementById('modal-overlay').classList.add('hidden');
  if(identificationReview){
    const review=identificationReview;identificationReview=null;
    if(review.state===state&&!battle){markAutoGear();saveGame(false);if(inQuestTown()&&townTab==='forge')renderTownBody();}
  }
  if(state&&!battle&&inQuestTown()&&townTab==='merchant')renderTownBody();
}

let selectedInvHero = 0;
let partyModalTab = 'stats'; // overview | gear | tree | spells | promotion
let selectedTreeHero = 0;
let selectedSpellHero=0;

const PARTY_MODAL_TITLE='Party & Gear';
function heroStatSummary(h,full=true){
 const st=getHeroStats(h),spells=spellcaster(h)?h.spellPicks||0:0;
 const values=[['ATK',st.atk],['DEF',st.def],['MAG',st.mag],['RES',st.res],['SPD',st.spd],['CRT',st.crit+'%'],['EVA',st.eva+'%']];
 const bar=(label,current,max,color)=>'<div class="hero-resource"><span class="'+color+'">'+label+'</span> <b>'+Math.max(0,Math.floor(current))+'/'+max+'</b><span class="hero-resource-track"><i class="'+(label==='HP'?'hp-fill':'mp-fill')+'" style="width:'+Math.max(0,Math.min(100,max?100*current/max:0))+'%"></i></span></div>';
 return '<div class="hero-stat-summary"><div class="hero-stat-identity">'+portraitHTML(h,'portrait-summary')+'<b class="font-display text-amber-100">'+escapeSaveText(h.name)+'</b><span>Lv '+h.lv+' · '+(h.promo||h.role)+'</span><span>XP '+h.xp+'/'+h.nextXp+'</span></div><div class="hero-resources">'+bar('HP',h.hp,st.maxHp,'text-rose-300')+bar('MP',h.mp,st.maxMp,'text-sky-300')+'<span class="text-amber-200 font-bold">'+(h.sp||0)+' SP</span>'+(spellcaster(h)?'<span class="text-sky-200 font-bold">'+spells+' spell choices</span>':'')+(h.lv>=3&&!h.promo?'<span class="text-purple-200 font-bold">Class upgrade available</span>':'')+'</div>'+(full?'<div class="hero-stat-values">'+values.map(([k,v])=>'<span><span class="text-zinc-400">'+k+'</span> <b>'+v+'</b></span>').join('')+'</div>':'')+'</div>';
}
function partyTabBar(){
 const counts={tree:state.party.reduce((n,h)=>n+(h.sp||0),0),spells:state.party.filter(h=>h.spellPicks>0&&availableSpells(h).length).length,promotion:state.party.filter(h=>h.lv>=3&&!h.promo).length};
 return '<nav aria-label="Party sections" class="party-section-tabs flex flex-wrap gap-1 border-b border-amber-500/30">'+[['stats','Overview'],['gear','Gear & Pack'],['tree','Skill Trees'],['spells','Spellbook'],['promotion','Class Upgrades']].map(([id,label])=>'<button onclick="openPartySection(\''+id+'\')" aria-pressed="'+(partyModalTab===id)+'" class="nav-btn rounded-t px-3 py-2 font-display font-bold '+(partyModalTab===id?'party-tab-active':'')+'">'+label+(counts[id]?'<span class="party-upgrade-count">'+counts[id]+'</span>':'')+'</button>').join('')+'</nav>';
}
function partyHeroTabs(tab,index,onlyCasters=false){
 return '<div class="inventory-tabs flex flex-wrap gap-1" aria-label="Choose character">'+state.party.map((h,i)=>onlyCasters&&!hasSpellbook(h)?'':'<button onclick="openPartySection(\''+tab+'\','+i+')" aria-pressed="'+(i===index)+'" class="nav-btn rounded px-3 py-1.5 text-xs font-bold '+(i===index?'party-tab-active':'')+'">'+escapeSaveText(h.name)+' · Lv'+h.lv+(tab==='tree'?' · '+(h.sp||0)+' SP':tab==='spells'?' · '+(h.spellPicks||0)+' picks':'')+'</button>').join('')+'</div>';
}
function openPartySection(tab,index){
 if(!state||battle)return;
 if(tab==='companions')tab='stats'; // Retired tab; keep old navigation safe.
 const previousTab=partyModalTab;
 let i=Number.isInteger(index)&&state.party[index]?index:selectedInvHero;
 if(!state.party[i])i=0;
 if(tab==='spells'){
  if(!hasSpellbook(state.party[i]))i=state.party.findIndex(h=>spellcaster(h)&&h.spellPicks>0&&availableSpells(h).length);
  if(i<0)i=state.party.findIndex(hasSpellbook);
  if(i<0){partyModalTab='spells';openModal('party');return;}
 }
 if(previousTab!==tab)document.getElementById('modal-body').scrollTop=0;
 if(tab==='promotion'&&!Number.isInteger(index)&&!(state.party[i].lv>=3&&!state.party[i].promo)){const next=state.party.findIndex(h=>h.lv>=3&&!h.promo);if(next>=0)i=next;}
 selectedInvHero=selectedTreeHero=selectedSpellHero=i;
 partyModalTab=tab;
 openModal(tab==='gear'?'inventory':'party');
}
function openModal(type) {
  fieldItemChoice=null;
  if(identificationReview?.state===state&&!isModalClosed())return;
  if (type !== 'save' && !state) return;
  if (type !== 'save' && !document.getElementById('title-screen').classList.contains('hidden')) return;
  if (battle) { showMessage('Finish the battle before opening this menu.'); return; }
  const overlay = document.getElementById('modal-overlay');
  const title = document.getElementById('modal-title');
  const body = document.getElementById('modal-body');
  // Preserve pack position on hero changes, equipment changes, and item use.
  const inventoryScroll=type==='inventory'&&!overlay.classList.contains('hidden')&&title.textContent===PARTY_MODAL_TITLE&&partyModalTab==='gear' ? body.scrollTop||0 : 0;
  if(type==='inventory'){partyModalTab='gear';selectedTreeHero=selectedSpellHero=selectedInvHero;}
  else if(type==='party'&&partyModalTab==='gear'){type='inventory';}
  overlay.classList.remove('hidden');

  if (type === 'save') {
    title.textContent = 'Saved Games';
    renderSaveManager();
    body.scrollTop=0;
    return;
  }

  if (type === 'journal') {openQuestJournal();return;}
  if (type === 'bestiary') {openBestiary();return;}

  if (type === 'map') {
    title.textContent = `${FLOORS[state.floor].name} — Explored Map`;
    body.innerHTML = `<div class="flex flex-col items-center gap-3">
      <canvas id="full-map-canvas" width="480" height="480" aria-label="Explored dungeon map" role="img" class="rounded-lg border border-amber-500/40 bg-black w-72 h-72 sm:w-96 sm:h-96 max-w-full"></canvas>
      <div class="text-xs text-zinc-400">Gold: <span class="text-amber-300 font-bold">${state.gold}G</span> • 20 × 20 • ${eclipseDark()?'Darkness limits automatic mapping to your current square':'Unexplored rooms remain hidden'}</div>
      <div class="text-xs text-zinc-300 text-center">i Inscription · ! Hazard · ? Puzzle · ↔ Mirror · S Secret · ◆ Cache · X Trial · ↕ Shifting passage · gold square with teal border: town gate (T) · cyan circle: party · corner dot: map note</div>
      <button onclick="openExplorationJournal()" class="nav-btn px-4 py-2 rounded text-sm">Exploration & Map Notes</button>
    </div>`;
    drawMinimap(document.getElementById('full-map-canvas'), true);
    return;
  }

  if (type === 'promotion') {partyModalTab='promotion';type='party';const i=state.party.findIndex(h=>h.lv>=3&&!h.promo);if(i>=0)selectedInvHero=selectedTreeHero=selectedSpellHero=i;}
  if(type==='party'||type==='inventory'){title.textContent=PARTY_MODAL_TITLE;}
  const tabBar=(type==='party'||type==='inventory')?partyTabBar():'';
  if(type==='party')body.scrollTop=0;
  if (type === 'party') {
    if(partyModalTab==='spells'){body.innerHTML=renderSpellbook(tabBar);return;}
    if(partyModalTab==='promotion'){
      body.innerHTML=`<div class="list-pinned mb-3 flex flex-col gap-2">${tabBar}${partyHeroTabs('promotion',selectedInvHero)}${heroStatSummary(state.party[selectedInvHero])}</div>`+renderPromotionOptions(true,selectedInvHero);
      return;
    }

    if (partyModalTab === 'tree') {
      const hero = state.party[selectedTreeHero];
      const hTabs=partyHeroTabs('tree',selectedTreeHero);
      body.innerHTML = `<div class="list-pinned mb-3">${tabBar}
        <div class="flex flex-wrap items-center justify-between gap-2 mt-2">
          ${hTabs}
          <div class="text-xs text-amber-200 font-bold">Available SP: <span class="text-amber-400">${hero.sp || 0}</span></div>
        </div></div>
        <div class="flex flex-col gap-3">${treeLayout(hero)}</div>`;
      return;
    }

    body.innerHTML = `<div class="list-pinned mb-3">${tabBar}</div><p class="text-[11px] text-zinc-400 mb-2"><b class="text-sky-200">RES</b> = magical resistance, reducing spell damage. <b class="text-amber-200">VIT</b> = vitality at character creation, increasing HP and DEF.</p><div class="grid grid-cols-1 sm:grid-cols-2 gap-3">${state.party.map((h, hIdx) => {
      const canPromo=h.lv>=3&&!h.promo;
      const gear=GEAR_SLOTS.map(slot=>{const it=ITEMS[h.equip[slot]];return `<button onclick="openHeroGear(${hIdx},'${slot}')" class="nav-btn rounded p-2 text-left"><span class="block text-xs uppercase text-zinc-400">${slot}</span><b class="${it?'rarity-'+it.rarity:'text-zinc-400'}">${it?escapeSaveText(it.name):'Empty'}</b> ${itemRarityHTML(it)}</button>`;}).join('');
      return `<section class="rounded-lg border border-amber-500/30 bg-black/45 p-3 flex flex-col gap-2 ${selectedInvHero===hIdx?'party-hero-selected':''}">
        ${heroStatSummary(h)}
        <div class="flex flex-wrap gap-2"><button onclick="openHeroGear(${hIdx})" class="nav-btn rounded px-3 py-2 text-xs">Gear & Pack</button><button onclick="openSkillProgress(${hIdx})" class="nav-btn rounded px-3 py-2 text-xs ${h.sp?'text-amber-200':''}">Skills · ${h.sp||0} SP</button>${hasSpellbook(h)?`<button onclick="openSpellbook(${hIdx})" class="nav-btn rounded px-3 py-2 text-xs text-sky-200">Spells · ${h.spellPicks||0} picks</button>`:''}${canPromo?`<button onclick="openPartySection('promotion',${hIdx})" class="gold-btn rounded px-3 py-2 text-xs">Class upgrade</button>`:''}<button onclick="toggleHeroRow('${h.id}')" class="nav-btn px-3 py-2 rounded text-xs font-bold uppercase">${h.row} Row</button></div>
        <div class="grid grid-cols-2 gap-1">${gear}</div>
        <details class="text-xs mt-1"><summary class="text-sky-300 cursor-pointer">Known skills and spells</summary><div class="mt-1 space-y-1">${heroSkills(h).map(id=>`<div><b class="text-amber-200">${SKILLS[id].name} · ${SKILLS[id].mp} MP ${targetBadge(SKILLS[id])}</b><div class="text-zinc-300">${escapeSaveText(skillDetails(SKILLS[id]))}</div></div>`).join('')}</div></details>
      </section>`;
    }).join('')}</div>`;
    return;
  }

  if (type === 'inventory') {
    const hero = state.party[selectedInvHero];
    const hTabs=partyHeroTabs('gear',selectedInvHero);

    const slotsHtml = ['weapon', 'armor', 'offhand', 'accessory'].map(slot => {
      const iid = hero.equip[slot];
      const it = iid ? ITEMS[iid] : null;
      const eqStats = it ? ['atk','def','mag','res','spd','crit','eva','hp','mp'].filter(k => it[k]).map(k => `${k.toUpperCase()}${it[k]>0?'+':''}${it[k]}`).join(' • ') : '';
      return `<div class="flex items-center justify-between p-2 rounded bg-black/40 border border-amber-500/20 text-xs gap-2">
        <span class="uppercase text-[10px] text-zinc-500 w-16 shrink-0">${slot}</span>
        <div class="flex-1 min-w-0">
          <div class="font-semibold ${it ? 'rarity-' + it.rarity : 'text-zinc-600'} truncate">${it ? it.name : '— Empty —'}</div><div class="equipped-rarity-line">${itemRarityHTML(it)}</div>
          ${eqStats ? `<div class="text-[10px] text-amber-300/80">${eqStats}</div>` : ''}
          ${itemTraitText(it)?`<div class="text-xs text-sky-200">${itemTraitText(it)}</div>`:''}
          ${weaponScalingText(it)?`<div class="text-xs text-sky-200">${weaponScalingText(it)}${!hero.creationMods?' · original character stats retained':''}</div>`:''}
        </div>
        <button onclick="toggleGearPin(${selectedInvHero}, '${slot}')" class="nav-btn px-2 py-1 rounded text-xs" aria-pressed="${!!hero.gearPins?.[slot]}" title="Protect this slot from automatic equipment changes">${hero.gearPins?.[slot]?'Pinned':'Pin'}</button>
        ${it ? `<button onclick="unequipItem(${selectedInvHero}, '${slot}')" class="nav-btn px-2 py-0.5 rounded text-[10px] shrink-0">Unequip</button>` : ''}
      </div>`;
    }).join('');

    const visiblePack=filteredPack();
    const bagHtml = visiblePack.length === 0
      ? `<div class="text-zinc-500 text-xs italic p-2">No matching items.</div>`
      : visiblePack.map(entry => {
          const it = ITEMS[entry.id];
          if (!it) return '';
          const isEquip = ['weapon', 'armor', 'offhand', 'accessory'].includes(it.type);
          const statBadges = [];
          ['atk','def','mag','res','spd','crit','eva','hp','mp'].forEach(k => {
            if (it[k]) statBadges.push(`${k.toUpperCase()} ${it[k] > 0 ? '+' : ''}${it[k]}`);
          });
          return `<div class="flex items-center justify-between gap-2 p-2 rounded bg-black/40 border border-white/10 text-xs">
            <div class="min-w-0">
              <div class="font-semibold rarity-${it.rarity}">${it.name} <span class="text-zinc-400 font-normal">x${entry.qty}</span>${itemLabelsHTML(it)}${it.type==='scroll'?targetBadge(it):''}</div>
              <div class="text-[10px] text-zinc-400">${it.desc} ${statBadges.join(' • ')} ${weaponScalingText(it)}</div>
            </div>
            <div class="shrink-0">
              ${isEquip ? `<button onclick="equipItem(${selectedInvHero}, '${entry.id}')" class="gold-btn px-2.5 py-1 rounded text-[11px] font-bold">Equip</button>` : ''}
              ${fieldItemAvailable(it) ? `<button onclick="chooseFieldItem('${entry.id}')" class="gold-btn px-2.5 py-1 rounded text-[11px] font-bold">${it.learn?'Learn':it.returnGate?'Read':'Use'}</button>` : ''}
            </div>
          </div>`;
        }).join('');

    const returnShop=inQuestTown()?townTab==='merchant':livingHere()?.kind==='merchant';
    body.innerHTML = `<div class="flex flex-col gap-3">
      <div class="list-pinned inventory-pinned flex flex-col gap-2">
      ${tabBar}
      ${returnShop?'<button onclick="returnToMerchant()" class="nav-btn px-3 py-2 rounded-lg text-sm self-start">Return to merchant</button>':''}
      <div class="flex flex-wrap items-center justify-between gap-2 shrink-0">${hTabs}<div class="flex flex-wrap gap-2 items-center"><span class="text-xs text-zinc-300">Auto-equip: <b class="text-amber-200">${presentation.autoEquip?'On':'Off'}</b></span><button onclick="equipBestOnce()" class="gold-btn px-3 py-2 rounded text-xs font-bold">Equip Best for Party</button></div></div><p id="gear-opt-result" class="text-xs text-emerald-300" role="status"></p>
      ${heroStatSummary(hero)}
      <div class="inventory-slots grid grid-cols-1 sm:grid-cols-2 gap-1.5">${slotsHtml}</div>
      <div class="flex flex-wrap gap-2 items-center shrink-0"><div class="inventory-pack-label font-display text-xs text-amber-300 uppercase tracking-wider mr-2">Shared Pack</div>${packFilters()}</div></div>
      <div class="inventory-pack flex flex-col gap-1.5">${bagHtml}</div>
    </div>`;
    body.scrollTop=inventoryScroll;
    return;
  }
}

function openHeroGear(index,slot){packCategory=slot||'all';openPartySection('gear',index);}
function openPartyEquipPicker(heroId,slot){openHeroGear(state.party.findIndex(h=>h.id===heroId),slot);}

function spendSkillPoint(heroIdx, nodeId) {
  const hero = state.party[heroIdx];
  if (!hero || (hero.sp || 0) < 1) return;
  const node = treeDefinitions(hero).find(n => n.id === nodeId);
  if (!node) return;
  if (skillNodeLocked(hero,node)||battle) return;
  if (!hero.tree) hero.tree = {};
  const rank = hero.tree[nodeId] || 0;
  if (rank >= node.max||(!renovatedTree41(hero)&&node.type==='skill'&&hero.skills.includes(node.skillId))) return;
  hero.tree[nodeId] = rank + 1;
  hero.sp--;
  if (node.type === 'skill' && node.skillId && !hero.skills.includes(node.skillId)) {
    hero.skills.push(node.skillId);trackLearnedSpell(hero,node.skillId);hero.trainedSkills ||= {};hero.trainedSkills[node.skillId]=true;
  }
  playSfx('heal');
  saveGame(false);
  openModal('party');
  renderPartyStrip();
}

function toggleHeroRow(heroId) {
  const h = state.party.find(x => x.id === heroId);
  if (!h) return;
  h.row = h.row === 'front' ? 'back' : 'front';
  saveGame(false);
  openModal('party');
  renderPartyStrip();
}

function equipItem(heroIdx, itemId) {
  const hero = state.party[heroIdx];
  const it = ITEMS[itemId];
  if (battle || !hero || !it || !['weapon','armor','offhand','accessory'].includes(it.type) || !state.inventory.some(e=>e.id===itemId&&e.qty>0)) return;
  const slot = it.type;
  const prev = hero.equip[slot];
  if (prev) addItemToInventory(prev, 1,false);
  hero.equip[slot] = itemId;
  removeItemFromInventory(itemId, 1);
  const stats=getHeroStats(hero);hero.hp=Math.min(hero.hp,stats.maxHp);hero.mp=Math.min(hero.mp,stats.maxMp);
  playSfx('hit');
  saveGame(false);
  openModal('inventory');
  renderPartyStrip();
}

function unequipItem(heroIdx, slot) {
  const hero = state.party[heroIdx];
  const prev = hero.equip[slot];
  if (!prev) return;
  addItemToInventory(prev, 1,false);
  hero.equip[slot] = null;
  const stats=getHeroStats(hero);hero.hp=Math.min(hero.hp,stats.maxHp);hero.mp=Math.min(hero.mp,stats.maxMp);
  saveGame(false);
  openModal('inventory');
  renderPartyStrip();
}

// The inventory hero tab selects equipment only; consumables always require
// a separate character choice, even if only one hero is eligible.
let fieldItemChoice=null;
function itemTargetStatus(h){
 const st=getHeroStats(h);
 return h.hp+'/'+st.maxHp+' HP · '+h.mp+'/'+st.maxMp+' MP'+(h.hp<=0?' · Fallen':'')+(h.poison?' · Poisoned':'');
}
function chooseFieldItem(id){
 const item=ITEMS[id];
 if(!state||battle||isModalClosed()||document.getElementById('modal-title').textContent!==PARTY_MODAL_TITLE||partyModalTab!=='gear'||!['consumable','scroll'].includes(item?.type)||item.flee||!fieldItemAvailable(item)||!qtyItem(id))return false;
 const body=document.getElementById('modal-body');
 fieldItemChoice={state,id,scroll:body.scrollTop||0};
 document.getElementById('modal-title').textContent='Use '+item.name;
 body.innerHTML='<div class="max-w-2xl mx-auto flex flex-col gap-3"><p class="text-base text-zinc-200">'+escapeSaveText(item.desc)+'</p><h3 class="font-display text-amber-200">'+(item.learn?'Choose who learns the spell':item.returnGate?'Choose who reads the scroll':'Choose a character')+'</h3>'+state.party.map((h,i)=>'<button onclick="applyFieldItem('+i+')" '+(usableItemOn(item,h)?'':'disabled')+' class="nav-btn p-3 rounded-lg text-left flex flex-wrap justify-between items-center gap-2" aria-keyshortcuts="'+(i+1)+'"><b><span class="text-amber-300 mr-2">['+(i+1)+']</span>'+escapeSaveText(h.name)+'</b><span class="text-sm text-zinc-300">'+itemTargetStatus(h)+(usableItemOn(item,h)?'':item.learn?' · Ineligible or already known':item.returnGate?' · Must be conscious and away from town gate':' · Not available')+'</span></button>').join('')+'<button class="gold-btn rounded px-4 py-2 self-start" onclick="cancelFieldItem()">Cancel · Back to pack</button></div>';
 body.scrollTop=0;return true;
}
function cancelFieldItem(){
 const choice=fieldItemChoice;fieldItemChoice=null;openModal('inventory');if(choice?.state===state)document.getElementById('modal-body').scrollTop=choice.scroll;
}
function applyFieldItem(index){
 const choice=fieldItemChoice,hero=state?.party[index],item=ITEMS[choice?.id];
 if(!choice||choice.state!==state||battle||isModalClosed()||document.getElementById('modal-title').textContent!=='Use '+item?.name||!usableItemOn(item,hero)||!removeItemFromInventory(choice.id))return false;
 fieldItemChoice=null;
 if(item.learn){hero.skills.push(item.learn);trackLearnedSpell(hero,item.learn);logJourney(hero.name+' learned '+SKILLS[item.learn].name+' from '+item.name+'.');saveGame(false);openModal('inventory');showMessage(hero.name+' learned '+SKILLS[item.learn].name+' permanently.',3500);return true;}
 if(item.returnGate){return transportToGate(item.name);}
 const oldHp=hero.hp,oldMp=hero.mp,wasPoisoned=!!hero.poison;
 applyConsumable(item,hero);trackRecovery(hero,oldHp,oldMp,item.name);heroRecoveryEffect(hero,oldHp,oldMp,wasPoisoned);playSfx('heal');saveGame(false);openModal('inventory');document.getElementById('modal-body').scrollTop=choice.scroll;renderPartyStrip();
 showMessage('Used '+item.name+' on '+hero.name+'.',2200);return true;
}

