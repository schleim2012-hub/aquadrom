// Aquadrom – Start
import { S,load,save,fresh } from './state.js';
import { G,initGame,tick,render,offline,addXp,enterWorld,fmt,place,upgrade,hire,startEvent,screenOf,fitCam,canPlace,buyLand,spawnVisitor,land } from './game.js';
import { cur, newWorld } from './state.js';
import { startTitle2D } from './title2d.js';
import * as SP from './sprites.js';
import { iso } from './art.js';
import { initUI,awayModal,toast,closeModal,refresh,travel,dayModal,starterModal } from './ui.js';
import { figInit } from './figstore.js';
import * as FB from './figbake.js';
import { dayRollover,rotateB,boostBuild,building,buildLeft,dayScore,moveB } from './game.js';
import { audioInit,ambience,music,audioOpts,audioSuspend } from './audio.js';
import { customInit,resumeVideos } from './custom.js';
import { startTD,tdActive,exitTD,tdTest } from './td3d.js';
window.__aq={ FB, dayRollover, rotateB, boostBuild, building, buildLeft, dayScore, moveB, dayModal, S:()=>S, G, newWorld, tdTest, travel, offline, awayModal, enterWorld, addXp, save, fresh, place, upgrade, hire, startEvent, cur, iso, screenOf, fitCam, canPlace, buyLand, spawnVisitor, land };
let running=false, last=performance.now(), loaded=false;
async function boot(){ loaded=load(); await SP.preload(); await customInit(); await prebakeCast(); await figInit(); initGame(document.getElementById('game')); initUI(openTD); refresh();
  try{ const tc=document.getElementById('t-3d'); if(tc){ const r=startTitle2D(tc); if(!r) tc.remove(); else document.getElementById('title').classList.add('has3d'); } }catch(e){ console.warn(e); }
  const t=document.getElementById('title'); const cont=document.getElementById('t-cont'), neu=document.getElementById('t-new');
  if(!loaded||!S.played){ cont.classList.add('hidden'); neu.textContent='Bad eröffnen!'; }
  const go=(isNew)=>{ audioInit(S.opts); audioOpts(S.opts); ambience(S.world); music(S.opts.mus); resumeVideos(); t.classList.add('out'); setTimeout(()=>t.remove(),600);
    if(isNew&&loaded){ fresh(); enterWorld('hallenbad'); refresh(); }
    if(!S.played){ S.played=1; save(); setTimeout(()=>toast('Willkommen im Städtischen Hallenbad „Glück Auf“! Klein, angegammelt – aber DEINS.','gold'),700); setTimeout(()=>toast('Tipp: Spanner antippen = rausschmeißen & Kohle kassieren!',''),4200); }
    else { const sec=(Date.now()-(S.last||Date.now()))/1000; const r=offline(sec); const roll=dayRollover(); const q=[]; if(S.bxpStarter) q.push(cb=>starterModal(cb)); if(roll) q.push(cb=>dayModal(roll,cb)); if(r) q.push(cb=>{ awayModal(r); cb(); }); const next=()=>{ const f=q.shift(); if(f) f(next); }; next(); }
    running=true; last=performance.now(); requestAnimationFrame(loop); };
  cont.onclick=()=>go(false); neu.onclick=()=>{ if(loaded&&S.played&&!neu.dataset.c){ neu.dataset.c=1; neu.textContent='Sicher? Alter Stand wird gelöscht!'; return; } go(true); };
  G.ui.onTravel=(id)=>ambience(id);
  document.addEventListener('visibilitychange',()=>{ if(document.hidden){ save(); audioSuspend(true); } else { audioSuspend(false); resumeVideos(); if(running&&!tdActive()){ const sec=(Date.now()-S.last)/1000; if(sec>120){ const r=offline(sec); if(r) awayModal(r); } } } });
  window.addEventListener('pagehide',()=>save()); window.saveGame=()=>save();
  window.goBack=()=>{ if(tdActive()){ exitTD(false); return true; } const m=document.getElementById('modal'); if(!m.classList.contains('hidden')){ closeModal(); return true; } if(!document.getElementById('drawer').classList.contains('hidden')){ document.getElementById('dr-close').click(); return true; } if(G.build){ document.getElementById('bb-no').click(); return true; } return false; };
  document.getElementById('loading').remove(); }
// 1.4: PS2-Figuren vorbacken (Standbild in 4 Richtungen), Rest wird nebenbei gebacken
async function prebakeCast(){ const ld=document.getElementById('loading'); if(!FB.bakeOK()) return; const ids=['kumpel','oma','touri','zombie','daemonin','teufel','cyborg','tentakel','bademeister','putzfrau','hausmeister','spanner','kalle'];
  await FB.prebake(ids,['stand'],(p)=>{ if(ld) ld.textContent='PS2-Figuren werden gebacken … '+Math.round(p*100)+' %'; }); }
function loop(now){ requestAnimationFrame(loop); const dt=Math.min(0.1,(now-last)/1000); last=now; if(tdActive()) return; tick(dt); render(); }
function openTD(){ document.getElementById('hud').classList.add('hidden'); document.getElementById('game').classList.add('hidden');
  startTD({ onExit:(res,again)=>{ if(res){ S.money+=res.money; addXp(res.xp); save(); if(!again) toast('Turm-Abwehr: +'+fmt(res.xp)+' XP, +'+fmt(res.money)+' Kohle','gold'); } if(!again){ document.getElementById('hud').classList.remove('hidden'); document.getElementById('game').classList.remove('hidden'); ambience(null); ambience(S.world); last=performance.now(); refresh(); } } }); }
boot();
