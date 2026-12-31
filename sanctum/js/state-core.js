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
  for(let l=1;l<12;l++){h.maxHp+=CLASS_GROWTH[h.role][0];h.maxMp+=CLASS_GROWTH[h.role][1];h.base.atk+=2;h.base.mag+=2;h.base.def++;h.base.res++;h.base.spd++;}
  h.lv=12;h.xp=0;h.nextXp=xpRequired(h.role,12);h.sp=12;h.equip={...kits[h.role]||kits[{Ranger:"Rogue",Warden:"Fighter",Duelist:"Rogue",Shaman:"Mage"}[h.role]]};
  if(h.role==='Ranger')h.equip.weapon='star_bow';
  const learned=(known[h.role]||({Ranger:["ambush_volley","field_medicine"],Warden:["iron_wall","mana_ward"],Duelist:["feint","single_focus"],Shaman:["lightning_arc","radiant_pulse","resurrection","storm_binding","mana_ward"]}[h.role]||[])).filter(id=>SKILLS[id]&&!h.skills.includes(id));h.skills.push(...learned);h.spellPicks=spellcaster(h)?Math.max(0,11-learned.length):0;h.hp=getHeroStats(h,false).maxHp;h.mp=getHeroStats(h,false).maxMp;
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
    !explorationAt(f,x,y)&&!storyReserved(f,x,y)&&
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
function merchantPrice(item){const lantern=questStanding().lantern;return Math.max(1,Math.round(item.price*(1-Math.max(0,state.living.reputation)*.025-standingModifier(lantern,.10))));}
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
  document.getElementById('modal-body').innerHTML=`<div class="${e.kind==='merchant'?'merchant-layout':'max-w-lg mx-auto'}"><div class="flex flex-col gap-3"><div class="glass-panel border border-teal-500/30 p-4 rounded-xl"><div class="text-xs uppercase tracking-wider text-teal-300 mb-2">${e.kind==='patrol'?'Hostile':e.kind==='merchant'?'Traveling merchant':'Dungeon encounter'}</div><div class="contact-layout38">${contactArtwork(contactVisualKind(e))}<p class="text-sm text-zinc-200 leading-relaxed">${greeting}</p></div>${storyReaction(e)?'<p class="text-sm text-teal-200 mt-2">'+storyReaction(e)+'</p>':''}</div>${e.kind==='merchant'?'<p class="text-xs text-amber-200">Party gold: '+state.gold+'G · Stock is limited</p>':''}${quest?`<button onclick="openQuestDetail('${quest.id}')" class="nav-btn p-3 rounded-lg text-left border-indigo-400/40"><b class="text-indigo-200">Quest: ${quest.title}</b></button>`:''}${merchant}${livingChoices(e).map(([id,label,detail,disabled])=>`<button onclick="chooseLivingAction('${id}')" ${disabled?'disabled':''} class="${id==='fight'?'gold-btn':'nav-btn'} p-3 rounded-lg text-left disabled:opacity-40"><b>${label}</b><span class="block text-xs opacity-75">${detail}</span></button>`).join('')}</div>${e.kind==='merchant'?`<aside id="living-merchant-gear-panel" class="merchant-gear-side">${merchantGearHTML()}</aside>`:''}</div>`;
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
  if(action==='fight'||(action==='hide'&&Math.random()>((state.party.some(h=>h.hp>0&&h.tree?.r_pathfinder)||partyPerk41('escape'))?.92:state.party.some(h=>scoutHero(h))?.82:.52))){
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
  const local=storyStanding(s);for(const k of Object.keys(standing))standing[k]+=local[k];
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
  return `<div class="flex flex-col gap-3"><div class="glass-panel p-3 rounded-lg border border-indigo-400/30"><div class="flex justify-between text-sm"><b class="font-display text-indigo-200">Quest journal</b><span class="text-zinc-300">${completed}/${QUESTS.filter(q=>questInCampaign(q)).length} completed</span></div><p class="text-xs text-zinc-300 mt-1">Optional discoveries · ${questTruth()} truth records</p><div class="grid grid-cols-3 gap-2 mt-3 text-center">${Object.entries(standing).map(([k,v])=>`<div><b class="text-sm ${v<0?'text-rose-300':'text-emerald-300'}">${v>=0?'+':''}${v}</b><p class="text-[10px] text-zinc-400">${QUEST_FACTIONS[k]}</p></div>`).join('')}</div></div><button onclick="openStoryJournal()" class="gold-btn rounded px-4 py-3 text-left"><b>Living stories</b><span class="block text-xs">Faction investigations and companion stories</span></button>${crownArcHTML()}${cards}<p class="text-xs text-zinc-500">Guild standing affects inn prices; Lantern Trader standing affects traveling merchant prices; Keeper standing affects Temple blessings. Tracked objectives glow pale gold on explored maps. More leads emerge as you descend.</p></div>`;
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
TREASURE_GEAR[1].push('bastion_talisman','stillwater_charm');TREASURE_GEAR[2].push('breaker_rapier');TREASURE_GEAR[3].push('bastion_talisman','breaker_rapier');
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
function itemStatsText(it){return [Object.keys(EQUIP_STATS).filter(k=>it[k]).map(k=>EQUIP_STATS[k]+(it[k]>0?'+':'')+it[k]).join(' · '),itemTraitText(it),weaponScalingText(it)].filter(Boolean).join(' · ');}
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
