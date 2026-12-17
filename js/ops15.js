// Aquadrom 1.5 – „Betrieb“: Wasser-/Saunatemperatur, Kiosk-Salz, Durchsagen, Personal-Laune, Sponsor, Zeitung
import { G } from './game.js';
import { S, cur, save } from './state.js';
import { STAFF } from './data.js';
import * as D from './data15.js';
import { F, heatCost, giveBonus, bonusCost, announce, newspaperHTML, LOG } from './fun15.js';
import { sfx } from './audio.js';
const $=s=>document.querySelector(s);
function modal(html,cls){ $('#modal').classList.remove('hidden'); $('#modal .mbox').className='mbox '+(cls||''); $('#m-body').innerHTML=html; $('#m-body').scrollTop=0; return $('#m-body'); }
export function opsModal(){ const f=F(), W=cur(); const staff=Object.keys(STAFF).filter(k=>(W.staff[k]||0)>0);
  const mor=staff.length?staff.map(k=>{ const m=Math.round(f.morale[k]); const col=m>66?'#4fdc6a':m>33?'#ffd23f':'#ff4f4f'; const face=m>66?'😄':m>33?'😐':'😡'; return '<div class="mrow"><span>'+face+'</span><b>'+D.STAFF_NAMES[k]+'</b><div class="nb"><i style="width:'+m+'%;background:'+col+'"></i></div><small>Lohn '+Math.round(f.pay[k]*100)+' %</small><button class="sbtn sm" data-bonus="'+k+'">Bonus '+G.api.fmt(bonusCost(k))+'</button></div>'; }).join(''):'<p class="hint">Noch kein Personal eingestellt.</p>';
  const m=modal('<h2>🔧 Betrieb</h2><div class="ogrid"><div>'+
   '<h3>🌡️ Wassertemperatur <b id="o-wv">'+f.water+' °C</b></h3><input type="range" min="20" max="34" step="1" value="'+f.water+'" id="o-water"><small class="hint">26–30 °C mögen die Gäste. Kalt = kurze Badezeit & Bibbern, warm = Algen und „Pisswarm“-Gedanken.</small>'+
   '<h3>🔥 Saunahitze <b id="o-sv">'+f.sauna+' °C</b></h3><input type="range" min="60" max="120" step="1" value="'+f.sauna+'" id="o-sauna"><small class="hint">80–100 °C ist perfekt. Über 105 °C kippen Normalos um – Sauna-Teufel lieben’s.</small>'+
   '<p class="hint">Heizkosten jetzt: <b id="o-heat">'+heatCost()+'</b> Kohle/Min.</p>'+
   '<h3>🍟 Kiosk-Trick: Pommes-Salz</h3><div class="modes">'+D.SALT_LEVELS.map((s,i)=>'<button class="sbtn sm mode '+(f.salt===i?'on':'')+'" data-salt="'+i+'"><b>'+s.n+'</b><small>'+s.d+'</small></button>').join('')+'</div>'+
   '<h3>📢 Durchsagen</h3><label class="tgl"><input type="checkbox" id="o-tts" '+(f.tts?'checked':'')+'><span></span><div><b>Sprachausgabe</b><small>Durchsagen werden vorgelesen (Handy-Stimme, offline)</small></div></label><button class="sbtn sm" id="o-ann">Jetzt eine Durchsage</button>'+
   '</div><div><h3>😤 Personal-Laune</h3>'+mor+
   '<h3>🤝 Sponsor</h3>'+(f.sponsor?'<p><b>'+f.sponsor.name+'</b> · noch '+Math.ceil(f.sponsor.left/60)+' Min.</p>':'<p class="hint">Kein Sponsor. Angebote flattern ab und zu rein.</p>')+
   '<h3>📰 Zeitung</h3><button class="sbtn" id="o-paper">Heutige Schlagzeilen lesen</button></div></div>','wide');
  const wv=m.querySelector('#o-water'), sv=m.querySelector('#o-sauna'); const upd=()=>{ f.water=+wv.value; f.sauna=+sv.value; m.querySelector('#o-wv').textContent=f.water+' °C'; m.querySelector('#o-sv').textContent=f.sauna+' °C'; G.heatPerMin=null; }; wv.oninput=upd; sv.oninput=upd; wv.onchange=sv.onchange=()=>{ save(); };
  m.querySelectorAll('[data-salt]').forEach(b=>b.onclick=()=>{ f.salt=+b.dataset.salt; save(); sfx('click'); opsModal(); });
  m.querySelector('#o-tts').onchange=e=>{ f.tts=e.target.checked; save(); };
  m.querySelector('#o-ann').onclick=()=>{ announce(D.ANN.generic[(Math.random()*D.ANN.generic.length)|0]); };
  m.querySelectorAll('[data-bonus]').forEach(b=>b.onclick=()=>{ if(giveBonus(b.dataset.bonus)){ sfx('coin'); G.ui.toast('Bonus gezahlt!','good'); opsModal(); } else G.ui.toast('Zu wenig Kohle','bad'); });
  m.querySelector('#o-paper').onclick=()=>paperModal(); }
export function paperModal(){ const m=modal('<h2>📰 Die Zeitung von heute</h2>'+newspaperHTML(S.day,LOG())+'<button class="bigbtn" id="pp-ok">Zuklappen</button>','paperM'); m.querySelector('#pp-ok').onclick=()=>$('#modal').classList.add('hidden'); }
