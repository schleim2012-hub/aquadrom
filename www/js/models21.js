// Aquadrom 2.1 – fertige 3D-Modelle (BlenderKit, kostenlos) laden, normieren, klonen, instanzieren
import * as THREE from '../lib/three.module.js';
import { GLTFLoader } from '../lib/GLTFLoader.js';
import { MeshoptDecoder } from '../lib/meshopt_decoder.module.js';
// h = Zielhöhe (m) | l = Ziellänge größte Bodenkante (m); rx = Kippen (Z-up-Modelle); ry = Grunddrehung, damit Vorderseite +z zeigt
export const MAN={
 liege:{l:1.78,ry:0}, liege_holz:{l:1.8}, liegestuhl:{h:0.85,ry:Math.PI}, liegestuhl2:{h:0.85},
 bank:{l:1.45}, picknick:{l:1.6}, tischtennis:{l:2.74}, buerostuhl:{h:0.95},
 snackwagen:{h:2.1}, automat:{h:1.86}, drehkreuz:{h:1.05}, glastuer:{h:2.2}, leiter:{h:1.45},
 duschpaneel:{h:2.15,rx:-Math.PI/2}, monstera:{h:1.35}, grastopf:{h:0.7}, topfpalme:{h:1.9}, pflanzkasten:{l:2.4}, blumenkasten:{l:1.2},
 muell_park:{h:1.0}, muell_treter:{h:0.55}, rettungsring:{l:0.7}, schwimmring:{l:0.9}, flamingo:{l:1.0}, holzeimer:{h:0.4},
 palmen_lp:{h:7.5}, baum_lp:{h:6.5}, baum_rund:{h:6}, tanne:{h:6.5}, tanne2:{h:4.6}, fels:{h:1.6}, fels2:{h:1.8},
 auto_blau:{l:4.6}, auto_gruen:{l:4.4}, auto_sport:{l:4.3}, auto_teal:{l:3.9}, auto_weiss:{l:4.5}, pickup:{l:4.3}, lkw:{l:7.2},
 laterne:{h:4.2}, laterne_alt:{h:3.6}, ampel:{h:3.0}, pylon:{h:0.55}, bushalt:{l:4.2}, fahrradbuegel:{h:0.8}, gelaender:{l:3}, holzzaun:{l:2.6},
 haus_a:{h:6.2}, haus_b:{h:4.8}, haus_c:{h:4.6}, haus_buero:{h:13}, haus_hoch:{h:19}, haus_holz:{h:8}, laden:{h:6}, laden2:{h:7.5}, laden_lp:{h:5.5}, cafe:{h:4.6},
 ruderboot:{l:3.6}, motorboot:{l:6.5}, alienblume:{h:1.6}, alienblume2:{h:2.2}, kristall:{h:1.8}, pilz_a:{h:3.2}, pilz_b:{h:2.4}, lichtleiste:{l:1.5}, kreuzung:{l:16}, strassenset:{l:3.3}
};
const TPL={}, INFO={}; let ready=false;
export function ok21(){ return ready; }
export function has(n){ return !!TPL[n]; }
export function info(n){ return INFO[n]; }
function prep(n,scene){ const m=MAN[n]||{}; const root=new THREE.Group(); const inner=scene; if(m.rx) inner.rotation.x=m.rx; if(m.ry) inner.rotation.y=m.ry; root.add(inner); root.updateMatrixWorld(true);
  let bb=new THREE.Box3().setFromObject(inner); const sz=bb.getSize(new THREE.Vector3()); let s=1; if(m.h) s=m.h/Math.max(0.01,sz.y); else if(m.l) s=m.l/Math.max(0.01,sz.x,sz.z); inner.scale.multiplyScalar(s); root.updateMatrixWorld(true);
  bb=new THREE.Box3().setFromObject(inner); const c=bb.getCenter(new THREE.Vector3()); inner.position.x-=c.x; inner.position.z-=c.z; inner.position.y-=bb.min.y; root.updateMatrixWorld(true);
  inner.traverse(o=>{ if(o.isMesh){ o.castShadow=true; o.receiveShadow=true; const ms=Array.isArray(o.material)?o.material:[o.material]; for(const mt of ms){ if(!mt) continue; if(mt.metalness>0.6&&!mt.metalnessMap) mt.metalness=0.6; if(mt.map) mt.map.anisotropy=4; mt.side=mt.transparent?THREE.DoubleSide:mt.side; } } });
  bb=new THREE.Box3().setFromObject(root); const S=bb.getSize(new THREE.Vector3()); INFO[n]={w:S.x,h:S.y,d:S.z}; TPL[n]=root; }
export async function preload21(names,onp){ const L=new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder); const list=(names||Object.keys(MAN)).filter(n=>!TPL[n]); let done=0; const q=list.slice();
  async function worker(){ while(q.length){ const n=q.shift(); try{ const g=await L.loadAsync('models/bk/'+n+'.glb'); prep(n,g.scene); }catch(e){ console.warn('GLB fehlt',n,e&&e.message); } done++; if(onp) onp(done/list.length); } }
  await Promise.all([worker(),worker(),worker(),worker()]); ready=true; return Object.keys(TPL).length; }
const tintCache=new Map();
export const AUTOTINT={ kristall:'*#59ffe9', fels:'#8a8f96', fels2:'#7d828a' };
function tinted(mt,col){ const k=mt.uuid+col; if(!tintCache.has(k)){ const glow=col[0]==='*'; if(glow) col=col.slice(1); const c=mt.clone(); c.color=new THREE.Color(col); if(glow&&c.emissive){ c.emissive=new THREE.Color(col); c.emissiveIntensity=0.9; c.emissiveMap=null; } if(c.map&&col) c.map=null; c.metalness=Math.min(c.metalness,0.35); c.roughness=Math.max(c.roughness,0.3); tintCache.set(k,c); } return tintCache.get(k); }
// Klon (Geometrie/Material geteilt). o.tint: Farbe für das größte Material (z. B. Autolack)
export function glb(n,o={}){ const t=TPL[n]; if(!t) return null; const c=t.clone(true); if(o.s) c.scale.setScalar(o.s); if(o.tint){ let best=null, bn=-1; c.traverse(m=>{ if(m.isMesh){ const cnt=(m.geometry.index?m.geometry.index.count:m.geometry.attributes.position.count); if(cnt>bn){ bn=cnt; best=m; } } }); if(best&&!Array.isArray(best.material)) best.material=tinted(best.material,o.tint); }
  if(o.shadow===false) c.traverse(m=>{ if(m.isMesh) m.castShadow=false; }); return c; }
// Viele gleiche Deko-Modelle als InstancedMesh (1 Draw-Call je Teilnetz)
export class Inst{ constructor(){ this.m=new Map(); }
  add(n,x,y,z,ry=0,s=1,tint){ if(!TPL[n]) return false; if(!tint&&AUTOTINT[n]) tint=AUTOTINT[n]; const k=n+(tint||''); if(!this.m.has(k)) this.m.set(k,{n,tint,list:[]}); this.m.get(k).list.push([x,y,z,ry,s]); return true; }
  build(grp,o={}){ let draws=0; const tmp=new THREE.Object3D(); for(const {n,tint,list} of this.m.values()){ const t=TPL[n]; t.updateMatrixWorld(true); const meshes=[]; t.traverse(m=>{ if(m.isMesh) meshes.push(m); });
      let bigI=-1, bn=-1; if(tint) meshes.forEach((m,i)=>{ const cnt=m.geometry.index?m.geometry.index.count:m.geometry.attributes.position.count; if(cnt>bn){ bn=cnt; bigI=i; } });
      meshes.forEach((m,i)=>{ const mat=(tint&&i===bigI&&!Array.isArray(m.material))?tinted(m.material,tint):m.material; const im=new THREE.InstancedMesh(m.geometry,mat,list.length); im.castShadow=o.cast!==false; im.receiveShadow=true; const local=m.matrixWorld.clone(); const mm=new THREE.Matrix4();
        list.forEach(([x,y,z,ry,s],j)=>{ tmp.position.set(x,y,z); tmp.rotation.set(0,ry,0); tmp.scale.setScalar(s); tmp.updateMatrix(); mm.multiplyMatrices(tmp.matrix,local); im.setMatrixAt(j,mm); }); im.instanceMatrix.needsUpdate=true; im.frustumCulled=false; grp.add(im); draws++; }); } return draws; } }
