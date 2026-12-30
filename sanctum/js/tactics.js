// v3.5: tactical encounters. Plans are pure, inspectable, and recalculated
// after each party action so the displayed intention is what the enemy will do
// if the situation remains unchanged. No random rolls are consumed by rendering.
const GUARDIAN_PHASES={
 crypt_warden:['The Sentinel','The Awakening','The Broken Crown','skeleton'],
 ash_sentinel:['Banked Furnace','The Rekindling','Molten Ruin','cultist'],
 mirror_regent:['Perfect Reflection','Fractured Court','Broken Mirror','wraith'],
 vault_colossus:['Iron Bastion','The Unsealing','Shattered Engine','skeleton'],
 eclipse_oracle:['Veiled Prophet','The Eclipse','Fading Halo','wraith'],
 malakor:['The Fallen King','Court of Bones','The Crown Unbound','skeleton'],
 silver_echo:['Still Reflection','Splintered Echo','The Last Reflection','wraith'],
 oath_custodian:['The Oathbound','The Vigil','Oath Broken','skeleton'],
 tide_archon:['Still Waters','Rising Tide','The Dying Current','salt_husk'],
 glass_heart:['Prismatic Shell','Awakened Memory','Fractured Heart','crystal_hound']
};
function bossStage(e){return e.boss?(e.tacticalPhase||1):0;}
function bossNextStage(e){const phase=bossStage(e);if(phase===1&&e.hp/e.maxHp<=.70)return 2;if(phase===2&&e.hp/e.maxHp<=.35)return 3;return phase;}
function bossPhaseLabel(e){return GUARDIAN_PHASES[e.id]?.[bossStage(e)-1]||'Guardian';}
function canEnemySummon(){return battle.enemies.length<9&&battle.enemies.filter(e=>e.hp>0).length<4;}
function ordinaryMorale(e){return !battle.isBoss&&!battle.eventId&&!battle.questTrial&&!battle.explorationTrial&&!battle.challenge&&!e.summoned&&!e.boss&&TACTICS[e.id]?.morale;}
function enemyTacticalTarget(e,living,magic){
 const front=living.filter(h=>h.row==='front'),rear=living.filter(h=>h.row==='back');
 const stalker=['assassin','gloom_stalker'].includes(e.id),mageHunter=['wraith','necromancer','eclipse_oracle','rift_scribe'].includes(e.id);
 const casters=living.filter(h=>spellcaster(h));
 const candidates=stalker&&rear.length?rear:mageHunter&&casters.length?casters:!magic&&front.length?front:living;
 // Prefer targets the attack can actually hurt. Guards and wards discourage
 // ordinary enemies; rear hunters intentionally pressure vulnerable casters.
 const score=h=>{const st=getHeroStats(h),raw=magic?e.mag:e.atk,def=magic?st.res:st.def;
  let hit=Math.max(raw*.18,raw-def*.6)*(battle?.defending.has(h.id)?.5:1)*(magic&&battle?.wards[h.id]>0?.5:1)*(1-Math.min(.65,st.eva/100));
  if(!magic&&battle?.protectors[h.id])hit*=.5;
  return hit/Math.max(1,Math.min(h.hp,st.maxHp))+.15*(1-h.hp/st.maxHp);
 };
 return [...candidates].sort((a,b)=>score(b)-score(a))[0];
}
function enemyPlan(e){
 const p=TACTICS[e.id]||{},living=state.party.filter(h=>h.hp>0),silenced=e.effects?.silence>0;
 if(!living.length)return {kind:'wait',label:'No target'};
 if(e.stun>0||e.effects?.frozen>0)return {kind:'stun',label:'Disabled',detail:'Loses its next action.'};
 if(e.charging)return silenced&&e.novaMagic!==false?{kind:'cancel',label:'Charge interrupted',detail:'Silenced.'}:{kind:'release',label:e.nova||'Charged strike',detail:e.novaMagic===false?'All heroes · Defend or stun':'All heroes · Ward, defend or silence',danger:true};
 if(e.boss){
  if(e.pendingPhaseCharge&&(!silenced||e.novaMagic===false))return {kind:'charge',label:'Prepare '+e.nova,detail:'Damage lands on its next turn.',danger:true};
  const next=bossNextStage(e),phase=bossStage(e);
  if(next>phase)return {kind:'phase',stage:next,label:next===2?'Phase 2 · Awakening':'Phase 3 · Last stand',detail:next===2?'Reinforcement and telegraphed charge':'Exposed · stronger attacks',danger:true};
  if(phase>=2&&(!silenced||e.novaMagic===false)&&e.turns>0&&e.turns%(phase===3?3:4)===0)return {kind:'charge',label:'Prepare '+e.nova,detail:'Damage lands on its next turn.',danger:true};
  if(phase===1&&e.turns%3===0)return {kind:'stance',label:e.novaMagic===false?'Brace armor':'Raise magic ward',detail:'Defensive stance for this round.'};
 }
 if(e.elite&&e.turns>0&&e.turns%3===0&&!silenced)return {kind:'elite',label:'Prepare shockwave',detail:'All heroes next turn',danger:true};
 const allies=battle.enemies.filter(a=>a.hp>0&&a.uid!==e.uid);
 const injured=allies.filter(a=>a.hp/a.maxHp<.60).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp);
 if(ordinaryMorale(e)&&(e.yielding||e.hp/e.maxHp<.25))return {kind:'morale',label:e.yielding?'Seeking mercy':'Morale breaking',detail:'May surrender or flee.'};
 if(e.id==='goblin'&&ordinaryMorale(e)&&battle.round>=2&&!battle.goblinCalled&&canEnemySummon())return {kind:'summon',summon:'goblin',label:'Call for help',detail:'A goblin joins next round.'};
 if(['necromancer','rift_scribe'].includes(e.id)&&!silenced&&!e.hasSummoned&&canEnemySummon())return {kind:'summon',summon:e.id==='rift_scribe'?'salt_husk':'skeleton',label:'Summon reinforcement',detail:'Silence or defeat it.'};
 if(['cultist','tide_witch'].includes(e.id)&&!silenced&&(injured.length||e.hp/e.maxHp<.25)){
  const ally=injured[0]||e;return {kind:'heal',uid:ally.uid,label:'Heal '+ally.name,detail:'Silence or defeat the healer.'};
 }
 if(p.protector&&e.turns%2===0){
  const ally=allies.find(a=>a.row==='back'&&['cultist','necromancer','tide_witch','rift_scribe'].includes(a.id))||injured[0];
  if(ally)return {kind:'guard',uid:ally.uid,label:'Protect '+ally.name,detail:'Intercepts single physical strikes.'};
 }
 const magic=!silenced&&(e.mag>e.atk||['cultist','hollow_drake'].includes(e.id));
 const target=enemyTacticalTarget(e,living,magic);
 return {kind:'strike',hero:target?.id,magic,label:(magic?'Cast at ':'Attack ')+(target?.name||'party'),detail:magic?'Magical · ward':'Physical · protect or defend'};
}
function enemyPlanHTML(e){
 const plan=enemyPlan(e),phase=bossStage(e);
 const phaseHTML=phase?'<div class="boss-phase"><span>Phase '+phase+'/3 · '+escapeSaveText(bossPhaseLabel(e))+'</span><span class="boss-phase-pips">'+[1,2,3].map(n=>'<i class="'+(n<=phase?'lit':'')+'"></i>').join('')+'</span></div>'+(phase===3?'<div class="text-amber-200 text-xs">Exposed · +15% damage taken</div>':''):'';
 return phaseHTML+'<div class="enemy-intent '+(plan.danger?'intent-danger':'')+'" title="'+escapeSaveText(plan.detail||'')+'"><b>'+escapeSaveText(plan.label)+'</b><small>'+escapeSaveText(plan.detail||'')+'</small></div>';
}
function bossExposedMultiplier(e){return bossStage(e)===3?1.15:1;}
function prepareGuardianCharge(e){
 e.pendingPhaseCharge=false;
 const notes=[e.novaMagic===false?'physical area attack: defend':'magical area attack: ward, defend or silence'];
 if(bossStage(e)!==3){
  const p=TACTICS[e.id]||{};
  if(p.phase==='fortify'||p.phase==='counter'){e.guarding=true;e.counterUsed=false;notes.push('armored stance');}
  if(p.phase==='silence'||p.phase==='glass'){e.magicWard=true;notes.push('magic ward');}
 }
 e.charging=true;
 battleMessage(e.name+' prepares '+e.nova+'! '+notes.join(' · ')+'. Interrupt before its next turn.');
}
function resolveGuardianPhase(e,stage,deferCharge=false){
 e.tacticalPhase=stage;e.phaseTwo=stage>=2;
 e.guarding=false;e.protecting=null;e.magicWard=false;
 if(stage===2){
  const summoned=GUARDIAN_PHASES[e.id]?.[3]||'skeleton';
  const called=!e.phaseReinforced&&summonEnemy(summoned,e);e.phaseReinforced=true;
  if(deferCharge){e.pendingPhaseCharge=true;battleMessage(e.name+' enters '+bossPhaseLabel(e)+(called?' · reinforcement next round.':'.')+' '+e.nova+' will be prepared on its next action.');return;}
  if(e.effects.silence>0&&e.novaMagic!==false){battleMessage(e.name+' enters '+bossPhaseLabel(e)+(called?' · reinforcement next round.':'.')+' Its ritual is silenced.');return;}
  prepareGuardianCharge(e);
  // Keep the reinforcement warning available in the current message and history.
  if(called)battleMessage(e.name+' enters '+bossPhaseLabel(e)+' · reinforcement next round. '+e.nova+' is charging; defend or interrupt!');
 }else battleMessage(e.name+' enters '+bossPhaseLabel(e)+'! Its defenses are exposed. Attacks grow stronger; take advantage of the opening.');
}
// A guardian's one-time phase seal absorbs overflow at each HP boundary.
// The phase changes immediately, so the next hero may damage it normally.
// Report the rolled damage separately from the seal absorption, not as a fake
// smaller attack number. This prevents a single huge hit skipping a chapter.
function guardianHitLimit(e){
 const phase=bossStage(e);
 if(!phase||phase===3)return e.hp;
 const boundary=Math.max(1,Math.floor(e.maxHp*(phase===1?.70:.35)));
 return Math.max(0,e.hp-boundary);
}
function applyEnemyHit(e,rolled){
 const before=e.hp,phase=bossStage(e),limit=phase&&phase<3?guardianHitLimit(e):before;
 const actual=Math.min(before,rolled,limit),absorbed=phase&&phase<3?Math.max(0,rolled-actual):0;
 e.hp=Math.max(0,before-actual);
 let text='';
 if(phase&&phase<3&&guardianHitLimit(e)===0){resolveGuardianPhase(e,phase+1,true);text=' · '+bossPhaseLabel(e)+(absorbed?' (phase seal absorbed '+absorbed+')':'');}
 return {actual,text,absorbed};
}
function elementalCombo(e,type){
 if(e.effects?.frozen>0){
  if(type==='blunt')return {mult:1.35,label:'ICE SHATTER',consume:'frozen'};
  if(type==='fire')return {mult:1.25,label:'THAW',consume:'frozen'};
  if(type==='lightning')return {mult:1.2,label:'STORM FRACTURE',consume:'frozen',delay:true};
 }
 if(e.effects?.burn>0&&type==='frost')return {mult:1.2,label:'THERMAL SHOCK',consume:'burn',delay:true};
 return {mult:1,label:''};
}
function applyElementalCombo(e,combo){
 if(!combo.consume)return;
 e.effects[combo.consume]=0;if(combo.consume==='frozen')e.stun=0;
 if(combo.delay){const pos=battle.turnQueue.findIndex(u=>u.side==='enemy'&&u.id===e.uid);if(pos>0)battle.turnQueue.push(...battle.turnQueue.splice(pos,1));}
}
// Distinct equipment: powerful in a tactical situation, with deliberate stat costs.
Object.assign(ITEMS,{
 bastion_talisman:{id:'bastion_talisman',name:'Bastion Talisman',type:'accessory',rarity:'rare',res:3,spd:-2,trait:'grounded',price:170,desc:'First incoming magical damaging hit each battle deals 35% less damage. SPD −2.'},
 breaker_rapier:{id:'breaker_rapier',name:'Gatebreaker Rapier',type:'weapon',rarity:'rare',atk:15,spd:1,crit:2,trait:'breach',price:220,desc:'Physical attacks against a guarding target ignore part of its guard (85% rather than 65% damage). Less raw attack than a heavyweight blade.'},
 stillwater_charm:{id:'stillwater_charm',name:'Stillwater Charm',type:'accessory',rarity:'rare',mp:6,def:-2,trait:'reserve',price:150,desc:'First Defend action each battle restores an additional 4 MP. DEF −2.'}
});
WEAPON_SCALING.breaker_rapier={str:1,dex:1};WEAPON_TYPES.breaker_rapier='pierce';
Object.assign(SPECIAL_STOCK,{bastion_talisman:1,breaker_rapier:2,stillwater_charm:1});
function tacticalGuardFactor(e,hero,magical){return e.guarding?(!magical&&gearTrait(hero,'breach')?.85:.65):1;}
// New playable companions have named histories and a permanent starting technique.
// Their existing role/class progression remains identical to equivalent player heroes.
const COMPANION_PROFILES={
 recruit_bren:{title:'The Gatekeeper',story:'Bren served at the north gate until the bells stopped. He keeps the names of the missing stitched inside his shield.',skill:'iron_wall'},
 recruit_nessa:{title:'The Pathlighter',story:'Nessa once mapped forgotten service halls for smugglers. She now guides expeditions instead of selling routes.',skill:'feint'},
 recruit_vesna:{title:'The Lantern Keeper',story:'Vesna survived the deep corridors by tending a single flame. She refuses to abandon the wounded.',skill:'purify'},
 recruit_orin:{title:'The Glass Scholar',story:'Orin studies the fractured mirrors to discover who is trapped in their reflections.',skill:'reveal_secrets'},
 recruit_syl:{title:'The Trail Warden',story:'Syl follows traces of the old royal hunting paths and wants to learn what stalks them now.',skill:'field_medicine'},
 recruit_rhea:{title:'The Oath of Roots',story:'Rhea guards the living roots beneath the keep and gathers stories from those who return.',skill:'mana_ward'},
 recruit_tavin:{title:'The Unsworn Blade',story:'Tavin broke with the court’s dueling circle after its master vanished. He fights to uncover the truth.',skill:'feint'},
 recruit_iona:{title:'The Listener',story:'Iona hears fragments of old songs in the stone; helping the lost find peace is her purpose.',skill:'purify'}
};
RECRUITS.push(
 {id:'recruit_syl',name:'Syl Thorn',role:'Ranger',floor:1,detail:'A tracker with field medicine.'},
 {id:'recruit_rhea',name:'Rhea Moss',role:'Warden',floor:2,detail:'A protector trained in magical wards.'},
 {id:'recruit_tavin',name:'Tavin Ash',role:'Duelist',floor:1,detail:'An agile fighter with an interrupting feint.'},
 {id:'recruit_iona',name:'Iona Vale',role:'Shaman',floor:2,detail:'A spirit healer trained in cleansing.'}
);
function companionProfileHTML(h){
 const info=COMPANION_PROFILES[h.id];if(!info)return '';
 return '<div class="companion-profile"><b>'+info.title+'</b><p>'+info.story+'</p><small>Signature training: '+escapeSaveText(SKILLS[info.skill]?.name||info.skill)+'</small></div>';
}

for(const id of Object.keys(GUARDIAN_PHASES)){COUNTERPLAY[id]=(COUNTERPLAY[id]||'Watch attack intentions.')+' At 70% HP a reinforcement joins and the guardian charges; at 35% it enters a stronger but exposed last stand.';}

// Premium forge charms: static item identities preserve equipment, traits and save compatibility.
// A charm replaces (never stacks with) a standard rune and may be applied to one gear copy.
const CHARMS={
 keen:{name:'Masterwork Edge',bonus:{atk:5},slots:['weapon']},
 focus:{name:'Arcane Focus',bonus:{mag:5},slots:['weapon']},
 ward:{name:'Aether Ward',bonus:{res:5},slots:['armor']},
 fortify:{name:'Adamant Weave',bonus:{def:5},slots:['armor']}
};
function charmFee(base){return 350+2*getItemPrice(base.id)+({rare:125,epic:300,legendary:600}[base.rarity]||0);}
for(const base of Object.values(ITEMS)){
 if(base.baseId||base.rune||base.trait==='curse'||base.trait==='phoenix')continue;
 for(const [key,charm] of Object.entries(CHARMS)){
  if(!charm.slots.includes(base.type))continue;
  const id=base.id+'__charm_'+key;
  const item={...base,id,baseId:base.id,rune:'charm_'+key,charm:key,name:base.name+' · '+charm.name,price:getItemPrice(base.id)+Math.floor(charmFee(base)*.4),desc:base.desc+' Permanently charmed: '+charm.name+'.'};
  for(const [stat,amount] of Object.entries(charm.bonus))item[stat]=(item[stat]||0)+amount;
  ITEMS[id]=item;
 }
}
function charmOptions(item){
 if(!item||item.charm)return [];
 const base=ITEMS[item.baseId||item.id];
 return base?Object.keys(CHARMS).filter(key=>(!item.rune||item.rune===key)&&ITEMS[base.id+'__charm_'+key]):[];
}
function charmGear(owner,id,key){
 if(!townAction('forge'))return false;
 const item=ITEMS[id],source=gearSource(owner,id);
 if(!source||!charmOptions(item).includes(key))return false;
 const base=ITEMS[item.baseId||id],fee=charmFee(base),next=base.id+'__charm_'+key;
 if(state.gold<fee)return false;
 if(!window.confirm('Permanently charm '+item.name+' → '+ITEMS[next].name+' for '+fee+'G? '+(item.rune?'Replaces its existing rune; only the stronger bonus remains.':'One permanent enhancement per item.')+' No Rune Dust required.'))return false;
 state.gold-=fee;replaceGear(source,next);completeTownAction('forge',ITEMS[next].name+' permanently charmed.');return true;
}
function charmForgeHTML(){
 const gear=allOwnedGear().filter(e=>charmOptions(ITEMS[e.id]).length);
 return '<section class="glass-panel rounded-xl p-4 mt-3 space-y-3"><h3 class="font-display text-amber-200 text-lg font-bold">Permanent masterwork charms</h3><p class="text-sm text-zinc-200">A stronger, gold-only enchantment for weapons and body armor. Adds +5 to one stat; an existing matching +3 rune can be upgraded to +5, never stacked. Each item can have one permanent enhancement. Price increases with item value. No Rune Dust required.</p><div class="grid sm:grid-cols-2 gap-2">'+(gear.map(e=>{
 const it=ITEMS[e.id],base=ITEMS[it.baseId||e.id],fee=charmFee(base);
 return '<div class="bg-black/40 border border-white/10 rounded p-3"><b class="rarity-'+it.rarity+'">'+escapeSaveText(it.name)+'</b> <span class="text-xs text-zinc-400">'+escapeSaveText(e.label)+'</span>'+itemLabelsHTML(it)+'<p class="text-xs text-zinc-300">'+escapeSaveText(itemStatsText(it))+'</p><div class="flex flex-wrap gap-2 mt-2">'+charmOptions(it).map(key=>{
 const ch=CHARMS[key],stat=Object.keys(ch.bonus)[0],next=ITEMS[base.id+'__charm_'+key];
 return '<button class="nav-btn rounded px-3 py-2 text-left text-xs" onclick="charmGear(\''+e.owner+'\',\''+e.id+'\',\''+key+'\')" '+(state.gold<fee?'disabled':'')+'><b>'+ch.name+' · '+fee+'G</b><br>'+stat.toUpperCase()+' '+(it[stat]||0)+' → '+next[stat]+(it.rune?' · Upgrade rune':'')+'</button>';
 }).join('')+'</div></div>';
 }).join('')||'<p class="text-zinc-400 text-sm">No eligible weapons or armor. Already charmed gear cannot be charmed again.</p>')+'</div></section>';
}
