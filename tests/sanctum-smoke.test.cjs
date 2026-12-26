const fs=require('fs'),assert=require('assert/strict'),vm=require('vm');
const source=fs.readFileSync(require('path').join(__dirname,'../sanctum/index.html'),'utf8');
const script=[...source.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(x=>x[1]).find(x=>x.trim());
const gradient={addColorStop(){}};
const ctx=new Proxy({}, {get(t,k){if(k==='createLinearGradient'||k==='createRadialGradient')return ()=>gradient;if(k==='measureText')return ()=>({width:50});if(k==='getImageData'||k==='createImageData')return ()=>({data:new Uint8ClampedArray(64*64*4)});return t[k]||(t[k]=()=>{});},set(t,k,v){t[k]=v;return true;}});
function element(id='',classes=''){
  const cs=new Set(classes.split(/\s+/));return {id,style:{},width:320,height:240,offsetWidth:1,textContent:'',innerHTML:'',classList:{add:(...x)=>x.forEach(y=>cs.add(y)),remove:(...x)=>x.forEach(y=>cs.delete(y)),contains:x=>cs.has(x),toggle:(x,force)=>{if(force===undefined)force=!cs.has(x);if(force)cs.add(x);else cs.delete(x);return force;}},getContext:()=>ctx,getBoundingClientRect:()=>({width:400,height:300}),appendChild(){},append(){},remove(){},addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[],setAttribute(){},select(){}};
}
const elements=new Map();for(const m of source.matchAll(/<[^>]+\bid="([^"]+)"[^>]*>/g)){if(!m[1].includes('$'))elements.set(m[1],element(m[1],m[0].match(/\bclass="([^"]*)"/)?.[1]||''))}
const doc={getElementById:id=>elements.get(id)||null,createElement:()=>element(),querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){}};
const local=new Map();const localStorage={getItem:k=>local.get(k)||null,setItem:(k,v)=>local.set(k,v)};let scheduled=[];
const window={addEventListener(){}};
const math=Object.create(Math);math.random=()=>0.4;
const sand={window,document:doc,localStorage,Math:math,console,requestAnimationFrame:()=>0,setTimeout:fn=>{scheduled.push(fn);return scheduled.length},clearTimeout(){}};
vm.createContext(sand);
vm.runInContext(script+'\nwindow.testGame={ get state(){return state},get battle(){return battle},startNewGame,openCharCreate,finishCharCreate,descendFromTown,startBattle,processTurn,cmdAttack,cmdDefend,cmdFlee,runEnemyTurn,renderDungeon,selectEnemyTarget};',sand);
const g=window.testGame;
window.onload();g.openCharCreate();g.finishCharCreate();g.descendFromTown();assert.equal(g.state.party.length,4);assert(local.has('sanctum_mad_overlord_save_v1'));g.renderDungeon(100);
g.startBattle(['slime']);assert(g.battle);assert.equal(g.battle.turnQueue[0].side,'hero');g.cmdDefend();assert.equal(g.battle.mode,'resolving');assert.equal(g.battle.defending.size,1);
g.runEnemyTurn(0);assert(g.battle);g.processTurn();g.cmdAttack();assert(['resolving','target_enemy'].includes(g.battle.mode));g.processTurn();math.random=()=>0;g.cmdFlee();assert.equal(g.battle,null);console.log('PASS: initialization, character creation, town, first dungeon render, battle, defend, enemy turn, attack and flee.');
