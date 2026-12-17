// Aquadrom 2.0 – Rutschen-Baukasten: Starturm + Segmente (Gerade, Kurve, Gefälle) + Landebecken
// Daten: b.slide = { segs:['g','l','r','f',…], land:<id des Landebeckens>|null }
import { BUILD } from './data.js';
export const T=1.6;
export const DIRS=[[0,1],[1,0],[0,-1],[-1,0]]; // 0=+y (vorne), 1=+x, 2=-y, 3=-x
export const SEG={ g:{name:'Gerade',drop:0.35,ic:'⬆'}, l:{name:'Kurve links',drop:0.45,ic:'↰'}, r:{name:'Kurve rechts',drop:0.45,ic:'↱'}, f:{name:'Gefälle',drop:1.1,ic:'⤵'} };
export const SEG_COST=120, LAND_MAX=1.3;
export function towerH(b){ return [4.2,5.6,7.0][(b.lvl||1)-1]||4.2; }
function exitCell(b){ const d=b.rot&3; if(d===0) return {x:b.x+1,y:b.y+2,d}; if(d===1) return {x:b.x+2,y:b.y,d}; if(d===2) return {x:b.x,y:b.y-1,d}; return {x:b.x-1,y:b.y+1,d}; }
// Verlauf: Kacheln mit Höhe und Richtung
export function layout(b){ const s=b.slide||{segs:[]}; let {x,y,d}=exitCell(b); let h=towerH(b); const cells=[]; for(const k of s.segs){ const S=SEG[k]||SEG.g; const din=d; if(k==='l') d=(d+1)&3; if(k==='r') d=(d+3)&3; const h0=h; h=Math.max(0.6,h-S.drop); cells.push({x,y,k,din,dout:d,h0,h1:h}); x+=DIRS[d][0]; y+=DIRS[d][1]; }
  return {cells,next:{x,y,d},h}; }
// Landebecken (2x2): zwei Kandidaten, die die nächste Kachel enthalten
export function landCandidates(b){ const {x,y,d}=layout(b).next; if(d===0) return [{x,y},{x:x-1,y}]; if(d===2) return [{x,y:y-1},{x:x-1,y:y-1}]; if(d===1) return [{x,y},{x,y:y-1}]; return [{x:x-1,y},{x:x-1,y:y-1}]; }
// 3D-Pfad (Weltkoordinaten in Metern): Punkte vom Turm bis ins Landebecken
export function path3d(b,landB){ const L=layout(b); const H=towerH(b); const pts=[]; const e=exitCell(b); const dv=DIRS[e.d];
  const cx=(e.x+0.5-dv[0])*T, cz=(e.y+0.5-dv[1])*T; pts.push([cx-dv[0]*0.1,H+0.25,cz-dv[1]*0.1]); pts.push([cx+dv[0]*T*0.45,H+0.1,cz+dv[1]*T*0.45]);
  for(const c of L.cells){ const di=DIRS[c.din], dd=DIRS[c.dout]; const mx=(c.x+0.5)*T, mz=(c.y+0.5)*T; if(c.din!==c.dout){ pts.push([mx-di[0]*T*0.25,(c.h0*0.7+c.h1*0.3),mz-di[1]*T*0.25]); pts.push([mx+dd[0]*T*0.25,(c.h0*0.3+c.h1*0.7),mz+dd[1]*T*0.25]); } else pts.push([mx,(c.h0+c.h1)/2,mz]); }
  if(landB){ const n=L.next, dn=DIRS[n.d]; const ex=(n.x+0.5)*T, ez=(n.y+0.5)*T; pts.push([ex-dn[0]*T*0.45,L.h*0.55+0.15,ez-dn[1]*T*0.45]); pts.push([ex,0.18,ez]); pts.push([ex+dn[0]*0.8,-0.25,ez+dn[1]*0.8]); }
  else { const last=pts[pts.length-1]; pts.push([last[0]+dv[0]*0.01,last[1]-0.01,last[2]+dv[1]*0.01]); }
  return pts; }
export function tilesOf(b){ return layout(b).cells.map(c=>({x:c.x,y:c.y})); }
