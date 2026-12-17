// Aquadrom – Benutzeroberfläche
import * as FB20 from './figbake.js';
import { thumb3d } from './view20.js';
import { layout as SLY } from './slide20.js';
import { WORLDS,BUILD,BUILD_ORDER,CATS,STAFF,GUESTS,EVENTS,QUESTS } from './data.js';
import { S,save,cur,worldDef,needXp,landCost,maxLand,newWorld,currentQuest,questStat,count,reset } from './state.js';
import { G,place,upgrade,sell,buyLand,hire,fire,trainStaff,wages,fmt,maxVisitors,entryFee,enterWorld,offline,startEvent,addXp,WD,fitCam,rotateB,building,buildLeft,boostBuild,boostCost,fmtDur,dayScore,dayRollover,ghostStart } from './game.js';
import { openEditor15 } from './editor15.js';
import { needHTML, unlockOK, chipText } from './unlock15.js';
import { newspaperHTML, F as F15 } from './fun15.js';
import { listFigs } from './figstore.js';
import { buildTime,XP_SEC } from './data.js';
import { thumb } from './buildings.js';
import * as SP from './sprites.js';
import * as BK from './bake.js';
import { guestSpec, staffSpec } from './looks.js';
import { sfx,audioOpts,music } from './audio.js';
import { setVolume as musSetVol, setOn as musSetOn } from './music20.js';
import { SLOTS,customItems,setSlot,setCrop,clearSlot } from './custom.js';
import { IC,EVENT_IC } from './icons.js';
import { icon3d } from './icons3d.js';
import { gi } from './icons21.js';
const G21=(n,c)=>'<i class="g21 '+(c||'')+'">'+gi(n)+'</i>';
const $=s=>document.querySelector(s);
const el=(tag,cls,html)=>{ const e=document.createElement(tag); if(cls) e.className=cls; if(html!==undefined) e.innerHTML=html; return e; };
let buildCat='alle', CB={};
export function initUI(cbs){ CB=cbs||{};
  const hud=el('div','','');
  hud.id='hud'; hud.innerHTML=`
   <div id="top-left">
     <div class="pill money" id="p-money">${G21('two-coins','coin')}<b id="v-money">0</b><small id="v-rate"></small></div>
     <div class="pill lvl" id="p-lvl"><div class="lv"><b id="v-lvl">1</b></div><div class="xpbar"><i id="v-xp"></i></div></div>
     <div class="pill" id="p-rep">${G21('round-star','star')}<b id="v-rep">50</b></div>
     <div class="pill" id="p-vis">${G21('person','vis')}<b id="v-vis">0</b><small id="v-cap">/0</small></div>
     <div class="pill" id="p-clean" title="Sauberkeit">${G21('broom','clean')}<b id="v-clean">100%</b></div>
   </div>
   <div id="top-right">
     <button class="ibtn" id="b-day" aria-label="Tagesbilanz">${G21('podium','day')}</button>
     <button class="ibtn" id="b-worlds" aria-label="Welten">${G21('world')}</button>
     <button class="ibtn menu" id="b-menu" aria-label="Menü">${G21('hamburger-menu')}</button>
   </div>
   <div id="quest-chip"></div>
   <div id="event-banner" class="hidden"></div>
   <div id="toasts"></div>
   <div id="bottom-left">
     <button class="mbtn main" id="b-build"><i class="t21 c-build">${gi('crane')}</i><span>Bauen</span></button>
     <button class="mbtn" id="b-staff"><i class="t21 c-staff">${gi('whistle')}</i><span>Personal</span></button>
     <button class="mbtn" id="b-ev"><i class="t21 c-ev">${gi('party-flags')}</i><span>Events</span></button>
     <button class="mbtn" id="b-ego"><i class="t21 c-ego">${gi('swimfins')}</i><span>Ego</span></button>
   </div>
   <div id="menu20" class="hidden"><div class="m20box"><h3>Menü</h3><div class="m20grid">
     <button class="m20" id="b-guests">${IC.photo}<span>Eigene Gäste</span></button>
     <button class="m20" id="b-land">${IC.fence}<span>Erweitern</span></button>
     <button class="m20" id="b-ops"><i class="ic e">🔧</i><span>Betrieb</span></button>
     <button class="m20" id="b-quests">${IC.list}<span>Aufträge</span></button>
     <button class="m20" id="b-book">${IC.book}<span>Sammelbuch</span></button>
     <button class="m20" id="b-paper"><i class="ic e">📰</i><span>Zeitung</span></button>
     <button class="m20" id="b-opts">${IC.gear}<span>Optionen</span></button>
   </div></div></div>
   <div id="sel-panel" class="hidden"></div>
   <div id="build-bar" class="hidden"><button class="cbtn no" id="bb-no">${G21('split-cross')}</button><button class="cbtn rot" id="bb-rot" aria-label="Drehen">${G21('clockwise-rotation')}<span>Drehen</span></button><div id="bb-info"></div><button class="cbtn ok" id="bb-ok">${G21('check-mark')}<span>Bauen</span></button></div>
   <div id="drawer" class="hidden"><div class="tabs" id="dr-tabs"></div><div class="cards" id="dr-cards"></div><button class="close" id="dr-close">${IC.x}</button></div>
   <div id="modal" class="hidden"><div class="mbox"><button class="close" id="m-close">${IC.x}</button><div id="m-body"></div></div></div>`;
  document.body.appendChild(hud); document.body.classList.add('v20','v21');
  // 2.1: Body-Zustände für Layout (Hinweis-Banner nie über offenen Menüs)
  const vis=id=>{ const e=document.getElementById(id); return !!e&&!e.classList.contains('hidden'); }; const syncCls=()=>{ const B=document.body.classList; B.toggle('drawer',vis('drawer')); B.toggle('building',vis('build-bar')); B.toggle('modal21',vis('modal')||vis('menu20')); }; setInterval(syncCls,150); new MutationObserver(syncCls).observe(hud,{subtree:true,attributes:true,attributeFilter:['class']});
  const ic3=()=>{ const map={'b-guests':'photo','b-land':'fence','b-book':'book','b-quests':'list','b-opts':'gear'}; let ok=true; for(const [id,n] of Object.entries(map)){ const b=document.getElementById(id); if(!b||b.querySelector('img.ic3')) continue; const u=icon3d(n); if(!u){ ok=false; continue; } const old=b.querySelector('svg,.ic'); const im=document.createElement('img'); im.className='ic3'; im.src=u; im.alt=''; if(old) old.replaceWith(im); else b.prepend(im); } if(!ok) setTimeout(ic3,300); }; setTimeout(ic3,50);
  $('#b-build').onclick=()=>{ sfx('open'); openDrawer(); }; $('#dr-close').onclick=()=>closeDrawer();
  $('#b-staff').onclick=()=>{ sfx('open'); staffModal(); }; $('#b-guests').onclick=()=>{ sfx('open'); guestsModal(); }; $('#b-land').onclick=()=>{ sfx('open'); landModal(); };
  $('#b-worlds').onclick=()=>{ sfx('open'); worldsModal(); }; $('#b-book').onclick=()=>{ sfx('open'); bookModal(); }; $('#b-quests').onclick=()=>{ sfx('open'); questModal(); }; $('#b-day').onclick=()=>{ sfx('open'); dayModal(); }; $('#b-opts').onclick=()=>{ sfx('open'); optsModal(); };
  $('#b-ev').onclick=()=>{ sfx('open'); CB.events&&CB.events(); }; $('#b-ego').onclick=()=>{ sfx('whistle'); CB.ego&&CB.ego(); }; $('#b-ops').onclick=()=>{ sfx('open'); CB.ops&&CB.ops(); };
  const menu=$('#menu20'); $('#b-menu').onclick=()=>{ sfx('open'); select(null); menu.classList.toggle('hidden'); }; menu.addEventListener('pointerdown',e=>{ if(e.target===menu) menu.classList.add('hidden'); }); menu.addEventListener('click',e=>{ if(e.target.closest('.m20')) menu.classList.add('hidden'); }); $('#b-paper').onclick=()=>{ sfx('open'); CB.paper&&CB.paper(); };
  $('#m-close').onclick=()=>closeModal(); $('#modal').addEventListener('pointerdown',e=>{ if(e.target.id==='modal') closeModal(); });
  $('#bb-no').onclick=()=>{ G.build=null; G.moving=null; $('#build-bar').classList.add('hidden'); openDrawer(); };
  $('#bb-rot').onclick=()=>{ if(!G.build) return; G.build.rot=((G.build.rot||0)+1)&3; sfx('click'); buildGhost(); };
  $('#bb-ok').onclick=()=>{ if(!G.build) return; const b=place(G.build.type,G.build.x,G.build.y,G.build.rot||0); if(b){ const B=BUILD[G.build.type]; if(!(B.cost<=150&&S.money>=B.cost)){ G.build=null; $('#build-bar').classList.add('hidden'); } else { const gs=ghostStart(G.build.type,G.build.rot||0,{x:G.build.x+0.5,y:G.build.y+0.5}); G.build.x=gs.x; G.build.y=gs.y; G.build.placed=true; } buildGhost(); } };
  G.ui={ toast, refresh, select, levelUp, event:eventBanner, buildGhost, world:()=>{ refresh(); closeDrawer(); select(null); }, guestInfo, dayRoll:()=>{ const r=dayRollover(); if(r) dayModal(r); }, moveDone:()=>{ $('#move-hint')&&$('#move-hint').remove(); } };
  refresh(); setInterval(refreshLight,250);
}
export function toast(msg,kind='',dur){ const t=el('div','toast '+kind,msg); $('#toasts').appendChild(t); const d=dur||(kind==='ann'||kind==='ev'?5200:2800); setTimeout(()=>t.classList.add('out'),d); setTimeout(()=>t.remove(),d+500); while($('#toasts').children.length>2) $('#toasts').firstChild.remove(); }
function refreshLight(){ if(!S) return; $('#v-money').textContent=fmt(S.money); const n=needXp(S.level); $('#v-lvl').textContent=S.level; $('#v-xp').style.width=Math.min(100,S.xp/n*100)+'%'; $('#v-rep').textContent=Math.round(S.rep); { const dn=(cur().dirt||[]).length; const cl=Math.max(0,100-dn*6); const ce=$('#v-clean'); if(ce){ ce.textContent=cl+'%'; ce.style.color=cl<50?'#ff8a7a':cl<80?'#ffd23f':''; } } $('#v-vis').textContent=G.vis.length; $('#v-cap').textContent='/'+maxVisitors();
  const r=cur().rate||0; $('#v-rate').textContent=r>0.05?'+'+(r*60).toFixed(0)+'/min':'';
  const q=currentQuest(); const chip=$('#quest-chip'); if(q){ const v=questStat(q); if(v>=q.goal){ S.quest++; S.money+=q.money; addXp(q.xp); sfx('win'); toast('Auftrag erledigt: '+q.text+' · +'+fmt(q.money)+' Kohle, +'+q.xp+' XP','good'); save(); }
    chip.innerHTML=`${IC.list}<span>${q.text}</span><b>${Math.min(v,q.goal)}/${q.goal}</b><i style="width:${Math.min(100,v/q.goal*100)}%"></i>`; chip.classList.remove('hidden'); } else chip.classList.add('hidden');
  if(G.event){ const E=EVENTS[G.event.id]; { const eb=$('#event-banner'); if(eb.dataset.ev!==G.event.id){ eb.dataset.ev=G.event.id; toast(EVENTS[G.event.id].name+': '+EVENTS[G.event.id].desc,'ev'); eb.innerHTML=`${EVENT_IC[G.event.id]}<div class="evt"></div><span class="tm"></span>`;  } eb.querySelector('.evt').innerHTML=`<b>${E.name}</b>`; eb.querySelector('.tm').textContent=Math.ceil(G.event.t)+'s'; }
  }
  const land=$('#b-land'); land.classList.toggle('dim',cur().land>=maxLand(WD(),cur().s20));
  if(G.sel){ const b=cur().b.find(x=>x.id===G.sel); if(b) updSel(b); }
  if(G.build){ const B=BUILD[G.build.type]; const bt=buildTime(G.build.type,false); $('#bb-info').innerHTML=`<b>${B.name} <i class="rotb">↻ ${(G.build.rot||0)*90}°</i></b><small>${G.build.err?('<em>'+G.build.err+'</em>'):'Tippe aufs Feld zum Platzieren · '+fmt(B.cost)+' Kohle'+(bt?' · Bauzeit ca. '+fmtDur(bt):' · sofort fertig')}</small>`; $('#bb-ok').classList.toggle('dis',!!G.build.err||S.money<B.cost); } }
export function refresh(){ refreshLight(); if(!$('#drawer').classList.contains('hidden')) fillCards(); }
function eventBanner(){ const b=$('#event-banner'); if(G.event){ b.classList.remove('hidden'); refreshLight(); } else b.classList.add('hidden'); }
function levelUp(l){ const unl=BUILD_ORDER.filter(k=>BUILD[k].lvl===l).map(k=>BUILD[k].name); const st=Object.entries(STAFF).filter(([k,v])=>v.lvl===l).map(([k,v])=>v.name); const wl=[]; const g=GUESTS.filter(x=>x.lvl===l).map(x=>x.name);
  const parts=[...unl,...st,...wl.map(n=>'Welt: '+n)]; const d=el('div','lvlup',`<div class="lv-in"><small>AUFGESTIEGEN!</small><b>LEVEL ${l}</b>${parts.length?'<p>Neu: '+parts.join(' · ')+'</p>':''}${g.length?'<p class="g">Neue Stammgäste: '+g.join(', ')+'</p>':''}</div>`); document.body.appendChild(d); setTimeout(()=>d.classList.add('out'),3300); setTimeout(()=>d.remove(),3900); refresh(); }
function guestInfo(v,gd){ }
// ----- Bau-Schublade -----
function openDrawer(){ select(null); $('#drawer').classList.remove('hidden'); $('#bottom-left').classList.add('hidden'); const tabs=$('#dr-tabs'); tabs.innerHTML=''; for(const [k,n] of Object.entries(CATS)){ const t=el('button','tab'+(k===buildCat?' on':''),n); t.onclick=()=>{ buildCat=k; sfx('click'); openDrawer(); }; tabs.appendChild(t); } fillCards(); }
function closeDrawer(){ $('#drawer').classList.add('hidden'); if(!G.build){ $('#bottom-left').classList.remove('hidden'); } }
function fillCards(){ const box=$('#dr-cards'); const sl=box.scrollLeft; box.innerHTML=''; const wd=WD();
  for(const k of BUILD_ORDER){ const B=BUILD[k]; if(buildCat!=='alle'&&B.cat!==buildCat) continue; if(B.worlds&&!B.worlds.includes(S.world)&&S.world!=='liminal') continue; const locked=S.level<B.lvl; const poor=S.money<B.cost;
    const c=el('button','card'+(locked?' locked':poor?' poor':''),`<canvas width="200" height="150"></canvas><b>${B.name}</b><span class="cost">${locked?IC.lock+' Level '+B.lvl:IC.coin+fmt(B.cost)}</span>`); c.dataset.type=k;
    c.onclick=()=>{ if(locked){ toast(B.name+' gibt’s ab Level '+B.lvl,'bad'); sfx('bad'); return; } if(poor){ toast('Zu wenig Kohle für '+B.name,'bad'); sfx('bad'); return; } sfx('click'); const gs=ghostStart(k,0); G.build={type:k,x:gs.x,y:gs.y,placed:true,rot:0}; closeDrawer(); $('#build-bar').classList.remove('hidden'); $('#bottom-left').classList.add('hidden'); $('#b-td')?.classList.add('hidden'); buildGhost(); };
    box.appendChild(c); const cv=c.querySelector('canvas'); thumb20(cv,k,1,wd); if(locked) c.title=B.desc; }
  box.scrollLeft=sl; }
function buildGhost(){ if(!G.build){ $('#build-bar').classList.add('hidden'); $('#bottom-left').classList.remove('hidden'); } refreshLight(); }
// ----- Auswahl -----
function select(b){ const p=$('#sel-panel'); document.body.classList.toggle('selopen',!!b); if(!b){ p.classList.add('hidden'); G.sel=null; return; } closeDrawer(); p.classList.remove('hidden'); p.dataset.id=b.id; p.innerHTML=''; updSel(b,true); }
function siteSel(b,force){ const p=$('#sel-panel'); const B=BUILD[b.type]; const left=buildLeft(b); const cost=boostCost(b); const key='site:'+b.id+':'+Math.ceil(left)+':'+Math.floor(S.bxp||0)+':'+(b.rot||0); if(!force&&p.dataset.key===key) return; p.dataset.key=key; p.classList.add('siteP'); const tot=Math.max(1,(b.buildEnd-b.buildStart)/1000); const prog=Math.min(1,Math.max(0,1-left/tot));
  p.innerHTML=`<canvas width="240" height="170"></canvas><div class="sp-h"><b>${IC.build} Baustelle: ${B.name}</b><small>Wird gebaut – auch wenn du offline bist</small></div>
   <div class="site"><div class="sbar"><i style="width:${(prog*100).toFixed(1)}%"></i></div><div class="stime"><b id="site-left">${fmtDur(left)}</b><small>noch</small></div></div>
   <div class="sp-btns"><button class="abtn up boost ${(S.bxp||0)<1?'dis':''}" id="sp-boost">⚡<span>Beschleunigen<br><b>(mit Tages-XP)</b></span><em>${Math.min(cost,Math.floor(S.bxp||0))} von ${Math.floor(S.bxp||0)} XP · ${cost} = sofort</em></button>
   <button class="abtn" id="sp-rot"><i class="rgl">⟳</i><span>Drehen</span></button><button class="abtn" id="sp-move">${IC.move}<span>Verschieben</span></button></div><button class="close" id="sp-close">${IC.x}</button>`;
  thumb20(p.querySelector('canvas'),b.type,1,WD());
  p.querySelector('#sp-boost').onclick=()=>{ const u=boostBuild(b); if(u){ toast('⚡ '+u+' Tages-XP eingesetzt'+(building(b)?' · noch '+fmtDur(buildLeft(b)):' · fertig!'),'good'); } const bb=cur().b.find(x=>x.id===b.id); if(bb) select(bb); else select(null); };
  p.querySelector('#sp-rot').onclick=()=>{ if(rotateB(b)) siteSel(b,true); };
  p.querySelector('#sp-move').onclick=()=>startMove(b);
  p.querySelector('#sp-close').onclick=()=>select(null); }
function startMove(b){ G.moving=b; $('#sel-panel').classList.add('hidden'); const h=el('div','move-hint',`${IC.move}<span>Tippe auf einen freien Platz – <b>${BUILD[b.type].name}</b> wird kostenlos verschoben</span><button class="sbtn sm" id="mh-x">Abbrechen</button>`); h.id='move-hint'; $('#move-hint')&&$('#move-hint').remove(); document.getElementById('hud').appendChild(h); h.querySelector('#mh-x').onclick=()=>{ G.moving=null; h.remove(); select(b); }; }
function updSel(b,force){ if(building(b)) return siteSel(b,force); const p=$('#sel-panel'); p.classList.remove('siteP'); const B=BUILD[b.type]; const L=b.lvl, max=B.levels.length; const key=b.id+':'+L+':'+(S.money>=(B.up[L]||0))+':'+(b.broken?1:0)+':'+Math.round((b.q||0)*20)+':'+(b.rot||0)+':'+(cur().open===false?'c':'o')+':'+b.w+'x'+b.h+':'+b.x+','+b.y+':'+(b.slide?b.slide.segs.join('')+(b.slide.land||''):''); if(!force&&p.dataset.key===key) return; p.dataset.key=key;
  const stats=[]; if(B.cap) stats.push(['Plätze',Math.ceil(B.cap*(1+(L-1)*0.25))]); if(B.joy) stats.push(['Spaß',Math.round(B.joy*(1+(L-1)*0.5))]); if(B.fee) stats.push(['Umsatz',fmt(B.fee*(1+(L-1)*0.5))+'/Gast']); if(B.pool) stats.push(['Wasser',Math.round(b.q*100)+'%']); if(b.type==='kasse') stats.push(['Eintritt',entryFee().toFixed(1).replace('.',',')]); if(B.filter) stats.push(['Filter','+'+L]);
  const sellV=Math.round((B.cost+B.up.slice(1,L).reduce((a,v)=>a+v,0))*0.5);
  p.innerHTML=`<canvas width="240" height="170"></canvas><div class="sp-h"><b>${B.name}</b><small>Stufe ${L}/${max} · ${B.levels[L-1]}</small></div><p class="desc">${B.desc}</p>
   <div class="stats">${stats.map(s=>`<span><small>${s[0]}</small><b>${s[1]}</b></span>`).join('')}</div>
   ${b.broken?'<div class="warn">Kaputt! Antippen im Bad = reparieren</div>':''}
   <div class="sp-btns">${L<max?`<button class="abtn up ${S.money<B.up[L]?'dis':''}" id="sp-up">${IC.up}<span>Ausbauen<br><b>${fmt(B.up[L])}</b></span><em>→ ${B.levels[L]}</em></button>`:'<div class="maxed">MAX</div>'}
   ${B.noSell?'':`<button class="abtn" id="sp-rot"><i class="rgl">⟳</i><span>Drehen</span></button><button class="abtn" id="sp-move">${IC.move}<span>Verschieben</span></button><button class="abtn sell" id="sp-sell">${IC.sell}<span>Verkaufen<br><b>+${fmt(sellV)}</b></span></button>`}</div><button class="close" id="sp-close">${IC.x}</button>`; if(b.type==='kasse'){ const bx=p.querySelector('.sp-btns'); if(cur().open===false){ const ob=el('button','abtn openb','🎉<span>Bad eröffnen!</span>'); ob.id='sp-open'; ob.onclick=()=>{ CB.openBath&&CB.openBath(); select(null); }; p.insertBefore(ob,bx); } } if(b.type==='rbau'&&!building(b)){ const sl=b.slide||{segs:[]}; const L=SLY(b); const lb=sl.land; const rz=el('div','sl20','<small>Rutsche bauen · '+(lb?'fertig! '+sl.segs.length+' Rutschenteile verbaut':(sl.segs.length?sl.segs.length+(sl.segs.length===1?' Teil':' Teile')+' verbaut · noch '+L.h.toFixed(1).replace('.',',')+' m bis unten':'noch kein Teil – tipp unten ein Stück an · '+L.h.toFixed(1).replace('.',',')+' m bis unten'))+'</small><div class="slg">'+(lb?'':'<button data-k="g">⬆<i>Gerade</i></button><button data-k="l">↰<i>Kurve</i></button><button data-k="r">↱<i>Kurve</i></button><button data-k="f">⤵<i>Gefälle</i></button><button data-k="land" class="lnd">🏊<i>Landebecken</i></button>')+'<button data-k="back" class="bk">↩<i>'+(lb?'Becken weg':'Zurück')+'</i></button></div>'+(lb?'<button class="abtn ego20" data-k="ego">🛝<span>Selbst rutschen (Ego)</span></button>':'')); rz.onclick=e=>{ const t=e.target.closest('button'); if(!t) return; const k=t.dataset.k; let ok=false; if(k==='back') ok=CB.slideBack(b); else if(k==='land') ok=CB.slideLand(b); else if(k==='ego'){ select(null); CB.egoSlide(b); return; } else ok=CB.slideSeg(b,k); if(ok) updSel(b,true); }; p.insertBefore(rz,p.querySelector('.sp-btns')); } if(CB.resizable&&CB.resizable(b)){ const rz=el('div','rz20','<small>Becken erweitern · '+fmt(CB.tileCost(b))+' pro Feld</small><div class="rzg"><button data-d="n">⬆<i>+1</i></button><button data-d="w">⬅<i>+1</i></button><b>'+b.w+'×'+b.h+'</b><button data-d="e">➡<i>+1</i></button><button data-d="s">⬇<i>+1</i></button></div><label class="rzm"><input type="checkbox" id="rz-shr"'+(G.rzShrink?' checked':'')+'> verkleinern</label>'); rz.onclick=e=>{ const t=e.target.closest('button'); if(!t) return; if(CB.resize(b,t.dataset.d,!G.rzShrink)) updSel(b,true); }; rz.onchange=e=>{ G.rzShrink=e.target.checked; updSel(b,true); }; p.insertBefore(rz,p.querySelector('.sp-btns')); if(G.rzShrink) rz.querySelectorAll('i').forEach(i=>i.textContent='−1'); } if(CB.shopFor&&CB.shopFor(b)){ const sb=el('button','abtn shopb','⚙️<span>Preise & Einstellungen</span>'); sb.id='sp-shop'; sb.onclick=()=>CB.shop(b); p.insertBefore(sb,p.querySelector('.sp-btns')); }
  thumb20(p.querySelector('canvas'),b.type,L,WD());
  const u=p.querySelector('#sp-up'); if(u) u.onclick=()=>{ upgrade(b); updSel(b,true); };
  const mv=p.querySelector('#sp-move'); if(mv) mv.onclick=()=>startMove(b);
  const ro=p.querySelector('#sp-rot'); if(ro) ro.onclick=()=>{ if(rotateB(b)){ toast('Gedreht: '+((b.rot||0)*90)+'°','good'); updSel(b,true); } };
  const sl=p.querySelector('#sp-sell'); if(sl) sl.onclick=()=>{ if(sl.dataset.c){ sell(b); select(null); } else { sl.dataset.c=1; sl.querySelector('span').innerHTML='Sicher?<br><b>+'+fmt(sellV)+'</b>'; } };
  p.querySelector('#sp-close').onclick=()=>select(null); }
// ----- Modal -----
function modal(html,cls=''){ $('#modal').classList.remove('hidden'); $('#modal .mbox').className='mbox '+cls; $('#m-body').innerHTML=html; $('#m-body').scrollTop=0; G.paused=false; return $('#m-body'); }
export function closeModal(){ $('#modal').classList.add('hidden'); }
function portrait(cv,look,o={}){ const c=cv.getContext('2d'); c.setTransform(1,0,0,1,0,0); c.imageSmoothingEnabled=true; c.imageSmoothingQuality='high'; const W=cv.width,H=cv.height; c.clearRect(0,0,W,H);
  const mon=look&&GUESTS_MONSTER.includes(look.id); const bgs=o.locked?['#2a2f3a','#14161c','#3a3f4a']:o.staff?['#ffb35a','#ff3f8a','#59ffe9']:mon?['#2a0a5a','#c03bff','#59ffe9']:['#7a5ad8','#ff9ad5','#ffe0b8'];
  const g=c.createLinearGradient(0,0,0,H); g.addColorStop(0,bgs[0]); g.addColorStop(0.62,bgs[1]); g.addColorStop(1,bgs[0]); c.fillStyle=g; c.fillRect(0,0,W,H);
  if(!o.locked){ c.save(); c.globalAlpha=0.9; for(let i=0;i<14;i++){ const x=((i*53)%97)/97*W, y=((i*31)%61)/61*H*0.55; c.fillStyle='rgba(255,255,255,0.7)'; c.fillRect(x,y,1.5,1.5); } c.restore();
    c.save(); c.translate(0,H*0.78); c.transform(1,0,-0.5,0.35,0,0); for(let j=0;j<4;j++) for(let i=-2;i<10;i++){ c.fillStyle=(i+j)%2?'rgba(255,255,255,0.35)':'rgba(89,255,233,0.28)'; c.fillRect(i*W/6,j*W/6,W/6,W/6); } c.restore();
    c.save(); c.strokeStyle=bgs[2]; c.lineWidth=Math.max(2,W*0.03); c.shadowColor=bgs[2]; c.shadowBlur=W*0.08; c.beginPath(); c.ellipse(W/2,H*0.4,W*0.36,W*0.36,0,0,Math.PI*2); c.stroke(); c.restore(); }
  c.save(); c.globalAlpha=0.08; c.fillStyle='#fff'; c.translate(W/2,H*0.4); for(let i=0;i<10;i++){ c.rotate(Math.PI/5); c.beginPath(); c.moveTo(0,0); c.lineTo(W,-W*0.16); c.lineTo(W,W*0.16); c.fill(); } c.restore();
  const pid=o.staff?(o.staff==='roboter'?null:o.staff==='security'?'kalle':o.staff):(look&&look.id)||'kumpel'; let im=o.staff==='roboter'?SP.img('b_robot'):(SP.portrait(pid)||(FB20.portrait&&FB20.portrait(pid))||SP.portrait('kumpel'));
  if(im){ let src=im; if(o.locked){ const t=document.createElement('canvas'); t.width=im.width; t.height=im.height; const x=t.getContext('2d'); x.drawImage(im,0,0); x.globalCompositeOperation='source-in'; x.fillStyle='#0a0c12'; x.fillRect(0,0,t.width,t.height); src=t; }
    if(o.staff==='roboter'){ const k=Math.min(W/im.width,H/im.height)*0.85; c.drawImage(src,(W-im.width*k)/2,(H-im.height*k)/2+H*0.04,im.width*k,im.height*k); } else { const k=Math.max(W/im.width,H/im.height)*1.02; c.drawImage(src,(W-im.width*k)/2,H-im.height*k,im.width*k,im.height*k); }
    if(o.locked){ c.fillStyle='#ffd23f'; c.font=`${Math.round(H*0.32)}px Lilita`; c.textAlign='center'; c.textBaseline='middle'; c.lineWidth=4; c.strokeStyle='#120c1e'; c.strokeText('?',W/2,H*0.45); c.fillText('?',W/2,H*0.45); } }
  c.fillStyle='rgba(0,0,0,0.12)'; for(let y=0;y<H;y+=3) c.fillRect(0,y,W,1); const vg=c.createRadialGradient(W/2,H/2,W*0.3,W/2,H/2,W*0.85); vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(10,0,30,0.45)'); c.fillStyle=vg; c.fillRect(0,0,W,H);
  c.lineWidth=Math.max(3,W/30); c.strokeStyle='#120c1e'; c.strokeRect(0,0,W,H); c.strokeStyle='rgba(255,255,255,0.35)'; c.lineWidth=2; c.strokeRect(c.lineWidth+2,c.lineWidth+2,W-2*(c.lineWidth+2),H-2*(c.lineWidth+2)); }
const GUESTS_MONSTER=['alien','okto','glibber','geist','zombie','daemonin','teufel','zauberer','cyborg','tentakel','fischkopp','auge','traumbm','wolkenfee'];
const FEM_IDS=['oma','influ','nixe','alien','daemonin','wolkenfee'];
const EV_PORT={ hitze:{id:'daemonin',fem:true}, algen:{id:'zombie'}, kinder:{id:'touri'}, amt:{staff:'hausmeister'}, vip:{id:'teufel'} };
function staffModal(){ const W=cur(); const rows=Object.entries(STAFF).map(([k,D])=>{ const n=W.staff[k]||0, L=W.staffLvl[k]||1, locked=S.level<D.lvl; const cost=Math.round(D.cost*(1+n*0.8)); const tc=Math.round(D.cost*1.5*L);
    return `<div class="srow ${locked?'locked':''}"><canvas width="180" height="220" data-st="${k}"></canvas><div class="si"><b>${D.name}</b><small class="perk">${D.perk}</small><p>${D.desc}</p><small>Lohn: ${D.wage}/min · Stufe ${L}/3</small></div>
     <div class="sc"><div class="cnt">${[0,1,2].map(i=>`<i class="${i<n?'on':''}"></i>`).join('')}</div>${locked?`<div class="lk">${IC.lock} Level ${D.lvl}</div>`:`<button class="abtn up ${S.money<cost||n>=3?'dis':''}" data-hire="${k}">Einstellen<br><b>${n>=3?'voll':fmt(cost)}</b></button>${n?`<button class="abtn" data-train="${k}" ${L>=3?'disabled':''}>Schulen<br><b>${L>=3?'MAX':fmt(tc)}</b></button><button class="abtn sell sm" data-fire="${k}">Entlassen</button>`:''}`}</div></div>`; }).join('');
  const m=modal(`<h2>${IC.whistle} Personal · ${WD().name}</h2><p class="sub">Löhne gesamt: <b>${wages().toFixed(1).replace('.',',')} Kohle/min</b> · Personal arbeitet auch, wenn du offline bist.</p><div class="slist">${rows}</div>`,'wide');
  m.querySelectorAll('canvas[data-st]').forEach(cv=>{ const k=cv.dataset.st; portrait(cv,null,{staff:k,fem:k==='putzfrau'});});
  m.querySelectorAll('[data-hire]').forEach(b=>b.onclick=()=>{ hire(b.dataset.hire); staffModal(); }); m.querySelectorAll('[data-train]').forEach(b=>b.onclick=()=>{ trainStaff(b.dataset.train); staffModal(); }); m.querySelectorAll('[data-fire]').forEach(b=>b.onclick=()=>{ fire(b.dataset.fire); staffModal(); }); }
function landModal(){ const wd=WD(), W=cur(); const mx=maxLand(wd,W.s20); const cost=landCost(wd,W.land);
  modal(`<h2>${IC.fence} Grundstück erweitern</h2><p class="sub">${wd.name}: Ausbaustufe ${W.land}/${mx}</p><div class="landbar"><i style="width:${W.land/mx*100}%"></i></div><p>${W.land>=mx?'Mehr Platz gibt’s hier nicht. Das Amt sagt nein.':'Mehr Fläche = mehr Becken, mehr Liegen, mehr Pommes. Der Bauzaun wandert weiter.'}</p>${W.land<mx?`<button class="bigbtn ${S.money<cost?'dis':''}" id="land-go">${IC.coin} Erweitern für ${fmt(cost)}</button>`:''}`);
  const b=$('#land-go'); if(b) b.onclick=()=>{ buyLand(); landModal(); fitCam(); }; }
function worldsModal(){ const owned=Object.keys(S.worlds).length; const cards=WORLDS.map((w,i)=>{ const own=!!S.worlds[w.id], here=S.world===w.id, canLvl=unlockOK(w), can=canLvl&&S.money>=w.cost;
    return `<div class="wcard ${own?'own':''} ${here?'here':''}"><img src="${w.img}" alt=""><div class="wi"><b>${i+1}. ${w.name}</b><small>${w.sub}</small><p>${w.blurb}</p>${own?(here?'<span class="tag">Du bist hier</span>':`<button class="abtn up" data-go="${w.id}">Hinreisen</button>`):(canLvl?`<button class="abtn up ${can?'':'dis'}" data-buy="${w.id}">Eröffnen<br><b>${fmt(w.cost)}</b></button>`:`<div class="lk">${IC.lock} gesperrt · ${fmt(w.cost)} Kohle</div>${needHTML(w)}`)}</div></div>`; }).join('');
  const m=modal(`<h2>${IC.globe} Deine Welten</h2><p class="sub">Neue Welten öffnen erst, wenn <b>Bad-Wert UND Gästezahl</b> stimmen. Fortschritt: <b>${owned}/5 Welten</b> · Level ${S.level}${S.worlds.liminal?' · Sandbox frei: Im Liminal-Bad sind ALLE Gebäude baubar':''}</p><div class="progress5">${WORLDS.map((w,i)=>`<span class="${S.worlds[w.id]?'on':''}">${i+1}</span>`).join('<i></i>')}</div><div class="wgrid">${cards}</div>`,'wide');
  m.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{ closeModal(); travel(b.dataset.go); });
  m.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{ const w=WORLDS.find(x=>x.id===b.dataset.buy); if(S.money<w.cost){ toast('Zu wenig Kohle!','bad'); sfx('bad'); return; } S.money-=w.cost; S.worlds[w.id]=newWorld(w.id); addXp(100); sfx('level'); toast(w.name+' eröffnet!','gold'); closeModal(); travel(w.id); }); }
export function travel(id){ const f=$('#fade'); f.classList.add('on'); setTimeout(()=>{ enterWorld(id); save(); f.classList.remove('on'); G.ui.onTravel&&G.ui.onTravel(id); },350); }
function bookModal(){ const have=GUESTS.filter(g=>S.collection[g.id]).length; const cards=GUESTS.map((g,i)=>{ const got=S.collection[g.id]; return `<div class="gcard ${got?'':'unk'}"><canvas width="192" height="224" data-g="${i}"></canvas><b>${got?g.name:'???'}</b><small>${got?g.bonus:'ab Level '+g.lvl}</small>${got?`<p>${g.quote}</p>`:''}</div>`; }).join('');
  const own=listFigs(); const oc=own.map((f,i)=>`<div class="gcard own"><canvas width="192" height="224" data-u="${f.id}"></canvas><b>${f.name}</b><small>Eigene Figur</small>${f.quote?`<p>„${f.quote}“</p>`:''}</div>`).join('');
  const m=modal(`<h2>${IC.book} Besucher-Sammelbuch</h2><p class="sub"><b>${have}/${GUESTS.length}</b> Stammgäste entdeckt. Neue Gäste kommen mit höherem Level, neuen Welten und Attraktionen.</p><div class="ggrid">${cards}</div>${own.length?`<h3 class="ownh">Deine eigenen Figuren (${own.length})</h3><div class="ggrid">${oc}</div>`:''}`,'wide');
  m.querySelectorAll('canvas[data-u]').forEach(cv=>portrait(cv,{id:cv.dataset.u},{}));
  m.querySelectorAll('canvas[data-g]').forEach(cv=>{ const g=GUESTS[+cv.dataset.g]; if(S.collection[g.id]) portrait(cv,g,{fem:FEM_IDS.includes(g.id),id:2}); else portrait(cv,g,{fem:FEM_IDS.includes(g.id),locked:true}); }); }
function questModal(){ const rows=QUESTS.map((q,i)=>{ const done=i<S.quest, curq=i===S.quest; const v=curq?Math.min(questStat(q),q.goal):done?q.goal:0; return `<div class="qrow ${done?'done':''} ${curq?'cur':''}"><span class="qi">${done?IC.ok:curq?IC.list:IC.lock}</span><div><b>${curq||done?q.text:'???'}</b><div class="qbar"><i style="width:${v/q.goal*100}%"></i></div></div><small>${IC.coin}${fmt(q.money)} · ${q.xp} XP</small></div>`; }).join('');
  modal(`<h2>${IC.list} Aufträge & Meilensteine</h2><p class="sub">${S.quest}/${QUESTS.length} erledigt</p><div class="qlist">${rows}</div>`); }
function optsModal(){ const o=S.opts; const tg=(k,n,d)=>`<label class="tgl"><input type="checkbox" data-o="${k}" ${o[k]?'checked':''}><span></span><div><b>${n}</b><small>${d}</small></div></label>`;
  const owned=Object.keys(S.worlds).length; const totalB=Object.values(S.worlds).reduce((a,W)=>a+W.b.length,0);
  const m=modal(`<h2>${IC.gear} Optionen</h2><div class="ogrid"><div>
   <h3>Ton</h3>${tg('sfx','Soundeffekte','Platschen, Pfeife, Kasse, Sirene …')}${tg('amb','Atmosphäre','Hallen-Hall, Möwen, Meeresrauschen')}${tg('mus','Musik','Titel-, Welt-, Event- und Eröffnungsmusik')}<div class="optrow20"><span>Musik-Lautstärke</span><input type="range" id="o-musvol" min="0" max="100" value="${Math.round((o.musVol??0.6)*100)}"><b id="o-musvl">${Math.round((o.musVol??0.6)*100)}%</b></div>
   <h3>Darstellung</h3>${tg('fkk','FKK / Oben ohne','Erwachsene Badegäste oben ohne bzw. FKK (echte 3D-Figuren, Aufbau + Ego-Sicht). Personal, VIPs & Prüfer bleiben angezogen.')}${tg('hints','Hinweise','Auftrag oben einblenden')}
   <h3>3D-Modus (Rokid Max 2 · Half-SBS)</h3><div class="modes">${['Aus','Sanft','Mittel','Stark'].map((n,i)=>`<button class="sbtn sm mode ${o.sbs===i?'on':''}" data-m="${i}">${n}</button>`).join('')}</div><small class="hint">Gilt für die Ego-Sicht. Brille auf 3D / Half-SBS stellen.</small>
   </div><div>
   <h3>Fortschritt</h3><div class="prog"><div><small>Welten</small><b>${owned}/5</b></div><div><small>Level</small><b>${S.level}</b></div><div><small>Gebäude</small><b>${totalB}</b></div><div><small>Gäste gesamt</small><b>${fmt(S.stats.visitors)}</b></div><div><small>Spanner raus</small><b>${fmt(S.stats.kicks)}</b></div><div><small>Sammelbuch</small><b>${Object.keys(S.collection).length}/${GUESTS.length}</b></div></div>
   <div class="progress5">${WORLDS.map((w,i)=>`<span class="${S.worlds[w.id]?'on':''}" title="${w.name}">${i+1}</span>`).join('<i></i>')}</div><small class="hint">${WORLDS.map(w=>w.name+(S.worlds[w.id]?' ✓':' (Wert+Gäste)')).join(' · ')}</small>
   <h3>Test & Zeitsprung</h3><p class="hint">Simuliert, als wärst du weg gewesen (Offline-Betrieb).</p><div class="row"><button class="sbtn" data-jump="3600">+1 Stunde</button><button class="sbtn" data-jump="28800">+8 Stunden</button><button class="sbtn" data-ev="amt">Gesundheitsamt rufen</button></div>
   <h3>Spielstand</h3><button class="sbtn danger" id="o-reset">Neues Spiel starten</button><p class="ver">Aquadrom 1.5 · Für Pete · Made in Pott</p></div></div>`,'wide');
  { const r=m.querySelector('#o-musvol'); if(r) r.oninput=()=>{ musSetVol(r.value/100); m.querySelector('#o-musvl').textContent=r.value+'%'; save(); }; }
  m.querySelectorAll('[data-o]').forEach(c=>c.onchange=()=>{ o[c.dataset.o]=c.checked; audioOpts(o); if(c.dataset.o==='mus') musSetOn(o.mus); if(c.dataset.o==='hints') $('#quest-chip').style.display=o.hints?'':'none'; save(); sfx('click'); });
  m.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{ o.sbs=+b.dataset.m; save(); optsModal(); });
  m.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>{ const r=offline(+b.dataset.jump); closeModal(); if(r) awayModal(r); });
  m.querySelectorAll('[data-ev]').forEach(b=>b.onclick=()=>{ closeModal(); startEvent(b.dataset.ev); });
  const rs=$('#o-reset'); rs.onclick=()=>{ if(rs.dataset.c){ reset(); location.reload(); } else { rs.dataset.c=1; rs.textContent='Wirklich ALLES löschen? Nochmal tippen'; } }; }
export function awayModal(r){ const h=Math.floor(r.sec/3600), mi=Math.floor(r.sec%3600/60); const dur=(h?h+' Std. ':'')+mi+' Min.';
  const items=[]; items.push(`<div class="aw good"><b>+${fmt(r.money)}</b><small>Kohle verdient${r.capped?' (max. '+r.capH+' Std.)':''}</small></div>`); if(r.dirt) items.push(`<div class="aw bad"><b>${r.dirt}</b><small>Müllhaufen</small></div>`); if(r.algae) items.push(`<div class="aw bad"><b>${r.algae}</b><small>Becken veralgt</small></div>`); if(r.broken) items.push(`<div class="aw bad"><b>${r.broken}</b><small>Sachen kaputt</small></div>`); if(r.acc) items.push(`<div class="aw bad"><b>${r.acc}</b><small>Unfälle (-${fmt(r.accCost)})</small></div>`);
  const tip=r.dirt||r.algae||r.broken?'Tipp: Putzfrau, Hausmeister, Pool-Roboter und Bademeister halten den Laden auch offline in Schuss.':'Alles sauber geblieben – dein Personal ist Gold wert!';
  modal(`<h2>${IC.clock} Während du weg warst …</h2><p class="sub">Du warst <b>${dur}</b> weg. Der Betrieb lief weiter:</p><div class="awgrid">${items.join('')}</div>${r.worlds.length>1?`<div class="awlist">${r.worlds.map(w=>`<span><b>${w.name}</b> +${fmt(w.money)}${w.dirt?' · '+w.dirt+' Müll':''}${w.algae?' · '+w.algae+' Algen':''}${w.broken?' · '+w.broken+' kaputt':''}</span>`).join('')}</div>`:''}<p class="hint">${tip}</p><button class="bigbtn" id="aw-ok">Ab ins Bad!</button>`);
  $('#aw-ok').onclick=()=>closeModal(); sfx('cash'); refresh(); }
// ----- Eigene Gäste -----
function guestsModal(){ const its=customItems(); const rows=SLOTS.map(s=>{ const it=its[s.id]; return `<div class="cslot" data-s="${s.id}"><div class="prev">${it?'<canvas width="150" height="200"></canvas>':'<div class="empty">'+IC.photo+'</div>'}</div><b>${s.name}</b><small>${it?(it.video?'Video (Schleife)':'Bild (animiert)'):'leer'}</small>
   <label class="sbtn sm file">${it?'Ersetzen':'Bild/Video wählen'}<input type="file" accept="image/*,video/*" data-up="${s.id}"></label>${it?`<button class="sbtn sm" data-crop="${s.id}">Zuschneiden</button><button class="sbtn sm danger" data-del="${s.id}">Entfernen</button>`:''}</div>`; }).join('');
  const figs=listFigs(); const fr=figs.map(f=>`<div class="fslot"><canvas width="120" height="144" data-u="${f.id}"></canvas><b>${f.name}</b><button class="sbtn sm" data-ed="${f.id}">Bearbeiten</button></div>`).join('');
  const m=modal(`<h2>${IC.photo} Eigene Gäste</h2><div class="fe-sec"><div class="fe-head"><div><h3>📸 Gesicht vom Foto auf echte 3D-Figur</h3><p class="sub">Foto wählen → Gesicht ausschneiden → auf eine echte 3D-Figur legen, Hautton angleichen, Körper, Bademode, Haare, Name &amp; Spruch einstellen. Alles offline, gespeichert nur auf deinem Handy. Die Figur lebt danach ihr eigenes Leben im Bad.</p></div><button class="bigbtn" id="fe-new">+ Neuen Gast bauen</button></div>${figs.length?`<div class="fgrid">${fr}</div>`:''}</div><h3>Bilder &amp; Videos auf festen Plätzen</h3><p class="sub">Leg eigene Bilder oder kurze Videos auf feste Plätze. Sie bleiben nur auf deinem Handy (lokal gespeichert), wippen und atmen im Bad und stehen als Aufsteller an Liegen, Becken und Sauna.</p><div class="cgrid">${rows}</div>`,'wide');
  m.querySelectorAll('.cslot').forEach(d=>{ const it=its[d.dataset.s]; const cv=d.querySelector('canvas'); if(it&&cv) drawCrop(cv,it); });
  m.querySelectorAll('canvas[data-u]').forEach(cv=>portrait(cv,{id:cv.dataset.u},{}));
  const done=(id)=>{ guestsModal(); if(id){ toast('Figur gespeichert – sie kommt gleich ins Bad!','gold'); G.spawnCustom&&G.spawnCustom(id); } };
  $('#fe-new').onclick=()=>{ sfx('open'); closeModal(); openEditor15(null,done); }; m.querySelectorAll('[data-ed]').forEach(b=>b.onclick=()=>{ sfx('open'); closeModal(); openEditor15(b.dataset.ed,done); });
  m.querySelectorAll('[data-up]').forEach(inp=>inp.onchange=async()=>{ const f=inp.files&&inp.files[0]; if(!f) return; if(f.size>60*1024*1024){ toast('Datei zu groß (max. 60 MB)','bad'); return; } await setSlot(inp.dataset.up,f); toast('Gespeichert: '+SLOTS.find(s=>s.id===inp.dataset.up).name,'good'); setTimeout(()=>{ guestsModal(); },400); });
  m.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{ await clearSlot(b.dataset.del); guestsModal(); });
  m.querySelectorAll('[data-crop]').forEach(b=>b.onclick=()=>cropModal(b.dataset.crop)); }
function drawCrop(cv,it){ const c=cv.getContext('2d'); const el=it.el; const go=()=>{ const vw=el.videoWidth||el.naturalWidth, vh=el.videoHeight||el.naturalHeight; if(!vw) return; const cr=it.crop||{z:1,ox:0,oy:0}; const dstA=0.75; let sw,sh; if(vw/vh>dstA){ sh=vh/cr.z; sw=sh*dstA; } else { sw=vw/cr.z; sh=sw/dstA; } let sx=Math.max(0,Math.min(vw-sw,(vw-sw)/2+cr.ox*vw*0.5)), sy=Math.max(0,Math.min(vh-sh,(vh-sh)/2+cr.oy*vh*0.5)); c.clearRect(0,0,cv.width,cv.height); c.drawImage(el,sx,sy,sw,sh,0,0,cv.width,cv.height); };
  if(it.video){ const loop=()=>{ if(!cv.isConnected) return; go(); requestAnimationFrame(loop); }; loop(); } else if(el.complete) go(); else el.onload=go; }
function cropModal(slot){ const it=customItems()[slot]; if(!it) return; const cr={...(it.crop||{z:1,ox:0,oy:0})};
  const m=modal(`<h2>Zuschneiden · ${SLOTS.find(s=>s.id===slot).name}</h2><div class="cropw"><canvas width="300" height="400" id="cr-cv"></canvas><div class="crc"><label>Zoom<input type="range" min="1" max="3" step="0.05" value="${cr.z}" data-k="z"></label><label>Links / Rechts<input type="range" min="-1" max="1" step="0.02" value="${cr.ox}" data-k="ox"></label><label>Oben / Unten<input type="range" min="-1" max="1" step="0.02" value="${cr.oy}" data-k="oy"></label><button class="bigbtn" id="cr-ok">Übernehmen</button></div></div>`);
  const cv=$('#cr-cv'); const tmp={...it,crop:cr}; drawCrop(cv,tmp); m.querySelectorAll('input[type=range]').forEach(r=>r.oninput=()=>{ cr[r.dataset.k]=+r.value; tmp.crop=cr; if(!it.video) drawCrop(cv,tmp); });
  $('#cr-ok').onclick=async()=>{ await setCrop(slot,cr); toast('Zuschnitt gespeichert','good'); guestsModal(); }; }

// ----- 1.4: Tagesbilanz (einmal pro Kalendertag + jederzeit über das Menü) -----
export function dayModal(roll,onClose){ const live=!roll; const d=live?S.day:roll.d; const sc=live?dayScore(d):roll.sc; const st='★★★★★'.slice(0,sc.stars)+'☆☆☆☆☆'.slice(0,5-sc.stars);
  const dt=(d.date||'').split('-').reverse().join('.');
  const row=(ic,n,v,cls='')=>`<div class="ds ${cls}"><span>${ic}</span><small>${n}</small><b>${v}</b></div>`;
  const bar=(n,v)=>`<div class="dbar"><small>${n}</small><div><i style="width:${v}%"></i></div><b>${v}%</b></div>`;
  const m=modal(`<h2>${IC.star} Tagesbilanz ${live?'– heute':''} <small>${dt}</small></h2>
   ${newspaperHTML(d,live?F15().log:F15().prevLog,dt)}
   <div class="dstars">${st}</div><p class="sub">${live?'Läuft noch – die Tages-XP gibt’s beim ersten Start am nächsten Tag.':'Dein Bad gestern im Überblick:'}</p>
   <div class="dgrid">${row('👥','Besucher',fmt(d.visitors))}${row('💰','Einnahmen',fmt(d.income))}${row('🥾','Spanner rausgeworfen',fmt(d.kicks))}${row('🧹','Müll weggeräumt',fmt(d.cleans))}${row('🏗️','Fertig gebaut',fmt(d.built||0))}</div>
   <div class="dbars">${bar('Sauberkeit',sc.clean)}${bar('Zufriedenheit',sc.sat)}${bar('Ruf',sc.rep)}${bar('Gesamtwertung',sc.overall)}</div>
   <div class="dxp ${live?'':'gain'}"><b>⚡ ${live?'+'+sc.xp+' Tages-XP (Stand jetzt)':'+'+sc.xp+' Tages-XP gutgeschrieben!'}</b><small>Guthaben: <b>${Math.floor(S.bxp||0)}</b> Tages-XP · 1 XP = ${XP_SEC} s schneller bauen</small></div>
   <button class="bigbtn" id="day-ok">${live?'Weiter':'Einsacken!'}</button>`,'dayM');
  $('#day-ok').onclick=()=>{ closeModal(); onClose&&onClose(); }; if(!live) sfx('win'); refresh(); }
export function news15Modal(onClose){ modal(`<h2>🌊 Neu in Aquadrom 1.5</h2><p class="sub">Das Freibad ist jetzt endgültig ein Irrenhaus – Tower Defense ist raus, dafür:</p><ul class="news15"><li><b>🎪 Event-Angebote</b> mit Minispielen: Senioren-Aquafit, Bauchklatscher-WM, Einöl-Marathon, Aufguss-Duell, Pommes-Wettessen, Entenrennen</li><li><b>👁️ Ego-Sicht</b> – selbst durchs Bad latschen</li><li><b>⚔️ Schnelle Runde</b> gegen das Konkurrenzbad</li><li><b>🏢 Betrieb</b>: Wasser- &amp; Saunatemperatur, Pommes-Salz, Durchsagen, Personal-Laune, Sponsoren</li><li><b>📰 Tageszeitung</b>, Störenfriede, Hausmeister-Pannen, Promi-Besuch</li><li><b>📸 Eigene Gäste</b> komplett neu: Foto → Gesicht → echte 3D-Figur</li><li><b>🔒 Welten</b> brauchen jetzt Bad-Wert <i>und</i> Gästezahl</li></ul><button class="bigbtn" id="n15-ok">Rein ins Wasser!</button>`);
  $('#n15-ok').onclick=()=>{ S.news15=false; save(); closeModal(); onClose&&onClose(); }; sfx('win'); }
export function starterModal(onClose){ const m=modal(`<h2>⚡ Bauzeiten &amp; Tages-XP</h2><p class="sub">Shops und Attraktionen werden jetzt erst als Baustelle hochgezogen – mit Bauzaun, Gerüst und hämmerndem Techniker. Baustelle antippen = Restzeit sehen und mit Tages-XP beschleunigen.</p>
   <div class="dxp gain"><b>🎁 Startguthaben: +150 Tages-XP</b><small>Reicht für ca. ${fmtDur(150*XP_SEC)} Bauzeit. Jeden Tag gibt’s neue XP mit der Tagesbilanz.</small></div><button class="bigbtn" id="st-ok">Einsacken!</button>`);
  $('#st-ok').onclick=()=>{ S.bxpStarter=false; save(); closeModal(); onClose&&onClose(); }; sfx('win'); }
function thumb20(cv,t,l,wd){ if(G.v20&&thumb3d(cv,t,l,wd&&wd.id)) return; thumb(cv,t,l,wd); }
