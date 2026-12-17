// Aquadrom – Start
import { BUILD as BUILD20 } from './data.js';
import { RESIZABLE, tileCost, resizePool } from './game.js';
import { worldMusic, play as playMusic } from './music20.js';
import { openBath } from './open20.js';
import { shopFor, shopModal } from './shop20.js';
import './slideui20.js';
import { slideAddSeg, slideRemoveSeg, slideAddLand } from './game.js';
import { S,load,save,fresh } from './state.js';
import { resize,G,initGame,tick,render,offline,addXp,enterWorld,fmt,place,upgrade,hire,startEvent,screenOf,fitCam,canPlace,buyLand,spawnVisitor,land } from './game.js';
import { cur, newWorld } from './state.js';
import { startTitle2D } from './title2d.js';
import * as SP from './sprites.js';
import { iso } from './art.js';
import { initUI,awayModal,toast,closeModal,refresh,travel,dayModal,starterModal,news15Modal } from './ui.js';
import { figInit } from './figstore.js';
import { preload21 } from './models21.js';
import * as FB from './figbake.js';
import { dayRollover,rotateB,boostBuild,building,buildLeft,dayScore,moveB } from './game.js';
import { audioInit,ambience,music,audioOpts,audioSuspend } from './audio.js';
import { customInit,resumeVideos } from './custom.js';
import * as F15 from './fun15.js';
import * as U15 from './unlock15.js';
import { offersModal, book as bookOffer, playFor, OFFERS } from './offers15.js';
import { startEgo,stopEgo,egoActive } from './ego15.js';
import { opsModal,paperModal } from './ops15.js';
import { openEditor15 } from './editor15.js';
import { runMini } from './minigames15.js';
window.__aq={ BUILD:BUILD20, F15, U15, bookOffer, playFor, OFFERS, egoActive, openEditor15, FB, dayRollover, rotateB, boostBuild, building, buildLeft, dayScore, moveB, dayModal, S:()=>S, G, newWorld, travel, runMini, offersModal, startEgo, stopEgo, opsModal, paperModal, offline, awayModal, enterWorld, addXp, save, fresh, place, upgrade, hire, startEvent, cur, iso, screenOf, fitCam, canPlace, buyLand, spawnVisitor, land };
let running=false, last=performance.now(), loaded=false;
document.addEventListener('pointerdown',()=>{ if(document.getElementById('title')) playMusic('title'); },{once:true});
async function boot(){ loaded=load(); await SP.preload(); await customInit(); await prebakeCast(); await figInit(); initGame(document.getElementById('game')); initUI({ events:()=>offersModal(), ego:()=>startEgo(), ops:()=>opsModal(), resizable:b=>RESIZABLE.includes(b.type), tileCost:b=>tileCost(b), resize:(b,d,g)=>resizePool(b,d,g), slideSeg:(b,k)=>slideAddSeg(b,k), slideBack:b=>slideRemoveSeg(b), slideLand:b=>slideAddLand(b), egoSlide:b=>{ window.__egoRide=b.id; startEgo(); }, openBath:()=>openBath(), shopFor:b=>shopFor(b), shop:b=>shopModal(b), paper:()=>paperModal() }); refresh();
  try{ const tc=document.getElementById('t-3d'); if(tc){ const r=startTitle2D(tc); if(!r) tc.remove(); else document.getElementById('title').classList.add('has3d'); } }catch(e){ console.warn(e); }
  const t=document.getElementById('title'); const cont=document.getElementById('t-cont'), neu=document.getElementById('t-new');
  if(!loaded||!S.played){ cont.classList.add('hidden'); neu.textContent='Bad eröffnen!'; }
  const go=(isNew)=>{ audioInit(S.opts); audioOpts(S.opts); ambience(S.world); worldMusic(S.world); clearInterval(window.__musT); window.__musT=setInterval(()=>{ playMusic(G.mini?'mini':(G.event?'event':S.world)); },1000); resumeVideos(); t.classList.add('out'); setTimeout(()=>t.remove(),600);
    if(isNew&&loaded){ fresh(); enterWorld('hallenbad'); refresh(); }
    if(!S.played){ S.played=1; save(); setTimeout(()=>toast('Willkommen im Städtischen Hallenbad „Glück Auf“! Klein, angegammelt – aber DEINS.','gold'),700); setTimeout(()=>toast('Tipp: Spanner antippen = rausschmeißen & Kohle kassieren!',''),4200); }
    else { const sec=(Date.now()-(S.last||Date.now()))/1000; const r=offline(sec); const roll=dayRollover(); const q=[]; if(S.bxpStarter) q.push(cb=>starterModal(cb)); if(S.news15) q.push(cb=>news15Modal(cb)); if(roll) q.push(cb=>dayModal(roll,cb)); if(r) q.push(cb=>{ awayModal(r); cb(); }); const next=()=>{ const f=q.shift(); if(f) f(next); }; next(); }
    running=true; last=performance.now(); requestAnimationFrame(loop); };
  cont.onclick=()=>go(false); neu.onclick=()=>{ if(loaded&&S.played&&!neu.dataset.c){ neu.dataset.c=1; neu.textContent='Sicher? Alter Stand wird gelöscht!'; return; } go(true); };
  G.ui.onTravel=(id)=>ambience(id);
  document.addEventListener('visibilitychange',()=>{ if(document.hidden){ save(); audioSuspend(true); } else { audioSuspend(false); resumeVideos(); if(running){ const sec=(Date.now()-S.last)/1000; if(sec>120){ const r=offline(sec); if(r) awayModal(r); } } } });
  window.addEventListener('pagehide',()=>save()); window.saveGame=()=>save();
  window.goBack=()=>{ if(document.getElementById('mini15')) return true; if(document.getElementById('ed15')){ document.querySelector('#ed15 [data-x]')?.click(); return true; } if(egoActive()){ stopEgo(); return true; } const m=document.getElementById('modal'); if(!m.classList.contains('hidden')){ closeModal(); return true; } if(!document.getElementById('drawer').classList.contains('hidden')){ document.getElementById('dr-close').click(); return true; } if(G.build){ document.getElementById('bb-no').click(); return true; } return false; };
  document.getElementById('loading').remove(); }
// 1.5: fertig gebackene echte 3D-Figuren laden (kein Backen beim Start/zur Laufzeit), 3D-Modelle für eigene Gäste/Ego-Sicht im Hintergrund
async function prebakeCast(){ const ld=document.getElementById('loading'); if(ld) ld.textContent='Badegäste duschen vor …'; await Promise.all([FB.loadAtlas(),SP.loadPortraits15(),preload21().catch(e=>console.warn('glb',e))]); }
// 1.5: dynamische Auflösung – fällt die Bildrate dauerhaft, wird die Render-Auflösung stufenweise gesenkt (flüssig statt scharf-ruckelig)
const perfW={n:0,sum:0,t0:0};
function perfWatch(ms){ if(document.hidden||window.__noAdapt) return; perfW.n++; perfW.sum+=ms; if(perfW.n>=120){ const avg=perfW.sum/perfW.n; perfW.n=0; perfW.sum=0; const cap=G.dprCap||Math.min(window.devicePixelRatio||1,2); if(avg>21&&cap>(G.v20?1:1.25)){ G.dprCap=Math.max(G.v20?1:1.25,cap-0.25); resize(); } else if(avg<14&&cap<2&&(window.devicePixelRatio||1)>cap){ G.dprCap=Math.min(2,cap+0.25); resize(); } } }
function loop(now){ requestAnimationFrame(loop); const raw=now-last; const dt=Math.min(0.1,raw/1000); last=now; if(G.mode3d) { G.mode3d(dt); return; } tick(dt); render(); perfWatch(raw); }
boot();
