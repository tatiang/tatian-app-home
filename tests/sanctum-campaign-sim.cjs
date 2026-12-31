// Seeded campaign integration playtest. Uses real movement, doors, loot, XP, spells,
// guard phases, purchases, healing and save restoration. Test-only map knowledge
// and tactical controller; never bundled with the game or exposed as auto-fight.
const assert=require('node:assert/strict'),vm=require('node:vm');
const {g,math,sand,elements,resetScheduled}=require('./sanctum-smoke.test.cjs');
vm.runInContext('initializeProgression=freshProgression41',sand);
const api=vm.runInContext('({DIR_VEC,treeDefinitions,SKILLS,suggestedDraftAllocation,initializeProgression,chooseAutoAction,executeHeroAction,chooseLivingAction,livingChoices,resolveExpeditionEvent,guardianPending,townReturnPoint,requestTown,innCost,townRest,optimizePartyGear,townPurchasePrice,visibleEnemies,canExplore,resumeVictory,chooseFieldItem,applyFieldItem,MERCHANT_STOCK,specialTownStock,depthSupplyStock,roleGearScore,questCanAct,fieldItemAvailable,explorationAt,explorationDone,chooseExploration,usableItemOn,applyConsumable,partyCardTargetable,campaignProfile})',sand);
const coords=(x,y)=>x+','+y, here=()=>[g.state.x,g.state.y], qty=id=>g.state.inventory.find(e=>e.id===id)?.qty||0;
function clearUI(){g.closeModal();resetScheduled();elements.get('target-fx-layer').children=[];}
function buildParty(party){if(party==='classic')return;const roles=['Warden','Duelist','Ranger','Shaman'];g.state.party=roles.map((role,i)=>{const d={name:role,role,row:i<2?'front':'back',rolledMax:7};d.bonus=api.suggestedDraftAllocation(d);const h=g.createDraftHero(d,i);api.initializeProgression(h,true);return h;});}
function advanceBuild(){
 clearUI();
 for(const [i,h] of g.state.party.entries()){
  if(h.lv>=3&&!h.promo){g.promoteHero(i,0,true);clearUI();}
  // Spend earned points through normal rules, prioritizing passives and then other unlocked nodes.
  const nodes=api.treeDefinitions(h);for(let pass=0;pass<3&&h.sp;pass++)for(const n of [...nodes].sort((a,b)=>Number(b.type==='passive')-Number(a.type==='passive'))){if(!h.sp)break;g.spendSkillPoint(i,n.id);clearUI();}
  for(const id of g.availableSpells(h)){if(!h.spellPicks)break;g.learnSpell(i,id);clearUI();}
 }
 api.optimizePartyGear();
}
function useItem(id,idx){
 if(!qty(id))return false;
 g.cmdItems();g.useBattleItem(id);if(g.battle?.mode==='item_target')g.applyBattleItem(idx);
 if(g.battle?.mode==='resolving')return true;
 g.cancelBattleChoice();return false;
}
function fight(){
 if(!g.battle)return;
 const b=g.battle;let turns=0;const before=g.state.gold;
 while(g.battle===b&&turns++<800){
  resetScheduled();elements.get('target-fx-layer').children=[];
  if(b.mode==='resolving'){g.advanceTurn();continue;}
  if(b.mode==='enemy'){g.runEnemyTurn(b.turnQueue[0].id);if(g.battle===b)g.advanceTurn();continue;}
  const actor=g.currentHero();assert(actor,'no actor in '+b.mode);
  const health=g.state.party.map((h,i)=>({h,i,r:h.hp/g.getHeroStats(h).maxHp})).sort((a,b)=>a.r-b.r);
  const lowest=health[0],st=g.getHeroStats(actor),idx=g.state.party.indexOf(actor);
  let acted=false;
  if(lowest.r===0)acted=useItem('revive_elixir',lowest.i);
  if(!acted&&lowest.r>0&&lowest.r<.33)acted=useItem('greater_tonic',lowest.i)||useItem('hp_potion',lowest.i);
  if(!acted&&actor.mp<st.maxMp*.18&&['Mage','Cleric','Shaman','Ranger'].includes(actor.role))acted=useItem('greater_mana',idx)||useItem('mp_potion',idx);
  if(!acted){
   const action=api.chooseAutoAction(actor,'tactical');if(action){b.selectedSkill=action.skill;api.executeHeroAction(action.index);acted=b.mode==='resolving';}
  }
  if(!acted){g.cmdAttack();if(b.mode==='target_enemy')g.selectEnemyTarget(0);}
 }
 assert(g.battle!==b,'combat action limit');assert(g.state.party.some(h=>h.hp>0),'party defeated by '+b.enemies.map(e=>e.name).join(', '));
 clearUI();advanceBuild();
 return {turns,coins:g.state.gold-before};
}
function serviceModal(){
 if(!elements.get('modal-overlay').classList.contains('hidden')){
  const e=g.livingHere();
  if(e){const c=api.livingChoices(e);const choice=(['help','talk','search','share','hide','leave'].find(id=>c.some(x=>x[0]===id&&!x[3])));if(choice)api.chooseLivingAction(choice);}
  clearUI();
 }if(g.battle)fight();clearUI();
}
function route(tx,ty){
 const floor=g.floors[g.state.floor],start=here(),seen=new Set([coords(...start)]),q=[{at:start,path:[]}];
 while(q.length){const {at:[x,y],path}=q.shift();if(x===tx&&y===ty)return path;
  for(const d of api.DIR_VEC){const nx=x+d.x,ny=y+d.y,t=floor.grid[ny]?.[nx];if(t===undefined||[1,2].includes(t)||t===4&&!qty('iron_key'))continue;
   const site=api.explorationAt(g.state.floor,nx,ny),at=site?.kind==='portal'&&!api.explorationDone(site.control)?site.to:[nx,ny],k=coords(...at);
   if(seen.has(k))continue;seen.add(k);q.push({at,path:[...path,[nx,ny]]});
  }
 }return null;
}
function walk(tx,ty){
 let attempts=0;
 while(g.state.x!==tx||g.state.y!==ty){
  assert(++attempts<150,'stuck routing to '+coords(tx,ty)+' from '+here());
  const p=route(tx,ty);assert(p?.length,'no route '+coords(tx,ty)+' from '+here());const [x,y]=p[0];
  const dir=api.DIR_VEC.findIndex(d=>d.x===x-g.state.x&&d.y===y-g.state.y);
  g.turnPlayer((dir-g.state.dir+4)%4);
  let t=g.floors[g.state.floor].grid[y][x];
  if(t===3||t===4){
    g.moveStep(1,0);g.interact();serviceModal();
    // Explicitly consume a contextual event before attempting a door from that square.
    if(g.currentEvent()){api.resolveExpeditionEvent('safe');serviceModal();}
    t=g.floors[g.state.floor].grid[y][x];
    if(t===3||t===4){g.interact();serviceModal();t=g.floors[g.state.floor].grid[y][x];}
    assert(t!==3&&t!==4,'door blocked by interaction at '+here()+' toward '+coords(x,y));
  }
  g.moveStep(1,0);serviceModal();
  if(g.state.x!==x||g.state.y!==y){console.log('ROUTE redirected',here(),'expected',x,y);}
 }
}
function fieldRecovery(){
 for(const [i,h] of g.state.party.entries()){
  const st=g.getHeroStats(h);
  if(h.hp<=0&&qty('revive_elixir')){g.openModal('inventory');if(api.chooseFieldItem('revive_elixir'))api.applyFieldItem(i);clearUI();}
  if(h.hp>0&&h.hp<st.maxHp*.45){const id=qty('greater_tonic')?'greater_tonic':'hp_potion';if(qty(id)){g.openModal('inventory');if(api.chooseFieldItem(id))api.applyFieldItem(i);clearUI();}}
  if(h.hp>0&&h.mp<st.maxMp*.23){const id=qty('greater_mana')?'greater_mana':'mp_potion';if(qty(id)){g.openModal('inventory');if(api.chooseFieldItem(id))api.applyFieldItem(i);clearUI();}}
 }
}
function townSupply(){
 const f=g.state.floor,p=api.townReturnPoint(f);if(f!==6)walk(p.x,p.y);
 assert(api.requestTown('inn'),'town gate unreachable');const cost=api.innCost();
 if(g.state.gold>=cost)api.townRest(cost);
 g.openTownHub('merchant');
 // Spend actual gold on upgrades with substantial score improvements; leave a recovery buffer.
 const buffer=api.innCost()+50;
 const stock=[...new Set([...api.MERCHANT_STOCK,...api.specialTownStock(),...api.depthSupplyStock()])];
 for(let j=0;j<5;j++){
  const options=[];
  for(const h of g.state.party)for(const id of stock){
   const it=g.items[id],price=api.townPurchasePrice(id);
   if(!['weapon','armor','offhand','accessory'].includes(it.type)||h.equip[it.type]===id||price>g.state.gold-buffer)continue;
   const improvement=api.roleGearScore(h,{...h.equip,[it.type]:id})-api.roleGearScore(h,h.equip);
   if(improvement>1.5)options.push({id,price,score:improvement/Math.sqrt(price)});
  }
  options.sort((a,b)=>b.score-a.score);const o=options[0];if(!o)break;
  const gold=g.state.gold;g.townBuy(o.id,o.price);if(g.state.gold===gold)break;api.optimizePartyGear();
 }
 for(const [id,min] of [['hp_potion',4],['mp_potion',4],['revive_elixir',2],['greater_tonic',2],['greater_mana',2]]){
  if(!stock.includes(id))continue;
  for(let j=0;j<min&&qty(id)<min&&g.state.gold>buffer+api.townPurchasePrice(id);j++){const gold=g.state.gold;g.townBuy(id,api.townPurchasePrice(id));if(g.state.gold===gold)break;}
 }
 if(g.state.gold>=api.innCost()){g.openTownHub('inn');api.townRest(api.innCost());}
 g.descendFromTown();clearUI();
}
function checkpoint(n){
 const snap=g.snapshotGame(),name='Campaign integration floor '+n;
 assert(g.saveNamedGame(name));const slot=g.readNamedSaves().find(s=>s.name===name);assert(slot);
 assert(g.restoreNamedGame(slot.id));clearUI();
 for(const k of ['floor','x','y','gold'])assert.equal(g.state[k],snap[k]);
 assert.deepEqual(JSON.parse(JSON.stringify(g.state.party)),JSON.parse(JSON.stringify(snap.party)));
}
function run(mode,party,seed){
 let rng=seed;math.random=()=>((rng=(Math.imul(rng,1664525)+1013904223)>>>0)/4294967296);
 g.selectDifficulty(mode);g.startNewGame();buildParty(party);advanceBuild();
 const rows=[];
 for(let f=0;f<8;f++){
  assert.equal(g.state.floor,f);const floor=g.floors[f],startGold=g.state.gold,startSteps=g.state.stats.steps,startWins=g.state.stats.wins;
  townSupply();
  if(f===2){
   walk(16,4);g.interact();assert(api.chooseExploration('mirror_anchor','0'),'could not stabilize mirrors');clearUI();
  }
  const shrines=[];for(let y=0;y<20;y++)for(let x=0;x<20;x++)if(floor.grid[y][x]===6)shrines.push([x,y]);
  const chestCoords=Object.keys(floor.chests).map(k=>k.split(',').map(Number));
  while(chestCoords.length){
   // Actual route distance; locked key chest always first.
   chestCoords.sort((a,b)=>(f===0&&coords(...a)==='5,1'?-1000:route(...a)?.length??999)-(f===0&&coords(...b)==='5,1'?-1000:route(...b)?.length??999));
   const [x,y]=chestCoords.shift();if(!route(x,y))continue;
   if(g.state.party.some(h=>h.hp<g.getHeroStats(h).maxHp*.30)){fieldRecovery();const p=shrines.find(p=>route(...p));if(p){walk(...p);g.interact();serviceModal();}}
   walk(x,y);if(g.openTreasureChest()){clearUI();advanceBuild();}fieldRecovery();
  }
  // Rest at the gate before the boss, then use a reachable shrine on the approach.
  townSupply();const shrine=shrines.filter(p=>route(...p)).sort((a,b)=>route(...a).length-route(...b).length)[0];
  if(shrine){walk(...shrine);g.interact();serviceModal();}
  // No seeded XP grants. Add real wandering encounters on an ordinary tile if
  // below the release's recommended guardian level, with paid supplies/rest.
  const minLevel=[3,5,8,10,12,14,16,18][f];let extra=0;
  while(Math.min(...g.state.party.map(h=>h.lv))<minLevel&&extra++<18){
   const nearby=api.DIR_VEC.map(d=>[g.state.x+d.x,g.state.y+d.y]).find(([x,y])=>floor.grid[y]?.[x]===0);
   if(nearby){walk(...nearby);walk(...shrine||Object.values(api.townReturnPoint(f)));}
   // Explicit test-only initiation, but no free XP, gold, levels or recovery:
   // the real roaming selection, battle actions and rewards are exercised.
   const formation=vm.runInContext('chooseRoamingFormation().foes',sand);
   g.startBattle(formation,false,null,null,true);fight();fieldRecovery();
   if(extra%3===0||g.state.party.some(h=>h.hp<g.getHeroStats(h).maxHp*.35)){townSupply();if(shrine){walk(...shrine);g.interact();serviceModal();}}
  }
  townSupply();if(shrine){walk(...shrine);g.interact();serviceModal();}
  walk(floor.exit.x,floor.exit.y);if(!g.state.defeatedGuardians[f]){g.interact();serviceModal();}
  assert(g.state.defeatedGuardians[f],'guardian not defeated at '+f);
  rows.push({floor:f+1,level:g.state.party.map(h=>h.lv).join('/'),steps:g.state.stats.steps-startSteps,wins:g.state.stats.wins-startWins,gold:g.state.gold,net:g.state.gold-startGold,hp:g.state.party.reduce((s,h)=>s+h.hp,0),mp:g.state.party.reduce((s,h)=>s+h.mp,0)});
  console.log('CAMPAIGN',mode,party,JSON.stringify(rows.at(-1)));
  checkpoint(f+1);
  if(f===5){assert(g.state.bossDefeated);assert(api.resumeVictory());clearUI();}
  else if(f<7){g.interact();serviceModal();}
 }
 assert(g.state.bossDefeated&&g.state.defeatedGuardians[7]);assert(api.campaignProfile().sanctum&&api.campaignProfile().deep);
 console.log('COMPLETE',mode,party,seed,JSON.stringify(rows));
}
try{run(process.argv[2]||'story',process.argv[3]||'classic',Number(process.argv[4]||391));}catch(e){console.error('CAMPAIGN FAILED',g.state?.floor+1,here(),g.state?.party.map(h=>[h.role,h.lv,h.hp,h.mp]),e.stack);process.exitCode=1;}
