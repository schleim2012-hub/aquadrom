// Aquadrom 2.0 – Geschäfte einstellen (wie bei den alten Freizeitpark-Spielen): Preise, Portion, Salz/Zucker, Qualität, Personal, Öffnungszeiten
import { G, HOOK, fmt } from './game.js';
import { S, save, cur } from './state.js';
import { BUILD } from './data.js';
import { sfx } from './audio.js';
const R=Math.random, pick=a=>a[(R()*a.length)|0], clamp=(v,a,b)=>v<a?a:v>b?b:v;
export const SHOP={
  kasse:{ title:'Kasse', items:[['erw','Eintritt Erwachsene',3],['kind','Eintritt Kinder',1.5],['rentner','Rentner-Tarif',2]], opts:['staff','hours'] },
  kiosk:{ title:'Pommesbude', items:[['pommes','Pommes Schranke',3.5],['curry','Currywurst',4],['frika','Frikadelle',2.5],['cola','Cola',2]], opts:['portion','salt','quality','staff','hours'] },
  eis:{ title:'Eiswagen', items:[['stiel','Eis am Stiel',1.5],['spag','Spaghettieis',4.5],['soft','Softeis',2.5]], opts:['portion','sugar','quality','staff','hours'] },
  bar:{ title:'Beach-Bar', items:[['pils','Pils',3.5],['cock','Cocktail „Ruhrpott Sunrise“',7.5],['limo','Limo',2.5]], opts:['portion','sugar','quality','staff','hours'] },
  sauna:{ title:'Sauna', items:[['auf','Aufguss-Zuschlag',2]], opts:['quality','staff','hours'] },
  dampf:{ title:'Dampfbad', items:[['dz','Dampf-Zuschlag',2]], opts:['quality','staff','hours'] },
  wc:{ title:'Klohäuschen', items:[['klo','Klo-Groschen',0.5]], opts:['quality','staff'] },
  umkleide:{ title:'Umkleide', items:[['spind','Spind-Pfand',1]], opts:['staff'] } };
const HOURS={ ganztags:['Ganztags',0,24], mittags:['11–20 Uhr',11,20], spaet:['14–23 Uhr',14,23], happy:['Ganztags + Happy Hour 17–19 (−30 %)',0,24] };
const LBL={ portion:['Portion',['Mini','Normal','XXL']], salt:['Salz',['wenig','normal','extra (Durst!)']], sugar:['Zucker',['wenig','normal','pappsüß']], quality:['Qualität',['Billigware','Standard','Premium']], staff:['Personal',['0','1','2','3']] };
export function shopFor(b){ return !!(b&&SHOP[b.type]); }
export function shopOf(b){ const D=SHOP[b.type]; if(!D) return null; if(!b.shop){ b.shop={p:{},portion:1,salt:1,sugar:1,quality:1,staff:1,hours:'ganztags',open:true,st:{sold:0,rev:0,happy:0,n:0,date:''}}; for(const [k,,d] of D.items) b.shop.p[k]=d; } const s=b.shop; for(const [k,,d] of D.items) if(s.p[k]==null) s.p[k]=d; const td=new Date().toDateString(); if(s.st.date!==td){ s.st={sold:0,rev:0,happy:0,n:0,date:td}; } return s; }
function openNow(s){ if(!s.open) return false; const h=HOURS[s.hours]||HOURS.ganztags; const hr=new Date().getHours(); return hr>=h[1]&&hr<h[2]; }
function happy(s){ const hr=new Date().getHours(); return s.hours==='happy'&&hr>=17&&hr<19; }
export function priceFactor(b){ const D=SHOP[b.type], s=shopOf(b); let f=0; for(const [k,,d] of D.items) f+=s.p[k]/d; f/=D.items.length; return f*(happy(s)?0.7:1); }
function demand(b){ const s=shopOf(b), D=SHOP[b.type]; if(!openNow(s)) return 0; const pf=priceFactor(b); let w=pf<=1?1+(1-pf)*0.8:Math.max(0.08,1-(pf-1)*0.75); if(D.opts.includes('quality')) w*=0.8+0.15*s.quality; if(D.opts.includes('portion')) w*=0.92+0.08*s.portion; if(D.opts.includes('staff')) w*=[0.45,1,1.15,1.22][s.staff]; if(happy(s)) w*=1.35; return w; }
export function opinion(b){ const s=shopOf(b), pf=priceFactor(b), D=SHOP[b.type]; const out=[]; if(!s.open) return ['Geschlossen – hier kauft keiner was.']; if(!openNow(s)) out.push('Gerade außerhalb der Öffnungszeiten.');
  out.push(pf>1.6?'Die Gäste finden die Preise unverschämt.':pf>1.2?'Die Preise sind den Gästen zu hoch.':pf<0.75?'Spottbillig – die Gäste stehen Schlange.':'Die Gäste finden die Preise fair.');
  if(D.opts.includes('quality')&&s.quality===0) out.push('Billigware merken die Gäste.'); if(D.opts.includes('quality')&&s.quality===2) out.push('Premium kommt richtig gut an.'); if(D.opts.includes('salt')&&s.salt===2) out.push('Extra Salz: Die Gäste kriegen Durst (Getränke laufen besser).'); if(D.opts.includes('staff')&&s.staff===0) out.push('Ohne Personal gibt es lange Schlangen.'); return out; }
// ---------- Wirkung im Spiel ----------
const prevW=HOOK.weight; HOOK.weight=(v,b,B,w)=>{ w=prevW?prevW(v,b,B,w):w; if(SHOP[b.type]&&b.type!=='kasse') w*=demand(b); if(v.thirst>0&&(b.type==='bar'||b.type==='kiosk')) w*=1.6; return w; };
const prevF=HOOK.fee; HOOK.fee=(v,b,B,fee)=>{ fee=prevF?prevF(v,b,B,fee):fee; if(!SHOP[b.type]||b.type==='kasse') return fee; const s=shopOf(b), D=SHOP[b.type]; const pf=priceFactor(b); const base=B.fee||1; let f=fee*pf*(D.opts.includes('portion')?0.85+0.15*s.portion:1); const cost=D.opts.includes('quality')?base*(0.1+0.12*s.quality)+(D.opts.includes('portion')?base*0.06*s.portion:0):0; f=Math.max(0,f-cost); s.st.sold++; s.st.rev+=f; return f; };
HOOK.finish.push((v,b)=>{ if(!b||!SHOP[b.type]||b.type==='kasse') return; const s=shopOf(b), D=SHOP[b.type], pf=priceFactor(b); let dm=0; if(D.opts.includes('quality')) dm+=(s.quality-1)*5; if(D.opts.includes('portion')) dm+=(s.portion-1)*3; dm-=Math.max(0,pf-1.15)*14; if(pf<0.8) dm+=3; if(D.opts.includes('staff')&&s.staff===0) dm-=4; if(D.opts.includes('sugar')&&s.sugar===2) dm+=R()<0.3?-3:2;
  v.mood=clamp(v.mood+dm,0,100); s.st.n++; s.st.happy+=dm>=0?1:0; if(D.opts.includes('salt')&&s.salt===2) v.thirst=(v.thirst||0)+40;
  if(R()<0.4){ const say=G.api&&G.api.say; let line=null; if(pf>1.5) line=pick(['Wucher! '+fmtP(s,D)+' für '+D.items[0][1]+'?!','Bin ich Millionär oder was?','Dat is ja Halsabschneiderei!']); else if(pf<0.75) line=pick(['Schnäppchen!','So billig – da nehm ich zwei!','Dat lohnt sich!']); else if(D.opts.includes('salt')&&s.salt===2) line=pick(['Boah, salzig – Durst!','Pommes wie Streusalz…','Ich brauch’ ne Cola!']); else if(D.opts.includes('quality')&&s.quality===2) line=pick(['Lecker, wie bei Mutti!','Premium, merkste!','Sternekoch am Beckenrand!']); else if(D.opts.includes('quality')&&s.quality===0) line=pick(['Schmeckt nach Pappe…','Die Wurst lebt noch…','Billig, aber igitt.']); else if(D.opts.includes('portion')&&s.portion===0) line=pick(['Mini-Portion… Spatzen-Futter!','Wo ist der Rest?']); else if(D.opts.includes('portion')&&s.portion===2) line=pick(['XXL! Mein Bauch!','Dat schaff ich nie!']); else if(D.opts.includes('sugar')&&s.sugar===2) line=pick(['Zuckerschock!','Pappsüß!']);
    if(line&&say) say(v,line,2.8); if(line){ v.th={text:line,t:4}; } } });
function fmtP(s,D){ return (s.p[D.items[0][0]]||0).toFixed(2).replace('.',','); }
// Eintritt + Andrang über die Kasse
HOOK.entryMul=()=>{ const k=cur().b.find(b=>b.type==='kasse'); if(!k) return 1; return priceFactor(k); };
HOOK.spawnMul=()=>{ const k=cur().b.find(b=>b.type==='kasse'); if(!k) return 1; const s=shopOf(k); if(!openNow(s)) return 0.05; const pf=priceFactor(k); return (pf<=1?1+(1-pf)*0.7:Math.max(0.15,1-(pf-1)*0.6))*[0.55,1,1.12,1.2][s.staff]; };
// Personalkosten pro Minute
let wT=0; HOOK.tick.push(dt=>{ wT+=dt; if(wT<60) return; wT=0; let c=0; for(const b of cur().b){ if(!b.shop) continue; c+=b.shop.staff*(b.type==='kasse'?6:4); } if(c){ S.money-=c; } });
// ---------- Fenster ----------
export function shopModal(b){ const D=SHOP[b.type]; if(!D) return; const s=shopOf(b); const m=document.getElementById('modal'); m.classList.remove('hidden'); document.querySelector('#modal .mbox').className='mbox shopM'; const body=document.getElementById('m-body');
  const render=()=>{ const pf=priceFactor(b); const st=s.st; body.innerHTML='<h2>⚙️ '+D.title+' einstellen</h2><div class="sh20"><div class="shL"><h4>Preise</h4>'+D.items.map(([k,n,d])=>'<div class="pr"><span>'+n+'</span><button data-k="'+k+'" data-d="-1">−</button><b>'+s.p[k].toFixed(2).replace('.',',')+'</b><button data-k="'+k+'" data-d="1">+</button><small class="'+(s.p[k]/d>1.3?'hi':s.p[k]/d<0.8?'lo':'')+'">'+(s.p[k]/d>1.3?'teuer':s.p[k]/d<0.8?'billig':'fair')+'</small></div>').join('')
    +'<div class="sw"><label><input type="checkbox" id="sh-open" '+(s.open?'checked':'')+'> geöffnet</label></div>'
    +(D.opts.includes('hours')?'<h4>Öffnungszeiten</h4><div class="seg">'+Object.entries(HOURS).map(([k,v])=>'<button class="'+(s.hours===k?'on':'')+'" data-h="'+k+'">'+v[0]+'</button>').join('')+'</div>':'')+'</div>'
    +'<div class="shR">'+D.opts.filter(o=>LBL[o]).map(o=>'<h4>'+LBL[o][0]+'</h4><div class="seg">'+LBL[o][1].map((t,i)=>'<button class="'+(s[o]===i?'on':'')+'" data-o="'+o+'" data-v="'+i+'">'+t+'</button>').join('')+'</div>').join('')
    +'<div class="shS"><span><small>Heute verkauft</small><b>'+st.sold+'</b></span><span><small>Umsatz</small><b>'+fmt(st.rev)+'</b></span><span><small>Zufrieden</small><b>'+(st.n?Math.round(st.happy/st.n*100)+' %':'–')+'</b></span><span><small>Preisniveau</small><b>'+Math.round(pf*100)+' %</b></span></div>'
    +'<ul class="op">'+opinion(b).map(x=>'<li>'+x+'</li>').join('')+'</ul></div></div>'; };
  render(); body.onclick=e=>{ const t=e.target.closest('button'); if(!t) return; if(t.dataset.k){ const k=t.dataset.k; const d=D.items.find(i=>i[0]===k)[2]; const step=d>=4?0.5:d>=1.5?0.25:0.1; s.p[k]=clamp(Math.round((s.p[k]+step*(+t.dataset.d))*100)/100,step,d*4); sfx('click'); }
    else if(t.dataset.h){ s.hours=t.dataset.h; sfx('click'); } else if(t.dataset.o){ s[t.dataset.o]=+t.dataset.v; sfx('click'); } else return; save(); render(); };
  body.onchange=e=>{ if(e.target.id==='sh-open'){ s.open=e.target.checked; save(); render(); } }; }
