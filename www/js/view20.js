// Aquadrom 2.0 – Hauptansicht in echtem 3D (orthografische Iso-Kamera, deckungsgleich mit dem alten iso()-Raster)
import { maskDeco } from './deco20.js';
import * as THREE from '../lib/three.module.js';
import { RoomEnvironment } from '../lib/RoomEnvironment.js';
import { S, cur } from './state.js';
import { BUILD } from './data.js';
import * as FB from './figbake.js';
import { T, THEME, buildEnv, poolCells, M } from './world20.js';
import { buildModel, ghostify } from './models20.js';
import { buildOutside } from './env21.js';
import { poolArea as poolAreaOf } from './buildings.js';
const TW=64, TH=32;
let R=null, scene, cam, cv, world, envGrp, bldGrp, figGrp, ghostGrp, sun, hemi, upd=[], sig='', bsig=new Map(), bobj=new Map(), PC=null, th=null, curW=null, pmrem=null, ready=false;
const COS30=Math.cos(Math.PI/6);
export function v20ok(){ return ready; }
export function init20(){ if(R) return true; try{ cv=document.createElement('canvas'); cv.id='g3d'; document.body.insertBefore(cv,document.getElementById('game'));
    R=new THREE.WebGLRenderer({canvas:cv,antialias:(window.devicePixelRatio||1)<1.5,alpha:true,powerPreference:'high-performance'}); }catch(e){ console.warn('WebGL fehlt',e); if(cv) cv.remove(); R=null; return false; }
  R.outputColorSpace=THREE.SRGBColorSpace; R.toneMapping=THREE.ACESFilmicToneMapping; R.toneMappingExposure=1.0; R.shadowMap.enabled=true; R.shadowMap.type=THREE.PCFSoftShadowMap; R.shadowMap.autoUpdate=false; R.setClearColor(0x000000,0);
  scene=new THREE.Scene(); pmrem=new THREE.PMREMGenerator(R); scene.environment=pmrem.fromScene(new RoomEnvironment(),0.04).texture;
  cam=new THREE.OrthographicCamera(-10,10,10,-10,-200,400);
  hemi=new THREE.HemisphereLight('#fff','#888',1); scene.add(hemi); sun=new THREE.DirectionalLight('#fff',2.5); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); sun.shadow.bias=-0.0004; sun.shadow.normalBias=0.03; sun.shadow.radius=3; scene.add(sun); scene.add(sun.target);
  world=new THREE.Group(); scene.add(world); envGrp=new THREE.Group(); bldGrp=new THREE.Group(); figGrp=new THREE.Group(); ghostGrp=new THREE.Group(); world.add(envGrp,bldGrp,figGrp,ghostGrp);
  ready=true; return true; }
export function canvas3d(){ return cv; }
export function renderer(){ return R; }
// ---------- Kamera deckungsgleich zu iso(): Bildschirm-x ~ (gx-gy)*32, y ~ (gx+gy)*16 ----------
const F=new THREE.Vector3(-Math.cos(Math.PI/6)*Math.SQRT1_2,-0.5,-Math.cos(Math.PI/6)*Math.SQRT1_2).normalize(); // Blickrichtung: von +x/+z (vorne) nach hinten
export const CAM_RIGHT=new THREE.Vector3(Math.SQRT1_2,0,-Math.SQRT1_2);
function syncCam(G){ const z=G.cam.z; const ppm=32*z/(Math.SQRT1_2*T); const w=G.W/ppm, h=G.H/ppm; cam.left=-w/2; cam.right=w/2; cam.top=h/2; cam.bottom=-h/2;
  // Bildmitte = Bodenpunkt unter G.cam (Welt-px -> Raster)
  const a=G.cam.x/(TW/2), b=G.cam.y/(TH/2); const gx=(b+a)/2, gy=(b-a)/2; const tx=gx*T, tz=gy*T; cam.position.set(tx-F.x*100,-F.y*100,tz-F.z*100); cam.up.set(0,1,0); cam.lookAt(tx,0,tz); cam.updateProjectionMatrix(); return ppm; }
export function pxPerM(G){ return 32*G.cam.z/(Math.SQRT1_2*T); }
// ---------- Szene aktualisieren ----------
function bSig(b,W){ return [b.type,(b.type==='kasse'&&W&&W.open===false)?'zu':'',b.slide?b.slide.segs.join('')+':'+(b.slide.land||''):'',b.x,b.y,b.w,b.h,b.rot||0,b.lvl||1,b.buildEnd&&b.buildEnd>Date.now()?1:0,b.towel?1:0,b.clog?1:0,b.broken?1:0,b.offer?1:0,Math.round((b.q??1)*4)].join(','); }
function envSig(W,wd,land){ return wd.id+'|'+land.join(',')+'|'+W.b.filter(b=>BUILD[b.type].pool||BUILD[b.type].floorItem).map(b=>bSig(b)+b.id).join(';'); }
let shadowDirty=true; let occSig=''; let aoM=null;
// Kontakt-AO unter Gebäuden (1 InstancedMesh, weiche Rundrechteck-Textur)
function aoBlobs(W){ if(!aoM){ const c=document.createElement('canvas'); c.width=c.height=128; const x=c.getContext('2d'); x.filter='blur(14px)'; x.fillStyle='rgba(0,0,0,0.55)'; x.beginPath(); x.roundRect(26,26,76,76,18); x.fill(); const t=new THREE.CanvasTexture(c); const g=new THREE.PlaneGeometry(1,1); g.rotateX(-Math.PI/2); aoM=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,color:'#000000',opacity:0.75}),400); aoM.renderOrder=1; aoM.frustumCulled=false; scene.add(aoM); }
  const d=new THREE.Object3D(); let n=0; for(const b of W.b){ const B=BUILD[b.type]; if(B.pool||B.floorItem||n>=400) continue; d.position.set((b.x+b.w/2)*T,0.006,(b.y+b.h/2)*T); d.rotation.set(0,0,0); d.scale.set(b.w*T*1.55,1,b.h*T*1.55); d.updateMatrix(); aoM.setMatrixAt(n++,d.matrix); } aoM.count=n; aoM.instanceMatrix.needsUpdate=true; }
export function sync(G,W,wd,land){ if(!ready) return; const es=envSig(W,wd,land);
  if(es!==sig||curW!==wd.id){ sig=es; curW=wd.id; for(const o of envGrp.children.slice()) disposeTree(o); envGrp.clear(); upd=[]; PC=poolCells(W,wd); th=buildEnv(wd,land,W,envGrp,upd,PC); try{ buildOutside(wd,land,W,envGrp,upd); }catch(e){ console.warn('env21',e); } applyTheme(wd,land); shadowDirty=true; occSig=''; }
  { const os=W.b.map(b=>b.x+','+b.y+','+b.w+','+b.h).join(';'); if(os!==occSig){ occSig=os; maskDeco(envGrp,W); try{ aoBlobs(W); }catch(e){} shadowDirty=true; } }
  const seen=new Set(); for(const b of W.b){ if(BUILD[b.type].floorItem) { seen.add(b.id); continue; } seen.add(b.id); const s=bSig(b,W); if(bsig.get(b.id)===s) continue; bsig.set(b.id,s); const old=bobj.get(b.id); if(old){ bldGrp.remove(old.g); disposeTree(old.g); } const g=new THREE.Group(); const u=[]; try{ buildModel(b,wd,g,u,{W}); }catch(e){ console.warn('model',b.type,e); } g.userData.bid=b.id; bldGrp.add(g); bobj.set(b.id,{g,u}); shadowDirty=true; }
  for(const [id,o] of bobj) if(!seen.has(id)){ bldGrp.remove(o.g); disposeTree(o.g); bobj.delete(id); bsig.delete(id); shadowDirty=true; } }
export function resetWorld(){ sig=''; curW=null; for(const [id,o] of bobj){ bldGrp.remove(o.g); disposeTree(o.g); } bobj.clear(); bsig.clear(); }
function disposeTree(o){ o.traverse(m=>{ if(m.geometry) m.geometry.dispose(); }); }
function applyTheme(wd,land){ const t=THEME[wd.id]||THEME.hallenbad; document.body.style.background=t.bg; hemi.color.set(t.hemi[0]); hemi.groundColor.set(t.hemi[1]); hemi.intensity=t.hemi[2]; sun.color.set(t.light); sun.intensity=t.sun; R.toneMappingExposure=t.exp;
  const [x0,y0,x1,y1]=land; const cx=(x0+x1)/2*T, cz=(y0+y1)/2*T, r=Math.max(x1-x0,y1-y0)*T*0.75+20; sun.position.set(cx-r*0.55,r*1.3,cz+r*0.35); sun.target.position.set(cx,0,cz); const sc=sun.shadow.camera; sc.left=-r; sc.right=r; sc.top=r; sc.bottom=-r; sc.near=0.5; sc.far=r*4; sc.updateProjectionMatrix();
  scene.environmentIntensity=t.indoor?0.55:0.45; }
export function poolGrid(){ return PC; }
// ---------- Figuren als Billboards aus dem Figuren-Atlas ----------
const MAXI=512; const pageMesh=new Map(); let pageVerSeen=-1;
const VS='attribute vec3 iPos; attribute vec4 iUV; attribute vec4 iSz; attribute float iA; uniform vec3 uRight; varying vec2 vUv; varying float vA;\nvoid main(){ vec2 q=position.xy; vec3 wp=iPos+uRight*(q.x*iSz.x-iSz.z)+vec3(0.0,1.0,0.0)*(q.y*iSz.y-iSz.w); vUv=vec2(mix(iUV.x,iUV.z,q.x),mix(iUV.w,iUV.y,q.y)); vA=iA; gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.0); }';
const FS='uniform sampler2D map; varying vec2 vUv; varying float vA;\nvoid main(){ vec4 c=texture2D(map,vUv); if(c.a<0.42) discard; gl_FragColor=vec4(c.rgb,smoothstep(0.42,0.7,c.a)*vA); }';
function meshFor(pg){ let m=pageMesh.get(pg); if(m) return m; const img=FB._page(pg); if(!img) return null; const tex=new THREE.Texture(img); tex.colorSpace=THREE.NoColorSpace; tex.flipY=false; tex.generateMipmaps=true; tex.minFilter=THREE.LinearMipmapLinearFilter; tex.magFilter=THREE.LinearFilter; tex.anisotropy=4; tex.needsUpdate=true;
  const g=new THREE.InstancedBufferGeometry(); const pq=new THREE.PlaneGeometry(1,1); pq.translate(0.5,0.5,0); g.index=pq.index; g.setAttribute('position',pq.attributes.position);
  const A=(n,s)=>{ const a=new THREE.InstancedBufferAttribute(new Float32Array(MAXI*s),s); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n,a); return a; };
  const at={iPos:A('iPos',3),iUV:A('iUV',4),iSz:A('iSz',4),iA:A('iA',1)}; g.instanceCount=0;
  const mat=new THREE.ShaderMaterial({uniforms:{map:{value:tex},uRight:{value:CAM_RIGHT}},vertexShader:VS,fragmentShader:FS,transparent:true,depthWrite:true,depthTest:true,side:THREE.DoubleSide});
  const mesh=new THREE.Mesh(g,mat); mesh.frustumCulled=false; mesh.renderOrder=5; figGrp.add(mesh); m={mesh,g,at,tex,img,n:0}; pageMesh.set(pg,m); return m; }
// CAP-Einträge: {pg,fr,x,y,s,a} in Welt-px (iso)
export function figures(G,cap){ const ppm=pxPerM(G)/G.cam.z; // Welt-px pro Meter (ohne Zoom)
  for(const m of pageMesh.values()) m.n=0; const kShift=0.55;
  for(const e of cap){ const m=meshFor(e.pg); if(!m) continue; if(m.n>=MAXI) continue; const fr=e.fr; const img=m.img; const iw=img.width, ih=img.height;
    const a=e.x/(TW/2), b=e.y/(TH/2); const gx=(b+a)/2, gy=(b-a)/2; const ks=e.sh??kShift; const X=gx*T-F.x*ks, Y=-F.y*ks+(e.lift||0), Z=gy*T-F.z*ks;
    const wpx=fr.w*e.s, hpx=fr.h*e.s; const wM=wpx/ppm, hM=hpx/(ppm*COS30); const axM=fr.ax*e.s/ppm, ayM=(fr.h-fr.ay)*e.s/(ppm*COS30);
    const i=m.n++; m.at.iPos.setXYZ(i,X,Y,Z); m.at.iUV.setXYZW(i,fr.x/iw,fr.y/ih,(fr.x+fr.w)/iw,(fr.y+fr.h)/ih); m.at.iSz.setXYZW(i,wM,hM,axM,ayM); m.at.iA.setX(i,e.a??1); }
  const pv=FB.pageVer(); for(const m of pageMesh.values()){ m.g.instanceCount=m.n; for(const k in m.at) m.at[k].needsUpdate=true; if(pv!==pageVerSeen&&m.img.getContext) m.tex.needsUpdate=true; } pageVerSeen=pv; }
// ---------- Bau-Geist ----------
let ghostKey='';
function ghost(G){ const gb=G.build; if(!gb||!BUILD[gb.type]){ if(ghostKey){ ghostGrp.clear(); ghostKey=''; } return; } const [w,h]=(gb.rot&1)?[BUILD[gb.type].size[1],BUILD[gb.type].size[0]]:BUILD[gb.type].size; const k=gb.type+'|'+(gb.rot||0)+'|'+gb.x+'|'+gb.y+'|'+(gb.err?1:0);
  if(k===ghostKey) return; ghostKey=k; for(const o of ghostGrp.children.slice()) disposeTree(o); ghostGrp.clear(); const fake={id:-1,type:gb.type,x:gb.x,y:gb.y,w,h,rot:gb.rot||0,lvl:1,q:1}; const g=new THREE.Group(); try{ buildModel(fake,{id:curW},g,[],{ghost:true}); }catch(e){} ghostify(g,gb.err?'#ff5040':'#50ff8c'); ghostGrp.add(g); { const col=gb.err?'#ff4a3a':'#3dff8a'; const fp=new THREE.Mesh(new THREE.PlaneGeometry(w*T-0.08,h*T-0.08),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:0.38,depthWrite:false})); fp.rotation.x=-Math.PI/2; fp.position.set((gb.x+w/2)*T,0.04,(gb.y+h/2)*T); fp.renderOrder=3; ghostGrp.add(fp); const eg=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w*T,0.02,h*T)),new THREE.LineBasicMaterial({color:col})); eg.position.set((gb.x+w/2)*T,0.05,(gb.y+h/2)*T); ghostGrp.add(eg); } }
// ---------- Bild ----------
let lastT=0;
export function frame(G,W,wd,land,t){ if(!ready) return; const D=G.dpr; if(cv.width!==Math.round(G.W*D)||cv.height!==Math.round(G.H*D)){ R.setPixelRatio(D); R.setSize(G.W,G.H,false); }
  sync(G,W,wd,land); syncCam(G); ghost(G); const dt=Math.min(0.1,t-lastT); lastT=t; for(const f of upd) f(dt,t); for(const o of bobj.values()) for(const f of o.u) f(dt,t);
  if(wd.id==='liminal'){ const th0=THEME.liminal; const ph=t%13; const fl=(ph<0.08||(ph>0.2&&ph<0.27))?0.5:1; sun.intensity=th0.sun*fl; hemi.intensity=th0.hemi[2]*(0.85+fl*0.15); }
  if(shadowDirty){ R.shadowMap.needsUpdate=true; shadowDirty=false; } R.render(scene,cam); }
export function markShadows(){ shadowDirty=true; }
export function hide20(on){ if(cv) cv.style.display=on?'none':''; }
export function info20(){ return {calls:R?R.info.render.calls:0,tris:R?R.info.render.triangles:0,figs:[...pageMesh.values()].reduce((a,m)=>a+m.n,0)}; }

// ---------- 3D-Vorschaubilder für Baumenü und Info-Panel ----------
let TR=null, TSc=null, TC=null; const thumbCache=new Map();
export function thumb3d(cv,type,lvl,wid){ try{ const B=BUILD[type]; if(!B) return false; const key=type+'|'+lvl+'|'+(wid||'')+'|'+cv.width+'x'+cv.height; let src=thumbCache.get(key);
  if(!src){ if(!TR){ TR=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true}); TR.outputColorSpace=THREE.SRGBColorSpace; TR.toneMapping=THREE.ACESFilmicToneMapping; TR.toneMappingExposure=1.1; TSc=new THREE.Scene(); const pm=new THREE.PMREMGenerator(TR); TSc.environment=pm.fromScene(new RoomEnvironment(),0.04).texture; TSc.environmentIntensity=0.6; TSc.add(new THREE.HemisphereLight('#ffffff','#b8a890',1.3)); const d=new THREE.DirectionalLight('#fff2dc',2.4); d.position.set(-4,8,5); TSc.add(d); TC=new THREE.OrthographicCamera(-1,1,1,-1,-80,80); }
    const [w,h]=B.size; const fake={id:-2,type,x:0,y:0,w,h,rot:0,lvl,q:1,users:0}; const g=new THREE.Group(); buildModel(fake,{id:wid||'hallenbad'},g,[],{thumb:true});
    const th=THEME[wid]||THEME.hallenbad; const plate=new THREE.Mesh(new THREE.BoxGeometry(w*T,0.08,h*T),M('#e8e2d6',{roughness:0.7})); plate.position.set(w*T/2,-0.04,h*T/2); g.add(plate);
    if(B.pool&&!B.floorItem&&!['whirl','eiswasser'].includes(type)){ const pa=poolAreaOf(fake); const pw=(pa[2]-pa[0])*T, pd=(pa[3]-pa[1])*T; const wat=new THREE.Mesh(new THREE.BoxGeometry(pw,0.06,pd),M('#38b6e0',{roughness:0.1,emissive:'#0a5a80',emissiveIntensity:0.25})); wat.position.set((pa[0]+pa[2])/2*T,0.01,(pa[1]+pa[3])/2*T); g.add(wat);
      const cm=M('#f2efe8'); for(const [cx,cz,ww,dd] of [[(pa[0]+pa[2])/2*T,pa[1]*T-0.08,pw+0.32,0.16],[(pa[0]+pa[2])/2*T,pa[3]*T+0.08,pw+0.32,0.16],[pa[0]*T-0.08,(pa[1]+pa[3])/2*T,0.16,pd],[pa[2]*T+0.08,(pa[1]+pa[3])/2*T,0.16,pd]]){ const c=new THREE.Mesh(new THREE.BoxGeometry(ww,0.1,dd),cm); c.position.set(cx,0.05,cz); g.add(c); } }
    TSc.add(g); g.updateMatrixWorld(true); const bb=new THREE.Box3().setFromObject(g); const ctr=bb.getCenter(new THREE.Vector3());
    TC.position.copy(ctr).addScaledVector(F,-30); TC.up.set(0,1,0); TC.lookAt(ctr); TC.updateMatrixWorld(true); const inv=TC.matrixWorldInverse; let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9; for(let i=0;i<8;i++){ const p=new THREE.Vector3(i&1?bb.max.x:bb.min.x,i&2?bb.max.y:bb.min.y,i&4?bb.max.z:bb.min.z).applyMatrix4(inv); x0=Math.min(x0,p.x); x1=Math.max(x1,p.x); y0=Math.min(y0,p.y); y1=Math.max(y1,p.y); }
    const asp=cv.width/cv.height; let ww=(x1-x0)*1.08, hh=(y1-y0)*1.08; if(ww/hh<asp) ww=hh*asp; else hh=ww/asp; const cx=(x0+x1)/2, cyy=(y0+y1)/2; TC.left=cx-ww/2; TC.right=cx+ww/2; TC.top=cyy+hh/2; TC.bottom=cyy-hh/2; TC.updateProjectionMatrix();
    TR.setPixelRatio(1); TR.setSize(cv.width,cv.height,false); TR.setClearColor(0x000000,0); TR.render(TSc,TC); src=document.createElement('canvas'); src.width=cv.width; src.height=cv.height; src.getContext('2d').drawImage(TR.domElement,0,0); TSc.remove(g); g.traverse(m=>{ if(m.geometry) m.geometry.dispose(); }); thumbCache.set(key,src); }
  const c=cv.getContext('2d'); c.setTransform(1,0,0,1,0,0); c.clearRect(0,0,cv.width,cv.height); c.drawImage(src,0,0); return true; }catch(e){ console.warn('thumb3d',e); return false; } }
