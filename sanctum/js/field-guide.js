// Release field guide: no game-state mutations, no spoilers.
const FIELD_GUIDE40=[
 ['begin','The expedition','A party of four',[
  ['Start your adventure','Quick Start creates a balanced classic party. Create Party lets you choose names, portraits, eight base classes, formations and attributes. Use the suggested attribute allocation as a starting point; it is not mandatory.'],
  ['Choose your difficulty','Story favors exploration and survival. Adventurer is the standard resource-management challenge. Veteran is deliberately demanding; retreat and equipment preparation matter.'],
  ['Campaigns','The Fallen Crown spans Dungeon Levels 1–6. Defeat Malakor to unlock the Archive of Lost Names (Levels 7–8), which can also be played as its own campaign. Completing the deeper story unlocks the Iron Oath.']
 ]],
 ['explore','Exploration','Read the dungeon',[
  ['Movement and interaction','Use the compass, minimap and navigation controls. Space or Enter interacts with the current feature or door in front. If a clue shares the door approach, try stepping forward first to select the door.'],
  ['Town travel','Town is accessible from each level’s gold-and-teal return gate (up stairs), and anywhere in the Archive of Lost Names. Return scrolls and appropriate magic can bring the party to the gate.'],
  ['Secrets and threats','Threat rises as you explore. Scout with a Ranger or Rogue, examine suspicious walls, record inscriptions and watch for special seals. Walking alone never grants XP. Discoveries, quests and combat can award XP.'],
  ['Recovery','Plan expeditions around available healing, mana, consumables and town services. A shrine has limited uses depending on difficulty.']
 ]],
 ['combat','Combat','Make each turn count',[
  ['Turns and enemies','The turn bar shows initiative. Enemy buttons, numbered commands and the enemy cards select valid targets. Single-enemy offensive scrolls automatically target the last foe.'],
  ['Counterplay','Inspect enemy weaknesses, resistances, intent and front/rear position. Defend against telegraphed strikes, protect vulnerable allies, disrupt charges, and use elemental combos.'],
  ['Auto-fight','Available for ordinary encounters only. Tactical mode can spend MP; the other styles prioritize different resources. Bosses and other special fights always require manual play.'],
  ['Consumables','Select an item, then choose the recipient (1–4 or click). Offensive scrolls do not use MP. Healing and mana potions should be held for moments when they matter.']
 ]],
 ['advance','Progression','Build a distinct party',[
  ['Skill trees','Earn one skill point per character level. Each talent costs one point and opens connected talents when their level requirements are met. Mix two paths freely; choose one of two mutually exclusive technique evolutions per path at Level 5. An evolution changes the technique in place. Promotions and ordinary spell choices stay separate. Older characters may convert their original training free from their skill tree.'],
  ['Class upgrades','At character Level 3, compare three specialization options. Promotions are permanent and provide different tactical roles.'],
  ['Spells','The Spellbook lists learned and unlearned spells, including level and quest requirements. School, effect and target symbols describe their function. Academy training and spell options explain their cost and permanency.'],
  ['Equipment','Compare gear statistics and rarity with current equipment. Auto-equip is optional; pinned equipment remains protected. The blacksmith can enhance equipment, and unidentified finds must be identified first.']
 ]],
 ['saves','Saves and settings','Protect your progress',[
  ['Named saves','Use the disk button to make a named snapshot. It includes party, map state, equipment, quest choices and gold. The autosave changes during gameplay; named snapshots do not.'],
  ['Backups','Use the save manager to copy an export code before switching devices or clearing browser data. Import the code on the destination browser. Settings are stored separately on each browser.'],
  ['Accessibility','Settings include remappable exploration controls, larger text, higher contrast, reduced motion, renderer quality and audio volume. Combat commands keep their standard shortcuts.']
 ]]
];
function openFieldGuide40(section='begin'){
 if(battle)return;
 const entry=FIELD_GUIDE40.find(e=>e[0]===section)||FIELD_GUIDE40[0],overlay=document.getElementById('modal-overlay'),body=document.getElementById('modal-body');
 overlay.classList.remove('hidden');document.getElementById('modal-title').textContent='Expedition Field Guide';
 body.innerHTML='<div class="guide40"><nav aria-label="Guide chapters">'+FIELD_GUIDE40.map(([id,label])=>'<button class="nav-btn rounded px-3 py-2 '+(entry[0]===id?'party-tab-active':'')+'" aria-pressed="'+(entry[0]===id)+'" onclick="openFieldGuide40(\''+id+'\')">'+label+'</button>').join('')+'</nav><section><h3 class="font-display text-amber-200 text-xl">'+entry[2]+'</h3>'+entry[3].map(([label,desc])=>'<article><h4 class="font-display text-amber-100 font-bold">'+label+'</h4><p class="text-zinc-200">'+desc+'</p></article>').join('')+(entry[0]==='explore'?'<p class="guide-keys40">'+['forward','back','left','right','strafeLeft','strafeRight'].map(a=>MOVEMENT_LABELS39[a]+': <b>'+movementKey39(a)+'</b>').join(' · ')+'</p>':'')+'</section><div class="flex flex-wrap gap-2"><button class="nav-btn rounded px-4 py-2" onclick="openPresentation()">Settings</button><button class="gold-btn rounded px-4 py-2" onclick="closeModal()">Back to game</button></div></div>';
 body.scrollTop=0;
}
