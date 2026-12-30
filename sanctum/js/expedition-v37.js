// v3.7 — hidden vaults and workshop economy. All topology changes are optional
// wall-to-floor overlays and use the existing expedition-local exploration state.
const VAULT_DEFS=[
 {f:0,id:'tide',name:'The Tidekeeper’s Niche',clue:[6,1],entry:[3,2],walls:[[2,2]],cache:[2,2],symbols:['Wave','Shell','Anchor','Lantern'],order:[0,1,2],hint:'Water brought the shell ashore; the anchor held it fast. The lantern belonged to the keeper.',lore:'The tidekeeper hid emergency supplies from the tax collectors.',where:'The narrow northern corridor beside the entry stair.',gold:40,extra:'scroll_return'},
 {f:1,id:'kiln',name:'The Kilnwright’s Refuge',clue:[10,1],entry:[12,6],walls:[[11,6],[11,7]],cache:[11,7],symbols:['Hammer','Flame','Anvil','Bell'],order:[1,2,0],hint:'Heat the iron, lay it on the anvil, then strike. The bell called the workers home.',lore:'Soot-blackened tools mark a refuge where the kilnwrights hid during the purge.',where:'On the western edge of the great eastern furnace hall.',gold:65,extra:'sealed_ash'},
 {f:2,id:'glass',name:'The Glassmaker’s Studio',clue:[7,5],entry:[7,12],walls:[[7,11],[6,11]],cache:[6,11],symbols:['Moon','Eye','Mirror','Sun'],order:[1,2,0],hint:'The watcher looked into the glass and saw the moon. The sun never entered this room.',lore:'A shattered workbench holds an unfinished lens and a message about the court’s experiments.',where:'Just south of the long central gallery, near the western edge of the lower middle room.',gold:90,extra:'sealed_echo'},
 {f:3,id:'iron',name:'The Quartermaster’s Strongroom',clue:[10,1],entry:[13,5],walls:[[12,5],[12,6]],cache:[12,6],symbols:['Scale','Key','Crown','Chest'],order:[0,1,3],hint:'Weigh the allowance, turn the key, open the chest. The crown has no place in this account.',lore:'The quartermaster set aside supplies for the watch rather than the court.',where:'At the southwest corner of the northeastern chamber.',gold:110,extra:'greater_tonic'},
 {f:4,id:'eclipse',name:'The Lanternless Sanctuary',clue:[4,1],entry:[7,5],walls:[[6,5],[6,6]],cache:[6,6],symbols:['Star','Flame','Moon','Eye'],order:[2,0,1],hint:'The moon fell first, then the stars appeared. Only afterward did a flame wake. No eye witnessed it.',lore:'A tiny sanctuary sheltered those who could not endure the eclipse.',where:'At the southwest corner of the north-central chamber.',gold:135,extra:'sealed_void'},
 {f:5,id:'oath',name:'The Refusal Chamber',clue:[10,1],entry:[13,5],walls:[[12,5],[12,6]],cache:[12,6],symbols:['Sword','Shield','Name','Crown'],order:[1,2,0],hint:'Protect the witness, speak the name, then lay down the sword. Refuse the crown.',lore:'A hidden gathering place records the names of those who refused the final oath.',where:'At the southwest corner of the northeastern chamber.',gold:165,extra:'scroll_rebirth'},
 {f:6,id:'salt',name:'The Saltbound Depository',clue:[8,1],entry:[5,5],walls:[[6,5],[6,6]],cache:[6,6],symbols:['Shell','Wave','Book','Anchor'],order:[1,3,2],hint:'The tide rose, the anchor held, and the book survived. The shell was a souvenir.',lore:'Preserved paper and salt-stained bindings record a forgotten rescue route.',where:'The southeast corner of the entry chamber.',gold:180,extra:'sealed_scroll'},
 {f:7,id:'prism',name:'The Fractured Observatory',clue:[8,1],entry:[5,4],walls:[[6,4],[6,5]],cache:[6,5],symbols:['Star','Prism','Eye','Moon'],order:[0,1,2],hint:'Starlight enters the prism before reaching the eye. The moon is reflected, not observed.',lore:'An abandoned lens captures the last light of the shattered firmament.',where:'The southeast corner of the entry chamber.',gold:210,extra:'scroll_meteor'}
];
for(const d of VAULT_DEFS){
 const id='vault37_'+d.id,clue=id+'_clue',cache=id+'_cache',foes=({3:['iron_revenant','gloom_stalker'],5:['hollow_drake','necromancer'],7:['crystal_hound','rift_scribe']})[d.f];
 EXPLORATION_SITES.push(
  {id:clue,f:d.f,x:d.clue[0],y:d.clue[1],kind:'clue',landmark:true,title:d.name+' · Inscription',detail:d.hint+' A sketch points to '+d.where.toLowerCase()},
  {id,f:d.f,x:d.entry[0],y:d.entry[1],kind:'puzzle',vault:true,hidden:true,title:d.name+' · Seal',detail:d.lore+' Three of the four engraved symbols must be pressed in the right order.',clue,choices:d.symbols,order:d.order,opens:d.walls,success:'The stone panel slides aside. Search the newly opened space for the hidden cache.'},
  {id:cache,f:d.f,x:d.cache[0],y:d.cache[1],kind:foes?'trial':'cache',vaultCache:true,foe:foes?.[0],foes,title:d.name+' · Cache',detail:d.lore+' A preserved fragment bears the mark of an Oakhaven artisan.'+(foes?' A pair of guardians still patrols this chamber.':'') ,require:[id],reward:['heritage_fragment',d.gold]}
 );
 CACHE_SCROLLS[cache]=d.extra;
}
let vaultSelection=null;
function vaultRecord(site){return vaultSelection?.ref===state&&vaultSelection.id===site.id?vaultSelection:null;}
function vaultControlsHTML(site){
 const r=vaultRecord(site),ready=explorationDone(site.clue),seq=r?.sequence||[];
 return '<div id="vault-controls" class="glass-panel rounded-xl p-4 space-y-3">'+(ready?'<p class="text-teal-200 text-sm">Recorded inscription: '+EXPLORATION_SITES.find(q=>q.id===site.clue).detail+'</p>':'<p class="text-amber-200">The seal cannot be interpreted yet. Find and read its matching inscription first.</p>')+
 '<div class="flex gap-2 justify-center" aria-label="Entered symbols">'+[0,1,2].map(i=>'<div class="border border-amber-500/40 rounded p-3 text-center flex-1 text-amber-100">'+(seq[i]===undefined?'—':site.choices[seq[i]])+'</div>').join('')+'</div>'+
 '<div class="grid grid-cols-2 gap-2">'+site.choices.map((c,i)=>'<button class="nav-btn p-3 rounded text-center text-base" onclick="vaultPress(\''+site.id+'\','+i+')" '+(!ready||seq.length>=3||seq.includes(i)?'disabled':'')+'>'+c+'</button>').join('')+'</div><div class="flex gap-2"><button class="nav-btn p-2 rounded flex-1" onclick="vaultReset(\''+site.id+'\')" '+(!seq.length?'disabled':'')+'>Clear sequence</button><button class="gold-btn p-2 rounded flex-1" onclick="vaultSubmit(\''+site.id+'\')" '+(!ready||seq.length!==3?'disabled':'')+'>Release seal</button></div><p class="text-xs text-zinc-400">A wrong sequence releases a small mana-draining ward. No permanent lockout.</p></div>';
}
function vaultContext(id){
 const q=EXPLORATION_SITES.find(s=>s.id===id&&s.vault);
 return q&&questCanAct()&&!inQuestTown()&&!isModalClosed()&&document.getElementById('modal-title').textContent===q.title&&explorationTarget()?.id===id&&explorationActive(q)&&vaultRecord(q)?q:null;
}
function refreshVault(q){const el=document.getElementById('vault-controls');if(el&&'outerHTML' in el){el.outerHTML=vaultControlsHTML(q);}else{openExplorationSite(q,true);}}
function vaultPress(id,i){const q=vaultContext(id),r=q&&vaultRecord(q);if(!q||!explorationDone(q.clue)||!Number.isInteger(i)||i<0||i>=q.choices.length||r.sequence.length>=3||r.sequence.includes(i))return false;r.sequence.push(i);refreshVault(q);return true;}
function vaultReset(id){const q=vaultContext(id);if(!q)return false;vaultSelection.sequence=[];refreshVault(q);return true;}
function vaultSubmit(id){
 const q=vaultContext(id),r=q&&vaultRecord(q);if(!q||!explorationDone(q.clue)||r.sequence.length!==3)return false;
 if(r.sequence.every((n,i)=>n===q.order[i])){vaultSelection=null;return finishExploration(q,q.success);}
 let loss=0;for(const h of state.party.filter(h=>h.hp>0)){const n=Math.min(h.mp,2+Math.floor(q.f/2));h.mp-=n;loss+=n;if(n)targetEffect('hero',h,'−'+n+' MP','mana');}
 r.sequence=[];refreshVault(q);explorationFeedback('Wrong sequence. The ward drains '+loss+' total MP; the seal resets.');updateHUD();saveGame(false);return false;
}
function vaultProgressHTML(){
 const known=VAULT_DEFS.filter(d=>{const id='vault37_'+d.id;return explorationKnown(EXPLORATION_SITES.find(q=>q.id===id))||explorationDone(id+'_clue')||state.town.research[id];});
 if(!known.length)return '';
 return '<section class="glass-panel rounded-lg p-3"><h4 class="font-display text-amber-200">Known hidden chambers</h4>'+known.map(d=>{const id='vault37_'+d.id;return '<p class="text-sm text-zinc-300 mt-1"><b>'+d.name+'</b> · Level '+(d.f+1)+' · '+(explorationDone(id+'_cache')?'Recovered':explorationDone(id)?'Seal opened':explorationDone(id+'_clue')?'Inscription recorded':'Investigate')+'</p>';}).join('')+'</section>';
}
function vaultRumorsHTML(){
 const defs=VAULT_DEFS.filter(d=>d.f<=townProgress()&&(campaignId()!=='archive'||d.f>=6));
 return '<section class="glass-panel rounded-xl p-4 mt-3"><h3 class="font-display text-lg text-amber-200">Hidden chambers</h3><p class="text-sm text-zinc-300 mb-3">One vault on each level. Find its inscription and open a three-symbol seal. Rumors are optional; they do not reveal unexplored map squares.</p>'+defs.map(d=>{
  const id='vault37_'+d.id,research=state.town.research?.[id],done=explorationDone(id+'_cache'),fee=15+d.f*5;
  return '<article class="story-evidence mb-2"><b>'+d.name+' · Level '+(d.f+1)+'</b><p class="text-sm text-zinc-300">'+(done?'Cache recovered.':explorationDone(id)?'Seal opened; cache awaits.':explorationDone(id+'_clue')?'Inscription recorded in Exploration & Map Notes.':research?'Seal: '+d.where+' Inscription: '+(d.clue[1]<5?'northern':d.clue[1]<12?'central':'southern')+' halls, '+(d.clue[0]<7?'west':d.clue[0]<13?'middle':'east')+'.':'An old account mentions a concealed chamber.')+'</p>'+(!done&&!research&&!explorationDone(id+'_clue')?'<button class="nav-btn rounded px-3 py-2 mt-2" onclick="buyVaultRumor(\''+id+'\')" '+(state.gold<fee?'disabled':'')+'>Research landmark · '+fee+'G</button>':'')+'</article>';
 }).join('')+'</section>';
}
function buyVaultRumor(id){
 const d=VAULT_DEFS.find(x=>'vault37_'+x.id===id);
 if(!d||!townAction('inn')||d.f>townProgress()||campaignId()==='archive'&&d.f<6||state.town.research[id]||explorationDone(id+'_clue')||explorationDone(id+'_cache'))return false;
 const fee=15+d.f*5;if(state.gold<fee)return false;state.gold-=fee;state.town.research[id]=true;completeTownAction('inn','Research: '+d.name+' — '+d.where);return true;
}
// Static recipes create real, save-safe equipment. Each design is limited to one
// per expedition and competes for the eight nonrenewable Heritage Fragments.
const HERITAGE_RECIPES=[
 {id:'pilgrim_aegis',floor:0,fragments:1,dust:2,gold:110},
 {id:'cinderweave_robe',floor:1,fragments:1,dust:3,gold:140},
 {id:'scout_lens',floor:2,fragments:1,dust:3,gold:175},
 {id:'warden_medallion',floor:3,fragments:2,dust:3,gold:230},
 {id:'memory_focus',floor:5,fragments:2,dust:4,gold:310},
 {id:'windrunner_band',floor:4,fragments:2,dust:3,gold:250}
];
function heritageRecipeReady(r){return townProgress()>=r.floor&&!state.builds.claimed['craft37:'+r.id]&&qtyItem('heritage_fragment')>=r.fragments&&qtyItem('rune_dust')>=r.dust&&state.gold>=r.gold;}
function craftHeritage(id){
 const r=HERITAGE_RECIPES.find(x=>x.id===id);if(!r||!townAction('forge')||!heritageRecipeReady(r))return false;
 if(!window.confirm('Forge '+ITEMS[id].name+'? Spend '+r.fragments+' Heritage Fragment(s), '+r.dust+' Rune Dust and '+r.gold+'G. Each design can be crafted once per expedition.'))return false;
 state.builds.claimed['craft37:'+id]=true;state.gold-=r.gold;removeItemFromInventory('heritage_fragment',r.fragments);removeItemFromInventory('rune_dust',r.dust);awardLoot(id);completeTownAction('forge','Forged '+ITEMS[id].name+'.');return true;
}
function heritageForgeHTML(){
 return '<section class="glass-panel rounded-xl p-4 mt-3 space-y-3"><h3 class="font-display text-xl text-amber-200">Heritage workshop</h3><p class="text-sm text-zinc-300">Fragments are finite discoveries from sealed vaults. The six designs require nine fragments in total; at most eight can be recovered in this campaign (two in the standalone Archive). Choose which to forge. Pack: '+qtyItem('heritage_fragment')+' fragments · '+qtyItem('rune_dust')+' Rune Dust.</p>'+HERITAGE_RECIPES.map(r=>{const it=ITEMS[r.id],claimed=state.builds.claimed['craft37:'+r.id];return '<div class="story-evidence flex flex-wrap justify-between gap-3 items-center"><div><b class="rarity-'+it.rarity+'">'+it.name+' '+itemLabelsHTML(it)+'</b><p class="text-amber-200 text-sm">'+itemStatsText(it)+'</p><p class="text-sm text-zinc-300">'+it.desc+'</p><p class="text-xs text-zinc-400">'+r.fragments+' fragment(s) · '+r.dust+' dust · '+r.gold+'G · Level '+(r.floor+1)+'</p></div><button class="gold-btn rounded px-4 py-2" onclick="craftHeritage(\''+r.id+'\')" '+(!heritageRecipeReady(r)?'disabled':'')+'>'+(claimed?'Crafted':townProgress()<r.floor?'Locked':'Forge')+'</button></div>';}).join('')+'</section>';
}
// Premium supplies have finite lifetime allowances that expand with depth.
// Existing basic potions, existing merchant wares and story discounts are unchanged.
const DEPTH_SUPPLIES={scroll_return:{floor:0,initial:2,per:1},scroll_mend:{floor:1,initial:2,per:1},scroll_frost:{floor:2,initial:1,per:1},scroll_rebirth:{floor:3,initial:1,per:1},scroll_meteor:{floor:5,initial:1,per:0}};
function depthSupplyRemaining(id){const r=DEPTH_SUPPLIES[id];return r&&townProgress()>=r.floor?Math.max(0,r.initial+(townProgress()-r.floor)*r.per-(state.town.supplies[id]||0)):0;}
function depthSupplyStock(){return Object.keys(DEPTH_SUPPLIES).filter(id=>townProgress()>=DEPTH_SUPPLIES[id].floor);}
function normalizeV37Town(s){
 const t=s.town,research={},supplies={};
 for(const d of VAULT_DEFS){const id='vault37_'+d.id;if(t.research?.[id]===true)research[id]=true;}
 for(const [id,r] of Object.entries(DEPTH_SUPPLIES)){const n=Number(t.supplies?.[id]);if(Number.isFinite(n)&&n>0)supplies[id]=Math.min(r.initial+(7-r.floor)*r.per,Math.floor(n));}
 t.research=research;t.supplies=supplies;
}
