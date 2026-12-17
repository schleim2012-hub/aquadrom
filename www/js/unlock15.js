// Aquadrom 1.5 – Freischalten: nächste Welt erst, wenn Bad-Wert UND Gästezahl erreicht sind
import { S } from './state.js';
import { WORLDS, BUILD } from './data.js';
export const NEED={ freibad:{value:6000,guests:150}, strand:{value:22000,guests:600}, alien:{value:70000,guests:1600}, liminal:{value:200000,guests:4000} };
export function poolValue(){ let v=0; for(const id in S.worlds) for(const b of S.worlds[id].b){ const B=BUILD[b.type]; if(!B) continue; v+=B.cost; for(let l=1;l<(b.lvl||1);l++) v+=Math.round(B.cost*((B.up&&B.up[l])||0)); } return v; }
export function guests(){ return S.stats.visitors||0; }
export function needOf(w){ return NEED[w.id]||{value:0,guests:0}; }
export function unlockOK(w){ const n=needOf(w); return poolValue()>=n.value&&guests()>=n.guests; }
export function nextWorld(){ return WORLDS.find(w=>!S.worlds[w.id]); }
const f=n=>Math.round(n).toLocaleString('de-DE');
export function needHTML(w,big){ const n=needOf(w), pv=poolValue(), gs=guests(); const a=Math.min(1,pv/Math.max(1,n.value)), b=Math.min(1,gs/Math.max(1,n.guests));
  return '<div class="need15 '+(big?'big':'')+'"><div class="nr '+(a>=1?'ok':'')+'"><span>🏗️ Bad-Wert</span><div class="nb"><i style="width:'+(a*100)+'%"></i></div><b>'+f(pv)+' / '+f(n.value)+'</b></div><div class="nr '+(b>=1?'ok':'')+'"><span>👥 Gäste gesamt</span><div class="nb"><i style="width:'+(b*100)+'%"></i></div><b>'+f(gs)+' / '+f(n.guests)+'</b></div></div>'; }
export function chipText(){ const w=nextWorld(); if(!w) return ''; const n=needOf(w); const pv=poolValue(), gs=guests(); const ok=pv>=n.value&&gs>=n.guests; return '<b>'+(ok?'🔓 ':'🔒 ')+w.name+'</b><span class="'+(pv>=n.value?'ok':'')+'">🏗️ '+f(pv)+'/'+f(n.value)+'</span><span class="'+(gs>=n.guests?'ok':'')+'">👥 '+f(gs)+'/'+f(n.guests)+'</span>'; }
