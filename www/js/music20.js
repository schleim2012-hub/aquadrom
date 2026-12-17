// Aquadrom 2.0 – Musiksystem: Titel, Welt-Musik, Events/Minispiele, Eröffnung; Crossfade, Lautstärke, Aus-Schalter
// Dateien: www/music/<name>.mp3 (aus art-src/music/ kopieren). Fehlt eine Datei, läuft die alte synthetische Lounge-Schleife weiter (kein Fehler).
import { S } from './state.js';
import { music as synth } from './audio.js';
import { HAVE } from './musiclist.js';
export const TRACKS={ title:'music/titel.mp3', hallenbad:'music/hallenbad.mp3', freibad:'music/freibad.mp3', strand:'music/strand.mp3', alien:'music/alien.mp3', liminal:'music/liminal.mp3', event:'music/event.mp3', mini:'music/minispiel.mp3', open:'music/eroeffnung.mp3' };
const FADE=1.6, XF=3.2; let cur=null, curKey='', stingT=null, avail={};
function vol(){ const o=S&&S.opts||{}; if(o.mus===false) return 0; return (o.musVol??0.6); }
function make(key){ const src=TRACKS[key]; if(!src||avail[key]===false||!HAVE.includes(key)) return null; const a=new Audio(); a.src=src; a.loop=false; a.preload='auto'; a.volume=0; a.onerror=()=>{ avail[key]=false; if(cur===a&&vol()>0) synth(true); }; if(key!=='open'){ a.ontimeupdate=()=>loopXF(a,key); a.onended=()=>{ if(cur===a&&!a._xf){ a.currentTime=0; a.play().catch(()=>{}); } }; } return a; }
// sauberer Loop: kurz vor Ende startet dieselbe Datei neu und wird übergeblendet
function loopXF(a,key){ if(a!==cur||a._xf||key!==curKey) return; const d=a.duration; if(!d||!isFinite(d)||d<XF*3||a.currentTime<d-XF) return; a._xf=true; const b=make(key); if(!b){ a._xf=false; return; } cur=b; b.play().then(()=>fade(b,vol(),XF)).catch(()=>{}); fade(a,0,XF,()=>{ try{ a.pause(); }catch(e){} }); }
function fade(a,to,sec,done){ if(!a) { done&&done(); return; } const from=a.volume, t0=performance.now(); const step=()=>{ const k=Math.min(1,(performance.now()-t0)/(sec*1000)); try{ a.volume=Math.max(0,Math.min(1,from+(to-from)*k)); }catch(e){} if(k<1) requestAnimationFrame(step); else done&&done(); }; step(); }
export function play(key){ if(key===curKey) return; curKey=key; const old=cur; cur=null; if(old){ fade(old,0,FADE,()=>{ try{ old.pause(); }catch(e){} }); } const v=vol(); if(!key||v<=0) return; const a=make(key); if(!a){ synth(true); return; } cur=a; a.play().then(()=>{ synth(false); fade(a,v,FADE); }).catch(()=>{}); }
// kurzer Jingle (Eröffnung), danach zurück zur vorherigen Musik
export function cue(key){ const back=curKey; const v=vol(); if(v<=0) return; const a=make(key); if(!a) return; if(cur) fade(cur,v*0.25,0.6); a.volume=v; a.play().catch(()=>{}); clearTimeout(stingT); const restore=()=>{ if(cur&&curKey===back) fade(cur,vol(),1.2); }; a.onended=restore; stingT=setTimeout(()=>fade(a,0,2.5,()=>{ try{ a.pause(); }catch(e){} restore(); }),25500); }
export function setVolume(v){ if(S) { S.opts.musVol=v; } if(cur) cur.volume=Math.max(0,Math.min(1,v*(S.opts.mus===false?0:1))); }
export function setOn(on){ if(S) S.opts.mus=!!on; if(!on) synth(false); if(!on){ const k=curKey; play(null); curKey=''; pendingKey=k; } else { const k=pendingKey||'title'; curKey=''; play(k); } }
let pendingKey='';
export function current(){ return curKey; }
export function worldMusic(id){ play(TRACKS[id]?id:'hallenbad'); }
