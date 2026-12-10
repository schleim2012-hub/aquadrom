// Aquadrom 1.4 – eigene PS2-Figuren aus dem Offline-Editor (IndexedDB, 100 % lokal)
import * as FB from './figbake.js';
import * as SP from './sprites.js';
let db=null; const figs={};
function open(){ return new Promise(res=>{ try{ const r=indexedDB.open('aquadrom_figuren',1); r.onupgradeneeded=()=>r.result.createObjectStore('f'); r.onsuccess=()=>{ db=r.result; res(db); }; r.onerror=()=>res(null); }catch(e){ res(null); } }); }
const st=(m)=>db.transaction('f',m).objectStore('f');
function img(blob){ return new Promise(r=>{ if(!blob){ r(null); return; } const im=new Image(); im.onload=()=>r(im); im.onerror=()=>r(null); im.src=URL.createObjectURL(blob); }); }
function register(){ const map={}; for(const id in figs) map[id]={spec:figs[id].spec,faceEl:figs[id].faceEl}; FB.setCustom(map); }
export async function figInit(){ await open(); if(!db) return; const all=await new Promise(r=>{ const q=st('readonly').getAll(); q.onsuccess=()=>r(q.result||[]); q.onerror=()=>r([]); });
  for(const rec of all){ if(!rec||!rec.id) continue; figs[rec.id]={...rec,faceEl:await img(rec.face)}; } register(); for(const id in figs) bakePortrait(id); }
function bakePortrait(id){ try{ const cv=FB.portrait(id); if(cv) SP.setPortrait(id,cv); }catch(e){ console.warn('portrait',e); } }
export function listFigs(){ return Object.values(figs).sort((a,b)=>(a.t||0)-(b.t||0)); }
export function getFig(id){ return figs[id]||null; }
export function customGuests(){ return listFigs().map(f=>({id:f.id,name:f.name||'Eigene Figur',quote:'„'+(f.quote||'Hallo Aquadrom!')+'“',lvl:1,custom:true,bonus:'Selbst gebaut im Figuren-Editor'})); }
export function customGuest(id){ return customGuests().find(g=>g.id===id)||null; }
export async function saveFig(rec,faceBlob){ if(!db) await open(); const id=rec.id||('u_'+Date.now().toString(36)); const old=figs[id];
  const r={id,name:rec.name||'Eigene Figur',quote:rec.quote||'',spec:rec.spec,ui:rec.ui||null,t:old?old.t:Date.now(),face:faceBlob!==undefined?faceBlob:(old?old.face:null)};
  if(db) await new Promise(res=>{ const q=st('readwrite').put(r,id); q.onsuccess=res; q.onerror=res; });
  figs[id]={...r,faceEl:await img(r.face)}; FB.dropFig(id); register(); bakePortrait(id);
  await FB.prebake([id],['stand','walk','swim']); for(const rot of [0,1]) FB.lounger(document.createElement('canvas').getContext('2d'),1,rot,0,0,{id,v:0}); FB.pump(400); return id; }
export async function deleteFig(id){ if(db) await new Promise(res=>{ const q=st('readwrite').delete(id); q.onsuccess=res; q.onerror=res; }); delete figs[id]; FB.dropFig(id); register(); SP.setPortrait(id,null); }
