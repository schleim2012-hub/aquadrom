// Aquadrom – Spielstand, Fortschritt, Speichern
import { WORLDS, BUILD, STAFF, QUESTS, GUESTS } from './data.js';
export const SAVE_KEY='aquadrom_save_v1';
export let S=null;
export function needXp(l){ return Math.round(50*Math.pow(l,1.55)); }
let uid=1; export function nid(){ return uid++; }
export function worldDef(id){ return WORLDS.find(w=>w.id===id); }
export function landRect(wd,land){ let [x0,y0,x1,y1]=wd.start; for(let k=0;k<land;k++){ const m=k%3; if(m===0&&x1<wd.gw) x1=Math.min(wd.gw,x1+2); else if(m===1&&y0>0) y0=Math.max(0,y0-2); else if(x0>0) x0=Math.max(0,x0-2); else if(x1<wd.gw) x1=Math.min(wd.gw,x1+2); else if(y0>0) y0=Math.max(0,y0-2); } return [x0,y0,x1,y1]; }
export function maxLand(wd){ let k=0; while(k<30){ const a=landRect(wd,k), b=landRect(wd,k+1); if(a.join()===b.join()) break; k++; } return k; }
export function landCost(wd,land){ return Math.round((300+land*land*260)*(1+WORLDS.indexOf(wd)*1.6)); }
export function newWorld(id){ const wd=worldDef(id); const [x0,y0,x1,y1]=wd.start;
  const W={ owned:true, land:0, b:[], staff:{}, staffLvl:{}, dirt:[], rate:0.4, visited:Date.now() };
  for(const k in STAFF){ W.staff[k]=0; W.staffLvl[k]=1; }
  const add=(type,x,y,lvl=1,extra={})=>{ const B=BUILD[type]; W.b.push({id:nid(),type,x,y,w:B.size[0],h:B.size[1],lvl,q:1,broken:false,...extra}); };
  add('kasse',x0,y1-1, id==='hallenbad'?1:2);
  if(id==='hallenbad'){ add('becken_k',x0+3,y0+2,1,{q:0.72}); add('pflanze',x1-1,y0,1); W.dirt.push({x:x0+2.3,y:y0+1.4,k:0},{x:x0+6.5,y:y0+5.6,k:2}); }
  else if(id==='freibad'){ add('becken_k',x0+3,y0+2,1); add('liege',x0+1,y0+1,1); add('liege',x0+1,y0+2,1); }
  else if(id==='strand'){ add('liege',x0+2,y0+2,2); add('turm',x0+5,y0+1,1); }
  else if(id==='alien'){ add('becken_k',x0+3,y0+2,2); add('pilz',x0+1,y0+1,1); add('kristall',x1-1,y0+1,1); }
  else if(id==='liminal'){ add('becken',x0+6,y0+5,1); add('saeule',x0+3,y0+3,1); add('saeule',x0+13,y0+3,1); }
  return W; }
export function fresh(){ S={ v:1, money:400, xp:0, level:1, rep:50, world:'hallenbad', worlds:{hallenbad:newWorld('hallenbad')},
  stats:{visitors:0,kicks:0,cleans:0,upgrades:0,staff:0,tdRuns:0,tdBest:0,kioskMoney:0,helps:0,earned:0},
  quest:0, collection:{normalo:true}, td:{ w:{pistole:1,schlauch:0,megafon:0,oel:0}, auto:[0,0,0,0,0,0], hp:0 },
  opts:{ sfx:true, amb:true, mus:true, fkk:false, sbs:0, tilt:false, debug:false, hints:true },
  last:Date.now(), uidNext:uid, tut:0, played:0 }; return S; }
export function load(){ try{ const j=localStorage.getItem(SAVE_KEY); if(j){ S=JSON.parse(j); uid=S.uidNext||1000; migrate(); return true; } }catch(e){} fresh(); return false; }
function migrate(){ const F=fresh.bind(null); const def={ stats:{}, td:{w:{pistole:1,schlauch:0,megafon:0,oel:0},auto:[0,0,0,0,0,0],hp:0}, opts:{sfx:true,amb:true,mus:true,fkk:false,sbs:0,tilt:false,debug:false,hints:true}, collection:{normalo:true} };
  for(const k in def){ if(!S[k]) S[k]=def[k]; else if(typeof def[k]==='object') for(const kk in def[k]) if(S[k][kk]===undefined) S[k][kk]=def[k][kk]; }
  for(const id in S.worlds){ const W=S.worlds[id]; for(const k in STAFF){ if(W.staff[k]===undefined) W.staff[k]=0; if(!W.staffLvl[k]) W.staffLvl[k]=1; } W.dirt=W.dirt||[]; } }
export function save(){ if(!S) return; S.last=Date.now(); S.uidNext=uid; try{ localStorage.setItem(SAVE_KEY,JSON.stringify(S)); }catch(e){} }
export function reset(){ localStorage.removeItem(SAVE_KEY); fresh(); }
export function cur(){ return S.worlds[S.world]; }
export function count(type,W=cur()){ return W.b.filter(b=>b.type===type).length; }
export function questStat(q){ const k=q.key; if(k.startsWith('cnt_')) return count(k.slice(4)); if(k.startsWith('max_')){ let m=0; for(const id in S.worlds) for(const b of S.worlds[id].b) if(b.type===k.slice(4)) m=Math.max(m,b.lvl); return m; }
  if(k==='worlds') return Object.keys(S.worlds).length; if(k==='collection') return Object.keys(S.collection).length; return S.stats[k]||0; }
export function currentQuest(){ return QUESTS[S.quest]||null; }
