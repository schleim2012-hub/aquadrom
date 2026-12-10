// Aquadrom – „Eigene Gäste“: Bilder/Videos lokal (IndexedDB) für feste Plätze
export const SLOTS=[ {id:'liege1',name:'Sonnenliege 1'},{id:'liege2',name:'Sonnenliege 2'},{id:'liege3',name:'Sonnenliege 3'},{id:'liege4',name:'Sonnenliege 4'},{id:'becken',name:'Beckenrand'},{id:'sauna',name:'Sauna'},{id:'vip',name:'VIP-Platz'} ];
let db=null; const items={}; let enabled=true;
function open(){ return new Promise((res)=>{ try{ const r=indexedDB.open('aquadrom_gaeste',1); r.onupgradeneeded=()=>r.result.createObjectStore('g'); r.onsuccess=()=>{ db=r.result; res(db); }; r.onerror=()=>res(null); }catch(e){ res(null); } }); }
function tx(mode){ return db.transaction('g',mode).objectStore('g'); }
function makeEl(rec){ const url=URL.createObjectURL(rec.blob); let el; if(rec.video){ el=document.createElement('video'); el.src=url; el.muted=true; el.loop=true; el.playsInline=true; el.setAttribute('playsinline',''); el.autoplay=true; el.play().catch(()=>{}); } else { el=new Image(); el.src=url; } return {el,url,video:rec.video,crop:rec.crop||{z:1,ox:0,oy:0},name:rec.name}; }
export async function customInit(){ await open(); if(!db) return; const keys=await new Promise(r=>{ const q=tx('readonly').getAllKeys(); q.onsuccess=()=>r(q.result); q.onerror=()=>r([]); });
  for(const k of keys){ const rec=await new Promise(r=>{ const q=tx('readonly').get(k); q.onsuccess=()=>r(q.result); q.onerror=()=>r(null); }); if(rec) items[k]=makeEl(rec); } }
export function customFor(){ if(!enabled) return null; return Object.keys(items).length?items:null; }
export function customEnabled(v){ enabled=v; }
export function customItems(){ return items; }
export async function setSlot(slot,file){ if(!db) await open(); const rec={blob:file,video:file.type.startsWith('video'),name:file.name||slot,crop:{z:1,ox:0,oy:0}};
  if(items[slot]) URL.revokeObjectURL(items[slot].url); items[slot]=makeEl(rec); if(db) await new Promise(r=>{ const q=tx('readwrite').put(rec,slot); q.onsuccess=r; q.onerror=r; }); return items[slot]; }
export async function setCrop(slot,crop){ const it=items[slot]; if(!it) return; it.crop=crop; if(!db) return; const rec=await new Promise(r=>{ const q=tx('readonly').get(slot); q.onsuccess=()=>r(q.result); q.onerror=()=>r(null); }); if(rec){ rec.crop=crop; await new Promise(r=>{ const q=tx('readwrite').put(rec,slot); q.onsuccess=r; q.onerror=r; }); } }
export async function clearSlot(slot){ if(items[slot]){ URL.revokeObjectURL(items[slot].url); delete items[slot]; } if(db) await new Promise(r=>{ const q=tx('readwrite').delete(slot); q.onsuccess=r; q.onerror=r; }); }
export function resumeVideos(){ for(const k in items) if(items[k].video) items[k].el.play().catch(()=>{}); }
