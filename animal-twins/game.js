// Transposed from the original SymbolSets table.
const deck=[[1, 3, 5, 4, 2], [13, 9, 17, 18, 5], [10, 18, 6, 2, 14], [20, 16, 11, 9, 2], [17, 2, 7, 19, 12], [11, 1, 12, 13, 10], [21, 20, 19, 18, 1], [3, 11, 7, 15, 18], [4, 15, 9, 10, 19], [15, 5, 20, 12, 6], [5, 19, 14, 8, 11], [9, 7, 1, 6, 8], [13, 14, 4, 7, 20], [2, 8, 13, 21, 15], [8, 10, 17, 20, 3], [16, 17, 15, 1, 14], [16, 6, 3, 19, 13], [21, 16, 10, 7, 5], [18, 4, 8, 16, 12], [12, 21, 14, 3, 9], [6, 11, 21, 4, 17]];
const main=document.querySelector('main'), modal=document.querySelector('dialog'), song=new Audio('title.mp3')
song.loop=true
let players=0, scores, timer, locked, muted=false, previous
const person=x=>'<circle cx="'+x+'" cy="7" r="4"/><rect x="'+(x-6)+'" y="13" width="12" height="9" rx="4"/>'
const svg=body=>'<svg aria-hidden="true" viewBox="0 0 26 26">'+body+'</svg>'
function sound(){
 music.innerHTML=svg('<path d="M2 10h5l7-6v18l-7-6H2z"/><path stroke="currentColor" stroke-width="2.4" fill="none" d="'+(muted?'M17 9l8 8m0-8-8 8':'M17 8q5 5 0 10m4-14q8 9 0 18')+'"/>')
 music.title=muted?'Enable title music':'Mute title music'
 if(muted||players)song.pause()
 else song.play().catch(()=>{})
}
music.onclick=()=>{muted=!muted;sound()}
document.addEventListener('pointerdown',()=>{if(!players&&!muted)song.play().catch(()=>{})},{once:true})
for(let side of [0,1])for(let angle of [-76,-48,-20])leaves.innerHTML+=`<div style="transform:scaleX(${side?-1:1});position:fixed;inset:0"><i class="leaf" style="transform:rotate(${angle}deg)"></i></div>`
function home(){
 stop();phase="home";modal.close();players=0;sound()
 const art=[[7,5,13,-12,5,5],[2,76,10,13,66,4],[12,1,45,-18,39,0],[5,80,43,16,74,79],[8,11,70,8,3,79],[4,70,70,-10,39,84]]
 main.innerHTML=`<div class="panel">${art.map(([id,l,t,r,x,y])=>`<img alt="" class="sticker" src="${id}.png" style="left:${l}%;top:${t}%;--r:${r}deg;--x:${x}%;--y:${y}%">`).join('')}
 <h1>Animal <span>Twins</span></h1><div class="menu"><button class="pill primary" onclick="choose(1)">${svg(person(13))}One player</button><button class="pill" onclick="choose(2)">${svg(person(6)+person(20))}Two players</button><button class="help" onclick="help()">How to play</button></div></div>`
}
const modes=[
 ['Classic','Eight turns, no timer. Keep trying until you match.',7],
 ['Timed','Match eight pairs in 45 seconds. Retries allowed.',2],
 ['One shot','One guess per pair. A miss ends the turn.',12],
 ['Streak bonus','Earn +1, +2, then +3 per match until you miss.',8],
 ['Shadow twins','Match silhouettes. Colors return on a match.',4],
 ['Quick draw','Five seconds per pair. Timeouts break streaks.',17]
]
const limit=8
let phase, mode, turn, streak, best, correct, misses, clock, remaining, deadline, record, saved
function stop(){
 clearInterval(clock);clearTimeout(timer);locked=true
}
function help(){
 modal.innerHTML='<h2>How to play</h2><p>Tap the one animal that appears on both cards. Each round has eight pairs. A match earns a point. A miss costs one point and breaks your streak.</p><p>In two-player games, tap your own card. Each player tracks consecutive correct guesses independently. The higher score wins.</p><button class="pill primary" onclick="modal.close()">Got it</button>'
 modal.showModal()
}
function choose(n){
 stop();players=n;phase='choose';sound()
 main.innerHTML=`<div class="sheet"><h2>Choose a round</h2><p>${n===1?'One player · Tap either card':'Two players · Tap your own card'} · 8 turns</p>${modes.map(([name,desc,id],i)=>`<button class="choice" onclick="start(${i})"><img src="${id}.png" alt=""><div>${name}<small>${desc}</small></div></button>`).join('')}<button class="help" onclick="home()">Back</button></div>`
}
function quit(){
 if(phase!=='play')return
 if(!locked&&remaining!=null)remaining=Math.max(0,deadline-performance.now())
 phase='paused';clearInterval(clock);clearTimeout(timer)
 modal.innerHTML='<h2>Round paused</h2><p>Leaving resets the round.</p><button class="pill" onclick="home()">Leave</button><button class="pill primary" onclick="modal.close()">Resume</button>'
 modal.showModal()
}
modal.onclose=()=>{
 if(phase!=='paused')return
 phase='play'
 if(locked)timer=setTimeout(next,450)
 else runClock()
}
function start(i){
 stop();mode=i;phase='play';turn=0;previous=null
 scores=[0,0];streak=[0,0];best=[0,0];correct=[0,0];misses=[0,0]
 remaining=i===1?45000:null
 record='animalTwins.best.'+players+'.'+mode
 saved=0
 try{saved=Number(localStorage.getItem(record))||0}catch{}
 main.innerHTML='<button class="icon" style="left:12px;right:auto" aria-label="Home" onclick="quit()">'+svg('<path d="M1 12L13 1l12 11h-4v12h-6v-8h-4v8H5V12z"/>')+'</button><header></header><section class="arena"></section><footer aria-live="polite">Ready?</footer>'
 document.querySelector('.arena').classList.toggle('shadow',mode===4)
 score();timer=setTimeout(next,650)
}
function score(){
 const time=remaining==null?'':' · '+Math.ceil(remaining/1000)+'s'
 document.querySelector('header').innerHTML=`<small>${modes[mode][0]} · ${turn}/8${time}</small>`+scores.slice(0,players).map((s,p)=>`<span>${players===1?'Score':'P'+(p+1)} ${s} · Streak ${streak[p]}</span>`).join('')
}
// Only active search time counts. A deadline prevents interval drift.
function tick(){
 if(locked||phase!=='play'||remaining==null)return
 const before=Math.ceil(remaining/1000)
 remaining=Math.max(0,deadline-performance.now())
 if(before!==Math.ceil(remaining/1000))score()
 if(remaining===0){
  streak=[0,0];score();reveal('Time’s up!')
 }
}
function runClock(){
 if(remaining==null)return
 deadline=performance.now()+remaining
 clock=setInterval(tick,80);tick()
}
function reveal(text){
 locked=true;clearInterval(clock)
 document.querySelector('footer').textContent=text
 document.querySelector('.arena').querySelectorAll('[data-id="'+previous+'"]').forEach(el=>el.classList.add('hit'))
 timer=setTimeout(next,850)
}
function next(){
 if(turn===limit||(mode===1&&remaining===0)){finish();return}
 turn++
 if(mode===5)remaining=5000
 deal();score();runClock()
}
function finish(){
 stop();phase='results'
 const high=Math.max(...best)
 try{if(high>saved)localStorage.setItem(record,String(high))}catch{}
 const title=players===2?(scores[0]===scores[1]?'It’s a tie!':'Player '+(scores[0]>scores[1]?1:2)+' wins!'):best[0]===8?'Perfect round!':mode===1&&remaining===0?'Time’s up!':'Round complete'
 main.innerHTML=`<div class="sheet"><img alt="" src="${modes[mode][2]}.png" width="75" height="75" style="object-fit:contain"><h2>${title}</h2><p>${modes[mode][0]} · ${correct[0]+correct[1]} of 8 pairs matched</p>${scores.slice(0,players).map((s,p)=>`<p class="result"><strong>${players===2?'P'+(p+1)+' · ':''}${s} ${s===1?'point':'points'}</strong>${correct[p]} correct · ${misses[p]} wrong · Best streak ${best[p]}</p>`).join('')}<p>${high>saved?'New best streak':'Best streak'} for this mode · ${Math.max(high,saved)}</p><button class="pill primary" onclick="start(mode)">Play again</button><button class="pill" onclick="choose(players)">Change mode</button><br><button class="help" onclick="home()">Home</button></div>`
}
const names='Horse Frog Orca Penguin Turtle Dog Elephant Lion Gull Goldfish Turkey Ladybug Bee Spider Snail Dragonfly Fish Dolphin Ram Rabbit Cow'.split(' ')
function shuffle(a){
 a=a.slice()
 for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function deal(){
 // Avoid consecutive rounds with the same answer.
 let a,b,match
 do{[a,b]=shuffle(deck);match=a.find(id=>b.includes(id))}while(match===previous)
 previous=match;locked=false
 const arena=document.querySelector('.arena'),message=document.querySelector('footer')
 message.textContent=players===1?'Find the twins':'P1 and P2 · Tap your own card'
 arena.replaceChildren()
 ;[a,b].forEach((row,side)=>{
 const card=document.createElement('div')
 card.className='card';arena.append(card)
 if(players===2)card.innerHTML='<b style="position:absolute;top:1%;left:0">P'+(side+1)+'</b>'
 shuffle(row).forEach((id,i)=>{
 const btn=document.createElement('button'),[x,y]=[[33,21],[68,23],[50,50],[27,71],[71,72]][i]
 const size=57+Math.random()*38
 btn.className='animal';btn.dataset.id=id
 btn.style.cssText=`left:${x-15}%;top:${y-15}%`
 btn.innerHTML=`<img draggable="false" alt="${names[id-1]}" src="${id}.png" style="width:${size}%;height:${size}%;position:absolute;transform:rotate(${Math.random()*360}deg)">`
 btn.onclick=()=>{
 if(phase!=='play'||locked)return
 tick()
 if(locked)return
 const p=players===1?0:side,ok=id===match
 const label=players===2?'P'+(p+1)+' · ':''
 if(ok){
  correct[p]++;streak[p]++;best[p]=Math.max(best[p],streak[p])
  const gain=mode===3?Math.min(3,streak[p]):1
  scores[p]+=gain;score();reveal(label+'Matched! +'+gain)
 }else{
  misses[p]++;scores[p]--;streak[p]=0;score()
  btn.classList.add('miss')
  if(mode===2){reveal(label+'Miss −1');return}
  message.textContent=label+'Try again −1'
  setTimeout(()=>btn.classList.remove('miss'),500)
 }
 }
 card.append(btn)
 })
 })
}
document.onkeydown=e=>{
 if(modal.open)return
 if(e.key==='Escape'){if(phase==='play')quit();else home()}
 if(phase==='home'&&['1','2'].includes(e.key))choose(+e.key)
}
home()
