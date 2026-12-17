// Aquadrom 2.0 – Rutschen: Gäste rutschen sichtbar, Markierung der nächsten Kachel
import { G, HOOK } from './game.js';
import { cur } from './state.js';
import * as SL from './slide20.js';
import * as SP from './sprites.js';
import { sfx } from './audio.js';
import * as THREE from '../lib/three.module.js';
const curves=new Map();
export function curveOf(b){ const lb=b.slide&&b.slide.land?cur().b.find(x=>x.id===b.slide.land):null; const key=b.id+'|'+(b.lvl||1)+'|'+b.x+','+b.y+','+(b.rot||0)+'|'+(b.slide?b.slide.segs.join(''):'')+'|'+(lb?lb.id:''); let c=curves.get(b.id); if(c&&c.key===key) return c.curve; const pts=SL.path3d(b,lb); const curve=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0],p[1],p[2])),false,'catmullrom',0.4); curves.set(b.id,{key,curve}); return curve; }
// Gäste auf der Rutsche (in der Figuren-Erfassung -> echte Tiefe im 3D-Bild)
HOOK.figs.push((c,t)=>{ if(!G.v20) return; const W=cur(); for(const v of G.vis){ if(!v.hide||v.act!=='rbau'||v.gone) continue; const b=W.b.find(x=>x.id===v.target); if(!b||!b.slide||!b.slide.land) continue; const k=v.timer/v.dur; if(k<0.35) continue; const u=Math.min(1,(k-0.35)/0.6); const e=u*u*(3-2*u); const cv=curveOf(b); const p=cv.getPointAt(Math.min(0.999,e)); const tg=cv.getTangentAt(Math.min(0.999,e));
    const gx=p.x/SL.T, gy=p.z/SL.T; const s=G.api.iso(gx,gy); const dir=Math.abs(tg.x)>Math.abs(tg.z)?(tg.x>0?1:3):(tg.z>0?0:2); const id=SP.castId(v); SP.drawChar(c,id,s.x,s.y,{t,anim:u>0.97?'swim':'sit',dir:dir===0||dir===3?0:1,seed:v.id,lift:Math.max(0,p.y+0.04+(b.lvl>=3?-0.05:0))});
    if(u>0.96&&!v._spl){ v._spl=1; sfx('plop'); } if(u<0.5) v._spl=0; } });
// Markierung: wo das nächste Segment hinkommt
HOOK.draw.push((c,t)=>{ const b=G.sel; if(!b||b.type!=='rbau'||(b.slide&&b.slide.land)) return; const n=SL.layout(b).next; const iso=G.api.iso; const p=[iso(n.x,n.y),iso(n.x+1,n.y),iso(n.x+1,n.y+1),iso(n.x,n.y+1)]; c.save(); c.globalAlpha=0.45+0.3*Math.sin(t*5); c.fillStyle='#ffd23f'; c.strokeStyle='#ffffff'; c.lineWidth=2; c.beginPath(); p.forEach((q,i)=>i?c.lineTo(q.x,q.y):c.moveTo(q.x,q.y)); c.closePath(); c.fill(); c.stroke(); c.restore(); });
