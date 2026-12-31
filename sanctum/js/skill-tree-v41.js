// v4.1: original, one-purchase talents. Legacy definitions remain untouched
// so an old named save plays identically until its owner elects to retrain.
const TREE_VERSION41=1;
const TREES41={};
const PATHS41={};
const PERKS41={
 marked:['Marked targets take 15% more damage.',.15],rear:['Deal 15% more damage to rear-row enemies.',.15],
 wounded:['Deal 12% more damage to enemies below half health.',.12],charged:['Deal 15% more damage to charging enemies.',.15],
 single:['Single-target damaging techniques deal 10% more damage.',.10],area:['Group damaging techniques deal 12% more damage.',.12],
 physical:['Physical damage dealt increases by 9%.',.09],magic:['Magical damage dealt increases by 9%.',.09],
 healthy:['Deal 10% more damage while above half health.',.10],healing:['Your healing spells and techniques restore 12% more HP.',.12],
 guarded:['While guarding, take 15% less incoming damage.',.15],physDef:['Take 8% less physical damage.',.08],magicDef:['Take 10% less magical damage.',.10],
 lastStand:['When at or below half HP, take 12% less incoming damage.',.12],openingWard:['Begin each battle with a two-turn personal magic ward.',2],
 openingGuard:['Begin each battle guarding until your first action.',1],killMp:['Restore 3 MP when you defeat an enemy (once per action).',3],
 killHp:['Restore 8 HP when you defeat an enemy (once per action).',8],
 potions:['Healing and mana consumables used on you restore 20% more.',.20],
 scout:['While conscious, detect hidden dungeon features from two squares away.',1],
 escape:['While conscious, improve the party’s ability to evade patrols.',1],
 camp:['While conscious, improve camp recovery from 25% to 30%. Does not stack.',1],
 // An explicit flat bonus can be meaningful but is never repeatable.
 hp:['Gain 18 maximum HP.',18],mp:['Gain 12 maximum MP.',12]
};
// [path, root name, stat, bonus, core inherited skill, core title, core patch,
// two evolution choices, level-10 technique, five distinct supporting talents].
// All technique IDs are new and isolated from spellbook, tome and promotion IDs.
const DESIGNS41={
 Fighter:[
 ['Warfare','Iron Training','atk',5,'cleave','Sweeping Strike',{mp:9,power:1.05},[
  ['Rending Sweep','Sweeping Strike may bleed every surviving foe.',{status41:['bleed',.55,2]}],
  ['Crushing Sweep','Sweeping Strike becomes a single powerful blow that may interrupt.',{target:'enemy',power:1.65,stunChance:.55,bossStunChance:.18}]],
  ['disarm','Weapon Break',{mark:1}],['physical','wounded','charged','killHp','area']],
 ['Guardianship','Stalwart Guard','def',5,'warden_guard','Shield Oath',{mp:8},[
  ['Iron Circle','Shield Oath guards the entire party but grants a shorter ward.',{target:'all_allies',mp:12,ward:1}],
  ['Unbroken Oath','Shield Oath grants one ally a longer ward and modest healing.',{ward:3,heal:.7}]],
  ['beacon','Banner of Resolve',{mp:17}],['openingGuard','guarded','physDef','lastStand','openingWard']]
 ],
 Rogue:[
 ['Shadowcraft','Keen Eye','crit',7,'shadowstep','Night Lunge',{mp:10,critBonus:25},[
  ['Silent Knife','Night Lunge reaches the rear and has a strong chance to silence.',{ranged:true,status41:['silence',.65,2]}],
  ['Crimson Knife','Night Lunge hits twice with lower damage per hit and may bleed.',{hits:2,power:.98,status41:['bleed',.55,2]}]],
  ['phantom_strike','Phantom Ambush',{mp:16}],['rear','wounded','single','killMp','marked']],
 ['Sabotage','Quick Footwork','spd',5,'feint','Distracting Feint',{mp:7,mark:1},[
  ['Smoke Feint','Distracting Feint blinds a foe and reaches the rear.',{ranged:true,status41:['blind',.65,2]}],
  ['Tripwire','Distracting Feint hits all enemies with lower damage and delays their actions.',{target:'all_enemies',power:.68,delay:true,mark:0,mp:11}]],
  ['cut_the_threads','Saboteur’s Sweep',{mp:14}],['scout','escape','charged','potions','area']]
 ],
 Cleric:[
 ['Divine Grace','Devotion','mag',5,'mend','Restoring Light',{mp:8,heal:2.0},[
  ['Purifying Light','Restoring Light also removes poison and other ailments.',{cure:true}],
  ['Shared Light','Restoring Light heals the living party for less HP per ally.',{target:'all_allies',heal:.95,mp:12}]],
  ['lifeward','Merciful Aegis',{mp:18}],['healing','camp','openingWard','potions','mp']],
 ['Divine Judgment','Sacred Flame','mag',5,'holy_spark','Judging Flame',{mp:6,power:1.35},[
  ['Brand of Judgment','Judging Flame marks one foe for two later attacks.',{mark:2}],
  ['Scouring Flame','Judging Flame hits all foes with less damage and may burn.',{target:'all_enemies',power:.85,mp:10,status41:['burn',.45,2]}]],
  ['radiant_spear','Spear of the Dawn',{mp:16}],['marked','magic','charged','killMp','wounded']]
 ],
 Mage:[
 ['Elemental Magic','Arcane Focus','mag',6,'frostbolt','Flame Bolt',{mp:7,power:1.45,element41:'fire',desc:'A concentrated fire projectile.'},[
  ['Searing Bolt','Flame Bolt may burn its target for three turns.',{status41:['burn',.75,3]}],
  ['Splintering Flame','Flame Bolt scatters into all enemies at reduced individual damage.',{target:'all_enemies',power:1.05,mp:11,status41:['burn',.3,2]}]],
  ['ice_prison','Glacial Binding',{mp:15}],['magic','charged','area','killMp','wounded']],
 ['Arcane Manipulation','Mana Conduit','maxMp',16,'mana_ward','Arcane Screen',{mp:8,ward:2},[
  ['Shared Screen','Arcane Screen wards all living allies briefly.',{target:'all_allies',ward:1,mp:12}],
  ['Restorative Screen','Arcane Screen restores 4 MP to its recipient and wards for three turns.',{ward:3,manaRestore:4,mp:10}]],
  ['time_distortion','Chronal Ripple',{mp:20}],['magicDef','openingWard','lastStand','potions','mp']]
 ],
 Ranger:[
 ['Marksmanship','Steady Aim','atk',5,'marked_shot','Hunter’s Mark',{mp:7,mark:2},[
  ['Piercing Volley','Hunter’s Mark hits the whole enemy formation, marking each once.',{target:'all_enemies',power:.92,mark:1,mp:12}],
  ['Pinpoint Mark','Hunter’s Mark deals critical precision damage and marks for three attacks.',{power:1.3,critBonus:18,mark:3,mp:9}]],
  ['ambush_volley','Predator’s Volley',{mp:15}],['marked','rear','charged','killMp','wounded']],
 ['Survival & Hunting','Trail Endurance','maxHp',20,'field_medicine','Trail Remedy',{mp:9,heal:1.35},[
  ['Antitoxin','Trail Remedy cleanses and heals more strongly.',{heal:1.65,cure:true}],
  ['Shared Remedy','Trail Remedy heals and cleanses the living party for less per ally.',{target:'all_allies',heal:.75,mp:13}]],
  ['slayer_trap','Hunter’s Snare',{mp:13}],['scout','escape','potions','lastStand','camp']]
 ],
 Warden:[
 ['Bulwark','Oakbound Armor','def',5,'warden_guard','Bulwark Ward',{mp:7},[
  ['Shield Circle','Bulwark Ward guards the whole party with a brief ward.',{target:'all_allies',ward:1,mp:12}],
  ['Oakbound Sanctuary','Bulwark Ward restores some HP and wards one ally longer.',{heal:.8,ward:3,mp:9}]],
  ['iron_wall','Living Rampart',{mp:15}],['openingGuard','guarded','physDef','lastStand','openingWard']],
 ['Nature & Runes','Deep Roots','maxHp',22,'field_medicine','Root Remedy',{mp:8,heal:1.4},[
  ['Roots of Renewal','Root Remedy restores more health to one ally.',{heal:2.0}],
  ['Runic Renewal','Root Remedy heals and cleanses the party at reduced strength.',{target:'all_allies',heal:.75,mp:12}]],
  ['rune_bastion','Ancient Rune',{mp:15}],['healing','magicDef','camp','potions','mp']]
 ],
 Duelist:[
 ['Blade Mastery','Honed Edge','atk',5,'riposte_cut','Precision Cut',{mp:6,power:1.2},[
  ['Double Cut','Precision Cut strikes twice at reduced power per hit.',{hits:2,power:.86,mp:9}],
  ['Piercing Riposte','Precision Cut marks its victim and gains critical chance.',{mark:2,critBonus:20,mp:8}]],
  ['single_focus','Perfect Thrust',{mp:12}],['physical','single','wounded','killHp','marked']],
 ['Evasion & Counterattack','Fleet Footwork','eva',7,'feint','Baiting Lunge',{mp:6,power:1.05},[
  ['Disarming Feint','Baiting Lunge has a stronger interrupt chance.',{stunChance:.8,bossStunChance:.3}],
  ['Vampiric Feint','Baiting Lunge drains vitality and reaches the rear.',{lifesteal:.25,ranged:true,stunChance:.25,mp:9}]],
  ['steady_rhythm','Duelist’s Rhythm',{mp:11}],['healthy','charged','openingGuard','lastStand','killMp']]
 ],
 Shaman:[
 ['Stormcraft','Storm Focus','mag',5,'storm_binding','Storm Spark',{mp:8,power:1.3},[
  ['Chain Spark','Storm Spark spreads to the whole enemy formation and delays it.',{target:'all_enemies',power:.8,delay:true,stunChance:0,bossStunChance:0,mp:13}],
  ['Thunder Spear','Storm Spark gains damage and a strong chance to interrupt one foe.',{power:1.65,stunChance:.8,bossStunChance:.3,mp:11}]],
  ['thunder_rite','Storm of Ancestors',{mp:17}],['magic','charged','area','killMp','wounded']],
 ['Spirit Magic','Spirit Well','maxMp',16,'spirit_mend','Spirit Remedy',{mp:8,heal:1.65},[
  ['Cleansing Spirit','Spirit Remedy removes poison and other ailments.',{cure:true}],
  ['Shared Spirit','Spirit Remedy heals all living allies for less per ally.',{target:'all_allies',heal:.8,mp:12}]],
  ['spirit_conduit','Ancestral Conduit',{mp:15}],['healing','openingWard','magicDef','camp','potions']]
 ]
};
const PERK_NAMES41={marked:'Exploit the Mark',rear:'Flanking Instinct',wounded:'Finish the Wounded',charged:'Break the Charge',single:'Single Focus',area:'Wide Reach',physical:'Weapon Expertise',magic:'Spell Attunement',healthy:'First Blood',healing:'Healing Grace',guarded:'Unyielding Guard',physDef:'Stone Skin',magicDef:'Spell Resistance',lastStand:'Last Stand',openingWard:'Prepared Ward',openingGuard:'Ready Stance',killMp:'Victory’s Focus',killHp:'Victory’s Vigor',potions:'Resourceful',scout:'Trailcraft',escape:'Elusive',camp:'Camp Steward',hp:'Vitality',mp:'Deep Reservoir'};
function registerTreeSkill41(id,spec){
 const [source,name,patch]=spec,base=SKILLS[source];if(!base)throw Error('Unknown tree skill '+source);
 SKILLS[id]={...base,...patch,id,name,sourceSkill41:source,desc:patch.desc||base.desc};
 SKILL_TYPES[id]=patch.element41||SKILL_TYPES[source]||(base.stat==='mag'?'arcane':'slash');
 if(SKILL_STATUS[source])SKILL_STATUS[id]=SKILL_STATUS[source];
}
for(const [role,paths] of Object.entries(DESIGNS41)){
 PATHS41[role]=paths.map(p=>p[0]);TREES41[role]=[];
 paths.forEach((p,lane)=>{
  const [path,root,stat,bonus,source,title,patch,evolutions,advanced,perks]=p;
  const prefix='t41_'+role.toLowerCase()+'_'+lane+'_',core=prefix+'core_skill',advancedId=prefix+'advanced_skill';
  registerTreeSkill41(core,[source,title,patch]);registerTreeSkill41(advancedId,advanced);
  const add=(suffix,level,type,name,extra={})=>TREES41[role].push({id:prefix+suffix,level,type,name,discipline:lane,max:1,...extra});
  add('root',1,'passive',root,{stat,perRank:bonus,desc:'Gain +'+bonus+' '+({maxHp:'maximum HP',maxMp:'maximum MP'}[stat]||stat.toUpperCase())+'.'});
  add('core',3,'skill',title,{skillId:core,requires:prefix+'root',desc:SKILLS[core].desc});
  evolutions.forEach(([name,desc,variant],i)=>add('evolve'+i,5,'evolution',name,{requires:prefix+'core',choice:prefix+'evolve',skillId:core,variant,desc}));
  const stages=[['support',6],['tactics',8],['mastery',12],['signature',15],['apex',18]];
  stages.forEach(([suffix,level],i)=>{
   const key=perks[i],desc=PERKS41[key]?.[0];if(!desc)throw Error('Unknown perk '+key);
   const req=i===0?{requiresAny:[prefix+'evolve0',prefix+'evolve1']}:{requires:prefix+({1:'support',2:'advanced',3:'mastery',4:'signature'}[i])};
   add(suffix,level,'perk',PERK_NAMES41[key],{perk:key,desc,...req});
  });
  add('advanced',10,'skill',SKILLS[advancedId].name,{skillId:advancedId,requires:prefix+'tactics',desc:SKILLS[advancedId].desc});
 });
}
function renovatedTree41(h){return h?.treeVersion41===TREE_VERSION41;}
function treeDefinitions(h){return renovatedTree41(h)?TREES41[h.role]||[]:SKILL_TREES[h?.role]||[];}
function talent41(h,id){return renovatedTree41(h)&&h.tree?.[id]===1;}
function perk41(h,key){return renovatedTree41(h)?treeDefinitions(h).reduce((sum,n)=>sum+(n.perk===key&&talent41(h,n.id)?PERKS41[key][1]:0),0):0;}
function treeNodeById41(h,id){return treeDefinitions(h).find(n=>n.id===id);}
function competingEvolution41(h,n){return !!(n.choice&&treeDefinitions(h).some(p=>p.id!==n.id&&p.choice===n.choice&&talent41(h,p.id)));}
function talentRequirements41(h,n){
 return h.lv>=n.level&&(!n.requires||talent41(h,n.requires))&&(!n.requiresAny||n.requiresAny.some(id=>talent41(h,id)))&&!competingEvolution41(h,n);
}
function treeReq41(h,n){
 const label=id=>treeNodeById41(h,id)?.name||id;
 return ['Character Level '+n.level,...(n.requires?['Learn '+label(n.requires)]:[]),...(n.requiresAny?['Learn either '+n.requiresAny.map(label).join(' or ')]:[]),...(n.choice?['Choose one evolution (the other becomes unavailable)']:[])].join(' · ');
}
function heroSkill41(h,id){
 const base=SKILLS[id];if(!base||!renovatedTree41(h))return base;
 const n=treeDefinitions(h).find(n=>n.type==='evolution'&&n.skillId===id&&talent41(h,n.id));
 return n?{...base,...n.variant,name:n.name,desc:n.desc,evolved41:true}:base;
}
function attackTalentMultiplier41(h,sk,e){
 if(!renovatedTree41(h))return 1;
 const magic=sk?.stat==='mag',group=sk?.target==='all_enemies',st=getHeroStats(h);
 const value=(e.markHits>0?perk41(h,'marked'):0)+(e.row==='back'?perk41(h,'rear'):0)+(e.hp<=e.maxHp*.5?perk41(h,'wounded'):0)+(e.charging?perk41(h,'charged'):0)+(sk&&!group?perk41(h,'single'):0)+(group?perk41(h,'area'):0)+perk41(h,magic?'magic':'physical')+(h.hp>st.maxHp*.5?perk41(h,'healthy'):0);
 return 1+Math.min(.45,value);
}
function defenseTalentMultiplier41(h,magic){
 if(!renovatedTree41(h))return 1;
 const value=(battle.defending.has(h.id)?perk41(h,'guarded'):0)+perk41(h,magic?'magicDef':'physDef')+(h.hp<=getHeroStats(h).maxHp*.5?perk41(h,'lastStand'):0);
 return 1-Math.min(.35,value);
}
function healTalent41(h,amount){return Math.floor(amount*(1+perk41(h,'healing')));}
function partyPerk41(key){return state.party.some(h=>h.hp>0&&perk41(h,key)>0);}
function normalizeTree41(h){
 if(!renovatedTree41(h))return;
 const old=h.tree&&typeof h.tree==='object'?h.tree:{};
 const legal={};for(const n of [...treeDefinitions(h)].sort((a,b)=>a.level-b.level)){
  if(old[n.id]!==1||n.level>h.lv||n.requires&&!legal[n.requires]||n.requiresAny&&!n.requiresAny.some(id=>legal[id])||n.choice&&treeDefinitions(h).some(p=>p.choice===n.choice&&legal[p.id]))continue;
  legal[n.id]=1;
 }
 h.tree=legal;
 // Tree-only techniques must agree with the purchased nodes, never the global catalog.
 const owned=new Set(treeDefinitions(h).filter(n=>n.type==='skill'&&legal[n.id]).map(n=>n.skillId));
 h.skills=h.skills.filter(id=>typeof id==='string'&&(!id.startsWith('t41_')||owned.has(id)));
 for(const id of owned)if(!h.skills.includes(id))h.skills.push(id);
 h.trainedSkills={...(h.trainedSkills||{})};for(const id of owned)h.trainedSkills[id]=true;
 for(const id of Object.keys(h.trainedSkills))if(id.startsWith('t41_')&&!owned.has(id))delete h.trainedSkills[id];
}
function legacyRefund41(h){
 const refundable=[],retained=[];
 for(const n of SKILL_TREES[h.role]||[]){
  const paid=Math.max(0,Math.min(n.max,Math.floor(Number(h.tree?.[n.id])||0)));if(!paid)continue;
  if(n.type==='skill'&&h.skills.includes(n.skillId)&&!h.trainedSkills?.[n.skillId])retained.push(n);
  else refundable.push({n,paid});
 }
 return {points:refundable.reduce((s,e)=>s+e.paid,0),refundable,retained};
}
function migrateTree41(index){
 const h=state?.party[index];if(!h||battle||renovatedTree41(h)||!questCanAct())return false;
 const {points,refundable,retained}=legacyRefund41(h);
 if(!window.confirm('Convert '+h.name+' to the new two-path tree? Refund '+points+' spent points for free. Old training bonuses and tree-earned techniques are removed; spells learned separately, class promotion, XP, gear and current progress remain. '+(retained.length?'Legacy techniques without ownership records stay learned and their points are not refunded. ':'' )+'You cannot reverse this conversion except by restoring an older named save.'))return false;
 for(const {n} of refundable)if(n.type==='skill'&&h.trainedSkills?.[n.skillId]){h.skills=h.skills.filter(id=>id!==n.skillId);delete h.trainedSkills[n.skillId];}
 h.tree={};h.sp=Math.max(0,Number(h.sp)||0)+points;h.treeVersion41=TREE_VERSION41;
 const st=getHeroStats(h);h.hp=Math.min(h.hp,st.maxHp);h.mp=Math.min(h.mp,st.maxMp);
 saveGame(false);openPartySection('tree',index);renderPartyStrip();return true;
}

// Presentation: actual dependency rows, including both sides of each exclusive
// evolution fork. The detail panel names the immediate parent and descendants.
function talentState41(h,n){
 if(talent41(h,n.id))return 'mastered';
 if(competingEvolution41(h,n))return 'excluded';
 return talentRequirements41(h,n)?'available':'locked';
}
function talentIcon41(n){
 if(n.type==='evolution')return '✦';
 if(n.type==='skill')return treeIcon(n);
 if(n.type==='passive')return TREE_STAT_ICONS[n.stat]||'✦';
 return {marked:'🎯',rear:'🏹',wounded:'⚔',charged:'ϟ',single:'◆',area:'✺',physical:'⚔',magic:'✦',healthy:'☀',healing:'♥',guarded:'⛨',physDef:'⛨',magicDef:'✦',lastStand:'♥',openingWard:'☀',openingGuard:'⛨',killMp:'◉',killHp:'♥',potions:'⚗',scout:'◈',escape:'➶',camp:'♨',hp:'♥',mp:'◉'}[n.perk]||'✦';
}
function talentNodeHTML41(h,n,focus){
 const status=talentState41(h,n),label={mastered:'Learned',available:'Available',locked:'Locked',excluded:'Other choice selected'}[status],symbol={mastered:'✓',available:'◇',locked:'🔒',excluded:'×'}[status];
 return '<button type="button" class="graph-node talent-node41 '+status+(focus===n.id?' selected':'')+'" data-node="'+n.id+'" aria-pressed="'+(focus===n.id)+'" onclick="focusTreeNode(\''+n.id+'\')" title="'+escapeSaveText(treeReq41(h,n))+'"><span class="graph-medallion" aria-hidden="true">'+talentIcon41(n)+'<i>'+symbol+'</i></span><span class="graph-node-copy"><b>'+escapeSaveText(n.name)+'</b><small>'+label+' · Lv '+n.level+'</small><small>'+({passive:'Foundation',skill:'New technique',evolution:'Evolve technique',perk:'Passive talent'}[n.type])+'</small></span></button>';
}
function talentDetails41(h,n){
 const status=talentState41(h,n),requires=n.requires?[n.requires]:n.requiresAny||[],children=treeDefinitions(h).filter(p=>p.requires===n.id||p.requiresAny?.includes(n.id));
 const parent=requires.map(id=>treeNodeById41(h,id)).filter(Boolean),chosen=competingEvolution41(h,n);
 const sk=n.type==='skill'?heroSkill41(h,n.skillId):n.type==='evolution'?{...SKILLS[n.skillId],...n.variant,name:n.name,desc:n.desc}:null;
 const text=sk?skillDetails(sk):n.desc;
 const checks='<ul class="talent-checks41"><li class="'+(h.lv>=n.level?'met':'missing')+'">'+(h.lv>=n.level?'✓':'○')+' Character Level '+n.level+'</li>'+parent.map(p=>'<li class="'+(talent41(h,p.id)?'met':'missing')+'">'+(talent41(h,p.id)?'✓':'○')+' '+escapeSaveText(p.name)+'</li>').join('')+'</ul>';
 return '<div class="tree-detail-icon">'+talentIcon41(n)+'</div><h4 class="font-display">'+escapeSaveText(n.name)+'</h4><p class="talent-status41 '+status+'">'+({mastered:'✓ Learned',available:'◇ Available to learn',locked:'🔒 Locked',excluded:'× Other evolution chosen'}[status])+'</p><p class="tree-detail-description">'+escapeSaveText(text)+'</p>'+(sk?'<p>'+targetBadge(sk)+' · '+sk.mp+' MP</p>':'')+(n.type==='evolution'?'<p class="text-xs text-amber-200 mt-2">Changes '+escapeSaveText(SKILLS[n.skillId].name)+' in place. No additional combat button. The other evolution is exclusive until retraining.</p>':'')+'<h5 class="font-bold text-amber-100 mt-3">Requirements'+(n.requiresAny?' (either parent)':'')+'</h5>'+checks+(children.length?'<h5 class="font-bold text-amber-100 mt-3">Unlocks next</h5><ul class="talent-next41">'+children.map(p=>'<li>'+escapeSaveText(p.name)+' · Level '+p.level+'</li>').join('')+'</ul>':'<p class="text-xs text-zinc-300 mt-3">End of this path.</p>')+'<button class="gold-btn graph-buy mt-3" onclick="spendSkillPoint('+selectedTreeHero+',\''+n.id+'\')" '+(status==='available'&&h.sp>0?'':'disabled')+'>'+(status==='mastered'?'Learned':chosen?'Alternative chosen':status==='locked'?'Requirements not met':h.sp<=0?'No skill points':'Learn · 1 SP')+'</button>';
}
function talentConnector41(h,from,to,kind='straight'){
 const active=from.some(n=>talent41(h,n.id))&&to.some(n=>talent41(h,n.id)),ready=from.some(n=>talent41(h,n.id));
 return '<div aria-hidden="true" class="talent-connector41 '+kind+(active?' complete':ready?' reachable':'')+'"><i></i></div>';
}
function talentTreeLayout41(h){
 const defs=treeDefinitions(h),key=h.id+'-'+h.role,focus=defs.find(n=>n.id===treeFocusByHero[key])||defs.find(n=>talentState41(h,n)==='available')||defs[0];
 treeFocusByHero[key]=focus.id;
 const stat=getHeroStats(h),bar=(label,v,max)=>'<div class="tree-resource"><span>'+label+'</span><b>'+Math.max(0,v)+'/'+max+'</b><i><em style="width:'+Math.max(0,Math.min(100,v/max*100))+'%"></em></i></div>';
 const branches=PATHS41[h.role].map((name,i)=>{
  const list=defs.filter(n=>n.discipline===i).sort((a,b)=>a.level-b.level),rows=[];
  for(const level of [...new Set(list.map(n=>n.level))]){
   const nodes=list.filter(n=>n.level===level),prior=rows.at(-1)?.nodes;
   rows.push({nodes,html:(prior?talentConnector41(h,prior,nodes,nodes.length===2?'fork':prior.length===2?'merge':'straight'):'')+'<div class="talent-tier41 '+(nodes.length===2?'talent-fork41':'')+'">'+nodes.map(n=>talentNodeHTML41(h,n,focus.id)).join('')+'</div>'});
  }
  return '<section class="graph-branch discipline-'+i+'"><h4>'+['⚔','✦'][i]+' '+name+'</h4>'+rows.map(r=>r.html).join('')+'</section>';
 }).join('');
 const promos=(PROMOTIONS[h.role]||[]).map(p=>'<span class="tree-promo-chip '+(h.promo===p.name?'chosen':'')+'">'+escapeSaveText(p.name)+(h.promo===p.name?' ✓':'')+'</span>').join('');
 return '<div class="progression-workbench talent-workbench41"><aside class="tree-hero-panel">'+portraitHTML(h,'portrait-feature')+'<button onclick="cycleHeroPortrait('+selectedTreeHero+')" class="nav-btn portrait-change">Change portrait</button><h3 class="font-display">'+escapeSaveText(h.name)+'</h3><p>'+escapeSaveText(h.promo||h.role)+' · Level '+h.lv+'</p>'+bar('HP',h.hp,stat.maxHp)+bar('MP',h.mp,stat.maxMp)+'<div class="tree-hero-stats">'+['atk','def','mag','res','spd','crit','eva'].map(k=>'<span>'+TREE_STAT_ICONS[k]+' '+k.toUpperCase()+' <b>'+stat[k]+(['crit','eva'].includes(k)?'%':'')+'</b></span>').join('')+'</div><div class="tree-available">Available SP <b>'+(h.sp||0)+' SP</b></div>'+(spellcaster(h)?'<p class="text-sky-200">'+(h.spellPicks||0)+' spell choices</p>':'')+'<p class="text-xs text-zinc-400">XP '+h.xp+'/'+h.nextXp+'</p>'+(inQuestTown()?'<button class="nav-btn rounded p-1.5 text-xs w-full mt-2" onclick="resetTraining('+selectedTreeHero+')">Retrain · 90G · '+Math.max(0,2-(h.respecs||0))+' left</button>':'')+'</aside><main class="tree-board"><h3 class="font-display">'+escapeSaveText(h.role)+' — Skill Tree</h3><p class="tree-subtitle">Two paths · one point per talent · choose either evolution</p><div class="graph-branches talent-branches41">'+branches+'</div><div class="tree-specializations">'+promos+'<button class="gold-btn rounded px-3 py-2" onclick="openPartySection(\'promotion\','+selectedTreeHero+')">Compare class upgrades</button></div><details class="tree-guide"><summary>How skill trees work</summary><p>Earn one point each character level and an extra point on promotion. Follow connections to unlock the next talent. The two paths can be mixed freely. At Level 5, each path offers a mutually exclusive evolution of its technique; later talents accept either choice. Class upgrades and normal spell choices remain separate.</p></details></main><aside class="tree-details"><div id="tree-focus-details">'+talentDetails41(h,focus)+'</div><div class="tree-legend"><span>✓ Learned</span><span>◇ Available</span><span>🔒 Locked</span><span>× Other evolution chosen</span></div></aside></div>';
}
function legacyTreeBanner41(h){
 const refund=legacyRefund41(h);
 return '<section class="legacy-tree41"><h3 class="font-display text-amber-200">New skill paths available</h3><p>Keep your original training until you choose to convert. The new tree has two paths, one point per talent and ability evolutions. Convert free to refund <b>'+refund.points+' spent SP</b>; your existing unspent points, class, level, gear, XP and separately learned spells are retained.'+(refund.retained.length?' Some older techniques have no ownership records; those abilities remain known and their points are not refunded.':'')+'</p><button class="gold-btn rounded px-4 py-2" onclick="migrateTree41('+selectedTreeHero+')">Convert to new skill tree · Free</button></section>';
}
