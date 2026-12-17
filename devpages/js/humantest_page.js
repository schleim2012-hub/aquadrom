
import * as THREE from '../lib/three.module.js';
import { loadHumans, makeHuman, poseHuman } from './humans.js';
import { CAST15, spec15 } from './cast15.js';
window.run=async(ids,anims,opts={})=>{ await loadHumans(); const cw=opts.cw||220, ch=opts.ch||300; const cols=anims.length*(opts.dirs||1); const cv=document.getElementById('c'); cv.width=cw*cols; cv.height=ch*ids.length;
 const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true}); R.setPixelRatio(1); R.setSize(cv.width,cv.height,false); R.shadowMap.enabled=true; R.outputColorSpace=THREE.SRGBColorSpace; R.setClearColor(0x4a5a6a,1); R.setScissorTest(true);
 const sc=new THREE.Scene(); sc.add(new THREE.HemisphereLight(0xfff4e6,0x6e5e84,1.3)); const k=new THREE.DirectionalLight(0xfff0d6,2.4); k.position.set(-2.2,5,1.6); sc.add(k); const f=new THREE.DirectionalLight(0xbcd4ff,0.6); f.position.set(3,2,4); sc.add(f); const rim=new THREE.DirectionalLight(0xffe2c4,1.2); rim.position.set(-3,2.6,-4.2); sc.add(rim);
 const cam=new THREE.PerspectiveCamera(opts.fov||24,cw/ch,0.05,50);
 let row=0; for(const id of ids){ const sp=typeof id==='string'?spec15(id):id; if(opts.fkk) sp.fkk=opts.fkk; const h=makeHuman(sp); sc.add(h.root); let col=0;
  for(const a of anims){ for(let d=0;d<(opts.dirs||1);d++){ poseHuman(h,a,opts.t??0.25,0); h.root.rotation.y=(opts.rot??0.35)+d*Math.PI/2; h.root.updateMatrixWorld(true);
    const H=h.root.userData.H; if(opts.face){ cam.position.set(0.25,H*0.93,0.75); cam.lookAt(0,H*0.9,0); } else { cam.position.set(0,H*0.62,H*2.6); cam.lookAt(0,H*0.5,0); }
    R.setViewport(col*cw,cv.height-(row+1)*ch,cw,ch); R.setScissor(col*cw,cv.height-(row+1)*ch,cw,ch); R.clear(); R.render(sc,cam); col++; } }
  sc.remove(h.root); row++; }
 return cv.toDataURL('image/jpeg',0.9); };
window.ready=true;
