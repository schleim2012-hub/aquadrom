// Aquadrom 2.1 – Bau-Objekte aus fertigen Modellen (Fallback: alte Code-Modelle)
import * as THREE from '../lib/three.module.js';
import { glb, has } from './models21.js';
const PI=Math.PI;
function put(r,n,x=0,z=0,ry=0,o={}){ const m=glb(n,o); if(!m) return null; m.position.set(x,o.y||0,z); m.rotation.y=ry; r.add(m); return m; }
// je Typ: (Gruppe r, ctx {b,L,lw,ld,wd}) -> true wenn erledigt
export const GLB21={
  liege(r,{L}){ return !!put(r,L>=2?'liege_holz':'liege',0,0,0); },
  bank(r){ return !!put(r,'bank',0,0.1,0); },
  eis(r){ return !!put(r,'snackwagen',0,0,0); },
  kiosk(r,{lw,ld}){ const m=put(r,'cafe',0,0,0); if(!m) return false; const s=Math.min((lw-0.1)/4.73,(ld-0.1)/3.75,1)*1.0; m.scale.setScalar(s/ (m.userData.s0||1)); return true; },
  automat(r){ return !!put(r,'automat',0,-0.1,0); },
  pflanze(r,{L}){ return !!put(r,L>=2?'monstera':'topfpalme',0,0,0,{s:L>=2?1.1:0.8}); },
  blumen(r){ return !!put(r,'blumenkasten',0,0,0); },
  muell(r){ return !!put(r,'muell_park',0,0,0); },
  tischtennis(r){ return !!put(r,'tischtennis',0,0,0); },
  dusche(r){ if(!has('duschpaneel')) return false; put(r,'duschpaneel',0,-0.62,0); const tray=new THREE.Mesh(new THREE.BoxGeometry(1.0,0.04,1.0),new THREE.MeshStandardMaterial({color:'#e8eef2',roughness:0.2})); tray.position.set(0,0.02,-0.1); tray.receiveShadow=true; r.add(tray); const drain=new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.06,0.01,12),new THREE.MeshStandardMaterial({color:'#6a737a',metalness:0.7,roughness:0.3})); drain.position.set(0,0.045,-0.1); r.add(drain); return true; },
  pilz(r){ return !!put(r,'pilz_a',0,0,0,{s:0.9}); },
  kristall(r){ return !!put(r,'kristall',0,0,0,{tint:'*#59ffe9'}); },
  ring(r){ const m=put(r,'rettungsring',0,0,0); if(!m) return false; m.rotation.x=-PI/2.3; m.position.y=0.38; const p=new THREE.Mesh(new THREE.CylinderGeometry(0.04,0.04,1.1,8),new THREE.MeshStandardMaterial({color:'#9aa0a6',metalness:0.6,roughness:0.4})); p.position.set(0,0.55,-0.12); r.add(p); return true; },
  nudel(r){ const m=put(r,'schwimmring',0,0,0); if(!m) return false; put(r,'flamingo',0.2,0.3,0.6,{y:0.2}); return true; },
};
