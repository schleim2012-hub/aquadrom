// Aquadrom 1.4 – eigene PS2-Figuren aus dem Offline-Editor (IndexedDB, 100 % lokal)
import * as FB from './figbake.js';
import * as SP from './sprites.js';
let db=null; const figs={};
function open(){ return new Promise(res=>{ try{ const r=indexedDB.open('aquadrom_figuren',1); r.onupgradeneeded=()=>r.result.createObjectStore('f'); r.onsuccess=()=>{ db=r.result; res(db); }; r.onerror=()=>res(null); }catch(e){ res(null); } }); }
const st=(m)=>db.transaction('f',m).objectStore('f');
function img(blob){ return new Promise(r=>{ if(!blob){ r(null); return; } const im=new Image(); im.onload=()=>r(im); im.onerror=()=>r(null); im.src=URL.createObjectURL(blob); }); }
function register(){ const map={}; for(const id in figs) map[id]={spec:figs[id].spec,faceEl:figs[id].faceEl}; FB.setCustom(map); }
export async function figInit(){ await open(); if(!db) return; const all=await new Promise(r=>{ const q=st('readonly').getAll(); q.onsuccess=()=>r(q.result||[]); q.onerror=()=>r([]); });
  for(const rec of all){ if(!rec||!rec.id) continue; if(rec.v!==15){ migrate14(rec); try{ await new Promise(res=>{ const q=st('readwrite').put(rec,rec.id); q.onsuccess=res; q.onerror=res; }); }catch(e){} } figs[rec.id]={...rec,faceEl:await img(rec.face)}; } register(); for(const id in figs) bakePortrait(id); }
function bakePortrait(id){ try{ const cv=FB.portrait(id); if(cv) SP.setPortrait(id,cv); }catch(e){ console.warn('portrait',e); } }
export function listFigs(){ return Object.values(figs).sort((a,b)=>(a.t||0)-(b.t||0)); }
export function getFig(id){ return figs[id]||null; }
export function customGuests(){ return listFigs().map(f=>({id:f.id,name:f.name||'Eigene Figur',quote:'„'+(f.quote||'Hallo Aquadrom!')+'“',lvl:1,custom:true,bonus:'Selbst gebaut im Gäste-Editor',likes:f.likes||[],routine:f.routine||'frueh'}));
// 1.5: Figuren aus dem alten 1.4-Editor auf das neue Format (echte 3D-Figur) umstellen – Name, Spruch & Foto bleiben
function migrate14(rec){ const o=rec.spec||{}; const u=rec.ui||{}; const fem=o.g==='f'||o.female||o.sex==='f'||u.g==='f'||/frau|oma|daemonin/.test(o.body||''); const col=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)?v:null; const skin=col(o.skin)||col(u.skin)||'#e8b58e'; const hairC=col(o.hairCol)||col(o.hairC)||col(typeof o.hair==='string'?o.hair:null)||col(u.hairC)||'#5b3a1e'; const suitC=col(o.suit)||col(o.suitC)||col(u.suit)||'#2a64b8';
  rec.spec={ name:rec.name, g:fem?'f':'m', body:fem?'frau':'mann', h:1, skin, hair:{s:fem?'Long':'SimpleParted',c:hairC}, wear:fem?[{k:'bikini',c:suitC}]:[{k:'trunks',c:suitC,swimLike:true},{k:'briefs',c:suitC}], shape:{}, extras:[], face:rec.face?{dx:0,dy:0,s:1,rot:0,bright:1,sat:1}:undefined };
  rec.ui={ v15:true, g:fem?'f':'m', body:'normal', h:1, belly:0, skin, autoSkin:false, suit:fem?'bikini':'trunks', suitC, pat:'', hair:fem?'Long':'SimpleParted', hairC, beard:false, extras:[], face:{dx:0,dy:0,s:1,rot:0,bright:1,sat:1}, name:rec.name||'', quote:rec.quote||'', likes:['becken','kiosk'], routine:'frueh' }; rec.likes=rec.ui.likes; rec.routine='frueh'; rec.v=15; rec.migrated14=true; } }
export function customGuest(id){ return customGuests().find(g=>g.id===id)||null; }
export async function saveFig(rec,faceBlob){ if(!db) await open(); const id=rec.id||('u_'+Date.now().toString(36)); const old=figs[id];
  const r={id,name:rec.name||'Eigene Figur',quote:rec.quote||'',spec:rec.spec,ui:rec.ui||null,likes:rec.likes||(old&&old.likes)||[],routine:rec.routine||(old&&old.routine)||'frueh',v:15,t:old?old.t:Date.now(),face:faceBlob!==undefined?faceBlob:(old?old.face:null)};
  if(db) await new Promise(res=>{ const q=st('readwrite').put(r,id); q.onsuccess=res; q.onerror=res; });
  figs[id]={...r,faceEl:await img(r.face)}; FB.dropFig(id); register(); bakePortrait(id);
  await FB.prebake([id],['stand','walk','swim']); for(const rot of [0,1]) FB.lounger(document.createElement('canvas').getContext('2d'),1,rot,0,0,{id,v:0}); FB.pump(400); return id; }
export async function deleteFig(id){ if(db) await new Promise(res=>{ const q=st('readwrite').delete(id); q.onsuccess=res; q.onerror=res; }); delete figs[id]; FB.dropFig(id); register(); SP.setPortrait(id,null); }
