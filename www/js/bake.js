// Aquadrom 1.1 – Three.js-"Bäckerei": rendert Low-Poly-Modelle als Pixel-Sprites in Iso-Projektion
import * as THREE from '../lib/three.module.js';
import { makeChar, pose } from './retro.js';
import { building, prop } from './models.js';
const PXU=45.2548; // Bildschirm-px je Welteinheit (Iso 64×32)
const RW=640, RH=640;
let R=null, scene, cam, sun, shadowPlane, ok=true;
function init(){ if(R||!ok) return !!R; try{ const cv=document.createElement('canvas'); cv.width=RW; cv.height=RH;
    R=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:false,preserveDrawingBuffer:true,powerPreference:'low-power'}); R.setPixelRatio(1); R.setSize(RW,RH,false); R.setClearColor(0x000000,0); R.shadowMap.enabled=true; R.shadowMap.type=THREE.BasicShadowMap; R.outputColorSpace=THREE.SRGBColorSpace;
  }catch(e){ ok=false; R=null; console.warn('bake: kein WebGL',e); return false; }
  scene=new THREE.Scene(); scene.add(new THREE.HemisphereLight(0xdfefff,0x6a5a48,1.25)); sun=new THREE.DirectionalLight(0xfff2d8,2.1); sun.position.set(-2.2,5,1.6); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024); const sc=sun.shadow.camera; sc.left=-5; sc.right=5; sc.top=5; sc.bottom=-5; sc.near=0.1; sc.far=30; sun.shadow.bias=-0.002; scene.add(sun); scene.add(sun.target);
  const fill=new THREE.DirectionalLight(0x9fc8ff,0.55); fill.position.set(3,2,4); scene.add(fill); const rim=new THREE.DirectionalLight(0xbfe6ff,1.1); rim.position.set(-4,3,-5); scene.add(rim);
  shadowPlane=new THREE.Mesh(new THREE.PlaneGeometry(30,30),new THREE.ShadowMaterial({opacity:0.32})); shadowPlane.rotation.x=-Math.PI/2; shadowPlane.position.y=0.002; shadowPlane.receiveShadow=true; scene.add(shadowPlane);
  cam=new THREE.OrthographicCamera(-1,1,1,-1,-50,50); const d=new THREE.Vector3(Math.cos(Math.PI/6)*Math.SQRT1_2,Math.sin(Math.PI/6),Math.cos(Math.PI/6)*Math.SQRT1_2); cam.position.copy(d.multiplyScalar(20)); cam.up.set(0,1,0); cam.lookAt(0,0,0); cam.updateMatrixWorld();
  return true; }
export function bakeOK(){ return init(); }
// Welt → Bildschirm-px (relativ zum Ursprung)
const sx=(X,Y,Z)=>(X-Z)*32, sy=(X,Y,Z)=>(X+Z)*16-Y*39.19;
const box3=new THREE.Box3();
// obj in Szene, Bild-Ausschnitt aus Bounding-Box, Maßstab k (Sprite-px je Welt-px)
export function bakeObj(obj,k=2,o={}){ if(!init()) return null; const ss=o.ss||1; const kOut=k; k=k*ss; scene.add(obj); obj.updateMatrixWorld(true); obj.traverse(m=>{ if(m.isMesh){ m.castShadow=o.shadow!==false&&!m.material.transparent; } });
  box3.setFromObject(obj); const mn=box3.min, mx=box3.max; let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9; for(const X of [mn.x,mx.x]) for(const Y of [mn.y,mx.y]) for(const Z of [mn.z,mx.z]){ const a=sx(X,Y,Z), b=sy(X,Y,Z); x0=Math.min(x0,a); x1=Math.max(x1,a); y0=Math.min(y0,b); y1=Math.max(y1,b); }
  const hgt=Math.max(0,mx.y); x1+=hgt*14*(o.shadow===false?0:1); x0-=2; x1+=2; y0-=2; y1+=Math.max(3,hgt*5);
  let cw=Math.ceil((x1-x0)*k), ch=Math.ceil((y1-y0)*k); if(cw>RW||ch>RH){ const f=Math.min(RW/cw,RH/ch); k*=f; cw=Math.ceil((x1-x0)*k); ch=Math.ceil((y1-y0)*k); }
  // Frustum auf exakt diesen Ausschnitt
  const X1=x0+cw/k, Y1=y0+ch/k; cam.left=x0/PXU; cam.right=X1/PXU; cam.top=-y0/PXU; cam.bottom=-Y1/PXU; cam.updateProjectionMatrix();
  sun.target.position.set((mn.x+mx.x)/2,0,(mn.z+mx.z)/2); sun.position.set(sun.target.position.x-2.2,5,sun.target.position.z+1.6); sun.target.updateMatrixWorld(); shadowPlane.visible=o.shadow!==false;
  R.setScissorTest(false); R.setViewport(0,0,RW,RH); R.clear(); R.setViewport(0,RH-ch,cw,ch); R.setScissor(0,RH-ch,cw,ch); R.setScissorTest(true); R.render(scene,cam); R.setScissorTest(false);
  const ow=Math.max(1,Math.round(cw/ss)), oh=Math.max(1,Math.round(ch/ss)); const out=document.createElement('canvas'); out.width=ow; out.height=oh; const c=out.getContext('2d'); c.imageSmoothingEnabled=true; c.imageSmoothingQuality='high'; c.drawImage(R.domElement,0,0,cw,ch,0,0,ow,oh);
  scene.remove(obj); disposeTree(obj); const ko=k/ss; return {cv:out,ax:-x0*ko,ay:-y0*ko,k:ko,w:ow,h:oh}; }
function disposeTree(o){ o.traverse(m=>{ if(m.isMesh&&m.geometry&&!m.geometry.userData.keep) m.geometry.dispose(); }); }
// ---------- Cache & Budget ----------
const cache=new Map(); let budgetT=0, frameId=-1;
export function newFrame(ms=7){ budgetT=performance.now()+ms; }
export function canBake(){ return performance.now()<budgetT; }
export function cached(key){ return cache.get(key); }
export function get(key,make,force){ let s=cache.get(key); if(s!==undefined) return s; if(!force&&!canBake()) return null; try{ s=make(); }catch(e){ console.warn('bake',key,e); s=false; } cache.set(key,s||false); return s; }
export function cacheSize(){ return cache.size; }
// ---------- Sprites ----------
// Figur: dir 'f' (Blick +X = rechts unten) oder 'b' (Blick −Z = rechts oben); Spiegelung macht der Aufrufer
export function charSprite(spec,poseName,frame,dir='f',k=3.6){ const key='ch|'+JSON.stringify(spec)+'|'+poseName+'|'+frame+'|'+dir+'|'+k; return get(key,()=>{ const c=makeChar(spec); pose(c,poseName,frame*Math.PI/2); const o=new THREE.Group(); o.add(c); o.scale.setScalar(0.7); o.rotation.y=dir==='f'?Math.PI/2:Math.PI; if(poseName==='lie'){ o.rotation.y=Math.PI/2; c.position.y=0.12; } return bakeObj(o,k,{shadow:poseName!=='swim',ss:2}); }); }
export function buildingSprite(type,lvl,w,h,world,k=1.6,force){ const key='bd|'+type+'|'+lvl+'|'+w+'|'+h+'|'+world+'|'+k; return get(key,()=>{ const g=building(type,lvl,w,h,world); if(!g.children.length) return false; return bakeObj(g,k); },force); }
export function propSprite(kind,s=1,k=1.6,o={}){ const key='pr|'+kind+'|'+s+'|'+k+'|'+JSON.stringify(o); return get(key,()=>{ const g=prop(kind,o.text?{text:o.text}:s); if(o.ry) g.rotation.y=o.ry; return bakeObj(g,k,{shadow:o.shadow}); },o.force); }
export function objSprite(key,make,k=2,o={}){ return get('ob|'+key+'|'+k,()=>bakeObj(make(),k,o)); }
// Porträt (Kopf+Schultern, frontal-schräg) in eigenes Canvas
export function portraitSprite(spec,expr){ const key='po|'+JSON.stringify(spec)+'|'+(expr||''); return get(key,()=>{ if(!init()) return false; const s={...spec}; if(expr) s.mouth=expr; const c=makeChar(s); pose(c,'stand',0); const o=new THREE.Group(); o.add(c); o.rotation.y=Math.PI/2-0.55; scene.add(o); o.updateMatrixWorld(true);
  const P=c.userData.parts; const hv=new THREE.Vector3(); (P.headMesh||P.head||c).getWorldPosition(hv); const cy=hv.y+(c.userData.spec.kid?0.02:0.02);
  const pc=new THREE.PerspectiveCamera(24,0.82,0.1,50); const dir=new THREE.Vector3(1,0.12,0.3).normalize(); const dd=c.userData.spec.kid?1.5:1.75; pc.position.set(hv.x+dir.x*dd,cy+dir.y*dd+0.05,hv.z+dir.z*dd); pc.lookAt(hv.x,cy,hv.z); pc.updateMatrixWorld();
  const cw=320, ch=392; shadowPlane.visible=false; sun.target.position.set(0,0,0); sun.position.set(2.5,4,3); sun.target.updateMatrixWorld(); R.setScissorTest(false); R.setViewport(0,0,RW,RH); R.clear(); R.setViewport(0,RH-ch,cw,ch); R.setScissor(0,RH-ch,cw,ch); R.setScissorTest(true); R.render(scene,pc); R.setScissorTest(false);
  const out=document.createElement('canvas'); out.width=cw/2; out.height=ch/2; const oc=out.getContext('2d'); oc.imageSmoothingEnabled=true; oc.imageSmoothingQuality='high'; oc.drawImage(R.domElement,0,0,cw,ch,0,0,cw/2,ch/2); scene.remove(o); disposeTree(o); return {cv:out,w:cw/2,h:ch/2}; },true); }
// Zeichnen in 2D-Weltkoordinaten (x,y = Fußpunkt in Welt-px)
export function draw(c,s,x,y,mirror=false,scale=1,alpha=1){ if(!s) return; const k=s.k/scale; const sm=c.imageSmoothingEnabled; c.imageSmoothingEnabled=true; if(alpha!==1){ c.globalAlpha*=alpha; } if(mirror){ c.save(); c.translate(x,y); c.scale(-1,1); c.drawImage(s.cv,-s.ax/k,-s.ay/k,s.w/k,s.h/k); c.restore(); } else c.drawImage(s.cv,x-s.ax/k,y-s.ay/k,s.w/k,s.h/k); if(alpha!==1) c.globalAlpha/=alpha; c.imageSmoothingEnabled=sm; }
