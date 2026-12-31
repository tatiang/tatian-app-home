// Sanctum shared classic-script runtime; load in index.html order.
/* ============================================================================
   8. SVG MONSTER ILLUSTRATIONS & CTB TURN-BASED COMBAT
   ============================================================================ */
// Each species has an original silhouette and ornament; shared gradients keep the art cohesive.
// Original painted creature atlas: order matches the five-by-five artwork grid.
// The SVG illustrations remain available if either optional WebP cannot load.
const CREATURE_ATLAS_IDS=['slime','goblin','skeleton','wraith','mimic','troll','cultist','assassin','necromancer','iron_revenant','gloom_stalker','hollow_drake','salt_husk','tide_witch','crystal_hound','rift_scribe','tide_archon','glass_heart','crypt_warden','ash_sentinel','mirror_regent','vault_colossus','eclipse_oracle','silver_echo','oath_custodian'];
const CREATURE_IMAGES={atlas:null,malakor:null};
function loadCreatureImage(key,path){
 if(typeof Image!=='function')return;
 const img=new Image();
 img.onload=()=>{CREATURE_IMAGES[key]=img;document.documentElement?.classList.add(key+'-ready');};
 img.src=path;
}
loadCreatureImage('atlas','assets/creatures-v28.webp');
loadCreatureImage('malakor','assets/malakor-v28.webp?v=280');
function getMonsterArtwork(id,color){
 const index=CREATURE_ATLAS_IDS.indexOf(id),single=id==='malakor';
 if(index<0&&!single)return getMonsterSVG(id,color);
 const pos=single?'50% 50%':(index%5*25)+'% '+(Math.floor(index/5)*25)+'%';
 return '<span class="creature-art art-cell '+(single?'malakor-cell':'atlas-cell')+(MONSTERS[id]?.boss?' guardian-art':'')+'" aria-hidden="true"><span class="creature-fallback">'+getMonsterSVG(id,color)+'</span><span class="creature-raster" style="background-position:'+pos+'"></span></span>';
}
function drawGuardianPortrait(ctx,id,x,foot,size){
 const single=id==='malakor',img=CREATURE_IMAGES[single?'malakor':'atlas'],index=CREATURE_ATLAS_IDS.indexOf(id);
 if(!img||(!single&&index<0))return false;
 const sw=img.naturalWidth/(single?1:5),sh=img.naturalHeight/(single?1:5);
 ctx.fillStyle='#08080b99';ctx.beginPath();ctx.ellipse(x,foot-size*.025,size*.28,size*.05,0,0,Math.PI*2);ctx.fill();
 ctx.drawImage(img,single?0:index%5*sw,single?0:Math.floor(index/5)*sh,sw,sh,x-size*.5,foot-size,size,size);
 return true;
}

function getMonsterSVG(id,color){
 const m=MONSTERS[id]||MONSTERS.malakor,c=m.color||color, boss=!!m.boss;
 const P=(d,f='url(#metal)',s='#191921',w=1.5)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linejoin="round"/>';
 const E=(x,y,rx,ry,f)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'"/>';
 const eyes=(y=48,spread=10)=>E(70-spread,y,3.5,2.8,'#ffe9a8')+E(70+spread,y,3.5,2.8,'#ffe9a8');
 const skull=P('M49 43 Q48 20 70 19 Q92 20 91 43 L85 57 79 60 79 69 61 69 61 60 55 57Z','url(#bone)')+E(60,45,7,6,'#171620')+E(80,45,7,6,'#171620')+P('M70 48l-4 9h8z','#24212a')+P('M62 62h16M66 60v8m8-8v8','none','#544940',1);
 const cloak=P('M49 54 Q35 62 30 86 L16 126 52 115 70 132 90 115 124 126 110 86 Q105 62 91 54Z','url(#cloth)')+P('M49 58L70 114 91 58M40 73l-12 43m72-43 12 43','none',c,1.4);
 const armor=P('M47 69L29 82 35 110 48 113 49 127 91 127 92 113 105 110 111 82 93 69 70 76Z')+P('M48 74L70 86 92 74 89 105 70 118 51 105Z','url(#metal)',c)+P('M70 87v28M48 94l22 9 22-9','none','#e0cba7',1.4);
 const sword=P('M110 19l8 68-5 10-7-10z','url(#bone)')+P('M100 89l25-1v6h-25z','#b48b47')+P('M110 94h6v18h-6z','#584337');
 const staff=P('M103 42l5 84h-5l-5-84z','#a67f50')+E(101,35,11,12,c)+E(101,35,6,7,'#f5f2df');
 const hood=P('M70 12Q39 30 39 59L49 70 70 60 91 70 101 59Q101 30 70 12Z','url(#cloth)',c)+P('M70 24Q50 37 52 53L70 65 88 53Q90 37 70 24Z','#0c101a')+eyes();
 const shield=P('M20 78l22-8 22 8-6 31-16 15-16-15z','url(#metal)',c,2)+P('M42 80v32M26 94h32','none','#d4c49b',2);
 const crown=P('M47 34l-6-23 16 10L70 5l13 16 16-10-6 23z','url(#gold)','#e9d49c',1.8);
 const orb=(x,y,r)=>E(x,y,r,r,c)+E(x-2,y-3,r*.45,r*.45,'#fff4cf');
 let body='';
 switch(id){
 case 'slime':body=P('M14 111Q14 93 24 82Q29 60 50 54Q58 32 75 45Q94 38 106 60Q124 79 128 110Q110 125 70 122Q28 126 14 111Z','url(#slime)',c,2)+E(46,76,10,14,'#244b35')+E(88,78,10,14,'#244b35')+E(43,71,4,5,'#d9ffd8')+E(85,73,4,5,'#d9ffd8')+P('M37 98l12-8 11 7 10-8 10 8 10-7 12 8','none','#183d2c',3)+E(62,57,10,4,'#c4ffbe');break;
 case 'goblin':body=armor+sword+P('M47 38L15 24 31 56 48 59M93 38l32-14-16 32-17 3','url(#slime)')+P('M43 36Q70 14 97 36L93 62 78 78 59 76 47 62Z','url(#slime)')+eyes(46,12)+P('M58 61l24-2-6 11-3-6-5 7-5-7z','#211a19');break;
 case 'skeleton':body=armor+skull+shield+sword;break;
 case 'wraith':body=cloak+hood+P('M37 71l-21 16 10 20 8-17 12 17M103 71l21 16-10 20-8-17-12 17','url(#cloth)',c);break;
 case 'mimic':body=P('M17 75l9-42 79-5 18 44-13 44H27Z','url(#gold)')+P('M20 70L34 49 105 49 122 70 110 89 32 89Z','#241820')+P('M30 59l8 15 9-15 10 15 9-15 10 15 9-15 10 15 10-15M32 89l10-12 10 12 10-12 10 12 10-12 10 12 10-12','url(#bone)')+P('M36 32v16m66-17v17M29 96v17m80-17v17','none','#f1c873',7)+E(48,44,5,4,'#ff9565')+E(91,44,5,4,'#ff9565');break;
 case 'troll':body=P('M32 52L8 78 12 112 37 115 43 92 48 125H96L101 92 110 115 132 112 135 78 110 52 95 37H45Z','url(#slime)')+P('M43 39L52 20 88 19 100 40 93 65 70 79 47 65Z','url(#slime)')+eyes(47,13)+P('M48 63l13-9 9 8 10-8 12 9-8 13H56Z','#493d36')+P('M23 75l12-19 12 11-8 20M101 62l11-13 12 26-14 11','url(#metal)');break;
 case 'cultist':body=cloak+hood+staff+P('M70 73l-9 18 9 13 9-13z','#f9a54e')+orb(101,30,8);break;
 case 'assassin':body=cloak+hood+P('M50 51h40l-8 17H58Z','#384554')+P('M22 73l19 37-8 7-19-38zM118 73l-19 37 8 7 19-38z','url(#bone)');break;
 case 'necromancer':body=cloak+skull+staff+E(39,83,12,14,'#b5aaa0')+E(36,81,3,4,'#15121c')+E(43,81,3,4,'#15121c')+P('M50 69l20 18 20-18','none',c,3);break;
 case 'iron_revenant':body=armor+shield+sword+P('M43 35l12-17h30l12 17v32l-27 12-27-12Z','url(#metal)')+P('M48 43h44v10H48Z','#151821')+eyes(48);break;
 case 'gloom_stalker':body=P('M48 29L24 45 10 73 22 91 11 123 42 104 70 125 98 104 129 123 118 91 130 73 116 45 92 29Z','url(#cloth)',c)+P('M70 18L45 46 48 73 70 91 92 73 95 46Z','#242437')+[[-17,44],[0,37],[17,44],[-9,57],[9,57]].map(([x,y])=>E(70+x,y,4,4,c)).join('');break;
 case 'hollow_drake':body=P('M52 75L12 22 5 82 34 70 27 110 58 100M88 75l40-53 7 60-29-12 7 40-31-10','url(#cloth)',c)+P('M50 64L61 36 50 17 69 28 90 14 84 40 96 65 88 99 70 126 52 99Z','url(#gold)',c)+eyes(55,11)+P('M57 70l26 0-13 16z','#281922')+P('M70 88l-11 22 11-8 11 8z',c);break;
 case 'salt_husk':body=armor+P('M44 36L58 17 85 21 96 42 86 65 54 65Z','url(#bone)',c)+eyes(46)+P('M35 85l-15 20 14 15 12-18m52-17 17 20-14 15-12-18','url(#metal)',c);break;
 case 'tide_witch':body=cloak+hood+staff+P('M25 104Q5 64 32 44Q3 71 47 94M115 104Q135 64 108 44Q137 71 93 94','url(#slime)',c,2)+orb(70,79,11);break;
 case 'crystal_hound':body=P('M15 89L30 58 72 57 102 37 122 56 130 74 106 84 99 117 85 115 83 88 54 89 40 119 26 118 30 90Z','url(#metal)',c,2)+P('M30 64l12-22 15 20 11-33 16 30 14-22 9 20','url(#gold)',c)+E(112,63,4,4,'#fff');break;
 case 'rift_scribe':body=cloak+hood+P('M24 72l30 4 16 11 16-11 30-4-7 29-23 4-16 8-16-8-23-4z','url(#gold)',c)+orb(70,44,8);break;
 case 'tide_archon':body=cloak+armor+P('M43 40L37 9 56 25 70 5 84 25 103 9 97 40 85 65H55Z','url(#slime)',c,2)+eyes(45)+P('M25 73Q5 92 25 116L52 112M115 73Q135 92 115 116L88 112','url(#slime)',c,2)+orb(70,91,15);break;
 case 'glass_heart':body=P('M70 8L103 37 126 70 104 111 70 132 36 111 14 70 37 37Z','url(#metal)',c,3)+P('M70 8L70 132M14 70H126M37 37L104 111M103 37L36 111','none',c,2)+orb(70,70,22)+E(70,70,8,8,'#fff5ea');break;
 case 'crypt_warden':body=armor+skull+shield+sword+crown;break;
 case 'ash_sentinel':body=armor+sword+P('M43 36l15-20 12 10 12-10 15 20-7 37H50Z','url(#metal)',c,2)+P('M55 40l15 18 15-18-5 28H60Z','#59220e',c,2)+eyes(47)+P('M41 84l12 14 17-8 17 8 12-14','none','#ffb765',3);break;
 case 'mirror_regent':body=cloak+crown+P('M70 28l23 24-23 29-23-29z','url(#metal)',c,2)+P('M70 28v53M47 52h46','none','#e1eaff')+P('M18 49l16 17-16 23-12-23zM122 49l12 17-12 23-16-23z','url(#metal)',c);break;
 case 'vault_colossus':body=P('M15 64l26-19 14 10V35h30v20l14-10 26 19 7 42-26 12-11-23-5 35H50l-5-35-11 23-26-12z','url(#gold)')+P('M47 25h46v39H47z','url(#metal)',c,2)+eyes(46,14)+E(70,86,18,18,'#412e25')+orb(70,86,10)+P('M45 112h50M25 71v25m90-25v25','none','#f9d68d',3);break;
 case 'eclipse_oracle':body=E(70,40,35,35,c)+E(70,40,28,28,'#171222')+cloak+hood+P('M53 44h34l-6 9H59Z','#e2b6d5')+staff;break;
 case 'silver_echo':body=E(70,70,45,60,'#344357')+cloak+P('M70 24l25 24-25 33-25-33z','url(#metal)',c,2)+eyes(48)+P('M70 82l-18 36 18-10 18 10z',c);break;
 case 'oath_custodian':body=cloak+armor+shield+staff+P('M44 37l26-23 26 23-7 32H51Z','url(#gold)')+P('M53 44h34v7H53Z','#241e1c')+P('M70 73v25m-12-13h24','none','#fff1b0',2.5);break;
 default:body=cloak+skull+crown+staff+orb(70,92,15)+P('M36 73l-22 18 12 19 10-19 12 19M104 73l22 18-12 19-10-19-12 19','url(#bone)');break;
 }
 // Use unique gradient IDs on repeated species and in the bestiary, avoiding SVG href collisions.
 const u='creature-'+(++artSerial);
 const defs='<defs><linearGradient id="metal" x2=".75" y2="1"><stop stop-color="#bac1c6"/><stop offset=".43" stop-color="#606873"/><stop offset="1" stop-color="#292d39"/></linearGradient><linearGradient id="bone" x2=".7" y2="1"><stop stop-color="#fff1d4"/><stop offset="1" stop-color="#94867b"/></linearGradient><linearGradient id="cloth" x2=".8" y2="1"><stop stop-color="'+c+'"/><stop offset=".38" stop-color="#41364b"/><stop offset="1" stop-color="#14141d"/></linearGradient><linearGradient id="gold" x2=".7" y2="1"><stop stop-color="#f1d28b"/><stop offset=".48" stop-color="#9b713d"/><stop offset="1" stop-color="#382820"/></linearGradient><radialGradient id="slime" cx=".35" cy=".25" r=".9"><stop stop-color="#b6e398"/><stop offset=".5" stop-color="'+c+'"/><stop offset="1" stop-color="#244438"/></radialGradient></defs>';
 return '<svg viewBox="0 0 140 140" class="creature-art '+(boss?'guardian-art':'')+'" aria-hidden="true">'+(defs+E(70,129,53,7,'#0009')+body).replace(/id="(metal|bone|cloth|gold|slime)"/g,'id="'+u+'-$1"').replace(/url\(#(metal|bone|cloth|gold|slime)\)/g,'url(#'+u+'-$1)')+'</svg>';
}
let artSerial=0;

function targetEffect(side, target, label, kind, element) {
  const index=side==='hero'?state.party.indexOf(target):target.uid;
  const anchor=document.getElementById(side==='hero'?`hero-card-${index}`:`enemy-${index}`);
  const layer=document.getElementById('target-fx-layer');
  if(!anchor||!layer)return;
  const rect=anchor.getBoundingClientRect();
  if(!rect.width||!rect.height)return;
  const el=document.createElement('div');
  el.className='target-fx';el.setAttribute('data-kind',kind);
  const palette={fire:'#fb923c',frost:'#67e8f9',lightning:'#e0f2fe',holy:'#fde68a',shadow:'#c084fc',arcane:'#a5b4fc',heal:'#86efac'};const fx=element||(kind==='heal'?'heal':null);if(palette[fx]){el.setAttribute('data-element',fx);el.style.setProperty('--element-color',palette[fx]);}
  const colors={damage:'#fb7185',critical:'#fde047',heal:'#86efac',mana:'#7dd3fc',poison:'#bef264'};
  el.style.setProperty('--fx-color',colors[kind]||colors.damage);
  Object.assign(el.style,{left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px'});
  const number=document.createElement('span');number.className='target-fx-number';number.textContent=label;
  el.appendChild(number);layer.appendChild(el);
  setTimeout(()=>el.remove(),740);
}
function heroRecoveryEffect(hero, oldHp, oldMp, wasPoisoned=false) {
  const hp=hero.hp-oldHp, mp=hero.mp-oldMp;
  const parts=[];
  if(hp>0)parts.push((oldHp<=0?'REVIVE ':'')+'+'+hp+' HP');
  if(mp>0)parts.push('+'+mp+' MP');
  if(wasPoisoned&&!hero.poison)parts.push('CURED');
  if(parts.length)targetEffect('hero',hero,parts.join(' · '),hp>0?'heal':mp>0?'mana':'heal');
}

function triggerShake() {
  // Shake only the combat command panel's border, never the first-person view.
  // Individual damage/heal FX already animate above their targets.
  if(reducedMotion())return;
  const box=document.getElementById('battle-overlay');
  box.classList.remove('combat-impact');
  void box.offsetWidth;
  box.classList.add('combat-impact');
}

function damageType(hero,skill){return SKILL_TYPES[skill?.id]||(skill?.stat==='mag'?'arcane':WEAPON_TYPES[ITEMS[hero.equip.weapon]?.baseId||hero.equip.weapon]||(ITEMS[hero.equip.weapon]?.trait==='ignite'?'slash':'blunt'));}
function damageMultiplier(enemy,type){
  const tact=TACTICS[enemy.id]||{};
  return tact.weak?.includes(type)?1.35:tact.resist?.includes(type) ? .70:1;
}
function statusBadges(effects){
  return Object.entries(effects||{}).filter(([k,v])=>v>0&&STATUS_INFO[k]).map(([k,v])=>`<span class="text-[9px] font-bold ${STATUS_INFO[k].color}" title="${STATUS_INFO[k].desc}">${STATUS_INFO[k].short} ${v}</span>`).join('');
}
function addStatus(effects,id,turns){effects[id]=Math.max(effects[id]||0,turns);}
function decayEffects(effects){for(const k in effects)if(effects[k]>0)effects[k]--;}
function periodicDamage(side,target,effects){
  let damage=0,displayDamage=0;const labels=[];
  for(const key of ['burn','bleed']){
    if(!effects[key]||target.hp<=0)continue;
    const max=side==='hero'?getHeroStats(target).maxHp:target.maxHp;
    const rolled=Math.max(1,Math.floor(max*(side==='enemy'&&target.boss ? .022:key==='burn' ? .06:.045)));
    const hit=side==='enemy'?applyEnemyHit(target,rolled).actual:Math.min(target.hp,rolled);
    if(side==='hero')target.hp-=hit;damage+=hit;displayDamage+=side==='enemy'?rolled:hit;
    if(hit)labels.push(STATUS_INFO[key].short);
  }
  if(damage){targetEffect(side,target,'−'+displayDamage+' '+labels.join('+'),'damage');battleMessage(target.name+' suffers '+displayDamage+' '+labels.join(' and ')+' damage.');if(side==='hero')phoenixRescue(target);}
  return damage;
}
function heroSilenced(h,sk){return (battle?.heroEffects[h.id]?.silence||0)>0&&sk.stat==='mag';}
function makeEnemy(id,uid,summoned=false,elite=false,scaleFloor=state.floor){
  const base=MONSTERS[id],d=difficulty(),p=FLOOR_BALANCE[scaleFloor]||FLOOR_BALANCE[0];
  const boss=BOSS_BALANCE[id],gentle=state.difficulty==='story'?.60:1;
  const hpScale=1+((boss?boss[0]:p.hp)-1)*gentle;
  const attackScale=1+((boss?boss[1]:p.attack)-1)*gentle;
  const defense=Math.round((boss?boss[2]:p.def)*gentle);
  const hp=Math.round(base.hp*d.hp*hpScale*(elite?1.50:1)*(summoned?.68:1));
  const attack=d.attack*attackScale*(elite?1.20:1)*(summoned?.85:1);
  const threatLevel=Math.max(MONSTER_LEVEL[id]||1,p.level)+(elite?1:0);
  // Larger formations and stronger enemies should not create a runaway reward economy.
  const reward=base.boss||scaleFloor===0?1:p.level>=6?.80:.92;
  return {...base,name:elite?'Elite '+base.name:base.name,uid,maxHp:hp,hp,atk:Math.round(base.atk*attack),mag:Math.round(base.mag*attack),def:base.def+defense+(elite?3:0),res:base.res+defense+(elite?3:0),spd:base.spd+(boss?Math.round(defense/2)+Math.min(5,scaleFloor+1):p.spd)+(elite?2:0),elite,threatLevel,xp:summoned?0:Math.round(base.xp*d.reward*reward*(elite?1.25:1)),gold:summoned?0:Math.round(base.gold*d.reward*(elite?1.3:1)),stun:0,charging:false,turns:0,effects:{},summoned,guarding:false,counterUsed:false,regenBlocked:0,row:TACTICS[id]?.row||'front'};
}
function summonEnemy(id,source){
  if(battle.enemies.length>=9||battle.enemies.filter(e=>e.hp>0).length>=4)return false;
  const enemy=makeEnemy(id,battle.enemies.length,true,false,battle.challenge?.floor??state.floor);battle.enemies.push(enemy);recordSighting(id);
  // Reinforcements join the following round, so the player has a chance to react.
  battleMessage(source.name+' calls '+enemy.name+'! It joins next round.');return true;
}
// A front-line defender shields rear allies from sweeping attacks, until removed.
function formationCover(e){
  return (battle?.challenge?.floor??state.floor)>=2&&e.row==='back'&&battle.enemies.some(a=>a.hp>0&&a.row==='front'&&TACTICS[a.id]?.protector);
}
function enemyProfile(e){
  const p=TACTICS[e.id]||{};
  const weakness=(p.weak||[]).map(t=>DAMAGE_LABELS[t]).join(', '),resist=(p.resist||[]).map(t=>DAMAGE_LABELS[t]).join(', ');
  return `<div class="text-[9px] text-zinc-300 leading-tight">${e.elite?'ELITE · Charged shockwave · ':''}${escapeSaveText(p.role||'')}</div>${formationCover(e)?'<div class="text-[9px] text-sky-300">Covered · −25% area damage</div>':''}${weakness?`<div class="text-[9px] text-emerald-300">Weak: ${weakness}</div>`:''}${resist?`<div class="text-[9px] text-amber-300">Resists: ${resist}</div>`:''}`;
}
function partyCardTargetable(index){
 if(!battle)return true;
 const h=state.party[index];if(!h||!currentHero())return false;
 if(battle.mode==='protect_target')return h.hp>0&&h!==currentHero();
 if(battle.mode==='target_ally')return h.hp>0||!!battle.selectedSkill?.reviveAll;
 if(battle.mode==='item_target'){const item=ITEMS[battle.selectedItem];return !!item&&!item.scrollDamage&&!item.flee&&usableItemOn(item,h);}
 return false;
}
function partyCardClick(index){
  if(!partyCardTargetable(index))return;
  if(!battle){openHeroProgress(index);return;}
  if(battle.mode==='protect_target')protectAlly(index);
  else if(battle.mode==='target_ally')executeHeroAction(index);
  else if(battle.mode==='item_target')applyBattleItem(index);
}
function guardEnemy(e,ally){
  e.guarding=true;e.protecting=ally?.uid;e.counterUsed=false;
  battleMessage(e.name+(ally?' shields '+ally.name:' braces for incoming attacks')+'!');
}
function battleOpener(){
  const roll=Math.random();
  const rogue=state.party.some(scoutHero);
  if(roll<(activeTrait('scout')?(rogue?.025:.05):(rogue?.08:.14)))return 'ambush';
  if(roll>(rogue ? .84:.92))return 'surprise';
  return 'normal';
}
function buildTurnQueue() {
  const units=[];
  state.party.forEach(h=>{if(h.hp>0)units.push({side:'hero',id:h.id,name:h.name,spd:getHeroStats(h).spd*(battle.heroEffects[h.id]?.fear>0 ? .75:1)+Math.random()*2});});
  battle.enemies.forEach((e,i)=>{if(e.hp>0)units.push({side:'enemy',id:i,name:e.name,spd:e.spd*(e.effects.fear>0 ? .75:1)+Math.random()*2});});
  return units.sort((a,b)=>b.spd-a.spd);
}
function startBattle(enemyIds,isBoss=false,eventId=null,guardianFloor=null,roaming=false,livingEncounter=null,questTrial=null,explorationTrial=null,challenge=null) {
  if(battle||!state)return;
  armCombatKeyboardGuard();
  const d=difficulty();
  const eliteIndex=roaming&&!isBoss&&!eventId&&state.floor>0&&Math.random()<eliteChance()?Math.floor(Math.random()*enemyIds.length):-1;
  battle={
    challenge,expeditionStart:expeditionResources(),isBoss,eventId,guardianFloor,livingEncounter,questTrial,explorationTrial,roaming,round:1,turnPrepared:false,token:0,
    enemies:enemyIds.map((id,i)=>makeEnemy(id,i,false,i===eliteIndex||challenge?.modifier==='elite'&&i===0,challenge?.floor??state.floor)),
    turnQueue:[],defending:new Set(),wards:{},heroEffects:Object.fromEntries(state.party.map(h=>[h.id,{}])),protectors:{},heroCounters:{},selectedSkill:null,selectedItem:null,relicUses:{},seenSpecies:new Set(),mode:'main',history:[],historyOpen:false,autoFight:false,autoStyle:'tactical',autoGeneration:0,autoPending:null,autoPause:'',opener:roaming&&!isBoss&&!eventId?battleOpener():'normal'

  };
  for(const h of state.party)if(h.hp>0){const ward=perk41(h,'openingWard');if(ward)battle.wards[h.id]=ward+1;if(perk41(h,'openingGuard'))battle.defending.add(h.id);}
  if(challenge?.modifier==="warded")for(const e of battle.enemies)e.magicWard=true;
  // A guardian begins in its defensive stance, and trained deeper roaming
  // protectors enter ready to intercept an attack on their rear support.
  for(const e of battle.enemies)if(e.boss){if(e.novaMagic===false)e.guarding=true;else e.magicWard=true;}
  if(roaming&&!isBoss&&state.floor>=2){
    const support=battle.enemies.find(e=>e.row==='back'&&['cultist','necromancer','tide_witch','rift_scribe'].includes(e.id));
    const protector=battle.enemies.find(e=>TACTICS[e.id]?.protector);
    if(support&&protector){protector.guarding=true;protector.protecting=support.uid;battleMessage(protector.name+' stands ready to intercept attacks on '+support.name+'.');}
  }
  battle.enemies.forEach(e=>recordSighting(e.id));
  if(challenge)battleMessage(challenge.name+" · "+challenge.detail);
  state.stepsSinceBattle=0;
  const assistance=questBossAssistance();
  battle.turnQueue=buildTurnQueue();
  if(battle.opener!=='normal')battle.turnQueue=battle.turnQueue.filter(u=>u.side===(battle.opener==='ambush'?'enemy':'hero'));
  // A walking encounter can begin before the next animation frame. Draw the
  // actual arrival square now, so no unfinished movement resumes after combat.
  settleDungeonCamera();renderDungeon(0,canvas,true);
  document.getElementById('battle-overlay').classList.remove('hidden');
  updateContextPrompt(); // Remove exploration prompts before displaying combat controls.
  battleMessage(isBoss?MONSTERS[enemyIds[0]].name+' challenges the party! Prepare for a prolonged battle.':livingEncounter?livingEncounter.title+' — combat begins!':eventId?'The challenge awakens its guardians!':battle.opener==='ambush'?'Ambush! Enemies act first.':battle.opener==='surprise'?'Surprise! The party acts first.':'Monsters approach the party!');
  if(eliteIndex>=0)battleMessage(battle.enemies[eliteIndex].name+' leads the formation — greater health, strength and resistance.');
  if(assistance)battleMessage(assistance);
  playSfx(isBoss?'guardian':'encounter');processTurn();
  const intro=document.getElementById('guardian-intro');intro.classList.add('hidden');intro.classList.toggle('crypt-intro',isBoss);
  const stage=document.getElementById('enemy-stage');stage.setAttribute('data-guardian',isBoss?'true':'false');stage.style.setProperty('--guardian-color',MONSTERS[enemyIds[0]]?.color||'#a78bfa');if(!reducedMotion()){stage.classList.add('crypt-battle-entry');const ref=battle;setTimeout(()=>{if(battle===ref)stage.classList.remove('crypt-battle-entry');},410);}else stage.classList.remove('crypt-battle-entry');
  if(isBoss){const ref=battle;intro.textContent=MONSTERS[enemyIds[0]].name+' — '+(BOSS_INTRO[enemyIds[0]]||'A guardian rises to challenge the party.');intro.classList.remove('hidden');battleMessage(intro.textContent);setTimeout(()=>{if(battle===ref)intro.classList.add('hidden');},Math.max(10000,intro.textContent.length*100));}
}
function battleMessage(message) {
  if(!battle)return;
  battle.history.push(message);
  battle.history=battle.history.slice(-40);
  renderCombatHistory();
  document.getElementById('battle-log').textContent=message;
}
function scheduleBattle(fn,ms=360) {
  const ref=battle,token=ref?.token;
  setTimeout(()=>{if(battle===ref&&battle?.token===token)fn();},combatPacing==='fast'?Math.round(ms*.42):ms);
}
// Auto-fight belongs to this encounter only. It delegates to the ordinary action
// executor, never changes combat timing rules, consumes no inventory, and can be
// stopped even while an enemy or an animation is resolving.
function autoFightSnapshot(){
 return {round:battle.round,hp:Object.fromEntries(state.party.map(h=>[h.id,h.hp/getHeroStats(h).maxHp])),charging:new Set(visibleEnemies().filter(e=>e.charging).map(e=>e.uid)),yielding:new Set(visibleEnemies().filter(e=>e.yielding).map(e=>e.uid))};
}
function autoFightAllowed(b=battle){return !!b&&campaignId(state)!=='iron'&&!b.isBoss&&b.guardianFloor==null&&!b.eventId&&!b.livingEncounter&&!b.questTrial&&!b.explorationTrial&&!b.challenge&&!b.enemies.some(e=>e.boss);}
function renderAutoFight(){
 const el=document.getElementById('auto-fight-toggle'),select=document.getElementById('auto-fight-style'),status=document.getElementById('auto-fight-status');
 if(!battle||!el)return;
 const available=autoFightAllowed(),active=available&&!!battle.autoFight;
 el.disabled=!available;el.textContent=!available?'Manual encounter':active?'Stop Auto [F]':'Auto-Fight [F]';el.setAttribute('aria-pressed',String(active));el.classList.toggle('gold-btn',active);el.classList.toggle('nav-btn',!active);
 if(select){select.value=battle.autoStyle||'tactical';select.disabled=active||!available;}
 if(status)status.textContent=!available?'Auto-fight unavailable for this encounter':active?(battle.autoStyle==='basic'?'Basic attacks · no MP or items':'Tactical · skills and MP, no items'):(battle.autoPause||'No items used automatically');
}
function setAutoFightStyle(value){
 if(autoFightAllowed()&&!battle.autoFight&&['basic','tactical'].includes(value))battle.autoStyle=value;
}
function stopAutoFight(reason=''){
 if(!battle)return false;
 battle.autoFight=false;battle.autoGeneration=(battle.autoGeneration||0)+1;battle.autoPending=null;battle.autoPause=reason;
 renderAutoFight();
 if(currentHero()&&battle.mode==='main')renderHeroCommands(currentHero());
 if(reason)battleMessage('Auto-fight paused: '+reason);
 return true;
}
function toggleAutoFight(){
 if(!autoFightAllowed())return false;
 if(battle.autoFight)return stopAutoFight();
 if(currentHero()&&!['main','enemy','resolving'].includes(battle.mode))cancelBattleChoice();
 battle.autoFight=true;battle.autoStyle=battle.autoStyle||'tactical';battle.autoGeneration=(battle.autoGeneration||0)+1;battle.autoPause='';battle.autoBaseline=autoFightSnapshot();
 renderAutoFight();
 if(currentHero()&&battle.mode==='main')renderHeroCommands(currentHero());
 return true;
}
function autoFightDanger(){
 const old=battle.autoBaseline,now=autoFightSnapshot();
 if(now.round>=old.round+12)return '12 rounds elapsed. Review the battle.';
 for(const h of state.party){
  const prev=old.hp[h.id],next=now.hp[h.id];
  if(prev>0&&next<=0)return h.name+' has fallen.';
  if(prev>.30&&next<=.30)return h.name+' is below 30% HP.';
 }
 for(const e of visibleEnemies()){
  if(e.charging&&!old.charging.has(e.uid))return e.name+' is charging a special attack.';
  if(e.yielding&&!old.yielding.has(e.uid))return e.name+' offers surrender.';
 }
 // Record the last observed state so a healed hero can trigger a new warning.
 battle.autoBaseline={...now,round:old.round};
 return '';
}
// Estimate the normal attack formula without random rolls. This is selection
// logic only; the actual attack, mitigation, combo and costs are authoritative.
function autoDamageEstimate(hero,sk,enemy){
 const st=getHeroStats(hero),magic=sk?.stat==='mag',base=magic?st.mag:st.atk,defense=magic?enemy.res:enemy.def;
 const type=damageType(hero,sk),power=sk?sk.power*1.12*(sk.target==='all_enemies'?.82:1):1.23;
 const row=magic||rangedAttack(hero,sk)?1:hero.row==='front'?1.13:.84;
 const rear=!magic&&enemy.row==='back'&&visibleEnemies().some(e=>e.row==='front')&&!isRangedHero(hero,sk)?.78:1;
 const combo=elementalCombo(enemy,type).mult;
 const effect=battle.heroEffects[hero.id]||{},chance=Math.max(.45,Math.min(.99,(magic?.99:.93)+(st.spd-enemy.spd)*.003-(effect.blind>0?.25:0)));
 return Math.max(2,(base*power-defense*.55)*row*rear*damageMultiplier(enemy,type)*combo*bossExposedMultiplier(enemy)*(enemy.markHits>0?1.2:1)*tacticalGuardFactor(enemy,hero,magic)*(magic&&enemy.magicWard?.60:1)*(sk?.target==='all_enemies'&&formationCover(enemy)?.75:1)*(effect.fear>0?.8:1))*(sk?.hits||1)*chance*(1+.55*Math.min(.75,(st.crit+(sk?.critBonus||0))/100))*attackTalentMultiplier41(hero,sk,enemy);
}
function chooseAutoAction(hero,style){
 const enemies=visibleEnemies(),st=getHeroStats(hero);
 const damageScore=(sk,e)=>{
  const dmg=autoDamageEstimate(hero,sk,e),actual=Math.min(e.hp,dmg,guardianHitLimit(e));
  return actual+(actual>=e.hp?Math.min(25,e.maxHp*.18)+8:0)+(e.charging?Math.min(15,actual*.2):0);
 };
 let best={skill:null,index:enemies[0]?.uid,score:-Infinity};
 const consider=(skill,index,score)=>{if(score>best.score)best={skill,index,score};};
 for(const e of enemies)consider(null,e.uid,damageScore(null,e));
 if(style==='basic')return best;
 for(const id of combatSkills(hero)){
  const sk=heroSkill41(hero,id);if(hero.mp<sk.mp||heroSilenced(hero,sk))continue;
  const cost=sk.mp*(hero.mp<st.maxMp*.35?1.05:.48);
  if(sk.power){
   if(sk.target==='all_enemies')consider(sk,0,enemies.reduce((sum,e)=>sum+damageScore(sk,e),0)-cost);
   else for(const e of enemies){
    const stun=id==='shield_bash'?(e.boss?.2:.55):(e.boss?sk.bossStunChance:sk.stunChance)||0;
    const interrupt=e.charging?(stun+(id==='silencing_word'&&e.novaMagic!==false?.35:0))*22:0;
    consider(sk,e.uid,damageScore(sk,e)+interrupt-cost);
   }
  }else if(sk.heal||sk.reviveAll||sk.cure||sk.guard||sk.ward||sk.advance||sk.manaRestore){
   const amount=healTalent41(hero,(st[sk.stat]||st.mag)*(sk.heal||0));
   const healScore=h=>{
    if(h.hp<=0)return sk.reviveAll?80+amount*.6:0;
    const max=getHeroStats(h).maxHp,ratio=h.hp/max,missing=max-h.hp;
    const heal=Math.min(missing,amount);
    const support=(sk.guard&&!battle.defending.has(h.id)?4:0)+(sk.ward&&!battle.wards[h.id]?3:0)+(sk.manaRestore&&h!==hero?Math.min(sk.manaRestore, getHeroStats(h).maxMp-h.mp)*1.1:0)+(sk.advance&&battle.turnQueue.slice(1).some(u=>u.side==='hero'&&u.id===h.id)?2:0);
    return support+(ratio<.6?heal*(ratio<.3?2.6:1.55):ratio<.82?heal*.6:0)+(sk.cure&&(h.poison||Object.values(battle.heroEffects[h.id]||{}).some(v=>v>0))?14:0);
   };
   if(sk.target==='all_allies')consider(sk,0,state.party.reduce((s,h)=>s+healScore(h),0)-cost);
   else for(let i=0;i<state.party.length;i++)consider(sk,i,healScore(state.party[i])-cost);
  }
 }
 return best;
}
function queueAutoFight(){
 if(!autoFightAllowed())return;
 const ref=battle,generation=ref.autoGeneration,token=ref.token;
 if(ref.autoPending===token)return;
 ref.autoPending=token;
 scheduleBattle(()=>{
  if(battle!==ref||!autoFightAllowed(ref)||!ref.autoFight||ref.autoGeneration!==generation||ref.token!==token)return;
  ref.autoPending=null;
  if(!canHeroChoose('main'))return;
  const danger=autoFightDanger();if(danger){stopAutoFight(danger);return;}
  const hero=currentHero(),action=chooseAutoAction(hero,ref.autoStyle);
  if(!action||action.index===undefined){stopAutoFight('No valid action.');return;}
  ref.selectedSkill=action.skill;
  executeHeroAction(action.index);
 },440);
}
function renderCombatHistory(){
 const panel=document.getElementById('combat-history-panel'),toggle=document.getElementById('combat-history-toggle');
 if(!battle||!panel)return;
 panel.classList.toggle('hidden',!battle.historyOpen);toggle?.setAttribute('aria-expanded',String(!!battle.historyOpen));
 if(battle.historyOpen){
  panel.innerHTML=battle.history.slice().reverse().map(line=>'<p class="py-1 border-b border-white/10">'+escapeSaveText(line)+'</p>').join('');
 }
}
function toggleCombatHistory(){if(!battle)return;battle.historyOpen=!battle.historyOpen;renderCombatHistory();}

function currentHero() {
  const turn=battle?.turnQueue[0];
  return turn?.side==='hero'?state.party.find(h=>h.id===turn.id&&h.hp>0):null;
}
function canHeroChoose(...modes) {
  return !!currentHero() && modes.includes(battle.mode);
}
// Display indices are compact; internal enemy UIDs remain stable for turns and effects.
function visibleEnemies(){return battle?.enemies.filter(e=>e.hp>0)||[];}
// Direct attacks, spells and single-enemy scrolls share the same clickable cards.
function choosingScrollEnemy(){const item=ITEMS[battle?.selectedItem];return battle?.mode==='item_target'&&!!item?.scrollDamage&&item.target==='enemy';}
function renderBattle() {
  if (!battle) return;
  renderAutoFight();renderCombatHistory();
  document.getElementById('ctb-bar').innerHTML = `<span class="text-[10px] text-zinc-400 shrink-0">R${battle.round}</span>`+battle.turnQueue.slice(0,8).map((u,i)=>`
    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap ${u.side==='hero'?'bg-amber-900/60 text-amber-200 border border-amber-400/50':'bg-rose-950/70 text-rose-200 border border-rose-500/40'} ${i===0?'ring-1 ring-amber-300':'opacity-75'}">${escapeSaveText(u.name)}</span>`).join('');
  const visible=visibleEnemies();
  document.getElementById('enemy-stage').setAttribute('data-crowded',visible.length>=3?'true':'false');
  document.getElementById('enemy-stage').innerHTML=visible.map((e,i)=>{
    const pct=Math.max(0,Math.round(e.hp/e.maxHp*100)), targetable=battle.mode==='target_enemy'||choosingScrollEnemy();
    return `<button type="button" id="enemy-${e.uid}" ${targetable?`onclick="selectEnemyTarget(${i})"`:'disabled'} class="flex flex-col items-center gap-1 min-w-0 rounded-lg p-1 transition ${targetable?'cursor-pointer ring-1 ring-amber-300 hover:bg-amber-900/30':'opacity-100'}" aria-label="${targetable?'Target '+(i+1)+': ':''}${e.name}, ${Math.max(0,e.hp)} of ${e.maxHp} health">
      ${getMonsterArtwork(e.id,e.color)}
      <div class="glass-panel rounded px-2 py-1 text-center w-full">
        <div class="font-display text-[11px] font-bold text-amber-100 leading-tight">${targetable?'['+(i+1)+'] ':''}${e.name}</div>
        <div class="text-[10px] text-zinc-300 tabular-nums">${Math.max(0,e.hp)}/${e.maxHp} HP</div>
        <div class="h-1.5 w-full bg-black/70 rounded-full overflow-hidden mt-0.5"><div class="h-full bg-gradient-to-r from-red-600 to-amber-500" style="width:${pct}%"></div></div>
        <div class="text-[9px] text-zinc-400">${e.row==='back'?'Rear':'Front'}${e.summoned?' · Summoned':''}</div>
        ${e.charging?`<div class="text-[10px] font-bold text-rose-300">⚠ ${escapeSaveText(e.nova||'CHARGING')}</div>`:e.stun?'<div class="text-[10px] text-sky-300">STUNNED</div>':''}
        ${e.yielding?'<div class="text-[10px] text-emerald-300 font-bold">SURRENDER OFFERED</div>':''}
        ${e.guarding?'<div class="text-[9px] text-sky-300">GUARDING</div>':''}${e.magicWard?'<div class="text-[9px] text-purple-300">MAGIC WARD</div>':''}
        <div class="flex flex-wrap justify-center gap-1">${statusBadges(e.effects)}${e.markHits>0?'<span class="text-amber-300 text-xs">MARKED ×'+e.markHits+'</span>':''}</div>
        
        ${enemyPlanHTML(e)}
        ${enemyProfile(e)}
      </div></button>`;
  }).join('');
  renderPartyStrip();
}
function processTurn() {
  if(!battle)return;
  if(battle.enemies.every(e=>e.hp<=0)){endBattle(true);return;}
  if(state.party.every(h=>h.hp<=0)){endBattle(false);return;}
  battle.turnQueue=battle.turnQueue.filter(u=>u.side==='hero'?state.party.some(h=>h.id===u.id&&h.hp>0):battle.enemies[u.id]?.hp>0);
  if(!battle.turnQueue.length){battle.round++;battle.turnQueue=buildTurnQueue();battle.turnPrepared=false;}
  const turn=battle.turnQueue[0];
  if(turn.side==='hero') {
    const hero=currentHero();
    battle.mode='main';battle.selectedSkill=null;battle.selectedItem=null;
    if(!battle.turnPrepared){
      battle.turnPrepared=true;battle.defending.delete(hero.id);if(battle.wards[hero.id]>0)battle.wards[hero.id]--;
      for(const targetId in battle.protectors)if(battle.protectors[targetId]===hero.id)delete battle.protectors[targetId];
      battle.heroCounters[hero.id]=false;
      periodicDamage('hero',hero,battle.heroEffects[hero.id]);
      if(hero.hp>1&&gearTrait(hero,'curse')){const loss=Math.min(3,hero.hp-1);hero.hp-=loss;targetEffect('hero',hero,'−'+loss+' CURSE','poison');battleMessage(hero.name+' suffers '+loss+' Thornbound curse damage.');}
      if(hero.hp<=0){renderBattle();battle.mode='resolving';document.getElementById('battle-commands').textContent='';scheduleBattle(advanceTurn);return;}
      if(battle.heroEffects[hero.id].frozen>0){battleMessage(hero.name+' is frozen and loses a turn!');renderBattle();battle.mode='resolving';document.getElementById('battle-commands').textContent='';scheduleBattle(advanceTurn);return;}
      if(hero.poison>0){
        const dmg=Math.max(1,Math.ceil(getHeroStats(hero).maxHp*.07));
        const actual=Math.min(hero.hp,dmg);hero.hp=Math.max(0,hero.hp-dmg);hero.poison--;
        targetEffect('hero',hero,'−'+actual+' POISON','poison');
        battleMessage(`${hero.name} suffers ${dmg} poison damage.`);phoenixRescue(hero);
        if(hero.hp<=0){renderBattle();battle.mode='resolving';document.getElementById('battle-commands').textContent='';scheduleBattle(advanceTurn);return;}
      }
    }
    renderBattle();renderHeroCommands(hero);
  } else {
    // Ignore duplicate calls for an enemy already waiting on its animation.
    if(battle.turnPrepared)return;
    battle.turnPrepared=true;battle.mode='enemy';
    renderBattle();document.getElementById('battle-commands').innerHTML='<div class="text-xs text-zinc-400 italic py-1.5">Enemy turn…</div>';
    scheduleBattle(()=>runEnemyTurn(turn.id),460);
  }
}
function advanceTurn() {
  if(!battle)return;
  const actor=battle.turnQueue[0];if(actor?.side==='hero')decayEffects(battle.heroEffects[actor.id]);else if(actor?.side==='enemy')decayEffects(battle.enemies[actor.id]?.effects||{});
  battle.turnQueue.shift();battle.turnPrepared=false;battle.token++;
  processTurn();
}
function renderHeroCommands(hero) {
  const box=document.getElementById('battle-commands'),icon=CLASS_TEMPLATES[hero.role]?.icon||'⚔️';
  if(battle.autoFight){box.innerHTML='<span class="text-xs text-amber-200">'+escapeSaveText(hero.name)+' · Auto-fight selecting action…</span>';queueAutoFight();return;}
  box.innerHTML=`
    <span class="font-display text-xs text-amber-300 font-bold flex items-center gap-1"><span>${icon}</span><span>${escapeSaveText(hero.name)}</span></span>
    <button onclick="cmdAttack()" title="${DAMAGE_LABELS[damageType(hero,null)]} damage" class="gold-btn px-3 py-2 rounded-lg text-xs font-bold">Attack [A]</button>
    <button onclick="cmdSkills()" class="gold-btn px-3 py-2 rounded-lg text-xs font-bold">Skills [S]</button>
    <button onclick="cmdItems()" class="gold-btn px-3 py-2 rounded-lg text-xs font-bold">Items [I]</button>
    <button onclick="cmdDefend()" class="nav-btn px-3 py-2 rounded-lg text-xs font-bold" title="Halve damage until next turn; recover 3 MP. Fighters, rogues and duelists can counter physical hits.">Defend [D]</button>
    <button onclick="cmdProtect()" class="nav-btn px-3 py-2 rounded-lg text-xs font-bold" title="Guard an ally from the next single-target physical attack">Protect [P]</button>
    ${parleyCost()>0?`<button onclick="offerParley()" class="nav-btn px-3 py-2 rounded-lg text-xs" title="Pay tribute and leave without treasure or experience" ${state.gold<parleyCost()?'disabled':''}>Parley · ${parleyCost()}G</button>`:''}
    ${battle.enemies.some(e=>e.hp>0&&e.yielding)?`<button onclick="acceptSurrender()" class="gold-btn px-3 py-2 rounded-lg text-xs font-bold">Accept surrender [Y]</button>`:''}
    <button onclick="cmdTactics()" class="nav-btn px-2 py-2 rounded-lg text-xs" title="Combat help">Tactics [?]</button>
    <button onclick="cmdFlee()" ${battle.isBoss?'disabled':''} class="nav-btn px-3 py-2 rounded-lg text-xs font-bold">Flee [R]</button>`;
}
function cancelBattleChoice() {
  if(!canHeroChoose('main','skills','items','target_enemy','target_ally','item_target','protect_target','tactics'))return;
  battle.selectedSkill=null;battle.selectedItem=null;battle.mode='main';
  renderBattle();renderHeroCommands(currentHero());
}
function finishHeroTurn() {
  battle.mode='resolving';battle.selectedSkill=null;battle.selectedItem=null;
  document.getElementById('battle-commands').textContent='';renderBattle();
  scheduleBattle(advanceTurn,battle.enemies.every(e=>e.hp<=0)?650:420);
}
function canReturnToGate(){return questCanAct()&&!inQuestTown()&&!atTownReturnPoint();}
function transportToGate(label){
 if(!canReturnToGate())return false;
 const p=townReturnPoint(state.floor);state.x=p.x;state.y=p.y;
 settleDungeonCamera();closeModal();markExplored();updateHUD();playSfx('spell');logJourney(label+' returned the party to the upward stairs on '+FLOORS[state.floor].code+'.');saveGame(false);
 showMessage(label+' — returned to the upward stairs. Press T to enter town.',3600);return true;
}
function fieldItemAvailable(it){return !!it&&(it.type==='consumable'||it.type==='scroll')&&!it.scrollDamage&&!it.flee&&!!(it.healHp||it.healMp||it.revive||it.cure||it.learn||it.returnGate);}
function usableItemOn(item,hero) {
  if(!item||!hero)return false;
  if(item.learn)return !battle&&hero.hp>0&&item.roles.includes(hero.role)&&hero.lv>=item.minLevel&&!hero.skills.includes(item.learn);
  if(item.returnGate)return hero.hp>0&&canReturnToGate();
  if(item.revive)return hero.hp<=0;
  if(hero.hp<=0)return false;
  const st=getHeroStats(hero);
  return !!((item.healHp&&hero.hp<st.maxHp)||(item.healMp&&hero.mp<st.maxMp)||(item.cure&&hero.poison>0));
}
function applyConsumable(item,hero) {
  const st=getHeroStats(hero);
  if(item.revive)hero.hp=Math.max(1,Math.floor(st.maxHp*.5));
  if(item.healHp)hero.hp=Math.min(st.maxHp,hero.hp+Math.floor(item.healHp*(1+perk41(hero,'potions'))));
  if(item.healMp)hero.mp=Math.min(st.maxMp,hero.mp+Math.floor(item.healMp*(1+perk41(hero,'potions'))));
  if(item.cure||item.revive)hero.poison=0;
}
function battleItems() {if(battle?.challenge?.modifier==="attrition")return [];return state.inventory.filter(e=>e.qty>0&&(ITEMS[e.id]?.type==='consumable'||(ITEMS[e.id]?.type==='scroll'&&!ITEMS[e.id].learn&&!ITEMS[e.id].returnGate&&e.id!=='sealed_scroll')));}
function cmdItems() {
  if(!canHeroChoose('main','item_target'))return;
  battle.mode='items';battle.selectedItem=null;
  renderBattle(); // Clear enemy highlights when returning from scroll targeting.
  const cons=battleItems(), box=document.getElementById('battle-commands');
  box.innerHTML=(cons.length?cons.map((entry,i)=>{
    const it=ITEMS[entry.id],enabled=it.flee?!battle.isBoss:it.scrollDamage?visibleEnemies().length>0:state.party.some(h=>usableItemOn(it,h));
    return `<button onclick="useBattleItem('${entry.id}')" ${enabled?'':'disabled'} title="${escapeSaveText(it.desc)}" class="gold-btn px-3 py-2 rounded-lg text-xs font-bold">[${i+1}] ${it.name} ×${entry.qty} ${itemRarityHTML(it)} ${it.type==='scroll'?targetBadge(it)+'<span class="block text-[10px] font-normal mt-1">'+escapeSaveText(it.desc)+'</span>':''}</button>`;
  }).join(''):'<span class="text-xs text-zinc-400">No usable items.</span>')+'<button onclick="cancelBattleChoice()" class="nav-btn px-3 py-2 rounded-lg text-xs">Back [Esc]</button>';
}
function useBattleItem(itemId) {
  if(!canHeroChoose('items'))return;
  const item=ITEMS[itemId];
  if(!item||!battleItems().some(e=>e.id===itemId))return;
  if(item.scrollDamage){
    const alive=visibleEnemies();
    if(!alive.length)return;
    battle.selectedItem=itemId;battle.mode='item_target';
    if(item.target==='enemy'&&alive.length===1){applyBattleItem(0);return;}
    battleMessage(item.target==='all_enemies'?'Confirm casting on all enemies.':'Choose an enemy for '+item.name+' or press its number.');
    document.getElementById('battle-commands').innerHTML=(item.target==='all_enemies'?'<button onclick="applyBattleItem(0)" class="gold-btn rounded p-3">[1] Cast on all enemies</button>':alive.map((e,i)=>'<button onclick="selectEnemyTarget('+i+')" class="gold-btn rounded p-3">['+(i+1)+'] '+escapeSaveText(e.name)+'</button>').join(''))+'<button onclick="cmdItems()" class="nav-btn rounded p-3">Back</button>';
    renderBattle();return;
  }
  if(item.flee){if(battle.isBoss){battleMessage('The guardian seals the exits!');return;}battle.selectedItem=itemId;battle.mode='item_target';battleMessage('Smoke Bomb affects the entire party, not one hero.');document.getElementById('battle-commands').innerHTML='<button onclick="applyBattleItem(0)" class="gold-btn px-3 py-2 rounded">[1] Escape with entire party</button><button onclick="cmdItems()" class="nav-btn px-3 py-2 rounded">Back</button>';return;}
  if(!state.party.some(h=>usableItemOn(item,h))){battleMessage('No valid target for '+item.name+'.');return;}
  battle.selectedItem=itemId;battle.mode='item_target';
  battleMessage('Choose who receives '+item.name+'.');renderPartyStrip();
  document.getElementById('battle-commands').innerHTML=state.party.map((h,i)=>`<button onclick="applyBattleItem(${i})" ${usableItemOn(item,h)?'':'disabled'} class="gold-btn px-3 py-2 rounded-lg text-xs font-bold">[${i+1}] ${escapeSaveText(h.name)} <span class="opacity-70">${itemTargetStatus(h)}</span></button>`).join('')+'<button onclick="cmdItems()" class="nav-btn px-3 py-2 rounded-lg text-xs">Back</button>';
}
function applyBattleItem(index) {
  if(!canHeroChoose('item_target'))return;
  const id=battle.selectedItem,item=ITEMS[id],hero=state.party[index];
  if(item?.scrollDamage){
    const targets=item.target==='all_enemies'?(index===0?visibleEnemies():[]):[visibleEnemies()[index]].filter(Boolean);
    if(!targets.length||!removeItemFromInventory(id))return;
    const hits=[];for(const e of targets){
      const combo=elementalCombo(e,item.element);const total=Math.max(2,Math.floor(Math.max(2,item.scrollDamage-e.res*.55)*(e.markHits>0?1.2:1)*damageMultiplier(e,item.element)*combo.mult*bossExposedMultiplier(e)*(e.magicWard?.6:1)*(e.guarding?.65:1)*(item.target==='all_enemies'&&formationCover(e)?.75:1)));
      if(e.markHits>0)e.markHits--;const outcome=applyEnemyHit(e,total);applyElementalCombo(e,combo);trackHighlight('hit',total,total+' damage','',currentHero().name+' · '+item.name+' → '+e.name);if(item.element==='fire')e.regenBlocked=2;targetEffect('enemy',e,'−'+total,'damage',item.element);hits.push(e.name+' −'+total+(combo.label?' · '+combo.label:'')+outcome.text);
    }
    playSfx(item.element);battleMessage(currentHero().name+' reads '+item.name+': '+hits.join(' · '));finishHeroTurn();return;
  }
  if(item?.flee){if(battle.isBoss||index!==0||!removeItemFromInventory(id))return;escapeBattle('You vanish in a cloud of smoke!');return;}
  if(!usableItemOn(item,hero)||!removeItemFromInventory(id))return;
  const oldHp=hero.hp,oldMp=hero.mp,wasPoisoned=!!hero.poison;
  applyConsumable(item,hero);trackRecovery(hero,oldHp,oldMp,item.name);if(item.revive)battle.heroEffects[hero.id]={};heroRecoveryEffect(hero,oldHp,oldMp,wasPoisoned);playSfx('heal');battleMessage(`Used ${item.name} on ${hero.name}!`);finishHeroTurn();
}
function cmdAttack() {
  if(!canHeroChoose('main'))return;
  battle.selectedSkill=null;
  const alive=battle.enemies.filter(e=>e.hp>0);
  if(alive.length===1){executeHeroAction(alive[0].uid);return;}
  battle.mode='target_enemy';battleMessage('Select an enemy or press its number.');
  document.getElementById('battle-commands').innerHTML='<button onclick="cancelBattleChoice()" class="nav-btn px-3 py-2 rounded-lg text-xs">Cancel [Esc]</button>';
  renderBattle();
}
function heroSkills(hero) {return [...new Set(hero.skills)].filter(id=>SKILLS[id]);}
function combatSkills(hero){return heroSkills(hero).filter(id=>SKILLS[id].target!=='field');}
function skillDetails(sk){
  const targeting={enemy:'One enemy',all_enemies:'All enemies',ally:'One ally',all_allies:'All living allies',field:'Exploration only'}[sk.target]||'Target';
  const stat=sk.stat.toUpperCase();
  const scaling=sk.heal?`Restores about ${sk.heal} × ${stat} HP`:sk.power?`${stat}-based damage${sk.hits>1?' · '+sk.hits+' hits':''}`:'';
  const element=SKILL_TYPES[sk.id]||'arcane';
  const synergy=sk.power?({lightning:' Frozen enemies: Storm Fracture (+20% damage, delays).',frost:' Burning enemies: Thermal Shock (+20% damage, delays).',fire:' Frozen enemies: Thaw (+25% damage).',blunt:' Frozen enemies: Ice Shatter (+35% damage).'}[element]||''):'';
  const typed=sk.power?' '+(DAMAGE_LABELS[element]||'')+' damage.':'';
  const effect=sk.status41||SKILL_STATUS[sk.id];const extra=effect?' '+Math.round(effect[1]*100)+'% chance of '+STATUS_INFO[effect[0]].name.toLowerCase()+' ('+effect[2]+' turns; lower on bosses).':'';
  return `${sk.desc}${typed}${extra} ${sk.reviveAll?(sk.target==='ally'?'One ally, including fallen':'All allies, including fallen'):targeting}.${scaling?' '+scaling+'.':''} ${sk.field==='heal'?' Also usable outside combat.':''}${synergy}`;
}
function cmdSkills(page=0) {
  if(!canHeroChoose('main','skills','target_ally','target_enemy'))return;
  battle.mode='skills';battle.selectedSkill=null;
  renderBattle();
  const hero=currentHero();
  const list=combatSkills(hero);battle.skillPage=Math.max(0,Math.min(Math.floor((list.length-1)/9),page));
  document.getElementById('battle-commands').innerHTML=list.slice(battle.skillPage*9,battle.skillPage*9+9).map((id,i)=>{
    const sk=heroSkill41(hero,id);
    return `<button onclick="pickSkill('${id}')"  ${hero.mp>=sk.mp&&!heroSilenced(hero,sk)?'':'disabled'} title="${escapeSaveText(skillDetails(sk))}" class="gold-btn px-3 py-2 rounded-lg text-xs font-bold text-left max-w-[260px]"><span class="block">[${i+1}] ${sk.name} ${targetBadge(sk)} <span class="text-sky-300">${sk.mp} MP</span> ${heroSilenced(hero,sk)?`<span class="text-purple-200">SILENCED</span>`:''}</span><span class="block text-[10px] leading-tight font-normal opacity-90 mt-1">${escapeSaveText(skillDetails(sk))}</span></button>`;
  }).join('')+(list.length>9?`<button onclick="cmdSkills(${battle.skillPage-1})" ${battle.skillPage===0?'disabled':''} class="nav-btn px-2 py-1 rounded text-xs">Previous</button><button onclick="cmdSkills(${battle.skillPage+1})" ${(battle.skillPage+1)*9>=list.length?'disabled':''} class="nav-btn px-2 py-1 rounded text-xs">Next</button>`:'')+'<button onclick="cancelBattleChoice()" class="nav-btn px-3 py-2 rounded-lg text-xs">Back [Esc]</button>';
}
function pickSkill(id) {
  const hero=currentHero(),sk=heroSkill41(hero,id);
  if(!canHeroChoose('skills')||!sk||!combatSkills(hero).includes(id)||hero.mp<sk.mp||heroSilenced(hero,sk))return;
  battle.selectedSkill=sk;
  if(sk.target==='all_enemies'||sk.target==='all_allies'){executeHeroAction(0);return;}
  if(sk.target==='ally') {
    battle.mode='target_ally';renderPartyStrip();
    document.getElementById('battle-commands').innerHTML=state.party.map((h,i)=>`<button onclick="executeHeroAction(${i})"  ${h.hp>0||sk.reviveAll?'':'disabled'} class="gold-btn px-3 py-2 rounded-lg text-xs font-bold">[${i+1}] ${escapeSaveText(h.name)} <span class="opacity-70">${h.hp}/${getHeroStats(h).maxHp} HP</span></button>`).join('')+'<button onclick="cmdSkills()" class="nav-btn px-3 py-2 rounded-lg text-xs">Back</button>';
  } else {
    const alive=battle.enemies.filter(e=>e.hp>0);
    if(alive.length===1){executeHeroAction(alive[0].uid);return;}
    battle.mode='target_enemy';battleMessage(`Choose a target for ${sk.name}.`);
    document.getElementById('battle-commands').innerHTML='<button onclick="cmdSkills()" class="nav-btn px-3 py-2 rounded-lg text-xs">Back [Esc]</button>';renderBattle();
  }
}
function selectEnemyTarget(idx){
  if(canHeroChoose('item_target')&&choosingScrollEnemy()){applyBattleItem(idx);return;}
  if(!canHeroChoose('target_enemy'))return;
  const target=visibleEnemies()[idx];
  if(target)executeHeroAction(target.uid);
}
function executeHeroAction(index) {
  if(!canHeroChoose('main','skills','target_enemy','target_ally'))return;
  const hero=currentHero(),st=getHeroStats(hero),sk=battle.selectedSkill;
  if(sk&&(hero.mp<sk.mp||heroSilenced(hero,sk)))return;
  if(!sk||sk.power){
    const targets=sk?.target==='all_enemies'?battle.enemies.filter(e=>e.hp>0):[battle.enemies[index]].filter(e=>e?.hp>0);
    if(!targets.length)return;
    if(sk)hero.mp-=sk.mp;
    let dealt=0,killed=false;const hitTexts=[];
    const type=damageType(hero,sk),magical=sk?.stat==='mag';
    const heroEffects=battle.heroEffects[hero.id];
    targets.forEach(original=>{
      let e=original;
      if(!magical&&targets.length===1){
        const protector=battle.enemies.find(p=>p.hp>0&&p.guarding&&p.protecting===e.uid);
        if(protector){e=protector;protector.protecting=null;hitTexts.push(protector.name+' intercepts');}
      }
      const base=magical?st.mag:st.atk,defense=magical?e.res:e.def;
      const rowFactor=magical||rangedAttack(hero,sk)?1:hero.row==='front'?1.13:.84;
      const rearFactor=!magical&&e.row==='back'&&battle.enemies.some(p=>p.hp>0&&p.row==='front')&&!isRangedHero(hero,sk) ? .78:1;
      let total=0,crit=false,hitCount=0,misses=0;
      const affinity=damageMultiplier(e,type);
      const comboEffect=elementalCombo(e,type),combo=comboEffect.mult,comboLabel=comboEffect.label;
      const marked=e.markHits>0;
      const guardFactor=tacticalGuardFactor(e,hero,magical),wardFactor=magical&&e.magicWard ? .60:1;
      const coverFactor=sk?.target==='all_enemies'&&formationCover(e)?.75:1;
      for(let i=0;i<(sk?.hits||1);i++){
        const chance=Math.max(.45,Math.min(.99,(magical ? .99:.93)+(st.spd-e.spd)*.003-(heroEffects.blind>0 ? .25:0)));
        if(Math.random()>chance){misses++;continue;}
        hitCount++;
        const lucky=Math.random()*100<Math.min(75,st.crit+(sk?.critBonus||0));crit||=lucky;
        const power=sk?sk.power*1.12*(sk.target==='all_enemies'?.82:1):1.23;
        total+=Math.max(2,Math.floor((base*power-defense*.55)*rowFactor*rearFactor*(lucky?1.55:1)*(.94+Math.random()*.12)*affinity*combo*bossExposedMultiplier(e)*(marked?1.2:1)*guardFactor*wardFactor*coverFactor*(heroEffects.fear>0 ? .8:1)*attackTalentMultiplier41(hero,sk,e)));
      }
      if(!hitCount){targetEffect('enemy',e,'MISS','mana');hitTexts.push(e.name+' dodges');return;}
      if(marked)e.markHits--;if(sk?.mark&&e.hp>total)e.markHits=Math.max(e.markHits||0,sk.mark);
      const outcome=applyEnemyHit(e,total);const actual=outcome.actual;dealt+=actual;if(e.hp<=0)killed=true;trackHighlight('hit',total,total+' damage','',hero.name+' · '+(sk?.name||'Attack')+' → '+e.name);
      applyElementalCombo(e,comboEffect);
      if(type==='fire')e.regenBlocked=2;
      if(!magical&&targets.length===1&&e.hp>0&&useRelicTrait(hero,'ignite')){addStatus(e.effects,'burn',2);e.regenBlocked=2;hitTexts.push('Emberfang ignites '+e.name);}
      const chance=sk?.id==='shield_bash'?(e.boss ? .2:.55):e.boss?(sk?.bossStunChance||0):(sk?.stunChance||0);
      if(e.hp>0&&chance&&Math.random()<chance){
        e.stun=Math.max(e.stun,e.boss?1:(sk?.stunTurns||1));e.charging=false;
        if((sk?.sourceSkill41||sk?.id)==='ice_prison')addStatus(e.effects,'frozen',e.boss?1:2);
      }
      const status=sk?.status41||SKILL_STATUS[sk?.id];
      if(e.hp>0&&status&&Math.random()<status[1]*(e.boss ? .45:1)){addStatus(e.effects,status[0],status[2]);if(status[0]==='silence'&&e.novaMagic!==false)e.charging=false;}
      if(e.hp>0&&sk?.delay){const pos=battle.turnQueue.findIndex(u=>u.side==='enemy'&&u.id===e.uid);if(pos>0)battle.turnQueue.push(...battle.turnQueue.splice(pos,1));}
      const affinityLabel=affinity>1?'WEAK':affinity<1?'RESIST':'';
      targetEffect('enemy',e,[crit?'CRIT':'',affinityLabel,comboLabel,'−'+total].filter(Boolean).join(' '),crit||affinity>1?'critical':'damage',type);
      hitTexts.push(e.name+' −'+total+(affinityLabel?' ('+affinityLabel+')':'')+(comboLabel?' · '+comboLabel:'')+(marked?' · mark exploited':'')+(sk?.mark&&e.hp>0?' · marked':'')+(e.stun?' · stun':'')+(misses?' · '+misses+' miss':'')+outcome.text);
      if(e.hp>0&&!magical&&e.guarding&&!e.counterUsed&&(e.id==='iron_revenant'||e.id==='vault_colossus')){
        e.counterUsed=true;const ret=enemyDamage(e,hero,false,.55);hitTexts.push(e.name+' counters −'+ret);
      }
    });
    const oldHp=hero.hp,oldMp=hero.mp;
    if(hero.hp>0&&killed){hero.hp=Math.min(st.maxHp,hero.hp+perk41(hero,'killHp'));hero.mp=Math.min(st.maxMp,hero.mp+perk41(hero,'killMp'));}
    if(hero.hp>0&&magical&&sk&&dealt>0&&useRelicTrait(hero,'scribe')){hero.mp=Math.min(st.maxMp,hero.mp+4);hitTexts.push('Grimoire refunds '+(hero.mp-oldMp)+' MP');}
    if(hero.hp>0&&!magical&&targets.length===1&&dealt>0&&useRelicTrait(hero,'dawn')){hero.hp=Math.min(st.maxHp,hero.hp+Math.max(1,Math.floor(dealt*.15)));hitTexts.push('Dawnkeeper restores vitality');}
    if(hero.hp>0&&sk?.lifesteal)hero.hp=Math.min(st.maxHp,hero.hp+Math.floor(dealt*sk.lifesteal));
    if(hero.hp>0&&sk?.selfHeal)hero.hp=Math.min(st.maxHp,hero.hp+sk.selfHeal);
    heroRecoveryEffect(hero,oldHp,oldMp);
    playSfx(magical?type:'hit');triggerShake();battleMessage(`${hero.name} ${sk?'uses '+sk.name:'attacks'}: ${hitTexts.join(' · ')}`);
  } else {
    const targets=sk.target==='all_allies'?state.party:[state.party[index]].filter(Boolean);
    if(!targets.some(h=>h.hp>0||sk.reviveAll))return;
    hero.mp-=sk.mp;
    let total=0;const amount=healTalent41(hero,(st[sk.stat]||st.mag)*(sk.heal||0));
    targets.forEach(h=>{
      if(h.hp<=0&&!sk.reviveAll)return;
      const old=h.hp,wasPoisoned=!!h.poison;h.hp=Math.min(getHeroStats(h).maxHp,h.hp+amount);total+=h.hp-old;trackRecovery(h,old,h.mp,sk.name+' by '+hero.name);
      if(sk.reviveAll||sk.cure){h.poison=0;for(const key of Object.keys(battle.heroEffects[h.id]))battle.heroEffects[h.id][key]=0;}
      if(sk.id==='holy_aegis'||sk.guard)battle.defending.add(h.id);
      if(sk.ward)battle.wards[h.id]=sk.ward+1;
      if(sk.manaRestore){const prev=h.mp;h.mp=Math.min(getHeroStats(h).maxMp,h.mp+sk.manaRestore);trackRecovery(h,old,prev,sk.name);if(h.mp>prev)targetEffect('hero',h,'+'+(h.mp-prev)+' MP','mana');}
      heroRecoveryEffect(h,old,h.mp,wasPoisoned);
    });
    if(sk.advance){const q=battle.turnQueue.slice(1);battle.turnQueue=[battle.turnQueue[0],...q.filter(u=>u.side==='hero'),...q.filter(u=>u.side==='enemy')];}
    playSfx('heal');
    battleMessage(`${hero.name} casts ${sk.name}${sk.heal?' • '+total+' HP restored':''}${sk.guard||sk.id==='holy_aegis'?' · Guarded':''}${sk.ward?' · Magic ward active':''}${sk.advance?' · Allies advanced':''}${sk.manaRestore?' · Mana restored':''}!`);
  }
  finishHeroTurn();
}
function cmdTactics(){
  if(!canHeroChoose('main'))return;
  battle.mode='tactics';
  document.getElementById('battle-commands').innerHTML=`<div class="text-left text-xs text-zinc-200 w-full p-1"><b class="text-amber-200">Tactics</b><p>Weaknesses amplify damage by 35%; resistances reduce it by 30%. Rear enemies protected by front enemies resist frontal physical strikes; rogues, duelists and ranged attacks bypass this. Marks boost the next damaging actions by 20%; a tempo technique can advance unacted allies without creating extra turns. On Level 3 and below, rear enemies also take 25% less area damage while a front-line defender lives. Defend or Protect to reduce damage. Enemy intentions update after each action. Guardian phase seals absorb overflow at 70% and 35% HP, then immediately break: reinforcement and charged attacks, then 35% stronger but exposed attacks. Seals never block the following attack. Frost on burning targets causes Thermal Shock (+20%, delays); lightning on frozen targets causes Storm Fracture (+20%, delays). The prior effect is consumed. Blunt and fire retain their ice combinations.</p><p class="mt-1"><b>Auto-fight [F]:</b> Ordinary encounters only. Guardians, bosses and authored special encounters require manual commands. Basic uses normal attacks; Tactical chooses affordable attacks, healing and cures. Neither uses consumables. Stops at the next hero turn for newly critical HP (30% or below), fallen heroes, charged attacks, surrender offers or after 12 rounds. Stop any time with F or Escape; an action already underway resolves normally.</p><p class="mt-1">${Object.values(STATUS_INFO).map(st=>'<b class="'+st.color+'">'+st.name+'</b>: '+escapeSaveText(st.desc)).join(' · ')}</p></div><button onclick="cancelBattleChoice()" class="nav-btn px-3 py-2 rounded-lg text-xs">Back [Esc]</button>`;
}
function cmdProtect(){
  if(!canHeroChoose('main'))return;
  const actor=currentHero();battle.mode='protect_target';renderPartyStrip();
  document.getElementById('battle-commands').innerHTML=state.party.map((h,i)=>`<button onclick="protectAlly(${i})" ${h.hp>0&&h.id!==actor.id?'':'disabled'} class="gold-btn px-3 py-2 rounded-lg text-xs">[${i+1}] Protect ${escapeSaveText(h.name)}</button>`).join('')+'<button onclick="cancelBattleChoice()" class="nav-btn px-3 py-2 rounded-lg text-xs">Back [Esc]</button>';
}
function protectAlly(index){
  if(!canHeroChoose('protect_target'))return;
  const actor=currentHero(),target=state.party[index];if(!target||target.hp<=0||target.id===actor.id)return;
  battle.protectors[target.id]=actor.id;battle.defending.add(actor.id);
  battleMessage(actor.name+' protects '+target.name+' until the next physical hit or turn.');
  finishHeroTurn();
}
function acceptSurrender(){
  if(!canHeroChoose('main'))return;
  const yielding=battle.enemies.filter(e=>e.hp>0&&e.yielding);
  if(!yielding.length)return;
  yielding.forEach(e=>{e.hp=0;e.resolution='surrendered';});
  battleMessage('The party accepts surrender: '+yielding.map(e=>e.name).join(', ')+'.');
  // No extra action tax to honor a surrender. Continue the current hero turn.
  battle.turnPrepared=true;renderBattle();processTurn();
}
function cmdDefend() {
  if(!canHeroChoose('main'))return;
  const hero=currentHero(),st=getHeroStats(hero),old=hero.mp;
  hero.mp=Math.min(st.maxMp,hero.mp+3+(useRelicTrait(hero,'reserve')?4:0));battle.defending.add(hero.id);
  heroRecoveryEffect(hero,hero.hp,old);
  battleMessage(`${hero.name} guards and recovers ${hero.mp-old} MP.`);finishHeroTurn();
}
function enemyDamage(enemy,target,magical,power=1) {
  const st=getHeroStats(target);
  const guard=battle.defending.has(target.id) ? .5 : 1;
  const ward=magical&&battle.wards[target.id]>0 ? .5 : 1;
  const raw=(magical?enemy.mag:enemy.atk)*1.06*power;
  const wardOfIlyra=(battle.ilyraGuard?.delete(target.id) ? .75 : 1);
  const mitigationFloor=enemy.boss?.24:(state.floor>=2?.18:0);
  const phasePower=bossStage(enemy)===3?1.35:1;
  const grounded=magical&&useRelicTrait(target,'grounded')?.65:1;
  const damage=Math.max(1,Math.floor(Math.max(raw*mitigationFloor,raw-(magical?st.res:st.def)*.60)*guard*ward*wardOfIlyra*phasePower*grounded*defenseTalentMultiplier41(target,magical)));
  const actual=Math.min(target.hp,damage);target.hp=Math.max(0,target.hp-damage);
  targetEffect('hero',target,'−'+actual,'damage',magical?(TACTICS[enemy.id]?.damage||'arcane'):null);
  phoenixRescue(target);
  if(actual>0&&enemy.hp>0&&target.hp>0&&useRelicTrait(target,'reflect')){const reflected=Math.min(20,Math.max(1,Math.floor(actual*.25)));applyEnemyHit(enemy,reflected);targetEffect('enemy',enemy,'ECHO −'+reflected,'critical');battleMessage(target.name+' reflects '+reflected+' damage with Shield of Echoes.');}
  return actual;
}
function chooseEnemyTarget(enemy,living,magical){return enemyTacticalTarget(enemy,living,magical);}
function applyEnemyStatus(enemy,target,kind,chance,turns){
  if(target.hp<=0)return false;
  const resist=Math.min(.45,getHeroStats(target).res/200);
  if(Math.random()>=chance*(1-resist))return false;
  addStatus(battle.heroEffects[target.id],kind,turns);return true;
}
function enemyStrike(enemy,intended,magical,power=1){
  let target=intended,redirect='';
  // Only single-target physical attacks can be intercepted.
  const protector=!magical&&state.party.find(h=>h.hp>0&&battle.protectors[intended.id]===h.id);
  if(protector){target=protector;delete battle.protectors[intended.id];redirect=protector.name+' intercepts for '+intended.name+'! ';}
  const st=getHeroStats(target),blind=enemy.effects?.blind>0 ? .22:0;
  if(Math.random()<Math.min(.70,st.eva/100+blind)){battleMessage(redirect+target.name+' evades '+enemy.name+'!');return;}
  const damage=enemyDamage(enemy,target,magical,power*(enemy.effects?.fear>0 ? .8:1));
  const notes=[];
  if(enemy.id==='slime'&&target.hp>0&&Math.random()<.35){target.poison=3;notes.push('Poisoned');}
  const afflict={mimic:['bleed',.45,2],assassin:['bleed',.65,2],gloom_stalker:['blind',.55,2],necromancer:['silence',.55,2],hollow_drake:['burn',.6,2],cultist:['burn',.35,2],wraith:['fear',.35,2]}[enemy.id];
  if(afflict&&applyEnemyStatus(enemy,target,...afflict))notes.push(STATUS_INFO[afflict[0]].name);
  // Defending martial heroes can counter one physical strike per own turn.
  if(!magical&&target.hp>0&&['Fighter','Rogue','Duelist'].includes(target.role)&&battle.defending.has(target.id)&&!battle.heroCounters[target.id]){
    battle.heroCounters[target.id]=true;
    const counter=Math.max(2,Math.floor((st.atk*.65-enemy.def*.3)*damageMultiplier(enemy,damageType(target,null))));
    applyEnemyHit(enemy,counter);targetEffect('enemy',enemy,'COUNTER −'+counter,'critical');notes.push(target.name+' counters for '+counter);
  }
  playSfx('hit');triggerShake();
  battleMessage(redirect+enemy.name+' hits '+target.name+' for '+damage+(notes.length?' · '+notes.join(' · '):'')+'!');
}
function enemySpecial(enemy,living){
  const p=TACTICS[enemy.id]||{};
  enemy.charging=false;enemy.turns++;
  const damages=living.map(h=>{
    const amount=enemyDamage(enemy,h,enemy.novaMagic!==false,(enemy.id==='malakor' ? 1.12:.95)*(enemy.effects.fear>0 ? .8:1));
    if(p.phase==='mirror')applyEnemyStatus(enemy,h,'frozen',.28,1);
    if(p.phase==='burn')applyEnemyStatus(enemy,h,'burn',.72,2);
    if(p.phase==='silence')applyEnemyStatus(enemy,h,'silence',.62,2);
    if(p.phase==='lich')applyEnemyStatus(enemy,h,'fear',.66,2);
    if(p.phase==='tide')applyEnemyStatus(enemy,h,'frozen',.45,1);if(p.phase==='glass')applyEnemyStatus(enemy,h,'blind',.55,2);
    return h.name+' −'+amount;
  });
  playSfx('spell');triggerShake();battleMessage(enemy.name+' unleashes '+enemy.nova+'! '+damages.join(' · '));
}
function runEnemyTurn(idx) {
  if(!battle||battle.mode!=='enemy'||battle.turnQueue[0]?.id!==idx)return;
  const enemy=battle.enemies[idx],living=state.party.filter(h=>h.hp>0);
  if(!enemy||enemy.hp<=0||!living.length){advanceTurn();return;}
  const p=TACTICS[enemy.id]||{};
  periodicDamage('enemy',enemy,enemy.effects);
  if(enemy.hp<=0){renderBattle();scheduleBattle(advanceTurn,260);return;}
  // A stance lasts until this enemy acts again. Plans are recomputed from
  // visible combat conditions; an interrupted charge never hits.
  const plan=enemyPlan(enemy);
  if(!enemy.charging){enemy.guarding=false;enemy.protecting=null;enemy.magicWard=battle.challenge?.modifier==="warded"&&battle.round===1;enemy.counterUsed=false;}
  if(plan.kind==='stun'){if(enemy.stun>0)enemy.stun--;enemy.charging=false;battleMessage(enemy.name+' is stunned and loses its turn!');}
  else if(plan.kind==='cancel'){enemy.charging=false;battleMessage(enemy.name+' cannot cast its charged spell while silenced!');}
  else if(plan.kind==='release'){enemySpecial(enemy,living);}
  else {
    enemy.turns++;
    if(enemy.regenBlocked>0)enemy.regenBlocked--;
    else if(p.regen&&enemy.hp<enemy.maxHp){const amount=Math.min(enemy.maxHp-enemy.hp,Math.ceil(enemy.maxHp*.08));enemy.hp+=amount;targetEffect('enemy',enemy,'+'+amount,'heal');}
    switch(plan.kind){
      case 'phase':resolveGuardianPhase(enemy,plan.stage);break;
      case 'stance':
        if(enemy.novaMagic===false)guardEnemy(enemy);else{enemy.magicWard=true;battleMessage(enemy.name+' raises its magic ward!');}
        break;
      case 'charge':prepareGuardianCharge(enemy);break;
      case 'elite':enemy.nova='Rallying shockwave';enemy.novaMagic=true;enemy.charging=true;battleMessage(enemy.name+' prepares Rallying shockwave! Guard, stun or silence it before its next turn.');break;
      case 'morale':
        if(enemy.yielding){if(Math.random()<.55){enemy.hp=0;enemy.resolution='fled';battleMessage(enemy.name+' flees while the party hesitates!');}else battleMessage(enemy.name+' pleads for mercy. Accept surrender or continue the fight.');}
        else if(Math.random()<.30){enemy.hp=0;enemy.resolution='fled';battleMessage(enemy.name+' loses its nerve and flees!');}
        else {enemy.yielding=true;battleMessage(enemy.name+' drops its weapon and offers surrender!');}
        break;
      case 'summon':
        if(summonEnemy(plan.summon,enemy)){if(enemy.id==='goblin')battle.goblinCalled=true;else enemy.hasSummoned=true;}
        break;
      case 'heal':{
        const ally=battle.enemies[plan.uid],amount=Math.min(ally.maxHp-ally.hp,Math.floor(enemy.mag*.9));
        ally.hp+=amount;targetEffect('enemy',ally,'+'+amount+' HP','heal');battleMessage(enemy.name+' restores '+amount+' HP to '+ally.name+'!');break;}
      case 'guard':guardEnemy(enemy,battle.enemies[plan.uid]);break;
      case 'strike':{const target=living.find(h=>h.id===plan.hero)||chooseEnemyTarget(enemy,living,plan.magic);if(target)enemyStrike(enemy,target,plan.magic);break;}
    }
  }
  renderBattle();scheduleBattle(advanceTurn,360);
}

function escapeBattle(message) {
  if(battle?.challenge){recordBattleDefeats();finishChallenge("escape");return;}
  recordExpeditionBattle("escape");recordBattleDefeats();
  document.getElementById('battle-overlay').classList.add('hidden');
  if(battle.livingEncounter?.kind==='patrol')state.living.evaded[battle.livingEncounter.key]=state.stats.steps+5;
  battle=null;settleDungeonCamera();state.stepsSinceBattle=0;state.stats.escapes++;
  battleEndGuardUntil=Date.now()+500;showMessage(message);updateHUD();saveGame(false);
}
function parleyCost(){
 if(!battle?.roaming||battle.round!==1||battle.isBoss||battle.eventId||battle.questTrial||battle.explorationTrial||battle.challenge||battle.livingEncounter)return 0;
 const foes=visibleEnemies();if(!foes.length||foes.some(e=>e.id!=='goblin'||e.turns>0||e.elite||e.hp<e.maxHp))return 0;
 return 8+foes.length*5+state.floor*3;
}
function offerParley(){
 const cost=parleyCost();if(!canHeroChoose('main')||!cost||state.gold<cost)return false;
 state.gold-=cost;logJourney('Paid '+cost+'G to negotiate safe passage past goblin scavengers.');escapeBattle('The goblins accept '+cost+'G and let the party pass.');return true;
}
function cmdFlee() {
  if(!canHeroChoose('main')||battle.isBoss)return;
  if(Math.random()<difficulty().flee)escapeBattle('The party escapes!');
  else {battleMessage('Escape failed!');finishHeroTurn();}
}
let battleEndGuardUntil=0;

function openSpellbook(index){
  const candidates=state.party.map((h,i)=>({h,i})).filter(c=>hasSpellbook(c.h));
  if(!candidates.length)return;
  selectedSpellHero=Number.isInteger(index)&&hasSpellbook(state.party[index])?index:(candidates.find(c=>c.h.spellPicks>0&&availableSpells(c.h).length)||candidates[0]).i;
  openPartySection('spells',selectedSpellHero);
}
function spellbookMagic(id){const sk=SKILLS[id];return !!sk&&(sk.stat==='mag'||!!sk.field||!!sk.ward||!!sk.heal);}
function spellbookSpecializations(h){return (PROMOTIONS[h.role]||[]).filter(p=>SKILLS[p.skill]&&(spellcaster(h)||spellbookMagic(p.skill)));}
function spellbookTomes(h){return Object.values(ITEMS).filter(it=>it.learn&&it.roles?.includes(h.role)&&SKILLS[it.learn]);}
function spellbookTreeMagic(h){return treeDefinitions(h).filter(n=>n.type==='skill'&&n.skillId&&spellbookMagic(n.skillId));}
function renderSpellbook(tabBar=''){
 const hero=state.party[selectedSpellHero];
 if(!hero||!hasSpellbook(hero))return `<div class="list-pinned mb-3">${tabBar}</div><p>No spellbooks in the party.</p>`;
 const hTabs=partyHeroTabs('spells',selectedSpellHero,true),seen=new Set();
 function card(id,status,action=''){
  const sk=heroSkill41(hero,id);if(!sk||seen.has(id))return '';seen.add(id);
  const known=hero.skills.includes(id),cast=known&&sk.field&&hero.hp>0&&hero.mp>=sk.mp;
  if(known){status='Known';action=cast?`<button class="nav-btn px-3 py-1.5 rounded text-xs text-sky-200" onclick="chooseFieldSpell(${selectedSpellHero},'${id}')">Cast</button>`:'';}
  return `<article data-spell="${id}" class="spell-catalog-card ${known?'spell-known':'spell-unlearned'} rounded-lg p-3 border"><div class="flex flex-wrap justify-between gap-2 items-start"><div><b class="spell-catalog-name text-sm">${sk.name}</b> <span class="text-xs">${sk.mp} MP</span><div class="mt-1">${targetBadge(sk)}</div></div><div class="flex flex-col items-end gap-1"><span class="spell-catalog-status text-xs font-bold">${escapeSaveText(status)}</span>${action}</div></div><p class="spell-catalog-description text-xs mt-2 leading-relaxed">${escapeSaveText(skillDetails(sk))}</p></article>`;
 }
 function section(title,content){return content?`<section class="rounded-lg p-3 bg-black/40 border border-sky-500/20"><h4 class="font-display font-bold text-base text-sky-200 mb-2">${title}</h4><div class="grid sm:grid-cols-2 gap-2">${content}</div></section>`:'';}
 const tiers=SPELL_TIERS.map(t=>section(t.name+' · Level '+t.level+'+', (t[hero.role]||[]).map(id=>{
  const quest=questSpellUnlocked(id),level=hero.lv>=t.level,eligible=quest&&level&&hero.spellPicks>0;
  const questHint=id==='oathlight'?'Restore the forgotten names':id==='seal_ward'?'Repair the eclipse seal':'Quest required';
  const status=!quest?'Quest locked · '+questHint+(level?'':' · Level '+t.level):!level?'Locked · Level '+t.level:eligible?'Available to learn':'Unlearned · No spell choices';
  return card(id,status,eligible?`<button class="gold-btn px-3 py-1.5 rounded text-xs" onclick="learnSpell(${selectedSpellHero},'${id}')">Learn</button>`:'');
 }).join(''))).join('');
 const tomes=section('Tome spells',spellbookTomes(hero).map(it=>card(it.learn,hero.lv<it.minLevel?'Locked · Level '+it.minLevel+' · '+it.name:qtyItem(it.id)>0?'Unlearned · Tome in Gear & Pack':'Unlearned · Find or buy '+it.name)).join(''));
 const promotions=section('Class specialization abilities',spellbookSpecializations(hero).map(p=>card(p.skill,hero.promo&&hero.promo!==p.name?'Unavailable · Requires '+p.name:hero.lv<3?'Locked · Level 3 · '+p.name:'Class upgrade · '+p.name)).join(''));
 const tree=section('Skill tree magic',spellbookTreeMagic(hero).map(n=>card(n.skillId,'Skill tree · '+skillNodeRequirement(n))).join(''));
 const other=section('Other known spells & techniques',heroSkills(hero).filter(id=>!seen.has(id)).map(id=>card(id,'Known')).join(''));
 return `<div class="flex flex-col gap-3"><div class="list-pinned flex flex-col gap-2">${tabBar}${hTabs}${heroStatSummary(hero)}<div class="text-sm"><b class="text-sky-200">${spellcaster(hero)?(hero.spellPicks||0)+' unspent spell choices':'Class magic & specializations'}</b><p class="text-xs text-zinc-300 mt-1">Bright cards are learned; dimmed cards are unlearned. Each lists its unlock requirement. ${spellcaster(hero)?'Earn one spell choice per level; learn any unlocked tier spell or save choices. ':''}Tomes, skill trees and class upgrades grant their own abilities. Only learned field spells can be cast here.</p></div></div>${tiers}${tomes}${promotions}${tree}${other}</div>`;
}
function learnSpell(index,id){
  const h=state.party[index];
  if(battle||!h||!spellcaster(h)||h.spellPicks<1||!availableSpells(h).includes(id))return false;
  h.spellPicks--;h.skills.push(id);trackLearnedSpell(h,id);logJourney(h.name+' learned '+SKILLS[id].name+'.');
  playSfx('heal');updateHUD();saveGame(false);openSpellbook(index);return true;
}
function chooseFieldSpell(index,id){
  const h=state.party[index],sk=heroSkill41(h,id);
  if(battle||!h||!h.skills.includes(id)||!sk?.field||h.hp<=0||h.mp<sk.mp)return;
  if(sk.field==='reveal'||sk.field==='return_gate'||sk.target==='all_allies'){castFieldSpell(index,id,0);return;}
  const body=document.getElementById('modal-body');
  body.innerHTML=`<div class="flex flex-col gap-2"><h4 class="font-display text-amber-200">${sk.name} · Choose an ally</h4>${state.party.map((a,i)=>`<button onclick="castFieldSpell(${index},'${id}',${i})" ${a.hp<=0&&!sk.reviveAll?'disabled':''} class="nav-btn p-3 rounded text-left text-xs">${escapeSaveText(a.name)} · ${a.hp}/${getHeroStats(a).maxHp} HP${a.poison?' · Poisoned':''}</button>`).join('')}<button onclick="openSpellbook(${index})" class="nav-btn p-2 rounded text-xs">Back</button></div>`;
}
function castFieldSpell(index,id,targetIndex){
  const h=state.party[index],sk=heroSkill41(h,id);
  if(battle||!h||!h.skills.includes(id)||!sk?.field||h.hp<=0||h.mp<sk.mp||!document.getElementById('end-screen').classList.contains('hidden'))return false;
  if(sk.field==='return_gate'){if(!canReturnToGate()){showMessage('Shadow Recall works only away from the town gate in the dungeon.');return false;}h.mp-=sk.mp;return transportToGate(sk.name);}
  if(sk.field==='reveal'){
    if(!document.getElementById('town-screen').classList.contains('hidden')||!document.getElementById('end-screen').classList.contains('hidden')){showMessage('Reveal Secrets works only inside the dungeon.');return false;}
    const f=state.floor,near=[];
    for(let y=Math.max(0,state.y-3);y<=Math.min(MAP_SIZE-1,state.y+3);y++)for(let x=Math.max(0,state.x-3);x<=Math.min(MAP_SIZE-1,state.x+3);x++){
      if(Math.abs(x-state.x)+Math.abs(y-state.y)>3)continue;
      state.explored[f][y][x]=true;
      if(FLOORS[f].grid[y][x]===5&&!state.openedChests[`${f}:${x},${y}`])near.push('treasure at '+x+','+y);
      if(EXPEDITION_EVENTS.some(e=>e.floor===f&&e.x===x&&e.y===y&&!state.events[e.id]))near.push('unusual presence at '+x+','+y);
      if(questAt(f,x,y))near.push('quest evidence at '+x+','+y);
      const feature=explorationAt(f,x,y);if(feature&&explorationActive(feature)){explorationReveal(feature);near.push(feature.title+' at '+x+','+y);}
    }
    h.mp-=sk.mp;closeModal();playSfx('spell');updateHUD();saveGame(false);
    // Mapping alone does not award XP; authored discoveries retain their rewards.
    if(near.length)logJourney('Reveal Secrets: '+near.join(' · '));
    saveGame(false);showMessage(near.length?'Magic reveals '+near.join(' · '):'Magic reveals nearby passages.',3500);
    return true;
  }
  const targets=sk.target==='all_allies'?state.party:[state.party[targetIndex]].filter(Boolean);
  const eligible=targets.filter(a=>(a.hp>0||sk.reviveAll)&&(a.hp<getHeroStats(a).maxHp||(sk.cure&&a.poison)));
  if(!eligible.length){openSpellbook(index);document.getElementById('modal-body').insertAdjacentHTML('afterbegin','<p class="text-xs text-amber-300 mb-2">No ally needs this spell; mana was not spent.</p>');return false;}
  h.mp-=sk.mp;const amount=healTalent41(h,getHeroStats(h)[sk.stat]*sk.heal);
  let restored=0;eligible.forEach(a=>{const before=a.hp;a.hp=Math.min(getHeroStats(a).maxHp,a.hp+amount);restored+=a.hp-before;trackRecovery(a,before,a.mp,sk.name+' by '+h.name);if(sk.cure||sk.reviveAll)a.poison=0;});
  playSfx('heal');updateHUD();saveGame(false);openSpellbook(index);document.getElementById('modal-body').insertAdjacentHTML('afterbegin',`<p class="text-sm text-emerald-300 mb-2">${sk.name}: ${restored} HP restored.</p>`);return true;
}
function openSkillProgress(index) {
  const eligible=state.party.findIndex(h=>h.sp>0);
  selectedTreeHero=Number.isInteger(index)&&state.party[index]?index:Math.max(0,eligible);
  openPartySection('tree',selectedTreeHero);
}
function openHeroProgress(index) {
  if(battle){openModal('party');return;}
  const hero=state.party[index];
  if(hero?.spellPicks>0&&availableSpells(hero).length)openSpellbook(index);
  else if(hero?.lv>=3&&!hero.promo){openPartySection('promotion',index);}
  else if(hero?.sp>0)openSkillProgress(index);
  else {openPartySection('stats',index);}
}
function showLevelUpModal(leveledDetails,extraHTML="") {
  const promotion=leveledDetails.some(d=>d.unlockedPromo);
  const learns=leveledDetails.some(d=>d.spells>0);
  const first=state.party.findIndex(h=>h.id===leveledDetails[0].id);
  const overlay = document.getElementById('modal-overlay');
  const title = document.getElementById('modal-title');
  const body = document.getElementById('modal-body');
  overlay.classList.remove('hidden');
  title.textContent = '★ Level Up! ★';
  body.innerHTML = `<div class="flex flex-col gap-3">
    ${extraHTML}
    ${leveledDetails.map(d => `
      <div class="rounded-lg border border-amber-400/50 bg-black/55 p-3 flex flex-col gap-1.5">
        <div class="flex items-center justify-between">
          <span class="font-display font-bold text-amber-200 text-sm">${d.icon} ${d.name}</span>
          <span class="text-xs font-bold text-emerald-300">Lv.${d.oldLv} → Lv.${d.newLv}</span>
        </div>
        ${state.party.find(h=>h.id===d.id)?heroStatSummary(state.party.find(h=>h.id===d.id)):''}
        <div class="grid grid-cols-3 sm:grid-cols-4 gap-1.5 text-[11px] tabular-nums">
          <div class="text-rose-300">HP <b>+${d.hp}</b></div>
          <div class="text-sky-300">MP <b>+${d.mp}</b></div>
          <div class="text-amber-200">ATK <b>+${d.atk}</b></div>
          <div class="text-amber-100">DEF <b>+${d.def}</b></div>
          <div class="text-sky-200">MAG <b>+${d.mag}</b></div>
          <div class="text-indigo-200">RES <b>+${d.res}</b></div>
          <div class="text-emerald-300">SPD <b>+${d.spd}</b></div>
          <div class="text-yellow-300">SP <b>+${d.sp}</b></div>
        </div>
        ${d.spells?`<div class="text-xs font-bold text-sky-300">+${d.spells} spell choice(s) • Learn new spells in the spellbook.</div>`:''}
        ${d.unlockedPromo?'<div class="text-xs font-bold text-purple-300">✦ Class upgrade unlocked — choose an advanced class.</div>':''}
      </div>
    `).join('')}
    <div class="flex flex-col sm:flex-row gap-2 justify-center mt-1">
      ${learns?`<button onclick="openSpellbook()" class="gold-btn py-2 px-5 rounded-lg font-display font-bold text-xs">Learn Spells</button>`:''}
      ${promotion?`<button onclick="openPartySection('promotion',${state.party.findIndex(h=>h.lv>=3&&!h.promo)})" class="gold-btn py-2 px-5 rounded-lg font-display font-bold text-xs">Choose Class Upgrades</button>`:''}
      <button onclick="openSkillProgress(${first})" class="${promotion?'nav-btn':'gold-btn'} py-2 px-5 rounded-lg font-display font-bold text-xs">Allocate Skill Points</button>
      <button onclick="closeModal()" class="nav-btn py-2 px-4 rounded-lg text-xs">Later</button>
    </div>
  </div>`;
}

// Ordinary encounters fund expeditions, not an unlimited late-game shopping spree.
const ROAMING_GOLD_RATE=[.85,.68,.63,.50,.47,.46,.44,.44];
function enemyGoldPayout(enemy,formationRate,ordinary,floor=state.floor){
 if(enemy.summoned||enemy.resolution==='fled')return 0;
 const rate=ordinary?(ROAMING_GOLD_RATE[floor]||.57)*(enemy.id==='slime'?.8:1):1;
 return Math.max(0,Math.floor(enemy.gold*formationRate*rate*(enemy.resolution==='surrendered'?.5:1)));
}
function endBattle(victory) {
  recordBattleDefeats();if(battle.challenge){finishChallenge(victory?"win":"loss");return;}
  const wasBoss = battle.isBoss, eventId=battle.eventId, guardianFloor=battle.guardianFloor, defeatedName=battle.enemies[0].name;
  battleEndGuardUntil = Date.now() + 650;
  if (victory) {
    const count=battle.enemies.filter(e=>!e.summoned&&e.resolution!=='fled').length;
    const band=FLOOR_BALANCE[state.floor],overleveled=state.party.every(h=>h.lv>band.upper+2);
    const roamingGold=battle.roaming&&!wasBoss?(count>=4?.75:count===3?.85:1)*(overleveled?.70:1):1;
    const gold = battle.enemies.reduce((s,e)=>s+enemyGoldPayout(e,roamingGold,battle.roaming&&!wasBoss),0);
    recordExpeditionBattle("win",gold);state.gold += gold;
    state.stats.wins++;state.stepsSinceBattle=0;creditContract();
    let rewardText='';
    const trial=battle.questTrial;
    const explorationLoot=battle.explorationTrial?finishExplorationTrial(battle.explorationTrial):'';if(explorationLoot)rewardText=' · Trial reward: '+explorationLoot;
    if(trial&&finishQuestEvidence(trial,'trial'))rewardText=' · Quest evidence recovered';
    const contact=battle.livingEncounter;
    if(contact&&!state.living.resolved[contact.key]){
      const loot=contact.kind==='prisoner'?'revive_elixir':contact.floor<2?'mp_potion':'greater_tonic';
      const bonus=20+state.floor*15;
      resolveLiving(contact,contact.kind==='prisoner'?'Keeper freed':'Encounter won',loot,bonus);
      if(contact.kind==='prisoner')livingReputation(2);
      rewardText=' · '+itemNameWithRarity(ITEMS[loot])+' +'+bonus+'G';
    }
    const event=EXPEDITION_EVENTS.find(e=>e.id===eventId&&!state.events[e.id]);
    if(event&&!state.events[event.id]) {
      state.events[event.id]='challenge';state.stats.discoveries++;awardLoot(event.reward);state.gold+=event.rewardGold;
      rewardText=' · '+itemNameWithRarity(ITEMS[event.reward])+' +'+event.rewardGold+'G';logJourney(event.title+' — Challenge completed. Found '+ITEMS[event.reward].name+'.');
    } else if(!trial&&!contact&&!wasBoss&&battle.enemies.some(e=>!e.summoned&&!e.resolution)&&Math.random()<(state.party.every(h=>h.lv>FLOOR_BALANCE[state.floor].upper+2)?.10:.22)) {
      const pool=state.floor===0?['hp_potion','mp_potion','antidote']:state.floor===1?['hp_potion','mp_potion','revive_elixir','lucky_coin']:state.floor>=3?['greater_tonic','mp_potion','greater_mana','revive_elixir','smoke_bomb']:['mp_potion','revive_elixir','smoke_bomb','runed_buckler'];
      const drop=pool[Math.floor(Math.random()*pool.length)];awardLoot(drop);rewardText=' · Loot: '+itemNameWithRarity(ITEMS[drop]);
    }
    if(battle.roaming&&!wasBoss&&!overleveled&&battle.enemies.some(e=>!e.summoned&&!e.resolution)&&Math.random()<.22){const mat=state.floor>0&&Math.random()<.45?'rune_dust':'cinder_herb';addItemToInventory(mat);rewardText+=' · '+itemNameWithRarity(ITEMS[mat]);}
    playSfx('victory');
    const discoveryXP=event?45+state.floor*18:contact?20+state.floor*8:0;
    const partyXp=state.party.map(h=>combatXP(h,battle.enemies)+discoveryXP);
    const leveledDetails=gainExperience(h=>partyXp[state.party.indexOf(h)]);
    const xpRange=Math.min(...partyXp)===Math.max(...partyXp)?String(partyXp[0]):Math.min(...partyXp)+'–'+Math.max(...partyXp);
    logJourney(`Victory on ${FLOORS[state.floor].code}: +${xpRange} XP, +${gold}G${rewardText}`);
    document.getElementById('battle-overlay').classList.add('hidden');
    battle = null;settleDungeonCamera();
    if(wasBoss&&guardianFloor!==null){
      state.defeatedGuardians[guardianFloor]=true;
      if(guardianFloor!==5&&guardianFloor!==7){
        logJourney(defeatedName+' defeated — stairs unlocked.');
        showMessage(defeatedName+' defeated! The stairs are unlocked.',4000);
        updateHUD();saveGame(false);
        if(leveledDetails.length)showLevelUpModal(leveledDetails);
        return;
      }
    }
    if (wasBoss && (guardianFloor===5||guardianFloor===7)) {
      if(guardianFloor===5){state.bossDefeated = true;logJourney('Malakor defeated — Sanctum cleansed!');}else logJourney('Heart of Glass defeated — memories released.');
      showEndScreen(true);
      saveGame(false);updateHUD();
      if(leveledDetails.length)showLevelUpModal(leveledDetails);
      return;
    }
    showMessage(`Victory! +${xpRange} XP, +${gold}G${rewardText}`, 3500);
    saveGame(false);
    updateHUD();
    if (leveledDetails.length > 0) showLevelUpModal(leveledDetails);
  } else {
    document.getElementById('battle-overlay').classList.add('hidden');
    recordExpeditionBattle("loss");battle = null;settleDungeonCamera();
    showEndScreen(false);
  }
}

let endVictory=false;
function resumeVictory(){
 if(!state||battle||!endVictory)return false;
 document.getElementById('end-screen').classList.add('hidden');
 if(state.bossDefeated&&!state.defeatedGuardians[7]&&state.floor===5){state.x=FLOORS[5].exit.x;state.y=FLOORS[5].exit.y;closeModal();interact();}
 updateHUD();saveGame(false);return true;
}
function showEndScreen(win) {
  endVictory=win;
  if(win)rememberCampaignUnlocks();
  const deep=win&&state.defeatedGuardians[7];
  const actions=document.getElementById('victory-actions');actions.classList.toggle('hidden',!win);
  document.getElementById('victory-ngplus').classList.toggle('hidden',campaignId()==='archive');
  document.getElementById('victory-continue').textContent=deep?'Continue exploring':'Continue to the Archive of Lost Names';
  const el = document.getElementById('end-screen');
  document.getElementById('end-title').textContent = win ? (deep?'The Buried Memories Freed!':'Sanctum Cleansed!') : 'Party Fallen';
  document.getElementById('end-desc').textContent = win
    ? (deep?(campaignId()==='archive'?'The Archive of Lost Names finally reveals the forgotten citizens. '+(questOutcome('archive_last_vow')?.story||'The expedition has ended.'):questEpilogue())+(explorationDone('deep_choice')?' The Memory Prism records the forgotten citizens.': ' The glass fragments scatter, their memories free but unrecorded.')+(state.living.resolved['fixed:copper_return']==='Supplies shared'?' The Copper Company carries the surviving records home.':' The party returns alone, bearing the archive’s secrets.')+crownEpilogue():questEpilogue())+storyEpilogue()
    : 'Your party perished in the dark corridors beneath the keep. Gather your courage and descend once more.';
  el.classList.remove('hidden');
}

