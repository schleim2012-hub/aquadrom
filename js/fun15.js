// Aquadrom 1.5 – 90er-Spaß-Mechaniken: Gedankenblasen, Durchsagen, Kiosk-Salz, Krawallgäste & Kalle,
// Missgeschicke, Personal-Laune & Lohnforderungen, Wasser-/Saunatemperatur, VIP-Besuche, Sponsoren, Zeitung
import { G, HOOK, wages } from './game.js';
import { S, cur, today, save } from './state.js';
import { BUILD, STAFF, WORLDS } from './data.js';
import * as D from './data15.js';
import { sfx } from './audio.js';
const R=Math.random, pick=a=>a[(R()*a.length)|0], clamp=(v,a,b)=>v<a?a:v>b?b:v;
const $=s=>document.querySelector(s);
const A=()=>G.api;
export function F(){ if(!S.f15) S.f15={}; const f=S.f15; const def={ salt:0, water:28, sauna:90, tts:true, morale:{}, pay:{}, demandCd:0, sponsor:null, sponsorOffer:null, sponsorCd:200, log:null, prevLog:null, annCd:40, trCd:70, mishapCd:120, bmCd:420, offers:{}, headlines:[] }; for(const k in def) if(f[k]===undefined) f[k]=def[k]; for(const k in STAFF){ if(f.morale[k]==null) f.morale[k]=80; if(!f.pay[k]) f.pay[k]=1; } if(!f.log||f.log.date!==today()){ if(f.log) f.prevLog=f.log; f.log=newLog(); } return f; }
function newLog(){ return { date:today(), vomit:0, slip:0, krawall:0, kalle:0, salt:0, ann:0, offers:0, offerNames:[], vipOk:0, vipBad:0, strike:0, hot:0, cold:0, sponsor:null }; }
export function LOG(){ return F().log; }
// ---------- Gedankenblasen ----------
function think(v,key,dur=3.2){ const arr=D.THOUGHTS[key]||D.NEIGHBOR_THOUGHTS[key]; if(!arr) return; v.th={tx:pick(arr),t:dur,key}; }
export function thinkText(v,tx,dur=3.2){ v.th={tx,t:dur}; }
function pools(W){ return W.b.filter(b=>BUILD[b.type].pool&&!['eiswasser','whirl'].includes(b.type)); }
function near(v,o,r){ return Math.hypot(o.gx-v.gx,o.gy-v.gy)<r; }
function thoughtTick(W){ const f=F(); const trouble=G.vis.filter(x=>x.krawall&&!x.hide);
  for(const v of G.vis){ if(v.hide||v.drown||v.krawall) continue; if(v.th&&v.th.t>0) continue; if(R()>0.045) continue;
    if(v.custom15&&R()<0.5){ const h=HOOK.customThought&&HOOK.customThought(v); if(h){ v.th={tx:h,t:3.4}; continue; } }
    const tb=trouble.find(x=>near(v,x,4.2)); if(tb&&R()<0.7){ think(v,tb.krawall); v.mood-=1; continue; }
    if(v.thirst>0){ think(v,'thirst'); continue; }
    if(v.state==='swim'){ if(f.water<25){ think(v,'cold'); continue; } if(f.water>31){ think(v,'warm'); continue; } if(f.sponsor&&f.sponsor.id==='senf'&&R()<0.6){ think(v,'senf'); continue; } think(v,'nice'); continue; }
    if(v.state==='lie'){ if(f.sponsor&&f.sponsor.id==='bestatter'&&R()<0.5){ think(v,'bestatter'); continue; } think(v,'lie'); continue; }
    if(v.sweat>0){ think(v,f.sauna>104?'saunaHot':f.sauna<76?'saunaCold':'sweat'); continue; }
    const wet=W.dirt.find(d=>d.k==='nass'&&Math.hypot(d.x-v.gx,d.y-v.gy)<2.5); if(wet){ think(v,'slip'); continue; }
    const vom=W.dirt.find(d=>d.k==='kotze'&&Math.hypot(d.x-v.gx,d.y-v.gy)<3); if(vom){ think(v,'vomit'); v.mood-=1.5; continue; }
    if(W.dirt.length>6){ think(v,'dirt'); continue; }
    if(f.sponsor&&D.THOUGHTS[f.sponsor.id]&&R()<0.35){ think(v,f.sponsor.id); continue; }
    if(G.spanners.length&&R()<0.3){ think(v,'spanner'); continue; }
    if(!v.ate&&R()<0.4){ think(v,'hungry'); continue; }
    if(v.mood>75) think(v,'happy'); } }
// ---------- Durchsagen (Text + Gong + Sprachausgabe) ----------
let actx=null; function gong(){ try{ if(!S.opts.sfx) return; actx=actx||new (window.AudioContext||window.webkitAudioContext)(); const t=actx.currentTime; [[659,0],[523,0.42]].forEach(([fq,d])=>{ const o=actx.createOscillator(), g=actx.createGain(); o.type='sine'; o.frequency.value=fq; g.gain.setValueAtTime(0,t+d); g.gain.linearRampToValueAtTime(0.22,t+d+0.02); g.gain.exponentialRampToValueAtTime(0.001,t+d+1.1); o.connect(g).connect(actx.destination); o.start(t+d); o.stop(t+d+1.2); }); }catch(e){} }
function speak(text){ try{ if(!F().tts||!S.opts.sfx||!window.speechSynthesis) return; const u=new SpeechSynthesisUtterance(text.replace(/[„“]/g,'')); u.lang='de-DE'; u.rate=1.02; u.pitch=0.85; const vs=speechSynthesis.getVoices().filter(v=>/^de/i.test(v.lang)); if(vs.length) u.voice=vs.find(v=>/male|mann|Hans|Stefan|Markus/i.test(v.name))||vs[0]; speechSynthesis.cancel(); setTimeout(()=>speechSynthesis.speak(u),900); }catch(e){} }
export function announce(text){ const f=F(); f.log.ann++; let el=$('#ann15'); if(!el){ el=document.createElement('div'); el.id='ann15'; document.body.appendChild(el); } el.innerHTML='<i>📢</i><span><small>DURCHSAGE</small>'+text+'</span>'; el.classList.remove('out'); el.classList.add('on'); clearTimeout(el._t); el._t=setTimeout(()=>{ el.classList.add('out'); setTimeout(()=>el.classList.remove('on','out'),500); },7500); gong(); speak(text); }
function annTick(dt,W){ const f=F(); f.annCd-=dt; if(f.annCd>0) return; f.annCd=70+R()*70; if(f.sponsor&&f.sponsor.id==='ede'){ f.annCd=45+R()*20; if(R()<0.6){ announce(pick(['Gebrauchtwagen-Ede: Alles muss raus! Auch der Kadett mit Rost!','Ede sagt: Wer jetzt kauft, kriegt ne Badehose gratis. Gebraucht.','Gebrauchtwagen-Ede – nicht schön, aber fährt meistens.'])); return; } }
  const pool=[]; if(W.dirt.filter(d=>typeof d.k!=='string').length>5) pool.push(...D.ANN.dirt); if(W.dirt.some(d=>d.k==='kotze')) pool.push(...D.ANN.vomit); if(W.dirt.some(d=>d.k==='nass')) pool.push(...D.ANN.slip); if(G.vis.some(v=>v.krawall)) pool.push(...D.ANN.krawall); if(f.water<25) pool.push(...D.ANN.cold); if(f.water>31) pool.push(...D.ANN.hot); if(W.b.some(b=>b.clog)) pool.push(...D.ANN.filter); if(W.b.some(b=>b.type==='sauna'||b.type==='dampf')) pool.push(D.ANN.sauna[(R()*2)|0]);
  if(!pool.length||R()<0.35) pool.push(...D.ANN.generic); announce(pick(pool)); }
// ---------- Kiosk-Salz, Durst, Temperaturen ----------
const DRINK=['bar','eis']; 
HOOK.fee=(v,b,B,fee)=>{ const f=F(); if(b.type==='kiosk'){ v.ate=true; v.ateT=60; if(f.salt>0){ v.thirst=50*f.salt; fee*=1+0.1*f.salt; if(R()<0.22*f.salt){ v.mood-=4*f.salt; A().say(v,pick(D.SALT_COMPLAIN),2.4); f.log.salt++; } } if(f.sponsor&&f.sponsor.id==='fisch'){ fee*=1.4; if(R()<0.2) v.mood-=2; } }
  if(DRINK.includes(b.type)&&v.thirst>0){ fee*=1+0.6*f.salt; v.thirst=0; if(R()<0.5) A().say(v,pick(['Endlich was zu trinken!','Gluck gluck gluck…','Ahhh, Cola!']),2); }
  if(B.pool){ if(f.water<25){ v.mood-=3; f.log.cold++; } else if(f.water>31){ v.mood-=1.5; b.q=Math.max(0.05,b.q-0.04); f.log.hot++; } else v.mood+=1.5; }
  if(B.sauna){ const hotLove=v.gid==='teufel'||v.gid==='daemonin'; if(f.sauna>104){ if(hotLove){ fee*=1.4; A().say(v,'Endlich mal warm hier!',2.2); } else if(R()<0.25){ v.mood-=8; v.sweat=10; A().say(v,'Mir wird schwarz vor Augen…',2.6); f.log.hot++; } } else if(f.sauna<76){ v.mood-=3; fee*=0.8; if(R()<0.3) A().say(v,'Lauwarm wie Omas Kaffee…',2.2); } else fee*=1+(f.sauna-76)/100; }
  return fee; };
HOOK.weight=(v,b,B,w)=>{ const f=F(); if(v.thirst>0&&DRINK.includes(b.type)) w*=1+3*f.salt; if(B.pool){ if(f.water<25) w*=0.45; else if(f.water>31) w*=0.8; } if(B.sauna){ if(f.sauna<76) w*=0.6; if(f.sauna>104&&!(v.gid==='teufel'||v.gid==='daemonin')) w*=0.7; } if(b.type==='liege'&&b.towel) w=0; return w; };
function heatTick(dt,W){ const f=F(); const np=pools(W).length, ns=W.b.filter(b=>BUILD[b.type].sauna).length; const perMin=Math.max(0,f.water-22)*1.6*np+Math.max(0,f.sauna-60)*0.35*ns; G.heatAcc=(G.heatAcc||0)+perMin*dt/60; if(G.heatAcc>=1){ const k=Math.floor(G.heatAcc); S.money=Math.max(0,S.money-k); G.heatAcc-=k; } G.heatPerMin=perMin; }
export function heatCost(){ return Math.round(G.heatPerMin||0); }
// ---------- Krawallgäste & Security Kalle ----------
export function spawnTrouble(kind){ const T=D.TROUBLE[kind]; const v=A().spawnVisitor(false,{ id:kind, name:T.name, quote:T.quote, custom:true, skin:'#e8b58e', suit:'#222', hair:'#222' }); v.gid=kind; v.krawall=kind; v.acts=9; v.krT=0; v.mood=70; A().say(v,pick(T.lines),2.4); LOG().krawall++; return v; }
function releaseTowel(v){ for(const b of cur().b) if(b.towel===v.id){ b.towel=0; b.closed=false; } }
function kickOut(v,by){ if(v.gone) return; releaseTowel(v); v.gone=true; const p=A().iso(v.gx,v.gy); G.fx.push({k:'fly',x:p.x,y:p.y,vx:(R()<0.5?-1:1)*(130+R()*70),vy:-280,rot:0,t:0,cid:v.gid}); A().floatText(p.x,p.y-56,by==='kalle'?pick(D.KALLE_LINES):'Hausverbot!','#ff6b6b'); sfx('kick'); setTimeout(()=>sfx('boing'),120); A().earn(15+S.level*4,p.x,p.y-40); S.rep=clamp(S.rep+1,0,100); A().addXp(6); if(by==='kalle') LOG().kalle++; else LOG().kalle++; for(const o of G.vis) if(!o.krawall&&Math.hypot(o.gx-v.gx,o.gy-v.gy)<5){ o.mood+=4; if(R()<0.3) A().say(o,pick(['Bravo, Kalle!','Endlich Ruhe!','Recht so!']),2); } }
HOOK.kick=(v,s)=>kickOut(v,s&&s.type==='security'?'kalle':'staff');
function troubleTick(dt,W){ const f=F(); if(S.level>=2&&!G.duell){ f.trCd-=dt; if(f.trCd<=0){ f.trCd=90+R()*90; if(G.vis.filter(v=>v.krawall).length<2&&G.vis.length>4) spawnTrouble(pick(['handtuch','boxjunge','meckeroma'])); } }
  for(const v of G.vis){ if(!v.krawall) continue; v.krT=(v.krT||0)+dt; if(v.stage==='out') releaseTowel(v);
    if(v.krawall==='handtuch'&&!v.towelDone&&v.stage==='play'){ const lg=W.b.find(b=>b.type==='liege'&&!b.closed&&!b.towel&&!(b.users>0)); if(lg){ lg.towel=v.id; lg.closed=true; v.towelDone=true; A().say(v,'Reserviert! 🏖️',2.6); } else if(v.krT>8) v.towelDone=true; }
    if(v.krawall==='boxjunge'&&!v.hide){ v.noteT=(v.noteT||0)-dt; if(v.noteT<=0){ v.noteT=1; for(const o of G.vis) if(o!==v&&!o.hide&&near(o,v,4.2)) o.mood-=0.7; if(R()<0.15) A().say(v,pick(D.TROUBLE.boxjunge.lines),2); } }
    if(v.krawall==='meckeroma'&&!v.hide){ v.noteT=(v.noteT||0)-dt; if(v.noteT<=0){ v.noteT=1.4; for(const o of G.vis) if(o!==v&&!o.hide&&near(o,v,3)) o.mood-=0.5; if(R()<0.22) A().say(v,pick(D.TROUBLE.meckeroma.lines),2.4); } } }
  // Handtücher ohne Besitzer bleiben liegen, bis jemand sie wegnimmt
}
// ---------- Missgeschicke ----------
function mishapTick(dt,W){ const f=F(); for(const b of W.b) if(b.clog&&!b.broken) b.clog=false; if(G.duell) return; f.mishapCd-=dt; if(f.mishapCd>0) return; f.mishapCd=70+R()*80; const r=R();
  if(r<0.3){ const fl=W.b.find(b=>b.type==='filter'&&!b.broken); if(fl){ fl.broken=true; fl.clog=true; const p=A().iso(fl.x+fl.w/2,fl.y+fl.h/2); A().floatText(p.x,p.y-40,'Filter verstopft!','#ffb04a'); sfx('bad'); return; } }
  const spots=W.b.filter(b=>BUILD[b.type].pool||b.type==='dusche'||b.type==='dusche_s'); if(spots.length&&W.dirt.filter(d=>d.k==='nass').length<3){ const b=pick(spots); const ac=A().access(b); if(ac.length){ const q=pick(ac); W.dirt.push({x:q.x+0.5,y:q.y+0.5,k:'nass',t0:G.t}); } } }
HOOK.finish.push((v,b)=>{ if(!b) return; if(b.type==='rutsche'||b.type==='sprung'){ if(R()<0.07+(v.ateT>0?0.18:0)){ const W=cur(); if(W.dirt.length<40){ W.dirt.push({x:v.gx+(R()-0.5)*0.3,y:v.gy+(R()-0.5)*0.3,k:'kotze',t0:G.t}); A().say(v,pick(['BÖÖÖRKS!','Uärgh…','Die Pommes wollten nochmal raus!']),2.4); LOG().vomit++; for(const o of G.vis) if(o!==v&&near(o,v,3)){ o.igitt=1.4; o.mood-=3; } sfx('bad'); } } } });
function slipTick(dt,W){ for(const v of G.vis){ if(v.state!=='walk'||v.slipT>0||v.hide){ if(v.slipT>0){ v.slipT-=dt; v.scare=Math.max(v.scare||0,0.2); } continue; } for(const d of W.dirt){ if(d.k!=='nass'||Math.hypot(d.x-v.gx,d.y-v.gy)>0.45) continue; if(v.slipCd>G.t) break; v.slipCd=G.t+12; if(R()<0.45){ v.slipT=1.4; v.scare=1.4; v.mood-=6; S.rep=clamp(S.rep-0.4,0,100); A().say(v,pick(['Uiii… RUMMS!','Mein Steißbein!','Wer hat hier gewischt?!','Haltungsnote 2,5…']),2.4); LOG().slip++; const p=A().iso(v.gx,v.gy); for(let i=0;i<5;i++) G.fx.push({k:'spark',x:p.x+(R()-0.5)*14,y:p.y-20-R()*10,vx:(R()-0.5)*40,vy:-30,t:0}); sfx('hit'); } break; } } }
// ---------- Personal-Laune & Lohnforderungen ----------
HOOK.staffSpeed=s=>{ const m=F().morale[s.type]??80; return 0.55+0.45*clamp(m,0,100)/100; };
HOOK.wages=k=>F().pay[k]||1;
function moraleTick(dt,W){ const f=F(); G.morT=(G.morT||0)+dt; if(G.morT<5) return; G.morT=0; const load={ putzfrau:W.dirt.length/8, hausmeister:W.b.filter(b=>b.broken).length*0.6, security:(G.spanners.length+G.vis.filter(v=>v.krawall).length)*0.5, bademeister:G.vis.filter(v=>v.state==='swim').length/18, roboter:0 };
  for(const k in STAFF){ const n=W.staff[k]||0; if(!n) continue; const L=W.staffLvl[k]||1; let m=f.morale[k]; m-=0.25+0.5*(load[k]||0); m+=(f.pay[k]-1)*1.6+(L-1)*0.1; if(G.event&&G.event.id==='hitze') m-=0.3; f.morale[k]=clamp(m,0,100); }
  f.demandCd-=5; if(f.demandCd<=0&&!$('#demand15')&&!G.duell&&!G.mini){ const k=Object.keys(STAFF).find(k=>(W.staff[k]||0)>0&&f.morale[k]<32); if(k){ f.demandCd=150; demandCard(k); } } }
function demandCard(k){ const f=F(); const pct=[15,20,25][(R()*3)|0]; const el=document.createElement('div'); el.id='demand15'; el.className='card15';
  el.innerHTML='<div class="c15h">💢 Lohnforderung</div><b>'+D.STAFF_NAMES[k]+'</b><p>„'+pick(D.PAY_DEMAND[k])+'“</p><div class="c15b"><button class="sbtn sm ok" data-a="pay">+'+pct+' % Lohn</button><button class="sbtn sm" data-a="bonus">Bonus '+A().fmt(bonusCost(k))+'</button><button class="sbtn sm no" data-a="no">Nö.</button></div>';
  document.body.appendChild(el); sfx('siren');
  el.onclick=e=>{ const a=e.target.closest('button')?.dataset.a; if(!a) return; if(a==='pay'){ f.pay[k]=+(f.pay[k]*(1+pct/100)).toFixed(3); f.morale[k]=clamp(f.morale[k]+40,0,100); G.ui.toast(D.STAFF_NAMES[k]+' ist zufrieden. Lohn +'+pct+' %','good'); sfx('cash'); }
    else if(a==='bonus'){ const c=bonusCost(k); if(S.money<c){ G.ui.toast('Zu wenig Kohle für den Bonus','bad'); return; } S.money-=c; f.morale[k]=clamp(f.morale[k]+25,0,100); G.ui.toast('Bonus gezahlt – '+D.STAFF_NAMES[k]+' grinst.','good'); sfx('coin'); }
    else { if(R()<0.6){ strike(k); } else { f.morale[k]=clamp(f.morale[k]-10,0,100); G.ui.toast(D.STAFF_NAMES[k]+' grummelt weiter…','bad'); } }
    el.remove(); };
  setTimeout(()=>{ if(el.isConnected){ el.remove(); strike(k); } },30000); }
function bonusCost(k){ return Math.round(STAFF[k].cost*0.4*(1+WORLDS.findIndex(w=>w.id===S.world)*0.8)); }
function strike(k){ for(const s of G.staff) if(s.type===k){ s.strike=20; s.said={text:pick(D.STRIKE_LINES),t:4}; } LOG().strike++; S.rep=clamp(S.rep-2,0,100); G.ui.toast('STREIK! '+D.STAFF_NAMES[k]+' legt die Arbeit nieder.','bad'); sfx('lose'); announce('Achtung: Unser Personal streikt. Bitte wischen Sie selbst. Danke.'); }
export function giveBonus(k){ const c=bonusCost(k); if(S.money<c) return false; S.money-=c; F().morale[k]=clamp(F().morale[k]+25,0,100); return true; }
export { bonusCost };
// ---------- VIP-/Prüferbesuche ----------
function vipTick(dt,W){ const f=F(); const ev=G.event; if(ev&&!ev.f15){ ev.f15=true; if(ev.id==='amt'){ const v=spawnVipFig('pruefer'); ev.vipV=v.id; announce(pick(D.ANN.amt)); } else if(ev.id==='vip'){ const v=G.vis.find(x=>x.id===ev.vid); if(v){ v.gid='influencer'; v.vip15='influencer'; v.look={...v.look,id:'influencer'}; } announce(pick(D.ANN.vip)); } else if(ev.id==='buergermeister'){ const v=spawnVipFig('buergermeister'); ev.vipV=v.id; announce(pick(D.ANN.buergermeister)); } }
  for(const v of G.vis){ if(!v.vip15||v.hide) continue; v.vlT=(v.vlT||3)-dt; if(v.vlT<=0){ v.vlT=5+R()*4; A().say(v,pick(D.VIP15[v.vip15].lines),2.6); } }
  if(ev&&ev.id==='amt'&&ev.t<1.2&&!ev.done15){ ev.done15=true; const bad=W.dirt.filter(d=>d.k==='kotze'||d.k==='nass').length+G.vis.filter(v=>v.krawall).length; if(bad){ const fine=Math.round(60*bad*(1+WORLDS.findIndex(w=>w.id===S.world))); S.money=Math.max(0,S.money-fine); G.ui.toast('Prüfer-Gerd notiert '+bad+' Mängel (Pfützen, Kotze, Krawall): -'+A().fmt(fine),'bad'); f.log.vipBad++; } else f.log.vipOk++; const pv=G.vis.find(x=>x.id===ev.vipV); if(pv) pv.acts=0; }
  if(ev&&ev.id==='vip'&&ev.t<1.2&&!ev.done15){ ev.done15=true; const v=G.vis.find(x=>x.id===ev.vid); if(v&&v.mood>=65){ f.log.vipOk++; G.ui.toast('Cheyenne postet: „Bestes Bad ever 😍“ – +'+(500+((R()*900)|0))+' Follower fürs Bad!','gold'); } else { f.log.vipBad++; G.ui.toast('Cheyenne postet: „Ekelbad, nie wieder 🤮“','bad'); } }
  if(ev&&ev.id==='buergermeister'&&ev.t<1.2&&!ev.done15){ ev.done15=true; const v=G.vis.find(x=>x.id===ev.vipV); const clean=W.dirt.length<=3&&!W.b.some(b=>b.broken); const shook=v&&v.shook; let r=0; if(clean) r+=Math.round(400*(1+WORLDS.findIndex(w=>w.id===S.world))); if(shook) r+=Math.round(150*(1+S.level*0.1)); if(r){ S.money+=r; S.rep=clamp(S.rep+(clean?5:2),0,100); G.ui.toast('Bürgermeister Bodo: Fördergeld +'+A().fmt(r)+(shook?' (Handschlag fürs Foto!)':''),'good'); sfx('win'); f.log.vipOk++; } else { S.rep=clamp(S.rep-4,0,100); G.ui.toast('Bodo rümpft die Nase: Kein Fördergeld, schlechte Presse.','bad'); f.log.vipBad++; } if(v) v.acts=0; }
  if(!ev&&S.level>=3&&!G.duell){ f.bmCd-=dt; if(f.bmCd<=0){ f.bmCd=600+R()*300; G.nextEvent=Math.max(G.nextEvent,120); A().startEvent('buergermeister'); } } }
function spawnVipFig(id){ const v=A().spawnVisitor(false,{ id, name:D.VIP15[id].name, quote:D.VIP15[id].lines[0], custom:true, skin:'#e8c0a0', suit:'#333', hair:'#666' }); v.gid=id; v.vip15=id; v.vip=true; v.acts=7; v.mood=60; return v; }
// ---------- Sponsoren ----------
function sponsorTick(dt,W){ const f=F(); if(f.sponsor){ f.sponsor.left-=dt; G.spAcc=(G.spAcc||0)+(f.sponsor.per||0)*dt/60; if(G.spAcc>=1){ const k=Math.floor(G.spAcc); S.money+=k; S.stats.earned+=k; G.spAcc-=k; } if(f.sponsor.left<=0){ G.ui.toast('Sponsorvertrag mit '+f.sponsor.name+' ist ausgelaufen.',''); f.sponsor=null; } return; }
  if(S.level<2||G.duell||G.mini) return; f.sponsorCd-=dt; if(f.sponsorCd<=0&&!$('#sponsor15')){ f.sponsorCd=240+R()*180; sponsorCard(pick(D.SPONSORS)); } }
export function sponsorCard(sp){ const f=F(); const mul=1+WORLDS.findIndex(w=>w.id===S.world)*0.9; const up=Math.round(sp.up*mul), per=Math.round(sp.per*mul); const el=document.createElement('div'); el.id='sponsor15'; el.className='card15 spons';
  el.innerHTML='<div class="c15h">🤝 Sponsor-Angebot</div><b>'+sp.name+'</b><p>„'+sp.pitch+'“</p><ul><li>💰 Sofort: <b>'+A().fmt(up)+'</b>'+(per?' · +'+A().fmt(per)+'/Min.':'')+' · '+sp.dur+' Min.</li><li>👍 '+sp.good+'</li><li>👎 '+sp.bad+(sp.rep?' · Ruf '+(sp.rep>0?'+':'')+sp.rep:'')+'</li></ul><div class="c15b"><button class="sbtn sm ok" data-a="ok">Unterschreiben</button><button class="sbtn sm no" data-a="no">Ablehnen</button></div>';
  document.body.appendChild(el); sfx('open');
  el.onclick=e=>{ const a=e.target.closest('button')?.dataset.a; if(!a) return; if(a==='ok'){ f.sponsor={id:sp.id,name:sp.name,per,left:sp.dur*60}; S.money+=up; S.stats.earned+=up; S.rep=clamp(S.rep+sp.rep,0,100); f.log.sponsor=sp.name; G.ui.toast('Deal! '+sp.name+' zahlt '+A().fmt(up),'gold'); sfx('cash'); if(sp.id==='ede') f.annCd=8; } el.remove(); };
  setTimeout(()=>el.isConnected&&el.remove(),25000); }
// ---------- Zeichnen ----------
function cloud(c,x,y,text){ c.save(); c.font='bold 8px "Nunito",sans-serif'; const w=Math.max(30,c.measureText(text).width+14), h=17; const bx=x-w/2, by=y-h-12; c.fillStyle='rgba(255,255,255,0.95)'; c.strokeStyle='rgba(40,50,80,0.75)'; c.lineWidth=0.9;
  c.beginPath(); const n=Math.max(4,Math.round(w/11)); for(let i=0;i<n;i++){ const cx=bx+6+(w-12)*i/(n-1); c.moveTo(cx+7,by+3); c.arc(cx,by+3,7,0,Math.PI*2); c.moveTo(cx+7,by+h-3); c.arc(cx,by+h-3,6.5,0,Math.PI*2); } c.rect(bx,by+1,w,h-2); c.fill(); c.stroke(); c.fillRect(bx+1,by+2,w-2,h-4);
  c.beginPath(); c.arc(x-4,by+h+5,2.6,0,7); c.arc(x-1,by+h+10,1.6,0,7); c.fill(); c.stroke(); c.fillStyle='#2a3350'; c.textAlign='center'; c.textBaseline='middle'; c.font='italic bold 8px "Nunito",sans-serif'; c.fillText(text,x,by+h/2); c.restore(); }
HOOK.dirt=(c,d,t)=>{ const p=A().iso(d.x,d.y); if(d.k==='nass'){ c.save(); c.fillStyle='rgba(150,215,255,0.55)'; c.beginPath(); c.ellipse(p.x,p.y,11,4.6,0,0,7); c.ellipse(p.x+7,p.y+2,6,2.6,0,0,7); c.fill(); c.strokeStyle='rgba(255,255,255,0.75)'; c.lineWidth=0.8; c.beginPath(); c.ellipse(p.x-3,p.y-1,4,1.3,0,3.4,5.8); c.stroke();
    const sx=p.x+12, sy=p.y-2; c.fillStyle='#ffd23f'; c.strokeStyle='#2a2a2a'; c.lineWidth=0.9; c.beginPath(); c.moveTo(sx,sy-16); c.lineTo(sx+6,sy); c.lineTo(sx-6,sy); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(sx,sy-16); c.lineTo(sx+3,sy+2); c.stroke(); c.fillStyle='#111'; c.font='bold 7px sans-serif'; c.textAlign='center'; c.fillText('!',sx,sy-3.5); c.restore(); return; }
  if(d.k==='kotze'){ c.save(); c.fillStyle='rgba(196,190,90,0.92)'; c.beginPath(); c.ellipse(p.x,p.y,8,3.4,0.2,0,7); c.ellipse(p.x+5,p.y+1.5,4,1.8,0,0,7); c.ellipse(p.x-6,p.y+1,3,1.4,0,0,7); c.fill(); c.fillStyle='#e8a93a'; for(let i=0;i<6;i++) c.fillRect(p.x-5+((i*37)%10),p.y-1.5+((i*13)%4),1.8,1); c.fillStyle='#8a2c1c'; c.fillRect(p.x+2,p.y-0.5,1.5,1.2);
    c.fillStyle='#111'; for(let i=0;i<3;i++){ const a=t*5+i*2.1; c.fillRect(p.x+Math.cos(a)*7,p.y-9+Math.sin(a*1.3)*3,1.3,1.3); } c.strokeStyle='rgba(150,170,60,0.5)'; c.lineWidth=0.7; for(let i=0;i<2;i++){ const ph=(t*0.7+i*0.5)%1; c.beginPath(); c.moveTo(p.x-3+i*5,p.y-2-ph*12); c.quadraticCurveTo(p.x-6+i*5,p.y-6-ph*12,p.x-3+i*5,p.y-10-ph*12); c.stroke(); } c.restore(); } };
HOOK.draw.push((c,t)=>{ const W=cur(), f=F(); if(G.ego) return;
  for(const b of W.b){ if(b.type==='liege'&&b.towel){ const m=A().iso(b.x+0.5,b.y+0.5); c.save(); c.translate(m.x,m.y-6); c.fillStyle='#e23b3b'; c.beginPath(); c.moveTo(-12,-1); c.lineTo(5,-8); c.lineTo(14,-3); c.lineTo(-3,4); c.closePath(); c.fill(); c.fillStyle='#fff'; for(let i=0;i<4;i++){ c.beginPath(); c.moveTo(-9+i*5.5,-2-i*1.6); c.lineTo(-7+i*5.5,-3-i*1.6); c.lineTo(-1+i*5.5,1-i*1.6); c.lineTo(-3+i*5.5,2-i*1.6); c.fill(); } c.restore(); A().bubble(c,m.x,m.y-18,'RESERVIERT',{size:7,bg:'#fff3c4'}); }
    if(b.clog){ const m=A().iso(b.x+b.w/2,b.y+b.h/2+0.6); c.save(); c.fillStyle='rgba(90,70,40,0.75)'; c.beginPath(); c.ellipse(m.x,m.y,14,5,0,0,7); c.fill(); c.strokeStyle='#3a2a1a'; c.lineWidth=0.7; for(let i=0;i<7;i++){ c.beginPath(); c.arc(m.x-6+i*2,m.y-3,3+Math.sin(i)*1.2,0.4,2.6); c.stroke(); } c.restore(); A().bubble(c,m.x,m.y-30,'VERSTOPFT 🤢',{size:7}); }
    if(b.offer&&b.offer.until>Date.now()){ const m=A().iso(b.x+b.w/2,b.y+b.h/2); HOOK.offerMark&&HOOK.offerMark(c,b,m,t); } }
  for(const v of G.vis){ if(v.hide) continue; const p=A().iso(v.gx,v.gy); const top=p.y-(v.state==='swim'?18:v.state==='lie'?32:56);
    if(v.krawall==='boxjunge'){ c.save(); c.fillStyle='#1a1a1a'; c.fillRect(p.x+8,p.y-9,9,6); c.fillStyle='#ff2fa0'; c.beginPath(); c.arc(p.x+10.5,p.y-6,1.6,0,7); c.arc(p.x+14.5,p.y-6,1.6,0,7); c.fill(); for(let i=0;i<3;i++){ const ph=(t*0.9+i/3)%1; c.globalAlpha=1-ph; c.fillStyle=['#ff2fa0','#59ffe9','#ffd23f'][i]; c.font='bold 10px sans-serif'; c.fillText(i%2?'♪':'♫',p.x+12+Math.sin(t*3+i)*8,p.y-14-ph*26); } c.restore(); }
    if(v.krawall&&!v.said){ A().badge(c,p.x,top-4,'help',t); }
    if(v.th&&v.th.t>0&&!v.said) cloud(c,p.x+6,top,v.th.tx); }
  for(const s of G.staff){ if(s.strike>0){ const p=A().iso(s.gx,s.gy); c.save(); c.translate(p.x+9,p.y-46); c.fillStyle='#7a5a3a'; c.fillRect(-0.8,0,1.6,24); c.fillStyle='#fff'; c.strokeStyle='#d8302f'; c.lineWidth=1.4; c.fillRect(-12,-12,24,12); c.strokeRect(-12,-12,24,12); c.fillStyle='#d8302f'; c.font='bold 7px sans-serif'; c.textAlign='center'; c.fillText('STREIK',0,-4); c.restore(); }
    else if(s.th&&s.th.t>0){ const p=A().iso(s.gx,s.gy); cloud(c,p.x+6,p.y-56,s.th.tx); } }
  if(f.sponsor){ const e=A().entrance(); const p=A().iso(e.x+2.2,e.y-0.2); c.save(); c.translate(p.x,p.y); c.fillStyle='#555'; c.fillRect(-14,-30,2,30); c.fillRect(12,-30,2,30); c.fillStyle='#fffbe6'; c.strokeStyle='#d8302f'; c.lineWidth=1.5; c.fillRect(-22,-46,44,18); c.strokeRect(-22,-46,44,18); c.fillStyle='#1d2433'; c.font='bold 5.5px "Nunito",sans-serif'; c.textAlign='center'; c.fillText('PRÄSENTIERT VON',0,-40); c.font='bold 6.5px "Nunito",sans-serif'; c.fillText(f.sponsor.name.slice(0,22),0,-32); c.restore(); } });
HOOK.screen.push((c,t)=>{ const f=F(); if(f.sponsor&&f.sponsor.id==='senf'&&!G.ego){ c.save(); c.globalCompositeOperation='multiply'; c.fillStyle='rgba(255,236,120,0.10)'; c.fillRect(0,0,G.W,G.H); c.restore(); } });
// ---------- Antippen: Krawallgäste, Handtücher, Bürgermeister, Pfützen ----------
HOOK.tap.push((w,g)=>{ const W=cur(); const hitR=18/G.cam.z+6;
  for(const v of G.vis){ if(v.hide) continue; const p=A().iso(v.gx,v.gy); if(Math.hypot(w.x-p.x,w.y-(p.y-16))>hitR) continue;
    if(v.krawall){ if((W.staff.security||0)>0&&!G.staff.some(s=>s.type==='security'&&s.strike>0)){ v.krT=99; A().say(v,'Oh-oh… KALLE!',2); G.ui.toast('Security Kalle ist unterwegs!',''); sfx('whistle'); } else { v.hp=(v.hp??3)-1; sfx('hit'); if(v.hp<=0) kickOut(v,'player'); else { A().say(v,pick(['Fass mich nich an!','Ich kenn meine Rechte!','Noch '+v.hp+'x und ich geh…']),1.8); } } return true; }
    if(v.vip15==='buergermeister'&&!v.shook){ v.shook=true; A().say(v,'Schöner Händedruck! Machen wir ein Foto!',2.8); const pp=A().iso(v.gx,v.gy); G.fx.push({k:'sparkle',x:pp.x,y:pp.y-30,t:0}); sfx('sparkle'); A().addXp(10); return true; } }
  for(const b of W.b){ if(b.type==='liege'&&b.towel){ const m=A().iso(b.x+0.5,b.y+0.5); if(Math.hypot(w.x-m.x,w.y-(m.y-8))<hitR){ b.towel=0; b.closed=false; A().floatText(m.x,m.y-20,'Handtuch weg! 🏖️','#7dffb0'); A().addXp(3); sfx('clean'); return true; } } }
  return false; });
// ---------- Personal-Gedanken ----------
function staffThoughts(dt){ const f=F(); for(const s of G.staff){ if(s.th){ s.th.t-=dt; if(s.th.t<=0) s.th=null; } if(s.said){ s.said.t-=dt; if(s.said.t<=0) s.said=null; } if(!s.th&&R()<dt*0.04){ const m=f.morale[s.type]??80; if(m<45) s.th={tx:pick(['Mehr Kohle! 💶','Feierabend…','Ich kündige gleich','Für DEN Lohn?']),t:3}; else if(m>85&&R()<0.4) s.th={tx:pick(['Läuft! 👍','Bester Chef!','Pfeif-Laune 🎵']),t:3}; } } }
// ---------- Haupt-Tick ----------
HOOK.tick.push((dt,W)=>{ F(); if(G.duell&&G.duell.noFun) return; for(const v of G.vis){ if(v.th){ v.th.t-=dt; if(v.th.t<=0) v.th=null; } if(v.thirst>0) v.thirst-=dt; if(v.ateT>0) v.ateT-=dt; }
  G.thT=(G.thT||0)+dt; if(G.thT>0.5){ G.thT=0; thoughtTick(W); }
  annTick(dt,W); heatTick(dt,W); troubleTick(dt,W); mishapTick(dt,W); slipTick(dt,W); moraleTick(dt,W); vipTick(dt,W); sponsorTick(dt,W); staffThoughts(dt); });
// ---------- Zeitung (Tagesbericht als freche Schlagzeilen) ----------
function fill(s,n,extra={}){ return s.replace('{n}',A().fmt(n)).replace('{b}',extra.b||'Das Bad').replace('{s}',extra.s||'').replace('{w}',extra.w||''); }
export function headlines(d,log){ log=log||newLog(); d=d||{}; const out=[]; const add=(k,n,ex)=>{ const a=D.HEADLINES[k]; if(a) out.push(fill(a[((d.visitors||0)+out.length)%a.length],n,ex)); };
  if(log.vomit>=1) add('vomit',log.vomit); if(log.kalle>=1) add('krawall',log.kalle); if(log.slip>=2) add('slip',log.slip); if(log.salt>=3) add('salt',log.salt); if(log.strike) add('strike',log.strike);
  if(log.vipBad) add('vip_bad',0); else if(log.vipOk) add('vip_ok',0); if(log.sponsor) add('sponsor',0,{s:log.sponsor,b:(WORLDS.find(w=>w.id===S.world)||{}).sub});
  if(log.offers) add('offer',log.offers); if((d.kicks||0)>=3) add('spanner',d.kicks); if(log.hot>=3) add('hot',log.hot); if(log.cold>=3) add('cold',log.cold);
  const dirt=d.dirtN?d.dirtSum/d.dirtN:0; if(dirt>6) add('dirty',0); else if(d.dirtN>3&&dirt<1.5) add('clean',0);
  if((d.income||0)>=2000) add('rich',d.income); else if(d.visitors>5&&(d.income||0)<200) add('poor',d.income||0);
  if((d.visitors||0)>=150) add('busy',d.visitors); else if(d.visitors>0&&d.visitors<15) add('empty',d.visitors);
  while(out.length<3) out.push(D.HEADLINES.filler[(out.length+(d.visitors||0))%D.HEADLINES.filler.length]); return out.slice(0,5); }
export function newspaperHTML(d,log,date){ const h=headlines(d,log); const dt=date||new Date().toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  return '<div class="paper15"><div class="ph"><span>Nr. '+(100+((d&&d.visitors)||0)%900)+'</span><b>Ruhrpott-Kurier</b><span>0,50 DM</span></div><div class="pdate">'+dt+' · Unabhängig, aber nicht ganz dicht</div><h1>'+h[0]+'</h1><div class="pcols">'+h.slice(1).map((x,i)=>'<div class="pc"><h3>'+x+'</h3><p>'+blurb(i,d,log)+'</p></div>').join('')+'</div></div>'; }
function blurb(i,d,log){ const B=['Augenzeugen berichten von dramatischen Szenen am Beckenrand. Der Bademeister wollte sich nicht äußern, er pfiff nur.','Die Stadtverwaltung prüft. Und prüft. Und prüft.','Leserbrief von Oma Hilde: „Früher hätte es so was nicht gegeben.“','Ein Sprecher des Bades: „Kein Kommentar. Wollen Sie Pommes?“']; return B[(i+((d&&d.visitors)||0))%B.length]; }
// Tageswechsel: Log archivieren
export function rollLog(){ const f=F(); const old=f.log; f.prevLog=old; f.log=newLog(); return old; }
HOOK.roll=()=>rollLog();
