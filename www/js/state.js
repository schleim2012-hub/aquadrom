// Aquadrom – Spielstand, Fortschritt, Speichern
import { WORLDS, BUILD, STAFF, QUESTS, GUESTS } from './data.js';
export const SAVE_KEY='aquadrom_save_v1';
export let S=null;
export function needXp(l){ return Math.round(50*Math.pow(l,1.55)); }
let uid=1; export function nid(){ return uid++; }
export function worldDef(id){ return WORLDS.find(w=>w.id===id); }
export function startRect(wd,s20){ return (s20===21&&wd.start21)?wd.start21:(s20&&wd.start20)?wd.start20:wd.start; }
export function landRect(wd,land,s20){ let [x0,y0,x1,y1]=startRect(wd,s20); for(let k=0;k<land;k++){ for(let tries=0;tries<4;tries++){ const m=(k+tries)%4; if(m===3&&s20===21) continue; if(m===0&&x1<wd.gw){ x1=Math.min(wd.gw,x1+2); break; } if(m===1&&y0>0){ y0=Math.max(0,y0-2); break; } if(m===2&&x0>0){ x0=Math.max(0,x0-2); break; } if(m===3&&y1<wd.gh){ y1=Math.min(wd.gh,y1+2); break; } } } return [x0,y0,x1,y1]; }
export function maxLand(wd,s20){ let k=0; while(k<60){ const a=landRect(wd,k,s20), b=landRect(wd,k+1,s20); if(a.join()===b.join()) break; k++; } return k; }
export function landCost(wd,land){ return Math.round((300+land*land*90)*(1+WORLDS.indexOf(wd)*1.6)); }
export function newWorld(id){ const wd=worldDef(id); const [x0,y0,x1,y1]=wd.start21||wd.start20||wd.start;
  const W={ owned:true, land:0, s20:21, open:false, b:[], staff:{}, staffLvl:{}, dirt:[], rate:0.4, visited:Date.now() };
  for(const k in STAFF){ W.staff[k]=0; W.staffLvl[k]=1; }
  const add=(type,x,y,lvl=1,extra={})=>{ const B=BUILD[type]; W.b.push({id:nid(),type,x,y,w:B.size[0],h:B.size[1],lvl,q:1,broken:false,...extra}); };
  add('kasse',x0,y1-1, id==='hallenbad'?1:2);
  return W; // 2.0: neues Bad = nur Kassenhäuschen, Bad geschlossen bis zur Eröffnung
  if(id==='hallenbad'){ add('becken_k',x0+7,y0+6,1,{q:0.72}); add('pflanze',x1-1,y0,1); add('pflanze',x0,y0,1); add('pflanze',x1-1,y1-4,1); add('blumen',x0+1,y0,1); add('blumen',x1-2,y0,1); add('bank',x0+5,y1-2,1); add('dusche',x0+6,y0+5,1); W.dirt.push({x:x0+4.3,y:y0+3.4,k:0},{x:x0+11.5,y:y0+10.6,k:2}); }
  else if(id==='freibad'){ add('becken_k',x0+3,y0+2,1); add('liege',x0+1,y0+1,1); add('liege',x0+1,y0+2,1); }
  else if(id==='strand'){ add('liege',x0+2,y0+2,2); add('turm',x0+5,y0+1,1); }
  else if(id==='alien'){ add('becken_k',x0+3,y0+2,2); add('pilz',x0+1,y0+1,1); add('kristall',x1-1,y0+1,1); }
  else if(id==='liminal'){ add('becken',x0+6,y0+5,1); add('saeule',x0+3,y0+3,1); add('saeule',x0+13,y0+3,1); }
  return W; }
export function fresh(){ S={ v:20, money:400, xp:0, level:1, rep:50, world:'hallenbad', worlds:{hallenbad:newWorld('hallenbad')},
  stats:{visitors:0,kicks:0,cleans:0,upgrades:0,staff:0,offers:0,miniStar:0,kioskMoney:0,helps:0,earned:0,duels:0,duelWins:0},
  quest:0, collection:{}, mapV:13,
  opts:{ sfx:true, amb:true, mus:true, fkk:false, sbs:0, debug:false, hints:true },
  last:Date.now(), uidNext:uid, tut:0, played:0, bxp:150, bxpStarter:true, day:newDay() }; return S; }
export function today(d=new Date()){ const z=n=>String(n).padStart(2,'0'); return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate()); }
export function newDay(){ return { date:today(), visitors:0, income:0, kicks:0, cleans:0, dirtSum:0, dirtN:0, moodSum:0, moodN:0, repStart:S?S.rep:50, built:0 }; }
export function load(){ try{ const j=localStorage.getItem(SAVE_KEY); if(j){ S=JSON.parse(j); uid=S.uidNext||1000; migrate(); return true; } }catch(e){} fresh(); return false; }
function migrate(){ const F=fresh.bind(null); const def={ stats:{}, opts:{sfx:true,amb:true,mus:true,fkk:false,sbs:0,debug:false,hints:true}, collection:{} };
  for(const k in def){ if(!S[k]) S[k]=def[k]; else if(typeof def[k]==='object') for(const kk in def[k]) if(S[k][kk]===undefined) S[k][kk]=def[k][kk]; }
  if((S.mapV||0)<13){ const OLD={hallenbad:[3,2],freibad:[4,3],strand:[4,2],alien:[4,2],liminal:[2,2]}; for(const id in S.worlds){ const W=S.worlds[id], wd=worldDef(id); if(!wd||!OLD[id]) continue; const dx=wd.start[0]-OLD[id][0], dy=wd.start[1]-OLD[id][1]; for(const b of W.b){ b.x+=dx; b.y+=dy; } for(const d of (W.dirt||[])){ d.x+=dx; d.y+=dy; } } S.mapV=13; }
  // 1.4: Drehung, Baustellen, Tages-XP
  for(const id in S.worlds){ for(const b of S.worlds[id].b){ if(b.rot===undefined) b.rot=0; } }
  if(S.bxp===undefined){ S.bxp=150; S.bxpStarter=true; }
  if(!S.day) S.day=newDay();
  for(const id in S.worlds){ const W=S.worlds[id]; for(const k in STAFF){ if(W.staff[k]===undefined) W.staff[k]=0; if(!W.staffLvl[k]) W.staffLvl[k]=1; } W.dirt=W.dirt||[]; }
  // 1.5: Turm-Abwehr entfernt, neue Statistiken, Spaß-Mechaniken
  if((S.v||1)<15){ delete S.td; if(S.opts) delete S.opts.tilt; for(const k of ['offers','miniStar','duels','duelWins']) if(S.stats[k]===undefined) S.stats[k]=0; delete S.stats.tdRuns; delete S.stats.tdBest; for(const id in S.worlds) for(const b of S.worlds[id].b){ if(b.closed&&!b.poo&&!b.offer) b.closed=false; } S.news15=true; S.v=15; }
  // 2.0: bestehende Bäder bleiben geöffnet
  if((S.v||1)<20){ for(const id in S.worlds){ const W=S.worlds[id]; if(W.open===undefined) W.open=true; } S.v=20; } }
export function setS(o){ S=o; if(S&&S.uidNext) uid=Math.max(uid,S.uidNext); }
export function save(){ if(!S||S.__duell) return; S.last=Date.now(); S.uidNext=uid; try{ localStorage.setItem(SAVE_KEY,JSON.stringify(S)); }catch(e){} }
export function reset(){ localStorage.removeItem(SAVE_KEY); fresh(); }
export function cur(){ return S.worlds[S.world]; }
export function count(type,W=cur()){ return W.b.filter(b=>b.type===type).length; }
export function questStat(q){ const k=q.key; if(k.startsWith('cnt_')) return count(k.slice(4)); if(k.startsWith('max_')){ let m=0; for(const id in S.worlds) for(const b of S.worlds[id].b) if(b.type===k.slice(4)) m=Math.max(m,b.lvl); return m; }
  if(k==='worlds') return Object.keys(S.worlds).length; if(k==='collection') return GUESTS.filter(g=>S.collection[g.id]).length; return S.stats[k]||0; }
export function currentQuest(){ return QUESTS[S.quest]||null; }
