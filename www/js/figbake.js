// Aquadrom 1.5 – Figuren-Bäckerei: echte 3D-Menschen (GLB, Quaternius CC0) → Iso-Sprite-Atlas
// Stamm-Besetzung kommt fertig gebacken aus art/figs (kein Backen zur Laufzeit = kein Ruckeln).
// Nur eigene Gäste werden zur Laufzeit gebacken – ohne GPU-Rücklesen (Begrenzungsrahmen aus Knochen berechnet).
import * as THREE from '../lib/three.module.js';
import { loadHumans, humansReady, makeHuman, poseHuman, disposeHuman } from './humans.js';
import { spec15 } from './cast15.js';
export const K=(globalThis.__FBK)||2.0;
const PXU=45.2548*K;
export const FIG=1.276;
export const NF={ walk:8, stand:4, wave:4, talk:4, eat:4, shower:4, scared:2, igitt:2, cheer:6, swim:6, planschen:4, tub:2, sit:2, bomb:1, peek:2, mop:4, repair:4, whistle:2, guard:2, push:4 };
const FPS={ walk:0, stand:1.2, wave:5, talk:3.5, eat:2.4, shower:3, scared:6, igitt:2, cheer:7, swim:3.2, planschen:4, tub:0.7, sit:0.5, bomb:1, peek:1.2, mop:3, repair:3, whistle:1.5, guard:0.6, push:2.4 };
const WATER={ swim:true, planschen:true, tub:true };
const DIRY=[Math.PI/2,0,-Math.PI/2,Math.PI];
let R=null, scene, cam, groundSh, blob, ok=true, lights; const RW=512, RH=512;
const figs=new Map(), frames=new Map(), queue=[], queued=new Set(); let custom={}; let EXACT=!!globalThis.__FB_EXACT;
function init(){ if(R||!ok) return !!R; try{ const cv=document.createElement('canvas'); cv.width=RW; cv.height=RH; R=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'default'}); R.setPixelRatio(1); R.setSize(RW,RH,false); R.setClearColor(0x000000,0); R.shadowMap.enabled=true; R.shadowMap.type=THREE.PCFSoftShadowMap; R.outputColorSpace=THREE.SRGBColorSpace; R.localClippingEnabled=true; R.toneMapping=THREE.ACESFilmicToneMapping; R.toneMappingExposure=1.08; }
  catch(e){ ok=false; R=null; console.warn('figbake: kein WebGL',e); return false; }
  scene=new THREE.Scene(); const hemi=new THREE.HemisphereLight(0xfff1e0,0x6a5a78,1.35); scene.add(hemi);
  const key=new THREE.DirectionalLight(0xfff0d6,2.6); key.position.set(-1.1,5,0.9); key.castShadow=true; key.shadow.mapSize.set(1024,1024); const sc=key.shadow.camera; sc.left=-2; sc.right=2; sc.top=2; sc.bottom=-2; sc.near=0.1; sc.far=20; key.shadow.bias=-0.0006; key.shadow.normalBias=0.012; key.shadow.radius=3; scene.add(key); scene.add(key.target);
  const fill=new THREE.DirectionalLight(0xbcd4ff,0.6); fill.position.set(3,2,4); scene.add(fill); const rim=new THREE.DirectionalLight(0xffe2c4,1.4); rim.position.set(-3,2.6,-4.2); scene.add(rim); lights={hemi,key,fill,rim};
  groundSh=new THREE.Mesh(new THREE.PlaneGeometry(8,8),new THREE.ShadowMaterial({opacity:0.3})); groundSh.rotation.x=-Math.PI/2; groundSh.position.y=0.001; groundSh.receiveShadow=true; scene.add(groundSh);
  const bc=document.createElement('canvas'); bc.width=bc.height=64; const bx=bc.getContext('2d'); const g=bx.createRadialGradient(32,32,2,32,32,32); g.addColorStop(0,'rgba(20,10,30,0.5)'); g.addColorStop(0.6,'rgba(20,10,30,0.22)'); g.addColorStop(1,'rgba(20,10,30,0)'); bx.fillStyle=g; bx.fillRect(0,0,64,64);
  const bt=new THREE.CanvasTexture(bc); blob=new THREE.Mesh(new THREE.PlaneGeometry(0.62,0.62),new THREE.MeshBasicMaterial({map:bt,transparent:true,depthWrite:false})); blob.rotation.x=-Math.PI/2; blob.position.y=0.002; scene.add(blob);
  cam=new THREE.OrthographicCamera(-1,1,1,-1,-30,30); const d=new THREE.Vector3(Math.cos(Math.PI/6)*Math.SQRT1_2,Math.sin(Math.PI/6),Math.cos(Math.PI/6)*Math.SQRT1_2); cam.position.copy(d.multiplyScalar(10)); cam.up.set(0,1,0); cam.lookAt(0,0,0); cam.updateMatrixWorld(); return true; }
export function bakeOK(){ return init(); }
// ---------- Atlas ----------
const pages=[]; let shelf=null; let PV=0; export function pageVer(){ return PV; }
let CAP=null; export function setCapture(a){ CAP=a; } export function capturing(){ return !!CAP; } const PW=2048, PH=2048;
function alloc(w,h){ if(!shelf||shelf.x+w>PW){ if(shelf&&shelf.y+shelf.h+h<=PH){ shelf={pg:shelf.pg,x:0,y:shelf.y+shelf.h+1,h:0}; } else { newPage(); } }
  if(shelf.y+h>PH) newPage(); const r={pg:shelf.pg,x:shelf.x,y:shelf.y}; shelf.x+=w+2; shelf.h=Math.max(shelf.h,h); return r; }
function newPage(){ const c=document.createElement('canvas'); c.width=PW; c.height=PH; pages.push(c); shelf={pg:pages.length-1,x:0,y:0,h:0}; }
const tmp=document.createElement('canvas'); const tx=tmp.getContext('2d',{willReadFrequently:true});
const _v=new THREE.Vector3();
// Begrenzung ohne Rücklesen: alle Knochen + Extras projizieren
function projBox(objs,w,h,ax,ay){ let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; const pt=()=>{ _v.project(cam); const sx=(_v.x+1)/2*w, sy=(1-_v.y)/2*h; if(sx<x0)x0=sx; if(sx>x1)x1=sx; if(sy<y0)y0=sy; if(sy>y1)y1=sy; };
  for(const o of objs){ o.traverse(n=>{ if(!n.visible) return; if(n.isBone){ n.getWorldPosition(_v); pt(); } else if(n.isMesh&&!n.isSkinnedMesh){ const g=n.geometry; if(!g.boundingBox) g.computeBoundingBox(); const bb=g.boundingBox; for(let i=0;i<8;i++){ _v.set(i&1?bb.max.x:bb.min.x,i&2?bb.max.y:bb.min.y,i&4?bb.max.z:bb.min.z).applyMatrix4(n.matrixWorld); pt(); } } }); }
  const m=Math.round(9*K/2.2); x0=Math.max(0,Math.floor(x0-m)); y0=Math.max(0,Math.floor(y0-m*1.2)); x1=Math.min(w-1,Math.ceil(x1+m)); y1=Math.min(h-1,Math.ceil(y1+m*0.7)); const gx=Math.round(ax), gy=Math.round(ay); // Bodenpunkt + Schatten immer drin
  x0=Math.min(x0,gx-Math.round(11*K/2.2)); x1=Math.max(x1,gx+Math.round(11*K/2.2)); y1=Math.max(y1,Math.min(h-1,gy+Math.round(5*K/2.2))); return [x0,y0,x1,y1]; }
function shoot(w,h,ax,ay,objs,o={}){ cam.left=-ax/PXU; cam.right=(w-ax)/PXU; cam.top=ay/PXU; cam.bottom=-(h-ay)/PXU; cam.updateProjectionMatrix(); R.setViewport(0,RH-h,w,h); R.setScissor(0,RH-h,w,h); R.setScissorTest(true); R.clear(); R.render(scene,cam); R.setScissorTest(false);
  let x0,y0,x1,y1;
  if(EXACT){ tmp.width=w; tmp.height=h; tx.clearRect(0,0,w,h); tx.drawImage(R.domElement,0,0,w,h,0,0,w,h); const d=tx.getImageData(0,0,w,h).data; x0=w;y0=h;x1=-1;y1=-1; for(let y=0;y<h;y++) for(let x=0;x<w;x++){ if(d[(y*w+x)*4+3]>6){ if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; } } if(x1<0) return {pg:-1,w:0,h:0,ax:0,ay:0}; }
  else [x0,y0,x1,y1]=projBox(objs,w,h,ax,ay);
  const fw=x1-x0+1, fh=y1-y0+1; const r=alloc(fw,fh); PV++; pages[r.pg].getContext('2d').drawImage(R.domElement,x0,y0,fw,fh,r.x,r.y,fw,fh); return {pg:r.pg,x:r.x,y:r.y,w:fw,h:fh,ax:ax-x0,ay:ay-y0}; }
// ---------- Figuren ----------
export function setCustom(map){ custom=map||{}; for(const k of [...figs.keys()]) if(k.startsWith('u_')&&!custom[k.split('#')[0]]){ disposeHuman(figs.get(k).h); figs.delete(k); } }
export function dropFig(id){ for(const k of [...figs.keys()]) if(k===id||k.startsWith(id+'#')){ disposeHuman(figs.get(k).h); figs.delete(k); } for(const k of [...frames.keys()]) if(k.startsWith(id+'|')||k.startsWith(id+'#')||k.includes('|'+id+'|')) frames.delete(k); for(let i=queue.length-1;i>=0;i--){ const k=queue[i]; if(k.startsWith(id+'|')||k.startsWith(id+'#')||k.includes('|'+id+'|')){ queue.splice(i,1); queued.delete(k); } } }
export function specOf(id){ if(id&&id.startsWith('u_')) return custom[id]&&custom[id].spec; return spec15(id); }
function fig(id,mode){ const k=mode?id+'#'+mode:id; let f=figs.get(k); if(f) return f; if(!humansReady()) return null; let spec=specOf(id); if(!spec) return null; spec=Object.assign({},spec); if(id.startsWith('u_')&&custom[id]&&custom[id].faceEl&&spec.face) spec.face=Object.assign({},spec.face,{img:custom[id].faceEl});
  if(mode) spec.fkk=mode; const h=makeHuman(spec); if(!h) return null; h.root.scale.setScalar(FIG); h.root.traverse(m=>{ if(m.isMesh){ m.castShadow=true; m.receiveShadow=true; } }); f={h,root:h.root,spec}; figs.set(k,f); return f; }
export function fkkMode(id){ const s=specOf(id); if(!s) return null; if(s.noFKK) return null; if(s.fkkPref) return s.fkkPref; return (s.g==='f'||s.body==='frau'||s.body==='oma')?'oben':'nackt'; }
const clipPl=[new THREE.Plane(new THREE.Vector3(0,1,0),0.0)];
function placeFor(f,anim){ const h=f.h, r=f.root; r.position.set(0,0,0); r.updateMatrixWorld(true); const bp=n=>h.bones[n].getWorldPosition(new THREE.Vector3());
  if(anim==='swim'){ const s=bp('spine_03'); r.position.y=-s.y+0.01*FIG; }
  else if(anim==='planschen'){ const s=bp('spine_03'); r.position.y=-s.y-0.02*FIG; }
  else if(anim==='tub'){ const s=bp('spine_02'); r.position.y=-s.y+0.0*FIG; }
  else if(anim==='sit'){ const p=bp('pelvis'); r.position.y=-p.y+0.3*FIG; }
  else if(anim==='bomb'){ r.position.y=0.25*FIG; }
  else { let mn=1e9; for(const n of ['foot_l','foot_r','ball_l','ball_r','calf_l','calf_r','hand_l','hand_r','pelvis']){ const p=bp(n); if(p.y<mn) mn=p.y; } if(anim==='repair'||anim==='peek'){ r.position.y=-mn+0.02*FIG; } }
  r.updateMatrixWorld(true); }
function bakeFig(key){ const [fid,anim,dir,fi,vv]=key.split('|'); const [id,mode]=fid.split('#'); const f=fig(id,mode); if(!f) return 'wait'; const n=NF[anim]||1; const t=(+fi)/n;
  poseHuman(f.h,anim,t,+vv||0); f.root.rotation.order='YXZ'; f.root.rotation.set(anim==='swim'?-0.38:0,DIRY[+dir]||0,0); placeFor(f,anim); scene.add(f.root); f.root.updateMatrixWorld(true);
  const water=WATER[anim]; groundSh.visible=!water&&anim!=='bomb'; blob.visible=!water&&anim!=='bomb'; R.clippingPlanes=water?clipPl:[];
  const fr=shoot(Math.round(76*K),Math.round(92*K),Math.round(36*K),Math.round(76*K),[f.root]); scene.remove(f.root); R.clippingPlanes=[]; return fr; }
export function key(id,anim,dir,fi,v=0){ return id+'|'+anim+'|'+dir+'|'+fi+'|'+v; }
function want(k){ if(frames.has(k)||queued.has(k)) return; queued.add(k); queue.push(k); }
export function get(k){ const f=frames.get(k); if(f) return f; want(k); return null; }
let loadKick=false;
export function pump(ms=4){ if(!queue.length) return 0; if(!humansReady()){ if(!loadKick){ loadKick=true; loadHumans().catch(e=>console.warn('humans',e)); } return 0; } if(!init()) return 0; const t0=performance.now(); let n=0;
  while(queue.length&&performance.now()-t0<ms){ const k=queue.shift(); queued.delete(k); try{ const fr=k.startsWith('L|')?bakeLounger(k):k.startsWith('Y|')?bakeLying(k):bakeFig(k); if(fr==='wait'){ frames.set(k,{pg:-1}); } else if(fr) frames.set(k,fr); }catch(e){ console.warn('bake',k,e); frames.set(k,{pg:-1}); } n++; } return n; }
export function pending(){ return queue.length; }
export function prebake(ids,anims=['stand','walk'],cb){ for(const id of ids) for(const a of anims){ if(a==='lie'){ for(let r=0;r<4;r++) for(let v=0;v<2;v++) for(let fi=0;fi<2;fi++) want(['Y',id,r,v,fi,'-'].join('|')); continue; } for(let d=0;d<4;d++) for(let i=0;i<(NF[a]||1);i++) want(key(id,a,d,i)); } const total=queue.length||1;
  return new Promise(res=>{ const step=async()=>{ if(!humansReady()){ try{ await loadHumans(); }catch(e){ res(); return; } } pump(14); cb&&cb(1-queue.length/total); if(queue.length) setTimeout(step,0); else res(); }; step(); }); }
export function dirOf(dx,dy,prev=1){ if(Math.abs(dx)<1e-4&&Math.abs(dy)<1e-4) return prev; return Math.abs(dx)>=Math.abs(dy)?(dx>0?0:2):(dy>0?1:3); }
// ---------- Fertiger Atlas (Stamm-Besetzung) ----------
let atlasP=null;
export function loadAtlas(base='art/figs/'){ if(atlasP) return atlasP; atlasP=(async()=>{ try{ const r=await fetch(base+'atlas.json'); if(!r.ok) return false; const j=await r.json(); const off=pages.length;
  await Promise.all(j.pages.map((p,i)=>new Promise(res=>{ const im=new Image(); im.onload=()=>{ pages[off+i]=im; res(); }; im.onerror=()=>{ console.warn('atlas page',p); res(); }; im.src=base+p; })));
  for(const k in j.frames){ const a=j.frames[k]; frames.set(k,{pg:a[0]<0?-1:a[0]+off,x:a[1],y:a[2],w:a[3],h:a[4],ax:a[5],ay:a[6]}); } shelf=null; return true; }catch(e){ console.warn('atlas',e); return false; } })(); return atlasP; }
export function exportAtlas(){ const out={K,pages:[],frames:{}}; for(const [k,f] of frames){ out.frames[k]=[f.pg,f.x|0,f.y|0,f.w|0,f.h|0,Math.round(f.ax*10)/10,Math.round(f.ay*10)/10]; } return {meta:out,pages}; }
// ---------- Zeichnen ----------
const tcv=document.createElement('canvas'), tcx=tcv.getContext('2d');
function blit(c,fr,x,y,o){ if(!fr||fr.pg<0) return false; const pg=pages[fr.pg]; if(!pg) return false; const s=(o.scale||1)/K; const dw=fr.w*s, dh=fr.h*s; const X=x-fr.ax*s, Yy=y-fr.ay*s;
  if(CAP){ if(!o.noCap){ const m=c.getTransform?null:null; CAP.push({pg:fr.pg,fr,x:(o.capX??x),y:(o.capY??y),s,a:(o.alpha??1)*(c.globalAlpha??1),lift:o.lift||0,sh:o.shift}); } RES.W=dw; RES.H=dh; RES.top=Yy; return RES; }
  if(o.alpha!=null||o.tint){ c.save(); if(o.alpha!=null) c.globalAlpha*=o.alpha; }
  if(o.tint){ tcv.width=fr.w; tcv.height=fr.h; tcx.clearRect(0,0,fr.w,fr.h); tcx.globalCompositeOperation='source-over'; tcx.drawImage(pg,fr.x,fr.y,fr.w,fr.h,0,0,fr.w,fr.h); tcx.globalCompositeOperation='source-atop'; tcx.globalAlpha=o.tint[1]; tcx.fillStyle=o.tint[0]; tcx.fillRect(0,0,fr.w,fr.h); tcx.globalAlpha=1; c.drawImage(tcv,X,Yy,dw,dh); }
  else c.drawImage(pg,fr.x,fr.y,fr.w,fr.h,X,Yy,dw,dh);
  if(o.alpha!=null||o.tint) c.restore(); RES.W=dw; RES.H=dh; RES.top=Yy; return RES; }
const RES={W:0,H:0,top:0};
// 2.1: einheitliche, realistische Größen (Erwachsene ≈1,60–1,90 m, Kinder deutlich kleiner)
const NORM=new Map(); export function normH(id){ if(NORM.has(id)) return NORM.get(id); const sp=specOf(id); if(!sp){ return 1; } const h=sp.h||1; const t=sp.kid?Math.min(0.7,Math.max(0.56,h)):sp.monster?Math.min(1.12,Math.max(0.9,h)):Math.min(1.07,Math.max(0.93,h)); const f=t/h; NORM.set(id,f); return f; }
export function draw(c,id,x,y,o={}){ { const nf=normH(id); if(nf!==1) o=Object.assign({},o,{scale:(o.scale||1)*nf}); } let anim=o.anim||'stand'; if(!NF[anim]) anim='stand'; const n=NF[anim]; let fi; const seed=o.seed||0;
  if(anim==='walk') fi=Math.floor(((o.ph||0)/0.8)*n+seed)%n; else fi=Math.floor((o.t||0)*(FPS[anim]||1)+seed*0.37)%n; if(fi<0) fi+=n; if(o.fi!=null) fi=o.fi%n;
  const fid=o.fkk?(id+'#'+o.fkk):id; const dir=o.dir??1; let fr=get(key(fid,anim,dir,fi,o.v||0));
  if(!fr&&o.fkk){ fr=frames.get(key(id,anim,dir,fi,o.v||0)); }
  if(!fr){ fr=frames.get(key(fid,'stand',dir,0,0))||frames.get(key(id,'stand',dir,0,0)); if(!fr&&anim!=='stand') get(key(fid,'stand',dir,0,0)); if(!fr) return false; if(WATER[anim]) return false; }
  return blit(c,fr,x,y,o); }
export function figH(id,scale=1){ const s=specOf(id); return 50*(s&&s.h||1)*scale; }
// ---------- Liege (3D, 4 Ausrichtungen) + liegende Figur getrennt ----------
const LV={ 1:{frame:'#f4f4f0',cush:['#ff8fb8','#ffffff'],thick:0.05}, 2:{frame:'#b47a46',cush:['#ff6fa3','#fff4ea'],thick:0.065}, 3:{frame:'#8a5a32',cush:['#ffd23f','#fffaf0'],thick:0.08,gold:true} };
const LMAT={};
function mat(o){ return new THREE.MeshStandardMaterial({color:o.color||'#fff',map:o.map||null,roughness:o.r??(o.shin>40?0.35:0.7),metalness:o.m??0,transparent:!!o.transparent,opacity:o.opacity??1}); }
function stripeTex(a,b){ const c=document.createElement('canvas'); c.width=64; c.height=64; const x=c.getContext('2d'); for(let i=0;i<8;i++){ x.fillStyle=i%2?b:a; x.fillRect(0,i*8,64,8); } x.globalAlpha=0.12; for(let i=0;i<300;i++){ x.fillStyle=Math.random()<0.5?'#000':'#fff'; x.fillRect(Math.random()*64,Math.random()*64,2,1); } const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.wrapS=t.wrapT=THREE.RepeatWrapping; return t; }
function rbox(w,h,d,r=0.02){ const g=new THREE.BoxGeometry(w,h,d,6,2,6); const p=g.attributes.position; const v=new THREE.Vector3(); for(let i=0;i<p.count;i++){ v.fromBufferAttribute(p,i); const ax=Math.max(0,Math.abs(v.x)-(w/2-r)), ay=Math.max(0,Math.abs(v.y)-(h/2-r)), az=Math.max(0,Math.abs(v.z)-(d/2-r)); const l=Math.hypot(ax,ay,az); if(l>0){ const k=r/l; const sx=Math.sign(v.x), sy=Math.sign(v.y), sz=Math.sign(v.z); p.setXYZ(i,sx*((w/2-r)+ax*k),sy*((h/2-r)+ay*k),sz*((d/2-r)+az*k)); } } g.computeVertexNormals(); return g; }
export const LOUNGE={ len:1.42, wid:0.56, seat:0.3, back:0.5, ang:0.62 };
export function loungerModel(lvl){ const L=LV[lvl]||LV[1]; const g=new THREE.Group(); const fm=mat({color:L.frame,shin:lvl===1?60:18,m:lvl===1?0.3:0}); const k=lvl+'';
  if(!LMAT[k]) LMAT[k]=mat({map:stripeTex(L.cush[0],L.cush[1]),r:0.85}); const cm=LMAT[k]; const S=LOUNGE; const flat=S.len-S.back; const bz=S.len/2-flat;
  const add=(geo,m,x,y,z)=>{ const me=new THREE.Mesh(geo,m); me.position.set(x,y,z); me.castShadow=true; me.receiveShadow=true; g.add(me); return me; };
  for(const s of [-1,1]){ add(rbox(0.035,0.035,flat,0.012),fm,s*(S.wid/2-0.02),S.seat-0.03,S.len/2-flat/2); const bk=add(rbox(0.035,0.035,S.back,0.012),fm,s*(S.wid/2-0.02),S.seat-0.02+Math.sin(S.ang)*S.back/2,bz-Math.cos(S.ang)*S.back/2); bk.rotation.x=S.ang; }
  for(const [x,z] of [[-1,0.62],[1,0.62],[-1,-0.05],[1,-0.05]]){ add(new THREE.CylinderGeometry(0.018,0.022,S.seat-0.03,8),fm,x*(S.wid/2-0.03),(S.seat-0.03)/2,z); }
  for(const z of [0.62,-0.05]) add(rbox(S.wid-0.04,0.025,0.03,0.01),fm,0,0.06,z);
  if(L.gold){ const gm=mat({color:'#f2c230',r:0.25,m:0.8}); for(const s of [-1,1]) add(new THREE.SphereGeometry(0.022,10,8),gm,s*(S.wid/2-0.02),S.seat,S.len/2-0.01); }
  add(rbox(S.wid-0.05,L.thick,flat-0.02,L.thick*0.45),cm,0,S.seat+L.thick/2-0.012,S.len/2-flat/2);
  const cushB=add(rbox(S.wid-0.05,L.thick,S.back,L.thick*0.45),cm,0,S.seat+L.thick/2-0.012+Math.sin(S.ang)*S.back/2,bz-Math.cos(S.ang)*S.back/2); cushB.rotation.x=S.ang;
  if(lvl>=2){ const pil=add(rbox(S.wid*0.6,0.05,0.14,0.024),mat({color:'#ffffff',r:0.9}),0,S.seat+L.thick+Math.sin(S.ang)*(S.back-0.08)+0.012,bz-Math.cos(S.ang)*(S.back-0.08)); pil.rotation.x=S.ang; }
  if(lvl===3){ add(new THREE.CylinderGeometry(0.1,0.1,0.02,16),mat({color:'#f4f4f0',r:0.3}),S.wid/2+0.16,0.32,-0.1); add(new THREE.CylinderGeometry(0.015,0.015,0.31,8),fm,S.wid/2+0.16,0.155,-0.1); add(new THREE.CylinderGeometry(0.025,0.012,0.06,10),mat({color:'#ff7ac8',transparent:true,opacity:0.85,r:0.2}),S.wid/2+0.16,0.36,-0.1); }
  return g; }
const lCache={};
function towelTex(col){ const c=document.createElement('canvas'); c.width=32; c.height=64; const x=c.getContext('2d'); x.fillStyle=col; x.fillRect(0,0,32,64); x.fillStyle='rgba(255,255,255,0.75)'; x.fillRect(0,4,32,3); x.fillRect(0,57,32,3); x.globalAlpha=0.18; for(let i=0;i<200;i++){ x.fillStyle=Math.random()<0.5?'#000':'#fff'; x.fillRect(Math.random()*32,Math.random()*64,1,1); } const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; }
function towel(col,lvl){ const g=new THREE.Group(); const m=mat({map:towelTex(col),r:0.95}); const S=LOUNGE; const flat=S.len-S.back; const th=(LV[lvl]||LV[1]).thick; const tf=new THREE.Mesh(rbox(S.wid-0.1,0.012,flat-0.05,0.005),m); tf.position.set(0,S.seat+th-0.006,S.len/2-flat/2+0.02); g.add(tf); const tb=new THREE.Mesh(rbox(S.wid-0.1,0.012,S.back-0.06,0.005),m); const bz=S.len/2-flat; tb.position.set(0,S.seat+th-0.006+Math.sin(S.ang)*(S.back/2),bz-Math.cos(S.ang)*(S.back/2)+0.01); tb.rotation.x=S.ang; g.add(tb); g.traverse(o=>{ if(o.isMesh){ o.receiveShadow=true; o.castShadow=true; } }); return g; }
const TOWEL=['#3aa0e8','#ff6a3a','#2fd18a','#ffd23f','#c86ad8','#ffffff'];
function bakeLounger(k){ const [,lvl,rot]=k.split('|'); const grp=new THREE.Group(); const lm=lCache[lvl]||(lCache[lvl]=loungerModel(+lvl)); grp.add(lm); grp.rotation.y=-(+rot)*Math.PI/2; scene.add(grp); grp.updateMatrixWorld(true); groundSh.visible=true; blob.visible=false;
  const fr=shoot(Math.round(104*K),Math.round(88*K),Math.round(52*K),Math.round(55*K),[grp]); scene.remove(grp); grp.remove(lm); blob.visible=true; return fr; }
// Liegende Figur: zurückgelehnt auf der Liege (Sitzpose nach hinten gekippt, Beine lang, Hände hinterm Kopf / locker)
function bakeLying(k){ const [,id,rot,vv,fi,fk]=k.split('|'); const f=fig(id,fk&&fk!=='-'?fk:null); if(!f) return 'wait'; const h=f.h, r=f.root; const S=LOUNGE; const flat=S.len-S.back; const bz=S.len/2-flat; const lvl=2; const th=(LV[lvl]).thick;
  poseHuman(h,'sit',0.2+(+fi)*0.05,0); r.position.set(0,0,0); const tilt=Math.PI/2-S.ang-0.05; r.rotation.set(-tilt,0,0); r.updateMatrixWorld(true);
  const W=new THREE.Vector3(); const fwd=new THREE.Vector3(0,-0.02,1);
  aimW(h,'thigh_l','calf_l',fwd.clone().add(new THREE.Vector3(0.06,0,0))); aimW(h,'thigh_r','calf_r',+vv?new THREE.Vector3(-0.05,0.75,0.65):fwd.clone().add(new THREE.Vector3(-0.06,0,0)));
  aimW(h,'calf_l','foot_l',new THREE.Vector3(0.04,-0.03,1)); aimW(h,'calf_r','foot_r',+vv?new THREE.Vector3(0,-0.8,0.5):new THREE.Vector3(-0.04,-0.03,1));
  if(+vv){ aimW(h,'upperarm_l','lowerarm_l',new THREE.Vector3(0.35,-0.45,0.7)); aimW(h,'upperarm_r','lowerarm_r',new THREE.Vector3(-0.35,-0.45,0.7)); }
  else { aimW(h,'upperarm_l','lowerarm_l',new THREE.Vector3(0.55,0.65,-0.5)); aimW(h,'lowerarm_l','hand_l',new THREE.Vector3(-0.8,0.2,-0.4)); aimW(h,'upperarm_r','lowerarm_r',new THREE.Vector3(-0.55,0.65,-0.5)); aimW(h,'lowerarm_r','hand_r',new THREE.Vector3(0.8,0.2,-0.4)); }
  // Becken an die Knickstelle der Liege
  r.updateMatrixWorld(true); const pv=h.bones.pelvis.getWorldPosition(new THREE.Vector3()); const tgt=new THREE.Vector3(0,S.seat+th+0.07,bz+0.1); r.position.add(tgt.sub(pv)); r.updateMatrixWorld(true);
  const grp=new THREE.Group(); const tw=towel(TOWEL[(id.length*7+(f.spec.skin||'').length)%TOWEL.length],lvl); grp.add(tw); grp.add(r); grp.rotation.y=-(+rot)*Math.PI/2; scene.add(grp); grp.updateMatrixWorld(true); groundSh.visible=false; blob.visible=false;
  const fr=shoot(Math.round(104*K),Math.round(88*K),Math.round(52*K),Math.round(55*K),[grp]); scene.remove(grp); grp.remove(r); r.rotation.set(0,0,0); r.position.set(0,0,0); groundSh.visible=true; blob.visible=true; return fr; }
const _a=new THREE.Vector3(), _b=new THREE.Vector3(), _pq=new THREE.Quaternion();
function aimW(h,bn,cn,dirW){ const b=h.bones[bn], c=h.bones[cn]; if(!b||!c) return; h.root.updateMatrixWorld(true); b.getWorldPosition(_a); c.getWorldPosition(_b); const cur=_b.sub(_a).normalize(); const want=dirW.clone().normalize(); const dq=new THREE.Quaternion().setFromUnitVectors(cur,want); b.parent.getWorldQuaternion(_pq); const bw=b.getWorldQuaternion(new THREE.Quaternion()); b.quaternion.copy(_pq.invert().multiply(dq.multiply(bw))); b.updateMatrixWorld(true); }
export function lounger(c,lvl,rot,x,y,o={}){ const lk=['L',lvl||1,rot||0].join('|'); const lf=CAP?{pg:0}:get(lk); if(!lf) return false; const r=CAP?RES:blit(c,lf,x,y,o); if(o.id){ const yk=['Y',o.id,rot||0,o.v?1:0,Math.floor((o.t||0)*0.6+(o.seed||0))%2,o.fkk||'-'].join('|'); let yf=get(yk); if(!yf&&o.fkk) yf=frames.get(['Y',o.id,rot||0,o.v?1:0,0,'-'].join('|')); if(yf) blit(c,yf,x,y,CAP?Object.assign({},o,{shift:1.05}):o); } return r; }
export function pagesInfo(){ return {pages:pages.length,frames:frames.size,queue:queue.length}; }
export function _page(i){ return pages[i]; }
// Porträt (Kopf & Schultern, leicht 3/4) für Sammelbuch/Editor
export function portrait(id,W=256,H=306){ if(!init()) return null; const f=fig(id); if(!f) return null; const rw=Math.min(W,RW), rh=Math.min(H,RH);
  poseHuman(f.h,'stand',0.25,0); f.root.rotation.set(0,0.32,0); f.root.position.set(0,0,0); scene.add(f.root); f.root.updateMatrixWorld(true);
  const hp=f.h.bones.Head.getWorldPosition(new THREE.Vector3()); const hy=hp.y+0.03*FIG; const pc=new THREE.PerspectiveCamera(24,rw/rh,0.05,30); pc.position.set(0.16,hy+0.02,1.05); pc.lookAt(0,hy-0.07,0); pc.updateMatrixWorld();
  groundSh.visible=false; blob.visible=false; R.setViewport(0,RH-rh,rw,rh); R.setScissor(0,RH-rh,rw,rh); R.setScissorTest(true); R.clear(); R.render(scene,pc); R.setScissorTest(false);
  const cv=document.createElement('canvas'); cv.width=W; cv.height=H; cv.getContext('2d').drawImage(R.domElement,0,RH-RH,rw,rh,0,0,W,H); scene.remove(f.root); groundSh.visible=true; blob.visible=true; return cv; }
export function frameCanvas(id,anim='stand',dir=0,fi=0){ const k=key(id,anim,dir,fi,0); let fr=frames.get(k); if(!fr){ want(k); pump(500); fr=frames.get(k); } if(!fr||fr.pg<0) return null; const cv=document.createElement('canvas'); cv.width=fr.w; cv.height=fr.h; cv.getContext('2d').drawImage(pages[fr.pg],fr.x,fr.y,fr.w,fr.h,0,0,fr.w,fr.h); return cv; }
export function humansLoaded(){ return humansReady(); }
export { loadHumans };
