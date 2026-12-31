// Browser-local controls and accessibility preferences. Never written to a game save.
const MOVEMENT_DEFAULTS39=Object.freeze({forward:'w',back:'s',left:'a',right:'d',strafeLeft:'q',strafeRight:'e'});
const MOVEMENT_LABELS39={forward:'Step forward',back:'Step backward',left:'Turn left',right:'Turn right',strafeLeft:'Strafe left',strafeRight:'Strafe right'};
const MOVEMENT_ALIASES39={arrowup:'forward',arrowdown:'back',arrowleft:'left',arrowright:'right'};
const MOVEMENT_KEYS39='abcdefghijklmnopqrstuvwxyz'.split('').filter(k=>!'cimtjb'.includes(k));
function normalizeMovement39(raw){
 const base={...MOVEMENT_DEFAULTS39};
 if(!raw||typeof raw!=='object')return base;
 const keys=Object.keys(base),values=keys.map(k=>raw[k]);
 return values.every(k=>MOVEMENT_KEYS39.includes(k))&&new Set(values).size===keys.length?Object.fromEntries(keys.map((k,i)=>[k,values[i]])):base;
}
function movementForKey39(key){return MOVEMENT_ALIASES39[key]||Object.keys(MOVEMENT_DEFAULTS39).find(a=>(presentation.movement||MOVEMENT_DEFAULTS39)[a]===key);}
function movementKey39(action){return (presentation.movement||MOVEMENT_DEFAULTS39)[action].toUpperCase();}
function saveMovement39(action,key){
 if(!Object.hasOwn(MOVEMENT_DEFAULTS39,action)||!MOVEMENT_KEYS39.includes(key))return false;
 const controls=normalizeMovement39(presentation.movement),old=controls[action],other=Object.keys(controls).find(a=>controls[a]===key);
 if(other===action)return true;
 if(other)controls[other]=old; // Swap instead of silently unbinding another action.
 controls[action]=key;setPresentation('movement',controls);refreshMovementSettings39();return true;
}
function resetMovement39(){setPresentation('movement',{...MOVEMENT_DEFAULTS39});refreshMovementSettings39();}
function movementSettingsHTML39(){
 return '<section class="control-settings39"><h4 class="font-display text-amber-200 font-bold">Exploration controls</h4><p class="text-sm text-zinc-300">Choose a letter for each movement action. Choosing an assigned letter swaps the bindings. Arrow keys, Space/Enter, menu shortcuts and combat keys remain unchanged.</p><div class="control-grid39">'+Object.keys(MOVEMENT_DEFAULTS39).map(a=>'<label class="settings-row" for="movement39-'+a+'">'+MOVEMENT_LABELS39[a]+' <select id="movement39-'+a+'" class="nav-btn px-3 py-2 rounded" onchange="saveMovement39(\''+a+'\',this.value)">'+MOVEMENT_KEYS39.map(k=>'<option value="'+k+'" '+(movementKey39(a)===k.toUpperCase()?'selected':'')+'>'+k.toUpperCase()+'</option>').join('')+'</select></label>').join('')+'</div><button class="nav-btn px-3 py-2 rounded" onclick="resetMovement39()">Reset movement keys</button><p id="movement-status39" role="status" class="text-xs text-emerald-200"></p></section>';
}
function refreshMovementSettings39(){
 Object.keys(MOVEMENT_DEFAULTS39).forEach(a=>{const el=document.getElementById('movement39-'+a);if(el)el.value=movementKey39(a).toLowerCase();});
 const status=document.getElementById('movement-status39');if(status)status.textContent='Movement controls saved.';
}
function applyAccessibility39(){
 const root=document.documentElement;
 if(root){root.dataset.textSize=presentation.textSize||'standard';root.classList.toggle('contrast39',!!presentation.contrast);}
 document.querySelectorAll?.('[data-explore-action]').forEach(el=>{
  const a=el.dataset.exploreAction,k=movementKey39(a);el.title=MOVEMENT_LABELS39[a]+' ('+k+')';el.setAttribute('aria-label',MOVEMENT_LABELS39[a]+' ('+k+')');
 });
 const help=document.getElementById('movement-help39');
 if(help)help.textContent=movementKey39('forward')+' / '+movementKey39('back')+' Step · '+movementKey39('left')+' / '+movementKey39('right')+' Turn · '+movementKey39('strafeLeft')+' / '+movementKey39('strafeRight')+' Strafe';
}
let previousModalFocus39=null,modalWasOpen39=false;
// Explicit Tab navigation can activate focused dungeon controls. Merely
// restoring focus after a dialog or clicking a toolbar button must not
// override the dungeon's Space/Enter interaction shortcuts.
let dungeonTabFocus411=false;
function modalFocusable39(){
 const overlay=document.getElementById('modal-overlay');
 return Array.from(overlay?.querySelectorAll?.('button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href], [tabindex="0"]')||[]).filter(el=>el.getClientRects?.().length&&el.tabIndex>=0);
}
function syncModalFocus39(){
 const overlay=document.getElementById('modal-overlay'),open=!!overlay&&!overlay.classList.contains('hidden');
 if(open===modalWasOpen39)return;
 modalWasOpen39=open;
 dungeonTabFocus411=false;
 if(open){
  previousModalFocus39=document.activeElement;
  // Inert background blocks pointer, tab and assistive tech navigation behind dialogs.
  Array.from(document.body?.children||[]).filter(el=>el!==overlay&&!['SCRIPT','STYLE'].includes(el.tagName)).forEach(el=>{el.inert=true;});
  document.getElementById('modal-title')?.focus?.({preventScroll:true});
 }else{
  Array.from(document.body?.children||[]).filter(el=>el!==overlay).forEach(el=>{el.inert=false;});
  if(previousModalFocus39?.isConnected&&previousModalFocus39.getClientRects?.().length)previousModalFocus39.focus?.({preventScroll:true});
  previousModalFocus39=null;
 }
}
function trapModalTab39(e){
 if(e.key!=='Tab'||isModalClosed())return false;
 const a=modalFocusable39();if(!a.length){e.preventDefault?.();return true;}
 const i=a.indexOf(document.activeElement);
 if(i<0||(!e.shiftKey&&i===a.length-1)||(e.shiftKey&&i===0)){e.preventDefault?.();a[e.shiftKey?a.length-1:0].focus();return true;}
 return false;
}
function initAccessibility39(){
 if(typeof MutationObserver==='function'){
  const overlay=document.getElementById('modal-overlay');
  const observer=new MutationObserver(syncModalFocus39);
  observer.observe(overlay,{attributes:true,attributeFilter:['class']});
 }
}
