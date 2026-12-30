// Seeded, heuristic combat scenarios. This is not a full exploration playthrough.
const {g,math,sand,elements,resetScheduled}=require('./sanctum-smoke.test.cjs');
const vm=require('vm');
const api=vm.runInContext('({skills:SKILLS,tiers:SPELL_TIERS,monster:MONSTERS,executeHeroAction,chooseRoamingFormation,suggestedDraftAllocation,chooseAutoAction,initializeProgression})',sand);
function simulate(floor,level,seed,mode='adventurer',boss=false,series=1,party='classic'){
  let rng=seed; math.random=()=>((rng=(Math.imul(rng,1664525)+1013904223)>>>0)/4294967296);
  resetScheduled();elements.get('target-fx-layer').children=[];
  g.selectDifficulty(mode);g.startNewGame();g.state.floor=floor;
  if(party!=='legacy'){
    const classes=party==='expanded'?['Warden','Duelist','Ranger','Shaman']:['Fighter','Rogue','Cleric','Mage'];
    g.state.party=classes.map((role,i)=>{const d={name:role,role,row:i<2?'front':'back',rolledMax:5};d.bonus=api.suggestedDraftAllocation(d);const h=g.createDraftHero(d,i);api.initializeProgression(h,true);return h;});
  }
  for(let i=0;i<4;i++){
    const h=g.state.party[i];
    while(h.lv<level){let gain=h.nextXp;g.gainExperience(x=>x===h?gain:0)}
    if(level>=3){g.promoteHero(i,0,true);g.closeModal();}
    for(const t of api.tiers)if(t.level<=level)for(const id of t[h.role]||[])if(h.spellPicks>0&&g.availableSpells(h).includes(id)){g.learnSpell(i,id);g.closeModal()}
    if(party!=='expanded'&&floor>=1&&level>=4){if(i===0)h.equip.weapon='steel_claymore';if(i===1)h.equip.weapon='shadow_dirk';if(i===2)h.equip.weapon='sun_mace';}
    if(party!=='expanded'&&floor>=2&&level>=6){if(i===0)h.equip.weapon='runeblade';if(i===3)h.equip.weapon='frost_staff';}
    if(party!=='expanded'&&floor>=4&&level>=10){if(i===0){h.equip.weapon='duskblade';h.equip.armor='sentinel_plate'}if(i===3)h.equip.weapon='starfall_staff';if(i===2)h.equip.weapon='aurora_mace'}
    if(party==='expanded'&&floor>=1){if(h.role==='Duelist')h.equip.weapon='breaker_rapier';if(h.role==='Ranger')h.equip.weapon=floor>=4?'star_bow':'hunter_bow';if(h.role==='Warden'){h.equip.weapon='sun_mace';h.equip.offhand='tempered_guard';if(floor>=4)h.equip.armor='sentinel_plate';}if(h.role==='Shaman')h.equip.weapon=floor>=4?'starfall_staff':'frost_staff';}
    // Select a few ordinary skill passives to represent the available advancement.
    const tree=vm.runInContext('SKILL_TREES',sand)[h.role];for(const n of tree){if(n.type==='passive'&&h.sp>=1){const prev=h.sp;g.spendSkillPoint(i,n.id);g.closeModal();if(h.sp===prev)continue;}}
    let st=g.getHeroStats(h);h.hp=st.maxHp;h.mp=st.maxMp;
  }
  g.closeModal();
  let totalEnemy=0,turns=0,enemyActs=0,rounds=0,wins=0;
  const totalHP=g.state.party.reduce((a,h)=>a+h.hp,0),totalMP=g.state.party.reduce((a,h)=>a+h.mp,0);
  function skill(h,id,target){if(!h.skills.includes(id)||h.mp<api.skills[id].mp||g.battle.heroEffects[h.id].silence>0)return false;g.cmdSkills();g.pickSkill(id);if(g.battle?.mode==='target_enemy')g.selectEnemyTarget(target);if(g.battle?.mode==='target_ally')api.executeHeroAction(target);if(g.battle?.mode==='resolving')return true;g.cancelBattleChoice();return false}
  function item(id,idx){if(!g.state.inventory.some(i=>i.id===id&&i.qty))return false;g.cmdItems();g.useBattleItem(id);if(g.battle?.mode==='item_target')g.applyBattleItem(idx);if(g.battle?.mode==='resolving')return true;g.cancelBattleChoice();return false}
  for(let fight=0;fight<series;fight++){
   if(!g.state.party.some(h=>h.hp>0))break;
   g.closeModal();
   const enemies=boss?[g.floors[floor].guardian]:api.chooseRoamingFormation().foes;
   g.startBattle(enemies,boss,null,boss?floor:null,!boss);totalEnemy+=g.battle.enemies.reduce((a,e)=>a+e.hp,0);
   let fightRounds=1, fightTurns=0;
   while(g.battle&&fightTurns++<250){
    turns++;fightRounds=Math.max(fightRounds,g.battle.round);
    if(g.battle.mode==='enemy'){enemyActs++;g.runEnemyTurn(g.battle.turnQueue[0].id);g.advanceTurn();continue}
    if(g.battle.mode==='resolving'){g.advanceTurn();continue}
    const h=g.currentHero();if(!h)break;
    const alive=g.battle.enemies.filter(e=>e.hp>0),target=alive.reduce((best,e,i)=>e.hp<alive[best].hp?i:best,0);
    const health=g.state.party.map((a,i)=>({i,h:a,r:a.hp/g.getHeroStats(a).maxHp})).sort((a,b)=>a.r-b.r);
    let acted=false;
    if(health[0].r===0)acted=item('revive_elixir',health[0].i);
    if(!acted&&['Cleric','Shaman'].includes(h.role)&&health[0].r<.55){
      if(health.filter(a=>a.r<.65).length>=2)acted=skill(h,'radiant_pulse',0)||skill(h,'sanctuary',0);
      if(!acted)acted=skill(h,'mend',health[0].i)||skill(h,'spirit_mend',health[0].i);
    }
    const charging=alive.find(e=>e.charging);
    if(!acted&&charging){acted=skill(h,'shield_bash',alive.indexOf(charging))||skill(h,'ice_prison',alive.indexOf(charging))||skill(h,'slayer_trap',alive.indexOf(charging))||skill(h,'feinting_cut',alive.indexOf(charging))||skill(h,'riposte_cut',alive.indexOf(charging));if(!acted){g.cmdDefend();acted=true}}
    if(!acted&&health[0].r<.32&&health[0].r>0)acted=item('hp_potion',health[0].i);
    if(!acted&&party!=='legacy'){
      const action=api.chooseAutoAction(h,'tactical');
      if(action?.skill){const sk=action.skill;const index=sk.target==='enemy'?alive.findIndex(e=>e.uid===action.index):action.index||0;acted=skill(h,sk.id,index);}
    }
    if(!acted&&h.role==='Mage'&&alive.length>=2)acted=skill(h,'firestorm',0)||skill(h,'fireball',0)||skill(h,'lightning_arc',0)||skill(h,'tempest',0);
    if(!acted&&h.role==='Mage')acted=skill(h,'frostbolt',target)||skill(h,'arcane_dart',target);
    if(!acted&&h.role==='Cleric'&&alive.length>=2)acted=skill(h,'turn_undead',0);
    if(!acted&&h.role==='Cleric')acted=skill(h,'holy_spark',target);
    if(!acted&&h.role==='Rogue')acted=skill(h,'execute',target)||skill(h,'twin_strike',target);
    if(!acted&&h.role==='Fighter')acted=skill(h,'blood_frenzy',target)||skill(h,'shield_bash',target);
    if(!acted&&h.mp<7&&(h.role==='Mage'||h.role==='Cleric'))acted=item('mp_potion',g.state.party.indexOf(h));
    if(!acted){g.cmdAttack();if(g.battle.mode==='target_enemy')g.selectEnemyTarget(target)}
    if(g.battle)g.advanceTurn();
  }
   rounds+=fightRounds;
   if(!g.battle&&g.state.party.some(h=>h.hp>0))wins++;else break;
  }
  return {win:wins===series,wins,rounds,enemyActs,enemyHP:totalEnemy,hp:Math.round(100*g.state.party.reduce((a,h)=>a+h.hp,0)/totalHP),mp:Math.round(100*g.state.party.reduce((a,h)=>a+h.mp,0)/totalMP),turns}
}
const standardCases=[[0,1,'adventurer',false],[0,3,'adventurer',true],[1,5,'adventurer',false],[2,6,'adventurer',false],[2,9,'adventurer',false],[2,9,'adventurer',true],[2,9,'story',false],[2,9,'veteran',false],[3,10,'adventurer',false],[4,12,'adventurer',false],[5,14,'adventurer',false],[5,14,'adventurer',true]];
const allCases=['story','adventurer','veteran'].flatMap(mode=>[0,1,2,3,4,5,6,7].flatMap(f=>[[f,[1,4,6,9,11,13,15,17][f],mode,false],[f,[3,5,8,10,12,14,16,18][f],mode,true]]));
const exhaustive=process.argv.includes('--all'),series=process.argv.includes('--expedition')?4:1;
const compare=process.argv.includes('--compare');
const cases=compare?[[0,1,'adventurer',false],[0,3,'adventurer',true],[2,9,'adventurer',false],[2,9,'adventurer',true],[5,14,'adventurer',true]]:series>1?allCases.filter(c=>!c[3]):exhaustive?allCases:standardCases;
for(const party of compare?['classic','expanded']:['legacy'])for(const [f,lv,mode,boss] of cases){
 const records=Array.from({length:compare?6:exhaustive?6:12},(_,i)=>simulate(f,lv,12345+i*7919,mode,boss,series,party));const mean=k=>Math.round(records.reduce((s,r)=>s+r[k],0)/records.length*10)/10;console.log({party,floor:f+1,lv,mode,boss,series,win:records.filter(r=>r.win).length,fightsWon:mean('wins'),rounds:mean('rounds'),enemyActs:mean('enemyActs'),enemyHP:mean('enemyHP'),hp:mean('hp'),mp:mean('mp')})
}

