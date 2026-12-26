const fs=require('fs'),assert=require('assert/strict'),vm=require('vm');
const source=fs.readFileSync(require('path').join(__dirname,'../sanctum/index.html'),'utf8');
const script=[...source.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(x=>x[1]).find(x=>x.trim());
const gradient={addColorStop(){}};
const ctx=new Proxy({}, {get(t,k){if(k==='createLinearGradient'||k==='createRadialGradient')return ()=>gradient;if(k==='measureText')return ()=>({width:50});if(k==='getImageData'||k==='createImageData')return ()=>({data:new Uint8ClampedArray(64*64*4)});return t[k]||(t[k]=()=>{});},set(t,k,v){t[k]=v;return true;}});
function element(id='',classes=''){
  const cs=new Set(classes.split(/\s+/));return {id,style:{setProperty(k,v){this[k]=v}},children:[],width:320,height:240,offsetWidth:1,textContent:'',innerHTML:'',classList:{add:(...x)=>x.forEach(y=>cs.add(y)),remove:(...x)=>x.forEach(y=>cs.delete(y)),contains:x=>cs.has(x),toggle:(x,force)=>{if(force===undefined)force=!cs.has(x);if(force)cs.add(x);else cs.delete(x);return force;}},getContext:()=>ctx,getBoundingClientRect:()=>({left:10,top:20,width:400,height:300}),appendChild(el){this.children.push(el)},append(){},remove(){},addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[],setAttribute(){},select(){}};
}
const elements=new Map();for(const m of source.matchAll(/<[^>]+\bid="([^"]+)"[^>]*>/g)){if(!m[1].includes('$'))elements.set(m[1],element(m[1],m[0].match(/\bclass="([^"]*)"/)?.[1]||''))}
const doc={getElementById:id=>elements.get(id)||(/^hero-card-\d+$|^enemy-\d+$/.test(id)?element(id):null),createElement:()=>element(),querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){}};
const local=new Map();const localStorage={getItem:k=>local.get(k)||null,setItem:(k,v)=>local.set(k,v)};let scheduled=[];
let confirmAnswer=true; const window={addEventListener(){},confirm(){return confirmAnswer}};
const math=Object.create(Math);math.random=()=>0.4;
const sand={window,document:doc,localStorage,Math:math,console,requestAnimationFrame:()=>0,setTimeout:fn=>{scheduled.push(fn);return scheduled.length},clearTimeout(){}};
vm.createContext(sand);
vm.runInContext(script+'\nwindow.testGame={ get state(){return state},get battle(){return battle},startNewGame,openCharCreate,finishCharCreate,descendFromTown,startBattle,processTurn,cmdAttack,cmdDefend,cmdFlee,runEnemyTurn,renderDungeon,selectEnemyTarget,createInitialState,saveGame,saveNamedGame,readNamedSaves,readAutosave,restoreNamedGame,deleteNamedGame,restoreFromSave,snapshotGame,interact,getFrontTile,turnPlayer,moveStep,openTownHub,resetDungeonDoors,openModal,closeModal,advanceTurn,currentHero,cmdSkills,pickSkill,cancelBattleChoice,cmdItems,useBattleItem,applyBattleItem,selectDifficulty,chooseEncounter,currentEvent,resolveExpeditionEvent,endBattle,addItemToInventory,getHeroStats,encounterWindow,guardianPending,beginGuardian,validSnapshot,drawMinimap,skillDetails,openSkillProgress,promoteHero,openHeroProgress,get floors(){return FLOORS}};',sand);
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
console.log('PASS: six 20×20 maps; all stairs, shrines and treasures are reachable.');
// Simulate original 1.5.x snapshot and restore without losing party, coordinates, fog or loot.
g.startNewGame();
const old=JSON.parse(JSON.stringify(g.snapshotGame()));
delete old.dungeonVersion;delete old.defeatedGuardians;
old.explored=old.explored.slice(0,3).map(f=>f.slice(0,12).map(r=>r.slice(0,12)));
old.floor=1;old.x=3;old.y=9;old.explored[1][9][3]=true;old.gold=951;old.party[0].lv=5;
assert(g.validSnapshot(old));
local.set('sanctum_mad_overlord_save_v1',JSON.stringify(old));assert(g.restoreFromSave());
assert.equal(g.state.floor,1);assert.equal(g.state.x,3);assert.equal(g.state.y,9);assert.equal(g.state.gold,951);assert.equal(g.state.party[0].lv,5);assert.equal(g.state.explored.length,6);assert(g.state.explored[1][9][3]);assert(g.state.defeatedGuardians[0]);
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
