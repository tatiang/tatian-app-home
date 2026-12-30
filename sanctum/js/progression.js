// v3.4 · Original additional archetypes, specialization techniques, portrait atlas and tree metadata.
// IDs, original promotion bonuses and original skill prerequisites are deliberately preserved.
const CLASS_GROWTH={Fighter:[7,2],Rogue:[5,2],Cleric:[5,4],Mage:[4,5],Ranger:[5,3],Warden:[7,3],Duelist:[5,2],Shaman:[5,5]};
const CLASS_PRIMARY={Fighter:[14,10,6,13,9],Rogue:[10,15,8,9,14],Cleric:[9,9,13,11,10],Mage:[6,10,15,8,11],Ranger:[11,13,9,10,12],Warden:[11,8,10,14,9],Duelist:[12,14,7,9,13],Shaman:[8,10,14,11,10]};
Object.assign(XP_MULTIPLIER,{Ranger:1.08,Warden:1.12,Duelist:1.02,Shaman:1.24});
function archetype(icon,role,color,maxHp,maxMp,stats,equip,skills){return {icon,role,color,maxHp,maxMp,base:Object.fromEntries(['atk','def','mag','res','spd','crit','eva'].map((k,i)=>[k,stats[i]])),equip,skills};}
Object.assign(CLASS_TEMPLATES,{
 Ranger:archetype('🏹','Ranged marks & scouting','#8bbf78',28,20,[10,6,8,7,13,10,10],{weapon:'ash_bow',armor:'leather_vest',offhand:null,accessory:null},['marked_shot']),
 Warden:archetype('🛡','Defense & protective rites','#70a6a2',34,18,[10,10,7,8,9,5,5],{weapon:'oak_mace',armor:'chainmail',offhand:'wood_shield',accessory:null},['warden_guard']),
 Duelist:archetype('⚔','Precision & dueling','#d17c82',28,16,[12,6,5,6,14,11,11],{weapon:'silver_rapier',armor:'leather_vest',offhand:null,accessory:null},['riposte_cut']),
 Shaman:archetype('✺','Spirit magic & adaptation','#b3a1df',26,22,[6,6,13,11,11,6,7],{weapon:'ash_staff',armor:'acolyte_robe',offhand:'silver_tome',accessory:null},['spirit_bolt','spirit_mend'])
});
Object.assign(ITEMS,{
 silver_rapier:{id:'silver_rapier',name:'Silversteel Rapier',type:'weapon',rarity:'common',atk:8,spd:1,crit:2,price:75,desc:'A light thrusting blade that rewards strength and dexterity in equal measure.'},
 ash_bow:{id:'ash_bow',name:'Ashwood Bow',type:'weapon',rarity:'common',atk:8,spd:2,crit:3,ranged:true,price:65,desc:'A balanced ranged weapon; normal attacks ignore rear formation and reach from either row.'},
 hunter_bow:{id:'hunter_bow',name:'Hunter’s Longbow',type:'weapon',rarity:'rare',atk:19,spd:3,crit:5,ranged:true,price:210,desc:'Ranged attacks ignore formation and row penalties.'},
 star_bow:{id:'star_bow',name:'Starforged Bow',type:'weapon',rarity:'epic',atk:28,spd:4,crit:8,ranged:true,price:490,desc:'Ranged attacks ignore formation and row penalties.'}
});
Object.assign(WEAPON_TYPES,{silver_rapier:'pierce',ash_bow:'pierce',hunter_bow:'pierce',star_bow:'pierce'});
MERCHANT_STOCK.push('silver_rapier','ash_bow','hunter_bow','star_bow');
// v3.4.1: retain innate class attack and level/promotion bonuses. Only the
// creation modifier is redirected by the equipped weapon; legacy saves without
// recorded creation modifiers keep their original attack rather than guessing.
// The effective ATK is shared by combat, auto-fight, equipment and merchant previews.
const WEAPON_SCALING={twin_daggers:{dex:2},shadow_dirk:{dex:2},sable_stiletto:{dex:2},ash_bow:{dex:2},hunter_bow:{dex:2},star_bow:{dex:2},silver_rapier:{str:1,dex:1},ash_staff:{int:2},frost_staff:{int:2},starfall_staff:{int:2},runeblade:{str:1,int:1},sun_mace:{str:1,int:1},aurora_mace:{str:1,int:1}};
function weaponScaling(id){return WEAPON_SCALING[ITEMS[id]?.baseId||id]||{str:2};}
function weaponScalingText(item){if(item?.type!=='weapon')return '';return 'Attack scaling: '+Object.entries(weaponScaling(item.id)).map(([k,v])=>k.toUpperCase()+' ×'+v).join(' + ');}
function weaponCreationAttackDelta(hero){
 const m=hero.creationMods;
 if(!m||!['str','dex','int'].every(k=>Number.isFinite(m[k])))return 0;
 const baseline=CLASS_TEMPLATES[hero.role].base.atk;
 const old=Math.max(1,baseline+2*m.str);
 const next=Math.max(1,baseline+Object.entries(weaponScaling(hero.equip?.weapon)).reduce((sum,[k,v])=>sum+v*m[k],0));
 return next-old;
}
// The bow and rapier catalog was added after the original rune generation pass.
for(const id of ['silver_rapier','ash_bow','hunter_bow','star_bow']){
 const base=ITEMS[id];
 for(const [key,rune] of Object.entries(RUNES)){
  if(!rune.slots.includes('weapon'))continue;
  const variant={...base,id:id+'__'+key,baseId:id,rune:key,name:base.name+' · '+rune.name,price:base.price+rune.cost,desc:base.desc+' Enchanted: '+rune.name+'.'};
  for(const [stat,n] of Object.entries(rune.bonus))variant[stat]=(variant[stat]||0)+n;
  ITEMS[variant.id]=variant;
 }
}
const PORTRAIT_ROLES=['Fighter','Rogue','Cleric','Mage','Ranger','Warden','Duelist','Shaman'];
function portraitIndex(h){return Number.isInteger(h?.portrait)&&h.portrait>=0&&h.portrait<8?h.portrait:Math.max(0,PORTRAIT_ROLES.indexOf(h?.role));}
function portraitHTML(h,extra=''){const i=portraitIndex(h);return '<span role="img" aria-label="'+escapeSaveText(h.name||h.role)+' portrait" class="hero-portrait '+extra+'" style="--portrait-x:'+(i%4*100/3)+'%;--portrait-y:'+Math.floor(i/4)*100+'%;--portrait-color:'+CLASS_TEMPLATES[h.role].color+'">'+CLASS_TEMPLATES[h.role].icon+'</span>';}
function cycleDraftPortrait(i){const h=charDraft[i];if(!h)return;h.portrait=(portraitIndex(h)+1)%8;renderCharCreate();}
function cycleHeroPortrait(i){if(!state||battle||!state.party[i])return;const h=state.party[i];h.portrait=(portraitIndex(h)+1)%8;saveGame(false);renderPartyStrip();openModal('party');}
function addTechnique(id,name,mp,target,stat,desc,effect={},type){SKILLS[id]={id,name,mp,target,stat,desc,...effect};if(type)SKILL_TYPES[id]=type;}
addTechnique('marked_shot','Mark Prey',7,'enemy','atk','Precision shot. Marks the enemy for two later damaging actions (+20% damage each); works from the rear.',{power:1.05,mark:2,ranged:true},'pierce');
addTechnique('warden_guard','Sheltering Ward',7,'ally','def','Guard and ward one ally against physical and magical damage.',{guard:true,ward:2});
addTechnique('riposte_cut','Feinting Cut',6,'enemy','atk','Quick attack with a chance to interrupt; ignores protected rear formation.',{power:1.15,stunChance:.45,bossStunChance:.15,ranged:true},'slash');
addTechnique('spirit_bolt','Spirit Bolt',5,'enemy','mag','Reliable radiant damage.',{power:1.25},'holy');
addTechnique('spirit_mend','Spirit Mend',8,'ally','mag','Restore an ally’s health; usable outside combat.',{heal:1.65,field:'heal'});
addTechnique('battle_orders','Battle Orders',12,'all_allies','atk','Bring all unacted allies ahead of enemies this round and guard them.',{advance:true,guard:true});
addTechnique('cut_the_threads','Cut the Threads',12,'all_enemies','atk','Weak area strike; delays unacted enemies and disrupts their attacks.',{power:.82,delay:true,stunChance:.35,bossStunChance:.12},'pierce');
addTechnique('judgment_seal','Judgment Seal',13,'enemy','mag','Radiant strike marks and can interrupt one foe.',{power:1.55,mark:2,stunChance:.5,bossStunChance:.18},'holy');
addTechnique('borrowed_time','Borrowed Time',14,'all_allies','mag','Move unacted allies ahead of enemies this round; restore 3 MP to each living ally.',{advance:true,manaRestore:3});
addTechnique('deadeye','Deadeye',14,'enemy','atk','High critical ranged precision shot that marks the target.',{power:1.85,critBonus:25,ranged:true,mark:2},'pierce');
addTechnique('wild_hunt','Call the Hunt',14,'enemy','atk','Two strikes from ranger and spirit beast, including against rear targets.',{power:.95,hits:2,ranged:true,mark:1},'pierce');
addTechnique('slayer_trap','Slayer’s Snare',12,'enemy','atk','Ranged trap; strong interrupt and mark, even against a guardian.',{power:1.15,stunChance:.8,bossStunChance:.3,mark:2,ranged:true},'pierce');
addTechnique('fortress','Fortress',14,'all_allies','def','Guard the whole party, ward against magic and restore modest health.',{heal:.65,guard:true,ward:2});
addTechnique('rune_bastion','Rune Bastion',14,'all_allies','mag','Ward the whole party for three turns and cleanse ailments.',{ward:3,cure:true});
addTechnique('rooted_oath','Rooted Oath',13,'all_allies','def','Guard the whole party and restore health using DEF.',{heal:1.05,guard:true});
addTechnique('blade_duel','Perfect Form',13,'enemy','atk','Two accurate sword cuts, high critical chance and rear reach.',{power:1.02,hits:2,critBonus:18,ranged:true},'slash');
addTechnique('spellblade_arc','Spellblade Arc',12,'all_enemies','atk','Channel lightning through a blade; physical attack stat, lightning affinity.',{power:1.05,delay:true},'lightning');
addTechnique('daring_gambit','Daring Gambit',12,'enemy','atk','Disrupt foe and drain vitality; reaches the enemy rear.',{power:1.55,stunChance:.65,bossStunChance:.22,lifesteal:.25,ranged:true},'pierce');
addTechnique('spirit_crossing','Spirit Crossing',16,'all_allies','mag','Heal the living, revive fallen allies and remove ailments.',{heal:1.2,reviveAll:true,cure:true});
addTechnique('thunder_rite','Thunder Rite',16,'all_enemies','mag','Lightning hits the whole enemy formation and delays unacted enemies.',{power:1.35,delay:true},'lightning');
addTechnique('spirit_conduit','Spirit Conduit',14,'all_allies','mag','Restore 3 MP to each living ally and grant magic protection.',{manaRestore:3,ward:2});
addTechnique('sunder_guard','Sunder Guard',11,'enemy','atk','Break defenses and mark a foe for the next two damaging actions.',{power:1.2,mark:2},'blunt');
addTechnique('field_medicine','Field Medicine',10,'ally','mag','Restore modest health and cleanse poison and ailments.',{heal:1.25,cure:true,field:'heal'});
addTechnique('storm_binding','Storm Binding',13,'enemy','mag','Lightning strike with a strong chance to interrupt.',{power:1.4,stunChance:.7,bossStunChance:.25},'lightning');
addTechnique('steady_rhythm','Steady Rhythm',10,'all_allies','atk','Grant brief guards and move unacted allies forward.',{guard:true,advance:true});
addTechnique('ambush_volley','Ambush Volley',15,'all_enemies','atk','Ranged volley that marks every surviving enemy once.',{power:1.0,ranged:true,mark:1},'pierce');
addTechnique('single_focus','Single Focus',11,'enemy','atk','Strong precise single target strike and brief interruption.',{power:1.5,critBonus:20,stunChance:.35,bossStunChance:.12},'slash');
function specialization(name,desc,bonus,skill){return {name,desc,bonus,skill};}
PROMOTIONS.Fighter.push(specialization('Warlord','Tempo commander · guard allies and reorder the initiative queue.',{atk:4,def:4,spd:4,mp:8},'battle_orders'));
PROMOTIONS.Rogue.push(specialization('Saboteur','Disrupt groups and delay dangerous enemies rather than relying on critical hits.',{atk:4,spd:5,mp:10},'cut_the_threads'));
PROMOTIONS.Cleric.push(specialization('Inquisitor','Radiant damage, marks and interrupts; trades mass revival for offensive support.',{mag:7,res:4,spd:3},'judgment_seal'));
PROMOTIONS.Mage.push(specialization('Chronomancer','Initiative manipulation and shared mana; lower immediate burst damage.',{mag:6,spd:6,mp:15},'borrowed_time'));
Object.assign(PROMOTIONS,{
 Ranger:[specialization('Marksman','Focused critical precision and sustained marked shots.',{atk:6,crit:8,spd:3},'deadeye'),specialization('Beastmaster','A spirit beast joins each signature double strike; expose targets for allies.',{atk:5,hp:16,mp:8},'wild_hunt'),specialization('Monster Hunter','Disrupt charging foes with snares; expose priority targets.',{atk:4,res:5,spd:4},'slayer_trap')],
 Warden:[specialization('Sentinel','Defend the formation and absorb sustained aggression.',{def:7,hp:20,res:3},'fortress'),specialization('Runekeeper','Magic wards and cleansing against spell-heavy encounters.',{mag:6,res:7,mp:12},'rune_bastion'),specialization('Wild Guardian','DEF-based recovery and guard in a durable frontline build.',{def:5,mag:3,hp:14,mp:10},'rooted_oath')],
 Duelist:[specialization('Swordmaster','Precision chains and lethal critical hits.',{atk:7,crit:7,spd:3},'blade_duel'),specialization('Spellblade','Elemental weapon techniques and initiative disruption.',{atk:6,mag:4,mp:10},'spellblade_arc'),specialization('Swashbuckler','Interrupt, evade and recover health through daring strikes.',{atk:4,eva:9,spd:5},'daring_gambit')],
 Shaman:[specialization('Spiritwalker','Group recovery, revival and cleansing.',{mag:8,res:4,mp:14},'spirit_crossing'),specialization('Stormcaller','Lightning damage and formation-wide turn delays.',{mag:9,spd:3,mp:12},'thunder_rite'),specialization('Mystic','Mana-sharing and protective spirit magic.',{mag:5,res:6,mp:20},'spirit_conduit')]
});
STARTER_SPELLS.Shaman=['spirit_bolt','spirit_mend'];
const shamanTiers=[['spirit_bolt','spirit_mend','purify'],['lightning_arc','guardian_spirit','reveal_secrets'],['radiant_pulse','storm_binding','cleansing_wave'],['time_distortion','resurrection','mana_ward'],['radiant_judgment','star_lance'],['celestial_chain','stormglass']];
SPELL_TIERS.forEach((t,i)=>{t.Shaman=shamanTiers[i]||[];});
const TREE_DISCIPLINES={
 Fighter:['Vanguard','Weapon Mastery','Battle Discipline'],Rogue:['Shadowcraft','Precision','Subterfuge'],Cleric:['Protection','Devotion','Judgment'],Mage:['Warding','Destruction','Spellcraft'],
 Ranger:['Survival','Marksmanship','Hunting'],Warden:['Bulwark','Renewal','Rune Lore'],Duelist:['Footwork','Swordplay','Trickery'],Shaman:['Spirit Wards','Stormcraft','Restoration']
};
function passive(id,tier,name,stat,perRank,max=3,extra={}){return {id,tier,name,type:'passive',stat,perRank,max,desc:'+'+perRank+' '+({maxHp:'Max HP',maxMp:'Max MP'}[stat]||stat.toUpperCase())+' per skill level.',...extra};}
function techniqueNode(id,tier,skillId,extra={}){return {id,tier,name:SKILLS[skillId].name,max:1,type:'skill',skillId,desc:SKILLS[skillId].desc,...extra};}
const newTreeData={
 Ranger:[['rgr_vigor','Trail Endurance','maxHp',12,'field_medicine'],['rgr_aim','Steady Aim','atk',3,'ambush_volley'],['rgr_track','Hunter’s Instinct','crit',4,'sunder_guard']],
 Warden:[['wdn_armor','Oakbound Armor','def',3,'iron_wall'],['wdn_health','Deep Roots','maxHp',15,'field_medicine'],['wdn_rune','Rune Lore','res',3,'mana_ward']],
 Duelist:[['duel_step','Fleet Footwork','eva',4,'feint'],['duel_blade','Honed Edge','atk',3,'single_focus'],['duel_trick','Cunning','spd',3,'sunder_guard']],
 Shaman:[['sh_ward','Spirit Ward','res',3,'guardian_spirit'],['sh_storm','Storm Focus','mag',3,'storm_binding'],['sh_well','Spirit Well','maxMp',12,'cleansing_wave']]
};
for(const [role,defs] of Object.entries(newTreeData)){
 SKILL_TREES[role]=defs.flatMap(([id,name,stat,amount,skill],i)=>[passive(id,1,name,stat,amount,3,{discipline:i}),techniqueNode(id+'_tech',2,skill,{discipline:i,requires:id}),passive(id+'_master',5,name+' Mastery',stat,amount+1,3,{discipline:i,requires:id})]);
}
const legacyDisc={Fighter:{f_guard:0,f_vigor:0,f_wall:0,f_legend:0,f_beacon:0,f_might:1,f_cleave:1,f_storm:1,f_fury:1,f_ult:1,f_disarm:2},Rogue:{r_agil:0,r_shadow:0,r_legend:0,r_keen:1,r_edge:1,r_phantom:1,r_veil:1,r_ult:1,r_feint:2,r_pathfinder:2,r_blades:2,r_rally:2},Cleric:{c_ward:0,c_templar:0,c_resolve:0,c_legend:0,c_faith:1,c_pulse:1,c_ult:1,c_mana:2,c_oracle:2,c_channel:2,c_camp:2},Mage:{m_mana:0,m_fire:0,m_warlock:0,m_blood:0,m_focus:1,m_archmage:1,m_storm:1,m_ult:1,m_haste:2,m_legend:2}};
const sharedThird={Fighter:['f_discipline','Battle Rhythm','spd',2,'steady_rhythm'],Rogue:['r_disrupt','Saboteur Training','eva',3,'sunder_guard'],Cleric:['c_judgment','Radiant Focus','res',3,'radiant_spear'],Mage:['m_channel','Channeling','maxMp',10,'storm_binding']};
for(const [role,def] of Object.entries(sharedThird)){
 for(const n of SKILL_TREES[role])n.discipline=legacyDisc[role][n.id]??2;
 const [id,name,stat,amount,skill]=def;
 // Three branches: these are new optional prerequisite chains. Old nodes never acquire new prerequisites.
 SKILL_TREES[role].push(passive(id,1,name,stat,amount,2,{discipline:2}),techniqueNode(id+'_tech',3,skill,{discipline:2,requires:id}));
}
const thirdBranches={Fighter:['Warlord','f_discipline','f_warlord','def',4],Rogue:['Saboteur','r_disrupt','r_saboteur','spd',3],Cleric:['Inquisitor','c_judgment','c_inquisitor','mag',4],Mage:['Chronomancer','m_channel','m_chrono','maxMp',15]};
for(const [role,[promo,req,id,stat,n]] of Object.entries(thirdBranches)){
 SKILL_TREES[role].push(passive(id,4,promo+' Mastery',stat,n,3,{promo,requires:req,discipline:2}),passive(id+'_deep',6,promo+' Ascendance',stat,n+1,2,{promo,requires:id,discipline:2}));
}
for(const role of Object.keys(newTreeData)){
 PROMOTIONS[role].forEach((p,i)=>{
 const lane={Ranger:[1,2,0],Warden:[0,2,1],Duelist:[1,2,0],Shaman:[2,1,0]}[role][i];
 const root=newTreeData[role][lane][0],id=root+'_promo';
 SKILL_TREES[role].push(passive(id,4,p.name+' Mastery',newTreeData[role][lane][2],newTreeData[role][lane][3]+2,3,{promo:p.name,requires:root,discipline:lane}),passive(id+'_deep',6,p.name+' Ascendance',newTreeData[role][lane][2],newTreeData[role][lane][3]+3,2,{promo:p.name,requires:id,discipline:lane}));
 });
}
function isRangedHero(h,sk){return !!sk?.ranged||(!sk&&!!ITEMS[h.equip.weapon]?.ranged)||['Rogue','Duelist'].includes(h.role);}
function scoutHero(h){return h.hp>0&&['Rogue','Ranger'].includes(h.role);}

function rangedAttack(h,sk){return !!sk?.ranged||(!sk&&!!ITEMS[h.equip.weapon]?.ranged);}
