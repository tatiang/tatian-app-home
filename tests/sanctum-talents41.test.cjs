// Regression suite for the current default skill progression.
const assert=require('node:assert/strict'),vm=require('node:vm');
const {g,math,sand,elements,resetScheduled}=require('./sanctum-smoke.test.cjs');
vm.runInContext('initializeProgression=freshProgression41',sand);
const a=vm.runInContext('({TREES41,PATHS41,treeDefinitions,heroSkill41,talentState41,treeLayout,migrateTree41,normalizeTree41,legacyRefund41,resetTraining,combatSkills,initializeProgression,perk41,healTalent41,attackTalentMultiplier41,partyPerk41})',sand);
const pick=(h,i,s)=>a.treeDefinitions(h).find(n=>n.id.endsWith('_'+s)&&n.discipline===i);
function learn(h,l,s,idx=0){const n=pick(h,l,s),sp=h.sp;g.spendSkillPoint(idx,n.id);assert.equal(h.sp,sp-1,n.name);assert.equal(h.tree[n.id],1);return n;}
function blocked(h,l,s,idx=0){const n=pick(h,l,s),sp=h.sp;g.spendSkillPoint(idx,n.id);assert.equal(h.sp,sp,n.name);assert(!h.tree[n.id]);}
function newHero(role){g.startNewGame();g.descendFromTown();const h=g.createDraftHero({name:role,role,row:'front',bonus:{str:0,dex:0,int:0,vit:0,spd:0}},0);a.initializeProgression(h,true);g.state.party[0]=h;h.sp=30;return h;}
assert(g.createInitialState().party.every(h=>h.treeVersion41===1));
for(const role of Object.keys(a.TREES41)){
 const h=newHero(role);const nodes=a.treeDefinitions(h);assert.equal(nodes.length,20);assert.equal(new Set(nodes.map(n=>n.id)).size,20);assert.equal(a.PATHS41[role].length,2);assert(nodes.every(n=>n.max===1));assert.equal(nodes.filter(n=>n.type==='skill').length,4);
 for(const n of nodes)for(const id of [n.requires,...(n.requiresAny||[])].filter(Boolean)){const parent=nodes.find(p=>p.id===id);assert(parent&&parent.discipline===n.discipline&&parent.level<n.level);}
 for(const lane of [0,1]){
  h.lv=1;blocked(h,lane,'core');learn(h,lane,'root');const sp=h.sp;g.spendSkillPoint(0,pick(h,lane,'root').id);assert.equal(h.sp,sp);
  h.lv=3;const core=learn(h,lane,'core');assert(h.skills.includes(core.skillId));blocked(h,lane,'evolve0');
  h.lv=5;const evo=learn(h,lane,'evolve'+lane);assert.equal(a.heroSkill41(h,core.skillId).name,evo.name);assert.equal(h.skills.filter(id=>id===core.skillId).length,1);blocked(h,lane,'evolve'+(1-lane));assert.equal(a.talentState41(h,pick(h,lane,'evolve'+(1-lane))),'excluded');blocked(h,lane,'support');
  h.lv=18;for(const s of ['support','tactics','advanced','mastery','signature','apex'])learn(h,lane,s);
 }
 assert.equal(Object.keys(h.tree).length,18);assert.equal(h.sp,12);
 const tree=a.treeLayout(h);assert(tree.includes('Two paths'));assert(tree.includes('Other choice selected'));assert(!tree.includes('/3</'));a.normalizeTree41(h);assert.equal(Object.keys(h.tree).length,18);
}
console.log('PASS v4.1: all eight classes, 160 unique one-point nodes, prerequisites, both evolution forks, no duplicate technique IDs.');
const mage=newHero('Mage');mage.lv=5;learn(mage,0,'root');const bolt=learn(mage,0,'core');learn(mage,0,'evolve1');mage.mp=100;g.closeModal();resetScheduled();g.startBattle(['slime','goblin']);g.battle.turnQueue=[{side:'hero',id:mage.id,name:mage.name}];g.battle.mode='main';g.battle.turnPrepared=true;g.battle.enemies.forEach(e=>e.maxHp=e.hp=400);math.random=()=>.4;g.cmdSkills();assert(elements.get('battle-commands').innerHTML.includes('Splintering Flame'));g.pickSkill(bolt.skillId);assert(g.battle.enemies.every(e=>e.hp<400));assert.equal(mage.mp,89);
console.log('PASS v4.1: evolved spell casts against all enemies, uses revised MP cost and appears in combat.');
g.startNewGame();g.descendFromTown();const old=g.state.party[0];delete old.treeVersion41;old.lv=5;old.sp=2;old.tree={f_might:3,f_cleave:1,f_disarm:1};old.skills.push('cleave','disarm');old.trainedSkills={cleave:true};old.xp=33;const eq=JSON.stringify(old.equip);const name=old.name;assert.equal(a.legacyRefund41(old).points,4);assert(a.treeLayout(old).includes('Convert to new skill tree'));g.saveNamedGame('Legacy41');assert(a.migrateTree41(0));assert.equal(old.sp,6);assert.equal(old.name,name);assert.equal(old.xp,33);assert.equal(JSON.stringify(old.equip),eq);assert(old.skills.includes('disarm')&&!old.skills.includes('cleave'));assert.equal(old.treeVersion41,1);assert.equal(a.migrateTree41(0),false);
learn(old,0,'root');const core=learn(old,0,'core');learn(old,0,'evolve0');g.saveNamedGame('New41');const saves=g.readNamedSaves();const record=n=>saves.find(s=>s.name===n);
assert(record('Legacy41')&&record('New41'));g.restoreNamedGame(record('Legacy41').id);assert(!g.state.party[0].treeVersion41);assert.equal(g.state.party[0].tree.f_might,3);g.restoreNamedGame(record('New41').id);const restored=g.state.party[0];assert.equal(restored.treeVersion41,1);assert.equal(a.heroSkill41(restored,core.skillId).name,'Rending Sweep');assert.equal(restored.sp,3);
g.openTownHub('guild');g.state.gold=10000;assert(a.resetTraining(0));assert.equal(restored.sp,6);assert(!restored.skills.includes(core.skillId));assert(restored.skills.includes('disarm'));assert.equal(Object.keys(restored.tree).length,0);
console.log('PASS v4.1: free legacy conversion, independent named saves, restored evolution, legacy technique preservation, paid retraining.');
const bad=newHero('Mage');bad.lv=5;bad.tree={[pick(bad,0,'root').id]:1,[pick(bad,0,'core').id]:1,[pick(bad,0,'evolve0').id]:1,[pick(bad,0,'evolve1').id]:1,[pick(bad,1,'apex').id]:1};bad.skills.push(pick(bad,1,'advanced').skillId);a.normalizeTree41(bad);assert.equal(Object.keys(bad.tree).length,3);assert(bad.skills.includes(pick(bad,0,'core').skillId));assert(!bad.skills.includes(pick(bad,1,'advanced').skillId));assert.equal(a.heroSkill41(bad,pick(bad,0,'core').skillId).name,'Searing Bolt');
console.log('PASS v4.1: malformed imported trees cannot bypass level, lineage or exclusive evolution checks.');
