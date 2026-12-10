// Aquadrom – 3D-Turm-Abwehr (Three.js, echte Stereo-Kamera für Rokid Max 2 Half-SBS)
import * as THREE from '../lib/three.module.js';
import { TD_WEAPONS, TD_ENEMIES, TD_WAVES, WORLDS, GUESTS } from './data.js';
import { S, save, count } from './state.js';
import { sfx, hose, ambience } from './audio.js';
import { customFor } from './custom.js';
import { WIC } from './icons.js';
import { M as RM, T2, tex3, makeChar, pose as rpose, boxG, signMesh } from './retro.js';
import { guestSpec, SPANNER_SPEC } from './looks.js';
import { tree as mTree, prop as mProp, building as mBuilding, mats } from './models.js';

const R=Math.random, clamp=(v,a,b)=>v<a?a:v>b?b:v, pick=a=>a[(R()*a.length)|0];
let T=null; // aktive Runde
export function tdActive(){ return !!T; }
export function tdState(){ return T; }

// ---------- Material-Helfer (Cartoon-Look) ----------
let gradMap=null; function toonGrad(){ if(gradMap) return gradMap; const d=new Uint8Array([90,90,90,255, 170,170,170,255, 255,255,255,255]); gradMap=new THREE.DataTexture(d,3,1,THREE.RGBAFormat); gradMap.minFilter=gradMap.magFilter=THREE.NearestFilter; gradMap.needsUpdate=true; return gradMap; }
const matCache={}; function toon(col,o={}){ const k=col+JSON.stringify(Object.entries(o).map(([a,b])=>[a,String(b)])); if(matCache[k]&&!o.unique) return matCache[k]; const p={flatShading:true,...o}; delete p.unique; delete p.gradientMap; if(!p.map) p.map=tex3(T2.noise(col,0.16,16,16)); const m=new THREE.MeshLambertMaterial(p); if(!o.unique) matCache[k]=m; return m; }
const OUT=new THREE.MeshBasicMaterial({color:0x17151f,side:THREE.BackSide});
function outline(g){ return g; }
function mesh(geo,mat,x=0,y=0,z=0,cast=true){ const m=new THREE.Mesh(geo,mat); m.position.set(x,y,z); m.castShadow=cast; m.receiveShadow=true; return m; }
function canvasTex(w,h,draw,rep){ const c=document.createElement('canvas'); c.width=w; c.height=h; draw(c.getContext('2d'),w,h); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; if(rep){ t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rep,rep); } t.anisotropy=4; return t; }
const capsule=(r,l)=>new THREE.CapsuleGeometry(r,l,4,10);

// ---------- Figuren ----------
function human(o){ const s=o.spec||{skin:o.skin,suit:o.suit,hair:o.hair,fem:o.fem,fkk:o.fkk,fat:o.fat,bino:o.bino,coat:o.coat,hat:o.hat?'fedora':undefined,hatCol:o.hat,longPants:o.coat?'#3a3a40':undefined,stubble:!!o.coat,mouth:o.coat?'grin':'smile'};
  for(const k in s) if(s[k]===undefined) delete s[k]; const g=makeChar(s); rpose(g,o.pose||(s.bino?'peek':'stand'),0); return g; }
function lounger(col){ const g=new THREE.Group(); const w=toon('#ffffff'); const tm=RM(T2.stripes('#ffffff',col,16,4)); g.add(mesh(boxG(0.8,0.08,2.1,2),tm,0,0.42,0)); const back=mesh(boxG(0.8,0.08,0.7,2),tm,0,0.62,-1.0); back.rotation.x=-0.6; g.add(back); for(const [x,z] of [[-0.35,-0.9],[0.35,-0.9],[-0.35,0.9],[0.35,0.9]]) g.add(mesh(new THREE.CylinderGeometry(0.03,0.03,0.42,6),w,x,0.21,z)); return g; }

// ---------- Wasser-Shader ----------
function waterMat(c1,c2,neon){ return new THREE.ShaderMaterial({ transparent:true, uniforms:{ t:{value:0}, c1:{value:new THREE.Color(c1)}, c2:{value:new THREE.Color(c2)}, neon:{value:neon?1:0} },
  vertexShader:`uniform float t; varying vec2 vUv; varying vec3 vW; void main(){ vUv=uv; vec3 p=position; p.z+=sin(p.x*0.8+t*1.6)*0.025+cos(p.y*0.9+t*1.3)*0.025; vec4 w=modelMatrix*vec4(p,1.0); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader:`uniform float t; uniform vec3 c1; uniform vec3 c2; uniform float neon; varying vec2 vUv; varying vec3 vW;
   float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
   void main(){ float tq=floor(t*8.0)/8.0; vec2 q=floor(vW.xz*3.0)/3.0; vec2 p=q*0.55; float caus=0.0; for(int i=0;i<3;i++){ float fi=float(i); p+=vec2(sin(p.y*1.3+tq*0.7+fi),cos(p.x*1.1-tq*0.6+fi))*0.35; caus+=abs(sin(p.x*2.0+p.y*1.7+tq)); }
     caus=pow(1.0-caus/3.0,3.0)*1.4; vec3 col=mix(c1,c2,0.45+0.25*sin(vW.x*0.15+vW.z*0.1+t*0.3)); col+=caus*(neon>0.5?vec3(1.0,0.4,0.9):vec3(0.75,0.95,1.0))*0.55;
     float sp=step(0.996,h(floor(vW.xz*6.0)+floor(t*3.0)))*0.9; col+=sp; float d=length(cameraPosition-vW); float fres=clamp(1.0-12.0/d,0.0,0.6); col=mix(col,vec3(0.85,0.95,1.0),fres*0.35); col=floor(col*10.0+0.5)/10.0; gl_FragColor=vec4(col,0.9); }` }); }

// ---------- Welt bauen ----------
function buildWorld(sc,wid){ const theme={ hallenbad:{sky:['#3a4a5a','#6a8090'],fog:'#5a6e7a',ground:'tile',g1:'#cfe3ea',g2:'#a9c7d2',w1:'#0f6fa8',w2:'#47d1e8',indoor:true,wall:'#d8cdb5'},
  freibad:{sky:['#4aa8e8','#cdeefc'],fog:'#bfe4f5',ground:'grass',g1:'#6fb342',g2:'#5c9a3a',w1:'#0f6fa8',w2:'#47d1e8'},
  strand:{sky:['#ff8a5a','#ffd9a0'],fog:'#ffd0a0',ground:'sand',g1:'#ecd49a',g2:'#d7ba7a',w1:'#0a5f9a',w2:'#4fd8e8',sea:true},
  alien:{sky:['#12052e','#6a1a8a'],fog:'#3a1060',ground:'alien',g1:'#9a7fa8',g2:'#7d6488',w1:'#5a1aa8',w2:'#ff3fd8',sea:true,neon:true},
  liminal:{sky:['#dfe8e4','#f4f8f4'],fog:'#e6efea',ground:'tile',g1:'#f4f4ee',g2:'#dfe3df',w1:'#1f8c8c',w2:'#7fe9dc',indoor:true,wall:'#f0f0ea',liminal:true} }[wid];
  // Himmel
  const skyGeo=new THREE.SphereGeometry(400,24,12); const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{a:{value:new THREE.Color(theme.sky[0])},b:{value:new THREE.Color(theme.sky[1])}},vertexShader:'varying float vy; void main(){ vy=normalize(position).y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',fragmentShader:'uniform vec3 a; uniform vec3 b; varying float vy; void main(){ gl_FragColor=vec4(mix(b,a,clamp(vy*1.6+0.1,0.0,1.0)),1.0); }'});
  sc.add(new THREE.Mesh(skyGeo,skyMat)); sc.fog=new THREE.Fog(theme.fog,theme.indoor?40:60,theme.liminal?110:200);
  if(wid==='alien'){ const m1=new THREE.Mesh(new THREE.SphereGeometry(18,24,16),new THREE.MeshBasicMaterial({color:'#b9a8ff',fog:false})); m1.position.set(-120,110,-260); sc.add(m1); const m2=new THREE.Mesh(new THREE.SphereGeometry(9,24,16),new THREE.MeshBasicMaterial({color:'#7fffe0',fog:false})); m2.position.set(-70,80,-270); sc.add(m2);
    const sg=new THREE.BufferGeometry(); const pos=[]; for(let i=0;i<600;i++){ const v=new THREE.Vector3(R()-0.5,R()*0.8+0.1,R()-0.5).normalize().multiplyScalar(380); pos.push(v.x,v.y,v.z); } sg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); sc.add(new THREE.Points(sg,new THREE.PointsMaterial({color:'#fff',size:1.6,fog:false}))); }
  // Licht
  sc.add(new THREE.HemisphereLight(theme.neon?'#c9a8ff':'#ffffff',theme.neon?'#401060':'#8a7a60',theme.indoor?1.4:1.25));
  const sun=new THREE.DirectionalLight(wid==='strand'?'#ffd0a0':'#ffffff',theme.indoor?1.4:2.0); sun.position.set(30,50,20); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024); const sh=sun.shadow.camera; sh.left=-45; sh.right=45; sh.top=45; sh.bottom=-45; sh.far=150; sun.shadow.bias=-0.0006; sc.add(sun);
  // Boden
  const gcv=theme.ground==='tile'?T2.tiles(theme.g1,theme.g2,theme.liminal?'#c9cdc8':'#8fb0bc',2):theme.ground==='grass'?T2.grass('#6fb342','#9ad860'):theme.ground==='alien'?T2.sand('#8a6f9a'):T2.sand(theme.g1); const gtex=tex3(gcv).clone(); gtex.repeat.set(theme.ground==='tile'?130:90,theme.ground==='tile'?130:90); gtex.needsUpdate=true;
  const ground=mesh(new THREE.PlaneGeometry(260,260),new THREE.MeshLambertMaterial({map:gtex}),0,0,0,false); ground.rotation.x=-Math.PI/2; sc.add(ground);
  // Becken (Mitte)
  const PW=18, PD=10; const rim=RM(T2.tiles(theme.liminal?'#f4f4ee':'#e9e4d8',theme.liminal?'#e8e9e2':'#dcd5c6','#a8a090',2)); const pit=new THREE.Group();
  for(const [w,d,x,z] of [[PW+2,1,0,-PD/2-0.5],[PW+2,1,0,PD/2+0.5],[1,PD,-PW/2-0.5,0],[1,PD,PW/2+0.5,0]]) pit.add(mesh(boxG(w,0.3,d,1),rim,x,0.15,z));
  const water=new THREE.Mesh(new THREE.PlaneGeometry(PW,PD,30,16),waterMat(theme.w1,theme.w2,theme.neon)); water.rotation.x=-Math.PI/2; water.position.y=0.16; pit.add(water);
  // Bahnleinen
  for(let i=1;i<4;i++){ const l=mesh(new THREE.CylinderGeometry(0.06,0.06,PW,6),toon(i%2?'#d8302f':'#ffffff'),0,0.12,-PD/2+PD*i/4,false); l.rotation.z=Math.PI/2; pit.add(l); }
  // Leiter
  for(const k of [-1,1]){ const l=mesh(new THREE.TorusGeometry(0.4,0.05,6,12,Math.PI),toon('#d7dde3'),PW/2-1.5+k*0.3,0.4,-PD/2-0.1); pit.add(l); }
  sc.add(pit);
  // Umgebung
  const deco=new THREE.Group(); sc.add(deco);
  if(theme.indoor){ const wm=RM(theme.liminal?T2.tiles('#f2f2ec','#e9eae4','#c9cdc8',4):T2.concrete(theme.wall)); const H=theme.liminal?16:12; const S2=60; for(const [w,d,x,z] of [[S2*2,1,0,-S2],[S2*2,1,0,S2],[1,S2*2,-S2,0],[1,S2*2,S2,0]]) { const wl=mesh(boxG(w,H,d,0.5),wm,x,H/2,z); deco.add(wl); }
    const tile=RM(T2.tiles(theme.liminal?'#bfd8d4':'#3f78a8',theme.liminal?'#aed0cb':'#4a86b8','#2a4a6a',4)); for(const [w,d,x,z] of [[S2*2,1.1,0,-S2],[S2*2,1.1,0,S2],[1.1,S2*2,-S2,0],[1.1,S2*2,S2,0]]) deco.add(mesh(boxG(w,2.5,d,0.5),tile,x,1.25,z));
    if(!theme.liminal){ for(let i=-4;i<=4;i++){ const win=new THREE.Mesh(new THREE.PlaneGeometry(8,5),new THREE.MeshBasicMaterial({color:'#dff4ff'})); win.position.set(i*13,7,-S2+0.6); deco.add(win); }
      const cg=new THREE.PlaneGeometry(S2*2,S2*2); { const uv=cg.attributes.uv; for(let i=0;i<uv.count;i++) uv.setXY(i,uv.getX(i)*40,uv.getY(i)*40); } const ceil=mesh(cg,RM(T2.tiles('#e4e8ea','#d8dee2','#9aa6ae',2),{side:THREE.DoubleSide}),0,H,0,false); ceil.rotation.x=Math.PI/2; deco.add(ceil); for(let i=-3;i<=3;i++){ const lamp=new THREE.Mesh(new THREE.BoxGeometry(6,0.2,0.6),new THREE.MeshBasicMaterial({color:'#fffbe8'})); lamp.position.set(i*12,H-0.2,0); deco.add(lamp); } }
    else { for(let x=-50;x<=50;x+=14) for(let z=-50;z<=50;z+=14){ if(Math.abs(x)<26&&Math.abs(z)<20) continue; deco.add(mesh(boxG(1.6,H,1.6,0.5),wm,x,H/2,z)); }
      for(let i=0;i<6;i++){ const ar=new THREE.Mesh(new THREE.TorusGeometry(5,0.6,8,20,Math.PI),toon('#f4f4ee')); ar.position.set(-40+i*16,9,-35); deco.add(ar); }
      const w2=new THREE.Mesh(new THREE.PlaneGeometry(240,240),waterMat('#1f8c8c','#7fe9dc',false)); w2.rotation.x=-Math.PI/2; w2.position.y=0.1; w2.scale.set(1,1,1); deco.add(w2); ground.visible=false; T.extraWater=w2; } }
  else if(wid==='freibad'){ for(let a=0;a<Math.PI*2;a+=0.12){ const r=52; const tr=new THREE.Group(); mTree(tr,0,0,1); tr.scale.setScalar(4+R()*1.5); tr.position.set(Math.cos(a)*r*(1+R()*0.15),0,Math.sin(a)*r*(1+R()*0.15)); deco.add(tr); }
    for(let a=0;a<Math.PI*2;a+=0.04){ const hb=mesh(boxG(2.6,2,1.2,0.5),mats().leafD,Math.cos(a)*44,1,Math.sin(a)*44); hb.rotation.y=-a; deco.add(hb); } }
  else { // Strand / Alien
    const sea=new THREE.Mesh(new THREE.PlaneGeometry(400,200,40,20),waterMat(theme.w1,theme.w2,theme.neon)); sea.rotation.x=-Math.PI/2; sea.position.set(0,0.12,-130); deco.add(sea); T.extraWater=sea;
    for(let i=0;i<22;i++){ const a=R()*Math.PI*2, r=40+R()*25; const x=Math.cos(a)*r, z=Math.sin(a)*r; if(z<-30) continue; { const p=new THREE.Group(); mTree(p,0,0,1,wid==='strand'?'palme':'pilz'); p.scale.setScalar(wid==='strand'?4.5+R()*2:4+R()*4); p.rotation.y=R()*6; p.position.set(x,0,z); deco.add(p); } }
    if(wid==='alien'){ for(let i=0;i<14;i++){ const a=R()*Math.PI*2, r=30+R()*30; const cr=new THREE.Mesh(new THREE.OctahedronGeometry(1+R()*1.5,0),new THREE.MeshBasicMaterial({color:R()<0.5?'#59ffe9':'#ff3fd8'})); cr.scale.y=2.2; cr.material=RM(R()<0.5?'#59ffe9':'#ff3fd8',{emissive:R()<0.5?'#1aa89a':'#a8108a'}); cr.position.set(Math.cos(a)*r,1.5,Math.sin(a)*r); if(cr.position.z>-30) deco.add(cr); } } }
  // Hügel für Fernglas-Opa
  const hill=mesh(new THREE.SphereGeometry(9,10,5,0,Math.PI*2,0,Math.PI/2),toon(theme.ground==='sand'?'#d7ba7a':theme.ground==='alien'?'#6a4a8a':theme.indoor?'#b7c9d0':'#5c9a3a'),26,-4,26); hill.scale.y=0.6; sc.add(hill);
  decorate(sc,deco,theme,wid,PW,PD);
  return {theme,water,PW,PD,hill:new THREE.Vector3(26,1.8,26)}; }

function tower(i,auto){ const g=new THREE.Group(); const red=RM(T2.planks('#d8302f')), white=RM(T2.metal('#e8ecef')), wood=RM(T2.planks('#c99359'));
  for(const [x,z] of [[-1,-1],[1,-1],[-1,1],[1,1]]) g.add(mesh(new THREE.CylinderGeometry(0.12,0.14,6,8),white,x*1.1,3,z*1.1));
  g.add(mesh(boxG(3,0.3,3,1),wood,0,6,0)); g.add(mesh(boxG(3,1,0.1,1),red,0,6.6,-1.45)); g.add(mesh(boxG(0.1,1,3,1),red,-1.45,6.6,0)); g.add(mesh(boxG(0.1,1,3,1),red,1.45,6.6,0)); const tsg=signMesh('RETTUNG',2.4,'#ffffff','#d8302f'); tsg.position.set(0,6.6,-1.52); tsg.rotation.y=Math.PI; g.add(tsg); for(let k=0;k<12;k++) g.add(mesh(boxG(0.7,0.06,0.12,4),wood,0,0.4+k*0.48,1.25));
  const roof=mesh(new THREE.ConeGeometry(2.6,1.6,4),red,0,9.5,0); roof.rotation.y=Math.PI/4; roof.userData.top=true; g.add(roof); for(const [x,z] of [[-1,-1],[1,-1],[-1,1],[1,1]]){ const po=mesh(new THREE.CylinderGeometry(0.06,0.06,2.6,6),white,x*1.3,7.9,z*1.3); po.userData.top=true; g.add(po); }
  const ring=mesh(new THREE.TorusGeometry(0.45,0.15,8,16),toon('#ff6b2b'),1.5,4.5,0); ring.rotation.y=Math.PI/2; g.add(ring);
  const turret=new THREE.Group(); turret.add(mesh(new THREE.CylinderGeometry(0.35,0.4,0.5,10),toon('#2f6fc0'),0,0,0)); const barrel=mesh(new THREE.CylinderGeometry(0.14,0.18,1.4,10),toon('#9aa4ad'),0,0.15,0.7); barrel.rotation.x=Math.PI/2; turret.add(barrel); turret.position.set(1.1,6.5,1.1); turret.visible=auto>0; g.add(turret); g.userData.turret=turret;
  const num=sprite(String(i+1),'#ffd23f',2); num.position.set(0,11.2,0); num.userData.top=true; g.add(num);
  return outline(g,1.04); }
const spCache={};
function sprite(text,col='#fff',scale=1.6,bg){ const c=document.createElement('canvas'); c.width=256; c.height=96; const x=c.getContext('2d'); x.font='bold 54px "Nunito",sans-serif'; x.textAlign='center'; x.textBaseline='middle'; if(bg){ x.fillStyle=bg; x.fillRect(0,0,256,96); } x.lineWidth=10; x.strokeStyle='rgba(20,20,30,0.9)'; x.strokeText(text,128,50); x.fillStyle=col; x.fillText(text,128,50);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthTest:false})); s.scale.set(scale*2.67,scale,1); s.renderOrder=10; return s; }

// ---------- Gegner ----------
function makeEnemy(type,lvl){ if(!TD_ENEMIES[type]) type='spanner'; const D=TD_ENEMIES[type]; let g;
  if(type==='spanner'){ g=human({spec:SPANNER_SPEC(false)}); }
  else if(type==='busch'){ g=new THREE.Group(); const leaf=toon('#3f8a2a'), leaf2=toon('#4fa034'); for(let i=0;i<7;i++){ const b=mesh(new THREE.IcosahedronGeometry(0.7+R()*0.3,1),i%2?leaf:leaf2,(R()-0.5)*1.0,0.9+R()*1.0,(R()-0.5)*0.8); g.add(b); } for(const k of [-1,1]) g.add(mesh(capsule(0.1,0.4),toon('#3a3a40'),k*0.2,0.3,0)); const eyes=new THREE.Group(); for(const k of [-1,1]){ const e=mesh(new THREE.SphereGeometry(0.1,8,6),toon('#ffffff'),k*0.15,1.6,0.75); e.userData.noOutline=true; eyes.add(e); } g.add(eyes); const bi=new THREE.Group(); for(const k of [-1,1]) bi.add(mesh(new THREE.CylinderGeometry(0.07,0.08,0.3,8),toon('#222'),k*0.1,0,0)); bi.rotation.x=Math.PI/2; bi.position.set(0,1.6,0.9); g.add(bi); g.userData.bino=bi; }
  else if(type==='drohne'){ g=new THREE.Group(); g.add(mesh(new THREE.BoxGeometry(0.9,0.3,0.9),toon('#2a2a30'),0,0,0)); const rot=[]; for(const [x,z] of [[-1,-1],[1,-1],[-1,1],[1,1]]){ g.add(mesh(new THREE.BoxGeometry(0.9,0.08,0.1),toon('#555'),x*0.45,0.05,z*0.45)); const r=mesh(new THREE.CylinderGeometry(0.4,0.4,0.03,12),new THREE.MeshBasicMaterial({color:'#aab',transparent:true,opacity:0.5}),x*0.75,0.15,z*0.75); r.userData.noOutline=true; g.add(r); rot.push(r); } const cam=mesh(new THREE.SphereGeometry(0.18,10,8),toon('#111'),0,-0.25,0.3); g.add(cam); const led=new THREE.Mesh(new THREE.SphereGeometry(0.07,8,6),new THREE.MeshBasicMaterial({color:'#f33'})); led.position.set(0,-0.25,0.47); g.add(led); g.userData.rotors=rot; g.userData.led=led; if(T&&(T.wid==='alien'||T.wid==='liminal')){ const u=mProp('ufo'); u.scale.setScalar(1.6); u.position.y=0.15; g.add(u); g.children[0].visible=false; const al=makeChar({skin:'#7fe28a',eyes:3,antenna:true,hairStyle:'none',mouth:'grin',glow:'#59ffe9',shirt:'#c03bff'}); al.scale.setScalar(0.28); al.position.y=0.1; g.add(al); } }
  else if(type==='schnorchel'){ g=new THREE.Group(); const head=mesh(new THREE.SphereGeometry(0.35,14,10),toon('#e9c4a0'),0,0.1,0); g.add(head); g.add(mesh(new THREE.BoxGeometry(0.5,0.22,0.15),toon('#2fd1c5'),0,0.2,0.3)); const sn=mesh(new THREE.CylinderGeometry(0.05,0.05,0.9,8),toon('#ffd23f'),0.25,0.55,0); g.add(sn); g.add(mesh(new THREE.SphereGeometry(0.37,14,8,0,Math.PI*2,0,Math.PI*0.45),toon('#222'),0,0.15,0)); }
  else if(type==='opa'){ g=human({spec:{old:true,hairStyle:'bald',hair:'#e8e8e8',skin:'#eec3a4',coat:'#6b7a5a',hat:'fedora',hatCol:'#8a8a7a',bino:true,fat:true,mustache:'#e8e8e8',longPants:'#5a5a4a',mouth:'grin',cyborg:T&&T.wid==='alien'}}); g.scale.setScalar(1.05); }
  else if(type==='heli'){ g=new THREE.Group(); g.add(mesh(new THREE.SphereGeometry(1.6,18,14),toon('#ffd23f'),0,0,0)); g.children[0].scale.set(1,0.85,1.5); const tail=mesh(new THREE.CylinderGeometry(0.25,0.4,4,10),toon('#ffd23f'),0,0.3,-3); tail.rotation.x=Math.PI/2; g.add(tail); const fin=mesh(new THREE.BoxGeometry(0.1,1.2,0.8),toon('#d8302f'),0,0.9,-4.8); g.add(fin);
    const gl=new THREE.Mesh(new THREE.SphereGeometry(1.1,16,10,0,Math.PI*2,0,Math.PI/2),new THREE.MeshLambertMaterial({color:'#7fd3ff',flatShading:true,transparent:true,opacity:0.75})); gl.position.set(0,0.3,1.2); gl.rotation.x=Math.PI/2.4; g.add(gl);
    const rotor=new THREE.Group(); for(let i=0;i<2;i++){ const b=mesh(new THREE.BoxGeometry(7,0.08,0.4),toon('#333'),0,0,0); b.rotation.y=i*Math.PI/2; rotor.add(b); } rotor.position.y=1.6; g.add(rotor); g.userData.rotor=rotor;
    for(const k of [-1,1]) g.add(mesh(new THREE.BoxGeometry(0.12,0.12,3),toon('#333'),k*1.0,-1.5,0));
    const cam=human({spec:SPANNER_SPEC(true),pose:'stand'}); cam.scale.setScalar(0.7); cam.position.set(1.4,-0.9,0.5); cam.rotation.y=Math.PI/2; g.add(cam); const lens=mesh(new THREE.CylinderGeometry(0.2,0.25,0.6,10),toon('#111'),1.9,0.3,0.5); lens.rotation.z=Math.PI/2; g.add(lens); g.userData.lens=lens; g.scale.setScalar(1.3); }
  outline(g, type==='heli'?1.03:1.08);
  const hpMul=1+(lvl-1)*0.12;
  return { type, D, g, hp:D.hp*hpMul, max:D.hp*hpMul, speed:D.speed*(0.9+R()*0.2), state:'approach', t:0, slow:0, stun:0, vel:new THREE.Vector3(), r:type==='heli'?3.2:type==='drohne'?0.9:type==='schnorchel'?0.6:type==='busch'?1.1:0.8 }; }

const SUNS={ hallenbad:['influ','normalo','daemonin','touri','oma','muckis','nixe','protz'], freibad:['daemonin','normalo','influ','surfer','nixe','touri','wolkenfee','zombie'], strand:['nixe','surfer','daemonin','touri','influ','fischkopp','normalo','protz'], alien:['alien','daemonin','tentakel','wolkenfee','influ','cyborg','teufel','nixe'], liminal:['wolkenfee','daemonin','zombie','influ','teufel','normalo','nixe','zauberer'] };
const FEMS=['daemonin','influ','nixe','oma','wolkenfee'];
// ---------- Deko: Hallenbad-Details & Weltkram ----------
function decorate(sc,deco,theme,wid,PW,PD){ const B=(type,L,x,z,ry=0,s=1.8)=>{ const g=mBuilding(type,L,2,2,wid); g.scale.setScalar(s); g.rotation.y=ry; g.position.set(x,0,z); g.traverse(m=>{ if(m.isMesh){ m.castShadow=true; m.receiveShadow=true; } }); deco.add(g); return g; };
  // Sprungbrett am Beckenende
  const db=new THREE.Group(); const cm=RM(T2.concrete('#b9b4aa')); db.add(mesh(boxG(1.6,1.2,1.4,1),cm,0,0.6,0)); const bd=mesh(boxG(3.2,0.12,0.7,2),RM(T2.stripes('#ffffff','#2f6fc0',16,4)),-1.4,1.25,0); db.add(bd); for(const k of [-0.6,0.6]) db.add(mesh(new THREE.CylinderGeometry(0.05,0.05,1.2,5),RM(T2.metal('#cfd6dc')),0.7,1.8,k)); db.position.set(PW/2+1.6,0,PD/4); deco.add(db);
  if(theme.indoor&&!theme.liminal){ const S2=60, H=12;
    const sg=signMesh('STÄDT. HALLENBAD „GLÜCK AUF“',26,'#1f4f8f','#ffffff'); sg.position.set(0,9.6,-S2+0.62); deco.add(sg);
    const s2=signMesh('KEINE ARSCHBOMBEN!',10,'#d8302f','#ffffff'); s2.position.set(-S2+0.62,6,10); s2.rotation.y=Math.PI/2; deco.add(s2); const s3=signMesh('BADEMEISTER HAT IMMER RECHT',12,'#ffd23f','#1a1a22'); s3.position.set(S2-0.62,6,-8); s3.rotation.y=-Math.PI/2; deco.add(s3);
    // Lampen mit Lichtkegeln
    const coneM=new THREE.MeshBasicMaterial({color:'#fff6c8',transparent:true,opacity:0.07,depthWrite:false,side:THREE.DoubleSide,fog:false}); for(let i=-3;i<=3;i++){ for(const z of [-14,14]){ const lp=mesh(new THREE.CylinderGeometry(0.5,0.9,0.5,6),RM('#fff6c0',{emissive:'#d8c060'}),i*12,H-0.5,z,false); deco.add(lp); const cone=new THREE.Mesh(new THREE.ConeGeometry(4.5,H-0.8,8,1,true),coneM); cone.position.set(i*12,(H-0.8)/2,z); deco.add(cone); } }
    const pl=new THREE.PointLight('#fff0c0',30,40,1.6); pl.position.set(0,H-1.5,0); sc.add(pl);
    // Umkleiden-Reihe, Duschen, Kiosk, Pflanzen
    for(let i=0;i<3;i++) B('umkleide',[1,2,3][i],-14+i*5.5,-27,0,2.0);
    B('dusche',2,-24,-12,Math.PI/2,2.0); B('dusche',2,-24,-8,Math.PI/2,2.0); B('kiosk',2,22,-26,0,1.9); B('kasse',2,4,27,Math.PI,2.0);
    for(const [x,z] of [[-28,-24],[28,-24],[-28,22],[28,22],[-16,26],[16,-28]]) B('pflanze',2,x,z,R()*6,2.6);
    for(let i=0;i<4;i++){ const rg=mesh(new THREE.TorusGeometry(0.6,0.2,5,10),RM(T2.stripes('#ffffff','#ff6b2b',16,4)),-S2+0.7,4.5,-30+i*20); rg.rotation.y=Math.PI/2; deco.add(rg); }
    const clk=mesh(new THREE.CylinderGeometry(1.2,1.2,0.15,10),RM('#f4f4f4'),18,9,-S2+0.65); clk.rotation.x=Math.PI/2; deco.add(clk); }
  else if(theme.liminal){ const coneM=new THREE.MeshBasicMaterial({color:'#bff8ff',transparent:true,opacity:0.08,depthWrite:false,side:THREE.DoubleSide,fog:false});
    for(let i=0;i<6;i++){ const tx=['EBENE ∞','AUSGANG?','BITTE NICHT AUFWACHEN','POOL 7 / 7','SIE SIND HIER','RUHE BEWAHREN'][i]; const n=signMesh(tx,7,'#120a2a','#ff3fd8',{glow:1,neon:'#59ffe9'}); n.position.set(-40+i*16,10+Math.sin(i)*2,-30+(i%2)*60); n.rotation.y=i%2?Math.PI:0; deco.add(n); }
    for(let i=0;i<8;i++){ const pg=mesh(new THREE.BoxGeometry(5,0.1,5),RM('#7fe9dc',{emissive:'#2a8a80'}),-35+i*10,0.12,(i%2?1:-1)*24,false); deco.add(pg); const c=new THREE.Mesh(new THREE.ConeGeometry(2.5,10,6,1,true),coneM); c.position.set(-35+i*10,5,(i%2?1:-1)*24); deco.add(c); }
    for(let i=0;i<3;i++){ const isl=mProp('insel',1); isl.scale.setScalar(4); isl.position.set(-30+i*30,22+i*3,-45); deco.add(isl); }
    B('rutsche',3,28,8,-Math.PI/2,2.2); B('sauna',3,-30,6,Math.PI/2,2.0); }
  else { // draußen
    B('kiosk',wid==='alien'?3:2,22,-24,0,1.9); B('dusche',wid==='alien'?3:1,-22,-14,Math.PI/2,2.0); B('eis',2,-14,24,Math.PI,2.0); B('bar',wid==='strand'||wid==='alien'?3:1,24,20,Math.PI,1.9); B('umkleide',2,-24,22,Math.PI,2.0);
    if(wid==='freibad') B('rutsche',2,-27,-4,Math.PI/2,2.2);
    if(wid==='alien'){ for(let i=0;i<3;i++){ const isl=mProp('insel',1); isl.scale.setScalar(5); isl.position.set(-60+i*55,30+i*6,-80-i*10); deco.add(isl); } for(let i=0;i<4;i++){ const n=signMesh(['GLORBAX-BAD','KEIN ANALSONDEN-SERVICE','3 WELTRAUM-TALER','PLANSCHEN ERLAUBT'][i],8,'#120a2a','#59ffe9',{glow:1,neon:'#ff3fd8'}); n.position.set(-30+i*20,9,-34); deco.add(n); } }
  }
}
// ---------- Runde starten ----------
export function startTD(o){ const wid=S.world; const widx=WORLDS.findIndex(w=>w.id===wid);
  const root=document.createElement('div'); root.id='td'; root.innerHTML=`<canvas id="td-gl"></canvas><canvas id="td-hud"></canvas><div id="td-fade"></div>
   <div id="td-ui">
    <button class="tdb" id="td-pause" aria-label="Pause">❚❚</button>
    <div id="td-towers"></div>
    <div id="td-weapons"></div>
    <button class="tdb big" id="td-fire">FEUER</button>
    <button class="tdb" id="td-mega">${WIC.megafon}</button>
   </div>
   <div id="td-menu" class="hidden"></div>`;
  document.body.appendChild(root);
  const gl=root.querySelector('#td-gl'), hud=root.querySelector('#td-hud'); const hc=hud.getContext('2d');
  const renderer=new THREE.WebGLRenderer({canvas:gl,antialias:false,powerPreference:'high-performance'}); renderer.setPixelRatio(Math.min(1,(window.devicePixelRatio||1)/2)); renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.BasicShadowMap; renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.05;
  const sc=new THREE.Scene(); const cam=new THREE.PerspectiveCamera(70,1,0.1,800); cam.rotation.order='YXZ'; const stereo=new THREE.StereoCamera();
  T={ root,renderer,sc,cam,stereo,hud,hc,wid,widx, enemies:[], shots:[], fx:[], sprites:[], wave:0, waveLeft:0, spawnQ:[], spawnT:0, calm:100, kills:0, xp:0, money:0, combo:1, shiny:0, t:0, towerIdx:0, yaw:0, pitch:-0.28, fireHeld:false, fireT:0, weapon:'pistole', megaT:0, over:false, paused:false, waveBreak:3, msg:null, msgT:0, hitT:0, fade:0, onExit:o.onExit, autoT:[], lvl:S.level, extraWater:null, last:performance.now(), ptr:new Map(), tilt:null, pad:null };
  const W=buildWorld(sc,wid); T.W=W;
  // Sonnenbader
  T.sun=[]; const cols=['#ff6b6b','#4fd1c5','#ffd23f','#9b7bff','#ff9ad5','#2f6fc0','#ff8a00','#14b88a']; const custom=customFor(); const ckeys=custom?['liege1','liege2','liege3','liege4','becken','sauna','vip'].filter(k=>custom[k]):[];
  let ci=0; for(let i=0;i<8;i++){ const side=i<4?-1:1; const x=-7.5+(i%4)*5, z=side*(W.PD/2+3.2); const l=lounger(cols[i]); l.position.set(x,0,z); l.rotation.y=side<0?0:Math.PI; sc.add(l); const g0=GUESTS[[0,1,3,5,7,9,4,6][i]];
    const fem=i%2===0; let fig; const ck=ckeys[ci]; if(ck&&i%2===0){ ci++; fig=billboard(custom[ck]); fig.position.set(x,0.5,z); sc.add(fig); }
    else { const ids=SUNS[wid]||SUNS.hallenbad; const gid=ids[i%ids.length]; const gd=GUESTS.find(q=>q.id===gid)||g0; const femG=FEMS.includes(gid)||((gid==='normalo'||gid==='alien')&&fem); fig=makeChar(guestSpec({...gd},femG,S.opts.fkk)); rpose(fig,'lie',i%3===0?4:0); fig.position.set(0,0.56,0.95); l.add(fig); }
    const sp=sparkles(); sp.position.set(x,0.9,z); sp.visible=false; sc.add(sp);
    T.sun.push({x,z,fig,sp,shine:0,pos:new THREE.Vector3(x,0.7,z),custom:!!(ck&&i%2===0)}); }
  // Sonnenschirme
  for(let i=0;i<4;i++){ const u=new THREE.Group(); u.add(mesh(new THREE.CylinderGeometry(0.05,0.05,3,6),toon('#eee'),0,1.5,0)); const top=mesh(new THREE.ConeGeometry(1.8,0.7,10,1,true),toon(i%2?'#d8302f':'#2f6fc0',{side:THREE.DoubleSide}),0,3.1,0); u.add(top); u.position.set(-5+i*3.3*(i%2?1:1),0,(i%2?1:-1)*(W.PD/2+5.2)); sc.add(u); }
  // Türme
  const nT=clamp(4+Math.min(2,count('turm')),4,6); T.towers=[]; for(let i=0;i<nT;i++){ const a=i/nT*Math.PI*2+Math.PI/nT; const r=19; const tw=tower(i,S.td.auto[i]); tw.position.set(Math.cos(a)*r,0,Math.sin(a)*r*0.8); tw.rotation.y=-a+Math.PI/2; sc.add(tw); T.towers.push(tw); }
  // Zaun
  const fm=toon(W.theme.indoor?'#9aa4ad':'#f4f4f4'); for(let a=0;a<Math.PI*2;a+=Math.PI/40){ if(Math.abs(Math.sin(a*2.5))<0.18) continue; sc.add(mesh(new THREE.BoxGeometry(0.15,1.2,1.6),fm,Math.cos(a)*34,0.6,Math.sin(a)*30)); }
  // Projektil-Geometrie
  T.geoShot=new THREE.SphereGeometry(0.16,8,6); T.matWater=new THREE.MeshBasicMaterial({color:'#bff3ff',transparent:true,opacity:0.85}); T.matOil=new THREE.MeshBasicMaterial({color:'#ffb020'});
  T.geoDrop=new THREE.SphereGeometry(0.1,6,4);
  // Startwerte
  T.weapons=Object.keys(TD_WEAPONS).filter(k=>S.td.w[k]>0); teleport(0,true);
  setupTDInput(); resizeTD(); window.addEventListener('resize',resizeTD); buildUI(); ambience(wid);
  showShop(); requestAnimationFrame(loop); return T; }
function billboard(it){ const g=new THREE.Group(); const el=it.el; let tex; if(it.video){ tex=new THREE.VideoTexture(el); } else { tex=new THREE.Texture(el); if(el.complete) tex.needsUpdate=true; else el.onload=()=>tex.needsUpdate=true; } tex.colorSpace=THREE.SRGBColorSpace;
  const vw=el.videoWidth||el.naturalWidth||3, vh=el.videoHeight||el.naturalHeight||4; const cr=it.crop||{z:1,ox:0,oy:0}; const asp=vw/vh; let rw=1,rh=1; if(asp>0.75){ rw=0.75/asp; } else rh=asp/0.75; rw/=cr.z; rh/=cr.z; tex.repeat.set(rw,rh); tex.offset.set(clamp((1-rw)/2+cr.ox*0.5,0,1-rw),clamp((1-rh)/2-cr.oy*0.5,0,1-rh));
  const frame=mesh(new THREE.BoxGeometry(1.75,2.3,0.06),toon('#ffffff'),0,1.15,-0.02); g.add(frame); const pl=new THREE.Mesh(new THREE.PlaneGeometry(1.6,2.13),new THREE.MeshBasicMaterial({map:tex})); pl.position.set(0,1.15,0.02); g.add(pl); g.userData.bb=true; g.userData.pl=pl; return g; }
function sparkles(){ const g=new THREE.BufferGeometry(); const p=[]; for(let i=0;i<24;i++) p.push((R()-0.5)*1.6,R()*1.2,(R()-0.5)*2.2); g.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); const m=new THREE.PointsMaterial({color:'#fff2b0',size:0.22,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}); return new THREE.Points(g,m); }
function resizeTD(){ if(!T) return; const w=window.innerWidth, h=window.innerHeight; T.w=w; T.h=h; T.renderer.setSize(w,h,false); T.hud.width=Math.round(w*Math.min(2,devicePixelRatio||1)); T.hud.height=Math.round(h*Math.min(2,devicePixelRatio||1)); T.cam.aspect=w/h; T.cam.updateProjectionMatrix(); }
function sbs(){ return S.opts.sbs|0; }
function teleport(i,instant){ T.towerIdx=(i+T.towers.length)%T.towers.length; const tw=T.towers[T.towerIdx]; T.towers.forEach((t2,k)=>t2.traverse(o=>{ if(o.userData.top||(o.userData.isOutline&&o.parent&&o.parent.userData.top)) o.visible=k!==T.towerIdx; })); const p=tw.position; const pl=Math.hypot(p.x,p.z)||1; T.camPos=new THREE.Vector3(p.x-p.x/pl*1.25,8.3,p.z-p.z/pl*1.25); T.yaw=Math.atan2(-(0-p.x),-(0-p.z)); T.yaw=Math.atan2(p.x,p.z); T.pitch=-0.32; if(!instant){ T.fade=1; sfx('plop'); } updateTowerUI(); }

// ---------- UI ----------
function buildUI(){ const r=T.root; r.querySelector('#td-pause').onclick=()=>pauseMenu(true); r.querySelector('#td-mega').onclick=()=>megafon();
  const fire=r.querySelector('#td-fire'); fire.addEventListener('pointerdown',e=>{ e.stopPropagation(); T.fireHeld=true; fire.setPointerCapture(e.pointerId); }); const fu=()=>{ T.fireHeld=false; hose(false); }; fire.addEventListener('pointerup',fu); fire.addEventListener('pointercancel',fu);
  const wp=r.querySelector('#td-weapons'); wp.innerHTML=''; for(const k of Object.keys(TD_WEAPONS)){ if(k==='megafon') continue; const b=document.createElement('button'); b.className='tdb wpn'; b.dataset.w=k; b.innerHTML=`${WIC[k]}<small>${({pistole:'Pistole',schlauch:'Schlauch',oel:'Sonnenöl'})[k]}</small>`; b.onclick=e=>{ e.stopPropagation(); if(S.td.w[k]>0){ T.weapon=k; sfx('click'); updateWeaponUI(); } else flash('Erst im Turm-Shop freischalten!'); }; wp.appendChild(b); }
  updateWeaponUI(); updateTowerUI(); applySbsUI(); }
function applySbsUI(){ T.root.classList.toggle('sbs',sbs()>0); }
function updateWeaponUI(){ T.root.querySelectorAll('.wpn').forEach(b=>{ b.classList.toggle('on',b.dataset.w===T.weapon); b.classList.toggle('locked',!(S.td.w[b.dataset.w]>0)); }); T.root.querySelector('#td-mega').classList.toggle('locked',!(S.td.w.megafon>0)); }
function updateTowerUI(){ const el=T.root.querySelector('#td-towers'); if(!el) return; el.innerHTML=''; const prev=document.createElement('button'); prev.className='tdb'; prev.textContent='◀'; prev.onclick=e=>{ e.stopPropagation(); teleport(T.towerIdx-1); }; el.appendChild(prev);
  T.towers.forEach((tw,i)=>{ const b=document.createElement('button'); b.className='tdb tw'+(i===T.towerIdx?' on':''); b.textContent=i+1; b.onclick=e=>{ e.stopPropagation(); teleport(i); }; el.appendChild(b); }); const nx=document.createElement('button'); nx.className='tdb'; nx.textContent='▶'; nx.onclick=e=>{ e.stopPropagation(); teleport(T.towerIdx+1); }; el.appendChild(nx); }
function flash(m,dur=2){ T.msg=m; T.msgT=dur; }
function menu(html){ const m=T.root.querySelector('#td-menu'); m.innerHTML=html; m.classList.remove('hidden'); T.paused=true; return m; }
function closeMenu(){ T.root.querySelector('#td-menu').classList.add('hidden'); T.paused=false; T.last=performance.now(); }
function fmt(n){ return Math.round(n).toLocaleString('de-DE'); }
function showShop(){ const rows=Object.entries(TD_WEAPONS).map(([k,D])=>{ const L=S.td.w[k]|0; const next=L===0?D.unlock:D.upc[L]; const max=L>=4; return `<div class="shoprow"><div class="si">${WIC[k]}</div><div class="sn"><b>${D.name}</b><small>${L?('Stufe '+L+'/4'):'gesperrt'}</small></div><button class="sbtn" data-w="${k}" ${max?'disabled':''}>${max?'MAX':(L?'Ausbauen':'Freischalten')+'<br><b>'+fmt(next)+'</b>'}</button></div>`; }).join('');
  const autos=T.towers.map((tw,i)=>{ const L=S.td.auto[i]|0; const cost=[800,2500,7000][L]; return `<button class="sbtn sm" data-a="${i}" ${L>=3?'disabled':''}>Turm ${i+1}<br>${L?'Werfer St.'+L:'kein Werfer'}<br><b>${L>=3?'MAX':fmt(cost)}</b></button>`; }).join('');
  const modes=['Aus','Sanft','Mittel','Stark'].map((n,i)=>`<button class="sbtn sm mode ${sbs()===i?'on':''}" data-m="${i}">${n}</button>`).join('');
  const m=menu(`<div class="tdpanel"><h2>Turm-Abwehr · ${WORLDS[T.widx].name}</h2><p class="kasse">Kohle: <b>${fmt(S.money)}</b> · Level ${S.level} · ${T.towers.length} Rettungstürme</p>
   <div class="cols"><div><h3>Waffen</h3>${rows}</div><div><h3>Auto-Wasserwerfer</h3><div class="autos">${autos}</div><h3>3D-Modus (Rokid SBS)</h3><div class="modes">${modes}</div><p class="hint">Bei 3D: Brille auf <b>3D / Half-SBS</b> stellen. Steuerung blind übers Handy: <b>Wischen</b> = zielen, <b>Tippen/Halten</b> = feuern, <b>Doppeltipp</b> = nächster Turm, <b>2 Finger</b> = Waffe wechseln, <b>3 Finger</b> = Megafon, <b>2 Finger halten</b> = Pause.</p></div></div>
   <div class="row"><button class="bigbtn" id="td-go">▶ LOS GEHT'S!</button><button class="sbtn" id="td-back">Zurück zum Bad</button></div></div>`);
  m.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{ const k=b.dataset.w, D=TD_WEAPONS[k], L=S.td.w[k]|0; const cost=L===0?D.unlock:D.upc[L]; if(S.money<cost){ sfx('bad'); return; } S.money-=cost; S.td.w[k]=L+1; sfx('up'); save(); T.weapons=Object.keys(TD_WEAPONS).filter(k=>S.td.w[k]>0); updateWeaponUI(); showShop(); });
  m.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{ const i=+b.dataset.a, L=S.td.auto[i]|0, cost=[800,2500,7000][L]; if(S.money<cost){ sfx('bad'); return; } S.money-=cost; S.td.auto[i]=L+1; T.towers[i].userData.turret.visible=true; sfx('build'); save(); showShop(); });
  m.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{ S.opts.sbs=+b.dataset.m; save(); applySbsUI(); showShop(); });
  m.querySelector('#td-go').onclick=()=>{ closeMenu(); sfx('whistle'); nextWave(); };
  m.querySelector('#td-back').onclick=()=>exitTD(false); }
function pauseMenu(on){ if(!on){ closeMenu(); return; } hose(false); const m=menu(`<div class="tdpanel small"><h2>Pause</h2><p>Welle ${T.wave}/${TD_WAVES} · Spanner verjagt: ${T.kills}</p><div class="modes">${['Aus','Sanft','Mittel','Stark'].map((n,i)=>`<button class="sbtn sm mode ${sbs()===i?'on':''}" data-m="${i}">3D ${n}</button>`).join('')}</div><div class="row"><button class="bigbtn" id="p-go">Weiter</button><button class="sbtn" id="p-end">Runde beenden</button></div></div>`);
  m.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{ S.opts.sbs=+b.dataset.m; save(); applySbsUI(); pauseMenu(true); }); m.querySelector('#p-go').onclick=()=>closeMenu(); m.querySelector('#p-end').onclick=()=>finish(false); }

// ---------- Wellen ----------
function nextWave(){ T.wave++; const n=T.wave; const types=Object.keys(TD_ENEMIES).filter(k=>!TD_ENEMIES[k].boss&&TD_ENEMIES[k].from<=n); const cnt=4+n*2+T.widx*2+Math.floor(S.level/4);
  T.spawnQ=[]; for(let i=0;i<cnt;i++) T.spawnQ.push(i<2?'spanner':pick(types)); if(n===TD_WAVES) T.spawnQ.push('heli'); if(n===4&&T.widx>0) T.spawnQ.push('opa');
  T.spawnT=1; T.waveLeft=T.spawnQ.length; flash(n===TD_WAVES?'LETZTE WELLE: PAPARAZZI-HELI!':'Welle '+n+' – Spanner im Anmarsch!',2.5); if(n===TD_WAVES) sfx('siren'); }
function spawn(type){ const e=makeEnemy(type,T.wave+T.widx*2); const a=R()*Math.PI*2; if(type==='schnorchel'){ e.g.position.set((R()-0.5)*T.W.PW*0.8,-0.05,(R()-0.5)*T.W.PD*0.6); e.state='swim'; }
  else if(type==='heli'){ e.g.position.set(Math.cos(a)*60,18,Math.sin(a)*60); e.ang=a; sfx('heli'); }
  else if(type==='opa'){ e.g.position.set(T.W.hill.x+12,0,T.W.hill.z+12); }
  else { const r=46; e.g.position.set(Math.cos(a)*r,type==='drohne'?8+R()*2:0,Math.sin(a)*r*0.85); }
  e.target=pick(T.sun); T.sc.add(e.g); T.enemies.push(e); }
function enemyTick(e,dt){ const p=e.g.position; e.t+=dt; const D=e.D; let sp=e.speed*(e.slow>0?0.45:1); e.slow-=dt; e.stun-=dt;
  if(e.state==='fly'){ p.addScaledVector(e.vel,dt); e.vel.y-=18*dt; e.g.rotation.x+=dt*8; e.g.rotation.z+=dt*5; if(e.t>1.6||p.y<-6){ e.dead=true; T.sc.remove(e.g); } return; }
  if(e.stun>0){ p.addScaledVector(e.vel,dt); e.vel.multiplyScalar(0.9); return; }
  const tgt=e.target.pos; let peekDist=D.sniper?0:e.type==='drohne'?3.5:e.type==='schnorchel'?0:6.5;
  if(e.type==='heli'){ e.ang+=dt*0.25; const r=26+Math.sin(e.t*0.3)*6; p.lerp(new THREE.Vector3(Math.cos(e.ang)*r,15+Math.sin(e.t)*1.5,Math.sin(e.ang)*r),dt*0.8); e.g.rotation.y=-e.ang; e.g.userData.rotor.rotation.y+=dt*25; if(e.t%3<dt*1.5){ e.flash=0.25; sfx('heli'); } e.state='peek'; if(e.flash>0) e.flash-=dt; e.g.userData.lens.material=e.flash>0?flashMat():toon('#111'); T.calm-=dt*2.2; return; }
  if(e.type==='schnorchel'){ const d=new THREE.Vector3(tgt.x-p.x,0,clamp(tgt.z,-T.W.PD/2+0.8,T.W.PD/2-0.8)-p.z); const dist=d.length(); if(dist>1.2){ d.normalize(); p.x+=d.x*sp*0.6*dt; p.z+=d.z*sp*0.6*dt; p.x=clamp(p.x,-T.W.PW/2+0.6,T.W.PW/2-0.6); p.z=clamp(p.z,-T.W.PD/2+0.6,T.W.PD/2-0.6); p.y=-0.25+Math.sin(e.t*3)*0.05; } else { e.state='peek'; p.y=THREE.MathUtils.lerp(p.y,0.25,dt*3); T.calm-=dt*1.4; } e.g.rotation.y=Math.atan2(tgt.x-p.x,tgt.z-p.z); return; }
  let goal=D.sniper?T.W.hill:tgt; const d=new THREE.Vector3(goal.x-p.x,0,goal.z-p.z); const dist=d.length();
  if(dist>peekDist+0.3){ d.normalize(); p.x+=d.x*sp*dt; p.z+=d.z*sp*dt; e.state='approach'; e.g.rotation.y=Math.atan2(d.x,d.z); const parts=e.g.userData.parts; if(parts){ const s=Math.sin(e.t*9)*0.6; parts.legL.rotation.x=s; parts.legR.rotation.x=-s; } if(e.type==='busch'){ e.g.position.y=Math.abs(Math.sin(e.t*8))*0.15; if(Math.sin(e.t*0.9)>0.7){ p.x-=d.x*sp*dt; p.z-=d.z*sp*dt; } } }
  else { e.state='peek'; const lk=new THREE.Vector3(tgt.x-p.x,0,tgt.z-p.z); e.g.rotation.y=Math.atan2(lk.x,lk.z); T.calm-=dt*(D.sniper?1.2:e.type==='drohne'?1.6:1.8)*(1+T.widx*0.1); if(e.g.userData.bino){ e.g.userData.bino.position.y=(e.type==='busch'?1.6:0.22)+Math.sin(e.t*6)*0.03; } }
  if(e.type==='drohne'){ p.y=8+Math.sin(e.t*2)*0.4; e.g.userData.rotors.forEach(r=>r.rotation.y+=dt*40); if(e.state==='peek') e.g.userData.led.material.color.set(Math.sin(e.t*12)>0?'#f33':'#300'); }
}
let fm=null; function flashMat(){ if(!fm) fm=new THREE.MeshBasicMaterial({color:'#ffffff'}); return fm; }
function hitEnemy(e,dmg,dir){ if(e.state==='fly'||e.dead) return; e.hp-=dmg; T.hitT=0.15; sfx('hit'); e.g.traverse(m=>{ if(m.isMesh&&m.material&&m.material.isMeshLambertMaterial&&!m.userData.isOutline){ if(!m.userData.oc) m.userData.oc=m.material; m.material=wetMat(); setTimeout(()=>{ if(m.userData.oc) m.material=m.userData.oc; },90); } });
  if(e.hp<=0){ e.state='fly'; e.t=0; const out=e.g.position.clone().setY(0).normalize(); e.vel.set(out.x*12+(dir?dir.x*6:0),12,out.z*12+(dir?dir.z*6:0)); if(e.type==='heli') e.vel.set(out.x*6,4,out.z*6);
    T.kills++; const xp=e.D.xp*T.combo, mon=e.D.money*(1+T.widx*0.5); T.xp+=xp; T.money+=mon; T.waveLeft--; sfx('kick'); setTimeout(()=>sfx('boing'),100); popText(e.g.position.clone().add(new THREE.Vector3(0,2.5,0)),pick(['RAUS!','Abflug!','Tschüss!','Hausverbot!','Platsch!']),'#ff6b6b'); popText(e.g.position.clone().add(new THREE.Vector3(0,1.6,0)),'+'+Math.round(xp)+' XP','#7dffb0',1.2);
    if(e.type==='heli'){ flash('PAPARAZZI-HELI ABGESCHOSSEN!',3); sfx('win'); } } }
let wm=null; function wetMat(){ if(!wm) wm=new THREE.MeshLambertMaterial({color:'#bff3ff',flatShading:true,emissive:'#3a8aa8'}); return wm; }
function popText(pos,text,col,scale=1.6){ const s=sprite(text,col,scale); s.position.copy(pos); T.sc.add(s); T.sprites.push({s,t:0,vy:1.6}); }

// ---------- Schießen ----------
function forward(){ const v=new THREE.Vector3(0,0,-1); v.applyEuler(new THREE.Euler(T.pitch,T.yaw,0,'YXZ')); return v; }
function shoot(){ const W=T.weapon, D=TD_WEAPONS[W], L=S.td.w[W]||1; const f=forward(); const origin=T.cam.position.clone().addScaledVector(f,0.8).add(new THREE.Vector3(0,-0.35,0));
  if(W==='schlauch'){ for(let i=0;i<2;i++){ const m=new THREE.Mesh(T.geoDrop,T.matWater); m.position.copy(origin); T.sc.add(m); const v=f.clone().multiplyScalar(30+R()*4).add(new THREE.Vector3((R()-0.5)*1.2,(R()-0.5)*1.2,(R()-0.5)*1.2)); T.shots.push({m,v,t:0,dmg:D.dmg[L-1],k:'w',life:1.1}); } hose(true); return; }
  const m=new THREE.Mesh(T.geoShot,W==='oel'?T.matOil:T.matWater); m.position.copy(origin); m.scale.setScalar(W==='oel'?1.6:1.3); T.sc.add(m);
  // Zielhilfe: nächstes Ziel im kleinen Kegel vor dem Fadenkreuz
  let tg=null, best=0.982; const cands=W==='oel'?T.sun.map(b=>({p:b.pos,o:b})):T.enemies.filter(e=>e.state!=='fly'&&!e.dead).map(e=>({p:e.g.position.clone().setY(e.g.position.y+(e.type==='drohne'||e.type==='heli'?0:e.type==='schnorchel'?0.2:1.1)),o:e}));
  for(const c of cands){ const d=c.p.clone().sub(origin); const dl=d.length(); if(dl>70) continue; const dot=d.normalize().dot(f); if(dot>best){ best=dot; tg=c.o; } }
  T.shots.push({m,v:f.clone().multiplyScalar(W==='oel'?34:42),t:0,dmg:D.dmg[L-1],k:W==='oel'?'o':'w',life:2.2,tg});
  // Wasserspur
  sfx(W==='oel'?'oil':'shot'); }
function megafon(){ if(!(S.td.w.megafon>0)){ flash('Megafon im Turm-Shop freischalten!'); return; } if(T.megaT>0) return; const L=S.td.w.megafon; T.megaT=TD_WEAPONS.megafon.rate[L-1]; sfx('mega'); const f=forward(); f.y=0; f.normalize();
  const ring=new THREE.Mesh(new THREE.TorusGeometry(1,0.12,6,32),new THREE.MeshBasicMaterial({color:'#fff6a0',transparent:true,opacity:0.8})); ring.position.copy(T.cam.position).add(new THREE.Vector3(0,-2,0)); ring.rotation.x=Math.PI/2; T.sc.add(ring); T.fx.push({k:'ring',m:ring,t:0});
  for(const e of T.enemies){ if(e.state==='fly') continue; const d=e.g.position.clone().sub(T.cam.position); d.y=0; const dist=d.length(); if(dist>32) continue; d.normalize(); if(d.dot(f)<0.55) continue; e.stun=1.2; e.vel.copy(d.multiplyScalar(14)); hitEnemy(e,TD_WEAPONS.megafon.dmg[L-1],null); }
  popText(T.cam.position.clone().addScaledVector(f,6),'RAUS AUS MEINEM BAD!','#fff6a0',1.4); }
function shotsTick(dt){ for(const s of T.shots){ s.t+=dt; s.v.y-=(s.k==='o'?2.5:3)*dt;
    if(s.tg){ const tp=s.tg.g?s.tg.g.position.clone().setY(s.tg.g.position.y+(s.tg.type==='drohne'||s.tg.type==='heli'?0:s.tg.type==='schnorchel'?0.2:1.1)):s.tg.pos; if(s.tg.dead||s.tg.state==='fly'){ s.tg=null; } else { const sp=s.v.length(); const want=tp.clone().sub(s.m.position).normalize().multiplyScalar(sp); s.v.lerp(want,Math.min(1,dt*7)); } } s.m.position.addScaledVector(s.v,dt); const p=s.m.position;
    if(s.k==='o'){ for(const b of T.sun){ if(p.distanceTo(b.pos)<1.3){ s.dead=true; oilHit(b); break; } } }
    if(!s.dead) for(const e of T.enemies){ if(e.state==='fly') continue; const c=e.g.position.clone(); c.y+=e.type==='drohne'||e.type==='heli'?0:e.type==='schnorchel'?0.2:1.1; if(p.distanceTo(c)<e.r+0.25){ s.dead=true; if(s.k==='o'){ e.slow=3; hitEnemy(e,s.dmg,s.v.clone().normalize()); popText(c.clone().setY(c.y+1.5),'Ausgerutscht!','#ffb020',1.1); } else hitEnemy(e,s.dmg,s.v.clone().normalize()); splashFx(p.clone()); break; } }
    if(p.y<0.05&&!s.dead){ s.dead=true; splashFx(p.clone().setY(0.05),true); } if(s.t>s.life) s.dead=true; if(s.dead) T.sc.remove(s.m); }
  T.shots=T.shots.filter(s=>!s.dead); }
function oilHit(b){ const first=b.shine<0.2; b.shine=1; b.sp.visible=true; if(first){ T.shiny++; } T.combo=Math.min(5,1+T.sun.filter(x=>x.shine>0.2).length*0.5); sfx('sparkle'); T.xp+=3*T.combo; popText(b.pos.clone().add(new THREE.Vector3(0,1.8,0)),'GLANZ! x'+T.combo.toFixed(1),'#ffd23f',1.3);
  if(!b.custom){ b.fig.traverse(m=>{ if(m.isMesh&&m.material&&m.material.isMeshLambertMaterial&&!m.userData.isOutline&&!m.userData.shineMat){ m.material=m.material.clone(); m.material.emissive=new THREE.Color('#ffb84a'); m.material.emissiveIntensity=0.5; m.userData.shineMat=true; } }); } }
function splashFx(p,small){ const g=new THREE.BufferGeometry(); const n=small?8:16; const pos=new Float32Array(n*3); const vel=[]; for(let i=0;i<n;i++){ pos[i*3]=p.x; pos[i*3+1]=p.y; pos[i*3+2]=p.z; vel.push(new THREE.Vector3((R()-0.5)*4,2+R()*4,(R()-0.5)*4)); } g.setAttribute('position',new THREE.BufferAttribute(pos,3)); const pts=new THREE.Points(g,new THREE.PointsMaterial({color:'#e6fbff',size:0.22,transparent:true})); T.sc.add(pts); T.fx.push({k:'splash',m:pts,vel,t:0}); }
function autoTick(dt){ T.towers.forEach((tw,i)=>{ const L=S.td.auto[i]|0; if(!L) return; T.autoT[i]=(T.autoT[i]||0)-dt; const tp=tw.position.clone().add(new THREE.Vector3(1.1,6.5,1.1)); let best=null,bd=32; for(const e of T.enemies){ if(e.state==='fly') continue; const d=e.g.position.distanceTo(tp); if(d<bd){ bd=d; best=e; } } if(!best) return; const tu=tw.userData.turret; const dir=best.g.position.clone().sub(tp); tu.rotation.y=Math.atan2(dir.x,dir.z)-tw.rotation.y;
    if(T.autoT[i]<=0){ T.autoT[i]=1.1-L*0.2; const m=new THREE.Mesh(T.geoShot,T.matWater); m.position.copy(tp); T.sc.add(m); const aim=best.g.position.clone().add(new THREE.Vector3(0,best.type==='drohne'?0:1,0)).sub(tp); const t=aim.length()/30; const v=aim.multiplyScalar(1/t); v.y+=7*t/2; T.shots.push({m,v,t:0,dmg:0.6+L*0.4,k:'w',life:2.5}); } }); }

// ---------- Eingabe ----------
function setupTDInput(){ const el=T.root; let taps=[], lastTap=0, holdTimer=null;
  el.addEventListener('pointerdown',e=>{ if(e.target.closest('button')||e.target.closest('#td-menu:not(.hidden)')) return; const p={x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,t:performance.now(),moved:0}; T.ptr.set(e.pointerId,p);
    if(T.ptr.size===2){ clearTimeout(holdTimer); holdTimer=setTimeout(()=>{ if(T.ptr.size>=2) { T.ptr.clear(); pauseMenu(true); } },1100); }
    if(sbs()>0&&T.ptr.size===1){ p.fireAfter=setTimeout(()=>{ if(p.moved<14) { T.fireHeld=true; p.firing=true; } },180); } });
  el.addEventListener('pointermove',e=>{ const p=T.ptr.get(e.pointerId); if(!p) return; const dx=e.clientX-p.x, dy=e.clientY-p.y; p.x=e.clientX; p.y=e.clientY; p.moved+=Math.abs(dx)+Math.abs(dy); const sens=0.0055*(sbs()>0?1.3:1); if(T.ptr.size===1||sbs()===0){ T.yaw-=dx*sens; T.pitch=clamp(T.pitch-dy*sens,-1.2,0.6); } });
  const up=e=>{ const p=T.ptr.get(e.pointerId); if(!p) return; const n=T.ptr.size; T.ptr.delete(e.pointerId); clearTimeout(p.fireAfter); clearTimeout(holdTimer); if(p.firing){ T.fireHeld=false; hose(false); }
    const quick=performance.now()-p.t<260&&p.moved<14; if(!quick) return; if(T.paused) return;
    if(n>=3){ megafon(); return; } if(n===2){ cycleWeapon(); return; }
    if(sbs()>0){ const now=performance.now(); if(now-lastTap<330){ teleport(T.towerIdx+1); lastTap=0; } else { lastTap=now; if(!p.firing) shoot(); } } };
  el.addEventListener('pointerup',up); el.addEventListener('pointercancel',up);
  T.onOri=e=>{ if(!S.opts.tilt||e.alpha==null) return; const a=e.alpha*Math.PI/180, b=e.beta*Math.PI/180; if(!T.tilt){ T.tilt={a,b,yaw:T.yaw,pitch:T.pitch}; return; } let da=a-T.tilt.a; if(da>Math.PI) da-=Math.PI*2; if(da<-Math.PI) da+=Math.PI*2; T.yaw+=da*0.9; T.pitch=clamp(T.pitch+(e.gamma!=null?0:0),-1.2,0.6); T.tilt.a=a; };
  window.addEventListener('deviceorientation',T.onOri);
  T.onKey=e=>{ if(e.key===' ') { T.fireHeld=e.type==='keydown'; if(!T.fireHeld) hose(false); } if(e.type==='keydown'){ if(e.key==='ArrowLeft') teleport(T.towerIdx-1); if(e.key==='ArrowRight') teleport(T.towerIdx+1); if(e.key==='q') cycleWeapon(); if(e.key==='e') megafon(); if(e.key==='Escape') pauseMenu(!T.paused); } };
  window.addEventListener('keydown',T.onKey); window.addEventListener('keyup',T.onKey); }
function cycleWeapon(){ const ws=Object.keys(TD_WEAPONS).filter(k=>k!=='megafon'&&S.td.w[k]>0); const i=ws.indexOf(T.weapon); T.weapon=ws[(i+1)%ws.length]; sfx('click'); flash(TD_WEAPONS[T.weapon].name,1.2); updateWeaponUI(); }
let padPrev=0; function padTick(dt){ let ax=null,b=0; if(window.AquaPad&&window.AquaPad.poll){ try{ const j=JSON.parse(window.AquaPad.poll()); if(j.on){ ax=j.a; b=j.b; } }catch(e){} } else if(navigator.getGamepads){ const gp=[...navigator.getGamepads()].find(g=>g); if(gp){ ax=[gp.axes[0]||0,gp.axes[1]||0,gp.axes[2]||0,gp.axes[3]||0,0,0,0,0,0,0,0,0]; b=gp.buttons.reduce((a,bt,i)=>a|(bt.pressed?1<<i:0),0); } }
  if(!ax) return; const dz=v=>Math.abs(v)<0.15?0:v; T.yaw-=(dz(ax[2])+dz(ax[0])*0.6)*dt*2.4; T.pitch=clamp(T.pitch-(dz(ax[3])+dz(ax[1])*0.6)*dt*1.8,-1.2,0.6);
  const pr=b&~padPrev; padPrev=b; const fire=(b&(1<<0))||(b&(1<<7))||(ax[7]>0.5)||(ax[5]>0.5); if(fire&&!T.padFire){ T.fireHeld=true; } if(!fire&&T.padFire){ T.fireHeld=false; hose(false); } T.padFire=!!fire;
  if(pr&(1<<4)) teleport(T.towerIdx-1); if(pr&(1<<5)) teleport(T.towerIdx+1); if(pr&(1<<2)) cycleWeapon(); if(pr&(1<<3)) megafon(); if(pr&(1<<9)) pauseMenu(!T.paused); }

// ---------- Ende ----------
function finish(won){ if(T.over) return; T.over=true; hose(false); const bonus=won?Math.round(150*(1+T.widx)*(1+S.level*0.1)):0; const xp=Math.round(T.xp+(won?100*(1+T.widx):T.wave*10)), money=Math.round(T.money+bonus);
  S.stats.tdRuns++; S.stats.tdBest=Math.max(S.stats.tdBest||0,won?TD_WAVES:T.wave-1); save(); sfx(won?'win':'lose');
  const m=menu(`<div class="tdpanel small"><h2>${won?'SIEG! Das Bad ist spannerfrei!':'Die Spanner haben gewonnen …'}</h2><p>${won?'Die Badegäste jubeln. Der Bademeister weint vor Stolz.':'Die Gäste fühlen sich beobachtet. Nächstes Mal mehr Wasser!'}</p>
   <div class="res"><div><b>${T.kills}</b><small>Spanner verjagt</small></div><div><b>${Math.min(T.wave,TD_WAVES)}/${TD_WAVES}</b><small>Wellen</small></div><div><b>+${fmt(xp)}</b><small>XP</small></div><div><b>+${fmt(money)}</b><small>Kohle</small></div><div><b>${T.shiny}</b><small>geölte Sonnenbader</small></div></div>
   <div class="row"><button class="bigbtn" id="r-back">Zurück zum Bad</button><button class="sbtn" id="r-again">Nochmal!</button></div></div>`);
  T.result={xp,money,won,kills:T.kills,wave:T.wave};
  m.querySelector('#r-back').onclick=()=>exitTD(true); m.querySelector('#r-again').onclick=()=>{ const cb=T.onExit; exitTD(true,true); setTimeout(()=>startTD({onExit:cb}),50); }; }
export function exitTD(withResult,again){ if(!T) return; const res=withResult?T.result:null; hose(false); window.removeEventListener('resize',resizeTD); window.removeEventListener('deviceorientation',T.onOri); window.removeEventListener('keydown',T.onKey); window.removeEventListener('keyup',T.onKey);
  T.renderer.dispose(); T.sc.traverse(o=>{ if(o.geometry) o.geometry.dispose(); }); T.root.remove(); const cb=T.onExit; T=null; cb&&cb(res,again); }

// ---------- Schleife ----------
function loop(){ if(!T) return; const now=performance.now(); let dt=Math.min(0.05,(now-T.last)/1000); T.last=now; requestAnimationFrame(loop);
  if(!T.paused&&!T.over){ T.t+=dt; padTick(dt);
    if(T.spawnQ.length){ T.spawnT-=dt; if(T.spawnT<=0){ spawn(T.spawnQ.shift()); T.spawnT=Math.max(0.6,1.9-T.wave*0.12); } }
    else if(T.waveLeft<=0&&T.enemies.every(e=>e.state==='fly'||e.dead)&&T.wave>0){ if(T.wave>=TD_WAVES){ finish(true); } else { T.waveBreak-=dt; if(T.waveBreak<=0){ T.waveBreak=3; T.xp+=20*T.wave; T.money+=10*T.wave; nextWave(); } } }
    for(const e of T.enemies) enemyTick(e,dt); T.enemies=T.enemies.filter(e=>!e.dead); T.calm=Math.max(0,Math.min(100,T.calm+dt*0.6*(T.enemies.some(e=>e.state==='peek')?0:1)));
    if(T.calm<=0) finish(false);
    T.fireT-=dt; T.megaT-=dt; if(T.fireHeld&&T.fireT<=0){ const D=TD_WEAPONS[T.weapon]; T.fireT=D.rate[(S.td.w[T.weapon]||1)-1]; shoot(); }
    shotsTick(dt); autoTick(dt);
    for(const b of T.sun){ if(b.shine>0){ b.shine-=dt/22; b.sp.material.opacity=0.4+0.6*Math.abs(Math.sin(T.t*4+b.x)); b.sp.rotation.y+=dt; if(b.shine<=0){ b.sp.visible=false; } } else if(b.fig.userData.bb){ } if(b.fig.userData.bb){ b.fig.lookAt(T.cam.position.x,b.fig.position.y,T.cam.position.z); b.fig.scale.y=1+Math.sin(T.t*1.8+b.x)*0.02; } }
    T.combo=Math.max(1,Math.min(5,1+T.sun.filter(x=>x.shine>0.2).length*0.5));
  }
  if(T.msgT>0) T.msgT-=dt; T.hitT-=dt; if(T.fade>0) T.fade=Math.max(0,T.fade-dt*3);
  for(const f of T.fx){ f.t+=dt; if(f.k==='ring'){ f.m.scale.setScalar(1+f.t*30); f.m.material.opacity=0.8*(1-f.t/0.7); } if(f.k==='splash'){ const a=f.m.geometry.attributes.position; for(let i=0;i<f.vel.length;i++){ f.vel[i].y-=12*dt; a.array[i*3]+=f.vel[i].x*dt; a.array[i*3+1]+=f.vel[i].y*dt; a.array[i*3+2]+=f.vel[i].z*dt; } a.needsUpdate=true; f.m.material.opacity=1-f.t/0.6; } if(f.t>0.7){ T.sc.remove(f.m); f.dead=true; } } T.fx=T.fx.filter(f=>!f.dead);
  for(const s of T.sprites){ s.t+=dt; s.s.position.y+=s.vy*dt; s.s.material.opacity=1-s.t/1.4; if(s.t>1.4){ T.sc.remove(s.s); s.dead=true; } } T.sprites=T.sprites.filter(s=>!s.dead);
  if(T.W.water.material.uniforms) T.W.water.material.uniforms.t.value=T.t; if(T.extraWater) T.extraWater.material.uniforms.t.value=T.t;
  // Kamera
  T.cam.position.copy(T.camPos); T.cam.position.y+=Math.sin(T.t*1.2)*0.03; T.cam.rotation.set(T.pitch,T.yaw,0,'YXZ'); T.cam.updateMatrixWorld();
  const r=T.renderer, w=T.w, h=T.h; const mode=sbs(); if(T.root.classList.contains('sbs')!==(mode>0)) applySbsUI();
  if(mode===0){ r.setScissorTest(false); r.setViewport(0,0,w,h); r.render(T.sc,T.cam); }
  else { T.cam.aspect=w/h; T.cam.updateProjectionMatrix(); T.cam.focus=14; T.stereo.aspect=1; T.stereo.eyeSep=[0,0.12,0.22,0.36][mode]; T.stereo.update(T.cam); r.setScissorTest(true);
    r.setScissor(0,0,w/2,h); r.setViewport(0,0,w/2,h); r.render(T.sc,T.stereo.cameraL); r.setScissor(w/2,0,w/2,h); r.setViewport(w/2,0,w/2,h); r.render(T.sc,T.stereo.cameraR); r.setScissorTest(false); }
  drawHud(); }
function drawHud(){ const c=T.hc, W=T.hud.width, H=T.hud.height, s=W/T.w; c.setTransform(1,0,0,1,0,0); c.clearRect(0,0,W,H); const mode=sbs();
  if(mode===0){ c.setTransform(s,0,0,s,0,0); hudEye(c,T.w,T.h,false); }
  else { const d=4; c.setTransform(s*0.5,0,0,s,d*s*0.5,0); hudEye(c,T.w,T.h,true); c.setTransform(s*0.5,0,0,s,W/2-d*s*0.5,0); hudEye(c,T.w,T.h,true); }
  T.root.querySelector('#td-fade').style.opacity=T.fade; }
function hudEye(c,w,h,sb){ c.save(); // Fadenkreuz
  const cx=w/2, cy=h/2; c.strokeStyle=T.hitT>0?'#ff5050':'rgba(255,255,255,0.95)'; c.lineWidth=2.5; c.shadowColor='rgba(0,0,0,0.7)'; c.shadowBlur=4; c.beginPath(); c.arc(cx,cy,12,0,7); c.stroke(); c.beginPath(); c.moveTo(cx-22,cy); c.lineTo(cx-8,cy); c.moveTo(cx+8,cy); c.lineTo(cx+22,cy); c.moveTo(cx,cy-22); c.lineTo(cx,cy-8); c.moveTo(cx,cy+8); c.lineTo(cx,cy+22); c.stroke(); c.fillStyle='#fff'; c.beginPath(); c.arc(cx,cy,2,0,7); c.fill(); c.shadowBlur=0;
  // Ruhe-Leiste
  const bw=Math.min(380,w*0.42), bx=cx-bw/2, by=12; c.fillStyle='rgba(10,20,40,0.6)'; rrect(c,bx-6,by-4,bw+12,30,10); c.fill(); const pc=T.calm/100; const g=c.createLinearGradient(bx,0,bx+bw,0); g.addColorStop(0,'#ff4040'); g.addColorStop(0.5,'#ffd23f'); g.addColorStop(1,'#50ff8c'); c.fillStyle='rgba(255,255,255,0.15)'; rrect(c,bx,by+12,bw,10,5); c.fill(); c.fillStyle=g; rrect(c,bx,by+12,bw*pc,10,5); c.fill();
  c.fillStyle='#fff'; c.font='bold 12px "Nunito",sans-serif'; c.textAlign='center'; c.fillText('RUHE AM BECKEN '+Math.round(T.calm)+'%',cx,by+8);
  // Infos links
  c.textAlign='left'; c.fillStyle='rgba(10,20,40,0.6)'; rrect(c,10,10,sb?170:180,54,10); c.fill(); c.fillStyle='#ffd23f'; c.font='bold 15px "Nunito",sans-serif'; c.fillText('WELLE '+Math.max(1,T.wave)+'/'+TD_WAVES,20,30); c.fillStyle='#fff'; c.font='12px "Nunito",sans-serif'; c.fillText('Spanner übrig: '+Math.max(0,T.waveLeft)+' · Turm '+(T.towerIdx+1),20,50);
  // rechts
  c.textAlign='right'; c.fillStyle='rgba(10,20,40,0.6)'; rrect(c,w-(sb?200:250),10,sb?190:240,54,10); c.fill(); c.fillStyle='#7dffb0'; c.font='bold 15px "Nunito",sans-serif'; c.fillText('+'+Math.round(T.xp)+' XP',w-20,30); c.fillStyle='#ffd23f'; c.font='bold 12px "Nunito",sans-serif'; c.fillText('+'+Math.round(T.money)+' Kohle · Glanz x'+T.combo.toFixed(1),w-20,50);
  // Waffe
  c.textAlign='center'; c.fillStyle='rgba(10,20,40,0.55)'; const wn=TD_WEAPONS[T.weapon].name; c.font='bold 13px "Nunito",sans-serif'; const tw=c.measureText(wn).width+24; rrect(c,cx-tw/2,h-(sb?40:96),tw,26,9); c.fill(); c.fillStyle='#bff3ff'; c.fillText(wn+(S.td.w.megafon>0?'  ·  Megafon '+(T.megaT>0?Math.ceil(T.megaT)+'s':'bereit'):''),cx,h-(sb?22:78));
  if(sb){ c.fillStyle='rgba(255,255,255,0.6)'; c.font='11px "Nunito",sans-serif'; c.fillText('Wischen = Zielen · Tippen = Feuer · Doppeltipp = Turm · 2 Finger = Waffe · 3 Finger = Megafon',cx,h-6); }
  // Gegner-Pfeile (außerhalb Sicht)
  const f=new THREE.Vector3(); for(const e of T.enemies){ if(e.state!=='peek') continue; f.copy(e.g.position); f.y+=1; f.project(T.cam); const off=f.z>1||Math.abs(f.x)>1||Math.abs(f.y)>1; if(!off){ const sx=(f.x+1)/2*w, sy=(1-f.y)/2*h; c.strokeStyle='rgba(255,80,80,0.9)'; c.lineWidth=2; c.beginPath(); c.arc(sx,sy-18,6+Math.sin(T.t*10)*2,0,7); c.stroke(); c.fillStyle='#fff'; c.beginPath(); c.ellipse(sx,sy-32,9,5,0,0,7); c.fill(); c.fillStyle='#d8302f'; c.beginPath(); c.arc(sx,sy-32,3,0,7); c.fill(); continue; }
    let ang=Math.atan2(-(f.z>1?-f.y:f.y),(f.z>1?-f.x:f.x)); const rx=cx+Math.cos(ang)*Math.min(w,h)*0.42, ry=cy-Math.sin(ang)*Math.min(w,h)*0.38; c.save(); c.translate(rx,ry); c.rotate(-ang); c.fillStyle='rgba(255,70,70,0.9)'; c.beginPath(); c.moveTo(14,0); c.lineTo(-6,-9); c.lineTo(-6,9); c.closePath(); c.fill(); c.restore(); }
  if(T.msgT>0){ c.globalAlpha=Math.min(1,T.msgT*2); c.font='bold 26px "Nunito",sans-serif'; c.textAlign='center'; c.lineWidth=6; c.strokeStyle='rgba(10,20,40,0.85)'; c.strokeText(T.msg,cx,h*0.3); c.fillStyle='#ffd23f'; c.fillText(T.msg,cx,h*0.3); c.globalAlpha=1; }
  if(T.paused&&sb&&!T.over&&T.wave>0){ c.fillStyle='rgba(0,0,0,0.5)'; c.fillRect(0,0,w,h); }
  c.restore(); }
function rrect(c,x,y,w,h,r){ c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
// Test-Hilfen
export const tdTest={ spawn:(t)=>spawn(t), killAll:()=>{ for(const e of T.enemies) hitEnemy(e,999,null); }, oil:(i)=>oilHit(T.sun[i]), teleport:(i)=>teleport(i), aimAt:(v)=>{ const d=new THREE.Vector3(v.x,v.y,v.z).sub(T.cam.position); T.yaw=Math.atan2(-d.x,-d.z); T.pitch=Math.atan2(d.y,Math.hypot(d.x,d.z)); }, shoot:()=>shoot(), start:()=>{ closeMenu(); nextWave(); }, state:()=>T, mega:()=>megafon(), finish:(w)=>finish(w) };
