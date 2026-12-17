// Aquadrom 2.0 – 3D-Welt (Diorama-Look): Boden, Sockel, Wände mit Deko, Außengelände, Becken (verbindbar), Gebäude
import * as THREE from '../lib/three.module.js';
import { RoundedBoxGeometry } from '../lib/RoundedBoxGeometry.js';
import { BUILD } from './data.js';
import { hasBasin, poolArea } from './buildings.js';
import * as TX from './tex20.js';
import { buildDeco, sockelTex } from './deco20.js';
export const T=1.6; // Meter pro Kachel
const Q=4; // Zellen pro Kachel (Becken-Raster)
const R=Math.random;
const MC=new Map();
export function M(col,o={}){ const k=col+JSON.stringify(o,(k,v)=>v&&v.isTexture?v.uuid:v); let m=MC.get(k); if(!m){ m=new THREE.MeshStandardMaterial(Object.assign({color:col,roughness:0.62},o)); MC.set(k,m); } return m; }
export function texM(t,o={}){ return M('#ffffff',Object.assign({map:t,normalMap:t.userData.normal||null},o)); }
export function box(w,h,d,mat,x,y,z,grp,o={}){ const g=o.r?new RoundedBoxGeometry(w,h,d,2,Math.min(o.r,w/2,h/2,d/2)):new THREE.BoxGeometry(w,h,d); const m=new THREE.Mesh(g,mat); m.position.set(x,y,z); m.castShadow=o.cast!==false; m.receiveShadow=true; grp.add(m); return m; }
export function cyl(r1,r2,h,mat,x,y,z,grp,seg=16){ const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,seg),mat); m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; grp.add(m); return m; }
export function plane(w,h,mat,grp){ const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat); m.receiveShadow=true; grp.add(m); return m; }
// Quad-Builder (merged) für Boden/Wände
class QB{ constructor(){ this.p=[]; this.n=[]; this.u=[]; this.i=[]; }
  quad(a,b,c,d,nrm,uvs){ const o=this.p.length/3; for(const v of [a,b,c,d]) this.p.push(v[0],v[1],v[2]); for(let k=0;k<4;k++) this.n.push(nrm[0],nrm[1],nrm[2]); for(const q of uvs) this.u.push(q[0],q[1]); this.i.push(o,o+1,o+2,o,o+2,o+3); }
  geo(){ const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2)); g.setIndex(this.i); return g; } }
// ---------- Welt-Themen ----------
export const THEME={
  hallenbad:{ bg:'radial-gradient(ellipse at 50% 40%, #fbf4e6 0%, #e9dcc6 55%, #c9b79a 100%)', floor:()=>TX.tiles('hbF3',{n:6,cols:['#e6edf0','#dde6ea','#ebf0f2'],accent:'#9cc2de',accentP:0.03,vary:0.05,grout:'#aebdc6',chip:0.04,dirt:0.08}), tileSize:1.6, wall:'#efe2c6', band:()=>TX.tiles('hbW',{n:6,cols:['#3f86b8','#f3f1ea'],pattern:'mosaic',grout:'#c9c2b0',gloss:0.22}), trim:'#2f5f8f', cap:'#e8dcc2', base:'#cdbb98', baseTop:'grass', light:'#ffe6c0', sun:2.7, hemi:['#fff3e0','#9a8f80',1.05], exp:1.05, indoor:true, wallH:3.2, wallOut:1.5, poolTile:['#3f8fc8','#5aa2d4'], poolGrout:'#2f6f9e', rim:'#e2d5b8' },
  freibad:{ bg:'radial-gradient(ellipse at 50% 35%, #fff6dc 0%, #d9ecd0 55%, #9cc48f 100%)', floor:()=>TX.grass('fbF','#5f9c3a','#86c450'), tileSize:3.2, base:'#8a6a48', baseTop:'grass', light:'#ffe6bc', sun:3.0, hemi:['#f0f4e8','#6a7a3a',1.0], exp:1.0, padB:4.2, padF:1.3, poolTile:['#3aa8e0','#55b8ea'], poolGrout:'#2f86b8', rim:'#efe8d8', deck:()=>TX.pavers('fbD','#e8dcc4') },
  strand:{ bg:'linear-gradient(180deg, #ffd9a8 0%, #ffeccc 40%, #a8e2ef 100%)', floor:()=>TX.sand('stF','#ecd39c'), tileSize:3.2, base:'#d8b878', baseTop:'sand', light:'#ffdcae', sun:3.1, hemi:['#fff2dc','#c0a070',1.05], exp:1.0, padB:3.6, padF:1.2, sea:'#2a9fd0', poolTile:['#3fb8e6','#6ac8ee'], poolGrout:'#2f8fb8', rim:'#f2e6cc', deck:()=>TX.planks('stD','#c89a64',{nails:true}) },
  alien:{ bg:'radial-gradient(circle at 14% 20%, #ffb37a 0, #e0603a 2.6%, rgba(0,0,0,0) 2.9%), radial-gradient(circle at 86% 16%, #b8f0ff 0, #5aa0e0 1.7%, rgba(0,0,0,0) 2%), radial-gradient(circle at 74% 30%, #ff8af0 0, #a040c0 0.8%, rgba(0,0,0,0) 1%), radial-gradient(1px 1px at 30% 12%, #fff, rgba(0,0,0,0)), radial-gradient(1px 1px at 55% 8%, #fff, rgba(0,0,0,0)), radial-gradient(1.5px 1.5px at 66% 22%, #fff, rgba(0,0,0,0)), radial-gradient(1px 1px at 8% 40%, #fff, rgba(0,0,0,0)), radial-gradient(1px 1px at 92% 44%, #fff, rgba(0,0,0,0)), radial-gradient(1.5px 1.5px at 40% 30%, #fff, rgba(0,0,0,0)), radial-gradient(ellipse at 50% 30%, #4a2a7a 0%, #24104a 60%, #0c0620 100%)', floor:()=>TX.sand('alF2','#7a589e',{glow:true}), tileSize:3.2, base:'#4a3266', baseTop:'sand', light:'#e8d4ff', sun:2.2, hemi:['#c8a8ff','#30205a',1.15], exp:1.02, padB:3.6, padF:1.2, sea:'#1fd8c0', poolTile:['#2fd8c8','#7af0e0'], poolGrout:'#1a9a9a', rim:'#c8b0e8', deck:()=>TX.tiles('alD',{n:3,cols:['#5a3a82','#6a4a92'],grout:'#59ffe9',gloss:0.25}) },
  liminal:{ bg:'radial-gradient(ellipse at 50% 38%, #4a6a86 0%, #233d58 55%, #0f1f33 100%)', floor:()=>TX.tiles('liF2',{n:4,cols:['#f1ebd4','#ebe4ca','#eee7cf'],grout:'#9c9578',gw:11,gloss:0.22,vary:0.05,dirt:0.09,chip:0.02}), tileSize:1.6, wall:'#eee6cf', band:()=>TX.tiles('liW2',{n:4,cols:['#f2ebd5','#e9e2ca'],grout:'#9c9578',gw:11,gloss:0.25,vary:0.04,dirt:0.06}), trim:'#8fd4cc', cap:'#ece4cc', base:'#d6cfb6', baseTop:'tile', light:'#f0dc94', sun:1.6, hemi:['#e8dfa8','#5e5a44',1.0], exp:0.84, indoor:true, wallH:4.2, wallOut:3.2, liminal:true, poolTile:['#7fd6dc','#a2e4e8'], poolGrout:'#7ccfd8', rim:'#f4f4ef' } };
// ---------- Wasser ----------
export function waterMaterial(col='#2fb8e0',op=0.72){ const n=TX.waterNormal(); const m=new THREE.MeshPhysicalMaterial({color:col,transparent:true,opacity:op,roughness:0.06,metalness:0,normalMap:n,normalScale:new THREE.Vector2(0.55,0.55),clearcoat:1,clearcoatRoughness:0.05,depthWrite:false,envMapIntensity:1.2}); m.userData.n=n; m.userData.water=true; return m; }
// ---------- Becken-Raster ----------
export function poolCells(W,wd){ const gw=wd.gw*Q, gh=wd.gh*Q; const cells=new Float32Array(gw*gh); const owner=new Int32Array(gw*gh).fill(-1);
  for(const b of W.b){ if(!hasBasin(b.type)||['whirl','eiswasser'].includes(b.type)) continue; if(b.buildEnd&&b.buildEnd>Date.now()) continue; const [ax,ay,bx,by]=poolArea(b); const dep=b.type==='kinder'?0.45:b.type==='becken_k'?0.95:b.type==='sprung'?2.6:1.35;
    const i0=Math.round(ax*Q), j0=Math.round(ay*Q), i1=Math.round(bx*Q), j1=Math.round(by*Q); for(let j=j0;j<j1;j++) for(let i=i0;i<i1;i++){ if(i<0||j<0||i>=gw||j>=gh) continue; const k=j*gw+i; cells[k]=Math.max(cells[k],dep); owner[k]=b.id; } }
  // verbundene Becken: Lücken zwischen direkt angrenzenden Becken auffüllen (sauberer, durchgehender Rand)
  for(const b of W.b){ if(!b.joined) continue; }
  const fill=(i,j,dep,id)=>{ const k=j*gw+i; if(!cells[k]){ cells[k]=dep; owner[k]=id; } };
  for(let pass=0;pass<2;pass++) for(let j=0;j<gh;j++) for(let i=0;i<gw;i++){ const k=j*gw+i; if(cells[k]) continue; // schmale Stege (<=3 Zellen) zwischen zwei Becken schließen
    for(const [dx,dy] of [[1,0],[0,1]]){ let a=-1,bb=-1; for(let s=1;s<=3;s++){ const ii=i-dx*s, jj=j-dy*s; if(ii<0||jj<0) break; if(cells[jj*gw+ii]){ a=s; break; } } for(let s=1;s<=3;s++){ const ii=i+dx*(s-1)+dx, jj=j+dy*(s-1)+dy; if(ii>=gw||jj>=gh) break; if(cells[jj*gw+ii]){ bb=s; break; } } if(a>0&&bb>0&&a+bb<=4){ const k1=(j-dy*a)*gw+(i-dx*a), k2=(j+dy*bb)*gw+(i+dx*bb); if(owner[k1]!==owner[k2]&&W.b.find(x=>x.id===owner[k1])?.joinWith!==undefined||jointOK(W,owner[k1],owner[k2])) fill(i,j,Math.min(cells[k1],cells[k2]),owner[k1]); } } }
  return {cells,owner,gw,gh}; }
function jointOK(W,a,b){ if(a<0||b<0||a===b) return false; const A=W.b.find(x=>x.id===a), B=W.b.find(x=>x.id===b); if(!A||!B) return false; // Footprints berühren sich?
  return !(A.x+A.w<B.x||B.x+B.w<A.x||A.y+A.h<B.y||B.y+B.h<A.y); }
export function isWater(PC,x,z){ const i=Math.floor(x/T*Q), j=Math.floor(z/T*Q); if(i<0||j<0||i>=PC.gw||j>=PC.gh) return 0; return PC.cells[j*PC.gw+i]; }
// ---------- Umgebung ----------
export const ENV21={on:true};
export function buildEnv(wd,land,W,grp,upd,PC,o={}){ const th=THEME[wd.id]||THEME.hallenbad; const [lx0,ly0,lx1,ly1]=land; const X0=lx0*T, Z0=ly0*T, X1=lx1*T, Z1=ly1*T;
  // Boden (ohne Wasserzellen)
  const fq=new QB(); const s=th.tileSize; const cw=T/Q;
  for(let j=ly0*Q;j<ly1*Q;j++){ let i=lx0*Q; while(i<lx1*Q){ if(PC.cells[j*PC.gw+i]){ i++; continue; } let e=i; while(e<lx1*Q&&!PC.cells[j*PC.gw+e]) e++; const x0=i*cw, x1=e*cw, z0=j*cw, z1=(j+1)*cw; fq.quad([x0,0,z0],[x0,0,z1],[x1,0,z1],[x1,0,z0],[0,1,0],[[x0/s,-z0/s],[x0/s,-z1/s],[x1/s,-z1/s],[x1/s,-z0/s]]); i=e; } }
  const ft=th.floor(); const floor=new THREE.Mesh(fq.geo(),texM(ft,{roughness:th.indoor?0.28:0.95,normalScale:new THREE.Vector2(0.6,0.6)})); floor.receiveShadow=true; grp.add(floor);
  // Holz/Pflaster-Deck um Becken (Außenwelten)
  if(th.deck){ const dq=new QB(); const dt=th.deck(); for(const b of W.b){ if(!hasBasin(b.type)||b.buildEnd&&b.buildEnd>Date.now()) continue; const x0=b.x*T,z0=b.y*T,x1=(b.x+b.w)*T,z1=(b.y+b.h)*T; // Deck nur außerhalb Wasser – per Zellen
      for(let j=b.y*Q;j<(b.y+b.h)*Q;j++){ let i=b.x*Q; while(i<(b.x+b.w)*Q){ if(PC.cells[j*PC.gw+i]){ i++; continue; } let e=i; while(e<(b.x+b.w)*Q&&!PC.cells[j*PC.gw+e]) e++; const a0=i*cw,a1=e*cw,c0=j*cw,c1=(j+1)*cw; dq.quad([a0,0.012,c0],[a0,0.012,c1],[a1,0.012,c1],[a1,0.012,c0],[0,1,0],[[a0/1.6,-c0/1.6],[a0/1.6,-c1/1.6],[a1/1.6,-c1/1.6],[a1/1.6,-c0/1.6]]); i=e; } } }
    if(dq.p.length){ const dm=new THREE.Mesh(dq.geo(),texM(dt,{roughness:0.8})); dm.receiveShadow=true; grp.add(dm); } }
  buildPools(th,W,grp,upd,PC,land);
  // Sockel (Diorama)
  const th2w=0.3; const padB=th.indoor?(th.wallOut||0.18)+th2w+0.07:(th.padB||0.55), padF=th.indoor?0.55:(th.padF||0.55), bh=2.4; const bx0=X0-padB, bz0=Z0-padB, bx1=X1+padF, bz1=Z1+padF;
  const sideT=sockelTex(wd,th); const NOS=!o.ego&&ENV21.on;
  const sideM=texM(sideT,{roughness:0.9}); const sk=new THREE.Group(); if(!NOS) grp.add(sk);
  const sides=[[bx1-bx0,(bx0+bx1)/2,bz1,0],[bz1-bz0,bx1,(bz0+bz1)/2,Math.PI/2],[bx1-bx0,(bx0+bx1)/2,bz0,Math.PI],[bz1-bz0,bx0,(bz0+bz1)/2,-Math.PI/2]];
  for(const [L,x,z,ry] of sides){ if(wd.id==='strand'||wd.id==='alien'){ if(ry===Math.PI/2) continue; } const q=sideT.clone(); q.needsUpdate=true; q.repeat.set(L/5,1); const m=new THREE.Mesh(new THREE.PlaneGeometry(L,bh),texM(q,{roughness:0.9})); m.position.set(x,-bh/2,z); m.rotation.y=ry; sk.add(m); }
  // Randstreifen (Gras/Sand/Fliese) zwischen Land und Sockelkante
  const rimTop=th.indoor?th.floor():th.baseTop==='grass'?TX.grass('rim'+wd.id,'#5f9c3a','#7fbf4a'):th.floor(); const rs=th.indoor?th.tileSize:3;
  const rq=new QB(); const ring=[[bx0,bz0,bx1,Z0],[bx0,Z1,bx1,bz1],[bx0,Z0,X0,Z1],[X1,Z0,bx1,Z1]]; for(const [a0,c0,a1,c1] of ring){ if((wd.id==='strand'||wd.id==='alien')&&a0===X1) continue; rq.quad([a0,0,c0],[a0,0,c1],[a1,0,c1],[a1,0,c0],[0,1,0],[[a0/rs,-c0/rs],[a0/rs,-c1/rs],[a1/rs,-c1/rs],[a1/rs,-c0/rs]]); }
  const rimM=new THREE.Mesh(rq.geo(),texM(rimTop,{roughness:th.indoor?0.28:0.95,normalScale:new THREE.Vector2(0.6,0.6)})); rimM.receiveShadow=true; rimM.position.y=-0.005; if(!NOS||th.indoor) grp.add(rimM);
  // Sockel-Kante (Abschlussleiste)
  const edgeM=M(TX.shade(th.base,0.15).replace('rgb','rgb'),{roughness:0.8}); for(const [L,x,z,ry] of sides){ if((wd.id==='strand'||wd.id==='alien')&&ry===Math.PI/2) continue; const e=box(L+0.1,0.16,0.12,edgeM,x,-0.06,z,sk,{r:0.04}); e.rotation.y=ry; }
  const geom={X0,Z0,X1,Z1,bx0,bz0,bx1,bz1,oB:th.wallOut||0.18,doors:[]};
  if(th.indoor) buildWalls(wd,th,land,grp,upd,o,geom);
  else if(wd.id!=='freibad') buildBeachEdge(wd,th,land,grp,upd);
  buildDeco(wd,th,land,W,grp,upd,PC,o,geom);
  return th; }
// ---------- Becken ----------
function depthTint(g){ const p=g.attributes.position, n=p.count, c=new Float32Array(n*3); const d=new THREE.Color('#3e6a9e'); for(let i=0;i<n;i++){ const t=Math.min(1,Math.max(0,(-p.getY(i)-0.25)/1.7)); c[i*3]=1+(d.r-1)*t; c[i*3+1]=1+(d.g-1)*t; c[i*3+2]=1+(d.b-1)*t; } g.setAttribute('color',new THREE.BufferAttribute(c,3)); }
function buildPools(th,W,grp,upd,PC,land){ const {cells,gw,gh}=PC; const cw=T/Q; let any=false; for(let k=0;k<cells.length;k++) if(cells[k]){ any=true; break; } if(!any) return;
  const bq=new QB(), wq=new QB(), sq=new QB(), cop=new QB(); const D=(i,j)=>(i<0||j<0||i>=gw||j>=gh)?0:cells[j*gw+i];
  for(let j=0;j<gh;j++) for(let i=0;i<gw;i++){ const d=D(i,j); if(!d) continue; const x0=i*cw,x1=x0+cw,z0=j*cw,z1=z0+cw;
    bq.quad([x0,-d,z0],[x0,-d,z1],[x1,-d,z1],[x1,-d,z0],[0,1,0],[[x0/0.8,-z0/0.8],[x0/0.8,-z1/0.8],[x1/0.8,-z1/0.8],[x1/0.8,-z0/0.8]]);
    sq.quad([x0,-0.14,z0],[x0,-0.14,z1],[x1,-0.14,z1],[x1,-0.14,z0],[0,1,0],[[x0/4,-z0/4],[x0/4,-z1/4],[x1/4,-z1/4],[x1/4,-z0/4]]);
    // Wände zu Nachbarn mit weniger Tiefe
    const nb=[[0,-1],[0,1],[-1,0],[1,0]]; for(const [dx,dy] of nb){ const dn=D(i+dx,j+dy); if(dn>=d) continue; const top=-dn; let a,b,n; if(dy===-1){ a=[x1,top,z0]; b=[x0,top,z0]; n=[0,0,1]; } else if(dy===1){ a=[x0,top,z1]; b=[x1,top,z1]; n=[0,0,-1]; } else if(dx===-1){ a=[x0,top,z0]; b=[x0,top,z1]; n=[1,0,0]; } else { a=[x1,top,z1]; b=[x1,top,z0]; n=[-1,0,0]; }
      const u0=(dx?a[2]:a[0])/0.8, u1=(dx?b[2]:b[0])/0.8; wq.quad([a[0],-d,a[2]],[b[0],-d,b[2]],[b[0],top,b[2]],[a[0],top,a[2]],n,[[u0,-d/0.8],[u1,-d/0.8],[u1,top/0.8],[u0,top/0.8]]);
      if(dn===0){ // Beckenrand (Kopfstein) außen
        const r=0.28, h=0.12; let q; if(dy===-1) q=[x0-(D(i-1,j-1)||D(i-1,j)?0:0),z0-r,x1,z0]; else if(dy===1) q=[x0,z1,x1,z1+r]; else if(dx===-1) q=[x0-r,z0,x0,z1]; else q=[x1,z0,x1+r,z1];
        const [a0,c0,a1,c1]=q; cop.quad([a0,h,c0],[a0,h,c1],[a1,h,c1],[a1,h,c0],[0,1,0],[[a0/0.6,-c0/0.6],[a0/0.6,-c1/0.6],[a1/0.6,-c1/0.6],[a1/0.6,-c0/0.6]]);
        // Seitenflächen des Randsteins (zum Wasser)
        if(dy===-1) cop.quad([x1,h,z0],[x0,h,z0],[x0,-0.02,z0],[x1,-0.02,z0],[0,0,1],[[0,0],[1,0],[1,0.1],[0,0.1]]); else if(dy===1) cop.quad([x0,h,z1],[x1,h,z1],[x1,-0.02,z1],[x0,-0.02,z1],[0,0,-1],[[0,0],[1,0],[1,0.1],[0,0.1]]); else if(dx===-1) cop.quad([x0,h,z0],[x0,h,z1],[x0,-0.02,z1],[x0,-0.02,z0],[1,0,0],[[0,0],[1,0],[1,0.1],[0,0.1]]); else cop.quad([x1,h,z1],[x1,h,z0],[x1,-0.02,z0],[x1,-0.02,z1],[-1,0,0],[[0,0],[1,0],[1,0.1],[0,0.1]]);
        if(dy===1) cop.quad([x0,h,z1+r],[x1,h,z1+r],[x1,0,z1+r],[x0,0,z1+r],[0,0,1],[[0,0],[1,0],[1,0.1],[0,0.1]]); if(dx===1) cop.quad([x1+r,h,z1],[x1+r,h,z0],[x1+r,0,z0],[x1+r,0,z1],[1,0,0],[[0,0],[1,0],[1,0.1],[0,0.1]]); } } }
  // Ecken der Randsteine füllen
  for(let j=0;j<gh;j++) for(let i=0;i<gw;i++){ if(D(i,j)) continue; const r=0.28,h=0.12; const x0=i*cw,z0=j*cw; if(D(i+1,j+1)&&!D(i+1,j)&&!D(i,j+1)) cop.quad([x0+cw-r,h,z0+cw-r],[x0+cw-r,h,z0+cw],[x0+cw,h,z0+cw],[x0+cw,h,z0+cw-r],[0,1,0],[[0,0],[0,1],[1,1],[1,0]]); if(D(i-1,j+1)&&!D(i-1,j)&&!D(i,j+1)) cop.quad([x0,h,z0+cw-r],[x0,h,z0+cw],[x0+r,h,z0+cw],[x0+r,h,z0+cw-r],[0,1,0],[[0,0],[0,1],[1,1],[1,0]]); if(D(i+1,j-1)&&!D(i+1,j)&&!D(i,j-1)) cop.quad([x0+cw-r,h,z0],[x0+cw-r,h,z0+r],[x0+cw,h,z0+r],[x0+cw,h,z0],[0,1,0],[[0,0],[0,1],[1,1],[1,0]]); if(D(i-1,j-1)&&!D(i-1,j)&&!D(i,j-1)) cop.quad([x0,h,z0],[x0,h,z0+r],[x0+r,h,z0+r],[x0+r,h,z0],[0,1,0],[[0,0],[0,1],[1,1],[1,0]]); }
  const pt=TX.tiles('pool'+th.poolTile.join(),{n:4,cols:th.poolTile,grout:th.poolGrout,gloss:0.2,vary:0.05});
  const bg=bq.geo(); depthTint(bg); const bot=new THREE.Mesh(bg,texM(pt,{roughness:0.35,vertexColors:true})); bot.receiveShadow=true; grp.add(bot);
  const wg=wq.geo(); depthTint(wg); const wal=new THREE.Mesh(wg,texM(pt,{roughness:0.35,side:THREE.DoubleSide,vertexColors:true})); wal.receiveShadow=true; grp.add(wal);
  const ct=TX.pavers('cop'+th.rim,th.rim,{n:2}); const cm=new THREE.Mesh(cop.geo(),texM(ct,{roughness:0.55})); cm.receiveShadow=true; cm.castShadow=true; grp.add(cm);
  // Kaustik auf dem Boden (additiv)
  const ca=TX.caustics(); const cmat=new THREE.MeshBasicMaterial({map:ca,transparent:true,opacity:0.32,blending:THREE.AdditiveBlending,depthWrite:false,color:'#dff8ff'}); const cg=bq.geo(); const cau=new THREE.Mesh(cg,cmat); cau.position.y=0.01; cau.renderOrder=1; grp.add(cau);
  const wm=waterMaterial(th.water||(th.liminal?'#4fd6e6':'#1f8cc6'),th.liminal?0.58:0.8); const wa=new THREE.Mesh(sq.geo(),wm); wa.renderOrder=3; grp.add(wa);
  upd.push((dt,t)=>{ wm.userData.n.offset.set(t*0.018,t*0.012); ca.offset.set(Math.sin(t*0.3)*0.05+t*0.01,Math.cos(t*0.25)*0.05); }); }
// ---------- Wände (Innenwelten) ----------
const POSTERS=[['BITTE NICHT\nVOM RAND\nSPRINGEN','#d8302f'],['SEEPFERDCHEN\nKURS\nDI + DO','#2f6fc0'],['ARSCHBOMBEN\nNUR MIT\nANSAGE!','#ff8a00'],['DUSCHEN\nVOR DEM\nBADEN','#14a88a'],['KEINE\nPOMMES IM\nBECKEN','#7a3e8e'],['GLÜCK AUF\nSCHWIMMVEREIN\n1957','#2f5f8f']];
function posterTex(i){ const [txt,col]=POSTERS[i%POSTERS.length]; return TX.canvasTex2('poster'+i,192,256,(x,w,h)=>{ x.fillStyle='#f6f0e2'; x.fillRect(0,0,w,h); x.fillStyle=col; x.fillRect(10,10,w-20,h*0.3); x.fillStyle='#fff'; x.font='900 30px Lilita, Nunito, sans-serif'; x.textAlign='center'; x.fillText('ACHTUNG',w/2,h*0.21); x.fillStyle='#222'; x.font='900 24px Nunito, sans-serif'; txt.split('\n').forEach((l,k)=>x.fillText(l,w/2,h*0.48+k*30)); x.strokeStyle='rgba(0,0,0,0.25)'; x.lineWidth=4; x.strokeRect(2,2,w-4,h-4); for(let k=0;k<300;k++){ x.fillStyle='rgba(120,100,60,'+Math.random()*0.08+')'; x.fillRect(Math.random()*w,Math.random()*h,3,3); } }); }
function clockTex(){ return TX.canvasTex2('clock',128,128,(x,w,h)=>{ x.fillStyle='#fff'; x.beginPath(); x.arc(64,64,60,0,7); x.fill(); x.lineWidth=7; x.strokeStyle='#333'; x.stroke(); x.fillStyle='#222'; for(let k=0;k<12;k++){ const a=k/12*Math.PI*2; x.fillRect(64+Math.cos(a)*48-2,64+Math.sin(a)*48-2,4,4); } x.strokeStyle='#222'; x.lineWidth=5; x.beginPath(); x.moveTo(64,64); x.lineTo(64,28); x.moveTo(64,64); x.lineTo(90,72); x.stroke(); x.strokeStyle='#d8302f'; x.lineWidth=2; x.beginPath(); x.moveTo(64,64); x.lineTo(40,96); x.stroke(); }); }
function buildWalls(wd,th,land,grp,upd,o={},geom={doors:[]}){ const [lx0,ly0,lx1,ly1]=land; const X0=lx0*T, Z0=ly0*T, X1=lx1*T, Z1=ly1*T; const H=o.ego?Math.max(th.wallH,8.6):th.wallH, th2=0.3, out=0.18, oB=th.wallOut||out; const bandH=th.liminal?H:1.25;
  const bandT=th.band(), plT=TX.plaster('wall'+wd.id,th.wall,{dirt:0.06}); const capM=M(th.cap,{roughness:0.7}); const trimM=M(th.trim,{roughness:0.4});
  // Rückwände: Nord (z=Z0) und West (x=X0), vorne niedrige Schnittkante
  const segs=[ {L:X1-X0+oB+out+2*th2, x:(X0+X1+out-oB)/2, z:Z0-oB-th2/2, ry:0, h:H, nx:'n'}, {L:Z1-Z0+oB+out+2*th2, x:X0-oB-th2/2, z:(Z0+Z1+out-oB)/2, ry:Math.PI/2, h:H, nx:'w'},
    {L:X1-X0+oB+out+2*th2, x:(X0+X1+out-oB)/2, z:Z1+out+th2/2, ry:0, h:o.ego?H:0.55, nx:'s'}, {L:Z1-Z0+oB+out+2*th2, x:X1+out+th2/2, z:(Z0+Z1+out-oB)/2, ry:Math.PI/2, h:o.ego?H:0.55, nx:'e'} ];
  for(const s of segs){ const g=new THREE.Group(); g.position.set(s.x,0,s.z); g.rotation.y=s.ry; grp.add(g); const L=s.L;
    const bh=Math.min(bandH,s.h); const bt=bandT.clone(); bt.needsUpdate=true; bt.repeat.set(L/1.6,bh/1.6); const bnT=bandT.userData.normal?bandT.userData.normal.clone():null; if(bnT){ bnT.needsUpdate=true; bnT.repeat.set(L/1.6,bh/1.6); }
    box(L,bh,th2,M('#ffffff',{map:bt,normalMap:bnT,roughness:0.25}),0,bh/2,0,g,{cast:s.h>1});
    if(s.h>bh){ const pt=plT.clone(); pt.needsUpdate=true; pt.repeat.set(L/3,(s.h-bh)/3); box(L,s.h-bh,th2,M('#ffffff',{map:pt,roughness:0.85}),0,bh+(s.h-bh)/2,0,g); box(L+0.02,0.09,th2+0.04,trimM,0,bh,0,g,{r:0.02}); }
    box(L+0.06,0.1,th2+0.1,capM,0,s.h+0.05,0,g,{r:0.03}); if(o.ego&&s.h>5){ const gy=s.h-2.0; const gm=new THREE.MeshStandardMaterial({color:th.liminal?'#ffffff':'#cfeeff',emissive:th.liminal?'#fffbe6':'#bfe6ff',emissiveIntensity:0.8,roughness:0.1}); const gb=box(L*0.94,1.5,th2+0.03,gm,0,gy,0,g); gb.castShadow=false; const fm=M(th.liminal?'#e8ece8':'#f4f4f0',{roughness:0.4}); box(L*0.94+0.1,0.12,th2+0.08,fm,0,gy-0.78,0,g); box(L*0.94+0.1,0.12,th2+0.08,fm,0,gy+0.78,0,g); for(let q=-L*0.47;q<=L*0.47+0.01;q+=1.6){ box(0.1,1.5,th2+0.08,fm,q,gy,0,g).castShadow=false; } box(L,0.16,th2+0.06,trimM,0,bh+2.4,0,g); } box(L+0.04,0.12,th2+0.06,M(TX.shade(th.band?'#7a8a90':'#888',0),{roughness:0.6}),0,0.06,0,g); }
  // Deko an den Rückwänden (Innenseite): Fenster, Türen, Uhren, Plakate, Lampen, Spinde
  const nIn=Z0-oB, wIn=X0-oB; const D=new THREE.Group(); grp.add(D); let pi=0;
  const glassT=TX.canvasTex2('glass'+wd.id,128,128,(x,w,h)=>{ const g=x.createLinearGradient(0,0,0,h); g.addColorStop(0,th.liminal?'#ffffff':'#bfe8ff'); g.addColorStop(1,th.liminal?'#e6f6f2':'#eaf8ff'); x.fillStyle=g; x.fillRect(0,0,w,h); x.fillStyle='rgba(255,255,255,0.7)'; x.beginPath(); x.moveTo(10,h); x.lineTo(50,0); x.lineTo(70,0); x.lineTo(30,h); x.fill(); });
  const glassM=new THREE.MeshStandardMaterial({map:glassT,emissive:'#ffffff',emissiveMap:glassT,emissiveIntensity:0.9,roughness:0.1});
  const frameM=M(th.liminal?'#e8ece8':'#f4f4f0',{roughness:0.4}); const doorM=M(th.liminal?'#dfe6e2':'#3f78a8',{roughness:0.5});
  const along=(dir,u,fn)=>{ const g=new THREE.Group(); if(dir==='n'){ g.position.set(u,0,nIn); g.rotation.y=0; } else { g.position.set(wIn,0,u); g.rotation.y=Math.PI/2; } D.add(g); fn(g); };
  const window_=(g,w,y,h,arch)=>{ box(w+0.16,h+0.16,0.08,frameM,0,y,0.03,g,{r:0.03}); const gl=plane(w,h,glassM,g); gl.position.set(0,y,0.075); box(0.05,h,0.05,frameM,0,y,0.09,g); box(w,0.05,0.05,frameM,0,y+h*0.15,0.09,g); box(w+0.3,0.07,0.16,M(th.cap),0,y-h/2-0.08,0.1,g,{r:0.02}); };
  const lamp=(g,y)=>{ box(1.1,0.1,0.18,M('#e8e8e8',{metalness:0.4}),0,y,0.1,g,{r:0.03}); const tube=box(1.0,0.05,0.08,new THREE.MeshStandardMaterial({color:'#fff',emissive:'#fff8e6',emissiveIntensity:2.5}),0,y-0.06,0.12,g); tube.castShadow=false; };
  const nCols=Math.round((X1-X0)/T), nRows=Math.round((Z1-Z0)/T), kB=-Math.floor(oB/T);
  for(let k=kB;k<nCols;k++){ const u=X0+(k+0.5)*T; const m=((k%4)+4)%4; along('n',u,g=>{ if(th.liminal){ if(m===1){ // Bogen-Durchgang ins Nichts
        const ar=new THREE.Mesh(new THREE.PlaneGeometry(1.2,2.6),new THREE.MeshBasicMaterial({color:'#ffffff'})); ar.position.set(0,1.3,0.02); g.add(ar); box(1.5,0.16,0.12,frameM,0,2.65,0.06,g); } return; }
      if(m===1) window_(g,1.1,2.25,1.05); else if(m===3&&k%8===3){ geom.doors.push({dir:'n',u}); box(0.95,2.05,0.07,doorM,0,1.03,0.04,g,{r:0.02}); box(0.06,0.06,0.06,M('#ddd',{metalness:0.8}),0.35,1.0,0.1,g); const sgn=plane(0.7,0.2,M('#ffffff',{map:TX.signTex('door'+k,k%16===3?'BADEMEISTER':'UMKLEIDE',{bg:'#2f5f8f',w:384,h:110})}),g); sgn.position.set(0,2.25,0.08); }
      else if(m===2){ if(k%8===2){ const c=plane(0.42,0.42,M('#fff',{map:clockTex()}),g); c.position.set(0,2.4,0.06); } else { const p=plane(0.5,0.66,M('#fff',{map:posterTex(pi++),roughness:0.8}),g); p.position.set(0,1.95,0.05); } }
      else if(m===0){ lamp(g,th.wallH-0.25); } }); }
  for(let k=kB;k<nRows;k++){ const u=Z0+(k+0.5)*T; const m=((k%4)+4)%4; along('w',u,g=>{ if(th.liminal){ if(m===2){ const ar=new THREE.Mesh(new THREE.PlaneGeometry(1.2,2.6),new THREE.MeshBasicMaterial({color:'#ffffff'})); ar.position.set(0,1.3,0.02); g.add(ar); box(1.5,0.16,0.12,frameM,0,2.65,0.06,g); } return; }
             if(m===0||m===1){ /* Spinde jetzt als echte Möbel in deco20 */ }
       else if(m===2){ window_(g,1.1,2.25,1.05); } else { lamp(g,th.wallH-0.25); const p=plane(0.5,0.66,M('#fff',{map:posterTex(pi++),roughness:0.8}),g); p.position.set(0,1.85,0.05); } }); }
  // Eckpfeiler
  box(th2+0.12,H+0.2,th2+0.12,capM,X0-oB-th2/2,(H+0.2)/2,Z0-oB-th2/2,grp,{r:0.04}); }
// ---------- Freibad: Zaun, Hecken, Bäume ----------
function tree(grp,x,z,s=1,kind='laub'){ const g=new THREE.Group(); g.position.set(x,0,z); grp.add(g); cyl(0.12*s,0.18*s,1.6*s,M('#6a4a2e',{roughness:0.9}),0,0.8*s,0,g,8); const lv=TX.leaves('tree','#3f7a2a','#77b845'); const lm=M('#ffffff',{map:lv,roughness:0.85});
  const blobs=kind==='laub'?[[0,2.2,0,1.05],[0.55,1.9,0.2,0.75],[-0.5,2.0,-0.2,0.8],[0.1,2.75,0.1,0.7],[-0.2,1.8,0.5,0.6]]:[[0,1.9,0,0.9]]; for(const [bx,by,bz,r] of blobs){ const m=new THREE.Mesh(new THREE.IcosahedronGeometry(r*s,1),lm); m.position.set(bx*s,by*s,bz*s); m.castShadow=true; m.receiveShadow=true; g.add(m); } return g; }
function palm(grp,x,z,s=1,col='#4f9a3a'){ const g=new THREE.Group(); g.position.set(x,0,z); grp.add(g); const pts=[]; for(let i=0;i<=8;i++){ const u=i/8; pts.push(new THREE.Vector3(Math.sin(u*1.2)*0.6*s,u*3.6*s,0)); } const tr=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),16,0.13*s,8),M('#8a6a44',{roughness:0.95})); tr.castShadow=true; g.add(tr);
  const top=pts[pts.length-1]; const lm=M(col,{roughness:0.8,side:THREE.DoubleSide}); for(let k=0;k<8;k++){ const a=k/8*Math.PI*2; const lf=new THREE.Mesh(new THREE.PlaneGeometry(0.45*s,2.0*s,1,4),lm); const p=lf.geometry.attributes.position; for(let i=0;i<p.count;i++){ const y=p.getY(i); p.setZ(i,-Math.pow((y/(2*s)+0.5),2)*0.8*s); } p.needsUpdate=true; lf.geometry.computeVertexNormals(); lf.position.copy(top); lf.rotation.set(-1.0,a,0,'YXZ'); lf.translateY(0.9*s); lf.castShadow=true; g.add(lf); } return g; }
function buildFreibadEdge(wd,th,land,grp,upd){ const [lx0,ly0,lx1,ly1]=land; const X0=lx0*T, Z0=ly0*T, X1=lx1*T, Z1=ly1*T; const fm=M('#f4eee0',{roughness:0.7}), pm=M('#d9cfb8',{roughness:0.7}); const hed=TX.leaves('hedge','#3a6e26','#5f9c3a'); const hm=M('#ffffff',{map:hed,roughness:0.9});
  const fence=(ax,az,bx,bz,h=0.9)=>{ const L=Math.hypot(bx-ax,bz-az), n=Math.max(2,Math.round(L/0.18)); const ang=Math.atan2(bz-az,bx-ax); const g=new THREE.Group(); g.position.set(ax,0,az); g.rotation.y=-ang; grp.add(g); for(let i=0;i<=n;i++){ const u=i/n*L; box(0.07,h,0.04,fm,u,h/2,0,g,{r:0.015}); } box(L,0.06,0.05,fm,L/2,h*0.75,0,g); box(L,0.06,0.05,fm,L/2,h*0.3,0,g); for(let u=0;u<=L;u+=2.4) box(0.14,h+0.15,0.14,pm,u,(h+0.15)/2,0,g,{r:0.03}); };
  fence(X0-0.3,Z0-0.3,X1+0.3,Z0-0.3); fence(X0-0.3,Z0-0.3,X0-0.3,Z1+0.3);
  // Hecke vorne niedrig
  const hedge=(x,z,w,d,h)=>{ const m=box(w,h,d,hm,x,h/2,z,grp,{r:0.15}); };
  hedge((X0+X1)/2,Z1+0.3,X1-X0+0.6,0.4,0.45); hedge(X1+0.3,(Z0+Z1)/2,0.4,Z1-Z0+0.6,0.45);
  // Baumreihe hinten
  let s=7; const rr=()=>{ s=(s*16807)%2147483647; return s/2147483647; }; for(let x=X0;x<=X1+0.5;x+=2.6) tree(grp,x+rr()*0.6,Z0-1.2-rr()*0.4,0.9+rr()*0.35); for(let z=Z0+1.5;z<=Z1;z+=2.6) tree(grp,X0-1.2-rr()*0.4,z+rr()*0.6,0.9+rr()*0.35);
  // Büsche + Blumenbeete am Zaun (außerhalb des Bauplatzes)
  const bushM=M('#4f8a30',{roughness:0.9}), bushM2=M('#3f7a28',{roughness:0.9}); const fl=['#ff5a7a','#ffd23f','#ffffff','#b07aff','#ff8a3a'].map(c=>M(c,{roughness:0.7}));
  const bed=(x,z)=>{ if(rr()<0.45){ const k=0.28+rr()*0.18; const m=new THREE.Mesh(new THREE.SphereGeometry(k,10,8),rr()<0.5?bushM:bushM2); m.position.set(x,k*0.75,z); m.scale.y=0.8; m.castShadow=true; grp.add(m); } else { for(let i=0;i<7;i++){ const m=new THREE.Mesh(new THREE.SphereGeometry(0.06,6,5),fl[(rr()*fl.length)|0]); m.position.set(x+(rr()-0.5)*0.5,0.16+rr()*0.06,z+(rr()-0.5)*0.3); grp.add(m); const st=new THREE.Mesh(new THREE.SphereGeometry(0.11,6,5),bushM); st.position.set(m.position.x,0.07,m.position.z); grp.add(st); } } };
  for(let x=X0+0.6;x<=X1;x+=1.3) bed(x,Z0-0.75); for(let z=Z0+0.6;z<=Z1;z+=1.3) bed(X0-0.75,z); }
function buildBeachEdge(wd,th,land,grp,upd){ const [lx0,ly0,lx1,ly1]=land; const X0=lx0*T, Z0=ly0*T, X1=lx1*T, Z1=ly1*T; const alien=wd.id==='alien';
  // Meer im Osten
  let seaM; if(alien){ const n=TX.waterNormal(); seaM=new THREE.MeshStandardMaterial({color:'#007c7a',emissive:'#00d6c0',emissiveIntensity:0.42,transparent:true,opacity:0.92,roughness:0.38,metalness:0,normalMap:n,normalScale:new THREE.Vector2(0.9,0.9),depthWrite:false}); seaM.userData.n=n; } else { seaM=waterMaterial(th.sea,0.86); seaM.normalScale.set(0.8,0.8); seaM.color.set('#1f86c0'); } const seaG=new THREE.PlaneGeometry(60,Z1-Z0+40,40,1); { const P=seaG.attributes.position, cols=[]; const cA=new THREE.Color(alien?'#28e0c4':'#7fe6e8'), cB=new THREE.Color(alien?'#00787a':'#2a9ad0'), cC=new THREE.Color(alien?'#003a4a':'#14588f'), tc=new THREE.Color(); for(let i=0;i<P.count;i++){ const u=(P.getX(i)+30)/60; if(u<0.08) tc.copy(cA).lerp(cB,u/0.08); else tc.copy(cB).lerp(cC,Math.min(1,(u-0.08)/0.35)); cols.push(tc.r,tc.g,tc.b); } seaG.setAttribute('color',new THREE.Float32BufferAttribute(cols,3)); }
  const seaV=TX.canvasTex2('seaVar'+(alien?'A':''),256,256,(x,w,h)=>{ x.fillStyle='#ffffff'; x.fillRect(0,0,w,h); for(let i=0;i<40;i++){ const px=Math.random()*w, py=Math.random()*h, r=10+Math.random()*40; for(const [ox,oy] of [[0,0],[w,0],[-w,0],[0,h],[0,-h]]){ const g=x.createRadialGradient(px+ox,py+oy,0,px+ox,py+oy,r); const dk=Math.random()<0.5; g.addColorStop(0,dk?'rgba(150,170,190,0.35)':'rgba(255,255,255,0.5)'); g.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=g; x.beginPath(); x.arc(px+ox,py+oy,r,0,7); x.fill(); } } for(let i=0;i<60;i++){ x.strokeStyle='rgba(255,255,255,0.5)'; x.lineWidth=1; x.beginPath(); const px=Math.random()*w, py=Math.random()*h; x.moveTo(px,py); x.quadraticCurveTo(px+6,py-3,px+14,py); x.stroke(); } });
  const sv=seaV.clone(); sv.needsUpdate=true; sv.repeat.set(12,Math.max(2,(Z1-Z0+40)/5)); seaM.map=sv; seaM.vertexColors=true; seaM.color.set('#ffffff'); if(alien){ seaM.emissive.set('#00a090'); seaM.emissiveIntensity=0.22; seaM.emissiveMap=sv; } seaM.needsUpdate=true;
  const sea=new THREE.Mesh(seaG,seaM); sea.rotation.x=-Math.PI/2; sea.position.set(X1+30,-0.25,(Z0+Z1)/2); sea.renderOrder=2; grp.add(sea);
  const seabed=new THREE.Mesh(new THREE.PlaneGeometry(60,Z1-Z0+40),texM(th.floor(),{color:alien?'#22123c':'#c8a870'})); seabed.rotation.x=-Math.PI/2; seabed.position.set(X1+30,-0.9,(Z0+Z1)/2); grp.add(seabed);
  // Strand fällt zum Wasser ab
  const slope=new THREE.Mesh(new THREE.PlaneGeometry(2.2,Z1-Z0+1.1),texM(th.floor(),{roughness:0.95})); slope.rotation.set(-Math.PI/2,0.36,0,'YXZ'); slope.rotation.order='XYZ'; slope.rotation.set(-Math.PI/2,0,0); slope.position.set(X1+0.55+1.0,-0.2,(Z0+Z1)/2); slope.rotation.y=0; const sg=slope.geometry.attributes.position; for(let i=0;i<sg.count;i++){ const x=sg.getX(i); sg.setZ(i,-(x+1.1)/2.2*0.0); } grp.add(slope); slope.position.y=-0.02;
  const foamT=TX.canvasTex2('foam',256,64,(x,w,h)=>{ x.clearRect(0,0,w,h); for(let k=0;k<160;k++){ x.fillStyle='rgba(255,255,255,'+(0.4+Math.random()*0.6)+')'; x.beginPath(); x.ellipse(Math.random()*w,h*0.5+(Math.random()-0.5)*h*0.6,3+Math.random()*9,1.5+Math.random()*3,0,0,7); x.fill(); } });
  const foamM=new THREE.MeshBasicMaterial({map:foamT,transparent:true,depthWrite:false}); const foams=[]; for(let k=0;k<3;k++){ const f=new THREE.Mesh(new THREE.PlaneGeometry(0.9,Z1-Z0+2),foamM.clone()); f.material.map=foamT.clone(); f.material.map.needsUpdate=true; f.material.map.wrapS=f.material.map.wrapT=THREE.RepeatWrapping; f.material.map.repeat.set(1,(Z1-Z0)/3); f.rotation.set(-Math.PI/2,0,Math.PI/2); f.rotation.set(-Math.PI/2,0,0); f.position.set(X1+1.6+k*0.8,-0.2,(Z0+Z1)/2); f.renderOrder=4; grp.add(f); foams.push(f); }
  upd.push((dt,t)=>{ seaM.userData.n.offset.set(t*0.03,t*0.01); foams.forEach((f,k)=>{ const ph=(t*0.22+k/3)%1; f.position.x=X1+3.2-ph*2.4; f.material.opacity=Math.sin(ph*Math.PI); }); });
  }
