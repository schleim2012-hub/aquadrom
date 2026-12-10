// Aquadrom 1.4 – Offline-PS2-Figuren-Editor: Live-3D-Vorschau, Körper/Haare/Bademode, Foto-Gesicht (Oval-Zuschnitt), speichert lokal (IndexedDB)
import * as THREE from '../lib/three.module.js';
import { buildFigure, pose } from './fig3d.js';
import { saveFig, getFig, deleteFig } from './figstore.js';
import { S } from './state.js';
import { sfx } from './audio.js';
const BODY=[['frau','Frau'],['mann','Mann'],['daemon','Dämon'],['zombie','Zombie'],['alien','Alien'],['muskel','Muskel']];
const HAIR=[['flamme','Flammenhaar'],['zoepfe','Zöpfe'],['kurz','Kurzhaar'],['glatze','Glatze']];
const EXTRA=[['hoerner','Hörner'],['sonnenbrille','Sonnenbrille']];
const WEAR=[['bikini','Bikini'],['badeanzug','Badeanzug'],['badehose','Badehose'],['bademantel','Bademantel']];
const SKIN=['auto','#f6d2b8','#efc29e','#d9a37c','#b97a52','#8d5a3b','#5e3a26','#d84a3a','#8fbf78','#8ad0d8','#b48ae8'];
const HCOL=['#ff5a14','#ffd23f','#1b1b1b','#5e3a1e','#e3c36b','#cfcfcf','#ff4fa3','#2fd1c5','#7a3bd8','#2a64b8'];
const SCOL=['#e0302f','#ff4fa3','#ffd23f','#14b88a','#2a64b8','#111111','#ffffff','#7a3e8e','#ff8a00','#2fd1c5'];
const $=(r,s)=>r.querySelector(s);
const DEF={ name:'', quote:'', body:'frau', sex:'w', skin:'auto', hair:'flamme', hairCol:'#ff5a14', extras:['sonnenbrille'], wear:'bikini', wearCol:'#e0302f', fkk:'' };
export function specFromUI(u,hasFace){ const sexW=u.body==='frau'||((u.body==='daemon'||u.body==='zombie'||u.body==='alien')&&u.sex==='w');
  const body=u.body==='muskel'?'muskel':u.body==='alien'?'alien':sexW?'frau':'mann';
  const defSkin={daemon:'#d84a3a',zombie:'#8fbf78',alien:'#8ad0a0'}[u.body]||'#efc29e';
  const skin=u.skin==='auto'?defSkin:u.skin;
  const sp={ body, skin, skinFixed:u.skin!=='auto', hair:{style:u.hair==='glatze'?'glatze':u.hair,col:u.hairCol}, extras:[], feet:{type:'flip',col:'#2a2a2a'}, towel:u.wearCol };
  if(u.body==='zombie') sp.bodyMod={chest:(body==='frau'?0.072:0.08),waist:(body==='frau'?0.056:0.068)};
  if(u.body==='daemon'){ sp.extras.push('schwanz','elfOhren'); sp.tailCol='#b0201a'; }
  if(u.extras.includes('hoerner')) sp.extras.push(body==='frau'?'hoernerKlein':'hoerner'); if(u.extras.includes('sonnenbrille')) sp.extras.push('sonnenbrille'); sp.hornCol='#2a1a14';
  const col=u.wearCol;
  if(u.wear==='bikini'){ sp.top={type:body==='frau'?'bikini':'none',col}; sp.bottom={type:body==='frau'?'bikini':'trunks',col}; }
  else if(u.wear==='badeanzug'){ sp.top={type:body==='frau'?'badeanzug':'tank',col}; sp.bottom={type:body==='frau'?'none':'trunks',col}; }
  else if(u.wear==='badehose'){ sp.top={type:'none'}; sp.bottom={type:'trunks',col}; }
  else { sp.top={type:'robe',col}; sp.bottom={type:body==='frau'?'bikini':'trunks',col:'#ffffff'}; }
  if(u.body==='zombie'&&sp.top.type!=='none') sp.top.torn=true;
  if(u.fkk&&S.opts.fkk) sp.fkkPref=u.fkk;
  if(hasFace) sp.face={box:FACEBOX}; else sp.faceProc={eye:u.body==='alien'?'#111':u.body==='daemon'?'#ffcc33':'#3a2a1a'};
  return sp; }
export const FACEBOX=[78,58,178,190];   // Gesichtsbox im 256×306-Gesichtsbild (Oval des Zuschnitts)
let ed=null;
export function openEditor(id,onDone){ const rec=id?getFig(id):null; const u={...DEF,...(rec&&rec.ui||{}),name:rec?rec.name:'',quote:rec?rec.quote:''}; let faceBlob=rec?rec.face:null, faceEl=rec?rec.faceEl:null; let faceChanged=false;
  const root=document.createElement('div'); root.id='fig-editor'; root.innerHTML=`<div class="fe-box"><button class="close fe-x" aria-label="Schließen">✕</button><h2>🧍 PS2-Figuren-Editor <small>100 % offline</small></h2>
   <div class="fe-main"><div class="fe-prev"><canvas id="fe-cv" width="360" height="460"></canvas><small>Mit dem Finger drehen</small></div>
   <div class="fe-ctl">
    <div class="fe-row two"><label>Name<input id="fe-name" maxlength="22" placeholder="z. B. Ruhrpott-Rita"></label><label>Eigener Spruch<input id="fe-quote" maxlength="60" placeholder="Sagt sie, wenn du sie antippst"></label></div>
    <h4>Körper</h4><div class="chips" data-k="body">${BODY.map(([k,n])=>`<button data-v="${k}">${n}</button>`).join('')}</div>
    <div class="chips sm" data-k="sex" id="fe-sex"><button data-v="w">weiblich</button><button data-v="m">männlich</button></div>
    <h4>Hautfarbe</h4><div class="sw" data-k="skin">${SKIN.map(c=>c==='auto'?'<button data-v="auto" class="auto">Typ</button>':`<button data-v="${c}" style="background:${c}"></button>`).join('')}</div>
    <h4>Haare &amp; Extras</h4><div class="chips" data-k="hair">${HAIR.map(([k,n])=>`<button data-v="${k}">${n}</button>`).join('')}</div>
    <div class="chips" data-k="extras" data-multi="1">${EXTRA.map(([k,n])=>`<button data-v="${k}">${n}</button>`).join('')}</div>
    <div class="sw" data-k="hairCol">${HCOL.map(c=>`<button data-v="${c}" style="background:${c}"></button>`).join('')}</div>
    <h4>Bademode</h4><div class="chips" data-k="wear">${WEAR.map(([k,n])=>`<button data-v="${k}">${n}</button>`).join('')}</div>
    ${S.opts.fkk?`<div class="chips sm" data-k="fkk"><button data-v="">angezogen</button><button data-v="oben">FKK oben ohne</button><button data-v="nackt">FKK ganz</button></div>`:''}
    <div class="sw" data-k="wearCol">${SCOL.map(c=>`<button data-v="${c}" style="background:${c}"></button>`).join('')}</div>
    <h4>Gesicht vom Foto</h4><div class="fe-face"><canvas id="fe-fc" width="96" height="115"></canvas><div><label class="sbtn sm file">Foto aus Galerie<input type="file" accept="image/*" id="fe-file"></label><button class="sbtn sm" id="fe-fdel">Ohne Foto</button><small>Gesicht ins Oval schieben &amp; zoomen – wird weich auf den 3D-Kopf gelegt.</small></div></div>
    <div class="fe-btns">${rec?'<button class="sbtn danger" id="fe-del">Löschen</button>':''}<button class="bigbtn" id="fe-save">Speichern &amp; ins Bad schicken</button></div>
   </div></div></div>`;
  document.body.appendChild(root); const box=$(root,'.fe-box');
  $(root,'#fe-name').value=u.name; $(root,'#fe-quote').value=u.quote;
  const mark=()=>{ root.querySelectorAll('[data-k]').forEach(g=>{ const k=g.dataset.k; g.querySelectorAll('button').forEach(b=>{ const on=g.dataset.multi?u[k].includes(b.dataset.v):String(u[k])===b.dataset.v; b.classList.toggle('on',on); }); }); $(root,'#fe-sex').style.display=['daemon','zombie','alien'].includes(u.body)?'':'none'; };
  root.querySelectorAll('[data-k]').forEach(g=>g.querySelectorAll('button').forEach(b=>b.onclick=()=>{ const k=g.dataset.k; if(g.dataset.multi){ const a=u[k]; const i=a.indexOf(b.dataset.v); if(i>=0) a.splice(i,1); else a.push(b.dataset.v); } else u[k]=b.dataset.v; sfx('click'); mark(); rebuild(); }));
  // ---- Live-Vorschau ----
  const cv=$(root,'#fe-cv'); let R3=null, scene, cam, fig=null, rotY=0.5, auto=true, alive=true, dirty=true;
  try{ R3=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true}); R3.setPixelRatio(Math.min(2,window.devicePixelRatio||1)); R3.setSize(360,460,false); R3.outputColorSpace=THREE.SRGBColorSpace; R3.shadowMap.enabled=true; R3.shadowMap.type=THREE.PCFSoftShadowMap; }catch(e){ R3=null; }
  if(R3){ scene=new THREE.Scene(); scene.add(new THREE.HemisphereLight(0xfff4e6,0x6e5e84,1.25)); const k=new THREE.DirectionalLight(0xfff0d6,2.3); k.position.set(-2,5,2.4); k.castShadow=true; k.shadow.mapSize.set(1024,1024); const sc=k.shadow.camera; sc.left=-1;sc.right=1;sc.top=2;sc.bottom=-1; scene.add(k); const rim=new THREE.DirectionalLight(0xffe2c4,1.2); rim.position.set(-3,2.6,-4); scene.add(rim); const fl=new THREE.DirectionalLight(0xbcd4ff,0.5); fl.position.set(3,2,4); scene.add(fl);
    const floor=new THREE.Mesh(new THREE.CircleGeometry(0.7,40),new THREE.MeshStandardMaterial({color:0x8fd8e8,roughness:0.35,metalness:0.05})); floor.rotation.x=-Math.PI/2; floor.receiveShadow=true; scene.add(floor);
    cam=new THREE.PerspectiveCamera(30,360/460,0.05,30); cam.position.set(0,0.66,2.35); cam.lookAt(0,0.56,0); }
  function faceImgEl(){ return faceEl||null; }
  function rebuild(){ dirty=true; }
  function doBuild(){ if(!R3) return; if(fig){ scene.remove(fig); fig.traverse(m=>{ if(m.isMesh){ m.geometry.dispose(); } }); } const sp=specFromUI(u,!!faceImgEl()); fig=buildFigure(sp.fkkPref?{...sp,fkk:sp.fkkPref}:sp,{face:faceImgEl()}); fig.traverse(m=>{ if(m.isMesh){ m.castShadow=true; m.receiveShadow=true; } }); pose(fig,'stand',0.2,0); scene.add(fig); dirty=false; ed&&(ed.spec=sp); }
  let t0=performance.now(); const loop=()=>{ if(!alive) return; requestAnimationFrame(loop); if(!R3) return; if(dirty) doBuild(); const t=(performance.now()-t0)/1000; if(auto) rotY+=0.006; if(fig){ fig.rotation.y=rotY; pose(fig,'stand',(t*0.25)%1,0); fig.rotation.y=rotY; } R3.render(scene,cam); }; loop();
  let drag=null; cv.addEventListener('pointerdown',e=>{ drag={x:e.clientX,r:rotY}; auto=false; cv.setPointerCapture(e.pointerId); }); cv.addEventListener('pointermove',e=>{ if(drag){ rotY=drag.r+(e.clientX-drag.x)*0.012; } }); cv.addEventListener('pointerup',()=>{ drag=null; });
  // ---- Foto-Gesicht ----
  const fc=$(root,'#fe-fc'); const drawFaceThumb=()=>{ const c=fc.getContext('2d'); c.clearRect(0,0,fc.width,fc.height); c.fillStyle='#1a1430'; c.fillRect(0,0,fc.width,fc.height); if(faceEl){ c.drawImage(faceEl,0,0,fc.width,fc.height); c.strokeStyle='#59ffe9'; c.lineWidth=1.5; const k=fc.width/256; c.beginPath(); c.ellipse((FACEBOX[0]+FACEBOX[2])/2*k,(FACEBOX[1]+FACEBOX[3])/2*k,(FACEBOX[2]-FACEBOX[0])/2*k,(FACEBOX[3]-FACEBOX[1])/2*k,0,0,7); c.stroke(); } else { c.fillStyle='#8a80b0'; c.font='11px sans-serif'; c.textAlign='center'; c.fillText('kein Foto',fc.width/2,fc.height/2); } }; drawFaceThumb();
  $(root,'#fe-file').onchange=async(e)=>{ const f=e.target.files&&e.target.files[0]; if(!f) return; const im=new Image(); im.onload=()=>cropFace(im,(cvs)=>{ cvs.toBlob(bl=>{ faceBlob=bl; faceChanged=true; const i2=new Image(); i2.onload=()=>{ faceEl=i2; drawFaceThumb(); rebuild(); }; i2.src=URL.createObjectURL(bl); },'image/png'); }); im.src=URL.createObjectURL(f); };
  $(root,'#fe-fdel').onclick=()=>{ faceBlob=null; faceEl=null; faceChanged=true; drawFaceThumb(); rebuild(); };
  const close=()=>{ alive=false; try{ R3&&R3.dispose(); }catch(e){} root.remove(); ed=null; };
  $(root,'.fe-x').onclick=close; root.addEventListener('pointerdown',e=>{ if(e.target===root) close(); });
  const del=$(root,'#fe-del'); if(del) del.onclick=async()=>{ if(!del.dataset.c){ del.dataset.c=1; del.textContent='Wirklich löschen?'; return; } await deleteFig(rec.id); close(); onDone&&onDone(null); };
  $(root,'#fe-save').onclick=async()=>{ const btn=$(root,'#fe-save'); if(btn.dataset.busy) return; btn.dataset.busy=1; btn.textContent='Backe PS2-Sprites …'; u.name=$(root,'#fe-name').value.trim()||'Eigene Figur'; u.quote=$(root,'#fe-quote').value.trim();
    const spec=specFromUI(u,!!faceEl); await new Promise(r=>setTimeout(r,30)); const nid=await saveFig({id:rec?rec.id:null,name:u.name,quote:u.quote,spec,ui:{...u,extras:[...u.extras]}},faceChanged?faceBlob:undefined); sfx('level'); close(); onDone&&onDone(nid); };
  mark(); ed={root,u}; return root; }
// Zuschneiden: Foto im Oval verschieben (Finger) und zoomen (Regler / Zwei-Finger / Mausrad)
function cropFace(im,done){ const W=256,H=306; const ov=document.createElement('div'); ov.id='fe-crop'; ov.innerHTML=`<div class="fe-cbox"><h3>Gesicht ins Oval</h3><canvas width="${W*1.25|0}" height="${H*1.25|0}" id="fe-ccv"></canvas><label>Zoom<input type="range" min="0.2" max="4" step="0.01" id="fe-z"></label><div class="fe-btns"><button class="sbtn" id="fe-cno">Abbrechen</button><button class="bigbtn" id="fe-cok">Übernehmen</button></div></div>`; document.body.appendChild(ov);
  const cv=ov.querySelector('#fe-ccv'), c=cv.getContext('2d'); const K=cv.width/W; const bx=FACEBOX; const ow=(bx[2]-bx[0]), oh=(bx[3]-bx[1]);
  let z=Math.max(ow*1.15/im.width,oh*1.15/im.height)*1.0, ox=(bx[0]+bx[2])/2, oy=(bx[1]+bx[3])/2; const zi=ov.querySelector('#fe-z'); zi.min=(z*0.3).toFixed(3); zi.max=(z*5).toFixed(3); zi.value=z;
  const paint=(ctx,k,guide)=>{ ctx.setTransform(1,0,0,1,0,0); ctx.clearRect(0,0,W*k,H*k); ctx.fillStyle='#d9b08c'; ctx.fillRect(0,0,W*k,H*k); ctx.setTransform(k,0,0,k,0,0); ctx.drawImage(im,ox-im.width*z/2,oy-im.height*z/2,im.width*z,im.height*z);
    if(guide){ ctx.save(); ctx.fillStyle='rgba(10,6,24,0.55)'; ctx.beginPath(); ctx.rect(0,0,W,H); ctx.ellipse((bx[0]+bx[2])/2,(bx[1]+bx[3])/2,ow/2,oh/2,0,0,7,true); ctx.fill('evenodd'); ctx.strokeStyle='#59ffe9'; ctx.lineWidth=2/k*1.5; ctx.beginPath(); ctx.ellipse((bx[0]+bx[2])/2,(bx[1]+bx[3])/2,ow/2,oh/2,0,0,7); ctx.stroke(); ctx.strokeStyle='rgba(255,255,255,0.35)'; ctx.lineWidth=1/k; ctx.beginPath(); ctx.moveTo((bx[0]+bx[2])/2,bx[1]); ctx.lineTo((bx[0]+bx[2])/2,bx[3]); ctx.moveTo(bx[0],bx[1]+oh*0.42); ctx.lineTo(bx[2],bx[1]+oh*0.42); ctx.stroke(); ctx.restore(); } };
  const redraw=()=>paint(c,K,true); redraw();
  const pts=new Map(); let g=null; cv.addEventListener('pointerdown',e=>{ cv.setPointerCapture(e.pointerId); pts.set(e.pointerId,{x:e.clientX,y:e.clientY}); if(pts.size===1) g={k:'p',x:e.clientX,y:e.clientY,ox,oy}; else if(pts.size===2){ const [a,b]=[...pts.values()]; g={k:'z',d:Math.hypot(a.x-b.x,a.y-b.y),z}; } });
  cv.addEventListener('pointermove',e=>{ const p=pts.get(e.pointerId); if(!p||!g) return; p.x=e.clientX; p.y=e.clientY; const sc=cv.width/cv.getBoundingClientRect().width/K; if(g.k==='p'&&pts.size===1){ ox=g.ox+(p.x-g.x)*sc; oy=g.oy+(p.y-g.y)*sc; } else if(g.k==='z'&&pts.size===2){ const [a,b]=[...pts.values()]; z=Math.max(+zi.min,Math.min(+zi.max,g.z*Math.hypot(a.x-b.x,a.y-b.y)/g.d)); zi.value=z; } redraw(); });
  const up=e=>{ pts.delete(e.pointerId); if(pts.size===0) g=null; else if(pts.size===1){ const q=[...pts.values()][0]; g={k:'p',x:q.x,y:q.y,ox,oy}; } }; cv.addEventListener('pointerup',up); cv.addEventListener('pointercancel',up);
  cv.addEventListener('wheel',e=>{ e.preventDefault(); z=Math.max(+zi.min,Math.min(+zi.max,z*(e.deltaY<0?1.06:0.94))); zi.value=z; redraw(); },{passive:false});
  zi.oninput=()=>{ z=+zi.value; redraw(); };
  ov.querySelector('#fe-cno').onclick=()=>ov.remove();
  ov.querySelector('#fe-cok').onclick=()=>{ const out=document.createElement('canvas'); out.width=W; out.height=H; paint(out.getContext('2d'),1,false); ov.remove(); done(out); };
  ov.__test={ set:(nx,ny,nz)=>{ ox=nx; oy=ny; z=nz; zi.value=z; redraw(); } }; }
