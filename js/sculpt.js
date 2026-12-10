// Aquadrom 1.2 – skulptierte PS2-Low-Poly-Figuren (Loft-Anatomie + gemalte 256er-Texturen)
import * as THREE from '../lib/three.module.js';
import { cvTex, hx, rgb, lerpC } from './retro.js';
const PI=Math.PI, TAU=PI*2;
const D=(a,b)=>a===undefined||a===null?b:a;
// ---------- Geometrie ----------
// rings: [{y, rx, rf, rb, cx, cz, k:(a)=>mult}] — a=0 vorne (+Z); UV: u=0.5 vorne, v nach y
export function loft(rings,seg=12,o={}){ const pos=[], uv=[], idx=[], ax=[]; const n=rings.length; const y0=D(o.v0,rings[0].y), y1=D(o.v1,rings[n-1].y);
  for(let i=0;i<n;i++){ const r=rings[i]; for(let j=0;j<=seg;j++){ const u=j/seg; const a=(u-0.5)*TAU; const ca=Math.cos(a), sa=Math.sin(a); const kk=r.k?r.k(a):1;
      const zr=ca>=0?D(r.rf,r.rz):D(r.rb,r.rz); pos.push(D(r.cx,0)+sa*r.rx*kk, r.y, D(r.cz,0)+ca*zr*kk); uv.push(u,(r.y-y0)/(y1-y0||1)); ax.push(D(r.cx,0),r.y,D(r.cz,0)); } }
  for(let i=0;i<n-1;i++) for(let j=0;j<seg;j++){ const a=i*(seg+1)+j, b=a+seg+1; idx.push(a,b,a+1,b,b+1,a+1); }
  const desc=rings[n-1].y<rings[0].y;
  const capV=(i,top)=>{ const r=rings[i]; const c=pos.length/3; const up=top?1:-1; pos.push(D(r.cx,0),r.y+up*(top?D(o.capUp,0):D(o.capDn,0)),D(r.cz,0)); uv.push(0.5,top?1:0); ax.push(D(r.cx,0),r.y-up*0.2,D(r.cz,0)); for(let j=0;j<seg;j++){ const a=i*(seg+1)+j; idx.push(a,a+1,c); } };
  if(o.capA!==false) capV(0,desc); if(o.capB!==false) capV(n-1,!desc);
  orient(pos,idx,ax,!!o.flip);
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx);
  g.computeVertexNormals(); seamFix(g,n,seg); return g; }
// Dreiecke nach außen drehen (Normalen weg von der Achse)
function orient(pos,idx,ax,inward){ for(let t=0;t<idx.length;t+=3){ const a=idx[t]*3, b=idx[t+1]*3, c=idx[t+2]*3; const ux=pos[b]-pos[a], uy=pos[b+1]-pos[a+1], uz=pos[b+2]-pos[a+2], vx=pos[c]-pos[a], vy=pos[c+1]-pos[a+1], vz=pos[c+2]-pos[a+2];
  const nx=uy*vz-uz*vy, ny=uz*vx-ux*vz, nz=ux*vy-uy*vx; const ox=(pos[a]+pos[b]+pos[c]-ax[a]-ax[b]-ax[c]), oy=(pos[a+1]+pos[b+1]+pos[c+1]-ax[a+1]-ax[b+1]-ax[c+1]), oz=(pos[a+2]+pos[b+2]+pos[c+2]-ax[a+2]-ax[b+2]-ax[c+2]);
  const d=nx*ox+ny*oy+nz*oz; if((d<0)!==inward){ const k=idx[t+1]; idx[t+1]=idx[t+2]; idx[t+2]=k; } } }
function seamFix(g,n,seg){ const nm=g.attributes.normal; for(let i=0;i<n;i++){ const a=i*(seg+1), b=a+seg; const x=(nm.getX(a)+nm.getX(b))/2, y=(nm.getY(a)+nm.getY(b))/2, z=(nm.getZ(a)+nm.getZ(b))/2; const l=Math.hypot(x,y,z)||1; nm.setXYZ(a,x/l,y/l,z/l); nm.setXYZ(b,x/l,y/l,z/l); } }
// Röhre entlang Punkten mit Radien (Hörner, Schwänze, Tentakel)
export function sweep(pts,rad,seg=6,o={}){ const pos=[], uv=[], idx=[]; const n=pts.length; const V=THREE.Vector3; const P=pts.map(p=>new V(p[0],p[1],p[2])); let prevN=null;
  for(let i=0;i<n;i++){ const t=new V().subVectors(P[Math.min(n-1,i+1)],P[Math.max(0,i-1)]).normalize(); let nr=prevN?prevN.clone().sub(t.clone().multiplyScalar(prevN.dot(t))).normalize():new V(Math.abs(t.y)<0.9?0:1,Math.abs(t.y)<0.9?1:0,0).cross(t).normalize(); prevN=nr; const bn=new V().crossVectors(t,nr);
    const r=typeof rad==='function'?rad(i/(n-1)):rad[i]; const fl=o.flat||1; for(let j=0;j<=seg;j++){ const a=j/seg*TAU; const c=Math.cos(a)*r, s=Math.sin(a)*r*fl; pos.push(P[i].x+nr.x*c+bn.x*s,P[i].y+nr.y*c+bn.y*s,P[i].z+nr.z*c+bn.z*s); uv.push(j/seg,i/(n-1)); } }
  for(let i=0;i<n-1;i++) for(let j=0;j<seg;j++){ const a=i*(seg+1)+j, b=a+seg+1; idx.push(a,a+1,b,b,a+1,b+1); }
  const ax=[]; for(let i=0;i<n;i++) for(let j=0;j<=seg;j++) ax.push(P[i].x,P[i].y,P[i].z); orient(pos,idx,ax,false);
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals(); return g; }
// spitze Haarsträhne / Flamme (Kegel, vertex-coloriert Basis→Spitze)
function spike(len,r,cols,seg=5,bend=0){ const g=new THREE.ConeGeometry(r,len,seg,3,false); g.translate(0,len/2,0); const p=g.attributes.position; const col=[]; for(let i=0;i<p.count;i++){ const t=p.getY(i)/len; if(bend) p.setZ(i,p.getZ(i)+bend*t*t*len); const c=t<0.4?lerpC(cols[0],cols[1],t/0.4):lerpC(cols[1],cols[2]||cols[1],(t-0.4)/0.6); col.push(c[0]/255,c[1]/255,c[2]/255); } g.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); g.computeVertexNormals(); return g; }
// ---------- Materialien ----------
const tcache=new Map(), mcache=new Map();
function tx(cv){ let t=tcache.get(cv); if(!t){ t=new THREE.CanvasTexture(cv); t.magFilter=THREE.NearestFilter; t.minFilter=THREE.LinearFilter; t.generateMipmaps=false; t.colorSpace=THREE.SRGBColorSpace; t.wrapS=THREE.RepeatWrapping; t.wrapT=THREE.ClampToEdgeWrapping; tcache.set(cv,t); } return t; }
export function SM(src,o={}){ const id=typeof src==='string'?src:(src.__sid||(src.__sid='s'+Math.random())); const key=id+JSON.stringify(o); let m=mcache.get(key); if(m) return m;
  const base={ color:typeof src==='string'?src:'#ffffff', side:o.side||THREE.FrontSide, transparent:!!o.transparent, opacity:D(o.opacity,1), vertexColors:!!o.vc };
  if(typeof src!=='string') base.map=tx(src); if(o.emissive) base.emissive=new THREE.Color(o.emissive); if(o.emI) base.emissiveIntensity=o.emI;
  m=o.shiny?new THREE.MeshPhongMaterial({...base,shininess:o.shiny,specular:new THREE.Color(o.spec||'#555555')}):new THREE.MeshLambertMaterial(base); if(o.basic) m=new THREE.MeshBasicMaterial({...base}); mcache.set(key,m); return m; }
const mk=(g,m,x=0,y=0,z=0)=>{ const o=new THREE.Mesh(g,m); o.position.set(x,y,z); return o; };
// ---------- Mal-Werkzeuge ----------
function dither(x,w,h,amt,r){ const id=x.getImageData(0,0,w,h), d=id.data; for(let i=0;i<d.length;i+=4){ const n=(r()-0.5)*amt; d[i]=Math.max(0,Math.min(255,d[i]+n)); d[i+1]=Math.max(0,Math.min(255,d[i+1]+n)); d[i+2]=Math.max(0,Math.min(255,d[i+2]+n)); } x.putImageData(id,0,0); }
function ell(x,cx,cy,rx,ry,fill,rot=0){ x.beginPath(); x.ellipse(cx,cy,Math.max(0.1,rx),Math.max(0.1,ry),rot,0,TAU); x.fillStyle=fill; x.fill(); }
function rgrad(x,cx,cy,r,c0,c1){ const g=x.createRadialGradient(cx,cy,0,cx,cy,r); g.addColorStop(0,c0); g.addColorStop(1,c1); x.fillStyle=g; x.fillRect(cx-r,cy-r,r*2,r*2); }
function line(x,pts,col,w){ x.beginPath(); x.moveTo(pts[0][0],pts[0][1]); for(let i=1;i<pts.length;i++){ const p=pts[i]; if(p.length===4) x.quadraticCurveTo(p[0],p[1],p[2],p[3]); else x.lineTo(p[0],p[1]); } x.strokeStyle=col; x.lineWidth=w; x.lineCap='round'; x.lineJoin='round'; x.stroke(); }
function poly(x,pts,fill){ x.beginPath(); x.moveTo(pts[0][0],pts[0][1]); for(let i=1;i<pts.length;i++){ const p=pts[i]; if(p.length===4) x.quadraticCurveTo(p[0],p[1],p[2],p[3]); else x.lineTo(p[0],p[1]); } x.closePath(); x.fillStyle=fill; x.fill(); }
const A=(c,a)=>{ const v=hx(c); return `rgba(${v[0]|0},${v[1]|0},${v[2]|0},${a})`; };
// Stoffmuster über Fläche
function pattern(x,X,Y,w,h,col,pat,col2,r){ x.fillStyle=col; x.fillRect(X,Y,w,h); const c2=col2||'#ffffff'; x.save(); x.beginPath(); x.rect(X,Y,w,h); x.clip();
  if(pat==='stripes'){ x.fillStyle=c2; for(let yy=Y;yy<Y+h;yy+=10) x.fillRect(X,yy,w,4); }
  else if(pat==='vstripes'){ x.fillStyle=c2; for(let xx=X;xx<X+w;xx+=12) x.fillRect(xx,Y,4,h); }
  else if(pat==='dots'){ for(let yy=Y+4;yy<Y+h;yy+=10) for(let xx=X+((yy/10|0)%2)*5;xx<X+w;xx+=10) ell(x,xx,yy,2.2,2.2,c2); }
  else if(pat==='flower'){ for(let i=0;i<w*h/260;i++){ const px=X+r()*w, py=Y+r()*h; for(let k=0;k<5;k++){ const a=k/5*TAU; ell(x,px+Math.cos(a)*3,py+Math.sin(a)*3,2.4,2.4,c2); } ell(x,px,py,1.8,1.8,'#ffd23f'); } }
  else if(pat==='leo'){ for(let i=0;i<w*h/120;i++){ const px=X+r()*w, py=Y+r()*h; ell(x,px,py,3,2,'#3a240e',r()*3); ell(x,px+0.5,py,1.4,0.9,col,r()*3); } }
  else if(pat==='denim'){ for(let yy=Y;yy<Y+h;yy+=2){ x.fillStyle=A('#ffffff',0.06+0.05*Math.sin(yy*1.7)); x.fillRect(X,yy,w,1); } for(let i=0;i<w*h/30;i++){ x.fillStyle=A('#ffffff',0.12*r()); x.fillRect(X+r()*w,Y+r()*h,2,1); } }
  x.restore(); }
// Falten (weiche dunkle Bögen)
function folds(x,X,Y,w,h,col,n,r){ for(let i=0;i<n;i++){ const px=X+r()*w, py=Y+r()*h, l=8+r()*18; line(x,[[px,py],[px+l*0.5,py-3-r()*4,px+l,py+r()*4]],A(rgb(hx(col),0.6),0.45),1.6); line(x,[[px+1,py+2],[px+l*0.5,py-1,px+l,py+2]],A(rgb(hx(col),1.25),0.25),1); } }
// ---------- Kopf-Textur (512×256, Winkel-Mapping) ----------
const HX=(deg)=>256+deg*1.4222, HY=(y)=>256-y*914.3; // y in Kopf-Einheiten (0..0.28)
function faceTex(s){ const key='F2'+JSON.stringify([s.skin,s.hair,s.hairStyle,s.eyes,s.mouth,s.brows,s.lips,s.stubble,s.beard,s.mustache,s.shades,s.glow,s.fem,s.old,s.zombie,s.cyborg,s.eyeCol,s.blush,s.kid,s.lashes,s.fire,s.cap,s.hat]);
  return cvTex(key,512,256,(x,w,h,r)=>{ const sk=s.skin||'#f1c7a5', S=hx(sk);
    // Haut mit Schattierung
    const g=x.createLinearGradient(0,0,0,h); g.addColorStop(0,rgb(S,1.04)); g.addColorStop(0.55,rgb(S,1)); g.addColorStop(0.85,rgb(S,0.93)); g.addColorStop(1,rgb(S,0.8)); x.fillStyle=g; x.fillRect(0,0,w,h);
    // Seiten/Hinterkopf dunkler, Wangen hell
    const gx=x.createLinearGradient(0,0,w,0); gx.addColorStop(0,A(rgb(S,0.8),0.5)); gx.addColorStop(0.32,A(rgb(S,0.9),0.2)); gx.addColorStop(0.5,A(rgb(S,1.1),0)); gx.addColorStop(0.68,A(rgb(S,0.9),0.2)); gx.addColorStop(1,A(rgb(S,0.8),0.5)); x.fillStyle=gx; x.fillRect(0,0,w,h);
    for(const sd of [-1,1]){ rgrad(x,HX(sd*30),HY(0.105),30,A(rgb(S,1.12),0.55),A(rgb(S,1.1),0)); // Wangenknochen
      rgrad(x,HX(sd*44),HY(0.07),26,A(rgb(S,0.78),0.45),A(rgb(S,0.8),0)); // Kieferschatten
      rgrad(x,HX(sd*16),HY(0.138),14,A(rgb(S,0.74),0.45),A(rgb(S,0.8),0)); } // Augenhöhle
    rgrad(x,HX(0),HY(0.205),40,A(rgb(S,1.12),0.35),A(rgb(S,1.1),0)); // Stirnglanz
    // Nase (Schatten + Nasenlöcher)
    line(x,[[HX(-5),HY(0.15)],[HX(-6),HY(0.12),HX(-9),HY(0.1)]],A(rgb(S,0.65),0.55),3); line(x,[[HX(3),HY(0.15)],[HX(4),HY(0.12),HX(6),HY(0.1)]],A(rgb(S,1.2),0.35),2);
    ell(x,HX(-4.5),HY(0.098),3,1.8,A(rgb(S,0.45),0.85)); ell(x,HX(4.5),HY(0.098),3,1.8,A(rgb(S,0.45),0.85)); rgrad(x,HX(0),HY(0.09),10,A(rgb(S,0.7),0.45),A(rgb(S,0.7),0));
    // Ohren-Schatten (90°)
    for(const sd of [-1,1]) rgrad(x,HX(sd*88),HY(0.125),16,A(rgb(S,0.72),0.55),A(rgb(S,0.72),0));
    // Mund
    const lc=s.lips||(s.fem?'#c0304a':rgb(S,0.72)); const L=hx(lc); const my=HY(0.068), mw=s.kid?16:20; const mt=s.mouth||'flat';
    // Philtrum
    line(x,[[HX(0),HY(0.092)],[HX(0),my-5]],A(rgb(S,0.78),0.35),2);
    if(mt==='grin'||mt==='fangs'){ poly(x,[[HX(-mw/1.1),my-3],[HX(0),my+1,HX(mw/1.1),my-3],[HX(mw*0.7),my+9,HX(0),my+12],[HX(-mw*0.7),my+9,HX(-mw/1.1),my-3]],'#3a0a10');
      poly(x,[[HX(-mw*0.8),my-1],[HX(0),my+2.5,HX(mw*0.8),my-1],[HX(mw*0.6),my+3],[HX(-mw*0.6),my+3]],'#fbf6ee'); if(mt==='fangs'){ for(const sd of [-1,1]) poly(x,[[HX(sd*mw*0.55),my],[HX(sd*mw*0.35),my],[HX(sd*mw*0.45),my+8]],'#ffffff'); }
      line(x,[[HX(-mw),my-4],[HX(0),my-1,HX(mw),my-4]],rgb(L,0.8),2.2); line(x,[[HX(-mw*0.7),my+10],[HX(0),my+14,HX(mw*0.7),my+10]],rgb(L,1),2.6); }
    else if(mt==='o'){ ell(x,HX(0),my+2,9,8,rgb(L,0.95)); ell(x,HX(0),my+2,6.5,5.5,'#3a0a10'); ell(x,HX(0),my+5,4,2,'#c04a5a'); }
    else if(mt==='pout'){ poly(x,[[HX(-mw*0.75),my],[HX(-mw*0.3),my-6,HX(0),my-3],[HX(mw*0.3),my-6,HX(mw*0.75),my],[HX(0),my+1.5]],rgb(L,0.95)); poly(x,[[HX(-mw*0.7),my+0.5],[HX(0),my+12,HX(mw*0.7),my+0.5],[HX(0),my+2]],rgb(L,1.05)); ell(x,HX(-2),my+6,4,1.6,A('#ffffff',0.45)); line(x,[[HX(-mw*0.72),my+0.5],[HX(0),my+2.5,HX(mw*0.72),my+0.5]],rgb(L,0.55),1.4); }
    else { const curve=mt==='smile'?5:mt==='frown'?-4:0.6;
      if(s.fem){ poly(x,[[HX(-mw*0.8),my],[HX(-mw*0.3),my-5,HX(0),my-2.5],[HX(mw*0.3),my-5,HX(mw*0.8),my],[HX(0),my+1.5+curve*0.3]],rgb(L,0.9)); poly(x,[[HX(-mw*0.75),my+0.5],[HX(0),my+9+curve*0.4,HX(mw*0.75),my+0.5],[HX(0),my+2+curve*0.3]],rgb(L,1.05)); ell(x,HX(-3),my+5,4.5,1.5,A('#ffffff',0.4)); }
      line(x,[[HX(-mw*0.82),my-curve*0.35],[HX(0),my+curve,HX(mw*0.82),my-curve*0.35]],s.fem?rgb(L,0.5):A(rgb(S,0.45),0.9),2.2);
      if(!s.fem){ line(x,[[HX(-mw*0.55),my+5+curve*0.4],[HX(0),my+8+curve*0.6,HX(mw*0.55),my+5+curve*0.4]],A(rgb(S,0.78),0.55),2); }
      if(mt==='smile') for(const sd of [-1,1]) line(x,[[HX(sd*mw*0.82),my-2],[HX(sd*mw*0.95),my-4]],A(rgb(S,0.55),0.6),1.5); }
    // Nasolabialfalten / Alter
    if(s.old||mt==='grin'){ for(const sd of [-1,1]) line(x,[[HX(sd*10),HY(0.1)],[HX(sd*20),HY(0.082),HX(sd*21),HY(0.06)]],A(rgb(S,0.62),s.old?0.6:0.35),2); }
    if(s.old){ for(let i=0;i<3;i++) line(x,[[HX(-22),HY(0.2+i*0.012)],[HX(0),HY(0.205+i*0.012),HX(22),HY(0.2+i*0.012)]],A(rgb(S,0.66),0.45),1.4); for(const sd of [-1,1]) for(let i=0;i<3;i++) line(x,[[HX(sd*31),HY(0.142)+i*3-3],[HX(sd*37),HY(0.142)+i*5-5]],A(rgb(S,0.62),0.5),1.2); }
    // Wangenröte
    if(s.blush||s.fem||s.kid) for(const sd of [-1,1]) rgrad(x,HX(sd*27),HY(0.095),15,'rgba(255,80,100,'+(s.blush?0.45:0.25)+')','rgba(255,80,100,0)');
    // Bart / Stoppeln
    const hr=s.hair||'#5b3a1e', HR=hx(hr);
    if(s.stubble||s.zombie){ for(let i=0;i<900;i++){ const a=(r()-0.5)*120, y=0.015+r()*0.075; if(Math.abs(a)<14&&y>0.055&&y<0.09) continue; if(y>0.09-Math.abs(a)*0.0004&&Math.abs(a)<40) continue; x.fillStyle=A(s.zombie?'#3a5a2a':rgb(HR,0.6),0.35); x.fillRect(HX(a),HY(y),1.5,1.5); } }
    if(s.beard){ const B=hx(s.beard); x.save(); x.beginPath(); x.moveTo(HX(-72),HY(0.13)); x.quadraticCurveTo(HX(-60),HY(-0.01),HX(0),HY(-0.02)); x.quadraticCurveTo(HX(60),HY(-0.01),HX(72),HY(0.13)); x.lineTo(HX(60),HY(0.11)); x.quadraticCurveTo(HX(30),HY(0.06),HX(16),HY(0.085)); x.quadraticCurveTo(HX(0),HY(0.045),HX(-16),HY(0.085)); x.quadraticCurveTo(HX(-30),HY(0.06),HX(-60),HY(0.11)); x.closePath(); x.fillStyle=rgb(B,0.9); x.fill(); x.clip(); for(let i=0;i<500;i++){ const px=HX((r()-0.5)*150), py=HY(r()*0.13); line(x,[[px,py],[px+(r()-0.5)*3,py+5+r()*6]],rgb(B,0.7+r()*0.5),1.2); } x.restore(); }
    if(s.mustache){ const Mu=hx(s.mustache); poly(x,[[HX(-20),my+1],[HX(-12),my-12,HX(0),my-9],[HX(12),my-12,HX(20),my+1],[HX(10),my-5,HX(0),my-5],[HX(-10),my-5,HX(-20),my+1]],rgb(Mu,0.9)); for(let i=0;i<40;i++){ const a=(r()-0.5)*34; line(x,[[HX(a),my-9],[HX(a*1.1),my-3]],rgb(Mu,0.7+r()*0.5),1); } }
    // Augen
    const nE=s.eyes||2; const ec=s.glow||s.eyeCol||(['#5a3a1e','#3a6a9a','#4a7a3a','#2a1a10'][(S[0]+S[2])%4]);
    const eye=(ax,ay,sz)=>{ const cx=HX(ax), cy=HY(ay); const ew=17*sz, eh=(s.fem?9.6:7.8)*sz;
      // Lidschatten
      if(s.fem) rgrad(x,cx,cy-4*sz,15*sz,A(s.lids||'#8a4a8a',0.4),A(s.lids||'#8a4a8a',0));
      x.save(); x.beginPath(); x.moveTo(cx-ew,cy+1); x.quadraticCurveTo(cx,cy-eh*1.7,cx+ew,cy-0.5); x.quadraticCurveTo(cx,cy+eh*1.15,cx-ew,cy+1); x.closePath(); x.fillStyle=s.zombie?'#e8eed0':'#f6f2ea'; x.fill(); x.clip();
      const ir=(s.kid?7.5:6.8)*sz; if(!s.zombie){ ell(x,cx+0.5,cy-0.6,ir,ir,rgb(hx(ec),0.75)); ell(x,cx+0.5,cy-0.6,ir*0.75,ir*0.75,ec); ell(x,cx+0.5,cy-0.6,ir*0.42,ir*0.42,s.glow?'#ffffff':'#0c0808'); } else ell(x,cx+0.5,cy,1.6*sz,1.6*sz,'#202010');
      ell(x,cx+2*sz,cy-2.4*sz,1.4*sz,1.4*sz,'#ffffff'); x.fillStyle=A('#000000',0.18); x.fillRect(cx-ew,cy-eh*2,ew*2,eh*0.9); x.restore();
      // Oberlid / Wimpern
      line(x,[[cx-ew-1,cy+1.2],[cx,cy-eh*1.75,cx+ew+1,cy-0.8]],s.fem||s.lashes?'#120808':A(rgb(S,0.35),0.95),s.fem?2.6:2);
      if(s.fem||s.lashes){ line(x,[[cx+ew,cy-1],[cx+ew+4,cy-4.5]],'#120808',1.8); line(x,[[cx+ew-4,cy-eh*1.2],[cx+ew-1,cy-eh*1.9]],'#120808',1.4); line(x,[[cx-ew*0.2,cy-eh*1.65],[cx-ew*0.1,cy-eh*2.2]],'#120808',1.2); }
      line(x,[[cx-ew*0.8,cy-eh*2.1],[cx,cy-eh*2.7,cx+ew*0.8,cy-eh*2.05]],A(rgb(S,0.6),0.45),1.4); // Lidfalte
      line(x,[[cx-ew*0.8,cy+eh*0.95],[cx,cy+eh*1.45,cx+ew*0.85,cy+eh*0.7]],A(rgb(S,0.6),s.old||s.zombie?0.8:0.35),s.zombie?2.6:1.2); };
    if(s.shades){ /* Brille ist Geometrie */ }
    if(nE===1) eye(0,0.15,2.1); else { eye(-19,0.143,1); eye(19,0.143,1); if(nE>=3) eye(0,0.205,0.85); if(nE>=5){ eye(-33,0.1,0.7); eye(33,0.1,0.7); } }
    // Brauen
    if(nE!==1){ const bt=s.brows||(s.fem?'arch':'flat'); const bc=rgb(hx(s.hair||'#3a2a1a'),s.fire?0.5:0.6); const bw=s.fem?2.4:4.2; const by=HY(0.172);
      for(const sd of [-1,1]){ const i0=HX(sd*8), o0=HX(sd*31); let pts;
        if(bt==='angry') pts=[[i0,by+7],[HX(sd*20),by-1,o0,by-5]]; else if(bt==='sad') pts=[[i0,by-4],[HX(sd*20),by-2,o0,by+4]]; else if(bt==='up') pts=[[i0,by-3],[HX(sd*20),by-9,o0,by-2]]; else if(bt==='arch') pts=[[i0,by+1],[HX(sd*22),by-8,o0,by+1]]; else pts=[[i0,by+1],[HX(sd*20),by-3,o0,by+1]];
        line(x,pts,bc,bw); line(x,pts.map(p=>p.map((v,k)=>k%2?v-1:v)),rgb(hx(bc),1.3),0.8); } }
    // Zombie / Cyborg
    if(s.zombie){ for(let i=0;i<14;i++) rgrad(x,HX((r()-0.5)*160),HY(r()*0.26),6+r()*10,A('#4a6a30',0.45),A('#4a6a30',0)); line(x,[[HX(8),HY(0.26)],[HX(28),HY(0.19)]],'#4a1a1a',2); for(let k=0;k<5;k++){ const t=k/4; const px=HX(8+20*t), py=HY(0.26-0.07*t); line(x,[[px-4,py-3],[px+4,py+3]],'#2a0a0a',1.4); } }
    if(s.cyborg){ poly(x,[[HX(5),HY(0.2)],[HX(48),HY(0.2)],[HX(52),HY(0.09)],[HX(8),HY(0.1)]],'#8a959f'); line(x,[[HX(5),HY(0.2)],[HX(48),HY(0.2)],[HX(52),HY(0.09)],[HX(8),HY(0.1)],[HX(5),HY(0.2)]],'#3a4048',2); for(const [a,y] of [[10,0.19],[44,0.19],[46,0.1],[12,0.11]]) ell(x,HX(a),HY(y),2,2,'#cfd6dc'); }
    // Haaransatz auf dem Kopf
    const hs=s.hairStyle||'short'; const capC=s.cap&&!s.hat?s.cap:null;
    if(capC||(hs!=='bald'&&hs!=='none'&&!s.fish)){ const H0=capC?hx(capC):HR; x.save(); x.beginPath(); const front=capC?0.205:(hs==='slick'?0.225:s.fem?0.215:0.218), side=capC?0.15:0.165, back=capC?0.12:(hs==='long'?0.02:0.06);
      x.moveTo(0,HY(back)); x.lineTo(HX(-120),HY(back+0.01)); x.quadraticCurveTo(HX(-100),HY(side-0.01),HX(-86),HY(side+0.02)); if(!s.fem&&!capC){ x.lineTo(HX(-80),HY(0.11)); x.lineTo(HX(-74),HY(0.11)); x.lineTo(HX(-72),HY(side+0.03)); }
      x.quadraticCurveTo(HX(-60),HY(front+0.005),HX(-30),HY(front)); x.quadraticCurveTo(HX(0),HY(front-0.012),HX(30),HY(front)); x.quadraticCurveTo(HX(60),HY(front+0.005),HX(72),HY(side+0.03)); if(!s.fem&&!capC){ x.lineTo(HX(74),HY(0.11)); x.lineTo(HX(80),HY(0.11)); }
      x.lineTo(HX(86),HY(side+0.02)); x.quadraticCurveTo(HX(100),HY(side-0.01),HX(120),HY(back+0.01)); x.lineTo(w,HY(back)); x.lineTo(w,0); x.lineTo(0,0); x.closePath(); x.fillStyle=rgb(H0,0.9); x.fill(); x.clip();
      if(!capC){ for(let i=0;i<1400;i++){ const px=r()*w, py=r()*HY(back); const l=4+r()*9; const dir=(px-256)/256; line(x,[[px,py],[px+dir*3,py+l]],rgb(H0,0.65+r()*0.65),1.1); } }
      else { x.fillStyle=A('#ffffff',0.25); for(let yy=0;yy<h;yy+=14) x.fillRect(0,yy,w,3); }
      x.restore(); if(!capC) line(x,[[HX(-30),HY(front)],[HX(0),HY(front-0.012),HX(30),HY(front)]],A(rgb(H0,0.6),0.5),2); }
    else if(s.old&&hs==='bald'){ const H0=hx(s.hair||'#d8d8d8'); x.fillStyle=rgb(H0,0.95); for(const [a,b] of [[0,HX(-60)],[HX(60),w]]){ for(let i=0;i<300;i++){ const px=a+r()*(b-a), py=HY(0.17)+r()*36; line(x,[[px,py],[px+1,py+5]],rgb(H0,0.8+r()*0.4),1.2); } } }
    dither(x,w,h,10,r); }); }
// ---------- Körper-Texturen ----------
const TX=(deg)=>128+deg*0.7111, TY=(y)=>(0.68-y)*328.2; // Torso 256×256: y −0.10..0.68
function torsoTex(s){ const key='T2'+JSON.stringify([s.skin,s.fem,s.fkk,s.suit,s.suitPat,s.suit2,s.buff,s.fat,s.belly,s.shirt,s.shirtText,s.shirtTextCol,s.print,s.trim,s.badge,s.tie,s.apron,s.hairy,s.zombie,s.onepiece,s.coat,s.robe,s.cyborg,s.longPants,s.denim,s.sleeveless,s.kid,s.whistle,s.trunks,s.old,s.tail,s.tentacles,s.towel]);
  return cvTex(key,256,256,(x,w,h,r)=>{ const sk=s.skin||'#f1c7a5', S=hx(sk);
    const g=x.createLinearGradient(0,0,w,0); g.addColorStop(0,rgb(S,0.86)); g.addColorStop(0.25,rgb(S,0.92)); g.addColorStop(0.5,rgb(S,1.04)); g.addColorStop(0.75,rgb(S,0.92)); g.addColorStop(1,rgb(S,0.86)); x.fillStyle=g; x.fillRect(0,0,w,h);
    const sh=(c,a)=>A(rgb(S,c),a);
    // Anatomie
    line(x,[[TX(-8),TY(0.565)],[TX(-30),TY(0.585),TX(-50),TY(0.57)]],sh(0.7,0.55),2.4); line(x,[[TX(8),TY(0.565)],[TX(30),TY(0.585),TX(50),TY(0.57)]],sh(0.7,0.55),2.4); // Schlüsselbein
    line(x,[[TX(-8),TY(0.555)],[TX(-30),TY(0.575),TX(-50),TY(0.56)]],sh(1.18,0.4),1.4); line(x,[[TX(8),TY(0.555)],[TX(30),TY(0.575),TX(50),TY(0.56)]],sh(1.18,0.4),1.4);
    rgrad(x,TX(0),TY(0.585),12,sh(0.72,0.5),sh(0.72,0)); // Halsgrube
    if(!s.fem){ const pk=s.buff?0.62:0.75; line(x,[[TX(-4),TY(0.36)],[TX(-26),TY(s.buff?0.33:0.35),TX(-46),TY(0.42)]],sh(pk,0.65),s.buff?3.4:2.4); line(x,[[TX(4),TY(0.36)],[TX(26),TY(s.buff?0.33:0.35),TX(46),TY(0.42)]],sh(pk,0.65),s.buff?3.4:2.4);
      rgrad(x,TX(-24),TY(0.43),22,sh(1.12,0.4),sh(1.1,0)); rgrad(x,TX(24),TY(0.43),22,sh(1.12,0.4),sh(1.1,0)); ell(x,TX(-24),TY(0.37),2.3,2,sh(0.66,0.8)); ell(x,TX(24),TY(0.37),2.3,2,sh(0.66,0.8)); }
    line(x,[[TX(0),TY(0.5)],[TX(0),TY(0.12)]],sh(0.82,0.35),2);
    if(s.buff){ for(let j=0;j<3;j++){ for(const sd of [-1,1]){ ell(x,TX(sd*9),TY(0.29-j*0.06),9,8,sh(1.12,0.5)); } line(x,[[TX(-17),TY(0.26-j*0.06)],[TX(17),TY(0.26-j*0.06)]],sh(0.7,0.5),2); } line(x,[[TX(-30),TY(0.32)],[TX(-22),TY(0.06)]],sh(0.7,0.4),2.4); line(x,[[TX(30),TY(0.32)],[TX(22),TY(0.06)]],sh(0.7,0.4),2.4); }
    else if(!s.fat&&!s.belly&&!s.kid){ line(x,[[TX(-26),TY(0.3)],[TX(-20),TY(0.12)]],sh(0.82,0.3),2); line(x,[[TX(26),TY(0.3)],[TX(20),TY(0.12)]],sh(0.82,0.3),2); }
    if(s.fat||s.belly){ rgrad(x,TX(0),TY(0.19),48,sh(1.1,0.4),sh(1.1,0)); line(x,[[TX(-42),TY(0.1)],[TX(0),TY(0.03),TX(42),TY(0.1)]],sh(0.66,0.6),3); }
    ell(x,TX(0),TY(0.14),2.6,3.4,sh(0.55,0.9)); // Nabel
    if(s.fem){ line(x,[[TX(-34),TY(0.3)],[TX(-30),TY(0.2),TX(-38),TY(0.08)]],sh(0.8,0.4),3); line(x,[[TX(34),TY(0.3)],[TX(30),TY(0.2),TX(38),TY(0.08)]],sh(0.8,0.4),3); line(x,[[TX(-36),TY(0.4)],[TX(0),TY(0.36),TX(36),TY(0.4)]],sh(0.78,0.3),3); }
    // Rücken
    line(x,[[4,TY(0.52)],[4,TY(0.08)]],sh(0.78,0.45),3); line(x,[[w-4,TY(0.52)],[w-4,TY(0.08)]],sh(0.78,0.45),3); for(const xx of [TX(-150),TX(150)]) ell(x,xx,TY(0.44),18,12,sh(1.1,0.3));
    if(s.hairy){ const H=hx(s.hair||'#3a2a1a'); for(let i=0;i<700;i++){ const px=TX((r()-0.5)*70), py=TY(0.24+r()*0.24); if(Math.abs(px-128)>18+(py-90)*0.1&&r()<0.6) continue; line(x,[[px,py],[px+(r()-0.5)*3,py+3]],A(rgb(H,0.7),0.8),1); } for(let i=0;i<200;i++){ const py=TY(0.06+r()*0.16), px=TX((r()-0.5)*10); line(x,[[px,py],[px+1,py+3]],A(rgb(H,0.7),0.8),1); } }
    if(s.zombie){ for(let i=0;i<10;i++) rgrad(x,r()*w,r()*h,8+r()*12,A('#3f5a2a',0.5),A('#3f5a2a',0)); }
    if(s.cyborg){ poly(x,[[TX(10),TY(0.5)],[TX(50),TY(0.5)],[TX(54),TY(0.28)],[TX(12),TY(0.3)]],'#8a959f'); ell(x,TX(32),TY(0.4),7,7,'#2ad1ff'); ell(x,TX(32),TY(0.4),3,3,'#e8ffff'); for(const [a,y] of [[14,0.48],[48,0.48],[50,0.3],[16,0.31]]) ell(x,TX(a),TY(y),2,2,'#d0d8e0'); }
    // Unterteil
    const suit=s.suit||'#2a64b8';
    const botTop=s.fem?0.035:(s.trunks==='board'?0.09:0.06);
    if(s.tail||s.tentacles){ }
    else if(s.longPants){ const pc=s.longPants; pattern(x,0,TY(0.075),w,h-TY(0.075),pc,s.denim?'denim':'plain',null,r); x.fillStyle=s.denim?'#6a3a1e':rgb(hx(pc),0.55); x.fillRect(0,TY(0.075),w,9); if(s.denim||!s.fem){ x.fillStyle='#d8d8e0'; x.fillRect(TX(-6),TY(0.075)-1,12,11); x.fillStyle='#8a8a90'; x.fillRect(TX(-3),TY(0.075)+2,6,5); } line(x,[[TX(0),TY(0.05)],[TX(0),h]],A(rgb(hx(pc),0.5),0.7),2); if(s.denim){ for(const sd of [-1,1]) line(x,[[TX(sd*14),TY(0.05)],[TX(sd*30),TY(-0.02),TX(sd*44),TY(0.04)]],A('#e8c060',0.8),1.2); } folds(x,0,TY(0.04),w,40,pc,6,r); }
    else if(s.fem&&!s.onepiece){ const b=suit; x.save(); x.beginPath(); x.moveTo(TX(-62),TY(botTop)); x.quadraticCurveTo(TX(0),TY(botTop-0.025),TX(62),TY(botTop)); x.lineTo(TX(14),h); x.lineTo(TX(-14),h); x.closePath(); x.moveTo(TX(-118),TY(botTop)); x.lineTo(TX(-180),TY(botTop)); x.lineTo(TX(-180),h); x.lineTo(TX(-150),h); x.closePath(); x.rect(0,TY(botTop+0.005),TX(-118),h); x.rect(TX(118),TY(botTop+0.005),w-TX(118),h); x.clip(); pattern(x,0,0,w,h,b,s.suitPat,s.suit2,r); x.restore();
      x.fillStyle=rgb(hx(b),0.7); x.fillRect(TX(-118),TY(botTop)+1,TX(-62)-TX(-118),2); x.fillRect(TX(62),TY(botTop)+1,TX(118)-TX(62),2); for(const sd of [-1,1]) ell(x,TX(sd*88),TY(botTop)+2,3,3,rgb(hx(b),0.8)); }
    else if(!s.onepiece){ const b=suit; pattern(x,0,TY(botTop),w,h-TY(botTop),b,s.suitPat,s.suit2,r); x.fillStyle=rgb(hx(b),0.65); x.fillRect(0,TY(botTop),w,5); x.fillStyle=A('#ffffff',0.35); x.fillRect(0,TY(botTop)+5,w,1); line(x,[[TX(-4),TY(botTop)+3],[TX(-6),TY(botTop)+14]],'#f4f4f4',1.6); line(x,[[TX(4),TY(botTop)+3],[TX(7),TY(botTop)+13]],'#f4f4f4',1.6); for(const sd of [-1,1]){ x.fillStyle=A(s.suit2||'#ffffff',0.85); x.fillRect(TX(sd*90)-2,TY(botTop)+5,4,h); } line(x,[[TX(0),TY(botTop-0.04)],[TX(0),h]],A(rgb(hx(b),0.5),0.6),2); folds(x,TX(-40),TY(botTop-0.02),80,20,b,4,r); }
    if(s.onepiece){ const b=suit; x.save(); x.beginPath(); x.moveTo(0,TY(0.44)); x.lineTo(TX(-60),TY(0.44)); x.quadraticCurveTo(TX(0),TY(0.33),TX(60),TY(0.44)); x.lineTo(w,TY(0.44)); x.lineTo(w,h); x.lineTo(0,h); x.closePath(); x.clip(); pattern(x,0,0,w,h,b,s.suitPat,s.suit2,r); folds(x,TX(-40),TY(0.3),80,60,b,5,r); x.restore(); for(const sd of [-1,1]) line(x,[[TX(sd*40),TY(0.42)],[TX(sd*48),TY(0.56)]],b,5); }
    // Bikini-Bänder (Oberteil über Brust-Geometrie)
    if(s.fem&&!s.fkk&&!s.onepiece&&!s.shirt&&!s.coat&&!s.robe){ const b=s.top||suit; line(x,[[0,TY(0.4)],[TX(-50),TY(0.405)]],b,3.4); line(x,[[w,TY(0.4)],[TX(50),TY(0.405)]],b,3.4); line(x,[[TX(-22),TY(0.46)],[TX(-14),TY(0.55),TX(-10),TY(0.6)]],b,2.6); line(x,[[TX(22),TY(0.46)],[TX(14),TY(0.55),TX(10),TY(0.6)]],b,2.6); line(x,[[TX(-4),TY(0.4)],[TX(4),TY(0.4)]],b,2.6); ell(x,0,TY(0.4),4,3,rgb(hx(b),0.8)); }
    // Oberteile
    const top=s.coat||s.robe||s.shirt;
    if(top){ const T=hx(top); const tb=s.robe||s.coat?h:TY(s.longPants?0.06:0.03); const ny=TY(0.592); x.save(); x.beginPath(); x.moveTo(0,ny); x.lineTo(TX(-20),ny); if(s.coat||s.robe){ x.lineTo(TX(-16),TY(0.6)); x.lineTo(TX(0),TY(s.robe?0.32:0.4)); x.lineTo(TX(16),TY(0.6)); } else if(s.tie){ x.lineTo(TX(-12),TY(0.6)); x.lineTo(TX(0),TY(0.56)); x.lineTo(TX(12),TY(0.6)); } else { x.quadraticCurveTo(TX(0),TY(0.55),TX(20),ny); } x.lineTo(TX(20),ny); x.lineTo(w,ny); x.lineTo(w,tb); x.lineTo(0,tb); x.closePath(); x.clip();
      pattern(x,0,0,w,tb,top,s.robe&&s.robe!=='#ffffff'?'none':(s.shirt&&!s.coat&&!s.robe?s.suitPat:'plain'),s.suit2,r);
      if(s.robe&&s.robe!=='#ffffff'){ for(let i=0;i<26;i++){ const px=r()*w, py=r()*tb; const c='#ffd23f'; poly(x,[[px,py-5],[px+1.5,py-1.5],[px+5,py],[px+1.5,py+1.5],[px,py+5],[px-1.5,py+1.5],[px-5,py],[px-1.5,py-1.5]],c); } for(let i=0;i<10;i++){ const px=r()*w, py=r()*tb; x.strokeStyle='#9ad8ff'; x.lineWidth=1.4; x.beginPath(); x.arc(px,py,4,0.5,5.2); x.stroke(); } }
      if(s.robe==='#ffffff'){ for(let yy=0;yy<tb;yy+=3){ x.fillStyle=A('#d8d8e8',0.25+0.2*((yy/3)%2)); x.fillRect(0,yy,w,1); } }
      folds(x,0,TY(0.5),w,TY(0.0)-TY(0.5),top,16,r);
      // Schattierung an Seiten / unter Brust
      const gg=x.createLinearGradient(0,0,w,0); gg.addColorStop(0,A('#000000',0.18)); gg.addColorStop(0.3,A('#000000',0.0)); gg.addColorStop(0.7,A('#000000',0.0)); gg.addColorStop(1,A('#000000',0.18)); x.fillStyle=gg; x.fillRect(0,0,w,tb);
      if(s.shirt&&!s.coat&&!s.robe){ const tr=s.trim||rgb(T,0.75); line(x,[[TX(-20),ny],[TX(0),TY(0.55)+1,TX(20),ny]],tr,4); x.fillStyle=tr; x.fillRect(0,ny,TX(-20),3); x.fillRect(TX(20),ny,w,3); x.fillRect(0,tb-6,w,6); }
      if(s.tie){ x.fillStyle='#ffffff'; poly(x,[[TX(-12),TY(0.6)],[TX(0),TY(0.56)],[TX(-14),TY(0.54)]],'#f4f4f4'); poly(x,[[TX(12),TY(0.6)],[TX(0),TY(0.56)],[TX(14),TY(0.54)]],'#f4f4f4'); poly(x,[[TX(-4),TY(0.565)],[TX(4),TY(0.565)],[TX(3),TY(0.53)],[TX(-3),TY(0.53)]],s.tie); poly(x,[[TX(-3),TY(0.53)],[TX(3),TY(0.53)],[TX(7),TY(0.2)],[TX(0),TY(0.15)],[TX(-7),TY(0.2)]],s.tie); line(x,[[TX(-3),TY(0.45)],[TX(5),TY(0.4)]],A('#ffffff',0.3),2); for(const yy of [0.48,0.4,0.32,0.24]) ell(x,TX(9),TY(yy),1.4,1.4,'#c8c8d0'); }
      if(s.zombie&&s.shirt){ for(let i=0;i<5;i++){ const px=TX((r()-0.5)*120), py=TY(0.1+r()*0.35); poly(x,[[px-6,py-3],[px+2,py-7],[px+7,py+1],[px+1,py+6],[px-5,py+4]],rgb(S,0.95)); line(x,[[px-6,py-3],[px+2,py-7],[px+7,py+1],[px+1,py+6],[px-5,py+4],[px-6,py-3]],A('#6a6a5a',0.6),1); } for(let i=0;i<4;i++) rgrad(x,TX((r()-0.5)*120),TY(0.1+r()*0.4),10,A('#8a7a4a',0.35),A('#8a7a4a',0)); }
      if(s.coat){ const C=hx(s.coat); poly(x,[[TX(-16),TY(0.6)],[TX(-30),TY(0.6)],[TX(-26),TY(0.48)],[TX(-6),TY(0.4)]],rgb(C,1.12)); poly(x,[[TX(16),TY(0.6)],[TX(30),TY(0.6)],[TX(26),TY(0.48)],[TX(6),TY(0.4)]],rgb(C,1.12)); line(x,[[TX(-6),TY(0.4)],[TX(-6),h]],rgb(C,0.6),2); for(const yy of [0.34,0.24,0.14]){ ell(x,TX(-14),TY(yy),3,3,'#2a2010'); ell(x,TX(14),TY(yy),3,3,'#2a2010'); } x.fillStyle=rgb(C,0.75); x.fillRect(0,TY(0.2),w,10); x.fillStyle='#c8b070'; x.fillRect(TX(-6),TY(0.2)-1,12,12); x.fillStyle=rgb(C,0.75); x.fillRect(TX(-3),TY(0.2)+2,6,6); for(const sd of [-1,1]){ x.fillStyle=rgb(C,0.85); x.fillRect(TX(sd*80)-8,TY(0.55),16,6); } }
      if(s.robe){ const C=hx(s.robe); line(x,[[TX(-18),TY(0.62)],[TX(4),TY(0.3)],[TX(4),h]],rgb(C,0.62),3); line(x,[[TX(-17),TY(0.62)],[TX(3),TY(0.31)]],rgb(C,1.15),2); const belt=s.robe==='#ffffff'?'#e8e8f0':'#ffd23f'; x.fillStyle=belt; x.fillRect(0,TY(0.22),w,9); x.fillStyle=rgb(hx(belt),0.7); x.fillRect(0,TY(0.22)+7,w,2); poly(x,[[TX(6),TY(0.21)],[TX(14),TY(0.08)],[TX(18),TY(0.09)],[TX(10),TY(0.21)]],belt); poly(x,[[TX(-2),TY(0.21)],[TX(-6),TY(0.06)],[TX(-1),TY(0.06)],[TX(3),TY(0.21)]],belt); }
      if(s.print==='smiley'){ ell(x,TX(0),TY(0.33),22,22,'#2a2a10'); ell(x,TX(0),TY(0.33),20,20,'#f6d93a'); ell(x,TX(-7),TY(0.36),2.5,4,'#2a2a10'); ell(x,TX(7),TY(0.36),2.5,4,'#2a2a10'); line(x,[[TX(-13),TY(0.32)],[TX(0),TY(0.24),TX(13),TY(0.32)]],'#2a2a10',2.6); }
      if(s.shirtText){ x.save(); x.font=`900 ${s.shirtText.length>6?11:18}px "Lilita",Impact,sans-serif`; x.textAlign='center'; x.textBaseline='middle'; x.lineWidth=3; x.strokeStyle=A('#000000',0.35); const ty=s.print?TY(0.2):TY(0.4); x.strokeText(s.shirtText,TX(0),ty); x.fillStyle=s.shirtTextCol||'#ffffff'; x.fillText(s.shirtText,TX(0),ty); if(s.backText!==false&&s.shirtText.length>3){ x.strokeText(s.shirtText,TX(180)-256,TY(0.44)); x.fillText(s.shirtText,TX(180)-256,TY(0.44)); x.strokeText(s.shirtText,TX(180),TY(0.44)); x.fillText(s.shirtText,TX(180),TY(0.44)); } x.restore(); }
      if(s.badge){ x.fillStyle='#f4f4f4'; x.fillRect(TX(-46),TY(0.48),30,13); x.strokeStyle='#5a6a8a'; x.lineWidth=1.5; x.strokeRect(TX(-46),TY(0.48),30,13); x.font='italic 9px serif'; x.fillStyle='#1a2a5a'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(s.badge,TX(-46)+15,TY(0.48)+7); }
      x.restore(); }
    if(s.apron){ const Ap=hx(s.apron); poly(x,[[TX(-36),TY(0.46)],[TX(36),TY(0.46)],[TX(40),h],[TX(-40),h]],rgb(Ap,1)); folds(x,TX(-36),TY(0.4),72,120,s.apron,8,r); line(x,[[TX(-36),TY(0.46)],[TX(-30),TY(0.6)]],rgb(Ap,0.8),3); line(x,[[TX(36),TY(0.46)],[TX(30),TY(0.6)]],rgb(Ap,0.8),3); x.fillStyle=rgb(Ap,0.8); x.fillRect(TX(-16),TY(0.2),32,18); x.fillStyle=rgb(Ap,0.7); x.fillRect(0,TY(0.25),w,4); }
    if(s.whistle) line(x,[[TX(-14),TY(0.6)],[TX(-2),TY(0.42),TX(12),TY(0.6)]],'#2a2a2a',1.6);
    dither(x,w,h,9,r); }); }
// Gliedmaßen-Textur (64×128), v=1 oben. bands: [[vTop,vBot,farbe,muster,saum]]
function limbTex(key,skin,bands,o={}){ return cvTex('L2'+key,64,128,(x,w,h,r)=>{ const S=hx(skin); const g=x.createLinearGradient(0,0,w,0); g.addColorStop(0,rgb(S,0.84)); g.addColorStop(0.5,rgb(S,1.05)); g.addColorStop(1,rgb(S,0.84)); x.fillStyle=g; x.fillRect(0,0,w,h);
    if(o.knee){ ell(x,32,h*o.knee,7,5,A(rgb(S,1.12),0.6)); line(x,[[26,h*o.knee+6],[32,h*o.knee+8,38,h*o.knee+6]],A(rgb(S,0.7),0.5),1.4); }
    if(o.elbow){ ell(x,2,h*o.elbow,6,4,A(rgb(S,0.8),0.5)); ell(x,62,h*o.elbow,6,4,A(rgb(S,0.8),0.5)); }
    if(o.hairy){ for(let i=0;i<120;i++){ const px=r()*w, py=h*0.2+r()*h*0.75; line(x,[[px,py],[px+1,py+2.5]],A(o.hairy,0.45),0.8); } }
    if(o.metal){ x.fillStyle='#8a959f'; x.fillRect(0,0,w,h); for(let yy=6;yy<h;yy+=22){ x.fillStyle='#5a646e'; x.fillRect(0,yy,w,3); x.fillStyle='#c8d0d8'; x.fillRect(0,yy+3,w,1); } for(let i=0;i<8;i++) ell(x,8+i*7,h*0.5,1.5,1.5,'#d0d8e0'); x.fillStyle='#2ad1ff'; x.fillRect(28,h*0.3,8,h*0.25); }
    if(o.suckers){ for(let yy=8;yy<h;yy+=14){ ell(x,32,yy,5,4,A('#ffe0f0',0.9)); ell(x,32,yy,2.5,2,A(rgb(S,0.7),0.9)); } }
    if(o.scales){ for(let yy=0;yy<h;yy+=6) for(let xx=((yy/6)%2)*5;xx<w;xx+=10){ x.strokeStyle=A(rgb(S,0.65),0.7); x.lineWidth=1.2; x.beginPath(); x.arc(xx,yy,5,0.2,PI-0.2); x.stroke(); } }
    for(const b of bands){ const y0=(1-b[0])*h, y1=(1-b[1])*h; pattern(x,0,y0,w,y1-y0,b[2],b[3]||'plain',b[5],r); const gg=x.createLinearGradient(0,0,w,0); gg.addColorStop(0,A('#000000',0.2)); gg.addColorStop(0.5,A('#000000',0)); gg.addColorStop(1,A('#000000',0.2)); x.fillStyle=gg; x.fillRect(0,y0,w,y1-y0); if(b[4]){ x.fillStyle=b[4]; x.fillRect(0,y1-4,w,4); } folds(x,0,y0,w,y1-y0,b[2],3,r); }
    dither(x,w,h,8,r); }); }
// ---------- Figur ----------
export function makeChar(s0){ const s={...s0}; const g=new THREE.Group(); const P={}; g.userData.parts=P; g.userData.spec=s;
  const sk=s.skin||'#f1c7a5'; const skM=SM(cvTex('sk2'+sk,32,32,(x,w,h,r)=>{ x.fillStyle=sk; x.fillRect(0,0,w,h); dither(x,w,h,8,r); }));
  const fem=!!s.fem, buff=!!s.buff, fat=!!s.fat, kid=!!s.kid, bel=!!(s.belly||fat);
  const hips=new THREE.Group(); hips.position.y=0.92; g.add(hips); P.hips=hips;
  const torso=new THREE.Group(); hips.add(torso); P.torso=torso;
  const hairCol=s.hair||'#5b3a1e';
  // ---- Torso ----
  const sw=buff?0.205:fem?0.15:fat?0.18:0.168, hw=fem?0.168:fat?0.17:0.15, wa=fat?0.172:bel?0.15:fem?0.112:buff?0.13:0.125;
  const fz=fat?0.14:bel?0.115:0.085;
  if(s.slime){ const sm=SM(s.skin||'#7fe85a',{transparent:true,opacity:0.82,shiny:60,spec:'#ffffff'}); const bg=new THREE.IcosahedronGeometry(0.42,3); const p=bg.attributes.position; for(let i=0;i<p.count;i++){ const y=p.getY(i); p.setY(i,y<0?y*0.55:y*1.15); const k=1+Math.sin(p.getX(i)*9)*0.03+Math.cos(p.getZ(i)*8)*0.03; p.setX(i,p.getX(i)*k*(y<0?1.15:1)); p.setZ(i,p.getZ(i)*k*(y<0?1.15:1)); } bg.computeVertexNormals(); const blob=mk(bg,sm,0,-0.62,0); torso.add(blob); P.blob=blob;
    const eye=mk(new THREE.SphereGeometry(0.11,12,10),SM(cvTex('slimeye',64,32,(x,w,h)=>{ x.fillStyle='#f6f2ea'; x.fillRect(0,0,w,h); ell(x,16,16,7,7,'#3a8a2a'); ell(x,16,16,4,4,'#0c0808'); ell(x,18,13,1.6,1.6,'#fff'); })),0,-0.48,0.33); eye.rotation.y=-PI/2; torso.add(eye);
    const mouth=mk(new THREE.TorusGeometry(0.09,0.02,6,12,PI),SM('#3a0a10'),0,-0.66,0.36); mouth.rotation.z=PI; torso.add(mouth); const head=new THREE.Group(); head.position.y=-0.1; torso.add(head); P.head=head; P.headMesh=eye; return fin(g,s,P); }
  if(s.eyeball){ const head=new THREE.Group(); head.position.y=0.25; hips.add(head); P.head=head;
    const em=SM(cvTex('eyeball2'+s.eyeCol,128,64,(x,w,h,r)=>{ x.fillStyle='#f2ece4'; x.fillRect(0,0,w,h); for(let i=0;i<26;i++){ let X=r()*w, Y=r()*h; const pts=[[X,Y]]; for(let k=0;k<6;k++){ X+=(r()-0.5)*10; Y+=(r()-0.3)*6; pts.push([X,Y]); } line(x,pts,A('#c83a3a',0.7),1); } const c=s.eyeCol||'#2fd1c5'; const cx=w*0.75, cy=h*0.5; ell(x,cx,cy,15,30,rgb(hx(c),0.7)); ell(x,cx,cy,12,24,c); for(let k=0;k<20;k++){ const a=k/20*TAU; line(x,[[cx+Math.cos(a)*5,cy+Math.sin(a)*10],[cx+Math.cos(a)*11,cy+Math.sin(a)*22]],A(rgb(hx(c),1.4),0.6),1); } ell(x,cx,cy,6,12,'#0a0606'); ell(x,cx+3,cy-6,2.5,5,'#ffffff'); dither(x,w,h,6,r); }));
    const ball=mk(new THREE.SphereGeometry(0.33,18,14),SM(em.map?em:em,{})); ball.material=new THREE.MeshPhongMaterial({map:em.map,shininess:80,specular:new THREE.Color('#888888')}); head.add(ball); P.headMesh=ball;
    const lidM=SM(cvTex('lid'+(s.skin||'#a54ad8'),32,32,(x,w,h,r)=>{ x.fillStyle=s.skin||'#a54ad8'; x.fillRect(0,0,w,h); for(let i=0;i<40;i++) ell(x,r()*w,r()*h,1.5,1.5,A('#ffffff',0.2)); dither(x,w,h,10,r); }));
    const lid=mk(new THREE.SphereGeometry(0.35,16,8,0,TAU,0,PI*0.34),lidM); lid.rotation.x=-0.45; head.add(lid); for(let i=0;i<12;i++){ const a=-0.9+i*0.16; const l=mk(new THREE.ConeGeometry(0.008,0.08,3),SM('#1a0a1a'),Math.sin(a)*0.3,0.17,Math.cos(a)*0.24+0.02); l.rotation.x=0.9; l.rotation.z=-a*0.7; head.add(l); }
    P.tents=[]; const tm=SM(cvTex('tentE'+(s.skin||'#a54ad8'),64,128,(x,w,h,r)=>{ x.fillStyle=s.skin||'#a54ad8'; x.fillRect(0,0,w,h); for(let yy=8;yy<h;yy+=14){ ell(x,32,yy,5,4,'#ffd0f0'); } dither(x,w,h,10,r); }));
    for(let i=0;i<5;i++){ const a=i/5*TAU; let par=head; const base=new THREE.Group(); base.position.set(Math.cos(a)*0.14,-0.24,Math.sin(a)*0.14); base.rotation.z=Math.cos(a)*0.35; base.rotation.x=-Math.sin(a)*0.35; par.add(base); par=base; const segs=[]; for(let k=0;k<3;k++){ const seg=new THREE.Group(); seg.position.y=k?-0.17:0; const r0=0.045-k*0.012, r1=0.045-(k+1)*0.012+0.004; seg.add(mk(loft([{y:0,rx:r0,rz:r0},{y:-0.17,rx:Math.max(0.006,r1),rz:Math.max(0.006,r1)}],7,{capA:false}),tm)); par.add(seg); segs.push(seg); par=seg; } P.tents.push(segs); }
    for(const sd of [-1,1]){ const wg=wingMesh(s.wings||'#ff9ad5'); wg.position.set(sd*0.3,0.05,-0.08); wg.rotation.set(0,sd*0.3,0); wg.scale.set(sd*0.8,0.8,0.8); head.add(wg); P[sd<0?'wingL':'wingR']=wg; }
    return fin(g,s,P); }
  const tRings=[ {y:-0.11,rx:0.06,rf:0.05,rb:0.06}, {y:-0.06,rx:hw*0.92,rf:fz*0.9,rb:fem?0.115:0.1}, {y:0.0,rx:hw,rf:fz,rb:fem?0.118:0.1}, {y:0.08,rx:hw*0.95,rf:fz*0.98,rb:fem?0.1:0.09},
    {y:0.19,rx:wa,rf:bel?fz*1.2:0.08,rb:0.075}, {y:0.29,rx:wa*1.08+(fem?0.01:0.015),rf:bel?fz*1.05:0.085,rb:0.08}, {y:0.38,rx:sw*0.93,rf:buff?0.115:0.095,rb:0.085}, {y:0.46,rx:sw,rf:buff?0.11:0.095,rb:0.088},
    {y:0.525,rx:sw*0.97,rf:0.078,rb:0.078}, {y:0.555,rx:sw*0.82,rf:0.066,rb:0.07}, {y:0.585,rx:0.07,rf:0.056,rb:0.058}, {y:0.62,rx:0.05,rf:0.048,rb:0.048}, {y:0.68,rx:0.046,rf:0.045,rb:0.045} ];
  if(fat) tRings[4].rx=0.17; const tM=SM(torsoTex(s));
  if(!s.tail&&!s.tentacles) { const tg=loft(tRings,16,{v0:-0.1,v1:0.68}); torso.add(mk(tg,tM)); }
  else { const tg=loft(tRings.slice(2),16,{v0:-0.1,v1:0.68}); torso.add(mk(tg,tM)); }
  P.torsoMesh=torso.children[0];
  // Brust
  if(fem&&!s.shirt&&!s.coat&&!s.robe&&!kid){ const cupC=s.onepiece?s.suit||'#2a64b8':(s.top||s.suit||'#d6362f');
    const bt=cvTex('br2'+[sk,s.fkk?1:0,cupC,s.onepiece?1:0,s.suitPat].join(),64,64,(x,w,h,r)=>{ const S=hx(sk); x.fillStyle=rgb(S,1.02); x.fillRect(0,0,w,h); const gg=x.createLinearGradient(0,0,0,h); gg.addColorStop(0,A(rgb(S,1.1),0.4)); gg.addColorStop(1,A(rgb(S,0.75),0.6)); x.fillStyle=gg; x.fillRect(0,0,w,h);
      if(s.fkk){ x.fillStyle=A('#b8636a',0.9); x.fillRect(0,0,w,5); x.fillStyle=A('#c97a7a',0.75); x.fillRect(0,5,w,4); x.fillStyle=A('#d89a90',0.4); x.fillRect(0,9,w,3); x.fillStyle='#a5525a'; x.fillRect(0,0,w,2); }
      else { pattern(x,0,0,w,h*0.55,cupC,s.suitPat,s.suit2,r); x.fillStyle=rgb(hx(cupC),0.65); x.fillRect(0,h*0.55-3,w,3); } dither(x,w,h,8,r); });
    const bM=SM(bt,s.fkk?{}:{shiny:20,spec:'#333333'}); for(const sd of [-1,1]){ const bg=new THREE.SphereGeometry(0.068,12,9); bg.rotateX(PI/2); const b=mk(bg,bM,sd*0.06,0.395,0.056); b.scale.set(1,0.95,0.85); b.rotation.y=sd*0.32; b.rotation.x=0.18; torso.add(b); } }
  if(fat&&!s.shirt&&!s.coat&&!s.robe){ for(const sd of [-1,1]){ const b=mk(new THREE.SphereGeometry(0.07,10,8),tM,sd*0.07,0.4,0.07); b.scale.set(1,0.8,0.6); torso.add(b); } }
  // Schwimmflügel-Arme etc. später
  // ---- Unterkörper ----
  const legM=(part)=>{ const S=s.longPants?(s.denim?(fem?[[1,0.7,s.longPants,'denim','#e8e0d0']]:[[1,0.0,s.longPants,'denim']]):[[1,0,s.longPants,'plain']]):(s.tail||s.tentacles?[]:fem?[]:[[1,s.trunks==='board'?0.45:0.78,s.suit||'#2a64b8',s.suitPat,null,s.suit2]]);
    if(part==='thigh') return SM(limbTex('th'+JSON.stringify([sk,S,s.hairy,fem]),sk,S,{hairy:!fem&&!kid&&s.hairy?s.hair||'#3a2a1a':null}));
    const B=s.longPants&&!(s.denim&&fem)?[[1,0,s.longPants,s.denim?'denim':'plain']]:(s.socks?[[0.25,0,s.socks]]:[]); return SM(limbTex('sh'+JSON.stringify([sk,B,fem]),sk,B,{knee:0.08,hairy:!fem&&!kid&&!s.longPants?A(rgb(hx(sk),0.6),1):null})); };
  if(s.tail){ const tm=SM(limbTex('tail'+(s.suit||'#2fd1c5'),s.suit||'#2fd1c5',[],{scales:true})); const tail=new THREE.Group(); tail.position.y=0.02; hips.add(tail); P.tail=tail; const tr=[{y:0,rx:hw,rf:0.1,rb:0.11},{y:-0.25,rx:0.13,rf:0.09,rb:0.1},{y:-0.5,rx:0.09,rf:0.07,rb:0.07},{y:-0.72,rx:0.05,rf:0.04,rb:0.04},{y:-0.84,rx:0.03,rf:0.025,rb:0.025}]; tail.add(mk(loft(tr,12,{capA:false}),tm));
    const fs=new THREE.Shape(); fs.moveTo(0,0); fs.quadraticCurveTo(0.2,-0.05,0.28,-0.22); fs.quadraticCurveTo(0.12,-0.14,0,-0.12); fs.quadraticCurveTo(-0.12,-0.14,-0.28,-0.22); fs.quadraticCurveTo(-0.2,-0.05,0,0); const fin2=mk(new THREE.ShapeGeometry(fs),SM(s.suit2||'#bff8ff',{side:THREE.DoubleSide,transparent:true,opacity:0.85}),0,-0.82,0); fin2.rotation.x=-0.3; tail.add(fin2); }
  else if(s.tentacles){ const tc=s.tentCol||sk; const tm=SM(limbTex('tent'+tc,tc,[],{suckers:true})); P.tents=[]; for(let i=0;i<6;i++){ const a=i/6*TAU+0.3; const base=new THREE.Group(); base.position.set(Math.cos(a)*0.08,0.0,Math.sin(a)*0.06); base.rotation.z=Math.cos(a)*0.45; base.rotation.x=-Math.sin(a)*0.45; hips.add(base); let par=base; const segs=[]; for(let k=0;k<3;k++){ const seg=new THREE.Group(); seg.position.y=k?-0.3:0; const r0=0.07-k*0.018, r1=0.07-(k+1)*0.018; seg.add(mk(loft([{y:0,rx:r0,rz:r0},{y:-0.15,rx:(r0+r1)/2+0.005,rz:(r0+r1)/2},{y:-0.3,rx:Math.max(0.01,r1),rz:Math.max(0.01,r1)}],8,{capA:k===0}),tm)); par.add(seg); segs.push(seg); par=seg; } P.tents.push(segs); }
    hips.position.y=0.78; }
  else if(!s.robe||true){ const thM=legM('thigh'), shM=legM('shin'); const fw=fem?0.1:fat?0.115:buff?0.11:kid?0.095:0.1; const lx=fem?0.08:fat?0.098:0.088;
    for(const sd of [-1,1]){ const leg=new THREE.Group(); leg.position.set(sd*lx,-0.04,0); hips.add(leg); const tr=[{y:0.03,rx:fw*0.9,rz:fw*0.95},{y:-0.06,rx:fw,rf:fw,rb:fw*1.02},{y:-0.2,rx:fw*0.86,rf:fw*0.9,rb:fw*0.85},{y:-0.34,rx:fw*0.68,rf:fw*0.72,rb:fw*0.66},{y:-0.45,rx:0.056,rf:0.058,rb:0.054}]; leg.add(mk(loft(tr,12,{v0:-0.45,v1:0.03}),thM));
      const knee=new THREE.Group(); knee.position.y=-0.42; leg.add(knee); 
      const cr=[{y:0.03,rx:0.054,rf:0.056,rb:0.052},{y:-0.02,rx:0.056,rf:0.058,rb:0.056},{y:-0.1,rx:fem?0.056:0.062,rf:0.055,rb:fem?0.072:0.078},{y:-0.21,rx:0.05,rf:0.048,rb:0.055},{y:-0.33,rx:0.034,rf:0.034,rb:0.034},{y:-0.4,rx:0.032,rf:0.032,rb:0.032}]; const cyb=s.cyborg&&sd>0; knee.add(mk(loft(cr,12,{v0:-0.4,v1:0.03}),cyb?SM(limbTex('metalL',sk,[],{metal:true}),{shiny:60}):shM));
      // Fuß
      const shoe=s.shoes||(s.longPants&&!fem?'#2a2a2a':null); const fM=shoe?SM(shoe,{shiny:30}):skM; const fg=new THREE.BoxGeometry(0.075,0.055,0.2,2,2,4); const p=fg.attributes.position; for(let i=0;i<p.count;i++){ const z=p.getZ(i), y=p.getY(i); const t=(z+0.1)/0.2; p.setX(i,p.getX(i)*(0.85+0.25*Math.sin(t*PI*0.9))); p.setY(i,y*(1-t*0.45)-(y>0?t*0.012:0)); if(z<-0.08) p.setZ(i,z+Math.abs(p.getX(i))*0.3); } fg.computeVertexNormals(); const foot=mk(fg,fM,0,-0.405,0.04); knee.add(foot);
      if(!shoe&&!fem&&s.flipflops!==false&&!kid){ const ff=mk(new THREE.BoxGeometry(0.085,0.012,0.215),SM(s.suit2&&s.suit2!=='#ffffff'?s.suit2:'#ffcf3a'),0,-0.432,0.04); knee.add(ff); }
      P[sd<0?'legL':'legR']=leg; P[sd<0?'kneeL':'kneeR']=knee; } }
  // Mantel-/Bademantel-Rock, Handtuch
  const skirt=(col,tex,len,flare,open)=>{ const rr=[{y:0.2,rx:wa*1.12,rf:(bel?fz*1.2:0.09)*1.12,rb:0.095},{y:0.05,rx:hw*1.12,rf:fz*1.12+0.01,rb:0.13},{y:-0.1,rx:hw*1.18+flare*0.3,rf:0.13+flare*0.3,rb:0.14+flare*0.3},{y:-len,rx:hw*1.2+flare,rf:0.14+flare,rb:0.15+flare}];
    const sg=loft(rr,18,{capA:false,capB:false,v0:-len,v1:0.68}); if(open){ const ix=[]; const a=sg.index.array; for(let i=0;i<a.length;i+=3){ const u=sg.attributes.uv; const uu=(u.getX(a[i])+u.getX(a[i+1])+u.getX(a[i+2]))/3; const vv=(u.getY(a[i])+u.getY(a[i+1])+u.getY(a[i+2]))/3; if(Math.abs(uu-0.5)<0.035&&vv<0.38) continue; ix.push(a[i],a[i+1],a[i+2]); } sg.setIndex(ix); }
    const m=mk(sg,SM(tex,{side:THREE.DoubleSide})); hips.add(m); return m; };
  if(s.coat) skirt(s.coat,torsoTex(s),0.5,0.04,true);
  if(s.robe) skirt(s.robe,torsoTex(s),0.82,0.12,s.robe==='#ffffff');
  if(s.towel){ const tc=s.towel===true?'#e0e6ff':s.towel; const tt=cvTex('towel2'+tc,64,64,(x,w,h,r)=>{ x.fillStyle='#ffffff'; x.fillRect(0,0,w,h); x.fillStyle=tc; for(let yy=6;yy<h;yy+=16) x.fillRect(0,yy,w,6); for(let i=0;i<300;i++){ x.fillStyle=A('#000000',0.06); x.fillRect(r()*w,r()*h,1,2); } }); const tw=[{y:0.1,rx:hw*1.08,rf:fz*1.15,rb:0.12},{y:-0.05,rx:hw*1.18,rf:fz*1.2+0.02,rb:0.135},{y:-0.32,rx:hw*1.28,rf:0.15,rb:0.15}]; hips.add(mk(loft(tw,16,{capA:false,capB:false}),SM(tt,{side:THREE.DoubleSide}))); }
  // Dämonen-Schwanz
  if(s.demonTail){ const pts=[]; for(let i=0;i<=10;i++){ const t=i/10; pts.push([Math.sin(t*3)*0.06,-0.02-t*0.35+t*t*0.25,-0.1-t*0.38]); } const tg=sweep(pts,(t)=>0.022*(1-t*0.6),6); const tl=mk(tg,SM(s.tailCol||(s.fem?'#c0203a':sk))); hips.add(tl); const tip=new THREE.ConeGeometry(0.05,0.11,4); const tp=mk(tip,SM(s.tailCol||(s.fem?'#c0203a':sk)),pts[10][0],pts[10][1]+0.03,pts[10][2]-0.03); tp.rotation.x=-1.2; tp.scale.z=0.35; hips.add(tp); }
  // ---- Arme ----
  const shirtArm=s.shirt&&!s.sleeveless&&!s.coat&&!s.robe; const sleeveC=s.coat||s.robe||(shirtArm?s.shirt:null);
  const sleeveLen=s.coat||s.robe||s.longSleeves?0:0.55;
  const upB=sleeveC?[[1,sleeveLen,sleeveC,s.robe&&s.robe!=='#ffffff'?'dots':'plain',s.trim||null,'#ffd23f']]:[]; const loB=(s.coat||s.robe||s.longSleeves)&&sleeveC?[[1,0.1,sleeveC,'plain',s.robe?'#ffd23f':null]]:[];
  const ub=buff?0.078:fat?0.066:fem?0.05:kid?0.046:0.058;
  const upM=SM(limbTex('ua'+JSON.stringify([sk,upB]),sk,upB,{elbow:0.95})), loM=SM(limbTex('la'+JSON.stringify([sk,loB]),sk,loB)), handM=s.gloves?SM(s.gloves,{shiny:20}):skM;
  for(const sd of [-1,1]){ const arm=new THREE.Group(); arm.position.set(sd*(sw-0.005),0.5,-0.005); torso.add(arm); const cyb=s.cyborg&&sd>0; const metal=cyb?SM(limbTex('metalA',sk,[],{metal:true}),{shiny:70}):null;
    const ar=[{y:0.055,rx:ub*0.55,rz:ub*0.6,cx:-sd*0.01},{y:0.03,rx:ub*1.05,rz:ub*1.0,cx:-sd*0.005},{y:-0.02,rx:ub*1.12,rz:ub*1.05},{y:-0.1,rx:ub*1.0,rf:ub*1.1,rb:ub*0.98},{y:-0.21,rx:ub*0.82,rz:ub*0.82},{y:-0.31,rx:ub*0.66,rz:ub*0.66}]; if(sleeveC&&!s.longSleeves&&!s.coat&&!s.robe){ for(const k of [1,2,3]){ ar[k].rx*=1.12; ar[k].rz=(ar[k].rz||ar[k].rf)*1.1; ar[k].rf=ar[k].rb=undefined; } } arm.add(mk(loft(ar,10,{v0:-0.31,v1:0.055}),metal||upM));
    const el=new THREE.Group(); el.position.y=-0.29; arm.add(el); 
    const fr=[{y:0.03,rx:ub*0.62,rz:ub*0.62},{y:0,rx:ub*0.7,rz:ub*0.7},{y:-0.06,rx:ub*0.8,rz:ub*0.76},{y:-0.2,rx:ub*0.56,rz:ub*0.5},{y:-0.255,rx:ub*0.5,rz:ub*0.44}]; if(s.robe){ fr[4].rx*=1.6; fr[4].rz*=1.6; } el.add(mk(loft(fr,10,{v0:-0.255,v1:0.03}),metal||loM));
    // Hand (Mitten + Daumen)
    const hr=[{y:0,rx:0.022,rz:0.016},{y:-0.035,rx:0.032,rz:0.017},{y:-0.07,rx:0.03,rz:0.015},{y:-0.095,rx:0.018,rz:0.011}]; const hand=mk(loft(hr,8),cyb?SM('#9aa5b0',{shiny:60}):handM,0,-0.25,0); hand.rotation.y=sd*PI/2; el.add(hand); const th=mk(new THREE.CapsuleGeometry(0.011,0.03,2,5),cyb?SM('#9aa5b0'):handM,0,-0.27,0.022); th.rotation.x=0.7; el.add(th); P[sd<0?'handL':'handR']=hand;
    if(s.floaties){ const fl=mk(new THREE.TorusGeometry(0.07,0.035,8,14),SM(s.floaties,{shiny:70,spec:'#ffffff'}),0,-0.13,0); fl.rotation.x=PI/2; arm.add(fl); }
    P[sd<0?'armL':'armR']=arm; P[sd<0?'elL':'elR']=el; }
  if(s.chain){ const ch=mk(new THREE.TorusGeometry(0.085,0.009,5,18),SM('#ffd23f',{shiny:90,spec:'#fff0a0',emissive:'#4a3000'}),0,0.53,0.03); ch.rotation.x=PI/2.25; ch.scale.y=1.25; torso.add(ch); torso.add(mk(new THREE.CylinderGeometry(0.02,0.02,0.008,8),SM('#ffd23f',{shiny:90,emissive:'#4a3000'}),0,0.44,0.095)).rotation.x=PI/2; }
  if(s.whistle){ const wh=mk(new THREE.CapsuleGeometry(0.012,0.03,2,6),SM('#e8ecf0',{shiny:80}),0.03,0.44,0.1); wh.rotation.z=PI/2; torso.add(wh); }
  if(s.wings){ for(const sd of [-1,1]){ const wg=wingMesh(s.wings); wg.position.set(sd*0.06,0.45,-0.09); wg.rotation.set(0.1,sd*0.5,0); wg.scale.set(sd,1,1); torso.add(wg); P[sd<0?'wingL':'wingR']=wg; } }
  // ---- Kopf ----
  const head=new THREE.Group(); head.position.y=0.625; torso.add(head); P.head=head;
  if(s.fish){ const fm=SM(cvTex('fishh'+sk,128,64,(x,w,h,r)=>{ const S=hx(sk); const gg=x.createLinearGradient(0,0,0,h); gg.addColorStop(0,rgb(S,0.8)); gg.addColorStop(0.6,rgb(S,1.05)); gg.addColorStop(1,'#f4f0d8'); x.fillStyle=gg; x.fillRect(0,0,w,h); for(let yy=4;yy<h*0.7;yy+=6) for(let xx=((yy/6)%2)*4;xx<w;xx+=8){ x.strokeStyle=A(rgb(S,0.6),0.7); x.beginPath(); x.arc(xx,yy,4,0.2,PI-0.2); x.stroke(); } dither(x,w,h,8,r); }));
    const fr=[{y:-0.02,rx:0.07,rf:0.1,rb:0.07},{y:0.06,rx:0.12,rf:0.2,rb:0.11},{y:0.16,rx:0.13,rf:0.21,rb:0.12},{y:0.26,rx:0.1,rf:0.16,rb:0.1},{y:0.33,rx:0.04,rf:0.06,rb:0.04}]; const fh=mk(loft(fr,14),fm,0,0,0); head.add(fh); P.headMesh=fh;
    for(const sd of [-1,1]){ const e=mk(new THREE.SphereGeometry(0.055,12,10),SM('#fff8e0',{shiny:90,spec:'#ffffff'}),sd*0.11,0.2,0.1); head.add(e); head.add(mk(new THREE.SphereGeometry(0.028,8,6),SM('#111',{shiny:90,spec:'#ffffff'}),sd*0.14,0.21,0.13)); const fn=mk(new THREE.ConeGeometry(0.05,0.14,3),SM(s.suit||'#ff6a3a',{side:THREE.DoubleSide}),sd*0.14,0.1,-0.04); fn.rotation.z=sd*-1.9; fn.scale.z=0.2; head.add(fn); }
    const lip=mk(new THREE.TorusGeometry(0.05,0.022,6,12),SM('#e85a7a',{shiny:40}),0,0.08,0.2); lip.scale.set(1.2,0.7,1); head.add(lip); head.add(mk(new THREE.SphereGeometry(0.045,8,6),SM('#3a0a14'),0,0.08,0.195));
    const dfin=new THREE.Shape(); dfin.moveTo(0,0); dfin.quadraticCurveTo(0.02,0.15,-0.14,0.16); dfin.quadraticCurveTo(-0.12,0.06,-0.2,0); dfin.lineTo(0,0); const df=mk(new THREE.ShapeGeometry(dfin),SM(s.suit||'#ff6a3a',{side:THREE.DoubleSide}),0,0.28,0.06); df.rotation.y=PI/2; head.add(df); return fin(g,s,P); }
  const hk=kid?1.0:1; const HW=0.1*hk;
  const hR=[ {y:0,rx:0.046,rf:0.05,rb:0.046}, {y:0.012,rx:0.052,rf:0.068,rb:0.05,cz:0.008}, {y:0.03,rx:0.068,rf:0.082,rb:0.06,cz:0.006}, {y:0.055,rx:0.08,rf:0.09,rb:0.075},
    {y:0.085,rx:0.09,rf:0.094,rb:0.088}, {y:0.115,rx:0.096,rf:0.094,rb:0.098}, {y:0.145,rx:HW,rf:0.092,rb:0.104,k:(a)=>1-0.03*Math.exp(-Math.pow((Math.abs(a)-0.33)/0.12,2))},
    {y:0.172,rx:HW*1.01,rf:0.097,rb:0.106}, {y:0.205,rx:HW*0.98,rf:0.093,rb:0.104}, {y:0.235,rx:0.088,rf:0.08,rb:0.092}, {y:0.258,rx:0.066,rf:0.06,rb:0.07}, {y:0.274,rx:0.036,rf:0.032,rb:0.038} ];
  if(fem){ for(const r of hR){ if(r.y<0.08){ r.rx*=0.9; } } }
  for(const r of hR){ if(r.y<0.115) r.y=0.115-(0.115-r.y)*0.8; if(r.y>0.04&&r.y<0.2){ r.rx*=1.07; } }
  if(s.zombie){ hR[2].rx*=1.05; }
  const fM=SM(faceTex(s)); const hm=mk(loft(hR,18,{v0:0,v1:0.28,capUp:0.004}),fM); head.add(hm); P.headMesh=hm;
  // Nase
  { const nz=0.094; const nv=new Float32Array([0,0.155,nz-0.004, 0,0.098,nz+0.03, -0.017,0.093,nz+0.004, 0.017,0.093,nz+0.004, 0,0.088,nz+0.012, -0.012,0.14,nz-0.004, 0.012,0.14,nz-0.004]); const ng=new THREE.BufferGeometry(); ng.setAttribute('position',new THREE.BufferAttribute(nv,3)); ng.setIndex([0,5,1, 0,1,6, 5,2,1, 6,1,3, 2,4,1, 3,1,4]); ng.computeVertexNormals(); const S=hx(sk); head.add(mk(ng,SM(rgb(S,1.0)))); if(s.zombie||s.old){ } }
  // Ohren
  for(const sd of [-1,1]){ if(s.ears==='pointy'){ const eg=sweep([[sd*0.095,0.13,-0.005],[sd*0.13,0.16,-0.02],[sd*0.17,0.21,-0.04]],(t)=>0.026*(1-t)+0.002,5,{flat:0.35}); head.add(mk(eg,skM)); } else { const e=mk(new THREE.SphereGeometry(0.03,8,6),skM,sd*0.097,0.128,-0.008); e.scale.set(0.42,1,0.75); e.rotation.y=sd*0.35; head.add(e); } }
  if(s.earring||fem&&s.fire){ for(const sd of [-1,1]) head.add(mk(new THREE.TorusGeometry(0.012,0.003,4,10),SM('#ffd23f',{shiny:90,emissive:'#4a3000'}),sd*0.1,0.09,0)); }
  // Augen-Extras
  if(s.shades){ const sg=new THREE.CylinderGeometry(0.104,0.104,0.032,16,1,true,-0.75,1.5); const sh=mk(sg,SM('#0f0c14',{shiny:120,spec:'#9fc8ff',side:THREE.DoubleSide}),0,0.146,0.002); head.add(sh); }
  if(s.glasses){ for(const sd of [-1,1]){ const gl=mk(new THREE.TorusGeometry(0.02,0.003,4,12),SM('#c0a040',{shiny:80}),sd*0.034,0.145,0.098); head.add(gl); } }
  if(s.cyborg){ const lens=mk(new THREE.CylinderGeometry(0.022,0.026,0.03,8),SM('#3a4048',{shiny:60}),0.034,0.145,0.095); lens.rotation.x=PI/2; head.add(lens); head.add(mk(new THREE.SphereGeometry(0.017,8,6),SM('#ff2a2a',{emissive:'#ff0000',basic:true}),0.034,0.145,0.11)); }
  // ---- Haare ----
  const hs=s.hairStyle||'short'; const HRc=hx(hairCol);
  const hairTex=cvTex('ht2'+hairCol,64,64,(x,w,h,r)=>{ x.fillStyle=rgb(HRc,0.85); x.fillRect(0,0,w,h); for(let i=0;i<260;i++){ const px=r()*w; line(x,[[px,r()*h],[px+(r()-0.5)*2,r()*h+8]],rgb(HRc,0.6+r()*0.7),1); } dither(x,w,h,8,r); });
  const hM=SM(hairTex,{shiny:hs==='slick'?60:10,spec:'#444444'});
  const cap=(lowFront,lowBack,scale=1.07,mat=hM)=>{ lowFront-=0.014; const rr=hR.slice(6).map(r=>({...r,rx:r.rx*scale,rf:r.rf*scale,rb:r.rb*scale})); const ring0={...hR[5],rx:hR[5].rx*scale,rf:hR[5].rf*scale,rb:hR[5].rb*scale}; const all=[ring0,...rr];
    const gg=loft(all,18,{capA:false,v0:0,v1:0.28}); const p=gg.attributes.position, uv=gg.attributes.uv; // vorne hochziehen
    const keep=[]; const ix=gg.index.array; for(let i=0;i<ix.length;i+=3){ let ok=true; for(let k=0;k<3;k++){ const vi=ix[i+k]; const u=uv.getX(vi), y=p.getY(vi); const a=Math.abs(u-0.5)*TAU; const lim=a<1.25?lowFront:a<1.75?(lowFront+lowBack)/2+0.01:lowBack; if(y<lim-0.001&&lim>hR[5].y) ok=false; } if(ok) keep.push(ix[i],ix[i+1],ix[i+2]); } gg.setIndex(keep); gg.computeVertexNormals(); const m=mk(gg,mat); head.add(m); return m; };
  const tuft=(x0,y0,z0,len,r0,rx,rz,cols,bend=0,seg=4)=>{ const m=mk(spike(len,r0,cols,seg,bend),SM('#ffffff',{vc:true,emissive:s.fire?'#3a0a00':undefined})); m.position.set(x0,y0,z0); m.rotation.set(rx,0,rz); head.add(m); return m; };
  const HC0=[rgb(HRc,0.62),rgb(HRc,0.95),rgb(HRc,1.25)];
  const C0=new THREE.Vector3(0,0.15,-0.006), UP=new THREE.Vector3(0,1,0);
  const strand=(th,ph,len,r0,cols,mixOut,mixUp,mixBack,flat=0.55)=>{ const R=0.1; const st=Math.sin(th), ct=Math.cos(th); const out=new THREE.Vector3(st*Math.sin(ph),ct,st*Math.cos(ph)); const down=new THREE.Vector3(ct*Math.sin(ph),-st,ct*Math.cos(ph));
    const d=out.clone().multiplyScalar(mixOut).add(down.clone().multiplyScalar(1-mixOut)).add(new THREE.Vector3(0,mixUp,-mixBack)).normalize(); const m=mk(spike(len,r0,cols,4,0),SM('#ffffff',{vc:true,emissive:s.fire?'#3a0a00':undefined}));
    m.position.copy(C0).add(out.multiplyScalar(R*(s.fire?0.92:0.96))); m.position.y*=1.0; m.quaternion.setFromUnitVectors(UP,d); m.scale.set(1,1,flat); head.add(m); return m; };
  const HC=HC0; const rnd=(()=>{ let z=7; return ()=>{ z=(z*16807)%2147483647; return z/2147483647; }; })();
  if(s.cap&&!s.hat){ const cm=SM(cvTex('capT'+s.cap,32,32,(x,w,h,r)=>{ x.fillStyle=s.cap; x.fillRect(0,0,w,h); for(let i=0;i<30;i++) ell(x,r()*w,r()*h,3,3,A('#ffffff',0.25)); dither(x,w,h,10,r); }),{shiny:50}); cap(0.2,0.12,1.06,cm); }
  else if(hs==='short'||hs==='messy'){ cap(0.205,0.1); const big=hs==='messy';
    for(let ring=0;ring<(big?4:3);ring++){ const th=0.25+ring*0.32; const n=big?[5,9,12,13][ring]:[4,8,11][ring]; for(let i=0;i<n;i++){ const ph=(i/n)*TAU+ring*0.4+(rnd()-0.5)*0.3; const front=Math.cos(ph)>0.55; if(front&&th>0.9) continue; strand(th,ph,(big?0.1:0.07)+rnd()*0.03,big?0.04:0.032,HC,front?0.25:0.3,front?0:0.05,front?-0.15:0.1); } }
    const nf=big?7:5; for(let i=0;i<nf;i++){ const ph=(i/(nf-1)-0.5)*1.5; strand(0.72,ph,big?0.085:0.06,0.032,HC,0.15,-0.05,-0.35); } }
  else if(hs==='spiky'){ const fire=s.fire?['#8a1206','#ff3a10','#ff7a2a']:[rgb(HRc,0.6),rgb(HRc,1),rgb(HRc,1.35)]; cap(0.2,0.09,1.05,s.fire?SM(cvTex('fireCap',32,32,(x,w,h,r)=>{ x.fillStyle='#c8280c'; x.fillRect(0,0,w,h); for(let i=0;i<120;i++) line(x,[[r()*w,r()*h],[r()*w,r()*h]],A('#ff8a1f',0.5),1); }),{emissive:'#2a0800'}):hM);
    for(let ring=0;ring<4;ring++){ const th=0.15+ring*0.33; const n=[5,9,12,12][ring]; for(let i=0;i<n;i++){ const ph=(i/n)*TAU+ring*0.5; const front=Math.cos(ph)>0.5; if(front&&th>0.85) continue; const back=Math.cos(ph)<-0.2; strand(th,ph,(s.fire?0.13:0.1)+rnd()*0.05+(back?0.04:0),s.fire?0.042:0.034,fire,0.75,0.35,0.35,0.6); } }
    for(let i=0;i<5;i++){ const ph=(i/4-0.5)*1.4; strand(0.62,ph,s.fire?0.09:0.07,0.034,fire,0.5,0.4,0.2,0.6); } }
  else if(hs==='bun'){ cap(0.215,0.07); const b=mk(new THREE.SphereGeometry(0.06,10,8),hM,0,0.26,-0.07); head.add(b); }
  else if(hs==='slick'){ cap(0.222,0.07); for(let i=0;i<5;i++) tuft((i-2)*0.03,0.24,0.06-Math.abs(i-2)*0.005,0.12,0.028,-1.2,0,HC,0.25); }
  else if(hs==='mohawk'){ for(let i=0;i<7;i++){ const t=i/6; const a=-0.3+t*2.6; tuft(0,0.18+Math.sin(a)*0.09,Math.cos(a)*0.09,0.11-Math.abs(t-0.4)*0.05,0.03,-a+PI/2,0,HC,0,4).scale.set(0.45,1,1.3); } }
  else if(hs==='afro'){ const af=new THREE.IcosahedronGeometry(0.16,2); const p=af.attributes.position; for(let i=0;i<p.count;i++){ const k=1+Math.sin(p.getX(i)*40)*0.04+Math.cos(p.getY(i)*40)*0.04; p.setXYZ(i,p.getX(i)*k,p.getY(i)*k*0.85,p.getZ(i)*k); } af.computeVertexNormals(); head.add(mk(af,hM,0,0.21,-0.025)); }
  else if((hs==='bald'||hs==='none')&&s.old&&!s.cyborg&&hs!=='none'){ }
  // Hörner
  if(s.horns){ const hc=s.horns===true?'#e8dcc8':s.horns; const hcM=SM(cvTex('horn'+hc,32,64,(x,w,h,r)=>{ const H=hx(hc); for(let yy=0;yy<h;yy++){ x.fillStyle=rgb(H,0.7+yy/h*0.6); x.fillRect(0,yy,w,1); if(yy%9===0){ x.fillStyle=rgb(H,0.8); x.fillRect(0,yy,w,1); } } }),{shiny:50});
    for(const sd of [-1,1]){ const pts=[]; for(let i=0;i<=8;i++){ const t=i/8; pts.push([sd*(0.058+t*0.035),0.205+t*0.17,0.085-t*0.08+t*t*0.02]); } head.add(mk(sweep(pts,(t)=>0.028*(1-t)+0.003,8),hcM)); } }
  if(s.antenna){ for(const sd of (s.eyes===3?[-1,1]:[1])){ const pts=[[sd*0.03,0.26,0],[sd*0.05,0.33,0.01],[sd*0.07,0.39,0.0]]; head.add(mk(sweep(pts,[0.008,0.006,0.005],5),SM('#8a8a90',{shiny:50}))); head.add(mk(new THREE.SphereGeometry(0.022,8,6),SM(s.glow||'#ff3030',{basic:true}),sd*0.07,0.4,0)); } }
  // Hüte
  const hatC=s.hatCol||'#6b4a2a';
  if(s.hat==='fedora'){ const hm2=SM(cvTex('fed'+hatC,64,32,(x,w,h,r)=>{ x.fillStyle=hatC; x.fillRect(0,0,w,h); x.fillStyle=rgb(hx(hatC),0.45); x.fillRect(0,20,w,5); dither(x,w,h,12,r); })); const pr=[[0.001,0],[0.19,0],[0.19,0.008],[0.13,0.02],[0.12,0.03],[0.115,0.11],[0.09,0.135],[0.02,0.128],[0.001,0.12]].map(p=>new THREE.Vector2(p[0],p[1])); const fg=new THREE.LatheGeometry(pr,14); const f=mk(fg,hm2,0,0.215,-0.005); f.rotation.x=-0.12; f.scale.z=1.1; head.add(f); cap(0.2,0.1); }
  if(s.hat==='wizard'){ const wc=hatC; const wm=SM(cvTex('wiz2'+wc,64,64,(x,w,h,r)=>{ x.fillStyle=wc; x.fillRect(0,0,w,h); for(let i=0;i<18;i++){ const px=r()*w, py=r()*h; poly(x,[[px,py-4],[px+1,py-1],[px+4,py],[px+1,py+1],[px,py+4],[px-1,py+1],[px-4,py],[px-1,py-1]],'#ffd23f'); } dither(x,w,h,10,r); }),{side:THREE.DoubleSide}); head.add(mk(new THREE.CylinderGeometry(0.22,0.22,0.012,16),wm,0,0.2,0));
    const pts=[]; for(let i=0;i<=8;i++){ const t=i/8; pts.push([0,0.2+t*0.42,-0.02-t*t*0.16]); } head.add(mk(sweep(pts,(t)=>0.12*(1-t)+0.005,12),wm)); }
  if(s.hat==='cap'||s.hat==='visor'){ const cc=hatC; const cm=SM(cvTex('cap2'+cc+s.hat,32,32,(x,w,h,r)=>{ x.fillStyle=cc; x.fillRect(0,0,w,h); x.fillStyle=A('#ffffff',0.2); x.fillRect(0,0,w,3); dither(x,w,h,10,r); }),{shiny:20,side:THREE.DoubleSide});
    if(s.hat==='cap') cap(0.19,0.12,1.08,cm); else { const bd=loft([{y:0.2,rx:0.108,rf:0.102,rb:0.112},{y:0.235,rx:0.104,rf:0.098,rb:0.108}],18,{capA:false,capB:false}); head.add(mk(bd,cm)); if(hs!=='bald'&&hs!=='none') cap(0.212,0.08); }
    const bs=new THREE.Shape(); bs.absellipse(0,0,0.1,0.08,0,PI,true); const bill=mk(new THREE.ShapeGeometry(bs,8),cm,0,s.hat==='cap'?0.205:0.205,0.085); bill.rotation.x=-PI/2+0.2; head.add(bill); }
  if(s.hat==='paper'){ const pg=new THREE.CylinderGeometry(0.11,0.11,0.1,4,1,true); const pm=mk(pg,SM('#f8f8f4',{side:THREE.DoubleSide}),0,0.27,0); pm.scale.set(1.3,1,0.55); pm.rotation.y=PI/4; head.add(pm); }
  if(s.bino){ const b=new THREE.Group(); for(const sd of [-1,1]){ const cy=mk(new THREE.CylinderGeometry(0.022,0.028,0.09,10),SM('#22222a',{shiny:60}),sd*0.034,0,0); cy.rotation.x=PI/2; b.add(cy); b.add(mk(new THREE.CircleGeometry(0.02,10),SM('#6aa0ff',{basic:true}),sd*0.034,0,0.046)); } b.add(mk(new THREE.BoxGeometry(0.03,0.02,0.04),SM('#22222a'),0,0,0)); b.position.set(0,0.145,0.135); head.add(b); g.userData.bino=b; g.userData.binoY=0.145; }
  // Requisiten
  const prop=(m)=>{ if(P.elR){ m.position.y-=0.27; P.elR.add(m); } };
  if(s.mop){ const mp=new THREE.Group(); mp.add(mk(new THREE.CylinderGeometry(0.012,0.012,1.3,6),SM('#c99359'),0,-0.1,0.06)); const mh=mk(new THREE.CylinderGeometry(0.06,0.11,0.12,8),SM(cvTex('mop',32,32,(x,w,h,r)=>{ x.fillStyle='#e8e0f0'; x.fillRect(0,0,w,h); for(let i=0;i<60;i++) line(x,[[r()*w,0],[r()*w,h]],A('#9a90b0',0.6),1); })),0,-0.78,0.06); mp.add(mh); prop(mp); }
  if(s.wand){ const wd=new THREE.Group(); wd.add(mk(new THREE.CylinderGeometry(0.01,0.016,0.5,6),SM('#6b4a2a'),0,0.08,0.05)); wd.add(mk(new THREE.OctahedronGeometry(0.04,0),SM('#9ad8ff',{basic:true}),0,0.36,0.05)); prop(wd); }
  if(s.tool){ const tl=new THREE.Group(); tl.add(mk(new THREE.CylinderGeometry(0.01,0.01,0.2,6),SM('#9aa5b0',{shiny:80}),0,-0.03,0.04)); tl.add(mk(new THREE.BoxGeometry(0.05,0.03,0.02),SM('#9aa5b0',{shiny:80}),0,-0.13,0.04)); prop(tl); }
  if(s.phone){ const ph=mk(new THREE.BoxGeometry(0.05,0.1,0.01),SM('#1a1a22',{shiny:90}),0,-0.03,0.035); ph.add(mk(new THREE.PlaneGeometry(0.044,0.09),SM('#5ad8ff',{basic:true}),0,0,0.006)); prop(ph); }
  if(s.camera){ const cm=new THREE.Group(); cm.add(mk(new THREE.BoxGeometry(0.11,0.07,0.06),SM('#222228',{shiny:60}),0,-0.02,0.06)); const ln=mk(new THREE.CylinderGeometry(0.025,0.025,0.05,10),SM('#111',{shiny:90}),0,-0.02,0.1); ln.rotation.x=PI/2; cm.add(ln); prop(cm); }
  if(s.cane){ prop(mk(new THREE.CylinderGeometry(0.012,0.012,0.85,6),SM('#6b4a2a'),0,-0.32,0.04)); }
  if(s.ghost) g.traverse(o=>{ if(o.isMesh){ const c=o.material.clone(); c.transparent=true; c.opacity=0.55; o.material=c; } });
  return fin(g,s,P); }
function wingMesh(col){ const sh=new THREE.Shape(); sh.moveTo(0,0); sh.bezierCurveTo(0.12,0.22,0.36,0.34,0.42,0.18); sh.bezierCurveTo(0.44,0.05,0.3,-0.02,0.2,0.0); sh.bezierCurveTo(0.32,-0.1,0.3,-0.26,0.16,-0.24); sh.bezierCurveTo(0.08,-0.2,0.03,-0.1,0,0);
  const tex=cvTex('wingT'+col,64,64,(x,w,h,r)=>{ const g=x.createLinearGradient(0,0,w,h); g.addColorStop(0,col); g.addColorStop(1,'#ffffff'); x.fillStyle=g; x.fillRect(0,0,w,h); for(let i=0;i<8;i++) line(x,[[0,h/2],[w*(0.4+r()*0.6),h*r()]],A('#ffffff',0.8),1.2); }); const gg=new THREE.ShapeGeometry(sh,10); const p=gg.attributes.position, uv=gg.attributes.uv; for(let i=0;i<p.count;i++) uv.setXY(i,p.getX(i)/0.44,(p.getY(i)+0.26)/0.6);
  return mk(gg,SM(tex,{side:THREE.DoubleSide,transparent:true,opacity:0.72,emissive:'#402040'})); }
function fin(g,s,P){ const kid=!!s.kid; if(kid&&P.head){ P.head.scale.setScalar(1.28); } else if(P.head&&!s.monsterHead){ P.head.scale.setScalar(1.12); } g.scale.setScalar((kid?0.62:1)*(s.scale||1)); g.traverse(o=>{ if(o.isMesh) o.castShadow=true; }); return g; }
// ---------- Posen ----------
export function pose(g,name,ph=0){ const P=g.userData.parts, s=g.userData.spec||{}; if(!P) return; const set=(o,x=0,y=0,z=0)=>{ if(o) o.rotation.set(x,y,z); };
  const hy=s.tentacles?0.78:0.92; g.rotation.set(0,g.rotation.y,0); if(P.hips) P.hips.position.set(0,hy,0); set(P.hips); set(P.torso); set(P.head); set(P.legL); set(P.legR); set(P.kneeL); set(P.kneeR); set(P.armL,0.03,0,-0.1); set(P.armR,0.03,0,0.1); set(P.elL,-0.12); set(P.elR,-0.12);
  const sw=Math.sin(ph);
  if(name==='walk'){ set(P.legL,sw*0.5); set(P.legR,-sw*0.5); set(P.kneeL,Math.max(0,-Math.cos(ph))*0.7+0.05); set(P.kneeR,Math.max(0,Math.cos(ph))*0.7+0.05); set(P.armL,-sw*0.45,0,-0.1); set(P.armR,sw*0.45,0,0.1); set(P.elL,-0.3); set(P.elR,-0.3); if(P.hips) P.hips.position.y=hy-0.01+Math.abs(Math.cos(ph))*0.025; set(P.torso,0.04,sw*0.08,0); set(P.hips,0,-sw*0.06,0); }
  else if(name==='stand'){ set(P.armL,0.03,0,-0.12-sw*0.02); set(P.armR,0.03,0,0.12+sw*0.02); set(P.head,0,sw*0.12,0); if(s.fem){ set(P.hips,0,0,0.05); set(P.torso,0,0,-0.07); set(P.legL,0,0,0.03); set(P.legR,0.05,0,0.04); set(P.kneeR,0.1); set(P.armR,0.05,0,0.18); } }
  else if(name==='pose'){ set(P.armL,0,0,-0.6); set(P.elL,-0.3,0,1.8); set(P.armR,0,0,0.25); set(P.hips,0,0,0.08); set(P.torso,0,0,-0.08); set(P.legR,0,0,-0.1); set(P.kneeR,0.1); set(P.head,0.05,0.3,0.1); }
  else if(name==='cross'){ set(P.armL,-0.5,0.0,-0.25); set(P.elL,-1.75,0.9,0); set(P.armR,-0.5,0,0.25); set(P.elR,-1.75,-0.9,0); set(P.head,0.05,0.3,0.06); set(P.hips,0,0,0.05); set(P.torso,0,0,-0.05); }
  else if(name==='swim'){ set(P.armL,-2.6+sw*0.8,0,-0.4); set(P.armR,-2.6-sw*0.8,0,0.4); set(P.legL,0.3+sw*0.3); set(P.legR,0.3-sw*0.3); set(P.torso,0.25); }
  else if(name==='lie'){ g.rotation.x=-PI/2; set(P.armL,0,0,-0.22); set(P.armR,0,0,0.22); set(P.head,-0.25); set(P.legL,0,0,0.04); set(P.legR,0,0,-0.04); if(ph>3){ set(P.armL,-2.9,0,-0.3); set(P.elL,-1.6); set(P.armR,-2.9,0,0.3); set(P.elR,-1.6); } }
  else if(name==='sit'){ set(P.legL,-1.45); set(P.legR,-1.45); set(P.kneeL,1.45); set(P.kneeR,1.45); if(P.hips) P.hips.position.y=0.5; set(P.armL,-0.5,0,-0.15); set(P.armR,-0.5,0,0.15); set(P.elL,-0.6); set(P.elR,-0.6); }
  else if(name==='peek'){ if(P.hips) P.hips.position.y=hy-0.1+sw*0.03; set(P.legL,-0.35); set(P.legR,-0.35); set(P.kneeL,0.6); set(P.kneeR,0.6); set(P.torso,0.35); set(P.armL,-1.35,0.35,-0.1); set(P.elL,-1.3,0,0.5); set(P.armR,-1.35,-0.35,0.1); set(P.elR,-1.3,0,-0.5); set(P.head,-0.25+sw*0.06,sw*0.25,0); }
  else if(name==='jump'){ set(P.armL,-3.0,0,-0.2); set(P.armR,-3.0,0,0.2); set(P.legL,0.2); set(P.legR,0.2); set(P.kneeL,0.3); set(P.kneeR,0.3); }
  else if(name==='bomb'){ set(P.legL,-1.6); set(P.legR,-1.6); set(P.kneeL,2.2); set(P.kneeR,2.2); set(P.armL,-1.3,0,0.3); set(P.armR,-1.3,0,-0.3); set(P.elL,-1.2); set(P.elR,-1.2); set(P.torso,0.4); }
  else if(name==='work'){ set(P.armL,-0.8+sw*0.3,0,-0.1); set(P.armR,-0.9-sw*0.3,0,0.1); set(P.elL,-0.5); set(P.elR,-0.4); set(P.torso,0.25); }
  else if(name==='wave'){ set(P.armR,0,0,2.5+sw*0.3); set(P.elR,0,0,0.4); set(P.armL,0,0,-0.12); }
  else if(name==='scream'){ set(P.armL,0,0,-2.4); set(P.armR,0,0,2.4); set(P.head,-0.2); }
  else if(name==='cheek'){ set(P.armR,-0.6,0,0.05); set(P.elR,-2.3,-0.3,0); set(P.head,0,-0.2,0.12); }
  if(P.tents){ P.tents.forEach((segs,i)=>segs.forEach((sg,k)=>{ sg.rotation.x=Math.sin(ph+i+k)*0.25; sg.rotation.z=Math.cos(ph*0.8+i)*0.2*(k+1)*0.5; })); }
  if(P.tail){ P.tail.rotation.x=Math.sin(ph)*0.2; }
  if(P.wingL){ P.wingL.rotation.y=-0.5+Math.sin(ph*3)*0.35; P.wingR.rotation.y=0.5-Math.sin(ph*3)*0.35; }
  if(P.blob){ P.blob.scale.set(1+Math.sin(ph)*0.05,0.92-Math.sin(ph)*0.05,0.9); }
  if(s.eyeball&&P.hips){ P.hips.position.y=0.9+Math.sin(ph)*0.08; }
}
