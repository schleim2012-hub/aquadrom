// Aquadrom 2.0 – Neues Bad: nur Kasse, geschlossen bis zur feierlichen Eröffnung
import { G, HOOK, isOpen, spawnVisitor, entrance } from './game.js';
import { S, save, cur } from './state.js';
import { sfx } from './audio.js';
import { iso } from './art.js';
import { cue } from './music20.js';
const $=s=>document.querySelector(s);
let conf=[];
export function openBath(){ const W=cur(); if(W.open!==false) return; W.open=true; W.openedAt=Date.now(); save(); sfx('win'); cue('open');
  const k=W.b.find(b=>b.type==='kasse'); const p=k?iso(k.x+k.w/2,k.y+k.h/2):iso(entrance().x,entrance().y);
  for(let i=0;i<140;i++){ const a=Math.random()*Math.PI*2, v=40+Math.random()*120; conf.push({x:p.x,y:p.y-30,vx:Math.cos(a)*v,vy:-80-Math.random()*160,t:0,c:['#ff4f6a','#ffcf4a','#46d7e6','#7af0a0','#ffffff','#c86ad8'][i%6],r:Math.random()*6,s:2+Math.random()*2.5}); }
  if(G.cam){ G.camTo={x:p.x,y:p.y-20,z:Math.max(G.cam.z,1.2),t:0}; }
  G.ui.toast&&G.ui.toast('🎉 <b>Das Bad ist eröffnet!</b> Die ersten Gäste stehen schon Schlange.','good',4500);
  let n=0; const go=()=>{ if(n++<5){ spawnVisitor(false); setTimeout(go,700); } }; setTimeout(go,900);
  $('#open20')&&$('#open20').remove(); G.ui.refresh&&G.ui.refresh(); }
const _oi=HOOK.tick.length;
HOOK.tick.push(dt=>{ const closed=!isOpen(); let h=$('#open20'); if(closed&&!G.mini&&!G.ego&&!G.build){ if(!h){ h=document.createElement('button'); h.id='open20'; h.textContent='🎟️ Tippe auf die Kasse und eröffne dein Bad!'; h.onclick=()=>{ const k=cur().b.find(b=>b.type==='kasse'); if(k&&G.ui.select){ G.ui.select(k); const p=iso(k.x+k.w/2,k.y+k.h/2); G.camTo={x:p.x,y:p.y,z:Math.max(G.cam.z,1.1),t:0}; } }; const hud=document.getElementById('hud'); hud&&hud.appendChild(h); } h.style.display=G.sel?'none':''; } else if(h) h.remove();
  // Kamerafahrt
  if(G.camTo){ const c=G.camTo; c.t+=dt; const k=Math.min(1,dt*3.2); G.cam.x+=(c.x-G.cam.x)*k; G.cam.y+=(c.y-G.cam.y)*k; G.cam.z+=(c.z-G.cam.z)*k; if(c.t>1.6) G.camTo=null; }
  for(const f of conf){ f.t+=dt; f.vy+=260*dt; f.vx*=0.985; f.x+=f.vx*dt; f.y+=f.vy*dt; f.r+=dt*8; } conf=conf.filter(f=>f.t<2.6); });
HOOK.draw.push((c,t)=>{ for(const f of conf){ c.save(); c.translate(f.x,f.y); c.rotate(f.r); c.globalAlpha=Math.min(1,(2.6-f.t)*1.5); c.fillStyle=f.c; c.fillRect(-f.s,-f.s*0.5,f.s*2,f.s); c.restore(); } });
HOOK.tick[_oi].always=true;
