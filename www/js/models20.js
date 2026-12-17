// Aquadrom 2.0 – detaillierte 3D-Modelle der Bad-Objekte
// Maßstab: 1 Kachel = 1,6 m, Figur ≈ 1,75 m, Tür 2,0 m, Liege 1,42 m, Bank-Sitzhöhe 0,45 m.
// Lokales System: Mitte der Grundfläche = Ursprung, y=0 Boden, Vorderseite zeigt nach +z (rot dreht um 90° pro Stufe).
import * as THREE from '../lib/three.module.js';
import { BUILD } from './data.js';
import { hasBasin, poolArea } from './buildings.js';
import { T, M, texM, box, cyl, THEME } from './world20.js';
import * as TX from './tex20.js';
import { loungerModel } from './figbake.js';
import * as SL from './slide20.js';
import { GLB21 } from './glbmap21.js';
// U-förmige offene Rutschenrinne, Boden auf der Kurve, Öffnung immer nach oben
function halfpipe20(curve,steps){ const N=14, prof=[]; for(let k=0;k<=N;k++){ const a=Math.PI+k/N*Math.PI; prof.push([Math.cos(a)*0.5,(Math.sin(a)+1)*0.42]); }
  const outer=prof.map(([x,y])=>[x*1.1,y*1.06-0.04]).reverse(); const all=prof.concat(outer); const P=all.length; const pos=[], idx=[]; const up=new THREE.Vector3(0,1,0);
  for(let s=0;s<=steps;s++){ const u=s/steps; const p=curve.getPointAt(u), t=curve.getTangentAt(u); const side=new THREE.Vector3().crossVectors(up,t); if(side.lengthSq()<1e-6) side.set(1,0,0); side.normalize(); const nu=new THREE.Vector3().crossVectors(t,side).normalize(); if(nu.y<0) nu.negate();
    for(const [x,y] of all){ pos.push(p.x+side.x*x+nu.x*y, p.y+side.y*x+nu.y*y, p.z+side.z*x+nu.z*y); } }
  for(let s=0;s<steps;s++) for(let k=0;k<P;k++){ const k2=(k+1)%P; const a=s*P+k, b=s*P+k2, c=(s+1)*P+k, d=(s+1)*P+k2; idx.push(a,c,b, b,c,d); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setIndex(idx); g.computeVertexNormals(); return g; }

const PI=Math.PI;
// ---------- Helfer ----------
const chrome=()=>M('#dfe4e8',{metalness:0.92,roughness:0.16});
const steel=()=>M('#9aa3ab',{metalness:0.7,roughness:0.35});
const glass=()=>M('#bfe6f5',{transparent:true,opacity:0.32,roughness:0.05,metalness:0.1});
const emis=(c,i=1.6)=>M(c,{emissive:c,emissiveIntensity:i,roughness:0.4});
function bx(g,w,h,d,mat,x,y,z,o){ return box(w,h,d,mat,x,y+h/2,z,g,o); }
function cy(g,r1,r2,h,mat,x,y,z,seg=16){ return cyl(r1,r2,h,mat,x,y+h/2,z,g,seg); }
function sph(g,r,mat,x,y,z,sx=1,sy=1,sz=1,seg=16){ const m=new THREE.Mesh(new THREE.SphereGeometry(r,seg,Math.max(6,seg>>1)),mat); m.scale.set(sx,sy,sz); m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; g.add(m); return m; }
function tube(g,pts,r,mat,seg=24,rs=8){ const c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0],p[1],p[2]))); const m=new THREE.Mesh(new THREE.TubeGeometry(c,seg,r,rs,false),mat); m.castShadow=true; m.receiveShadow=true; g.add(m); return m; }
function cone(g,r,h,mat,x,y,z,seg=16,open=false){ const m=new THREE.Mesh(new THREE.ConeGeometry(r,h,seg,1,open),mat); m.position.set(x,y+h/2,z); m.castShadow=true; m.receiveShadow=true; g.add(m); return m; }
function rr(x,X,Y,W,H,r){ x.beginPath(); x.moveTo(X+r,Y); x.arcTo(X+W,Y,X+W,Y+H,r); x.arcTo(X+W,Y+H,X,Y+H,r); x.arcTo(X,Y+H,X,Y,r); x.arcTo(X,Y,X+W,Y,r); x.closePath(); }
// Schild-Textur: Text auf farbigem Grund
export function label(key,text,bg='#d8302f',fg='#ffffff',w=512,h=128,o={}){ return TX.canvasTex2('lb20'+key,w,h,(x,W,H)=>{ x.clearRect(0,0,W,H); const gr=x.createLinearGradient(0,0,0,H); gr.addColorStop(0,TX.shade(bg,0.14)); gr.addColorStop(1,TX.shade(bg,-0.14)); x.fillStyle=gr; rr(x,0,0,W,H,o.r??H*0.16); x.fill(); if(o.border!==false){ x.strokeStyle=o.bc||'rgba(255,255,255,0.8)'; x.lineWidth=H*0.05; rr(x,H*0.07,H*0.07,W-H*0.14,H-H*0.14,(o.r??H*0.16)*0.7); x.stroke(); }
  x.fillStyle=fg; x.textAlign='center'; x.textBaseline='middle'; const lines=String(text).split('\n'); let fs=H*(o.fs||0.56)/lines.length; x.font=(o.font||'900 ')+fs+'px Lilita, Arial Black, sans-serif'; let mw=0; for(const l of lines) mw=Math.max(mw,x.measureText(l).width); if(mw>W*0.86){ fs*=W*0.86/mw; x.font=(o.font||'900 ')+fs+'px Lilita, Arial Black, sans-serif'; } lines.forEach((l,i)=>{ x.shadowColor='rgba(0,0,0,0.35)'; x.shadowOffsetY=fs*0.06; x.fillText(l,W/2,H/2+(i-(lines.length-1)/2)*fs*1.08+fs*0.04); }); }); }
function sign(g,tex,w,h,x,y,z,ry=0,o={}){ const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),o.glow?M('#ffffff',{map:tex,emissive:'#ffffff',emissiveMap:tex,emissiveIntensity:o.glow,roughness:0.5,transparent:true}):M('#ffffff',{map:tex,roughness:0.55,transparent:true})); m.position.set(x,y,z); m.rotation.y=ry; g.add(m); return m; }
function wood(c='#b07a48',k='a'){ return texM(TX.planks('m20'+k+c,c,{n:5}),{roughness:0.75}); }
function tileM(a,b,n=6,k=''){ return texM(TX.tiles('m20t'+k+a+b,{n,cols:[a,b],pattern:'checker',grout:'#e8ecef'}),{roughness:0.35}); }
function awning(g,w,d,y,z,cols,k){ const t=TX.stripes('aw'+k+cols.join(''),cols[0],cols[1],10); const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),M('#ffffff',{map:t,side:THREE.DoubleSide,roughness:0.8})); m.rotation.x=-PI/2+0.42; m.position.set(0,y,z); m.castShadow=true; g.add(m);
  // Volant (Zacken) vorne
  const n=Math.round(w/0.2); for(let i=0;i<n;i++){ const s=new THREE.Mesh(new THREE.ConeGeometry(0.1,0.16,3),M(i%2?cols[1]:cols[0],{roughness:0.8})); s.rotation.z=PI; s.position.set(-w/2+(i+0.5)*w/n,y-Math.sin(0.42)*d/2-0.08,z+Math.cos(0.42)*d/2); g.add(s); } return m; }
function plant(g,x,z,h=1.1,s=1){ cy(g,0.16*s,0.12*s,0.34*s,M('#c0683a',{roughness:0.8}),x,0,z,12); cy(g,0.15*s,0.15*s,0.03,M('#4a3020'),x,0.33*s,z,12); const lf=M('#3f8a35',{roughness:0.7,side:THREE.DoubleSide}); cy(g,0.025,0.035,h*0.55,M('#7a5a30'),x,0.34*s,z,6);
  for(let i=0;i<7;i++){ const a=i/7*PI*2; const l=new THREE.Mesh(new THREE.PlaneGeometry(0.16*s,0.62*s),lf); l.position.set(x+Math.cos(a)*0.2*s,0.34*s+h*0.55+0.04,z+Math.sin(a)*0.2*s); l.rotation.set(-0.9,-a+PI/2,0,'YXZ'); l.castShadow=true; g.add(l); } }
// ---------- Einstieg ----------
export function buildModel(b,wd,g,u,o={}){ const t=b.type, th=THEME[wd.id]||THEME.hallenbad; const L=b.lvl||1, rot=b.rot||0;
  if(b.buildEnd&&b.buildEnd>Date.now()&&!o.ghost){ site(b,g); return; }
  if(hasBasin(t)&&!['whirl','eiswasser'].includes(t)){ poolExtras(b,wd,g,u,o); return; }
  const lw=((rot&1)?b.h:b.w)*T, ld=((rot&1)?b.w:b.h)*T; const r=new THREE.Group(); r.position.set((b.x+b.w/2)*T,0,(b.y+b.h/2)*T); r.rotation.y=rot*PI/2; g.add(r);
  const g21=GLB21[t]; let done21=false; try{ done21=!!(g21&&g21(r,{b,L,lw,ld,wd,th,u,o})); }catch(e){ console.warn('glb21',t,e); }
  const f=MODELS[t]; if(done21){} else if(f) f(r,{b,L,lw,ld,wd,th,u,o,W:o.W}); else bx(r,lw*0.8,1,ld*0.8,M('#c9c2b0'),0,0,0);
  if(t==='zwerg') r.scale.setScalar(0.72);
  else if(f&&!NOFIT.has(t)) fitGrid(r,lw,ld);
  if(b.broken) brokenFx(r,u); }
// Rasterfit: Modell darf nicht über seine Kacheln hinausragen (Effekte/Transparenz zählen nicht)
const NOFIT=new Set(['rbau','volley','schirm','pflanze','kasse']);
function fitGrid(r,lw,ld){ const p=r.position.clone(), ry=r.rotation.y; r.position.set(0,0,0); r.rotation.y=0; r.updateMatrixWorld(true); const bb=new THREE.Box3(); r.traverse(m=>{ if(!m.isMesh||!m.visible) return; const mt=Array.isArray(m.material)?m.material[0]:m.material; if(mt&&mt.transparent&&mt.depthWrite===false) return; bb.expandByObject(m); });
  r.position.copy(p); r.rotation.y=ry; if(bb.isEmpty()) return; const ex=2*Math.max(Math.abs(bb.min.x),Math.abs(bb.max.x)), ez=2*Math.max(Math.abs(bb.min.z),Math.abs(bb.max.z)); const s=Math.min(1,(lw+0.24)/ex,(ld+0.24)/ez); if(s<0.999) r.scale.setScalar(Math.max(0.7,s)); }
function site(b,g){ const x0=b.x*T, z0=b.y*T, w=b.w*T, d=b.h*T; const st=M('#9aa0a6',{metalness:0.6,roughness:0.4}); const tape=texM(TX.stripes('bau','#ffb020','#222222',12));
  for(let i=0;i<=b.w;i++) for(const zz of [z0,z0+d]) bx(g,0.05,1.1,0.05,st,x0+i*T,0,zz); for(let j=0;j<=b.h;j++) for(const xx of [x0,x0+w]) bx(g,0.05,1.1,0.05,st,xx,0,z0+j*T);
  for(const [cx,cz,ww,dd] of [[x0+w/2,z0,w,0.03],[x0+w/2,z0+d,w,0.03],[x0,z0+d/2,0.03,d],[x0+w,z0+d/2,0.03,d]]){ bx(g,ww,0.12,dd,tape,cx,0.85,cz); bx(g,ww,0.12,dd,tape,cx,0.45,cz); }
  bx(g,w*0.5,0.5,d*0.4,M('#c9b48a'),x0+w*0.4,0,z0+d*0.55); bx(g,0.9,0.25,0.6,M('#7d6a55'),x0+w*0.75,0,z0+d*0.3); cy(g,0.3,0.3,0.5,M('#3d6fb0',{metalness:0.4}),x0+w*0.22,0,z0+d*0.3,14);
  cone(g,0.14,0.38,M('#ff6a1a'),x0+0.3,0,z0+d-0.3,12); cone(g,0.14,0.38,M('#ff6a1a'),x0+w-0.3,0,z0+d-0.3,12); }
function brokenFx(r,u){ const s=sph(r,0.22,M('#555555',{transparent:true,opacity:0.5,roughness:1}),0,2.4,0); u.push((dt,t)=>{ const k=(t*0.6)%1; s.position.y=2+k*1.4; s.scale.setScalar(0.6+k*1.6); s.material.opacity=0.5*(1-k); }); }
// ---------- Modelle ----------
const MODELS={
 kasse(r,{L,lw,ld,th,u,W}){ const closed=W&&W.open===false; const bw=lw*0.66, bd=ld*0.86, bx0=-lw/2+bw/2+0.05; const g=new THREE.Group(); g.position.x=bx0; r.add(g);
   const wall=L===1?wood('#9a6b40','k'):L===2?tileM('#2f78c0','#ffffff',4,'k'):texM(TX.plaster('kpal','#f3eee2'),{roughness:0.5}); const trim=L===3?M('#d8b04a',{metalness:0.8,roughness:0.3}):M(L===2?'#1f4f86':'#5a3a22');
   bx(g,bw+0.1,0.1,bd+0.1,M('#8b8f94',{roughness:0.9}),0,0,0); bx(g,bw,0.95,bd,wall,0,0.1,0);
   bx(g,bw+0.06,0.07,0.34,trim,0,1.05,bd/2-0.08); // Tresen
   for(const [px,pz] of [[-bw/2,-bd/2],[bw/2,-bd/2],[-bw/2,bd/2],[bw/2,bd/2]]) bx(g,0.09,1.2,0.09,trim,px,1.05,pz);
   bx(g,bw,1.15,0.06,wall,0,1.1,-bd/2+0.03); bx(g,0.06,1.15,bd,glass(),-bw/2,1.1,0); bx(g,0.06,1.15,bd,glass(),bw/2,1.1,0); bx(g,bw,1.15,0.03,glass(),0,1.1,bd/2-0.02);
   bx(g,bw*0.5,0.9,0.45,M('#6b4a2e'),0,0.1,-bd/2+0.35); bx(g,0.32,0.18,0.26,M('#2b2f33',{metalness:0.4}),0.15,1.0,-bd/2+0.4); bx(g,0.26,0.02,0.18,emis('#7fe07f',0.7),0.15,1.19,-bd/2+0.4);
   // Dach
   bx(g,bw+0.5,0.14,bd+0.55,trim,0,2.25,0.08); bx(g,bw+0.3,0.1,bd+0.35,L===3?M('#ffffff'):M('#e9e3d6'),0,2.39,0.06);
   awning(g,bw+0.4,0.62,2.06,bd/2+0.3,L===3?['#c8102e','#ffffff']:L===2?['#1f6fd0','#ffffff']:['#e03a2a','#f7f1e1'],'k'+L);
   const kt=label('kasse'+L,'KASSE',L===3?'#c8102e':'#1f5fae','#ffffff',512,128); const sg=sign(g,kt,1.5,0.38,0,2.68,bd/2+0.06,0,{glow:0.35}); bx(g,1.58,0.44,0.06,trim,0,2.46,bd/2+0.02);
   const pt=label('preis','EINTRITT\n3,00',  '#fff6d8','#3a2a10',256,256,{fs:0.6,border:false}); sign(g,pt,0.46,0.46,-bw/2+0.32,0.58,bd/2+0.005);
   if(L===3){ for(const s of [-1,1]){ cy(g,0.08,0.09,2.2,M('#f4efe4'),s*(bw/2+0.18),0,bd/2+0.28,14); } }
   // Drehkreuz / Absperrung rechts
   const tx=lw/2-(lw-bw)/2+0.02;
   if(L>=2){ for(const dz of [-0.35,0.35]){ cy(r,0.09,0.09,0.95,chrome(),tx,0,dz,14); for(let k=0;k<3;k++){ const a=k/3*PI*2; const arm=bx(r,0.04,0.04,0.55,chrome(),tx,0.82,dz); arm.rotation.x=a; } } bx(r,0.06,0.9,ld*0.9,chrome(),tx+0.45,0,0); }
   else { for(const dz of [-0.6,0.6]) { cy(r,0.06,0.07,0.9,M('#d0b080'),tx,0,dz,10); } bx(r,0.05,0.05,1.2,M('#e03a2a'),tx,0.75,0); }
   plant(r,-lw/2+0.2,ld/2-0.1,0.8,0.8);
   if(closed){ const rib=M('#d8102a',{roughness:0.5}); bx(r,lw*0.42,0.07,0.015,rib,tx,0.92,ld/2-0.05); for(const s of [-1,1]){ const lp=sph(r,0.09,rib,tx+s*0.09,0.95,ld/2-0.03,1,0.6,0.3,10); } bx(r,0.06,0.3,0.015,rib,tx-0.05,0.75,ld/2-0.04).rotation.z=0.3; bx(r,0.06,0.3,0.015,rib,tx+0.05,0.75,ld/2-0.04).rotation.z=-0.3;
     const ct=label('zu','GESCHLOSSEN','#c8102e','#ffffff',512,128); sign(g,ct,0.95,0.24,0,1.55,bd/2+0.03); for(const s of [-1,1]){ cy(r,0.04,0.05,1.0,chrome(),tx+s*lw*0.21,0,ld/2-0.05,10); } }
 },
 liege(r,{b,L}){ const m=loungerModel(L); m.traverse(x=>{ if(x.isMesh){ x.castShadow=true; x.receiveShadow=true; } }); r.rotation.y=-(b.rot||0)*PI/2; r.add(m);
   if(L===3){ cy(r,0.02,0.02,2.0,M('#eeeeee'),0.45,0,-0.55,8); const c=cone(r,0.95,0.38,texM(TX.stripes('ls','#ffd23f','#ffffff',12)),0.45,1.8,-0.55,16); }
   const tc=['#3fa9f5','#ff6f61','#ffd23f','#7ed957'][(b.id||0)%4]; if(b.towel){ const tw=bx(r,0.5,0.02,0.75,M(tc,{roughness:0.95}),0,0.34,0.25); } },
 bank(r,{L,lw}){ const len=1.5; const leg=L===3?M('#2a2d31',{metalness:0.6,roughness:0.3}):L===2?M('#3d5a3a',{metalness:0.5,roughness:0.5}):M('#7a5530'); const sl=L===3?M('#e8e2d6',{roughness:0.4}):wood('#a8743f','bk');
   for(const s of [-1,1]){ bx(r,0.06,0.45,0.42,leg,s*len*0.42,0,0); bx(r,0.06,0.5,0.06,leg,s*len*0.42,0.45,-0.2); }
   for(let i=0;i<3;i++) bx(r,len,0.035,0.11,sl,0,0.43,-0.15+i*0.13,{r:0.01}); for(let i=0;i<2;i++) bx(r,len,0.1,0.03,sl,0,0.62+i*0.15,-0.22,{r:0.01});
   if(L===2){ for(const s of [-1,1]) bx(r,0.05,0.05,0.4,leg,s*len*0.45,0.62,0); } },
 umkleide(r,{L,lw,ld,th}){ const n=3, cw=lw/n-0.04, h=2.15, d=ld*0.8; const wallM=L===1?wood('#b98b55','um'):L===2?M('#f2f2ee',{roughness:0.4}):M('#2c6e8a',{roughness:0.35}); const doorM=L===1?wood('#8e5f34','ud'):M(['#e94c3d','#3d8fe9','#f2b731'][0]);
   bx(r,lw,0.04,d,M('#8a8f94'),0,0,0); bx(r,lw,h,0.06,wallM,0,0,-d/2);
   for(let i=0;i<=n;i++) bx(r,0.06,h-0.15,d,wallM,-lw/2+i*(lw/n),0.15,0);
   bx(r,lw+0.08,0.08,d+0.1,wallM,0,h,0);
   const cols=['#e94c3d','#3d8fe9','#f2b731','#4cb05b']; for(let i=0;i<n;i++){ const cx=-lw/2+(i+0.5)*(lw/n); const dm=L===1?doorM:M(cols[i%4],{roughness:0.4}); const dr=bx(r,cw-0.06,1.7,0.04,dm,cx,0.25,d/2-0.02); cy(r,0.02,0.02,0.08,chrome(),cx+cw*0.32,1.1,d/2+0.02,8).rotation.x=PI/2;
     const st=label('uk'+i,i===0?'DAMEN':i===1?'HERREN':'FAMILIE',i===0?'#d0457a':i===1?'#2f6fb6':'#3a9a4a','#fff',256,64); sign(r,st,cw*0.7,0.18,cx,1.82,d/2+0.005); bx(r,cw*0.5,0.03,0.25,M('#c9a06a'),cx,0.45,-d/2+0.2); }
   if(L>=3){ bx(r,lw,0.25,0.3,M('#ffffff',{emissive:'#cfefff',emissiveIntensity:0.6}),0,h-0.3,d/2-0.1); } },
 dusche(r,{L}){ const pm=L===3?M('#c8a24a',{metalness:0.9,roughness:0.2}):chrome(); bx(r,1.0,0.04,1.0,tileM('#9fd6e8','#e6f6fb',4,'du'),0,0,0); cy(r,0.06,0.06,0.02,M('#555'),0.2,0.04,0.2,12);
   cy(r,0.04,0.04,2.25,pm,-0.35,0.04,-0.35,12); tube(r,[[-0.35,2.25,-0.35],[-0.3,2.36,-0.3],[-0.12,2.38,-0.12],[0.0,2.3,0.0]],0.025,pm,12,6);
   const head=cy(r,L===3?0.2:0.09,L===3?0.2:0.07,0.05,pm,0,2.22,0,16); bx(r,0.08,0.12,0.04,M('#e03a2a'),-0.35,1.2,-0.3);
   if(L>=2){ const t=label('du','BITTE\nDUSCHEN','#2a7ab8','#fff',256,192,{fs:0.6}); sign(r,t,0.3,0.22,-0.35,1.55,-0.31); }
   const wm=M('#bfefff',{transparent:true,opacity:0.32,roughness:0.1}); const jet=cy(r,0.07,0.16,2.15,wm,0,0.05,0,12); jet.castShadow=false;
   (r.userData.u||[]); },
 wc(r,{L,lw,ld}){ const s=1.35, h=2.3; if(L===1){ const pl=M('#3a8a46',{roughness:0.5}); bx(r,s,h,s,pl,0,0,0,{r:0.06}); bx(r,s+0.08,0.1,s+0.08,M('#2f7a3b'),0,h,0,{r:0.04}); const dr=bx(r,s*0.66,1.9,0.03,M('#2f6f38'),0,0.1,s/2+0.01); sign(r,label('dixi','DIXI','#ffffff','#2f6f38',256,96),0.5,0.18,0,2.08,s/2+0.03); bx(r,0.2,0.04,0.02,M('#e03a2a'),0.22,1.15,s/2+0.04); }
   else { const wm=L===3?M('#e8c860',{metalness:0.7,roughness:0.3}):tileM('#ffffff','#dfe9ef',6,'wc'); bx(r,s,h,s,wm,0,0,0); bx(r,s+0.14,0.12,s+0.14,L===3?M('#b8912c',{metalness:0.9,roughness:0.2}):M('#6c7a86'),0,h,0); const dr=bx(r,0.8,2.0,0.04,L===3?M('#7a1f2a'):M('#4a7fa8'),0,0,s/2+0.01);
     const ht=TX.canvasTex2('wch',128,128,(x,W,H)=>{ x.fillStyle='#4a7fa8'; x.fillRect(0,0,W,H); x.fillStyle='#ffe9a8'; x.beginPath(); const cx=W/2, cy=H*0.55; x.moveTo(cx,cy+28); x.bezierCurveTo(cx-60,cy-12,cx-22,cy-50,cx,cy-20); x.bezierCurveTo(cx+22,cy-50,cx+60,cy-12,cx,cy+28); x.fill(); }); sign(r,ht,0.22,0.22,0,1.7,s/2+0.035);
     sign(r,label('wc'+L,'WC','#ffffff','#2a4f7a',256,128),0.5,0.24,0,2.12,s/2+0.075); } },
 kiosk(r,{L,lw,ld,th}){
   const hw=lw*(L===1?0.74:0.92), hd=ld*(L===1?0.5:0.55), z0=-ld/2+hd/2+0.05; const wallM=L===3?tileM('#f4d03f','#ffffff',4,'ki'):wood('#c8a06a','ki'); const g=new THREE.Group(); g.position.z=z0; r.add(g);
   bx(g,hw,0.1,hd,M('#8a8f94'),0,0,0); bx(g,hw,1.0,hd,wallM,0,0.1,0); bx(g,hw,1.4,0.08,wallM,0,1.1,-hd/2+0.04); for(const s of [-1,1]) bx(g,0.08,1.4,hd,wallM,s*hw/2,1.1,0);
   bx(g,hw+0.06,0.08,0.4,M('#e6e6e6',{metalness:0.5,roughness:0.3}),0,1.1,hd/2); bx(g,hw+0.4,0.14,hd+0.5,M('#7a4a2a'),0,2.5,0.1);
   awning(g,hw+0.3,0.75,2.26,hd/2+0.34,L===3?['#2f9e44','#ffffff']:['#e03a2a','#ffffff'],'ki'+L);
   const nt=label('pom'+L,L===3?'IMBISS-PALAST':L===1?'POMMES-BUDE':'POMMES · CURRYWURST','#ffd23f','#b2221a',768,128); sign(g,nt,hw*0.85,0.42,0,2.84,hd/2+0.38,0,{glow:0.25}); bx(g,hw*0.88,0.48,0.06,M('#7a4a2a'),0,2.6,hd/2+0.34);
   // Innen: Fritteuse, Kühlschrank, Menütafel
   bx(g,0.6,0.95,0.45,steel(),-hw*0.25,0.1,-hd/2+0.3); bx(g,0.5,0.04,0.35,M('#d8a12a',{roughness:0.3}),-hw*0.25,1.06,-hd/2+0.3); bx(g,0.55,1.7,0.5,M('#f4f4f4',{roughness:0.3}),hw*0.3,0.1,-hd/2+0.3); bx(g,0.45,1.2,0.02,glass(),hw*0.3,0.5,-hd/2+0.56);
   const mt=TX.canvasTex2('menu'+L,256,192,(x,W,H)=>{ x.fillStyle='#22301f'; x.fillRect(0,0,W,H); x.fillStyle='#fff'; x.font='bold 22px Lilita, sans-serif'; ['Pommes ....... 3,50','Currywurst ... 4,00','Frikadelle ... 2,50','Cola .......... 2,00','Pils ........... 3,50'].forEach((l,i)=>x.fillText(l,14,32+i*34)); }); sign(g,mt,0.9,0.66,0,1.75,-hd/2+0.09);
   bx(g,0.3,0.1,0.2,M('#ffd23f'),-0.3,1.18,hd/2); bx(g,0.18,0.25,0.08,M('#d8302f'),0.3,1.18,hd/2+0.05);
   // Stehtische vorne
   for(const s of [-1,1]){ const x=s*lw*0.26, z=ld/2-0.45; cy(r,0.04,0.04,1.05,steel(),x,0,z,10); cy(r,0.32,0.32,0.04,M('#f2f2f2'),x,1.05,z,20); cy(r,0.22,0.22,0.03,M('#666'),x,0,z,16); if(L===3){ cy(r,0.02,0.02,1.3,M('#ddd'),x,1.08,z,6); cone(r,0.6,0.3,texM(TX.stripes('kis','#2f9e44','#ffffff',10)),x,2.2,z,14); } bx(r,0.12,0.06,0.18,M('#ffd23f'),x+0.08,1.09,z); } },
 eis(r,{L}){ const body=L===3?M('#ffb3c7',{roughness:0.35}):M('#ffffff',{roughness:0.35}); bx(r,1.15,0.75,0.68,body,0,0.32,0,{r:0.08}); bx(r,1.2,0.1,0.72,M('#8ad0f0'),0,1.07,0,{r:0.03}); for(const s of [-1,1]) { const wh=cy(r,0.16,0.16,0.07,M('#333'),s*0.38,0.16,0.37,16); wh.rotation.x=PI/2; wh.position.y=0.16; }
   bx(r,0.04,0.32,0.04,M('#bbb'),0.6,0.32,0); bx(r,0.04,0.04,0.36,M('#bbb'),0.72,0.6,0); for(let i=0;i<4;i++) sph(r,0.07,M(['#ffb3c7','#fff2b0','#8b5a3c','#b8f0b0'][i]),-0.4+i*0.26,1.17,0.1,1,0.8,1,10);
   cy(r,0.025,0.025,2.05,M('#eeeeee'),-0.5,0,-0.2,8); cone(r,0.85,0.36,texM(TX.stripes('eis'+L,L===3?'#ff6fa3':'#3fa9f5','#ffffff',12)),-0.5,1.85,-0.2,16);
   const et=TX.canvasTex2('eiscone',128,192,(x,W,H)=>{ x.fillStyle='#e0a050'; x.beginPath(); x.moveTo(W*0.3,H*0.45); x.lineTo(W*0.7,H*0.45); x.lineTo(W/2,H*0.95); x.fill(); x.fillStyle='#ffb3c7'; x.beginPath(); x.arc(W/2,H*0.36,W*0.26,0,7); x.fill(); x.fillStyle='#fff2b0'; x.beginPath(); x.arc(W/2,H*0.2,W*0.2,0,7); x.fill(); }); sign(r,et,0.32,0.48,0,0.68,0.345); },
 bar(r,{L,lw,ld,th}){ const g=r; const R0=lw*0.38; const cm=wood('#8a5a32','bar'); const top=M('#c79a5a',{roughness:0.35});
   for(let i=0;i<10;i++){ const a=i/10*PI*1.5+PI*0.75; bx(g,0.5,1.05,0.12,cm,Math.cos(a)*R0,0,Math.sin(a)*R0).rotation.y=-a+PI/2; }
   const tp=new THREE.Mesh(new THREE.TorusGeometry(R0,0.18,6,24,PI*1.5),top); tp.rotation.set(PI/2,0,PI*0.75); tp.position.y=1.1; tp.castShadow=true; g.add(tp);
   for(const [x,z] of [[-lw*0.4,-ld*0.4],[lw*0.4,-ld*0.4],[-lw*0.4,ld*0.4],[lw*0.4,ld*0.4]]) cy(g,0.07,0.09,2.5,M('#7a5a30'),x,0,z,8);
   const roof=cone(g,lw*0.78,1.0,L===1?M('#c94a3a'):texM(TX.leaves('thatch','#9c7a3c','#c9a25a'),{roughness:1}),0,2.45,0,L===1?4:10); roof.rotation.y=PI/4;
   for(let i=0;i<9;i++) cy(g,0.04,0.04,0.28,M(['#2f9e44','#8b2a2a','#e0b040','#3a6fb0'][i%4],{roughness:0.2,transparent:true,opacity:0.85}),-0.5+i*0.13,1.2,-0.25,8);
   bx(g,1.2,0.04,0.2,M('#6b4a2e'),0,1.6,-0.3);
   for(let i=0;i<4;i++){ const a=PI*0.85+i*0.45; const x=Math.cos(a)*(R0+0.55), z=Math.sin(a)*(R0+0.55); cy(g,0.03,0.05,0.72,steel(),x,0,z,8); cy(g,0.17,0.17,0.06,M('#c94a3a'),x,0.72,z,14); }
   sign(g,label('bar'+L,L===3?'TIKI LOUNGE':L===2?'COCKTAILS':'BIER','#2a6f4a','#ffe9a8',512,128),1.2,0.3,0,2.15,ld*0.42,0,{glow:0.2}); },
 filter(r,{L,b}){ const bm=L===3?M('#2f86c4',{metalness:0.5,roughness:0.3}):M('#6b7a86',{metalness:0.5,roughness:0.45}); bx(r,1.2,0.1,1.2,M('#8a8f94'),0,0,0); cy(r,0.35,0.35,1.1,bm,-0.2,0.1,-0.15,20); sph(r,0.35,bm,-0.2,1.2,-0.15,1,0.4,1,20);
   bx(r,0.45,0.5,0.4,M('#d8302f',{roughness:0.4}),0.3,0.1,0.25); tube(r,[[-0.2,0.6,0.2],[0.0,0.45,0.35],[0.3,0.4,0.3]],0.06,steel(),10,8); tube(r,[[0.1,0.9,-0.15],[0.4,0.9,-0.15],[0.45,0.1,-0.4]],0.05,steel(),10,8);
   cy(r,0.08,0.08,0.03,M('#ffffff'),-0.2,0.95,0.2,16).rotation.x=PI/2; const lamp=sph(r,0.04,emis(b&&b.broken?'#ff3020':'#40ff60'),0.3,0.7,0.46,1,1,1,8); },
 turm(r,{L}){ const pm=L===3?M('#d8302f'):M('#ffffff',{roughness:0.4}); const h=L===1?1.6:2.2; for(const [x,z] of [[-0.4,-0.4],[0.4,-0.4],[-0.4,0.4],[0.4,0.4]]) bx(r,0.07,h,0.07,pm,x,0,z);
   bx(r,0.9,0.06,0.9,wood('#b07a48','tu'),0,h,0); bx(r,0.6,0.5,0.06,pm,0,h+0.4,-0.35); bx(r,0.6,0.08,0.4,pm,0,h+0.4,-0.15); for(let i=0;i<5;i++) bx(r,0.6,0.04,0.04,pm,0,0.3+i*h/5,0.5);
   if(L===3){ bx(r,1.0,0.9,1.0,M('#d8302f'),0,h+0.06,0); bx(r,1.1,0.1,1.1,M('#f4f4f4'),0,h+0.96,0); sign(r,label('bw','RETTUNG','#d8302f','#fff',256,64),0.8,0.2,0,h+0.55,0.51); } else { cy(r,0.02,0.02,1.2,M('#ddd'),0.3,h,0.2,6); cone(r,0.6,0.25,texM(TX.stripes('tus','#d8302f','#ffffff',8)),0.3,h+1.05,0.2,12); }
   const rc=TX.canvasTex2('rkreuz',128,128,(x,W,H)=>{ x.fillStyle='#fff'; x.fillRect(0,0,W,H); x.fillStyle='#d8302f'; x.fillRect(W*0.38,H*0.15,W*0.24,H*0.7); x.fillRect(W*0.15,H*0.38,W*0.7,H*0.24); }); sign(r,rc,0.28,0.28,0,h-0.3,0.45);
   const ring=new THREE.Mesh(new THREE.TorusGeometry(0.18,0.05,8,16),M('#ff6a1a')); ring.position.set(0.44,1.0,0); ring.rotation.y=PI/2; r.add(ring); },
 dusche_s(r,{L,u}){ const fm=M(L===3?'#2f9e44':'#2f86c4',{roughness:0.4,metalness:0.2}); bx(r,1.2,0.06,1.2,tileM('#9fd6e8','#e6f6fb',4,'dss'),0,0,0); cy(r,0.06,0.06,0.02,M('#555'),0,0.06,0,12);
   for(const s of [-1,1]) cy(r,0.05,0.05,2.6,fm,s*0.5,0.06,-0.4,10); const cb=bx(r,1.06,0.1,0.1,fm,0,2.62,-0.4); tube(r,[[0,2.62,-0.4],[0,2.72,-0.2],[0,2.68,0.0]],0.03,fm,8,6);
   const bk=new THREE.Group(); bk.position.set(0,2.45,0.05); r.add(bk); const bu=new THREE.Mesh(new THREE.CylinderGeometry(0.34,0.24,0.42,18,1,true),M(L===2?'#ff7a1a':'#ffd23f',{roughness:0.35,side:THREE.DoubleSide})); bu.castShadow=true; bk.add(bu); const bb=new THREE.Mesh(new THREE.CircleGeometry(0.24,18),M('#e0b030')); bb.rotation.x=PI/2; bb.position.y=-0.21; bk.add(bb);
   const wm=M('#bfefff',{transparent:true,opacity:0.0,roughness:0.1,depthWrite:false}); const sw=cy(r,0.18,0.42,2.2,wm,0.15,0.06,0.15,14); sw.castShadow=false;
   u.push((dt,t)=>{ const k=(t*0.18)%1; const tip=k>0.85?Math.sin((k-0.85)/0.15*PI):0; bk.rotation.z=tip*1.6; wm.opacity=tip*0.45; });
   bx(r,0.05,1.0,0.03,M('#dddddd'),0.5,1.0,-0.36); sph(r,0.05,M('#d8302f'),0.5,1.0,-0.33,1,1,1,8); sign(r,label('dss'+L,'SCHWALL!','#2f86c4','#fff',256,64),0.5,0.13,0,2.25,-0.35); },
 sauna(r,{L,lw,ld}){ const lm=L===1?wood('#a8733f','sa'):wood('#7a4e2a','sa2'); const hw=lw*0.9, hd=ld*0.8, h=2.3;
   for(let i=0;i<8;i++){ const y=0.15+i*0.27; const lg=cy(r,0.14,0.14,hw,lm,0,0,-hd/2,10); lg.rotation.z=PI/2; lg.position.set(0,y,-hd/2); const lg2=cy(r,0.14,0.14,hd,lm,0,0,0,10); lg2.rotation.x=PI/2; lg2.position.set(-hw/2,y,0); const lg3=lg2.clone(); lg3.position.x=hw/2; r.add(lg3); }
   bx(r,hw,2.2,0.12,lm,0,0,hd/2); const roofM=texM(TX.planks('saroof','#4a3426',{n:8}),{roughness:0.9}); const ra=0.5, rl=(hd/2+0.25)/Math.cos(ra); for(const s of [-1,1]){ const rf=new THREE.Mesh(new THREE.BoxGeometry(hw+0.4,0.1,rl),roofM); rf.position.set(0,h+0.05+Math.sin(ra)*rl/2,s*Math.cos(ra)*rl/2); rf.rotation.x=s*ra; rf.castShadow=true; rf.receiveShadow=true; r.add(rf); } const gab=new THREE.Shape(); gab.moveTo(-hd/2,0); gab.lineTo(hd/2,0); gab.lineTo(0,Math.tan(ra)*hd/2); gab.lineTo(-hd/2,0); for(const s of [-1,1]){ const gm=new THREE.Mesh(new THREE.ShapeGeometry(gab),lm); gm.rotation.y=PI/2; gm.position.set(s*hw/2,h+0.02,0); gm.material.side=THREE.DoubleSide; r.add(gm); }
   bx(r,0.75,1.9,0.05,wood('#5e3a1e','sad'),-0.3,0.1,hd/2+0.05); bx(r,0.3,0.35,0.02,M('#ffc870',{emissive:'#ff9a3a',emissiveIntensity:0.9}),-0.3,1.3,hd/2+0.08); cy(r,0.02,0.02,0.12,chrome(),-0.02,1.0,hd/2+0.1,6).rotation.x=PI/2;
   sign(r,label('sau'+L,L===3?'AUFGUSS 100°':L===2?'SAUNA 90°':'SAUNA 80°','#5a3a2a','#ffd8a0',512,128),0.9,0.22,0.45,1.75,hd/2+0.07);
   cy(r,0.08,0.08,0.9,M('#333',{metalness:0.6}),hw*0.3,h+0.2,-hd*0.2,10); bx(r,0.5,0.06,0.3,wood('#a8733f','sab'),0.55,0.42,hd/2+0.35); for(const s of [-1,1]) bx(r,0.05,0.42,0.25,wood('#a8733f','sab'),0.55+s*0.2,0,hd/2+0.35); },
 ruhe(r,{L,lw,ld}){ bx(r,lw*0.96,0.08,ld*0.96,wood('#c9a06a','ru'),0,0,0); const cur=M(L===3?'#7a2a3a':'#e8dcc8',{roughness:0.9,side:THREE.DoubleSide}); for(const [x,z] of [[-lw*0.46,-ld*0.46],[lw*0.46,-ld*0.46],[-lw*0.46,ld*0.46],[lw*0.46,ld*0.46]]) cy(r,0.05,0.05,2.3,M('#6b4a2e'),x,0,z,8);
   bx(r,lw*0.96,0.08,0.08,M('#6b4a2e'),0,2.3,-ld*0.46); bx(r,lw*0.96,0.08,0.08,M('#6b4a2e'),0,2.3,ld*0.46); bx(r,0.08,0.08,ld*0.96,M('#6b4a2e'),-lw*0.46,2.3,0); bx(r,0.08,0.08,ld*0.96,M('#6b4a2e'),lw*0.46,2.3,0);
   for(let i=0;i<6;i++){ const p=new THREE.Mesh(new THREE.PlaneGeometry(0.42,2.1),cur); p.position.set(-lw*0.46+0.25+i*0.55*(lw*0.92/3.0)/1.1,1.2,-ld*0.46+0.03); p.rotation.y=Math.sin(i*1.3)*0.25; r.add(p); }
   const cp=new THREE.Mesh(new THREE.PlaneGeometry(lw*0.9,2.1),cur); cp.position.set(-lw*0.46+0.03,1.2,0); cp.rotation.y=PI/2; r.add(cp);
   for(let i=0;i<2;i++){ const m=loungerModel(L===1?1:L); m.position.set(-0.5+i*1.0,0.08,0.2); r.add(m); }
   plant(r,lw*0.36,-ld*0.32,1.0); if(L===3){ bx(r,0.7,0.9,0.4,M('#8a8070'),lw*0.3,0.08,-ld*0.4); bx(r,0.4,0.25,0.05,emis('#ff8a2a',1.5),lw*0.3,0.25,-ld*0.19); } },
 dampf(r,{L,lw,ld,u}){ const tm=tileM(L===3?'#2f6f8a':'#3aa0b0','#e6f2f2',8,'da'); const hw=lw*0.86, hd=ld*0.86;
   bx(r,hw,1.6,hd,tm,0,0,0); const dome=sph(r,Math.min(hw,hd)*0.5,tm,0,1.6,0,1,0.55,1,24); bx(r,0.7,1.95,0.06,glass(),0,0,hd/2+0.01); bx(r,0.8,0.1,0.1,chrome(),0,1.95,hd/2+0.02);
   sign(r,label('dmp'+L,L===3?'HAMAM':'DAMPFBAD','#1f5a6e','#e8fbff',512,128),0.95,0.24,0,1.35,hd/2+0.05);
   const pm=M('#ffffff',{transparent:true,opacity:0.35,roughness:1,depthWrite:false}); const puffs=[]; for(let i=0;i<5;i++){ const p=sph(r,0.25,pm,0,2.2,0,1,1,1,10); p.castShadow=false; puffs.push(p); }
   u.push((dt,t)=>{ puffs.forEach((p,i)=>{ const k=(t*0.25+i/5)%1; p.position.set(Math.sin(i*2.1)*0.3,2.0+k*1.6,Math.cos(i*1.7)*0.3); p.scale.setScalar(0.6+k*1.8); p.material.opacity=0.32*(1-k); }); }); },
 whirl(r,{L,lw,ld,u}){ const R0=Math.min(lw,ld)*0.44; const sm=L===3?M('#f2efe8',{roughness:0.3}):L===2?tileM('#3aa0d0','#ffffff',8,'wh'):wood('#a8733f','wh');
   const ring=cy(r,R0+0.12,R0+0.16,0.62,sm,0,0,0,32); const inner=cy(r,R0,R0,0.02,M('#3fc0e8',{transparent:true,opacity:0.88,roughness:0.05,emissive:'#1aa0d0',emissiveIntensity:0.3}),0,0.615,0,32);
   const rim=new THREE.Mesh(new THREE.TorusGeometry(R0+0.06,0.07,8,32),L===3?M('#d8b04a',{metalness:0.8,roughness:0.25}):M('#e8e8e8')); rim.rotation.x=PI/2; rim.position.y=0.62; r.add(rim);
   bx(r,0.6,0.2,0.3,sm,0,0,R0+0.25); bx(r,0.6,0.2,0.3,sm,0,0.2,R0+0.12).scale.z=0.6;
   const bm=M('#ffffff',{transparent:true,opacity:0.6,roughness:0.2}); const bub=[]; for(let i=0;i<14;i++){ const s=sph(r,0.04,bm,0,0.58,0,1,1,1,6); s.castShadow=false; bub.push(s); }
   u.push((dt,t)=>{ bub.forEach((s,i)=>{ const a=i*2.4+t*0.8, rr=R0*(0.2+((i*37)%10)/12); s.position.set(Math.cos(a)*rr,0.64+Math.abs(Math.sin(t*6+i))*0.05,Math.sin(a)*rr); }); });
   if(L===3){ for(let i=0;i<3;i++) cy(r,0.04,0.03,0.3,M('#e8f0d0',{transparent:true,opacity:0.7}),R0*0.8+i*0.08,0.62,-R0*0.5,8); } },
 eiswasser(r,{L}){ const bm=L===1?wood('#8a5a32','ew'):M('#cfe8f0',{roughness:0.2,metalness:0.3}); cy(r,0.5,0.55,0.95,bm,0,0,0,24); for(const y of [0.2,0.75]){ const hoop=new THREE.Mesh(new THREE.TorusGeometry(0.53,0.025,6,24),M('#555',{metalness:0.7})); hoop.rotation.x=PI/2; hoop.position.y=y; r.add(hoop); }
   cy(r,0.47,0.47,0.02,M('#aee8ff',{transparent:true,opacity:0.85,roughness:0.05}),0,0.88,0,24); for(let i=0;i<6;i++) bx(r,0.1,0.08,0.1,M('#ffffff',{transparent:true,opacity:0.8,roughness:0.05}),Math.cos(i)*0.25,0.89,Math.sin(i*1.7)*0.25).rotation.y=i;
   bx(r,0.5,0.3,0.3,wood('#a8733f','ews'),0,0,0.62); },
 pflanze(r,{L,u}){ const h=L===1?1.1:1.8; cy(r,0.22,0.17,0.45,M(L===3?'#f2efe8':'#c0683a',{roughness:0.8}),0,0,0,16); cy(r,0.21,0.21,0.03,M('#4a3020'),0,0.44,0,16);
   tube(r,[[0,0.45,0],[0.03,0.45+h*0.5,0.02],[0.06,0.45+h,0.04]],0.045,M('#8a6a3a',{roughness:0.9}),10,6);
   const lf=M('#3f8a35',{roughness:0.7,side:THREE.DoubleSide}); for(let i=0;i<8;i++){ const a=i/8*PI*2; const fr=new THREE.Mesh(new THREE.PlaneGeometry(0.22,0.9),lf); fr.geometry.translate(0,0.45,0); fr.position.set(0.06,0.45+h,0.04); fr.rotation.set(1.05,a,0,'YXZ'); fr.castShadow=true; r.add(fr); }
   if(L===3){ const lm=[]; for(let i=0;i<10;i++){ const s=sph(r,0.03,emis(['#ffd23f','#ff6fa3','#7fd0ff'][i%3],2.2),Math.cos(i)*0.15,0.6+i*h/10,Math.sin(i)*0.15,1,1,1,6); s.castShadow=false; lm.push(s); } u.push((dt,t)=>lm.forEach((s,i)=>s.visible=((t*2+i)|0)%3!==0)); } },
 schirm(r,{L,wd}){ const cols=wd.id==='alien'?['#7a3aff','#3affc8']:wd.id==='strand'?['#ff6f61','#ffffff']:['#3fa9f5','#ffffff']; cy(r,0.22,0.24,0.08,M('#555'),0,0,0,16); cy(r,0.03,0.03,2.3,M('#eeeeee'),0,0.08,0,8);
   if(L===3){ const sh=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1.5),M(cols[0],{side:THREE.DoubleSide,roughness:0.9})); sh.rotation.set(-PI/2+0.15,0,0.1); sh.position.y=2.3; sh.castShadow=true; r.add(sh); }
   else { const c=cone(r,L===2?1.05:0.85,0.38,texM(TX.stripes('sch'+cols.join(''),cols[0],cols[1],12),{side:THREE.DoubleSide}),0,2.05,0,16,true); sph(r,0.04,M('#eee'),0,2.45,0,1,1,1,8); } },
 zwerg(r,{L}){ const robe=M(L===3?'#d8b04a':'#ffffff',{roughness:L===3?0.25:0.9,metalness:L===3?0.8:0}); cy(r,0.16,0.2,0.08,M('#7a7a7a'),0,0,0,12); cone(r,0.17,0.4,robe,0,0.08,0,12); sph(r,0.11,M(L===3?'#e8c860':'#f2c8a0',{metalness:L===3?0.8:0}),0,0.55,0,1,1,1,12);
   sph(r,0.1,M(L===3?'#e8c860':'#f4f4f4'),0,0.48,0.05,1,0.9,0.6,10); cone(r,0.1,0.3,M(L===3?'#d8b04a':'#d8302f'),0,0.62,0,10); if(L>=2){ const sn=tube(r,[[0.08,0.56,0.06],[0.14,0.66,0.04],[0.14,0.8,0.0]],0.015,M('#ffd23f'),8,6); } },
 blumen(r,{L}){ if(L===3){ const ar=tube(r,[[-0.6,0,0],[-0.6,1.6,0],[0,2.2,0],[0.6,1.6,0],[0.6,0,0]],0.04,M('#ffffff'),24,6); for(let i=0;i<22;i++){ const a=i/21; const p=ar.geometry.parameters.path.getPoint(a); sph(r,0.08,M(i%3?'#e83a5a':'#3f8a35'),p.x+Math.sin(i)*0.04,p.y,p.z+0.04,1,1,1,8); } bx(r,1.4,0.25,0.4,wood('#8a5a32','bl'),0,0,0); return; }
   bx(r,L===2?1.2:0.8,0.36,0.42,L===2?wood('#8a5a32','bl'):M('#c0683a',{roughness:0.8}),0,0,0); bx(r,(L===2?1.2:0.8)-0.06,0.04,0.36,M('#4a3020'),0,0.34,0);
   const n=L===2?9:6; for(let i=0;i<n;i++){ const x=-(L===2?0.5:0.3)+i*((L===2?1.0:0.6)/(n-1)); cy(r,0.012,0.012,0.22,M('#3f8a35'),x,0.36,(i%2?0.08:-0.08),5); sph(r,0.075,M(['#e83a5a','#ffd23f','#ff7ab8','#ffffff'][i%4],{roughness:0.8}),x,0.6,(i%2?0.08:-0.08),1,0.8,1,8); sph(r,0.08,M('#4f9a3a'),x+0.04,0.42,0,1,0.6,1,8); } },
 kristall(r,{L,u}){ const cm=emis(['#7affd8','#ff5ad8','#7a8aff'][L-1],1.4); cm.transparent=true; cm.opacity=0.88; const cs=[]; for(let i=0;i<5;i++){ const h=0.6+((i*37)%5)*0.25*(1+L*0.3); const c=new THREE.Mesh(new THREE.OctahedronGeometry(0.18,0),cm); c.scale.set(0.8,h/0.36,0.8); c.position.set(Math.cos(i*1.3)*0.22,h/2,Math.sin(i*1.3)*0.22); c.rotation.set(Math.sin(i)*0.3,i,Math.cos(i)*0.3); c.castShadow=true; r.add(c); cs.push(c); }
   cy(r,0.4,0.45,0.1,M('#3a3550',{roughness:0.9}),0,0,0,10); u.push((dt,t)=>{ cm.emissiveIntensity=1.1+Math.sin(t*2.2)*0.5; }); },
 pilz(r,{L}){ const s=0.8+L*0.25; cy(r,0.11*s,0.15*s,1.0*s,M('#efe6d0',{roughness:0.8}),0,0,0,14); const cap=sph(r,0.55*s,M(L===3?'#8a3aff':'#d83a6a',{roughness:0.6,emissive:L===3?'#5a1aff':'#7a1030',emissiveIntensity:0.35}),0,1.0*s,0,1,0.5,1,20);
   for(let i=0;i<7;i++){ const a=i*0.9; sph(r,0.07*s,emis('#fff6c0',1.2),Math.cos(a)*0.38*s,1.0*s+0.18*s,Math.sin(a)*0.38*s,1,0.5,1,8); } },
 saeule(r,{L,th}){ const tm=tileM(L===3?'#d8d0a8':'#ffffff',L===3?'#c8c098':'#dfe9ef',4,'sae'+L); bx(r,0.7,0.2,0.7,M('#e8e4d8'),0,0,0); bx(r,0.5,2.8,0.5,tm,0,0.2,0); bx(r,0.72,0.18,0.72,M('#e8e4d8'),0,3.0,0);
   if(L>=2){ const a=new THREE.Mesh(new THREE.TorusGeometry(0.55,0.12,8,16,PI),tm); a.position.set(0.55,3.0,0); r.add(a); } },
 rbau(r,{b,L,lw,ld,W}){ const H=SL.towerH(b); const cm=M(['#b07a48','#2f6fb6','#d8302f'][L-1],{roughness:0.5,metalness:L>1?0.4:0}); const dk=L===1?wood('#a8733f','rbd'):M('#e8e4d8',{roughness:0.6});
   for(const [x,z] of [[-0.62,-0.62],[0.62,-0.62],[-0.62,0.62],[0.62,0.62]]) bx(r,0.14,H,0.14,cm,x,0,z); for(let k=1;k<4;k++){ const y=H*k/4; bx(r,1.38,0.06,0.06,cm,0,y,-0.62); bx(r,0.06,0.06,1.38,cm,-0.62,y,0); }
   bx(r,1.5,0.14,1.5,dk,0,H,0); for(const [x,z,w,d] of [[0,-0.72,1.5,0.05],[-0.72,0,0.05,1.5],[0.72,0,0.05,1.5]]) bx(r,w,0.9,d,M('#ffffff',{transparent:true,opacity:0.35,roughness:0.1}),x,H+0.14,z); tube(r,[[-0.72,H+1.05,-0.72],[0.72,H+1.05,-0.72],[0.72,H+1.05,0.6]],0.03,chrome(),8,6);
   // Treppe (Wendel) hinten links
   const n=Math.round(H/0.22); for(let i=0;i<n;i++){ const a=i/n*PI*2*1.0+PI; bx(r,0.55,0.05,0.25,dk,-0.25+Math.cos(a)*0.32,i*H/n,-0.25+Math.sin(a)*0.32).rotation.y=-a; } cy(r,0.06,0.06,H,steel(),-0.25,0,-0.25,8);
   // Dach
   for(const [x,z] of [[-0.62,-0.62],[0.62,-0.62],[-0.62,0.62],[0.62,0.62]]) bx(r,0.06,1.9,0.06,cm,x,H+0.14,z); const rf=cone(r,1.25,0.7,texM(TX.stripes('rbr'+L,L===3?'#d8302f':'#ffd23f','#ffffff',12)),0,H+2.0,0,4); rf.rotation.y=PI/4;
   sign(r,label('rb'+L,'RUTSCHE','#2f6fb6','#ffffff',512,128),1.0,0.25,0,H+1.65,0.75,0,{glow:0.3});
   // Rutsche selbst (Weltkoordinaten -> lokal zurückrechnen)
   const land=b.slide&&b.slide.land&&W?W.b.find(x=>x.id===b.slide.land):null; const pts=SL.path3d(b,land); if(pts.length>=3){ const inv=new THREE.Matrix4(); r.updateMatrixWorld(true); const g0=new THREE.Group(); r.add(g0); const rel=new THREE.Matrix4().copy(r.matrixWorld).invert(); const parentMW=r.parent?r.parent.matrixWorld:new THREE.Matrix4(); rel.copy(new THREE.Matrix4().compose(r.position,r.quaternion,r.scale)).invert();
     const vp=pts.map(p=>new THREE.Vector3(p[0],p[1],p[2]).applyMatrix4(rel)); const curve=new THREE.CatmullRomCurve3(vp,false,'catmullrom',0.4); const len=curve.getLength(); const steps=Math.max(20,Math.round(len*6)); const col=['#ffd23f','#ff6a1a','#2fb0e0'][L-1];
     if(L===3){ const m=new THREE.Mesh(new THREE.TubeGeometry(curve.clone?curve:curve,steps,0.48,14,false),M(col,{roughness:0.25,transparent:true,opacity:0.85,side:THREE.DoubleSide})); m.castShadow=true; g0.add(m); }
     else { const geo=halfpipe20(curve,steps); const m=new THREE.Mesh(geo,M(col,{roughness:0.25,side:THREE.DoubleSide})); m.castShadow=true; m.receiveShadow=true; g0.add(m);
       const wm=M('#bfefff',{transparent:true,opacity:0.55,roughness:0.05}); const wt=new THREE.Mesh(new THREE.TubeGeometry(curve,steps,0.06,6,false),wm); wt.scale.set(1,1,1); wt.position.y=0.03; wt.castShadow=false; g0.add(wt); }
     // Stützen
     for(let i=2;i<vp.length-2;i++){ const p=vp[i]; if(p.y>0.7) cy(g0,0.07,0.08,p.y-0.45,steel(),p.x,0,p.z,8); } } },
 // ---------- 2.0 neue Objekte ----------
 spind(r,{L}){ const cols=['#3a7fb8','#2f9e74','#d8a12a']; const n=3, cw=0.46; for(let i=0;i<n;i++){ const x=(i-1)*cw; bx(r,cw-0.02,1.95,0.5,M(cols[(L-1)%3],{roughness:0.35,metalness:0.3}),x,0.05,-0.4); for(let k=0;k<2;k++){ bx(r,cw-0.06,0.9,0.02,M(TX.shade(cols[(L-1)%3],-0.08).replace('rgb','rgb'),{roughness:0.35,metalness:0.3}),x,0.1+k*0.95,-0.14); for(let j=0;j<4;j++) bx(r,cw*0.6,0.015,0.01,M('#1a2a3a'),x,0.75+k*0.95-j*0.04,-0.125); cy(r,0.025,0.025,0.03,chrome(),x+cw*0.3,0.55+k*0.95,-0.12,8).rotation.x=PI/2; } } bx(r,1.45,0.04,0.55,M('#555'),0,0,-0.4);
   bx(r,1.2,0.05,0.32,wood('#b07a48','spb'),0,0.42,0.25); for(const s of [-1,1]) bx(r,0.05,0.42,0.3,steel(),s*0.5,0,0.25); },
 automat(r,{L}){ const c=['#d8302f','#1f6fd0','#2f9e44'][(L-1)%3]; bx(r,0.95,1.95,0.75,M(c,{roughness:0.3}),0,0,-0.25,{r:0.04}); bx(r,0.62,1.35,0.02,glass(),-0.1,0.45,0.13);
   for(let i=0;i<5;i++) for(let j=0;j<4;j++) cy(r,0.04,0.04,0.16,M(['#d8302f','#ffd23f','#2f9e44','#ff7a3a','#ffffff'][(i+j)%5],{roughness:0.3}),-0.35+j*0.17,0.55+i*0.25,-0.02,8);
   bx(r,0.18,0.5,0.03,M('#222'),0.33,0.95,0.13); bx(r,0.12,0.06,0.02,emis('#40ff60',1),0.33,1.3,0.15); bx(r,0.55,0.15,0.04,M('#111'),-0.1,0.18,0.13); sign(r,label('aut'+c,'KALT!',c,'#fff',256,64),0.75,0.18,0,1.75,0.14,0,{glow:0.3}); },
 muell(r,{L}){ const c=['#2f9e44','#ff7a1a','#3a3a3a'][(L-1)%3]; cy(r,0.24,0.22,0.85,M(c,{roughness:0.5}),0,0,0,16); cy(r,0.26,0.26,0.06,M(TX.shade(c,-0.2)),0,0.85,0,16); cy(r,0.04,0.04,0.04,M('#222'),0,0.91,0,8);
   const t=label('muell','MÜLL',c,'#fff',256,96); const s=sign(r,t,0.3,0.12,0,0.55,0.235); },
 tischtennis(r,{L,lw,ld}){ const tm=M('#1f6a4a',{roughness:0.5}); const tw=Math.min(2.74,lw*0.92), tdp=Math.min(1.52,ld*0.92); bx(r,tw,0.04,tdp,tm,0,0.72,0); bx(r,tw,0.006,0.02,M('#fff'),0,0.765,0); bx(r,0.02,0.006,tdp,M('#fff'),0,0.765,0);
   for(const [x,z] of [[-tw*0.4,-tdp*0.4],[tw*0.4,-tdp*0.4],[-tw*0.4,tdp*0.4],[tw*0.4,tdp*0.4]]) bx(r,0.05,0.72,0.05,steel(),x,0,z); bx(r,0.02,0.15,tdp+0.1,M('#ffffff',{transparent:true,opacity:0.7}),0,0.76,0);
   const bat=cy(r,0.08,0.08,0.015,M('#d8302f'),tw*0.3,0.77,0.2,14); sph(r,0.02,M('#ff9a3a'),-tw*0.2,0.78,-0.1,1,1,1,8); },
 strandkorb(r,{L}){ const wk=texM(TX.planks('weave','#e8d6a8',{n:14}),{roughness:0.95}); const st=TX.stripes('skb'+L,L===2?'#2f6fb6':'#d8302f','#ffffff',8); bx(r,1.25,0.45,0.8,wk,0,0,0); bx(r,1.25,0.1,0.75,M('#ffffff',{map:st,roughness:0.9}),0,0.45,0.02);
   const back=bx(r,1.25,1.0,0.12,wk,0,0.5,-0.36); const hood=bx(r,1.25,0.12,0.6,wk,0,1.45,-0.15); hood.rotation.x=-0.35; for(const s of [-1,1]) bx(r,0.1,0.95,0.8,wk,s*0.62,0.45,-0.05);
   const inner=new THREE.Mesh(new THREE.PlaneGeometry(1.1,0.9),M('#ffffff',{map:st,roughness:0.9})); inner.position.set(0,1.0,-0.29); r.add(inner); },
 surf(r,{L}){ bx(r,1.3,0.08,0.4,wood('#8a5a32','sfr'),0,1.0,-0.35); for(const s of [-1,1]) bx(r,0.07,1.2,0.07,wood('#8a5a32','sfr'),s*0.6,0,-0.35);
   const cols=['#ff6f61','#ffd23f','#3fa9f5','#7ed957']; for(let i=0;i<4;i++){ const bd=sph(r,0.28,M(cols[i],{roughness:0.3}),-0.45+i*0.3,1.0,-0.25,0.45,2.6,0.1,14); bd.rotation.x=-0.25; bx(r,0.02,1.6,0.02,M('#fff'),-0.45+i*0.3,0.3,-0.21).visible=false; }
   sign(r,label('surf','SURF-VERLEIH','#2f6fb6','#ffe9a8',512,96),1.1,0.2,0,1.25,-0.29); bx(r,0.5,0.8,0.4,wood('#b07a48','sfc'),0.35,0,0.35); },
 volley(r,{L,lw,ld}){ const lm=M('#ffffff',{roughness:0.6}); bx(r,lw*0.94,0.015,0.05,lm,0,0.005,-ld*0.46); bx(r,lw*0.94,0.015,0.05,lm,0,0.005,ld*0.46); bx(r,0.05,0.015,ld*0.94,lm,-lw*0.46,0.005,0); bx(r,0.05,0.015,ld*0.94,lm,lw*0.46,0.005,0);
   for(const s of [-1,1]) cy(r,0.05,0.05,2.45,M('#d8d8d8',{metalness:0.6}),0,0,s*ld*0.5,10); const net=TX.canvasTex2('vnet',256,64,(x,W,H)=>{ x.clearRect(0,0,W,H); x.strokeStyle='rgba(20,20,20,0.85)'; x.lineWidth=2; for(let i=0;i<=W;i+=10){ x.beginPath(); x.moveTo(i,0); x.lineTo(i,H); x.stroke(); } for(let j=0;j<=H;j+=10){ x.beginPath(); x.moveTo(0,j); x.lineTo(W,j); x.stroke(); } x.fillStyle='#fff'; x.fillRect(0,0,W,7); });
   const nm=new THREE.Mesh(new THREE.PlaneGeometry(ld,0.9),M('#ffffff',{map:net,transparent:true,side:THREE.DoubleSide,alphaTest:0.3})); nm.position.set(0,1.95,0); nm.rotation.y=PI/2; r.add(nm); sph(r,0.11,M('#ffe9a8'),lw*0.22,0.11,0.3,1,1,1,12); },
 uhr(r,{L}){ cy(r,0.05,0.06,2.6,M('#2a2d31',{metalness:0.6}),0,0,0,10); const fc=TX.canvasTex2('clock',256,256,(x,W,H)=>{ x.fillStyle='#fff'; x.beginPath(); x.arc(W/2,H/2,W*0.48,0,7); x.fill(); x.strokeStyle='#222'; x.lineWidth=10; x.stroke(); for(let i=0;i<12;i++){ const a=i/12*PI*2; x.fillStyle='#222'; x.fillRect(W/2+Math.cos(a)*W*0.38-4,H/2+Math.sin(a)*H*0.38-4,8,8); } x.lineWidth=9; x.beginPath(); x.moveTo(W/2,H/2); x.lineTo(W/2,H*0.2); x.stroke(); x.lineWidth=6; x.beginPath(); x.moveTo(W/2,H/2); x.lineTo(W*0.73,H/2); x.stroke(); });
   const c=cy(r,0.3,0.3,0.1,M('#2a2d31',{metalness:0.6}),0,2.6,0,24); c.rotation.x=PI/2; c.position.y=2.9; for(const s of [1,-1]){ const f=sign(r,fc,0.52,0.52,0,2.9,s*0.056,s>0?0:PI); } },
 ring(r,{L}){ bx(r,0.09,1.6,0.09,M('#ffffff'),0,0,0); bx(r,0.4,0.06,0.06,M('#ffffff'),0,1.45,0); const rg=new THREE.Mesh(new THREE.TorusGeometry(0.3,0.08,10,20),texM(TX.stripes('rring','#ff3a1a','#ffffff',8))); rg.position.set(0,1.1,0.08); r.add(rg); rg.castShadow=true; cy(r,0.2,0.22,0.06,M('#888'),0,0,0,12); },
 nudel(r,{L}){ bx(r,0.9,0.5,0.6,wood('#b07a48','nk'),0,0,0); const cols=['#ff3aa0','#3affc8','#ffd23f','#3a8aff','#7aff3a','#ff7a1a']; for(let i=0;i<8;i++){ const n=cy(r,0.05,0.05,1.5,M(cols[i%6],{roughness:0.6}),-0.3+(i%4)*0.2,0.4,-0.12+(i>>2)*0.22,10); n.rotation.z=(i%2?0.15:-0.12); n.rotation.x=(i>>2?0.1:-0.1); } sign(r,label('nud','NUDELN','#ff3aa0','#fff',256,64),0.6,0.15,0,0.3,0.305); },
 grill(r,{L,u}){ cy(r,0.36,0.3,0.32,M('#222',{metalness:0.5,roughness:0.4}),0,0.6,0,20); for(const a of [0,2.1,4.2]) { const lg=bx(r,0.04,0.62,0.04,M('#333',{metalness:0.5}),Math.cos(a)*0.22,0,Math.sin(a)*0.22); lg.rotation.z=Math.cos(a)*0.2; lg.rotation.x=-Math.sin(a)*0.2; }
   cy(r,0.33,0.33,0.01,M('#888',{metalness:0.8}),0,0.92,0,20); for(let i=0;i<5;i++){ const w=cy(r,0.035,0.035,0.28,M('#b05a3a',{roughness:0.5}),-0.2+i*0.1,0.95,0,8); w.rotation.x=PI/2; }
   const sm=M('#cccccc',{transparent:true,opacity:0.35,roughness:1,depthWrite:false}); const ps=[]; for(let i=0;i<4;i++){ const p=sph(r,0.12,sm,0,1.1,0,1,1,1,8); p.castShadow=false; ps.push(p); } u.push((dt,t)=>ps.forEach((p,i)=>{ const k=(t*0.4+i/4)%1; p.position.set(Math.sin(i*2)*0.1,1.05+k*1.2,0); p.scale.setScalar(0.5+k*1.5); p.material.opacity=0.3*(1-k); }));
   bx(r,0.7,0.85,0.45,wood('#b07a48','grt'),0.75,0,0); sign(r,label('wurst','WÜRSTCHEN','#b2221a','#ffe9a8',512,96),0.7,0.14,0.75,0.6,0.23); },
 handtuch(r,{L}){ // Handtuch-Reservierungs-Automat (Liegen-Reservierung im Morgengrauen)
   bx(r,0.8,1.7,0.6,M('#f2b731',{roughness:0.35}),0,0,-0.2,{r:0.04}); bx(r,0.6,0.5,0.02,M('#1f3a5a'),0,1.05,0.105); const st=TX.canvasTex2('htscr',256,160,(x,W,H)=>{ x.fillStyle='#1f3a5a'; x.fillRect(0,0,W,H); x.fillStyle='#7fffb0'; x.font='bold 26px monospace'; x.fillText('LIEGE 12',20,50); x.fillText('RESERVIERT',20,90); x.fillText('06:00 UHR',20,130); }); sign(r,st,0.56,0.35,0,1.3,0.115);
   for(let i=0;i<3;i++) bx(r,0.5,0.06,0.25,M(['#d8302f','#3fa9f5','#ffd23f'][i],{roughness:0.95}),0,0.3+i*0.07,0.2); sign(r,label('htk','HANDTUCH-SERVICE','#d8302f','#fff',512,96),0.75,0.14,0,1.55,0.105); },
 kalle(r,{L}){ // Kalle-Statue: Bademeister in Pose
   bx(r,0.8,0.5,0.8,M('#d8d0c0',{roughness:0.8}),0,0,0); sign(r,label('kalle','KALLE','#d8b04a','#3a2a10',256,64),0.5,0.12,0,0.3,0.405); const gm=M(L===3?'#e8c860':'#b8b0a0',{metalness:L===3?0.85:0.1,roughness:L===3?0.25:0.7});
   cy(r,0.07,0.08,0.7,gm,-0.1,0.5,0,8); cy(r,0.07,0.08,0.7,gm,0.1,0.5,0,8); sph(r,0.26,gm,0,1.45,0,1,1.1,0.8,14); sph(r,0.21,gm,0,1.15,0.04,1,0.8,0.9,12); sph(r,0.13,gm,0,1.86,0,1,1.1,1,12); bx(r,0.08,0.5,0.08,gm,-0.32,1.5,0).rotation.z=0.6; bx(r,0.08,0.5,0.08,gm,0.3,1.75,0).rotation.z=-2.6; sph(r,0.05,gm,0.48,2.0,0,1,1,1,8); },
 ufo(r,{L,u}){ const hull=M('#b8c0d0',{metalness:0.85,roughness:0.2}); const g=new THREE.Group(); r.add(g); sph(g,0.75,hull,0,1.2,0,1,0.22,1,28); sph(g,0.32,M('#7affd8',{transparent:true,opacity:0.6,emissive:'#3affb0',emissiveIntensity:0.6}),0,1.32,0,1,0.8,1,20);
   const ls=[]; for(let i=0;i<8;i++){ const a=i/8*PI*2; ls.push(sph(g,0.05,emis('#ffd23f',2),Math.cos(a)*0.66,1.18,Math.sin(a)*0.66,1,1,1,8)); } for(const a of [0,2.1,4.2]){ const lg=bx(r,0.04,1.05,0.04,steel(),Math.cos(a)*0.45,0,Math.sin(a)*0.45); lg.rotation.z=Math.cos(a)*0.25; lg.rotation.x=-Math.sin(a)*0.25; }
   const beam=cone(r,0.5,1.05,M('#7affd8',{transparent:true,opacity:0.18,depthWrite:false,emissive:'#3affb0',emissiveIntensity:0.5}),0,0,0,20,true); beam.castShadow=false; u.push((dt,t)=>{ g.position.y=Math.sin(t*1.5)*0.05; g.rotation.y=t*0.5; ls.forEach((s,i)=>s.visible=((t*4+i)|0)%2===0); }); },
 tentakel(r,{L,u}){ bx(r,1.0,0.05,1.0,M('#2a1f3a'),0,0,0); const tm=M('#9a3aff',{roughness:0.4,emissive:'#4a0a8a',emissiveIntensity:0.3}); const tb=tube(r,[[-0.35,0,-0.35],[-0.42,1.0,-0.3],[-0.25,2.0,-0.3],[0.0,2.35,-0.1],[0.1,2.25,0.05]],0.07,tm,24,8);
   for(let i=0;i<6;i++) sph(r,0.03,M('#ffd0ff'),-0.4+i*0.02,0.4+i*0.35,-0.25,1,1,1,6); const wm=M('#7affd8',{transparent:true,opacity:0.35,emissive:'#3affb0',emissiveIntensity:0.4}); cy(r,0.06,0.15,2.15,wm,0.1,0.05,0.05,12).castShadow=false; },
 tuer(r,{L,u}){ // Liminal: Tür ins Nirgendwo
   const fm=M('#e8e4d4',{roughness:0.6}); bx(r,1.1,2.3,0.12,fm,0,0,0); const dk=bx(r,0.86,2.05,0.04,M('#0a0a0a',{emissive:'#141414'}),0,0,0.05); bx(r,0.8,2.0,0.04,M('#d8d0b8'),-0.2,0,0.32).rotation.y=-1.0; sign(r,label('exit','AUSGANG?','#2a7a3a','#e8ffe8',256,64),0.5,0.12,0,2.15,0.07,0,{glow:0.5}); },
 lampe(r,{L,u}){ // Liminal: Flackerlampe
   cy(r,0.03,0.03,2.6,M('#888',{metalness:0.6}),0,0,0,8); bx(r,0.9,0.08,0.22,M('#dcdcd0'),0,2.6,0); const tube1=bx(r,0.8,0.04,0.12,emis('#fffbe0',2.2),0,2.56,0); tube1.castShadow=false; u.push((dt,t)=>{ const f=Math.sin(t*23)+Math.sin(t*7.3); tube1.material.emissiveIntensity=f>1.4?0.1:2.2; }); },
};
// ---------- Becken-Extras (Becken selbst kommt aus der Welt) ----------
function poolExtras(b,wd,g,u,o){ const t=b.type, L=b.lvl||1; const [ax,ay,bx2,by]=poolArea(b); const st=chrome(); const px0=ax*T, px1=bx2*T, pz0=ay*T, pz1=by*T;
  // Leiter (zwei Holme mit Bogen über den Rand)
  const lx=px1-0.5; for(const s of [-0.22,0.22]){ tube(g,[[lx+s,-0.9,pz0+0.08],[lx+s,0.2,pz0+0.08],[lx+s,0.72,pz0-0.05],[lx+s,0.55,pz0-0.3],[lx+s,0.02,pz0-0.32]],0.025,st,20,8); }
  for(let k=0;k<3;k++) box(0.44,0.03,0.07,st,lx,-0.2-k*0.3,pz0+0.1,g);
  if(o.ghost){ const fp=new THREE.Mesh(new THREE.PlaneGeometry((bx2-ax)*T,(by-ay)*T),new THREE.MeshBasicMaterial({color:'#3fc8f0',transparent:true,opacity:0.5})); fp.rotation.x=-Math.PI/2; fp.position.set((ax+bx2)/2*T,0.03,(ay+by)/2*T); g.add(fp); }
  // Bahnenleinen beim Schwimmerbecken ab Stufe 2
  if(t==='becken'&&L>=2){ const n=3; const along=(px1-px0)>(pz1-pz0); for(let i=1;i<=n;i++){ const f=i/(n+1); const pts=along?[[px0+0.1,0.02,pz0+(pz1-pz0)*f],[px1-0.1,0.02,pz0+(pz1-pz0)*f]]:[[px0+(px1-px0)*f,0.02,pz0+0.1],[px0+(px1-px0)*f,0.02,pz1-0.1]]; const ln=tube(g,pts,0.04,texM(TX.stripes('lane','#d8302f','#ffffff',16)),4,6); ln.castShadow=false; } }
  if(t==='kinder'&&L>=2){ cy(g,0.08,0.1,0.5,M('#ffd23f'),(px0+px1)/2,-0.3,(pz0+pz1)/2,10); const wm=M('#bfefff',{transparent:true,opacity:0.4}); const jets=[]; for(let i=0;i<6;i++){ const j=tube(g,[[(px0+px1)/2,0.2,(pz0+pz1)/2],[(px0+px1)/2+Math.cos(i)*0.4,0.9,(pz0+pz1)/2+Math.sin(i)*0.4],[(px0+px1)/2+Math.cos(i)*0.8,0.0,(pz0+pz1)/2+Math.sin(i)*0.8]],0.025,wm,10,5); j.castShadow=false; } }
  if(t==='kinder'&&L>=3){ const sh=new THREE.Group(); sh.position.set(px1-0.4,0,pz1-0.4); g.add(sh); bx(sh,0.6,0.4,1.0,wood('#8a5a32','pir'),0,-0.1,0); cy(sh,0.03,0.03,1.4,M('#6b4a2e'),0,0.3,0,6); const sl=new THREE.Mesh(new THREE.PlaneGeometry(0.6,0.5),M('#ffffff',{side:THREE.DoubleSide})); sl.position.set(0,1.3,0); sh.add(sl); }
  if(t==='sprung') diveTower(b,g,L,px0,px1,pz0,pz1);
  if(t==='rutsche') slideTower(b,g,L,px0,px1,pz0,pz1);
  if(t==='wellen'){ const ww=M('#2a5a7a',{roughness:0.5}); const ex=b.rot&1?px0:(px0+px1)/2, ez=b.rot&1?(pz0+pz1)/2:pz0; bx(g,b.rot&1?0.3:(px1-px0),1.2,b.rot&1?(pz1-pz0):0.3,ww,ex,0,ez-(b.rot&1?0:0.1)); sign(g,label('welle','WELLE ALLE 30 S','#2a5a7a','#bfefff',512,96),1.6,0.3,ex,0.85,ez+0.06,0,{glow:0.4}); } }
function diveTower(b,g,L,px0,px1,pz0,pz1){ const rot=b.rot&1; const tx=rot?b.x*T+0.8:(px0+px1)/2, tz=rot?(pz0+pz1)/2:b.y*T+0.8; const H=[1,3,7.5][L-1]; const cm=M('#e8e4d8',{roughness:0.6}); const st=chrome();
  const tg=new THREE.Group(); tg.position.set(tx,0,tz); if(rot) tg.rotation.y=PI/2; g.add(tg);
  if(L===1){ bx(tg,0.5,0.6,0.6,cm,0,0,-0.3); const bd=bx(tg,0.5,0.06,2.0,M('#3a8ac8',{roughness:0.5}),0,0.62,0.6); for(const s of [-1,1]) tube(tg,[[s*0.3,0,-0.6],[s*0.3,1.4,-0.6],[s*0.3,1.4,-0.2],[s*0.3,0.7,0.0]],0.025,st,10,6); return; }
  for(const [x,z] of [[-0.5,-0.6],[0.5,-0.6]]) bx(tg,0.3,H,0.3,cm,x,0,z); bx(tg,1.4,0.15,1.4,cm,0,H,-0.3); const bd=bx(tg,0.55,0.07,2.2,M('#3a8ac8',{roughness:0.5}),0,H+0.12,0.95);
  for(const s of [-1,1]) bx(tg,0.04,1.0,1.4,M('#ffffff',{transparent:true,opacity:0.0}),s*0.7,H+0.15,-0.3); for(const s of [-1,1]) tube(tg,[[s*0.7,H+0.15,-1.0],[s*0.7,H+1.1,-1.0],[s*0.7,H+1.1,0.4]],0.03,st,10,6);
  for(let i=0;i<Math.round(H/0.3);i++) bx(tg,0.5,0.04,0.25,cm,0,i*0.3,-1.05-(i%2)*0.02); for(const s of [-1,1]) bx(tg,0.04,H+1,0.04,st,s*0.27,0,-1.12);
  sign(tg,label('sp'+L,L===3?'10 m':'3 m','#2a5a7a','#fff',256,128),0.5,0.25,0,H-0.3,-0.14,0); }
function slideTower(b,g,L,px0,px1,pz0,pz1){ const rot=b.rot&1; const tx=rot?b.x*T+0.9:(px0+px1)/2, tz=rot?(pz0+pz1)/2:b.y*T+0.9; const H=[2.2,4.2,6.5][L-1]; const cm=M('#e8e4d8',{roughness:0.6}); const sm=M(['#ffd23f','#ff6a1a','#1a1a2a'][L-1],{roughness:0.25,metalness:0.1});
  const tg=new THREE.Group(); tg.position.set(tx,0,tz); if(rot) tg.rotation.y=-PI/2; g.add(tg);
  for(const [x,z] of [[-0.6,-0.7],[0.6,-0.7],[-0.6,0.5],[0.6,0.5]]) bx(tg,0.14,H,0.14,M('#2f6fb6',{metalness:0.4}),x,0,z); bx(tg,1.4,0.12,1.4,cm,0,H,-0.1);
  for(let i=0;i<Math.round(H/0.3);i++) bx(tg,0.5,0.04,0.25,cm,-0.9,i*0.3,-0.7+((i*0.3)/H)*1.2);
  const end=(rot?(px1-px0):(pz1-pz0)); const pts=[]; const N=10; for(let i=0;i<=N;i++){ const k=i/N; pts.push([Math.sin(k*PI*(L===1?0.6:1.4))*0.7*(L===1?0.3:1),H+0.1-k*(H+0.05),0.4+k*(end+0.6)]); }
  if(L===2||L===3){ tube(tg,pts,0.45,M(L===3?'#1a1a2a':'#ff6a1a',{roughness:0.25,side:THREE.DoubleSide,transparent:L===2,opacity:L===2?0.92:1}),40,14); }
  else { const c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0],p[1],p[2]))); const sh=new THREE.Shape(); for(let i=0;i<=12;i++){ const a=PI+i/12*PI; sh.lineTo(Math.cos(a)*0.4,Math.sin(a)*0.4+0.0); } const geo=new THREE.ExtrudeGeometry(sh,{steps:40,extrudePath:c,bevelEnabled:false}); const m=new THREE.Mesh(geo,M('#ffd23f',{roughness:0.25,side:THREE.DoubleSide})); m.castShadow=true; tg.add(m); }
  if(L===3){ const st=TX.canvasTex2('bh',128,128,(x,W,H)=>{ x.fillStyle='#111'; x.fillRect(0,0,W,H); for(let i=0;i<40;i++){ x.fillStyle='rgba(255,255,255,'+Math.random()+')'; x.fillRect(Math.random()*W,Math.random()*H,2,2); } }); sign(tg,label('bhl','BLACK HOLE','#111','#7affd8',512,96),1.2,0.24,0,H+0.6,0.6,0,{glow:0.8}); } }
export function ghostify(g,col){ g.traverse(m=>{ if(!m.isMesh) return; const mats=Array.isArray(m.material)?m.material:[m.material]; m.material=mats.map(x=>{ const c=x.clone(); c.transparent=true; c.opacity=0.6; c.depthWrite=false; if(c.emissive){ c.emissive=new THREE.Color(col); c.emissiveIntensity=0.35; } return c; }); if(m.material.length===1) m.material=m.material[0]; m.castShadow=false; }); }
