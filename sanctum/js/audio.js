// Sanctum shared classic-script runtime; load in index.html order.
/* ============================================================================
   1. AUDIO SYNTHESIZER (Web Audio API - No external files)
   ============================================================================ */
let audioCtx = null;
let isMuted = false;

function initAudio() {
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) audioCtx = new AudioContext();
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  syncAmbience();
}

function toggleMute() {
  setPresentation('muted',!isMuted);if(!isMuted)initAudio();
}

// Short, non-musical environment and impact sounds. Private RNG keeps audio
// from altering encounter and loot rolls. Each material has a distinct timbre.
const FOLEY38=[
 {step:[.18,420,.19],door:[.49,165,.17],hit:[.18,980,.20]},
 {step:[.13,850,.17],door:[.42,280,.17],hit:[.17,1250,.20]},
 {step:[.14,1700,.13],door:[.37,760,.13],hit:[.15,1500,.18]},
 {step:[.20,1250,.20],door:[.65,380,.20],hit:[.18,1850,.20]},
 {step:[.18,370,.15],door:[.42,210,.14],hit:[.18,1050,.19]},
 {step:[.19,560,.17],door:[.55,240,.18],hit:[.17,1250,.19]},
 {step:[.27,1050,.14],door:[.58,190,.15],hit:[.22,800,.18]},
 {step:[.15,2100,.11],door:[.41,850,.13],hit:[.16,2200,.16]}
];
function cryptFoley(type){
 if(!audioCtx||!state||!['step','door','hit','guardian','encounter'].includes(type))return false;
 try{
  const now=audioCtx.currentTime,p=type==='guardian'?[1.25,85,.26]:type==='encounter'?[.34,310,.20]:FOLEY38[state.floor][type],len=Math.floor(audioCtx.sampleRate*p[0]),buf=audioCtx.createBuffer(1,len,audioCtx.sampleRate),data=buf.getChannelData(0);
  let seed=Date.now()>>>0,last=0;for(let i=0;i<len;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;last=.45*last+.55*(seed/2147483648-1);const t=i/len,echo=type==='guardian'?Math.sin(t*9)**2*.65+.35:1;data[i]=last*(1-t)**2*echo;}
  const src=audioCtx.createBufferSource(),f=audioCtx.createBiquadFilter(),g=audioCtx.createGain();src.buffer=buf;f.type='lowpass';f.frequency.value=p[1];g.gain.value=p[2];src.connect(f);f.connect(g);g.connect(masterAudio||audioCtx.destination);src.start(now);src.stop(now+p[0]);return true;
 }catch(e){return false;}
}
function playSfx(type) {
  if (isMuted) return;
  initAudio();
  if (!audioCtx) return;
  if(cryptFoley(type))return;
  const now = audioCtx.currentTime;
  const gain = audioCtx.createGain();
  gain.connect(masterAudio||audioCtx.destination);

  try {
    if (type === 'step') {
      const osc = audioCtx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(90 + Math.random() * 25, now);
      osc.frequency.exponentialRampToValueAtTime(40, now + 0.07);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.connect(gain);
      osc.start(now); osc.stop(now + 0.08);
    } else if (type === 'door') {
      const osc = audioCtx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.linearRampToValueAtTime(65, now + 0.25);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.connect(gain);
      osc.start(now); osc.stop(now + 0.28);
    } else if (type === 'hit') {
      const osc = audioCtx.createOscillator();
      osc.type = 'square';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(55, now + 0.12);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      osc.connect(gain);
      osc.start(now); osc.stop(now + 0.13);
    } else if (['fire','frost','lightning','holy','shadow','arcane'].includes(type)) {
      const params={fire:['sawtooth',145,48,.26],frost:['triangle',1260,480,.19],lightning:['square',680,95,.10],holy:['sine',560,1100,.24],shadow:['triangle',170,65,.32],arcane:['sine',360,860,.22]}[type];
      const osc=audioCtx.createOscillator();osc.type=params[0];osc.frequency.setValueAtTime(params[1],now);osc.frequency.exponentialRampToValueAtTime(params[2],now+params[3]);
      gain.gain.setValueAtTime(type==='lightning'?.045:.075,now);gain.gain.exponentialRampToValueAtTime(.001,now+params[3]);osc.connect(gain);osc.start(now);osc.stop(now+params[3]+.01);
    } else if (type === 'spell') {
      const osc = audioCtx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.18);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.35);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      osc.connect(gain);
      osc.start(now); osc.stop(now + 0.36);
    } else if (type === 'heal') {
      [523, 659, 784, 1046].forEach((f, i) => {
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + i * 0.06);
        g.gain.setValueAtTime(0.08, now + i * 0.06);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.25);
        osc.connect(g); g.connect(masterAudio||audioCtx.destination);
        osc.start(now + i * 0.06); osc.stop(now + i * 0.06 + 0.26);
      });
    } else if (type === 'chest') {
      [440, 554, 659, 880].forEach((f, i) => {
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + i * 0.07);
        g.gain.setValueAtTime(0.1, now + i * 0.07);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.22);
        osc.connect(g); g.connect(masterAudio||audioCtx.destination);
        osc.start(now + i * 0.07); osc.stop(now + i * 0.07 + 0.24);
      });
    } else if (type === 'victory') {
      [392, 523, 659].forEach((f, i) => {
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + i * 0.1);
        g.gain.setValueAtTime(0.035, now + i * 0.1);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.35);
        osc.connect(g); g.connect(masterAudio||audioCtx.destination);
        osc.start(now + i * 0.1); osc.stop(now + i * 0.1 + 0.36);
      });
    }
  } catch (e) {}
}

