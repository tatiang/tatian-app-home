// v3.6 — original narrative layer. No map edits, mandatory quest gates, or random rewards.
// Two field investigations precede a permanent town decision. A companion must travel
// with the party to investigate their personal history, but may be in reserve at debrief.
const STORY_ARCS=[
 {id:'watch',title:'The Unpaid Watch',faction:'guild',lead:'The Guild’s charter claims the last watch deserted its post. A surviving duty sheet suggests otherwise.',sites:[[0,3,1,'Watch roster','A list of guards is marked absent on the very night they were ordered to escort refugees.'],[1,3,3,'Sealed dispatch','A royal seal confirms the watch was ordered away; their wages were withheld to hide the evacuation.']],choices:[
  {id:'publish',label:'Publish the order and restore the watch’s honor',story:'The Guild pays the families and adds the evacuation order to its charter.',standing:{guild:2,keepers:1},loot:'greater_tonic',gold:40},
  {id:'sell',label:'Sell the royal seal to a collector',story:'The collector pays well. The Guild cannot clear the guards’ names without the original order.',standing:{guild:-1,lantern:2},gold:150}]},
 {id:'flame',title:'The Price of a Flame',faction:'lantern',lead:'Nim’s trading circle is divided over a vanished shipment of emergency lamp oil. Find out who paid the price.',sites:[[1,6,1,'Broken supply crate','The shipment was paid for by villagers, but requisitioned by the court.'],[2,4,1,'Smuggler’s receipt','A lantern trader used the oil to guide refugees; the receipt identifies the surviving families.']],choices:[
  {id:'return',label:'Return the receipt to the families and traders',story:'The Lantern Traders establish an emergency supply fund rather than punish the smuggler.',standing:{lantern:2,keepers:1},loot:'greater_mana',gold:65},
  {id:'auction',label:'Auction the shipment’s salvage rights',story:'The Guild buys the claim. The Traders resent the sale of the families’ names.',standing:{guild:2,lantern:-1},gold:190}]},
 {id:'roll',title:'The Unwritten Roll',faction:'keepers',lead:'The Keepers of Memory suspect the official roll deliberately excluded citizens without noble names.',sites:[[2,5,1,'Scraped register','Whole households were scraped from the record, but their initials remain beneath the silver.'],[4,5,2,'A witness in the eclipse','An echo recalls the excluded families sheltering together while the court counted only noble blood.']],choices:[
  {id:'restore',label:'Restore every missing name',story:'The Keepers inscribe the erased households without rank or title.',standing:{keepers:2,guild:1},loot:'rune_dust',gold:90},
  {id:'conceal',label:'Protect the witness by sealing the register',story:'The witness is safe from scrutiny, but the full register stays hidden; the Traders pay for a redacted copy.',standing:{keepers:-1,lantern:2},gold:230}]},
 {id:'bren',companion:'recruit_bren',title:'The Names on the Shield',lead:'Bren carries a shield lined with the names of the missing. He wants to know whether his watch abandoned the people or was betrayed.',sites:[[0,2,1,'A torn watch pennant','Bren recognizes the stitching: his watch was diverted to the east gate.'],[1,2,5,'The gate captain’s letter','The captain stayed behind voluntarily, giving Bren’s watch time to lead the civilians away.']],choices:[
  {id:'memorial',label:'Build a memorial for the watch',story:'Bren unpicks the old list and reads the names aloud at the Guild. He chooses remembrance over blame.',standing:{guild:1,keepers:1},loot:'rune_dust',gold:50},
  {id:'fund',label:'Use the letter to secure a pension for survivors',story:'Bren negotiates compensation for living families. The letter is entered into private records.',standing:{guild:2},gold:125}]},
 {id:'nessa',companion:'recruit_nessa',title:'A Map Without a Price',lead:'Nessa knows hidden passages used by smugglers. One route carried people who never reached safety.',sites:[[1,3,5,'Smuggler’s chalk mark','Nessa admits she once accepted money not to reveal this passage to the watch.'],[2,7,1,'A refugee’s satchel','The satchel’s owner made it to a second shelter; the route saved people despite the bribes.']],choices:[
  {id:'share',label:'Make the escape route public',story:'Nessa donates her maps and guides the next rescue expedition for free.',standing:{guild:1,keepers:1},loot:'smoke_bomb',gold:65},
  {id:'network',label:'Trust the route to the Lantern Traders',story:'Nessa rebuilds her network as a discreet aid route. The Guild objects to the secrecy.',standing:{lantern:2,guild:-1},gold:145}]},
 {id:'vesna',companion:'recruit_vesna',title:'The Last Lamp',lead:'Vesna survived by tending a single flame. She wants to learn why a second keeper never returned to the glass cage.',sites:[[2,8,1,'A keeper’s empty lamp','Vesna finds a message from the keeper who volunteered to draw the sentries away.'],[3,5,3,'The keeper’s final vigil','A glass recording shows the keeper lighting the passage for strangers before the flame went out.']],choices:[
  {id:'vigil',label:'Keep a free vigil for the missing',story:'Vesna makes the Temple open its doors to travelers without gold.',standing:{keepers:2},loot:'revive_elixir',gold:60},
  {id:'commission',label:'Raise funds for a traveling lantern service',story:'Vesna commissions lamps for future expeditions with the Traders’ help.',standing:{lantern:2},gold:180}]},
 {id:'orin',companion:'recruit_orin',title:'The Fractured Thesis',lead:'Orin believes the mirrors were built as a refuge before their purpose was corrupted. He wants evidence rather than another theory.',sites:[[1,7,1,'A furnace schematic','The crystals were designed to preserve testimony, not imprison spirits.'],[2,9,1,'The missing mirror experiment','Orin reads a warning: the court deliberately reversed the crystal circuit.']],choices:[
  {id:'teach',label:'Teach the findings openly',story:'Orin publishes the safe circuit and invites the Keepers to recover more memories.',standing:{keepers:2},loot:'greater_mana',gold:70},
  {id:'license',label:'License the technique to the Guild',story:'Orin funds a workshop under Guild supervision. The Keepers will wait for access.',standing:{guild:2,keepers:-1},gold:175}]},
 {id:'syl',companion:'recruit_syl',title:'Tracks Through Ash',lead:'Syl has been following an impossible trail: hoofprints that always end at a royal hunting seal.',sites:[[1,1,3,'A broken hunting token','Syl finds a token belonging to a courier, not a hunter.'],[2,3,1,'The courier’s cache','The courier used the hunting paths to hide rations for families trapped below.']],choices:[
  {id:'trail',label:'Mark a safe supply trail for rescuers',story:'Syl teaches the Guild to read the hidden supply markings without disturbing the caches.',standing:{guild:2},loot:'greater_tonic',gold:75},
  {id:'preserve',label:'Leave the hidden rations with the Traders',story:'Syl arranges a quiet supply network that protects the locations from looters.',standing:{lantern:2},gold:155}]},
 {id:'rhea',companion:'recruit_rhea',title:'Roots Beneath Stone',lead:'Rhea hears a strange pulse beneath the keep. She fears the roots are carrying the pain of the imprisoned.',sites:[[2,6,1,'Root-bound prayer stone','The roots grew around a memorial; they respond to names spoken aloud.'],[3,5,5,'A living root chamber','Rhea finds the old ward intact. It can preserve memory or be harvested for its magic.']],choices:[
  {id:'preserve',label:'Protect the living memorial',story:'Rhea persuades the Keepers to tend the ward and speak the names of the dead.',standing:{keepers:2},loot:'rune_dust',gold:85},
  {id:'harvest',label:'Harvest a small branch to help the living',story:'Rhea permits a controlled harvest to fund the Guild’s healers. The memorial is left weaker.',standing:{guild:2,keepers:-1},gold:210}]},
 {id:'tavin',companion:'recruit_tavin',title:'The Unsworn Challenge',lead:'Tavin’s old dueling master vanished after refusing a court order. Tavin wants to know what the challenge meant.',sites:[[1,3,4,'A notched dueling badge','Tavin discovers a list of duelists charged with defending an empty chamber.'],[3,4,2,'The master’s testament','The master refused to duel a refugee accused of treason, breaking the circle’s oath.']],choices:[
  {id:'honor',label:'Rewrite the dueling oath',story:'Tavin starts a new school where consent matters more than rank.',standing:{guild:1,keepers:1},loot:'rune_dust',gold:90},
  {id:'restitution',label:'Claim the court’s unpaid prize money',story:'Tavin uses the proceeds to offer the old duelists a way out, though their oath goes unchallenged.',standing:{guild:2},gold:205}]},
 {id:'iona',companion:'recruit_iona',title:'The Song in the Stones',lead:'Iona hears a refrain in the walls, missing its final line. She suspects it is a testimony rather than a spell.',sites:[[2,8,2,'A carved musical phrase','Iona deciphers the first verse: a lullaby sung to calm children in the refuge.'],[4,4,5,'The final refrain','The last line lists the names of those who stayed to guard the children.']],choices:[
  {id:'sing',label:'Sing the complete testimony in Oakhaven',story:'Iona gathers the Keepers and families to preserve the song as a living record.',standing:{keepers:2},loot:'greater_mana',gold:95},
  {id:'protect',label:'Keep the song within the families',story:'Iona preserves the testimony privately with the Lantern Traders’ help, respecting the families’ wishes.',standing:{lantern:2},gold:220}]}
];
// Earlier choices can unlock cooperative outcomes, but never block the ordinary alternatives.
STORY_ARCS.find(a=>a.id==='flame').choices.push({id:'relief',label:'Found a joint relief fund',story:'The restored watch charter and the traders’ receipt establish a relief council for the families, with public accounts.',standing:{guild:1,lantern:1,keepers:1},loot:'greater_mana',gold:115,requires:['watch','publish'],requireText:'Restore the watch’s honor in The Unpaid Watch'});
STORY_ARCS.find(a=>a.id==='roll').choices.push({id:'assembly',label:'Establish a public names assembly',story:'The families and the Keepers present the restored roll together, denying any one faction control of the record.',standing:{guild:1,lantern:1,keepers:2},loot:'rune_dust',gold:155,requires:['flame','return','relief'],requireText:'Return the receipt or establish the joint relief fund in The Price of a Flame'});
// Standalone Archive expeditions begin on Level 7. Each arc uses two distinct
// archived testimonies rather than requiring travel to an inaccessible campaign floor.
const STORY_ARCHIVE_POS=[
 [[6,2,1],[7,2,1]],[[6,3,1],[7,3,1]],[[6,4,1],[7,4,1]],
 [[6,5,1],[7,5,1]],[[6,2,2],[7,1,2]],[[6,3,2],[7,2,2]],
 [[6,5,2],[7,5,2]],[[6,9,2],[7,9,2]],[[6,11,3],[7,11,2]],
 [[6,16,3],[7,16,3]],[[6,4,5],[7,4,4]]
];
const STORY_BY_ID=Object.fromEntries(STORY_ARCS.map((a,i)=>[a.id,{...a,archive:STORY_ARCHIVE_POS[i]}]));
const STORY_LIST=Object.values(STORY_BY_ID);
function newStoryState(){return {version:1,entries:{}};}
function storySites(a,s=state){
 return a.sites.map((p,i)=>{const pos=campaignId(s)==='archive'?a.archive[i]:p;return {f:pos[0],x:pos[1],y:pos[2],title:campaignId(s)==='archive'?'Archived testimony: '+p[3]:p[3],text:p[4]};});
}
function storyEntry(id,s=state){return s?.story?.entries?.[id]||null;}
function storyHero(a,s=state){return a.companion?[...(s?.party||[]),...(s?.town?.reserve||[])].find(h=>h.id===a.companion):null;}
function storyOutcome(id,s=state){const e=storyEntry(id,s),a=STORY_BY_ID[id];return e?.stage===3?a?.choices.find(c=>c.id===e.outcome):null;}
function normalizeStory(s){
 const old=s.story?.entries||{},entries={};
 for(const a of STORY_LIST){
  const e=old[a.id];if(!e||!Number.isInteger(e.stage)||e.stage<0||e.stage>3||a.companion&&!storyHero(a,s))continue;
  if(e.stage===3&&!a.choices.some(c=>c.id===e.outcome))continue;
  entries[a.id]={stage:e.stage,outcome:e.stage===3?e.outcome:null};
 }
 s.story={version:1,entries};
}
function storyStanding(s=state){
 const standing={guild:0,lantern:0,keepers:0};
 for(const a of STORY_LIST){const c=storyOutcome(a.id,s);if(c)for(const [k,n] of Object.entries(c.standing))standing[k]+=n;}
 return standing;
}
function storyAvailable(a,s=state){return !!a&&(a.companion?!!storyHero(a,s):Math.max(s.floor,s.quests?.deepest||0)>=storySites(a,s)[0].f);}
function storyReadyForField(a,s=state){return !a.companion||s.party.some(h=>h.id===a.companion&&h.hp>0);}
function storyReserved(f,x,y){
 return STORY_LIST.some(a=>[...a.sites,...a.archive].some(p=>p[0]===f&&p[1]===x&&p[2]===y));
}
function storyAt(f,x,y,s=state){
 for(const a of STORY_LIST){const e=storyEntry(a.id,s);if(!e||e.stage>=2||!storyReadyForField(a,s))continue;
  const p=campaignId(s)==='archive'?a.archive[e.stage]:a.sites[e.stage];if(p[0]===f&&p[1]===x&&p[2]===y)return {arc:a,site:storySites(a,s)[e.stage]};}
 return null;
}
function storyLocationText(site){return 'Dungeon Level '+(site.f+1)+' · '+(site.y<7?'northern':site.y<13?'central':'southern')+' '+(site.x<7?'western':site.x<13?'middle':'eastern')+' halls';}
function storyStageText(a,s=state){
 const e=storyEntry(a.id,s);if(!e)return storyAvailable(a,s)?'Available':'Not yet available';
 if(e.stage===3)return 'Completed';if(e.stage===2)return 'Decision ready in Oakhaven';
 return (e.stage===0?'Investigation 1 of 2':'Investigation 2 of 2')+(!storyReadyForField(a,s)?' · Companion must be active and conscious':'');
}
function storyBegin(id){
 const a=STORY_BY_ID[id];if(!questCanAct()||!inQuestTown()||!storyAvailable(a)||storyEntry(id))return false;
 state.story.entries[id]={stage:0,outcome:null};logJourney('Story begun: '+a.title);saveGame(false);openStoryDetail(id);return true;
}
function openStoryAt(){
 if(!canExplore())return false;const here=storyAt(state.floor,state.x,state.y);return here?openStoryDetail(here.arc.id):false;
}
function storyInvestigate(id){
 const a=STORY_BY_ID[id],e=storyEntry(id),here=storyAt(state.floor,state.x,state.y);
 if(!questCanAct()||inQuestTown()||isModalClosed()||document.getElementById('modal-title').textContent!==a?.title||here?.arc.id!==id||!e||e.stage>=2)return false;
 const site=here.site;e.stage++;state.stats.discoveries++;logJourney(a.title+' — '+site.title+' investigated.');saveGame(false);updateHUD();openStoryDetail(id);return true;
}
const STORY_REP_LABELS={guild:'Guild',lantern:'Lantern Traders',keepers:'Keepers of Memory'};
function storyChoiceUnlocked(c,s=state){return !c.requires||c.requires.slice(1).includes(storyOutcome(c.requires[0],s)?.id);}
function storyXP(a){return 30+12*storySites(a)[1].f;}
function storyRewardText(c){return [c.gold+'G',c.loot?itemNameWithRarity(ITEMS[c.loot]):'',...Object.entries(c.standing).map(([k,n])=>STORY_REP_LABELS[k]+' '+(n>0?'+':'')+n)].filter(Boolean).join(' · ');}
function storyResolve(id,choiceId){
 const a=STORY_BY_ID[id],e=storyEntry(id),c=a?.choices.find(x=>x.id===choiceId);
 if(!questCanAct()||!inQuestTown()||isModalClosed()||document.getElementById('modal-title').textContent!==a?.title||e?.stage!==2||!c||!storyAvailable(a)||!storyChoiceUnlocked(c))return false;
 if(!window.confirm('Choose this permanent outcome? '+c.label+'.'))return false;
 // Mark complete before rewarding. No repeat reward, and no XP for simply exploring.
 e.stage=3;e.outcome=c.id;state.gold+=c.gold;if(c.loot)awardLoot(c.loot);logJourney('Story complete: '+a.title+' — '+c.label+'.');
 saveGame(false);updateHUD();document.getElementById('town-gold').textContent=state.gold;renderTownBody();playSfx('victory');if(!awardExpeditionXP(storyXP(a),'Story complete: '+a.title))openStoryDetail(id);return true;
}
function openStoryDetail(id){
 const a=STORY_BY_ID[id];if(!questCanAct()||!a||!storyAvailable(a)&&!storyEntry(id))return false;
 const e=storyEntry(id),stage=e?.stage,sites=storySites(a),hero=storyHero(a),here=storyAt(state.floor,state.x,state.y),choice=storyOutcome(id),town=inQuestTown();
 document.getElementById('modal-overlay').classList.remove('hidden');document.getElementById('modal-title').textContent=a.title;
 const evidence=sites.slice(0,Math.min(2,stage||0)).map((s,i)=>'<div class="story-evidence"><b>Chapter '+(i+1)+' · '+s.title+'</b><p>'+s.text+'</p></div>').join('');
 const target=stage!==undefined&&stage<2?sites[stage]:null;
 const clues=target?'<div class="story-evidence"><b>Next clue · '+target.title+'</b><p>'+storyLocationText(target)+'</p><details><summary class="cursor-pointer text-sky-200">Read precise landmark clue</summary><p>Survey the square ('+target.x+', '+target.y+'). No route is marked.</p></details></div>':'';
 const field=target&&!town&&here?.arc.id===id?'<div class="story-evidence"><b>'+target.title+'</b><p>'+target.text+'</p></div><button onclick="storyInvestigate(\''+id+'\')" class="gold-btn rounded px-4 py-3">Record the testimony</button>':'';
 const actions=stage===2&&town?'<p class="text-sm text-zinc-300">Choose one lasting outcome. Its consequences are shown below.</p>'+a.choices.map(c=>'<button '+(storyChoiceUnlocked(c)?'':'disabled')+' onclick="storyResolve(\''+id+'\',\''+c.id+'\')" class="nav-btn rounded p-3 text-left"><b class="text-amber-100">'+c.label+'</b><p class="text-sm text-zinc-300">'+c.story+'</p><p class="text-xs text-emerald-200 mt-2">'+storyRewardText(c)+' · '+storyXP(a)+' XP'+(storyChoiceUnlocked(c)?'':' · Locked: '+c.requireText)+'</p></button>').join(''):'';
 document.getElementById('modal-body').innerHTML='<div class="story-detail max-w-3xl mx-auto flex flex-col gap-3"><div class="story-evidence">'+(hero?portraitHTML(hero,'portrait-summary'):'')+'<h3 class="font-display text-xl text-amber-200">'+(hero?escapeSaveText(hero.name):QUEST_FACTIONS[a.faction])+'</h3><p class="text-sm text-teal-200">'+storyStageText(a)+'</p><p>'+a.lead+'</p>'+(campaignId()==='archive'?'<p class="text-sm text-zinc-400">Recover the archived testimonies on Levels 7 and 8.</p>':'')+'</div>'+(!e&&town?'<button onclick="storyBegin(\''+id+'\')" class="gold-btn rounded px-4 py-3">Begin investigation</button>':!e?'<p>Begin this investigation from the Oakhaven quest board.</p>':'')+evidence+clues+field+(stage===2&&!town?'<p>Return to Oakhaven to discuss the evidence and decide its fate.</p>':'')+actions+(choice?'<div class="story-evidence story-completed"><b>'+choice.label+'</b><p>'+choice.story+'</p><p class="text-sm text-emerald-200">'+storyRewardText(choice)+'</p></div>':'')+'<div class="flex flex-wrap gap-2"><button onclick="openStoryJournal()" class="nav-btn rounded px-3 py-2">Story journal</button><button onclick="closeModal()" class="nav-btn rounded px-3 py-2">Close</button></div></div>';
 document.getElementById('modal-body').scrollTop=0;return true;
}
let storyFilter='all';
function setStoryFilter(v){if(!['all','active','available','completed'].includes(v))return;storyFilter=v;if(!isModalClosed())openStoryJournal();else if(inQuestTown())renderTownBody();}
function storyJournalHTML(){
 const entries=STORY_LIST.filter(a=>storyAvailable(a)||storyEntry(a.id));
 const included=a=>{const e=storyEntry(a.id);return storyFilter==='all'||storyFilter==='active'&&e&&e.stage<3||storyFilter==='available'&&!e||storyFilter==='completed'&&e?.stage===3;};
 const card=a=>{const e=storyEntry(a.id),hero=storyHero(a),done=storyOutcome(a.id),site=e&&e.stage<2?storySites(a)[e.stage]:null;return '<article class="story-evidence"><div class="flex gap-2 items-start justify-between"><div><b class="text-amber-100">'+a.title+'</b><p class="text-xs text-zinc-400">'+(hero?escapeSaveText(hero.name):QUEST_FACTIONS[a.faction])+'</p></div><span class="text-xs '+(done?'text-emerald-300':'text-teal-200')+'">'+storyStageText(a)+'</span></div><p class="text-sm text-zinc-300">'+(done?done.label:site?storyLocationText(site):a.lead)+'</p><button onclick="openStoryDetail(\''+a.id+'\')" class="nav-btn rounded px-3 py-2 text-xs">'+(done?'Read outcome':'Open investigation')+'</button></article>';};
 const sections=[['Faction stories',entries.filter(a=>!a.companion)],['Companion stories',entries.filter(a=>a.companion)]];
 return '<section class="glass-panel p-4 rounded-xl flex flex-col gap-3"><div class="flex justify-between gap-2"><h3 class="font-display text-xl text-amber-200">Living stories</h3><span class="text-sm text-zinc-300">'+entries.filter(a=>storyOutcome(a.id)).length+'/'+entries.length+' resolved</span></div><p class="text-sm text-zinc-300">Begin stories in Oakhaven, investigate two testimonies in the dungeon, then decide their fate in town. Companion investigations require that hero in the active party.</p>'+storyFactionHTML()+'<div class="flex flex-wrap gap-2">'+[['all','All'],['active','In progress'],['available','Available'],['completed','Completed']].map(([id,label])=>'<button onclick="setStoryFilter(\''+id+'\')" aria-pressed="'+(storyFilter===id)+'" class="nav-btn rounded px-3 py-2 text-xs '+(storyFilter===id?'party-tab-active':'')+'">'+label+'</button>').join('')+'</div>'+sections.map(([title,list])=>'<h4 class="font-display text-amber-200">'+title+'</h4><div class="grid md:grid-cols-2 gap-2">'+(list.filter(included).map(card).join('')||'<p class="text-sm text-zinc-400">No matching stories.</p>')+'</div>').join('')+'</section>';
}
function openStoryJournal(){
 if(!questCanAct())return false;document.getElementById('modal-overlay').classList.remove('hidden');document.getElementById('modal-title').textContent='Living stories';
 document.getElementById('modal-body').innerHTML='<div class="list-pinned flex gap-2 mb-3"><button onclick="openQuestJournal()" class="nav-btn rounded px-3 py-2">Quest journal</button><button onclick="showJournal()" class="nav-btn rounded px-3 py-2">Expedition log</button><button onclick="closeModal()" class="nav-btn rounded px-3 py-2">Close</button></div>'+storyJournalHTML();document.getElementById('modal-body').scrollTop=0;return true;
}
function storyCompanionHTML(h){
 const a=STORY_LIST.find(a=>a.companion===h.id);if(!a||!storyHero(a))return '';
 return '<div class="mt-2"><button onclick="openStoryDetail(\''+a.id+'\')" class="nav-btn rounded px-3 py-2 text-xs text-teal-200">'+a.title+' · '+storyStageText(a)+'</button></div>';
}
function standingModifier(n,max){return Math.max(-max,Math.min(max,n*.05));}
function storyFactionHTML(){
 const stand=questStanding();
 const effect={guild:'Inn rates',lantern:'Traveling merchant rates',keepers:'Temple blessing cost'};
 return '<div class="grid grid-cols-1 sm:grid-cols-3 gap-2">'+Object.entries(stand).map(([k,v])=>{
 const mod=standingModifier(v,k==='lantern'?.10:.20),label=v>=3?'Trusted':v>0?'Friendly':v<0?'Wary':'Neutral';
 return '<div class="story-evidence"><b>'+QUEST_FACTIONS[k]+'</b><p class="'+(v>0?'text-emerald-300':v<0?'text-rose-300':'text-zinc-300')+'">'+label+' · '+(v>0?'+':'')+v+'</p><small>'+effect[k]+' (faction): '+(mod===0?'standard':Math.round(Math.abs(mod)*100)+'% '+(mod>0?'discount':'surcharge'))+'</small></div>';
 }).join('')+'</div>';
}
function storyReaction(e){
 const standings=questStanding(),key=e.kind==='merchant'||e.kind==='envoy'?'lantern':e.kind==='spirit'||e.kind==='prisoner'?'keepers':['rivals','aid','patrol'].includes(e.kind)?'guild':null;
 const lines={guild:['“The Guild speaks well of your work. The people here have heard the news.”','“The Guild remembers your choices. Trust must be earned.”'],lantern:['“Word travels by lantern. You have friends among the Traders.”','“The traders know what happened. Do not expect favors.”'],keepers:['“The names you preserved are being spoken again.”','“Some memories were left behind. The Keepers have not forgotten.”']};
 const specific=e.kind==='merchant'&&storyOutcome('flame')?({'return':'“The oil receipt has reached the families. We keep an emergency reserve now.”','auction':'“Salvage rights were sold. The families are still waiting.”','relief':'“The relief council is shipping supplies. The watch and the Traders finally share an account book.”'}[storyOutcome('flame').id]):e.kind==='spirit'&&storyOutcome('roll')?({'restore':'“The names have been spoken. Their echoes have changed.”','conceal':'“The witness remains hidden, safe, but unheard.”','assembly':'“The families have spoken for themselves. No crown claims their memory.”'}[storyOutcome('roll').id]):e.kind==='rivals'&&storyOutcome('watch')?({'publish':'“We heard the watch was cleared. No one should be abandoned under a false charge.”','sell':'“Someone bought the watch’s seal. The Copper Company will judge the Guild for its acts.”'}[storyOutcome('watch').id]):'';
 const n=key?standings[key]:0;return [specific,key&&n!==0?lines[key][n>0?0:1]:''].filter(Boolean).join(' ');
}
function storyTownReaction(tab){
 const key={inn:'guild',merchant:'lantern',temple:'keepers'}[tab];if(!key)return '';
 const n=questStanding()[key];return '<div class="story-evidence mb-3"><b>'+QUEST_FACTIONS[key]+' · '+(n>0?'Friendly':n<0?'Wary':'Neutral')+'</b><p class="text-sm">'+(n>0?'Your choices have earned goodwill.':n<0?'Your decisions have damaged trust.':'Your decisions in the living stories may change this relationship.')+'</p></div>';
}
function storyEpilogue(){
 const outcomes=STORY_LIST.map(a=>storyOutcome(a.id)).filter(Boolean);if(!outcomes.length)return '';
 const stand=questStanding(),high=Object.entries(stand).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1])[0];
 return ' '+outcomes.length+' living stories reached a conclusion.'+(high?' '+QUEST_FACTIONS[high[0]]+' helps shape Oakhaven’s reconstruction.':' Oakhaven faces its future with divided loyalties.');
}
