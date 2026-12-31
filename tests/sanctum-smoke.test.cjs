const fs=require('fs'),assert=require('assert/strict'),vm=require('vm');
const root=require('path').join(__dirname,'../sanctum');
const html=fs.readFileSync(require('path').join(root,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script src="(js\/[^"?]+)(?:\?[^"]*)?"><\/script>/g)].map(m=>fs.readFileSync(require('path').join(root,m[1]),'utf8'));
assert(scripts.length>=9,'All runtime scripts must be loaded in HTML order');
const script=scripts.join('\n'),source=html+'\n'+script;
const gradient={addColorStop(){}};
const ctx=new Proxy({}, {get(t,k){if(k==='createLinearGradient'||k==='createRadialGradient')return ()=>gradient;if(k==='measureText')return ()=>({width:50});if(k==='getImageData'||k==='createImageData')return ()=>({data:new Uint8ClampedArray(64*64*4)});return t[k]||(t[k]=()=>{});},set(t,k,v){t[k]=v;return true;}});
function element(id='',classes=''){
  const cs=new Set(classes.split(/\s+/));return {id,style:{setProperty(k,v){this[k]=v}},children:[],width:320,height:240,offsetWidth:1,textContent:'',innerHTML:'',classList:{add:(...x)=>x.forEach(y=>cs.add(y)),remove:(...x)=>x.forEach(y=>cs.delete(y)),contains:x=>cs.has(x),toggle:(x,force)=>{if(force===undefined)force=!cs.has(x);if(force)cs.add(x);else cs.delete(x);return force;}},getContext:()=>ctx,getBoundingClientRect:()=>({left:10,top:20,width:400,height:300}),appendChild(el){this.children.push(el)},insertAdjacentHTML(pos,html){this.innerHTML=html+this.innerHTML},append(){},remove(){},addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[],setAttribute(){},select(){}};
}
const elements=new Map();for(const m of source.matchAll(/<[^>]+\bid="([^"]+)"[^>]*>/g)){if(!m[1].includes('$'))elements.set(m[1],element(m[1],m[0].match(/\bclass="([^"]*)"/)?.[1]||''))}
const doc={getElementById:id=>elements.get(id)||(/^hero-card-\d+$|^enemy-\d+$/.test(id)?element(id):null),createElement:()=>element(),querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){}};
const local=new Map();const localStorage={getItem:k=>local.get(k)||null,setItem:(k,v)=>local.set(k,v)};let scheduled=[];
let confirmAnswer=true; const keyListeners={}; const window={addEventListener(type,fn){keyListeners[type]=fn},confirm(){return confirmAnswer}};
const math=Object.create(Math);math.random=()=>0.4;
const sand={window,document:doc,localStorage,Math:math,console,requestAnimationFrame:()=>0,setTimeout:fn=>{scheduled.push(fn);return scheduled.length},clearTimeout(){}};
vm.createContext(sand);
for(const block of scripts)vm.runInContext(block,sand);
vm.runInContext('window.testGame={ get state(){return state},get battle(){return battle},startNewGame,openCharCreate,finishCharCreate,descendFromTown,startBattle,processTurn,cmdAttack,cmdDefend,cmdFlee,runEnemyTurn,renderDungeon,selectEnemyTarget,createInitialState,saveGame,saveNamedGame,readNamedSaves,readAutosave,restoreNamedGame,deleteNamedGame,restoreFromSave,snapshotGame,interact,getFrontTile,turnPlayer,moveStep,openTownHub,resetDungeonDoors,openModal,closeModal,advanceTurn,currentHero,cmdSkills,pickSkill,cancelBattleChoice,cmdItems,useBattleItem,applyBattleItem,selectDifficulty,chooseEncounter,currentEvent,resolveExpeditionEvent,endBattle,addItemToInventory,getHeroStats,encounterWindow,guardianPending,beginGuardian,validSnapshot,drawMinimap,skillDetails,xpRequired,gainExperience,combatXP,learnSpell,availableSpells,openSpellbook,castFieldSpell,spendSkillPoint,collectExplorationXP,enemyDamage,damageMultiplier,damageType,enemyStrike,cmdProtect,protectAlly,acceptSurrender,summonEnemy,periodicDamage,decayEffects,chooseEnemyTarget,cmdTactics,openSkillProgress,promoteHero,openHeroProgress,livingHere,livingAt,openLivingEncounter,chooseLivingAction,buyLivingItem,spawnLivingEncounter,advancePatrol,livingTile,escapeBattle,get fixedContacts(){return LIVING_FIXED},treasureContents,openTreasureChest,merchantGearHTML,merchantGearDelta,selectMerchantHero,compareMerchantItem,merchantInventory,returnToMerchant,townBuy,townSell,equipItem,createDraftHero,modDraftStat,get draft(){return charDraft},get items(){return ITEMS},get quests(){return QUESTS},questEntry,questOutcome,questTruth,questStanding,questAt,questAccessible,questSpellUnlocked,activateQuest,openQuestDetail,openQuestSite,recoverQuestRelic,beginQuestTrial,chooseQuestOutcome,openQuestJournal,trackQuest,questEpilogue,merchantPrice,get floors(){return FLOORS}};',sand);
// The historical suite deliberately exercises pre-v4.1 training and saves.
// The new default is independently exercised in sanctum-talents41.test.cjs.
vm.runInContext('const freshProgression41=initializeProgression;initializeProgression=function(h,fresh=false){freshProgression41(h,fresh);if(fresh)delete h.treeVersion41;}',sand);
const g=window.testGame;
const legacy=g.createInitialState();
legacy.party[0].lv=3;legacy.party[0].xp=47;legacy.gold=321;
local.set('sanctum_mad_overlord_save_v1',JSON.stringify(legacy));
window.onload();
assert.equal(g.readNamedSaves().length,1);assert.equal(g.readNamedSaves()[0].name,'Previous browser save');
assert.equal(g.readNamedSaves()[0].snapshot.party[0].lv,3);
g.openCharCreate();g.finishCharCreate();g.descendFromTown();assert.equal(g.state.party.length,4);assert(local.has('sanctum_mad_overlord_save_v1'));g.renderDungeon(100);
g.openModal('save');
g.state.party[0].lv=2;g.state.party[0].xp=39;g.state.party[0].hp=17;g.state.party[0].mp=3;g.state.party[0].tree={f_might:2};g.state.party[0].skills.push('shield_bash');g.state.party[0].equip.weapon='steel_claymore';g.state.gold=252;
const floor=g.floors[0];let door;
for(let y=0;y<floor.grid.length;y++) for(let x=0;x<floor.grid[y].length;x++) if(floor.grid[y][x]===3 && !door)door={x,y};
assert(door);g.state.unlockedDoors['0:'+door.x+','+door.y]=true;g.resetDungeonDoors(g.state.unlockedDoors);
assert.equal(g.floors[0].grid[door.y][door.x],0);
const expected=JSON.parse(JSON.stringify(g.state));
assert(g.saveNamedGame('Before boss'));const first=g.readNamedSaves().find(s=>s.name==='Before boss');
assert(first);assert.equal(first.snapshot.party[0].xp,39);assert(elements.get('modal-body').innerHTML.includes('Before boss'));
g.state.party[0].lv=5;g.state.party[0].xp=16;g.state.gold=987;g.saveGame(false);
assert(g.saveNamedGame('After boss'));const second=g.readNamedSaves().find(s=>s.name==='After boss');
assert.equal(second.snapshot.party[0].lv,5);assert.equal(g.readNamedSaves().find(s=>s.id===first.id).snapshot.party[0].lv,2);
assert.equal(g.readAutosave().party[0].lv,5);
confirmAnswer=false;assert(!g.restoreNamedGame(first.id));assert.equal(g.state.party[0].lv,5);
confirmAnswer=true;g.startNewGame();assert.equal(g.floors[0].grid[door.y][door.x],3);
assert(g.restoreNamedGame(first.id));assert.equal(g.state.party[0].lv,2);assert.equal(g.state.party[0].xp,39);
assert.deepEqual(JSON.parse(JSON.stringify(g.state.party)),expected.party);
assert.deepEqual(JSON.parse(JSON.stringify(g.state.inventory)),expected.inventory);
assert.deepEqual(JSON.parse(JSON.stringify(g.state.explored)),expected.explored);
assert.equal(g.floors[0].grid[door.y][door.x],0);assert.equal(g.state.gold,252);
assert.equal(g.readAutosave().party[0].lv,2);
assert(g.restoreNamedGame(second.id));assert.equal(g.state.party[0].lv,5);assert.equal(g.state.gold,987);
g.state.gold=111;confirmAnswer=false;assert(!g.saveNamedGame('Before boss'));assert.equal(g.readNamedSaves().find(s=>s.id===first.id).snapshot.gold,252);
confirmAnswer=true;assert(g.saveNamedGame('Before boss'));assert.equal(g.readNamedSaves().find(s=>s.id===first.id).snapshot.gold,111);
g.openTownHub('merchant');assert(g.saveNamedGame('In town'));const town=g.readNamedSaves().find(s=>s.name==='In town');
g.startNewGame();assert(g.restoreNamedGame(town.id));assert(!elements.get('town-screen').classList.contains('hidden'));
g.descendFromTown();g.state.gold=456;g.saveGame(false);g.state.gold=1;assert(g.restoreFromSave());assert.equal(g.state.gold,456);
confirmAnswer=false;assert(!g.deleteNamedGame(second.id));confirmAnswer=true;assert(g.deleteNamedGame(second.id));assert(!g.readNamedSaves().some(s=>s.id===second.id));
assert(g.readNamedSaves().some(s=>s.id==='legacy-v1'));console.log('PASS: legacy migration, independent named snapshots, complete party/inventory/map restoration, overwrite/delete confirmations, town restoration and separate autosave.');
g.startNewGame();
g.startBattle(['slime']);assert(g.battle);assert(!g.saveNamedGame('During combat'));assert.equal(g.battle.turnQueue[0].side,'hero');
const actor=g.currentHero(), hp=g.battle.enemies[0].hp;
g.cmdDefend();assert.equal(g.battle.mode,'resolving');assert(g.battle.defending.has(actor.id));
g.cmdAttack();assert.equal(g.battle.enemies[0].hp,hp);
g.advanceTurn();
const itemActor=g.currentHero();assert(itemActor);
const target=g.state.party.find(h=>h.id!==itemActor.id), index=g.state.party.indexOf(target);target.hp=1;
g.addItemToInventory('hp_potion');
const qty=()=>g.state.inventory.find(i=>i.id==='hp_potion')?.qty||0;
const before=qty(), actorHp=itemActor.hp;
g.cmdItems();g.useBattleItem('hp_potion');assert.equal(g.battle.mode,'item_target');g.applyBattleItem(index);
assert(target.hp>1);assert(elements.get('target-fx-layer').children.some(f=>f.children[0].textContent.includes('+'+(target.hp-1)+' HP')));assert.equal(itemActor.hp,actorHp); assert.equal(qty(),before-1);g.applyBattleItem(index);assert.equal(qty(),before-1);
g.advanceTurn();
while(g.battle.mode!=='enemy'){g.cmdDefend();g.advanceTurn();}
g.runEnemyTurn(g.battle.turnQueue[0].id);g.advanceTurn();
while(g.battle.mode==='enemy'){g.runEnemyTurn(g.battle.turnQueue[0].id);g.advanceTurn();}
const skillHero=g.currentHero(), oldMP=skillHero.mp;skillHero.mp=0;
g.cmdSkills();g.pickSkill(skillHero.skills[0]);assert.equal(g.battle.mode,'skills');assert.equal(skillHero.mp,0);g.cancelBattleChoice();skillHero.mp=oldMP;
math.random=()=>0;g.cmdFlee();assert.equal(g.battle,null);console.log('PASS: guarded turns, targeted consumables, enemy turns, skill mana validation and flee.');
math.random=()=>0.4;
g.selectDifficulty('story');g.startNewGame();assert.equal(g.state.difficulty,'story');const storyWindow=g.encounterWindow();
assert.equal(g.chooseEncounter().length,1);
g.startBattle(['slime']);const storyHP=g.battle.enemies[0].maxHp;math.random=()=>0;g.cmdFlee();assert.equal(g.battle,null);
g.selectDifficulty('veteran');g.startNewGame();assert.equal(g.state.difficulty,'veteran');assert(g.encounterWindow().min<storyWindow.min);
g.startBattle(['slime']);assert(g.battle.enemies[0].maxHp>storyHP);g.cmdFlee();
g.selectDifficulty('adventurer');g.startNewGame();
g.state.x=3;g.state.y=3;const money=g.state.gold;assert.equal(g.currentEvent().id,'lantern');
g.resolveExpeditionEvent('safe');assert.equal(g.state.gold,money+20);assert.equal(g.state.events.lantern,'safe');g.resolveExpeditionEvent('safe');assert.equal(g.state.gold,money+20);
g.state.floor=1;g.state.x=5;g.state.y=5;
g.resolveExpeditionEvent('challenge');assert.equal(g.battle.eventId,'reliquary');g.endBattle(true);assert.equal(g.state.events.reliquary,'challenge');assert(g.state.inventory.some(i=>i.id==='runed_buckler'));
g.closeModal();g.state.x=1;g.state.y=10;g.interact();assert.equal(g.state.floor,0);assert.equal(g.floors[0].grid[g.state.y][g.state.x],7);
assert(g.saveNamedGame('Discovery checkpoint'));const slot=g.readNamedSaves().find(s=>s.name==='Discovery checkpoint');g.startNewGame();g.restoreNamedGame(slot.id);assert.equal(g.state.events.reliquary,'challenge');assert.equal(g.state.events.lantern,'safe');
console.log('PASS: difficulty scaling, first encounter, repeat-safe discoveries, challenge rewards, stairs and persisted expedition state.');
g.startNewGame();g.startBattle(['malakor'],true);
const boss=g.battle.enemies[0];boss.hp=Math.floor(boss.maxHp*.50);
while(g.battle.mode!=='enemy'){g.cmdDefend();g.advanceTurn();}
const health=()=>g.state.party.reduce((sum,h)=>sum+h.hp,0);
const preCharge=health();g.runEnemyTurn(0);assert(boss.charging);assert.equal(health(),preCharge);g.advanceTurn();
while(g.battle.mode!=='enemy'){g.cmdDefend();g.advanceTurn();}
const beforeNova=health();g.runEnemyTurn(0);assert(!boss.charging);assert(health()<beforeNova);
console.log('PASS: boss telegraphs its area attack before dealing damage.');

assert(elements.get('target-fx-layer').children.some(f=>f.children[0].textContent.startsWith('−')));
g.startNewGame();
g.startBattle(['slime']);
g.cmdAttack();
assert(elements.get('target-fx-layer').children.some(f=>f.children[0].textContent.includes('−')));
g.startNewGame();
g.state.party[0].lv=2;g.state.party[0].xp=g.state.party[0].nextXp-1;g.state.party[1].xp=g.state.party[1].nextXp-1;
g.startBattle(['slime']);g.endBattle(true);
assert(elements.get('modal-body').innerHTML.includes('Choose Class Upgrades'));
assert(elements.get('modal-body').innerHTML.includes('Allocate Skill Points'));
assert(elements.get('modal-body').innerHTML.includes('Class upgrade unlocked'));
assert.equal(g.state.party[0].lv,3);
g.openModal('promotion');assert(elements.get('modal-body').innerHTML.includes('promoteHero(0, 0, true)'));
const sp=g.state.party[0].sp;confirmAnswer=false;g.promoteHero(0,0,true);assert(!g.state.party[0].promo);
confirmAnswer=true;g.promoteHero(0,0,true);assert(g.state.party[0].promo);assert.equal(g.state.party[0].sp,sp+1);
g.openSkillProgress(0);assert(elements.get('modal-body').innerHTML.includes('Available SP'));
g.closeModal();g.openHeroProgress(1);assert(elements.get('modal-body').innerHTML.includes('Available SP'));
console.log('PASS: target damage and healing effects, level-up skill navigation, class unlock, promotion confirmation and persistent progress access.');

// Prove every floor is 20x20 and its objective, treasure and shrines are reachable.
for (const [i,f] of g.floors.entries()) {
  assert.equal(f.grid.length,20);assert(f.grid.every(row=>row.length===20));
  const queue=[[f.startX,f.startY]],seen=new Set([f.startX+','+f.startY]);
  for (let k=0;k<queue.length;k++){
    const [x,y]=queue[k];for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
      const nx=x+dx,ny=y+dy,key=nx+','+ny,t=f.grid[ny]?.[nx];
      if(t===undefined||t===1||t===2||seen.has(key))continue;seen.add(key);queue.push([nx,ny]);
    }
  }
  assert(seen.has(f.exit.x+','+f.exit.y),'unreachable exit '+f.code);
  assert(Object.keys(f.chests).every(k=>seen.has(k)),'unreachable chest '+f.code);
  for(let y=0;y<20;y++)for(let x=0;x<20;x++)if(f.grid[y][x]===6)assert(seen.has(x+','+y),'unreachable shrine '+f.code);
}
console.log('PASS: eight 20×20 maps; all stairs, shrines and treasures are reachable.');
// Simulate original 1.5.x snapshot and restore without losing party, coordinates, fog or loot.
g.startNewGame();
const old=JSON.parse(JSON.stringify(g.snapshotGame()));
delete old.dungeonVersion;delete old.defeatedGuardians;
old.explored=old.explored.slice(0,3).map(f=>f.slice(0,12).map(r=>r.slice(0,12)));
old.floor=1;old.x=3;old.y=9;old.explored[1][9][3]=true;old.gold=951;old.party[0].lv=5;
assert(g.validSnapshot(old));
local.set('sanctum_mad_overlord_save_v1',JSON.stringify(old));assert(g.restoreFromSave());
assert.equal(g.state.floor,1);assert.equal(g.state.x,3);assert.equal(g.state.y,9);assert.equal(g.state.gold,951);assert.equal(g.state.party[0].lv,5);assert.equal(g.state.explored.length,8);assert(g.state.explored[1][9][3]);assert(g.state.defeatedGuardians[0]);
old.floor=2;old.x=5;old.y=1;old.bossDefeated=true;old._save.screen='victory';
local.set('sanctum_mad_overlord_save_v1',JSON.stringify(old));assert(g.restoreFromSave());assert(!g.state.bossDefeated);assert(g.state.defeatedGuardians[2]);
assert(elements.get('end-screen').classList.contains('hidden'));
console.log('PASS: legacy 12×12 saves migrate coordinates, party, gold, fog, and completed campaign progress.');
g.startNewGame();
for(let f=0;f<5;f++){
  g.closeModal();g.state.floor=f;g.state.x=17;g.state.y=17;g.interact();
  assert(g.battle&&g.battle.isBoss);assert.equal(g.battle.guardianFloor,f);
  assert(g.battle.enemies[0].maxHp>=240);
  g.endBattle(true);assert(g.state.defeatedGuardians[f]);assert(!g.state.bossDefeated);
  g.closeModal();g.interact();assert.equal(g.state.floor,f+1);assert.equal(g.state.x,g.floors[f+1].startX);assert.equal(g.state.y,g.floors[f+1].startY);
}
g.state.x=17;g.state.y=17;g.interact();assert(g.battle.enemies[0].maxHp>=1420);g.endBattle(true);assert(g.state.bossDefeated);assert(!elements.get('end-screen').classList.contains('hidden'));
assert(g.saveNamedGame('Six floors cleared'));const full=g.readNamedSaves().find(s=>s.name==='Six floors cleared');g.startNewGame();assert(g.restoreNamedGame(full.id));assert(g.state.bossDefeated);assert.equal(g.state.floor,5);
console.log('PASS: five guardian gates unlock only upon victory, Malakor ends the campaign, deep-floor saves restore.');
g.startNewGame();g.startBattle(['slime']);g.cmdSkills();
assert(elements.get('battle-commands').innerHTML.includes('MP'));assert(elements.get('battle-commands').innerHTML.includes('one enemy')||elements.get('battle-commands').innerHTML.includes('One enemy')||elements.get('battle-commands').innerHTML.includes('All enemies')||elements.get('battle-commands').innerHTML.includes('One living ally'));
console.log('PASS: visible skill descriptions and targeting.');

g.startNewGame();
const [f,r,c,m]=g.state.party;
assert(r.nextXp<f.nextXp&&f.nextXp<c.nextXp&&c.nextXp<m.nextXp);
assert(f.nextXp>80);assert(!m.skills.includes('fireball'));assert(m.skills.includes('arcane_dart'));assert(!c.skills.includes('radiant_pulse'));
f.hp=1;f.mp=0;c.hp=0;g.gainExperience(140);
assert.equal(f.lv,2);assert.equal(r.lv,2);assert.equal(c.lv,1);assert.equal(m.lv,1);
assert.equal(f.hp,8);assert.equal(f.mp,2);assert.equal(c.hp,0);
assert(g.combatXP({lv:15},[{id:'slime',xp:24}])<g.combatXP({lv:1},[{id:'slime',xp:24}]));
g.gainExperience(50);assert.equal(c.lv,2);assert.equal(m.lv,2);assert.equal(c.hp,0);assert.equal(m.spellPicks,1);
assert(!g.learnSpell(3,'fireball'));assert(g.learnSpell(3,'drowse'));assert.equal(m.spellPicks,0);assert(!g.learnSpell(3,'drowse'));
g.closeModal();g.gainExperience(400);assert(m.lv>=3);assert(m.spellPicks>0);assert(g.learnSpell(3,'reveal_secrets'));
assert(elements.get('modal-body').innerHTML.includes('Reveal Secrets'));
g.closeModal();const mp=m.mp;g.state.x=3;g.state.y=3;assert(g.castFieldSpell(3,'reveal_secrets',0));assert.equal(m.mp,mp-6);assert(g.state.explored[0][3][6]);
g.state.explored[0].forEach(row=>row.fill(true));assert.equal(g.collectExplorationXP(),0);assert.equal(g.collectExplorationXP(),0);assert(vm.runInContext("spellEffectKeys(SKILLS.mend).includes('heal')&&spellEffectKeys(SKILLS.fireball).includes('fire')&&spellEffectKeys(SKILLS.frostbolt).includes('frost')&&spellEffectKeys(SKILLS.shadow_recall).includes('returnGate')",sand));
console.log('PASS: class thresholds, staggered levels, resource preservation, weak-enemy XP, spell picks, tier locking, field reveal, no mapping XP, and semantic spell icons.');
g.startNewGame();
const mh=g.state.party[3];mh.lv=5;mh.spellPicks=2;assert(g.learnSpell(3,'ice_prison'));assert(g.learnSpell(3,'mana_ward'));g.closeModal();
g.startBattle(['mimic']);g.battle.turnQueue=[{side:'hero',id:mh.id,name:mh.name}];g.battle.mode='main';math.random=()=>0.2;g.cmdSkills();g.pickSkill('ice_prison');assert(g.battle.enemies[0].stun===2);assert.equal(g.battle.mode,'resolving');
g.startNewGame();const mageWard=g.state.party[3];mageWard.lv=3;mageWard.spellPicks=1;g.learnSpell(3,'mana_ward');g.closeModal();
g.startBattle(['slime']);g.battle.turnQueue=[{side:'hero',id:mageWard.id,name:mageWard.name}];g.battle.mode='main';g.cmdSkills();g.pickSkill('mana_ward');assert.equal(g.battle.mode,'target_ally');
// cast via the real targeted action
vm.runInContext('executeHeroAction(0)',sand);assert(g.battle.wards[g.state.party[0].id]>0);
const tank=g.state.party[0],enemy={mag:20,atk:20};tank.hp=100;const warded=g.enemyDamage(enemy,tank,true);g.battle.wards[tank.id]=0;tank.hp=100;assert(g.enemyDamage(enemy,tank,true)>warded);
g.startNewGame();const cl=g.state.party[2];g.state.party[0].hp=1;const oldMana=cl.mp;assert(g.castFieldSpell(2,'mend',0));assert(g.state.party[0].hp>1);assert.equal(cl.mp,oldMana-7);
g.closeModal();const spBefore=g.state.party[0].sp;g.spendSkillPoint(0,'f_wall');assert.equal(g.state.party[0].sp,spBefore);g.state.party[0].lv=3;g.spendSkillPoint(0,'f_disarm');assert(g.state.party[0].skills.includes('disarm'));
console.log('PASS: actual stun, magic ward reduction, out-of-combat healing and level/promotion-gated skills.');
const prior=JSON.parse(JSON.stringify(g.snapshotGame()));prior.party[3].lv=5;prior.party[3].xp=40;prior.party[3].nextXp=80;prior.party[3].skills=['frostbolt','fireball'];delete prior.party[3].progressionVersion;delete prior.party[3].spellPicks;
local.set('sanctum_mad_overlord_save_v1',JSON.stringify(prior));assert(g.restoreFromSave());const migrated=g.state.party[3];assert.equal(migrated.lv,5);assert(migrated.skills.includes('fireball'));assert.equal(migrated.spellPicks,4);assert.equal(migrated.xp,Math.floor(migrated.nextXp/2));
g.saveNamedGame('Progression test');const progressSlot=g.readNamedSaves().find(s=>s.name==='Progression test');g.startNewGame();g.restoreNamedGame(progressSlot.id);assert.equal(g.state.party[3].spellPicks,4);assert(g.state.party[3].skills.includes('fireball'));
console.log('PASS: legacy percentage XP migration, retained legacy spells, retroactive choices and named-save round trip.');

// Tactical combat test helpers explicitly select the next actor, preserving the real command handlers.
function heroTurn(h){g.battle.turnQueue=[{side:'hero',id:h.id,name:h.name}];g.battle.mode='main';g.battle.turnPrepared=true;}
function enemyTurn(e){g.battle.turnQueue=[{side:'enemy',id:e.uid,name:e.name}];g.battle.mode='enemy';g.battle.turnPrepared=true;}
// Target numbers follow the living enemies' on-screen order, not their persistent UIDs.
g.startNewGame();g.closeModal();g.startBattle(['slime','goblin','skeleton']);g.battle.enemies[0].hp=0;
heroTurn(g.state.party[0]);math.random=()=>.4;g.cmdAttack();
let targetHTML=elements.get('enemy-stage').innerHTML;
assert(targetHTML.includes('[1] Goblin Raider'));assert(targetHTML.includes('[2] Skeleton Knight'));assert(!targetHTML.includes('[3]'));
assert.match(targetHTML,/id="enemy-1" onclick="selectEnemyTarget\(0\)"/);
assert(targetHTML.includes('aria-label="Target 1: Goblin Raider'));
const goblinBefore=g.battle.enemies[1].hp,skeletonBefore=g.battle.enemies[2].hp;
g.selectEnemyTarget(0);assert(g.battle.enemies[1].hp<goblinBefore);assert.equal(g.battle.enemies[2].hp,skeletonBefore);
g.startNewGame();g.closeModal();g.startBattle(['slime','goblin','skeleton','wraith']);
g.battle.enemies[0].hp=0;g.battle.enemies[2].hp=0;assert(g.summonEnemy('mimic',g.battle.enemies[1]));
heroTurn(g.state.party[3]);g.cmdSkills();g.pickSkill('frostbolt');
targetHTML=elements.get('enemy-stage').innerHTML;
assert(targetHTML.includes('[1] Goblin Raider'));assert(targetHTML.includes('[2] Shadow Wraith'));assert(targetHTML.includes('[3] Gilded Mimic'));
assert.match(targetHTML,/id="enemy-4" onclick="selectEnemyTarget\(2\)"/);
const wraithBefore=g.battle.enemies[3].hp,mimicBefore=g.battle.enemies[4].hp,goblinBeforeKey=g.battle.enemies[1].hp;
vm.runInContext('combatKeyQuietUntil=0;combatBlockedKeys.clear()',sand);keyListeners.keydown({key:'9'});assert.equal(g.battle.mode,'target_enemy');
keyListeners.keydown({key:'2'});assert(g.battle.enemies[3].hp<wraithBefore);assert.equal(g.battle.enemies[4].hp,mimicBefore);assert.equal(g.battle.enemies[1].hp,goblinBeforeKey);
g.startNewGame();g.startBattle(['slime','skeleton']);g.battle.enemies[0].hp=0;heroTurn(g.state.party[0]);
const lastBefore=g.battle.enemies[1].hp;g.cmdAttack();assert(g.battle.enemies[1].hp<lastBefore);
console.log('PASS: living target numbers are consecutive after kills, clicks and number keys resolve stable IDs, invalid keys do nothing, summons and single-survivor auto-targeting work.');

g.startNewGame();assert.equal(g.damageMultiplier({id:'skeleton'},'blunt'),1.35);assert.equal(g.damageMultiplier({id:'skeleton'},'pierce'),.70);
assert.equal(g.damageType(g.state.party[1],null),'pierce');
g.startBattle(['skeleton']);let skel=g.battle.enemies[0],hero=g.state.party[0];
hero.equip.weapon='oak_mace';heroTurn(hero);math.random=()=>.4;const hpBefore=skel.hp;g.cmdAttack();
assert(skel.hp<hpBefore);assert(elements.get('battle-log').textContent.includes('WEAK'));
g.startNewGame();g.startBattle(['mimic']);const mage=g.state.party[3];mage.skills.push('ice_prison');heroTurn(mage);math.random=()=>.2;g.cmdSkills();g.pickSkill('ice_prison');
let mimic=g.battle.enemies[0];assert(mimic.effects.frozen>0);const tank2=g.state.party[0];tank2.equip.weapon='oak_mace';heroTurn(tank2);g.cmdAttack();assert(!mimic.effects.frozen);assert(!mimic.stun);assert(elements.get('battle-log').textContent.includes('ICE SHATTER'));
g.startNewGame();g.startBattle(['slime']);const caster=g.state.party[3];heroTurn(caster);
g.battle.heroEffects[caster.id].silence=2;g.cmdSkills();const mana=caster.mp;g.pickSkill('frostbolt');assert.equal(caster.mp,mana);assert.equal(g.battle.mode,'skills');g.cancelBattleChoice();
const poisonHero=g.state.party[0],fx=g.battle.heroEffects[poisonHero.id];fx.burn=2;fx.bleed=2;const beforeDots=poisonHero.hp;
g.periodicDamage('hero',poisonHero,fx);assert(poisonHero.hp<beforeDots);g.decayEffects(fx);assert.equal(fx.burn,1);g.decayEffects(fx);assert.equal(fx.burn,0);
console.log('PASS: weapon affinities, frozen-to-blunt synergy, silence blocks casting, and timed damage effects.');
g.startNewGame();g.startBattle(['goblin']);heroTurn(g.state.party[0]);
const protector=g.state.party[0],protectedHero=g.state.party[2],goblin=g.battle.enemies[0];
g.cmdProtect();assert.equal(g.battle.mode,'protect_target');g.protectAlly(2);assert.equal(g.battle.protectors[protectedHero.id],protector.id);
const protectedHP=protectedHero.hp,protectorHP=protector.hp,goblinHP=goblin.hp;
math.random=()=>.45;g.enemyStrike(goblin,protectedHero,false);assert.equal(protectedHero.hp,protectedHP);assert(protector.hp<protectorHP);assert(goblin.hp<goblinHP);assert(!g.battle.protectors[protectedHero.id]);
console.log('PASS: protected ally avoids physical strike, guard absorbs it and counters once.');
g.startNewGame();g.startBattle(['cultist','troll']);let cultist=g.battle.enemies[0],troll=g.battle.enemies[1];troll.hp=20;enemyTurn(cultist);g.runEnemyTurn(cultist.uid);assert(troll.hp>20);
const trollHP=troll.hp;enemyTurn(troll);g.runEnemyTurn(troll.uid);assert(troll.hp>trollHP);
troll.regenBlocked=2;const blockedHP=troll.hp;enemyTurn(troll);g.runEnemyTurn(troll.uid);assert.equal(troll.hp,blockedHP);
g.startNewGame();g.startBattle(['assassin']);const ass=g.battle.enemies[0];assert.equal(g.chooseEnemyTarget(ass,g.state.party,false).row,'back');
g.startNewGame();g.startBattle(['necromancer']);const necro=g.battle.enemies[0];enemyTurn(necro);math.random=()=>.1;g.runEnemyTurn(necro.uid);
assert.equal(g.battle.enemies.length,2);const summon=g.battle.enemies[1];assert(summon.summoned);assert.equal(summon.xp,0);assert.equal(summon.gold,0);assert(!g.battle.turnQueue.some(u=>u.id===summon.uid));
console.log('PASS: enemy healing, regeneration and fire blockade, rear-row targeting, and limited reward-free summoning.');
g.startNewGame();g.startBattle(['goblin']);const yielding=g.battle.enemies[0];yielding.hp=3;enemyTurn(yielding);math.random=()=>.5;g.runEnemyTurn(yielding.uid);assert(yielding.yielding);
const goldBefore=g.state.gold;heroTurn(g.state.party[0]);g.acceptSurrender();assert(!g.battle);assert.equal(g.state.gold,goldBefore+12);
g.startNewGame();math.random=()=>.01;g.startBattle(['slime'],false,null,null,true);assert.equal(g.battle.opener,'ambush');assert(g.battle.turnQueue.every(u=>u.side==='enemy'));
g.startNewGame();math.random=()=>.99;g.startBattle(['slime'],false,null,null,true);assert.equal(g.battle.opener,'surprise');assert(g.battle.turnQueue.every(u=>u.side==='hero'));
console.log('PASS: morale and surrender with reduced loot, contextual surprise and ambush rounds.');
g.startNewGame();math.random=()=>.4;g.startBattle(['mirror_regent'],true,null,2);const mirror=g.battle.enemies[0];mirror.hp=mirror.maxHp*.5;enemyTurn(mirror);g.runEnemyTurn(mirror.uid);
assert(mirror.charging);assert(g.battle.enemies.some(e=>e.summoned&&e.id==='wraith'));assert(elements.get('battle-log').textContent.includes('reinforcement'));
g.startNewGame();g.startBattle(['vault_colossus'],true,null,3);const vault=g.battle.enemies[0];vault.hp=vault.maxHp*.5;enemyTurn(vault);g.runEnemyTurn(vault.uid);assert(vault.charging&&vault.guarding);
g.startNewGame();g.startBattle(['eclipse_oracle'],true,null,4);const oracle=g.battle.enemies[0];oracle.hp=oracle.maxHp*.5;enemyTurn(oracle);g.runEnemyTurn(oracle.uid);assert(oracle.charging&&oracle.magicWard);
console.log('PASS: distinct boss phase reinforcement, armored stance and magic ward.');

// Living dungeon: authored positions, meaningful choices, limited stock, and no reward duplication.
g.startNewGame();math.random=()=>.4;g.closeModal();
for(const e of g.fixedContacts){
  assert.equal(g.floors[e.floor].grid[e.y][e.x],0);
  const floor=g.floors[e.floor],queue=[[floor.startX,floor.startY]],seen=new Set();
  while(queue.length){const [x,y]=queue.shift(),key=x+','+y;if(seen.has(key)||floor.grid[y]?.[x]===undefined||[1,2].includes(floor.grid[y][x]))continue;seen.add(key);queue.push([x+1,y],[x-1,y],[x,y+1],[x,y-1]);}
  assert(seen.has(e.x+','+e.y),'Unreachable contact '+e.id);
}
function visit(id){const e=g.fixedContacts.find(e=>e.id===id);g.closeModal();Object.assign(g.state,{floor:e.floor,x:e.x,y:e.y});g.openLivingEncounter();}
visit('cartographer');assert.equal(g.livingHere().kind,'aid');g.addItemToInventory('hp_potion');const aidQty=qty(),aidGold=g.state.gold;
assert(g.chooseLivingAction('help'));assert.equal(qty(),aidQty-1);assert.equal(g.state.gold,aidGold+15);assert.equal(g.state.living.reputation,2);assert(!g.livingHere());assert(!g.chooseLivingAction('help'));assert(g.state.living.clues.length);
visit('merchant');g.state.gold=1000;const merchantKey=g.livingHere().key;
assert(g.buyLivingItem('hp_potion'));assert.equal(g.state.living.stock[merchantKey].hp_potion.qty,2);
assert(g.buyLivingItem('hp_potion'));assert(g.buyLivingItem('hp_potion'));assert(!g.buyLivingItem('hp_potion'));g.state.gold=0;assert(!g.buyLivingItem('mp_potion'));g.closeModal();
assert(g.saveNamedGame('Living dungeon'));const livingSave=g.readNamedSaves().find(s=>s.name==='Living dungeon');g.startNewGame();assert(g.restoreNamedGame(livingSave.id));assert.equal(g.state.living.stock[merchantKey].hp_potion.qty,0);assert.equal(g.state.living.reputation,2);assert.equal(g.state.living.resolved['fixed:cartographer'],'Traveler aided');
visit('prisoner');assert(g.chooseLivingAction('fight'));assert(g.battle.livingEncounter);g.escapeBattle('Escaped');assert(g.livingHere());assert(!g.state.living.resolved['fixed:prisoner']);g.openLivingEncounter();g.chooseLivingAction('fight');g.endBattle(true);assert.equal(g.state.living.resolved['fixed:prisoner'],'Keeper freed');assert(!g.livingHere());g.closeModal();
console.log('PASS: six reachable authored contacts, healing supply cost, reputation, clues, finite merchant stock, persistent named snapshots and battle resolution only on victory.');
g.startNewGame();g.closeModal();g.state.stats.steps=50;g.state.stats.wins=2;g.state.x=13;g.state.y=2;math.random=()=>.20;
assert(g.spawnLivingEncounter());const discovery=g.livingHere();assert(discovery&&discovery.key.startsWith('dynamic:'));assert(!g.spawnLivingEncounter());g.openLivingEncounter();
if(discovery.kind==='merchant')assert(g.chooseLivingAction('withdraw'));else assert(g.chooseLivingAction('withdraw')||g.chooseLivingAction('leave'));
assert(!g.spawnLivingEncounter());g.closeModal();g.state.stats.steps=80;g.state.x=14;g.state.y=2;g.advancePatrol();const patrol=g.state.living.patrols[0];assert(patrol);assert(g.livingTile(0,patrol.x,patrol.y));
g.state.stats.steps=82;g.advancePatrol();const moved=g.state.living.patrols[0];assert.equal(Math.abs(patrol.x-moved.x)+Math.abs(patrol.y-moved.y),1);Object.assign(g.state,{x:moved.x,y:moved.y});assert.equal(g.livingHere().kind,'patrol');g.openLivingEncounter();math.random=()=>0;assert(g.chooseLivingAction('hide'));assert(!g.livingHere());
const oldSnapshot=JSON.parse(JSON.stringify(g.snapshotGame()));delete oldSnapshot.living;local.set('sanctum_mad_overlord_save_v1',JSON.stringify(oldSnapshot));assert(g.restoreFromSave());assert(g.state.living&&g.state.living.reputation===0);assert.equal(g.state.party[0].lv,oldSnapshot.party[0].lv);
console.log('PASS: contextual dynamic discovery gating, safe patrol movement and evasion, pre-v1.9 save migration.');

// v2.0: the six optional quest discoveries and a save-specific shortcut.
g.startNewGame();g.closeModal();math.random=()=>.4;
for(const q of g.quests){
  const floor=g.floors[q.floor];assert.equal(floor.grid[q.y][q.x],0,'Quest location must be ordinary floor: '+q.id);
  assert(!g.fixedContacts.some(e=>e.floor===q.floor&&e.x===q.x&&e.y===q.y));
  const seen=new Set(),queue=[[floor.startX,floor.startY]];
  while(queue.length){const [x,y]=queue.shift(),key=x+','+y;if(seen.has(key)||floor.grid[y]?.[x]===undefined||[1,2].includes(floor.grid[y][x]))continue;seen.add(key);queue.push([x+1,y],[x-1,y],[x,y+1],[x,y-1]);}
  assert(seen.has(q.x+','+q.y),'Unreachable quest '+q.id);
  assert(!g.livingTile(q.floor,q.x,q.y),'Patrol/dynamic spawn overlaps quest '+q.id);
}
function goQuest(id){const q=g.quests.find(x=>x.id===id);g.closeModal();Object.assign(g.state,{floor:q.floor,x:q.x,y:q.y});assert(g.openQuestSite(q));return q;}
function returnQuest(id){const q=g.quests.find(x=>x.id===id),e=g.fixedContacts.find(c=>c.id===q.contact);g.closeModal();Object.assign(g.state,{floor:e.floor,x:e.x,y:e.y});g.openQuestDetail(id);}
function finishQuest(id,choice){const q=goQuest(id);assert(g.recoverQuestRelic(id));if(q.floor<4){assert(!g.chooseQuestOutcome(id,choice));returnQuest(id);}assert(g.chooseQuestOutcome(id,choice));g.closeModal();}
assert(!g.questSpellUnlocked('oathlight'));assert(!g.questSpellUnlocked('seal_ward'));assert(!g.activateQuest('betrayal'));
g.openTownHub('quests');assert(elements.get('town-body').innerHTML.includes('The Missing Cartographer'));assert(!elements.get('town-body').innerHTML.includes('The Lich’s Betrayal'));assert(g.activateQuest('cartographer'));g.descendFromTown();
goQuest('cartographer');assert.equal(g.state.quests.tracked,'cartographer');assert(g.trackQuest('cartographer'));assert.equal(g.state.quests.tracked,null);assert(g.trackQuest('cartographer'));assert.equal(g.state.quests.tracked,'cartographer');g.openQuestDetail('cartographer');
assert(!g.chooseQuestOutcome('cartographer','publish'));assert(g.recoverQuestRelic('cartographer'));assert(!g.chooseQuestOutcome('cartographer','publish'));returnQuest('cartographer');const questGold=g.state.gold;
assert(g.chooseQuestOutcome('cartographer','publish'));assert.equal(g.state.gold,questGold+45);assert(g.state.inventory.some(i=>i.id==='cartographer_compass'));assert.equal(g.questTruth(),1);assert.equal(g.questStanding().guild,1);assert(!g.chooseQuestOutcome('cartographer','sell'));assert.equal(g.state.gold,questGold+45);
g.closeModal();g.saveNamedGame('Quest branch');const questSave=g.readNamedSaves().find(s=>s.name==='Quest branch');
finishQuest('merchant_secret','return');assert.equal(g.state.living.stock['fixed:merchant'].greater_tonic.qty,1);assert.equal(g.state.living.stock['fixed:merchant'].brass_ring.qty,1);
const merchantPriceBefore=g.merchantPrice({price:100});assert(merchantPriceBefore<100);
g.closeModal();goQuest('debt');assert(g.beginQuestTrial('debt'));assert.equal(g.battle.questTrial,'debt');g.escapeBattle('Escaped');assert.equal(g.questEntry('debt').stage,'active');goQuest('debt');g.beginQuestTrial('debt');g.endBattle(true);assert.equal(g.questEntry('debt').stage,'ready');assert.equal(g.questEntry('debt').proof,'trial');returnQuest('debt');assert(g.chooseQuestOutcome('debt','remember'));assert(g.questSpellUnlocked('oathlight'));const cleric=g.state.party.find(h=>h.role==='Cleric');cleric.lv=4;cleric.spellPicks=2;assert(!g.availableSpells(cleric).includes('oathlight'));cleric.lv=5;assert(g.availableSpells(cleric).includes('oathlight'));const picksBefore=cleric.spellPicks;assert(g.learnSpell(g.state.party.indexOf(cleric),'oathlight'));assert.equal(cleric.spellPicks,picksBefore-1);g.closeModal();g.startBattle(['wraith','skeleton']);heroTurn(cleric);cleric.mp=40;const enemyHP=g.battle.enemies.map(e=>e.hp);g.cmdSkills();g.pickSkill('oathlight');assert(g.battle.enemies.every((e,i)=>e.hp<enemyHP[i]));g.escapeBattle('Test finished');g.closeModal();
assert.equal(g.floors[3].grid[3][12],1);finishQuest('heir','share');assert.equal(g.floors[3].grid[3][12],0);
finishQuest('seal','mend');assert(g.questSpellUnlocked('seal_ward'));const mage2=g.state.party.find(h=>h.role==='Mage');mage2.lv=8;mage2.spellPicks=2;assert(g.availableSpells(mage2).includes('seal_ward'));assert(g.learnSpell(g.state.party.indexOf(mage2),'seal_ward'));g.closeModal();g.startBattle(['gloom_stalker']);heroTurn(mage2);mage2.mp=50;g.cmdSkills();g.pickSkill('seal_ward');assert(g.state.party.filter(h=>h.hp>0).every(h=>g.battle.wards[h.id]===4));g.escapeBattle('Test finished');
goQuest('betrayal');g.recoverQuestRelic('betrayal');assert(g.chooseQuestOutcome('betrayal','release'));g.closeModal();assert(g.questEpilogue().includes('imprisoned souls'));assert(g.questTruth()>=2);
g.state.floor=5;g.startBattle(['malakor'],true,null,5);assert.equal(g.battle.enemies[0].hp,Math.round(g.battle.enemies[0].maxHp*.86));assert(Object.values(g.battle.wards).some(n=>n>0));g.startNewGame();
assert.equal(g.floors[3].grid[3][12],1);assert(g.restoreNamedGame(questSave.id));assert.equal(g.questOutcome('cartographer').id,'publish');assert.equal(g.questTruth(),1);assert(!g.questEntry('heir'));assert.equal(g.floors[3].grid[3][12],1);
console.log('PASS: six reachable quest sites, journal/track, one-time choices, faction standing, merchant reserve, trial escape/victory, gated spells, shortcut, final aid and independent named saves.');
g.startNewGame();goQuest('betrayal');g.recoverQuestRelic('betrayal');assert(!g.chooseQuestOutcome('betrayal','release'));assert(g.chooseQuestOutcome('betrayal','shatter'));g.closeModal();assert(g.questEpilogue().includes('binding crumbles'));g.startNewGame();
finishQuest('heir','share');g.saveNamedGame('Shortcut persistence');const routeSave=g.readNamedSaves().find(s=>s.name==='Shortcut persistence');g.startNewGame();assert.equal(g.floors[3].grid[3][12],1);assert(g.restoreNamedGame(routeSave.id));assert.equal(g.floors[3].grid[3][12],0);
const legacyQuest=JSON.parse(JSON.stringify(g.snapshotGame()));delete legacyQuest.quests;legacyQuest.living.met['fixed:cartographer']=true;local.set('sanctum_mad_overlord_save_v1',JSON.stringify(legacyQuest));assert(g.restoreFromSave());assert.equal(g.questEntry('cartographer').stage,'active');assert(!g.questEntry('heir'));assert.equal(g.floors[3].grid[3][12],1);assert.equal(g.state.gold,legacyQuest.gold);
console.log('PASS: alternative ending with no prior quests, locked truth branch, restored shortcut and non-destructive v1.9 migration.');

g.startNewGame();goQuest('merchant_secret');assert(g.recoverQuestRelic('merchant_secret'));g.closeModal();g.openTownHub('quests');g.openQuestDetail('merchant_secret');assert(g.chooseQuestOutcome('merchant_secret','expose'));assert.equal(g.questOutcome('merchant_secret').id,'expose');assert(!g.state.living.stock['fixed:merchant']?.greater_tonic);assert.equal(g.questStanding().guild,1);g.closeModal();assert(elements.get('town-body').innerHTML.includes('Completed'));
g.saveNamedGame('Quest board');const boardSave=g.readNamedSaves().find(s=>s.name==='Quest board');g.startNewGame();assert(g.restoreNamedGame(boardSave.id));assert(!elements.get('town-screen').classList.contains('hidden'));assert(elements.get('town-body').innerHTML.includes('The Merchant’s Secret'));
console.log('PASS: recovered evidence requires return for early quests; town board claim, alternative merchant branch and town-tab restoration.');

// v2.0.1: preserve authored loot/key and determine extra loot once per expedition.
g.startNewGame();g.closeModal();g.state.floor=0;[g.state.x,g.state.y]=[5,1];
let foundGear=false,foundSupply=false,foundPlain=false,chosenSeed;
for(let seed=0;seed<200;seed++){g.state.treasureSeed=seed;const t=g.treasureContents(g.state,0,5,1);assert.equal(t.items[0].id,'iron_key');assert(t.items.every(e=>g.items[e.id]));if(t.items.length===1)foundPlain=true;else if(g.items[t.items[1].id].type==='consumable')foundSupply=true;else{foundGear=true;chosenSeed=seed;}}
assert(foundGear&&foundSupply&&foundPlain);g.state.treasureSeed=chosenSeed;
const loot=JSON.parse(JSON.stringify(g.treasureContents(g.state,0,5,1)));const oldGold=g.state.gold;g.saveNamedGame('Before treasure');
const treasureSlot=g.readNamedSaves().find(s=>s.name==='Before treasure');assert(g.openTreasureChest());assert.equal(g.state.gold,oldGold+loot.gold);assert(g.state.inventory.some(e=>e.id==='iron_key'));assert(g.state.inventory.some(e=>e.id===loot.items[1].id));assert(elements.get('modal-body').innerHTML.includes('Bonus find'));assert(elements.get('modal-body').innerHTML.includes(g.items[loot.items[1].id].name));g.closeModal();assert(!g.openTreasureChest());assert(g.restoreNamedGame(treasureSlot.id));assert.deepEqual(JSON.parse(JSON.stringify(g.treasureContents(g.state,0,5,1))),loot);g.state.party.forEach(h=>h.xp=h.nextXp-1);assert(g.openTreasureChest());assert(elements.get('modal-title').textContent.includes('Level Up'));assert(elements.get('modal-body').innerHTML.includes('Bonus find'));g.closeModal();
const priorChest=JSON.parse(JSON.stringify(g.snapshotGame()));delete priorChest.treasureSeed;local.set('sanctum_mad_overlord_save_v1',JSON.stringify(priorChest));assert(g.restoreFromSave());assert(Number.isInteger(g.state.treasureSeed));assert(!g.openTreasureChest());
console.log('PASS: occasional equipment and supply drops, guaranteed authored key, stable seeded contents, an unrepeatable chest reward, level-up treasure visibility and legacy chest migration.');
g.startNewGame();g.openTownHub('merchant');assert(elements.get('town-body').innerHTML.includes('Party equipment'));assert(elements.get('town-body').innerHTML.includes('Compare'));
const beforeEquip=g.state.party[0].equip.weapon;g.selectMerchantHero(0);g.compareMerchantItem('steel_claymore');const deltas=JSON.parse(JSON.stringify(g.merchantGearDelta(g.state.party[0],'steel_claymore')));assert(deltas.some(d=>d.label==='ATK'&&d.value===7));assert(deltas.some(d=>d.label==='SPD'&&d.value===-1));assert(g.merchantGearHTML().includes('SPD -1'));assert.equal(g.state.party[0].equip.weapon,beforeEquip);
g.selectMerchantHero(3);assert(g.merchantGearHTML().includes('Ashwood Staff'));g.state.gold=1000;g.townBuy('steel_claymore',110);assert(g.state.inventory.some(e=>e.id==='steel_claymore'));g.selectMerchantHero(0);g.merchantInventory();assert(elements.get('modal-body').innerHTML.includes('Return to merchant'));g.equipItem(0,'steel_claymore');g.returnToMerchant();assert.equal(g.state.party[0].equip.weapon,'steel_claymore');assert(elements.get('town-body').innerHTML.includes('Steel Claymore'));g.descendFromTown();
const nim=g.fixedContacts.find(e=>e.id==='merchant');Object.assign(g.state,{floor:nim.floor,x:nim.x,y:nim.y});g.openLivingEncounter();assert(elements.get('modal-body').innerHTML.includes('Party equipment'));g.merchantInventory();g.returnToMerchant();assert(elements.get('modal-body').innerHTML.includes('Nim')||elements.get('modal-title').textContent.includes('Nim'));g.closeModal();
g.startNewGame();g.openCharCreate();assert(elements.get('char-create-grid').innerHTML.includes('Starting combat stats'));const draftStats=g.getHeroStats(g.createDraftHero(g.draft[0],0),false);g.modDraftStat(0,'vit',1);const boosted=g.getHeroStats(g.createDraftHero(g.draft[0],0),false);assert.equal(boosted.maxHp,draftStats.maxHp+10);assert.equal(boosted.def,draftStats.def+1);g.finishCharCreate();assert.equal(g.getHeroStats(g.state.party[0]).maxHp,boosted.maxHp);
console.log('PASS: merchant equipment, signed stat comparisons, purchase/equip/return flow for shops, and character creation preview matching actual starting stats.');

// v2.0.2: keep equipment and list context pinned, with scroll preservation.
g.startNewGame();g.closeModal();vm.runInContext('selectedInvHero=0',sand);g.addItemToInventory('steel_claymore');
g.openModal('inventory');const modalBody=elements.get('modal-body');
assert(modalBody.innerHTML.includes('list-pinned inventory-pinned'));
assert(modalBody.innerHTML.indexOf('inventory-tabs')<modalBody.innerHTML.indexOf('inventory-slots'));
assert(modalBody.innerHTML.indexOf('inventory-pack-label')<modalBody.innerHTML.indexOf('inventory-pack flex'));
assert(modalBody.innerHTML.includes('aria-pressed="true"'));
modalBody.scrollTop=240;g.equipItem(0,'steel_claymore');assert.equal(modalBody.scrollTop,240);assert(modalBody.innerHTML.includes('Steel Claymore'));
vm.runInContext("selectedInvHero=3;openModal('inventory')",sand);assert.equal(modalBody.scrollTop,240);assert(modalBody.innerHTML.includes('Ashwood Staff'));
g.closeModal();g.openModal('inventory');assert.equal(modalBody.scrollTop,0);
g.openSkillProgress(0);assert(modalBody.innerHTML.includes('list-pinned'));assert(modalBody.innerHTML.indexOf('list-pinned')<modalBody.innerHTML.indexOf('Available SP:'));
g.openSpellbook(3);assert(modalBody.innerHTML.includes('list-pinned'));assert(modalBody.innerHTML.indexOf('list-pinned')<modalBody.innerHTML.indexOf('unspent spell choices'));
g.openQuestJournal();assert(modalBody.innerHTML.includes('list-pinned'));
assert.match(source,/#modal-body \.list-pinned\{position:sticky;top:0/);
console.log('PASS: pinned inventory context, preserved scroll on equip and hero switch, reset on reopen, and pinned progression and journal navigation.');

// v2.0.3: label real item categories consistently across inventory and merchants.
g.startNewGame();g.closeModal();
for(const id of ['frost_staff','chainmail','silver_tome','brass_ring','hp_potion','iron_key'])g.addItemToInventory(id);
const checkCategory=(html,name,label)=>assert.match(html,new RegExp(name+'[^<]*(?:</b>| <span[^>]*>x[0-9]+</span>)?<span class="item-category">'+label+'</span>'));
g.openModal('inventory');for(const [name,label] of [['Staff of Frost','Weapon'],['Chainmail Hauberk','Armor'],['Silver Grimoire','Offhand'],['Ring of Vigor','Accessory'],['Health Potion','Consumable'],['Crypt Key','Key']])checkCategory(modalBody.innerHTML,name,label);
g.openTownHub('merchant');const townHTML=elements.get('town-body').innerHTML;
checkCategory(townHTML,'Steel Claymore','Weapon');checkCategory(townHTML,'Staff of Frost','Weapon');checkCategory(townHTML,'Oak Shield','Offhand');checkCategory(townHTML,'Mana Potion','Consumable');
g.compareMerchantItem('frost_staff');checkCategory(g.merchantGearHTML(),'Staff of Frost','Weapon');g.descendFromTown();
const labelMerchant=g.fixedContacts.find(e=>e.id==='merchant');Object.assign(g.state,{floor:labelMerchant.floor,x:labelMerchant.x,y:labelMerchant.y});g.openLivingEncounter();checkCategory(modalBody.innerHTML,'Health Potion','Consumable');
g.state.living.stock['fixed:merchant'].frost_staff={qty:1,price:320};g.openLivingEncounter();checkCategory(modalBody.innerHTML,'Staff of Frost','Weapon');g.closeModal();
console.log('PASS: actual category labels in pack, town purchases and sales, traveling merchants, and gear comparisons.');

// v2.1: authored exploration features are optional, save-local overlays on original maps.
vm.runInContext('window.exploreTest={sites:EXPLORATION_SITES,base:BASE_DUNGEON_GRIDS,events:EXPEDITION_EVENTS,known:explorationKnown,active:explorationActive,reveal:explorationReveal,choose:chooseExploration,open:openExplorationSite,target:explorationTarget,mark:markExplored,notes:saveExplorationNote,deleteNote:deleteExplorationNote,apply:applyExplorationLayout,openJournal:openExplorationJournal};',sand);
const ex=window.exploreTest;
g.startNewGame();g.closeModal();math.random=()=>.4;
const coords=new Set();
for(const q of ex.sites){
 const key=q.f+':'+q.x+','+q.y;assert(!coords.has(key),'Duplicate site '+key);coords.add(key);
 assert(!g.fixedContacts.some(e=>e.floor===q.f&&e.x===q.x&&e.y===q.y),'Contact overlap '+q.id);
 assert(!g.quests.some(e=>e.floor===q.f&&e.x===q.x&&e.y===q.y),'Quest overlap '+q.id);
 assert(!ex.events.some(e=>e.floor===q.f&&e.x===q.x&&e.y===q.y),'Event overlap '+q.id);
 assert([0,1].includes(ex.base[q.f][q.y][q.x]),'Original special tile overwritten '+q.id);
 for(const [x,y] of [...(q.opens||[]),...(q.routes||[]).flat()])assert.equal(ex.base[q.f][y][x],1,'Optional route replaces non-wall '+q.id);
 assert(!g.livingTile(q.f,q.x,q.y),'Dynamic spawn on '+q.id);
}
function reachable(f){
 const floor=g.floors[f],seen=new Set(),queue=[[floor.startX,floor.startY]];
 while(queue.length){const [x,y]=queue.shift(),key=x+','+y;if(seen.has(key)||floor.grid[y]?.[x]===undefined||[1,2].includes(floor.grid[y][x]))continue;seen.add(key);queue.push([x+1,y],[x-1,y],[x,y+1],[x,y-1]);}
 return seen;
}
for(let f=0;f<8;f++){
 const seen=reachable(f),floor=g.floors[f];assert(seen.has(floor.exit.x+','+floor.exit.y),'Main guardian unreachable '+f);
 for(const q of ex.sites.filter(q=>q.f===f&&ex.base[f][q.y][q.x]===0))assert(seen.has(q.x+','+q.y),'Feature unreachable '+q.id);
}
console.log('PASS: all authored exploration locations are unique, avoid existing special content, are spawn-safe, and preserve original guardian reachability.');
function site(id){return ex.sites.find(q=>q.id===id);}
function enterSite(id){const q=site(id);g.closeModal();Object.assign(g.state,{floor:q.f,x:q.x,y:q.y,dir:1});g.interact();assert.equal(elements.get('modal-title').textContent,q.title,'Cannot open '+id);return q;}
function solve(id,choice){const q=enterSite(id);assert(ex.choose(id,String(choice??q.answer)),'Cannot resolve '+id);g.closeModal();return q;}
function itemQty(id){return g.state.inventory.find(i=>i.id===id)?.qty||0;}
function walkTo(f,x,y,d){g.closeModal();Object.assign(g.state,{floor:f,x,y,dir:d});g.moveStep(1,0);}
enterSite('sluice');const sluiceGold=g.state.gold;
assert(!ex.choose('sluice','0'));assert(elements.get('exploration-feedback').textContent.includes('Nothing moves'));assert.equal(g.state.gold,sluiceGold);assert.equal(g.floors[0].grid[7][14],1);
assert(ex.choose('sluice','1'));g.closeModal();assert.equal(g.floors[0].grid[7][14],0);assert(!ex.active(site('flood_north')));assert.equal(g.state.gold,sluiceGold+40);
const cacheQty=itemQty('wayfarer_blade');solve('sunken_cache','open');assert.equal(itemQty('wayfarer_blade'),cacheQty+1);assert(!ex.choose('sunken_cache','open'));assert(reachable(0).has('14,7'));
g.startNewGame();g.state.party[0].hp=1;const woundedBefore=g.state.party[1].hp;walkTo(0,12,4,0);assert.equal(g.state.party[0].hp,1);assert(g.state.party[1].hp<woundedBefore);const hpAfter=g.state.party[1].hp;
walkTo(0,12,4,0);assert.equal(g.state.party[1].hp,hpAfter);
g.startNewGame();const mage3=g.state.party[3];if(!mage3.skills.includes('frostbolt'))mage3.skills.push('frostbolt');const mana0=mage3.mp;
enterSite('heat_north');assert(ex.choose('heat_north','spell'));assert.equal(mage3.mp,mana0-vm.runInContext('SKILLS.frostbolt.mp',sand));g.closeModal();
solve('furnace');assert.equal(g.floors[1].grid[7][16],0);assert(!ex.active(site('heat_east')));solve('ash_cache','open');
console.log('PASS: flood and furnace inscriptions, wrong-answer feedback, drained/cooled hazards, nonlethal one-time damage, Frostbolt utility, cache rewards and shortcuts.');
g.startNewGame();walkTo(2,17,5,0);assert.deepEqual([g.state.x,g.state.y],[12,9]);walkTo(2,12,10,0);assert.deepEqual([g.state.x,g.state.y],[17,4]);
solve('mirror_anchor');walkTo(2,17,5,0);assert.deepEqual([g.state.x,g.state.y],[17,4]);assert(ex.known(site('mirror_wall')));
g.closeModal();Object.assign(g.state,{floor:2,x:13,y:6,dir:2});g.interact();assert.equal(elements.get('modal-title').textContent,'False mirror wall');assert(ex.choose('mirror_wall','open'));g.closeModal();assert.equal(g.floors[2].grid[7][13],0);
enterSite('mirror_trial');assert(ex.choose('mirror_trial','fight'));assert(g.battle.isBoss&&g.battle.guardianFloor===null);assert.equal(g.battle.explorationTrial,'mirror_trial');const frostBefore=itemQty('frost_staff');g.endBattle(true);g.closeModal();assert.equal(itemQty('frost_staff'),frostBefore+1);assert(!g.state.defeatedGuardians[2]);assert(!g.state.bossDefeated);assert(!ex.active(site('mirror_trial')));
console.log('PASS: two-way mirror travel, stabilization, false-wall discovery, optional boss and once-only reward without guardian advancement.');
g.startNewGame();Object.assign(g.state,{floor:3,x:2,y:2,dir:2});ex.mark();assert(ex.known(site('vault_trap')));g.interact();assert.equal(elements.get('modal-title').textContent,'Concealed pressure plate');const trapHp=g.state.party.map(h=>h.hp);
assert(ex.choose('vault_trap','disarm'));g.closeModal();assert.deepEqual(g.state.party.map(h=>h.hp),trapHp);walkTo(3,2,2,2);assert.deepEqual(g.state.party.map(h=>h.hp),trapHp);
g.state.party[1].hp=0;Object.assign(g.state,{floor:3,x:8,y:8,dir:1});g.interact();g.state.gold=0;assert(!ex.choose('vault_trap2','jam'));g.state.gold=20;assert(ex.choose('vault_trap2','jam'));assert.equal(g.state.gold,10);g.closeModal();
solve('vault_plate');assert.equal(g.floors[3].grid[6][6],0);assert(reachable(3).has('6,6'));solve('vault_cache','open');
g.startNewGame();Object.assign(g.state,{floor:4,x:2,y:2,dir:1});ex.mark();assert(g.state.explored[4][2][2]);assert(!g.state.explored[4][2][3]);
solve('eclipse_brazier');assert(g.state.explored[4][3][3]);solve('eclipse_shift','shift0');assert.equal(g.floors[4].grid[2][6],0);assert.equal(g.floors[4].grid[4][6],1);assert(reachable(4).has('17,17'));
solve('eclipse_shift','shift1');assert.equal(g.floors[4].grid[2][6],1);assert.equal(g.floors[4].grid[4][6],0);assert(reachable(4).has('17,17'));solve('eclipse_cache','open');
console.log('PASS: rogue detection, disarming and non-rogue fallback, hidden alcove, darkness and light restoration, both shifting routes preserve guardian reachability.');
g.startNewGame();solve('ritual_moon');assert(!ex.active(site('ritual_trial')));solve('ritual_sun');assert(ex.active(site('ritual_trial')));assert.equal(g.floors[5].grid[2][6],0);enterSite('ritual_trial');assert(ex.choose('ritual_trial','fight'));assert.equal(g.battle.enemies[0].id,'oath_custodian');g.endBattle(true);g.closeModal();assert(!g.state.bossDefeated);assert(!g.state.defeatedGuardians[5]);assert(!ex.active(site('ritual_trial')));
g.startNewGame();Object.assign(g.state,{floor:3,x:2,y:2,dir:1});const revealer=g.state.party[3];revealer.skills.push('reveal_secrets');g.state.party[1].hp=0;assert(!ex.known(site('vault_trap')));assert(g.castFieldSpell(3,'reveal_secrets',0));assert(ex.known(site('vault_trap')));g.closeModal();
assert(ex.notes('Investigate <this> wall'));assert(elements.get('modal-body').innerHTML.includes('Investigate &lt;this&gt; wall'));assert.equal(g.state.exploration.notes['3:2,2'],'Investigate <this> wall');g.closeModal();
solve('vault_plate');g.saveNamedGame('Exploration overlay');const exSave=g.readNamedSaves().find(s=>s.name==='Exploration overlay');
g.startNewGame();assert.equal(g.floors[3].grid[6][6],1);assert(!g.state.exploration.notes['3:2,2']);assert(g.restoreNamedGame(exSave.id));assert.equal(g.floors[3].grid[6][6],0);assert(ex.known(site('vault_trap')));assert.equal(g.state.exploration.notes['3:2,2'],'Investigate <this> wall');assert(ex.deleteNote('3:2,2'));assert(!g.state.exploration.notes['3:2,2']);g.closeModal();
const legacyExplore=JSON.parse(JSON.stringify(g.snapshotGame()));delete legacyExplore.exploration;local.set('sanctum_mad_overlord_save_v1',JSON.stringify(legacyExplore));assert(g.restoreFromSave());assert.equal(g.floors[3].grid[6][6],1);assert.equal(g.state.party[0].lv,legacyExplore.party[0].lv);assert.equal(g.state.gold,legacyExplore.gold);assert.deepEqual([g.state.x,g.state.y],[legacyExplore.x,legacyExplore.y]);assert(g.state.exploration);
console.log('PASS: ritual seal gating and optional boss, Reveal Secrets detection, escaped map notes, named-save overlay isolation and backward migration.');

g.startNewGame();enterSite('sluice_clue');assert(ex.choose('sluice_clue','read'));const clueDiscoveries=g.state.stats.discoveries;enterSite('sluice_clue');assert(ex.choose('sluice_clue','read'));assert.equal(g.state.stats.discoveries,clueDiscoveries);enterSite('sluice');assert(modalBody.innerHTML.includes('Recorded clue'));assert(modalBody.innerHTML.includes('deep waters'));g.closeModal();
console.log('PASS: separate discoverable inscriptions, once-only discovery credit, and contextual previously recorded puzzle clues.');
g.startNewGame();solve('eclipse_brazier');solve('eclipse_shift','shift0');g.saveNamedGame('Shift north');const shiftingSave=g.readNamedSaves().find(s=>s.name==='Shift north');solve('eclipse_shift','shift1');assert.equal(g.floors[4].grid[4][6],0);assert(g.restoreNamedGame(shiftingSave.id));assert.equal(g.floors[4].grid[2][6],0);assert.equal(g.floors[4].grid[4][6],1);assert.equal(g.state.exploration.shift.eclipse_shift,0);
g.startNewGame();assert.equal(g.floors[4].grid[2][6],1);for(let f=0;f<8;f++){Object.assign(g.state,{floor:f,x:g.floors[f].startX,y:g.floors[f].startY,dir:g.floors[f].startDir});ex.mark();g.renderDungeon(100);g.drawMinimap(elements.get('minimap-canvas'));}
console.log('PASS: shifting walls use the selected named save, reset for new expeditions, and all exploration overlays render through the canvas smoke harness.');

// v2.1.2: floor bands, formations and elites do not continuously match party levels.
const bal=vm.runInContext('({profiles:FLOOR_BALANCE,formations:FLOOR_FORMATIONS,monsters:MONSTERS,makeEnemy,eliteChance,formationCover,skills:SKILLS})',sand);
g.selectDifficulty('adventurer');g.startNewGame();g.closeModal();
const lowSkeleton=bal.makeEnemy('skeleton',0);g.state.party.forEach(h=>h.lv=9);
assert.equal(bal.makeEnemy('skeleton',0).hp,lowSkeleton.hp);assert.equal(bal.eliteChance(),0);
g.state.floor=2;
const b3Enemy=bal.makeEnemy('skeleton',0);assert(b3Enemy.hp>2*lowSkeleton.hp);assert(b3Enemy.atk>lowSkeleton.atk);
const veteranElite=bal.makeEnemy('skeleton',0,false,true);assert(veteranElite.hp>b3Enemy.hp&&veteranElite.atk>b3Enemy.atk);assert(veteranElite.name.startsWith('Elite '));
const highChance=bal.eliteChance();g.state.party.forEach(h=>h.lv=6);assert.equal(bal.makeEnemy('skeleton',0).hp,b3Enemy.hp);assert(bal.eliteChance()<highChance);
g.state.party.forEach(h=>h.lv=99);assert(bal.eliteChance()<=.50);assert.equal(bal.makeEnemy('skeleton',0).hp,b3Enemy.hp);
let randSeed=20261227;math.random=()=>((randSeed=(Math.imul(randSeed,1664525)+1013904223)>>>0)/4294967296);
const groups=Array.from({length:200},()=>g.chooseEncounter());assert(groups.every(a=>a.length>=2&&a.length<=4));assert(groups.some(a=>a.length===4));assert(groups.some(a=>a.includes('skeleton')&&a.includes('cultist')));
for(const group of bal.formations.flat())assert(group.every(id=>bal.monsters[id]));
g.state.difficulty='story';assert(bal.makeEnemy('skeleton',0).hp<b3Enemy.hp);assert(Array.from({length:50},()=>g.chooseEncounter()).every(a=>a.length<=2));
g.state.difficulty='veteran';assert(bal.makeEnemy('skeleton',0).hp>b3Enemy.hp);
g.state.difficulty='adventurer';math.random=()=>.1;g.startBattle(['skeleton','cultist','wraith'],false,null,null,true);
assert.equal(g.battle.enemies.filter(e=>e.elite).length,1);
assert(elements.get('enemy-stage').innerHTML.includes('ELITE'));
assert(bal.formationCover(g.battle.enemies[1]));g.battle.enemies[0].hp=0;assert(!bal.formationCover(g.battle.enemies[1]));
console.log('PASS: fixed floor scaling, bounded elite probability, valid varied formations, Story/Adventurer/Veteran differentiation and elite labeling.');

function castAtCoveredWraith(covered){
  g.startNewGame();g.state.floor=2;g.startBattle(['skeleton','wraith']);
  if(!covered)g.battle.enemies[0].hp=0;
  const mage=g.state.party[3];mage.skills.push('fireball');mage.mp=100;
  heroTurn(mage);math.random=()=>.4;const foe=g.battle.enemies[1],before=foe.hp;
  g.cmdSkills();g.pickSkill('fireball');return before-foe.hp;
}
const coveredDamage=castAtCoveredWraith(true),exposedDamage=castAtCoveredWraith(false);
assert(coveredDamage<exposedDamage&&coveredDamage>=exposedDamage*.70);
assert.equal(bal.skills.fireball.mp,16);assert.equal(bal.skills.firestorm.mp,26);assert.equal(bal.skills.radiant_pulse.heal,1.2);
assert.equal(g.items.frost_staff.mag,18);
g.startNewGame();g.state.floor=2;assert(bal.makeEnemy('mirror_regent',0).hp>=1000);g.state.floor=5;assert(bal.makeEnemy('malakor',0).hp>=2400);
g.state.floor=2;const mob=bal.makeEnemy('wraith',0);assert(g.combatXP({lv:15},[mob])<g.combatXP({lv:6},[mob])*.2);
assert(g.combatXP({lv:6},[mob,mob,mob,mob])<4*g.combatXP({lv:6},[mob]));
assert.equal(g.combatXP({lv:50},[{...mob,summoned:true}]),0);
console.log('PASS: actual area cover damage reduction, revised spells and equipment stats, stronger guardians, diminishing weak/group XP, no summon farming.');
g.startNewGame();g.state.floor=2;g.state.party[0].lv=9;g.state.party[0].xp=123;g.state.party[0].equip.weapon='runeblade';g.addItemToInventory('frost_staff');
g.saveNamedGame('Balance patch save');const balanceSave=g.readNamedSaves().find(s=>s.name==='Balance patch save');
g.startNewGame();assert(g.restoreNamedGame(balanceSave.id));assert.equal(g.state.party[0].lv,9);assert.equal(g.state.party[0].xp,123);assert.equal(g.state.party[0].equip.weapon,'runeblade');assert(g.state.inventory.some(i=>i.id==='frost_staff'));assert.equal(g.state.floor,2);
console.log('PASS: v2.1.2 preserves named save levels, earned XP, equipment ownership and dungeon location.');
module.exports={g,math,sand,elements,resetScheduled(){scheduled=[];}};

// v2.2: relics, enchantments, town services, contracts and persistent four-person roster.
const v22=vm.runInContext('({items:ITEMS,contracts:CONTRACTS,recruits:RECRUITS,runes:RUNES,relicPools:RELIC_POOLS,relicIdentity,identifyRelic,enchantGear,cleanseGear,brewItem,retrainSpell,recruitHero,swapCompanion,recruitCost,acceptContract,claimContract,creditContract,gearSet,gearTrait,battleOpener,observeExploration,phoenixRescue,townRest,unequipItem,formationCover})',sand);
g.startNewGame();g.state.gold=1000;g.addItemToInventory('sealed_ash',2);g.addItemToInventory('rune_dust',3);
const relic=v22.relicIdentity('sealed_ash'),gold22=g.state.gold;
assert(v22.relicPools.sealed_ash.includes(relic));assert(!v22.identifyRelic('sealed_ash'));
g.openTownHub('forge');assert(elements.get('town-body').innerHTML.includes('Sealed Ash Relic'));assert(v22.identifyRelic('sealed_ash'));assert.equal(itemQty(relic),1);assert.equal(itemQty('sealed_ash'),1);assert.equal(g.state.gold,gold22-25);assert.equal(v22.relicIdentity('sealed_ash'),relic);
const hero22=g.state.party[0],base22=g.getHeroStats(hero22).atk;
confirmAnswer=false;assert(!v22.enchantGear('0','iron_broadsword','keen'));assert.equal(itemQty('rune_dust'),3);
confirmAnswer=true;assert(v22.enchantGear('0','iron_broadsword','keen'));assert.equal(hero22.equip.weapon,'iron_broadsword__keen');assert.equal(g.getHeroStats(hero22).atk,base22+3);assert.equal(g.damageType(hero22,null),'slash');assert.equal(itemQty('rune_dust'),2);
assert(!v22.enchantGear('0','iron_broadsword__keen','keen'));assert(!v22.enchantGear('0','iron_broadsword','keen'));assert(!v22.enchantGear('0','iron_broadsword__keen','focus'));assert.equal(itemQty('rune_dust'),2);
g.addItemToInventory('echo_shield');g.addItemToInventory('echo_mail');g.equipItem(0,'echo_shield');g.equipItem(0,'echo_mail');
assert(v22.gearSet(hero22));const withSet=g.getHeroStats(hero22);const noSet=g.getHeroStats({...hero22,equip:{...hero22.equip,offhand:null}});assert.equal(withSet.def-noSet.def,v22.items.echo_shield.def+3);assert.equal(withSet.res-noSet.res,v22.items.echo_shield.res+4);
g.openTownHub('merchant');g.compareMerchantItem('echo_shield');assert(g.merchantGearHTML().includes('reflects 25%'));g.openModal('inventory');assert(elements.get('modal-body').innerHTML.includes('Echo set'));g.closeModal();
g.openTownHub('forge');assert(v22.enchantGear('0','echo_shield','ward'));assert(v22.gearSet(hero22));assert(v22.gearTrait(hero22,'reflect'));assert.equal(hero22.equip.offhand,'echo_shield__ward');
g.addItemToInventory('cursed_band');g.equipItem(0,'cursed_band');g.closeModal();g.openTownHub('temple');assert(elements.get('town-body').innerHTML.includes('Cleanse cursed gear'));assert(v22.cleanseGear('0'));assert.equal(hero22.equip.accessory,'cleansed_band');assert(!v22.cleanseGear('0'));
g.addItemToInventory('cinder_herb',3);g.openTownHub('alchemy');const hpPotion22=itemQty('hp_potion');assert(v22.brewItem('hp_potion'));assert.equal(itemQty('hp_potion'),hpPotion22+1);assert.equal(itemQty('cinder_herb'),2);assert(v22.brewItem('greater_tonic'));assert(!v22.brewItem('greater_tonic'));
console.log('PASS: deterministic relic identification, paid single enchantment, stat/type preservation, equipment set bonuses, visible traits, curse cleansing and material brewing.');

g.startNewGame();g.state.floor=2;g.state.party[0].equip.weapon='emberfang';g.startBattle(['mimic','mimic']);heroTurn(g.state.party[0]);math.random=()=>.4;g.cmdAttack();g.selectEnemyTarget(0);assert.equal(g.battle.enemies[0].effects.burn,2);
heroTurn(g.state.party[0]);g.cmdAttack();g.selectEnemyTarget(1);assert(!g.battle.enemies[1].effects.burn);
g.startNewGame();g.state.party[3].equip.offhand='scribe_grimoire';g.startBattle(['mimic']);const scribe=g.state.party[3];heroTurn(scribe);scribe.mp=20;g.cmdSkills();g.pickSkill('frostbolt');assert.equal(scribe.mp,17);heroTurn(scribe);g.cmdSkills();g.pickSkill('frostbolt');assert.equal(scribe.mp,10);
g.startNewGame();g.state.party[0].equip.offhand='echo_shield';g.startBattle(['mimic']);const reflectHero=g.state.party[0],reflectEnemy=g.battle.enemies[0];reflectHero.hp=100;const reflectBefore=reflectEnemy.hp;g.enemyDamage(reflectEnemy,reflectHero,false);assert(reflectEnemy.hp<reflectBefore);const firstReflect=reflectEnemy.hp;g.enemyDamage(reflectEnemy,reflectHero,false);assert.equal(reflectEnemy.hp,firstReflect);
g.startNewGame();g.state.party[0].equip.accessory='phoenix_ring';g.startBattle(['mimic']);const phoenix=g.state.party[0],phoenixFoe=g.battle.enemies[0];phoenix.hp=1;g.enemyDamage(phoenixFoe,phoenix,false);assert(phoenix.hp>0);assert.equal(phoenix.equip.accessory,null);assert.equal(itemQty('phoenix_ring'),0);phoenix.hp=1;g.enemyDamage(phoenixFoe,phoenix,false);assert.equal(phoenix.hp,0);
g.startNewGame();g.state.party[0].equip.accessory='cursed_band';g.startBattle(['mimic']);const cursed=g.state.party[0];heroTurn(cursed);g.battle.turnPrepared=false;const curseHP=cursed.hp;g.processTurn();assert.equal(cursed.hp,curseHP-3);
g.startNewGame();math.random=()=>.06;assert.equal(v22.battleOpener(),'ambush');g.state.party[0].equip.accessory='whisperstep';assert.equal(v22.battleOpener(),'normal');
g.state.party[1].hp=0;g.state.party[0].equip.accessory='truth_lantern';const wall22=site('mirror_wall');Object.assign(g.state,{floor:wall22.f,x:wall22.x-2,y:wall22.y});assert(!ex.known(wall22));v22.observeExploration();assert(ex.known(wall22));assert(ex.active(wall22));assert.equal(g.floors[wall22.f].grid[wall22.y][wall22.x],1);
console.log('PASS: real combat Ignite, Grimoire mana refund, Echo reflection, one-use lethal protection, cursed turn damage, ambush mitigation and hidden-site reveal without puzzle bypass.');

g.startNewGame();g.state.gold=1000;g.openTownHub('inn');assert(elements.get('town-body').innerHTML.includes('Lantern Patrol'));assert(v22.acceptContract(0));assert(!v22.acceptContract(0));assert(!v22.claimContract(0));assert(!v22.acceptContract(5));g.descendFromTown();
g.startBattle(['slime'],false,null,null,true);g.escapeBattle('test escape');assert.equal(g.state.town.contracts[0].progress,0);
for(let i=0;i<3;i++){g.startBattle(['slime'],false,null,null,true);g.endBattle(true);g.closeModal();}
g.openTownHub('inn');assert.equal(g.state.town.contracts[0].progress,3);assert(v22.claimContract(0));assert.equal(itemQty('whisperstep'),1);assert(!v22.claimContract(0));assert(g.state.town.contracts[0].claimed);
g.openTownHub('roster');assert(elements.get('town-body').innerHTML.includes('Bren Ashford'));assert(!v22.recruitHero('recruit_vesna'));const recCost=v22.recruitCost(),recGold=g.state.gold;
assert(v22.recruitHero('recruit_bren'));assert.equal(g.state.gold,recGold-recCost);assert(!v22.recruitHero('recruit_bren'));assert.equal(g.state.party.length,4);assert.equal(g.state.town.reserve.length,1);
const original=g.state.party[0];original.hp=7;original.mp=2;original.equip.weapon='emberfang';original.xp=19;const oldID=original.id;
assert(v22.swapCompanion(0,0));assert.equal(g.state.party[0].id,'recruit_bren');assert.equal(g.state.town.reserve[0].id,oldID);assert.equal(g.state.town.reserve[0].hp,7);assert.equal(g.state.town.reserve[0].equip.weapon,'emberfang');
g.gainExperience(20);assert.equal(g.state.town.reserve[0].xp,19);g.saveNamedGame('Roster checkpoint');const rosterSlot=g.readNamedSaves().find(s=>s.name==='Roster checkpoint');assert(v22.swapCompanion(0,0));assert.equal(g.state.party[0].id,oldID);
g.startNewGame();assert(g.restoreNamedGame(rosterSlot.id));assert.equal(g.state.party[0].id,'recruit_bren');assert.equal(g.state.town.reserve[0].id,oldID);assert.equal(g.state.town.reserve[0].xp,19);assert.equal(g.state.town.reserve[0].mp,2);assert(g.state.town.contracts[0].claimed);assert(elements.get('town-body').innerHTML.includes('Manage reserve heroes (1)'));g.openTownHub('roster');assert(elements.get('town-body').innerHTML.includes('Reserve companions'));
g.state.floor=2;g.state.living.resolved['fixed:prisoner']='Keeper freed';g.state.gold=1000;assert(v22.recruitHero('recruit_vesna'));assert(g.state.town.reserve.some(h=>h.role==='Cleric'&&h.id==='recruit_vesna'));
g.openTownHub('academy');let reMage=g.state.party.findIndex(h=>h.role==='Mage');const academyMage=g.state.party[reMage];academyMage.lv=5;academyMage.skills.push('drowse');academyMage.spellPicks=1;assert(!v22.retrainSpell(reMage,'arcane_dart','fireball'));assert(!v22.retrainSpell(reMage,'drowse','meteor'));assert(v22.retrainSpell(reMage,'drowse','fireball'));assert(academyMage.skills.includes('fireball'));assert(!academyMage.skills.includes('drowse'));assert.equal(academyMage.spellPicks,1);
const old22=JSON.parse(JSON.stringify(g.snapshotGame()));delete old22.town;local.set('sanctum_mad_overlord_save_v1',JSON.stringify(old22));assert(g.restoreFromSave());assert.equal(g.state.party.length,4);assert.equal(g.state.town.reserve.length,0);assert(g.state.party[reMage].skills.includes('fireball'));
console.log('PASS: contracts require acceptance and qualifying victory, single claims, recruitment gating, persistent roster swaps, independent saved progression, rescued keeper, academy level gates and non-destructive legacy migration.');
g.startNewGame();g.state.gold=1000;g.openTownHub('merchant');g.townBuy('scribe_grimoire',245);assert.equal(itemQty('scribe_grimoire'),0);
g.state.floor=1;g.openTownHub('merchant');assert(elements.get('town-body').innerHTML.includes('Scribe’s Grimoire'));assert(elements.get('town-body').innerHTML.includes('One in stock'));
g.townBuy('scribe_grimoire',245);assert.equal(itemQty('scribe_grimoire'),1);assert(g.state.town.purchased.scribe_grimoire);g.townBuy('scribe_grimoire',245);assert.equal(itemQty('scribe_grimoire'),1);
g.saveNamedGame('Merchant stock v22');const stock22=g.readNamedSaves().find(s=>s.name==='Merchant stock v22');g.startNewGame();g.restoreNamedGame(stock22.id);assert(g.state.town.purchased.scribe_grimoire);assert(!elements.get('town-body').innerHTML.includes("townBuy('scribe_grimoire'"));
console.log('PASS: depth-unlocked limited merchant stock, purchase validation and independent restored stock.');

// v2.3: journal discovery, summoned creatures, independent named saves, settings and artwork.
const v23=vm.runInContext('({normalizeBestiary,openBestiary,openPresentation,setPresentation,restorePresentation,reducedMotion,getMonsterSVG,monsters:MONSTERS,presentation:()=>presentation,recordSighting,AMBIENCE_PROFILES})',sand);
g.startNewGame();assert.equal(Object.keys(g.state.bestiary).length,0);
v23.openBestiary('all');assert(elements.get('modal-body').innerHTML.includes('No creatures recorded'));g.closeModal();
g.startBattle(['slime','slime','goblin']);assert.equal(g.state.bestiary.slime.encounters,1);assert.equal(g.state.bestiary.goblin.encounters,1);
assert(g.summonEnemy('skeleton',g.battle.enemies[0]));assert.equal(g.state.bestiary.skeleton.encounters,1);
g.battle.enemies[0].hp=0;g.battle.enemies[1].hp=0;g.battle.enemies[2].hp=0;g.battle.enemies[3].hp=0;g.endBattle(true);g.closeModal();
assert.equal(g.state.bestiary.slime.defeated,2);assert.equal(g.state.bestiary.goblin.defeated,1);assert.equal(g.state.bestiary.skeleton.defeated,0);
v23.openBestiary('all');assert(elements.get('modal-body').innerHTML.includes('Acid Slime'));assert(!elements.get('modal-body').innerHTML.includes('Arch-Lich Malakor'));assert(elements.get('modal-body').innerHTML.includes('3/26 discovered'));g.closeModal();
g.saveNamedGame('Bestiary checkpoint');const b23=g.readNamedSaves().find(s=>s.name==='Bestiary checkpoint');
g.state.floor=1;g.startBattle(['slime','troll']);g.battle.enemies[0].hp=0;g.escapeBattle('Escaped');assert.equal(g.state.bestiary.slime.encounters,2);assert.equal(g.state.bestiary.slime.defeated,3);assert.equal(g.state.bestiary.troll.defeated,0);
assert(g.restoreNamedGame(b23.id));assert.equal(g.state.bestiary.slime.encounters,1);assert(!g.state.bestiary.troll);assert.equal(g.state.bestiary.slime.defeated,2);
const legacy23=g.createInitialState();delete legacy23.bestiary;legacy23.defeatedGuardians[0]=true;v23.normalizeBestiary(legacy23);assert.equal(legacy23.bestiary.crypt_warden.legacy,true);assert.equal(legacy23.bestiary.crypt_warden.defeated,0);
console.log('PASS: discovered-only bestiary, per-battle sightings, non-summon defeats, escape records, independent named snapshots and honest legacy guardian migration.');
const art23=Object.keys(v23.monsters).map(id=>v23.getMonsterSVG(id,v23.monsters[id].color));assert.equal(art23.length,26);assert.equal(new Set(art23.map(x=>x.replace(/creature-\d+/g,'creature-X'))).size,26);assert(art23.every(x=>x.includes('viewBox="0 0 140 140"')&&x.includes('aria-hidden="true"')));
v23.openPresentation();assert(elements.get('modal-body').innerHTML.includes('Dungeon ambience'));v23.setPresentation('motion','reduced');assert(v23.reducedMotion());v23.setPresentation('volume',105);assert.equal(v23.presentation().volume,100);v23.setPresentation('quality','low');v23.setPresentation('ambience',false);v23.setPresentation('muted',true);
const settingsSaved=JSON.parse(local.get('sanctum_presentation_v23'));assert.equal(settingsSaved.motion,'reduced');assert.equal(settingsSaved.muted,true);assert.equal(settingsSaved.ambience,false);assert(!g.snapshotGame().presentation);v23.restorePresentation();assert(v23.reducedMotion());v23.setPresentation('motion','system');v23.setPresentation('quality','auto');v23.setPresentation('muted',false);v23.setPresentation('ambience',true);v23.setPresentation('volume',60);g.closeModal();g.renderDungeon(300);
assert.equal(v23.AMBIENCE_PROFILES.length,8);
console.log('PASS: twenty-six distinct local creature illustrations, persisted browser-only presentation controls, reduced-motion renderer and eight ambient profiles.');

// v2.3.1: meaningful prefilled save names, snapshot-only thumbnail rendering,
// class-aware finite shared gear assignment, and targeting/skill path labels.
const v231=vm.runInContext('({suggestSaveName,renderSavedPreview,savePreviewHTML,optimizePartyGear,roleGearScore,setPresentation,restorePresentation,treeLayout,targetBadge,skills:SKILLS,presentation:()=>presentation,flushAutoGear,markAutoGear})',sand);
g.startNewGame();const stamp=new Date('2026-12-27T16:00:00Z'),suggestion=v231.suggestSaveName([],stamp);
assert(suggestion.includes('Level 1 (1, 1)'));assert.notEqual(v231.suggestSaveName([{name:suggestion}],stamp),suggestion);
g.openModal('save');assert(elements.get('modal-body').innerHTML.includes('value="Level 1 (1, 1)'));assert(g.saveNamedGame('Preview test'));const previewSlot=g.readNamedSaves().find(s=>s.name==='Preview test');
g.state.floor=2;g.state.x=4;g.state.y=3;const activeSnapshot=JSON.stringify(g.state),activeGrid=g.floors[2].grid;
assert(v231.renderSavedPreview(previewSlot.snapshot,element('testscene'),element('testmap')));assert.equal(JSON.stringify(g.state),activeSnapshot);assert.equal(g.floors[2].grid,activeGrid);
assert(elements.get('modal-body').innerHTML.includes('save-scene-'+previewSlot.id));assert(elements.get('modal-body').innerHTML.includes('save-map-'+previewSlot.id));assert(elements.get('modal-body').innerHTML.includes('save-map-autosave'));g.closeModal();
console.log('PASS: unique prefilled save names, two thumbnails per named save and autosave, and preview rendering without changing live state or grid references.');
g.startNewGame();g.addItemToInventory('steel_claymore');g.addItemToInventory('frost_staff');g.addItemToInventory('echo_mail');g.addItemToInventory('echo_shield');g.addItemToInventory('cursed_band');g.addItemToInventory('phoenix_ring');g.state.party[0].hp=5;g.state.party[3].mp=3;
const counts=()=>{const r={};for(const e of g.state.inventory)r[e.id]=(r[e.id]||0)+e.qty;for(const h of g.state.party)for(const id of Object.values(h.equip))if(id)r[id]=(r[id]||0)+1;return Object.fromEntries(Object.entries(r).sort());};
const before231=counts(),score231=g.state.party.reduce((n,h)=>n+v231.roleGearScore(h,h.equip),0);
const changes231=v231.optimizePartyGear();assert(changes231.length>0);assert.deepEqual(counts(),before231);assert(g.state.party.reduce((n,h)=>n+v231.roleGearScore(h,h.equip),0)>score231);assert(g.state.party.some(h=>h.role==='Mage'&&h.equip.weapon==='frost_staff'));assert(!g.state.party.some(h=>Object.values(h.equip).includes('cursed_band')));assert.equal(g.state.party[0].hp,5);assert.equal(g.state.party[3].mp,3);assert.equal(v231.optimizePartyGear().length,0);
g.saveNamedGame('Before auto');const autoSlot231=g.readNamedSaves().find(s=>s.name==='Before auto');v231.setPresentation('autoEquip',true);assert(v231.presentation().autoEquip);g.addItemToInventory('starfall_staff');g.saveGame();assert(g.state.party.some(h=>h.equip.weapon==='starfall_staff'));assert(g.restoreNamedGame(autoSlot231.id));assert(!g.state.party.some(h=>h.equip.weapon==='starfall_staff'));assert(v231.presentation().autoEquip);
g.addItemToInventory('starfall_staff');g.startBattle(['slime']);assert(!v231.optimizePartyGear().length);g.battle.enemies[0].hp=0;g.endBattle(true);assert(g.state.party.some(h=>h.equip.weapon==='starfall_staff'));v231.setPresentation('autoEquip',false);g.closeModal();
g.openModal('inventory');assert(elements.get('modal-body').innerHTML.includes('Equip Best for Party'));g.closeModal();console.log('PASS: role-weighted shared gear allocation preserves all quantities, avoids curses, preserves HP/MP, is idempotent, defers combat changes, and preserves restored gear.');
g.startNewGame();const tree231=v231.treeLayout(g.state.party[0]);assert(tree231.includes('Paladin')&&tree231.includes('Berserker')&&tree231.includes('Shared training')&&tree231.includes('Shared mastery')&&tree231.includes('Level 8+'));assert(tree231.includes('do not require buying a node above it'));
assert(v231.targetBadge(v231.skills.frostbolt).includes('1 foe'));assert(v231.targetBadge(v231.skills.fireball).includes('All foes'));assert(v231.targetBadge(v231.skills.mend).includes('1 ally'));assert(v231.targetBadge(v231.skills.radiant_pulse).includes('All allies'));assert(v231.targetBadge(v231.skills.reveal_secrets).includes('Field'));
g.openSpellbook(3);assert(elements.get('modal-body').innerHTML.includes('target-badge'));g.closeModal();g.startBattle(['slime','goblin']);heroTurn(g.state.party[3]);g.cmdSkills();assert(elements.get('battle-commands').innerHTML.includes('target-badge'));g.startNewGame();
console.log('PASS: shared and promotion-exclusive training paths, explicit skill guide, distinct target icons in spellbook and actual combat menus.');

// v2.3.2: readable rarity labels derive from actual catalog data.
const v232=vm.runInContext('({itemRarityHTML,itemLabelsHTML,itemNameWithRarity,items:ITEMS,treasureRewardHTML,merchantGearHTML,forgeHTML,alchemyHTML})',sand);
for(const item of Object.values(v232.items)){
  assert(['common','uncommon','rare','epic','legendary'].includes(item.rarity),item.id);
  assert(v232.itemRarityHTML(item).includes('rarity-'+item.rarity),item.id);
}
for(const [id,label] of [['hp_potion','Common'],['revive_elixir','Uncommon'],['emberfang','Rare'],['frost_staff','Epic']]){
  assert(v232.itemRarityHTML(v232.items[id]).includes('>'+label+'</span>'));
  assert(v232.itemNameWithRarity(v232.items[id]).endsWith('('+label+')'));
}
assert.equal(v232.itemRarityHTML(null),'');assert(v232.itemLabelsHTML(v232.items.frost_staff).includes('Weapon'));
g.addItemToInventory('frost_staff');g.openModal('inventory');
assert(elements.get('modal-body').innerHTML.includes('>Epic</span>'));assert(elements.get('modal-body').innerHTML.includes('>Common</span>'));g.closeModal();
assert(v232.merchantGearHTML().includes('item-rarity'));assert(v232.treasureRewardHTML({gold:5,items:[{id:'emberfang',qty:1}]},3).includes('>Rare</span>'));
g.startBattle(['slime']);heroTurn(g.state.party[0]);g.cmdItems();assert(elements.get('battle-commands').innerHTML.includes('>Common</span>'));g.startNewGame();
console.log('PASS: authored rarity labels for every catalog item, gear, merchant equipment, treasure and combat items.');

// v2.4: cumulative expedition tracking, camps and finite recovery.
const v24=vm.runInContext('({expeditionRecord,expeditionSummaryHTML,campAvailable,makeCamp,innCost,rareExpeditionFormation,escapeBattle})',sand);
g.selectDifficulty('adventurer');g.startNewGame();g.state.floor=2;g.state.party[0].hp=1;g.state.party[0].mp=0;
const shrine=g.floors[2].grid.flatMap((row,y)=>row.map((t,x)=>({t,x,y}))).find(p=>p.t===6);
Object.assign(g.state,{x:shrine.x,y:shrine.y});const campQty=itemQty('hp_potion'),campHp=g.state.party[0].hp;
assert(v24.campAvailable());assert(v24.makeCamp());assert.equal(itemQty('hp_potion'),campQty-1);assert(g.state.party[0].hp>campHp);assert(!v24.campAvailable());assert(!v24.makeCamp());g.closeModal();
g.startBattle(['skeleton']);g.state.party[0].hp=1;g.battle.round=3;g.battle.enemies[0].hp=0;g.endBattle(true);g.closeModal();
const expRecord=v24.expeditionRecord();assert.equal(expRecord.fights,1);assert.equal(expRecord.rounds,3);assert.equal(expRecord.wins,1);assert(expRecord.hpLost>=0);assert(expRecord.gold>0);
g.startBattle(['skeleton']);v24.escapeBattle('Retreat');assert.equal(expRecord.retreats,1);assert(v24.expeditionSummaryHTML().includes('Expedition report'));
g.saveNamedGame('Expedition report test');const expSlot=g.readNamedSaves().find(x=>x.name==='Expedition report test');g.startNewGame();assert(g.restoreNamedGame(expSlot.id));assert.equal(v24.expeditionRecord().camps,1);assert.equal(v24.expeditionRecord().fights,2);g.startNewGame();
console.log('PASS: finite partial camps, successive victory/retreat metrics, persisted expedition records and no extra recovery.');

// v2.5: actual build unlocks, equipment pins, filters, legendary claims, crafting and respec.
const v25=vm.runInContext('({toggleGearPin,filteredPack,setPackFilter,skillNodeLocked,skillNodeRequirement,skillTrees:SKILL_TREES,resetTraining,claimLegend,salvageGear,craftGuard,items:ITEMS,spellTiers:SPELL_TIERS})',sand);
g.addItemToInventory('steel_claymore');const pinHero=g.state.party[0],pinnedWeapon=pinHero.equip.weapon;v25.toggleGearPin(0,'weapon');g.closeModal();v231.optimizePartyGear();assert.equal(pinHero.equip.weapon,pinnedWeapon);assert(pinHero.gearPins.weapon);
v25.toggleGearPin(0,'weapon');g.closeModal();v231.optimizePartyGear();assert.notEqual(pinHero.equip.weapon,pinnedWeapon);
g.addItemToInventory('frost_staff');v25.setPackFilter('rarity','epic');assert(v25.filteredPack().every(e=>v25.items[e.id].rarity==='epic'));v25.setPackFilter('rarity','all');v25.setPackFilter('category','weapon');assert(v25.filteredPack().every(e=>v25.items[e.id].type==='weapon'));v25.setPackFilter('category','all');g.closeModal();
pinHero.lv=14;pinHero.sp=6;pinHero.promo='Paladin';const beaconNode=v25.skillTrees.Fighter.find(n=>n.id==='f_beacon');assert(v25.skillNodeLocked(pinHero,beaconNode));assert(v25.skillNodeRequirement(beaconNode).includes('Iron Wall'));g.spendSkillPoint(0,'f_wall');assert(!v25.skillNodeLocked(pinHero,beaconNode));g.spendSkillPoint(0,'f_beacon');assert(pinHero.skills.includes('beacon'));g.closeModal();
g.state.gold=1000;g.openTownHub('guild');assert(v25.resetTraining(0));assert(!pinHero.skills.includes('beacon'));assert(!pinHero.tree.f_wall);assert(pinHero.skills.includes('shield_bash'));assert.equal(pinHero.respecs,1);g.closeModal();
g.state.exploration.done.mirror_trial=true;g.openTownHub('forge');assert(v25.claimLegend('mirror_codex'));assert(!v25.claimLegend('mirror_codex'));assert.equal(itemQty('mirror_codex'),1);
g.addItemToInventory('iron_broadsword');const oldDust=itemQty('rune_dust');assert(v25.salvageGear('iron_broadsword'));assert.equal(itemQty('rune_dust'),oldDust+1);assert(!v25.salvageGear('mirror_codex'));g.addItemToInventory('rune_dust',3);assert(v25.craftGuard());assert(itemQty('tempered_guard')>0);
assert(v25.spellTiers.some(t=>t.level===14&&t.Mage.includes('stormglass')));g.startNewGame();
console.log('PASS: pinned shared equipment, real rarity/type filtering, promotion prerequisites, bounded training reset, unique rewards and material crafting.');

// v2.6: legacy six-floor preservation, optional original finale, two deep guardians and cross-floor puzzle.
const v26=vm.runInContext('({resumeVictory,showEndScreen,treasureContents,livingFoes,sites:EXPLORATION_SITES,normalizeExpedition,openExplorationSite})',sand);
const oldSix=JSON.parse(JSON.stringify(g.snapshotGame()));oldSix.explored=oldSix.explored.slice(0,6);oldSix.explored[2][2][2]=true;oldSix.explorationMilestones=oldSix.explorationMilestones.slice(0,6);oldSix.floor=5;oldSix.bossDefeated=true;oldSix._save.screen='victory';oldSix.defeatedGuardians={0:true,1:true,2:true,3:true,4:true,5:true};assert(g.validSnapshot(oldSix));
const restoredSix=v26.normalizeExpedition(oldSix);assert.equal(restoredSix.explored.length,8);assert(restoredSix.explored[2][2][2]);assert(restoredSix.bossDefeated);assert(!restoredSix.defeatedGuardians[6]);
g.startNewGame();g.state.floor=5;Object.assign(g.state,g.floors[5].exit);g.startBattle(['malakor'],true,null,5);g.battle.enemies[0].hp=0;g.endBattle(true);g.closeModal();assert(g.state.bossDefeated);assert.equal(elements.get('end-title').textContent,'Sanctum Cleansed!');assert(v26.resumeVictory());assert.equal(g.state.floor,6);
assert.equal(g.floors[6].grid.length,20);assert.equal(g.floors[7].grid.length,20);assert(reachable(6).has('17,17'));assert(reachable(7).has('17,17'));
assert(v26.livingFoes({floor:6,kind:'patrol'}).includes('salt_husk'));assert(v26.treasureContents(g.state,6,11,2).items.length>=1);
solve('tide_gate');assert(g.state.exploration.done.tide_gate);assert.equal(g.floors[6].grid[10][13],0);
g.closeModal();Object.assign(g.state,{floor:6,...g.floors[6].exit});g.interact();assert(g.battle);g.battle.enemies[0].hp=0;g.endBattle(true);g.closeModal();assert(g.state.defeatedGuardians[6]);g.interact();assert.equal(g.state.floor,7);solve('deep_choice');assert(g.state.exploration.done.deep_choice);
g.closeModal();Object.assign(g.state,{floor:7,...g.floors[7].exit});g.interact();assert(g.battle);g.battle.enemies[0].hp=0;g.endBattle(true);g.closeModal();assert(g.state.defeatedGuardians[7]);assert.equal(elements.get('end-title').textContent,'The Buried Memories Freed!');g.saveNamedGame('Deep finale');const deepSave=g.readNamedSaves().find(e=>e.name==='Deep finale');assert(deepSave.snapshot.defeatedGuardians[7]);
console.log('PASS: six-floor snapshot migration, preserved B6 victory, reachable B7/B8, cross-floor puzzle, separate deep victory and persisted progress.');

// v2.7: optional challenge rooms, no repeat farming, separate NG+ saves and deterministic formations.
const v27=vm.runInContext('({startChallenge,newGamePlus,campaignReviewHTML,challengeHTML,battleItems,showEndScreen,resumeVictory,chooseEncounter})',sand);
assert(v27.resumeVictory());g.openTownHub('guild');assert(v27.challengeHTML().includes('Prismatic Gauntlet'));
const chGold=g.state.gold;const xpCh=g.state.party.map(h=>h.xp);assert(v27.startChallenge('watch'));assert(g.battle.enemies[0].elite);g.battle.enemies.forEach(e=>e.hp=0);g.endBattle(true);assert.equal(g.state.gold,chGold+180);assert.deepEqual(g.state.party.map(h=>h.xp),xpCh);assert.equal(g.state.replay.challenges.watch.wins,1);
assert(v27.startChallenge('watch'));g.battle.enemies.forEach(e=>e.hp=0);g.endBattle(true);assert.equal(g.state.gold,chGold+180);assert.equal(g.state.replay.challenges.watch.wins,2);
assert(v27.startChallenge('prism'));assert.equal(v27.battleItems().length,0);g.battle.enemies.forEach(e=>e.hp=0);g.endBattle(true);assert(g.state.replay.challenges.prism.claimed);
assert(v27.campaignReviewHTML().includes('Memory Freed'));g.descendFromTown();v27.showEndScreen(true);
const ngNames=g.state.party.map(h=>h.name),ngBefore=g.readNamedSaves().length;assert(v27.newGamePlus());assert.equal(g.readNamedSaves().length,ngBefore+2);assert.equal(g.state.replay.cycle,1);assert(!g.state.bossDefeated);assert(g.state.party.every(h=>h.lv===1&&!h.promo));assert.deepEqual(g.state.party.map(h=>h.name),ngNames);assert(g.readNamedSaves().some(s=>s.name.startsWith('Completed campaign')&&s.snapshot.defeatedGuardians[7]));
g.state.stats.wins=1;g.state.floor=3;const idx=g.state.replay.encounterIndex,formation=JSON.stringify(v27.chooseEncounter());g.state.replay.encounterIndex=idx;assert.equal(JSON.stringify(v27.chooseEncounter()),formation);assert(g.restoreNamedGame(deepSave.id));assert(g.state.bossDefeated&&g.state.defeatedGuardians[7]);g.startNewGame();
console.log('PASS: challenge modifiers and first-clear rewards, no repeat XP/gold, review, separate New Game+ checkpoints, deterministic replay encounters and original campaign restore.');
const advanced27=vm.runInContext('({livingShareCost,livingChoices,campFraction,chooseRoamingFormation,items:ITEMS,contracts:CONTRACTS,claimLegend,showEndScreen})',sand);
g.state.floor=2;g.startBattle(['skeleton']);const elite=g.battle.enemies[0];elite.elite=true;elite.turns=3;g.battle.mode='enemy';g.battle.turnQueue=[{side:'enemy',id:0,name:elite.name}];g.runEnemyTurn(0);assert(elite.charging);assert.equal(elite.nova,'Rallying shockwave');g.startNewGame();
const hSet=g.state.party[0];hSet.equip.armor='oath_cuirass';hSet.equip.accessory=null;const single=g.getHeroStats(hSet);hSet.equip.accessory='oath_seal';const paired=g.getHeroStats(hSet);assert.equal(paired.def-single.def,4);assert.equal(paired.res-single.res,13);
hSet.equip.weapon='dawnblade';hSet.hp=1;g.startBattle(['slime']);heroTurn(hSet);math.random=()=>0;g.cmdAttack();if(g.battle.mode==='target_enemy')g.selectEnemyTarget(0);assert(hSet.hp>1);math.random=()=>.4;g.startNewGame();
assert.equal(advanced27.contracts.length,8);g.state.floor=6;g.state.living.resolved['fixed:rivals']='Supplies shared';assert.equal(advanced27.livingShareCost({id:'copper_return',floor:6}),83);g.state.living.resolved['fixed:rivals']='Supplies taken';assert.equal(advanced27.livingShareCost({id:'copper_return',floor:6}),138);
g.state.party[2].tree.c_camp=1;assert.equal(advanced27.campFraction(),.30);
g.state.replay.cycle=1;g.state.replay.seed=1234;const seedIdx=g.state.replay.encounterIndex,firstF=JSON.stringify(advanced27.chooseRoamingFormation());g.state.replay.encounterIndex=seedIdx;assert.equal(JSON.stringify(advanced27.chooseRoamingFormation()),firstF);
g.startNewGame();console.log('PASS: elite telegraph, legendary lifesteal and set bonus, deep contracts, recurring NPC pricing, camp utility and seeded roaming variations.');

// v2.7.1: overkill shows the rolled damage, not remaining enemy HP.
const v271=vm.runInContext('({doorPlaneAxis,doorRayHit,updateContextPrompt,TEX_DOOR,TEX_LOCKED_DOOR})',sand);
function sampleAttack(hp){
  g.startNewGame();g.startBattle(['slime']);const fighter=g.state.party[0],enemy=g.battle.enemies[0];
  heroTurn(fighter);enemy.hp=hp;math.random=()=>0;
  const fxLayer=elements.get('target-fx-layer');fxLayer.children.length=0;
  g.cmdAttack();if(g.battle.mode==='target_enemy')g.selectEnemyTarget(0);
  const label=fxLayer.children.find(f=>f.children[0].textContent.includes('−')).children[0].textContent;
  const text=elements.get('battle-log').textContent;
  return {hp:enemy.hp,label,text};
}
const normalHit=sampleAttack(10000),killingHit=sampleAttack(1);
assert(normalHit.hp<9999);assert.equal(killingHit.hp,0);assert.equal(killingHit.label,normalHit.label);assert.equal(killingHit.text,normalHit.text);
g.startNewGame();g.startBattle(['slime']);const dot=g.battle.enemies[0];dot.hp=1;dot.maxHp=100;
assert.equal(g.periodicDamage('enemy',dot,{burn:2}),1);assert.equal(dot.hp,0);assert(elements.get('battle-log').textContent.includes('6'));
math.random=()=>.4;g.startNewGame();
console.log('PASS: full killing-blow and burn labels, with HP reduction capped at remaining health.');

// The reported B1F door is north of (8,9); west from (9,9) and
// (10,9) is a different passage, ending at a solid wall at (7,9).
const gd=g.floors[0].grid;
assert.equal(gd[8][8],4);assert.equal(v271.doorPlaneAxis(gd,8,8),1);
assert.equal(v271.doorRayHit(gd,8,8,8.5,9.5,0,-1,.5,1.5,1).dist,1);
assert.equal(v271.doorRayHit(gd,8,8,8.95,9.5,.4,-1,.5,.6,1),null);
assert.equal(gd[9][7],1);assert.equal(gd[9][8],0);assert.equal(gd[9][9],0);
const junction=[[1,0,1],[0,3,0],[1,0,1]];
assert.equal(v271.doorPlaneAxis(junction,1,1),null);
assert.equal(v271.doorRayHit(junction,1,1,0.5,1.5,1,0,.5,1.5,0).dist,.5);
Object.assign(g.state,{x:8,y:9,dir:0});
const draws=[];const oldDraw=ctx.drawImage;ctx.drawImage=(texture,...rest)=>{draws.push(texture);};
const renderCanvas=element();g.renderDungeon(100,renderCanvas,true);assert(draws.includes(v271.TEX_LOCKED_DOOR));
Object.assign(g.state,{x:9,y:9,dir:3});draws.length=0;g.renderDungeon(100,renderCanvas,true);assert(!draws.includes(v271.TEX_LOCKED_DOOR));
Object.assign(g.state,{x:10,y:9,dir:3});draws.length=0;g.renderDungeon(100,renderCanvas,true);assert(!draws.includes(v271.TEX_LOCKED_DOOR));
Object.assign(g.state,{x:8,y:9,dir:0});g.resetDungeonDoors({'0:8,8':true});draws.length=0;g.renderDungeon(100,renderCanvas,true);assert(!draws.includes(v271.TEX_LOCKED_DOOR));ctx.drawImage=oldDraw;
console.log('PASS: fixed door-plane intersections, genuine occlusion at both reported west-facing positions, junction doors and unlocked doors.');

const oldArc=ctx.arc,oldStroke=ctx.stroke,halo=[];ctx.arc=(...args)=>halo.push(args);ctx.stroke=()=>halo.push(['stroke',ctx.strokeStyle,ctx.shadowBlur]);
g.drawMinimap(renderCanvas);assert(halo.some(a=>a[0]===0&&a[1]===0&&a[2]>0));assert(halo.some(a=>a[0]==='stroke'&&a[1]==='#59b9ca'&&a[2]>0));ctx.arc=oldArc;ctx.stroke=oldStroke;
Object.assign(g.state,{x:17,y:17});v271.updateContextPrompt();assert(!elements.get('context-prompt').classList.contains('hidden'));
g.startBattle(['crypt_warden'],true);assert(elements.get('context-prompt').classList.contains('hidden'));g.cmdSkills();assert(elements.get('context-prompt').classList.contains('hidden'));
g.startNewGame();
console.log('PASS: glowing minimap ring and synchronous exploration-prompt suppression in combat.');

// v2.7.2: intentional spell exchanges, readable info, and a visible roster.
const v272=vm.runInContext('({academyHTML,academySpellInfo,selectAcademyHero,selectAcademyOld,companionStatusHTML,requestTown,townReturnPoint,atTownReturnPoint,awardLoot,showRareFind,flushAutoGear,presentation:()=>presentation,door: TEX_DOOR})',sand);
g.startNewGame();g.state.gold=1000;g.openTownHub('academy');const mage272=g.state.party.findIndex(h=>h.role==='Mage'),m272=g.state.party[mage272];m272.lv=5;m272.skills.push('drowse');m272.spellPicks=2;
v272.selectAcademyHero(mage272);assert(elements.get('town-body').innerHTML.includes('Regular exchanges do not buy extra spells'));assert(elements.get('town-body').innerHTML.includes('Protected'));assert(elements.get('town-body').innerHTML.includes('ⓘ Info'));assert(elements.get('town-body').innerHTML.includes('disabled'));
v272.academySpellInfo('fireball');assert.equal(elements.get('modal-title').textContent,'Fireball');assert(elements.get('modal-body').innerHTML.includes('MP'));assert(elements.get('modal-body').innerHTML.includes('All enemies'));g.closeModal();
v272.selectAcademyOld('drowse');assert(elements.get('town-body').innerHTML.includes('Replacing Drowse'));const oldGold272=g.state.gold,oldSkills272=m272.skills.length;
assert(v22.retrainSpell(mage272,'drowse','fireball'));assert.equal(g.state.gold,oldGold272-70);assert.equal(m272.skills.length,oldSkills272);assert.equal(m272.spellPicks,2);assert(m272.skills.includes('fireball'));assert(!m272.skills.includes('drowse'));
g.openTownHub('roster');assert(v22.recruitHero('recruit_bren'));assert.equal(elements.get('modal-title').textContent,'Companion recruited');assert(elements.get('modal-body').innerHTML.includes('Keep in reserve'));assert(v272.companionStatusHTML().includes('Bren Ashford'));assert(v272.companionStatusHTML().includes('Reserve · In town'));assert(v22.swapCompanion(0,0));assert(v272.companionStatusHTML().includes('Active · Player controlled'));assert.equal(g.state.party.length,4);
console.log('PASS: explicit Academy exchange, full spell info, protected spells and visible recruit/reserve activation.');

// Eight reusable gates at the authored up-stair locations. Off-gate travel never
// changes the character's location, gold, or recall counter; stair travel stays intact.
g.startNewGame();
for(let f=0;f<g.floors.length;f++){
 const p=v272.townReturnPoint(f);assert.equal(g.floors[f].grid[p.y][p.x],8);assert(reachable(f).has(p.x+','+p.y));assert.equal(g.floors[f].grid.flat().filter(t=>t===8).length,1);
 Object.assign(g.state,{floor:f,x:p.x,y:p.y});const gold=g.state.gold,recalls=g.state.expedition.recalls;
 assert(v272.requestTown());assert.equal(g.state.gold,gold);g.descendFromTown();assert.equal(g.state.x,p.x);assert.equal(g.state.y,p.y);assert(v272.requestTown());g.descendFromTown();assert.equal(g.state.expedition.recalls,recalls+2);
 const nonGate=g.floors[f].grid.flatMap((row,y)=>row.map((t,x)=>({t,x,y}))).find(q=>q.t===0);Object.assign(g.state,{x:nonGate.x,y:nonGate.y});if(f===6){assert(v272.requestTown());g.descendFromTown();assert.equal(g.state.x,nonGate.x);assert.equal(g.state.y,nonGate.y);assert.equal(g.state.expedition.recalls,recalls+3);}else{assert(!v272.requestTown());assert.equal(g.state.expedition.recalls,recalls+2);}assert.equal(g.state.gold,gold);
}
console.log('PASS: one reachable, free, repeatable town gate per floor; Archive exception permits repeatable return anywhere.');

g.startNewGame();g.state.gold=1000;g.openTownHub('forge');v23.setPresentation('autoEquip',true);g.addItemToInventory('sealed_ash');const revealed272=v22.relicIdentity('sealed_ash');const gearBefore272=JSON.stringify(g.state.party.map(h=>h.equip));
assert(v22.identifyRelic('sealed_ash'));assert.equal(elements.get('modal-title').textContent,'Relic identified');assert(elements.get('modal-body').innerHTML.includes(v22.items[revealed272].name));assert(elements.get('modal-body').innerHTML.includes('Auto-equip will consider it only after'));assert.equal(JSON.stringify(g.state.party.map(h=>h.equip)),gearBefore272);assert.equal(itemQty(revealed272),1);assert.equal(v272.flushAutoGear().length,0);g.closeModal();assert.equal(itemQty(revealed272)+g.state.party.filter(h=>Object.values(h.equip).includes(revealed272)).length,1);
v23.setPresentation('autoEquip',false);elements.get('rare-find').classList.add('hidden');g.addItemToInventory('frost_staff');assert(elements.get('rare-find').classList.contains('hidden'));v272.awardLoot('frost_staff');assert(!elements.get('rare-find').classList.contains('hidden'));assert(elements.get('rare-find').innerHTML.includes('Epic discovery'));assert(elements.get('rare-find').innerHTML.includes('rare-burst'));v23.setPresentation('motion','reduced');v272.awardLoot('frost_staff');assert(elements.get('rare-find').innerHTML.includes('still'));v23.setPresentation('motion','system');assert.equal(v272.door.width,512);
console.log('PASS: reveal before auto-equip, preserved item ownership, Epic reward flare only on discovery, reduced-motion alternative and high-resolution door texture.');

// v2.7.3 — choosing a field item does not consume it or use the gear-tab hero.
const v273=vm.runInContext('({chooseFieldItem,applyFieldItem,cancelFieldItem,renderSaveManager,settleDungeonCamera,projectSurface,drawStoneStair,stone:TEX_STONE,camera:()=>[camX,camY,camAngle,bobPhase],moveCamera:()=>{camX-=.7;camY+=.2;camAngle+=.3;bobPhase=1;}})',sand);
g.startNewGame();g.openModal('inventory');const pack273=elements.get('modal-body'),p273=g.state.party;
p273[2].hp=1;pack273.scrollTop=240;const potion273=itemQty('hp_potion'),firstHp273=p273[0].hp;
assert(v273.chooseFieldItem('hp_potion'));assert(pack273.innerHTML.includes('Choose a character'));assert(pack273.innerHTML.includes(p273[2].name));assert.equal(itemQty('hp_potion'),potion273);assert.equal(pack273.scrollTop,0);
assert(!v273.applyFieldItem(0));assert.equal(itemQty('hp_potion'),potion273);
v273.cancelFieldItem();assert.equal(pack273.scrollTop,240);assert(!v273.applyFieldItem(2));assert(v273.chooseFieldItem('hp_potion'));assert(v273.applyFieldItem(2));assert(p273[2].hp>1);assert.equal(p273[0].hp,firstHp273);assert.equal(itemQty('hp_potion'),potion273-1);assert(!v273.applyFieldItem(2));
for(const [id,index,prop,value] of [['mp_potion',3,'mp',0],['antidote',1,'poison',2],['revive_elixir',0,'hp',0]]){
 g.addItemToInventory(id);p273[index][prop]=value;const qty=itemQty(id);assert(v273.chooseFieldItem(id));assert.equal(itemQty(id),qty);assert(v273.applyFieldItem(index));assert.notEqual(p273[index][prop],value);assert.equal(itemQty(id),qty-1);
}
assert(v273.chooseFieldItem('hp_potion'));g.closeModal();assert(!v273.applyFieldItem(2));
console.log('PASS: explicit target on field potions, mana, antidote and revival; cancel, invalid targets, duplicate clicks and pack scroll.');
g.startNewGame();g.startBattle(['slime']);heroTurn(g.state.party[0]);g.state.party[2].hp=1;const battlePotion273=itemQty('hp_potion');
g.cmdItems();g.useBattleItem('hp_potion');assert.equal(g.battle.mode,'item_target');assert(elements.get('battle-commands').innerHTML.includes(g.state.party[2].name));assert.equal(itemQty('hp_potion'),battlePotion273);g.applyBattleItem(0);assert.equal(itemQty('hp_potion'),battlePotion273);g.applyBattleItem(2);assert.equal(itemQty('hp_potion'),battlePotion273-1);
heroTurn(g.state.party[0]);g.cmdItems();const smoke273=itemQty('smoke_bomb');g.useBattleItem('smoke_bomb');assert(g.battle);assert.equal(itemQty('smoke_bomb'),smoke273);assert(elements.get('battle-commands').innerHTML.includes('entire party'));g.applyBattleItem(0);assert.equal(g.battle,null);assert.equal(itemQty('smoke_bomb'),smoke273-1);
console.log('PASS: combat target choice with one eligible hero and explicit whole-party Smoke Bomb confirmation.');
g.startNewGame();g.openModal('save');pack273.scrollTop=600;g.closeModal();g.openModal('save');assert.equal(pack273.scrollTop,0);assert(pack273.innerHTML.includes('Save current game'));pack273.scrollTop=250;v273.renderSaveManager();assert.equal(pack273.scrollTop,0);
console.log('PASS: save manager opens at top after scroll and re-render.');
g.startNewGame();Object.assign(g.state,{x:8,y:9,dir:0});v273.settleDungeonCamera();const position273=()=>[g.state.floor,g.state.x,g.state.y,g.state.dir];const expectedPos273=position273(),expectedCamera273=Array.from(v273.camera());
v273.moveCamera();g.startBattle(['slime']);assert.deepEqual(Array.from(v273.camera()),expectedCamera273);assert.deepEqual(position273(),expectedPos273);
g.endBattle(true);g.renderDungeon(500);assert.deepEqual(Array.from(v273.camera()),expectedCamera273);assert.deepEqual(position273(),expectedPos273);
v273.moveCamera();g.startBattle(['slime']);g.escapeBattle('Retreat');g.renderDungeon(500);assert.deepEqual(Array.from(v273.camera()),expectedCamera273);assert.deepEqual(position273(),expectedPos273);
console.log('PASS: combat starts and ends at the exact current tile, with no residual interpolation on victory or retreat.');
const stairView273={ox:2.5,oy:1.5,dx:-1,dy:0,w:320,h:240,horizon:120};assert.equal(v273.stone.width,256);assert(v273.drawStoneStair(ctx,stairView273,g.floors[0].grid,1,1,true,Array(320).fill(3)));
assert(v273.drawStoneStair(ctx,{...stairView273,ox:17.5,oy:16.5,dx:0,dy:1},g.floors[0].grid,17,17,false));
const clipped273=v273.projectSurface([[2,1,0],[3,1,0],[3,2,0],[2,2,0]],stairView273);assert(clipped273===null||clipped273.flat().every(Number.isFinite));
console.log('PASS: original high-resolution stone, both world-space stair types and finite near-plane projection.');

// v2.7.4: a single party hub preserves the active character across mode changes.
const v274=vm.runInContext('({openPartySection,openHeroGear,heroStatSummary,selected:()=>[selectedInvHero,selectedTreeHero,selectedSpellHero],tab:()=>partyModalTab,ceiling:DUNGEON_CEILING_Z,showLevelUpModal,renderPromotionOptions,academyHTML})',sand);
g.startNewGame();const mage274=g.state.party.findIndex(h=>h.role==='Mage'),h274=g.state.party[mage274];h274.lv=4;h274.hp=8;h274.mp=9;h274.sp=3;h274.spellPicks=2;
const assertStats274=html=>{assert(html.includes('hero-stat-summary'));assert(html.includes('Lv 4 · Mage'));assert(html.includes('8/'+g.getHeroStats(h274).maxHp));assert(html.includes('9/'+g.getHeroStats(h274).maxMp));assert(html.includes('3 SP'));assert(html.includes('2 spell choices'));assert(html.includes('ATK'));};
v274.openPartySection('stats',mage274);assert.equal(elements.get('modal-title').textContent,'Party & Gear');assertStats274(pack273.innerHTML);
v274.openHeroGear(mage274,'weapon');assert.equal(v274.tab(),'gear');assert(pack273.innerHTML.includes('Ashwood Staff'));assertStats274(pack273.innerHTML);
assert(pack273.innerHTML.includes('party-section-tabs'));assert(pack273.innerHTML.includes('Shared Pack'));assert(pack273.innerHTML.includes('EVA'));
pack273.scrollTop=240;v274.openPartySection('tree');assert.equal(pack273.scrollTop,0);assert.equal(v274.tab(),'tree');assert(pack273.innerHTML.includes('progression-workbench'));assert(pack273.innerHTML.includes('Mage · Level 4'));assert(pack273.innerHTML.includes('8/'+g.getHeroStats(h274).maxHp));assert(pack273.innerHTML.includes('9/'+g.getHeroStats(h274).maxMp));assert(pack273.innerHTML.includes('3 SP'));assert(pack273.innerHTML.includes('2 spell choices'));
v274.openPartySection('spells');assert.equal(v274.tab(),'spells');assertStats274(pack273.innerHTML);
v274.openPartySection('promotion');assertStats274(pack273.innerHTML);assert(pack273.innerHTML.includes('Archmage'));assert(!pack273.innerHTML.includes('promoteHero(0,'));
assert.deepEqual(Array.from(v274.selected()),[mage274,mage274,mage274]);v274.openPartySection('gear');assertStats274(pack273.innerHTML);
console.log('PASS: integrated Party & Gear sections, shared hero selection, slot-filter shortcut, current stats and individual class upgrade options.');
g.openTownHub('academy');v272.selectAcademyHero(mage274);assertStats274(elements.get('town-body').innerHTML);
g.openTownHub('guild');assertStats274(elements.get('town-body').innerHTML);
v274.showLevelUpModal([{id:h274.id,name:h274.name,oldLv:3,newLv:4,hp:4,mp:5,atk:2,def:1,mag:2,res:1,spd:1,sp:1,spells:1}]);assertStats274(pack273.innerHTML);
console.log('PASS: actual current stats on level-up, Academy and Guild class upgrades.');
assert(v274.ceiling>1.5);
g.startNewGame();Object.assign(g.state,{x:8,y:9,dir:0});const wallDraws274=[];const draw274=ctx.drawImage;ctx.drawImage=(tex,...args)=>wallDraws274.push({tex,args});g.renderDungeon(100,renderCanvas,true);ctx.drawImage=draw274;
assert(wallDraws274.some((v,i)=>i>0&&v.tex===v271.TEX_LOCKED_DOOR&&wallDraws274[i-1].tex===v273.stone&&wallDraws274[i-1].args[5]<v.args[5]&&wallDraws274[i-1].args[7]>0));
assert.match(source,/for\(const z of \[0\]\)/);
console.log('PASS: raised ceiling projects masonry above normal-height doors while retaining the floor geometry.');

// v2.8: graphics are deterministic and independent of saved state.
const v28=vm.runInContext('({FLOOR_VISUALS,FLOOR_MATERIALS,dungeonWallArt,visualHash,drawOpenArch,drawWorldFeature,getMonsterArtwork,CREATURE_ATLAS_IDS,MONSTERS,BASE_DUNGEON_GRIDS})',sand);
assert.equal(v28.FLOOR_VISUALS.length,8);
assert.equal(new Set(v28.FLOOR_VISUALS.map(f=>f.material)).size,8);
assert.equal(new Set(v28.FLOOR_MATERIALS.flat()).size,32);
g.startNewGame();const originalMaps=JSON.stringify(g.floors.map(f=>f.grid));
for(let f=0;f<8;f++){
 const grid=g.floors[f].grid;let p;
 for(let y=1;y<grid.length-1&&!p;y++)for(let x=1;x<grid[y].length-1&&!p;x++)if(grid[y][x]===0)p={x,y};
 Object.assign(g.state,{floor:f,...p,dir:1});const saved=JSON.stringify(g.state);
 g.renderDungeon(100,renderCanvas,true);assert.equal(JSON.stringify(g.state),saved);
}
assert.equal(JSON.stringify(g.floors.map(f=>f.grid)),originalMaps);
console.log('PASS: eight distinct floor materials and all-floor rendering without modifying gameplay state or maps.');
const all28=Object.keys(v28.MONSTERS);
assert.equal(all28.length,26);assert.equal(new Set(v28.CREATURE_ATLAS_IDS).size,25);
for(const id of all28){
 const art=v28.getMonsterArtwork(id,v28.MONSTERS[id].color);
 assert(art.includes(id==='malakor'?'malakor-cell':'atlas-cell'));assert(art.includes('creature-fallback'));assert(art.includes('<svg'));
}
for(const name of ['creatures-v28.webp','malakor-v28.webp']){
 const bytes=fs.readFileSync(require('path').join(__dirname,'../sanctum/assets/',name));
 assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');
}
console.log('PASS: 26 original creature portraits, same-origin assets and SVG fallback for missing artwork.');
for(const kind of ['portal','hazard','clue','puzzle','cache','trial','shift','secret','quest']){
 for(const element of ['trap','fire','water'])v28.drawWorldFeature(ctx,{kind,element},160,120,100,v28.FLOOR_VISUALS[0],100,true);
}
const grid28=v28.BASE_DUNGEON_GRIDS[0].map(row=>[...row]);grid28[8][8]=0;
v28.drawOpenArch(ctx,{ox:8.5,oy:9.5,dx:0,dy:-1,w:320,h:240,horizon:120},grid28,8,8,v28.FLOOR_VISUALS[0],new Array(320).fill(10));
console.log('PASS: grounded exploration fixtures and projected opened-door arch geometry.');

// v2.9: auto combat shares normal actions and cancels stale delayed callbacks.
const v29=vm.runInContext('({toggleAutoFight,stopAutoFight,setAutoFightStyle,chooseAutoAction,autoFightDanger,autoFightSnapshot,renderHeroCommands,queueAutoFight,renderCombatHistory,toggleCombatHistory,battleMessage,recordExpeditionBattle,normalizeExpeditionRun,normalizeExploration})',sand);
g.startNewGame();g.startBattle(['slime','goblin']);const h29=g.state.party[0];heroTurn(h29);v29.setAutoFightStyle('basic');scheduled=[];
const inv29=JSON.stringify(g.state.inventory),hp29=g.battle.enemies.map(e=>e.hp),mp29=h29.mp;
assert(v29.toggleAutoFight());assert(g.battle.autoFight);assert(elements.get('auto-fight-toggle').textContent.includes('Stop'));
assert.equal(scheduled.length,1);const stale29=scheduled[0];assert(v29.stopAutoFight());stale29();assert.deepEqual(Array.from(g.battle.enemies.map(e=>e.hp)),Array.from(hp29));
assert.equal(h29.mp,mp29);assert.equal(JSON.stringify(g.state.inventory),inv29);
assert(v29.toggleAutoFight());const next29=scheduled.at(-1);stale29();assert.equal(g.battle.mode,'main');next29();assert.equal(g.battle.mode,'resolving');assert(g.battle.enemies.some((e,i)=>e.hp<hp29[i]));assert.equal(h29.mp,mp29);assert.equal(JSON.stringify(g.state.inventory),inv29);
v29.stopAutoFight();assert.equal(g.battle.autoFight,false);assert.equal(g.battle.mode,'resolving');assert(!elements.get('auto-fight-toggle').textContent.includes('Stop'));
console.log('PASS: auto-fight basic attacks, no inventory or MP consumption, start/stop during resolution and stale callback isolation.');

g.startNewGame();g.startBattle(['slime']);const cleric29=g.state.party[2],mage29=g.state.party[3],ally29=g.state.party[0];
heroTurn(cleric29);ally29.hp=2;const heal29=v29.chooseAutoAction(cleric29,'tactical');assert(heal29.skill?.heal);assert.equal(heal29.index,0);
ally29.hp=g.getHeroStats(ally29).maxHp;heroTurn(mage29);mage29.skills=['frostbolt','holy_spark'];mage29.mp=25;g.battle.enemies[0].hp=150;g.battle.enemies[0].maxHp=150;assert.equal(v29.chooseAutoAction(mage29,'tactical').skill.id,'frostbolt');
g.battle.heroEffects[mage29.id].silence=2;assert.equal(v29.chooseAutoAction(mage29,'tactical').skill,null);
g.battle.heroEffects[mage29.id].silence=0;mage29.mp=0;assert.equal(v29.chooseAutoAction(mage29,'tactical').skill,null);
mage29.mp=25;scheduled=[];v29.toggleAutoFight();const hBefore29=g.battle.enemies[0].hp;scheduled.at(-1)();assert(g.battle.enemies[0].hp<hBefore29);assert(mage29.mp<25);
console.log('PASS: tactical auto-fight chooses healing and weaknesses, obeys affordability and silence, and uses the normal spell executor.');

g.startNewGame();g.startBattle(['goblin']);heroTurn(g.state.party[0]);scheduled=[];v29.toggleAutoFight();
g.state.party[1].hp=1;scheduled.at(-1)();assert.equal(g.battle.autoFight,false);assert(g.battle.autoPause.includes('30%'));assert.equal(g.battle.mode,'main');
scheduled=[];v29.toggleAutoFight();g.battle.enemies[0].charging=true;scheduled.at(-1)();assert(!g.battle.autoFight);assert(g.battle.autoPause.includes('charging'));
scheduled=[];v29.toggleAutoFight();g.battle.enemies[0].yielding=true;scheduled.at(-1)();assert(!g.battle.autoFight);assert(g.battle.autoPause.includes('surrender'));
scheduled=[];v29.toggleAutoFight();g.state.party[2].hp=0;scheduled.at(-1)();assert(!g.battle.autoFight);assert(g.battle.autoPause.includes('fallen'));
scheduled=[];v29.toggleAutoFight();g.battle.round+=12;assert.match(v29.autoFightDanger(),/12 rounds/);v29.stopAutoFight();
g.startNewGame();g.startBattle(['slime']);assert(!g.battle.autoFight);assert.equal(g.battle.autoStyle,'tactical');
console.log('PASS: auto-fight pauses on newly critical health, KO, charged attacks, surrender or prolonged combat; resets per encounter.');

for(let i=0;i<48;i++)v29.battleMessage('log '+i);assert.equal(g.battle.history.length,40);
v29.toggleCombatHistory();assert(elements.get('combat-history-panel').innerHTML.includes('log 47'));assert(!elements.get('combat-history-panel').innerHTML.includes('log 0<'));
v29.recordExpeditionBattle('escape');assert.equal(g.state.expedition.lastBattle.outcome,'escape');assert.equal(g.state.expedition.lastBattle.lines.length,40);
const record29=JSON.parse(JSON.stringify(g.state));v29.normalizeExpeditionRun(record29);assert.equal(record29.expedition.lastBattle.lines.at(-1),'log 47');
g.startNewGame();assert.equal(g.state.expedition.lastBattle,null);
console.log('PASS: bounded combat history during and after encounters, per-save migration and isolated new-game history.');

const late29=g.createInitialState();late29.explored[7][1][1]=true;late29.exploration.notes={'7:1,1':'Deep floor note','8:1,1':'invalid'};late29.exploration.waypoints={'7':{x:1,y:1}};
v29.normalizeExploration(late29);assert.equal(late29.exploration.notes['7:1,1'],'Deep floor note');assert.equal(late29.exploration.notes['8:1,1'],undefined);assert(!Object.hasOwn(late29.exploration,'waypoints'));
g.startNewGame();g.openModal('map');assert(!elements.get('modal-body').innerHTML.match(/waypoint/i));assert(elements.get('modal-body').innerHTML.includes('Map Notes'));assert(!source.match(/waypoint/i));
console.log('PASS: old waypoint destinations safely discarded; legacy map notes preserved; no route or waypoint controls.');
// Take a complete ordinary battle through the same scheduled turn pipeline.
g.startNewGame();g.startBattle(['slime']);heroTurn(g.state.party[0]);g.state.party[0].base.atk=500;scheduled=[];
v29.setAutoFightStyle('basic');v29.toggleAutoFight();let turns29=0;
while(g.battle&&scheduled.length&&turns29++<50)scheduled.shift()();
assert.equal(g.battle,null);assert.equal(g.state.stats.wins,1);assert.equal(g.state.expedition.lastBattle.outcome,'win');
assert(g.state.expedition.lastBattle.lines.some(l=>l.includes('attacks')));
console.log('PASS: complete automated victory through real turn progression, XP/gold reward and last-encounter record.');

// v3.1: scrolls use actual field and battle item paths, not simulated inventory mutations.
const v31=vm.runInContext('({qtyItem,chooseFieldItem,applyFieldItem,cancelFieldItem,canReturnToGate,townReturnPoint,requestTown,openPartySection,chooseFieldSpell,battleItems,buyAcademyScroll,identifyRelic,treasureContents,explorationReward,crownTruth,questUnlocked,BASE_DUNGEON_GRIDS,QUESTS,SKILLS})',sand);
g.startNewGame();g.closeModal();g.state.floor=3;Object.assign(g.state,{x:5,y:2});const dest31=v31.townReturnPoint(3),beforeParty31=JSON.stringify(g.state.party),beforeSteps31=g.state.stats.steps;
g.addItemToInventory('scroll_return',2);g.openModal('inventory');assert(v31.chooseFieldItem('scroll_return'));v31.cancelFieldItem();assert.equal(v31.qtyItem('scroll_return'),2);
assert(v31.chooseFieldItem('scroll_return'));assert(v31.applyFieldItem(0));assert.equal(v31.qtyItem('scroll_return'),1);assert.equal(g.state.floor,3);assert.equal(g.state.x,dest31.x);assert.equal(g.state.y,dest31.y);assert.equal(g.state.stats.steps,beforeSteps31);assert.equal(JSON.stringify(g.state.party),beforeParty31);assert(!v31.canReturnToGate());
g.openModal('inventory');assert(v31.chooseFieldItem('scroll_return'));assert(!v31.applyFieldItem(0));assert.equal(v31.qtyItem('scroll_return'),1);g.closeModal();assert(v31.requestTown('academy'));assert(!v31.canReturnToGate());assert(elements.get('town-body').innerHTML.includes('Scroll of Sanctuary'));
console.log('PASS: any living class may read a sanctuary scroll; cancel, save, same-floor stairs, no healing/steps, and no wasted scroll at gate.');
g.state.gold=2000;g.state.quests.deepest=3;assert(v31.buyAcademyScroll('scroll_shadowstep'));assert(!v31.buyAcademyScroll('scroll_storm'));g.descendFromTown();const rogue31=g.state.party.findIndex(h=>h.role==='Rogue'),r31=g.state.party[rogue31];r31.lv=4;r31.mp=20;
g.openModal('inventory');assert(v31.chooseFieldItem('scroll_shadowstep'));assert(!v31.applyFieldItem(0));assert(v31.applyFieldItem(rogue31));assert(r31.skills.includes('shadow_recall'));assert.equal(v31.qtyItem('scroll_shadowstep'),0);
g.addItemToInventory('scroll_shadowstep');g.openModal('inventory');assert(v31.chooseFieldItem('scroll_shadowstep'));assert(!v31.applyFieldItem(rogue31));assert.equal(v31.qtyItem('scroll_shadowstep'),1);g.closeModal();
Object.assign(g.state,{x:5,y:2});g.openSpellbook(rogue31);assert(elements.get('modal-body').innerHTML.includes('Shadow Recall'));assert(g.castFieldSpell(rogue31,'shadow_recall',0));assert.equal(r31.mp,8);assert.equal(g.state.x,dest31.x);assert(!g.castFieldSpell(rogue31,'shadow_recall',0));assert.equal(r31.mp,8);
assert(g.saveNamedGame('Scroll test'));const slot31=g.readNamedSaves().find(s=>s.name==='Scroll test');g.startNewGame();assert(g.restoreNamedGame(slot31.id));assert(g.state.party[rogue31].skills.includes('shadow_recall'));assert.equal(v31.qtyItem('scroll_shadowstep'),1);
console.log('PASS: level-gated Academy tomes, permanent Rogue recall, no duplicate learning, MP charge, named save compatibility.');
g.startNewGame();g.addItemToInventory('scroll_flame');g.addItemToInventory('scroll_frost');g.addItemToInventory('scroll_return');g.addItemToInventory('scroll_mend');g.addItemToInventory('scroll_storm');
g.startBattle(['slime','goblin']);heroTurn(g.state.party[0]);const mp31=g.currentHero().mp;assert(!v31.battleItems().some(e=>['scroll_storm','scroll_return'].includes(e.id)));g.cmdItems();g.useBattleItem('scroll_flame');assert.equal(g.battle.mode,'item_target');assert.equal(v31.qtyItem('scroll_flame'),1);g.applyBattleItem(99);assert.equal(v31.qtyItem('scroll_flame'),1);const h31=g.battle.enemies[1].hp;g.applyBattleItem(1);assert(g.battle.enemies[1].hp<h31);assert.equal(v31.qtyItem('scroll_flame'),0);assert.equal(g.currentHero()?.mp,mp31);
heroTurn(g.state.party[0]);g.battle.enemies.forEach(e=>{e.hp=200;e.maxHp=200});g.cmdItems();g.useBattleItem('scroll_frost');assert.equal(v31.qtyItem('scroll_frost'),1);g.applyBattleItem(0);assert(g.battle.enemies.every(e=>e.hp<200));assert.equal(v31.qtyItem('scroll_frost'),0);assert.equal(g.currentHero()?.mp,mp31);
heroTurn(g.state.party[0]);g.state.party[1].hp=1;g.cmdItems();g.useBattleItem('scroll_mend');g.applyBattleItem(1);assert(g.state.party[1].hp>1);assert.equal(v31.qtyItem('scroll_mend'),0);
console.log('PASS: combat scroll target/explicit group casting, damage and healing, invalid targets, no MP, and no learning/teleport during battle.');
g.startNewGame();g.addItemToInventory('sealed_scroll');g.state.gold=1000;g.openTownHub('forge');assert(v31.identifyRelic('sealed_scroll'));assert.equal(v31.qtyItem('sealed_scroll'),0);assert.equal(elements.get('modal-title').textContent,'Scroll identified');assert(elements.get('modal-body').innerHTML.includes('identified scroll'));
let found31=false;for(let seed=0;seed<100;seed++){g.state.treasureSeed=seed;const t=v31.treasureContents(g.state,0,5,1);assert.equal(t.items[0].id,'iron_key');if(t.items.some(e=>g.items[e.id].type==='scroll'))found31=true;}assert(found31);
console.log('PASS: scroll identification and seeded treasure drops preserve existing guaranteed key loot.');
// Previously prepared v3.0 story and naming integration.
assert(source.includes('<title>Sanctum of the Fallen Crown</title>'));g.floors.forEach((f,i)=>{assert.equal(f.code,'Level '+(i+1));assert(f.name.startsWith('Dungeon Level '+(i+1)+' —'));});
g.startNewGame();const crown31=v31.QUESTS.filter(q=>q.crown);assert.equal(crown31.length,4);for(const q of crown31)assert.equal(v31.BASE_DUNGEON_GRIDS[q.floor][q.y][q.x],0);assert(!v31.questUnlocked(crown31[3]));
for(let j=0;j<4;j++){const q=crown31[j];g.closeModal();Object.assign(g.state,{floor:q.floor,x:q.x,y:q.y});g.state.quests.deepest=q.floor;assert(g.openQuestSite(q));if(q.trialRequired){assert(!g.recoverQuestRelic(q.id));assert(g.beginQuestTrial(q.id));g.battle.enemies.forEach(e=>e.hp=0);g.endBattle(true);g.closeModal();assert(g.openQuestDetail(q.id));}else assert(g.recoverQuestRelic(q.id));assert(g.chooseQuestOutcome(q.id,j===3?'restore':'preserve'));}
assert.equal(v31.crownTruth(),3);assert.equal(v31.qtyItem('crown_remembrance'),1);assert(!g.chooseQuestOutcome('crown_reckoning','reforge'));
console.log('PASS: consistent title and dungeon levels; four-chapter Fallen Crown storyline requires prior chapters and mandatory trials, rewards only once.');

// v3.1.1: keyboard numbers select the actual party slot, never an equipment tab.
g.startNewGame();
const press311=(key,opts={})=>keyListeners.keydown({key,preventDefault(){},...opts});
for(let i=0;i<4;i++){
 const heroes=g.state.party;heroes.forEach(h=>h.mp=g.getHeroStats(h).maxMp);heroes[i].mp=0;
 g.addItemToInventory('mp_potion');g.openModal('inventory');assert(v31.chooseFieldItem('mp_potion'));
 const html=elements.get('modal-body').innerHTML;assert(html.includes('['+(i+1)+']'));assert(html.includes('aria-keyshortcuts="'+(i+1)+'"'));
 const before=v31.qtyItem('mp_potion');press311(String((i+1)%4+1));assert.equal(v31.qtyItem('mp_potion'),before);
 press311(String(i+1),{repeat:true});press311(String(i+1),{ctrlKey:true});press311(String(i+1),{target:{matches:()=>true}});assert.equal(v31.qtyItem('mp_potion'),before);
 press311(String(i+1));assert.equal(v31.qtyItem('mp_potion'),before-1);assert(heroes[i].mp>0);press311(String(i+1));assert.equal(v31.qtyItem('mp_potion'),before-1);
}
g.state.party[3].mp=0;g.addItemToInventory('mp_potion');g.openModal('inventory');assert(v31.chooseFieldItem('mp_potion'));press311('Escape');const cancelQty311=v31.qtyItem('mp_potion');press311('4');assert.equal(v31.qtyItem('mp_potion'),cancelQty311);
g.closeModal();g.startBattle(['slime']);heroTurn(g.state.party[0]);g.state.party[3].mp=0;g.cmdItems();g.useBattleItem('mp_potion');assert(elements.get('battle-commands').innerHTML.includes('[4]'));vm.runInContext('combatKeyQuietUntil=0;combatBlockedKeys.clear()',sand);press311('4');assert.equal(v31.qtyItem('mp_potion'),cancelQty311-1);assert(g.state.party[3].mp>0);
console.log('PASS: keys 1–4 target field and combat items, including invalid, repeated, modified, typed and cancelled choices.');
assert(source.includes('column-gap:clamp(12px,2.2vw,32px)'));assert(source.includes('#enemy-stage[data-crowded="true"]>button>.creature-art{width:min(100%,148px)'));assert(!source.includes('#enemy-stage[data-crowded="true"] button svg'));
console.log('PASS: enemy spacing and outer portrait containment apply equally to painted artwork and SVG fallback.');

// v3.1.2: compass stays in sync with manual turning, current facing and the map marker.
g.startNewGame();g.closeModal();
const compass312=elements.get('dungeon-compass'),labels312=elements.get('compass-facing'),attrs312={};
compass312.setAttribute=(k,v)=>attrs312[k]=v;
const v312=vm.runInContext('({updateHUD})',sand);
g.state.dir=0;v312.updateHUD();
for(const [i,name] of ['North','East','South','West'].entries()){
 assert.equal(labels312.textContent,name.toUpperCase());assert.equal(attrs312['aria-label'],'Party facing '+name);assert.equal(attrs312['data-facing'],name[0]);assert.equal(compass312.style['--heading-angle'],i*90+'deg');g.turnPlayer(1);
}
assert.equal(labels312.textContent,'NORTH');
const path312=[],origMove312=ctx.moveTo,origLine312=ctx.lineTo,origArc312=ctx.arc;
ctx.moveTo=(...args)=>path312.push(['move',...args]);ctx.lineTo=(...args)=>path312.push(['line',...args]);ctx.arc=(...args)=>path312.push(['arc',...args]);
g.drawMinimap(renderCanvas);const cell312=renderCanvas.width/20;
assert(path312.some(p=>p[0]==='arc'&&p[1]===0&&p[2]===0&&Math.abs(p[3]-cell312*.63)<.00001));assert(path312.some(p=>p[0]==='move'&&p[1]===0&&Math.abs(p[2]+cell312*.46)<.00001));
ctx.moveTo=origMove312;ctx.lineTo=origLine312;ctx.arc=origArc312;
assert(source.includes('rgba(93,220,255,.26)'));
console.log('PASS: compass cardinal label and needle update through all four facings; larger gold player arrow and subdued halo render on both maps.');

// v3.1.3: special fights, campaign bests, independent adventures and the archive's town access.
const v313=vm.runInContext('({autoFightAllowed,toggleAutoFight,renderAutoFight,campaignId,campaignProfile,campaignUnlocked,selectCampaign,startSelectedCampaign,showCampaignMenu,awardLoot,trackFoundItem,trackLearnedSpell,campaignReviewHTML,enterArchiveFromTown,questInCampaign,learnSpell,questOutcome})',sand);
g.startNewGame();g.startBattle(['slime']);heroTurn(g.state.party[0]);assert(v313.autoFightAllowed());assert(v313.toggleAutoFight());assert(g.battle.autoFight);
for(const args of [
 [['malakor'],true,null,5], [['malakor']], [['slime'],false,'lantern'], [['slime'],false,null,null,false,{title:'Trial of the envoy'}],
 [['slime'],false,null,null,false,null,'archive_names'], [['slime'],false,null,null,false,null,null,'a'], [['slime'],false,null,null,false,null,null,null,{name:'Trial',detail:'A test',modifier:'warded'}]
]){
 g.startNewGame();g.startBattle(...args);heroTurn(g.state.party[0]);assert(!v313.autoFightAllowed());assert(!v313.toggleAutoFight());press311('f');assert(!g.battle.autoFight);v313.renderAutoFight();assert(elements.get('auto-fight-toggle').disabled);assert(elements.get('auto-fight-status').textContent.includes('unavailable'));
}
console.log('PASS: ordinary auto-fight works; bosses, guardians, events, NPC fights, quest and exploration trials and challenge fights require manual input.');
g.startNewGame();g.state.party[3].maxMp=150;g.state.party[3].mp=0;g.addItemToInventory('greater_mana',2);g.openModal('inventory');assert(v31.chooseFieldItem('greater_mana'));const manaStart313=v31.qtyItem('greater_mana');press311('4');assert.equal(g.state.party[3].mp,80);assert.equal(v31.qtyItem('greater_mana'),manaStart313-1);assert.equal(g.state.highlights.mana.score,80);
g.closeModal();g.startBattle(['slime']);heroTurn(g.state.party[0]);g.state.party[3].mp=0;g.cmdItems();g.useBattleItem('greater_mana');assert.equal(g.battle.mode,'item_target');vm.runInContext('combatKeyQuietUntil=0;combatBlockedKeys.clear()',sand);press311('4');assert.equal(g.state.party[3].mp,80);assert.equal(v31.qtyItem('greater_mana'),manaStart313-2);
g.startNewGame();g.openTownHub('merchant');g.state.gold=200;g.townBuy('greater_mana',70);assert.equal(g.state.gold,130);assert.equal(v31.qtyItem('greater_mana'),1);assert(!g.state.highlights.item);
console.log('PASS: Greater Mana Potion restores up to 80 MP with explicit field/combat targeting, is purchasable, and purchases do not count as found loot.');
g.startNewGame();v313.awardLoot('crown_remembrance');v313.awardLoot('hp_potion');assert.equal(g.state.highlights.item.id,'crown_remembrance');const magic313=g.state.party[3];magic313.lv=20;magic313.spellPicks=2;assert(v313.learnSpell(3,'meteor'));assert.equal(g.state.highlights.spell.id,'meteor');g.closeModal();
g.startBattle(['slime','goblin']);heroTurn(g.state.party[0]);g.state.party[0].base.atk=500;g.battle.enemies[0].hp=1;g.cmdAttack();g.selectEnemyTarget(0);assert(g.state.highlights.hit.score>1);g.battle.enemies.forEach(e=>e.hp=0);g.endBattle(true);g.closeModal();
assert(v313.campaignReviewHTML().includes('Best item found'));assert(v313.campaignReviewHTML().includes('Best spell learned'));assert(g.saveNamedGame('Bests v313'));const best313=g.readNamedSaves().find(s=>s.name==='Bests v313');g.startNewGame();assert(!g.state.highlights.hit);assert(g.restoreNamedGame(best313.id));assert.equal(g.state.highlights.item.id,'crown_remembrance');assert.equal(g.state.highlights.spell.id,'meteor');assert(g.state.highlights.hit.score>1);
console.log('PASS: best found loot, learned spell and full overkill damage are displayed and retained in named saves, never carried to a fresh expedition.');
local.delete('sanctum_campaign_unlocks_v1');local.delete('sanctum_mad_overlord_named_saves_v1');local.delete('sanctum_mad_overlord_save_v1');
g.startNewGame();assert.equal(v313.campaignId(),'sanctum');assert(!v313.campaignUnlocked('archive'));assert(!v313.campaignUnlocked('iron'));assert(!g.startNewGame('archive'));assert(!v313.selectCampaign('iron'));
Object.assign(g.state,{floor:5,x:1,y:1});g.startBattle(['malakor'],true,null,5);g.battle.enemies.forEach(e=>e.hp=0);g.endBattle(true);g.closeModal();assert(v313.campaignUnlocked('archive'));assert(!v313.campaignUnlocked('iron'));assert(v313.showCampaignMenu());assert(v313.selectCampaign('archive'));assert(v313.startSelectedCampaign());
assert.equal(v313.campaignId(),'archive');assert.equal(g.state.floor,6);assert(!g.state.bossDefeated);assert(g.state.party.every(h=>h.lv===12&&Object.values(h.equip).every(id=>!id||g.items[id])));assert(g.readNamedSaves().some(s=>s.snapshot.bossDefeated&&s.snapshot.campaign==='sanctum'));
const archiveQuests313=v31.QUESTS.filter(q=>q.campaignOnly==='archive');assert.equal(archiveQuests313.length,2);assert(!v313.questInCampaign(v31.QUESTS.find(q=>q.crown)));assert(v31.questUnlocked(archiveQuests313[0]));assert(!v31.questUnlocked(archiveQuests313[1]));
Object.assign(g.state,{x:4,y:4});assert(v31.requestTown());g.descendFromTown();assert.deepEqual([g.state.floor,g.state.x,g.state.y],[6,4,4]);assert(g.floors[6].name.includes('Archive of Lost Names'));
console.log('PASS: locked sequel unlocks upon Malakor victory, preserves predecessor autosave, begins separately with valid level-12 party, and permits town round trips from interior archive squares.');
for(let i=0;i<2;i++){
 const q=archiveQuests313[i];g.closeModal();Object.assign(g.state,{floor:q.floor,x:q.x,y:q.y});g.state.quests.deepest=q.floor;assert(g.openQuestSite(q));assert(g.beginQuestTrial(q.id));assert(!v313.autoFightAllowed());g.battle.enemies.forEach(e=>e.hp=0);g.endBattle(true);g.closeModal();assert(g.openQuestSite(q));assert(g.chooseQuestOutcome(q.id,i?'restore':'preserve'));
}
g.closeModal();Object.assign(g.state,{floor:7,x:1,y:1});g.startBattle(['glass_heart'],true,null,7);g.battle.enemies.forEach(e=>e.hp=0);g.endBattle(true);g.closeModal();assert(v313.campaignUnlocked('iron'));assert(v313.campaignProfile().archive);assert(v313.showCampaignMenu());assert(v313.selectCampaign('iron'));assert(v313.startSelectedCampaign());assert.equal(v313.campaignId(),'iron');assert.equal(g.state.difficulty,'veteran');g.startBattle(['slime']);assert(!v313.autoFightAllowed());assert(!v313.toggleAutoFight());assert(g.readNamedSaves().some(s=>s.snapshot.campaign==='archive'&&s.snapshot.defeatedGuardians[7]));
console.log('PASS: sequel-only quest chain, independent deeper victory, persistent Iron Oath unlock and Veteran-only manual replay.');
g.startNewGame();const completed313=g.readNamedSaves().find(s=>s.snapshot.bossDefeated&&s.snapshot.campaign==='sanctum');assert(g.restoreNamedGame(completed313.id));g.closeModal();v27.resumeVictory();g.closeModal();Object.assign(g.state,{floor:5,x:1,y:1});assert(v31.requestTown());assert(v313.enterArchiveFromTown());assert.equal(g.state.floor,6);assert(v313.campaignUnlocked('iron'));
console.log('PASS: completed original expeditions can enter the archive directly from town and campaign unlocks survive changing saves.');

// v3.2: runtime is tested in separate browser-equivalent scripts; schema and recovery preserve old slots.
const v32=vm.runInContext('({readRecoverySave,restoreRecoverySave,validSnapshot,recordRenderTime,renderTimingSummary,performancePanelHTML,SAVE_SCHEMA,SAVE_KEY,AUTOSAVE_BACKUP_KEY})',sand);
g.startNewGame();g.state.gold=321;assert(g.saveGame());g.state.gold=456;assert(g.saveGame());
assert.equal(v32.readRecoverySave().gold,321);assert.equal(g.readAutosave().gold,456);assert.equal(g.readAutosave().saveSchema,1);
const old32=JSON.parse(JSON.stringify(g.readAutosave()));delete old32.saveSchema;assert(v32.validSnapshot(old32));assert(!v32.validSnapshot({...old32,saveSchema:999}));
local.set(v32.SAVE_KEY,'invalid JSON');assert.throws(()=>g.readAutosave());assert.equal(v32.readRecoverySave().gold,321);
confirmAnswer=false;assert(!v32.restoreRecoverySave());confirmAnswer=true;assert(v32.restoreRecoverySave());assert.equal(g.state.gold,321);assert.equal(g.readAutosave().gold,321);
assert(g.readNamedSaves().length>0);
console.log('PASS: schema-versioned snapshots accept legacy files, reject unknown future formats, and recover an explicit previous verified autosave even after primary corruption.');
for(let i=0;i<125;i++)v32.recordRenderTime(i);const timing32=v32.renderTimingSummary();assert.equal(timing32.frames,125);assert.equal(timing32.p95,118);assert(v32.performancePanelHTML().includes('p95'));
assert(source.includes('clip-path:polygon(50% 0,100% 46%,68% 46%,68% 94%,32% 94%,32% 46%,0 46%)'));
console.log('PASS: bounded session-only renderer diagnostics and unambiguous one-headed compass.');

// v3.3: authored showcase uses existing geometry and quest persistence.
const v33=vm.runInContext('({cryptRoom,cryptSconce,CRYPT_MATERIALS,EXPEDITION_EVENTS,BASE_DUNGEON_GRIDS,chooseLivingAction,readRecoverySave,renderTimingSummary,makeEnemy,combatXP,encounterWindow,chooseEncounter,innCost,questBossAssistance,TOWN_TABS})',sand);
g.startNewGame();const names33=new Set();for(const [x,y] of [[1,1],[1,6],[3,14],[13,3],[13,10],[17,17]]){g.state.x=x;g.state.y=y;v312.updateHUD();names33.add(elements.get('crypt-room-title').textContent);g.renderDungeon(10);}assert.equal(names33.size,6);
for(const e of v33.EXPEDITION_EVENTS.filter(e=>['watch_bell','ossuary_seal'].includes(e.id))){
 assert.equal(v33.BASE_DUNGEON_GRIDS[0][e.y][e.x],0);assert(g.items[e.reward]&&g.items[e.safeLoot]);assert(e.foes.every(id=>vm.runInContext('MONSTERS',sand)[id]));
 g.closeModal();g.state.x=e.x;g.state.y=e.y;const before=g.state.gold;g.interact();assert.equal(elements.get('modal-title').textContent,e.title);
 if(e.id==='watch_bell'){g.resolveExpeditionEvent('safe');assert.equal(g.state.gold,before+e.safeGold);assert.equal(g.state.events[e.id],'safe');g.closeModal();g.resolveExpeditionEvent('safe');assert.equal(g.state.gold,before+e.safeGold);}
 else{g.resolveExpeditionEvent('challenge');assert.equal(g.battle.eventId,e.id);assert(!v313.autoFightAllowed());g.battle.enemies.forEach(e=>e.hp=0);g.endBattle(true);assert.equal(g.state.events[e.id],'challenge');}
}
g.closeModal();g.state.x=13;g.state.y=3;g.addItemToInventory('hp_potion');g.interact();assert(v33.chooseLivingAction('help'));g.closeModal();assert.equal(g.state.living.resolved['fixed:cartographer'],'Traveler aided');
g.startBattle(['crypt_warden'],true,null,0);assert(g.state.party.filter(h=>h.hp>0).every(h=>g.battle.ilyraGuard.has(h.id)));const protectedHero33=g.state.party.find(h=>h.hp>0);protectedHero33.hp=1000;const damage33=vm.runInContext('enemyDamage',sand);const reduced33=damage33(g.battle.enemies[0],protectedHero33,false);protectedHero33.hp=1000;const normal33=damage33(g.battle.enemies[0],protectedHero33,false);assert(reduced33<normal33);assert(elements.get('guardian-intro').textContent.includes('Crypt Warden —'));g.battle.enemies.forEach(e=>e.hp=0);g.endBattle(true);
g.closeModal();g.openTownHub('merchant');assert.equal(elements.get('town-service-name').textContent,'Oakhaven Exchange');g.closeModal();g.descendFromTown();g.saveNamedGame('Showcase choices');const showcase33=g.readNamedSaves().find(s=>s.name==='Showcase choices');g.startNewGame();assert(g.restoreNamedGame(showcase33.id));assert.equal(g.state.events.watch_bell,'safe');assert.equal(g.state.events.ossuary_seal,'challenge');
console.log('PASS: six named Level 1 regions, reachable authored choices, manual challenge, saved outcomes, Ilyra guardian assistance, cinematic introduction and town service headings.');
// Deterministic cross-floor audit: actual formation, enemy scaling, experience and inn cost.
const audit32=[];let rng32=192837;math.random=()=>((rng32=(Math.imul(rng32,1664525)+1013904223)>>>0)/4294967296);
for(const difficulty32 of ['story','adventurer','veteran']){
 g.selectDifficulty(difficulty32);g.startNewGame();g.state.stats.wins=1;
 for(let f=0;f<8;f++){g.state.floor=f;const lv=[1,4,6,9,11,13,15,17][f];for(const h of g.state.party)h.lv=lv;
  let hp=0,gold=0,xp=0,count=0;const n=32;
  for(let i=0;i<n;i++){const foes=v33.chooseEncounter().map((id,k)=>v33.makeEnemy(id,k,false,false,f));assert(foes.length>=1&&foes.length<=4);hp+=foes.reduce((a,e)=>a+e.maxHp,0);gold+=foes.reduce((a,e)=>a+e.gold,0);xp+=v33.combatXP(g.state.party[0],foes);count+=foes.length;}
  const boss=v33.makeEnemy(g.floors[f].guardian,0,false,false,f),window32=v33.encounterWindow();
  assert(boss.hp>0&&window32.min<window32.max&&v33.innCost()>0);
  audit32.push({difficulty:difficulty32,level:f+1,partyLevel:lv,meanFoes:+(count/n).toFixed(2),meanEnemyHP:Math.round(hp/n),meanGold:Math.round(gold/n),meanXP:Math.round(xp/n),bossHP:boss.hp,encounterMin:window32.min,encounterMax:window32.max,innGold:v33.innCost()});
 }
}
math.random=()=>.4;assert.equal(audit32.length,24);if(process.env.SANCTUM_AUDIT)console.log('AUDIT '+JSON.stringify(audit32));
console.log('PASS: 768 seeded formation draws across eight floors and three difficulties; finite enemy/XP/recovery economy and encounter windows.');

// v3.4: eight starting classes, 24 promotions, preserved old skill IDs, graph preview and real effects.
const v34=vm.runInContext('({CLASS_TEMPLATES,PROMOTIONS,SKILL_TREES,SKILLS,CLASS_GROWTH,portraitIndex,portraitHTML,treeLayout,treeNodeState,focusTreeNode,prepareCampaign,normalizeExpedition,roleGearScore,initializeProgression,spellcaster,skillNodeLocked,chooseAutoAction})',sand);
const allClasses=Object.keys(v34.CLASS_TEMPLATES);assert.equal(allClasses.length,8);
for(const role of allClasses){
 const tpl=v34.CLASS_TEMPLATES[role],opts=v34.PROMOTIONS[role];assert.equal(opts.length,3);assert.equal(new Set(opts.map(p=>p.skill)).size,3);
 for(const p of opts)assert(v34.SKILLS[p.skill]);
 for(const n of v34.SKILL_TREES[role]){assert(Number.isInteger(n.discipline)&&n.discipline>=0&&n.discipline<3);if(n.requires)assert(v34.SKILL_TREES[role].some(t=>t.id===n.requires));}
 for(let choice=0;choice<3;choice++){
  g.startNewGame();const draft={role,name:'Test '+role,row:'back',bonus:{str:0,dex:0,int:0,vit:0,spd:0}};const h=g.createDraftHero(draft,0);
  g.state.party[0]=h;v34.initializeProgression(h,true);assert(h.skills.length>0);assert(Number.isFinite(v34.roleGearScore(h,h.equip)));
  g.gainExperience(650);assert(h.lv>=3);assert(Number.isFinite(h.maxHp)&&Number.isFinite(h.maxMp));g.closeModal();
  const initial=h.sp;g.promoteHero(0,choice,true);assert.equal(h.promo,opts[choice].name);assert(h.skills.includes(opts[choice].skill));assert.equal(h.sp,initial+1);
  const table=v34.treeLayout(h);assert(table.includes('graph-branches'));assert(table.includes('Skill Level'));assert(table.includes('tree-focus-details'));assert(table.includes('portrait-feature'));assert(table.includes(opts[choice].name));g.closeModal();
 }
}
console.log('PASS: eight starting classes, all 24 promotions, finite level growth, real learned signature abilities and three-discipline tree layout.');
g.startNewGame();const original34=g.state.party[0],oldSP34=original34.sp;g.openSkillProgress(0);v34.focusTreeNode('f_might');assert.equal(original34.sp,oldSP34);g.spendSkillPoint(0,'f_might');assert.equal(original34.sp,oldSP34-1);assert.equal(original34.tree.f_might,1);original34.portrait=5;g.saveGame(false);assert(g.validSnapshot(g.readAutosave()));assert.equal(g.readAutosave().party[0].portrait,5);g.closeModal();
g.startNewGame();const fighter34=g.state.party[0];fighter34.lv=14;fighter34.sp=5;fighter34.promo='Warlord';const cap34=v34.SKILL_TREES.Fighter.find(n=>n.id==='f_warlord');assert(v34.skillNodeLocked(fighter34,cap34));g.spendSkillPoint(0,'f_discipline');assert(!v34.skillNodeLocked(fighter34,cap34));g.spendSkillPoint(0,'f_warlord');assert(!v34.skillNodeLocked(fighter34,v34.SKILL_TREES.Fighter.find(n=>n.id==='f_warlord_deep')));
console.log('PASS: inspect without spending, explicit purchase, prerequisite chains and saved portrait preferences.');
g.startNewGame();const aux34=['Ranger','Warden','Duelist','Shaman'];g.state.party=aux34.map((role,i)=>g.createDraftHero({role,name:role,row:i===1?'front':'back',bonus:{str:0,dex:0,int:0,vit:0,spd:0}},i));g.state.party.forEach(h=>v34.initializeProgression(h,true));v34.prepareCampaign(g.state,'archive');assert(g.state.party.every(h=>h.lv===12&&Number.isFinite(h.hp)&&Number.isFinite(h.mp)&&h.equip.weapon));assert.equal(g.state.party[0].equip.weapon,'star_bow');assert(g.validSnapshot(g.state));assert(v34.spellcaster(g.state.party[3]));assert(g.state.party[3].spellPicks>=0);
console.log('PASS: newly created classes can begin the Archive campaign with valid gear, health, mana and spell choices.');
g.startNewGame();g.state.party[0]=g.createDraftHero({role:'Ranger',name:'Ranger',row:'back',bonus:{str:0,dex:0,int:0,vit:0,spd:0}},0);const r34=g.state.party[0];r34.maxMp=r34.mp=100;g.startBattle(['troll','goblin']);heroTurn(r34);g.cmdSkills();g.pickSkill('marked_shot');g.selectEnemyTarget(0);assert.equal(g.battle.enemies[0].markHits,2);heroTurn(g.state.party[1]);g.cmdAttack();g.selectEnemyTarget(0);assert.equal(g.battle.enemies[0].markHits,1);
g.startNewGame();const mage34=g.state.party[3];mage34.skills.push('borrowed_time');mage34.mp=100;g.state.party[0].mp=0;g.startBattle(['troll']);g.battle.turnQueue=[{side:'hero',id:mage34.id,name:mage34.name},{side:'enemy',id:0,name:'Troll'},{side:'hero',id:g.state.party[0].id,name:g.state.party[0].name}];g.battle.mode='main';g.cmdSkills();g.pickSkill('borrowed_time');assert.equal(g.state.party[0].mp,3);assert.equal(g.battle.turnQueue[1].side,'hero');assert.equal(g.battle.turnQueue.length,3);
console.log('PASS: marks are consumed on later damaging actions; Borrowed Time advances only unacted allies and restores mana.');
g.startNewGame();g.closeModal();vm.runInContext("heldExplorationKeys.add('a')",sand);g.startBattle(['troll','goblin']);heroTurn(g.state.party[0]);const guardHP34=g.battle.enemies[0].hp;press311('a');assert.equal(g.battle.mode,'main');press311('a',{repeat:true});assert.equal(g.battle.mode,'main');vm.runInContext('combatKeyQuietUntil=0',sand);press311('a');assert.equal(g.battle.mode,'main');keyListeners.keyup({key:'a'});press311('a');assert.equal(g.battle.mode,'main');vm.runInContext('combatKeyQuietUntil=0',sand);press311('a');assert.equal(g.battle.mode,'target_enemy');assert.equal(g.battle.enemies[0].hp,guardHP34);
console.log('PASS: encounter entry ignores held, repeated and burst exploration keys until release and quiet period; intentional later attack works.');

// v3.4.1: allocation guides, no-repeat name bag, weapon-dependent ATK and saved builds.
const v341=vm.runInContext('({DRAFT_GUIDE,RANDOM_NAMES,randomizePartyNames,randomizeDraftName,applyDraftSuggestion,suggestedDraftAllocation,draftStatBenefit,renderCharCreate,weaponScaling,weaponCreationAttackDelta,autoDamageEstimate,roleGearScore})',sand);
g.openCharCreate();const names341=new Set(g.draft.map(d=>d.name));assert(v341.RANDOM_NAMES.length>=150);assert.equal(new Set(v341.RANDOM_NAMES).size,v341.RANDOM_NAMES.length);
for(let i=0;i<25;i++){v341.randomizePartyNames();assert.equal(new Set(g.draft.map(d=>d.name)).size,4);for(const d of g.draft){assert(!names341.has(d.name));names341.add(d.name);}}
const retained341=g.draft.slice(1).map(d=>d.name);v341.randomizeDraftName(0);assert(!names341.has(g.draft[0].name));assert.deepEqual(JSON.parse(JSON.stringify(g.draft.slice(1).map(d=>d.name))),JSON.parse(JSON.stringify(retained341)));
for(const role of allClasses){const d=g.draft[0];d.role=role;d.rolledMax=9;d.pts=9;v341.applyDraftSuggestion(0);assert.equal(d.pts,0);assert.equal(Object.values(d.bonus).reduce((a,b)=>a+b,0),9);assert(v341.DRAFT_GUIDE[role].primary.every(k=>d.bonus[k]>0));const markup=elements.get('char-create-grid').innerHTML;assert(markup.includes('Apply suggestion'));assert(markup.includes('draft-priority-primary'));assert(markup.includes('row recommended'));assert(markup.includes('Attack scaling:'));}
console.log('PASS: 150+ unique names, no duplicate party names or repeats over 100 random draws, individual rename, and all eight class allocation guides.');
const build341=(role,weapon,mods={})=>{const h=g.createDraftHero({name:'Scaling',role,row:'back',bonus:{str:0,dex:0,int:0,vit:0,spd:0,...mods}},0);if(weapon)h.equip.weapon=weapon;return h;};
const attack341=h=>g.getHeroStats(h,false).atk;
for(const [role,weapon,attr,delta] of [['Fighter','steel_claymore','str',2],['Ranger','ash_bow','dex',2],['Rogue','twin_daggers','dex',2],['Duelist','silver_rapier','dex',1],['Duelist','silver_rapier','str',1],['Mage','ash_staff','int',2],['Fighter','runeblade','int',1]]){
 const basic=build341(role,weapon),boosted=build341(role,weapon,{[attr]:3});assert.equal(attack341(boosted)-attack341(basic),3*delta);
 assert(v341.draftStatBenefit(role,attr).includes('+'+delta+' ATK')||weapon==='runeblade');
}
const strength341=build341('Ranger','ash_bow',{str:4}),dex341=build341('Ranger','ash_bow',{dex:4});
assert.equal(attack341(dex341)-attack341(strength341),8);
const baseAtk341=attack341(dex341);dex341.equip.weapon='ash_bow__keen';assert.equal(attack341(dex341),baseAtk341+3);assert.equal(v341.weaponScaling('ash_bow__keen').dex,2);
dex341.equip.weapon='ash_bow';const swapped341=g.merchantGearDelta(dex341,'iron_broadsword');assert.equal(swapped341.find(d=>d.label==='ATK').value,-8);
const old341=JSON.parse(JSON.stringify(strength341));delete old341.creationMods;assert.equal(v341.weaponCreationAttackDelta(old341),0);
console.log('PASS: Strength, Dexterity, hybrid and Intelligence weapon scaling, rune inheritance, live merchant comparison, and stable legacy attack.');
function hit341(h){g.startNewGame();g.state.party[0]=h;g.closeModal();g.startBattle(['troll']);heroTurn(h);const e=g.battle.enemies[0],hp=e.hp;g.cmdAttack();g.selectEnemyTarget(0);return hp-e.hp;}
assert(hit341(dex341)>hit341(strength341));
g.startNewGame();g.state.party[0]=dex341;g.saveGame(false);assert.deepEqual(JSON.parse(JSON.stringify(g.readAutosave().party[0].creationMods)),JSON.parse(JSON.stringify(dex341.creationMods)));assert(g.validSnapshot(g.readAutosave()));
console.log('PASS: Dexterity bow build deals more real combat damage than equivalent Strength build; creation modifiers persist in a valid autosave.');

// v3.5: presented intentions are side-effect-free and resolve using the same plan.
const v35=vm.runInContext('({GUARDIAN_PHASES,enemyPlan,bossStage,bossNextStage,bossExposedMultiplier,elementalCombo,applyElementalCombo,tacticalGuardFactor,parleyCost,offerParley,COMPANION_PROFILES,recruitHero,companionStatusHTML,roleGearScore,renderBattle,autoFightAllowed})',sand);
g.startNewGame();g.state.floor=2;g.startBattle(['skeleton','cultist','wraith']);
const [guard35,healer35,shade35]=g.battle.enemies;
shade35.hp=Math.floor(shade35.maxHp*.4);
assert.equal(v35.enemyPlan(guard35).kind,'guard');assert.equal(v35.enemyPlan(guard35).uid,healer35.uid);
assert.equal(v35.enemyPlan(healer35).kind,'heal');assert.equal(v35.enemyPlan(healer35).uid,shade35.uid);
const snapshot35=JSON.stringify(g.battle.enemies);for(let k=0;k<5;k++)v35.renderBattle();assert.equal(JSON.stringify(g.battle.enemies),snapshot35);assert(elements.get('enemy-stage').innerHTML.includes('Heal '+shade35.name));
enemyTurn(guard35);g.runEnemyTurn(guard35.uid);assert(guard35.guarding);assert.equal(guard35.protecting,healer35.uid);
const shadeHP35=shade35.hp;enemyTurn(healer35);g.runEnemyTurn(healer35.uid);assert(shade35.hp>shadeHP35);
healer35.effects.silence=2;assert.notEqual(v35.enemyPlan(healer35).kind,'heal');
console.log('PASS: enemy intention previews are pure; coordinated protection, healing and silence resolve according to the shown plan.');
for(const id of Object.keys(v35.GUARDIAN_PHASES)){
 g.startNewGame();g.startBattle([id],true);const e=g.battle.enemies[0];
 assert.equal(v35.bossStage(e),1);assert.equal(v35.enemyPlan(e).kind,'stance');assert(!v35.autoFightAllowed());
 e.hp=Math.floor(e.maxHp*.69);assert.equal(v35.bossNextStage(e),2);enemyTurn(e);g.runEnemyTurn(0);assert.equal(v35.bossStage(e),2);assert(e.charging);assert(g.battle.enemies.filter(a=>a.summoned).length===1);assert(elements.get('enemy-stage').innerHTML.includes('Phase 2/3'));
 // An interrupt cancels the charge and leaves the encounter in phase 2.
 e.stun=1;const before=g.state.party.map(h=>h.hp);enemyTurn(e);g.runEnemyTurn(0);assert.deepEqual(g.state.party.map(h=>h.hp),before);assert(!e.charging);
 e.hp=Math.floor(e.maxHp*.34);assert.equal(v35.bossNextStage(e),3);enemyTurn(e);g.runEnemyTurn(0);assert.equal(v35.bossStage(e),3);assert.equal(v35.bossExposedMultiplier(e),1.15);assert.equal(g.battle.enemies.filter(a=>a.summoned).length,1);assert(!e.guarding&&!e.magicWard);assert(elements.get('enemy-stage').innerHTML.includes('Phase 3/3'));
}
console.log('PASS: all ten guardian encounters enter defensive, reinforcement/charge, and exposed last-stand phases; no duplicate summons; interrupts cancel damage.');
g.startNewGame();g.startBattle(['troll','goblin']);const mage35=g.state.party[3],troll35=g.battle.enemies[0];mage35.mp=100;mage35.skills.push('lightning_arc','frostbolt');
troll35.effects.frozen=2;troll35.stun=1;const queue35=[{side:'hero',id:mage35.id,name:mage35.name},{side:'enemy',id:0,name:troll35.name},{side:'enemy',id:1,name:g.battle.enemies[1].name}];
g.battle.turnQueue=queue35;g.battle.mode='main';g.battle.turnPrepared=true;g.cmdSkills();g.pickSkill('lightning_arc');if(g.battle.mode==='target_enemy')g.selectEnemyTarget(0);
assert.equal(troll35.effects.frozen,0);assert.equal(g.battle.turnQueue.at(-1).id,0);assert(elements.get('battle-log').textContent.includes('STORM FRACTURE'));
troll35.effects.burn=2;heroTurn(mage35);g.cmdSkills();g.pickSkill('frostbolt');if(g.battle.mode==='target_enemy')g.selectEnemyTarget(0);assert.equal(troll35.effects.burn,0);assert(elements.get('battle-log').textContent.includes('THERMAL SHOCK'));
console.log('PASS: real elemental damage consumes frost/burn, produces named combos, and delays a still-pending enemy turn.');
g.startNewGame();g.startBattle(['goblin','goblin'],false,null,null,true);heroTurn(g.state.party[0]);const tribute35=v35.parleyCost(),gold35=g.state.gold,xp35=g.state.party.map(h=>h.xp);assert(tribute35>0);assert(v35.offerParley());assert.equal(g.state.gold,gold35-tribute35);assert.deepEqual(g.state.party.map(h=>h.xp),xp35);assert(!g.battle);
g.startNewGame();g.startBattle(['goblin'],false,'event',null,true);heroTurn(g.state.party[0]);assert.equal(v35.parleyCost(),0);assert(!v35.offerParley());
console.log('PASS: noncombat goblin tribute consumes gold, grants no XP or loot, and is unavailable in authored encounters.');
g.startNewGame();g.startBattle(['wraith']);const h35=g.state.party[0],foe35=g.battle.enemies[0];h35.maxHp=h35.hp=2000;h35.equip.accessory='bastion_talisman';const hitA35=g.enemyDamage(foe35,h35,true);const hitB35=g.enemyDamage(foe35,h35,true);assert(hitA35<hitB35);
h35.equip.accessory='stillwater_charm';h35.mp=0;heroTurn(h35);g.cmdDefend();assert.equal(h35.mp,7);h35.mp=0;heroTurn(h35);g.cmdDefend();assert.equal(h35.mp,3);
h35.equip.weapon='breaker_rapier';foe35.guarding=true;assert.equal(v35.tacticalGuardFactor(foe35,h35,false),.85);assert.equal(v35.tacticalGuardFactor(foe35,h35,true),.65);
console.log('PASS: tactical items apply first-hit magic mitigation, once-per-battle mana recovery, and guard-breaking physical attacks.');
g.startNewGame();g.state.floor=2;g.state.gold=10000;g.openTownHub('roster');
for(const id of ['recruit_syl','recruit_rhea','recruit_tavin','recruit_iona']){assert(v35.recruitHero(id));g.closeModal();const h=g.state.town.reserve.find(h=>h.id===id);assert(h.skills.includes(v35.COMPANION_PROFILES[id].skill));assert(v35.companionStatusHTML().includes(v35.COMPANION_PROFILES[id].title));}
assert.equal(g.state.party.length,4);assert.equal(g.state.town.reserve.length,4);g.saveGame(false);assert(g.validSnapshot(g.readAutosave()));assert(g.readAutosave().town.reserve.some(h=>h.id==='recruit_iona'));
console.log('PASS: four new depth-gated companions, eight biographies, signature training, four active slots and persisted reserves.');
g.startNewGame();g.startBattle(['crypt_warden'],true);const seal35=g.battle.enemies[0],hit35=vm.runInContext('applyEnemyHit',sand);
hit35(seal35,seal35.maxHp*3);assert.equal(seal35.hp,Math.floor(seal35.maxHp*.70));assert.equal(v35.bossStage(seal35),2);assert(seal35.pendingPhaseCharge);assert.equal(g.battle.enemies.filter(e=>e.summoned).length,1);
hit35(seal35,seal35.maxHp*3);assert.equal(seal35.hp,Math.floor(seal35.maxHp*.35));assert.equal(v35.bossStage(seal35),3);assert.equal(g.battle.enemies.filter(e=>e.summoned).length,1);
hit35(seal35,seal35.maxHp*3);assert.equal(seal35.hp,0);
console.log('PASS: lethal-sized hits cannot skip guardian phases, while subsequent strikes can break the next seal and defeat the guardian.');

// v3.5.1: premium gold-only permanent masterwork charms, static save IDs and complete spell catalogue.
const v351=vm.runInContext('({CHARMS,charmFee,charmGear,charmOptions,spellbookTomes,spellbookSpecializations,spellbookTreeMagic,hasSpellbook,observeExploration,explorationKnown,explorationAt})',sand);
g.startNewGame();g.state.gold=10000;const h351=g.state.party[0],original351=h351.equip.weapon,oldAtk351=g.getHeroStats(h351).atk,fee351=v351.charmFee(g.items[original351]),dust351=itemQty('rune_dust');
assert(!v351.charmGear('0',original351,'keen'));g.openTownHub('forge');assert(elements.get('town-body').innerHTML.includes('Permanent masterwork charms'));
confirmAnswer=false;assert(!v351.charmGear('0',original351,'keen'));assert.equal(g.state.gold,10000);confirmAnswer=true;
assert(v351.charmGear('0',original351,'keen'));assert.equal(h351.equip.weapon,original351+'__charm_keen');assert.equal(g.getHeroStats(h351).atk,oldAtk351+5);assert.equal(g.state.gold,10000-fee351);assert.equal(itemQty('rune_dust'),dust351);assert.equal(g.damageType(h351,null),'slash');
assert(!v351.charmGear('0',h351.equip.weapon,'keen'));assert(!v351.charmGear('0',original351,'keen'));assert(!v22.enchantGear('0',h351.equip.weapon,'keen'));
g.addItemToInventory('oath_cuirass',2);const feeArmor351=v351.charmFee(g.items.oath_cuirass);g.state.gold=feeArmor351-1;assert(!v351.charmGear('pack','oath_cuirass','fortify'));assert.equal(itemQty('oath_cuirass'),2);
g.state.gold=10000;assert(v351.charmGear('pack','oath_cuirass','fortify'));assert.equal(itemQty('oath_cuirass'),1);assert.equal(itemQty('oath_cuirass__charm_fortify'),1);assert.equal(g.items.oath_cuirass__charm_fortify.def,g.items.oath_cuirass.def+5);assert.equal(g.items.oath_cuirass__charm_fortify.set,'oath');
g.addItemToInventory('ash_bow__keen');assert(!v351.charmGear('pack','ash_bow__keen','focus'));assert(v351.charmGear('pack','ash_bow__keen','keen'));assert.equal(g.items.ash_bow__charm_keen.atk,g.items.ash_bow.atk+5);assert.equal(v341.weaponScaling('ash_bow__charm_keen').dex,2);assert.equal(itemQty('ash_bow__keen'),0);
g.saveNamedGame('Masterwork test');const saved351=g.readNamedSaves().find(s=>s.name==='Masterwork test');g.startNewGame();assert(g.restoreNamedGame(saved351.id));assert.equal(g.state.party[0].equip.weapon,original351+'__charm_keen');assert.equal(itemQty('oath_cuirass__charm_fortify'),1);assert(g.validSnapshot(g.readAutosave()));g.closeModal();
console.log('PASS: permanent gold-only charms on equipped and packed gear, exact cost, cancel, insufficient funds, no stacking, rune upgrade, original set/scaling and saved gear.');

g.startNewGame();const mage351=g.state.party[3];g.openSpellbook(3);let html351=elements.get('modal-body').innerHTML;
assert(html351.includes('data-spell="frostbolt" class="spell-catalog-card spell-known'));assert(html351.includes('data-spell="meteor" class="spell-catalog-card spell-unlearned'));assert(html351.includes('Locked · Level 11'));assert(html351.includes('Quest locked · Repair the eclipse seal'));assert(html351.includes('Tome of Stormbrand'));assert(html351.includes('Archmage'));assert(html351.includes('Unlearned · No spell choices'));assert(!html351.includes("learnSpell(3,'meteor')"));
mage351.lv=3;mage351.spellPicks=1;g.openSpellbook(3);assert(elements.get('modal-body').innerHTML.includes("learnSpell(3,'lightning_arc')"));assert(g.learnSpell(3,'lightning_arc'));assert(elements.get('modal-body').innerHTML.includes('data-spell="lightning_arc" class="spell-catalog-card spell-known'));assert.equal(mage351.spellPicks,0);
g.openSpellbook(1);assert(elements.get('modal-body').innerHTML.includes('Tome of Shadow Recall'));assert(elements.get('modal-body').innerHTML.includes('Locked · Level 4'));assert(!g.state.party[1].skills.includes('shadow_recall'));g.closeModal();
console.log('PASS: full class spell catalogue including known, unlearned, level and quest locks, tomes, specializations, and legitimate learning only.');

g.startNewGame();Object.assign(g.state,{floor:3,x:2,y:2,dir:2});g.state.party[1].hp=0;const trap351=v351.explorationAt(3,2,3);v351.observeExploration();assert(!v351.explorationKnown(trap351));g.state.party[1]=g.createDraftHero({role:'Ranger',name:'Scout',row:'back',bonus:{str:0,dex:0,int:0,vit:0,spd:0}},1);v351.observeExploration();assert(v351.explorationKnown(trap351));g.interact();assert(elements.get('modal-body').innerHTML.includes('Disarm the trap'));g.closeModal();
g.startNewGame();Object.assign(g.state,{floor:3,x:2,y:1,dir:2});g.state.party[1].hp=0;g.state.party[0].equip.accessory='truth_lantern';v351.observeExploration();assert(v351.explorationKnown(trap351));
console.log('PASS: conscious Ranger detects and can disarm traps; no passive detection without scout; Lantern of Truth detects at two tiles.');

// v3.6 living stories: verify authored coordinates, actual interactions and save-state branches.
const v36=vm.runInContext('({STORY_LIST,STORY_BY_ID,storySites,storyReserved,storyEntry,storyAt,storyBegin,storyInvestigate,openStoryDetail,storyResolve,storyOutcome,storyChoiceUnlocked,storyStanding,storyReaction,storyEpilogue,openStoryJournal,normalizeStory,templeBlessCost,innCost,recruitHero,swapCompanion,BASE_DUNGEON_GRIDS})',sand);
g.startNewGame();
const pos36=new Set();
for(const campaign of ['sanctum','archive'])for(const a of v36.STORY_LIST){
  const sites=v36.storySites(a,{...g.state,campaign});
  for(const p of sites){const k=[p.f,p.x,p.y].join(':');assert(!pos36.has(k),k);pos36.add(k);assert.equal(v36.BASE_DUNGEON_GRIDS[p.f][p.y][p.x],0,a.id+' '+k);assert(reachable(p.f).has(p.x+','+p.y),a.id+' unreachable '+k);assert(v36.storyReserved(p.f,p.x,p.y));assert(!g.livingTile(p.f,p.x,p.y));}
  for(const c of a.choices)if(c.loot)assert(g.items[c.loot],a.id+' invalid loot '+c.loot);
}
assert.equal(pos36.size,44);console.log('PASS: 44 distinct reachable floor sites across both campaigns and valid authored rewards.');
function begin36(id){g.closeModal();g.openTownHub('quests');assert(v36.openStoryJournal());assert(v36.openStoryDetail(id));assert(v36.storyBegin(id));}
function field36(id,index){g.closeModal();g.descendFromTown();const p=v36.storySites(v36.STORY_BY_ID[id])[index];Object.assign(g.state,{floor:p.f,x:p.x,y:p.y});g.state.quests.deepest=Math.max(g.state.quests.deepest||0,p.f);g.interact();assert.equal(elements.get('modal-title').textContent,v36.STORY_BY_ID[id].title);assert(v36.storyInvestigate(id));assert(!v36.storyInvestigate(id));}
function ready36(id){g.closeModal();g.openTownHub('quests');assert(v36.openStoryDetail(id));}
function finish36(id,choice){ready36(id);assert(v36.storyResolve(id,choice));g.closeModal();}
assert(!v36.storyBegin('watch'));begin36('watch');assert(!v36.storyInvestigate('watch'));field36('watch',0);const experience36=g.state.party.map(h=>h.xp);field36('watch',1);assert.deepEqual(g.state.party.map(h=>h.xp),experience36);
g.closeModal();g.saveNamedGame('Living story fork');const fork36=g.readNamedSaves().find(x=>x.name==='Living story fork');ready36('watch');const gold36=g.state.gold;confirmAnswer=false;assert(!v36.storyResolve('watch','publish'));assert.equal(g.state.gold,gold36);confirmAnswer=true;assert(v36.storyResolve('watch','publish'));assert.equal(g.state.gold,gold36+40);assert(!v36.storyResolve('watch','publish'));assert.equal(v36.storyStanding().guild,2);assert(v36.storyReaction({kind:'rivals'}).includes('watch was cleared'));assert(v36.storyChoiceUnlocked(v36.STORY_BY_ID.flame.choices.find(c=>c.id==='relief')));g.closeModal();
begin36('flame');field36('flame',0);field36('flame',1);finish36('flame','relief');assert(v36.storyChoiceUnlocked(v36.STORY_BY_ID.roll.choices.find(c=>c.id==='assembly')));
begin36('roll');field36('roll',0);field36('roll',1);finish36('roll','assembly');assert(v36.storyEpilogue().includes('3 living stories'));assert(v36.templeBlessCost()<50);
g.saveNamedGame('Living stories completed');const complete36=g.readNamedSaves().find(x=>x.name==='Living stories completed');assert(g.restoreNamedGame(fork36.id));assert.equal(v36.storyEntry('watch').stage,2);finish36('watch','sell');assert.equal(v36.storyStanding().guild,-1);assert(!v36.storyChoiceUnlocked(v36.STORY_BY_ID.flame.choices.find(c=>c.id==='relief')));
begin36('flame');field36('flame',0);field36('flame',1);ready36('flame');const before36=g.state.gold;assert(!v36.storyResolve('flame','relief'));assert.equal(g.state.gold,before36);assert(v36.storyResolve('flame','auction'));g.closeModal();assert(g.restoreNamedGame(complete36.id));assert.equal(v36.storyOutcome('roll').id,'assembly');assert.equal(v36.storyOutcome('watch').id,'publish');g.closeModal();
console.log('PASS: actual investigations, no exploration XP, immutable choices, cancellation, conditional cooperative outcomes, faction prices/reactions, epilogue and named-save isolation.');
g.startNewGame();g.state.floor=2;g.state.gold=10000;g.state.living.resolved['fixed:prisoner']='Keeper freed';g.openTownHub('roster');
for(const a of v36.STORY_LIST.filter(a=>a.companion)){
  g.closeModal();g.openTownHub('roster');assert(v36.recruitHero(a.companion),a.id);g.closeModal();begin36(a.id);let p=v36.storySites(a)[0];assert(!v36.storyAt(p.f,p.x,p.y));g.closeModal();g.openTownHub('roster');assert(v36.swapCompanion(g.state.town.reserve.findIndex(h=>h.id===a.companion),0));const h=g.state.party[0],hp=h.hp;h.hp=0;assert(!v36.storyAt(p.f,p.x,p.y));h.hp=hp;assert(v36.storyAt(p.f,p.x,p.y));field36(a.id,0);field36(a.id,1);finish36(a.id,a.choices[0].id);assert.equal(v36.storyEntry(a.id).stage,3);
}
assert.equal(g.state.party.length,4);assert.equal(v36.STORY_LIST.filter(a=>a.companion&&v36.storyOutcome(a.id)).length,8);
const legacy36=g.snapshotGame();delete legacy36.story;v36.normalizeStory(legacy36);assert.equal(Object.keys(legacy36.story.entries).length,0);legacy36.story={entries:{watch:{stage:3,outcome:'invalid'},bren:{stage:99},flame:{stage:1}}};v36.normalizeStory(legacy36);assert.equal(Object.keys(legacy36.story.entries).join(','),'flame');
console.log('PASS: all eight companion branches, reserve and unconscious restrictions, active party intact, and optional-field legacy/malformed migration.');
assert(g.startNewGame('archive'));begin36('watch');field36('watch',0);assert.equal(g.state.floor,6);field36('watch',1);assert.equal(g.state.floor,7);finish36('watch','publish');assert.equal(v36.storyOutcome('watch').id,'publish');console.log('PASS: standalone Archive investigation spans accessible Levels 7–8.');

// v3.7: real three-symbol locks, unique workshop materials, optional walls and service economy.
const v37=vm.runInContext('({VAULT_DEFS,vaultPress,vaultReset,vaultSubmit,vaultRecord,HERITAGE_RECIPES,craftHeritage,heritageRecipeReady,depthSupplyRemaining,depthSupplyStock,buyVaultRumor,normalizeV37Town,brewItem,DEPTH_SUPPLIES,autoFightAllowed,BASE_DUNGEON_GRIDS,explorationDone,storyReserved,explorationReward,salvageGear,finishExplorationTrial})',sand);
g.startNewGame();
const originals37=JSON.stringify(v37.BASE_DUNGEON_GRIDS);
const fragments37=itemQty('heritage_fragment');
for(const d of v37.VAULT_DEFS){
 const id='vault37_'+d.id,seal=site(id),clue=site(id+'_clue'),cache=site(id+'_cache');
 for(const p of [seal,clue,cache])assert(!v37.storyReserved(p.f,p.x,p.y),p.id+' overlaps story');
 assert(reachable(d.f).has(d.entry.join(',')));assert(reachable(d.f).has(d.clue.join(',')));
 assert(!ex.active(cache));for(const [x,y] of d.walls)assert.equal(g.floors[d.f].grid[y][x],1);
 enterSite(id);assert(!v37.vaultPress(id,0));assert(!v37.vaultSubmit(id));assert(!ex.choose(id,'0'));g.closeModal();
 enterSite(id+'_clue');assert(elements.get('modal-body').innerHTML.includes('Record inscription'));assert(elements.get('modal-body').innerHTML.includes("chooseExploration('"+id+"_clue','read')"));assert(ex.choose(id+'_clue','read'));g.closeModal();enterSite(id);
 assert(elements.get('modal-body').innerHTML.includes('Release seal'));
 assert(v37.vaultPress(id,d.order[0]));assert(!v37.vaultPress(id,d.order[0]));assert(v37.vaultReset(id));
 for(const i of [...d.order].reverse())assert(v37.vaultPress(id,i));
 const manaBefore=g.state.party.reduce((n,h)=>n+h.mp,0);assert(!v37.vaultSubmit(id));assert.equal(v37.vaultRecord(seal).sequence.length,0);assert(g.state.party.reduce((n,h)=>n+h.mp,0)<=manaBefore);assert(!v37.explorationDone(id));
 for(const i of d.order)assert(v37.vaultPress(id,i));
 assert(v37.vaultSubmit(id));g.closeModal();assert(v37.explorationDone(id));assert(!v37.vaultSubmit(id));assert(ex.active(cache));
 for(const [x,y] of d.walls)assert.equal(g.floors[d.f].grid[y][x],0);
 assert(reachable(d.f).has(d.cache.join(',')));assert(reachable(d.f).has(g.floors[d.f].exit.x+','+g.floors[d.f].exit.y));
 enterSite(id+'_cache');const before=itemQty('heritage_fragment');
 if(cache.kind==='trial'){assert(ex.choose(cache.id,'fight'));assert.equal(g.battle.enemies.length,2);assert(!v37.autoFightAllowed());assert(!g.battle.guardianFloor);g.battle.enemies.forEach(e=>e.hp=0);g.endBattle(true);assert(!g.state.defeatedGuardians[d.f]);assert.equal(v37.finishExplorationTrial(cache.id),'');}
 else assert(ex.choose(cache.id,'open'));
 g.closeModal();assert.equal(itemQty('heritage_fragment'),before+1);assert(!ex.active(cache));assert(!ex.choose(cache.id,'open'));
 g.renderDungeon(100);
}
assert.equal(itemQty('heritage_fragment'),fragments37+8);assert.equal(JSON.stringify(v37.BASE_DUNGEON_GRIDS),originals37);
assert(g.saveNamedGame('Eight vaults cleared'));const vaultSave=g.readNamedSaves().find(s=>s.name==='Eight vaults cleared');g.startNewGame();assert.equal(itemQty('heritage_fragment'),0);for(const d of v37.VAULT_DEFS)for(const [x,y] of d.walls)assert.equal(g.floors[d.f].grid[y][x],1);assert(g.restoreNamedGame(vaultSave.id));for(const d of v37.VAULT_DEFS)for(const [x,y] of d.walls)assert.equal(g.floors[d.f].grid[y][x],0);g.closeModal();
console.log('PASS: eight reachable inscriptions, three-symbol seals, wrong-order mana penalty, no generic puzzle bypass, seven two-tile vaults plus one recess, manual special guardians, finite caches, original grids and save-local openings.');
g.state.gold=10000;g.addItemToInventory('rune_dust',30);g.openTownHub('forge');assert(elements.get('town-body').innerHTML.includes('Heritage workshop'));
for(const r of v37.HERITAGE_RECIPES.slice(0,5)){const gold=g.state.gold,fragments=itemQty('heritage_fragment'),dust=itemQty('rune_dust');assert(v37.heritageRecipeReady(r));confirmAnswer=false;assert(!v37.craftHeritage(r.id));assert.equal(g.state.gold,gold);confirmAnswer=true;assert(v37.craftHeritage(r.id));assert.equal(g.state.gold,gold-r.gold);assert.equal(itemQty('heritage_fragment'),fragments-r.fragments);assert.equal(itemQty('rune_dust'),dust-r.dust);assert.equal(itemQty(r.id),1);assert(!v37.craftHeritage(r.id));assert(!v37.salvageGear(r.id));}
assert.equal(itemQty('heritage_fragment'),1);assert(!v37.heritageRecipeReady(v37.HERITAGE_RECIPES[5]));assert(!v37.craftHeritage('windrunner_band'));g.saveNamedGame('Heritage gear');const craftSave=g.readNamedSaves().find(s=>s.name==='Heritage gear');g.startNewGame();assert(g.restoreNamedGame(craftSave.id));g.closeModal();assert.equal(itemQty('memory_focus'),1);assert(!v37.craftHeritage('memory_focus'));
console.log('PASS: five forged heritage designs, exact charges, cancellation, sixth unavailable without a different allocation, protected salvage and persisted gear.');
g.startNewGame();g.state.gold=10000;g.openTownHub('merchant');assert.equal(v37.depthSupplyRemaining('scroll_return'),2);assert.equal(v37.depthSupplyRemaining('scroll_frost'),0);assert(!v37.depthSupplyStock().includes('scroll_frost'));const startGold37=g.state.gold;g.townBuy('scroll_return',1);assert.equal(g.state.gold,startGold37);g.townBuy('scroll_return',120);g.townBuy('scroll_return',120);assert.equal(itemQty('scroll_return'),2);assert.equal(v37.depthSupplyRemaining('scroll_return'),0);g.townBuy('scroll_return',120);assert.equal(itemQty('scroll_return'),2);g.state.floor=2;assert.equal(v37.depthSupplyRemaining('scroll_return'),2);assert.equal(v37.depthSupplyRemaining('scroll_frost'),1);g.openTownHub('merchant');g.townBuy('scroll_frost',125);assert.equal(v37.depthSupplyRemaining('scroll_frost'),0);
g.saveNamedGame('Premium stock');const stockSave=g.readNamedSaves().find(s=>s.name==='Premium stock');g.startNewGame();assert.equal(v37.depthSupplyRemaining('scroll_return'),2);assert(g.restoreNamedGame(stockSave.id));assert.equal(v37.depthSupplyRemaining('scroll_return'),2);assert.equal(v37.depthSupplyRemaining('scroll_frost'),0);g.closeModal();
g.openTownHub('inn');const rumorGold=g.state.gold;assert(v37.buyVaultRumor('vault37_tide'));assert.equal(g.state.gold,rumorGold-15);assert(!v37.buyVaultRumor('vault37_tide'));assert(!g.state.exploration.seen.vault37_tide);assert(!g.state.exploration.done.vault37_tide_clue);assert(!v37.buyVaultRumor('vault37_prism'));
g.openTownHub('alchemy');g.addItemToInventory('rune_dust',6);const batchGold=g.state.gold,batchDust=itemQty('rune_dust'),batchMana=itemQty('greater_mana');assert(!v37.brewItem('greater_mana',0));assert(!v37.brewItem('greater_mana',99));assert(v37.brewItem('greater_mana',3));assert.equal(g.state.gold,batchGold-90);assert.equal(itemQty('rune_dust'),batchDust-6);assert.equal(itemQty('greater_mana'),batchMana+3);
const old37=g.snapshotGame();delete old37.town.supplies;delete old37.town.research;v37.normalizeV37Town(old37);assert.equal(Object.keys(old37.town.supplies).length,0);assert.equal(Object.keys(old37.town.research).length,0);
console.log('PASS: finite depth-sensitive supply stock, wrong price rejection, save isolation, optional paid research without revealing fog, batch alchemy and legacy migration.');
assert(g.restoreNamedGame(vaultSave.id));g.closeModal();g.state.gold=10000;g.addItemToInventory('rune_dust',10);g.openTownHub('forge');assert(v37.craftHeritage('windrunner_band'));assert.equal(itemQty('windrunner_band'),1);assert.equal(itemQty('heritage_fragment'),6);console.log('PASS: alternate saved branch can craft the sixth workshop design using the same finite material budget.');

// v3.7.2 — ordinary payout, price integrity and one-time advanced study.
const econ372=vm.runInContext('({enemyGoldPayout,ROAMING_GOLD_RATE,innCost,townPurchasePrice,townSalePrice,charmFee,advancedLessonChoices,advancedLessonFee,buyAdvancedLesson,buyAcademyScroll,depthSupplyRemaining})',sand);
g.startNewGame();const gold372=g.state.gold;g.state.floor=4;g.startBattle(['hollow_drake','hollow_drake'],false,null,null,true);const full372=g.battle.enemies.reduce((n,e)=>n+e.gold,0);const earned372=g.battle.enemies.reduce((n,e)=>n+econ372.enemyGoldPayout(e,1,true),0);g.battle.enemies.forEach(e=>e.hp=0);g.endBattle(true);assert.equal(g.state.gold,gold372+earned372);assert(earned372<full372*.60);g.closeModal();
assert.equal(econ372.enemyGoldPayout({id:'malakor',gold:1000},1,false),1000);assert.equal(econ372.enemyGoldPayout({gold:100,summoned:true},1,true),0);assert.equal(econ372.enemyGoldPayout({gold:100,resolution:'fled'},1,true),0);
g.startNewGame();const earlyInn372=econ372.innCost();g.state.party.forEach(h=>h.lv=12);g.state.floor=4;assert(econ372.innCost()>earlyInn372*3);
g.state.gold=10000;g.openTownHub('merchant');g.addItemToInventory('steel_claymore');const sale372=g.state.gold;g.townSell('steel_claymore',55);assert.equal(g.state.gold,sale372);g.townSell('steel_claymore',33);assert.equal(g.state.gold,sale372+33);assert(econ372.townPurchasePrice('starfall_staff')>g.items.starfall_staff.price);
g.state.floor=5;g.openTownHub('merchant');g.townBuy('starfall_staff',g.items.starfall_staff.price);assert.equal(itemQty('starfall_staff'),0);g.townBuy('starfall_staff',econ372.townPurchasePrice('starfall_staff'));assert.equal(itemQty('starfall_staff'),1);assert(econ372.charmFee(g.items.starfall_staff)>350+2*g.items.starfall_staff.price);
g.startNewGame();g.state.gold=12345;g.openTownHub('academy');assert(econ372.buyAcademyScroll('scroll_return'));assert(econ372.buyAcademyScroll('scroll_return'));assert(!econ372.buyAcademyScroll('scroll_return'));g.openTownHub('merchant');assert.equal(econ372.depthSupplyRemaining('scroll_return'),0);
g.openTownHub('academy');const a372=g.state.party.findIndex(h=>h.role==='Mage'),h372=g.state.party[a372];h372.lv=8;h372.spellPicks=1;const choices372=econ372.advancedLessonChoices(h372);assert(choices372.length>0);assert(!econ372.buyAdvancedLesson(a372,choices372[0]));h372.spellPicks=0;const fee372=econ372.advancedLessonFee(h372),before372=g.state.gold;confirmAnswer=false;assert(!econ372.buyAdvancedLesson(a372,choices372[0]));confirmAnswer=true;assert(econ372.buyAdvancedLesson(a372,choices372[0]));assert.equal(g.state.gold,before372-fee372);assert(h372.skills.includes(choices372[0]));assert.equal(h372.spellPicks,0);assert(!econ372.buyAdvancedLesson(a372,choices372[1]));g.saveNamedGame('Economy 372');const save372=g.readNamedSaves().find(s=>s.name==='Economy 372');g.startNewGame();assert(g.restoreNamedGame(save372.id));assert.equal(g.state.gold,before372-fee372);assert(g.state.party[a372].academyTrained);assert.equal(econ372.advancedLessonChoices(g.state.party[a372]).length,0);
console.log('PASS: depth-specific ordinary gold, unchanged guardian payout, no reinforcement coins, progressive recovery, exact 30% resale, premium gear and charms, shared Academy stock and one permanent paid lesson with save round trip.');

// v3.8: eight floor-specific presentation profiles, fallback art, intro and audio scene policy.
const av38=vm.runInContext('({dungeonRegion,dungeonWallArt,contactAtlasPosition,contactArtwork,contactVisualKind,ambienceScene38,FOLEY38,AMBIENCE_PROFILES,visualRandom38,BASE_DUNGEON_GRIDS,MONSTERS})',sand);
g.startNewGame();g.descendFromTown();for(let f=0;f<8;f++){g.state.floor=f;const zones=new Set();for(const [x,y] of [[2,2],[12,2],[2,12],[12,12]]){zones.add(av38.dungeonRegion(f,x,y).name);assert(av38.dungeonWallArt(f,x,y,0,1));}assert(zones.size>=4);v312.updateHUD();assert(elements.get('crypt-room-title').textContent);g.renderDungeon(12);const scene=av38.ambienceScene38();assert(scene&&scene.freq>0&&scene.level>0);assert(av38.FOLEY38[f].step[0]>0);}
for(const kind of ['merchant','patrol','spirit','aid','stranger','envoy','prisoner','scout','rivals']){assert(av38.contactAtlasPosition(kind));assert(av38.contactArtwork(kind).includes('background-position'));}assert.equal(av38.contactArtwork('cache'),'');assert.equal(av38.contactVisualKind({id:'cartographer',kind:'aid'}),'scout');
g.state.floor=5;g.startBattle(['malakor'],true,null,5);assert(elements.get('guardian-intro').textContent.includes('Arch-Lich Malakor'));assert.equal(elements.get('enemy-stage').style['--guardian-color'],av38.MONSTERS.malakor.color);assert(av38.ambienceScene38().key.includes('guardian'));g.battle.enemies.forEach(e=>e.hp=0);g.endBattle(true);g.closeModal();
g.startNewGame();g.openTownHub('forge');assert(av38.ambienceScene38().key.includes('town:forge'));v23.setPresentation('ambience',false);assert.equal(av38.ambienceScene38(),null);v23.setPresentation('ambience',true);g.closeModal();g.descendFromTown();assert(av38.ambienceScene38());
console.log('PASS: all eight regional wall and floor fallback renderers, nine contact art mappings, all scene audio profiles, guardian introduction, town ambience and disabled ambience.');


// v3.8.1 — single-target scrolls follow the attack and skill selection rules.
g.startNewGame();g.descendFromTown();g.addItemToInventory('scroll_flame',3);
g.startBattle(['slime','goblin','troll']);heroTurn(g.state.party[0]);
g.battle.enemies[0].hp=0;
const survivor381=g.battle.enemies[1],other381=g.battle.enemies[2];
survivor381.hp=survivor381.maxHp=200;other381.hp=other381.maxHp=200;
const mp381=g.currentHero().mp;
g.cmdItems();g.useBattleItem('scroll_flame');assert.equal(g.battle.mode,'item_target');assert.equal(itemQty('scroll_flame'),3);
const stage381=elements.get('enemy-stage');
assert(stage381.innerHTML.includes('onclick="selectEnemyTarget(0)"'));assert(stage381.innerHTML.includes('onclick="selectEnemyTarget(1)"'));assert(!stage381.innerHTML.includes(' disabled'));
assert(stage381.innerHTML.includes('[1] '+survivor381.name));assert(!stage381.innerHTML.includes('[3]'));
g.cmdItems();assert(!stage381.innerHTML.includes('onclick="selectEnemyTarget'));assert.equal(itemQty('scroll_flame'),3);
g.useBattleItem('scroll_flame');g.selectEnemyTarget(99);assert.equal(itemQty('scroll_flame'),3);
// Invoke the actual card handler emitted by renderBattle; compact index 0 targets UID 1.
vm.runInContext(stage381.innerHTML.match(/onclick="(selectEnemyTarget\(0\))"/)[1],sand);
assert(survivor381.hp<200);assert.equal(other381.hp,200);assert.equal(g.currentHero().mp,mp381);assert.equal(itemQty('scroll_flame'),2);
g.selectEnemyTarget(0);assert.equal(itemQty('scroll_flame'),2);assert.equal(g.battle.mode,'resolving');
heroTurn(g.state.party[0]);g.cmdItems();g.useBattleItem('scroll_flame');vm.runInContext('combatKeyQuietUntil=0;combatBlockedKeys.clear()',sand);press311('2');assert(other381.hp<200);assert.equal(itemQty('scroll_flame'),1);
heroTurn(g.state.party[0]);survivor381.hp=0;const hp381=other381.hp;
g.cmdItems();g.useBattleItem('scroll_flame');assert(other381.hp<hp381);assert.equal(itemQty('scroll_flame'),0);assert.equal(g.battle.mode,'resolving');
assert(!stage381.innerHTML.includes('onclick="selectEnemyTarget'));g.applyBattleItem(0);assert.equal(itemQty('scroll_flame'),0);
g.startNewGame();g.descendFromTown();g.addItemToInventory('scroll_flame');g.startBattle(['vault_colossus'],true);heroTurn(g.state.party[0]);const boss381=g.battle.enemies[0],bossHp381=boss381.hp;g.cmdItems();g.useBattleItem('scroll_flame');assert(boss381.hp<bossHp381);assert.equal(itemQty('scroll_flame'),0);assert.equal(g.battle.mode,'resolving');
console.log('PASS: scroll click handler, compact indices after a kill, key targeting, Back, invalid and duplicate targets, auto-cast on the last enemy and sole guardian, no MP cost.');
g.startNewGame();g.openTownHub('guild');assert(!html.includes('id="town-tab-roster"'));assert(!elements.get('town-body').innerHTML.includes('Manage reserve heroes'));g.openModal('party');assert(!elements.get('modal-body').innerHTML.includes('>Companions'));g.closeModal();
g.state.gold=10000;g.openTownHub('roster');assert(v22.recruitHero('recruit_bren'));g.closeModal();assert(g.saveNamedGame('Hidden companion roster'));const reserve381=g.readNamedSaves().find(s=>s.name==='Hidden companion roster');g.startNewGame();assert(g.restoreNamedGame(reserve381.id));assert.equal(g.state.town.reserve[0].id,'recruit_bren');assert(elements.get('town-body').innerHTML.includes('Manage reserve heroes (1)'));g.openTownHub('roster');assert(elements.get('town-body').innerHTML.includes('Reserve companions'));
console.log('PASS: Companion tabs removed, old roster restores to Guild, existing companion data and reserve access preserved.');

// v3.9 — accessible settings are browser-local; exploration controls are collision-safe.
const a39=vm.runInContext('({saveMovement39,normalizeMovement39,movementForKey39,resetMovement39,setPresentation,restorePresentation,openPresentation,partyCardTargetable,updateContextPrompt})',sand);
g.startNewGame();g.descendFromTown();a39.resetMovement39();assert.equal(a39.movementForKey39('w'),'forward');
assert(a39.saveMovement39('forward','d'));assert.equal(a39.movementForKey39('d'),'forward');assert.equal(a39.movementForKey39('w'),'right');assert.equal(a39.movementForKey39('arrowright'),'right');assert(!a39.saveMovement39('forward','c'));assert.equal(a39.normalizeMovement39({forward:'a'}).forward,'w');
const startDir39=g.state.dir;vm.runInContext('battleEndGuardUntil=0;keyLock=false',sand);press311('w');assert.equal(g.state.dir,(startDir39+1)%4);a39.resetMovement39();
a39.setPresentation('textSize','largest');a39.setPresentation('contrast',true);a39.openPresentation();assert(elements.get('modal-body').innerHTML.includes('Extra large'));assert(elements.get('modal-body').innerHTML.includes('Exploration controls'));assert(!('presentation' in g.snapshotGame()));g.closeModal();
a39.setPresentation('textSize','standard');a39.setPresentation('contrast',false);
console.log('PASS: remappable movement keys, collision swapping, reserved menu and arrow keys, readable settings, separate save state.');
g.startNewGame();g.descendFromTown();Object.assign(g.state,{floor:1,x:10,y:1,dir:1});assert.equal(g.floors[1].grid[1][11],3);
g.interact();assert(elements.get('modal-title').textContent.includes('Kiln'));g.closeModal();g.moveStep(1,0);a39.updateContextPrompt();assert.equal(elements.get('context-prompt-text').textContent,'Open Door');g.interact();assert.equal(g.floors[1].grid[1][11],0);g.moveStep(1,0);assert.equal(g.state.x,11);
console.log('PASS: forward-door intent bypasses overlapping inscription without losing the optional interaction.');
g.startNewGame();g.descendFromTown();g.addItemToInventory('scroll_flame');g.startBattle(['slime','goblin']);heroTurn(g.state.party[0]);g.cmdItems();g.useBattleItem('scroll_flame');assert(!a39.partyCardTargetable(0));assert(!a39.partyCardTargetable(3));g.cmdItems();g.state.party[3].mp=0;g.useBattleItem('mp_potion');assert(a39.partyCardTargetable(3));assert(elements.get('party-strip').innerHTML.includes('aria-label='));
console.log('PASS: accessible party buttons enable valid ally targeting, never offensive scroll targeting.');

// v4.0 — field guide available at title and during expeditions; cannot alter a battle/save.
const guide40=vm.runInContext('({openFieldGuide40,FIELD_GUIDE40})',sand);
g.startNewGame();g.descendFromTown();const stableSnapshot40=()=>{const s=g.snapshotGame();delete s._save.savedAt;return JSON.stringify(s);};const before40=stableSnapshot40();
for(const e of guide40.FIELD_GUIDE40){guide40.openFieldGuide40(e[0]);assert.equal(elements.get('modal-title').textContent,'Expedition Field Guide');assert(elements.get('modal-body').innerHTML.includes(e[2]));assert.equal(elements.get('modal-body').scrollTop,0);}
assert.equal(stableSnapshot40(),before40);g.closeModal();g.startBattle(['slime']);const previous40=elements.get('modal-title').textContent;guide40.openFieldGuide40();assert.equal(elements.get('modal-title').textContent,previous40);assert(html.includes('data-startup40 disabled'));assert(html.includes('v4.1.1'));assert(html.includes('js/field-guide.js?v=411'));
console.log('PASS: five field guide chapters, safe in-game and title access, no save mutation, combat guard and startup gating.');

// v4.1.1 — Restored toolbar focus must not hijack dungeon interaction.
// Simulate a browser that reports :focus-visible on the previously used save button.
const staleSave411={matches:selector=>selector.includes('button:focus-visible')};
function pressGame411(key,target=staleSave411){let prevented=false;press311(key,{target,preventDefault(){prevented=true;}});return prevented;}
function resetInput411(){vm.runInContext('keyLock=false;battleEndGuardUntil=0',sand);}
g.startNewGame();g.descendFromTown();g.state.floor=0;g.state.x=2;g.state.y=18;g.state.dir=3;
assert.equal(g.floors[0].grid[18][2],5);
g.openModal('save');g.closeModal();resetInput411();
assert(pressGame411(' '));assert(g.state.openedChests['0:2,18']);assert.equal(elements.get('modal-title').textContent,'Treasure Chest');
g.closeModal();g.state.x=13;g.state.y=1;g.state.dir=1;g.openModal('save');g.closeModal();resetInput411();
assert(pressGame411('Enter'));assert.equal(elements.get('modal-title').textContent,'Waterlogged inscription');
g.closeModal();resetInput411();
// Deliberate Tab navigation keeps keyboard activation; gameplay then resumes.
pressGame411('Tab');assert(!pressGame411(' '));assert(vm.runInContext('isModalClosed()',sand));
assert(pressGame411('d'));assert(!vm.runInContext('dungeonTabFocus411',sand));
resetInput411();assert(pressGame411(' '));assert.equal(elements.get('modal-title').textContent,'Waterlogged inscription');
g.closeModal();vm.runInContext('battleEndGuardUntil=Date.now()+10000',sand);assert(pressGame411(' '));assert(vm.runInContext('isModalClosed()',sand));resetInput411();
g.openModal('save');assert(!pressGame411(' ',{matches:s=>s.includes('input')}));assert.equal(elements.get('modal-title').textContent,'Saved Games');
g.closeModal();console.log('PASS: Space/Enter interact on chest and inscription after save focus; deliberate Tab, gameplay resumption, guard and form handling preserved.');
