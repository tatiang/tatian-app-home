// Sanctum runtime: state systems; load directly after state-core.js.
// v2.1 — exploration features are an overlay on the original six maps.
// No mandatory door, guardian, quest, or treasure coordinate is replaced.
const FLOOR_EXPLORATION=[
 {name:'Flooded passages',hint:'Waterlogged channels conceal old floodgates. Look for the sluice inscription.'},
 {name:'Furnace hazards',hint:'Heat vents steal mana. Follow the exhaust pipes toward a furnace control.'},
 {name:'Reflections and false walls',hint:'Unstable mirrors transport travelers. Read their inscriptions before trusting a reflection.'},
 {name:'Traps and counterweights',hint:'A conscious Rogue or Ranger notices nearby concealed pressure plates. Reveal Secrets and the Lantern of Truth also expose traps. An old counterweight system hides a vault.'},
 {name:'Darkness and shifting walls',hint:'Only your own square maps in the darkness. Find a brazier, then investigate the shifting stones.'},
 {name:'Seals and ritual chambers',hint:'Two ancient seals sustain an optional ritual chamber; their inscriptions explain how to break the binding.'}
];
FLOOR_EXPLORATION.push({name:"Tidal channels",hint:"Read the archive inscription and turn the tide gate to cross dry channels."},{name:"Prismatic fractures",hint:"The archive gate unlocks an optional prism chamber. Align its shards to uncover a legendary reward."});
const EXPLORATION_SITES=[
 {id:'sluice_clue',f:0,x:13,y:1,kind:'clue',title:'Waterlogged inscription',detail:'“Let the deep waters run first, then the shallow.” The carved arrows descend toward the lower valve.'},
 {id:'furnace_clue',f:1,x:17,y:5,kind:'clue',title:'Furnace keeper’s warning',detail:'“Starve the fire before opening its breath.” The fuel pipe is marked with a closed hand; the exhaust pipe with an open hand.'},
 {id:'mirror_clue',f:2,x:16,y:2,kind:'clue',title:'The Watcher’s verse',detail:'“See the dark before the dawn.” An eye is carved above a moon, below which the sun rises.'},
 {id:'vault_clue',f:3,x:3,y:2,kind:'clue',title:'Quartermaster’s diagram',detail:'A stone weight rests on the left pan while the other is empty. “The weight must remain after the keeper walks away.”'},
 {id:'eclipse_clue',f:4,x:3,y:2,kind:'clue',title:'Lantern keeper’s prayer',detail:'“The first light wakes the last; the middle must sleep.” An arc links the two outer braziers.'},
 {id:'ritual_clue',f:5,x:2,y:2,kind:'clue',title:'The oath inscription',detail:'“Remember those who were bound; release their souls, not their names.” The two seals were designed to honor and free the dead.'},
 {id:'flood_north',f:0,x:12,y:3,kind:'hazard',title:'Flooded channel',detail:'Black water tugs at your footing. Crossing unprepared costs a little health.',element:'water',control:'sluice'},
 {id:'flood_east',f:0,x:15,y:3,kind:'hazard',title:'Submerged passage',detail:'A strong current runs across the passage.',element:'water',control:'sluice'},
 {id:'sluice',f:0,x:12,y:2,kind:'puzzle',title:'Crypt sluice',detail:'Two valves control the flood, one engraved with waves and one with a shallow pool. A weathered inscription nearby may explain their order.',choices:['Upper valve, then lower','Lower valve, then upper','Both valves together'],answer:1,success:'The channels drain and a submerged passage opens.',reward:['oakward_charm',40],opens:[[14,7]]},
 {id:'sunken_cache',f:0,x:14,y:7,kind:'cache',title:'Submerged treasure',detail:'A sealed coffer rests in the newly drained passage.',require:['sluice'],reward:['wayfarer_blade',65]},
 {id:'heat_north',f:1,x:12,y:3,kind:'hazard',title:'Scorching vent',detail:'The furnace siphons mana from every living hero who crosses it.',element:'fire',control:'furnace'},
 {id:'heat_east',f:1,x:15,y:5,kind:'hazard',title:'Ash vent',detail:'A shimmering shaft vents arcane heat.',element:'fire',control:'furnace'},
 {id:'furnace',f:1,x:16,y:5,kind:'puzzle',title:'Furnace regulator',detail:'A fuel valve and exhaust lever stand before you. The keeper’s warning is carved nearby; the wrong order fails to move the regulator.',choices:['Open exhaust, then close fuel','Close fuel, then open exhaust','Increase fuel pressure'],answer:1,success:'The vents cool and a side barrier slides away.',opens:[[16,7]],reward:['ashguard_mail',65]},
 {id:'ash_cache',f:1,x:16,y:7,kind:'cache',title:'Ashbound cache',detail:'A heatproof casket is lodged under the lifted barrier.',require:['furnace'],reward:['sable_stiletto',90]},
 {id:'mirror_a',f:2,x:17,y:4,kind:'portal',title:'Unstable mirror',detail:'The reflection shows a chamber that is not behind you. Walking into an unanchored mirror transports the party.',to:[12,9],control:'mirror_anchor'},
 {id:'mirror_b',f:2,x:12,y:9,kind:'portal',title:'Returning mirror',detail:'This mirror reflects the northern gallery. It leads back to its partner.',to:[17,4],control:'mirror_anchor'},
 {id:'mirror_anchor',f:2,x:16,y:4,kind:'puzzle',title:'Mirror anchor',detail:'Three engraved symbols—eye, moon, sun—must align in the correct order. The Watcher’s verse in the northern gallery may hold the answer.',choices:['Eye → moon → sun','Sun → eye → moon','Moon → sun → eye'],answer:0,success:'The mirrors stabilize. A seam appears in the southern wall.',reveal:['mirror_wall'],reward:['mp_potion',65]},
 {id:'mirror_wall',f:2,x:13,y:7,kind:'secret',title:'False mirror wall',detail:'The illusion ripples at your touch. Beneath it is a hidden route between chambers.',hidden:true,opens:[[13,7]],reward:['silver_tome',85]},
 {id:'mirror_trial',f:2,x:18,y:4,kind:'trial',title:'The Silver Echo',detail:'An independent reflection challenges explorers who anchored the mirrors. It is not the floor guardian.',require:['mirror_anchor'],foe:'silver_echo',reward:['frost_staff',130]},
 {id:'vault_trap',f:3,x:2,y:3,kind:'hazard',title:'Concealed pressure plate',detail:'A spring-loaded blade lies beneath a nearly invisible plate. Avoid or disarm it before stepping on it.',hidden:true,element:'trap'},
 {id:'vault_trap2',f:3,x:8,y:8,kind:'hazard',title:'Iron dart trap',detail:'Tiny holes in the wall align with a pressure plate.',hidden:true,element:'trap'},
 {id:'vault_plate',f:3,x:7,y:3,kind:'puzzle',title:'Counterweight mechanism',detail:'A balancing pan, a spare stone weight and a latch are linked by a chain. A diagram in the entrance chamber explains how the mechanism works.',choices:['Stand on the pan','Place the spare stone counterweight','Remove the counterweight'],answer:1,success:'A hidden alcove opens in the northwest chamber.',opens:[[6,5],[6,6]],reward:['moonstone_buckler',90]},
 {id:'vault_cache',f:3,x:6,y:6,kind:'cache',title:'Hidden iron alcove',detail:'An isolated vault pocket holds the old quartermaster’s reserve.',require:['vault_plate'],reward:['sentinel_plate',150]},
 {id:'eclipse_brazier',f:4,x:2,y:3,kind:'puzzle',title:'Eclipse brazier',detail:'Three braziers stand side by side. A nearby prayer tells which flames will dispel the eclipse.',choices:['Light first and last','Light all three','Light only the middle'],answer:0,success:'The braziers push back the darkness; nearby squares become visible again.',reward:['greater_tonic',60]},
 {id:'eclipse_shift',f:4,x:4,y:3,kind:'shift',title:'Shifting stone mechanism',detail:'Two optional passages connect the northern chambers. Select one opening; the other closes. The original route remains intact.',routes:[[[6,2]],[[6,4]]],require:['eclipse_brazier']},
 {id:'eclipse_cache',f:4,x:7,y:2,kind:'cache',title:'Moonlit cache',detail:'The shifting mechanism exposes a hidden compartment in the northern room.',require:['eclipse_shift'],reward:['astral_locket',150]},
 {id:'ritual_moon',f:5,x:3,y:2,kind:'puzzle',title:'Seal of remembrance',detail:'The glowing rune demands that you choose how to honor the witnesses of an ancient oath. The oath inscription near the entrance explains the ritual.',choices:['Claim their power','Remember the bound','Erase their names'],answer:1,success:'The first seal dims. The ritual chamber listens.'},
 {id:'ritual_sun',f:5,x:9,y:2,kind:'puzzle',title:'Seal of release',detail:'A spectral chain winds around the final rune. The oath inscription explains the fate intended for the bound souls.',choices:['Bind the souls again','Demand tribute','Release the souls'],answer:2,success:'The second seal dims. A side passage and ritual chamber awaken.',opens:[[6,2]]},
 {id:'ritual_trial',f:5,x:16,y:3,kind:'trial',title:'The Oathbound Custodian',detail:'An ancient custodian guards the optional ritual chamber. Defeating it does not replace Malakor’s trial.',require:['ritual_moon','ritual_sun'],foe:'oath_custodian',reward:['starfall_staff',270]}
];
EXPLORATION_SITES.push(
 {id:'archive_clue',f:6,x:4,y:2,kind:'clue',title:'Archive tide chart',detail:'The inscription reads: “Let the archive drink, let the sea sleep.”'},
 {id:'tide_channel',f:6,x:3,y:9,kind:'hazard',title:'Rising current',detail:'Cold water drains vitality until the tide gate is turned.',element:'water',control:'tide_gate'},
 {id:'tide_gate',f:6,x:10,y:2,kind:'puzzle',title:'Archive tide gate',detail:'The tide gate controls the flooded channel and opens the east shortcut.',choices:['Turn toward sea','Turn toward archive','Leave both open'],answer:1,success:'The current recedes; an archive passage opens.',opens:[[13,10],[14,10]],reward:['mp_potion',100]},
 {id:'prism_clue',f:7,x:4,y:2,kind:'clue',title:'Prism inscription',detail:'Blue light precedes violet. The tide must first be turned in the Archive of Lost Names.'},
 {id:'rift_hazard',f:7,x:10,y:8,kind:'hazard',title:'Arcane fracture',detail:'A prismatic fracture drains mana until the prism is aligned.',element:'fire',control:'deep_choice'},
 {id:'deep_choice',f:7,x:9,y:10,kind:'puzzle',title:'The Memory Prism',require:['tide_gate'],detail:'The restored tide gate activates the prism. Align its shards according to the inscription.',choices:['Violet then blue','Blue then violet','Shatter both shards'],answer:1,success:'The hidden memory is released; Dawnkeeper may be claimed at the Blacksmith.',opens:[[13,10],[14,10]],reward:['rune_dust',150]}
);
const EXPLORATION_COLORS={clue:'#cbd5e1',hazard:'#fb923c',puzzle:'#67e8f9',portal:'#c084fc',secret:'#a3e635',cache:'#facc15',trial:'#fb7185',shift:'#c4b5fd'};
function newExplorationState(){return {seen:{},done:{},shift:{},notes:{}};}
function normalizeExploration(s){
 const old=s.exploration||{},fresh=newExplorationState();
 for(const key of Object.keys(fresh))if(old[key]&&typeof old[key]==='object'&&!Array.isArray(old[key]))fresh[key]={...old[key]};
 // Accept only authored state and bounded text annotations from imported saves.
 const ids=new Set(EXPLORATION_SITES.map(q=>q.id));
 for(const key of ['seen','done'])for(const id of Object.keys(fresh[key]))if(!ids.has(id)||fresh[key][id]!==true)delete fresh[key][id];
 for(const id of Object.keys(fresh.shift))if(id!=='eclipse_shift'||![0,1].includes(fresh.shift[id]))delete fresh.shift[id];
 for(const key of Object.keys(fresh.notes))if(!/^[0-7]:(?:[0-9]|1[0-9]),(?:[0-9]|1[0-9])$/.test(key)||typeof fresh.notes[key]!=='string')delete fresh.notes[key];else fresh.notes[key]=fresh.notes[key].slice(0,120);
 s.exploration=fresh;
}
function explorationDone(id,s=state){return !!s?.exploration?.done[id];}
function explorationReady(site,s=state){return (site.require||[]).every(id=>explorationDone(id,s));}
function explorationActive(site,s=state){return explorationReady(site,s)&&(!explorationDone(site.id,s)||site.kind==='shift'||site.kind==='portal'||site.kind==='clue')&&!(site.kind==='hazard'&&site.control&&explorationDone(site.control,s));}
function explorationAt(f,x,y){return EXPLORATION_SITES.find(q=>q.f===f&&q.x===x&&q.y===y)||null;}
function explorationKnown(site,s=state){return !!s?.exploration?.seen[site.id]||explorationDone(site.id,s);}
function explorationMarker(site,s=state){return !!site&&explorationReady(site,s)&&(!site.hidden||explorationKnown(site,s))&&(explorationActive(site,s)||explorationDone(site.id,s));}
function explorationReveal(site,s=state){if(!site||!explorationReady(site,s)||explorationKnown(site,s))return false;s.exploration.seen[site.id]=true;s.explored[site.f][site.y][site.x]=true;return true;}
function applyExplorationLayout(s=state){
 for(const q of EXPLORATION_SITES){
  if(explorationDone(q.id,s))for(const [x,y] of q.opens||[])FLOORS[q.f].grid[y][x]=0;
  if(q.kind==='shift')q.routes.forEach((route,i)=>route.forEach(([x,y])=>{FLOORS[q.f].grid[y][x]=s.exploration.shift[q.id]===i?0:BASE_DUNGEON_GRIDS[q.f][y][x];}));
 }
}
function eclipseDark(){return state.floor===4&&!explorationDone('eclipse_brazier');}
function livingRogue(){return state.party.find(scoutHero);}
function observeExploration(){
 const lantern=activeTrait('reveal'),pathfinder=state.party.some(h=>h.hp>0&&h.tree?.r_pathfinder)||partyPerk41('scout'),radius=lantern||pathfinder?2:eclipseDark()?0:1;
 for(const q of EXPLORATION_SITES){
  if(q.f!==state.floor||Math.max(Math.abs(q.x-state.x),Math.abs(q.y-state.y))>radius||!explorationActive(q))continue;
  if(!q.hidden||livingRogue()||lantern||pathfinder||q.x===state.x&&q.y===state.y){
   if(explorationReveal(q)&&q.hidden)showMessage((lantern?'Lantern of Truth':livingRogue()?.name||'The party')+' notices '+q.title.toLowerCase()+' — inspect with SPACE.',3000);
  }
 }
}
function explorationTarget(){
 const here=explorationAt(state.floor,state.x,state.y);
 if(here&&explorationActive(here))return here;
 const f=getFrontTile(),site=explorationAt(state.floor,f.x,f.y);
 if(site&&explorationActive(site)&&['secret','hazard'].includes(site.kind)&&(explorationKnown(site)||site.kind==='secret'))return site;
 return null;
}
function explorationDamage(site,minor=false){
 // Environmental damage cannot kill a conscious hero. Traps and vents are single-use
 // incidents; avoid them or disable them before crossing to preserve resources.
 const scale={story:.6,adventurer:1,veteran:1.3}[state.difficulty]||1;
 const lines=[];
 for(const h of state.party.filter(h=>h.hp>0)){
  const st=getHeroStats(h),mana=site.element==='fire';const amount=Math.max(1,Math.round((mana?3+site.f:Math.max(3,st.maxHp*.10))*scale*(minor?.5:1)));
  const loss=Math.min(mana?h.mp:Math.max(0,h.hp-1),amount);
  if(mana)h.mp-=loss;else h.hp-=loss;
  if(loss){lines.push(h.name+' −'+loss+(mana?' MP':' HP'));targetEffect('hero',h,'−'+loss+(mana?' MP':' HP'),mana?'mana':'damage');}
 }
 if(lines.length){playSfx('hit');logJourney(site.title+': '+lines.join(' · '));}
 return lines.join(' · ')||'The party escapes harm.';
}
function explorationFeedback(message){
 const el=document.getElementById('exploration-feedback');if(el){el.textContent=message;el.classList.remove('hidden');}
}
const CACHE_SCROLLS={sunken_cache:'scroll_return',ash_cache:'scroll_shadowstep',vault_cache:'sealed_scroll',eclipse_cache:'scroll_meteor'};
function explorationReward(site){
 if(!site.reward)return '';
 const [item,gold]=site.reward;awardLoot(item);state.gold+=gold;
 const scroll=CACHE_SCROLLS[site.id];if(scroll)awardLoot(scroll);
 return ITEMS[item].name+(scroll?' · '+ITEMS[scroll].name:'')+' +'+gold+'G';
}
function finishExploration(site,message){
 if(explorationDone(site.id))return false;
 explorationReveal(site);state.exploration.done[site.id]=true;state.stats.discoveries++;
 for(const id of site.reveal||[]){explorationReveal(EXPLORATION_SITES.find(q=>q.id===id));}
 applyExplorationLayout();markExplored();
 const reward=explorationReward(site),text=message+(reward?' · '+reward:'');
 logJourney(site.title+' — '+text);closeModal();playSfx('chest');updateHUD();saveGame(false);
 const xp=25+site.f*12,leveled=gainExperience(xp);saveGame(false);updateHUD();
 showMessage(text+' · +'+xp+' XP',4200);
 const summary=site.reward?treasureRewardHTML({gold:site.reward[1],items:[{id:site.reward[0],qty:1,bonus:false},...(CACHE_SCROLLS[site.id]?[{id:CACHE_SCROLLS[site.id],qty:1,bonus:true}]:[])]},xp):'';
 if(leveled.length)showLevelUpModal(leveled,summary);
 else if(summary){document.getElementById('modal-overlay').classList.remove('hidden');document.getElementById('modal-title').textContent=site.title;document.getElementById('modal-body').innerHTML=`<p class="text-sm text-teal-200 mb-3">${message}</p>${summary}<button onclick="closeModal()" class="gold-btn mt-3 px-4 py-2 rounded">Continue</button>`;}
 return true;
}
function mirrorTravel(site){
 const [x,y]=site.to;if(FLOORS[state.floor].grid[y]?.[x]!==0)return false;
 closeModal();state.x=x;state.y=y;camX=x+.5;camY=y+.5;markExplored();playSfx('spell');logJourney(site.title+' — transported to ('+x+', '+y+').');updateHUD();saveGame(false);showMessage('The mirror transports the party to ('+x+', '+y+').',3200);return true;
}
function explorationOnStep(){
 const site=explorationAt(state.floor,state.x,state.y);
 if(!site||!explorationActive(site))return false;
 explorationReveal(site);
 if(site.kind==='portal'&&!explorationDone(site.control)){mirrorTravel(site);return true;}
 if(site.kind==='hazard'){
  const damage=explorationDamage(site);
  state.exploration.done[site.id]=true;state.stats.discoveries++;updateHUD();saveGame(false);showMessage(site.title+' triggers! '+damage,3500);return true;
 }
 showMessage(site.title+' — investigate with SPACE.',2500);return true;
}
function explorationButton(label,action,sub=''){return `<button onclick="${action}" class="nav-btn p-3 rounded-lg text-left"><b class="text-amber-100">${label}</b>${sub?'<span class="block text-xs text-zinc-400 mt-1">'+sub+'</span>':''}</button>`;}
function explorationSpell(site){
 const spell=site.element==='fire'?'frostbolt':null;
 return spell?state.party.find(h=>h.hp>0&&h.skills.includes(spell)&&h.mp>=SKILLS[spell].mp):null;
}
function openExplorationSite(site,keepVault=false){
 if(!canExplore()||!site||explorationTarget()?.id!==site.id)return false;
 explorationReveal(site);saveGame(false);document.getElementById('modal-overlay').classList.remove('hidden');document.getElementById('modal-title').textContent=site.title;
 const related=EXPLORATION_SITES.find(q=>q.f===site.f&&q.kind==='clue'&&!q.landmark&&explorationDone(q.id));
 const action=(label,choice,sub)=>explorationButton(label,`chooseExploration('${site.id}','${choice}')`,sub);
 let controls='';
 if(site.kind==='clue')controls=action(explorationDone(site.id)?'Read again':'Record inscription','read','Save this clue in Exploration & Map Notes.');
 if(site.vault){if(!keepVault||!vaultRecord(site))vaultSelection={ref:state,id:site.id,sequence:[]};controls=vaultControlsHTML(site);}
 else if(site.kind==='puzzle')controls=site.choices.map((c,i)=>action(c,i)).join('');
 if(site.kind==='hazard'){
  if(site.element==='trap'){
   const disarmer=livingRogue()||state.party.find(h=>h.hp>0&&h.skills.includes('disarm'));
   if(disarmer)controls+=action('Disarm the trap','disarm',escapeSaveText(disarmer.name)+' can safely disable it.');
   controls+=action('Jam the mechanism','jam','Uses 10 gold worth of coins as wedges.');
  }else if(site.element==='fire'&&explorationSpell(site))controls+=action('Cool the vent with Frostbolt','spell','Costs '+SKILLS.frostbolt.mp+' MP.');
  controls+=action('Test and neutralize carefully','careful','Reduced environmental damage; disables this one-time hazard.');
 }
 if(site.kind==='portal')controls=action('Travel through mirror','travel','Transport to its paired gallery.');
 if(site.kind==='secret')controls=action('Push through the illusion','open','Reveal the hidden passage.');
 if(site.kind==='cache')controls=action('Recover the cache','open');
 if(site.kind==='trial')controls=action(site.foes?'Challenge chamber guardians':'Challenge '+MONSTERS[site.foe].name,'fight','Optional special battle. No retreat once started. Reward: '+itemNameWithRarity(ITEMS[site.reward[0]])+'.');
 if(site.kind==='shift')controls=site.routes.map((_,i)=>action((i===0?'Open northern passage':'Open southern passage')+(state.exploration.shift[site.id]===i?' (active)':''),'shift'+i)).join('');
 document.getElementById('modal-body').innerHTML=`<div class="flex flex-col gap-3 max-w-xl mx-auto"><div class="glass-panel rounded-xl border border-teal-400/30 p-4"><p class="text-sm leading-relaxed text-zinc-200">${site.detail}</p>${site.kind==='puzzle'&&!site.vault&&related?`<p class="text-xs text-teal-200 mt-3">Recorded clue: ${related.detail}</p>`:''}</div><p id="exploration-feedback" role="status" class="hidden text-sm text-amber-300"></p>${controls}<button onclick="closeModal()" class="nav-btn py-2 rounded-lg">Leave for now</button></div>`;
 return true;
}
function chooseExploration(id,choice){
 const site=EXPLORATION_SITES.find(q=>q.id===id);
 if(!state||battle||!site||!questCanAct()||!document.getElementById('town-screen').classList.contains('hidden')||document.getElementById('modal-overlay').classList.contains('hidden')||explorationTarget()?.id!==id||!explorationActive(site))return false;
 if(site.kind==='clue'&&choice==='read'){if(!explorationDone(id)){state.exploration.done[id]=true;state.stats.discoveries++;logJourney(site.title+': '+site.detail);saveGame(false);}closeModal();updateHUD();showMessage('Inscription recorded in Exploration & Map Notes.',2600);return true;}
 if(site.kind==='puzzle'){
  if(site.vault)return false; // vaults have their own validated sequence dispatcher
  if(!/^\d$/.test(choice)||!site.choices[Number(choice)])return false;
  if(Number(choice)!==site.answer){explorationFeedback('Nothing moves. Read the inscription and try again.');return false;}
  return finishExploration(site,site.success);
 }
 if(site.kind==='hazard'){
  if(choice==='disarm'&&site.element==='trap'&&(livingRogue()||state.party.some(h=>h.hp>0&&h.skills.includes('disarm'))))return finishExploration(site,'Trap safely disarmed.');
  if(choice==='jam'&&site.element==='trap'&&state.gold>=10){state.gold-=10;return finishExploration(site,'Mechanism jammed.');}
  if(choice==='spell'&&site.element==='fire'){const h=explorationSpell(site);if(!h)return false;h.mp-=SKILLS.frostbolt.mp;return finishExploration(site,'Frostbolt cools the vent.');}
  if(choice==='careful'){const loss=explorationDamage(site,true);return finishExploration(site,'Cautious crossing: '+loss);}
  explorationFeedback('Not enough resources to perform that action.');return false;
 }
 if(choice==='travel'&&site.kind==='portal')return mirrorTravel(site);
 if(choice==='open'&&['secret','cache'].includes(site.kind))return finishExploration(site,site.kind==='secret'?'The hidden passage opens.':'Treasure recovered.');
 if(choice==='fight'&&site.kind==='trial'){closeModal();startBattle(site.foes||[site.foe],true,null,null,false,null,null,site.id);return true;}
 if(site.kind==='shift'&&['shift0','shift1'].includes(choice)){
  const n=Number(choice.slice(-1)),first=!explorationDone(id);state.exploration.shift[id]=n;state.exploration.done[id]=true;applyExplorationLayout();markExplored();logJourney(site.title+' — '+(n===0?'Northern':'Southern')+' passage opened.');closeModal();playSfx('door');updateHUD();saveGame(false);showMessage('The '+(n===0?'northern':'southern')+' passage opens; the other closes.',3000);if(first){state.stats.discoveries++;awardExpeditionXP(45,'Shifting passage discovered');saveGame(false);}return true;
 }
 return false;
}
function finishExplorationTrial(id){
 const site=EXPLORATION_SITES.find(q=>q.id===id&&q.kind==='trial');
 if(!site||explorationDone(id))return '';
 state.exploration.done[id]=true;state.stats.discoveries++;const reward=explorationReward(site);logJourney(site.title+' defeated — '+reward);return reward;
}
function openExplorationJournal(){
 if(!questCanAct())return;
 document.getElementById('modal-overlay').classList.remove('hidden');document.getElementById('modal-title').textContent='Exploration & Map Notes';
 const records=EXPLORATION_SITES.filter(q=>explorationKnown(q)).map(q=>`<div class="rounded border border-white/10 p-2"><b class="text-amber-100">${q.title}</b><span class="text-xs text-zinc-400"> · ${FLOORS[q.f].code} (${q.x},${q.y}) · ${explorationDone(q.id)?'Resolved':q.kind==='hazard'&&!explorationActive(q)?'Disabled':'Discovered'}</span><p class="text-xs text-zinc-300">${q.detail}</p></div>`).join('');
 const notes=Object.entries(state.exploration.notes).map(([k,v])=>`<div class="rounded border border-white/10 p-2 flex justify-between gap-2"><div><b class="text-amber-100">${FLOORS[Number(k[0])].code} (${k.slice(2)})</b><p class="text-xs text-zinc-300 break-words">${escapeSaveText(v)}</p></div><button onclick="deleteExplorationNote('${k}')" class="nav-btn px-2 rounded text-xs">Remove</button></div>`).join('');
 const here=state.floor+':'+state.x+','+state.y,editable=document.getElementById('town-screen').classList.contains('hidden');
 document.getElementById('modal-body').innerHTML=`<div class="flex flex-col gap-3"><div class="list-pinned flex flex-wrap gap-2"><button onclick="openQuestJournal()" class="nav-btn p-2 rounded text-xs">Quest journal</button> <button onclick="openBestiary()" class="nav-btn p-2 rounded text-xs">Bestiary</button><button onclick="openModal('map')" class="nav-btn p-2 rounded text-xs">View map</button></div><div class="glass-panel rounded-lg p-3"><b class="font-display text-teal-200">${FLOOR_EXPLORATION[state.floor].name}</b><p class="text-xs text-zinc-300 mt-1">${FLOOR_EXPLORATION[state.floor].hint}</p></div>${vaultProgressHTML()}${editable?`<form onsubmit="saveExplorationNote();return false" class="glass-panel rounded-lg p-3 flex flex-col gap-2"><label for="explore-note" class="text-amber-200 text-xs">Note at current square (${state.x},${state.y})</label><input id="explore-note" maxlength="120" value="${escapeSaveText(state.exploration.notes[here]||'')}" placeholder="e.g. Search this wall later" class="bg-black border border-amber-500/30 rounded p-2 text-sm text-zinc-100"><button type="submit" class="gold-btn py-2 rounded">Save map note</button></form>`:''}<h4 class="font-display text-amber-200">Map notes</h4>${notes||'<p class="text-xs text-zinc-400">No personal notes yet.</p>'}<h4 class="font-display text-amber-200">Discoveries</h4>${records||'<p class="text-xs text-zinc-400">Investigate dungeon features to record them here.</p>'}</div>`;
}
function saveExplorationNote(value){
 if(!questCanAct()||!document.getElementById('town-screen').classList.contains('hidden'))return false;
 const input=document.getElementById('explore-note'),v=String(value??input?.value??'').trim().slice(0,120),key=state.floor+':'+state.x+','+state.y;
 if(v)state.exploration.notes[key]=v;else delete state.exploration.notes[key];saveGame(false);updateHUD();openExplorationJournal();return true;
}
function deleteExplorationNote(key){if(!questCanAct()||!Object.hasOwn(state.exploration.notes,key))return false;delete state.exploration.notes[key];saveGame(false);updateHUD();openExplorationJournal();return true;}

// v2.4: expedition-local pressure history and finite recovery.
function normalizeBuilds(s){
 s.builds={claimed:{...(s.builds?.claimed||{})}};
 for(const h of [...s.party,...(s.town?.reserve||[])]){h.gearPins={...(h.gearPins||{})};h.trainedSkills={...(h.trainedSkills||{})};h.respecs=Math.max(0,Math.floor(Number(h.respecs)||0));normalizeTree41(h);}
}
function resetTraining(i){
 const h=state.party[i];if(!h||!inQuestTown()||battle||h.respecs>=2||state.gold<90)return false;
 const defs=treeDefinitions(h),refundable=defs.filter(n=>h.tree?.[n.id]>0&&(renovatedTree41(h)||n.type==='passive'||h.trainedSkills?.[n.skillId]));
 if(!refundable.length||!window.confirm(renovatedTree41(h)?'Refund all learned talents and evolutions for 90G? Separately learned spells, promotion and legacy techniques stay.':'Refund trained passive skill levels and newly trained techniques for 90G? Learned spells, promotion and legacy techniques stay.'))return false;
 state.gold-=90;h.respecs=(h.respecs||0)+1;
 for(const n of refundable){h.sp+=h.tree[n.id];delete h.tree[n.id];if(n.type==='skill'&&h.trainedSkills?.[n.skillId]){h.skills=h.skills.filter(x=>x!==n.skillId);delete h.trainedSkills[n.skillId];}}
 const st=getHeroStats(h);h.hp=Math.min(h.hp,st.maxHp);h.mp=Math.min(h.mp,st.maxMp);saveGame(false);openModal('party');return true;
}
function toggleGearPin(i,slot){
 if(battle||!GEAR_SLOTS.includes(slot)||!state.party[i])return false;
 const h=state.party[i];h.gearPins ||= {};h.gearPins[slot]=!h.gearPins[slot];saveGame(false);openModal('inventory');return true;
}
let packCategory='all',packRarity='all',packSort='original';
function filteredPack(){
 const list=state.inventory.filter(e=>(packCategory==='all'||ITEMS[e.id]?.type===packCategory)&&(packRarity==='all'||ITEMS[e.id]?.rarity===packRarity));
 return packSort==='name'?list.sort((a,b)=>ITEMS[a.id]?.name.localeCompare(ITEMS[b.id]?.name)):packSort==='rarity'?list.sort((a,b)=>Object.keys(RARITY_LABELS).indexOf(ITEMS[b.id]?.rarity)-Object.keys(RARITY_LABELS).indexOf(ITEMS[a.id]?.rarity)):list;
}
function setPackFilter(k,v){if(k==='category')packCategory=v;if(k==='rarity')packRarity=v;if(k==='sort')packSort=v;openModal('inventory');}
function packFilters(){
 const sel=(k,v,opts)=>'<label class="text-xs text-zinc-300">'+k+' <select aria-label="Pack '+k+'" class="nav-btn rounded p-1" onchange="setPackFilter(\''+k+'\',this.value)">'+opts.map(([id,label])=>'<option value="'+id+'" '+(id===v?'selected':'')+'>'+label+'</option>').join('')+'</select></label>';
 return '<div class="flex flex-wrap gap-2 shrink-0">'+sel('category',packCategory,[['all','All types'],...GEAR_SLOTS.map(x=>[x,x[0].toUpperCase()+x.slice(1)]),['consumable','Consumables'],['scroll','Scrolls'],['key','Keys'],['material','Materials']])+sel('rarity',packRarity,[['all','All rarities'],...Object.entries(RARITY_LABELS)])+sel('sort',packSort,[['original','Acquired'],['name','Name'],['rarity','Rarity']])+'</div>';
}
const LEGENDARY_SOURCES=[{id:'mirror_codex',site:'mirror_trial'},{id:'oath_cuirass',site:'ritual_trial'},{id:'oath_seal',site:'ritual_sun'},{id:'dawnblade',site:'deep_choice'}];
function claimLegend(id){
 const source=LEGENDARY_SOURCES.find(x=>x.id===id);if(!townAction('forge')||!source||state.builds.claimed[id]||!explorationDone(source.site))return false;
 state.builds.claimed[id]=true;awardLoot(id);completeTownAction('forge','Claimed '+ITEMS[id].name+' (Legendary).');return true;
}
function salvageGear(id){
 const it=ITEMS[id];if(!townAction('forge')||!it||!GEAR_SLOTS.includes(it.type)||!['common','uncommon','rare'].includes(it.rarity)||it.trait||it.set||HERITAGE_RECIPES.some(r=>r.id===(it.baseId||it.id))||!qtyItem(id)||!window.confirm('Salvage one '+it.name+' for Rune Dust?'))return false;
 removeItemFromInventory(id);addItemToInventory('rune_dust',it.rarity==='rare'?2:1);completeTownAction('forge','Salvaged '+it.name+'.');return true;
}
function craftGuard(){
 if(!townAction('forge')||qtyItem('rune_dust')<3||state.gold<90)return false;
 removeItemFromInventory('rune_dust',3);state.gold-=90;addItemToInventory('tempered_guard');completeTownAction('forge','Forged Tempered Guard.');return true;
}
function forgeExpansionHTML(){
 return '<section class="glass-panel rounded-xl p-4 flex flex-col gap-2 mt-3"><h3 class="text-amber-200 font-display">Masterwork forging</h3><button class="nav-btn p-2 rounded" onclick="craftGuard()" '+(qtyItem('rune_dust')<3||state.gold<90?'disabled':'')+'>Craft Tempered Guard · 3 Rune Dust + 90G</button><p class="text-xs">Salvage unneeded ordinary gear from the shared pack only; unique relics and epic/legendary gear are protected.</p>'+state.inventory.filter(e=>{const it=ITEMS[e.id];return it&&GEAR_SLOTS.includes(it.type)&&['common','uncommon','rare'].includes(it.rarity)&&!it.trait&&!it.set&& !HERITAGE_RECIPES.some(r=>r.id===(it.baseId||it.id));}).map(e=>'<button class="nav-btn p-2 rounded text-left" onclick="salvageGear(\''+e.id+'\')">'+ITEMS[e.id].name+' ×'+e.qty+itemLabelsHTML(ITEMS[e.id])+' · Salvage</button>').join('')+'<h3 class="text-amber-200 font-display">Legendary discoveries</h3>'+LEGENDARY_SOURCES.filter(x=>explorationDone(x.site)).map(x=>'<button class="nav-btn p-2 rounded text-left" onclick="claimLegend(\''+x.id+'\')" '+(state.builds.claimed[x.id]?'disabled':'')+'>'+ITEMS[x.id].name+itemRarityHTML(ITEMS[x.id])+' · '+(state.builds.claimed[x.id]?'Claimed':'Claim once')+'</button>').join('')+'</section>';
}
// v2.7: challenges are separate from campaign battles and pay only once.
const CHALLENGE_ROOMS=[
 {id:'watch',name:'The Last Watch',floor:5,foes:['iron_revenant','necromancer','hollow_drake'],modifier:'elite',detail:'An elite protector leads a late-game hunting party.',gold:180,loot:'greater_tonic'},
 {id:'undertow',name:'The Undertow',floor:6,foes:['salt_husk','tide_witch','rift_scribe'],modifier:'warded',detail:'Enemies begin with a magical ward. Physical attacks and interrupts are effective.',gold:240,loot:'tempered_guard'},
 {id:'prism',name:'The Prismatic Gauntlet',floor:7,foes:['crystal_hound','rift_scribe','salt_husk','tide_witch'],modifier:'attrition',detail:'No combat consumables; spend MP wisely and protect the rear line.',gold:320,loot:'rune_dust'}
];
function normalizeReplay(s){
 const raw=s.replay||{},challenges={};
 for(const def of CHALLENGE_ROOMS){const c=raw.challenges?.[def.id];if(c)challenges[def.id]={attempts:Math.max(0,Math.floor(Number(c.attempts)||0)),wins:Math.max(0,Math.floor(Number(c.wins)||0)),claimed:!!c.claimed};}
 s.replay={cycle:Math.max(0,Math.floor(Number(raw.cycle)||0)),seed:Number.isInteger(raw.seed)?raw.seed:s.treasureSeed,encounterIndex:Math.max(0,Math.floor(Number(raw.encounterIndex)||0)),challenges};
}
function challengeAvailable(def){return state.bossDefeated&&(def.floor===5||state.defeatedGuardians[def.floor]);}
function challengeRecord(id){return state.replay.challenges[id] ||= {attempts:0,wins:0,claimed:false};}
function challengeHTML(){
 if(!state.bossDefeated)return '';
 return '<section class="glass-panel rounded-xl p-4 mt-3 flex flex-col gap-2"><h3 class="font-display text-amber-200 text-lg">Oakhaven expedition challenges</h3><p class="text-sm text-zinc-300">No free healing between challenges. First victory grants the listed reward; repeats grant no loot, gold or XP. You can retreat, but a fallen party must restore a save.</p>'+CHALLENGE_ROOMS.map(d=>{const c=state.replay.challenges[d.id];return '<div class="bg-black/40 rounded p-3 border border-white/10"><b>'+d.name+'</b><p class="text-xs text-zinc-300">'+d.detail+'</p><p class="text-xs text-amber-200">'+(c?.claimed?'Reward claimed':d.gold+'G · '+itemNameWithRarity(ITEMS[d.loot]))+' · '+(c?.wins||0)+' clears</p><button class="gold-btn rounded px-3 py-2 mt-2" onclick="startChallenge(\''+d.id+'\')" '+(challengeAvailable(d)?'':'disabled')+'>'+(challengeAvailable(d)?'Enter challenge':'Defeat '+FLOORS[d.floor].guardian.replaceAll('_',' ')+' first')+'</button></div>';}).join('')+'</section>';
}
function startChallenge(id){
 const d=CHALLENGE_ROOMS.find(x=>x.id===id);if(!d||!townAction('guild')||!challengeAvailable(d)||!state.party.some(h=>h.hp>0)||!window.confirm('Enter '+d.name+' with the party’s current HP and MP?'))return false;
 challengeRecord(id).attempts++;saveGame(false);closeModal();document.getElementById('town-screen').classList.add('hidden');
 startBattle(d.foes,false,null,null,false,null,null,null,d);return true;
}
function finishChallenge(result){
 const d=battle.challenge,record=challengeRecord(d.id);recordExpeditionBattle(result==='win'?'win':result==='escape'?'escape':'loss',result==='win'&&!record.claimed?d.gold:0);
 let message=d.name+' — '+(result==='win'?'Victory':result==='escape'?'Retreated':'Party fallen');
 if(result==='win'){record.wins++;if(!record.claimed){record.claimed=true;state.gold+=d.gold;awardLoot(d.loot);message+=' · First-clear reward: '+d.gold+'G, '+itemNameWithRarity(ITEMS[d.loot]);}}
 document.getElementById('battle-overlay').classList.add('hidden');battle=null;settleDungeonCamera();logJourney(message);
 if(result==='loss'){showEndScreen(false);return;}
 battleEndGuardUntil=Date.now()+500;
 openTownHub('guild');showMessage(message,4200);
}
function campaignAchievements(){
 return [
 ['Oath Broken',state.bossDefeated],['Beyond the Oath',state.defeatedGuardians[6]],['Memory Freed',state.defeatedGuardians[7]],
 ['Merciful Company',state.living.resolved['fixed:copper_return']==='Supplies shared'],
 ['Archivist',explorationDone('deep_choice')],['Relic Hunter',Object.values(state.builds.claimed).filter(Boolean).length>=3],
 ['Champion',CHALLENGE_ROOMS.every(c=>state.replay.challenges[c.id]?.claimed)],['Truth Seeker',questTruth()>=3],
 ['Veteran Campaign',state.bossDefeated&&state.difficulty==='veteran'],['Second Expedition',state.replay.cycle>0],['The Fallen Crown',!!questOutcome('crown_reckoning')]
 ];
}
function normalizeHighlights(s){
 const raw=s.highlights||{},out={};
 for(const k of ['item','spell','hit','heal','mana']){const r=raw[k];if(!r||!Number.isFinite(r.score)||r.score<0||typeof r.label!=='string')continue;
  if(k==='item'&&!ITEMS[r.id]||k==='spell'&&!SKILLS[r.id])continue;
  out[k]={score:r.score,label:r.label.slice(0,180),id:typeof r.id==='string'?r.id:'',detail:typeof r.detail==='string'?r.detail.slice(0,180):''};
 }s.highlights=out;
}
function trackHighlight(k,score,label,id='',detail=''){
 if(!state||!Number.isFinite(score)||score<=0)return;state.highlights ||= {};
 if(!state.highlights[k]||score>state.highlights[k].score)state.highlights[k]={score,label,id,detail};
}
function trackFoundItem(id){
 const it=ITEMS[id];if(!it||it.type==='key'||id==='sealed_scroll'||id.startsWith('sealed_'))return;
 const rarity=Object.keys(RARITY_LABELS).indexOf(it.rarity)+1;trackHighlight('item',rarity*100000+getItemPrice(id),it.name,id,RARITY_LABELS[it.rarity]+' · '+getItemPrice(id)+'G base value');
}
function trackLearnedSpell(h,id){
 const sk=SKILLS[id];if(!sk||!(sk.stat==='mag'||sk.field||spellcaster(h)))return;
 const tier=SPELL_TIERS.find(t=>(t[h.role]||[]).includes(id))?.level||Object.values(ITEMS).find(it=>it.learn===id)?.minLevel||3;
 trackHighlight('spell',tier*100+sk.mp,sk.name,id,h.name+' · Level '+tier+' requirement · '+sk.mp+' MP');
}
function trackRecovery(h,oldHp,oldMp,source){if(h.hp>oldHp)trackHighlight('heal',h.hp-oldHp,(h.hp-oldHp)+' HP restored','',''+source+' · '+h.name);if(h.mp>oldMp)trackHighlight('mana',h.mp-oldMp,(h.mp-oldMp)+' MP restored','',source+' · '+h.name);}
function campaignHighlightsHTML(){
 return '<section class="rounded-lg border border-amber-500/35 p-3 bg-black/30"><h4 class="font-display text-amber-200">Campaign bests</h4><p class="text-xs text-zinc-400 mt-1">Loot ranks by rarity then base value; spells by required level then MP. Hit is full calculated damage to one target. Recovery is effective HP/MP restored to one ally by spells or items, not wasted healing. Records start with this update.</p><div class="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">'+[['item','Best item found'],['spell','Best spell learned'],['hit','Best hit'],['heal','Best healing'],['mana','Best mana recovery']].map(([key,label])=>{const r=state.highlights?.[key];return '<div class="rounded p-2 bg-black/50"><div class="text-xs text-zinc-400">'+label+'</div><b class="text-amber-100">'+(r?escapeSaveText(r.label):'Not recorded yet')+'</b>'+(r?'<p class="text-xs text-zinc-300">'+escapeSaveText(r.detail)+'</p>':'')+'</div>';}).join('')+'</div></section>';
}
function campaignReviewHTML(){
 const records=Object.values(state.expedition.floors),rounds=records.reduce((n,r)=>n+r.rounds,0);
 return '<section class="glass-panel rounded-xl p-4 flex flex-col gap-3"><div class="grid grid-cols-2 sm:grid-cols-3 gap-2 text-sm">'+[['Campaign',CAMPAIGNS[campaignId()].name],['Difficulty',difficulty().label],['Steps',state.stats.steps],['Victories',state.stats.wins],['Retreats',state.stats.escapes],['Discoveries',state.stats.discoveries],['Guardians',Object.values(state.defeatedGuardians).filter(Boolean).length+'/'+(campaignId()==='archive'?2:8)],['Rounds since v2.4',rounds],['Cycle',state.replay.cycle?'New Game+ '+state.replay.cycle:'Original'],['Quest outcomes',QUESTS.filter(q=>questInCampaign(q)&&questOutcome(q.id)).length+'/'+QUESTS.filter(q=>questInCampaign(q)).length],['Living stories',STORY_LIST.filter(a=>storyOutcome(a.id)).length+'/'+STORY_LIST.length],['Hidden chambers',VAULT_DEFS.filter(d=>explorationDone('vault37_'+d.id+'_cache')).length+'/'+(campaignId()==='archive'?2:8)]].map(([k,v])=>'<div class="bg-black/40 rounded p-2"><span class="text-zinc-400 text-xs block">'+k+'</span><b class="text-amber-100">'+v+'</b></div>').join('')+'</div>'+campaignHighlightsHTML()+'<h4 class="font-display text-amber-200">Party builds</h4>'+state.party.map(h=>'<div class="rounded bg-black/40 p-2 text-sm"><b>'+escapeSaveText(h.name)+'</b> · '+(h.promo||h.role)+' · Level '+h.lv+' · '+Object.values(h.tree||{}).reduce((a,b)=>a+b,0)+' training ranks</div>').join('')+'<h4 class="font-display text-amber-200">Decisions</h4>'+QUESTS.filter(q=>questOutcome(q.id)).map(q=>'<p class="text-sm">'+q.title+' — '+questOutcome(q.id).label+'</p>').join('')+'<p class="text-sm">'+(state.living.resolved['fixed:copper_return']||'Copper Company: not met in archive')+'</p>'+STORY_LIST.filter(a=>storyOutcome(a.id)).map(a=>'<p class="text-sm">'+a.title+' — '+storyOutcome(a.id).label+'</p>').join('')+'<h4 class="font-display text-amber-200">Achievements</h4><div class="grid grid-cols-2 gap-2">'+campaignAchievements().map(([name,earned])=>'<div class="rounded p-2 border border-white/10 '+(earned?'text-emerald-300':'text-zinc-500')+'">'+(earned?'✓ ':'○ ')+name+'</div>').join('')+'</div></section>';
}
function openCampaignReview(){
 if(!state||battle)return;
 document.getElementById('modal-overlay').classList.remove('hidden');document.getElementById('modal-title').textContent='Campaign review';
 document.getElementById('modal-body').innerHTML=campaignReviewHTML()+'<button class="nav-btn rounded p-2 mt-2" onclick="closeModal()">Close</button>';
}
function uniqueReplayName(slots,base){let name=base,n=2;while(slots.some(s=>s.name.toLowerCase()===name.toLowerCase()))name=base+' ('+(n++)+')';return name;}
function newGamePlus(){
 if(!state||battle||campaignId()==='archive'||!state.bossDefeated||!endVictory||document.getElementById('end-screen').classList.contains('hidden'))return false;
 if(!window.confirm('Start New Game+? A separate completed-campaign save and a new named checkpoint will be created. Keep hero names, base classes and rows; reset levels, skill points, promotion, gear, quests and maps. Start with 180G and one additional Health Potion.'))return false;
 const original=snapshotGame(),next=normalizeExpedition(createInitialState()),cycle=state.replay.cycle+1;
 next.campaign=campaignId();next.difficulty=state.difficulty;next.gold=180;next.inventory.find(e=>e.id==='hp_potion').qty++;
 next.party=state.party.map((h,i)=>createDraftHero({name:h.name,role:h.role,row:h.row,bonus:{str:0,dex:0,int:0,vit:0,spd:0}},i));
 next.party.forEach(h=>initializeProgression(h,true));normalizeBuilds(next);next.treasureSeed=treasureHash(state.treasureSeed+":"+next.treasureSeed+":"+cycle);next.replay={cycle,seed:next.treasureSeed,encounterIndex:0,challenges:{}};
 next._save={screen:'dungeon',savedAt:new Date().toISOString(),townTab:'inn'};
 try{
  const slots=readNamedSaves(),base='Completed campaign '+(state.replay.cycle||'original'),sourceName=uniqueReplayName(slots,base);
  const id=()=> 'save-'+Date.now().toString(36)+'-'+(++saveSequence).toString(36);
  const newName=uniqueReplayName(slots,'New Game+ '+cycle);
  slots.push({id:id(),name:sourceName,snapshot:original},{id:id(),name:newName,snapshot:next});writeNamedSaves(slots);
  restoreSnapshot(next,newName);return true;
 }catch(e){showMessage('Unable to start New Game+. Existing campaign remains available.',3500);return false;}
}
function normalizeExpeditionRun(s){
 const raw=s.expedition||{},floors={};
 for(const [key,value] of Object.entries(raw.floors||{})){
  if(!/^\d+$/.test(key)||+key>=FLOORS.length||!value)continue;
  const f={};for(const k of ['fights','rounds','wins','retreats','hpLost','mpSpent','gold','supplies','camps','steps'])f[k]=Math.max(0,Math.floor(Number(value[k])||0));
  floors[key]=f;
 }
 const last=raw.lastBattle,validLast=last&&Number.isInteger(last.floor)&&last.floor>=0&&last.floor<FLOORS.length&&['win','escape','loss'].includes(last.outcome)&&Array.isArray(last.lines);
 s.expedition={floors,lastBattle:validLast?{floor:last.floor,outcome:last.outcome,round:Math.max(1,Math.floor(Number(last.round)||1)),lines:last.lines.filter(l=>typeof l==='string').slice(-40).map(l=>l.slice(0,400))}:null,rests:Math.max(0,Math.floor(Number(raw.rests)||0)),recalls:Math.max(0,Math.floor(Number(raw.recalls)||0))};
}
function expeditionRecord(f=state.floor){
 return state.expedition.floors[f] ||= {fights:0,rounds:0,wins:0,retreats:0,hpLost:0,mpSpent:0,gold:0,supplies:0,camps:0,steps:0};
}
function expeditionResources(){
 return {hp:state.party.reduce((n,h)=>n+h.hp,0),mp:state.party.reduce((n,h)=>n+h.mp,0),supplies:state.inventory.filter(e=>ITEMS[e.id]?.type==='consumable').reduce((n,e)=>n+e.qty,0)};
}
function recordExpeditionBattle(outcome,gold=0){
 const before=battle?.expeditionStart;if(!before)return;
 const r=expeditionRecord(battle.challenge?.floor??state.floor),after=expeditionResources();r.fights++;r.rounds+=battle.round;r.wins+=outcome==='win'?1:0;r.retreats+=outcome==='escape'?1:0;
 state.expedition.lastBattle={floor:battle.challenge?.floor??state.floor,outcome,round:battle.round,lines:battle.history.slice(-40).map(line=>String(line).slice(0,400))};
 r.hpLost+=Math.max(0,before.hp-after.hp);r.mpSpent+=Math.max(0,before.mp-after.mp);r.supplies+=Math.max(0,before.supplies-after.supplies);r.gold+=gold;
}
function campAvailable(){
 const tile=FLOORS[state.floor].grid[state.y][state.x];
 return !battle&&!inQuestTown()&&questCanAct()&&[6,8].includes(tile)&&!expeditionRecord().camps&&qtyItem('hp_potion')>0&&state.party.some(h=>h.hp>0&&(h.hp<getHeroStats(h).maxHp||h.mp<getHeroStats(h).maxMp));
}
function campFraction(){return (state.party.some(h=>h.hp>0&&h.tree?.c_camp)||partyPerk41('camp'))?.30:.25;}
function makeCamp(){
 const pct=campFraction();if(!campAvailable()||!window.confirm('Spend one Health Potion to recover '+Math.round(pct*100)+'% maximum HP and MP for conscious heroes? Once per floor.'))return false;
 removeItemFromInventory('hp_potion');expeditionRecord().camps++;
 for(const h of state.party)if(h.hp>0){const st=getHeroStats(h);h.hp=Math.min(st.maxHp,h.hp+Math.ceil(st.maxHp*pct));h.mp=Math.min(st.maxMp,h.mp+Math.ceil(st.maxMp*pct));}
 state.stepsSinceBattle=Math.min(encounterWindow().min-2,state.stepsSinceBattle+3);
 logJourney(FLOORS[state.floor].code+' — Camp used: one Health Potion.');updateHUD();saveGame(false);showJournal();return true;
}
function lastBattleHTML(){
 const last=state.expedition.lastBattle;if(!last)return "";
 return '<details class="glass-panel rounded-lg p-3"><summary class="font-display cursor-pointer text-amber-200">Last encounter · '+FLOORS[last.floor].code+' · '+({win:"Victory",escape:"Retreat",loss:"Defeat"}[last.outcome])+' · '+last.round+' rounds</summary><div class="max-h-64 overflow-y-auto mt-2">'+last.lines.slice().reverse().map(line=>'<p class="text-xs border-b border-white/10 py-1">'+escapeSaveText(line)+'</p>').join("")+'</div></details>';
}
function expeditionSummaryHTML(){
 return '<section class="glass-panel p-3 rounded-lg flex flex-col gap-2"><h3 class="font-display text-amber-200">Expedition report</h3><p class="text-xs text-zinc-300">Since v2.4 · net resource loss across battles, not total incoming damage. Town rests: '+state.expedition.rests+' · Town gate trips: '+state.expedition.recalls+'</p>'+Object.entries(state.expedition.floors).map(([f,r])=>'<div class="rounded bg-black/40 p-2 text-sm"><b>'+FLOORS[f].code+'</b> · '+r.steps+' steps · '+r.wins+'/'+r.fights+' victories · '+r.retreats+' retreats<br><span class="text-zinc-300">'+r.rounds+' rounds · −'+r.hpLost+' net HP · −'+r.mpSpent+' net MP · '+r.supplies+' supplies · +'+r.gold+'G · Camp '+(r.camps?'used':'available')+'</span></div>').join('')+'<button onclick="makeCamp()" class="nav-btn rounded p-2 text-left" '+(campAvailable()?'':'disabled')+'><b>Make camp</b><span class="block text-xs">At a stairway up or shrine, once per floor. Spend one Health Potion for '+Math.round(campFraction()*100)+'% HP/MP; no revival.</span></button></section>';
}
function normalizeExpedition(s) {
  s.saveSchema=SAVE_SCHEMA;
  if(s.dungeonVersion!==DUNGEON_VERSION){
    const old=s.explored||[];
    s.explored=FLOORS.map((f,i)=>f.grid.map((row,y)=>row.map((_,x)=>!!old[i]?.[y]?.[x])));
    s.defeatedGuardians={};
    for(let i=0;i<s.floor;i++)s.defeatedGuardians[i]=true;
    if(s.bossDefeated){s.defeatedGuardians[2]=true;s.bossDefeated=false;if(s._save?.screen==='victory')s._save.screen='dungeon';}
    s.dungeonVersion=DUNGEON_VERSION;
  }
  if(s.explored.length<FLOORS.length){for(let f=s.explored.length;f<FLOORS.length;f++)s.explored.push(FLOORS[f].grid.map(row=>row.map(()=>false)));}
  s.defeatedGuardians ||= {};
  if(s.bossDefeated)s.defeatedGuardians[5]=true;
  s.difficulty = Object.prototype.hasOwnProperty.call(DIFFICULTIES,s.difficulty) ? s.difficulty : 'adventurer';
  s.events = s.events && typeof s.events === 'object' ? s.events : {};
  s.shrines = s.shrines && typeof s.shrines === 'object' ? s.shrines : {};
  s.stats = {...{steps:0,wins:0,escapes:0,discoveries:0},...(s.stats || {})};
  s.campaign=campaignId(s);normalizeHighlights(s);
  normalizeExpeditionRun(s);
  normalizeLiving(s);
  normalizeQuests(s);
  normalizeExploration(s);
  normalizeTown(s);normalizeStory(s);normalizeBuilds(s);
  normalizeBestiary(s);normalizeReplay(s);
  if(!Number.isInteger(s.treasureSeed))s.treasureSeed=treasureHash((s.party||[]).map(h=>h.name+":"+h.role).join("|"));
  if(Array.isArray(s.living?.clues))s.living.clues=s.living.clues.map(v=>typeof v==='string'?v.replaceAll('Drowned Archive','Archive of Lost Names'):v);
  s.journal = Array.isArray(s.journal) ? s.journal.filter(v=>typeof v==='string').slice(0,30).map(v=>v.replace(/\bB([1-8])F\b/g,'Level $1').replaceAll('Sanctum of the Mad Overlord','Sanctum of the Fallen Crown').replaceAll('Drowned Archive','Archive of Lost Names')) : [];
  if(!s.explorationMilestones)s.explorationMilestones=FLOORS.map((f,i)=>Math.floor(countMapped(s,i)/25));
  while(s.explorationMilestones.length<FLOORS.length)s.explorationMilestones.push(0);
  s.party.forEach(h => { h.poison = Math.max(0,Math.min(3,Number(h.poison)||0)); initializeProgression(h); });

  return s;
}
function countMapped(s,f){return (s.explored[f]||[]).reduce((sum,row,y)=>sum+row.filter((v,x)=>v&&![1,2].includes(FLOORS[f].grid[y]?.[x])).length,0);}
// Mapping records progress, but ordinary movement never grants experience.
// Keep the legacy helper as a no-op for compatibility with development tests.
function collectExplorationXP(){return 0;}
function combatXP(h,enemies){
  const count=enemies.filter(e=>!e.boss&&!e.summoned&&e.resolution!=='fled').length;
  const groupFactor=count>=4?.74:count===3?.85:1;
  return enemies.reduce((sum,e)=>{
  const weakness=e.boss?0:Math.max(0,h.lv-(e.threatLevel||MONSTER_LEVEL[e.id]||1)-1);
  if(e.summoned||e.resolution==='fled')return sum;
  const diminishing=Math.max(.05,Math.pow(.68,weakness));
  return sum+Math.max(0,Math.round(e.xp*diminishing*(e.boss?1:groupFactor)*(e.resolution==='surrendered' ? .8:1)));
},0);}
function gainExperience(amount){
  const details=[];
  state.party.forEach(h=>{
    const oldLv=h.lv,fallen=h.hp<=0;
    const gains={hp:0,mp:0,atk:0,def:0,mag:0,res:0,spd:0,sp:0,spells:0};
    h.xp+=Math.max(0,Math.round(typeof amount==='function'?amount(h):amount));
    while(h.xp>=h.nextXp&&h.lv<99){
      h.xp-=h.nextXp;h.lv++;h.nextXp=xpRequired(h.role,h.lv);h.sp=(h.sp||0)+1;
      if(spellcaster(h)){h.spellPicks++;gains.spells++;}
      const hpGain=CLASS_GROWTH[h.role][0],mpGain=CLASS_GROWTH[h.role][1];
      h.maxHp+=hpGain;h.maxMp+=mpGain;
      // Preserve wounds and spent mana, granting only the increase in maximum resources.
      if(!fallen){h.hp=Math.min(getHeroStats(h).maxHp,h.hp+hpGain);h.mp=Math.min(getHeroStats(h).maxMp,h.mp+mpGain);}
      h.base.atk+=2;h.base.def++;h.base.mag+=2;h.base.res++;h.base.spd++;
      gains.hp+=hpGain;gains.mp+=mpGain;gains.atk+=2;gains.def++;gains.mag+=2;gains.res++;gains.spd++;gains.sp++;
    }
    if(h.lv>oldLv)details.push({id:h.id,name:h.name,icon:CLASS_TEMPLATES[h.role].icon,oldLv,newLv:h.lv,unlockedPromo:oldLv<3&&h.lv>=3&&!h.promo,...gains});
  });
  return details;
}
function awardExpeditionXP(xp,reason){
  if(!xp)return false;
  const details=gainExperience(xp);
  if(reason)logJourney(reason+' — +'+xp+' XP.');
  updateHUD();saveGame(false);
  if(details.length)showLevelUpModal(details);
  else showMessage((reason||'Exploration milestone')+' · +'+xp+' XP',2200);
  return details.length>0;
}
function logJourney(text) {
  state.journal.unshift(text);
  state.journal = state.journal.slice(0,30);
}
function encounterWindow() {
  const d=difficulty(), floor=state.floor;
  const patrolHeat=floor>=2?Math.min(2,Math.floor((state.expedition?.floors[floor]?.fights||0)/5)):0;
  const min=Math.max(7,Math.round((13-Math.min(floor,4))/d.encounter)-patrolHeat);
  return {min, max:min+Math.round(10/d.encounter)};
}
function encounterPressure() {
  const {min,max}=encounterWindow();
  return Math.max(0,Math.min(1,(state.stepsSinceBattle-min+1)/(max-min+1)));
}
const FLOOR_BALANCE=[
  // base level, upper band, health, attack, defense, speed, elite probability
  {level:1,upper:3,hp:1,attack:1,def:0,spd:0,elite:0},
  {level:3,upper:5,hp:1.28,attack:1.12,def:2,spd:1,elite:.10},
  {level:6,upper:7,hp:2.35,attack:1.42,def:5,spd:6,elite:.28},
  {level:8,upper:10,hp:2.40,attack:1.45,def:7,spd:6,elite:.25},
  {level:10,upper:12,hp:2.55,attack:1.51,def:9,spd:7,elite:.28},
  {level:12,upper:15,hp:2.70,attack:1.57,def:11,spd:8,elite:.30}
];
FLOOR_BALANCE.push({level:14,upper:17,hp:2.65,attack:1.56,def:12,spd:8,elite:.32},{level:16,upper:20,hp:2.70,attack:1.60,def:14,spd:9,elite:.35});
const BOSS_BALANCE={
  crypt_warden:[1.42,1.06,1],ash_sentinel:[1.50,1.14,3],mirror_regent:[1.85,1.32,6],
  vault_colossus:[1.60,1.28,7],eclipse_oracle:[1.60,1.27,8],malakor:[1.70,1.27,10],
  silver_echo:[1.40,1.22,5],oath_custodian:[1.55,1.24,8]
};
// Formation slots are front-to-back; tactical enemy roles determine individual rows.
Object.assign(BOSS_BALANCE,{tide_archon:[1.65,1.25,11],glass_heart:[1.75,1.28,13]});
const FLOOR_FORMATIONS=[
  [],
  [['skeleton','cultist'],['goblin','skeleton'],['troll','cultist'],['wraith','skeleton']],
  [['skeleton','cultist'],['mimic','wraith'],['skeleton','assassin','cultist'],['skeleton','wraith','assassin'],['mimic','cultist','wraith'],['skeleton','skeleton','cultist','assassin'],['skeleton','mimic','wraith','cultist'],['skeleton','wraith','wraith','assassin']],
  [['iron_revenant','gloom_stalker'],['iron_revenant','assassin','mimic'],['iron_revenant','mimic','gloom_stalker'],['iron_revenant','assassin','gloom_stalker','mimic']],
  [['iron_revenant','necromancer'],['hollow_drake','gloom_stalker','assassin'],['iron_revenant','necromancer','hollow_drake'],['iron_revenant','gloom_stalker','necromancer','assassin']],
  [['hollow_drake','necromancer'],['iron_revenant','hollow_drake','gloom_stalker'],['iron_revenant','necromancer','gloom_stalker'],['iron_revenant','hollow_drake','necromancer','gloom_stalker']]
];
FLOOR_FORMATIONS.push([["salt_husk","tide_witch"],["salt_husk","rift_scribe","tide_witch"],["salt_husk","hollow_drake","tide_witch"]],[["crystal_hound","rift_scribe"],["salt_husk","crystal_hound","rift_scribe"],["crystal_hound","tide_witch","rift_scribe","salt_husk"]]);
// Coordinated packs with different tactical priorities, not simply more HP.
FLOOR_FORMATIONS[1].push(['skeleton','goblin','cultist']);
FLOOR_FORMATIONS[2].push(['troll','cultist','cultist'],['skeleton','assassin','assassin']);
FLOOR_FORMATIONS[3].push(['iron_revenant','cultist','gloom_stalker'],['mimic','iron_revenant']);
FLOOR_FORMATIONS[4].push(['necromancer','necromancer','iron_revenant'],['hollow_drake','hollow_drake']);
FLOOR_FORMATIONS[5].push(['hollow_drake','iron_revenant','iron_revenant'],['gloom_stalker','gloom_stalker','necromancer']);
FLOOR_FORMATIONS[6].push(['salt_husk','salt_husk','tide_witch'],['rift_scribe','tide_witch']);
FLOOR_FORMATIONS[7].push(['crystal_hound','crystal_hound','rift_scribe'],['salt_husk','tide_witch','tide_witch']);
function eliteChance(floor=state.floor){
  const p=FLOOR_BALANCE[floor],average=state.party.reduce((n,h)=>n+h.lv,0)/state.party.length;
  const excess=floor>=2?Math.min(.12,Math.max(0,average-p.upper)*.04):0;
  return Math.min(.50,(p.elite+excess)*(state.difficulty==='story'?.45:state.difficulty==='veteran'?1.30:1));
}
function rareExpeditionFormation(){
 const f=state.floor;
 return f>=6?['salt_husk','rift_scribe','tide_witch',f===6?'hollow_drake':'crystal_hound']:f===2?['skeleton','cultist','assassin','wraith']:f===3?['iron_revenant','cultist','assassin']:['iron_revenant','necromancer','hollow_drake','gloom_stalker'];
}
function chooseRoamingFormation(){
 const cycle=state.replay?.cycle,roll=cycle?treasureHash(state.replay.seed+':rare:'+state.floor+':'+state.replay.encounterIndex)/4294967296:Math.random();
 const rare=state.floor>=2&&state.difficulty!=='story'&&roll<.12;
 if(rare&&cycle)state.replay.encounterIndex++;
 return {rare,foes:rare?rareExpeditionFormation():chooseEncounter()};
}
function chooseEncounter() {
  const floor=state.floor;
  let seq=0,index=state.replay?.cycle?state.replay.encounterIndex++:0;
  const rollFor=()=>state.replay?.cycle?treasureHash(state.replay.seed+':encounter:'+floor+':'+index+':'+seq++)/4294967296:Math.random();
  if (floor===0 && state.stats.wins===0) return [rollFor()<0.65?'slime':'goblin'];
  const weights = floor===0?['slime','slime','goblin','goblin','skeleton']:FLOORS[floor].encounters;
  const roll=rollFor(),story=state.difficulty==='story';
  if(floor>0&&roll<(story?.35:.78)){
    const formations=FLOOR_FORMATIONS[floor].filter(group=>!story||group.length<=2);
    return [...formations[Math.floor(rollFor()*formations.length)]];
  }
  const count=floor===0?(roll<.65?1:roll<.9?2:3):
    floor===1?(roll<.82?1:roll<.97?2:3):
    story?(roll<.62?1:2):(roll<.82?2:roll<.90?3:4);
  return Array.from({length:count},()=>weights[Math.floor(rollFor()*weights.length)]);
}
function currentEvent() {
  return EXPEDITION_EVENTS.find(e=>e.floor===state.floor && e.x===state.x && e.y===state.y && !state.events[e.id]);
}
function openExpeditionEvent() {
  const e=currentEvent(); if(!e || battle || !canExplore()) return;
  document.getElementById('modal-overlay').classList.remove('hidden');
  document.getElementById('modal-title').textContent=e.title;
  document.getElementById('modal-body').innerHTML=`<div class="flex flex-col gap-4 max-w-lg mx-auto">
    <div class="rounded-xl border border-purple-400/35 bg-purple-950/35 p-5 text-center"><div class="text-3xl text-purple-300 mb-2">✧</div><p class="text-sm text-zinc-200 leading-relaxed">${e.clue}</p></div>
    <button onclick="resolveExpeditionEvent('safe')" class="nav-btn p-3 rounded-lg text-left"><b class="text-amber-200">${e.safe}</b><span class="block text-xs text-zinc-400">Take supplies without risking a fight.</span></button>
    <button onclick="resolveExpeditionEvent('challenge')" class="gold-btn p-3 rounded-lg text-left"><b>${e.challenge}</b><span class="block text-xs opacity-80">Risk a special encounter for a rarer reward.</span></button>
    <button onclick="closeModal()" class="nav-btn px-3 py-2 rounded-lg text-xs self-center">Leave it for now</button></div>`;
}
function resolveExpeditionEvent(choice) {
  const e=currentEvent(); if (!e || battle) return;
  closeModal();
  if(choice==='challenge') {
    startBattle(e.foes,false,e.id);
  } else if(choice==='safe') {
    state.events[e.id]='safe'; state.stats.discoveries++;
    awardLoot(e.safeLoot); state.gold+=e.safeGold;
    logJourney(e.title+': '+e.safeText); showMessage(e.safeText,3700); playSfx('chest');updateHUD();saveGame(false);awardExpeditionXP(35+state.floor*15,'Discovery resolved');
  }
}
function showJournal() {
  const d=difficulty(), floor=FLOORS[state.floor];
  document.getElementById('modal-title').textContent='Expedition Journal';
  document.getElementById('modal-body').innerHTML=`<div class="flex flex-col gap-4"><div class="list-pinned"><button onclick="openQuestJournal()" class="nav-btn p-2 rounded text-xs">Quest journal</button> <button onclick="openExplorationJournal()" class="nav-btn p-2 rounded text-xs">Exploration & Map Notes</button></div>
    <div class="glass-panel p-3 rounded-lg border border-amber-500/30"><div class="font-display font-bold text-amber-200">${d.label} • ${floor.code}</div>
      <p class="text-xs text-zinc-300 mt-1">${floorObjective()}</p>
      <div class="grid grid-cols-3 gap-2 mt-3 text-center"><div><b class="text-amber-200">${state.stats.steps}</b><div class="text-[10px] text-zinc-400">Steps</div></div><div><b class="text-amber-200">${state.stats.wins}</b><div class="text-[10px] text-zinc-400">Victories</div></div><div><b class="text-amber-200">${state.stats.discoveries}</b><div class="text-[10px] text-zinc-400">Discoveries</div></div></div></div>
    ${expeditionSummaryHTML()}${lastBattleHTML()}<button class="nav-btn rounded p-2" onclick="openCampaignReview()">Campaign review & achievements</button><label class="text-xs text-zinc-300 flex items-center justify-between">Combat animation speed <select onchange="setCombatPacing(this.value)" class="nav-btn px-3 py-2 rounded" aria-label="Combat speed"><option value="normal" ${combatPacing==='normal'?'selected':''}>Normal</option><option value="fast" ${combatPacing==='fast'?'selected':''}>Fast</option></select></label>
    <div class="glass-panel rounded-lg border border-teal-500/25 p-3"><h4 class="font-display text-sm font-bold text-teal-200">Dungeon contacts</h4><p class="text-xs text-zinc-300 mt-1">${Object.keys(state.living.met).length} encounters met · Reputation ${state.living.reputation>=0?'+':''}${state.living.reputation}</p><div class="flex flex-col gap-1 mt-2">${state.living.clues.length?state.living.clues.map(c=>`<p class="text-xs text-zinc-300 border-l-2 border-teal-500/40 pl-2">${escapeSaveText(c)}</p>`).join(''):'<p class="text-xs text-zinc-500">No contact clues yet.</p>'}</div></div>
    <div><h4 class="font-display text-sm font-bold text-amber-200 mb-2">Recent discoveries</h4><div class="flex flex-col gap-2">${state.journal.length?state.journal.map(entry=>`<div class="border-l-2 border-amber-500/40 pl-3 text-xs text-zinc-300">${escapeSaveText(entry)}</div>`).join(''):'<p class="text-xs text-zinc-400">No discoveries recorded yet.</p>'}</div></div></div>`;
}
const TOWN_RETURN_POINTS=BASE_DUNGEON_GRIDS.map(grid=>{
 const y=grid.findIndex(row=>row.includes(8));return {x:grid[y].indexOf(8),y};
});
function townReturnPoint(f){return TOWN_RETURN_POINTS[f];}
function atTownReturnPoint(f=state.floor,x=state.x,y=state.y){const p=townReturnPoint(f);return p.x===x&&p.y===y;}
function archiveUnlocked(s=state){return !!s&&(campaignId(s)==='archive'||s.bossDefeated||s.floor>=6);}
function archiveAnywhere(s=state){return s?.floor===6&&archiveUnlocked(s);}
function enterArchiveFromTown(){
 if(!inQuestTown()||battle||!archiveUnlocked())return false;
 if(state.floor!==6){const p=townReturnPoint(6);state.floor=6;state.x=p.x;state.y=p.y;state.dir=FLOORS[6].startDir;state.stepsSinceBattle=0;settleDungeonCamera();markExplored();}
 descendFromTown();return true;
}
function requestTown(tab) {
  if (!state || battle || !document.getElementById('end-screen').classList.contains('hidden')) return false;
  if (inQuestTown()) {openTownHub(tab);return true;}
  if(!canExplore())return false;
  if(!atTownReturnPoint()&&!archiveAnywhere()){
    showMessage('Town travel requires the gold-and-teal return gate at the upward stairs on this floor. Find it on the explored map.',3800);return false;
  }
  state.expedition.recalls++;openTownHub(tab);return true;
}
function canExplore() {
  return !!state && !battle && isModalClosed() && ['title-screen','char-create-screen','town-screen','end-screen'].every(id=>document.getElementById(id).classList.contains('hidden'));
}


function createInitialState() {
  const initial={
    campaign:'sanctum',highlights:{},bestiary:{}, treasureSeed:Math.floor(Math.random()*4294967296)>>>0, town:newTownState(), exploration:newExplorationState(), quests:newQuestState(), story:newStoryState(), living:newLivingState(), explorationMilestones:FLOORS.map(()=>0), difficulty:newDifficulty, events:{}, shrines:{}, journal:[], stats:{steps:0,wins:0,escapes:0,discoveries:0},
    floor: 0,
    x: 1, y: 1, dir: 1,
    gold: 120,
    blessed: false,
    stepsSinceBattle: 0,
    bossDefeated: false, dungeonVersion:DUNGEON_VERSION, defeatedGuardians:{},
    explored: FLOORS.map(f => f.grid.map(row=>row.map(()=>false))),
    openedChests: {},
    unlockedDoors: {},
    inventory: [
      { id: 'hp_potion', qty: 3 },
      { id: 'mp_potion', qty: 2 },
      { id: 'antidote', qty: 2 },
      { id: 'revive_elixir', qty: 1 },
      { id: 'smoke_bomb', qty: 1 },
      { id: 'brass_ring', qty: 1 },
    ],
    party: [
      {
        id: 'fighter', name: 'Vaelen', role: 'Fighter', promo: null, sp: 1, tree: {}, row: 'front', lv: 1, xp: 0, nextXp: 80,
        hp: 36, maxHp: 36, mp: 12, maxMp: 12,
        base: { atk: 12, def: 9, mag: 4, res: 5, spd: 10, crit: 7, eva: 4 },
        equip: { weapon: 'iron_broadsword', armor: 'chainmail', offhand: 'wood_shield', accessory: null },
        skills: ['shield_bash', 'cleave'],
        color: '#ef4444'
      },
      {
        id: 'rogue', name: 'Lyra', role: 'Rogue', promo: null, sp: 1, tree: {}, row: 'front', lv: 1, xp: 0, nextXp: 80,
        hp: 28, maxHp: 28, mp: 16, maxMp: 16,
        base: { atk: 10, def: 6, mag: 5, res: 6, spd: 15, crit: 14, eva: 12 },
        equip: { weapon: 'twin_daggers', armor: 'leather_vest', offhand: null, accessory: null },
        skills: ['twin_strike', 'shadowstep'],
        color: '#22c55e'
      },
      {
        id: 'cleric', name: 'Seraphina', role: 'Cleric', promo: null, sp: 1, tree: {}, row: 'back', lv: 1, xp: 0, nextXp: 80,
        hp: 26, maxHp: 26, mp: 18, maxMp: 18,
        base: { atk: 7, def: 7, mag: 12, res: 11, spd: 11, crit: 5, eva: 6 },
        equip: { weapon: 'oak_mace', armor: 'acolyte_robe', offhand: 'wood_shield', accessory: null },
        skills: ['mend', 'radiant_pulse', 'turn_undead'],
        color: '#facc15'
      },
      {
        id: 'mage', name: 'Aldric', role: 'Mage', promo: null, sp: 1, tree: {}, row: 'back', lv: 1, xp: 0, nextXp: 80,
        hp: 22, maxHp: 22, mp: 24, maxMp: 24,
        base: { atk: 5, def: 4, mag: 15, res: 10, spd: 13, crit: 8, eva: 7 },
        equip: { weapon: 'ash_staff', armor: 'mage_robe', offhand: 'silver_tome', accessory: null },
        skills: ['frostbolt', 'fireball'],
        color: '#38bdf8'
      }
    ]
  };
  initial.party.forEach(h=>initializeProgression(h,true));return initial;
}

function getHeroStats(hero,includeBlessing=true) {
  const s = { ...hero.base, maxHp: hero.maxHp, maxMp: hero.maxMp };
  s.atk=Math.max(1,s.atk+weaponCreationAttackDelta(hero));
  // Apply equipment bonuses
  ['weapon', 'armor', 'offhand', 'accessory'].forEach(slot => {
    const itemId = hero.equip[slot];
    if (itemId && ITEMS[itemId]) {
      const it = ITEMS[itemId];
      if (it.atk) s.atk += it.atk;
      if (it.def) s.def += it.def;
      if (it.mag) s.mag += it.mag;
      if (it.res) s.res += it.res;
      if (it.spd) s.spd += it.spd;
      if (it.crit) s.crit += it.crit;
      if (it.eva) s.eva += it.eva;
      if (it.hp) s.maxHp += it.hp;
      if (it.mp) s.maxMp += it.mp;
    }
  });
  if(gearSet(hero)){s.def+=3;s.res+=4;}
  if(ITEMS[hero.equip.armor]?.set==="oath"&&ITEMS[hero.equip.accessory]?.set==="oath"){s.def+=4;s.res+=5;}
  // Apply skill tree passives
  const treeDefs = treeDefinitions(hero);
  const treeState = hero.tree || {};
  treeDefs.forEach(node => {
    const rank = treeState[node.id] || 0;
    if (rank > 0 && node.type === 'passive' && node.stat) {
      s[node.stat] = (s[node.stat] || 0) + node.perRank * rank;
    }
  });
  s.maxHp+=perk41(hero,'hp');s.maxMp+=perk41(hero,'mp');
  // Apply Temple blessing
  if (includeBlessing && state && state.blessed) {
    s.atk = Math.floor(s.atk * 1.1);
    s.def = Math.floor(s.def * 1.1);
  }
  return s;
}

// Role-weighted party-wide assignment. Reserve equipment is never included.
// The optimizer compares complete effective stats and special traits; equal scores
// keep the incumbent, avoid curse items and never create consumables or duplicate gear.
const AUTO_GEAR_WEIGHTS={
 Fighter:{atk:1.6,def:1.35,mag:.25,res:.85,spd:.68,crit:.70,eva:.55,maxHp:.11,maxMp:.15},
 Rogue:{atk:1.55,def:.85,mag:.25,res:.70,spd:1.05,crit:1.12,eva:.95,maxHp:.085,maxMp:.16},
 Cleric:{atk:.48,def:1.05,mag:1.65,res:1.1,spd:.70,crit:.38,eva:.48,maxHp:.095,maxMp:.32},
 Mage:{atk:.25,def:.75,mag:1.85,res:1.0,spd:.85,crit:.45,eva:.55,maxHp:.085,maxMp:.36},
 Ranger:{atk:1.65,def:.7,mag:.3,res:.75,spd:1.12,crit:.85,eva:.75,maxHp:.085,maxMp:.26},
 Warden:{atk:.65,def:1.75,mag:.65,res:1.4,spd:.72,crit:.3,eva:.5,maxHp:.14,maxMp:.35},
 Duelist:{atk:1.5,def:.85,mag:.35,res:.65,spd:1.35,crit:1.0,eva:1.0,maxHp:.09,maxMp:.22},
 Shaman:{atk:.30,def:.82,mag:1.65,res:1.2,spd:1.0,crit:.35,eva:.55,maxHp:.095,maxMp:.40}
};
let autoGearPendingState=null;
function roleGearScore(hero,equip){
 const h={...hero,equip},s=getHeroStats(h,false),w={...AUTO_GEAR_WEIGHTS[h.role]||AUTO_GEAR_WEIGHTS[{Ranger:'Rogue',Warden:'Fighter',Duelist:'Rogue',Shaman:'Cleric'}[h.role]]};
 if(h.row==='front'){w.def+=.23;w.maxHp+=.018;}if(h.promo==='Bard'){w.mag+=.65;w.maxMp+=.16;}if(h.promo==='Templar'){w.atk+=.65;w.def+=.2;}if(h.promo==='Berserker'||h.promo==='Assassin')w.atk+=.22;
 const traits={ignite:h.role==='Fighter'||h.role==='Rogue'?10:3,reflect:8,scout:5,reveal:9,phoenix:16,scribe:spellcaster(h)?11:1,dawn:10,grounded:8,breach:w.atk>1?7:1,reserve:w.maxMp>.25?8:4,curse:-1000};
 let score=Object.entries(w).reduce((n,[k,v])=>n+(s[k]||0)*v,0);
 if(ITEMS[equip.weapon]?.ranged)score+=hero.row==='back'&&w.atk>1?14:4;
 for(const id of Object.values(equip))score+=traits[ITEMS[id]?.trait]||0;
 return score;
}
function optimizePartyGear(){
 if(!state||battle)return [];
 const heroes=state.party,slots=GEAR_SLOTS,old=heroes.map(h=>({...h.equip})),plan=old.map(e=>({...e}));
 // Each slot has a finite shared stock, including currently equipped pieces.
 for(let pass=0;pass<3;pass++){
  let improved=false;
  for(const slot of slots){
   const count=new Map();
   for(const e of state.inventory)if(ITEMS[e.id]?.type===slot&&e.qty>0&&ITEMS[e.id].trait!=='curse')count.set(e.id,(count.get(e.id)||0)+e.qty);
   for(const [i,e] of old.entries())if(!heroes[i].gearPins?.[slot]&&e[slot]&&ITEMS[e[slot]]?.trait!=='curse')count.set(e[slot],(count.get(e[slot])||0)+1);
   const ids=[...count.keys()];
   const options=heroes.map((h,i)=>{
    // At most four heroes compete. Top four distinct owned candidates plus
    // empty and incumbent suffice for this slot; one item can only be assigned once.
    const value=id=>roleGearScore(h,{...plan[i],[slot]:id});
    if(h.gearPins?.[slot])return [{id:plan[i][slot],score:value(plan[i][slot]),pinned:true}];
    const top=ids.map(id=>({id,score:value(id)})).sort((a,b)=>b.score-a.score||String(a.id).localeCompare(String(b.id))).slice(0,4);
    const incumbent=plan[i][slot];if(incumbent&&ITEMS[incumbent]?.trait!=='curse'&&!top.some(x=>x.id===incumbent))top.push({id:incumbent,score:value(incumbent)});
    return [...top,{id:null,score:value(null)}];
   });
   let best=null,bestScore=-Infinity,bestChanges=Infinity;
   const pick=[];
   function visit(i,score,changes){
    if(i===heroes.length){if(score>bestScore+1e-7||(Math.abs(score-bestScore)<1e-7&&changes<bestChanges)){best=[...pick];bestScore=score;bestChanges=changes;}return;}
    for(const o of options[i]){if(!o.pinned&&o.id&&(count.get(o.id)||0)<=0)continue;if(!o.pinned&&o.id)count.set(o.id,count.get(o.id)-1);pick.push(o.id);visit(i+1,score+o.score,changes+(o.id!==plan[i][slot]?1:0));pick.pop();if(!o.pinned&&o.id)count.set(o.id,count.get(o.id)+1);}
   }
   visit(0,0,0);
   if(best)best.forEach((id,i)=>{if(plan[i][slot]!==id){plan[i][slot]=id;improved=true;}});
  }
  if(!improved)break;
 }
 const changes=[];
 heroes.forEach((h,i)=>slots.forEach(slot=>{if(old[i][slot]!==plan[i][slot]){changes.push(h.name+' · '+(ITEMS[plan[i][slot]]?.name||'Empty '+slot));if(old[i][slot])addItemToInventory(old[i][slot],1,false);}}));
 heroes.forEach((h,i)=>slots.forEach(slot=>{if(old[i][slot]!==plan[i][slot]&&plan[i][slot])removeItemFromInventory(plan[i][slot]);}));
 heroes.forEach((h,i)=>{h.equip=plan[i];const st=getHeroStats(h);h.hp=Math.min(h.hp,st.maxHp);h.mp=Math.min(h.mp,st.maxMp);});
 if(changes.length){logJourney('Auto-equipped: '+changes.join('; '));renderPartyStrip();}
 return changes;
}
function markAutoGear(){if(presentation.autoEquip&&state)autoGearPendingState=state;}
function flushAutoGear(){
 if(autoGearPendingState!==state||battle||identificationReview?.state===state)return [];
 autoGearPendingState=null;
 if(!presentation.autoEquip)return [];
 return optimizePartyGear();
}
function equipBestOnce(){
 if(!state||battle)return;
 if(!window.confirm('Optimize equipment across all four active heroes? Existing gear may be reassigned between them. Cursed items are excluded; reserve gear stays untouched.'))return;
 const changes=optimizePartyGear();saveGame(false);openModal('inventory');
 const el=document.getElementById('gear-opt-result');
 if(el)el.textContent=changes.length?changes.length+' slot'+(changes.length===1?'':'s')+' changed: '+changes.join(' · '):'No stronger equipment combination found.';
}

let rareFindTimer;
function showRareFind(id){
 const it=ITEMS[id],el=document.getElementById('rare-find');
 if(!el||!['epic','legendary'].includes(it?.rarity))return;
 clearTimeout(rareFindTimer);
 el.innerHTML='<div class="rare-find-card '+(reducedMotion()?'still':'')+'"><span class="rare-burst" aria-hidden="true">'+Array.from({length:12},(_,i)=>'<i style="--angle:'+(i*30)+'deg;--distance:'+(46+i%3*10)+'px"></i>').join('')+'</span><span class="rare-find-title">'+RARITY_LABELS[it.rarity]+' discovery</span><b>'+escapeSaveText(it.name)+'</b></div>';
 el.classList.remove('hidden');
 rareFindTimer=setTimeout(()=>el.classList.add('hidden'),2400);
}
function awardLoot(id,qty=1){addItemToInventory(id,qty);trackFoundItem(id);showRareFind(id);}
function addItemToInventory(itemId, qty = 1, trackGear=true) {
  const existing = state.inventory.find(i => i.id === itemId);
  if (existing) existing.qty += qty;
  else state.inventory.push({ id: itemId, qty });
  if(trackGear&&qty>0&&GEAR_SLOTS.includes(ITEMS[itemId]?.type))markAutoGear();
}

function removeItemFromInventory(itemId, qty = 1) {
  const idx = state.inventory.findIndex(i => i.id === itemId);
  if (idx === -1) return false;
  state.inventory[idx].qty -= qty;
  if (state.inventory[idx].qty <= 0) state.inventory.splice(idx, 1);
  return true;
}

function showMessage(text, duration = 2600) {
  const el = document.getElementById('message-banner');
  el.textContent = text;
  el.style.opacity = '1';
  clearTimeout(messageTimer);
  messageTimer = setTimeout(() => { el.style.opacity = '0'; }, duration);
}

