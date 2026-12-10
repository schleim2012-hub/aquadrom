// Aquadrom 1.1 – Retro-3D-Titelszene (live, Low-Poly mit Pixel-Texturen)
import * as THREE from '../lib/three.module.js';
import { M, T2, tex3, makeChar, pose, boxG, waterFrames, signMesh } from './retro.js';
import { building, prop, tree } from './models.js';
import { guestSpec, staffSpec } from './looks.js';
export function startTitle(canvas,opts={}){ let R; try{ R=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'low-power'}); }catch(e){ return null; }
  const D=window.devicePixelRatio||1; R.setPixelRatio(Math.max(0.5,Math.min(1,D/2.2))); R.outputColorSpace=THREE.SRGBColorSpace; R.shadowMap.enabled=true; R.shadowMap.type=THREE.BasicShadowMap;
  const sc=new THREE.Scene(); sc.fog=new THREE.Fog('#f2c8e8',30,70);
  const sky=new THREE.Mesh(new THREE.SphereGeometry(90,16,8),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{},vertexShader:'varying float vy; void main(){ vy=normalize(position).y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',fragmentShader:'varying float vy; void main(){ vec3 a=vec3(0.36,0.62,0.98), b=vec3(1.0,0.78,0.9); float k=clamp(vy*1.8+0.15,0.0,1.0); k=floor(k*12.0)/12.0; gl_FragColor=vec4(mix(b,a,k),1.0); }'})); sc.add(sky);
  sc.add(new THREE.HemisphereLight('#fff4f8','#6a5a78',1.4)); const sun=new THREE.DirectionalLight('#fff0d8',2.2); sun.position.set(-8,14,10); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024); Object.assign(sun.shadow.camera,{left:-16,right:16,top:16,bottom:-16}); sc.add(sun);
  const gt=tex3(T2.tiles('#eef4f4','#d8e6ea','#9fb9c4',2)).clone(); gt.repeat.set(30,30); gt.needsUpdate=true; const ground=new THREE.Mesh(new THREE.PlaneGeometry(60,60),new THREE.MeshLambertMaterial({map:gt})); ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; sc.add(ground);
  // Becken
  const PW=9, PD=4.5; const rim=M(T2.tiles('#f4efe2','#e6dcc5','#b8a888',2)); for(const [w,d,x,z] of [[PW+1,0.5,0,-PD/2-0.25],[PW+1,0.5,0,PD/2+0.25],[0.5,PD,-PW/2-0.25,0],[0.5,PD,PW/2+0.25,0]]){ const m=new THREE.Mesh(boxG(w,0.25,d,2),rim); m.position.set(x,0.12,z); m.receiveShadow=true; sc.add(m); }
  const wfr=waterFrames('#0f6fa8','#47d1e8','#e8fbff').map(cv=>{ const t=tex3(cv).clone(); t.repeat.set(PW,PD); t.needsUpdate=true; return t; }); const wmat=new THREE.MeshBasicMaterial({map:wfr[0],transparent:true,opacity:0.92}); const water=new THREE.Mesh(new THREE.PlaneGeometry(PW,PD),wmat); water.rotation.x=-Math.PI/2; water.position.set(0,0.08,0); sc.add(water);
  const pit=new THREE.Mesh(new THREE.PlaneGeometry(PW,PD),new THREE.MeshBasicMaterial({color:'#0a3a6a'})); pit.rotation.x=-Math.PI/2; pit.position.y=0.02; sc.add(pit);
  const B=(t,L,x,z,ry,s=1.9)=>{ const g=building(t,L,2,2,'liminal'); g.scale.setScalar(s); g.rotation.y=ry; g.position.set(x,0,z); g.traverse(m=>{ if(m.isMesh){ m.castShadow=true; m.receiveShadow=true; } }); sc.add(g); return g; };
  B('sauna',3,-13,-9,0.3); B('rutsche',3,7,-10,-0.2,2.2); B('turm',2,-7,-3.5,0.2,2.2); B('kiosk',3,12,-4,-0.6,1.8); B('bar',3,-15,1,0.9,1.7); B('schirm',3,9,3,0,2); B('liege',3,7.5,3.2,0,2);
  for(const [x,z,s,k] of [[-10,-12,3,'palme'],[14,-12,3.4,'palme'],[-17,-6,2.5,'pilz'],[17,0,2.6,'palme'],[3,-14,2.4,'pilz']]){ const g=new THREE.Group(); tree(g,0,0,s,k); g.position.set(x,0,z); g.traverse(m=>{ if(m.isMesh) m.castShadow=true; }); sc.add(g); }
  const isl=[]; for(let i=0;i<3;i++){ const g=prop('insel',1); g.scale.setScalar(2.5+i); g.position.set(-14+i*14,11+i*2,-26-i*4); sc.add(g); isl.push(g); }
  const ufo=prop('ufo'); ufo.scale.setScalar(2.2); sc.add(ufo);
  const sign=signMesh('BADESPASS · 24H',6,'#d8302f','#ffd23f',{glow:1}); sign.position.set(-9,3.2,-14); sc.add(sign);
  // Figuren
  const fk=!!opts.fkk; const C=[]; const add=(spec,p,x,z,ry,o={})=>{ const c=makeChar(spec); c.position.set(x,o.y||0,z); c.rotation.y=ry; c.traverse(m=>{ if(m.isMesh) m.castShadow=true; }); sc.add(c); C.push({c,p,o,ph:Math.random()*6}); return c; };
  add(guestSpec({id:'daemonin'},true,fk),'pose',0.2,4.4,0.15);
  add(guestSpec({id:'teufel'},false,fk),'cross',-2.4,4.0,0.5);
  add(guestSpec({id:'zombie',skin:'#8fc27a'},false,fk),'wave',2.6,4.2,-0.4);
  add(staffSpec('bademeister'),'stand',-7,-3.5,0.6,{y:2.2*1.6+0.14});
  add(guestSpec({id:'alien',skin:'#7fe28a',suit:'#c03bff'},true,fk),'jump',-1.8,1.0,0.2,{bounce:1});
  add(guestSpec({id:'wolkenfee'},true,fk),'wave',5.5,0.6,-0.5,{float:1});
  add(guestSpec({id:'tentakel',skin:'#a77ae8'},false,fk),'stand',4.8,4.6,-0.7);
  add(guestSpec({id:'auge'},false,fk),'stand',-4.5,1.2,0.4,{float:1});
  add(guestSpec({id:'kind',skin:'#f3cdb0',suit:'#f2a51b',hair:'#d9a441',kid:true},false,false),'bomb',1.6,0,0,{dive:1});
  add(guestSpec({id:'zauberer'},false,fk),'wave',-11,-5.2,0.6);
  const cam=new THREE.PerspectiveCamera(48,1,0.1,200);
  let run=true, t0=performance.now(), lastF=-1;
  function size(){ const w=canvas.clientWidth||innerWidth, h=canvas.clientHeight||innerHeight; R.setSize(w,h,false); cam.aspect=w/h; cam.updateProjectionMatrix(); } size(); addEventListener('resize',size);
  function loop(){ if(!run||!document.body.contains(canvas)){ run=false; R.dispose(); return; } requestAnimationFrame(loop); const t=(performance.now()-t0)/1000;
    const fr=Math.floor(t*6)%8; if(fr!==lastF){ wmat.map=wfr[fr]; lastF=fr; }
    cam.position.set(Math.sin(t*0.12)*3.5,4.2+Math.sin(t*0.3)*0.3,12.5); cam.lookAt(0,1.6,-1);
    for(const k of C){ pose(k.c,k.p,t*4+k.ph); if(k.o.float) k.c.position.y=1.2+Math.sin(t*1.5+k.ph)*0.3; if(k.o.bounce) k.c.position.y=Math.abs(Math.sin(t*3))*0.9; if(k.o.dive){ const u=(t*0.45)%1; k.c.position.set(1.6+u*-2,u<0.8?2.5*Math.sin(u/0.8*Math.PI)+0.1:-1,u*-1.5); k.c.rotation.x=u*Math.PI*2; } }
    isl.forEach((g,i)=>{ g.position.y=11+i*2+Math.sin(t*0.6+i)*0.6; g.rotation.y=t*0.05*(i%2?1:-1); }); ufo.position.set(-20+((t*3)%40),14+Math.sin(t)*0.8,-18); ufo.rotation.y=t*2;
    R.render(sc,cam); }
  loop(); return { stop(){ run=false; } }; }
