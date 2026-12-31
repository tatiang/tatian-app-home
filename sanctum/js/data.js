// Sanctum shared classic-script runtime; load in index.html order.
/* ============================================================================
   2. GAME DATA: ITEMS, SKILLS, MONSTERS, FLOORS
   ============================================================================ */
const ITEMS = {
  scroll_return:{id:'scroll_return',name:'Scroll of Sanctuary',type:'scroll',rarity:'uncommon',returnGate:true,target:'field',price:120,desc:'Any conscious character may read this once outside combat to transport the whole party to the current floor’s upward stairs and town gate. No MP cost.'},
  scroll_mend:{id:'scroll_mend',name:'Scroll of Mending',type:'scroll',rarity:'common',healHp:75,target:'ally',price:45,desc:'Restore 75 HP to one living ally. Any class, combat or exploration. Single use; no MP.'},
  scroll_purify:{id:'scroll_purify',name:'Scroll of Purification',type:'scroll',rarity:'uncommon',cure:true,target:'ally',price:32,desc:'Cure poison on one living ally. Any class, combat or exploration. Single use; no MP.'},
  scroll_flame:{id:'scroll_flame',name:'Scroll of Flame Bolt',type:'scroll',rarity:'common',scrollDamage:60,element:'fire',target:'enemy',price:55,desc:'Fixed 60 base fire damage to one enemy, reduced by RES and affected by affinities. Any class; combat only. Single use; no MP.'},
  scroll_frost:{id:'scroll_frost',name:'Scroll of Frost Nova',type:'scroll',rarity:'rare',scrollDamage:90,element:'frost',target:'all_enemies',price:125,desc:'Fixed 90 base frost damage to every living enemy, reduced by RES and affected by affinities. Any class; combat only. Single use; no MP.'},
  scroll_meteor:{id:'scroll_meteor',name:'Scroll of Falling Stars',type:'scroll',rarity:'epic',scrollDamage:175,element:'fire',target:'all_enemies',price:350,desc:'Fixed 175 base fire damage to every living enemy, reduced by RES and affected by affinities. Any class; combat only. Single use; no MP.'},
  scroll_rebirth:{id:'scroll_rebirth',name:'Scroll of Rebirth',type:'scroll',rarity:'rare',revive:true,target:'ally',price:150,desc:'Revive one fallen ally at 50% HP. Any class, combat or exploration. Single use; no MP.'},
  scroll_shadowstep:{id:'scroll_shadowstep',name:'Tome of Shadow Recall',type:'scroll',rarity:'rare',learn:'shadow_recall',roles:['Rogue'],minLevel:4,price:280,target:'field',desc:'Permanently teaches a Level 4+ Rogue Shadow Recall (12 MP), returning the whole party to the current floor’s upward stairs outside combat. Consumed on learning; no existing skill is replaced.'},
  scroll_storm:{id:'scroll_storm',name:'Tome of Stormbrand',type:'scroll',rarity:'epic',learn:'stormbrand',roles:['Mage'],minLevel:8,price:440,target:'enemy',desc:'Permanently teaches a Level 8+ Mage Stormbrand, a powerful single-target lightning spell (18 MP). Consumed on learning; no existing spell is replaced.'},
  scroll_lifeward:{id:'scroll_lifeward',name:'Tome of Lifeward',type:'scroll',rarity:'epic',learn:'lifeward',roles:['Cleric'],minLevel:8,price:440,target:'all_allies',desc:'Permanently teaches a Level 8+ Cleric Lifeward, healing and warding all living allies (20 MP). Consumed on learning; no existing spell is replaced.'},
  sealed_scroll:{id:'sealed_scroll',name:'Sealed Arcane Scroll',type:'scroll',rarity:'rare',price:85,desc:'Unidentified. Take to the town blacksmith to reveal its fixed identity for 25G.'},
  wayfarer_blade:{id:'wayfarer_blade',name:'Wayfarer Blade',type:'weapon',rarity:'uncommon',atk:11,spd:2,desc:'A balanced blade left by an experienced explorer.',price:92},
  oakward_charm:{id:'oakward_charm',name:'Oakward Charm',type:'accessory',rarity:'uncommon',res:4,hp:8,desc:'A small ward carved from ancient oak.',price:84},
  ashguard_mail:{id:'ashguard_mail',name:'Ashguard Mail',type:'armor',rarity:'rare',def:10,res:4,desc:'Chain rings hardened in the ash halls.',price:165},
  sable_stiletto:{id:'sable_stiletto',name:'Sable Stiletto',type:'weapon',rarity:'rare',atk:17,crit:6,spd:3,desc:'A narrow black blade balanced for quick strikes.',price:195},
  moonstone_buckler:{id:'moonstone_buckler',name:'Moonstone Buckler',type:'offhand',rarity:'rare',def:14,res:9,desc:'A silver shield that repels hostile spells.',price:315},
  astral_locket:{id:'astral_locket',name:'Astral Locket',type:'accessory',rarity:'epic',mag:10,res:10,mp:12,desc:'A fragment of starlight held inside a silver locket.',price:380},
  cartographer_compass:{id:'cartographer_compass',name:'Ilyra’s Compass',type:'accessory',rarity:'uncommon',eva:5,spd:2,desc:'A steady needle guides quick reflexes.',price:100},
  lanternkeeper_seal:{id:'lanternkeeper_seal',name:'Lanternkeeper’s Seal',type:'accessory',rarity:'rare',res:9,mp:15,desc:'A ward engraved with the names of the dead.',price:240},
  crown_remembrance:{id:'crown_remembrance',name:'Crown of Remembrance',type:'accessory',rarity:'legendary',def:10,res:18,hp:42,mp:22,desc:'The restored crown protects the bearer. A memorial to the kingdom, not a claim to rule.',price:850},
  crown_embers:{id:'crown_embers',name:'Crown of Embers',type:'accessory',rarity:'legendary',atk:13,mag:13,crit:8,spd:3,desc:'The reforged crown strengthens offense and initiative without defensive bonuses.',price:850},
  copper_signet:{id:'copper_signet',name:'Copper Company Signet',type:'accessory',rarity:'rare',crit:9,def:4,desc:'A battered emblem of the rival expedition.',price:200},
  heritage_fragment:{id:'heritage_fragment',name:'Heritage Fragment',type:'material',rarity:'rare',price:100,desc:'A finite artifact from a concealed vault; the Heritage Workshop can forge it into unique equipment.'},
  pilgrim_aegis:{id:'pilgrim_aegis',name:'Pilgrim’s Aegis',type:'offhand',rarity:'rare',def:8,res:6,hp:8,price:260,desc:'Balanced protection from the old pilgrim roads.'},
  cinderweave_robe:{id:'cinderweave_robe',name:'Cinderweave Robe',type:'armor',rarity:'rare',def:7,res:9,mag:5,price:310,desc:'Heat-resistant cloth with an arcane lining.'},
  scout_lens:{id:'scout_lens',name:'Glassmaker’s Lens',type:'accessory',rarity:'rare',spd:2,eva:4,trait:'reveal',price:340,desc:'A living wearer reveals concealed traps and hidden features even in darkness.'},
  warden_medallion:{id:'warden_medallion',name:'Warden’s Medallion',type:'accessory',rarity:'epic',hp:32,res:8,spd:-2,price:420,desc:'A heavy token intended for the watch; trades initiative for durability.'},
  windrunner_band:{id:'windrunner_band',name:'Windrunner Band',type:'accessory',rarity:'epic',spd:5,eva:7,res:2,price:430,desc:'Lightweight etched silver; favors acting first and dodging over raw damage.'},
  memory_focus:{id:'memory_focus',name:'Memory Focus',type:'offhand',rarity:'epic',mag:7,mp:20,res:3,price:520,desc:'An etched focus that increases spellcasting capacity.'},
  // Weapons
  iron_broadsword: { id: 'iron_broadsword', name: 'Iron Broadsword', type: 'weapon', rarity: 'common', atk: 8, desc: 'Reliable forged blade.' },
  steel_claymore: { id: 'steel_claymore', name: 'Steel Claymore', type: 'weapon', rarity: 'uncommon', atk: 15, spd: -1, desc: 'Heavy two-handed cleaver.' },
  runeblade: { id: 'runeblade', name: 'Runed Edge', type: 'weapon', rarity: 'rare', atk: 21, mag: 5, crit: 5, desc: 'Etched with glowing runes.' },
  twin_daggers: { id: 'twin_daggers', name: 'Twin Daggers', type: 'weapon', rarity: 'common', atk: 6, spd: 3, crit: 6, desc: 'Quick, balanced blades.' },
  shadow_dirk: { id: 'shadow_dirk', name: 'Shadow Dirk', type: 'weapon', rarity: 'rare', atk: 18, spd: 5, crit: 12, desc: 'Strikes from the dark.' },
  oak_mace: { id: 'oak_mace', name: 'Iron-Bound Mace', type: 'weapon', rarity: 'common', atk: 5, mag: 4, desc: 'Sanctified blunt weapon.' },
  sun_mace: { id: 'sun_mace', name: 'Mace of Dawn', type: 'weapon', rarity: 'rare', atk: 14, mag: 12, desc: 'Radiates holy warmth.' },
  ash_staff: { id: 'ash_staff', name: 'Ashwood Staff', type: 'weapon', rarity: 'common', atk: 3, mag: 8, desc: 'Carved apprentice staff.' },
  frost_staff: { id: 'frost_staff', name: 'Staff of Frost', type: 'weapon', rarity: 'epic', atk: 8, mag: 18, res: 6, desc: 'Crowned with eternal ice.' },

  // Armor
  chainmail: { id: 'chainmail', name: 'Chainmail Hauberk', type: 'armor', rarity: 'common', def: 7, desc: 'Linked steel rings.' },
  plate_armor: { id: 'plate_armor', name: 'Knight’s Plate', type: 'armor', rarity: 'rare', def: 16, hp: 20, desc: 'Heavy polished steel.' },
  leather_vest: { id: 'leather_vest', name: 'Leather Jerkin', type: 'armor', rarity: 'common', def: 4, eva: 4, desc: 'Supple scout armor.' },
  cloak_embers: { id: 'cloak_embers', name: 'Cloak of Embers', type: 'armor', rarity: 'epic', def: 10, mag: 8, res: 10, desc: 'Woven from cinder silk.' },
  acolyte_robe: { id: 'acolyte_robe', name: 'Acolyte Robes', type: 'armor', rarity: 'common', def: 3, res: 5, desc: 'Simple consecrated cloth.' },
  mage_robe: { id: 'mage_robe', name: 'Arcane Vestments', type: 'armor', rarity: 'uncommon', def: 5, mag: 6, res: 8, desc: 'Threads hum with mana.' },

  // Offhand
  wood_shield: { id: 'wood_shield', name: 'Oak Shield', type: 'offhand', rarity: 'common', def: 4, desc: 'Sturdy wooden buckler.' },
  runed_buckler: { id: 'runed_buckler', name: 'Runed Buckler', type: 'offhand', rarity: 'rare', def: 10, res: 7, desc: 'Wards blade and spell.' },
  silver_tome: { id: 'silver_tome', name: 'Silver Grimoire', type: 'offhand', rarity: 'uncommon', mag: 7, res: 4, desc: 'Focuses arcane energy.' },

  // Accessories
  brass_ring: { id: 'brass_ring', name: 'Ring of Vigor', type: 'accessory', rarity: 'common', hp: 15, desc: 'Grants a modest resilience.' },
  lucky_coin: { id: 'lucky_coin', name: 'Weighted Coin', type: 'accessory', rarity: 'uncommon', crit: 7, eva: 5, desc: 'Fortune favors the bold.' },
  archmage_sigil: { id: 'archmage_sigil', name: 'Archmage Sigil', type: 'accessory', rarity: 'epic', mag: 10, mp: 20, desc: 'Pulsing with ancient power.' },

  // Relics from the deep floors
  duskblade: {id:'duskblade',name:'Duskblade',type:'weapon',rarity:'epic',atk:30,crit:8,desc:'Obsidian edge forged beneath the vault.',price:520},
  starfall_staff: {id:'starfall_staff',name:'Starfall Staff',type:'weapon',rarity:'epic',mag:29,res:8,mp:15,desc:'Channels the light of fallen stars.',price:560},
  aurora_mace: {id:'aurora_mace',name:'Aurora Mace',type:'weapon',rarity:'epic',atk:22,mag:22,desc:'A radiant relic of the sunless deep.',price:535},
  nightweave: {id:'nightweave',name:'Nightweave Mantle',type:'armor',rarity:'epic',def:16,res:19,mag:8,hp:18,desc:'Layers of spell-resistant midnight silk.',price:505},
  sentinel_plate: {id:'sentinel_plate',name:'Sentinel Plate',type:'armor',rarity:'epic',def:24,hp:35,res:9,desc:'Armour hammered from ancient vault steel.',price:550},
  eclipse_charm: {id:'eclipse_charm',name:'Eclipse Charm',type:'accessory',rarity:'epic',hp:30,mp:20,res:12,desc:'A shield against deep curses.',price:480},
  greater_tonic: {id:'greater_tonic',name:'Greater Health Tonic',type:'consumable',rarity:'uncommon',healHp:110,price:80,desc:'Restores 110 HP to one ally.'},
  // Consumables
  hp_potion: { id: 'hp_potion', name: 'Health Potion', type: 'consumable', rarity: 'common', desc: 'Restores 55 HP to one ally.', healHp: 55, price: 25 },
  greater_mana: {id:'greater_mana',name:'Greater Mana Potion',type:'consumable',rarity:'uncommon',healMp:80,price:70,desc:'Restores 80 MP to one living ally.'},
  mp_potion: { id: 'mp_potion', name: 'Mana Potion', type: 'consumable', rarity: 'common', desc: 'Restores 35 MP to one ally.', healMp: 35, price: 30 },
  antidote: { id: 'antidote', name: 'Antidote', type: 'consumable', rarity: 'common', desc: 'Cures poison. Poison damages a hero for up to three turns.', cure: true, price: 18 },
  revive_elixir: { id: 'revive_elixir', name: 'Revive Elixir', type: 'consumable', rarity: 'uncommon', desc: 'Revives a fallen ally with 50% HP.', revive: true, price: 65 },
  smoke_bomb: { id: 'smoke_bomb', name: 'Smoke Bomb', type: 'consumable', rarity: 'common', desc: 'Guarantees escape from ordinary battles; cannot escape a guardian.', flee: true, price: 22 },
  iron_key: { id: 'iron_key', name: 'Crypt Key', type: 'key', rarity: 'uncommon', desc: 'Unlocks barred iron doors.' },
};

const MERCHANT_STOCK = [
  'hp_potion', 'greater_tonic', 'mp_potion', 'greater_mana', 'antidote', 'revive_elixir', 'smoke_bomb',
  'steel_claymore', 'twin_daggers', 'oak_mace', 'ash_staff',
  'chainmail', 'leather_vest', 'mage_robe', 'wood_shield',
  'silver_tome', 'brass_ring', 'lucky_coin'
];

const ITEM_PRICES = {
  iron_broadsword: 45, steel_claymore: 110, runeblade: 260,
  twin_daggers: 50, shadow_dirk: 240, oak_mace: 48, sun_mace: 250,
  ash_staff: 45, frost_staff: 320, chainmail: 65, plate_armor: 260,
  leather_vest: 55, cloak_embers: 310, acolyte_robe: 45, mage_robe: 105,
  wood_shield: 38, runed_buckler: 210, silver_tome: 95,
  brass_ring: 75, lucky_coin: 120, archmage_sigil: 340,
  hp_potion: 25, mp_potion: 30, antidote: 18, revive_elixir: 65, smoke_bomb: 22,
};

// v2.2 — statically defined item identities survive export/import without a separate item database.
// Each enchantment is a distinct stackable item ID; never mutate a global item object per expedition.
Object.assign(ITEMS,{
 emberfang:{id:'emberfang',name:'Emberfang',type:'weapon',rarity:'rare',atk:17,crit:3,trait:'ignite',desc:'First successful single-target physical attack against a surviving foe per battle burns it for two turns.',price:260},
 echo_shield:{id:'echo_shield',name:'Shield of Echoes',type:'offhand',rarity:'rare',def:9,res:5,set:'echo',trait:'reflect',desc:'Once per battle, reflects 25% of a direct hit (maximum 20 damage). Echo set: +3 DEF and +4 RES with Echo Mail.',price:295},
 echo_mail:{id:'echo_mail',name:'Echo Mail',type:'armor',rarity:'rare',def:11,res:5,set:'echo',desc:'Echo set: +3 DEF and +4 RES with Shield of Echoes.',price:295},
 whisperstep:{id:'whisperstep',name:'Whisperstep Boots',type:'accessory',rarity:'rare',spd:2,eva:3,trait:'scout',desc:'A living wearer reduces ordinary ambush probability for the whole party. Uses the accessory slot.',price:220},
 truth_lantern:{id:'truth_lantern',name:'Lantern of Truth',type:'accessory',rarity:'rare',res:5,trait:'reveal',desc:'A living wearer reveals nearby concealed traps and false walls, even in darkness.',price:260},
 phoenix_ring:{id:'phoenix_ring',name:'Ring of the Phoenix',type:'accessory',rarity:'epic',res:4,trait:'phoenix',desc:'Shatters when its wearer would fall in combat, restoring 25% maximum HP and clearing ailments. Consumed permanently.',price:400},
 scribe_grimoire:{id:'scribe_grimoire',name:'Scribe’s Grimoire',type:'offhand',rarity:'rare',mag:5,res:4,trait:'scribe',desc:'Refunds 4 MP after the first successful offensive spell cast each battle (requires full casting cost).',price:245},
 cursed_band:{id:'cursed_band',name:'Thornbound Ring',type:'accessory',rarity:'rare',atk:8,mag:5,res:-6,trait:'curse',desc:'Cursed: strong offense, −6 RES and loses 3 HP at the start of each combat turn (nonlethal). Can be cleansed at the Temple.',price:180},
 cleansed_band:{id:'cleansed_band',name:'Unbound Ring',type:'accessory',rarity:'rare',atk:4,mag:3,res:2,desc:'The thorns have been cleansed. No lingering curse.',price:220},
 rune_dust:{id:'rune_dust',name:'Rune Dust',type:'material',rarity:'uncommon',desc:'Used by Oakhaven’s blacksmith and alchemist.',price:35},
 cinder_herb:{id:'cinder_herb',name:'Cinder Herb',type:'material',rarity:'common',desc:'An alchemical ingredient for restorative potions.',price:15},
 sealed_ash:{id:'sealed_ash',name:'Sealed Ash Relic',type:'material',rarity:'rare',desc:'Unidentified. Take to the blacksmith to reveal its identity.',price:85},
 sealed_echo:{id:'sealed_echo',name:'Sealed Mirror Relic',type:'material',rarity:'rare',desc:'Unidentified. Take to the blacksmith to reveal its identity.',price:100},
 sealed_void:{id:'sealed_void',name:'Sealed Eclipse Relic',type:'material',rarity:'epic',desc:'Unidentified. Take to the blacksmith to reveal its identity; beware curses.',price:115}
});
const RELIC_POOLS={sealed_scroll:['scroll_frost','scroll_rebirth','scroll_shadowstep','scroll_storm','scroll_lifeward'],sealed_ash:['emberfang','whisperstep','scribe_grimoire'],sealed_echo:['echo_shield','echo_mail','truth_lantern'],sealed_void:['phoenix_ring','cursed_band','truth_lantern']};
const RUNES={keen:{name:'Keen',cost:65,bonus:{atk:3},slots:['weapon']},focus:{name:'Focus',cost:65,bonus:{mag:3},slots:['weapon','offhand']},ward:{name:'Ward',cost:65,bonus:{res:3},slots:['armor','offhand','accessory']},fortify:{name:'Fortify',cost:65,bonus:{def:3},slots:['armor','offhand']}};
// Generate a finite, deterministic catalog of single-enchantment gear from normal equipment.
for(const base of Object.values(ITEMS)){
 if(!['weapon','armor','offhand','accessory'].includes(base.type)||base.trait==='curse'||base.trait==='phoenix')continue;
 for(const [key,rune] of Object.entries(RUNES)){
  if(!rune.slots.includes(base.type))continue;
  const id=base.id+'__'+key,item={...base,id,name:base.name+' · '+rune.name,baseId:base.id,rune:key,price:(base.price||ITEM_PRICES[base.id]||40)+rune.cost,desc:base.desc+' Enchanted: '+rune.name+'.'};
  for(const [stat,value] of Object.entries(rune.bonus))item[stat]=(item[stat]||0)+value;
  ITEMS[id]=item;
 }
}
Object.assign(ITEMS,{
 dawnblade:{id:'dawnblade',name:'Dawnkeeper',type:'weapon',rarity:'legendary',atk:27,res:5,trait:'dawn',desc:'First damaging single-target weapon strike each battle heals the wielder for 15% of damage dealt.',price:500},
 mirror_codex:{id:'mirror_codex',name:'Codex of the Silver Echo',type:'offhand',rarity:'legendary',mag:9,mp:12,trait:'scribe',desc:'First successful damaging spell each battle refunds 4 MP.',price:500},
 oath_cuirass:{id:'oath_cuirass',name:'Oathkeeper Cuirass',type:'armor',rarity:'legendary',def:16,res:8,hp:15,set:'oath',desc:'Pair with the Oathkeeper Seal for +4 DEF and +5 RES.',price:500},
 oath_seal:{id:'oath_seal',name:'Oathkeeper Seal',type:'accessory',rarity:'legendary',res:8,mp:10,set:'oath',desc:'Pair with the Oathkeeper Cuirass for +4 DEF and +5 RES.',price:500},
 tempered_guard:{id:'tempered_guard',name:'Tempered Guard',type:'offhand',rarity:'rare',def:8,res:4,spd:-1,desc:'A reforged shield balancing physical and magical protection.',price:160}
});
function gearTrait(h,trait){return Object.values(h?.equip||{}).some(id=>ITEMS[id]?.trait===trait);}
function activeTrait(trait){return state?.party?.some(h=>h.hp>0&&gearTrait(h,trait));}
function useRelicTrait(h,trait){
 if(!battle||!gearTrait(h,trait))return false;
 battle.relicUses||={};const key=h.id+':'+trait;
 if(battle.relicUses[key])return false;
 battle.relicUses[key]=true;return true;
}
function phoenixRescue(h){
 if(!battle||h.hp>0||!gearTrait(h,'phoenix'))return false;
 const slot=Object.keys(h.equip).find(k=>ITEMS[h.equip[k]]?.trait==='phoenix');
 h.equip[slot]=null;h.hp=Math.max(1,Math.ceil(getHeroStats(h).maxHp*.25));h.poison=0;
 battle.heroEffects[h.id]={};targetEffect('hero',h,'PHOENIX +'+h.hp+' HP','heal');battleMessage(h.name+' rises as the Ring of the Phoenix shatters!');return true;
}
function gearSet(h){return ITEMS[h.equip.armor]?.set==='echo'&&ITEMS[h.equip.offhand]?.set==='echo';}
function itemTraitText(it){return it?.trait||it?.set||it?.rune||it?.ranged?it.desc:'';}

// New data is per named expedition. The reserve contains complete hero records, not references.
const CONTRACTS=[
 {floor:0,title:'Lantern Patrol',goal:3,gold:75,reward:'whisperstep',clue:'The crypt’s flooded passages hide a sluice mechanism.'},
 {floor:1,title:'Cinders at the Gate',goal:4,gold:100,reward:'emberfang',extra:'sealed_ash',clue:'Cold magic quiets the furnace vents.'},
 {floor:2,title:'Broken Reflections',goal:4,gold:145,reward:'echo_shield',extra:'sealed_echo',clue:'Anchor the mirrors before trusting a reflection.'},
 {floor:3,title:'Ward the Iron Vault',goal:5,gold:180,reward:'echo_mail',clue:'A counterweight may open a vault alcove.'},
 {floor:4,title:'Light in the Eclipse',goal:5,gold:210,reward:'truth_lantern',extra:'sealed_void',clue:'A lit brazier helps explorers keep their bearings.'},
 {floor:5,title:'The Last Watch',goal:5,gold:240,reward:'phoenix_ring',clue:'The Sanctum’s seals conceal a separate trial.'}
];
CONTRACTS.push(
 {floor:6,title:'Chart the Archive of Lost Names',goal:4,gold:280,reward:'tempered_guard',clue:'Defeat four wandering enemy groups in the Archive of Lost Names.'},
 {floor:7,title:'Restore the Firmament',goal:4,gold:350,reward:'greater_tonic',clue:'Defeat four wandering enemy groups in the Shattered Firmament.'}
);
const RECRUITS=[
 {id:'recruit_bren',name:'Bren Ashford',role:'Fighter',floor:0,detail:'A former gate guard with a steady shield.'},
 {id:'recruit_nessa',name:'Nessa Vale',role:'Rogue',floor:0,detail:'A scout who knows the lesser passages.'},
 {id:'recruit_vesna',name:'Vesna of the Lantern',role:'Cleric',floor:2,rescued:true,detail:'A rescued keeper who now tends the sick at Oakhaven.'},
 {id:'recruit_orin',name:'Orin Glass',role:'Mage',floor:1,detail:'A student of the furnace halls and ancient mirrors.'}
];
const TOWN_TABS=['inn','merchant','temple','quests','guild','forge','alchemy','academy','roster'];
function townProgress(){return Math.min(7,Math.max(state.floor,Math.floor(Number(state.quests?.deepest)||0),...Object.keys(state.defeatedGuardians||{}).filter(k=>/^[0-7]$/.test(k)&&state.defeatedGuardians[k]).map(k=>Math.min(7,Number(k)+1))));}
const SPECIAL_STOCK={scribe_grimoire:1,echo_mail:2,truth_lantern:3,phoenix_ring:4,ashguard_mail:1,sable_stiletto:2,moonstone_buckler:3,astral_locket:4,starfall_staff:5,eclipse_charm:5};
function specialTownStock(){return Object.keys(SPECIAL_STOCK).filter(id=>SPECIAL_STOCK[id]<=townProgress()&&!state.town.purchased[id]);}
function newTownState(){return {contracts:{},reserve:[],recruited:{},purchased:{},research:{},supplies:{}};}
function normalizeTown(s){
 const t=s.town&&typeof s.town==='object'?s.town:{};s.town={...newTownState(),...t};
 if(!s.town.contracts||typeof s.town.contracts!=='object'||Array.isArray(s.town.contracts))s.town.contracts={};
 for(const c of CONTRACTS){const v=s.town.contracts[c.floor];if(v){s.town.contracts[c.floor]={progress:Math.max(0,Math.min(c.goal,Math.floor(Number(v.progress)||0))),claimed:!!v.claimed};}}
 if(!Array.isArray(s.town.reserve))s.town.reserve=[];
 const ids=new Set(s.party.map(h=>h.id));
 s.town.reserve=s.town.reserve.filter(h=>{if(!h||typeof h.id!=='string'||ids.has(h.id)||!CLASS_TEMPLATES[h.role]||!h.base||!h.equip||!Array.isArray(h.skills)||!Number.isFinite(h.lv)||!Number.isFinite(h.hp)||!Number.isFinite(h.mp))return false;ids.add(h.id);initializeProgression(h);return true;});
 if(!s.town.recruited||typeof s.town.recruited!=='object'||Array.isArray(s.town.recruited))s.town.recruited={};
 RECRUITS.forEach(r=>{if(ids.has(r.id))s.town.recruited[r.id]=true;});
 for(const h of [...s.party,...s.town.reserve]){const skill=COMPANION_PROFILES[h.id]?.skill;if(skill&&SKILLS[skill]&&!h.skills.includes(skill))h.skills.push(skill);}
 if(!s.town.purchased||typeof s.town.purchased!=='object'||Array.isArray(s.town.purchased))s.town.purchased={};
 normalizeV37Town(s);
}
function townAction(tab){return !!state&&!battle&&inQuestTown()&&townTab===tab;}
function qtyItem(id){return state.inventory.find(e=>e.id===id)?.qty||0;}
function completeTownAction(tab,msg){logJourney(msg);playSfx('chest');saveGame(false);openTownHub(tab);showMessage(msg,3200);}
function contractProgress(f=state.floor){return state.town.contracts[f]||null;}
function acceptContract(f){
 const c=CONTRACTS[f];if(campaignId()==='archive'&&f<6)return false;if(!townAction('inn')||!c||f>townProgress()||contractProgress(f))return false;
 state.town.contracts[f]={progress:0,claimed:false};completeTownAction('inn','Contract accepted: '+c.title);return true;
}
function creditContract(){
 const c=CONTRACTS[state.floor],p=contractProgress();
 if(c&&p&&!p.claimed&&battle.roaming&&!battle.isBoss&&!battle.eventId&&battle.enemies.some(e=>!e.summoned&&!e.resolution))p.progress=Math.min(c.goal,p.progress+1);
}
function claimContract(f){
 const c=CONTRACTS[f],p=contractProgress(f);
 if(!townAction('inn')||!c||!p||p.claimed||p.progress<c.goal)return false;
 p.claimed=true;state.gold+=c.gold;awardLoot(c.reward);if(c.extra)awardLoot(c.extra);addItemToInventory('rune_dust',2);addItemToInventory('cinder_herb',2);
 completeTownAction('inn',c.title+' completed: '+c.gold+'G, '+ITEMS[c.reward].name+(c.extra?', '+ITEMS[c.extra].name:'')+', crafting materials.');return true;
}
function rumorHTML(){
 const deepest=townProgress(),rescued=state.living.resolved['fixed:prisoner']==='Keeper freed';
 return '<section class="glass-panel rounded-xl p-4"><h3 class="font-display text-lg text-amber-200 font-bold">Tavern rumors</h3><p class="text-sm text-zinc-300 mt-2">'+CONTRACTS[deepest].clue+'</p>'+(rescued?'<p class="text-sm text-emerald-300 mt-2">The freed keeper has returned to Oakhaven. Vesna may join the party in the roster hall.</p>':'')+'<p class="text-xs text-zinc-400 mt-2">The innkeeper posts contracts for every reached floor.</p></section>';
}
function contractsHTML(){
 return '<section class="glass-panel rounded-xl p-4 flex flex-col gap-2"><h3 class="font-display text-lg text-amber-200 font-bold">Expedition contracts</h3>'+CONTRACTS.filter(c=>c.floor<=townProgress()&&(campaignId()!=='archive'||c.floor>=6)).map(c=>{
 const p=contractProgress(c.floor),ready=p&&p.progress>=c.goal&&!p.claimed;
 return '<div class="bg-black/40 border border-white/10 rounded-lg p-3 flex flex-wrap justify-between items-center gap-2"><div><b class="text-amber-100">'+c.title+' · '+FLOORS[c.floor].code+'</b><p class="text-xs text-zinc-300">Win '+c.goal+' ordinary encounters after accepting · '+c.gold+'G, '+itemNameWithRarity(ITEMS[c.reward])+(c.extra?', '+itemNameWithRarity(ITEMS[c.extra]):'')+', materials</p><p class="text-sm text-amber-200">'+(p?p.claimed?'Completed':p.progress+'/'+c.goal:'Not accepted')+'</p></div>'+(p?.claimed?'':ready?'<button class="gold-btn px-3 py-2 rounded" onclick="claimContract('+c.floor+')">Claim reward</button>':!p?'<button class="gold-btn px-3 py-2 rounded" onclick="acceptContract('+c.floor+')">Accept</button>':'')+'</div>';
 }).join('')+'</section>';
}
function relicIdentity(id){const pool=RELIC_POOLS[id];if(!pool)return null;return pool[treasureHash(state.treasureSeed+':identify:'+id)%pool.length];}
function identifyRelic(id){
 const reveal=relicIdentity(id);if(!townAction('forge')||!reveal||qtyItem(id)<1||state.gold<25)return false;
 // Save the revealed item to the pack before offering any automatic gear change.
 flushAutoGear();removeItemFromInventory(id);state.gold-=25;addItemToInventory(reveal,1,false);trackFoundItem(reveal);
 completeTownAction('forge','Identified: '+ITEMS[reveal].name+'. '+ITEMS[reveal].desc);
 showIdentifiedItem(reveal);return true;
}
let identificationReview=null;
function showIdentifiedItem(id){
 const it=ITEMS[id];identificationReview={state,id};showRareFind(id);
 document.getElementById('modal-title').textContent=it.type==='scroll'?'Scroll identified':'Relic identified';
 document.getElementById('modal-overlay').classList.remove('hidden');
 document.getElementById('modal-body').innerHTML='<div class="glass-panel rounded-xl p-5 space-y-3"><h3 class="font-display text-2xl rarity-'+it.rarity+'">'+escapeSaveText(it.name)+' '+itemLabelsHTML(it)+'</h3><p class="text-base text-zinc-100">'+escapeSaveText(it.desc)+'</p><p class="text-amber-200 font-bold">'+escapeSaveText(itemStatsText(it))+'</p>'+(it.trait==='curse'?'<p class="text-rose-300">Cursed: automatic equipment excludes this item.</p>':'')+'<p class="text-sm text-zinc-300">'+(it.type==='scroll'?'The identified scroll is in Gear & Pack. Read or learn it when ready.':presentation.autoEquip?'The item is in the shared pack. Auto-equip will consider it only after you dismiss this information.':'The item is in the shared pack. Equip it manually from Gear.')+'</p><button onclick="closeModal()" class="gold-btn rounded px-4 py-2">Continue</button></div>';
}
function gearSource(owner,id){
 if(owner==='pack')return qtyItem(id)>0?{id}:null;
 const i=Number(owner),h=state.party[i],it=ITEMS[id];return Number.isInteger(i)&&h&&it&&h.equip[it.type]===id?{id,h,slot:it.type}:null;
}
function replaceGear(source,next){
 if(source.h){source.h.equip[source.slot]=next;const st=getHeroStats(source.h);source.h.hp=Math.min(source.h.hp,st.maxHp);source.h.mp=Math.min(source.h.mp,st.maxMp);}
 else{removeItemFromInventory(source.id);addItemToInventory(next);}
}
function enchantGear(owner,id,runeKey){
 const rune=RUNES[runeKey],source=gearSource(owner,id),item=ITEMS[id],next=id+'__'+runeKey;
 if(!townAction('forge')||!rune||!source||!item||item.rune||!ITEMS[next]||state.gold<rune.cost||qtyItem('rune_dust')<1)return false;
 if(!window.confirm('Enchant '+item.name+' with '+rune.name+' for '+rune.cost+'G and one Rune Dust? Each item can hold one rune.'))return false;
 state.gold-=rune.cost;removeItemFromInventory('rune_dust');replaceGear(source,next);completeTownAction('forge',ITEMS[next].name+' enchanted.');return true;
}
function cleanseGear(owner){
 const source=gearSource(owner,'cursed_band');if(!townAction('temple')||!source||state.gold<45)return false;
 if(!window.confirm('Cleanse Thornbound Ring for 45G? It becomes an Unbound Ring with safer but smaller offensive bonuses.'))return false;
 state.gold-=45;replaceGear(source,'cleansed_band');completeTownAction('temple','The Thornbound Ring is cleansed.');return true;
}
function allOwnedGear(){
 return [...state.party.flatMap((h,i)=>Object.values(h.equip).filter(id=>ITEMS[id]).map(id=>({owner:String(i),id,label:h.name}))),...state.inventory.filter(e=>GEAR_SLOTS.includes(ITEMS[e.id]?.type)).map(e=>({owner:'pack',id:e.id,label:'Pack ×'+e.qty}))];
}
function forgeHTML(){
 const relics=Object.keys(RELIC_POOLS).filter(id=>qtyItem(id)>0);
 const eligible=allOwnedGear().filter(e=>Object.keys(RUNES).some(r=>ITEMS[e.id+'__'+r]));
 return '<div class="grid md:grid-cols-2 gap-3"><section class="glass-panel rounded-xl p-4 flex flex-col gap-2"><h3 class="font-display text-amber-200 text-lg font-bold">Identify relics</h3><p class="text-sm text-zinc-300">Sealed relics reveal a fixed identity for this expedition. No rerolling. Identification costs 25G.</p>'+(relics.map(id=>'<div class="bg-black/40 border border-white/10 p-3 rounded-lg flex justify-between items-center gap-2"><b>'+ITEMS[id].name+' ×'+qtyItem(id)+itemLabelsHTML(ITEMS[id])+'</b><button class="gold-btn px-3 py-2 rounded" onclick="identifyRelic(\''+id+'\')" '+(state.gold<25?'disabled':'')+'>25G</button></div>').join('')||'<p class="text-zinc-400 text-sm">No sealed relics in your pack.</p>')+'</section><section class="glass-panel rounded-xl p-4 flex flex-col gap-2"><h3 class="font-display text-amber-200 text-lg font-bold">Rune enchantments</h3><p class="text-sm text-zinc-300">One permanent rune per item · 65G + 1 Rune Dust. Rune Dust: '+qtyItem('rune_dust')+'</p>'+eligible.map(e=>'<div class="bg-black/40 p-3 rounded border border-white/10"><div><b class="rarity-'+ITEMS[e.id].rarity+'">'+ITEMS[e.id].name+'</b> <span class="text-xs text-zinc-400">'+escapeSaveText(e.label)+'</span>'+itemLabelsHTML(ITEMS[e.id])+'</div><p class="text-xs text-zinc-300">'+itemStatsText(ITEMS[e.id])+'</p><div class="flex flex-wrap gap-2 mt-2">'+Object.entries(RUNES).filter(([r])=>ITEMS[e.id+'__'+r]).map(([r,v])=>'<button class="nav-btn rounded px-3 py-2 text-xs" onclick="enchantGear(\''+e.owner+'\',\''+e.id+'\',\''+r+'\')" '+(state.gold<v.cost||!qtyItem('rune_dust')?'disabled':'')+'>'+v.name+' · '+Object.entries(v.bonus).map(([k,n])=>k.toUpperCase()+'+'+n).join(' ')+'</button>').join('')+'</div></div>').join('')+'</section></div>'+charmForgeHTML();
}
const BREWS={hp_potion:{material:'cinder_herb',qty:1,gold:10},greater_tonic:{material:'cinder_herb',qty:2,gold:28},mp_potion:{material:'rune_dust',qty:1,gold:12},greater_mana:{material:'rune_dust',qty:2,gold:30},revive_elixir:{material:'cinder_herb',qty:2,gold:30}};
function brewItem(id,count=1){
 const r=BREWS[id];if(!townAction('alchemy')||!r||![1,3].includes(count)||state.gold<r.gold*count||qtyItem(r.material)<r.qty*count)return false;
 state.gold-=r.gold*count;removeItemFromInventory(r.material,r.qty*count);addItemToInventory(id,count);completeTownAction('alchemy','Brewed '+count+' × '+ITEMS[id].name+'.');return true;
}
function alchemyHTML(){return '<section class="glass-panel rounded-xl p-4 flex flex-col gap-3 max-w-3xl mx-auto"><h3 class="font-display text-lg font-bold text-amber-200">The Cinder & Mortar</h3><p class="text-sm text-zinc-300">Cinder Herb ×'+qtyItem('cinder_herb')+' · Rune Dust ×'+qtyItem('rune_dust')+'</p>'+Object.entries(BREWS).map(([id,r])=>'<div class="bg-black/40 border border-white/10 rounded p-3 flex justify-between gap-2"><div><b>'+ITEMS[id].name+itemLabelsHTML(ITEMS[id])+'</b><p class="text-xs text-zinc-300">'+ITEMS[id].desc+' · '+r.qty+' '+ITEMS[r.material].name+' + '+r.gold+'G</p></div><button class="gold-btn px-3 py-2 rounded" onclick="brewItem(\''+id+'\')" '+(qtyItem(r.material)<r.qty||state.gold<r.gold?'disabled':'')+'>Brew 1</button><button class="nav-btn px-3 py-2 rounded" onclick="brewItem(\''+id+'\',3)" '+(qtyItem(r.material)<r.qty*3||state.gold<r.gold*3?'disabled':'')+'>Brew 3 · '+r.gold*3+'G</button></div>').join('')+'</section>';}
function academyChoices(h){return h?.skills.filter(id=>SPELL_TIERS.some(t=>(t[h.role]||[]).includes(id))&&!(STARTER_SPELLS[h.role]||[]).includes(id))||[];}
function retrainSpell(i,oldId,newId){
 const h=state.party[i];if(!townAction('academy')||!spellcaster(h)||!academyChoices(h).includes(oldId)||!availableSpells(h).includes(newId)||state.gold<70)return false;
 if(!window.confirm('Spend 70G to permanently replace '+SKILLS[oldId].name+' with '+SKILLS[newId].name+' for '+h.name+'? The old spell is removed from combat and exploration. Swap again later for 70G. No additional spell or free spell choice is granted.'))return false;
 state.gold-=70;h.skills=h.skills.map(id=>id===oldId?newId:id);trackLearnedSpell(h,newId);academyOld='';completeTownAction('academy',h.name+' replaced '+SKILLS[oldId].name+' with '+SKILLS[newId].name+'.');return true;
}
let academyHero=0,academyOld='';
function selectAcademyHero(i){if(!spellcaster(state.party[i]))return;academyHero=i;academyOld='';renderTownBody();}
function selectAcademyOld(id){if(!academyChoices(state.party[academyHero]).includes(id))return;academyOld=id;renderTownBody();}
function academySpellInfo(id){
 const sk=SKILLS[id];if(!townAction('academy')||!sk)return;
 document.getElementById('modal-title').textContent=sk.name;
 document.getElementById('modal-overlay').classList.remove('hidden');
 document.getElementById('modal-body').innerHTML='<div class="glass-panel rounded-xl p-4 space-y-3"><div class="text-sky-300 font-bold">'+sk.mp+' MP '+targetBadge(sk)+'</div><p class="text-base text-zinc-100">'+escapeSaveText(skillDetails(sk))+'</p><button class="nav-btn rounded px-4 py-2" onclick="closeModal()">Back to Academy</button></div>';
}
function academyInfoButton(id){return '<button type="button" class="nav-btn rounded px-3 py-2 text-sm" onclick="academySpellInfo(\''+id+'\')" aria-label="Information about '+escapeSaveText(SKILLS[id].name)+'">ⓘ Info</button>';}
const ACADEMY_SCROLL_STOCK={scroll_mend:0,scroll_flame:0,scroll_purify:0,scroll_return:0,scroll_shadowstep:1,scroll_frost:2,scroll_rebirth:3,scroll_storm:5,scroll_lifeward:5};
function buyAcademyScroll(id){
 const it=ITEMS[id];if(!townAction('academy')||!Object.hasOwn(ACADEMY_SCROLL_STOCK,id)||ACADEMY_SCROLL_STOCK[id]>townProgress()||state.gold<it.price||DEPTH_SUPPLIES[id]&&!depthSupplyRemaining(id))return false;
 if(DEPTH_SUPPLIES[id])state.town.supplies[id]=(state.town.supplies[id]||0)+1;state.gold-=it.price;addItemToInventory(id,1);completeTownAction('academy','Purchased '+it.name+'.');return true;
}
function academyScrollHTML(){
 return '<section class="glass-panel rounded-xl p-4 space-y-2"><h4 class="font-display text-amber-200 text-lg">Arcane scrolls & tomes</h4><p class="text-sm text-zinc-300">Casting scrolls are single-use magic with no mana cost. Tomes permanently add a spell to an eligible character without using a spell choice. Read or learn from Gear & Pack; combat scrolls appear in Items.</p>'+Object.entries(ACADEMY_SCROLL_STOCK).filter(([id,f])=>f<=townProgress()).map(([id])=>{const it=ITEMS[id];return '<div class="bg-black/40 border border-white/10 rounded p-3 flex flex-wrap justify-between items-center gap-2"><div class="flex-1"><b>'+it.name+itemLabelsHTML(it)+' '+targetBadge(it)+'</b><p class="text-sm text-zinc-300">'+it.desc+'</p></div><button class="gold-btn rounded px-3 py-2" onclick="buyAcademyScroll(\''+id+'\')" '+(state.gold<it.price||DEPTH_SUPPLIES[id]&&!depthSupplyRemaining(id)?'disabled':'')+'>Buy · '+it.price+'G'+(DEPTH_SUPPLIES[id]?' · '+depthSupplyRemaining(id)+' left':'')+'</button></div>';}).join('')+'</section>';
}
function advancedLessonFee(h){return 600+50*Math.max(0,h.lv-8);}
function advancedLessonChoices(h){
 return spellcaster(h)&&h.lv>=8&&h.academyTrained!==true?availableSpells(h).filter(id=>SPELL_TIERS.some(t=>t.level>=8&&(t[h.role]||[]).includes(id))):[];
}
function buyAdvancedLesson(i,id){
 const h=state.party[i];if(!townAction('academy')||!advancedLessonChoices(h).includes(id)||h.spellPicks>0||state.gold<advancedLessonFee(h))return false;
 const fee=advancedLessonFee(h);if(!window.confirm('Spend '+fee+'G to teach '+h.name+' '+SKILLS[id].name+' permanently? This one advanced lesson per hero does not consume an earned spell choice.'))return false;
 state.gold-=fee;h.academyTrained=true;h.skills.push(id);trackLearnedSpell(h,id);completeTownAction('academy',h.name+' learned '+SKILLS[id].name+' through advanced study.');return true;
}
function advancedLessonHTML(h,i){
 const choices=advancedLessonChoices(h),fee=advancedLessonFee(h);
 return '<section class="glass-panel rounded-xl p-4 mt-3 space-y-2"><h3 class="font-display text-amber-200 text-lg">Advanced study</h3><p class="text-sm text-zinc-300">At Level 8 and above, each spellcaster may purchase one permanent additional unlocked Master-tier or higher spell. Spend earned spell choices first. '+(h.academyTrained===true?'Lesson already completed.':h.lv<8?'Requires Level 8.':'Fee: '+fee+'G per hero.')+'</p>'+choices.map(id=>'<div class="flex flex-wrap justify-between items-center gap-2"><span>'+SKILLS[id].name+' '+targetBadge(SKILLS[id])+'</span><span>'+academyInfoButton(id)+' <button class="gold-btn px-3 py-2 rounded" onclick="buyAdvancedLesson('+i+',\''+id+'\')" '+(h.spellPicks>0||state.gold<fee?'disabled':'')+'>Study · '+fee+'G</button></span></div>').join('')+'</section>';
}
function academyHTML(){
 const i=spellcaster(state.party[academyHero])?academyHero:state.party.findIndex(spellcaster),h=state.party[i];
 if(!h)return academyScrollHTML()+'<p>No active spellcasters for retraining.</p>';academyHero=i;
 const old=academyChoices(h);if(!old.includes(academyOld))academyOld='';
 const spellRow=(id,action)=>'<div class="bg-black/40 border border-white/10 rounded p-3 flex flex-wrap items-center justify-between gap-2"><div><b>'+SKILLS[id].name+' '+targetBadge(SKILLS[id])+'</b><p class="text-sm text-sky-300">'+SKILLS[id].mp+' MP</p></div><div class="flex items-center gap-2">'+academyInfoButton(id)+action+'</div></div>';
 return academyScrollHTML()+advancedLessonHTML(h,i)+'<section class="glass-panel rounded-xl p-4 flex flex-col gap-3 max-w-4xl mx-auto"><h3 class="font-display text-lg text-amber-200 font-bold">Academy of the Glass Star</h3><div class="rounded-lg border border-sky-400/30 p-3 text-sm text-zinc-200"><b class="text-sky-200">Spell retraining · 70G per exchange</b><p class="mt-1">Choose one learned, non-starter spell to forget and one unlocked spell to learn instead. Only the selected character changes. The old spell disappears from combat and the Spellbook, including field casting. The exchange is saved permanently, but you can exchange back later for another 70G. Protected spells stay known.</p><p class="mt-2">Regular exchanges do not buy extra spells. Aside from one optional Advanced Study lesson, learn additional spells using earned level-up spell choices in the <button class="nav-btn rounded px-2 py-1" onclick="openSpellbook('+i+')">Spellbook</button>. Level and quest requirements still apply.</p></div><div class="flex flex-wrap gap-2">'+state.party.map((a,j)=>spellcaster(a)?'<button class="nav-btn px-3 py-2 rounded '+(j===i?'border-amber-300':'')+'" onclick="selectAcademyHero('+j+')">'+escapeSaveText(a.name)+' · Lv'+a.lv+'</button>':'').join('')+'</div>'+heroStatSummary(h)+'<h4 class="font-bold text-amber-200">1. Choose a spell to forget</h4>'+heroSkills(h).map(id=>spellRow(id,old.includes(id)?'<button class="nav-btn rounded p-2 '+(id===academyOld?'border-amber-300 bg-amber-900/40':'')+'" aria-pressed="'+(id===academyOld)+'" onclick="selectAcademyOld(\''+id+'\')">'+(id===academyOld?'Selected':'Select')+'</button>':'<span class="text-sm text-zinc-400">Protected</span>')).join('')+(old.length?'':'<p class="text-sm text-zinc-400">Learn a non-starter spell from the Spellbook first.</p>')+'<h4 class="font-bold text-amber-200">2. Choose a replacement</h4><p class="text-sm text-zinc-300">'+(academyOld?'Replacing '+SKILLS[academyOld].name+'.':'Select a spell above before exchanging.')+'</p>'+availableSpells(h).map(id=>spellRow(id,'<button class="gold-btn px-3 py-2 rounded" onclick="retrainSpell('+i+',\''+academyOld+'\',\''+id+'\')" '+(!academyOld||state.gold<70?'disabled':'')+'>Exchange · 70G</button>')).join('')+(!availableSpells(h).length?'<p class="text-sm text-zinc-400">No currently unlocked replacements.</p>':'')+'</section>';
}
function recruitAvailable(r){return r&&r.floor<=townProgress()&&(!r.rescued||campaignId()==='archive'||state.living.resolved['fixed:prisoner']==='Keeper freed');}
function recruitLevel(){return Math.max(1,Math.min(Math.floor(state.party.reduce((n,h)=>n+h.lv,0)/state.party.length),2+townProgress()*3,15));}
function recruitCost(){return 80+recruitLevel()*20;}
function recruitHero(id){
 const r=RECRUITS.find(x=>x.id===id);if(!townAction('roster')||!recruitAvailable(r)||state.town.recruited[id]||state.gold<recruitCost())return false;
 const level=recruitLevel(),cost=recruitCost(),tpl=CLASS_TEMPLATES[r.role];
 const h={id:r.id,name:r.name,role:r.role,promo:null,sp:1,tree:{},row:['Fighter','Rogue','Warden','Duelist'].includes(r.role)?'front':'back',lv:level,xp:0,nextXp:xpRequired(r.role,level),hp:tpl.maxHp,maxHp:tpl.maxHp,mp:tpl.maxMp,maxMp:tpl.maxMp,base:{...tpl.base},equip:{...tpl.equip},skills:[...tpl.skills],color:tpl.color,progressionVersion:PROGRESSION_VERSION,treeVersion41:TREE_VERSION41,spellPicks:spellcaster({role:r.role})?level-1:0,poison:0};
 for(let j=1;j<level;j++){h.sp++;h.maxHp+=CLASS_GROWTH[h.role][0];h.maxMp+=CLASS_GROWTH[h.role][1];h.base.atk+=2;h.base.mag+=2;h.base.def++;h.base.res++;h.base.spd++;}
 const profile=COMPANION_PROFILES[r.id];if(profile&&SKILLS[profile.skill]&&!h.skills.includes(profile.skill))h.skills.push(profile.skill);
 const st=getHeroStats(h);h.hp=st.maxHp;h.mp=st.maxMp;
 state.gold-=cost;state.town.reserve.push(h);state.town.recruited[id]=true;completeTownAction('roster',h.name+' joined the reserve at level '+level+'.');showRecruitChoice(h);return true;
}
function swapCompanion(i,index){
 const active=state.party[index];
 if(!townAction('roster')||!Number.isInteger(i)||!state.town.reserve[i]||!active||!Number.isInteger(index))return false;
 const reserve=state.town.reserve[i];if(!window.confirm('Replace '+active.name+' with '+reserve.name+'? '+active.name+' keeps all progress, equipment and current condition in reserve.'))return false;
 if(!state.party.some((h,j)=>j!==index&&h.hp>0)&&reserve.hp<=0){showMessage('At least one active hero must be conscious.');return false;}
 state.town.reserve[i]=active;state.party[index]=reserve;markAutoGear();completeTownAction('roster',reserve.name+' joins the active party; '+active.name+' rests in reserve.');return true;
}
function showRecruitChoice(h){
 const i=state.town.reserve.indexOf(h);if(i<0)return;
 document.getElementById('modal-title').textContent='Companion recruited';
 document.getElementById('modal-overlay').classList.remove('hidden');
 document.getElementById('modal-body').innerHTML='<div class="space-y-3"><h3 class="font-display text-amber-200 text-xl">'+escapeSaveText(h.name)+' · '+h.role+' · Lv'+h.lv+'</h3>'+portraitHTML(h,'portrait-summary')+companionProfileHTML(h)+'<p>Companions are fully player-controlled heroes, not NPC assistants. Your active party has four slots. Choose someone to replace now, or keep this companion in town reserve. Reserve heroes retain their equipment and progress but do not fight or earn XP.</p>'+state.party.map((a,j)=>'<button class="nav-btn rounded p-3 block w-full text-left" onclick="swapCompanion('+i+','+j+')">Replace '+escapeSaveText(a.name)+' · '+a.role+' Lv'+a.lv+'</button>').join('')+'<button class="gold-btn rounded px-4 py-2" onclick="closeModal()">Keep in reserve</button></div>';
}
function companionStatusHTML(){
 const card=(h,active)=>'<div class="glass-panel rounded-lg p-3 flex flex-wrap items-center justify-between gap-2"><div>'+portraitHTML(h,'portrait-summary')+'<b class="text-amber-100">'+escapeSaveText(h.name)+'</b><span class="text-xs text-zinc-400"> · '+(h.promo||h.role)+' Lv'+h.lv+'</span><p class="text-sm text-zinc-300">HP '+h.hp+'/'+getHeroStats(h).maxHp+' · MP '+h.mp+'/'+getHeroStats(h).maxMp+'</p>'+companionProfileHTML(h)+storyCompanionHTML(h)+'</div><span class="text-sm '+(active?'text-emerald-300':'text-zinc-400')+'">'+(active?'Active · Player controlled':'Reserve · In town')+'</span></div>';
 return '<div class="space-y-3"><p class="text-sm text-zinc-300">Companions are playable heroes. Four active heroes fight and gain XP; reserves wait in Oakhaven with their gear and progress intact. Swap or recruit in the town Companions hall.</p><h4 class="font-display text-amber-200">Active party (4)</h4>'+state.party.map(h=>card(h,true)).join('')+'<h4 class="font-display text-amber-200">Reserve ('+state.town.reserve.length+')</h4>'+(state.town.reserve.map(h=>card(h,false)).join('')||'<p class="text-zinc-400">No companions in reserve.</p>')+(inQuestTown()?'<button class="gold-btn rounded px-4 py-2" onclick="openTownHub(\'roster\')">Manage companions</button>':'<p class="text-sm text-zinc-400">Return to town to change the active roster.</p>')+'</div>';
}
function rosterHTML(){
 const card=h=>portraitHTML(h,'portrait-summary')+'<b class="text-amber-100">'+escapeSaveText(h.name)+'</b><p class="text-xs text-zinc-300">'+(h.promo||h.role)+' · Lv'+h.lv+' · '+h.hp+'/'+getHeroStats(h).maxHp+' HP · '+h.mp+'/'+getHeroStats(h).maxMp+' MP</p><p class="text-xs text-zinc-400">'+Object.values(h.equip).filter(Boolean).map(id=>escapeSaveText(ITEMS[id]?.name||id)+itemRarityHTML(ITEMS[id])).join(' · ')+'</p>'+companionProfileHTML(h)+storyCompanionHTML(h);
 return '<div class="grid md:grid-cols-2 gap-3"><section class="glass-panel rounded-xl p-4 flex flex-col gap-3"><h3 class="font-display text-lg font-bold text-amber-200">Active party (4)</h3>'+state.party.map(h=>'<div class="bg-black/40 border border-white/10 rounded p-3">'+card(h)+'</div>').join('')+'<h3 class="font-display text-lg font-bold text-amber-200">Reserve companions</h3><p class="text-sm text-zinc-300">Companions are fully player-controlled when active, not extra NPC fighters. Their signature skills and personal stories can offer alternatives to your current lineup. Swap into one of four active slots; reserve heroes keep gear, wounds, mana and progress. Only active heroes gain XP or recover at the inn.</p>'+(state.town.reserve.map((h,reserveIndex)=>'<div class="bg-black/40 border border-white/10 rounded p-3">'+card(h)+'<div class="flex flex-wrap gap-2 mt-2">'+state.party.map((a,i)=>'<button class="nav-btn rounded p-2 text-xs" onclick="swapCompanion('+reserveIndex+','+i+')">Replace '+escapeSaveText(a.name)+'</button>').join('')+'</div></div>').join('')||'<p class="text-zinc-400">Reserve empty.</p>')+'</section><section class="glass-panel rounded-xl p-4 flex flex-col gap-2"><h3 class="font-display text-lg font-bold text-amber-200">Recruit adventurers</h3>'+RECRUITS.map(r=>'<div class="bg-black/40 border border-white/10 rounded p-3"><b>'+r.name+' · '+r.role+'</b><p class="text-xs text-zinc-300">'+r.detail+'</p>'+portraitHTML({role:r.role,name:r.name},'portrait-summary')+companionProfileHTML(r)+(state.town.recruited[r.id]?'<p class="text-emerald-300 text-sm">Recruited</p>':recruitAvailable(r)?'<button class="gold-btn rounded px-3 py-2 mt-2" onclick="recruitHero(\''+r.id+'\')" '+(state.gold<recruitCost()?'disabled':'')+'>Recruit Lv'+recruitLevel()+' · '+recruitCost()+'G</button>':'<p class="text-xs text-zinc-500">'+(r.rescued?'Rescue the lantern keeper on Level 3 first.':'Reach '+FLOORS[r.floor].code+' first.')+'</p>')+'</div>').join('')+'</section></div>';
}

// Display the real equipment slot or inventory type, never guess from the item name.
function itemCategoryHTML(item) {
  const label={weapon:'Weapon',armor:'Armor',offhand:'Offhand',accessory:'Accessory',consumable:'Consumable',key:'Key',material:'Material',scroll:item?.learn?'Learning Scroll':item?.id==='sealed_scroll'?'Unidentified Scroll':'Casting Scroll'}[item?.type];
  return label ? `<span class="item-category">${label}</span>` : '';
}

// Use authored rarity everywhere, including enchanted variants. No drop-rate or stat changes.
const RARITY_LABELS={common:'Common',uncommon:'Uncommon',rare:'Rare',epic:'Epic',legendary:'Legendary'};
function itemRarityHTML(item){
 const label=RARITY_LABELS[item?.rarity];return label?'<span class="item-rarity rarity-'+item.rarity+'">'+label+'</span>':'';
}
function itemLabelsHTML(item){return itemCategoryHTML(item)+itemRarityHTML(item);}
function itemNameWithRarity(item){return item?(item.name+(RARITY_LABELS[item.rarity]?' ('+RARITY_LABELS[item.rarity]+')':'')):'';}
function getItemPrice(itemId) {
  return (ITEMS[itemId] && ITEMS[itemId].price) || ITEM_PRICES[itemId] || 40;
}

// Display and validation use the exact same prices; appraisal value stays stable.
function townPurchasePrice(id){
 const it=ITEMS[id],base=getItemPrice(id);
 return GEAR_SLOTS.includes(it?.type)?Math.ceil(base*({epic:1.40,legendary:1.65}[it.rarity]||1)):base;
}
function townSalePrice(id){return Math.max(1,Math.floor(getItemPrice(id)*.30));}

const SKILLS = {
  shadow_recall:{id:'shadow_recall',name:'Shadow Recall',mp:12,target:'field',stat:'spd',field:'return_gate',desc:'Transport the whole party to the current floor’s upward stairs and town gate. Exploration only; no healing or floor change.'},
  stormbrand:{id:'stormbrand',name:'Stormbrand',mp:18,target:'enemy',power:2.5,stat:'mag',desc:'A focused bolt of violent lightning.'},
  lifeward:{id:'lifeward',name:'Lifeward',mp:20,target:'all_allies',heal:1.2,stat:'mag',ward:2,desc:'Heal all living allies and grant a two-turn magic ward.'},
  // Fighter
  shield_bash: { id: 'shield_bash', name: 'Shield Bash', mp: 6, target: 'enemy', power: 1.35, stat: 'atk', desc: 'Heavy bash. Stuns ordinary enemies 55% of the time and bosses 20%; interrupts charged attacks.' },
  cleave: { id: 'cleave', name: 'Cleave', mp: 10, target: 'all_enemies', power: 1.05, stat: 'atk', desc: 'Sweeps all foes.' },
  holy_aegis: { id: 'holy_aegis', name: 'Holy Aegis', mp: 12, target: 'all_allies', heal: .9, stat: 'def', desc: 'Heals all living allies and guards them until their next turn.' },
  blood_frenzy: { id: 'blood_frenzy', name: 'Blood Frenzy', mp: 14, target: 'enemy', power: 1.95, lifesteal: 0.35, stat: 'atk', desc: 'Savage strike that drains HP.' },
  // Rogue
  twin_strike: { id: 'twin_strike', name: 'Twin Strike', mp: 8, target: 'enemy', power: 0.9, hits: 2, stat: 'atk', desc: 'Two rapid slashes.' },
  shadowstep: { id: 'shadowstep', name: 'Shadowstep', mp: 12, target: 'enemy', power: 1.7, critBonus: 35, stat: 'atk', desc: 'High-crit lethal lunge.' },
  execute: { id: 'execute', name: 'Assassinate', mp: 15, target: 'enemy', power: 2.25, critBonus: 40, stat: 'atk', desc: 'Lethal backstab against foes.' },
  war_ballad: { id: 'war_ballad', name: 'War Ballad', mp: 12, target: 'all_allies', heal: 1.05, stat: 'mag', desc: 'Bardic melody heals the party.' },
  // Cleric
  mend: { id: 'mend', name: 'Mending Light', mp: 7, target: 'ally', heal: 2.2, stat: 'mag', field:'heal', desc: 'Heals one ally.' },
  radiant_pulse: { id: 'radiant_pulse', name: 'Radiant Pulse', mp: 14, target: 'all_allies', heal: 1.2, stat: 'mag', field:'heal', desc: 'Heals the whole party.' },
  turn_undead: { id: 'turn_undead', name: 'Turn Undead', mp: 10, target: 'all_enemies', power: 1.35, stat: 'mag', desc: 'Holy blast against foes.' },
  divine_smite: { id: 'divine_smite', name: 'Divine Smite', mp: 12, target: 'enemy', power: 1.8, stat: 'atk', desc: 'Templar mace blow + minor heal.', selfHeal: 18 },
  sanctuary: { id: 'sanctuary', name: 'Sanctuary', mp: 18, target: 'all_allies', heal: 1.85, reviveAll: true, stat: 'mag', field:'heal', desc: 'Oracle mass heal & revives fallen.' },
  // Mage
  frostbolt: { id: 'frostbolt', name: 'Frostbolt', mp: 7, target: 'enemy', power: 1.65, stat: 'mag', desc: 'Piercing shard of ice.' },
  fireball: { id: 'fireball', name: 'Fireball', mp: 16, target: 'all_enemies', power: 1.45, stat: 'mag', desc: 'Scorches all enemies.' },
  tempest: { id: 'tempest', name: 'Arcane Tempest', mp: 24, target: 'all_enemies', power: 2.05, stat: 'mag', desc: 'Archmage elemental cataclysm.' },
  soul_drain: { id: 'soul_drain', name: 'Soul Drain', mp: 13, target: 'enemy', power: 1.9, lifesteal: 0.45, stat: 'mag', desc: 'Warlock shadow bolt draining HP.' },
  arcane_dart:{id:'arcane_dart',name:'Arcane Dart',mp:3,target:'enemy',power:1.05,stat:'mag',desc:'A reliable low-cost projectile.'},
  drowse:{id:'drowse',name:'Drowse',mp:5,target:'enemy',power:.45,stat:'mag',stunChance:.75,bossStunChance:.12,desc:'Light damage; 75% chance to interrupt and stun ordinary enemies for one turn (12% against bosses).'},
  lightning_arc:{id:'lightning_arc',name:'Lightning Arc',mp:10,target:'all_enemies',power:1.15,stat:'mag',desc:'Lightning jumps between every foe.'},
  reveal_secrets:{id:'reveal_secrets',name:'Reveal Secrets',mp:6,target:'field',stat:'mag',field:'reveal',desc:'In the dungeon, reveals nearby map squares, concealed traps and false walls, plus hints at unopened treasure and discoveries.'},
  mana_ward:{id:'mana_ward',name:'Mana Ward',mp:9,target:'ally',stat:'mag',ward:2,desc:'Halves magical damage received by one ally for their next two turns.'},
  ice_prison:{id:'ice_prison',name:'Ice Prison',mp:15,target:'enemy',power:.85,stat:'mag',stunChance:1,bossStunChance:.3,stunTurns:2,desc:'Freezes ordinary enemies for two turns; blunt damage shatters ice and fire thaws it for bonus damage. Interrupts charged attacks. Bosses have a 30% chance to lose one turn.'},
  firestorm:{id:'firestorm',name:'Firestorm',mp:26,target:'all_enemies',power:2.1,stat:'mag',desc:'A devastating wave of flame.'},
  time_distortion:{id:'time_distortion',name:'Time Distortion',mp:23,target:'all_enemies',power:.7,stat:'mag',delay:true,desc:'Deals light damage and moves each unacted enemy to the end of the current round.'},
  meteor:{id:'meteor',name:'Meteor',mp:36,target:'all_enemies',power:2.65,stat:'mag',desc:'Calls down a catastrophic meteor shower.'},
  star_lance:{id:'star_lance',name:'Star Lance',mp:27,target:'enemy',power:3.15,stat:'mag',desc:'Concentrates immense arcane power on one foe.'},
  holy_spark:{id:'holy_spark',name:'Holy Spark',mp:4,target:'enemy',power:1.05,stat:'mag',desc:'A low-cost bolt of radiant light.'},
  purify:{id:'purify',name:'Purify',mp:5,target:'ally',heal:.45,stat:'mag',cure:true,field:'heal',desc:'Cures poison and combat ailments; restores a little health.'},
  guardian_spirit:{id:'guardian_spirit',name:'Guardian Spirit',mp:10,target:'ally',stat:'mag',guard:true,desc:'Grants one ally damage reduction until their next turn.'},
  cleansing_wave:{id:'cleansing_wave',name:'Cleansing Wave',mp:15,target:'all_allies',heal:.8,stat:'mag',cure:true,field:'heal',desc:'Restores health and cures poison and combat ailments for the living party.'},
  silencing_word:{id:'silencing_word',name:'Silencing Word',mp:11,target:'enemy',power:.65,stat:'mag',desc:'A radiant seal that disrupts magical abilities and charged spells.'},
  radiant_spear:{id:'radiant_spear',name:'Radiant Spear',mp:15,target:'enemy',power:2.2,stat:'mag',desc:'Pierces one enemy with radiant magic.'},
  resurrection:{id:'resurrection',name:'Resurrection',mp:22,target:'ally',heal:1.85,stat:'mag',reviveAll:true,field:'heal',desc:'Revives a fallen ally or heals a living ally.'},
  divine_bulwark:{id:'divine_bulwark',name:'Divine Bulwark',mp:23,target:'all_allies',heal:1.05,stat:'mag',guard:true,ward:2,desc:'Heals and guards every living ally, halving magical damage for two turns.'},
  dawn_miracle:{id:'dawn_miracle',name:'Dawn Miracle',mp:32,target:'all_allies',heal:2.4,stat:'mag',reviveAll:true,cure:true,field:'heal',desc:'Restores health, revives the fallen and cures poison and combat ailments.'},
  oathlight:{id:'oathlight',name:'Oathlight',mp:15,target:'all_enemies',power:1.45,stat:'mag',desc:'Radiant light strikes all enemies. Unlocked by restoring the forgotten names; requires Cleric level 5 and a spell pick.'},
  seal_ward:{id:'seal_ward',name:'Seal Ward',mp:18,target:'all_allies',stat:'mag',ward:3,desc:'Halves incoming magic damage for three turns. Unlocked by repairing the eclipse seal; requires Mage level 8 and a spell pick.'},
  radiant_judgment:{id:'radiant_judgment',name:'Radiant Judgment',mp:29,target:'all_enemies',power:2.5,stat:'mag',desc:'A brilliant wave of holy energy.'},
  disarm:{id:'disarm',name:'Disarm',mp:8,target:'enemy',power:1.2,stat:'atk',stunChance:.65,bossStunChance:.20,desc:'Deflects a foe’s weapon and interrupts its attack on a successful stun.'},
  iron_wall:{id:'iron_wall',name:'Iron Wall',mp:14,target:'all_allies',heal:.65,stat:'def',guard:true,desc:'Guards the living party and restores a little health.'},
  blade_storm:{id:'blade_storm',name:'Blade Storm',mp:22,target:'all_enemies',power:1.8,stat:'atk',desc:'Strikes every foe with a powerful blade sweep.'},
  feint:{id:'feint',name:'Feint',mp:6,target:'enemy',power:.8,stat:'atk',stunChance:.7,bossStunChance:.15,desc:'A deceptive strike that can stun an enemy.'},
  shadow_blades:{id:'shadow_blades',name:'Shadow Blades',mp:18,target:'all_enemies',power:1.25,stat:'atk',critBonus:15,desc:'Throws a fan of blades at every foe.'},
  phantom_strike:{id:'phantom_strike',name:'Phantom Strike',mp:23,target:'enemy',power:2.6,stat:'atk',critBonus:30,desc:'A devastating precision strike.'},

};

// XP cost is the amount required to advance FROM the current level.
const PROGRESSION_VERSION=1, XP_MULTIPLIER={Rogue:.90,Fighter:1,Cleric:1.15,Mage:1.30};
const SPELL_TIERS=[
  {level:1,name:'Apprentice',Mage:['arcane_dart','frostbolt','drowse'],Cleric:['mend','holy_spark','purify']},
  {level:3,name:'Adept',Mage:['lightning_arc','reveal_secrets','mana_ward'],Cleric:['radiant_pulse','turn_undead','guardian_spirit']},
  {level:5,name:'Expert',Mage:['fireball','ice_prison'],Cleric:['cleansing_wave','radiant_spear','silencing_word','oathlight']},
  {level:8,name:'Master',Mage:['firestorm','time_distortion','seal_ward'],Cleric:['resurrection','divine_bulwark']},
  {level:11,name:'Grandmaster',Mage:['meteor','star_lance'],Cleric:['dawn_miracle','radiant_judgment']}
];
const STARTER_SPELLS={Mage:['arcane_dart','frostbolt'],Cleric:['mend','holy_spark']};
const MONSTER_LEVEL={slime:1,goblin:2,skeleton:3,wraith:4,mimic:5,iron_revenant:6,gloom_stalker:7,hollow_drake:9};
function xpRequired(role,level){return Math.max(1,Math.round(140*(XP_MULTIPLIER[role]||1)*Math.pow(1.40,Math.max(0,level-1))));}
function spellcaster(h){return !!STARTER_SPELLS[h?.role];}
function hasSpellbook(h){return !!h&&(spellcaster(h)||h.skills?.some(id=>SKILLS[id]?.field)||spellbookSpecializations(h).length>0||spellbookTomes(h).length>0||spellbookTreeMagic(h).length>0);}
function initializeProgression(h,fresh=false){
  if(fresh)h.treeVersion41=TREE_VERSION41;
  if(h.progressionVersion===PROGRESSION_VERSION)return;
  const oldNext=Math.max(1,Number(h.nextXp)||80),oldXp=Math.max(0,Number(h.xp)||0);
  h.nextXp=xpRequired(h.role,h.lv);
  // Preserve the fraction of the next level already earned on migration; never remove learned skills.
  h.xp=fresh?0:Math.min(h.nextXp-1,Math.floor(oldXp/oldNext*h.nextXp));
  if(fresh)h.skills=[...(STARTER_SPELLS[h.role]||({Fighter:['shield_bash'],Rogue:['twin_strike']}[h.role]||h.skills))];
  h.spellPicks=spellcaster(h)?(fresh?0:Math.max(0,h.lv-1)):0;
  h.progressionVersion=PROGRESSION_VERSION;
}
function availableSpells(h){return SPELL_TIERS.filter(t=>h.lv>=t.level).flatMap(t=>t[h.role]||[]).filter(id=>!h.skills.includes(id)&&questSpellUnlocked(id));}

const PROMOTIONS = {
  Fighter: [
    { name: 'Paladin', desc: 'Holy shield, minor party heal, high DEF & RES.', bonus: { def: 6, res: 5, hp: 20 }, skill: 'holy_aegis' },
    { name: 'Berserker', desc: 'Massive ATK, fierce cleave, lifesteal strikes.', bonus: { atk: 9, spd: 3, crit: 6 }, skill: 'blood_frenzy' },
  ],
  Rogue: [
    { name: 'Assassin', desc: 'Lethal CRIT chance and devastating backstabs.', bonus: { atk: 7, crit: 14, spd: 4 }, skill: 'execute' },
    { name: 'Bard', desc: 'Party healing melodies and supportive speed.', bonus: { mag: 7, res: 5, spd: 5 }, skill: 'war_ballad' },
  ],
  Cleric: [
    { name: 'Templar', desc: 'Frontline mace strikes paired with self-healing.', bonus: { atk: 7, def: 6, hp: 18 }, skill: 'divine_smite' },
    { name: 'Oracle', desc: 'Masterful group healing, revives, and radiant magic.', bonus: { mag: 10, res: 6, mp: 22 }, skill: 'sanctuary' },
  ],
  Mage: [
    { name: 'Archmage', desc: 'Unleashes devastating elemental AoE spells.', bonus: { mag: 11, mp: 25, crit: 5 }, skill: 'tempest' },
    { name: 'Warlock', desc: 'Dark shadow bolts that siphon enemy vitality.', bonus: { mag: 8, hp: 20, def: 4 }, skill: 'soul_drain' },
  ],
};

const SKILL_TREES = {
  Fighter: [
    { id: 'f_might', tier: 1, name: 'Iron Training', max: 3, type: 'passive', stat: 'atk', perRank: 3, desc: '+3 ATK per rank.' },
    { id: 'f_guard', tier: 1, name: 'Stalwart Guard', max: 3, type: 'passive', stat: 'def', perRank: 3, desc: '+3 DEF per rank.' },
    { id: 'f_cleave', tier: 2, name: 'Sweeping Cleave', max: 1, type: 'skill', skillId: 'cleave', desc: 'Unlocks/enhances Cleave AoE.' },
    { id: 'f_vigor', tier: 2, name: 'Veteran Vigor', max: 3, type: 'passive', stat: 'maxHp', perRank: 18, desc: '+18 Max HP per rank.' },
    { id: 'f_ult', tier: 3, name: 'Promotion Mastery', max: 3, type: 'passive', stat: 'atk', perRank: 5, promoOnly: true, desc: '+5 ATK per rank (Level 5+, class upgrade required).' },
  ],
  Rogue: [
    { id: 'r_agil', tier: 1, name: 'Quick Footwork', max: 3, type: 'passive', stat: 'spd', perRank: 3, desc: '+3 SPD per rank.' },
    { id: 'r_keen', tier: 1, name: 'Keen Eye', max: 3, type: 'passive', stat: 'crit', perRank: 5, desc: '+5% CRIT per rank.' },
    { id: 'r_shadow', tier: 2, name: 'Shadowstep', max: 1, type: 'skill', skillId: 'shadowstep', desc: 'Unlocks Shadowstep lunge.' },
    { id: 'r_edge', tier: 2, name: 'Serrated Blades', max: 3, type: 'passive', stat: 'atk', perRank: 3, desc: '+3 ATK per rank.' },
    { id: 'r_ult', tier: 3, name: 'Guild Mastery', max: 3, type: 'passive', stat: 'crit', perRank: 6, promoOnly: true, desc: '+6% CRIT per rank (Level 5+, class upgrade required).' },
  ],
  Cleric: [
    { id: 'c_faith', tier: 1, name: 'Devotion', max: 3, type: 'passive', stat: 'mag', perRank: 3, desc: '+3 MAG per rank.' },
    { id: 'c_ward', tier: 1, name: 'Sacred Ward', max: 3, type: 'passive', stat: 'res', perRank: 3, desc: '+3 RES per rank.' },
    { id: 'c_pulse', tier: 2, name: 'Healing Focus', max: 3, type: 'passive', stat: 'mag', perRank: 2, desc: '+2 MAG per rank. Learn Radiant Pulse in the spellbook.' },
    { id: 'c_mana', tier: 2, name: 'Deep Wellspring', max: 3, type: 'passive', stat: 'maxMp', perRank: 12, desc: '+12 Max MP per rank.' },
    { id: 'c_ult', tier: 3, name: 'Divine Grace', max: 3, type: 'passive', stat: 'mag', perRank: 5, promoOnly: true, desc: '+5 MAG per rank (Level 5+, class upgrade required).' },
  ],
  Mage: [
    { id: 'm_focus', tier: 1, name: 'Arcane Focus', max: 3, type: 'passive', stat: 'mag', perRank: 4, desc: '+4 MAG per rank.' },
    { id: 'm_mana', tier: 1, name: 'Mana Conduit', max: 3, type: 'passive', stat: 'maxMp', perRank: 14, desc: '+14 Max MP per rank.' },
    { id: 'm_fire', tier: 2, name: 'Spell Ward', max: 3, type: 'passive', stat: 'res', perRank: 3, desc: '+3 RES per rank. Learn Fireball in the spellbook.' },
    { id: 'm_haste', tier: 2, name: 'Quick Chant', max: 3, type: 'passive', stat: 'spd', perRank: 2, desc: '+2 SPD per rank.' },
    { id: 'm_ult', tier: 3, name: 'Arch-Power', max: 3, type: 'passive', stat: 'mag', perRank: 6, promoOnly: true, desc: '+6 MAG per rank (Level 5+, class upgrade required).' },
  ],
};

// Higher-tier martial techniques and passives; spellcasters learn new spells in the spellbook.
SKILL_TREES.Fighter.push(
  {id:'f_disarm',tier:2,name:'Disarm',max:1,type:'skill',skillId:'disarm',desc:'Interrupt a foe with a trained weapon strike.'},
  {id:'f_wall',tier:4,name:'Iron Wall',max:1,type:'skill',skillId:'iron_wall',promo:'Paladin',desc:'Protect the entire party.'},
  {id:'f_storm',tier:4,name:'Blade Storm',max:1,type:'skill',skillId:'blade_storm',promo:'Berserker',desc:'Sweep all foes with a powerful attack.'},
  {id:'f_legend',tier:5,name:'Legendary Endurance',max:3,type:'passive',stat:'maxHp',perRank:22,desc:'+22 Max HP per rank.'});
SKILL_TREES.Rogue.push(
  {id:'r_feint',tier:2,name:'Feint',max:1,type:'skill',skillId:'feint',desc:'Deceive and interrupt an enemy.'},
  {id:'r_phantom',tier:4,name:'Phantom Strike',max:1,type:'skill',skillId:'phantom_strike',promo:'Assassin',desc:'Devastating single-target precision attack.'},
  {id:'r_blades',tier:4,name:'Shadow Blades',max:1,type:'skill',skillId:'shadow_blades',promo:'Bard',desc:'Strike every foe with thrown blades.'},
  {id:'r_legend',tier:5,name:'Untouchable',max:3,type:'passive',stat:'eva',perRank:6,desc:'+6% evasion per rank.'});
SKILL_TREES.Cleric.push(
  {id:'c_templar',tier:4,name:'Templar Resolve',max:3,type:'passive',stat:'def',perRank:5,promo:'Templar',desc:'+5 DEF per rank.'},
  {id:'c_oracle',tier:4,name:'Oracle Insight',max:3,type:'passive',stat:'maxMp',perRank:15,promo:'Oracle',desc:'+15 Max MP per rank.'},
  {id:'c_legend',tier:5,name:'Radiant Soul',max:3,type:'passive',stat:'res',perRank:6,desc:'+6 RES per rank.'});
SKILL_TREES.Mage.push(
  {id:'m_archmage',tier:4,name:'Archmage Mastery',max:3,type:'passive',stat:'mag',perRank:5,promo:'Archmage',desc:'+5 MAG per rank.'},
  {id:'m_warlock',tier:4,name:'Warlock Vitality',max:3,type:'passive',stat:'maxHp',perRank:20,promo:'Warlock',desc:'+20 Max HP per rank.'},
  {id:'m_legend',tier:5,name:'Arcane Reservoir',max:3,type:'passive',stat:'maxMp',perRank:18,desc:'+18 Max MP per rank.'});
Object.assign(SKILLS,{
 beacon:{id:'beacon',name:'Beacon of Resolve',mp:18,target:'all_allies',stat:'def',heal:.8,guard:true,ward:1,desc:'Restores a little health and guards every living ally; one-turn magic ward.'},
 fury_lance:{id:'fury_lance',name:'Ruinous Lunge',mp:20,target:'enemy',power:2.35,stat:'atk',lifesteal:.2,desc:'Powerful strike that recovers 20% damage as HP.'},
 shadow_veil:{id:'shadow_veil',name:'Veil Strike',mp:17,target:'enemy',power:1.55,stat:'atk',stunChance:.8,bossStunChance:.25,critBonus:25,desc:'Precision attack with a strong interrupt chance.'},
 rally_song:{id:'rally_song',name:'Ballad of Resolve',mp:16,target:'all_allies',stat:'mag',heal:.85,cure:true,ward:1,desc:'Heals, removes ailments and wards every living ally.'},
 celestial_chain:{id:'celestial_chain',name:'Celestial Chain',mp:25,target:'all_enemies',stat:'mag',power:1.25,delay:true,desc:'Radiant chain damages every enemy and delays unacted enemies.'},
 aegis_of_dawn:{id:'aegis_of_dawn',name:'Aegis of Dawn',mp:28,target:'all_allies',stat:'mag',heal:1.3,guard:true,ward:3,cure:true,desc:'Heal, cleanse, guard and ward the party for three turns.'},
 rift_lance:{id:'rift_lance',name:'Rift Lance',mp:28,target:'enemy',stat:'mag',power:2.7,stunChance:.85,bossStunChance:.35,desc:'Heavy arcane strike; interrupts a powerful foe.'},
 stormglass:{id:'stormglass',name:'Stormglass',mp:31,target:'all_enemies',stat:'mag',power:2.25,delay:true,desc:'Lightning burst that delays unacted enemies.'}
});
SPELL_TIERS.push({level:14,name:'Ascendant',Mage:['rift_lance','stormglass'],Cleric:['celestial_chain','aegis_of_dawn']});
const branchNodes={
 Fighter:[['f_beacon','Paladin','f_wall','beacon'],['f_fury','Berserker','f_storm','fury_lance']],
 Rogue:[['r_veil','Assassin','r_phantom','shadow_veil'],['r_rally','Bard','r_blades','rally_song']],
 Cleric:[['c_resolve','Templar','c_templar','def',4],['c_channel','Oracle','c_oracle','mag',4]],
 Mage:[['m_storm','Archmage','m_archmage','mag',4],['m_blood','Warlock','m_warlock','res',5]]
};
for(const [role,nodes] of Object.entries(branchNodes))for(const [id,promo,requires,kind,perRank] of nodes){
 const skill=SKILLS[kind];SKILL_TREES[role].push(skill?{id,promo,requires,tier:6,name:skill.name,max:1,type:'skill',skillId:kind,desc:skill.desc}:{id,promo,requires,tier:6,name:promo+' Ascendance',max:2,type:'passive',stat:kind,perRank,desc:'+'+perRank+' '+kind.toUpperCase()+' per rank.'});
}
SKILL_TREES.Rogue.push({id:'r_pathfinder',tier:3,name:'Pathfinder',max:1,type:'passive',stat:'eva',perRank:2,desc:'+2% evasion; notices concealed hazards up to two squares away and improves patrol evasion.'});
SKILL_TREES.Cleric.push({id:'c_camp',tier:3,name:'Camp Steward',max:1,type:'passive',stat:'res',perRank:2,desc:'+2 RES; when conscious, increases camp recovery from 25% to 30%.'});
const SKILL_LEVELS=[0,1,3,5,8,11,14];
function skillNodeLocked(h,n){if(renovatedTree41(h)&&n.level!=null)return !talentRequirements41(h,n);return h.lv<SKILL_LEVELS[n.tier]||(n.promoOnly&&!h.promo)||(n.promo&&h.promo!==n.promo)||(n.requires&&!(h.tree?.[n.requires]>0));}
function skillNodeRequirement(n){if(n.level!=null){const name=id=>Object.values(TREES41).flat().find(p=>p.id===id)?.name||id;return 'Character Level '+n.level+(n.requires?' · Requires '+name(n.requires):'')+(n.requiresAny?' · Requires either '+n.requiresAny.map(name).join(' or '):'')+(n.choice?' · Choose one evolution':'');}return 'Level '+SKILL_LEVELS[n.tier]+(n.promo?' · '+n.promo:n.promoOnly?' · Class upgrade':'')+(n.requires?' · Requires '+(Object.values(SKILL_TREES).flat().find(t=>t.id===n.requires)?.name||n.requires)+' Skill Level 1':'');}
const CLASS_TEMPLATES = {
  Fighter: { icon: '⚔️', role: 'Frontline Tank', color: '#ef4444', maxHp: 36, maxMp: 12,  base: { atk: 12, def: 9, mag: 4, res: 5, spd: 10, crit: 7, eva: 4 }, equip: { weapon: 'iron_broadsword', armor: 'chainmail', offhand: 'wood_shield', accessory: null }, skills: ['shield_bash'] },
  Rogue:   { icon: '🗡️', role: 'Critical Striker', color: '#22c55e', maxHp: 28, maxMp: 16, base: { atk: 10, def: 6, mag: 5, res: 6, spd: 15, crit: 14, eva: 12 }, equip: { weapon: 'twin_daggers', armor: 'leather_vest', offhand: null, accessory: null }, skills: ['twin_strike'] },
  Cleric:  { icon: '✝️', role: 'Healer & Support', color: '#facc15', maxHp: 26, maxMp: 18, base: { atk: 7, def: 7, mag: 12, res: 11, spd: 11, crit: 5, eva: 6 }, equip: { weapon: 'oak_mace', armor: 'acolyte_robe', offhand: 'wood_shield', accessory: null }, skills: ['mend', 'holy_spark'] },
  Mage:    { icon: '🔮', role: 'Arcane Blaster', color: '#38bdf8', maxHp: 22, maxMp: 24, base: { atk: 5, def: 4, mag: 15, res: 10, spd: 13, crit: 8, eva: 7 }, equip: { weapon: 'ash_staff', armor: 'mage_robe', offhand: 'silver_tome', accessory: null }, skills: ['arcane_dart', 'frostbolt'] },
};

const MONSTERS = {
  slime: { id: 'slime', name: 'Acid Slime', hp: 38, atk: 12, def: 4, mag: 6, res: 4, spd: 8, xp: 24, gold: 18, color: '#4ade80' },
  goblin: { id: 'goblin', name: 'Goblin Raider', hp: 46, atk: 16, def: 6, mag: 5, res: 4, spd: 13, xp: 30, gold: 25, color: '#a3e635' },
  skeleton: { id: 'skeleton', name: 'Skeleton Knight', hp: 68, atk: 21, def: 11, mag: 8, res: 7, spd: 10, xp: 45, gold: 38, color: '#e2e8f0' },
  wraith: { id: 'wraith', name: 'Shadow Wraith', hp: 78, atk: 20, def: 8, mag: 22, res: 14, spd: 15, xp: 62, gold: 52, color: '#a78bfa' },
  mimic: { id: 'mimic', name: 'Gilded Mimic', hp: 105, atk: 27, def: 14, mag: 10, res: 10, spd: 11, xp: 85, gold: 120, color: '#facc15' },
  troll:{id:'troll',name:'Moss Troll',hp:145,atk:24,def:10,mag:8,res:8,spd:8,xp:98,gold:72,color:'#65a30d',art:'goblin'},
  cultist:{id:'cultist',name:'Cinder Acolyte',hp:74,atk:11,def:6,mag:22,res:15,spd:14,xp:72,gold:61,color:'#f97316',art:'wraith'},
  assassin:{id:'assassin',name:'Veilblade',hp:104,atk:29,def:10,mag:8,res:10,spd:22,xp:112,gold:86,color:'#94a3b8',art:'goblin'},
  necromancer:{id:'necromancer',name:'Bone Weaver',hp:128,atk:15,def:11,mag:34,res:22,spd:17,xp:144,gold:120,color:'#a78bfa',art:'wraith'},
  crypt_warden: {id:'crypt_warden',name:'Crypt Warden',hp:240,atk:20,def:10,mag:18,res:9,spd:10,xp:115,gold:125,color:'#94a3b8',boss:true,art:'skeleton',nova:'Grave Tremor',novaMagic:false},
  ash_sentinel: {id:'ash_sentinel',name:'Ash Sentinel',hp:390,atk:29,def:15,mag:25,res:14,spd:14,xp:190,gold:210,color:'#fb923c',boss:true,art:'skeleton',nova:'Cinder Shock',novaMagic:true},
  mirror_regent: {id:'mirror_regent',name:'Mirror Regent',hp:560,atk:34,def:20,mag:33,res:21,spd:16,xp:290,gold:300,color:'#a5b4fc',boss:true,art:'wraith',nova:'Shattered Reflections',novaMagic:true},
  iron_revenant: {id:'iron_revenant',name:'Iron Revenant',hp:132,atk:32,def:21,mag:12,res:12,spd:13,xp:110,gold:90,color:'#a1a1aa',art:'skeleton'},
  gloom_stalker: {id:'gloom_stalker',name:'Gloom Stalker',hp:115,atk:27,def:13,mag:29,res:22,spd:20,xp:122,gold:96,color:'#818cf8',art:'wraith'},
  hollow_drake: {id:'hollow_drake',name:'Hollow Drake',hp:180,atk:39,def:24,mag:33,res:20,spd:18,xp:155,gold:145,color:'#f97316',art:'goblin'},
  vault_colossus: {id:'vault_colossus',name:'Vault Colossus',hp:760,atk:42,def:29,mag:25,res:20,spd:14,xp:400,gold:420,color:'#fbbf24',boss:true,art:'skeleton',nova:'Vaultquake',novaMagic:false},
  eclipse_oracle: {id:'eclipse_oracle',name:'Eclipse Oracle',hp:960,atk:43,def:26,mag:48,res:32,spd:22,xp:550,gold:550,color:'#f472b6',boss:true,art:'wraith',nova:'Black Eclipse',novaMagic:true},
  silver_echo:{id:'silver_echo',name:'Silver Echo',hp:430,atk:32,def:17,mag:28,res:18,spd:19,xp:230,gold:180,color:'#b7d6ed',boss:true,art:'wraith',nova:'Splintered Image',novaMagic:true},
  oath_custodian:{id:'oath_custodian',name:'Oathbound Custodian',hp:1080,atk:49,def:31,mag:44,res:35,spd:20,xp:620,gold:500,color:'#d4bc88',boss:true,art:'skeleton',nova:'Oathbreaker’s Toll',novaMagic:true},
  malakor: { id: 'malakor', name: 'Arch-Lich Malakor', hp: 1420, atk: 55, def: 36, mag: 60, res: 38, spd: 25, xp: 900, gold: 1000, color: '#c084fc', boss: true, nova:'Sable Nova',novaMagic:true },
};

// Tactics are encounter-local; only existing persistent poison survives battle.
Object.assign(MONSTERS,{
 salt_husk:{id:'salt_husk',name:'Salt Husk',hp:205,atk:43,def:25,mag:29,res:24,spd:19,xp:185,gold:140,color:'#93d4c7'},
 tide_witch:{id:'tide_witch',name:'Tide Witch',hp:175,atk:28,def:18,mag:48,res:32,spd:22,xp:200,gold:145,color:'#51bed3'},
 crystal_hound:{id:'crystal_hound',name:'Crystal Hound',hp:230,atk:51,def:29,mag:24,res:19,spd:26,xp:240,gold:165,color:'#f3b5d0'},
 rift_scribe:{id:'rift_scribe',name:'Rift Scribe',hp:200,atk:27,def:21,mag:55,res:36,spd:24,xp:245,gold:185,color:'#d4a3ff'},
 tide_archon:{id:'tide_archon',name:'Tide Archon',hp:1700,atk:62,def:40,mag:65,res:43,spd:28,xp:1300,gold:1000,color:'#76e4dd',boss:true,nova:'Undertow',novaMagic:true},
 glass_heart:{id:'glass_heart',name:'Heart of Glass',hp:2250,atk:70,def:48,mag:72,res:50,spd:30,xp:1700,gold:1200,color:'#eeb9ff',boss:true,nova:'Prismatic Collapse',novaMagic:true}
});
const DAMAGE_LABELS={slash:'Slashing',pierce:'Piercing',blunt:'Blunt',fire:'Fire',frost:'Frost',lightning:'Lightning',holy:'Radiant',shadow:'Shadow',arcane:'Arcane'};
const WEAPON_TYPES={wayfarer_blade:'slash',sable_stiletto:'pierce',iron_broadsword:'slash',steel_claymore:'slash',runeblade:'slash',duskblade:'slash',twin_daggers:'pierce',shadow_dirk:'pierce',oak_mace:'blunt',sun_mace:'blunt',aurora_mace:'blunt',ash_staff:'blunt',frost_staff:'blunt',starfall_staff:'blunt'};
const SKILL_TYPES={stormbrand:"lightning",shield_bash:'blunt',cleave:'slash',blood_frenzy:'slash',twin_strike:'pierce',shadowstep:'pierce',execute:'pierce',turn_undead:'holy',divine_smite:'holy',frostbolt:'frost',fireball:'fire',tempest:'lightning',soul_drain:'shadow',arcane_dart:'arcane',drowse:'arcane',lightning_arc:'lightning',ice_prison:'frost',firestorm:'fire',time_distortion:'arcane',meteor:'fire',star_lance:'arcane',holy_spark:'holy',silencing_word:'holy',radiant_spear:'holy',radiant_judgment:'holy',oathlight:'holy',disarm:'blunt',blade_storm:'slash',feint:'pierce',shadow_blades:'pierce',phantom_strike:'pierce'};
Object.assign(SKILL_TYPES,{beacon:"holy",fury_lance:"slash",shadow_veil:"pierce",rally_song:"holy",celestial_chain:"holy",aegis_of_dawn:"holy",rift_lance:"arcane",stormglass:"lightning"});
const TACTICS={
  slime:{weak:['frost'],resist:['pierce'],role:'Acid strikes · poison',damage:'blunt'},
  goblin:{weak:['slash'],resist:[],role:'Cowardly · may call help or surrender',morale:true,damage:'slash'},
  skeleton:{weak:['blunt','holy'],resist:['pierce'],role:'Shields wounded allies',damage:'slash',protector:true,row:'front'},
  wraith:{weak:['holy','lightning'],resist:['slash','pierce','blunt','shadow'],role:'Curses vulnerable casters',damage:'shadow',row:'back'},
  mimic:{weak:['fire'],resist:['pierce'],role:'Crushing bite · bleeding',damage:'blunt'},
  troll:{weak:['fire'],resist:['blunt'],role:'Regenerates unless struck by fire',damage:'blunt',regen:true},
  cultist:{weak:['pierce','holy'],resist:['fire'],role:'Heals wounded enemies · fire magic',damage:'fire',row:'back'},
  assassin:{weak:['blunt'],resist:['shadow'],role:'Flanks and bleeds back-row heroes',damage:'pierce',row:'back'},
  necromancer:{weak:['holy'],resist:['shadow'],role:'Summons skeletons · silences magic',damage:'shadow',row:'back'},
  iron_revenant:{weak:['lightning'],resist:['slash','pierce'],role:'Armored protector · counterattack',damage:'blunt',protector:true},
  gloom_stalker:{weak:['holy'],resist:['shadow','frost'],role:'Ambushes vulnerable rear heroes · blindness',damage:'shadow',row:'back'},
  hollow_drake:{weak:['frost'],resist:['fire'],role:'Flame breath · burning',damage:'fire'},
  crypt_warden:{weak:['blunt','holy'],resist:['pierce'],role:'Fortifies before Grave Tremor',damage:'blunt',phase:'fortify'},
  ash_sentinel:{weak:['frost'],resist:['fire'],role:'Cinder Shock burns the party',damage:'fire',phase:'burn'},
  mirror_regent:{weak:['lightning'],resist:['shadow'],role:'Conjures a reflection during its phase change',damage:'arcane',phase:'mirror'},
  vault_colossus:{weak:['lightning'],resist:['slash','pierce'],role:'Armored counterattack · Vaultquake',damage:'blunt',phase:'counter'},
  eclipse_oracle:{weak:['holy'],resist:['shadow','arcane'],role:'Magic wards · silencing eclipse',damage:'shadow',phase:'silence'},
  silver_echo:{weak:['lightning','holy'],resist:['shadow'],role:'Summons a reflection · charged freeze',damage:'arcane',phase:'mirror'},
  oath_custodian:{weak:['holy','lightning'],resist:['shadow','pierce'],role:'Magic ward · silencing ritual',damage:'shadow',phase:'silence'},
  malakor:{weak:['holy'],resist:['shadow','frost'],role:'Summons undead · terror at low HP',damage:'shadow',phase:'lich'}
};
Object.assign(TACTICS,{
 salt_husk:{weak:['fire','blunt'],resist:['frost'],role:'Protects weaker casters',protector:true,damage:'blunt'},
 tide_witch:{weak:['lightning'],resist:['frost'],role:'Heals wounded allies; frost magic',row:'back',damage:'frost'},
 crystal_hound:{weak:['blunt'],resist:['slash','pierce'],role:'Fast piercing attacks',damage:'pierce'},
 rift_scribe:{weak:['holy'],resist:['arcane'],role:'Summons husks; arcane magic',row:'back',damage:'arcane'},
 tide_archon:{weak:['lightning'],resist:['frost'],role:'Summons a husk · flooding magic',phase:'tide',damage:'frost'},
 glass_heart:{weak:['blunt','holy'],resist:['arcane','lightning'],role:'Crystal ward · prismatic collapse',phase:'glass',damage:'arcane'}
});
/* v2.3: original procedural encounter illustrations, journal and presentation.
   Art is entirely local vector geometry, not external game assets. */
const CREATURE_LORE={
 slime:'A pool of corroded alchemical waste that learned to hunt.',goblin:'Scavengers of the upper crypts. Break their morale before they call for aid.',skeleton:'The keep’s dead soldiers still guard their former comrades.',wraith:'A restless shade, barely touched by ordinary weapons.',mimic:'A patient predator disguised as an unattended prize.',troll:'Moss and stone protect a body that rapidly repairs itself.',cultist:'An ember-worshipping adept who keeps allies alive.',assassin:'A masked blade in the dark, hunting vulnerable spellcasters.',necromancer:'A weaver of stolen bones and forbidden rites.',iron_revenant:'A hollow suit of armor animated by an ancient oath.',gloom_stalker:'A many-eyed hunter that follows the party’s shadows.',hollow_drake:'A winged remnant of the furnaces, still breathing fire.',crypt_warden:'The crypt’s last knight bars the passage below.',ash_sentinel:'A furnace guardian whose armor glows from within.',mirror_regent:'A sovereign of fractured glass and stolen reflections.',vault_colossus:'An enormous brass construct built to keep the vault sealed.',eclipse_oracle:'A sightless prophet surrounded by an eclipsed halo.',silver_echo:'A reflection that escaped the silver mirror.',oath_custodian:'A bound guardian whose oath outlived the keep.',malakor:'The fallen arch-lich who binds his court to an endless night.'
};
const BOSS_INTRO={
 crypt_warden:'Stone scrapes against stone. The dead knight lifts its blade.',ash_sentinel:'The furnace roars; molten light leaks through the sentinel’s armor.',mirror_regent:'Every reflection turns toward you. One steps out of the glass.',vault_colossus:'The vault trembles as ancient gears begin to turn.',eclipse_oracle:'The torchlight collapses into a black halo.',silver_echo:'Your reflection moves a heartbeat too late.',oath_custodian:'A solemn bell rings from beyond the sealed gate.',malakor:'The stars gutter. A crown rises from the throne of bones.'
};
const COUNTERPLAY={
 troll:'Use fire to suppress regeneration.',cultist:'Focus the healer or silence it before attacking other foes.',necromancer:'Silence or eliminate the summoner early.',assassin:'Protect wounded rear-row heroes.',gloom_stalker:'Protect vulnerable casters; radiant damage exploits its weakness.',skeleton:'Blunt weapons or radiant magic bypass its piercing resistance.',iron_revenant:'Use lightning; avoid attacking when it is guarding.',mirror_regent:'Prioritize summoned reflections and interrupt the charged attack.',crypt_warden:'Guard or interrupt Grave Tremor.',ash_sentinel:'Use frost; cleanse burns and interrupt Cinder Shock.',vault_colossus:'Lightning is effective. Avoid physical attacks while it guards.',eclipse_oracle:'Radiant magic and interrupts counter its ward and charge.',silver_echo:'Use lightning or radiant magic; interrupt the charged attack.',oath_custodian:'Use radiant or lightning attacks; interrupt its ritual.',malakor:'Radiant damage, protection, interrupts and clearing summons are valuable.'
};
Object.assign(CREATURE_LORE,{salt_husk:'Salt-crusted watchers of the buried estuary.',tide_witch:'A keeper of drowned memory who bends water to her will.',crystal_hound:'A living shard that stalks crystalline tunnels.',rift_scribe:'A keeper of fractures between worlds.',tide_archon:'The last steward of the ancient current.',glass_heart:'An imprisoned intelligence built from the kingdom’s discarded memories.'});
Object.assign(BOSS_INTRO,{tide_archon:'The water rises without a ripple. A crown of coral emerges.',glass_heart:'The chamber resonates with a thousand voices. The crystal unfolds.'});
Object.assign(COUNTERPLAY,{tide_witch:'Interrupt healing and use lightning.',salt_husk:'Blunt and fire attacks exploit its brittle shell.',crystal_hound:'Shatter its shell with blunt attacks.',rift_scribe:'Silence or defeat the summoner.',tide_archon:'Guard or ward against Undertow; interrupt the charge and defeat its husk.',glass_heart:'Blunt attacks exploit crystal; silence or stun Prismatic Collapse.'});
function normalizeBestiary(s){
 const old=s.bestiary&&typeof s.bestiary==='object'?s.bestiary:{}, clean={};
 for(const id of Object.keys(MONSTERS)){
  const e=old[id];if(!e||typeof e!=='object')continue;
  const n=v=>Math.min(999999,Math.max(0,Math.floor(Number(v)||0)));
  clean[id]={encounters:n(e.encounters),defeated:n(e.defeated),floors:[...new Set((Array.isArray(e.floors)?e.floors:[]).filter(f=>Number.isInteger(f)&&f>=0&&f<FLOORS.length))],legacy:!!e.legacy};
 }
 // Known old guardian victories are evidence; unknown historic counts are not fabricated.
 FLOORS.forEach((f,i)=>{if(s.defeatedGuardians?.[i]&&!clean[f.guardian])clean[f.guardian]={encounters:0,defeated:0,floors:[i],legacy:true};});
 s.bestiary=clean;
}
function recordSighting(id){
 if(!MONSTERS[id]||!battle||battle.seenSpecies.has(id))return;
 battle.seenSpecies.add(id);
 const e=state.bestiary[id]||{encounters:0,defeated:0,floors:[],legacy:false};
 const f=battle.challenge?.floor??state.floor;e.encounters++;if(!e.floors.includes(f))e.floors.push(f);
 state.bestiary[id]=e;
}
function recordBattleDefeats(){
 for(const e of battle.enemies)if(e.hp<=0&&!e.summoned&&!e.resolution&&state.bestiary[e.id])state.bestiary[e.id].defeated++;
}
let bestiaryFilter='all';
function openBestiary(filter=bestiaryFilter){
 if(!questCanAct())return;
 bestiaryFilter=['all','guardian','ordinary'].includes(filter)?filter:'all';
 document.getElementById('modal-overlay').classList.remove('hidden');
 document.getElementById('modal-title').textContent='Bestiary';
 const ids=Object.keys(MONSTERS).filter(id=>state.bestiary[id]&&(bestiaryFilter==='all'||!!MONSTERS[id].boss===(bestiaryFilter==='guardian')));
 const count=Object.keys(state.bestiary).length;
 document.getElementById('modal-body').innerHTML='<div class="list-pinned flex flex-wrap gap-2 items-center mb-3"><button onclick="openQuestJournal()" class="nav-btn px-3 py-2 rounded">Quests</button><button onclick="showJournal()" class="nav-btn px-3 py-2 rounded">Expedition log</button>'+['all','ordinary','guardian'].map(f=>'<button class="nav-btn px-3 py-2 rounded '+(f===bestiaryFilter?'border-amber-300 text-amber-200':'')+'" aria-pressed="'+(f===bestiaryFilter)+'" onclick="openBestiary(\''+f+'\')">'+({all:'All',ordinary:'Creatures',guardian:'Guardians'})[f]+'</button>').join('')+'<span class="text-amber-200 ml-auto">'+count+'/'+Object.keys(MONSTERS).length+' discovered</span></div>'+
 (ids.length?'<div class="grid grid-cols-1 lg:grid-cols-2 gap-3">'+ids.map(id=>{const m=MONSTERS[id],t=TACTICS[id],e=state.bestiary[id];return '<article class="glass-panel p-3 rounded-xl flex items-start gap-3"><div class="bestiary-art shrink-0">'+getMonsterArtwork(id,m.color)+'</div><div class="min-w-0"><h4 class="font-display text-amber-200 font-bold text-base">'+m.name+'</h4><p class="text-xs text-zinc-300 mt-1">'+CREATURE_LORE[id]+'</p><p class="text-xs text-zinc-400 mt-1">'+e.floors.map(f=>FLOORS[f].code).join(', ')+' · '+e.encounters+' recorded encounter'+(e.encounters===1?'':'s')+' · '+e.defeated+' defeated'+(e.legacy?' · prior guardian victory':'')+'</p><p class="text-sm text-emerald-300 mt-2">Weak: '+(t.weak.map(x=>DAMAGE_LABELS[x]).join(', ')||'None')+'</p><p class="text-sm text-rose-300">Resists: '+(t.resist.map(x=>DAMAGE_LABELS[x]).join(', ')||'None')+'</p><p class="text-sm text-zinc-200 mt-2">'+t.role+'</p><p class="text-xs text-amber-200 mt-1">'+(COUNTERPLAY[id]||'Exploit weaknesses and protect wounded allies.')+'</p></div></article>';}).join('')+'</div>':'<p class="text-zinc-300 py-8 text-center">No creatures recorded in this category. Explore the dungeon to discover them.</p>');
}
const PRESENTATION_KEY='sanctum_presentation_v23';
let presentation={motion:'system',ambience:true,volume:60,quality:'auto',muted:false,autoEquip:false,textSize:'standard',contrast:false,movement:null};
function reducedMotion(){return presentation.motion==='reduced'||(presentation.motion==='system'&&!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);}
function applyPresentation(){
 document.documentElement?.classList.toggle('reduce-motion',reducedMotion());
 const b=document.getElementById('mute-btn');if(b){b.textContent=isMuted?'🔇':'🔊';b.setAttribute('aria-pressed',String(isMuted));}
 applyAccessibility39();
}
function setPresentation(key,value){
 if(key==='motion'&&['system','reduced','full'].includes(value))presentation.motion=value;
 if(key==='quality'&&['auto','low','high'].includes(value))presentation.quality=value;
 if(key==='ambience')presentation.ambience=!!value;
 if(key==='textSize'&&['standard','large','largest'].includes(value))presentation.textSize=value;
 if(key==='contrast')presentation.contrast=!!value;
 if(key==='movement')presentation.movement=normalizeMovement39(value);
 if(key==='volume')presentation.volume=Math.max(0,Math.min(100,Number(value)||0));
 if(key==='muted'){isMuted=!!value;presentation.muted=isMuted;}
 if(key==='autoEquip'){presentation.autoEquip=!!value;if(value&&state&&!battle&&questCanAct()){markAutoGear();saveGame(false);}else autoGearPendingState=null;}
 try{localStorage.setItem(PRESENTATION_KEY,JSON.stringify(presentation));}catch(e){}
 applyPresentation();syncAmbience();if(key==='quality')resizeCanvas();
}
function restorePresentation(){
 try{const p=JSON.parse(localStorage.getItem(PRESENTATION_KEY)||'{}');if(['system','reduced','full'].includes(p.motion))presentation.motion=p.motion;if(['auto','low','high'].includes(p.quality))presentation.quality=p.quality;if(typeof p.ambience==='boolean')presentation.ambience=p.ambience;if(typeof p.autoEquip==='boolean')presentation.autoEquip=p.autoEquip;if(Number.isFinite(p.volume))presentation.volume=Math.max(0,Math.min(100,p.volume));isMuted=presentation.muted=!!p.muted;if(['standard','large','largest'].includes(p.textSize))presentation.textSize=p.textSize;if(typeof p.contrast==='boolean')presentation.contrast=p.contrast;presentation.movement=normalizeMovement39(p.movement);}catch(e){}
 applyPresentation();
}
function openPresentation(){
 if(battle){showMessage('Settings are available after combat.');return;}
 document.getElementById('modal-overlay').classList.remove('hidden');
 document.getElementById('modal-title').textContent='Settings';document.getElementById('modal-body').scrollTop=0;
 const options=(values,current)=>values.map(([v,l])=>'<option value="'+v+'" '+(current===v?'selected':'')+'>'+l+'</option>').join('');
 document.getElementById('modal-body').innerHTML='<div class="max-w-xl mx-auto flex flex-col gap-4"><label class="settings-row">Motion <select class="nav-btn px-3 py-2 rounded" onchange="setPresentation(\'motion\',this.value)">'+options([['system','Follow device'],['reduced','Reduced'],['full','Full']],presentation.motion)+'</select></label><label class="settings-row">Combat pacing <select class="nav-btn px-3 py-2 rounded" onchange="setCombatPacing(this.value)">'+options([['normal','Normal'],['fast','Fast']],combatPacing)+'</select></label><label class="settings-row">Renderer quality <select class="nav-btn px-3 py-2 rounded" onchange="setPresentation(\'quality\',this.value)">'+options([['auto','Automatic'],['low','Performance'],['high','Detailed']],presentation.quality)+'</select></label><label class="settings-row">Dungeon ambience <input type="checkbox" '+(presentation.ambience?'checked':'')+' onchange="setPresentation(\'ambience\',this.checked)"></label><label class="settings-row">Sound volume <input type="range" min="0" max="100" value="'+presentation.volume+'" oninput="setPresentation(\'volume\',this.value)"></label><label class="settings-row">Mute all sounds <input type="checkbox" '+(isMuted?'checked':'')+' onchange="setPresentation(\'muted\',this.checked)"></label><label class="settings-row">Auto-equip best gear <input type="checkbox" '+(presentation.autoEquip?'checked':'')+' onchange="setPresentation(\'autoEquip\',this.checked)"></label><p class="text-xs text-zinc-300">When enabled, optimize active-party equipment after new gear is acquired or companions change. Class-weighted stats and relic effects guide allocation. Curses are excluded; reserve gear is untouched.</p><p class="text-xs text-zinc-400">Settings are stored on this browser, separately from named games. Reduced motion removes camera bob, flicker and combat movement effects.</p></div>';
 document.getElementById('modal-body').innerHTML+='<section class="control-settings39"><h4 class="font-display text-amber-200 font-bold">Readability</h4><label class="settings-row">Text size <select class="nav-btn rounded px-3 py-2" onchange="setPresentation(\'textSize\',this.value)">'+options([['standard','Standard'],['large','Large'],['largest','Extra large']],presentation.textSize)+'</select></label><label class="settings-row">Higher contrast <input type="checkbox" '+(presentation.contrast?'checked':'')+' onchange="setPresentation(\'contrast\',this.checked)"></label></section>'+movementSettingsHTML39()+performancePanelHTML()+'<div class="max-w-xl mx-auto mt-3"><button onclick="openFieldGuide40()" class="nav-btn rounded px-4 py-2">Expedition Field Guide</button></div>';
 document.getElementById('modal-body').scrollTop=0;
}
// v3.8: two quiet, non-musical environmental layers with smooth transitions.
// The same user ambience, mute and master-volume settings apply in every scene.
const AMBIENCE_PROFILES=[
 {freq:480,q:.9,air:1700,level:.16},{freq:145,q:1.5,air:1100,level:.23},
 {freq:860,q:2.1,air:2900,level:.13},{freq:260,q:2.2,air:1500,level:.21},
 {freq:110,q:2.5,air:700,level:.17},{freq:210,q:1.3,air:1200,level:.21},
 {freq:280,q:1.4,air:2400,level:.22},{freq:1150,q:2.3,air:3300,level:.15}
];
const TOWN_AMBIENCE38={inn:{freq:310,q:.7,air:1450,level:.10},forge:{freq:165,q:1.1,air:1150,level:.15},merchant:{freq:440,q:.7,air:2100,level:.10},temple:{freq:200,q:1.4,air:850,level:.08},academy:{freq:500,q:1.3,air:1600,level:.08}};
let ambientNode=null,ambientGain=null,ambientFilter=null,airGain38=null,airFilter38=null,masterAudio=null,ambientTarget='',masterLevel=-1;
function ambienceScene38(){
 if(!state||!presentation.ambience||isMuted||document.hidden||['title-screen','end-screen','char-create-screen'].some(id=>!document.getElementById(id).classList.contains('hidden')))return null;
 if(!document.getElementById('town-screen').classList.contains('hidden'))return {key:'town:'+townTab,...(TOWN_AMBIENCE38[townTab]||TOWN_AMBIENCE38.inn)};
 const p=AMBIENCE_PROFILES[state.floor],pressure=battle?0:Math.round(encounterPressure()*4);
 return {key:state.floor+':'+(battle?(battle.isBoss?'guardian':'combat'):pressure),freq:battle?.isBoss?p.freq*.65:p.freq+pressure*38,q:p.q,air:p.air,level:p.level*(battle?.isBoss ? .80 : battle ? .55 : 1)+pressure*.014};
}
function syncAmbience(){
 if(!audioCtx)return;
 try{
  if(!masterAudio){masterAudio=audioCtx.createGain();masterAudio.connect(audioCtx.destination);}
  const level=isMuted?0:presentation.volume/100;if(level!==masterLevel){masterLevel=level;masterAudio.gain.setTargetAtTime(level,audioCtx.currentTime,.08);}
  const scene=ambienceScene38();if(!scene&&!ambientNode)return;
  if(scene&&!ambientNode){
   const n=audioCtx.sampleRate*6,buf=audioCtx.createBuffer(1,n,audioCtx.sampleRate),samples=buf.getChannelData(0);let seed=123456,prev=0;
   for(let i=0;i<n;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;prev=.86*prev+.14*(seed/2147483648-1);const edge=Math.min(1,i/(audioCtx.sampleRate*.08),(n-i)/(audioCtx.sampleRate*.08));samples[i]=prev*edge;}
   ambientNode=audioCtx.createBufferSource();ambientNode.buffer=buf;ambientNode.loop=true;
   ambientFilter=audioCtx.createBiquadFilter();ambientFilter.type='bandpass';ambientGain=audioCtx.createGain();ambientGain.gain.value=0;
   airFilter38=audioCtx.createBiquadFilter();airFilter38.type='highpass';airGain38=audioCtx.createGain();airGain38.gain.value=0;
   ambientNode.connect(ambientFilter);ambientFilter.connect(ambientGain);ambientGain.connect(masterAudio);ambientNode.connect(airFilter38);airFilter38.connect(airGain38);airGain38.connect(masterAudio);ambientNode.start();
  }
  const key=scene?.key||'silent';
  if(ambientNode&&ambientTarget!==key){
   ambientTarget=key;const now=audioCtx.currentTime;
   if(scene){ambientFilter.frequency.setTargetAtTime(scene.freq,now,.4);ambientFilter.Q.setTargetAtTime(scene.q,now,.4);airFilter38.frequency.setTargetAtTime(scene.air,now,.4);}
   ambientGain.gain.setTargetAtTime(scene?.level||0,now,.35);airGain38.gain.setTargetAtTime(scene?scene.level*.11:0,now,.35);
  }
 }catch(e){/* Audio availability must never affect gameplay. */}
}

const STATUS_INFO={
  burn:{name:'Burn',short:'BURN',color:'text-orange-300',desc:'Fire damage at the start of each turn.'},
  bleed:{name:'Bleed',short:'BLEED',color:'text-rose-300',desc:'Physical damage at the start of each turn.'},
  frozen:{name:'Frozen',short:'ICE',color:'text-cyan-300',desc:'Loses turns; blunt strikes shatter ice, fire thaws it.'},
  silence:{name:'Silenced',short:'SILENCE',color:'text-purple-300',desc:'Magical skills unavailable.'},
  blind:{name:'Blinded',short:'BLIND',color:'text-slate-300',desc:'Reduced attack accuracy.'},
  fear:{name:'Afraid',short:'FEAR',color:'text-amber-300',desc:'Reduced attack power and initiative.'}
};
const SKILL_STATUS={fireball:['burn',.50,2],firestorm:['burn',.8,3],meteor:['burn',.9,3],twin_strike:['bleed',.35,2],execute:['bleed',.65,3],shadow_blades:['bleed',.5,2],shadowstep:['blind',.4,2],soul_drain:['fear',.35,2],silencing_word:['silence',.9,2],radiant_judgment:['blind',.55,2]};
Object.assign(MONSTER_LEVEL,{troll:4,cultist:4,assassin:6,necromancer:8});

// Dungeon Tile Codes:
// 0=floor, 1=wall, 2=moss/alt wall, 3=door, 4=locked door, 5=chest, 6=shrine, 7=stairs down, 8=stairs up, 9=boss
const FLOORS = [
  {
    name: 'Dungeon Level 1 — The Sunken Crypt',
    code: 'Level 1',
    fogColor: '#0e1318',
    wallTint: '#5b6b64',
    accentTint: '#3a5743',
    floorColor: '#1b2024',
    ceilColor: '#121519',
    startX: 1, startY: 1, startDir: 1, // 0=N, 1=E, 2=S, 3=W
    encounters: ['slime', 'goblin', 'skeleton'],
    grid: [
      [1,1,1,1,1,1,1,1,1,1,1,1],
      [1,8,0,0,1,5,0,0,0,0,6,1],
      [1,0,1,0,1,1,1,3,1,1,0,1],
      [1,0,1,0,0,0,0,0,0,1,0,1],
      [1,3,1,1,1,3,1,1,0,1,0,1],
      [1,0,0,0,0,0,1,5,0,3,0,1],
      [1,0,2,2,1,0,1,1,1,1,0,1],
      [1,0,2,5,1,0,0,0,0,0,0,1],
      [1,0,1,3,1,1,1,1,4,1,1,1],
      [1,0,0,0,0,0,0,1,0,0,5,1],
      [1,5,1,1,0,1,0,0,0,1,7,1],
      [1,1,1,1,1,1,1,1,1,1,1,1],
    ],
    chests: {
      '5,1': { loot: 'iron_key', gold: 35, msg: 'You found the Crypt Key!' },
      '7,5': { loot: 'steel_claymore', gold: 45, msg: 'You found a Steel Claymore!' },
      '3,7': { loot: 'hp_potion', gold: 30, msg: 'You found a Health Potion!' },
      '10,9': { loot: 'runed_buckler', gold: 60, msg: 'You found a Runed Buckler!' },
      '1,10': { loot: 'lucky_coin', gold: 25, msg: 'You found a Weighted Coin!' },
    }
  },
  {
    name: 'Dungeon Level 2 — Halls of Ash',
    code: 'Level 2',
    fogColor: '#1a100c',
    wallTint: '#6e5245',
    accentTint: '#8a3e22',
    floorColor: '#211815',
    ceilColor: '#140d0a',
    startX: 1, startY: 10, startDir: 0,
    encounters: ['skeleton', 'wraith', 'goblin', 'mimic','cultist','troll'],
    grid: [
      [1,1,1,1,1,1,1,1,1,1,1,1],
      [1,5,0,0,1,0,0,0,0,0,7,1],
      [1,0,1,0,3,0,2,2,1,1,1,1],
      [1,0,1,0,1,0,2,5,0,0,0,1],
      [1,0,1,0,1,0,1,1,1,3,0,1],
      [1,0,0,0,0,0,0,0,1,0,0,1],
      [1,1,3,1,1,1,3,0,1,0,2,1],
      [1,6,0,0,0,1,0,0,0,0,2,1],
      [1,0,1,1,0,1,0,1,1,0,0,1],
      [1,0,1,5,0,3,0,1,5,0,0,1],
      [1,8,1,1,0,0,0,1,1,1,1,1],
      [1,1,1,1,1,1,1,1,1,1,1,1],
    ],
    chests: {
      '1,1': { loot: 'runeblade', gold: 80, msg: 'You found a Runed Edge!' },
      '7,3': { loot: 'cloak_embers', gold: 90, msg: 'You found the Cloak of Embers!' },
      '3,9': { loot: 'mp_potion', gold: 40, msg: 'You found a Mana Potion!' },
      '8,9': { loot: 'sun_mace', gold: 85, msg: 'You found the Mace of Dawn!' },
    }
  },
  {
    name: 'Dungeon Level 3 — Gallery of the Broken Mirror',
    code: 'Level 3',
    fogColor: '#140c1f',
    wallTint: '#524468',
    accentTint: '#6c38a3',
    floorColor: '#191321',
    ceilColor: '#100a18',
    startX: 5, startY: 10, startDir: 0,
    encounters: ['wraith', 'skeleton', 'mimic','cultist','assassin'],
    grid: [
      [1,1,1,1,1,1,1,1,1,1,1,1],
      [1,5,0,0,0,9,0,0,0,0,5,1],
      [1,1,1,0,0,0,0,0,0,1,1,1],
      [1,6,0,0,2,0,2,0,0,0,5,1],
      [1,1,1,0,0,0,0,0,0,1,1,1],
      [1,0,0,0,1,3,1,0,0,0,0,1],
      [1,0,2,0,1,0,1,0,2,0,0,1],
      [1,0,0,0,1,0,1,0,0,0,0,1],
      [1,1,1,3,1,0,1,3,1,1,1,1],
      [1,5,0,0,0,0,0,0,0,0,5,1],
      [1,1,1,1,1,8,1,1,1,1,1,1],
      [1,1,1,1,1,1,1,1,1,1,1,1],
    ],
    chests: {
      '1,1': { loot: 'frost_staff', gold: 150, msg: 'You found the Staff of Frost!' },
      '10,1': { loot: 'archmage_sigil', gold: 150, msg: 'You found the Archmage Sigil!' },
      '10,3': { loot: 'plate_armor', gold: 120, msg: 'You found Knight’s Plate!' },
      '1,9': { loot: 'shadow_dirk', gold: 100, msg: 'You found a Shadow Dirk!' },
      '10,9': { loot: 'hp_potion', gold: 80, msg: 'You found a Health Potion!' },
    }
  }
];

// Expanded original layouts. Preserve every old treasure, door and entrance coordinate.
// The old descent connects to a new wing; guarded stairs are at the end of the wing.
const MAP_SIZE=20, DUNGEON_VERSION=2;
function buildGrid(){return Array.from({length:MAP_SIZE},()=>Array(MAP_SIZE).fill(1));}
function room(g,x1,y1,x2,y2){for(let y=y1;y<=y2;y++)for(let x=x1;x<=x2;x++)g[y][x]=0;}
function path(g,x1,y1,x2,y2){if(x1!==x2&&y1!==y2)throw Error('Corridor must be straight');for(let y=Math.min(y1,y2);y<=Math.max(y1,y2);y++)for(let x=Math.min(x1,x2);x<=Math.max(x1,x2);x++)g[y][x]=0;}
function placeChest(f,x,y,loot,gold){f.grid[y][x]=5;f.chests[`${x},${y}`]={loot,gold,msg:'You found '+ITEMS[loot].name+'!'};}
const wingBosses=['crypt_warden','ash_sentinel','mirror_regent'];
const wingEntries=[[10,10],[10,1],[10,9]];
for(let i=0;i<3;i++){
  const f=FLOORS[i],old=f.grid,g=buildGrid();
  for(let y=0;y<12;y++)for(let x=0;x<12;x++)g[y][x]=old[y][x]===7||old[y][x]===9?0:old[y][x];
  room(g,12,1,18,6);room(g,12,8,18,13);room(g,12,15,18,18);
  room(g,1,12,5,18);room(g,7,12,10,18);
  path(g,15,6,15,8);g[7][15]=3;path(g,15,13,15,15);g[14][15]=3;
  path(g,5,16,7,16);g[16][6]=3;path(g,10,16,12,16);g[16][11]=3;
  const [x,y]=wingEntries[i];path(g,x+1,y,12,y);g[y][11]=3;
  g[10][14]=2;g[11][17]=2;g[3][16]=2;g[16][3]=2;
  g[17][17]=7;g[12][13]=6;
  f.grid=g;f.guardian=wingBosses[i];f.exit={x:17,y:17};
  placeChest(f,18,2,['greater_tonic','revive_elixir','eclipse_charm'][i],65+i*45);
  placeChest(f,2,18,['mp_potion','brass_ring','greater_tonic'][i],70+i*50);
  placeChest(f,8,13,['hp_potion','silver_tome','revive_elixir'][i],55+i*50);
}
FLOORS[2].name='Dungeon Level 3 — Gallery of the Broken Mirror';
function deepFloor(code,name,tints,guardian,encounters,variant,loot){
  const g=buildGrid(), f={code,name,fogColor:tints[0],wallTint:tints[1],accentTint:tints[2],floorColor:tints[3],ceilColor:'#100d14',startX:1,startY:1,startDir:1,encounters,grid:g,chests:{},guardian,exit:{x:17,y:17}};
  const starts=[1,7,13],ends=[5,11,18];
  for(let r=0;r<3;r++)for(let c=0;c<3;c++)room(g,starts[c],starts[r],ends[c],ends[r]);
  // Each level has a different topology, with a loop and a side chamber.
  const links=[
    [[0,0,1,0],[1,0,1,1],[1,1,0,1],[0,1,0,2],[0,2,1,2],[1,2,2,2],[1,1,2,1],[2,1,2,0],[2,1,2,2]],
    [[0,0,0,1],[0,1,1,1],[1,1,1,0],[1,0,2,0],[2,0,2,1],[2,1,2,2],[1,1,1,2],[1,2,0,2],[1,2,2,2]],
    [[0,0,1,0],[1,0,2,0],[2,0,2,1],[2,1,1,1],[1,1,0,1],[0,1,0,2],[0,2,1,2],[1,2,2,2],[1,0,1,1]]][variant];
  const centers=[3,9,15];
  for(const [a,b,c,d] of links){
    if(b===d){const x=ends[Math.min(a,c)]+1,y=centers[b];g[y][x]=3;}
    else{const y=ends[Math.min(b,d)]+1,x=centers[a];g[y][x]=3;}
  }
  for(const [x,y] of [[4,4],[10,4],[16,4],[4,10],[10,10],[16,10],[4,16],[10,16]])g[y][x]=2;
  g[1][1]=8;g[9][8]=6;g[17][17]=guardian==='malakor'?9:7;
  for(let j=0;j<loot.length;j++){const [x,y,item,gold]=loot[j];placeChest(f,x,y,item,gold);}
  return f;
}
FLOORS.push(
  deepFloor('Level 4','Dungeon Level 4 — The Iron Vault',['#151a20','#677585','#9b7944','#171c22'],'vault_colossus',['iron_revenant','gloom_stalker','mimic','assassin'],0,[[17,2,'duskblade',180],[2,17,'sentinel_plate',180],[8,2,'greater_tonic',100],[17,11,'revive_elixir',100]]),
  deepFloor('Level 5','Dungeon Level 5 — The Eclipse Labyrinth',['#160e24','#5c4679','#8e58af','#211729'],'eclipse_oracle',['gloom_stalker','hollow_drake','iron_revenant','necromancer','assassin'],1,[[17,2,'starfall_staff',220],[2,17,'nightweave',220],[8,2,'aurora_mace',210],[17,11,'greater_tonic',140]]),
  deepFloor('Level 6','Dungeon Level 6 — Sanctum of the Fallen Crown',['#1b0a18','#70445e','#b34a82','#24131d'],'malakor',['hollow_drake','gloom_stalker','iron_revenant','necromancer'],2,[[17,2,'eclipse_charm',250],[2,17,'greater_tonic',160],[8,2,'revive_elixir',160],[17,11,'mp_potion',160]])
);
// Two entirely authored, connected 20-by-20 layouts; all original floors stay untouched.
function abyssFloor(code,name,tints,boss,foes,rooms,links,chests,shrine){
 const grid=buildGrid(),f={code,name,fogColor:tints[0],wallTint:tints[1],accentTint:tints[2],floorColor:tints[3],ceilColor:'#100d14',startX:1,startY:1,startDir:1,encounters:foes,grid,chests:{},guardian:boss,exit:{x:17,y:17}};
 rooms.forEach(r=>room(grid,...r));links.forEach(l=>path(grid,...l));
 grid[1][1]=8;grid[17][17]=boss==='glass_heart'?9:7;grid[shrine[1]][shrine[0]]=6;
 for(const [x,y,item,gold] of chests)placeChest(f,x,y,item,gold);
 return f;
}
FLOORS.push(
 abyssFloor('Level 7','Dungeon Level 7 — Archive of Lost Names',['#071b20','#386a70','#8bd6ba','#142c30'],'tide_archon',['salt_husk','tide_witch','hollow_drake','rift_scribe'],
 [[1,1,5,5],[8,1,12,5],[15,1,18,7],[1,8,5,12],[8,8,12,12],[15,10,18,13],[1,15,7,18],[9,15,12,18],[15,15,18,18]],
 [[5,3,8,3],[12,3,15,3],[3,5,3,8],[10,5,10,8],[16,7,16,10],[5,10,8,10],[12,11,15,11],[3,12,3,15],[10,12,10,15],[7,17,9,17],[12,17,15,17],[16,13,16,15]],
 [[11,2,'greater_tonic',180],[2,16,'revive_elixir',200],[17,2,'tempered_guard',240]], [9,11]),
 abyssFloor('Level 8','Dungeon Level 8 — The Shattered Firmament',['#190e28','#735791','#d2b8f3','#271c35'],'glass_heart',['crystal_hound','rift_scribe','tide_witch','salt_husk'],
 [[1,1,5,4],[8,1,18,4],[1,7,4,12],[7,7,12,12],[15,7,18,12],[1,15,5,18],[8,15,12,18],[15,15,18,18]],
 [[5,2,8,2],[3,4,3,7],[10,4,10,7],[17,4,17,7],[4,9,7,9],[12,9,15,9],[3,12,3,15],[10,12,10,15],[17,12,17,15],[5,16,8,16],[12,16,15,16]],
 [[17,2,'starfall_staff',270],[2,16,'greater_tonic',210],[8,8,'revive_elixir',210]],[10,11])
);
FLOORS[6].grid[3][6]=3;FLOORS[6].grid[17][8]=3;FLOORS[7].grid[2][6]=3;FLOORS[7].grid[9][13]=3;
function guardianPending(f=state.floor){return !!FLOORS[f].guardian&&!state.defeatedGuardians?.[f];}
function beginGuardian(){if(guardianPending())startBattle([FLOORS[state.floor].guardian],true,null,state.floor);}
function floorObjective(){
  const f=FLOORS[state.floor];
  if(state.floor===5&&state.bossDefeated)return 'Malakor has fallen. The Archive of Lost Names is open at his throne or from Oakhaven.';
  if(state.floor===7&&state.defeatedGuardians[7])return 'The Heart of Glass is quiet. Return to Oakhaven or explore.';
  if(state.floor===0&&!state.inventory.some(i=>i.id==='iron_key')&&!state.unlockedDoors['0:8,8'])return 'Find the Crypt Key, explore the eastern wing, and defeat the Crypt Warden.';
  if(state.floor===6&&archiveAnywhere())return guardianPending()?'Explore the Archive of Lost Names and defeat the Tide Archon. Town is accessible anywhere with T.':'The Tide Archon has fallen. Descend to the Shattered Firmament or return to town with T.';
  if(guardianPending())return `Find the ${MONSTERS[f.guardian].name} and defeat it ${state.floor===5?'to cleanse the Sanctum':state.floor===7?'to free the buried memories':'to unlock the descent'}.`;
  return 'Guardian defeated. Find the stairs and descend.';
}

// Static dungeon layout; opening a door belongs to the current save, not the shared map.
const BASE_DUNGEON_GRIDS = FLOORS.map(f => f.grid.map(row => [...row]));
function resetDungeonDoors(opened = {}) {
  FLOORS.forEach((floor, f) => {
    floor.grid = BASE_DUNGEON_GRIDS[f].map(row => [...row]);
  });
  for (const key of Object.keys(opened)) {
    if (!opened[key]) continue;
    const match = /^(\d+):(\d+),(\d+)$/.exec(key);
    if (!match) continue;
    const [f,x,y] = match.slice(1).map(Number);
    if ([3,4].includes(FLOORS[f]?.grid[y]?.[x])) FLOORS[f].grid[y][x] = 0;
  }
}

const DIR_VEC = [
  { x: 0, y: -1, label: 'N' }, // 0 North
  { x: 1, y: 0, label: 'E' },  // 1 East
  { x: 0, y: 1, label: 'S' },  // 2 South
  { x: -1, y: 0, label: 'W' }  // 3 West
];

