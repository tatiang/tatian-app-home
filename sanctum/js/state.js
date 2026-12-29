// Sanctum shared classic-script runtime; load in index.html order.
/* ============================================================================
   3. GAME STATE
   ============================================================================ */
let state = null;
let battle = null;
let camX = 1.5, camY = 1.5, camAngle = 0;
let bobPhase = 0;
let dustMotes = [];
let messageTimer = null;
let keyLock = false;

// Expedition rules are stored per run; older saves acquire the normal defaults.
const DIFFICULTIES = {
  story: {label:'Story', detail:'Gentler enemies, fewer encounters, reusable shrines.', hp:0.78, attack:0.75, encounter:0.70, reward:1, flee:0.85, shrine:Infinity},
  adventurer: {label:'Adventurer', detail:'Mixed enemy formations, elites, and escalating floor difficulty.', hp:1, attack:1, encounter:1, reward:1, flee:0.72, shrine:2},
  veteran: {label:'Veteran', detail:'Stronger foes, more elites, greater pressure and richer spoils.', hp:1.23, attack:1.20, encounter:1.2, reward:1.2, flee:0.55, shrine:1}
};
let newDifficulty = 'adventurer';
const CAMPAIGNS={
 sanctum:{name:'The Fallen Crown',description:'Original campaign · Start at Level 1. Defeat Malakor on Level 6, with two optional deeper levels.',unlock:null},
 archive:{name:'Archive of Lost Names',description:'Standalone sequel · Begin with an equipped Level 12 party. Explore Levels 7–8, recover the forgotten records and confront the Heart of Glass.',unlock:'sanctum'},
 iron:{name:'The Iron Oath',description:'Veteran replay challenge · Begin at Level 1 on Veteran difficulty. Every encounter is manual, including ordinary battles. Reuses the original dungeon maps.',unlock:'deep'}
};
const CAMPAIGN_UNLOCK_KEY='sanctum_campaign_unlocks_v1';
let selectedCampaign='sanctum',draftCampaign='sanctum',draftPreserve=false;
function campaignId(s=state){return Object.hasOwn(CAMPAIGNS,s?.campaign)?s.campaign:'sanctum';}
function campaignProfile(){
 const out={sanctum:false,deep:false,archive:false,iron:false};
 try{const raw=JSON.parse(localStorage.getItem(CAMPAIGN_UNLOCK_KEY)||'{}');for(const k of Object.keys(out))out[k]=raw[k]===true;}catch(e){}
 const inspect=s=>{if(!s)return;const id=campaignId(s);
  if(s.dungeonVersion===DUNGEON_VERSION&&s.bossDefeated&&id!=='archive'){out.sanctum=true;if(id==='iron')out.iron=true;}
  if(s.dungeonVersion===DUNGEON_VERSION&&s.defeatedGuardians?.[7]){out.deep=true;if(id==='archive')out.archive=true;}
 };
 inspect(state);try{inspect(readAutosave());}catch(e){}try{readNamedSaves().forEach(slot=>inspect(slot.snapshot));}catch(e){}
 return out;
}
function rememberCampaignUnlocks(){try{localStorage.setItem(CAMPAIGN_UNLOCK_KEY,JSON.stringify(campaignProfile()));}catch(e){}}
function campaignUnlocked(id,p=campaignProfile()){return Object.hasOwn(CAMPAIGNS,id)&&(!CAMPAIGNS[id].unlock||p[CAMPAIGNS[id].unlock]);}
function refreshCampaignSelector(){
 const p=campaignProfile(),el=document.getElementById('campaign-picker');if(!el)return;
 if(!campaignUnlocked(selectedCampaign,p))selectedCampaign='sanctum';
 el.innerHTML=Object.entries(CAMPAIGNS).map(([id,c])=>'<option value="'+id+'" '+(campaignUnlocked(id,p)?'':'disabled')+'>'+c.name+(campaignUnlocked(id,p)?'':' · Locked — '+(id==='archive'?'defeat Malakor':'finish the deeper story'))+'</option>').join('');
 el.value=selectedCampaign;document.getElementById('campaign-description').textContent=CAMPAIGNS[selectedCampaign].description;
 const diff=document.getElementById('difficulty-picker');diff.disabled=selectedCampaign==='iron';if(selectedCampaign==='iron'){diff.value='veteran';selectDifficulty('veteran');}
}
function selectCampaign(id){if(!campaignUnlocked(id))return false;selectedCampaign=id;refreshCampaignSelector();return true;}
function preservePreviousCampaign(){
 try{rememberCampaignUnlocks();const previous=readAutosave();if(!previous)return true;const slots=readNamedSaves();
  // Do not duplicate an already archived exact checkpoint.
  if(slots.some(slot=>JSON.stringify(slot.snapshot)===JSON.stringify(previous)))return true;
  const name=uniqueReplayName(slots,'Checkpoint · '+CAMPAIGNS[campaignId(previous)].name);
  slots.push({id:'save-'+Date.now().toString(36)+'-'+(++saveSequence).toString(36),name,snapshot:previous});writeNamedSaves(slots);return true;
 }catch(e){showMessage('Could not archive the previous autosave. New campaign not started.',4000);return false;}
}
function startSelectedCampaign(){if(!campaignUnlocked(selectedCampaign)||!preservePreviousCampaign())return false;return startNewGame(selectedCampaign);}
function showCampaignMenu(){
 if(battle)return false;if(state&&document.getElementById('title-screen').classList.contains('hidden')&&!saveGame(false))return false;rememberCampaignUnlocks();closeModal();
 for(const id of ['end-screen','char-create-screen','town-screen','battle-overlay'])document.getElementById(id).classList.add('hidden');
 document.getElementById('title-screen').classList.remove('hidden');refreshCampaignSelector();return true;
}
function prepareCampaign(s,id){
 s.campaign=id;s.highlights={};if(id==='iron')s.difficulty='veteran';
 if(id!=='archive')return s;
 s.floor=6;const p=townReturnPoint(6);s.x=p.x;s.y=p.y;s.dir=FLOORS[6].startDir;s.quests.deepest=6;s.gold=1100;
 s.inventory=[{id:'greater_tonic',qty:6},{id:'greater_mana',qty:5},{id:'revive_elixir',qty:3},{id:'antidote',qty:3},{id:'scroll_return',qty:2}];
 const kits={Fighter:{weapon:'duskblade',armor:'sentinel_plate',offhand:'moonstone_buckler',accessory:'eclipse_charm'},Rogue:{weapon:'shadow_dirk',armor:'nightweave',offhand:null,accessory:'astral_locket'},Cleric:{weapon:'aurora_mace',armor:'nightweave',offhand:'moonstone_buckler',accessory:'lanternkeeper_seal'},Mage:{weapon:'starfall_staff',armor:'cloak_embers',offhand:'silver_tome',accessory:'astral_locket'}};
 const known={Mage:['lightning_arc','fireball','ice_prison','firestorm','meteor','reveal_secrets'],Cleric:['purify','radiant_pulse','cleansing_wave','resurrection','divine_bulwark','radiant_spear'],Rogue:['shadowstep','assassinate','shadow_recall'],Fighter:['cleave']};
 for(const h of s.party){
  for(let l=1;l<12;l++){h.maxHp+={Fighter:7,Rogue:5,Cleric:5,Mage:4}[h.role];h.maxMp+={Fighter:2,Rogue:2,Cleric:4,Mage:5}[h.role];h.base.atk+=2;h.base.mag+=2;h.base.def++;h.base.res++;h.base.spd++;}
  h.lv=12;h.xp=0;h.nextXp=xpRequired(h.role,12);h.sp=12;h.equip={...kits[h.role]};
  const learned=(known[h.role]||[]).filter(id=>SKILLS[id]&&!h.skills.includes(id));h.skills.push(...learned);h.spellPicks=spellcaster(h)?Math.max(0,11-learned.length):0;h.hp=getHeroStats(h,false).maxHp;h.mp=getHeroStats(h,false).maxMp;
 }
 s.journal=['A new expedition into the Archive of Lost Names begins. Earlier campaign progress is not copied.'];return s;
}
let combatPacing = 'normal';
const EXPEDITION_EVENTS = [
  {id:'lantern', floor:0, x:3, y:3, title:'The Drowned Lantern', clue:'A pale light leaks from a bronze lantern. Something taps against its glass, waiting to be freed.', safe:'Study the lantern', safeText:'The light traces a hidden inscription. A small cache contains a Mana Potion and 20 gold.', safeLoot:'mp_potion', safeGold:20, challenge:'Break the seal', foes:['slime','goblin'], reward:'lucky_coin', rewardGold:45},
  {id:'reliquary', floor:1, x:5, y:5, title:'The Ashbound Reliquary', clue:'A soot-black coffer whispers the names of fallen travelers. Its bronze clasp is still warm.', safe:'Search the alcove', safeText:'You recover a Revive Elixir and 35 gold from the rubble.', safeLoot:'revive_elixir', safeGold:35, challenge:'Open the reliquary', foes:['mimic','skeleton'], reward:'runed_buckler', rewardGold:80},
  {id:'watcher', floor:2, x:7, y:4, title:'Echo of the Watcher', clue:'A silver reflection moves against the direction of your torch. The mirror offers a gift, or a trial.', safe:'Accept the small gift', safeText:'The reflection leaves a Mana Potion and 50 gold behind.', safeLoot:'mp_potion', safeGold:50, challenge:'Face the reflection', foes:['wraith','mimic'], reward:'archmage_sigil', rewardGold:120}
,
  {id:'watch_bell',floor:0,x:1,y:5,title:'The Watch Bell',clue:'A bronze bell hangs from a cracked lintel. A faded tally records the last watch. You can remove the candle box quietly — or ring the bell and face the echoes of the watch.',safe:'Take the candle box',safeText:'The candle box holds a Mana Potion and 15 gold.',safeLoot:'mp_potion',safeGold:15,challenge:'Ring the watch bell',foes:['skeleton','goblin'],reward:'iron_broadsword',rewardGold:45},
  {id:'ossuary_seal',floor:0,x:3,y:14,title:'The Sealed Ossuary',clue:'The lid of an ancient ossuary is secured by an oath knot. A small medicine pouch lies outside. The deeper vault stirs when touched.',safe:'Recover the medicine pouch',safeText:'You recover a Health Potion and 20 gold without disturbing the dead.',safeLoot:'hp_potion',safeGold:20,challenge:'Break the oath knot',foes:['skeleton','skeleton','wraith'],reward:'runed_buckler',rewardGold:55}
];
// Living dungeon: stable authored encounters plus floor-specific, weighted discoveries.
// A resolved key is never reused; merchants retain their own finite inventories.
const LIVING_FIXED=[
  {id:'cartographer',floor:0,x:13,y:3,kind:'aid',title:'Ilyra, the Lost Cartographer',intro:'A wounded mapmaker grips a torn chart. “The Warden guards the way east. Please, a little medicine.”',clue:'Ilyra: The eastern wing has a shrine near its southern passage. Open the lower sluice before the upper to drain the crypt.'},
  {id:'merchant',floor:1,x:13,y:4,kind:'merchant',title:'Nim’s Traveling Lantern',intro:'A lantern swings above a traveling merchant’s tiny stall. Nim deals in supplies, never promises. “Close the furnace fuel before opening its exhaust.”'},
  {id:'prisoner',floor:2,x:13,y:3,kind:'prisoner',title:'The Prisoner of Glass',intro:'A lantern keeper is trapped inside an enchanted cage. A shadow guards the lock.',clue:'The keeper: The Regent’s reflections answer to radiant magic. For the mirror anchor: eye, moon, sun.'},
  {id:'rivals',floor:3,x:3,y:3,kind:'rivals',title:'The Copper Company',intro:'Four exhausted adventurers share a campfire. Their leader offers to swap stories, but eyes your supplies.',clue:'Copper Company: The Colossus counters reckless attacks when it braces. The vault’s counterweight accepts stone, not a person.'},
  {id:'spirit',floor:4,x:9,y:3,kind:'spirit',title:'The Keeper of Unspoken Names',intro:'A translucent figure recites names that have vanished from the kingdom’s records.',clue:'The Keeper: Malakor’s oath was broken long before the kingdom fell. Light the first and last braziers; leave the middle asleep.'},
  {id:'stranger',floor:5,x:15,y:9,kind:'stranger',title:'The Last Pilgrim',intro:'A hooded pilgrim waits in the dark. Beneath the cloak, something moves in time with your heartbeat.',clue:'The pilgrim: Malakor fears light, and his servants multiply when left unchecked. Remember those bound by the oath, then release them.'}
];
LIVING_FIXED.push(
 {id:'copper_return',floor:6,x:2,y:3,kind:'rivals',title:'The Copper Company Returns',intro:'The Copper Company has followed the broken oath into the archive. Share supplies and they promise to help at the Heart of Glass.',clue:'Turn the tide gate toward the archive, not the sea.'},
 {id:'archive_keeper',floor:7,x:3,y:2,kind:'aid',title:'The Last Archivist',intro:'A salt-stained archivist grips the records of the lost city. Medicine will let her decipher the inner chamber.',clue:'The prism opens when the blue shard is aligned before the violet shard.'}
);
const LIVING_DYNAMIC=[
  {id:'envoy',kind:'envoy',title:'The Truce Lantern',intro:'An armored dungeon envoy raises an unlit lantern. “Pay for passage, or challenge our escort. The choice is yours.”',clue:'The envoy’s scouts mark a short truce; other travelers may trade more favorably.',weight:2,min:2},
  {id:'peddler',kind:'merchant',title:'A Lantern in the Dark',intro:'A quiet peddler emerges from a side passage, carrying a battered supply pack.',weight:3,min:0},
  {id:'cache',kind:'cache',title:'Abandoned Expedition Pack',intro:'A pack lies beside a broken sword. The buckles are intact, but claw marks cover the leather.',weight:5,min:0},
  {id:'camp',kind:'camp',title:'A Monster Encampment',intro:'Voices echo from a low fire. Supplies are stacked near the sleeping sentries.',clue:'Scouted camp: These creatures guard their supplies but can be avoided.',weight:4,min:0},
  {id:'wanderer',kind:'aid',title:'An Injured Wanderer',intro:'A traveler slumps against the wall, clutching an old expedition badge.',clue:'The traveler: Not every creature in the dungeon wants a fight.',weight:4,min:0},
  {id:'anomaly',kind:'spirit',title:'The Whispering Rift',intro:'A fissure of pale light pulses in the stone. A voice asks for an offering.',clue:'The rift: The old kingdom’s magic still binds the lower halls.',weight:3,min:1},
  {id:'impostor',kind:'stranger',title:'An Unfamiliar Scout',intro:'A stranger offers a shortcut, but casts no shadow in your torchlight.',clue:'The scout’s warning: An invitation may conceal an ambush.',weight:3,min:1},
  {id:'rivalparty',kind:'rivals',title:'A Rival Expedition',intro:'A rival party is searching the corridor. They lower their weapons, waiting to see what you do.',clue:'Rival expedition: Rest and resupply before challenging a floor guardian.',weight:3,min:1}
];
function newLivingState(){return {resolved:{},dynamic:{},patrols:{},stock:{},met:{},clues:[],reputation:0,lastDiscoveryStep:0,evaded:{}};}
function normalizeLiving(s){
  const old=s.living||{};
  s.living={...newLivingState(),...old};
  for(const key of ['resolved','dynamic','patrols','stock','met','evaded'])if(!s.living[key]||typeof s.living[key]!=='object'||Array.isArray(s.living[key]))s.living[key]={};
  if(!Array.isArray(s.living.clues))s.living.clues=[];
  s.living.reputation=Math.max(-10,Math.min(10,Number(s.living.reputation)||0));
  s.living.lastDiscoveryStep=Number(s.living.lastDiscoveryStep)||0;
}
function livingFixedKey(e){return 'fixed:'+e.id;}
function dynamicKey(f,e){return 'dynamic:'+f+':'+e.id;}
function livingAt(f,x,y,s=state){
  if(!s?.living)return null;
  const L=s.living;
  const fixed=LIVING_FIXED.find(e=>e.floor===f&&e.x===x&&e.y===y&&!L.resolved[livingFixedKey(e)]);
  if(fixed)return {...fixed,key:livingFixedKey(fixed)};
  const d=L.dynamic[f];
  if(d&&d.x===x&&d.y===y&&!L.resolved[d.key]){
    const def=LIVING_DYNAMIC.find(e=>e.id===d.id);if(def)return {...def,...d,floor:f};
  }
  const p=L.patrols[f],key='patrol:'+f;
  if(p&&p.x===x&&p.y===y&&!L.resolved[key]&&(L.evaded[key]||0)<=s.stats.steps)
    return {key,id:'patrol',floor:f,x,y,kind:'patrol',title:'Roaming Patrol',intro:'A patrol turns the corner. You have a heartbeat to choose how to respond.'};
  return null;
}
function livingHere(){return livingAt(state.floor,state.x,state.y);}
function livingTile(f,x,y){
  return BASE_DUNGEON_GRIDS[f]?.[y]?.[x]===0 &&
    !EXPEDITION_EVENTS.some(e=>e.floor===f&&e.x===x&&e.y===y)&&
    !LIVING_FIXED.some(e=>e.floor===f&&e.x===x&&e.y===y)&&
    !QUESTS.some(q=>q.floor===f&&q.x===x&&q.y===y)&&
    !explorationAt(f,x,y)&&
    !(state.living.dynamic[f]?.x===x&&state.living.dynamic[f]?.y===y);
}
function livingClue(text){if(text&&!state.living.clues.includes(text))state.living.clues.push(text);}
function livingReputation(n){state.living.reputation=Math.max(-10,Math.min(10,state.living.reputation+n));}
function livingFoes(e){
  const f=e.floor;
  if(e.kind==='prisoner')return ['wraith','skeleton'];
  const groups=[['goblin','goblin'],['goblin','skeleton'],['wraith','skeleton'],['iron_revenant','assassin'],['gloom_stalker','necromancer'],['hollow_drake','necromancer']];
  if(e.kind==='cache')return f===0?['goblin']:['mimic'];
  return groups[f]|| (f===6?['salt_husk','tide_witch']:['crystal_hound','rift_scribe']);
}
function advancePatrol(){
  const f=state.floor,L=state.living,key='patrol:'+f;
  if(L.resolved[key]||state.stats.steps<12)return;
  if(!L.patrols[f]){
    // Select a connected open-room tile, distant from the party, not a special tile.
    const candidates=BASE_DUNGEON_GRIDS[f].flatMap((row,y)=>row.map((_,x)=>({x,y}))).filter(p=>livingTile(f,p.x,p.y)&&Math.abs(p.x-state.x)+Math.abs(p.y-state.y)>=5&&DIR_VEC.some(d=>livingTile(f,p.x+d.x,p.y+d.y)));
    if(candidates.length)L.patrols[f]=candidates[Math.floor(Math.random()*candidates.length)];
    return;
  }
  const p=L.patrols[f];
  if(p.x===state.x&&p.y===state.y)return;
  if(state.stats.steps%2!==0)return;
  const options=DIR_VEC.map(d=>({x:p.x+d.x,y:p.y+d.y})).filter(q=>livingTile(f,q.x,q.y));
  if(options.length){
    // High encounter pressure makes patrols more likely to investigate the party.
    options.sort((a,b)=>Math.abs(a.x-state.x)+Math.abs(a.y-state.y)-Math.abs(b.x-state.x)-Math.abs(b.y-state.y));
    L.patrols[f]=Math.random()<encounterPressure()*.65?options[0]:options[Math.floor(Math.random()*options.length)];
  }
}
function spawnLivingEncounter(){
  const f=state.floor,L=state.living;
  if(state.stats.wins===0||state.stats.steps-L.lastDiscoveryStep<18||!livingTile(f,state.x,state.y)||livingHere()||(L.patrols[f]?.x===state.x&&L.patrols[f]?.y===state.y))return false;
  // At most one unresolved dynamic discovery per floor; all types have a unique floor key.
  if(L.dynamic[f]&&!L.resolved[L.dynamic[f].key])return false;
  const pool=LIVING_DYNAMIC.filter(e=>e.min<=f&&!L.resolved[dynamicKey(f,e)]);
  if(!pool.length)return false;
  const weights=pool.map(e=>Math.max(1,e.weight+(e.kind==='aid'||e.kind==='merchant'?Math.max(0,L.reputation):0)+(e.kind==='camp'||e.kind==='stranger'?Math.round(encounterPressure()*3)+Math.max(0,-L.reputation):0)));
  let roll=Math.random()*weights.reduce((a,b)=>a+b,0),i=0;
  while(i<pool.length-1&&roll>=weights[i])roll-=weights[i++];
  const e=pool[i];L.dynamic[f]={id:e.id,key:dynamicKey(f,e),x:state.x,y:state.y};L.lastDiscoveryStep=state.stats.steps;return true;
}
function merchantStock(e){
  return state.living.stock[e.key]||=(e.floor<2?
    {hp_potion:{qty:3,price:27},mp_potion:{qty:2,price:38},antidote:{qty:2,price:20},revive_elixir:{qty:1,price:105}}:
    {greater_tonic:{qty:2,price:80},mp_potion:{qty:3,price:45},greater_mana:{qty:2,price:85},smoke_bomb:{qty:2,price:45},revive_elixir:{qty:1,price:125}});
}
function merchantPrice(item){const lantern=Math.max(0,questStanding().lantern);return Math.max(1,Math.round(item.price*(1-Math.max(0,state.living.reputation)*.025-Math.min(.10,lantern*.05))));}
function livingShareCost(e){
 const base=20+e.floor*15,prior=state.living.resolved['fixed:rivals'];
 return e.id==='copper_return'?Math.round(base*(prior==='Supplies shared'?.75:prior==='Supplies taken'?1.25:1)):base;
}
function livingChoices(e){
  const gold=e.kind==='rivals'?livingShareCost(e):20+e.floor*15, offering=25+e.floor*15;
  const potion=state.inventory.some(i=>i.id==='hp_potion'&&i.qty>0);
  switch(e.kind){
    case 'envoy':return [['parley','Negotiate passage · '+gold+'G','Avoid battle, gain goodwill and receive an intelligence report.',state.gold<gold],['fight','Challenge the escort','Fight for the usual encounter reward.'],['withdraw','Walk away','Avoid the envoy without gaining goodwill.']];
    case 'aid':return [['help','Give a Health Potion',e.id==='cartographer'?'Aid Ilyra: she leaves a protective ward for you at the Warden’s chamber.':'Aid the traveler; receive information and a small reward.',!potion],['talk','Ask about the dungeon','Learn what they saw, without spending supplies.'],['leave','Leave them','Return later.']];
    case 'prisoner':return [['fight','Break the cage','Fight the guardian and free the keeper.'],['talk','Speak through the glass','Record a clue; the cage remains closed.'],['leave','Return later','Avoid the guardian for now.']];
    case 'rivals':return [['share','Share '+gold+'G','Buy supplies for the other party; earn goodwill and a useful gift.',state.gold<gold],['talk','Exchange stories','Learn a clue and part peacefully.'],['threaten','Demand supplies','Take a small tribute at the cost of your reputation.'],['leave','Move on','Leave the party undisturbed.']];
    case 'spirit':return [['offer','Offer '+offering+'G','Receive a blessing and learn a secret.',state.gold<offering],['talk','Listen to the whisper','Record a clue without an offering.'],['leave','Leave the light','Return later.']];
    case 'stranger':return [['talk','Question the stranger','Challenge the stranger’s story and reveal a clue.'],['fight','Confront the stranger','Risk a hostile encounter for a reward.'],['withdraw','Withdraw','Leave the stranger behind.']];
    case 'cache':return [['search','Search carefully','Recover medicine and a little gold.'],['fight','Force open the locked compartment','Risk an encounter for a larger find.'],['withdraw','Leave the pack','Pass on this discovery.']];
    case 'camp':return [['talk','Scout the camp','Learn something and slip past without fighting.'],['fight','Raid the camp','Fight for the camp supplies.'],['withdraw','Sneak away','Avoid the camp entirely.']];
    case 'patrol':return [['fight','Stand and fight','Fight the patrol before it can move on.'],['hide','Hide in the shadows','A conscious Rogue can evade more reliably; failure starts a battle.'],['withdraw','Distract the patrol · '+gold+'G','Scatter coins to draw the patrol away safely.',state.gold<gold]];
    default:return [['leave','Close trade','Return to the dungeon.'],...(e.key.startsWith('dynamic:')?[['withdraw','Say farewell','The peddler moves on permanently.']]:[])];
  }
}
function openLivingEncounter(){
  const e=livingHere();if(!e||!canExplore())return;
  state.living.met[e.key]=true;markQuestLead(e);
  renderLivingEncounter(e);saveGame(false);
}
function renderLivingEncounter(e){
  document.getElementById('modal-overlay').classList.remove('hidden');
  document.getElementById('modal-title').textContent=e.title;
  const quest=QUESTS.find(q=>e.key==='fixed:'+q.contact&&questEntry(q.id)?.stage!=='completed');
  const merchantFate=e.key==='fixed:merchant'?questEntry('merchant_secret')?.outcome:null;
  const prior=state.living.resolved['fixed:rivals'];
  const greeting=e.id==='copper_return'&&prior==='Supplies shared'?'“Our debt to you is not forgotten. A reduced price will cover the supplies.”':e.id==='copper_return'&&prior==='Supplies taken'?'“We remember your threats. Supplies will cost more this time.”':merchantFate==='return'?'“You kept your word. The reserve is yours to browse.”':merchantFate==='expose'?'“The guild has my ledger now. I still trade in ordinary supplies.”':e.intro;
  const merchant=e.kind==='merchant'?Object.entries(merchantStock(e)).map(([id,item])=>{
    const price=merchantPrice(item);return `<div class="flex gap-2"><button onclick="buyLivingItem('${id}')" ${item.qty<=0||state.gold<price?'disabled':''} class="nav-btn flex-1 rounded-lg p-3 text-left disabled:opacity-40"><b class="rarity-${ITEMS[id].rarity}">${ITEMS[id].name}</b>${itemLabelsHTML(ITEMS[id])}<span class="block text-xs text-zinc-400">${itemStatsText(ITEMS[id])||ITEMS[id].desc} · ${price}G · ${item.qty} remaining</span></button>${merchantCompareButton(id)}</div>`;
  }).join(''):'';
  document.getElementById('modal-body').innerHTML=`<div class="${e.kind==='merchant'?'merchant-layout':'max-w-lg mx-auto'}"><div class="flex flex-col gap-3"><div class="glass-panel border border-teal-500/30 p-4 rounded-xl"><div class="text-xs uppercase tracking-wider text-teal-300 mb-2">${e.kind==='patrol'?'Hostile':e.kind==='merchant'?'Traveling merchant':'Dungeon encounter'}</div><p class="text-sm text-zinc-200 leading-relaxed">${greeting}</p></div>${e.kind==='merchant'?'<p class="text-xs text-amber-200">Party gold: '+state.gold+'G · Stock is limited</p>':''}${quest?`<button onclick="openQuestDetail('${quest.id}')" class="nav-btn p-3 rounded-lg text-left border-indigo-400/40"><b class="text-indigo-200">Quest: ${quest.title}</b></button>`:''}${merchant}${livingChoices(e).map(([id,label,detail,disabled])=>`<button onclick="chooseLivingAction('${id}')" ${disabled?'disabled':''} class="${id==='fight'?'gold-btn':'nav-btn'} p-3 rounded-lg text-left disabled:opacity-40"><b>${label}</b><span class="block text-xs opacity-75">${detail}</span></button>`).join('')}</div>${e.kind==='merchant'?`<aside id="living-merchant-gear-panel" class="merchant-gear-side">${merchantGearHTML()}</aside>`:''}</div>`;
}
function buyLivingItem(id){
  const e=livingHere();if(!e||e.kind!=='merchant'||battle||isModalClosed())return false;
  const item=merchantStock(e)[id];if(!item||item.qty<=0||state.gold<merchantPrice(item))return false;
  state.gold-=merchantPrice(item);item.qty--;addItemToInventory(id);logJourney(e.title+' — Purchased '+ITEMS[id].name+'.');updateHUD();renderLivingEncounter(e);saveGame(false);return true;
}
function resolveLiving(e,result,loot=null,gold=0){
  if(state.living.resolved[e.key])return false;
  state.living.resolved[e.key]=result;state.stats.discoveries++;
  if(loot)awardLoot(loot);state.gold+=gold;
  if(result!=='Withdrawn'&&result!=='Supplies taken')livingClue(e.clue);logJourney(e.title+' — '+result+(loot?' · '+ITEMS[loot].name:'')+(gold?' · '+gold+'G':''));
  return true;
}
function chooseLivingAction(action){
  const e=livingHere();if(!e||battle||isModalClosed())return false;
  const choice=livingChoices(e).find(c=>c[0]===action);if(!choice||choice[3])return false;
  closeModal();
  if(action==='leave'){updateHUD();saveGame(false);return true;}
  if(action==='fight'||(action==='hide'&&Math.random()>(state.party.some(h=>h.hp>0&&h.tree?.r_pathfinder)?.92:state.party.some(h=>h.role==='Rogue'&&h.hp>0)?.82:.52))){
    startBattle(livingFoes(e),false,null,null,false,e);return true;
  }
  if(e.kind==='patrol'){
    if(action==='withdraw')state.gold-=20+e.floor*15;
    state.living.evaded[e.key]=state.stats.steps+5;
    logJourney('Roaming patrol — evaded.');showMessage('The patrol moves past.',2200);updateHUD();saveGame(false);return true;
  }
  if(action==='talk'&&['aid','prisoner','spirit'].includes(e.kind)){
    if(!state.living.clues.includes(e.clue)){livingClue(e.clue);logJourney(e.title+' — '+e.clue);}showMessage(e.clue,4300);updateHUD();saveGame(false);return true;
  }
  let result='Passed by',loot=null,gold=0,xp=0;
  if(action==='parley'&&e.kind==='envoy'){state.gold-=20+e.floor*15;livingReputation(2);result='Truce negotiated';xp=22+e.floor*8;}
  else if(action==='help'){
    if(!removeItemFromInventory('hp_potion'))return false;livingReputation(2);result='Traveler aided';gold=15+e.floor*12;xp=30+e.floor*12;
  }else if(action==='share'){
    state.gold-=livingShareCost(e);livingReputation(1);result='Supplies shared';loot='mp_potion';xp=24+e.floor*10;
  }else if(action==='threaten'){livingReputation(-2);result='Supplies taken';loot='hp_potion';gold=10+e.floor*8;
  }else if(action==='offer'){
    state.gold-=25+e.floor*15;livingReputation(1);result='Blessing received';
    for(const h of state.party)if(h.hp>0)h.mp=Math.min(getHeroStats(h).maxMp,h.mp+8+e.floor*3);
    xp=30+e.floor*10;
  }else if(action==='search'){result='Pack recovered';loot=e.floor<2?'hp_potion':'greater_tonic';gold=15+e.floor*10;xp=20+e.floor*8;}
  else if(action==='talk'){result=e.kind==='stranger'?'Deception exposed':e.kind==='camp'?'Camp scouted':'Stories exchanged';xp=15+e.floor*8;}
  else if(action==='withdraw'){result='Withdrawn';}
  if(!resolveLiving(e,result,loot,gold))return false;
  updateHUD();saveGame(false);showMessage(result+(loot?' · '+ITEMS[loot].name:'')+(gold?' · +'+gold+'G':''),3200);
  if(xp)awardExpeditionXP(xp,result);return true;
}

// Narrative quests use stable IDs and immutable outcomes. All six are optional:
// the guardians and existing dungeon progression remain independent of quests.
const QUESTS=[
 {id:'cartographer',floor:0,x:14,y:2,contact:'cartographer',title:'The Missing Cartographer',artifact:'Ilyra’s waterlogged charts',hint:'Search the northern chamber of the eastern wing, near the cartographer.',
  lead:'Ilyra’s notes mention a floodgate beneath the keep. Her expedition vanished while mapping it. Recover her missing charts and decide who deserves the knowledge.',
  lore:'A chart bears Ilyra’s seal. Beneath the floodgate is a route labeled “Evacuation Passage.” Someone scratched out the names of the people who were meant to escape.',
  choices:[
   {id:'publish',label:'Return the charts to Oakhaven',desc:'Preserve the missing expedition’s record. Earn guild trust and a compass.',story:'The guild copies Ilyra’s maps and records the missing names. Other expeditions now know whom to search for.',gold:45,loot:'cartographer_compass',rep:1,faction:'guild',truth:1},
   {id:'sell',label:'Sell the secret routes privately',desc:'Earn more gold, but the expedition’s story remains hidden.',story:'A private collector pays for the routes. Ilyra’s missing companions remain unrecorded.',gold:100,rep:-1,faction:'lantern'}]},
 {id:'merchant_secret',floor:1,x:14,y:5,contact:'merchant',title:'The Merchant’s Secret',artifact:'The sealed ash ledger',hint:'Look for an abandoned ledger in the eastern wing, southeast of Nim’s lantern.',
  lead:'Nim once supplied the keep. A sealed ledger lists what was delivered before its fall. Find it: the goods may have been intended for more than ordinary commerce.',
  lore:'The ledger lists hundreds of spirit-lamps, charged crystals and salted rations. The last order is signed by Malakor, with a note: “No one leaves until the covenant is fulfilled.”',
  choices:[
   {id:'return',label:'Return the ledger to Nim',desc:'Gain Nim’s trust, unlock three discounted reserve items, and keep the trade records private.',story:'Nim admits the supplies sustained a failed ritual. They open a hidden reserve for trusted customers.',gold:35,rep:1,faction:'lantern',stock:true},
   {id:'expose',label:'Send the ledger to the guild',desc:'Reveal what happened and earn a substantial reward. Nim will not share the reserve.',story:'The guild names the suppliers and discovers that many had no choice. The records become public evidence.',gold:125,loot:'mp_potion',rep:1,faction:'guild',truth:1}]},
 {id:'debt',floor:2,x:14,y:3,contact:'prisoner',title:'A Debt to the Dead',artifact:'The mirror of forgotten names',hint:'A mirror stands east of the imprisoned lantern keeper.',
  lead:'The lantern keeper speaks of the dead whose names were stolen from the city records. Recover the names held in a fractured mirror.',
  lore:'The reflection is not your party: it is a crowd waiting at a sealed gate. Their names appear, one by one, and the last is the keeper’s sister.',
  trial:['wraith','skeleton'],
  choices:[
   {id:'remember',label:'Restore the names',desc:'Honor the dead. Gain the Lanternkeeper’s Seal, access to Oathlight, and magic protection against Malakor.',story:'The names are spoken aloud. The mirror clears, and the keeper promises that the dead will stand beside the party in the final chamber.',gold:40,loot:'lanternkeeper_seal',rep:2,faction:'keepers',truth:1,ward:true,spell:'oathlight'},
   {id:'bind',label:'Bind the echoes into a crystal',desc:'Take the concentrated energy as supplies and gold, at the cost of the dead’s trust.',story:'The mirror darkens. Its captured energy is valuable, but the keeper turns away from the party.',gold:135,loot:'greater_tonic',rep:-2,faction:'keepers',negative:true}]},
 {id:'heir',floor:3,x:9,y:8,contact:'rivals',title:'The Forgotten Heir',artifact:'A broken royal signet',hint:'Find the signet in the central chamber of the Iron Vault.',
  lead:'The Copper Company believes the sealed vault contains proof that the royal line survived the flood. They are not the only people looking for it.',
  lore:'A letter wrapped around a broken signet is signed by a young heir. “The crown is not worth the lives of the city. I asked Malakor to open the gates. He refused.”',
  choices:[
   {id:'share',label:'Entrust the evidence to the Copper Company',desc:'Share the discovery, earn a signet, and have the company open a hidden route across the northern vault.',story:'The company swears to carry the heir’s letter to Oakhaven. They open a concealed east-west passage between the two northeastern vault chambers.',gold:60,loot:'copper_signet',rep:1,faction:'guild',truth:1,shortcut:true},
   {id:'claim',label:'Keep the signet and claim the reward',desc:'Keep the valuable signet and extra gold. The company leaves the concealed passage closed.',story:'The party keeps the proof. The Copper Company withdraws its offer to open the vault passage.',gold:180,loot:'copper_signet',rep:-1,faction:'guild',negative:true}]},
 {id:'seal',floor:4,x:15,y:3,contact:'spirit',title:'The Broken Seal',artifact:'The cracked eclipse seal',hint:'Seek the cracked seal in the northeastern chamber of the Eclipse Labyrinth.',
  lead:'The Keeper knows that a ritual once held the city’s restless souls. The seal has split, and its power is feeding the Sanctum below.',
  lore:'The seal reveals the original oath: keep the people safe until dawn. Malakor changed a single line, binding the souls of the city to his own life.',
  trial:['gloom_stalker','necromancer'],
  choices:[
   {id:'mend',label:'Repair the seal',desc:'Weakens Malakor before the final battle and unlocks the Seal Ward spell for Mages.',story:'The repaired seal cuts one of Malakor’s streams of power. The Keeper’s whisper becomes a clear voice.',gold:80,loot:'revive_elixir',rep:2,faction:'keepers',truth:1,weakness:.06,spell:'seal_ward'},
   {id:'siphon',label:'Draw power from the fracture',desc:'Gain a rare charm and gold, while leaving Malakor’s connection intact.',story:'The fracture burns brightly as the party draws its energy into a charm. The Sanctum continues feeding on the city’s souls.',gold:175,loot:'eclipse_charm',rep:-2,faction:'keepers',negative:true}]},
 {id:'betrayal',floor:5,x:14,y:9,contact:'stranger',title:'The Lich’s Betrayal',artifact:'Malakor’s final testament',hint:'Read the testament near the Last Pilgrim, in the eastern middle chamber of the Sanctum.',
  lead:'The Last Pilgrim guards Malakor’s testament. Other discoveries may reveal a way to break the lich’s oath before facing him.',
  lore:'“I could not save the city before dawn. I would not let the dead depart. If I kept them, I told myself, I could still save them.” The testament ends with an oath that makes the lich and his prisoners one.',
  choices:[
   {id:'release',label:'Speak the city’s true history',desc:'Requires two earlier truth-bearing outcomes. Release the trapped souls, weakening Malakor further.',story:'The names, charts and testimony answer the oath. The city’s prisoners begin to leave, and the binding tears apart.',gold:100,loot:'revive_elixir',rep:2,faction:'keepers',truth:1,weakness:.08,requiresTruth:2},
   {id:'shatter',label:'Break the testament’s binding',desc:'No earlier quests required. Destroy the binding and face Malakor without additional help.',story:'The testament splits into ash. Its remaining magic disperses, but Malakor still holds the souls until his defeat.',gold:75,loot:'greater_tonic',faction:'guild'},
   {id:'claim',label:'Claim the final testament',desc:'Take a powerful artifact and extra gold. The ancient oath remains intact.',story:'The party claims the last testament, and Malakor’s oath survives until he falls.',gold:230,loot:'archmage_sigil',rep:-2,faction:'keepers',negative:true}]}
];
// The Fallen Crown is a separate, optional four-chapter late-game narrative.
// Stable quest IDs, existing quest state and authored walkable sites keep older
// campaigns intact. Choices affect the final relic and the deep ending.
QUESTS.push(
 {id:'crown_witness',crown:true,floor:4,x:5,y:1,title:'The Crown’s Witness',artifact:'The coronation witness roll',
  hint:'Search the northeastern corner of the entrance chamber (5, 1).',
  lead:'The lost kingdom did not fall in a single night. A witness roll records what the court knew before Malakor sealed the gates.',
  lore:'Three councilors signed the order to close the gates; a fourth refused. The witness roll carries the seal of a child who would never become queen.',
  choices:[
   {id:'preserve',label:'Preserve the witness roll',desc:'Keep the names intact for the final reckoning. Gain a tonic and 95 gold.',story:'The witness roll is sealed against the damp. The voices of the court will be heard again.',gold:95,loot:'greater_tonic',crownTruth:true},
   {id:'trade',label:'Trade the court’s secrets',desc:'Take 175 gold and a mana potion. This account will not support a restored crown.',story:'The names are bartered away; only the seal is retained.',gold:175,loot:'mp_potion'}]},
 {id:'crown_reliquary',crown:true,requires:['crown_witness'],floor:5,x:5,y:4,title:'The Empty Reliquary',artifact:'The heir’s broken circlet',
  hint:'Investigate the southeast edge of the entrance chamber (5, 4).',
  lead:'The witness roll points toward a reliquary beneath the Sanctum. The heir’s circlet was hidden before the final seal was closed.',
  lore:'The empty reliquary holds a sliver of gold and a command to safeguard the survivors, not the throne. A spectral watch still obeys the order.',
  trial:['iron_revenant','necromancer','gloom_stalker'],trialRequired:true,
  choices:[
   {id:'preserve',label:'Honor the heir’s command',desc:'Preserve the circlet as proof. Receive a Revive Elixir and 130 gold.',story:'The circlet is wrapped in linen; its promise to the survivors is preserved.',gold:130,loot:'revive_elixir',crownTruth:true},
   {id:'trade',label:'Break the circlet’s seal for power',desc:'Take an Astral Locket and 220 gold. The heir’s command will be lost.',story:'The circlet’s power passes into a locket. The final inscription fades.',gold:220,loot:'astral_locket'}]},
 {id:'crown_archive',crown:true,requires:['crown_reliquary'],floor:6,x:4,y:4,title:'The Unwritten Names',artifact:'The drowned evacuation register',
  hint:'Search the southeast corner of the Archive of Lost Names entrance chamber (4, 4).',
  lead:'The circlet points to the drowned city’s evacuation register. The archive may reveal who survived, and who was deliberately forgotten.',
  lore:'A register names the ferrymen who carried children through the floodgate. It records a second route and a message: “Let the crown be a promise, never a chain.”',
  trial:['salt_husk','tide_witch','rift_scribe'],
  choices:[
   {id:'preserve',label:'Record the survivors',desc:'Preserve the register for the final reckoning. Receive Rune Dust and 155 gold.',story:'The names are copied into waterproof pages so the surviving families can be found.',gold:155,loot:'rune_dust',crownTruth:true},
   {id:'trade',label:'Keep the archive’s vault cipher',desc:'Gain a Tempered Guard and 250 gold instead; the names remain unread.',story:'A valuable cipher is recovered, but the register stays submerged.',gold:250,loot:'tempered_guard'}]},
 {id:'crown_reckoning',crown:true,requires:['crown_archive'],floor:7,x:5,y:3,title:'The Fallen Crown',artifact:'The crown of the drowned kingdom',
  hint:'Find the crown’s pedestal at the eastern edge of the first chamber (5, 3).',
  lead:'The fragments of the royal story converge in the Shattered Firmament. At the crown’s pedestal, its last guardians will test the party’s claim.',
  lore:'The crown is weightless until lifted. Within its broken arc are the memories of the lost kingdom: a promise to the living, and a warning against power without mercy.',
  trial:['crystal_hound','rift_scribe','tide_witch','salt_husk'],trialRequired:true,
  choices:[
   {id:'restore',label:'Restore the Crown of Remembrance',desc:'Requires two preserved records. Earn the defensive legendary Crown of Remembrance; the living party begins its Heart of Glass battle with a two-turn magic ward.',story:'The crown is restored as a memorial, not a throne. The names of the kingdom return to the public record.',gold:180,loot:'crown_remembrance',requiresCrownTruth:2},
   {id:'reforge',label:'Reforge the Crown of Embers',desc:'No preserved records required. Earn the offensive legendary Crown of Embers and 300 gold. No additional guardian ward.',story:'The crown is melted and reforged into a relic of the party’s choosing. The kingdom’s last royal emblem is gone.',gold:300,loot:'crown_embers'}]}
);
QUESTS.push(
 {id:'archive_names',campaignOnly:'archive',floor:6,x:4,y:4,title:'The Lost Names',artifact:'Water-stained register',hint:'Investigate the entrance chamber at (4, 4).',lead:'The Keepers sent this new expedition to recover the names of families displaced by the fall of the kingdom.',lore:'The damaged register holds hundreds of names. A fragile ward binds the remaining ink.',trial:['salt_husk','tide_witch','rift_scribe'],trialRequired:true,choices:[
  {id:'preserve',label:'Copy the names',desc:'Preserve the record for the Keepers. Gain 220G and a Greater Health Tonic.',story:'The names survive in a new ledger.',gold:220,loot:'greater_tonic',archiveTruth:true},
  {id:'trade',label:'Recover the ward crystal',desc:'Take the arcane crystal for its value instead. Gain 360G and a Greater Mana Potion.',story:'The ward crystal is recovered, but the remaining ink fades.',gold:360,loot:'greater_mana'}]},
 {id:'archive_last_vow',campaignOnly:'archive',requires:['archive_names'],floor:7,x:5,y:3,title:'The Last Testament',artifact:'The Keeper’s sealed testament',hint:'Find the testament at (5, 3) in the Shattered Firmament.',lead:'The register points to the Keeper’s testament, a final plea to release the forgotten.',lore:'The last Keeper asked that no one lay claim to the memory of the dead.',trial:['crystal_hound','rift_scribe','tide_witch','salt_husk'],trialRequired:true,choices:[
  {id:'restore',label:'Honor the Keeper’s vow',desc:'Receive the Crown of Remembrance and a protective ward against the Heart of Glass.',story:'The recovered testament restores the Keeper’s promise.',gold:180,loot:'crown_remembrance',requiresArchiveTruth:true},
  {id:'reforge',label:'Make a new vow',desc:'Receive the Crown of Embers, favoring power over protection.',story:'The expedition forges its own future from the recovered fragments.',gold:300,loot:'crown_embers'}]}
);
function questInCampaign(q,s=state){return q.campaignOnly?campaignId(s)===q.campaignOnly:campaignId(s)!=='archive';}
function questUnlocked(q,s=state){return questInCampaign(q,s)&&(q.requires||[]).every(id=>!!questOutcome(id,s));}
function crownTruth(s=state){return QUESTS.filter(q=>q.crown).reduce((n,q)=>n+(questOutcome(q.id,s)?.crownTruth?1:0),0);}
function crownEpilogue(){
 const ending=questOutcome('crown_reckoning');
 return ending?' '+ending.story:'';
}
function crownArcHTML(){
 if(campaignId()==='archive')return '';
 const stages=QUESTS.filter(q=>q.crown),complete=stages.filter(q=>questOutcome(q.id)).length;
 return '<section class="glass-panel rounded-xl border border-amber-400/45 p-3"><div class="flex justify-between gap-2"><b class="font-display text-amber-200">The Fallen Crown · Story Arc</b><span class="text-xs text-zinc-300">'+complete+'/4 chapters</span></div><p class="text-xs text-zinc-300 mt-1">Discover the fate of the lost royal line, beginning in Dungeon Level 5. Preserve at least two records to unlock the Crown of Remembrance. '+crownTruth()+'/3 records preserved.</p><div class="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">'+stages.map(q=>{const available=questAccessible(q),e=questEntry(q.id),completed=!!questOutcome(q.id);return '<div class="rounded bg-black/30 p-2 flex items-center justify-between gap-2"><div><b class="text-sm '+(completed?'text-emerald-200':available?'text-amber-100':'text-zinc-400')+'">'+FLOORS[q.floor].code+' · '+(available||e?q.title:'Undiscovered chapter')+'</b><p class="text-xs text-zinc-400">'+(completed?'Completed':e?.stage==='ready'?'Decision ready':e?.stage==='active'?'In progress':available?'Available':'Locked')+'</p></div>'+(available?'<button class="nav-btn px-2 py-1 rounded text-xs shrink-0" onclick="openQuestDetail(\''+q.id+'\')">View</button>':'')+'</div>';}).join('')+'</div></section>';
}

const QUEST_FACTIONS={guild:'Oakhaven Guild',lantern:'Lantern Traders',keepers:'Keepers of Memory'};
function newQuestState(){return {version:1,deepest:0,entries:{},tracked:null};}
function questDefinition(id){return QUESTS.find(q=>q.id===id);}
function questEntry(id,s=state){return s?.quests?.entries?.[id]||null;}
function questOutcome(id,s=state){const e=questEntry(id,s),q=questDefinition(id);return e?.stage==='completed'?q?.choices.find(c=>c.id===e.outcome):null;}
function normalizeQuests(s){
  const old=s.quests&&typeof s.quests==='object'?s.quests:{};
  const entries={};
  for(const q of QUESTS){const e=old.entries?.[q.id];if(e&&['active','ready','completed'].includes(e.stage)){
    if(e.stage==='completed'&&!q.choices.some(c=>c.id===e.outcome))continue;
    entries[q.id]={stage:e.stage,outcome:e.stage==='completed'?e.outcome:null,proof:e.proof==='trial'?'trial':e.proof==='study'?'study':null};
  }}
  const explored=(s.explored||[]).reduce((n,f,i)=>f.some(row=>row.some(Boolean))?Math.max(n,i):n,0);
  s.quests={version:1,deepest:Math.min(FLOORS.length-1,Math.max(s.floor,explored,Number(old.deepest)||0)),entries,tracked:QUESTS.some(q=>q.id===old.tracked)?old.tracked:null};
  // An old contact meeting unlocks the lead, never fabricates a recovered relic or reward.
  for(const q of QUESTS)if(!entries[q.id]&&(s.living.met['fixed:'+q.contact]||s.living.resolved['fixed:'+q.contact]))entries[q.id]={stage:'active',outcome:null,proof:null};
}
function questTruth(s=state){return QUESTS.reduce((n,q)=>n+(q.id==='betrayal'?0:questOutcome(q.id,s)?.truth||0),0);}
function questStanding(s=state){
  const standing={guild:0,lantern:0,keepers:0};
  for(const q of QUESTS){const c=questOutcome(q.id,s);if(c?.faction)standing[c.faction]+=c.negative?-1:1;}
  return standing;
}
function questAt(f,x,y,s=state){return QUESTS.find(q=>questUnlocked(q,s)&&q.floor===f&&q.x===x&&q.y===y&&questEntry(q.id,s)?.stage!=='completed'&&(q.floor>=4||questEntry(q.id,s)?.stage!=='ready'))||null;}
function questContactAt(f,x,y,s=state){
  const contact=LIVING_FIXED.find(e=>e.floor===f&&e.x===x&&e.y===y);
  return contact?QUESTS.find(q=>q.contact===contact.id&&questEntry(q.id,s)?.stage!=='completed')||null:null;
}
function questLocation(q){return state.floor===q.floor&&state.x===q.x&&state.y===q.y;}
function questContactLocation(q){const c=LIVING_FIXED.find(e=>e.id===q.contact);return !!c&&state.floor===c.floor&&state.x===c.x&&state.y===c.y;}
function inQuestTown(){return !document.getElementById('town-screen').classList.contains('hidden');}
function questCanAct(){return !!state&&!battle&&document.getElementById('title-screen').classList.contains('hidden')&&document.getElementById('end-screen').classList.contains('hidden')&&document.getElementById('char-create-screen').classList.contains('hidden');}
function questAccessible(q){return questUnlocked(q)&&(q.floor<=state.quests.deepest||state.floor===q.floor);}
function activateQuest(id){
  const q=questDefinition(id);if(!q||!questCanAct()||!questAccessible(q))return false;
  if(!questEntry(id)){
    if(!inQuestTown()&&!questContactLocation(q)&&!questLocation(q))return false;
    state.quests.entries[id]={stage:'active',outcome:null,proof:null};if(!state.quests.tracked)state.quests.tracked=id;
    logJourney('Quest begun: '+q.title);saveGame(false);
  }return true;
}
function markQuestLead(e){
  if(!e.key.startsWith('fixed:'))return;
  const q=QUESTS.find(q=>q.contact===e.id);if(q&&!questEntry(q.id))activateQuest(q.id);
}
function questChoicesHTML(q){
  return q.choices.map(c=>{
    const locked=!!((c.requiresTruth&&questTruth()<c.requiresTruth)||(c.requiresCrownTruth&&crownTruth()<c.requiresCrownTruth)||(c.requiresArchiveTruth&&!questOutcome('archive_names')?.archiveTruth));
    const reward=[c.gold?c.gold+'G':null,c.loot?itemNameWithRarity(ITEMS[c.loot]):null,c.spell?SKILLS[c.spell].name+' unlocked':null].filter(Boolean).join(' · ');
    return `<button onclick="chooseQuestOutcome('${q.id}','${c.id}')" ${locked?'disabled':''} class="nav-btn p-3 rounded-lg text-left disabled:opacity-40"><b class="text-amber-100">${c.label}</b><span class="block text-xs text-zinc-300 mt-1">${c.desc}</span><span class="block text-[10px] text-emerald-300 mt-1">${reward}${locked?' · '+(c.requiresArchiveTruth?'Preserve the register first':c.requiresCrownTruth?crownTruth()+'/'+c.requiresCrownTruth+' crown records':questTruth()+'/'+c.requiresTruth+' truth records'):''}</span></button>`;
  }).join('');
}
function openQuestDetail(id){
  const q=questDefinition(id);if(!q||!questCanAct()||!questAccessible(q))return false;
  const e=questEntry(id),stage=e?.stage||'unstarted',site=!inQuestTown()&&questLocation(q);
  const contact=!inQuestTown()&&questContactLocation(q);
  const claim=stage==='ready'&&(contact||(q.floor>=4&&site)||(inQuestTown()&&q.floor<4));
  const completed=questOutcome(id);
  document.getElementById('modal-overlay').classList.remove('hidden');
  document.getElementById('modal-title').textContent=q.title;
  document.getElementById('modal-body').innerHTML=`<div class="max-w-xl mx-auto flex flex-col gap-3">
    <div class="glass-panel rounded-xl p-4 border border-indigo-400/30"><p class="text-xs uppercase tracking-wider text-indigo-300 mb-2">${FLOORS[q.floor].code} · ${stage==='completed'?'Completed':stage==='ready'?'Evidence recovered':stage==='active'?'Active':'Available'}</p><p class="text-sm text-zinc-200 leading-relaxed">${q.lead}</p></div>
    ${stage==='unstarted'&&(site||contact||inQuestTown())?`<button onclick="beginQuestFromUI('${id}')" class="gold-btn p-3 rounded-lg">Begin quest</button>`:''}
    ${stage==='active'?`<p class="text-xs text-zinc-300"><b class="text-indigo-200">Objective:</b> ${q.hint}</p>`:''}
    ${stage==='active'&&site?`<div class="glass-panel p-4 rounded-xl border border-indigo-400/20"><h4 class="font-display font-bold text-indigo-200 mb-2">${q.artifact}</h4><p class="text-sm text-zinc-200">${q.lore}</p></div>${q.trialRequired?'':`<button onclick="recoverQuestRelic('${id}')" class="gold-btn p-3 rounded-lg">Recover the evidence</button>`}${q.trial?`<button onclick="beginQuestTrial('${id}')" class="nav-btn p-3 rounded-lg text-left"><b>Challenge the guarding echoes</b><span class="block text-xs text-zinc-400">${q.trialRequired?'Required trial · evidence recovered on victory. You may retreat and return.':'Optional battle · additional XP on quest completion. Evidence remains available if you flee.'}</span></button>`:''}`:''}
    ${stage==='ready'||stage==='completed'?`<div class="glass-panel p-4 rounded-xl border border-indigo-400/20"><b class="text-indigo-200">${q.artifact}</b><p class="text-sm text-zinc-200 mt-2">${q.lore}</p>${e.proof==='trial'?'<p class="text-xs text-emerald-300 mt-2">Echo trial completed.</p>':''}</div>`:''}
    ${claim?`<p class="text-xs text-zinc-400">Choose one permanent outcome. All other options remain closed for this expedition.</p>${questChoicesHTML(q)}`:stage==='ready'?'<p class="text-xs text-zinc-300">Return to '+(q.floor<4?LIVING_FIXED.find(e=>e.id===q.contact)?.title+' or the Oakhaven quest board':'the discovery site or its contact')+' to make your decision.</p>':''}
    ${completed?`<div class="rounded-lg p-3 border border-emerald-500/35 bg-emerald-950/20"><b class="text-emerald-200">${completed.label}</b><p class="text-sm text-zinc-200 mt-1">${completed.story}</p></div>`:''}
    <div class="flex gap-2 flex-wrap"><button onclick="openQuestJournal()" class="nav-btn px-3 py-2 rounded text-xs">Quest journal</button><button onclick="closeModal()" class="nav-btn px-3 py-2 rounded text-xs">Close</button></div></div>`;
  return true;
}
function beginQuestFromUI(id){if(!activateQuest(id))return false;openQuestDetail(id);return true;}
function openQuestSite(q){if(!q||!questCanAct()||inQuestTown()||!questLocation(q))return false;activateQuest(q.id);return openQuestDetail(q.id);}
function finishQuestEvidence(id,proof){
  const q=questDefinition(id),e=questEntry(id);if(!q||!questUnlocked(q)||e?.stage!=='active'||q.trialRequired&&proof!=='trial')return false;
  e.stage='ready';e.proof=proof;state.stats.discoveries++;livingClue(q.artifact+': '+q.lore);logJourney(q.title+' — evidence recovered.');return true;
}
function recoverQuestRelic(id){
  const q=questDefinition(id);if(!q||!questCanAct()||inQuestTown()||!questLocation(q)||isModalClosed()||!finishQuestEvidence(id,'study'))return false;
  playSfx('chest');saveGame(false);updateHUD();openQuestDetail(id);return true;
}
function beginQuestTrial(id){
  const q=questDefinition(id);if(!q?.trial||!questUnlocked(q)||!questCanAct()||inQuestTown()||!questLocation(q)||isModalClosed()||questEntry(id)?.stage!=='active')return false;
  closeModal();startBattle(q.trial,false,null,null,false,null,id);return true;
}
function applyQuestShortcut(s=state){if(questOutcome('heir',s)?.shortcut)FLOORS[3].grid[3][12]=0;}
function chooseQuestOutcome(id,choiceId){
  const q=questDefinition(id),e=questEntry(id),c=q?.choices.find(c=>c.id===choiceId);
  if(!q||!c||!questCanAct()||isModalClosed()||e?.stage!=='ready')return false;
  if(!(inQuestTown()?q.floor<4:questContactLocation(q)||(q.floor>=4&&questLocation(q))))return false;
  if(!questAccessible(q)||c.requiresTruth&&questTruth()<c.requiresTruth||c.requiresCrownTruth&&crownTruth()<c.requiresCrownTruth||c.requiresArchiveTruth&&!questOutcome('archive_names')?.archiveTruth)return false;
  // Commit the immutable outcome BEFORE issuing rewards or changing the world.
  e.stage='completed';e.outcome=c.id;
  if(state.quests.tracked===id)state.quests.tracked=null;
  state.gold+=c.gold||0;if(c.loot)awardLoot(c.loot);if(c.rep)livingReputation(c.rep);
  if(c.stock){const nim={...LIVING_FIXED.find(x=>x.id==='merchant'),key:'fixed:merchant'},stock=merchantStock(nim);
    stock.greater_tonic||={qty:1,price:55};stock.smoke_bomb||={qty:1,price:28};stock.brass_ring||={qty:1,price:52};}
  if(c.shortcut)applyQuestShortcut();
  livingClue(q.title+': '+c.story);logJourney('Quest complete: '+q.title+' — '+c.label+'.');
  closeModal();if(inQuestTown()){document.getElementById('town-gold').textContent=state.gold;renderTownBody();}
  playSfx('victory');updateHUD();saveGame(false);
  const xp=35+q.floor*18+(e.proof==='trial'?25:0);
  if(!awardExpeditionXP(xp,'Quest complete: '+q.title))openQuestDetail(id);
  return true;
}
function trackQuest(id){
  const e=questEntry(id);if(!questCanAct()||!e||!['active','ready'].includes(e.stage))return false;
  state.quests.tracked=state.quests.tracked===id?null:id;saveGame(false);if(inQuestTown()&&isModalClosed())renderTownBody();else openQuestJournal();return true;
}
function questJournalHTML(){
  const standing=questStanding(),known=QUESTS.filter(q=>questInCampaign(q)&&!q.crown&&(questAccessible(q)||questEntry(q.id))),completed=QUESTS.filter(q=>questInCampaign(q)&&questOutcome(q.id)).length;
  const cards=known.map(q=>{const e=questEntry(q.id),c=questOutcome(q.id),stage=e?.stage||'unstarted',active=stage==='active'||stage==='ready',tracked=state.quests.tracked===q.id;
    return `<section class="rounded-lg p-3 border ${tracked?'border-indigo-400/70 bg-indigo-950/30':'border-white/10 bg-black/30'}"><div class="flex justify-between gap-2 items-start"><b class="text-amber-100 text-sm">${q.title}</b><span class="text-[10px] shrink-0 ${c?'text-emerald-300':stage==='ready'?'text-amber-300':'text-indigo-300'}">${c?'Completed':stage==='ready'?'Decision ready':stage==='active'?'Active':'Available'}</span></div><p class="text-xs text-zinc-400 mt-1">${FLOORS[q.floor].code} · ${c?c.label:stage==='ready'?(q.floor<4?'Return to '+LIVING_FIXED.find(e=>e.id===q.contact)?.title+' or the Oakhaven board.':'Evidence found; choose its fate at the site or contact.'):q.hint}</p><div class="flex flex-wrap gap-2 mt-2"><button onclick="openQuestDetail('${q.id}')" class="nav-btn px-3 py-1.5 rounded text-xs">${c?'Read outcome':stage==='unstarted'?'Read lead':'View quest'}</button>${active?`<button onclick="trackQuest('${q.id}')" class="nav-btn px-3 py-1.5 rounded text-xs">${tracked?'Untrack':'Track'}</button>`:''}</div></section>`;
  }).join('');
  return `<div class="flex flex-col gap-3"><div class="glass-panel p-3 rounded-lg border border-indigo-400/30"><div class="flex justify-between text-sm"><b class="font-display text-indigo-200">Quest journal</b><span class="text-zinc-300">${completed}/${QUESTS.filter(q=>questInCampaign(q)).length} completed</span></div><p class="text-xs text-zinc-300 mt-1">Optional discoveries · ${questTruth()} truth records</p><div class="grid grid-cols-3 gap-2 mt-3 text-center">${Object.entries(standing).map(([k,v])=>`<div><b class="text-sm ${v<0?'text-rose-300':'text-emerald-300'}">${v>=0?'+':''}${v}</b><p class="text-[10px] text-zinc-400">${QUEST_FACTIONS[k]}</p></div>`).join('')}</div></div>${crownArcHTML()}${cards}<p class="text-xs text-zinc-500">Guild standing discounts inn stays; Lantern Trader standing discounts dungeon merchants. Tracked objectives glow pale gold on explored maps. More leads emerge as you descend.</p></div>`;
}
function openQuestJournal(){
  if(!questCanAct())return;
  document.getElementById('modal-overlay').classList.remove('hidden');document.getElementById('modal-title').textContent='Quests & Story';
  document.getElementById('modal-body').innerHTML='<div class="list-pinned flex flex-wrap gap-2 mb-3"><button onclick="showJournal()" class="nav-btn px-3 py-2 rounded text-xs">Expedition log</button><button onclick="openBestiary()" class="nav-btn px-3 py-2 rounded text-xs">Bestiary</button><button onclick="openExplorationJournal()" class="nav-btn px-3 py-2 rounded text-xs">Exploration & Map Notes</button><button onclick="closeModal()" class="nav-btn px-3 py-2 rounded text-xs">Close</button></div>'+questJournalHTML();
}
function questBossAssistance(){
  if(battle?.isBoss&&battle.guardianFloor===0&&state.living.resolved['fixed:cartographer']==='Traveler aided'){battle.ilyraGuard=new Set(state.party.filter(h=>h.hp>0).map(h=>h.id));return 'Ilyra’s ward lights the chamber — each hero’s first incoming hit deals 25% less damage.';}
  if(battle?.isBoss&&battle.guardianFloor===7){const company=state.living.resolved['fixed:copper_return']==='Supplies shared',crown=questOutcome('crown_reckoning')?.id==='restore'||questOutcome('archive_last_vow')?.id==='restore';if(company||crown){for(const h of state.party)if(h.hp>0)battle.wards[h.id]=3;return [company?'The Copper Company lends a protective ward.':'',crown?'The Crown of Remembrance shelters the living party.':''].filter(Boolean).join(' ');}return '';}
  if(!battle?.isBoss||battle.guardianFloor!==5)return '';
  const opts=QUESTS.map(q=>questOutcome(q.id)).filter(Boolean),weakness=Math.min(.14,opts.reduce((n,c)=>n+(c.weakness||0),0));
  const ward=opts.some(c=>c.ward),notes=[];
  if(weakness){const boss=battle.enemies[0];boss.hp=Math.max(1,Math.round(boss.maxHp*(1-weakness)));notes.push('The broken oath weakens Malakor by '+Math.round(weakness*100)+'%.');}
  if(ward){for(const h of state.party)if(h.hp>0)battle.wards[h.id]=3;notes.push('The remembered dead grant two turns of magic protection.');}
  return notes.join(' ');
}
function questSpellUnlocked(id){return !['oathlight','seal_ward'].includes(id)||QUESTS.some(q=>questOutcome(q.id)?.spell===id);}
function questEpilogue(){
  const finale=questEntry('betrayal')?.outcome;
  if(finale==='release')return 'The city’s imprisoned souls pass into the dawn. The truth of Malakor’s oath is carried back to Oakhaven, and the people he once tried to save are finally free.';
  if(finale==='claim')return 'Malakor falls, but the party carries his testament out of the ruins. Oakhaven celebrates its victory while the old oath’s terrible history remains unresolved.';
  if(finale==='shatter')return 'The testament’s binding crumbles with Malakor. The city’s dead find peace, and Oakhaven begins to record the story that was nearly lost.';
  return 'Arch-Lich Malakor crumbles into ash. Light returns to the ruined keep, and the names of your heroes will echo through eternity.';
}

// Authored treasure is never removed or randomized away; extra gear and supplies
// are determined independently per chest by a persisted expedition seed.
const TREASURE_GEAR=[
 ['wayfarer_blade','oakward_charm','brass_ring','steel_claymore','silver_tome','cinder_herb','rune_dust'],
 ['ashguard_mail','sable_stiletto','oakward_charm','silver_tome','lucky_coin','sealed_ash','rune_dust'],
 ['ashguard_mail','sable_stiletto','runed_buckler','sun_mace','plate_armor','sealed_echo','sealed_ash'],
 ['moonstone_buckler','ashguard_mail','shadow_dirk','duskblade','archmage_sigil','sealed_echo','rune_dust'],
 ['moonstone_buckler','astral_locket','nightweave','aurora_mace','frost_staff','sealed_void','truth_lantern'],
 ['astral_locket','moonstone_buckler','eclipse_charm','sentinel_plate','starfall_staff','sealed_void','phoenix_ring']
];
TREASURE_GEAR.push(["tempered_guard","sentinel_plate","astral_locket","rune_dust"],["starfall_staff","nightweave","eclipse_charm","rune_dust"]);
function treasureHash(key){let hash=2166136261;for(let i=0;i<key.length;i++){hash^=key.charCodeAt(i);hash=Math.imul(hash,16777619);}hash^=hash>>>16;hash=Math.imul(hash,0x7feb352d);hash^=hash>>>15;hash=Math.imul(hash,0x846ca68b);return (hash^(hash>>>16))>>>0;}
function treasureRoll(s,f,x,y,salt){return treasureHash(s.treasureSeed+':'+f+':'+x+':'+y+':'+salt)/4294967296;}
function treasureContents(s,f,x,y){
  const authored=FLOORS[f].chests[x+','+y]||{loot:'hp_potion',gold:25};
  const items=[{id:authored.loot,qty:1,bonus:false}];
  const primary=ITEMS[authored.loot],chance=primary?.type==='consumable'?.38:primary?.type==='key'?.18:.23;
  if(treasureRoll(s,f,x,y,'gear')<chance){
    const pool=TREASURE_GEAR[f].filter(id=>id!==authored.loot);
    items.push({id:pool[Math.floor(treasureRoll(s,f,x,y,'kind')*pool.length)],qty:1,bonus:true});
  }else if(treasureRoll(s,f,x,y,'supplies')<.20){
    const pool=f<2?['hp_potion','mp_potion','antidote','smoke_bomb']:['greater_tonic','mp_potion','greater_mana','revive_elixir','smoke_bomb'];
    items.push({id:pool[Math.floor(treasureRoll(s,f,x,y,'supply-kind')*pool.length)],qty:1,bonus:true});
  }
  if(treasureRoll(s,f,x,y,'scroll')<.18){
    const pool=f<2?['scroll_mend','scroll_flame','scroll_return']:f<4?['scroll_return','scroll_purify','scroll_frost','scroll_shadowstep','sealed_scroll']:['scroll_frost','scroll_rebirth','scroll_meteor','sealed_scroll','scroll_storm','scroll_lifeward'];
    items.push({id:pool[Math.floor(treasureRoll(s,f,x,y,'scroll-kind')*pool.length)],qty:1,bonus:true});
  }
  return {gold:authored.gold,items};
}
const EQUIP_STATS={atk:'ATK',def:'DEF',mag:'MAG',res:'RES',spd:'SPD',crit:'CRIT',eva:'EVA',hp:'HP',mp:'MP'};
function itemStatsText(it){return [Object.keys(EQUIP_STATS).filter(k=>it[k]).map(k=>EQUIP_STATS[k]+(it[k]>0?'+':'')+it[k]).join(' · '),itemTraitText(it)].filter(Boolean).join(' · ');}
function treasureRewardHTML(result,xp){
  return `<div class="reward-reveal glass-panel rounded-xl border border-amber-500/35 p-4 flex flex-col gap-3"><div class="flex items-center justify-between gap-3"><b class="font-display text-amber-200 text-lg">Treasure recovered</b><div class="text-amber-200 font-semibold tabular-nums">+${result.gold}G · +${xp} XP</div></div>${result.items.map(e=>{const it=ITEMS[e.id];return `<div class="rounded-lg p-3 bg-black/40 border border-white/10"><div class="flex items-center justify-between gap-2"><b class="rarity-${it.rarity}">${it.name}${e.qty>1?' ×'+e.qty:''}${itemLabelsHTML(it)}</b>${e.bonus?'<span class="text-xs text-amber-300">Bonus find</span>':''}</div><p class="text-xs text-zinc-300 mt-1">${itemStatsText(it)||it.desc}</p>${itemStatsText(it)&&!itemTraitText(it)?`<p class="text-xs text-zinc-400 mt-1">${it.desc}</p>`:''}</div>`;}).join('')}</div>`;
}
function openTreasureChest(){
  const f=state.floor,x=state.x,y=state.y,key=f+':'+x+','+y;
  if(!canExplore()||FLOORS[f].grid[y][x]!==5||state.openedChests[key])return false;
  const result=treasureContents(state,f,x,y),xp=15+f*8;
  state.openedChests[key]=true;state.gold+=result.gold;result.items.forEach(e=>awardLoot(e.id,e.qty));state.stats.discoveries++;
  const names=result.items.map(e=>ITEMS[e.id].name).join(', ');
  logJourney(FLOORS[f].code+' — Treasure: '+names+' · +'+result.gold+'G · +'+xp+' XP.');
  const levels=gainExperience(xp);playSfx('chest');updateHUD();saveGame(false);
  showMessage('Found '+names+' · +'+result.gold+'G',3600);
  const summary=treasureRewardHTML(result,xp);
  if(levels.length){showLevelUpModal(levels,summary);return true;}
  document.getElementById('modal-title').textContent='Treasure Chest';
  document.getElementById('modal-overlay').classList.remove('hidden');
  document.getElementById('modal-body').innerHTML=summary+`<div class="flex flex-wrap justify-center gap-2 mt-4"><button onclick="openModal('inventory')" class="nav-btn px-4 py-2 rounded-lg font-semibold">View Gear & Pack</button><button onclick="closeModal()" class="gold-btn px-5 py-2 rounded-lg font-semibold">Continue</button></div>`;
  return true;
}
function difficulty() { return DIFFICULTIES[state?.difficulty] || DIFFICULTIES.adventurer; }
function selectDifficulty(id) {
  if (!Object.prototype.hasOwnProperty.call(DIFFICULTIES,id)) return;
  newDifficulty = id;
  const el = document.getElementById('difficulty-description');
  if (el) el.textContent=DIFFICULTIES[id].detail;
}
function setCombatPacing(value) {
  combatPacing = value === 'fast' ? 'fast' : 'normal';
  try { localStorage.setItem('sanctum_combat_pacing',combatPacing); } catch(e) {}
}
// v2.1 — exploration features are an overlay on the original six maps.
// No mandatory door, guardian, quest, or treasure coordinate is replaced.
const FLOOR_EXPLORATION=[
 {name:'Flooded passages',hint:'Waterlogged channels conceal old floodgates. Look for the sluice inscription.'},
 {name:'Furnace hazards',hint:'Heat vents steal mana. Follow the exhaust pipes toward a furnace control.'},
 {name:'Reflections and false walls',hint:'Unstable mirrors transport travelers. Read their inscriptions before trusting a reflection.'},
 {name:'Traps and counterweights',hint:'A living Rogue notices concealed pressure plates. An old counterweight system hides a vault.'},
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
function livingRogue(){return state.party.find(h=>h.hp>0&&h.role==='Rogue');}
function observeExploration(){
 const lantern=activeTrait('reveal'),pathfinder=state.party.some(h=>h.hp>0&&h.tree?.r_pathfinder),radius=lantern||pathfinder?2:eclipseDark()?0:1;
 for(const q of EXPLORATION_SITES){
  if(q.f!==state.floor||Math.max(Math.abs(q.x-state.x),Math.abs(q.y-state.y))>radius||!explorationActive(q))continue;
  if(!q.hidden||livingRogue()||lantern||q.x===state.x&&q.y===state.y){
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
function openExplorationSite(site){
 if(!canExplore()||!site||explorationTarget()?.id!==site.id)return false;
 explorationReveal(site);saveGame(false);document.getElementById('modal-overlay').classList.remove('hidden');document.getElementById('modal-title').textContent=site.title;
 const related=EXPLORATION_SITES.find(q=>q.f===site.f&&q.kind==='clue'&&explorationDone(q.id));
 const action=(label,choice,sub)=>explorationButton(label,`chooseExploration('${site.id}','${choice}')`,sub);
 let controls='';
 if(site.kind==='puzzle')controls=site.choices.map((c,i)=>action(c,i)).join('');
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
 if(site.kind==='trial')controls=action('Challenge '+MONSTERS[site.foe].name,'fight','Optional boss battle. No retreat once started. Reward: '+itemNameWithRarity(ITEMS[site.reward[0]])+'.');
 if(site.kind==='shift')controls=site.routes.map((_,i)=>action((i===0?'Open northern passage':'Open southern passage')+(state.exploration.shift[site.id]===i?' (active)':''),'shift'+i)).join('');
 document.getElementById('modal-body').innerHTML=`<div class="flex flex-col gap-3 max-w-xl mx-auto"><div class="glass-panel rounded-xl border border-teal-400/30 p-4"><p class="text-sm leading-relaxed text-zinc-200">${site.detail}</p>${site.kind==='puzzle'&&related?`<p class="text-xs text-teal-200 mt-3">Recorded clue: ${related.detail}</p>`:''}</div><p id="exploration-feedback" role="status" class="hidden text-sm text-amber-300"></p>${controls}<button onclick="closeModal()" class="nav-btn py-2 rounded-lg">Leave for now</button></div>`;
 return true;
}
function chooseExploration(id,choice){
 const site=EXPLORATION_SITES.find(q=>q.id===id);
 if(!state||battle||!site||!questCanAct()||!document.getElementById('town-screen').classList.contains('hidden')||document.getElementById('modal-overlay').classList.contains('hidden')||explorationTarget()?.id!==id||!explorationActive(site))return false;
 if(site.kind==='clue'&&choice==='read'){if(!explorationDone(id)){state.exploration.done[id]=true;state.stats.discoveries++;logJourney(site.title+': '+site.detail);saveGame(false);}closeModal();updateHUD();showMessage('Inscription recorded in Exploration & Map Notes.',2600);return true;}
 if(site.kind==='puzzle'){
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
 if(choice==='fight'&&site.kind==='trial'){closeModal();startBattle([site.foe],true,null,null,false,null,null,site.id);return true;}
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
 document.getElementById('modal-body').innerHTML=`<div class="flex flex-col gap-3"><div class="list-pinned flex flex-wrap gap-2"><button onclick="openQuestJournal()" class="nav-btn p-2 rounded text-xs">Quest journal</button> <button onclick="openBestiary()" class="nav-btn p-2 rounded text-xs">Bestiary</button><button onclick="openModal('map')" class="nav-btn p-2 rounded text-xs">View map</button></div><div class="glass-panel rounded-lg p-3"><b class="font-display text-teal-200">${FLOOR_EXPLORATION[state.floor].name}</b><p class="text-xs text-zinc-300 mt-1">${FLOOR_EXPLORATION[state.floor].hint}</p></div>${editable?`<form onsubmit="saveExplorationNote();return false" class="glass-panel rounded-lg p-3 flex flex-col gap-2"><label for="explore-note" class="text-amber-200 text-xs">Note at current square (${state.x},${state.y})</label><input id="explore-note" maxlength="120" value="${escapeSaveText(state.exploration.notes[here]||'')}" placeholder="e.g. Search this wall later" class="bg-black border border-amber-500/30 rounded p-2 text-sm text-zinc-100"><button type="submit" class="gold-btn py-2 rounded">Save map note</button></form>`:''}<h4 class="font-display text-amber-200">Map notes</h4>${notes||'<p class="text-xs text-zinc-400">No personal notes yet.</p>'}<h4 class="font-display text-amber-200">Discoveries</h4>${records||'<p class="text-xs text-zinc-400">Investigate dungeon features to record them here.</p>'}</div>`;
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
 for(const h of [...s.party,...(s.town?.reserve||[])]){h.gearPins={...(h.gearPins||{})};h.trainedSkills={...(h.trainedSkills||{})};h.respecs=Math.max(0,Math.floor(Number(h.respecs)||0));}
}
function resetTraining(i){
 const h=state.party[i];if(!h||!inQuestTown()||battle||h.respecs>=2||state.gold<90)return false;
 const defs=SKILL_TREES[h.role],refundable=defs.filter(n=>h.tree?.[n.id]>0&&(n.type==='passive'||h.trainedSkills?.[n.skillId]));
 if(!refundable.length||!window.confirm('Refund trained passive ranks and newly trained techniques for 90G? Learned spells, promotion and legacy techniques stay.'))return false;
 state.gold-=90;h.respecs=(h.respecs||0)+1;
 for(const n of refundable){h.sp+=h.tree[n.id];delete h.tree[n.id];if(n.type==='skill'){h.skills=h.skills.filter(x=>x!==n.skillId);delete h.trainedSkills[n.skillId];}}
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
 const it=ITEMS[id];if(!townAction('forge')||!it||!GEAR_SLOTS.includes(it.type)||!['common','uncommon','rare'].includes(it.rarity)||it.trait||it.set||!qtyItem(id)||!window.confirm('Salvage one '+it.name+' for Rune Dust?'))return false;
 removeItemFromInventory(id);addItemToInventory('rune_dust',it.rarity==='rare'?2:1);completeTownAction('forge','Salvaged '+it.name+'.');return true;
}
function craftGuard(){
 if(!townAction('forge')||qtyItem('rune_dust')<3||state.gold<90)return false;
 removeItemFromInventory('rune_dust',3);state.gold-=90;addItemToInventory('tempered_guard');completeTownAction('forge','Forged Tempered Guard.');return true;
}
function forgeExpansionHTML(){
 return '<section class="glass-panel rounded-xl p-4 flex flex-col gap-2 mt-3"><h3 class="text-amber-200 font-display">Masterwork forging</h3><button class="nav-btn p-2 rounded" onclick="craftGuard()" '+(qtyItem('rune_dust')<3||state.gold<90?'disabled':'')+'>Craft Tempered Guard · 3 Rune Dust + 90G</button><p class="text-xs">Salvage unneeded ordinary gear from the shared pack only; unique relics and epic/legendary gear are protected.</p>'+state.inventory.filter(e=>{const it=ITEMS[e.id];return it&&GEAR_SLOTS.includes(it.type)&&['common','uncommon','rare'].includes(it.rarity)&&!it.trait&&!it.set;}).map(e=>'<button class="nav-btn p-2 rounded text-left" onclick="salvageGear(\''+e.id+'\')">'+ITEMS[e.id].name+' ×'+e.qty+itemLabelsHTML(ITEMS[e.id])+' · Salvage</button>').join('')+'<h3 class="text-amber-200 font-display">Legendary discoveries</h3>'+LEGENDARY_SOURCES.filter(x=>explorationDone(x.site)).map(x=>'<button class="nav-btn p-2 rounded text-left" onclick="claimLegend(\''+x.id+'\')" '+(state.builds.claimed[x.id]?'disabled':'')+'>'+ITEMS[x.id].name+itemRarityHTML(ITEMS[x.id])+' · '+(state.builds.claimed[x.id]?'Claimed':'Claim once')+'</button>').join('')+'</section>';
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
 return '<section class="glass-panel rounded-xl p-4 flex flex-col gap-3"><div class="grid grid-cols-2 sm:grid-cols-3 gap-2 text-sm">'+[['Campaign',CAMPAIGNS[campaignId()].name],['Difficulty',difficulty().label],['Steps',state.stats.steps],['Victories',state.stats.wins],['Retreats',state.stats.escapes],['Discoveries',state.stats.discoveries],['Guardians',Object.values(state.defeatedGuardians).filter(Boolean).length+'/'+(campaignId()==='archive'?2:8)],['Rounds since v2.4',rounds],['Cycle',state.replay.cycle?'New Game+ '+state.replay.cycle:'Original'],['Quest outcomes',QUESTS.filter(q=>questInCampaign(q)&&questOutcome(q.id)).length+'/'+QUESTS.filter(q=>questInCampaign(q)).length]].map(([k,v])=>'<div class="bg-black/40 rounded p-2"><span class="text-zinc-400 text-xs block">'+k+'</span><b class="text-amber-100">'+v+'</b></div>').join('')+'</div>'+campaignHighlightsHTML()+'<h4 class="font-display text-amber-200">Party builds</h4>'+state.party.map(h=>'<div class="rounded bg-black/40 p-2 text-sm"><b>'+escapeSaveText(h.name)+'</b> · '+(h.promo||h.role)+' · Level '+h.lv+' · '+Object.values(h.tree||{}).reduce((a,b)=>a+b,0)+' training ranks</div>').join('')+'<h4 class="font-display text-amber-200">Decisions</h4>'+QUESTS.filter(q=>questOutcome(q.id)).map(q=>'<p class="text-sm">'+q.title+' — '+questOutcome(q.id).label+'</p>').join('')+'<p class="text-sm">'+(state.living.resolved['fixed:copper_return']||'Copper Company: not met in archive')+'</p><h4 class="font-display text-amber-200">Achievements</h4><div class="grid grid-cols-2 gap-2">'+campaignAchievements().map(([name,earned])=>'<div class="rounded p-2 border border-white/10 '+(earned?'text-emerald-300':'text-zinc-500')+'">'+(earned?'✓ ':'○ ')+name+'</div>').join('')+'</div></section>';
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
function campFraction(){return state.party.some(h=>h.hp>0&&h.tree?.c_camp)?.30:.25;}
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
  normalizeTown(s);normalizeBuilds(s);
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
function collectExplorationXP(){
  const f=state.floor,earned=Math.floor(countMapped(state,f)/25),old=state.explorationMilestones[f]||0;
  if(earned<=old)return 0;
  state.explorationMilestones[f]=earned;
  const xp=(earned-old)*(24+f*12);
  logJourney(`Exploration milestone on ${FLOORS[f].code}: +${xp} XP.`);
  return xp;
}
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
      const hpGain={Fighter:7,Rogue:5,Cleric:5,Mage:4}[h.role],mpGain={Fighter:2,Rogue:2,Cleric:4,Mage:5}[h.role];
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
    campaign:'sanctum',highlights:{},bestiary:{}, treasureSeed:Math.floor(Math.random()*4294967296)>>>0, town:newTownState(), exploration:newExplorationState(), quests:newQuestState(), living:newLivingState(), explorationMilestones:FLOORS.map(()=>0), difficulty:newDifficulty, events:{}, shrines:{}, journal:[], stats:{steps:0,wins:0,escapes:0,discoveries:0},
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
  const treeDefs = SKILL_TREES[hero.role] || [];
  const treeState = hero.tree || {};
  treeDefs.forEach(node => {
    const rank = treeState[node.id] || 0;
    if (rank > 0 && node.type === 'passive' && node.stat) {
      s[node.stat] = (s[node.stat] || 0) + node.perRank * rank;
    }
  });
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
 Mage:{atk:.25,def:.75,mag:1.85,res:1.0,spd:.85,crit:.45,eva:.55,maxHp:.085,maxMp:.36}
};
let autoGearPendingState=null;
function roleGearScore(hero,equip){
 const h={...hero,equip},s=getHeroStats(h,false),w={...AUTO_GEAR_WEIGHTS[h.role]};
 if(h.row==='front'){w.def+=.23;w.maxHp+=.018;}if(h.promo==='Bard'){w.mag+=.65;w.maxMp+=.16;}if(h.promo==='Templar'){w.atk+=.65;w.def+=.2;}if(h.promo==='Berserker'||h.promo==='Assassin')w.atk+=.22;
 const traits={ignite:h.role==='Fighter'||h.role==='Rogue'?10:3,reflect:8,scout:5,reveal:9,phoenix:16,scribe:spellcaster(h)?11:1,dawn:10,curse:-1000};
 let score=Object.entries(w).reduce((n,[k,v])=>n+(s[k]||0)*v,0);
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

