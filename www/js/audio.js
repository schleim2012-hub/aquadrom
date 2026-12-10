// Aquadrom – Klangmaschine (alles live erzeugt, kein Download)
let ctx=null, master, sfxBus, ambBus, musBus, verb, noiseBuf, opts={sfx:true,amb:true,mus:true};
let ambNodes=[], ambTimer=null, ambKind=null, musTimer=null, musStep=0;
export function audioInit(o){ if(o) Object.assign(opts,o); if(ctx) { ctx.resume&&ctx.resume(); return; }
  try{ ctx=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){ return; }
  master=ctx.createGain(); master.gain.value=0.9;
  const comp=ctx.createDynamicsCompressor(); comp.threshold.value=-14; comp.ratio.value=4; master.connect(comp); comp.connect(ctx.destination);
  sfxBus=ctx.createGain(); ambBus=ctx.createGain(); musBus=ctx.createGain();
  sfxBus.connect(master); ambBus.connect(master); musBus.connect(master);
  ambBus.gain.value=opts.amb?0.55:0; musBus.gain.value=opts.mus?0.28:0; sfxBus.gain.value=opts.sfx?1:0;
  // Hallen-Reverb
  verb=ctx.createConvolver(); const len=ctx.sampleRate*2.2, ir=ctx.createBuffer(2,len,ctx.sampleRate);
  for(let c=0;c<2;c++){ const d=ir.getChannelData(c); for(let i=0;i<len;i++){ d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3.2)*(i<200?i/200:1); } }
  verb.buffer=ir; const vg=ctx.createGain(); vg.gain.value=0.32; verb.connect(vg); vg.connect(master);
  noiseBuf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate); const nd=noiseBuf.getChannelData(0);
  let b0=0,b1=0,b2=0; for(let i=0;i<nd.length;i++){ const w=Math.random()*2-1; b0=0.99765*b0+w*0.099; b1=0.963*b1+w*0.2965; b2=0.57*b2+w*1.0526; nd[i]=(b0+b1+b2+w*0.1848)*0.2; }
}
export function audioOpts(o){ Object.assign(opts,o); if(!ctx) return; const t=ctx.currentTime;
  ambBus.gain.setTargetAtTime(opts.amb?0.55:0,t,0.2); musBus.gain.setTargetAtTime(opts.mus?0.28:0,t,0.2); sfxBus.gain.setTargetAtTime(opts.sfx?1:0,t,0.05); }
function now(){ return ctx.currentTime; }
function out(g,wet=0.25){ g.connect(sfxBus); if(wet>0){ const w=ctx.createGain(); w.gain.value=wet; g.connect(w); w.connect(verb); } }
function noise(t,dur,f,q,type='bandpass',vol=0.5,att=0.005,dest){ const s=ctx.createBufferSource(); s.buffer=noiseBuf; s.loop=true; s.playbackRate.value=0.7+Math.random()*0.6;
  const fl=ctx.createBiquadFilter(); fl.type=type; fl.frequency.value=f; fl.Q.value=q; const g=ctx.createGain();
  g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+att); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  s.connect(fl); fl.connect(g); s.start(t, Math.random()); s.stop(t+dur+0.05); if(dest) g.connect(dest); else out(g); return {s,fl,g}; }
function tone(t,f,dur,type='sine',vol=0.3,att=0.005,wet=0.2,f2){ const o=ctx.createOscillator(); o.type=type; o.frequency.setValueAtTime(f,t); if(f2) o.frequency.exponentialRampToValueAtTime(f2,t+dur);
  const g=ctx.createGain(); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+att); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(g); out(g,wet); o.start(t); o.stop(t+dur+0.05); return {o,g}; }
function drops(t,n,spread,base=900){ for(let i=0;i<n;i++){ const tt=t+Math.random()*spread; tone(tt,base+Math.random()*1800,0.06+Math.random()*0.05,'sine',0.05+Math.random()*0.06,0.002,0.4,base*0.6+Math.random()*400); } }
const S={
  splash(v=1){ const t=now(); noise(t,0.5*v+0.15,900,0.7,'bandpass',0.45*v); noise(t+0.02,0.35,2500,1,'bandpass',0.2*v); noise(t,0.25,300,0.8,'lowpass',0.4*v); drops(t+0.08,6+v*6,0.6); },
  plop(){ const t=now(); tone(t,500,0.12,'sine',0.25,0.002,0.4,1400); drops(t+0.05,3,0.2); },
  whistle(){ const t=now(); const o=ctx.createOscillator(), o2=ctx.createOscillator(), lfo=ctx.createOscillator(), lg=ctx.createGain(), g=ctx.createGain();
    o.type='sine'; o.frequency.value=2850; o2.type='sine'; o2.frequency.value=3120; lfo.frequency.value=34; lg.gain.value=0.5;
    const am=ctx.createGain(); am.gain.value=0.5; lfo.connect(lg); lg.connect(am.gain); o.connect(am); o2.connect(am); am.connect(g);
    g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.22,t+0.02); g.gain.setValueAtTime(0.22,t+0.42); g.gain.exponentialRampToValueAtTime(0.0001,t+0.55);
    g.gain.setValueAtTime(0.0001,t+0.6); g.gain.exponentialRampToValueAtTime(0.25,t+0.62); g.gain.setValueAtTime(0.25,t+0.95); g.gain.exponentialRampToValueAtTime(0.0001,t+1.05);
    out(g,0.35); [o,o2,lfo].forEach(x=>{x.start(t); x.stop(t+1.1);}); noise(t,1.0,3000,2,'bandpass',0.04); },
  cash(){ const t=now(); noise(t,0.08,4000,2,'bandpass',0.25); tone(t+0.03,2637,0.8,'triangle',0.14,0.002,0.3); tone(t+0.03,3951,0.6,'sine',0.08,0.002,0.3); tone(t+0.12,3520,0.9,'sine',0.1,0.002,0.3);
    for(let i=0;i<4;i++) tone(t+0.15+i*0.05,4200+Math.random()*1500,0.08,'square',0.025,0.001,0.2); },
  coin(){ const t=now(); tone(t,1976,0.08,'square',0.06,0.001,0.15); tone(t+0.07,2637,0.25,'square',0.06,0.001,0.2); },
  hiss(){ const t=now(); const n=noise(t,2.4,5000,0.6,'highpass',0.22,0.08); n.fl.frequency.setValueAtTime(7000,t); n.fl.frequency.exponentialRampToValueAtTime(2500,t+2.2); tone(t,180,0.25,'sine',0.12,0.005,0.3,90); drops(t,5,0.3,1500); },
  siren(){ const t=now(); const o=ctx.createOscillator(); o.type='sawtooth'; const f=ctx.createBiquadFilter(); f.type='lowpass'; f.frequency.value=1800; const g=ctx.createGain();
    for(let i=0;i<3;i++){ o.frequency.setValueAtTime(620,t+i*0.7); o.frequency.linearRampToValueAtTime(920,t+i*0.7+0.35); o.frequency.linearRampToValueAtTime(620,t+i*0.7+0.7); }
    g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.1,t+0.05); g.gain.setValueAtTime(0.1,t+2.0); g.gain.exponentialRampToValueAtTime(0.0001,t+2.15);
    o.connect(f); f.connect(g); out(g,0.3); o.start(t); o.stop(t+2.2); },
  kick(){ const t=now(); tone(t,140,0.18,'sine',0.4,0.002,0.1,50); noise(t,0.06,1500,1,'bandpass',0.3); // Tritt
    const b=tone(t+0.08,180,0.45,'triangle',0.16,0.005,0.2,620); noise(t+0.1,0.5,1200,0.6,'bandpass',0.12,0.1); tone(t+0.5,300,0.3,'sine',0.1,0.01,0.4,120); },
  boing(){ const t=now(); const o=ctx.createOscillator(); o.type='triangle'; o.frequency.setValueAtTime(220,t); const l=ctx.createOscillator(); l.frequency.value=18; const lg=ctx.createGain(); lg.gain.value=60; l.connect(lg); lg.connect(o.frequency);
    o.frequency.exponentialRampToValueAtTime(520,t+0.4); const g=ctx.createGain(); g.gain.setValueAtTime(0.2,t); g.gain.exponentialRampToValueAtTime(0.0001,t+0.5); o.connect(g); out(g,0.2); o.start(t); l.start(t); o.stop(t+0.55); l.stop(t+0.55); },
  shot(){ const t=now(); noise(t,0.18,1800,0.9,'bandpass',0.35,0.003); noise(t,0.1,600,1,'lowpass',0.3,0.002); tone(t,900,0.08,'sine',0.06,0.001,0.1,300); },
  hit(){ const t=now(); noise(t,0.22,1100,0.8,'bandpass',0.35,0.002); drops(t+0.02,4,0.18,1100); tone(t,260,0.1,'sine',0.15,0.002,0.1,140); },
  mega(){ const t=now(); const o=ctx.createOscillator(); o.type='sawtooth'; o.frequency.setValueAtTime(160,t); o.frequency.linearRampToValueAtTime(110,t+0.6);
    const ws=ctx.createWaveShaper(); const c=new Float32Array(256); for(let i=0;i<256;i++){const x=i/128-1; c[i]=Math.tanh(x*6);} ws.curve=c;
    const f=ctx.createBiquadFilter(); f.type='bandpass'; f.frequency.value=1100; f.Q.value=1.2; const g=ctx.createGain(); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.25,t+0.03); g.gain.exponentialRampToValueAtTime(0.0001,t+0.7);
    o.connect(ws); ws.connect(f); f.connect(g); out(g,0.4); o.start(t); o.stop(t+0.75); noise(t,0.8,400,0.5,'lowpass',0.4,0.01); },
  oil(){ const t=now(); noise(t,0.25,700,3,'bandpass',0.25,0.01); tone(t+0.05,1200,0.4,'sine',0.06,0.01,0.5,2400); tone(t+0.12,2400,0.5,'sine',0.05,0.01,0.5,3600); },
  sparkle(){ const t=now(); [2093,2637,3136,4186].forEach((f,i)=>tone(t+i*0.06,f,0.35,'sine',0.06,0.003,0.5)); },
  click(){ const t=now(); tone(t,900,0.05,'sine',0.12,0.001,0.05,600); noise(t,0.03,3000,1,'highpass',0.05,0.001); },
  open(){ const t=now(); tone(t,520,0.09,'sine',0.1,0.002,0.1,780); tone(t+0.06,780,0.12,'sine',0.08,0.002,0.1); },
  build(){ const t=now(); for(let i=0;i<3;i++){ tone(t+i*0.11,180-i*20,0.12,'square',0.08,0.002,0.15,90); noise(t+i*0.11,0.08,2500,1.5,'bandpass',0.2,0.002); } tone(t+0.38,880,0.4,'triangle',0.09,0.005,0.3); tone(t+0.45,1320,0.5,'triangle',0.07,0.005,0.3); },
  up(){ const t=now(); [523,659,784,1047,1319].forEach((f,i)=>tone(t+i*0.07,f,0.4,'triangle',0.1,0.004,0.35)); },
  level(){ const t=now(); [392,523,659,784,1047].forEach((f,i)=>{ tone(t+i*0.11,f,0.6,'square',0.05,0.004,0.4); tone(t+i*0.11,f*2,0.5,'sine',0.05,0.004,0.4); }); noise(t+0.55,1.2,6000,0.5,'highpass',0.05,0.1); },
  bad(){ const t=now(); tone(t,330,0.25,'sawtooth',0.08,0.005,0.2,250); tone(t+0.22,247,0.4,'sawtooth',0.08,0.005,0.2,180); },
  clean(){ const t=now(); for(let i=0;i<3;i++) noise(t+i*0.09,0.09,3500+i*700,2,'bandpass',0.18,0.003); tone(t+0.28,1568,0.3,'sine',0.07,0.003,0.3); },
  repair(){ const t=now(); for(let i=0;i<4;i++){ tone(t+i*0.13,1200+Math.random()*300,0.07,'square',0.05,0.001,0.25,800); noise(t+i*0.13,0.05,4000,3,'bandpass',0.2,0.001); } },
  scream(){ const t=now(); const o=ctx.createOscillator(); o.type='sawtooth'; o.frequency.setValueAtTime(700,t); o.frequency.linearRampToValueAtTime(1100,t+0.25); o.frequency.linearRampToValueAtTime(800,t+0.7);
    const f1=ctx.createBiquadFilter(); f1.type='bandpass'; f1.frequency.value=1200; f1.Q.value=4; const g=ctx.createGain(); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.1,t+0.04); g.gain.exponentialRampToValueAtTime(0.0001,t+0.75);
    o.connect(f1); f1.connect(g); out(g,0.4); o.start(t); o.stop(t+0.8); },
  heli(){ const t=now(); for(let i=0;i<10;i++) noise(t+i*0.075,0.07,220,1,'lowpass',0.35,0.004); },
  wave(){ const t=now(); const n=noise(t,3,600,0.4,'lowpass',0.3,1.2); n.fl.frequency.setValueAtTime(300,t); n.fl.frequency.linearRampToValueAtTime(1600,t+1.4); n.fl.frequency.linearRampToValueAtTime(400,t+3); },
  win(){ const t=now(); [523,659,784,659,784,1047].forEach((f,i)=>tone(t+i*0.13,f,0.5,'triangle',0.1,0.004,0.35)); },
  lose(){ const t=now(); [392,370,349,330].forEach((f,i)=>tone(t+i*0.25,f,0.5,'sawtooth',0.06,0.01,0.3,f*0.97)); },
};
let hoseNode=null;
export function sfx(n,...a){ if(!ctx||!opts.sfx) return; try{ S[n]&&S[n](...a); }catch(e){} }
export function hose(on){ if(!ctx) return; if(on&&!hoseNode&&opts.sfx){ const s=ctx.createBufferSource(); s.buffer=noiseBuf; s.loop=true; const f=ctx.createBiquadFilter(); f.type='bandpass'; f.frequency.value=1400; f.Q.value=0.5; const g=ctx.createGain(); g.gain.value=0.0001; g.gain.exponentialRampToValueAtTime(0.28,now()+0.08); s.connect(f); f.connect(g); out(g,0.2); s.start(); hoseNode={s,g}; }
  else if(!on&&hoseNode){ const h=hoseNode; hoseNode=null; h.g.gain.setTargetAtTime(0.0001,now(),0.05); h.s.stop(now()+0.3); } }
// Atmosphäre je Welt
export function ambience(kind){ if(!ctx) return; if(kind===ambKind) return; ambKind=kind; ambNodes.forEach(n=>{try{n.stop()}catch(e){}}); ambNodes=[]; clearInterval(ambTimer);
  if(!kind) return;
  const bed=(f,q,type,vol)=>{ const s=ctx.createBufferSource(); s.buffer=noiseBuf; s.loop=true; const fl=ctx.createBiquadFilter(); fl.type=type; fl.frequency.value=f; fl.Q.value=q; const g=ctx.createGain(); g.gain.value=vol; s.connect(fl); fl.connect(g); g.connect(ambBus); s.start(); ambNodes.push(s); return {fl,g}; };
  const indoor = kind==='hallenbad'||kind==='liminal';
  if(indoor){ bed(420,0.4,'lowpass',0.5); const v=ctx.createGain(); v.gain.value=0.12; }
  if(kind==='freibad') bed(1800,0.3,'lowpass',0.18);
  if(kind==='strand'||kind==='alien'){ const w=bed(500,0.3,'lowpass',0.4); const l=ctx.createOscillator(); l.frequency.value=0.09; const lg=ctx.createGain(); lg.gain.value=0.3; l.connect(lg); lg.connect(w.g.gain); l.start(); ambNodes.push(l); }
  if(kind==='alien'){ const o=ctx.createOscillator(); o.type='sine'; o.frequency.value=62; const g=ctx.createGain(); g.gain.value=0.05; o.connect(g); g.connect(ambBus); o.start(); ambNodes.push(o); }
  if(kind==='liminal'){ const o=ctx.createOscillator(); o.type='sine'; o.frequency.value=58; const g=ctx.createGain(); g.gain.value=0.07; o.connect(g); g.connect(ambBus); o.start(); ambNodes.push(o); const o2=ctx.createOscillator(); o2.frequency.value=120.5; const g2=ctx.createGain(); g2.gain.value=0.02; o2.connect(g2); g2.connect(ambBus); o2.start(); ambNodes.push(o2); }
  ambTimer=setInterval(()=>{ if(!opts.amb) return; const t=now(); const r=Math.random();
    // entfernte Spritzer, Stimmengewirr, Vögel
    if(r<0.45){ const n=noise(t,0.4+Math.random()*0.4,700+Math.random()*900,0.8,'bandpass',0.06+Math.random()*0.08,0.01,ambBus); }
    if(indoor && Math.random()<0.5){ for(let i=0;i<3;i++){ const o=ctx.createOscillator(); o.type='sawtooth'; o.frequency.value=180+Math.random()*220; const f=ctx.createBiquadFilter(); f.type='bandpass'; f.frequency.value=700+Math.random()*900; f.Q.value=6; const g=ctx.createGain(); const tt=t+i*0.18+Math.random()*0.1; g.gain.setValueAtTime(0.0001,tt); g.gain.exponentialRampToValueAtTime(0.012,tt+0.05); g.gain.exponentialRampToValueAtTime(0.0001,tt+0.25); o.connect(f); f.connect(g); g.connect(ambBus); const w=ctx.createGain(); w.gain.value=0.5; g.connect(w); w.connect(verb); o.start(tt); o.stop(tt+0.3);} }
    if(!indoor && kind!=='alien' && Math.random()<0.35){ const tt=t; for(let i=0;i<3;i++){ const o=ctx.createOscillator(); o.frequency.setValueAtTime(3200+Math.random()*900,tt+i*0.12); o.frequency.exponentialRampToValueAtTime(2200+Math.random()*600,tt+i*0.12+0.08); const g=ctx.createGain(); g.gain.setValueAtTime(0.0001,tt+i*0.12); g.gain.exponentialRampToValueAtTime(0.02,tt+i*0.12+0.01); g.gain.exponentialRampToValueAtTime(0.0001,tt+i*0.12+0.09); o.connect(g); g.connect(ambBus); o.start(tt+i*0.12); o.stop(tt+i*0.12+0.1);} }
    if(kind==='alien' && Math.random()<0.3){ const o=ctx.createOscillator(); o.type='sine'; o.frequency.setValueAtTime(400+Math.random()*600,t); o.frequency.exponentialRampToValueAtTime(1600+Math.random()*1200,t+0.6); const g=ctx.createGain(); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.025,t+0.1); g.gain.exponentialRampToValueAtTime(0.0001,t+0.7); o.connect(g); g.connect(ambBus); const w=ctx.createGain(); w.gain.value=0.6; g.connect(w); w.connect(verb); o.start(t); o.stop(t+0.75); }
  },1300);
}
// Hintergrundmusik: entspannte Bossa/Lounge-Schleife
const CH=[[57,60,64,67],[62,65,69,72],[55,59,62,65],[60,64,67,71]];
function mtof(m){ return 440*Math.pow(2,(m-69)/12); }
export function music(on){ if(!ctx) return; clearInterval(musTimer); if(!on) return; const bpm=92, st=60/bpm/2; let next=now()+0.1;
  musTimer=setInterval(()=>{ while(next<now()+0.4){ const step=musStep%32, bar=Math.floor(musStep/8)%4, ch=CH[bar];
      const pl=(f,d,type,v,t)=>{ const o=ctx.createOscillator(); o.type=type; o.frequency.value=f; const g=ctx.createGain(); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(v,t+0.01); g.gain.exponentialRampToValueAtTime(0.0001,t+d); o.connect(g); g.connect(musBus); const w=ctx.createGain(); w.gain.value=0.3; g.connect(w); w.connect(verb); o.start(t); o.stop(t+d+0.05); };
      const s8=musStep%8;
      if(s8===0||s8===3||s8===6){ ch.forEach((m,i)=>{ pl(mtof(m),0.7,'triangle',0.05,next+i*0.008); pl(mtof(m+12),0.4,'sine',0.02,next); }); }
      if(s8===0) pl(mtof(ch[0]-24),0.5,'sine',0.22,next); if(s8===4) pl(mtof(ch[2]-24),0.4,'sine',0.17,next); if(s8===7) pl(mtof(ch[1]-24),0.2,'sine',0.12,next);
      if(musStep%2===1){ const s=ctx.createBufferSource(); s.buffer=noiseBuf; const f=ctx.createBiquadFilter(); f.type='highpass'; f.frequency.value=8000; const g=ctx.createGain(); g.gain.setValueAtTime(0.025,next); g.gain.exponentialRampToValueAtTime(0.0001,next+0.05); s.connect(f); f.connect(g); g.connect(musBus); s.start(next,Math.random()); s.stop(next+0.06); }
      if(s8===0||s8===5){ const s=ctx.createBufferSource(); s.buffer=noiseBuf; const f=ctx.createBiquadFilter(); f.type='bandpass'; f.frequency.value=1800; const g=ctx.createGain(); g.gain.setValueAtTime(0.06,next); g.gain.exponentialRampToValueAtTime(0.0001,next+0.08); s.connect(f); f.connect(g); g.connect(musBus); s.start(next,Math.random()); s.stop(next+0.1); }
      if(step===16||step===20){ const m=ch[3]+12; pl(mtof(m),0.5,'sine',0.04,next); }
      musStep++; next+=st; } },120);
}
export function audioSuspend(s){ if(!ctx) return; if(s) ctx.suspend(); else ctx.resume(); }
