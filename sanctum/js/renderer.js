// Sanctum shared classic-script runtime; load in index.html order.
/* ============================================================================
   4. PROCEDURAL TEXTURES & 3D RAYCASTER
   ============================================================================ */
const canvas = document.getElementById('dungeon-canvas');
const ctx = canvas.getContext('2d');
const texSize = 256;
function textureRandom(initial){
 let seed=initial>>>0;return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
}
function makeTexture(drawFn){
 const c=document.createElement('canvas');c.width=c.height=texSize;
 const t=c.getContext('2d');t.scale(4,4);drawFn(t);return c;
}
// Hand-cut limestone: staggered blocks, recessed mortar, chips, veins and mineral stains.
const TEX_STONE=makeTexture(t=>{
 const rand=textureRandom(19431);
 t.fillStyle='#28292b';t.fillRect(0,0,64,64);
 for(let row=0;row<4;row++){
  const y=row*16,off=row%2*16;
  for(let col=-1;col<3;col++){
   const x=col*32+off,shade=70+Math.floor(rand()*24);
   t.save();t.beginPath();t.moveTo(x+.7,y+2);t.lineTo(x+2,y+.7);t.lineTo(x+29.9,y+.6);t.lineTo(x+31.3,y+2.3);t.lineTo(x+31.4,y+13.5);t.lineTo(x+29.7,y+15.3);t.lineTo(x+1.7,y+15.1);t.lineTo(x+.5,y+13.6);t.closePath();t.clip();
   const g=t.createLinearGradient(x,y,x+15,y+16);
   g.addColorStop(0,'rgb('+(shade+18)+','+(shade+17)+','+(shade+12)+')');g.addColorStop(.2,'rgb('+shade+','+(shade+1)+','+(shade-1)+')');g.addColorStop(.85,'rgb('+(shade-12)+','+(shade-10)+','+(shade-9)+')');g.addColorStop(1,'#37383a');
   t.fillStyle=g;t.fillRect(x,y,32,16);
   for(let j=0;j<200;j++){t.fillStyle=rand()<.53?'#080a0b22':'#f1ead91c';t.fillRect(x+rand()*32,y+rand()*16,.14+rand()*.8,.11+rand()*.5);}
   for(let j=0;j<7;j++){let xx=x+rand()*32,yy=y+rand()*16;t.strokeStyle='#c3beb115';t.lineWidth=.16;t.beginPath();t.moveTo(xx,yy);t.lineTo(xx+2+rand()*4,yy+(rand()-.5)*3);t.stroke();}
   if(rand()<.33){let xx=x+5+rand()*22;t.strokeStyle='#24252788';t.lineWidth=.27;t.beginPath();t.moveTo(xx,y+1);t.lineTo(xx-1.2,y+4);t.lineTo(xx+1.3,y+6.7);t.lineTo(xx+.5,y+10);t.stroke();}
   t.restore();
  }
 }
});
const TEX_MOSS=makeTexture(t=>{
 const rand=textureRandom(8082);t.drawImage(TEX_STONE,0,0,64,64);
 for(let i=0;i<680;i++){const x=rand()*64,y=20+rand()*44;if(rand()>(y/64)**1.6)continue;const r=.25+rand()*1.2;t.fillStyle=['#243c27aa','#3c5a35a0','#68804c88','#9aa05b40'][Math.floor(rand()*4)];t.beginPath();t.ellipse(x,y,r,r*.57,rand()*Math.PI,0,Math.PI*2);t.fill();}
});

// High-resolution, recessed oak door, complete with masonry, iron hinges and latch.
function makeDoorTexture(locked){
  // Original high-resolution oak, worn masonry and hand-forged ironwork.
  // Use a private deterministic RNG so rendering cannot affect game rolls.
  const c=document.createElement('canvas');c.width=c.height=512;
  const t=c.getContext('2d');t.scale(8,8);
  let seed=locked?7361:4199;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const rect=(x,y,w,h,color)=>{t.fillStyle=color;t.fillRect(x,y,w,h);};
  const oval=(x,y,rx,ry,color)=>{t.fillStyle=color;t.beginPath();t.ellipse(x,y,rx,ry,0,0,Math.PI*2);t.fill();};
  const line=(x,y,xx,yy,color,width)=>{t.strokeStyle=color;t.lineWidth=width;t.beginPath();t.moveTo(x,y);t.lineTo(xx,yy);t.stroke();};
  t.drawImage(TEX_STONE,0,0,64,64);
  // Large stone jambs and individually shaped arch voussoirs.
  const frame=t.createLinearGradient(0,0,64,0);
  frame.addColorStop(0,'#36363a');frame.addColorStop(.08,'#827b6d');frame.addColorStop(.19,'#b0a392');frame.addColorStop(.5,'#766f65');frame.addColorStop(.83,'#a59b8c');frame.addColorStop(.94,'#67635d');frame.addColorStop(1,'#28292c');
  t.fillStyle=frame;t.fillRect(2,0,60,64);
  t.fillStyle='#171518';t.beginPath();t.moveTo(8,64);t.lineTo(8,23);t.bezierCurveTo(8,9,20,3,32,3);t.bezierCurveTo(44,3,56,9,56,23);t.lineTo(56,64);t.closePath();t.fill();
  for(let j=0;j<9;j++){const ang=Math.PI+j*Math.PI/8;line(32+24*Math.cos(ang),23+20*Math.sin(ang),32+30*Math.cos(ang),23+26*Math.sin(ang),'#3b3734',.65);}
  for(let y=25;y<64;y+=7.8){line(2,y,8,y,'#3b3734',.65);line(56,y,62,y,'#3b3734',.65);line(2,y+.7,8,y+.7,'#aba295',.23);line(56,y+.7,62,y+.7,'#aba295',.23);}
  for(let j=0;j<1600;j++){let x=2+rand()*60,y=rand()*64;rect(x,y,.15+rand()*.3,.10+rand()*.22,rand()<.5?'#201d1a30':'#e0d6c330');}
  t.save();t.beginPath();t.moveTo(10.1,63.4);t.lineTo(10.1,23);t.bezierCurveTo(10.1,11,21,5.1,32,5.1);t.bezierCurveTo(43,5.1,53.9,11,53.9,23);t.lineTo(53.9,63.4);t.closePath();t.clip();
  // Individual planks, uneven grain, knots, scratches and a raised edge.
  for(let i=0;i<7;i++){
    const x=10+i*6.3,g=t.createLinearGradient(x,0,x+6.3,0);
    g.addColorStop(0,'#2c1a10');g.addColorStop(.08,'#76502d');g.addColorStop(.35,i%2?'#a16b39':'#ba834a');g.addColorStop(.72,'#83522b');g.addColorStop(.97,'#402617');g.addColorStop(1,'#24150e');t.fillStyle=g;t.fillRect(x,4,6.3,60);
    for(let j=0;j<27;j++){const gx=x+.4+rand()*5.5,y=4+rand()*56;t.strokeStyle=rand()<.55?'#311c123d':'#f1c98b30';t.lineWidth=.06+rand()*.11;t.beginPath();t.moveTo(gx,y);t.bezierCurveTo(gx+(rand()-.5)*1.2,y+5,gx+(rand()-.5)*1.2,y+9,gx,y+14+rand()*15);t.stroke();}
    if(i%2===0){const kx=x+1.6+rand()*3,ky=13+rand()*42;for(let j=0;j<5;j++){t.strokeStyle='#482a1c55';t.lineWidth=.13;t.beginPath();t.ellipse(kx,ky,.22+j*.31,.5+j*.49,.12,0,Math.PI*2);t.stroke();}oval(kx,ky,.23,.6,'#3a2319');}
    rect(x+.24,7,.12,55,'#edb97e66');
  }
  // Vignette and heavy beveled side rails: stronger separation from masonry.
  const shade=t.createLinearGradient(0,5,0,64);shade.addColorStop(0,'#00000055');shade.addColorStop(.3,'#00000000');shade.addColorStop(.8,'#00000000');shade.addColorStop(1,'#00000070');t.fillStyle=shade;t.fillRect(9,4,46,60);
  for(const x of [10.1,51.1]){rect(x,4,2.8,60,'#372014');rect(x+.25,4,.33,60,'#af7842');rect(x+2.3,4,.25,60,'#21130c');}
  // Forged strap hinges and rivets with irregular tapered pointed ends.
  for(const y of [19,46]){
    const g=t.createLinearGradient(0,y,0,y+4.3);g.addColorStop(0,'#a4a29a');g.addColorStop(.12,'#6c7070');g.addColorStop(.45,'#343a3c');g.addColorStop(.86,'#20262a');g.addColorStop(1,'#101417');
    t.fillStyle=g;t.beginPath();t.moveTo(10.4,y);t.lineTo(44,y);t.lineTo(49.7,y+2.2);t.lineTo(44,y+4.3);t.lineTo(10.4,y+4.3);t.closePath();t.fill();
    line(12,y+.25,43,y+.25,'#a6a5a0',.22);rect(10,y-.75,3.5,5.8,'#242a2d');rect(10.4,y-.4,.45,5.2,'#676b69');
    for(const x of [13.2,21,30.5,39.5,44]){oval(x,y+2.2,.8,.8,'#15191b');oval(x-.12,y+2.08,.57,.57,'#818581');oval(x-.28,y+1.9,.22,.18,'#c2c3b8');}
    for(let k=0;k<44;k++)rect(13+rand()*30,y+.6+rand()*3,.11+rand()*.15,.10,'#a8a49830');
  }
  // One substantial iron lock plate with a ring pull, not two oversized flat icons.
  const plate=t.createLinearGradient(44,29,52,41);plate.addColorStop(0,locked?'#bc965e':'#8b918b');plate.addColorStop(.6,locked?'#75532e':'#414a4c');plate.addColorStop(1,'#392b20');
  t.fillStyle='#221811';t.beginPath();t.moveTo(43,29);t.lineTo(51,29);t.lineTo(52,31);t.lineTo(52,40);t.lineTo(47,43);t.lineTo(42,40);t.lineTo(42,31);t.closePath();t.fill();
  t.fillStyle=plate;t.beginPath();t.moveTo(43.5,29.5);t.lineTo(50.5,29.5);t.lineTo(51.5,31);t.lineTo(51.5,39.7);t.lineTo(47,42.1);t.lineTo(42.5,39.7);t.lineTo(42.5,31);t.closePath();t.fill();
  for(const y of [31,39.5]){oval(43.8,y,.48,.48,'#262323');oval(50.2,y,.48,.48,'#262323');}
  oval(47,33,1.15,1.1,'#252222');t.strokeStyle='#1c1b1c';t.lineWidth=1.5;t.beginPath();t.ellipse(47,35.5,2.2,2.7,0,0,Math.PI*2);t.stroke();
  t.strokeStyle='#c3b396';t.lineWidth=.6;t.beginPath();t.ellipse(46.8,35.25,2.2,2.7,0,0,Math.PI*2);t.stroke();
  if(locked){oval(47,39,1.05,.9,'#171413');rect(46.58,39,.84,1.65,'#171413');}
  t.restore();
  // Stone threshold and dark inner shadow outline ground the door.
  rect(2,62.8,60,1.2,'#383531');line(3,62.8,61,62.8,'#a9a08d',.35);
  return c;
}
const TEX_DOOR=makeDoorTexture(false);
const TEX_LOCKED_DOOR=makeDoorTexture(true);

// v2.8 — deterministic, floor-specific materials. The artwork never reads or
// modifies expedition state, map collision, or the gameplay random stream.
const FLOOR_VISUALS=Object.freeze([
 {name:'Weathered limestone',material:'limestone',base:'#777970',mortar:'#343a36',edge:'#b7b29a',floor:'#484c47',inlay:'#8f967d',light:'245,203,138',motif:'crypt',stoneRows:4,slab:'staggered'},
 {name:'Cinder brick',material:'brick',base:'#86513d',mortar:'#36231d',edge:'#cb9971',floor:'#604137',inlay:'#a96c43',light:'255,156,83',motif:'forge',stoneRows:6,slab:'brick'},
 {name:'Veined moonstone',material:'marble',base:'#899099',mortar:'#444a62',edge:'#d2d2cf',floor:'#5b6272',inlay:'#adbad2',light:'180,213,255',motif:'mirror',stoneRows:3,slab:'diamond'},
 {name:'Riveted iron',material:'iron',base:'#657682',mortar:'#283239',edge:'#a5b1b5',floor:'#495762',inlay:'#b49b64',light:'237,195,119',motif:'vault',stoneRows:2,slab:'plate'},
 {name:'Twilight basalt',material:'basalt',base:'#63516d',mortar:'#2b2336',edge:'#a79ab8',floor:'#493e5c',inlay:'#9582b5',light:'185,150,249',motif:'eclipse',stoneRows:4,slab:'diamond'},
 {name:'Crimson sanctum',material:'gothic',base:'#70515e',mortar:'#2d2029',edge:'#c49b78',floor:'#543e4a',inlay:'#b08c53',light:'255,167,199',motif:'sanctum',stoneRows:3,slab:'inlay'},
 {name:'Waterworn slate',material:'slate',base:'#567d79',mortar:'#263c3d',edge:'#9bb9a9',floor:'#3b6667',inlay:'#8cb6ab',light:'126,230,219',motif:'archive',stoneRows:5,slab:'water'},
 {name:'Prismatic crystal',material:'crystal',base:'#77658d',mortar:'#352a49',edge:'#d7c2ee',floor:'#5f5376',inlay:'#c4a7ef',light:'205,179,255',motif:'firmament',stoneRows:3,slab:'crystal'}
]);
function visualHash(f,x,y,side=0){return (Math.imul(x+13,73856093)^Math.imul(y+19,19349663)^Math.imul(f+1,83492791)^Math.imul(side+1,2654435761))>>>0;}
function textureShade(hex,n){
 const v=parseInt(hex.slice(1),16);return 'rgb('+[v>>16&255,v>>8&255,v&255].map(c=>Math.max(0,Math.min(255,c+n))).join(',')+')';
}
function makeDungeonMaterial(theme,index,kind){
 return makeTexture(t=>{
 const rand=textureRandom(17031+index*3251+kind*1193);
 const rect=(x,y,w,h,c)=>{t.fillStyle=c;t.fillRect(x,y,w,h);};
 const line=(x,y,xx,yy,c,width=.24)=>{t.strokeStyle=c;t.lineWidth=width;t.beginPath();t.moveTo(x,y);t.lineTo(xx,yy);t.stroke();};
 const oval=(x,y,rx,ry,c)=>{t.fillStyle=c;t.beginPath();t.ellipse(x,y,rx,ry,0,0,Math.PI*2);t.fill();};
 const poly=(pts,c,stroke=null,sw=.25)=>{t.beginPath();t.moveTo(...pts[0]);pts.slice(1).forEach(p=>t.lineTo(...p));t.closePath();t.fillStyle=c;t.fill();if(stroke){t.strokeStyle=stroke;t.lineWidth=sw;t.stroke();}};
 const grad=(x,y,xx,yy,stops)=>{const g=t.createLinearGradient(x,y,xx,yy);stops.forEach(([at,c])=>g.addColorStop(at,c));return g;};
 rect(0,0,64,64,theme.mortar);
 // Staggered masonry and material-specific surface tooling.
 const rows=theme.stoneRows,bh=64/rows,bw=theme.material==='brick'?21.333:32,iron=theme.material==='iron';
 for(let row=0;row<rows;row++){
  const y=row*bh,off=iron?0:(row%2)*bw/2;
  for(let col=-1;col<Math.ceil(64/bw)+1;col++){
   const x=col*bw+off,k=Math.floor(rand()*22)-11;
   const gap=iron?.5:.8;
   poly([[x+gap,y+1.4],[x+1.5,y+gap],[x+bw-1.5,y+gap],[x+bw-gap,y+1.4],[x+bw-gap,y+bh-1.4],[x+bw-1.5,y+bh-gap],[x+1.5,y+bh-gap],[x+gap,y+bh-1.4]],grad(x,y,x+bw*.42,y+bh,[[0,textureShade(theme.base,k+23)],[.15,textureShade(theme.base,k+9)],[.66,textureShade(theme.base,k)],[1,textureShade(theme.base,k-26)]]));
   t.save();t.beginPath();t.rect(x+1.4,y+1.4,bw-2.8,bh-2.8);t.clip();
   for(let j=0;j<(iron?120:220);j++){const xx=x+rand()*bw,yy=y+rand()*bh;rect(xx,yy,.12+rand()*.85,.09+rand()*.4,rand()<.58?'#0d10151f':'#fcf5d31b');}
   if(['marble','crystal','slate','basalt'].includes(theme.material)){
    for(let j=0;j<3;j++){let xx=x+rand()*bw,yy=y+rand()*bh;t.beginPath();t.moveTo(xx,yy);t.bezierCurveTo(xx+3,yy-3,xx+7,yy+6,xx+13,yy+2);t.strokeStyle=theme.material==='crystal'?'#d9c9ff55':'#b7c9d133';t.lineWidth=.18+rand()*.35;t.stroke();}
   }
   if(theme.material==='crystal'){
    for(let j=0;j<3;j++){let xx=x+rand()*bw,yy=y+rand()*bh;poly([[xx,yy],[xx+2+rand()*7,yy-3],[xx+4,yy+6]],rand()<.5?'#a899cd40':'#251c4144');}
   }
   if(theme.material==='brick'||theme.material==='gothic'){
    for(let j=0;j<9;j++){const xx=x+rand()*bw,yy=y+rand()*bh;line(xx,yy,xx+2+rand()*4,yy+(rand()-.4)*2,'#2618204d',.22);}
   }
   if(iron){
    for(let j=0;j<11;j++){let xx=x+rand()*bw,yy=y+rand()*bh;line(xx,yy,xx+.6+rand(),yy+3,'#d3d9d42b',.12);}
   }
   t.restore();
   if(iron)for(const xx of [x+2.4,x+bw-2.4])for(const yy of [y+2.5,y+bh-2.5]){oval(xx,yy,.92,.92,'#242e34');oval(xx-.1,yy-.12,.64,.64,'#a5a7a0');oval(xx-.27,yy-.27,.22,.22,'#e4dfcd');}
   if(!iron&&rand()<.52){let xx=x+6+rand()*(bw-12);line(xx,y+1,xx-1,y+bh*.22,'#24272b66');line(xx-1,y+bh*.22,xx+1,y+bh*.5,'#24272b66');}
  }
 }
 // Wet tide marks and moss/soot strata near the base.
 if(['limestone','slate','brick'].includes(theme.material)){
  for(let i=0;i<310;i++){const x=rand()*64,y=36+rand()*28;if(rand()>(y/64)**2)continue;oval(x,y,.12+rand()*.85,.12+rand()*.46,theme.material==='brick'?'#30211d65':theme.material==='slate'?'#31534b66':'#45624866');}
 }
 if(kind===2){
  // Structural pilasters on existing solid pillar tiles (no collision changes).
  rect(0,0,64,64,grad(0,0,64,0,[[0,theme.mortar],[.10,textureShade(theme.base,-24)],[.20,theme.edge],[.38,theme.base],[.72,textureShade(theme.base,-12)],[.91,textureShade(theme.base,-30)],[1,theme.mortar]]));
  for(const x of [9,19,43,53]){rect(x,5,.9,54,'#171a2450');rect(x+1,5,.5,54,'#f0e9ca36');}
  for(const y of [0,5,57,61]){rect(0,y,64,3,grad(0,y,0,y+3,[[0,theme.edge],[.35,theme.base],[1,theme.mortar]]));}
  if(iron){for(const y of [7,55])for(const x of [12,32,52]){oval(x,y,1.25,1.25,'#242b32');oval(x-.2,y-.2,.86,.86,theme.edge);}}
  else for(let i=0;i<190;i++){const xx=rand()*64,yy=rand()*64;rect(xx,yy,.25,.35,rand()<.5?'#0002':'#fff2');}
 }
 if(kind===1){
  // Recessed wall bay, carved architecture rather than unattached UI icons.
  const path=(inset)=>{t.beginPath();t.moveTo(6+inset,60);t.lineTo(6+inset,25);t.bezierCurveTo(6+inset,9+inset,20,3+inset,32,3+inset);t.bezierCurveTo(44,3+inset,58-inset,9+inset,58-inset,25);t.lineTo(58-inset,60);t.closePath();};
  path(0);t.fillStyle=grad(6,0,58,64,[[0,theme.edge],[.32,theme.base],[1,theme.mortar]]);t.fill();path(4);t.fillStyle='#141821';t.fill();t.save();path(5);t.clip();
  rect(10,6,44,54,grad(10,5,54,60,[[0,textureShade(theme.base,-46)],[.44,textureShade(theme.base,-22)],[1,textureShade(theme.base,-42)]]));
  if(theme.motif==='archive'){
   // Stacks of aged and water-stained leather volumes with fixed shelves.
   for(let row=0;row<3;row++){const y=23+row*12;for(let x=12;x<51;){const w=2.5+rand()*3.6,hh=7+rand()*3.4;rect(x,y-hh,w-.4,hh,['#6d5140','#47736f','#8b7754','#4b4a57'][Math.floor(rand()*4)]);rect(x+.4,y-hh+.8,w-1.1,.55,'#c2ad7877');rect(x+.4,y-2,w-1.2,.5,'#d3bc843d');x+=w;}rect(10,y,44,1.9,'#31291f');rect(10,y,44,.5,'#9a8a68');}
  }else if(theme.motif==='mirror'||theme.motif==='eclipse'||theme.motif==='firmament'){
   const g=grad(18,13,46,49,[[0,'#c4d5e5'],[.2,theme.edge],[.48,theme.mortar],[.63,theme.base],[1,'#252839']]);
   poly([[32,11],[46,28],[40,48],[24,48],[18,28]],g,theme.edge,.6);line(32,11,32,48,'#ffffff44',.25);line(18,28,46,28,'#eef2ff44',.25);
   if(theme.motif==='eclipse'){oval(32,29,11,11,theme.edge);oval(35,26,10,10,'#24212f');}
  }else if(theme.motif==='vault'){
   rect(15,16,34,37,'#323a42');for(let x=19;x<48;x+=7){rect(x,17,3,37,grad(x,0,x+3,0,[[0,'#c0c4c5'],[.4,'#66727c'],[1,'#272e34']]));}
   rect(15,31,34,4,'#837455');for(const x of [18,46])oval(x,33,.9,.9,'#c1b18a');
  }else{
   // Carved funerary or ceremonial relief on a stone pedestal.
   rect(20,49,24,6,theme.mortar);rect(21,49,22,1,theme.edge);
   const rg=grad(23,14,44,50,[[0,theme.edge],[.28,theme.base],[1,theme.mortar]]);
   oval(32,21,6,7,rg);poly([[27,27],[37,27],[42,46],[22,46]],rg,theme.mortar,.4);line(32,28,32,45,theme.edge,.9);line(26,34,38,34,theme.edge,.6);
   if(theme.motif==='forge'){for(let i=0;i<8;i++)oval(24+rand()*16,49-rand()*4,.45,.75,'#e9944eaa');}
  }
  t.restore();
  for(let n=0;n<7;n++){const angle=Math.PI+n*Math.PI/6;line(32+22*Math.cos(angle),25+19*Math.sin(angle),32+27*Math.cos(angle),25+24*Math.sin(angle),theme.mortar,.5);}
  for(const y of [33,42,51]){line(6,y,10,y,theme.mortar,.45);line(54,y,58,y,theme.mortar,.45);}
  rect(5,58,54,3,theme.mortar);rect(5,58,54,.7,theme.edge);
 }
 if(kind===3){
  // Wall sconce: shaded iron mounting plate, bracket, flame and a subdued
  // baked light pool. No glowing marker or floating label.
  const halo=t.createRadialGradient(32,19,1,32,19,28);halo.addColorStop(0,'rgba('+theme.light+',.31)');halo.addColorStop(.5,'rgba('+theme.light+',.1)');halo.addColorStop(1,'rgba('+theme.light+',0)');rect(0,0,64,56,halo);
  poly([[26,23],[38,23],[39,41],[32,46],[25,41]],'#292b2f',theme.edge,.3);
  poly([[28,30],[36,30],[35,39],[32,42],[29,39]],grad(28,30,36,38,[[0,'#b3a38b'],[.4,'#726552'],[1,'#27231f']]));
  rect(30.7,19,2.6,15,'#62462d');oval(32,23,4,1.8,'#a1825a');
  t.beginPath();t.moveTo(32,9);t.bezierCurveTo(29,15,23,18,29,23);t.bezierCurveTo(35,27,39,18,32,9);t.fillStyle='rgba('+theme.light+',.95)';t.fill();t.beginPath();t.moveTo(32,15);t.quadraticCurveTo(26,24,32,24);t.quadraticCurveTo(37,23,32,15);t.fillStyle='#fff0cb';t.fill();
 }
 });
}
const FLOOR_MATERIALS=FLOOR_VISUALS.map((theme,i)=>Array.from({length:4},(_,kind)=>i===0&&kind===0?TEX_STONE:makeDungeonMaterial(theme,i,kind)));
// Authored visual regions of the existing Level 1 topology. All geometry stays on the original grid.
function cryptRoom(x,y){
 if(x>=12&&y>=15)return {id:'warden',name:'The Warden’s Court',base:'#4e4943'};
 if(x>=12&&y>=8)return {id:'cistern',name:'The Drowned Cistern',base:'#3d514d'};
 if(x>=12)return {id:'gallery',name:'The Pilgrims’ Gallery',base:'#505046'};
 if(y>=12)return {id:'ossuary',name:'The Sealed Ossuary',base:'#4c4d46'};
 if(y>=5)return {id:'crypt',name:'The Burial Passages',base:'#444b47'};
 return {id:'entrance',name:'The Old Gatehouse',base:'#4d4e48'};
}
// Texture-space structural details: niches, carved trim, iron torches and water stains.
// High-resolution textures are created once. No random game rolls are consumed.
function makeCryptWall(kind,torch){
 const c=document.createElement('canvas');c.width=c.height=512;const t=c.getContext('2d');t.scale(8,8);
 const rng=textureRandom(33178+kind.length*815+(torch?3:0));t.drawImage(TEX_STONE,0,0,64,64);
 const r=(x,y,w,h,color)=>{t.fillStyle=color;t.fillRect(x,y,w,h);};
 const path=(pts,color)=>{t.beginPath();t.moveTo(...pts[0]);for(const q of pts.slice(1))t.lineTo(...q);t.closePath();t.fillStyle=color;t.fill();};
 const stain=t.createLinearGradient(0,0,0,64);stain.addColorStop(0,'#171f2522');stain.addColorStop(.65,'#24231d00');stain.addColorStop(1,kind==='cistern'?'#31584ddc':'#201e1b99');r(0,0,64,64,stain);
 // Stone plinth and beveled shoulder bands continue across adjacent wall faces.
 r(0,55,64,9,'#252e2b');r(0,54,64,1.1,'#9c9c8566');r(0,57,64,1,'#555c53');
 r(0,1,64,3,'#848479');r(0,4,64,2,'#262b2b');r(0,6,64,.6,'#acad8955');
 if(kind==='ossuary'||kind==='crypt'){
  t.beginPath();t.moveTo(14,54);t.lineTo(14,27);t.quadraticCurveTo(32,8,50,27);t.lineTo(50,54);t.closePath();t.fillStyle='#202525';t.fill();t.lineWidth=2.2;t.strokeStyle='#8b8b78';t.stroke();
  t.beginPath();t.moveTo(18,53);t.lineTo(18,28);t.quadraticCurveTo(32,14,46,28);t.lineTo(46,53);t.closePath();const niche=t.createLinearGradient(18,18,46,54);niche.addColorStop(0,'#101917');niche.addColorStop(1,'#373d36');t.fillStyle=niche;t.fill();
  r(17,48,30,5,'#747b6b');r(18,49,28,1,'#9fa28d');r(17,53,30,2,'#30382e');
 }else if(kind==='warden'||kind==='gallery'){
  r(4,7,6,47,'#333832');r(5,7,3,47,'#b1ab8655');r(54,7,6,47,'#333832');r(55,7,3,47,'#b1ab8655');
  if(kind==='warden'&&!torch){path([[20,9],[44,9],[44,38],[32,44],[20,38]],'#492b29');r(20,9,24,1,'#c09c5688');path([[32,16],[36,26],[42,26],[37,31],[38,37],[32,33],[26,37],[27,31],[22,26],[28,26]],'#af8b56');}
 }else if(kind==='cistern'){
  for(let i=0;i<200;i++){let x=rng()*64,y=37+rng()*26;r(x,y,.2+rng()*1.5,.4+rng()*2,'#456b4d'+(rng()<.5?'55':'99'));}
 }
 for(let j=0;j<300;j++){const x=rng()*64,y=rng()*64;r(x,y,.12+rng()*.75,.10+rng()*.25,rng()<.55?'#11171422':'#d8d2b91e');}
 if(torch){
  const glow=t.createRadialGradient(32,22,1,32,23,29);glow.addColorStop(0,'#ffc66d78');glow.addColorStop(.35,'#db8b3c40');glow.addColorStop(1,'#e8a44400');r(0,0,64,64,glow);
  path([[28,37],[36,37],[34,43],[30,43]],'#14171b');r(31,26,2,14,'#b7a06c');path([[28,25],[36,25],[34,30],[30,30]],'#3b2d20');r(27,24,10,1,'#ac8955');
  const fire=t.createLinearGradient(32,9,32,25);fire.addColorStop(0,'#fbb957');fire.addColorStop(.6,'#f48730');fire.addColorStop(1,'#ffe7a0');
  t.beginPath();t.moveTo(29,24);t.bezierCurveTo(25.5,19,32,15,32,8);t.bezierCurveTo(33,13,38,17,35,23);t.quadraticCurveTo(32,25,29,24);t.fillStyle=fire;t.fill();
  t.beginPath();t.moveTo(31,24);t.bezierCurveTo(28,20,32,18,32.6,15);t.bezierCurveTo(35,20,35,23,33,24);t.fillStyle='#fff0b0';t.fill();
 }
 return c;
}
const CRYPT_MATERIALS=Object.fromEntries(['entrance','crypt','ossuary','gallery','cistern','warden'].map(k=>[k,[makeCryptWall(k,false),makeCryptWall(k,true)]]));
// v3.8: screen-visible regional material and lighting profiles. No new walkable tiles.
const REGIONS38=[
 null,
 ['Ember Gate','Furnace Galleries','Ashen Workshops','Sentinel’s Foundry'],
 ['Outer Reflections','Hall of Silver','Fractured Cloisters','Regent’s Gallery'],
 ['Iron Gate','Quartermaster’s Galleries','Armory Passages','Colossus Vault'],
 ['Moonlit Threshold','Eclipse Galleries','Umbra Passages','Oracle’s Court'],
 ['Oathbound Gate','Processional Halls','Court of Ash','Crown Sanctum'],
 ['Archive Landing','Drowned Stacks','Tidal Galleries','Archon’s Repository'],
 ['Prism Threshold','Starfall Gallery','Fractured Walks','Heart of the Firmament']
];
const REGION_PROFILES38=REGIONS38.map((names,f)=>names?.map((name,i)=>({id:i,name,base:FLOOR_VISUALS[f].floor,trim:[0,1,2,1][i],light:[.10,.16,.06,.19][i]})));
function dungeonRegion(f,x,y){
 if(f===0)return cryptRoom(x,y);
 return REGION_PROFILES38[f][(x>=10?1:0)+(y>=10?2:0)];
}
function cryptSconce(x,y,side){return visualHash(0,x,y,side)%7===0;}
function dungeonSconce(f,x,y,side){
 if(f===0)return cryptSconce(x,y,side);
 const region=dungeonRegion(f,x,y);
 return visualHash(f,x,y,side)%(region.id===2?13:region.id===1?6:8)===0;
}
// Photo-texture atlas is optional: read once, draw into bounded power-of-two
// canvases, then use normal raycast strips. Procedural walls remain as fallback.
const WALL38=[];
if(typeof Image==='function'){
 const wallImage=new Image();
 wallImage.onload=()=>{
  const sw=wallImage.naturalWidth/4,sh=wallImage.naturalHeight/2;
  for(let f=0;f<8;f++){
   const c=document.createElement('canvas');c.width=c.height=512;const t=c.getContext('2d');
   t.drawImage(wallImage,(f%4)*sw,Math.floor(f/4)*sh,sw,sh,0,0,512,512);
   WALL38[f]=c;
  }
 };
 wallImage.src='assets/dungeon-materials-v38.webp';
}
const NPC38_IDS={merchant:0,patrol:1,spirit:2,aid:3,stranger:4,envoy:5,prisoner:6,scout:7,rivals:8};
let npc38Image=null;
if(typeof Image==='function'){
 const img=new Image();img.onload=()=>{npc38Image=img;document.documentElement?.classList.add('npc38-ready');};img.src='assets/contacts-v38.webp';
}
function contactVisualKind(e){return ['cartographer','archive_keeper'].includes(e.id)?'scout':e.kind;}
function contactAtlasPosition(kind){const i=NPC38_IDS[kind];return i===undefined?null:[i%3,Math.floor(i/3)];}
function contactArtwork(kind){
 const p=contactAtlasPosition(kind);return p?'<span class="contact-art38" aria-hidden="true" style="background-position:'+(p[0]*50)+'% '+(p[1]*50)+'%"></span>':'';
}
function drawContactArtwork(ctx,kind,x,foot,size){
 const p=contactAtlasPosition(kind);if(!p||!npc38Image)return false;
 const sw=npc38Image.naturalWidth/3,sh=npc38Image.naturalHeight/3;
 ctx.fillStyle='#06080b8c';ctx.beginPath();ctx.ellipse(x,foot-size*.04,size*.23,size*.047,0,0,Math.PI*2);ctx.fill();
 ctx.drawImage(npc38Image,p[0]*sw,p[1]*sh,sw,sh,x-size*.5,foot-size,size,size);return true;
}
function dungeonWallArt(f,x,y,side,tile){
 if(tile===3)return TEX_DOOR;
 if(tile===4)return TEX_LOCKED_DOOR;
 if(f===0&&tile===1){const lit=cryptSconce(x,y,side);return !lit&&visualHash(f,x,y,side)%3===0&&WALL38[0]?WALL38[0]:CRYPT_MATERIALS[cryptRoom(x,y).id][lit?1:0];}
 if(tile===2)return f===0?TEX_MOSS:FLOOR_MATERIALS[f][2];
 const h=visualHash(f,x,y,side)%12,zone=dungeonRegion(f,x,y);
 if(dungeonSconce(f,x,y,side))return FLOOR_MATERIALS[f][3];
 if(h===2||zone.trim===1&&h===5)return FLOOR_MATERIALS[f][1];
 if(h===3||zone.trim===2&&h===6)return FLOOR_MATERIALS[f][2];
 return WALL38[f]||FLOOR_MATERIALS[f][0];
}

// Initialize floating dust motes with presentation-only RNG.
const visualRandom38=textureRandom(49717);
for (let i = 0; i < 36; i++) {
  dustMotes.push({
    x: visualRandom38(),
    y: visualRandom38(),
    r: 0.8 + visualRandom38() * 1.6,
    vx: (visualRandom38() - 0.5) * 0.015,
    vy: -0.008 - visualRandom38() * 0.015,
    a: 0.2 + visualRandom38() * 0.45
  });
}

function resizeCanvas() {
  const wrap = document.getElementById('viewport-wrap');
  const rect = wrap.getBoundingClientRect();
  const factor=presentation.quality==='low'?.48:presentation.quality==='high'?.95:.75;
  canvas.width = Math.max(320, Math.min(1200,Math.floor(rect.width * factor)));
  canvas.height = Math.max(240, Math.min(950,Math.floor(rect.height * factor)));
}

function angleToTarget(dir) {
  // 0=N (-pi/2), 1=E (0), 2=S (pi/2), 3=W (pi)
  return [-Math.PI / 2, 0, Math.PI / 2, Math.PI][dir];
}

function shortestAngleDiff(current, target) {
  let diff = (target - current + Math.PI * 3) % (Math.PI * 2) - Math.PI;
  return diff;
}

let zBuffer = [];

// Recess a door only in a straight two-sided passage. A junction door must
// block all its accessible faces, matching the movement rules.
function doorPlaneAxis(grid,x,y){
  const open=(a,b)=>{const t=grid[b]?.[a];return t!==undefined&&t!==1&&t!==2;};
  const n=open(x,y-1),s=open(x,y+1),w=open(x-1,y),e=open(x+1,y);
  return w&&e&&!n&&!s?0:n&&s&&!w&&!e?1:null;
}
function doorRayHit(grid,x,y,ox,oy,rx,ry,entry,exit,entrySide){
  const axis=doorPlaneAxis(grid,x,y);
  if(axis===null)return {dist:entry,side:entrySide};
  const depth=axis===0?(x+.5-ox)/rx:(y+.5-oy)/ry;
  // A ray missing the actual panel must continue to the next occupied tile;
  // never substitute a stone face at the door cell boundary.
  return Number.isFinite(depth)&&depth>=entry-1e-9&&depth<=exit+1e-9
    ?{dist:depth,side:axis}:null;
}

function settleDungeonCamera(){
 if(!state)return;
 camX=state.x+.5;camY=state.y+.5;camAngle=angleToTarget(state.dir);bobPhase=0;
}
// Project genuine world-space geometry using the same camera as the raycaster.
// Clip at the near plane rather than leaving huge or inverted polygons behind the eye.
function projectSurface(points,view){
 const {ox,oy,dx,dy,w,h,horizon}=view;
 let vertices=points.map(([x,y,z])=>({depth:(x-ox)*dx+(y-oy)*dy,side:-(x-ox)*dy+(y-oy)*dx,z}));
 const near=.12,clipped=[];
 for(let i=0;i<vertices.length;i++){
  const a=vertices[i],b=vertices[(i+1)%vertices.length],ia=a.depth>=near,ib=b.depth>=near;
  if(ia)clipped.push(a);
  if(ia!==ib){const k=(near-a.depth)/(b.depth-a.depth);clipped.push({depth:near,side:a.side+(b.side-a.side)*k,z:a.z+(b.z-a.z)*k});}
 }
 if(clipped.length<3)return null;
 const p=clipped.map(v=>[w*.5+w*v.side/(1.32*v.depth),horizon+h*(.5-v.z)/v.depth]);
 if(p.every(v=>v[0]<0)||p.every(v=>v[0]>w)||p.every(v=>v[1]<0)||p.every(v=>v[1]>h))return null;
 return p;
}
function surfacePath(ctx,points,view){
 const p=projectSurface(points,view);if(!p)return false;
 ctx.beginPath();ctx.moveTo(...p[0]);p.slice(1).forEach(v=>ctx.lineTo(...v));ctx.closePath();return true;
}
function fillSurface(ctx,points,view,color,outline=null,wallDepth=null){
 if(wallDepth){
  const p=projectSurface(points,view);if(!p)return false;
  const left=Math.max(0,Math.floor(Math.min(...p.map(v=>v[0])))),right=Math.min(view.w,Math.ceil(Math.max(...p.map(v=>v[0]))));
  // Face depth varies across a polygon. Interpolate reciprocal depth along
  // its projected edges to conservatively test the nearest point per column.
  const projected=points.map(([x,y])=>{const d=(x-view.ox)*view.dx+(y-view.oy)*view.dy;return {d,x:view.w*.5+view.w*(-(x-view.ox)*view.dy+(y-view.oy)*view.dx)/(1.32*d)};});
  const fallback=Math.max(.12,Math.min(...projected.map(v=>v.d)));
  ctx.save();ctx.beginPath();let span=-1,visible=false;
  for(let col=left;col<=right;col++){
   let d=Infinity;
   for(let i=0;i<projected.length;i++){
    const a=projected[i],b=projected[(i+1)%projected.length];
    if(a.d<.12||b.d<.12||a.x===b.x)continue;
    const k=(col+.5-a.x)/(b.x-a.x);
    if(k>=0&&k<=1)d=Math.min(d,1/((1-k)/a.d+k/b.d));
   }
   const pass=col<right&&(Number.isFinite(d)?d:fallback)<=wallDepth[col]+.035;
   if(pass&&span<0)span=col;
   if(!pass&&span>=0){ctx.rect(span,0,col-span,view.h);span=-1;visible=true;}
  }
  if(!visible){ctx.restore();return false;}ctx.clip();
 }
 const drawn=surfacePath(ctx,points,view);
 if(drawn){ctx.fillStyle=color;ctx.fill();if(outline){ctx.strokeStyle=outline;ctx.lineWidth=.7;ctx.stroke();}}
 if(wallDepth)ctx.restore();return drawn;
}
function stoneShade(hex,offset,depth,ceiling=false){
 const n=parseInt(hex.slice(1),16),light=Math.max(.38,1-depth*.095);
 const rgb=[n>>16&255,n>>8&255,n&255].map((v,i)=>Math.max(0,Math.min(255,Math.round((v+offset+(ceiling?1:3-i))*light))));
 return 'rgb('+rgb.join(',')+')';
}
const DUNGEON_CEILING_Z=1.65;
function drawFlagstones(ctx,view,floor,low){
 // Floor slabs are tied to map coordinates; they slide in perspective with movement,
 // rather than acting like a flat screen overlay. Walls mask their hidden parts.
 const r=7,cx=Math.floor(view.ox),cy=Math.floor(view.oy);
 for(let y=Math.max(0,cy-r);y<=Math.min(MAP_SIZE-1,cy+r);y++){
  for(let x=Math.max(0,cx-r);x<=Math.min(MAP_SIZE-1,cx+r);x++){
   const d=(x+.5-view.ox)*view.dx+(y+.5-view.oy)*view.dy;
   if(d<-1.5||d>7.8)continue;
   const t=floor.grid[y][x];if(t===1||t===2)continue;
   const theme=FLOOR_VISUALS[FLOORS.indexOf(floor)],variance=(visualHash(state.floor,x,y)%15)-7,depth=Math.max(0,d);
   // Tile cap stays at floor height. Long slabs, inlays, crystal facets and
   // damp slate are distinct but do not indicate new interactive squares.
   for(const z of [0]){
    const base=state.floor===0?cryptRoom(x,y).base:theme.floor,split=low||['diamond','inlay','crystal','plate','water'].includes(theme.slab)?1:2;
    const gap=.012;
    for(let j=0;j<split;j++){
     const l=x+j/split+gap,r=x+(j+1)/split-gap,top=y+gap,bottom=y+1-gap;
     fillSurface(ctx,[[l,top,z],[r,top,z],[r,bottom,z],[l,bottom,z]],view,stoneShade(base,variance+(j?4:0),depth),stoneShade(base,-11,depth));
     if(low||depth>5.5)continue;
     if(depth<3.6){
      // Worn stone bevels and irregular mineral seams, projected with the floor.
      fillSurface(ctx,[[l,top,z],[r,top,z],[r-.025,top+.035,z],[l+.018,top+.025,z]],view,stoneShade(base,variance+13,depth));
      const seed=visualHash(state.floor,x,y,j),px=l+(r-l)*(.25+(seed%17)/60),py=top+.20+(seed%13)/30;
      fillSurface(ctx,[[px,py,z],[px+.08,py+.013,z],[px+.14,py+.11,z],[px+.07,py+.038,z],[px-.01,py+.007,z]],view,stoneShade(base,variance-19,depth));
     }
     const cx=(l+r)/2,cy=(top+bottom)/2;
     const detail=stoneShade(theme.inlay,depth>2?-27:-19,depth);
     if(state.floor===0&&cryptRoom(x,y).id==='cistern'&&visualHash(0,x,y)%3===0){
      fillSurface(ctx,[[l+.05,cy-.09,z],[cx-.04,cy-.20,z],[r-.04,cy-.03,z],[r-.13,cy+.10,z],[cx+.06,cy+.19,z],[l+.09,cy+.07,z]],view,stoneShade('#466c61',-12,depth),'#91ac9644');
     }else if(theme.slab==='diamond'||theme.slab==='inlay'){
      fillSurface(ctx,[[cx,top+.10,z],[r-.10,cy,z],[cx,bottom-.10,z],[l+.10,cy,z]],view,stoneShade(base,variance+8,depth),detail);
      if(theme.slab==='inlay')fillSurface(ctx,[[cx,cy-.12,z],[cx+.12,cy,z],[cx,cy+.12,z],[cx-.12,cy,z]],view,detail);
     }else if(theme.slab==='crystal'){
      fillSurface(ctx,[[l,top,z],[r,top,z],[cx,cy,z]],view,stoneShade(base,variance+13,depth));
      fillSurface(ctx,[[l,bottom,z],[r,bottom,z],[cx,cy,z]],view,stoneShade(base,variance-11,depth),detail);
     }else if(theme.slab==='plate'){
      for(const xx of [l+.08,r-.10])for(const yy of [top+.09,bottom-.09])fillSurface(ctx,[[xx-.025,yy-.025,z],[xx+.025,yy-.025,z],[xx+.025,yy+.025,z],[xx-.025,yy+.025,z]],view,detail);
     }else if(theme.slab==='water'&&(visualHash(state.floor,x,y)%3===0)){
      fillSurface(ctx,[[l+.12,cy-.06,z],[cx+.03,cy-.12,z],[r-.12,cy-.03,z],[r-.19,cy+.04,z],[cx-.06,cy+.01,z],[l+.18,cy+.06,z]],view,stoneShade(theme.inlay,-30,depth));
     }else if(theme.slab==='brick'){
      fillSurface(ctx,[[l+.04,cy-.009,z],[r-.04,cy-.009,z],[r-.04,cy+.009,z],[l+.04,cy+.009,z]],view,stoneShade(base,-14,depth));
     }
    }
   }
  }
 }
}
function stairApproach(grid,x,y){
 const passable=v=>![undefined,1,2,3,4].includes(grid[y+v.y]?.[x+v.x]);
 // Choose a stable approach from an adjacent passage. The stair itself is
 // visible from all sides and does not change navigation geometry.
 return DIR_VEC.find(passable)||DIR_VEC[2];
}
function drawStoneStair(ctx,view,grid,x,y,up,wallDepth=null){
 const approach=stairApproach(grid,x,y),fx=-approach.x,fy=-approach.y,rx=-fy,ry=fx;
 const point=(side,depth,z)=>[x+.5+rx*side+fx*depth,y+.5+ry*side+fy*depth,z];
 const plane=(l,r,a,b,z)=>[point(l,a,z),point(r,a,z),point(r,b,z),point(l,b,z)];
 const depth=(x+.5-view.ox)*view.dx+(y+.5-view.oy)*view.dy;
 if(depth < -1.2||depth>7.5)return false;
 const shade=(n)=>stoneShade('#504b46',n,Math.max(0,depth));
 // A stone rim frames the stairwell. Downward steps are clipped to the actual
 // opening in the floor so nothing floats above the stone or spills outside.
 fillSurface(ctx,plane(-.45,.45,-.46,.46,0),view,shade(5),shade(-19),wallDepth);
 if(!up){
  const opening=plane(-.34,.34,-.34,.36,.003);
  if(!surfacePath(ctx,opening,view))return false;
  ctx.save();ctx.fillStyle='#0b0b0d';ctx.fill();ctx.clip();
 }
 const faces=[];
 const add=(pts,color)=>{const d=pts.reduce((sum,p)=>sum+(p[0]-view.ox)*view.dx+(p[1]-view.oy)*view.dy,0)/pts.length;faces.push({pts,color,d});};
 const count=6,start=-.38,step=.76/count,wide=up?.37:.33;
 for(let i=0;i<count;i++){
  const a=start+i*step,b=a+step,z=up?.075+i*.105:-.012-i*.023,prev=up?Math.max(0,z-.105):Math.min(0,z+.023);
  add(plane(-wide,wide,a,b,z),shade(35-i*2));
  // Lit, slightly worn nosing makes individual treads readable.
  add(plane(-wide,wide,a,a+step*.13,z+.001),shade(49-i*2));
  add([point(-wide,a,prev),point(wide,a,prev),point(wide,a,z),point(-wide,a,z)],shade(-1-i*2));
  if(up){
   add([point(-wide,a,0),point(-wide,b,0),point(-wide,b,z),point(-wide,a,z)],shade(-11));
   add([point(wide,b,0),point(wide,a,0),point(wide,a,z),point(wide,b,z)],shade(-18));
  }
 }
 faces.sort((a,b)=>b.d-a.d);
 for(const f of faces)fillSurface(ctx,f.pts,view,f.color,shade(-20),wallDepth);
 if(!up)ctx.restore();
 return true;
}
// Short masonry coping on both sides of a descending stair opening. Its
// raised faces are occluded by walls, while the well itself is drawn below.
function drawStairCoping(ctx,view,grid,x,y,wallDepth){
 const a=stairApproach(grid,x,y),fx=-a.x,fy=-a.y,rx=-fy,ry=fx;
 const p=(s,d,z)=>[x+.5+rx*s+fx*d,y+.5+ry*s+fy*d,z];
 const depth=(x+.5-view.ox)*view.dx+(y+.5-view.oy)*view.dy;
 if(depth<-.8||depth>7)return;
 const shade=n=>stoneShade('#514a43',n,Math.max(0,depth));
 for(const [l,r] of [[-.46,-.34],[.34,.46]]){
  const near=-.37,far=.43,z=.14;
  fillSurface(ctx,[p(l,near,0),p(r,near,0),p(r,near,z),p(l,near,z)],view,shade(-1),shade(-20),wallDepth);
  fillSurface(ctx,[p(l,near,0),p(l,far,0),p(l,far,z),p(l,near,z)],view,shade(-9),shade(-20),wallDepth);
  fillSurface(ctx,[p(r,near,0),p(r,far,0),p(r,far,z),p(r,near,z)],view,shade(-9),shade(-20),wallDepth);
  fillSurface(ctx,[p(l,near,z),p(r,near,z),p(r,far,z),p(l,far,z)],view,shade(29),shade(-10),wallDepth);
 }
}
// Open doorways retain their stone jambs and voussoirs. No collision or map changes.
function drawOpenArch(ctx,view,grid,x,y,theme,wallDepth){
 const axis=doorPlaneAxis(grid,x,y);if(axis===null)return;
 const depth=(x+.5-view.ox)*view.dx+(y+.5-view.oy)*view.dy;
 if(depth<.12||depth>9)return;
 const p=(u,z)=>axis===0?[x+.5,y+.5+u,z]:[x+.5+u,y+.5,z];
 const face=(coords,offset)=>fillSurface(ctx,coords.map(v=>p(...v)),view,stoneShade(theme.base,offset,depth),stoneShade(theme.mortar,-8,depth),wallDepth);
 for(const sign of [-1,1])for(let z=0;z<.96;z+=.24) face([[sign*.40,z],[sign*.50,z],[sign*.50,z+.24],[sign*.40,z+.24]],12+Math.floor(z*9));
 for(let i=0;i<12;i++){
  const a=i*Math.PI/12,b=(i+1)*Math.PI/12;
  const pt=(r,t)=>[Math.cos(t)*r,.96+Math.sin(t)*r];
  face([pt(.40,a),pt(.50,a),pt(.50,b),pt(.40,b)],i===5||i===6?32:12+(i%3)*5);
 }
}
function drawMovingDoor(ctx,view,grid,x,y,depth){
 const fraction=Math.min(1,(Date.now()-doorMotion.started)/420);if(fraction>=1)return;
 const axis=doorPlaneAxis(grid,x,y);if(axis===null)return;
 const a=Math.PI*.49*(1-(1-fraction)**3),w=.78,c=Math.cos(a)*w,s=Math.sin(a)*w;
 const base=axis===0?[x+.5,y+.11]:[x+.11,y+.5],end=axis===0?[base[0]+s,base[1]+c]:[base[0]+c,base[1]+s];
 const point=(t,z)=>[base[0]+(end[0]-base[0])*t,base[1]+(end[1]-base[1])*t,z];
 for(let i=0;i<7;i++)fillSurface(ctx,[point(i/7,0),point((i+1)/7,0),point((i+1)/7,.97),point(i/7,.97)],view,i%2?'#705032':'#91613a','#37271b',depth);
 for(const z of [.24,.73])fillSurface(ctx,[point(0,z),point(1,z),point(1,z+.065),point(0,z+.065)],view,'#292d30','#a29b7e',depth);
}
// Physical, grounded fixtures communicate the kind of discovery without floating letters.
function drawWorldFeature(ctx,s,x,mid,size,theme,time,calm){
 ctx.save();ctx.translate(x,mid+size*.48);ctx.scale(size,size);
 const rock=ctx.createLinearGradient(-.35,0,.35,0);rock.addColorStop(0,theme.mortar);rock.addColorStop(.38,theme.edge);rock.addColorStop(.65,theme.base);rock.addColorStop(1,theme.mortar);
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const oval=(x,y,rx,ry,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();};
 const poly=(p,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(...p[0]);p.slice(1).forEach(v=>ctx.lineTo(...v));ctx.closePath();ctx.fill();};
 const line=(a,b,c,w=.008)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();};
 const base=()=>{rect(-.25,-.07,.5,.07,rock);poly([[-.25,-.07],[-.18,-.12],[.18,-.12],[.25,-.07]],theme.edge);};
 const kind=s.kind||'quest';
 oval(0,0,.35,.055,'#09070b99');
 if(kind==='portal'){
  const glow=ctx.createRadialGradient(0,-.38,.01,0,-.38,.42);glow.addColorStop(0,'#6bb7b8aa');glow.addColorStop(.75,'#344968aa');glow.addColorStop(1,'#141c28');
  ctx.beginPath();ctx.moveTo(-.22,0);ctx.lineTo(-.22,-.49);ctx.quadraticCurveTo(0,-.86,.22,-.49);ctx.lineTo(.22,0);ctx.closePath();ctx.fillStyle=glow;ctx.fill();ctx.strokeStyle=rock;ctx.lineWidth=.09;ctx.stroke();
  for(let i=0;i<7;i++){const a=i*Math.PI/6;line([Math.cos(a)*.222,-.49-Math.sin(a)*.19],[Math.cos(a)*.26,-.49-Math.sin(a)*.24],theme.mortar,.013);}
  base();
 }else if(kind==='hazard'){
  poly([[-.31,-.02],[-.20,-.14],[.20,-.14],[.31,-.02]],rock);
  if(s.element==='trap'){for(let i=-2;i<=2;i++){poly([[i*.095-.035,-.045],[i*.095,-.18],[i*.095+.035,-.045]],theme.edge);line([i*.095,-.06],[i*.095,-.14],theme.mortar);}}
  else if(s.element==='fire'){for(let i=-2;i<=2;i++){const a=i*.08;poly([[a-.05,-.05],[a-.03,-.14],[a,-.20-(calm?0:Math.sin(time*.005+i)*.035)],[a+.045,-.07]],'#c45f2e');poly([[a-.025,-.05],[a,-.13],[a+.02,-.05]],'#f2c478');}}
  else{oval(0,-.065,.23,.035,'#367d84');for(let i=-1;i<=1;i++)line([-.14,-.065+i*.014],[.15,-.065+i*.014],'#9ad8d2',.005);}
 }else if(kind==='vault'||kind==='landmark'||kind==='vault-cache'){
  base();
  if(kind==='vault-cache'){
   rect(-.29,-.27,.58,.23,rock);poly([[-.29,-.27],[-.23,-.35],[.23,-.35],[.29,-.27]],theme.edge);
   for(const u of [-.21,.15])rect(u,-.30,.06,.26,'#846a43');rect(-.055,-.275,.11,.10,'#b49a62');oval(0,-.225,.022,.032,theme.mortar);
  }else{
   const emblem=Number(s.emblem)||0;
   rect(-.19,-.68,.38,.56,rock);poly([[-.22,-.68],[0,-.80],[.22,-.68]],theme.edge);
   rect(-.15,-.635,.30,.42,theme.mortar);rect(-.135,-.62,.27,.39,theme.base);
   if(kind==='vault'){
    for(let i=0;i<4;i++){
     const u=i%2*.125-.0625,v=-.54+Math.floor(i/2)*.125;oval(u,v,.054,.054,theme.mortar);oval(u,v,.045,.045,theme.edge);
     const n=3+(emblem+i)%5;const pts=Array.from({length:n},(_,j)=>[u+.031*Math.cos(j*2*Math.PI/n),v+.031*Math.sin(j*2*Math.PI/n)]);poly(pts,'#ae9364');
    }
   }else{
    for(let i=0;i<5;i++){const y=-.56+i*.052;line([-.10,y],[.095-(i%2)*.03,y],theme.edge,.007);}
    oval(0,-.64,.04,.028,'#ae9364');
   }
   rect(-.21,-.17,.42,.05,theme.edge);
  }
 }else if(kind==='cache'){
  rect(-.25,-.22,.50,.22,'#624127');poly([[-.25,-.22],[-.19,-.29],[.19,-.29],[.25,-.22]],'#ac8455');for(const a of [-.18,.13])rect(a,-.24,.05,.24,theme.edge);rect(-.035,-.22,.07,.075,'#c9a65f');
 }else if(kind==='clue'||kind==='quest'){
  base();rect(-.10,-.45,.20,.34,rock);poly([[-.22,-.45],[-.15,-.55],[.15,-.55],[.22,-.45]],theme.edge);
  poly([[-.16,-.455],[-.11,-.53],[-.005,-.515],[-.005,-.44]],'#ccc0a1');poly([[.005,-.44],[.005,-.515],[.11,-.53],[.16,-.455]],'#e0d2b2');
  for(let i=0;i<3;i++){line([-.12,-.49+i*.012],[-.025,-.474+i*.012],'#67573e',.004);line([.025,-.474+i*.012],[.12,-.49+i*.012],'#67573e',.004);}
 }else{
  base();rect(-.14,-.46,.28,.35,rock);rect(-.18,-.49,.36,.06,theme.edge);
  if(kind==='shift'){rect(-.045,-.65,.09,.19,theme.mortar);oval(0,-.65,.05,.06,theme.inlay);}
  else if(kind==='trial'){poly([[-.16,-.49],[-.12,-.69],[0,-.77],[.12,-.69],[.16,-.49]],rock);oval(0,-.77,.065,.075,theme.edge);}
  else{oval(0,-.48,.14,.05,theme.mortar);oval(0,-.49,.10,.037,theme.inlay);for(let i=0;i<8;i++){const a=i*Math.PI/4;line([Math.cos(a)*.06,-.49+Math.sin(a)*.021],[Math.cos(a)*.12,-.49+Math.sin(a)*.04],theme.edge,.005);}}
 }
 ctx.restore();
}

function renderDungeon(time,targetCanvas=canvas,preview=false) {
  if (!state) return;
  const ctx=targetCanvas.getContext('2d');
  const w = targetCanvas.width;
  const h = targetCanvas.height;
  const floor = FLOORS[state.floor];
  const grid = floor.grid;

  // Smooth interpolation (snappier, less floaty)
  const tx = state.x + 0.5;
  const ty = state.y + 0.5;
  const dx = tx - camX;
  const dy = ty - camY;
  const calm=preview||reducedMotion();
  camX += dx * (calm?1:.42);
  camY += dy * (calm?1:.42);
  if (Math.hypot(dx, dy) > 0.015) bobPhase += 0.28;

  const targetA = angleToTarget(state.dir);
  camAngle += shortestAngleDiff(camAngle, targetA) * (calm?1:.42);

  const bob = (calm?0:Math.sin(bobPhase)) * 1.6 * Math.min(1, Math.hypot(dx, dy) * 5);
  const horizon = h * 0.5 + bob;

  // Ceiling gradient
  const cGrad = ctx.createLinearGradient(0, 0, 0, horizon);
  cGrad.addColorStop(0, stoneShade(floor.ceilColor,14,0,true));
  cGrad.addColorStop(.46, stoneShade(floor.ceilColor,8,1,true));
  cGrad.addColorStop(1, floor.ceilColor);
  ctx.fillStyle = cGrad;
  ctx.fillRect(0, 0, w, horizon);

  // Floor gradient
  const fGrad = ctx.createLinearGradient(0, horizon, 0, h);
  fGrad.addColorStop(0, floor.fogColor);
  fGrad.addColorStop(1, floor.floorColor);
  ctx.fillStyle = fGrad;
  ctx.fillRect(0, horizon, w, h - horizon);

  const dirX = Math.cos(camAngle);
  const dirY = Math.sin(camAngle);
  const planeX = -dirY * 0.66;
  const planeY = dirX * 0.66;
  const flicker = calm?.94:0.94 + Math.sin(time * 0.008) * 0.04 + Math.sin(time * 0.023) * 0.02;

  const view={ox:camX,oy:camY,dx:dirX,dy:dirY,w,h,horizon};
  drawFlagstones(ctx,view,floor,presentation.quality==='low');
  // Architectural stair wells belong to the dungeon floor, never to a billboard.
  for(let y=0;y<grid.length;y++)for(let x=0;x<grid[y].length;x++){
   const t=grid[y][x];if(t===7&&!guardianPending())drawStoneStair(ctx,view,grid,x,y,false);
  }
  zBuffer = new Array(w);

  // Raycast walls
  for (let x = 0; x < w; x++) {
    const cameraX = (2 * x) / w - 1;
    const rayDirX = dirX + planeX * cameraX;
    const rayDirY = dirY + planeY * cameraX;

    let mapX = Math.floor(camX);
    let mapY = Math.floor(camY);

    const deltaDistX = rayDirX === 0 ? 1e30 : Math.abs(1 / rayDirX);
    const deltaDistY = rayDirY === 0 ? 1e30 : Math.abs(1 / rayDirY);

    let stepX, sideDistX;
    if (rayDirX < 0) { stepX = -1; sideDistX = (camX - mapX) * deltaDistX; }
    else { stepX = 1; sideDistX = (mapX + 1.0 - camX) * deltaDistX; }

    let stepY, sideDistY;
    if (rayDirY < 0) { stepY = -1; sideDistY = (camY - mapY) * deltaDistY; }
    else { stepY = 1; sideDistY = (mapY + 1.0 - camY) * deltaDistY; }

    let hit = 0, side = 0, tile = 1, doorDist = null;
    let steps = 0;
    while (hit === 0 && steps < MAP_SIZE*2+4) {
      steps++;
      if (sideDistX < sideDistY) { sideDistX += deltaDistX; mapX += stepX; side = 0; }
      else { sideDistY += deltaDistY; mapY += stepY; side = 1; }

      if (mapY < 0 || mapY >= grid.length || mapX < 0 || mapX >= grid[mapY].length) { hit = 1; tile = 1; break; }
      const t = grid[mapY][mapX];
      if(t===3||t===4){
        const entry=side===0?sideDistX-deltaDistX:sideDistY-deltaDistY;
        const panel=doorRayHit(grid,mapX,mapY,camX,camY,rayDirX,rayDirY,entry,Math.min(sideDistX,sideDistY),side);
        if(panel){hit=1;tile=t;doorDist=panel.dist;side=panel.side;}
      }else if(t===1||t===2){hit=1;tile=t;}
    }

    const perpWallDist=doorDist??(side===0?sideDistX-deltaDistX:sideDistY-deltaDistY);
    const safeDist = Math.max(0.1, perpWallDist);
    zBuffer[x] = safeDist;

    const lineHeight = Math.floor(h / safeDist);
    const drawStart = Math.floor(-lineHeight / 2 + horizon);
    const upperHeight=Math.ceil(h*(DUNGEON_CEILING_Z-1)/safeDist);
    const ceilingStart=drawStart-upperHeight;

    let wallX = side === 0 ? camY + safeDist * rayDirY : camX + safeDist * rayDirX;
    wallX -= Math.floor(wallX);
    const tex=dungeonWallArt(state.floor,mapX,mapY,side,tile);
    const width=tex.width;
    let texX=Math.max(0,Math.min(width-1,Math.floor(wallX*width)));
    if((side===0&&rayDirX>0)||(side===1&&rayDirY<0))texX=width-texX-1;
    // Extend masonry upward, not the door: the same eye height, ground plane,
    // and door opening are retained beneath a tall overhead wall.
    const upperTex=(tile===2?FLOOR_MATERIALS[state.floor][2]:WALL38[state.floor]||FLOOR_MATERIALS[state.floor][0]),upperX=Math.min(upperTex.width-1,Math.floor(texX/width*upperTex.width));
    ctx.drawImage(upperTex,upperX,Math.floor(upperTex.height*(2-DUNGEON_CEILING_Z)),1,Math.ceil(upperTex.height*(DUNGEON_CEILING_Z-1)),x,ceilingStart,1,upperHeight);
    ctx.drawImage(tex,texX,0,1,tex.height,x,drawStart,1,lineHeight);

    // Subtle vertical seam lines between grid tiles for clearer spatial readability
    if (texX === 0 || texX === width - 1) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
      ctx.fillRect(x, ceilingStart, 1, lineHeight+upperHeight);
    }

    // Distance fog + torchlight warmth
    let shade = Math.min(0.92, safeDist / ((eclipseDark()?3.4:8.7) * flicker));
    if(tile===1&&dungeonSconce(state.floor,mapX,mapY,side)){const local=Math.max(0,1-Math.abs(wallX-.5)*2);shade=Math.max(.03,shade-local*.25*flicker);}
    if (side === 1) shade = Math.min(0.95, shade + 0.095);
    ctx.fillStyle = `rgba(10, 8, 12, ${shade})`;
    ctx.fillRect(x, ceilingStart, 1, lineHeight+upperHeight);
  }

  // Raised stairs occlude the wall behind them but not closer walls.
  for(let y=0;y<grid.length;y++)for(let x=0;x<grid[y].length;x++){
   if(grid[y][x]===8)drawStoneStair(ctx,view,grid,x,y,true,zBuffer);
   else if(grid[y][x]===7&&!guardianPending())drawStairCoping(ctx,view,grid,x,y,zBuffer);
  }

  // Preserve visible masonry frames at opened doors.
  for(let y=0;y<grid.length;y++)for(let x=0;x<grid[y].length;x++){
   if(grid[y][x]===0&&[3,4].includes(BASE_DUNGEON_GRIDS[state.floor][y][x])){drawOpenArch(ctx,view,grid,x,y,FLOOR_VISUALS[state.floor],zBuffer);if(!calm&&doorMotion?.ref===state&&doorMotion.x===x&&doorMotion.y===y)drawMovingDoor(ctx,view,grid,x,y,zBuffer);}
  }

  // Secret vault entrances keep a masonry frame when their seal is released.
  const vaultDef=VAULT_DEFS[state.floor];
  if(vaultDef&&explorationDone('vault37_'+vaultDef.id)){const [vx,vy]=vaultDef.walls[0];drawOpenArch(ctx,view,grid,vx,vy,FLOOR_VISUALS[state.floor],zBuffer);}
  // Collect billboard sprites (Chests, Shrines, Boss)
  const sprites = [];
  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      const t = grid[y][x];
      const presence=livingAt(state.floor,x,y);
      if(presence) sprites.push({x:x+.5,y:y+.5,type:'living',kind:contactVisualKind(presence)});
      else if(questAt(state.floor,x,y)||questContactAt(state.floor,x,y))sprites.push({x:x+.5,y:y+.5,type:'quest'});
      else if(t===0&&storyAt(state.floor,x,y))sprites.push({x:x+.5,y:y+.5,type:'feature',kind:'clue'});
      else if(explorationMarker(explorationAt(state.floor,x,y))&&explorationActive(explorationAt(state.floor,x,y))&&t===0){const q=explorationAt(state.floor,x,y);sprites.push({x:x+.5,y:y+.5,type:'feature',kind:q.vault?'vault':q.landmark?'landmark':q.vaultCache?'vault-cache':q.kind,element:q.element,emblem:q.f});}
      else if(state.floor===0&&EXPEDITION_EVENTS.some(e=>e.floor===0&&e.x===x&&e.y===y&&!state.events[e.id]))sprites.push({x:x+.5,y:y+.5,type:'feature',kind:'clue'});
      else if (t === 5 && (state.floor===0||!state.openedChests[`${state.floor}:${x},${y}`])) {
        sprites.push({ x: x + 0.5, y: y + 0.5, type: 'chest',opened:!!state.openedChests[`${state.floor}:${x},${y}`] });
      } else if (t === 6) {
        sprites.push({ x: x + 0.5, y: y + 0.5, type: 'shrine' });
      } else if ((t===7||t===9)&&guardianPending()) {
        sprites.push({x:x+.5,y:y+.5,type:'boss'});
      }
    }
  }

  sprites.forEach(s => { s.dist = (camX - s.x) ** 2 + (camY - s.y) ** 2; });
  sprites.sort((a, b) => b.dist - a.dist);

  for (const s of sprites) {
    const sx = s.x - camX;
    const sy = s.y - camY;
    const invDet = 1.0 / (planeX * dirY - dirX * planeY);
    const transformX = invDet * (dirY * sx - dirX * sy);
    const transformY = invDet * (-planeY * sx + planeX * sy);
    if (transformY <= 0.15) continue;

    const screenX = Math.floor((w / 2) * (1 + transformX / transformY));
    const size = Math.abs(Math.floor(h / transformY));
    const midY = horizon;

    const left=Math.max(0,Math.floor(screenX-size*.65)),right=Math.min(w,Math.ceil(screenX+size*.65));
    if(right<=left)continue;
    // Clip every visible strip against wall depth, not just the sprite centre.
    ctx.save();ctx.beginPath();
    let span=-1,visible=false;
    for(let col=left;col<=right;col++){
      const pass=col<right&&transformY<=zBuffer[col]+.08;
      if(pass&&span<0)span=col;
      if(!pass&&span>=0){ctx.rect(span,0,col-span,h);span=-1;visible=true;}
    }
    if(!visible){ctx.restore();continue;}
    ctx.clip();
    const alpha = Math.max(0.22, Math.min(1, 1 - transformY / 9));
    ctx.globalAlpha = alpha;

    if(s.type==='feature'||s.type==='quest'){
      drawWorldFeature(ctx,s,screenX,midY,size,FLOOR_VISUALS[state.floor],time,calm);
    }else if(s.type==='living'){
      if(s.kind==='cache'){drawWorldFeature(ctx,s,screenX,midY,size,FLOOR_VISUALS[state.floor],time,calm);ctx.restore();continue;}
      if(drawContactArtwork(ctx,s.kind,screenX,midY+size*.48,size*.88)){ctx.restore();continue;}
      const color=['patrol','camp','stranger'].includes(s.kind)?'#93404b':s.kind==='merchant'?'#94723b':'#356c70';
      ctx.translate(screenX,midY+size*.04);ctx.scale(size*.30,size*.43);
      ctx.fillStyle='rgba(0,0,0,.65)';ctx.beginPath();ctx.ellipse(0,.88,.63,.13,0,0,Math.PI*2);ctx.fill();
      const cloak=ctx.createLinearGradient(-.6,0,.6,0);cloak.addColorStop(0,'#19171c');cloak.addColorStop(.4,color);cloak.addColorStop(.7,color);cloak.addColorStop(1,'#292127');ctx.fillStyle=cloak;ctx.beginPath();ctx.moveTo(-.25,-.38);ctx.quadraticCurveTo(-.5,-.1,-.6,.8);ctx.lineTo(.6,.8);ctx.quadraticCurveTo(.4,-.1,.25,-.38);ctx.closePath();ctx.fill();
      ctx.fillStyle='#272129';ctx.beginPath();ctx.ellipse(0,-.36,.29,.33,0,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#d2ab83';ctx.beginPath();ctx.ellipse(0,-.33,.16,.18,0,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle='#17141aaa';ctx.lineWidth=.028;for(const a of [-.35,-.17,.17,.35]){ctx.beginPath();ctx.moveTo(a*.45,-.15);ctx.quadraticCurveTo(a,.23,a*1.3,.77);ctx.stroke();}
      ctx.fillStyle='#252020';ctx.fillRect(-.10,-.38,.055,.025);ctx.fillRect(.045,-.38,.055,.025);ctx.fillStyle='#e5c57d';ctx.fillRect(-.19,.13,.38,.06);ctx.fillRect(-.035,.11,.07,.12);
      if(s.kind==='merchant'){ctx.fillStyle='#d8a854';ctx.fillRect(.28,.1,.28,.4);}
      if(s.kind==='spirit'){ctx.strokeStyle='#8ce1e5';ctx.lineWidth=.04;ctx.beginPath();ctx.ellipse(0,-.33,.34,.40,0,0,Math.PI*2);ctx.stroke();}
    } else if (s.type === 'chest') {
      const cw=size*.48,ch=size*.29,x=screenX-cw/2,y=midY+size*.16;
      ctx.save();ctx.translate(x,y);ctx.scale(cw,ch);
      function poly(points,fill,stroke='#17100a',line=.012){
        ctx.beginPath();ctx.moveTo(...points[0]);points.slice(1).forEach(p=>ctx.lineTo(...p));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=line;ctx.stroke();}
      }
      ctx.fillStyle='rgba(0,0,0,.58)';ctx.beginPath();ctx.ellipse(.55,1.03,.62,.14,0,0,Math.PI*2);ctx.fill();
      const front=ctx.createLinearGradient(0,.3,0,1);front.addColorStop(0,'#b87d42');front.addColorStop(.5,'#70411e');front.addColorStop(1,'#362215');
      poly([[.02,.37],[.88,.37],[.88,1],[.02,1]],front);
      poly([[.88,.37],[1.07,.15],[1.07,.78],[.88,1]],'#4c2a15');
      if(s.opened){
       poly([[.02,.37],[.20,.04],[1.07,.04],[.88,.37]],'#171512','#9a7848',.018);
       poly([[.18,.04],[.18,-.65],[1.03,-.65],[1.07,.04]],'#644328','#29211a');
       poly([[.24,-.57],[.94,-.57],[.94,-.03],[.24,-.03]],'#31261c','#bd9559');
       for(const bx of [.24,.87]){ctx.fillStyle='#b39259';ctx.fillRect(bx,-.65,.065,.69);ctx.fillRect(bx-.14,.38,.065,.6);}
       ctx.restore();ctx.restore();continue;
      }
      // Rounded lid, top and right side surfaces.
      const lid=ctx.createLinearGradient(0,-.02,0,.4);lid.addColorStop(0,'#e2b171');lid.addColorStop(.35,'#a66832');lid.addColorStop(1,'#563018');
      ctx.beginPath();ctx.moveTo(.02,.37);ctx.quadraticCurveTo(.02,.10,.16,.04);ctx.lineTo(.83,.04);ctx.quadraticCurveTo(.90,.15,.88,.37);ctx.closePath();ctx.fillStyle=lid;ctx.fill();ctx.strokeStyle='#2d1a10';ctx.lineWidth=.013;ctx.stroke();
      poly([[.16,.04],[.35,-.17],[1.01,-.17],[.83,.04]],'#ad7842');
      poly([[.83,.04],[1.01,-.17],[1.07,.15],[.88,.37]],'#805022');
      // Wood grain and curved iron/brass binding.
      ctx.strokeStyle='rgba(45,25,12,.65)';ctx.lineWidth=.009;
      for(const yy of [.45,.49,.52,.61,.70,.77,.86,.92]){ctx.beginPath();ctx.moveTo(.04,yy);ctx.bezierCurveTo(.30,yy-.05,.63,yy+.04,.86,yy);ctx.stroke();}
      for(const bx of [.09,.73]){
        ctx.fillStyle='#4a351b';ctx.fillRect(bx,.04,.11,.96);
        ctx.fillStyle='#d9b15c';ctx.fillRect(bx+.012,.04,.08,.96);
        ctx.fillStyle='#84602a';ctx.fillRect(bx+.077,.04,.027,.96);
        poly([[bx,.04],[bx+.18,-.17],[bx+.28,-.17],[bx+.11,.04]],'#c49b49');
        ctx.fillStyle='#fff0b6';for(const yy of [.16,.33,.53,.79,.94]){ctx.beginPath();ctx.ellipse(bx+.052,yy,.013,.02,0,0,Math.PI*2);ctx.fill();}
      }
      ctx.fillStyle='#3a2413';ctx.fillRect(.02,.36,.86,.045);ctx.fillStyle='#d5ad58';ctx.fillRect(.02,.38,.86,.02);
      poly([[.39,.38],[.56,.38],[.56,.64],[.475,.70],[.39,.64]],'#e9c574','#5c3f20',.018);
      ctx.fillStyle='#23150b';ctx.beginPath();ctx.ellipse(.475,.51,.028,.035,0,0,Math.PI*2);ctx.fill();ctx.fillRect(.46,.52,.03,.08);
      ctx.restore();
    } else if (s.type === 'shrine') {
      ctx.save();ctx.translate(screenX,midY+size*.35);ctx.scale(size*.48,size*.48);
      const oval=(x,y,rx,ry,color)=>{ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();};
      oval(0,.21,.48,.095,'#08090b99');
      const rock=ctx.createLinearGradient(-.42,0,.4,0);rock.addColorStop(0,'#33383a');rock.addColorStop(.3,'#85837a');rock.addColorStop(.65,'#5a5e5a');rock.addColorStop(1,'#282c2e');
      ctx.fillStyle=rock;ctx.fillRect(-.36,.04,.72,.14);oval(0,.04,.36,.10,'#89867c');
      ctx.fillStyle=rock;ctx.beginPath();ctx.moveTo(-.19,.02);ctx.lineTo(-.12,-.44);ctx.lineTo(.12,-.44);ctx.lineTo(.19,.02);ctx.closePath();ctx.fill();
      ctx.strokeStyle='#9d9784';ctx.lineWidth=.016;ctx.beginPath();ctx.moveTo(-.1,-.4);ctx.lineTo(-.13,-.03);ctx.stroke();
      ctx.fillStyle=rock;ctx.beginPath();ctx.moveTo(-.42,-.46);ctx.quadraticCurveTo(-.36,-.24,0,-.23);ctx.quadraticCurveTo(.36,-.24,.42,-.46);ctx.closePath();ctx.fill();
      oval(0,-.47,.42,.12,'#a39c8c');oval(0,-.47,.35,.085,'#344d4c');
      const water=ctx.createLinearGradient(0,-.55,0,-.38);water.addColorStop(0,'#75b7b0');water.addColorStop(.7,'#396e77');water.addColorStop(1,'#214147');oval(0,-.46,.31,.067,water);
      ctx.strokeStyle='#b4e3d8';ctx.lineWidth=.012;ctx.beginPath();ctx.ellipse(-.02,-.46,.20,.035,0,.2,Math.PI*1.35);ctx.stroke();
      ctx.restore();
    } else if (s.type === 'boss') {
      if(drawGuardianPortrait(ctx,floor.guardian,screenX,midY+size*.48,size*.95)){ctx.restore();continue;}
      const glow = ctx.createRadialGradient(screenX, midY - size * 0.05, 4, screenX, midY - size * 0.05, size * 0.52);
      const guardianTint=MONSTERS[floor.guardian].color;const pulse=calm?.72:.68+.14*Math.sin(time*.003);
      glow.addColorStop(0, guardianTint+Math.round(pulse*255).toString(16).padStart(2,'0'));
      glow.addColorStop(1, 'rgba(192, 132, 252, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(screenX, midY - size * 0.05, size * 0.52, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1e1033';
      ctx.beginPath();
      ctx.moveTo(screenX, midY - size * 0.38);
      ctx.lineTo(screenX - size * 0.22, midY + size * 0.32);
      ctx.lineTo(screenX + size * 0.22, midY + size * 0.32);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = guardianTint;
      ctx.beginPath(); ctx.arc(screenX - size * 0.05, midY - size * 0.12, Math.max(2, size * 0.025), 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(screenX + size * 0.05, midY - size * 0.12, Math.max(2, size * 0.025), 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // Warm torchlight radial vignette
  const vignette = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.12, w * 0.5, h * 0.5, w * 0.72);
  const torchTints=FLOOR_VISUALS.map(f=>f.light);
  vignette.addColorStop(0, 'rgba('+torchTints[state.floor]+','+(.06+flicker*.035)+')');
  vignette.addColorStop(0.6, 'rgba(0,0,0,0.10)');
  vignette.addColorStop(1, eclipseDark()?'rgba(0,0,0,0.87)':'rgba(0,0,0,0.49)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, w, h);

  // Floating dust motes
  ctx.fillStyle = 'rgb('+FLOOR_VISUALS[state.floor].light+')';
  const drift=state.floor===6?.55:state.floor===1?1.65:1;
  for (const m of calm||presentation.quality==='low'?[]:dustMotes) {
    m.x += m.vx * 0.08;
    m.y += m.vy * 0.08*drift;
    if (m.y < 0) { m.y = 1; m.x = visualRandom38(); }
    if (m.x < 0) m.x = 1;
    if (m.x > 1) m.x = 0;
    ctx.globalAlpha = m.a * (0.6 + 0.4 * Math.sin(time * 0.002 + m.x * 10));
    ctx.beginPath();
    ctx.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  if(!preview)updateContextPrompt();
}

