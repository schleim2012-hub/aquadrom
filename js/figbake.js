// Aquadrom 1.4 – PS2-Figuren-Bäckerei: rendert die 3D-Figuren in Iso-Projektion als Sprite-Atlas (4 Richtungen, Animationen, Liegen)
import * as THREE from '../lib/three.module.js';
import { buildFigure, pose, mat, loft } from './fig3d.js';
import { specFor, faceImg, PRESETS } from './cast3d.js';
export const K=(globalThis.__FBK)||2.3;                  // Überabtastung (Atlas-px je Spiel-px)
const PXU=45.2548*K;                 // px je Welteinheit senkrecht zur Blickrichtung
export const FIG=1.276;              // Figurhöhe in Welteinheiten (≈50 Spiel-px)
export const NF={ walk:8, stand:2, wave:4, talk:4, eat:2, shower:4, scared:2, igitt:1, cheer:4, swim:4, planschen:4, tub:2, sit:2, bomb:1, peek:2, mop:4, repair:4, whistle:2, guard:2, push:2 };
const FPS={ walk:0, stand:0.8, wave:5, talk:3.5, eat:2.2, shower:3, scared:6, igitt:1, cheer:5, swim:2.4, planschen:5, tub:0.7, sit:0.5, bomb:1, peek:1.2, mop:3, repair:4, whistle:1.5, guard:0.5, push:2 };
const WATER={ swim:true, planschen:true, tub:true };
const DIRY=[Math.PI/2,0,-Math.PI/2,Math.PI];   // 0:+x  1:+y  2:-x  3:-y
const FS=K/2.3; let R=null, scene, cam, groundSh, blob, ok=true, RW=Math.ceil(320*FS), RH=Math.ceil(320*FS), lights;
const figs=new Map(), frames=new Map(), queue=[], queued=new Set(); let custom={};
function init(){ if(R||!ok) return !!R; try{ const cv=document.createElement('canvas'); cv.width=RW; cv.height=RH; R=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'default'}); R.setPixelRatio(1); R.setSize(RW,RH,false); R.setClearColor(0x000000,0); R.shadowMap.enabled=true; R.shadowMap.type=THREE.PCFSoftShadowMap; R.outputColorSpace=THREE.SRGBColorSpace; R.localClippingEnabled=true; }
  catch(e){ ok=false; R=null; console.warn('figbake: kein WebGL',e); return false; }
  scene=new THREE.Scene(); const hemi=new THREE.HemisphereLight(0xfff4e6,0x6e5e84,1.25); scene.add(hemi);
  const key=new THREE.DirectionalLight(0xfff0d6,2.35); key.position.set(-2.2,5,1.6); key.castShadow=true; key.shadow.mapSize.set(1024,1024); const sc=key.shadow.camera; sc.left=-2; sc.right=2; sc.top=2; sc.bottom=-2; sc.near=0.1; sc.far=20; key.shadow.bias=-0.0006; key.shadow.normalBias=0.012; key.shadow.radius=3; scene.add(key); scene.add(key.target);
  const fill=new THREE.DirectionalLight(0xbcd4ff,0.55); fill.position.set(3,2,4); scene.add(fill); const rim=new THREE.DirectionalLight(0xffe2c4,1.25); rim.position.set(-3,2.6,-4.2); scene.add(rim); lights={hemi,key,fill,rim};
  groundSh=new THREE.Mesh(new THREE.PlaneGeometry(8,8),new THREE.ShadowMaterial({opacity:0.3})); groundSh.rotation.x=-Math.PI/2; groundSh.position.y=0.001; groundSh.receiveShadow=true; scene.add(groundSh);
  const bc=document.createElement('canvas'); bc.width=bc.height=64; const bx=bc.getContext('2d'); const g=bx.createRadialGradient(32,32,2,32,32,32); g.addColorStop(0,'rgba(20,10,30,0.55)'); g.addColorStop(0.6,'rgba(20,10,30,0.25)'); g.addColorStop(1,'rgba(20,10,30,0)'); bx.fillStyle=g; bx.fillRect(0,0,64,64);
  const bt=new THREE.CanvasTexture(bc); blob=new THREE.Mesh(new THREE.PlaneGeometry(0.62,0.62),new THREE.MeshBasicMaterial({map:bt,transparent:true,depthWrite:false})); blob.rotation.x=-Math.PI/2; blob.position.y=0.002; scene.add(blob);
  cam=new THREE.OrthographicCamera(-1,1,1,-1,-30,30); const d=new THREE.Vector3(Math.cos(Math.PI/6)*Math.SQRT1_2,Math.sin(Math.PI/6),Math.cos(Math.PI/6)*Math.SQRT1_2); cam.position.copy(d.multiplyScalar(10)); cam.up.set(0,1,0); cam.lookAt(0,0,0); cam.updateMatrixWorld(); return true; }
export function bakeOK(){ return init(); }
// ---------- Atlas ----------
const pages=[]; let shelf=null; const PW=Math.max(1024,Math.ceil(1024*FS)), PH=PW;
function alloc(w,h){ if(!shelf||shelf.x+w>PW){ if(shelf&&shelf.y+shelf.h+h<=PH){ shelf={pg:shelf.pg,x:0,y:shelf.y+shelf.h,h:0}; } else { const c=document.createElement('canvas'); c.width=PW; c.height=PH; pages.push(c); shelf={pg:pages.length-1,x:0,y:0,h:0}; } }
  if(shelf.y+h>PH){ const c=document.createElement('canvas'); c.width=PW; c.height=PH; pages.push(c); shelf={pg:pages.length-1,x:0,y:0,h:0}; } const r={pg:shelf.pg,x:shelf.x,y:shelf.y}; shelf.x+=w+1; shelf.h=Math.max(shelf.h,h); return r; }
const tmp=document.createElement('canvas'); const tx=tmp.getContext('2d',{willReadFrequently:true});
function shoot(w,h,ax,ay,o={}){ cam.left=-ax/PXU; cam.right=(w-ax)/PXU; cam.top=ay/PXU*0.866+(o.lift||0); cam.bottom=-(h-ay)/PXU*0.866+(o.lift||0); 
  // Iso-Kamera: Bodenpunkt (0,0,0) soll bei (ax,ay) liegen → vertikal: Bildschirm-y einer Höhe h ist h*cos30
  cam.top=ay/PXU; cam.bottom=-(h-ay)/PXU; cam.updateProjectionMatrix(); R.setViewport(0,RH-h,w,h); R.setScissor(0,RH-h,w,h); R.setScissorTest(true); R.clear(); R.render(scene,cam); R.setScissorTest(false);
  tmp.width=w; tmp.height=h; tx.clearRect(0,0,w,h); tx.drawImage(R.domElement,0,0,w,h,0,0,w,h); const d=tx.getImageData(0,0,w,h).data; let x0=w,y0=h,x1=-1,y1=-1; for(let y=0;y<h;y++) for(let x=0;x<w;x++){ if(d[(y*w+x)*4+3]>6){ if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; } }
  if(x1<0) return {pg:-1,w:0,h:0,ax:0,ay:0}; const fw=x1-x0+1, fh=y1-y0+1; const r=alloc(fw,fh); pages[r.pg].getContext('2d').drawImage(tmp,x0,y0,fw,fh,r.x,r.y,fw,fh); return {pg:r.pg,x:r.x,y:r.y,w:fw,h:fh,ax:ax-x0,ay:ay-y0}; }
// Iso-Projektion: vertikale Welthöhe Y erscheint als Y*cos30 in Kamera-Einheiten → Anker korrekt, da Ursprung = Bodenpunkt
// ---------- Figuren ----------
export function setCustom(map){ custom=map||{}; for(const k of [...figs.keys()]) if(k.startsWith('u_')&&!custom[k]){ figs.delete(k); } }
export function dropFig(id){ for(const k of [...figs.keys()]) if(k===id||k.startsWith(id+'#')) figs.delete(k); for(const k of [...frames.keys()]) if(k.startsWith(id+'|')||k.startsWith(id+'#')||k.includes('|'+id+'|')) frames.delete(k); for(let i=queue.length-1;i>=0;i--){ const k=queue[i]; if(k.startsWith(id+'|')||k.startsWith(id+'#')||k.includes('|'+id+'|')){ queue.splice(i,1); queued.delete(k); } } }
export function specOf(id){ if(id.startsWith('u_')) return custom[id]&&custom[id].spec; return specFor(id); }
function fig(id){ let f=figs.get(id); if(f) return f; let spec, face; if(id.startsWith('u_')){ const c=custom[id]; if(!c) return null; spec=c.spec; face=c.faceEl||null; } else { spec=specFor(id); face=faceImg(id); } if(!spec) return null;
  const root=buildFigure(spec,{face}); root.scale.setScalar(FIG); f={root,spec,fkk:null}; figs.set(id,f); return f; }
function figFKK(id,mode){ const k=id+'#'+mode; let f=figs.get(k); if(f) return f; const base=fig(id); if(!base) return null; const spec={...base.spec,fkk:mode}; const face=id.startsWith('u_')?(custom[id]&&custom[id].faceEl):faceImg(id); const root=buildFigure(spec,{face}); root.scale.setScalar(FIG); f={root,spec}; figs.set(k,f); return f; }
export function fkkMode(id){ const s=specOf(id); if(!s) return null; if(s.noFKK) return null; if(s.fkkPref) return s.fkkPref; return (s.body==='frau'||s.body==='oma')?'oben':'nackt'; }
function bakeFig(key){ const [fid,anim,dir,fi,vv]=key.split('|'); const f=fid.includes('#')?figFKK(fid.split('#')[0],fid.split('#')[1]):fig(fid); if(!f) return null; const n=NF[anim]||1; const t=(+fi)/n;
  pose(f.root,anim,t,+vv||0); f.root.rotation.y=DIRY[+dir]||0; f.root.position.set(0,0,0); scene.add(f.root); f.root.updateMatrixWorld(true);
  f.root.traverse(m=>{ if(m.isMesh){ m.castShadow=true; m.receiveShadow=true; } });
  const water=WATER[anim]; groundSh.visible=!water; blob.visible=!water&&anim!=='bomb'; R.clippingPlanes=water?[new THREE.Plane(new THREE.Vector3(0,1,0),0.0)]:[];
  if(anim==='bomb') { groundSh.visible=false; }
  const fr=shoot(Math.round(160*FS),Math.round(200*FS),Math.round(72*FS),Math.round(170*FS)); scene.remove(f.root); R.clippingPlanes=[]; return fr; }
export function key(id,anim,dir,fi,v=0){ return id+'|'+anim+'|'+dir+'|'+fi+'|'+v; }
function want(k){ if(frames.has(k)||queued.has(k)) return; queued.add(k); queue.push(k); }
export function get(k){ const f=frames.get(k); if(f) return f; want(k); return null; }
export function pump(ms=6){ if(!queue.length||!init()) return 0; const t0=performance.now(); let n=0; while(queue.length&&performance.now()-t0<ms){ const k=queue.shift(); queued.delete(k); try{ const fr=k.startsWith('L|')?bakeLounger(k):bakeFig(k); if(fr) frames.set(k,fr); }catch(e){ console.warn('bake',k,e); frames.set(k,{pg:-1}); } n++; } return n; }
export function pending(){ return queue.length; }
export function prebake(ids,anims=['stand','walk'],cb){ for(const id of ids) for(const a of anims) for(let d=0;d<4;d++) for(let i=0;i<(NF[a]||1);i++) want(key(id,a,d,i)); const total=queue.length||1;
  return new Promise(res=>{ const step=()=>{ pump(14); cb&&cb(1-queue.length/total); if(queue.length) setTimeout(step,0); else res(); }; step(); }); }
// Richtung aus Grid-Bewegung
export function dirOf(dx,dy,prev=1){ if(Math.abs(dx)<1e-4&&Math.abs(dy)<1e-4) return prev; return Math.abs(dx)>=Math.abs(dy)?(dx>0?0:2):(dy>0?1:3); }
// ---------- Zeichnen ----------
const tcv=document.createElement('canvas'), tcx=tcv.getContext('2d');
function blit(c,fr,x,y,o){ if(!fr||fr.pg<0) return false; const s=(o.scale||1)/K; const pg=pages[fr.pg]; const dw=fr.w*s, dh=fr.h*s; const X=x-fr.ax*s, Yy=y-fr.ay*s;
  const sm=c.imageSmoothingEnabled; c.imageSmoothingEnabled=true; c.save(); if(o.alpha!=null) c.globalAlpha*=o.alpha;
  if(o.tint){ tcv.width=fr.w; tcv.height=fr.h; tcx.clearRect(0,0,fr.w,fr.h); tcx.globalCompositeOperation='source-over'; tcx.drawImage(pg,fr.x,fr.y,fr.w,fr.h,0,0,fr.w,fr.h); tcx.globalCompositeOperation='source-atop'; tcx.globalAlpha=o.tint[1]; tcx.fillStyle=o.tint[0]; tcx.fillRect(0,0,fr.w,fr.h); tcx.globalAlpha=1; c.drawImage(tcv,X,Yy,dw,dh); }
  else c.drawImage(pg,fr.x,fr.y,fr.w,fr.h,X,Yy,dw,dh); c.restore(); c.imageSmoothingEnabled=sm; return {W:dw,H:dh,top:Yy}; }
// o: {anim, dir, t, ph (Lauf-Phase s), fkk, scale, alpha, tint, seed, v}
export function draw(c,id,x,y,o={}){ let anim=o.anim||'stand'; const n=NF[anim]||1; let fi; const seed=o.seed||0;
  if(anim==='walk') fi=Math.floor(((o.ph||0)/0.8)*n+seed)%n; else fi=Math.floor((o.t||0)*(FPS[anim]||1)+seed*0.37)%n; if(fi<0) fi+=n; if(o.fi!=null) fi=o.fi%n;
  const fid=o.fkk?(id+'#'+o.fkk):id; const dir=o.dir??1; let fr=get(key(fid,anim,dir,fi,o.v||0));
  if(!fr){ fr=frames.get(key(fid,'stand',dir,0,0))||frames.get(key(id,'stand',dir,0,0)); if(!fr&&anim!=='stand') get(key(fid,'stand',dir,0,0)); if(!fr) return false; if(WATER[anim]) return false; }
  return blit(c,fr,x,y,o); }
export function figH(id,scale=1){ const s=specOf(id); const B=s&&s.body; const h={mann:1,frau:0.96,muskel:1.04,dick:0.98,oma:0.88,alien:0.94}[B]||1; return 50*h*(s&&s.h||1)*scale; }
// ---------- Liege (3D, 4 Ausrichtungen) + liegende Figur ----------
const LV={ 1:{frame:'#f4f4f0',cush:['#ff8fb8','#ffffff'],thick:0.05}, 2:{frame:'#b47a46',cush:['#ff6fa3','#fff4ea'],thick:0.065}, 3:{frame:'#8a5a32',cush:['#ffd23f','#fffaf0'],thick:0.08,gold:true} };
const LMAT={};
function stripeTex(a,b){ const c=document.createElement('canvas'); c.width=64; c.height=64; const x=c.getContext('2d'); for(let i=0;i<8;i++){ x.fillStyle=i%2?b:a; x.fillRect(0,i*8,64,8); } x.globalAlpha=0.12; for(let i=0;i<300;i++){ x.fillStyle=Math.random()<0.5?'#000':'#fff'; x.fillRect(Math.random()*64,Math.random()*64,2,1); } const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.wrapS=t.wrapT=THREE.RepeatWrapping; return t; }
function rbox(w,h,d,r=0.02){ const g=new THREE.BoxGeometry(w,h,d,6,2,6); const p=g.attributes.position; const v=new THREE.Vector3(); for(let i=0;i<p.count;i++){ v.fromBufferAttribute(p,i); const ax=Math.max(0,Math.abs(v.x)-(w/2-r)), ay=Math.max(0,Math.abs(v.y)-(h/2-r)), az=Math.max(0,Math.abs(v.z)-(d/2-r)); const l=Math.hypot(ax,ay,az); if(l>0){ const k=r/l; const sx=Math.sign(v.x), sy=Math.sign(v.y), sz=Math.sign(v.z); p.setXYZ(i,sx*((w/2-r)+ax*k),sy*((h/2-r)+ay*k),sz*((d/2-r)+az*k)); } } g.computeVertexNormals(); return g; }
export const LOUNGE={ len:1.42, wid:0.56, seat:0.3, back:0.5, ang:0.62 };
function loungerModel(lvl){ const L=LV[lvl]||LV[1]; const g=new THREE.Group(); const fm=mat({color:L.frame,shin:lvl===1?60:18,spec:lvl===1?'#888':'#333'}); const k=lvl+'';
  if(!LMAT[k]) LMAT[k]=mat({map:stripeTex(L.cush[0],L.cush[1]),shin:8}); const cm=LMAT[k]; const S=LOUNGE; const flat=S.len-S.back;
  const add=(geo,m,x,y,z)=>{ const me=new THREE.Mesh(geo,m); me.position.set(x,y,z); me.castShadow=true; me.receiveShadow=true; g.add(me); return me; };
  // Rahmen
  for(const s of [-1,1]){ add(rbox(0.035,0.035,flat,0.012),fm,s*(S.wid/2-0.02),S.seat-0.03,S.len/2-flat/2); const bk=add(rbox(0.035,0.035,S.back,0.012),fm,s*(S.wid/2-0.02),0,0); bk.position.set(s*(S.wid/2-0.02),S.seat-0.03+Math.sin(S.ang)*S.back/2,-S.len/2+flat*0+S.back/2*(1-0)-S.back/2+ (S.back/2)*Math.cos(S.ang)); bk.rotation.x=S.ang; }
  for(const [x,z] of [[-1,0.62],[1,0.62],[-1,-0.05],[1,-0.05]]){ add(new THREE.CylinderGeometry(0.018,0.022,S.seat-0.03,8),fm,x*(S.wid/2-0.03),(S.seat-0.03)/2,z); }
  for(const z of [0.62,-0.05]) add(rbox(S.wid-0.04,0.025,0.03,0.01),fm,0,0.06,z);
  if(L.gold){ const gm=mat({color:'#f2c230',shin:90,spec:'#fff'}); for(const s of [-1,1]) add(new THREE.SphereGeometry(0.022,10,8),gm,s*(S.wid/2-0.02),S.seat,S.len/2-0.01); }
  // Polster
  const cushF=add(rbox(S.wid-0.05,L.thick,flat-0.02,L.thick*0.45),cm,0,S.seat+L.thick/2-0.012,S.len/2-flat/2);
  const cushB=add(rbox(S.wid-0.05,L.thick,S.back,L.thick*0.45),cm,0,0,0); const bz=S.len/2-flat; cushB.position.set(0,S.seat+L.thick/2-0.012+Math.sin(S.ang)*S.back/2,bz-Math.cos(S.ang)*S.back/2); cushB.rotation.x=S.ang;
  // Kopfkissen
  if(lvl>=2){ const pil=add(rbox(S.wid*0.6,0.05,0.14,0.024),mat({color:'#ffffff',shin:6}),0,0,0); pil.position.set(0,S.seat+L.thick+Math.sin(S.ang)*(S.back-0.08)+0.012,bz-Math.cos(S.ang)*(S.back-0.08)); pil.rotation.x=S.ang; }
  // Rückenlehnen-Rahmen sauber an die Polster setzen
  g.children.forEach(m=>{ if(m.rotation.x===S.ang&&m.material===fm){ m.position.y=S.seat-0.02+Math.sin(S.ang)*S.back/2; m.position.z=bz-Math.cos(S.ang)*S.back/2; } });
  if(lvl===3){ // Luxusliege: kleiner Beistelltisch mit Drink
    add(new THREE.CylinderGeometry(0.1,0.1,0.02,16),mat({color:'#f4f4f0',shin:40}),S.wid/2+0.16,0.32,-0.1); add(new THREE.CylinderGeometry(0.015,0.015,0.31,8),fm,S.wid/2+0.16,0.155,-0.1); add(new THREE.CylinderGeometry(0.025,0.012,0.06,10),mat({color:'#ff7ac8',transparent:true,opacity:0.85,shin:90}),S.wid/2+0.16,0.36,-0.1); }
  return g; }
const lCache={};
function towel(col){ const g=new THREE.Group(); const m=mat({map:towelTex(col),shin:4}); const S=LOUNGE; const flat=S.len-S.back; const L=LV[2]; const tf=new THREE.Mesh(rbox(S.wid-0.1,0.012,flat-0.05,0.005),m); tf.position.set(0,S.seat+0.07,S.len/2-flat/2+0.02); g.add(tf); const tb=new THREE.Mesh(rbox(S.wid-0.1,0.012,S.back-0.06,0.005),m); const bz=S.len/2-flat; tb.position.set(0,S.seat+0.07+Math.sin(S.ang)*(S.back/2),bz-Math.cos(S.ang)*(S.back/2)); tb.rotation.x=S.ang; g.add(tb); g.traverse(o=>{ if(o.isMesh){ o.receiveShadow=true; o.castShadow=true; } }); return g; }
function towelTex(col){ const c=document.createElement('canvas'); c.width=32; c.height=64; const x=c.getContext('2d'); x.fillStyle=col; x.fillRect(0,0,32,64); x.fillStyle='rgba(255,255,255,0.75)'; x.fillRect(0,4,32,3); x.fillRect(0,57,32,3); x.globalAlpha=0.18; for(let i=0;i<200;i++){ x.fillStyle=Math.random()<0.5?'#000':'#fff'; x.fillRect(Math.random()*32,Math.random()*64,1,1); } const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; }
// Schlüssel: L|lvl|rot|id|v|fi|fkk
function bakeLounger(k){ const [,lvl,rot,id,vv,fi,fk]=k.split('|'); const grp=new THREE.Group(); const lm=lCache[lvl]||(lCache[lvl]=loungerModel(+lvl)); grp.add(lm); let f=null, tw=null;
  if(id&&id!=='-'){ f=fk&&fk!=='-'?figFKK(id,fk):fig(id); if(f){ pose(f.root,'lie',(+fi)/2,+vv); const S=LOUNGE; const flat=S.len-S.back; f.root.rotation.set(0,0,0); f.root.position.set(0,S.seat+0.115+(LV[lvl]||LV[1]).thick-0.05,S.len/2-0.08); grp.add(f.root); tw=towel(f.spec.towel||'#3aa0e8'); grp.add(tw); } }
  grp.rotation.y=-(+rot)*Math.PI/2; scene.add(grp); grp.updateMatrixWorld(true); groundSh.visible=true; blob.visible=false;
  const fr=shoot(Math.round(240*FS),Math.round(200*FS),Math.round(120*FS),Math.round(126*FS)); scene.remove(grp); grp.remove(lm); if(f) grp.remove(f.root); if(tw) grp.remove(tw); blob.visible=true; return fr; }
export function lounger(c,lvl,rot,x,y,o={}){ const k=['L',lvl||1,rot||0,o.id||'-',o.v||0,o.id?Math.floor((o.t||0)*0.6+(o.seed||0))%2:0,o.fkk||'-'].join('|'); let fr=get(k); if(!fr){ fr=frames.get(['L',lvl||1,rot||0,'-',0,0,'-'].join('|')); if(!fr){ get(['L',lvl||1,rot||0,'-',0,0,'-'].join('|')); return false; } } return blit(c,fr,x,y,o); }
export function pagesInfo(){ return {pages:pages.length,frames:frames.size,queue:queue.length}; }
export function _page(i){ return pages[i]; }
// 1.4: Porträt (Kopf & Schultern, leicht 3/4) für Sammelbuch/Editor
export function portrait(id,W=256,H=306){ if(!init()) return null; const f=fig(id); if(!f) return null; const rw=Math.min(W,RW), rh=Math.min(H,RH);
  pose(f.root,'stand',0.25,0); f.root.rotation.y=0.32; f.root.position.set(0,0,0); scene.add(f.root); f.root.updateMatrixWorld(true);
  const bb=new THREE.Box3().setFromObject(f.root); const top=bb.max.y; const hy=top-FIG*0.17; const pc=new THREE.PerspectiveCamera(26,rw/rh,0.05,30); pc.position.set(0.18,hy+0.04,1.3); pc.lookAt(0,hy-0.05,0); pc.updateMatrixWorld();
  groundSh.visible=false; blob.visible=false; R.setViewport(0,RH-rh,rw,rh); R.setScissor(0,RH-rh,rw,rh); R.setScissorTest(true); R.clear(); R.render(scene,pc); R.setScissorTest(false);
  const cv=document.createElement('canvas'); cv.width=W; cv.height=H; cv.getContext('2d').drawImage(R.domElement,0,0,rw,rh,0,0,W,H); scene.remove(f.root); groundSh.visible=true; blob.visible=true; return cv; }
// Einzelbild als Canvas (z. B. Textur/Vorschau)
export function frameCanvas(id,anim='stand',dir=0,fi=0){ const k=key(id,anim,dir,fi,0); let fr=frames.get(k); if(!fr){ want(k); pump(500); fr=frames.get(k); } if(!fr||fr.pg<0) return null; const cv=document.createElement('canvas'); cv.width=fr.w; cv.height=fr.h; cv.getContext('2d').drawImage(pages[fr.pg],fr.x,fr.y,fr.w,fr.h,0,0,fr.w,fr.h); return cv; }
