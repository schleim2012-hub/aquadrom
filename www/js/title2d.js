// Aquadrom 1.3 – Titelbild: gemalte Diorama-Szene mit der Kern-Besetzung
import * as SP from './sprites.js';
import { iso, poolBasin, poly, hash, ellipse, star } from './art.js';
export function startTitle2D(cv){ const c=cv.getContext('2d'); let alive=true; const t0=performance.now();
  const Wd={id:'hallenbad',indoor:true};
  const B=[ {type:'rutsche',x:0,y:-1,w:2,h:4,lvl:3,id:1}, {type:'sauna',x:3,y:-3,w:2,h:2,lvl:2,id:2}, {type:'turm',x:6,y:-2,w:1,h:1,lvl:2,id:3}, {type:'kiosk',x:11,y:-1,w:2,h:2,lvl:2,id:4}, {type:'pflanze',x:9,y:-3,w:1,h:1,lvl:3,id:5},
    {type:'schirm',x:12,y:3,w:1,h:1,lvl:2,id:6}, {type:'liege',x:11,y:4,w:1,h:1,lvl:1,id:7}, {type:'eis',x:-1,y:5,w:1,h:1,lvl:2,id:8}, {type:'whirl',x:13,y:6,w:2,h:2,lvl:3,id:9} ];
  const pool={type:'becken',x:3,y:0,w:7,h:4,q:1};
  const cast=['oma','touri','daemonin','kumpel','teufel','zombie','tentakel','cyborg'];
  function frame(now){ if(!alive||!cv.isConnected) return; requestAnimationFrame(frame); const t=(now-t0)/1000;
    const D=Math.min(2,window.devicePixelRatio||1); const Wc=cv.clientWidth, Hc=cv.clientHeight; if(cv.width!==Math.round(Wc*D)||cv.height!==Math.round(Hc*D)){ cv.width=Math.round(Wc*D); cv.height=Math.round(Hc*D); }
    c.setTransform(D,0,0,D,0,0); c.imageSmoothingEnabled=true; c.imageSmoothingQuality='high';
    SP.backdrop(c,'hallenbad',Wc,Hc,Math.sin(t*0.1)*400,0,t);
    const z=Math.min(Wc/700,Hc/380); const cx=Wc/2-iso(6.5,3).x*z, cy=Hc*0.62-iso(6.5,3).y*z; c.setTransform(D*z,0,0,D*z,D*cx,D*cy);
    // Boden: glänzende Kacheln, weich ausgeblendet
    for(let y=-5;y<12;y++) for(let x=-4;x<18;x++){ const a=iso(x,y),b=iso(x+1,y),cc=iso(x+1,y+1),d=iso(x,y+1); const dd=Math.hypot(x-6.5,(y-3)*1.4); const al=Math.max(0,1-dd/10); if(al<=0) continue; c.globalAlpha=al; poly(c,[a,b,cc,d],(x+y)%2?'#bff0e4':'#f6fbff','rgba(95,162,176,0.6)'); if(hash(x,y)<0.1) poly(c,[a,b,cc,d],'rgba(255,154,213,0.35)'); }
    c.globalAlpha=1;
    // Neon-Spiegelungen auf nassen Kacheln
    c.save(); c.globalCompositeOperation='lighter'; for(let i=0;i<6;i++){ const p=iso(1+i*2.4,6.5); const g=c.createRadialGradient(p.x,p.y,1,p.x,p.y,60); g.addColorStop(0,i%2?'rgba(255,80,220,0.22)':'rgba(80,255,240,0.2)'); g.addColorStop(1,'rgba(0,0,0,0)'); c.fillStyle=g; c.save(); c.translate(p.x,p.y); c.scale(1,0.4); c.translate(-p.x,-p.y); c.fillRect(p.x-60,p.y-60,120,120); c.restore(); } c.restore();
    poolBasin(c,pool,t,Wd,{depth:16,lanes:4,lights:true});
    const list=B.map(b=>({k:b.x+b.y+(b.w+b.h)/2,b})); cast.forEach((id,i)=>list.push({k:5.2+i*0.55+3.6,id,gx:2.6+i*1.15,gy:5.2+(i%2)*0.5,i})); list.push({k:9+(-1)+0.2,id:'spanner',gx:9.6,gy:-1.6,sp:true});
    list.sort((a,b)=>a.k-b.k);
    for(const o of list){ if(o.b){ SP.drawBuilding(c,o.b,t,'hallenbad'); SP.paintOverlay(c,o.b,t,Wd,{guardsOn:o.b.type==='turm',lookAt:i=>cast[i%8],fkk:false}); if(o.b.type==='whirl'){ const r=o.b._r; if(r) SP.drawChar(c,'daemonin',r.x+r.w*0.4,r.y+r.h*0.38,{t,pose:'tub',cut:0.36,seed:3}); } continue; }
      const p=iso(o.gx,o.gy); if(o.sp){ SP.drawChar(c,'spanner',p.x,p.y,{t,pose:'peek',seed:1}); continue; }
      const wave=Math.sin(t*1.3+o.i*1.7); SP.drawChar(c,o.id,p.x,p.y-(wave>0.85?(wave-0.85)*40:0),{t,pose:'stand',seed:o.i,mirror:o.i>=4,lean:wave>0.85?0.05:0}); }
    for(let i=0;i<10;i++){ const ph=(t*0.25+hash(i,4))%1; const p=iso(2+hash(i,5)*10,hash(i,6)*6); star(c,p.x,p.y-20-ph*60,1+Math.sin(ph*Math.PI)*2,`rgba(255,240,255,${Math.sin(ph*Math.PI)*0.8})`); }
  }
  requestAnimationFrame(frame); return { stop(){ alive=false; } }; }
