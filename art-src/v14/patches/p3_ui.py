p='www/js/ui.js'; s=open(p).read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(a[:100],s.count(a)); s=s.replace(a,b)
rep("import { G,place,upgrade,sell,buyLand,hire,fire,trainStaff,wages,fmt,maxVisitors,entryFee,enterWorld,offline,startEvent,addXp,WD,fitCam } from './game.js';",
    "import { G,place,upgrade,sell,buyLand,hire,fire,trainStaff,wages,fmt,maxVisitors,entryFee,enterWorld,offline,startEvent,addXp,WD,fitCam,rotateB,building,buildLeft,boostBuild,boostCost,fmtDur,dayScore,dayRollover } from './game.js';\nimport { openEditor } from './editor.js';\nimport { listFigs } from './figstore.js';\nimport { buildTime,XP_SEC } from './data.js';")
rep("     <button class=\"ibtn\" id=\"b-quests\" aria-label=\"Aufträge\">${IC.list}<small>Aufträge</small></button>",
    "     <button class=\"ibtn\" id=\"b-day\" aria-label=\"Tagesbilanz\">${IC.star}<small>Tagesbilanz</small></button>\n     <button class=\"ibtn\" id=\"b-quests\" aria-label=\"Aufträge\">${IC.list}<small>Aufträge</small></button>")
rep("<div id=\"build-bar\" class=\"hidden\"><button class=\"cbtn no\" id=\"bb-no\">${IC.x}</button><div id=\"bb-info\"></div>",
    "<div id=\"build-bar\" class=\"hidden\"><button class=\"cbtn no\" id=\"bb-no\">${IC.x}</button><button class=\"cbtn rot\" id=\"bb-rot\" aria-label=\"Drehen\"><i>⟳</i><span>Drehen</span></button><div id=\"bb-info\"></div>")
rep("$('#b-quests').onclick=()=>{ sfx('open'); questModal(); };","$('#b-quests').onclick=()=>{ sfx('open'); questModal(); }; $('#b-day').onclick=()=>{ sfx('open'); dayModal(); };")
rep("  $('#bb-ok').onclick=()=>{ if(!G.build) return; const b=place(G.build.type,G.build.x,G.build.y);",
    "  $('#bb-rot').onclick=()=>{ if(!G.build) return; G.build.rot=((G.build.rot||0)+1)&3; sfx('click'); buildGhost(); };\n  $('#bb-ok').onclick=()=>{ if(!G.build) return; const b=place(G.build.type,G.build.x,G.build.y,G.build.rot||0);")
rep("  G.ui={ toast, refresh, select, levelUp, event:eventBanner, buildGhost, world:()=>{ refresh(); closeDrawer(); select(null); }, guestInfo };",
    "  G.ui={ toast, refresh, select, levelUp, event:eventBanner, buildGhost, world:()=>{ refresh(); closeDrawer(); select(null); }, guestInfo, dayRoll:()=>{ const r=dayRollover(); if(r) dayModal(r); }, moveDone:()=>{ $('#move-hint')&&$('#move-hint').remove(); } };")
rep("$('#bb-info').innerHTML=`<b>${B.name}</b><small>${G.build.err?('<em>'+G.build.err+'</em>'):'Tippe aufs Feld zum Platzieren · '+fmt(B.cost)+' Kohle'}</small>`;",
    "const bt=buildTime(G.build.type,false); $('#bb-info').innerHTML=`<b>${B.name} <i class=\"rotb\">↻ ${(G.build.rot||0)*90}°</i></b><small>${G.build.err?('<em>'+G.build.err+'</em>'):'Tippe aufs Feld zum Platzieren · '+fmt(B.cost)+' Kohle'+(bt?' · Bauzeit ca. '+fmtDur(bt):' · sofort fertig')}</small>`;")
rep("G.build={type:k,x:0,y:0,placed:false};","G.build={type:k,x:0,y:0,placed:false,rot:0};")
# Auswahl-Panel
rep("function updSel(b,force){ const p=$('#sel-panel'); const B=BUILD[b.type]; const L=b.lvl, max=B.levels.length; const key=b.id+':'+L+':'+(S.money>=(B.up[L]||0))+':'+(b.broken?1:0)+':'+Math.round((b.q||0)*20); if(!force&&p.dataset.key===key) return; p.dataset.key=key;",
"""function siteSel(b,force){ const p=$('#sel-panel'); const B=BUILD[b.type]; const left=buildLeft(b); const cost=boostCost(b); const key='site:'+b.id+':'+Math.ceil(left)+':'+Math.floor(S.bxp||0)+':'+(b.rot||0); if(!force&&p.dataset.key===key) return; p.dataset.key=key; const tot=Math.max(1,(b.buildEnd-b.buildStart)/1000); const prog=Math.min(1,Math.max(0,1-left/tot));
  p.innerHTML=`<canvas width="240" height="170"></canvas><div class="sp-h"><b>${IC.build} Baustelle: ${B.name}</b><small>Wird gebaut – auch wenn du offline bist</small></div>
   <div class="site"><div class="sbar"><i style="width:${(prog*100).toFixed(1)}%"></i></div><div class="stime"><b id="site-left">${fmtDur(left)}</b><small>noch</small></div></div>
   <div class="sp-btns"><button class="abtn up boost ${(S.bxp||0)<1?'dis':''}" id="sp-boost">⚡<span>Beschleunigen<br><b>(mit Tages-XP)</b></span><em>${Math.min(cost,Math.floor(S.bxp||0))} von ${Math.floor(S.bxp||0)} XP · ${cost} = sofort</em></button>
   <button class="abtn" id="sp-rot"><i class="rgl">⟳</i><span>Drehen</span></button><button class="abtn" id="sp-move">${IC.move}<span>Verschieben</span></button></div><button class="close" id="sp-close">${IC.x}</button>`;
  thumb(p.querySelector('canvas'),b.type,1,WD());
  p.querySelector('#sp-boost').onclick=()=>{ const u=boostBuild(b); if(u){ toast('⚡ '+u+' Tages-XP eingesetzt'+(building(b)?' · noch '+fmtDur(buildLeft(b)):' · fertig!'),'good'); } const bb=cur().b.find(x=>x.id===b.id); if(bb) select(bb); else select(null); };
  p.querySelector('#sp-rot').onclick=()=>{ if(rotateB(b)) siteSel(b,true); };
  p.querySelector('#sp-move').onclick=()=>startMove(b);
  p.querySelector('#sp-close').onclick=()=>select(null); }
function startMove(b){ G.moving=b; $('#sel-panel').classList.add('hidden'); const h=el('div','move-hint',`${IC.move}<span>Tippe auf einen freien Platz – <b>${BUILD[b.type].name}</b> wird kostenlos verschoben</span><button class="sbtn sm" id="mh-x">Abbrechen</button>`); h.id='move-hint'; $('#move-hint')&&$('#move-hint').remove(); document.getElementById('hud').appendChild(h); h.querySelector('#mh-x').onclick=()=>{ G.moving=null; h.remove(); select(b); }; }
function updSel(b,force){ if(building(b)) return siteSel(b,force); const p=$('#sel-panel'); const B=BUILD[b.type]; const L=b.lvl, max=B.levels.length; const key=b.id+':'+L+':'+(S.money>=(B.up[L]||0))+':'+(b.broken?1:0)+':'+Math.round((b.q||0)*20)+':'+(b.rot||0); if(!force&&p.dataset.key===key) return; p.dataset.key=key;""")
rep("   ${B.noSell?'':`<button class=\"abtn\" id=\"sp-move\">${IC.move}<span>Umstellen</span></button><button class=\"abtn sell\" id=\"sp-sell\">${IC.sell}<span>Verkaufen<br><b>+${fmt(sellV)}</b></span></button>`}</div><button class=\"close\" id=\"sp-close\">${IC.x}</button>`;",
    "   ${B.noSell?'':`<button class=\"abtn\" id=\"sp-rot\"><i class=\"rgl\">⟳</i><span>Drehen</span></button><button class=\"abtn\" id=\"sp-move\">${IC.move}<span>Verschieben</span></button><button class=\"abtn sell\" id=\"sp-sell\">${IC.sell}<span>Verkaufen<br><b>+${fmt(sellV)}</b></span></button>`}</div><button class=\"close\" id=\"sp-close\">${IC.x}</button>`;")
rep("  const mv=p.querySelector('#sp-move'); if(mv) mv.onclick=()=>{ G.moving=b; toast('Tippe auf den neuen Platz','good'); p.classList.add('hidden'); };",
    "  const mv=p.querySelector('#sp-move'); if(mv) mv.onclick=()=>startMove(b);\n  const ro=p.querySelector('#sp-rot'); if(ro) ro.onclick=()=>{ if(rotateB(b)){ toast('Gedreht: '+((b.rot||0)*90)+'°','good'); updSel(b,true); } };")
# Personal-Porträt Security = Kalle
rep("const pid=o.staff?(o.staff==='roboter'?null:o.staff):(look&&look.id)||'kumpel';","const pid=o.staff?(o.staff==='roboter'?null:o.staff==='security'?'kalle':o.staff):(look&&look.id)||'kumpel';")
# Sammelbuch: eigene Figuren
rep("  const m=modal(`<h2>${IC.book} Besucher-Sammelbuch</h2><p class=\"sub\"><b>${have}/${GUESTS.length}</b> Stammgäste entdeckt. Neue Gäste kommen mit höherem Level, neuen Welten und Attraktionen.</p><div class=\"ggrid\">${cards}</div>`,'wide');",
    "  const own=listFigs(); const oc=own.map((f,i)=>`<div class=\"gcard own\"><canvas width=\"192\" height=\"224\" data-u=\"${f.id}\"></canvas><b>${f.name}</b><small>Eigene Figur</small>${f.quote?`<p>„${f.quote}“</p>`:''}</div>`).join('');\n  const m=modal(`<h2>${IC.book} Besucher-Sammelbuch</h2><p class=\"sub\"><b>${have}/${GUESTS.length}</b> Stammgäste entdeckt. Neue Gäste kommen mit höherem Level, neuen Welten und Attraktionen.</p><div class=\"ggrid\">${cards}</div>${own.length?`<h3 class=\"ownh\">Deine eigenen Figuren (${own.length})</h3><div class=\"ggrid\">${oc}</div>`:''}`,'wide');\n  m.querySelectorAll('canvas[data-u]').forEach(cv=>portrait(cv,{id:cv.dataset.u},{}));")
# Eigene Gäste: Editor-Bereich oben
rep("  const m=modal(`<h2>${IC.photo} Eigene Gäste</h2><p class=\"sub\">Leg eigene Bilder oder kurze Videos auf feste Plätze.",
    "  const figs=listFigs(); const fr=figs.map(f=>`<div class=\"fslot\"><canvas width=\"120\" height=\"144\" data-u=\"${f.id}\"></canvas><b>${f.name}</b><button class=\"sbtn sm\" data-ed=\"${f.id}\">Bearbeiten</button></div>`).join('');\n  const m=modal(`<h2>${IC.photo} Eigene Gäste</h2><div class=\"fe-sec\"><div class=\"fe-head\"><div><h3>🧍 PS2-Figuren-Editor</h3><p class=\"sub\">Bau dir eigene 3D-Badegäste – Körper, Haare, Hörner, Bademode, dein Foto als Gesicht. Alles offline auf deinem Handy. Gespeicherte Figuren laufen sofort durchs Bad.</p></div><button class=\"bigbtn\" id=\"fe-new\">+ Neue Figur bauen</button></div>${figs.length?`<div class=\"fgrid\">${fr}</div>`:''}</div><h3>Bilder &amp; Videos auf festen Plätzen</h3><p class=\"sub\">Leg eigene Bilder oder kurze Videos auf feste Plätze.")
rep("  m.querySelectorAll('.cslot').forEach(d=>{ const it=its[d.dataset.s]; const cv=d.querySelector('canvas'); if(it&&cv) drawCrop(cv,it); });",
    "  m.querySelectorAll('.cslot').forEach(d=>{ const it=its[d.dataset.s]; const cv=d.querySelector('canvas'); if(it&&cv) drawCrop(cv,it); });\n  m.querySelectorAll('canvas[data-u]').forEach(cv=>portrait(cv,{id:cv.dataset.u},{}));\n  const done=(id)=>{ guestsModal(); if(id){ toast('Figur gespeichert – sie kommt gleich ins Bad!','gold'); G.spawnCustom&&G.spawnCustom(id); } };\n  $('#fe-new').onclick=()=>{ sfx('open'); openEditor(null,done); }; m.querySelectorAll('[data-ed]').forEach(b=>b.onclick=()=>{ sfx('open'); openEditor(b.dataset.ed,done); });")
# Tagesbilanz
s+="""
// ----- 1.4: Tagesbilanz (einmal pro Kalendertag + jederzeit über das Menü) -----
export function dayModal(roll,onClose){ const live=!roll; const d=live?S.day:roll.d; const sc=live?dayScore(d):roll.sc; const st='★★★★★'.slice(0,sc.stars)+'☆☆☆☆☆'.slice(0,5-sc.stars);
  const dt=(d.date||'').split('-').reverse().join('.');
  const row=(ic,n,v,cls='')=>`<div class="ds ${cls}"><span>${ic}</span><small>${n}</small><b>${v}</b></div>`;
  const bar=(n,v)=>`<div class="dbar"><small>${n}</small><div><i style="width:${v}%"></i></div><b>${v}%</b></div>`;
  const m=modal(`<h2>${IC.star} Tagesbilanz ${live?'– heute':''} <small>${dt}</small></h2>
   <div class="dstars">${st}</div><p class="sub">${live?'Läuft noch – die Tages-XP gibt’s beim ersten Start am nächsten Tag.':'Dein Bad gestern im Überblick:'}</p>
   <div class="dgrid">${row('👥','Besucher',fmt(d.visitors))}${row('💰','Einnahmen',fmt(d.income))}${row('🥾','Spanner rausgeworfen',fmt(d.kicks))}${row('🧹','Müll weggeräumt',fmt(d.cleans))}${row('🏗️','Fertig gebaut',fmt(d.built||0))}</div>
   <div class="dbars">${bar('Sauberkeit',sc.clean)}${bar('Zufriedenheit',sc.sat)}${bar('Ruf',sc.rep)}${bar('Gesamtwertung',sc.overall)}</div>
   <div class="dxp ${live?'':'gain'}"><b>⚡ ${live?'+'+sc.xp+' Tages-XP (Stand jetzt)':'+'+sc.xp+' Tages-XP gutgeschrieben!'}</b><small>Guthaben: <b>${Math.floor(S.bxp||0)}</b> Tages-XP · 1 XP = ${XP_SEC} s schneller bauen</small></div>
   <button class="bigbtn" id="day-ok">${live?'Weiter':'Einsacken!'}</button>`);
  $('#day-ok').onclick=()=>{ closeModal(); onClose&&onClose(); }; if(!live) sfx('win'); refresh(); }
export function starterModal(onClose){ const m=modal(`<h2>⚡ Neu in 1.4: Bauzeiten &amp; Tages-XP</h2><p class="sub">Shops und Attraktionen werden jetzt erst als Baustelle hochgezogen – mit Bauzaun, Gerüst und hämmerndem Techniker. Baustelle antippen = Restzeit sehen und mit Tages-XP beschleunigen.</p>
   <div class="dxp gain"><b>🎁 Startguthaben: +150 Tages-XP</b><small>Reicht für ca. ${fmtDur(150*XP_SEC)} Bauzeit. Jeden Tag gibt’s neue XP mit der Tagesbilanz.</small></div><button class="bigbtn" id="st-ok">Einsacken!</button>`);
  $('#st-ok').onclick=()=>{ S.bxpStarter=false; save(); closeModal(); onClose&&onClose(); }; sfx('win'); }
"""
open(p,'w').write(s); print('ok')
