// Aquadrom 1.1 – Figuren als gebackene Low-Poly-Sprites
import * as BK from './bake.js';
import { guestSpec, staffSpec, SPANNER_SPEC } from './looks.js';
import { person as person2d, ellipse, bubble, iso } from './art.js';
const U=39.19;
export function specOf(p){ if(p.staff) return staffSpec(p.staff,p.look); return guestSpec(p.look,p.fem,p.fkk); }
export function person3d(c,x,y,p,t){ const pose=p.pose||(p.state==='walk'?'walk':'stand'); let fr=0; if(pose==='walk') fr=((Math.floor((p.phase||0)*9/(Math.PI/2))%4)+4)%4; else if(pose==='stand') fr=(Math.floor(t*0.8+(p.id||0))%2)*0; else if(pose==='swim') fr=Math.floor((p.phase||0)*3)%4;
  const s=BK.charSprite(specOf(p),pose,fr,p.back?'b':'f');
  if(!s){ if(pose==='walk'||pose==='stand') person2d(c,x,y,p,t); return; } BK.draw(c,s,x,y,p.dir<0,p.scale||1); }
export function swimmer3d(c,v,t){ const s0=iso(v.gx,v.gy); const x=s0.x, y=s0.y+5; const s=BK.charSprite(specOf(v),'swim',Math.floor((v.phase||0)*3)%4,v.back?'b':'f');
  c.strokeStyle='rgba(255,255,255,0.65)'; c.lineWidth=1; c.beginPath(); c.ellipse(x,y+1,9+Math.sin(t*3+v.id)*1.2,3.6,0,0,7); c.stroke();
  if(!s) return false; const sink=(v.look&&v.look.kid)?19:29; BK.draw(c,s,x,y+sink,v.dir<0,1,0.35); c.save(); c.beginPath(); c.rect(x-44,y-90,88,90); c.clip(); BK.draw(c,s,x,y+sink,v.dir<0); c.restore();
  if(v.drown){ for(let i=0;i<4;i++){ const ph=(t*2+i/4)%1; c.strokeStyle=`rgba(255,255,255,${1-ph})`; c.beginPath(); c.arc(x,y,4+ph*12,0,7); c.stroke(); } } return true; }
export function lying3d(c,v,t){ const b=v.bref; const L=b.lvl||1; const s=BK.charSprite(specOf(v),'lie',(v.id%3===0)?3:0,'f'); if(!s) return false; const p=iso(b.x+0.9,b.y+0.5); BK.draw(c,s,p.x,p.y-(L===1?0.4:0.26)*U,false); return true; }
export function sitting3d(c,v,t){ const b=v.bref; const s=BK.charSprite(specOf(v),'sit',0,'f'); if(!s) return false; const p=iso(b.x+0.5,b.y+0.52); BK.draw(c,s,p.x,p.y-0.1*U,true); return true; }
export function tub3d(c,v,t,surf,sink){ const p=iso(v.gx,v.gy); const s=BK.charSprite(specOf(v),'stand',0,v.id%2?'f':'b'); if(!s) return false; c.save(); c.beginPath(); c.rect(p.x-40,p.y-surf-90,80,90); c.clip(); BK.draw(c,s,p.x,p.y-surf+sink*1.17,v.id%3===0); c.restore(); return true; }
export function spanner3d(c,sp,t,noMarker){ const p=iso(sp.gx,sp.gy); const s=BK.charSprite(SPANNER_SPEC(!!sp.papa),'peek',Math.floor((sp.peek||0)*2)%4,'f'); if(!s) return false; BK.draw(c,s,p.x,p.y,((sp.gx*7+sp.gy*3)|0)%2===1,sp.papa?1.08:1);
  if(sp.papa&&Math.sin(t*7)>0.9){ ellipse(c,p.x+10,p.y-34,9,9,'rgba(255,255,255,0.85)'); }
  if(noMarker) return true; const pul=0.5+0.5*Math.sin(t*8); c.fillStyle=`rgba(255,60,60,${0.6+0.4*pul})`; c.beginPath(); c.moveTo(p.x,p.y-72); c.lineTo(p.x-7,p.y-60); c.lineTo(p.x+7,p.y-60); c.closePath(); c.fill(); c.fillStyle='#fff'; c.font='bold 9px sans-serif'; c.textAlign='center'; c.fillText('!',p.x,p.y-62);
  if(sp.said) bubble(c,p.x,p.y-64,sp.said.text,{size:8}); return true; }
export function robot3d(c,s,t){ const p=iso(s.gx,s.gy); const sp=BK.propSprite('robot',1,2.2); if(!sp) return false; BK.draw(c,sp,p.x,p.y+2,Math.sin(t*0.5+s.id)>0); c.strokeStyle='rgba(255,255,255,0.5)'; c.beginPath(); c.ellipse(p.x,p.y+3,14+Math.sin(t*4)*2,6,0,0,7); c.stroke(); return true; }
