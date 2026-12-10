// Aquadrom 1.4 – PS2-Figuren: gerundetes Mid-Poly-3D, Gouraud-/Rim-Licht, gemalte Texturen, Foto-Gesichter
import * as THREE from '../lib/three.module.js';
const PI=Math.PI, TAU=PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, sstep=(a,b,x)=>{ const t=clamp((x-a)/(b-a),0,1); return t*t*(3-2*t); };
function rnd(seed){ let s=seed>>>0||1; return ()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; }
const C3=c=>new THREE.Color(c);
function hexRGB(h){ const c=C3(h); return [c.r*255,c.g*255,c.b*255]; }
function shadeHex(h,k){ const c=C3(h); c.offsetHSL(0,0,k); return '#'+c.getHexString(); }

// ---------- Geometrie ----------
// rings aufsteigend in y: {y, rx, rz, rzb, cx, cz, k(a)}  · u: Winkel (vorne=0.5), v: über y
export function loft(rings,seg=20,o={}){ const pos=[],uv=[],idx=[]; const n=rings.length; const v0=o.v0??rings[0].y, v1=o.v1??rings[n-1].y;
  for(let i=0;i<n;i++){ const r=rings[i]; for(let j=0;j<=seg;j++){ const u=j/seg, a=(u-0.5)*TAU, s=Math.sin(a), c=Math.cos(a); const kz=c>=0?(r.rz??r.rx):(r.rzb??r.rz??r.rx); const kk=r.k?r.k(a):1;
      pos.push((r.cx||0)+s*r.rx*kk, r.y+(r.dy?r.dy(a):0), (r.cz||0)+c*kz*kk); uv.push(u,(r.y-v0)/(v1-v0)); } }
  for(let i=0;i<n-1;i++) for(let j=0;j<seg;j++){ const a=i*(seg+1)+j, b=a+seg+1; idx.push(a,a+1,b, b,a+1,b+1); }
  if(o.capT!==false){ const r=rings[n-1]; const ci=pos.length/3; pos.push(r.cx||0,r.y+(o.capT||0),r.cz||0); uv.push(0.5,1); const a0=(n-1)*(seg+1); for(let j=0;j<seg;j++) idx.push(a0+j,a0+j+1,ci); }
  if(o.capB!==false){ const r=rings[0]; const ci=pos.length/3; pos.push(r.cx||0,r.y-(o.capB||0),r.cz||0); uv.push(0.5,0); for(let j=0;j<seg;j++) idx.push(j+1,j,ci); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals(); seam(g,n,seg); return g; }
function seam(g,n,seg){ const nm=g.attributes.normal; for(let i=0;i<n;i++){ const a=i*(seg+1), b=a+seg; const x=nm.getX(a)+nm.getX(b), y=nm.getY(a)+nm.getY(b), z=nm.getZ(a)+nm.getZ(b), l=Math.hypot(x,y,z)||1; nm.setXYZ(a,x/l,y/l,z/l); nm.setXYZ(b,x/l,y/l,z/l); } }
// Profil: n Ringe zwischen y0..y1, f(t) → {rx,rz,rzb,cx,cz}
function prof(y0,y1,n,f){ const R=[]; for(let i=0;i<=n;i++){ const t=i/n; R.push({y:lerp(y0,y1,t),...f(t)}); } return R; }
// Röhre entlang Punkten (Hörner, Schwänze, Tentakel, Zöpfe)
export function sweep(pts,rad,seg=8,o={}){ const pos=[],uv=[],idx=[]; const n=pts.length; const P=pts.map(p=>new THREE.Vector3(...p)); let pn=null;
  for(let i=0;i<n;i++){ const t=new THREE.Vector3().subVectors(P[Math.min(n-1,i+1)],P[Math.max(0,i-1)]).normalize(); let nr; if(pn){ nr=pn.clone().sub(t.clone().multiplyScalar(pn.dot(t))).normalize(); } else { nr=new THREE.Vector3(Math.abs(t.y)<0.9?0:1,Math.abs(t.y)<0.9?1:0,0).cross(t).normalize(); } pn=nr; const bn=new THREE.Vector3().crossVectors(t,nr);
    const r=typeof rad==='function'?rad(i/(n-1)):rad; for(let j=0;j<=seg;j++){ const a=j/seg*TAU; const c=Math.cos(a)*r, s=Math.sin(a)*r*(o.flat||1); pos.push(P[i].x+nr.x*c+bn.x*s,P[i].y+nr.y*c+bn.y*s,P[i].z+nr.z*c+bn.z*s); uv.push(j/seg,i/(n-1)); } }
  for(let i=0;i<n-1;i++) for(let j=0;j<seg;j++){ const a=i*(seg+1)+j, b=a+seg+1; idx.push(a,b,a+1, b,b+1,a+1); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals(); fixOut(g,P,seg); return g; }
function fixOut(g,P,seg){ const p=g.attributes.position, nm=g.attributes.normal, ix=g.index.array; let dot=0; for(let i=0;i<Math.min(p.count,60);i++){ const k=Math.floor(i/(seg+1)); const c=P[Math.min(k,P.length-1)]; dot+=(p.getX(i)-c.x)*nm.getX(i)+(p.getY(i)-c.y)*nm.getY(i)+(p.getZ(i)-c.z)*nm.getZ(i); }
  if(dot<0){ for(let i=0;i<ix.length;i+=3){ const t=ix[i+1]; ix[i+1]=ix[i+2]; ix[i+2]=t; } g.computeVertexNormals(); } }
// zylindrische UV relativ zu einer Achse neu setzen (für Brüste/Bauch-Anbauten auf der Torso-Textur)
function cylUV(g,cx,cz,y0,y1){ const p=g.attributes.position, uv=g.attributes.uv; for(let i=0;i<p.count;i++){ const a=Math.atan2(p.getX(i)-cx,p.getZ(i)-cz); uv.setXY(i,0.5+a/TAU,(p.getY(i)-y0)/(y1-y0)); } uv.needsUpdate=true; }
function vcol(g,f){ const p=g.attributes.position; const col=[]; for(let i=0;i<p.count;i++){ const c=f(p.getX(i),p.getY(i),p.getZ(i)); col.push(c[0]/255,c[1]/255,c[2]/255); } g.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); return g; }

// ---------- Material (Gouraud/Phong + Rim) ----------
const RIM=new THREE.Color('#fff1dc');
export function mat(o={}){ const m=new THREE.MeshPhongMaterial({ color:o.color??0xffffff, map:o.map||null, shininess:o.shin??10, specular:C3(o.spec??'#202020'), vertexColors:!!o.vc, side:o.side??THREE.FrontSide, emissive:C3(o.em??'#000000'), transparent:!!o.transparent, opacity:o.opacity??1, flatShading:!!o.flat });
  const rs=o.rim??0.32; m.onBeforeCompile=(sh)=>{ sh.uniforms.rimC={value:RIM}; sh.uniforms.rimS={value:rs}; sh.fragmentShader=sh.fragmentShader.replace('void main() {','uniform vec3 rimC; uniform float rimS;\nvoid main() {').replace('#include <dithering_fragment>','{ vec3 nV=normalize(normal); float rim=pow(1.0-clamp(dot(nV,geometryViewDir),0.0,1.0),2.6); gl_FragColor.rgb+=rimC*rim*rimS; }\n#include <dithering_fragment>'); };
  m.customProgramCacheKey=()=>'rim'+rs; return m; }
function ctex(cv,o={}){ const t=new THREE.CanvasTexture(cv); t.colorSpace=THREE.SRGBColorSpace; t.wrapS=o.wrapS??THREE.RepeatWrapping; t.wrapT=THREE.ClampToEdgeWrapping; t.anisotropy=4; t.magFilter=THREE.LinearFilter; t.minFilter=THREE.LinearMipmapLinearFilter; return t; }
function cnv(w,h){ const c=document.createElement('canvas'); c.width=w; c.height=h; return c; }

// ---------- Texturmaler ----------
// Grundton mit PS2-typischer gemalter Textur (Rauschen + Verlauf)
function base(x,W,H,col,o={}){ x.fillStyle=col; x.fillRect(0,0,W,H); const R=rnd(o.seed||7); const [r,g,b]=hexRGB(col);
  for(let i=0;i<(o.n??W*H/18);i++){ const k=(R()-0.5)*(o.amp??18); x.fillStyle=`rgba(${clamp(r+k,0,255)|0},${clamp(g+k,0,255)|0},${clamp(b+k*0.9,0,255)|0},0.5)`; x.fillRect(R()*W,R()*H,o.px??2,o.px??2); }
  if(o.grad!==false){ const gr=x.createLinearGradient(0,0,0,H); gr.addColorStop(0,'rgba(255,240,220,0.08)'); gr.addColorStop(1,'rgba(30,10,30,0.12)'); x.fillStyle=gr; x.fillRect(0,0,W,H); } }
function fabric(x,X0,Y0,W,H,col,o={}){ x.save(); x.fillStyle=col; x.fillRect(X0,Y0,W,H); const R=rnd(o.seed||3); const [r,g,b]=hexRGB(col); for(let i=0;i<W*H/10;i++){ const k=(R()-0.5)*(o.amp??14); x.fillStyle=`rgba(${clamp(r+k,0,255)|0},${clamp(g+k,0,255)|0},${clamp(b+k,0,255)|0},0.55)`; x.fillRect(X0+R()*W,Y0+R()*H,2,1); }
  if(o.fold!==false){ for(let i=0;i<W/18;i++){ const fx=X0+R()*W, fw=6+R()*10; const g=x.createLinearGradient(fx-fw,0,fx+fw,0); const d=R()<0.5; g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(0.5,d?'rgba(40,20,40,0.09)':'rgba(255,255,255,0.08)'); g.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle=g; x.fillRect(fx-fw,Y0,fw*2,H); } } x.restore(); }
function pattern(x,X0,Y0,W,H,img,sc=1){ if(!img) return; x.save(); x.beginPath(); x.rect(X0,Y0,W,H); x.clip(); const pw=img.width*sc, ph=img.height*sc; for(let yy=Y0;yy<Y0+H;yy+=ph) for(let xx=X0;xx<X0+W;xx+=pw) x.drawImage(img,xx,yy,pw,ph); x.restore(); }
// Region nur vorne (u-Bereich, Wrap beachtet)
function smiley(x,cx,cy,r){ x.save(); x.fillStyle='#f6d23a'; x.beginPath(); x.arc(cx,cy,r,0,TAU); x.fill(); x.lineWidth=r*0.08; x.strokeStyle='#5a4610'; x.stroke(); x.fillStyle='#3a2c08'; x.font=`900 ${r*0.62}px Nunito, sans-serif`; x.textAlign='center'; x.textBaseline='middle'; x.fillText('C',cx-r*0.36,cy-r*0.22); x.fillText('F',cx+r*0.36,cy-r*0.22); x.beginPath(); x.lineWidth=r*0.1; x.arc(cx,cy+r*0.02,r*0.55,0.15*PI,0.85*PI); x.stroke(); x.restore(); }
function tag(x,cx,cy,w,h,text){ x.save(); x.fillStyle='#dcdad6'; x.strokeStyle='#2a2a2a'; x.lineWidth=Math.max(1,h*0.12); const r=h*0.3; x.beginPath(); x.roundRect(cx-w/2,cy-h/2,w,h,r); x.fill(); x.stroke(); x.fillStyle='#1c1c1e'; x.font=`900 ${h*0.7}px Nunito, sans-serif`; x.textAlign='center'; x.textBaseline='middle'; x.fillText(text,cx,cy+h*0.04); x.restore(); }

// ---------- Körperbau ----------
export const BODIES={
  mann:  { h:1, sh:0.112, chest:0.088, waist:0.074, hip:0.08, dep:0.66, crotch:0.47, thigh:0.046, calf:0.035, arm:0.03, fore:0.026, head:0.064, neck:0.027, belly:0, bust:0, muscle:0 },
  frau:  { h:0.96, sh:0.096, chest:0.078, waist:0.06, hip:0.084, dep:0.64, crotch:0.48, thigh:0.045, calf:0.033, arm:0.024, fore:0.021, head:0.062, neck:0.023, belly:0, bust:0.036, muscle:0 },
  muskel:{ h:1.04, sh:0.135, chest:0.108, waist:0.082, hip:0.085, dep:0.7, crotch:0.47, thigh:0.054, calf:0.041, arm:0.042, fore:0.034, head:0.06, neck:0.036, belly:0, bust:0, muscle:1 },
  dick:  { h:0.98, sh:0.12, chest:0.104, waist:0.112, hip:0.1, dep:0.78, crotch:0.46, thigh:0.056, calf:0.04, arm:0.036, fore:0.03, head:0.068, neck:0.034, belly:0.07, bust:0.012, muscle:0 },
  oma:   { h:0.88, sh:0.098, chest:0.088, waist:0.082, hip:0.094, dep:0.72, crotch:0.47, thigh:0.048, calf:0.035, arm:0.027, fore:0.023, head:0.066, neck:0.026, belly:0.03, bust:0.03, muscle:0 },
  alien: { h:0.94, sh:0.09, chest:0.07, waist:0.055, hip:0.07, dep:0.62, crotch:0.48, thigh:0.036, calf:0.028, arm:0.021, fore:0.019, head:0.092, neck:0.022, belly:0, bust:0, muscle:0 },
};
const Y={ ankle:0.045, knee:0.265, waist:0.605, chest:0.715, shoulder:0.80, neck:0.835 };

// Gesicht (Foto/Porträt) auf zylindrische Kopftextur warpen
function faceCanvas(spec,W=256,H=256){ const cv=cnv(W,H), x=cv.getContext('2d'); const skin=spec.skin;
  base(x,W,H,skin,{amp:5,px:1,n:W*H/6,seed:11,grad:false});
  // leichte Schattierung: Hals/Unterkiefer dunkler, Hinterkopf
  const g=x.createLinearGradient(0,H,0,0); g.addColorStop(0,'rgba(60,20,20,0.22)'); g.addColorStop(0.25,'rgba(60,20,20,0)'); x.fillStyle=g; x.fillRect(0,0,W,H);
  const f=spec.face; const img=f&&f.img; // Kopf-v: 0=Hals(yh-1.15R), 1=Scheitel(yh+1.08R)
  const vOf=(t)=>(t+1.15)/(1.15+1.08); // t in Kopfradien relativ zur Mitte
  if(img&&(img.width||img.naturalWidth)){ const [bx0,by0,bx1,by1]=f.box; const bw=bx1-bx0, bh=by1-by0;
    const tmp=cnv(W,H), t=tmp.getContext('2d'); const fx=f.fx??0.8; // Gesichtsbox = ±fx Kopfradius
    const yTop=f.top??0.8, yBot=f.bot??-0.97; const Y0=(1-vOf(yTop))*H, Y1=(1-vOf(yBot))*H;
    for(let X=0;X<W;X++){ const a=(X/W-0.5)*TAU; if(Math.abs(a)>PI*0.49) continue; const s=Math.sin(a)/fx; if(Math.abs(s)>1) continue; const sx=bx0+(s*0.5+0.5)*bw; t.drawImage(img,sx,by0,Math.max(0.6,bw/W*1.6),bh,X,Y0,1.02,Y1-Y0); }
    // weiche Ovalmaske mit Hautton-Übergang
    const m=cnv(W,H), mx=m.getContext('2d'); const cx=W/2, cy=(Y0+Y1)/2, rx=W*Math.asin(Math.min(1,fx*0.98))/TAU, ry=(Y1-Y0)/2;
    const rg=mx.createRadialGradient(0,0,0.55,0,0,1); rg.addColorStop(0,'rgba(0,0,0,1)'); rg.addColorStop(0.8,'rgba(0,0,0,1)'); rg.addColorStop(1,'rgba(0,0,0,0)'); mx.save(); mx.translate(cx,cy); mx.scale(rx,ry); mx.fillStyle=rg; mx.beginPath(); mx.arc(0,0,1,0,TAU); mx.fill(); mx.restore();
    t.globalCompositeOperation='destination-in'; t.drawImage(m,0,0); x.drawImage(tmp,0,0); }
  else procFace(x,W,H,spec,vOf);
  return cv; }
// prozedurales PS2-Gesicht (Editor ohne Foto)
function procFace(x,W,H,spec,vOf){ const pf=spec.faceProc||{}; const cx=W/2; const ey=(1-vOf(0.08))*H, my=(1-vOf(-0.55))*H, ny=(1-vOf(-0.22))*H, by=(1-vOf(0.3))*H; const ex=W*0.062;
  const skin=spec.skin; const dk=shadeHex(skin,-0.18);
  x.save(); // Wangen/Nase-Schatten
  x.fillStyle='rgba(120,40,40,0.12)'; for(const s of [-1,1]){ x.beginPath(); x.ellipse(cx+s*W*0.085,my-H*0.03,W*0.035,H*0.025,0,0,TAU); x.fill(); }
  x.fillStyle=dk; x.globalAlpha=0.55; x.beginPath(); x.moveTo(cx-W*0.012,ey+H*0.01); x.lineTo(cx-W*0.02,ny+H*0.01); x.lineTo(cx+W*0.016,ny+H*0.012); x.closePath(); x.fill(); x.globalAlpha=1;
  for(const s of [-1,1]){ const X=cx+s*ex; x.fillStyle='#fbf7f2'; x.beginPath(); x.ellipse(X,ey,W*0.03,H*0.018,0,0,TAU); x.fill(); x.fillStyle=pf.eye||'#4a7a3a'; x.beginPath(); x.arc(X+s*0.5,ey+0.5,H*0.015,0,TAU); x.fill(); x.fillStyle='#111'; x.beginPath(); x.arc(X+s*0.5,ey+0.5,H*0.007,0,TAU); x.fill(); x.fillStyle='rgba(255,255,255,0.9)'; x.fillRect(X-1.5,ey-2.5,2,2);
    x.strokeStyle='#2a1810'; x.lineWidth=H*0.008; x.beginPath(); x.ellipse(X,ey,W*0.032,H*0.02,0,PI*1.05,PI*1.95); x.stroke();
    x.strokeStyle=pf.brow||shadeHex(spec.hair&&spec.hair.col||'#3a2a1a',-0.05); x.lineWidth=H*0.013; x.beginPath(); x.moveTo(X-s*W*0.035,by+H*0.012); x.quadraticCurveTo(X,by-H*0.008,X+s*W*0.035,by+H*0.006); x.stroke(); }
  x.strokeStyle='#7a2a2a'; x.lineWidth=H*0.011; x.beginPath(); const sm=pf.mouth==='flat'?0.0:pf.mouth==='grin'?0.02:0.012; x.moveTo(cx-W*0.04,my); x.quadraticCurveTo(cx,my+H*sm*1.6,cx+W*0.04,my); x.stroke();
  if(pf.lips){ x.fillStyle=pf.lips; x.beginPath(); x.ellipse(cx,my+1,W*0.035,H*0.01,0,0,TAU); x.fill(); }
  x.restore(); }
// Haartextur mit Strähnen
function hairCanvas(col,col2,seed=5){ const W=128,H=128, cv=cnv(W,H), x=cv.getContext('2d'); x.fillStyle=col; x.fillRect(0,0,W,H); const R=rnd(seed); const dk=shadeHex(col,-0.14), lt=shadeHex(col,0.12);
  for(let i=0;i<220;i++){ x.strokeStyle=R()<0.5?dk:lt; x.globalAlpha=0.35+R()*0.4; x.lineWidth=1+R()*1.5; const X=R()*W; x.beginPath(); x.moveTo(X,0); x.bezierCurveTo(X+(R()-0.5)*10,H*0.3,X+(R()-0.5)*10,H*0.7,X+(R()-0.5)*8,H); x.stroke(); }
  if(col2){ const g=x.createLinearGradient(0,0,0,H); g.addColorStop(0,col2); g.addColorStop(1,'rgba(0,0,0,0)'); x.globalAlpha=0.6; x.fillStyle=g; x.fillRect(0,0,W,H); } x.globalAlpha=1; return cv; }

// Torso-/Arm-/Bein-Textur: v=0 unten
function bodyCanvas(spec,part,side,P,img){ const W=part==='torso'?256:128, H=part==='torso'?256:128; const cv=cnv(W,H), x=cv.getContext('2d'); const skin=spec.skin; const top=spec.top||{}, bot=spec.bottom||{}; const fkk=spec.fkk;
  base(x,W,H,skin,{amp:5,px:1,n:W*H/6,seed:part.length*13+(side==='L'?1:2)});
  const metal=spec.metal&&spec.metal===side; const yv=(y)=>(1-(y-P.y0)/(P.y1-P.y0))*H; // Körper-y → Canvas-y
  const U=(u)=>u*W; // u 0..1
  if(part==='torso'){ const yC=yv(P.crotch-0.02), yHip=yv(P.crotch+0.085), yW=yv(Y.waist), yB=yv(Y.chest), yUB=yv(Y.chest-0.045), yS=yv(Y.shoulder+0.01), yN=yv(Y.neck+0.01);
    if(spec.metal){ const L=spec.metal==='L'; x.save(); x.beginPath(); x.rect(L?U(0.5):0,0,W/2,H); x.clip(); metalFill(x,0,0,W,H); x.restore(); x.fillStyle='#555'; x.fillRect(U(0.5)-1,0,2,H); x.fillRect(0,0,2,H); }
    // Unterteil
    const bt=fkk==='nackt'?'none':(bot.type||'trunks');
    if(bt==='trunks'||bt==='shorts'||bt==='bikini'||bt==='jeans'||bt==='pants'||bt==='cargo'||bt==='overall'){ const yTop=bt==='bikini'?yv(P.crotch+0.06):bt==='trunks'?yv(P.crotch+0.075):yHip-4; fabric(x,0,yTop,W,H-yTop,bot.col||'#2a4fa0',{seed:21,fold:bt!=='bikini'});
      if(bot.pattern) { x.globalAlpha=0.9; pattern(x,0,yTop,W,H-yTop,bot.pattern,0.6); x.globalAlpha=1; }
      if(bot.stripe){ x.fillStyle=bot.stripe; for(const u of [0.25,0.75]) x.fillRect(U(u)-3,yTop,6,H-yTop); }
      if(bt==='bikini'){ // Beinausschnitt: seitlich hoch geschnitten
        x.fillStyle=skin; for(const u of [0.25,0.75]){ x.beginPath(); x.moveTo(U(u)-W*0.16,H); x.quadraticCurveTo(U(u),yTop-2,U(u)+W*0.16,H); x.fill(); } }
      if(bot.belt){ x.fillStyle=bot.belt; x.fillRect(0,yTop,W,6); x.fillStyle='#d8d0b0'; x.fillRect(U(0.5)-6,yTop-1,12,8); }
      if(bt==='jeans'){ x.strokeStyle='rgba(255,230,180,0.5)'; x.setLineDash([3,2]); x.beginPath(); x.moveTo(U(0.5),yTop+6); x.lineTo(U(0.5),H); x.stroke(); x.setLineDash([]); } }
    // Oberteil
    const tt=fkk?'none':(top.type||'none');
    if(tt==='tshirt'||tt==='tank'||tt==='security'||tt==='shirt'){ const yTop=yN; fabric(x,0,yTop,W,yHip-yTop+2,top.col,{seed:31});
      if(tt==='tank'){ x.fillStyle=skin; for(const u of [0.25,0.75]){ x.beginPath(); x.ellipse(U(u),yS,W*0.11,H*0.11,0,0,TAU); x.fill(); } x.beginPath(); x.ellipse(U(0.5),yN,W*0.09,H*0.07,0,0,TAU); x.fill(); x.beginPath(); x.ellipse(0,yN,W*0.08,H*0.05,0,0,TAU); x.ellipse(W,yN,W*0.08,H*0.05,0,0,TAU); x.fill(); }
      else { x.fillStyle=skin; x.beginPath(); x.ellipse(U(0.5),yN-2,W*0.06,H*0.035,0,0,TAU); x.fill(); x.fillStyle=top.trim||shadeHex(top.col,-0.1); x.fillRect(0,yN-3,W,5); x.fillRect(0,yHip-3,W,4); }
      if(top.cross){ x.fillStyle='#d82a2a'; const cx=U(0.5), cy=(yB+yW)/2; x.fillRect(cx-5,cy-16,10,32); x.fillRect(cx-16,cy-5,32,10); }
      if(top.print==='smiley') smiley(x,U(0.5),(yB+yW)/2+4,W*0.075);
      if(top.tag) tag(x,U(0.5)+W*0.06,yB-6,W*0.075,H*0.032,top.tag);
      if(tt==='security'){ x.fillStyle='#f2c230'; x.font=`900 ${H*0.05}px Nunito, sans-serif`; x.textAlign='center'; x.textBaseline='middle'; x.fillText('SECURITY',U(0.5),yB+4); x.fillText('SECURITY',0,yB-6); x.fillText('SECURITY',W,yB-6); }
      if(top.tie){ x.fillStyle=top.tie; x.beginPath(); x.moveTo(U(0.5)-4,yN+3); x.lineTo(U(0.5)+4,yN+3); x.lineTo(U(0.5)+7,yW); x.lineTo(U(0.5),yW+10); x.lineTo(U(0.5)-7,yW); x.closePath(); x.fill(); }
      if(top.torn){ x.fillStyle=skin; const R=rnd(4); for(let i=0;i<6;i++){ x.beginPath(); x.ellipse(R()*W,yW+R()*(yHip-yW),4+R()*6,2+R()*4,0,0,TAU); x.fill(); } } }
    if(tt==='hawaii'||tt==='robe'||tt==='trench'||tt==='overall'||tt==='dress'){ const yTop=yN, yEnd=tt==='hawaii'?yHip:H; fabric(x,0,yTop,W,yEnd-yTop,top.col,{seed:41}); if(top.pattern) pattern(x,0,yTop,W,yEnd-yTop,top.pattern,top.psc||0.55);
      if(tt==='hawaii'||tt==='robe'||tt==='trench'){ const open=tt==='hawaii'?0.05:0.035; x.fillStyle=skin; x.beginPath(); x.moveTo(U(0.5-open*1.5),yN); x.lineTo(U(0.5+open*1.5),yN); x.lineTo(U(0.5+open*0.4),tt==='hawaii'?yHip:yW); x.lineTo(U(0.5-open*0.4),tt==='hawaii'?yHip:yW); x.closePath(); x.fill();
        if(tt==='trench'){ x.fillStyle='#f2f0ea'; x.beginPath(); x.moveTo(U(0.5-open*1.5),yN); x.lineTo(U(0.5+open*1.5),yN); x.lineTo(U(0.5),yW); x.closePath(); x.fill(); x.fillStyle='#1a1a1e'; x.beginPath(); x.moveTo(U(0.5)-3,yN); x.lineTo(U(0.5)+3,yN); x.lineTo(U(0.5)+5,yW); x.lineTo(U(0.5),yW+8); x.lineTo(U(0.5)-5,yW); x.closePath(); x.fill(); }
        x.strokeStyle=shadeHex(top.col,-0.18); x.lineWidth=3; x.beginPath(); x.moveTo(U(0.5-open*1.5),yN); x.lineTo(U(0.5-open*0.4),yW); x.moveTo(U(0.5+open*1.5),yN); x.lineTo(U(0.5+open*0.4),yW); x.stroke(); }
      if(tt==='robe'||tt==='trench'){ x.fillStyle=top.belt||shadeHex(top.col,-0.08); x.fillRect(0,yW-4,W,8); }
      if(tt==='overall'){ x.fillStyle=shadeHex(top.col,-0.12); for(const u of [0.44,0.56]) x.fillRect(U(u)-3,yN,6,yB-yN+10); x.fillStyle='#c0a040'; for(const u of [0.44,0.56]) x.fillRect(U(u)-4,yB+6,8,6); x.fillStyle=skin==='#000'?skin:'#f2f0ea'; x.beginPath(); x.ellipse(U(0.5),yN,W*0.04,H*0.03,0,0,TAU); x.fill(); }
      if(tt==='dress'){ x.fillStyle=top.apron||'#f6f4f0'; x.beginPath(); x.roundRect(U(0.5)-W*0.085,yB-6,W*0.17,H-yB+6,6); x.fill(); x.fillRect(0,yW-3,W,5); } }
    if(tt==='badeanzug'){ const yTop=yv(Y.chest+0.03); fabric(x,0,yTop,W,H-yTop,top.col,{seed:51,fold:false}); if(top.pattern) pattern(x,0,yTop,W,H-yTop,top.pattern,top.psc||0.45);
      x.fillStyle=skin; x.beginPath(); x.ellipse(U(0.5),yTop,W*0.07,H*0.03,0,0,PI); x.fill(); x.beginPath(); x.ellipse(0,yTop,W*0.09,H*0.07,0,0,PI); x.ellipse(W,yTop,W*0.09,H*0.07,0,0,PI); x.fill();
      x.fillStyle=top.col; for(const u of [0.37,0.63]) x.fillRect(U(u)-3,yS,6,yTop-yS+2); for(const u of [0.25,0.75]){ x.fillStyle=skin; x.beginPath(); x.moveTo(U(u)-W*0.14,H); x.quadraticCurveTo(U(u),H-H*0.12,U(u)+W*0.14,H); x.fill(); } }
    if(tt==='bikini'||tt==='oben-ohne'&&false){ const cy=yv(Y.chest-0.005); x.fillStyle=top.col; for(const s of [-1,1]){ const cx=U(0.5+s*0.07); x.beginPath(); x.moveTo(cx-W*0.075,cy+H*0.06); x.quadraticCurveTo(cx-W*0.02,cy-H*0.1,cx+W*0.01,cy-H*0.11); x.quadraticCurveTo(cx+W*0.05,cy-H*0.06,cx+W*0.075,cy+H*0.06); x.quadraticCurveTo(cx,cy+H*0.09,cx-W*0.075,cy+H*0.06); x.fill(); x.fillStyle='rgba(255,255,255,0.18)'; x.beginPath(); x.ellipse(cx-W*0.015,cy-H*0.02,W*0.02,H*0.04,0.4,0,TAU); x.fill(); x.fillStyle=top.col; }
      x.fillRect(0,cy+H*0.04,U(0.5-0.13),6); x.fillRect(U(0.5+0.13),cy+H*0.04,W-U(0.5+0.13),6); x.strokeStyle=top.col; x.lineWidth=3; x.beginPath(); for(const s of [-1,1]){ x.moveTo(U(0.5+s*0.075),cy-H*0.1); x.lineTo(U(0.5+s*0.045),yN+2); } x.stroke(); }
    if(spec.body==='frau'||spec.body==='oma'){ if(tt==='none'||fkk){ /* Brustwarzen dezent */ x.fillStyle=shadeHex(skin,-0.16); for(const s of [-1,1]){ x.beginPath(); x.arc(U(0.5+s*0.062),yv(Y.chest-0.006),2.6,0,TAU); x.fill(); } } }
    if(spec.pearls){ x.fillStyle='#f4efe0'; for(let i=0;i<16;i++){ const u=0.5+(i-7.5)*0.012; x.beginPath(); x.arc(U(u),yN+6+Math.cos((i-7.5)/7.5*1.2)*-6+8,3,0,TAU); x.fill(); } }
    if(spec.muscle){ x.strokeStyle=shadeHex(skin,-0.12); x.globalAlpha=0.5; x.lineWidth=2; if(tt==='none'){ x.beginPath(); x.moveTo(U(0.5),yB-8); x.lineTo(U(0.5),yHip); for(let k=0;k<3;k++){ const yy=yW-8+k*10; x.moveTo(U(0.47),yy); x.lineTo(U(0.53),yy); } x.stroke(); } x.globalAlpha=1; }
  }
  if(part==='arm'){ // v: 0 = Hand, 1 = Schulter
    if(metal) metalFill(x,0,0,W,H);
    const tt=fkk?'none':(top.type||'none'); const sl={tshirt:0.62,shirt:0.6,security:0.6,hawaii:0.55,robe:0.15,trench:0.08,overall:0.1,dress:0.62}[tt];
    if(sl!==undefined){ const yS2=(1-1)*H, yE=(1-sl)*H; fabric(x,0,yS2,W,yE,top.col,{seed:61}); if(top.pattern) pattern(x,0,0,W,yE,top.pattern,top.psc||0.55); x.fillStyle=top.trim||shadeHex(top.col,-0.12); x.fillRect(0,yE-4,W,5); }
    if(spec.gloves){ x.fillStyle=spec.gloves; x.fillRect(0,H*0.8,W,H*0.2); }
    if(spec.wrist){ x.fillStyle=spec.wrist; x.fillRect(0,H*0.78,W,5); } }
  if(part==='leg'){ // v: 0 = Knöchel, 1 = Hüfte
    if(metal) metalFill(x,0,0,W,H);
    const bt=fkk==='nackt'?'none':(bot.type||'trunks'); const L={shorts:0.62,jeans:0.82,trunks:0.92,bikini:1.2,pants:-0.2,cargo:-0.2,overall:-0.2,skirt:0.5}[bt];
    if(L!==undefined&&L<1.1){ const yE=(1-L)*H; fabric(x,0,0,W,Math.min(H,yE),bot.col||'#2a4fa0',{seed:71}); if(bot.pattern) pattern(x,0,0,W,Math.min(H,yE),bot.pattern,0.6); if(bot.stripe){ x.fillStyle=bot.stripe; x.fillRect(W*0.25-3,0,6,yE); x.fillRect(W*0.75-3,0,6,yE); } if(L>0){ x.fillStyle=shadeHex(bot.col||'#2a4fa0',-0.12); x.fillRect(0,yE-3,W,4); } if(bt==='jeans'){ x.fillStyle='rgba(240,240,250,0.55)'; for(let i=0;i<20;i++) x.fillRect(Math.random()*W,yE-4-Math.random()*4,2,4); } }
    if(spec.top&&spec.top.type==='overall'&&!fkk){ fabric(x,0,0,W,H,spec.top.col,{seed:72}); }
    if(spec.socks){ x.fillStyle=spec.socks; x.fillRect(0,H*0.86,W,H*0.14); } }
  return ctex(cv); }
function metalFill(x,X0,Y0,W,H){ const g=x.createLinearGradient(X0,0,X0+W,0); g.addColorStop(0,'#8e979f'); g.addColorStop(0.5,'#d8dee4'); g.addColorStop(1,'#7c858d'); x.fillStyle=g; x.fillRect(X0,Y0,W,H); x.strokeStyle='rgba(40,45,55,0.6)'; x.lineWidth=1.5; for(let y=Y0+8;y<Y0+H;y+=22){ x.beginPath(); x.moveTo(X0,y); x.lineTo(X0+W,y); x.stroke(); } x.fillStyle='rgba(30,30,40,0.5)'; for(let y=Y0+14;y<Y0+H;y+=22) for(let xx=X0+6;xx<X0+W;xx+=24){ x.beginPath(); x.arc(xx,y,1.6,0,TAU); x.fill(); } }

// ---------- Figur bauen ----------
function M(g,m,parent,x=0,y=0,z=0){ const me=new THREE.Mesh(g,m); me.position.set(x,y,z); me.castShadow=true; me.receiveShadow=true; parent.add(me); return me; }
function J(parent,x,y,z,name){ const g=new THREE.Group(); g.position.set(x,y,z); g.name=name||''; parent.add(g); return g; }
export function skinFromFace(img,box){ try{ const [x0,y0,x1,y1]=box; const w=x1-x0, h=y1-y0; const c=cnv(16,16), x=c.getContext('2d',{willReadFrequently:true}); x.drawImage(img,x0+w*0.18,y0+h*0.55,w*0.64,h*0.22,0,0,16,16); const d=x.getImageData(0,0,16,16).data; let r=0,g=0,b=0,n=0; for(let i=0;i<d.length;i+=4){ if(d[i+3]<200) continue; r+=d[i]; g+=d[i+1]; b+=d[i+2]; n++; } if(!n) return null; const cc=new THREE.Color(r/n/255,g/n/255,b/n/255); return '#'+cc.getHexString(); }catch(e){ return null; } }
export function buildFigure(spec,imgs={}){ if(imgs.face&&spec.face&&spec.face.box&&!spec.skinFixed){ const sk=skinFromFace(imgs.face,spec.face.box); if(sk){ const a=C3(spec.skin), b=C3(sk); a.lerp(b,0.75); spec={...spec,skin:'#'+a.getHexString()}; } } const B={...BODIES[spec.body]||BODIES.mann,...(spec.bodyMod||{})}; const root=new THREE.Group(); const fig=new THREE.Group(); root.add(fig); const Jn={}; const W=spec.wide||1;
  const c=B.crotch, P={crotch:c, y0:c-0.05, y1:Y.neck+0.03};
  const skinM=mat({map:ctex((()=>{ const cv=cnv(64,64); base(cv.getContext('2d'),64,64,spec.skin,{amp:5,px:1,n:700}); return cv; })()),shin:12});
  const torsoM=mat({map:bodyCanvas(spec,'torso','',P,imgs),shin:12});
  const armTex={L:bodyCanvas(spec,'arm','L',P,imgs),R:bodyCanvas(spec,'arm','R',P,imgs)}; const legTex={L:bodyCanvas(spec,'leg','L',P,imgs),R:bodyCanvas(spec,'leg','R',P,imgs)};
  // Becken (crotch → Taille)
  const pel=J(fig,0,c+0.03,0,'pelvis'); Jn.pelvis=pel;
  const dep=B.dep; const hipW=B.hip*W, waistW=B.waist*W, chestW=B.chest*W, shW=B.sh*W;
  const pr=prof(c-0.035,Y.waist+0.01,9,(t)=>{ const rx=t<0.15?lerp(hipW*0.55,hipW*0.96,sstep(0,0.15,t)):lerp(hipW,waistW,sstep(0.15,1,t)); const bel=B.belly*sstep(0.35,1,t); return {rx,rz:rx*dep+bel,rzb:rx*dep*1.08}; });
  pr.forEach(r=>r.y-=c+0.03); const gP=loft(pr,22,{v0:P.y0-(c+0.03),v1:P.y1-(c+0.03),capB:0.012,capT:false}); M(gP,torsoM,pel);
  // Oberkörper (Taille → Hals), Gelenk an Taille
  const ch=J(pel,0,Y.waist-(c+0.03),0,'chest'); Jn.chest=ch; const oy=Y.waist;
  const pr2=prof(Y.waist-0.02,Y.neck,12,(t)=>{ const y=lerp(Y.waist-0.02,Y.neck,t); let rx; if(y<Y.chest) rx=lerp(waistW,chestW,sstep(Y.waist-0.02,Y.chest,y)); else if(y<Y.shoulder-0.01) rx=lerp(chestW,shW*0.96,sstep(Y.chest,Y.shoulder-0.01,y)); else rx=lerp(shW*0.96,B.neck*1.3,sstep(Y.shoulder-0.01,Y.neck,y));
    const bel=B.belly*(1-sstep(Y.waist-0.02,Y.chest,y))*0.9; const pec=B.muscle*0.012*Math.exp(-(((y-Y.chest-0.02)/0.03)**2)); const rzf=(y>Y.shoulder-0.02?lerp(rx*dep,B.neck*1.1,sstep(Y.shoulder-0.02,Y.neck,y)):rx*dep)+bel+pec; return {rx,rz:rzf,rzb:rx*dep*(y>Y.shoulder-0.02?1:1.02)}; });
  pr2.forEach(r=>r.y-=oy); const gC=loft(pr2,22,{v0:P.y0-oy,v1:P.y1-oy,capB:false,capT:0.004}); M(gC,torsoM,ch);
  // Brüste
  if(B.bust>0){ for(const s of [-1,1]){ const r=B.bust*W; const g=new THREE.SphereGeometry(r,16,12); g.scale(1,0.92,0.82); g.translate(s*chestW*0.48,Y.chest-0.005-oy,chestW*dep*0.78); cylUV(g,0,0,P.y0-oy,P.y1-oy); M(g,torsoM,ch); } }
  // Hals + Kopf
  const R=B.head; const yh=Y.neck+0.02+R*1.05; const nk=J(ch,0,Y.neck-0.01-oy,0,'neck'); Jn.neck=nk;
  M(new THREE.CylinderGeometry(B.neck,B.neck*1.12,0.06,14,1,true).translate(0,0.02,0),skinM,nk);
  const hd=J(nk,0,0.035,0,'head'); Jn.head=hd; const hy0=yh-(Y.neck-0.01+0.035);
  const faceM=mat({map:ctex(faceCanvas({...spec,face:spec.face&&{...spec.face,img:imgs.face}}),{wrapS:THREE.ClampToEdgeWrapping}),shin:16,rim:0.28});
  const headR=prof(-1.15,1.08,16,(t)=>{ const tt=clamp(t/1.08,-1,1); const s=Math.sqrt(Math.max(0,1-Math.min(1,Math.abs(t<0?t/1.15:t/1.08))**2)); let rx=R*(0.08+0.92*s); if(t<0) rx*=lerp(1,0.78,sstep(-0.2,-1,t)); else rx*=1-0.1*sstep(0.2,1,t); const jaw=spec.jaw||1; if(t<-0.3) rx*=jaw; return {rx:rx*0.9*(spec.headW||1),rz:rx*1.02,rzb:rx*1.04}; }).map(r=>({...r,y:r.y*R+hy0}));
  if(spec.body==='alien'){ headR.forEach(r=>{ const t=(r.y-hy0)/R; if(t>0){ r.rx*=1+0.25*t; r.rz*=1+0.15*t; r.rzb*=1+0.35*t; } }); }
  M(loft(headR,26,{capT:0.002,capB:0.002}),faceM,hd); const HD={R,y:hy0};
  // Ohren
  const elf=spec.extras&&spec.extras.includes('elfOhren');
  for(const s of [-1,1]){ let g; if(elf){ g=new THREE.ConeGeometry(R*0.22,R*0.9,8); g.rotateZ(-s*1.25); g.scale(1,1,0.45); g.translate(s*R*1.25,hy0+R*0.1,-R*0.05); } else { g=new THREE.SphereGeometry(R*0.2,10,8); g.scale(0.5,1,0.8); g.translate(s*R*0.98,hy0-R*0.08,-R*0.02); } M(g,skinM,hd); }
  // Haare / Hüte / Extras
  hair(spec,hd,HD,imgs); extras(spec,{hd,HD,ch,oy,pel,c,B,W,chestW,dep,skinM});
  // Arme
  const armL=0.155, foreL=0.135;
  for(const s of [-1,1]){ const side=s>0?'L':'R'; const sh=J(ch,s*(shW-B.arm*0.55),Y.shoulder-0.018-oy,-0.004,'sh'+side); Jn['sh'+side]=sh; const am=mat({map:armTex[side],shin:12});
    const vmap=(y)=>y; // Arm-v über ganze Länge: Schulter=1, Hand=0
    const total=armL+foreL+0.07;
    const up=prof(-armL-0.01,0.02,8,(t)=>{ const r=lerp(B.arm*0.82,B.arm*(1+B.muscle*0.18)*(t>0.6?1.05:1),Math.sin(t*PI*0.8+0.2)); return {rx:r,rz:r*0.95}; }); const gU=loft(up,16,{v0:-total,v1:0.02,capT:0.012,capB:0.004}); M(gU,am,sh);
    const el=J(sh,0,-armL,0,'el'+side); Jn['el'+side]=el;
    const fo=prof(-foreL,0.012,8,(t)=>{ const r=lerp(B.fore*0.72,B.fore*1.05,Math.sin(t*PI*0.75+0.15)); return {rx:r*1.08,rz:r*0.9}; }); const gF=loft(fo,16,{v0:-total+armL,v1:0.02+armL,capT:0.006,capB:0.004}); M(gF,am,el);
    const hn=J(el,0,-foreL,0,'hd'+side); Jn['hand'+side]=hn; const handM=spec.gloves?mat({color:spec.gloves,shin:30}):(spec.metal===side?mat({color:'#b8c0c8',shin:60,spec:'#888'}):skinM);
    const gh=new THREE.SphereGeometry(B.fore*1.12,14,10); gh.scale(0.5,1.35,1.02); gh.translate(0,-0.032,0.002); M(gh,handM,hn); const gt=new THREE.CapsuleGeometry(B.fore*0.32,0.018,4,8); gt.rotateZ(s*0.6); gt.translate(-s*B.fore*0.5,-0.018,B.fore*0.45); M(gt,handM,hn); }
  // Beine
  const thighL=c-Y.knee, shinL=Y.knee-Y.ankle; const legX=Math.max(B.thigh*1.02,hipW*0.5);
  const tentacles=spec.legs==='tentakel';
  for(const s of [-1,1]){ if(tentacles) break; const side=s>0?'L':'R'; const hp=J(pel,s*legX,-0.03,0,'hp'+side); Jn['hp'+side]=hp; const lm=mat({map:legTex[side],shin:12});
    const th=prof(-thighL-0.01,0.035,9,(t)=>{ const r=lerp(B.calf*1.02,B.thigh,sstep(0,0.85,t)); return {rx:r*0.98,rz:r*1.02,cx:-s*0.004*t}; }); M(loft(th,18,{v0:-thighL-shinL,v1:0.035,capT:0.01,capB:false}),lm,hp);
    const kn=J(hp,0,-thighL,0,'kn'+side); Jn['kn'+side]=kn;
    const sn=prof(-shinL,0.012,10,(t)=>{ const calf=Math.exp(-(((t-0.68)/0.22)**2))*B.calf*0.25; const r=lerp(B.calf*0.55,B.calf*0.96,sstep(0,0.55,t))+calf; return {rx:r*0.92,rz:r*0.98,rzb:r*1.1}; }); M(loft(sn,18,{v0:-shinL,v1:thighL+0.035,capB:0.004,capT:false}),lm,kn);
    const ft=J(kn,0,-shinL,0,'ft'+side); Jn['ft'+side]=ft; foot(spec,ft,B,s); }
  if(tentacles){ Jn.tent=[]; const tm=mat({map:ctex(tentCanvas(spec.legCol||'#5aa860')),shin:30,spec:'#444'}); const n=6; for(let i=0;i<n;i++){ const a=(i/n)*TAU+0.3; const g=J(pel,Math.sin(a)*hipW*0.5,-0.02,Math.cos(a)*hipW*0.4,'tent'); Jn.tent.push({g,a,i}); g.userData.mat=tm; } tentGeom(Jn,c); }
  // Schwanz
  if(spec.extras&&spec.extras.includes('schwanz')){ const tc=spec.tailCol||spec.skin; const pts=[]; for(let i=0;i<=12;i++){ const t=i/12; pts.push([Math.sin(t*2.2)*0.05, -0.02-t*0.22+Math.sin(t*PI)*0.02, -hipW*dep-0.01-t*0.12-Math.sin(t*3)*0.03]); } const tg=sweep(pts,(t)=>lerp(0.012,0.005,t),7); const tm=mat({color:tc,shin:30}); const tl=J(pel,0,0,0,'tail'); M(tg,tm,tl); const tip=new THREE.ConeGeometry(0.022,0.05,4); tip.scale(1,1,0.35); const L=pts[pts.length-1]; tip.rotateX(PI*0.6); tip.translate(L[0],L[1]-0.01,L[2]-0.015); M(tip,tm,tl); Jn.tail=tl; }
  // Requisiten
  props(spec,Jn,B);
  const k=(spec.h||1)*B.h; fig.scale.setScalar(k); root.userData={J:Jn,spec,B,k,c};
  rest(root); return root; }
function tentCanvas(col){ const cv=cnv(64,128), x=cv.getContext('2d'); base(x,64,128,col,{amp:16}); x.fillStyle=shadeHex(col,0.25); for(let y=6;y<128;y+=10){ x.beginPath(); x.ellipse(32,y,5,3.5,0,0,TAU); x.fill(); x.fillStyle='#f2a6c8'; x.beginPath(); x.ellipse(32,y,3,2,0,0,TAU); x.fill(); x.fillStyle=shadeHex(col,0.25); } return cv; }
function tentGeom(Jn,c,ph=0){ for(const T of Jn.tent){ while(T.g.children.length) { const m=T.g.children.pop(); m.geometry.dispose(); } const pts=[]; const L=c+0.02; const dx=Math.sin(T.a), dz=Math.cos(T.a);
    for(let i=0;i<=14;i++){ const t=i/14; const w=Math.sin(ph+T.i*1.1+t*4)*0.035*t; const out=0.02+t*0.09; pts.push([dx*out+dz*w, -t*L+Math.pow(t,3)*0.03, dz*out-dx*w]); }
    M(sweep(pts,(t)=>lerp(0.03,0.006,t),10),T.g.userData.mat,T.g); } }
function foot(spec,ft,B,s){ const f=spec.feet||{type:'flip',col:'#2a2a2a'}; const skinM=mat({color:spec.skin,shin:12});
  const g=new THREE.SphereGeometry(B.calf*0.95,14,10); g.scale(0.72,0.45,1.75); g.translate(0,-0.026,0.026); 
  if(f.type==='shoe'||f.type==='boot'){ const sm=mat({color:f.col||'#2a2a2a',shin:40,spec:'#555'}); M(g,sm,ft); if(f.type==='boot'){ const b=new THREE.CylinderGeometry(B.calf*0.75,B.calf*0.85,0.05,12); b.translate(0,0.002,0.005); M(b,sm,ft); } return; }
  M(g,spec.metal===(s>0?'L':'R')?mat({color:'#b0b8c0',shin:60}):skinM,ft); const sole=new THREE.BoxGeometry(B.calf*1.5,0.007,B.calf*3.7); sole.translate(0,-0.041,0.028); M(sole,mat({color:f.col||'#2a2a2a',shin:20}),ft);
  if(f.type==='flip'){ const st=new THREE.TorusGeometry(B.calf*0.6,0.004,4,10,PI); st.rotateX(-PI*0.5); st.translate(0,-0.03,0.05); M(st,mat({color:f.col2||f.col||'#2a2a2a'}),ft); } }
// Haare
function shell(HD,hl,sc,o={}){ const R=HD.R; const seg=26, rows=10; const pos=[],uv=[],idx=[];
  for(let i=0;i<=rows;i++) for(let j=0;j<=seg;j++){ const u=j/seg, a=(u-0.5)*TAU; const yl=hl(a); const t=lerp(yl,1.08,Math.pow(i/rows,0.9)); const s=Math.sqrt(Math.max(0.0,1-Math.min(1,Math.abs(t<0?t/1.15:t/1.08))**2)); let rx=i===rows?0:R*(0.1+0.9*s)*sc*(o.wide||1); if(t<0) rx*=lerp(1,0.85,sstep(-0.2,-1,t)); else rx*=1-0.1*sstep(0.2,1,t); const vol=i===rows?0:(o.vol?o.vol(a,t):0);
    pos.push(Math.sin(a)*(rx+vol), HD.y+t*R*(t>0?sc*(o.tall||1):1), Math.cos(a)*(rx*1.06+vol)*(Math.cos(a)<0?(o.back||1):1)); uv.push(u,i/rows); }
  for(let i=0;i<rows;i++) for(let j=0;j<seg;j++){ const a=i*(seg+1)+j, b=a+seg+1; idx.push(a,a+1,b,b,a+1,b+1); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals(); seam(g,rows+1,seg); return g; }
const HL={ // Haaransatz t (Kopfradien) je Winkel a
  kurz:(a)=>lerp(0.66,-0.62,sstep(0.5,2.4,Math.abs(a)))-0.25*Math.exp(-(((Math.abs(a)-1.45)/0.35)**2)),
  stirn:(a)=>lerp(0.6,-0.75,sstep(0.4,2.4,Math.abs(a)))-0.2*Math.exp(-(((Math.abs(a)-1.45)/0.35)**2)),
  lang:(a)=>lerp(0.45,-1.35,sstep(0.4,2.2,Math.abs(a))),
  kappe:(a)=>lerp(0.5,-0.55,sstep(0.6,2.2,Math.abs(a))),
};
function spikes(parent,HD,list,cols,m){ const R=HD.R; for(const [a,t,len,r,tiltF,tiltS] of list){ const s=Math.sqrt(Math.max(0,1-(t/1.08)**2)); const p=new THREE.Vector3(Math.sin(a)*R*s, HD.y+t*R, Math.cos(a)*R*s*1.06);
    const g=new THREE.ConeGeometry(r,len,6,2); g.translate(0,len/2,0); vcol(g,(x,y)=>{ const k=y/len; const A=hexRGB(cols[0]),Bc=hexRGB(cols[1]),Cc=hexRGB(cols[2]||cols[1]); return k<0.5?A.map((v,i)=>lerp(v,Bc[i],k*2)):Bc.map((v,i)=>lerp(v,Cc[i],(k-0.5)*2)); });
    const me=M(g,m,parent,p.x,p.y,p.z); const n=p.clone().sub(new THREE.Vector3(0,HD.y-R*0.3,0)).normalize(); me.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),n); me.rotateX(tiltF||0); me.rotateZ(tiltS||0); } }
function hair(spec,hd,HD,imgs){ const h=spec.hair||{style:'kurz',col:'#3a2a1a'}; const col=h.col||'#3a2a1a'; const R=HD.R; const st=h.style;
  const hm=mat({map:ctex(hairCanvas(col,h.col2,7)),shin:22,spec:'#3a3a3a',rim:0.4}); const vc=mat({vc:true,shin:22,spec:'#333',rim:0.4});
  if(st==='glatze'||st==='none') return;
  if(st==='kurz'||st==='buzz'){ M(shell(HD,HL.kurz,st==='buzz'?1.025:1.05),hm,hd); return; }
  if(st==='messy'||st==='zombie'){ M(shell(HD,HL.stirn,1.07,{vol:(a,t)=>0.006*Math.sin(a*5+t*3)}),hm,hd); const R2=rnd(st==='zombie'?9:4); const L=[]; for(let i=0;i<22;i++){ const a=(R2()-0.5)*TAU*0.95, t=0.35+R2()*0.7; L.push([a,t,R*(0.28+R2()*0.25),R*0.22,(Math.cos(a)>0?0.9:0.4)+R2()*0.3,(R2()-0.5)*0.5]); } for(let i=0;i<6;i++) L.push([(i/5-0.5)*1.5,0.74,R*0.26,R*0.18,0.95,0]); spikes(hd,HD,L,[shadeHex(col,-0.08),col,shadeHex(col,0.1)],vc); return; }
  if(st==='flamme'){ M(shell(HD,HL.stirn,1.06),mat({map:ctex(hairCanvas('#e8481a','#ffb030',3)),shin:20}),hd); const R2=rnd(13); const L=[]; for(let i=0;i<30;i++){ const a=(R2()-0.5)*TAU, t=0.1+R2()*0.95; L.push([a,t,R*(0.6+R2()*0.75)*(Math.cos(a)>0.3?0.8:1.1),R*0.3,-0.5+R2()*0.4,(R2()-0.5)*0.6]); } spikes(hd,HD,L,['#c8300e','#ff6a14','#ffc23a'],vc); return; }
  if(st==='stachel'){ M(shell(HD,HL.stirn,1.05),hm,hd); const R2=rnd(21); const L=[]; for(let i=0;i<20;i++){ const a=(R2()-0.5)*TAU, t=0.3+R2()*0.75; L.push([a,t,R*(0.35+R2()*0.3),R*0.18,-0.3+R2()*0.6,(R2()-0.5)*0.4]); } spikes(hd,HD,L,[shadeHex(col,-0.1),col,shadeHex(col,0.18)],vc); return; }
  if(st==='lang'||st==='zoepfe'||st==='bob'){ M(shell(HD,st==='bob'?HL.stirn:HL.lang,1.07,{vol:(a,t)=>t<0?0.012*sstep(0,-1.2,t)*(Math.cos(a)<0.3?1:0.3):0,back:1.08}),hm,hd);
    if(st==='zoepfe'){ for(const s of [-1,1]){ const pts=[]; for(let i=0;i<=10;i++){ const t=i/10; pts.push([s*R*(0.95+t*0.15),HD.y-R*0.3-t*0.22,-R*0.25+t*0.05]); } M(sweep(pts,(t)=>R*0.2*(1-t*0.3),8),hm,hd); const b=new THREE.SphereGeometry(R*0.16,8,6); b.translate(s*R*1.1,HD.y-R*0.3-0.23,-R*0.2); M(b,mat({color:h.col2||'#ff4fa3'}),hd); } }
    if(st==='lang'){ const g=new THREE.CylinderGeometry(R*1.0,R*1.15,R*1.6,20,4,true,PI*0.62,PI*0.76); g.translate(0,HD.y-R*1.0,-R*0.05); g.scale(1,1,1); M(g,mat({map:ctex(hairCanvas(col)),side:THREE.DoubleSide,shin:20}),hd); } return; }
  if(st==='mullet'){ M(shell(HD,HL.stirn,1.07,{vol:(a,t)=>(Math.cos(a)<-0.2&&t<0.2?0.01:0)+0.004*Math.sin(a*6)}),hm,hd); const g=new THREE.CylinderGeometry(R*0.85,R*0.95,R*0.9,16,2,true,PI*0.7,PI*0.6); g.translate(0,HD.y-R*0.95,-R*0.12); M(g,mat({map:ctex(hairCanvas(col)),side:THREE.DoubleSide,shin:20}),hd); const R2=rnd(31); const L=[]; for(let i=0;i<10;i++) L.push([(R2()-0.5)*1.6,0.55+R2()*0.4,R*0.3,R*0.2,1.2,(R2()-0.5)*0.4]); spikes(hd,HD,L,[col,shadeHex(col,0.08),shadeHex(col,0.15)],vc); return; }
  if(st==='badekappe'){ const cm=mat({color:h.col||'#ff7fb0',shin:70,spec:'#666'}); M(shell(HD,HL.kappe,1.09,{tall:1.02}),cm,hd); const fl=mat({color:'#fff2a0'}); for(let i=0;i<6;i++){ const a=(i/6-0.5)*TAU*0.9, t=0.4+0.4*(i%2); const s=Math.sqrt(1-(t/1.08)**2); const g=new THREE.SphereGeometry(R*0.16,8,6); g.scale(1,1,0.4); const p=new THREE.Vector3(Math.sin(a)*R*s*1.1,HD.y+t*R*1.08,Math.cos(a)*R*s*1.14); const me=M(g,fl,hd,p.x,p.y,p.z); me.lookAt(p.clone().multiplyScalar(2)); } return; }
  if(st==='kopftuch'){ const cm=mat({map:ctex(dotCanvas(h.col||'#2aa3a3','#ffffff')),shin:20}); M(shell(HD,HL.kappe,1.09),cm,hd); const k=new THREE.SphereGeometry(R*0.25,10,8); k.translate(0,HD.y+R*0.1,-R*1.1); M(k,cm,hd); for(const s of [-1,1]){ const e=new THREE.ConeGeometry(R*0.16,R*0.6,6); e.rotateX(-PI*0.65); e.rotateZ(s*0.4); e.translate(s*R*0.18,HD.y-R*0.15,-R*1.25); M(e,cm,hd); } M(shell(HD,(a)=>HL.stirn(a)-0.15,1.04),hm,hd); return; }
  if(st==='basecap'){ const cm=mat({color:h.col||'#c8282a',shin:18}); M(shell(HD,HL.kurz,1.03),mat({map:ctex(hairCanvas(h.col2||'#3a2a1a')),shin:20}),hd); M(shell(HD,(a)=>0.32,1.1,{tall:1.02}),cm,hd); const bill=new THREE.CylinderGeometry(R*0.78,R*0.78,0.007,18,1,false,-PI/2,PI); bill.scale(1,1,1.05); bill.rotateX(0.18); bill.translate(0,HD.y+R*0.42,R*0.62); M(bill,cm,hd); return; }
  if(st==='fedora'||st==='stroh'){ const cm=st==='stroh'?mat({map:ctex(strawCanvas()),shin:10}):mat({color:h.col||'#6a4a30',shin:14}); M(shell(HD,HL.kurz,1.03),mat({map:ctex(hairCanvas(h.col2||'#2a1a10')),shin:20}),hd);
    const crown=new THREE.CylinderGeometry(R*0.88,R*1.06,R*0.85,22,2,false); crown.translate(0,HD.y+R*0.88,0); M(crown,cm,hd); const brim=new THREE.CylinderGeometry(R*(st==='stroh'?1.95:1.65),R*(st==='stroh'?1.95:1.65),0.008,28); brim.translate(0,HD.y+R*0.48,0.004); M(brim,cm,hd);
    const band=new THREE.CylinderGeometry(R*1.065,R*1.07,R*0.22,22,1,true); band.translate(0,HD.y+R*0.6,0); M(band,mat({color:h.band||(st==='stroh'?'#6a2aa0':'#2a1a14')}),hd); return; }
}
function dotCanvas(col,dot){ const cv=cnv(64,64), x=cv.getContext('2d'); base(x,64,64,col,{amp:10}); x.fillStyle=dot; for(let i=0;i<8;i++) for(let j=0;j<8;j++) if((i+j)%2===0){ x.beginPath(); x.arc(i*8+4,j*8+4,1.6,0,TAU); x.fill(); } return cv; }
function strawCanvas(){ const cv=cnv(64,64), x=cv.getContext('2d'); base(x,64,64,'#e2c070',{amp:22}); x.strokeStyle='rgba(140,100,40,0.5)'; for(let i=0;i<64;i+=4){ x.beginPath(); x.moveTo(0,i); x.lineTo(64,i+2); x.stroke(); } return cv; }
function extras(spec,o){ const E=spec.extras||[]; const {hd,HD,ch,oy,pel,c,B,W,chestW,dep}=o; const R=HD.R;
  if(E.includes('hoerner')||E.includes('hoernerKlein')){ const big=E.includes('hoerner'); const hm=mat({color:spec.hornCol||(big?'#5a1010':'#e8dcc0'),shin:50,spec:'#555'}); for(const s of [-1,1]){ const pts=[]; const L=big?1.0:0.6; for(let i=0;i<=8;i++){ const t=i/8; pts.push([s*R*(0.45+t*0.35*L),HD.y+R*(0.72+t*0.7*L),R*(0.25-t*t*0.4*L)]); } M(sweep(pts,(t)=>R*(big?0.2:0.14)*(1-t*0.92),8),hm,hd); } }
  if(E.includes('sonnenbrille')){ const gm=mat({color:'#111216',shin:90,spec:'#9ab',rim:0.5}); for(const s of [-1,1]){ const g=new THREE.SphereGeometry(R*0.3,12,8); g.scale(1.1,0.62,0.3); g.translate(s*R*0.38,HD.y+R*0.1,R*1.0); M(g,gm,hd); } const br=new THREE.BoxGeometry(R*0.4,R*0.05,R*0.05); br.translate(0,HD.y+R*0.16,R*1.06); M(br,gm,hd); for(const s of [-1,1]){ const t=new THREE.BoxGeometry(R*0.04,R*0.05,R*1.0); t.translate(s*R*0.9,HD.y+R*0.15,R*0.45); M(t,gm,hd); } }
  if(E.includes('brilleStirn')){ const gm=mat({color:'#2a4a8a',shin:90,spec:'#9ab'}); for(const s of [-1,1]){ const g=new THREE.SphereGeometry(R*0.28,12,8); g.scale(1.1,0.6,0.3); g.translate(s*R*0.36,HD.y+R*0.72,R*0.82); g.rotateX(-0.3); M(g,gm,hd); } }
  if(E.includes('ohrringe')){ const gm=mat({color:'#f2c230',shin:90,spec:'#fff'}); for(const s of [-1,1]){ const g=new THREE.TorusGeometry(R*0.16,R*0.035,6,14); g.rotateY(PI/2); g.translate(s*R*1.0,HD.y-R*0.45,0); M(g,gm,hd); } }
  if(E.includes('ohrstoepsel')){ const g=new THREE.SphereGeometry(R*0.1,8,6); g.translate(-R*1.02,HD.y-R*0.1,0.004); M(g,mat({color:'#111'}),hd); }
  if(E.includes('schwimmfluegel')){ /* an Oberarmen, siehe props */ }
  if(E.includes('kamera')){ const g=new THREE.BoxGeometry(0.05,0.035,0.025); g.translate(0,Y.chest-0.03-oy,chestW*dep+0.02); M(g,mat({color:'#222',shin:60}),ch); const l=new THREE.CylinderGeometry(0.012,0.012,0.02,12); l.rotateX(PI/2); l.translate(0,Y.chest-0.03-oy,chestW*dep+0.038); M(l,mat({color:'#556',shin:90}),ch); }
  if(E.includes('pfeife')){ const g=new THREE.CylinderGeometry(0.006,0.008,0.025,8); g.rotateZ(PI/2); g.translate(0.01,Y.chest+0.01-oy,chestW*dep+0.01); M(g,mat({color:'#f2c230',shin:90}),ch); }
  if(E.includes('perlen')){ const pm=mat({color:'#f6f0e0',shin:90,spec:'#fff'}); for(let i=0;i<14;i++){ const a=(i/13-0.5)*2.2; const g=new THREE.SphereGeometry(0.008,8,6); g.translate(Math.sin(a)*B.neck*1.7,Y.neck-0.035-oy-Math.cos(a)*0.012+0.012,Math.cos(a)*B.neck*1.6); M(g,pm,ch); } }
  if(spec.top&&['robe','trench','dress'].includes(spec.top.type)&&!spec.fkk){ const len=spec.top.type==='trench'?0.25:spec.top.type==='dress'?0.24:0.22; const tm=mat({map:ctex(robeCanvas(spec.top)),side:THREE.DoubleSide,shin:10}); const hipW=B.hip*W;
    const sk=prof(c-len,Y.waist+0.005-(c+0.03)+(c+0.03),8,(t)=>{ const rx=lerp(hipW*1.55,hipW*1.06,sstep(0,1,t)); return {rx,rz:rx*dep*1.05,rzb:rx*dep*1.12}; }); sk.forEach(r=>r.y-=c+0.03); const g=loft(sk,24,{capT:false,capB:false});
    if(spec.top.type!=='dress'){ const p=g.attributes.position; for(let i=0;i<p.count;i++){ const x=p.getX(i), z=p.getZ(i); const a=Math.atan2(x,z); if(Math.abs(a)<0.18){ p.setX(i,x+Math.sign(a||1)*0.012*(1-(p.getY(i)+(c+0.03)-(c-len))/len)); } } g.computeVertexNormals(); }
    M(g,tm,pel); }
}
function robeCanvas(top){ const cv=cnv(128,64), x=cv.getContext('2d'); fabric(x,0,0,128,64,top.col,{seed:81}); if(top.pattern) pattern(x,0,0,128,64,top.pattern,top.psc||0.5); if(top.apron){ x.fillStyle=top.apron; x.fillRect(64-14,0,28,60); } x.fillStyle=shadeHex(top.col,-0.12); x.fillRect(0,58,128,6); return cv; }
function props(spec,Jn,B){ const P=spec.props||[]; const hand=(s)=>Jn['hand'+s];
  if(P.includes('cocktail')){ const g=new THREE.CylinderGeometry(0.018,0.004,0.035,10); g.translate(0,-0.06,0.03); M(g,mat({color:'#ff8ad8',transparent:true,opacity:0.85,shin:90}),hand('R')); const s=new THREE.CylinderGeometry(0.002,0.002,0.05,4); s.translate(0.008,-0.04,0.03); M(s,mat({color:'#ffd23f'}),hand('R')); }
  if(P.includes('fernglas')){ for(const s of [-1,1]){ const g=new THREE.CylinderGeometry(0.012,0.014,0.04,10); g.rotateX(PI/2); g.translate(s*0.014,-0.05,0.03); M(g,mat({color:'#1a1a1e',shin:60}),hand('L')); } }
  if(P.includes('mopp')){ const st=new THREE.CylinderGeometry(0.005,0.005,0.42,6); st.translate(0,-0.1,0.02); const m=M(st,mat({color:'#c89a5a'}),hand('R')); const h=new THREE.CylinderGeometry(0.035,0.02,0.04,10); h.translate(0,-0.32,0.02); M(h,mat({color:'#f2f0e0'}),hand('R')); Jn.mop=m; }
  if(P.includes('schluessel')){ const g=new THREE.BoxGeometry(0.008,0.07,0.014); g.translate(0,-0.07,0.012); M(g,mat({color:'#c0c8d0',shin:90,spec:'#aaa'}),hand('R')); }
  if(P.includes('schwimmfluegel')){ for(const s of ['L','R']){ const g=new THREE.TorusGeometry(B.arm*1.25,B.arm*0.55,8,14); g.rotateX(PI/2); g.translate(0,-0.06,0); M(g,mat({color:'#ff7a1a',shin:50,spec:'#666'}),Jn['sh'+s]); } }
}
// ---------- Posen ----------
const D={}; export function rest(root){ const J=root.userData.J; for(const k in J){ const j=J[k]; if(j&&j.rotation){ j.rotation.set(0,0,0); } } if(J.pelvis) J.pelvis.position.y=root.userData.c+0.03; root.userData.fig=root.children[0]; root.children[0].position.set(0,0,0); root.children[0].rotation.set(0,0,0); if(J.shL){ J.shL.rotation.z=0.09; J.shR.rotation.z=-0.09; J.elL.rotation.x=-0.12; J.elR.rotation.x=-0.12; } }
// Name → (root, t[0..1], Variante)
export function pose(root,name,t=0,v=0){ rest(root); const U=root.userData, J=U.J, f=root.children[0]; const S=Math.sin, Cc=Math.cos; const ph=t*TAU; const leg=(s,hip,knee,ft=0)=>{ const sd=s>0?'L':'R'; if(J['hp'+sd]){ J['hp'+sd].rotation.x=hip; J['kn'+sd].rotation.x=knee; J['ft'+sd].rotation.x=ft; } };
  const arm=(sd,x,z,el,y=0)=>{ if(!J['sh'+sd]) return; J['sh'+sd].rotation.set(x,y,z); J['el'+sd].rotation.x=el; };
  const tent=(p)=>{ if(J.tent) tentGeom(J,U.c,p); };
  if(name==='walk'){ const s=S(ph), c=Cc(ph); leg(1,-0.48*s,0.08+0.85*Math.max(0,c)*Math.max(0,-s+0.3)+0.12,0.25*s); leg(-1,0.48*s,0.08+0.85*Math.max(0,-c)*Math.max(0,s+0.3)+0.12,-0.25*s); arm('L',0.42*s,0.1,-0.25-0.2*Math.max(0,-s)); arm('R',-0.42*s,-0.1,-0.25-0.2*Math.max(0,s)); J.pelvis.position.y+=0.012*Math.abs(c)-0.006; J.pelvis.rotation.y=-0.08*s; J.chest.rotation.y=0.14*s; J.chest.rotation.x=0.05; J.head.rotation.y=-0.06*s; tent(ph*2); if(J.tail) J.tail.rotation.y=0.3*s; return; }
  if(name==='stand'){ J.chest.rotation.x=-0.01+0.015*S(ph); J.head.rotation.y=0.12*S(ph+1); J.head.rotation.x=0.03*S(ph*2); arm('L',0.04,0.1+0.02*S(ph),-0.15); arm('R',-0.02,-0.1-0.02*S(ph),-0.18); leg(1,-0.04,0.06); leg(-1,0.06,0.04); J.pelvis.rotation.z=0.03; tent(ph); return; }
  if(name==='wave'){ arm('R',-0.25,-1.5,0); J.elR.rotation.z=-(1.25+0.4*S(ph)); arm('L',0.05,0.12,-0.2); J.head.rotation.z=0.08; J.chest.rotation.z=0.05; tent(ph); return; }
  if(name==='talk'){ arm('R',-0.55-0.15*S(ph),-0.35,-1.3+0.25*S(ph*2)); arm('L',-0.2*(0.5+0.5*S(ph+2)),0.3,-0.9-0.3*S(ph+2)); J.head.rotation.x=0.08*S(ph*2); J.head.rotation.y=0.15*S(ph); J.chest.rotation.y=0.08*S(ph); tent(ph); return; }
  if(name==='eat'){ arm('R',-1.05,-0.25,-2.15+0.2*S(ph)); arm('L',-0.35,0.15,-1.2); J.head.rotation.x=0.12+0.05*S(ph); tent(ph); return; }
  if(name==='shower'){ arm('L',-0.4,2.4,-1.9+0.25*S(ph)); arm('R',-0.4,-2.4,-1.9-0.25*S(ph)); J.head.rotation.x=-0.25; J.head.rotation.z=0.1*S(ph); J.chest.rotation.x=-0.06; tent(ph); return; }
  if(name==='scared'){ arm('L',-0.9,1.0,-1.9); arm('R',-0.9,-1.0,-1.9); J.chest.rotation.x=-0.18; J.head.rotation.x=-0.12; leg(1,-0.25,0.4,-0.1); leg(-1,-0.1,0.3,-0.1); J.pelvis.position.y-=0.02; tent(ph*3); return; }
  if(name==='igitt'){ arm('R',-1.3,-0.5,-0.4); arm('L',0.2,0.25,-0.8); J.chest.rotation.x=-0.16; J.chest.rotation.y=0.3; J.head.rotation.y=0.6; J.head.rotation.x=-0.1; leg(1,0.1,0.1); leg(-1,-0.15,0.2); tent(ph); return; }
  if(name==='cheer'){ arm('L',-0.2,2.7-0.2*S(ph),-0.3); arm('R',-0.2,-2.7+0.2*S(ph),-0.3); J.pelvis.position.y+=0.02*Math.abs(S(ph)); J.head.rotation.x=-0.15; tent(ph); return; }
  if(name==='swim'){ // Brustschwimmen/Wassertreten, Wasserlinie bei Schulterhöhe
    J.pelvis.rotation.x=0.5; J.chest.rotation.x=-0.35; J.head.rotation.x=-0.25; const s=S(ph); arm('L',-1.3+0.2*s,0.4+0.6*(0.5+0.5*s),-0.6); arm('R',-1.3+0.2*s,-0.4-0.6*(0.5+0.5*s),-0.6); leg(1,-0.6+0.4*s,0.9-0.5*s); leg(-1,-0.6-0.4*s,0.9+0.5*s); f.position.y=-0.62; tent(ph*2); return; }
  if(name==='planschen'){ J.pelvis.rotation.x=0.2; J.chest.rotation.x=-0.1; const s=S(ph*2); arm('L',-1.2-0.5*s,0.9,-0.3); arm('R',-1.2+0.5*s,-0.9,-0.3); J.head.rotation.x=-0.2; f.position.y=-0.58; tent(ph); return; }
  if(name==='tub'){ leg(1,-1.45,1.4); leg(-1,-1.45,1.4); arm('L',-0.25,1.0,-0.35); arm('R',-0.25,-1.0,-0.35); J.chest.rotation.x=-0.2; J.head.rotation.x=-0.1+0.05*S(ph); f.position.y=-0.52; tent(ph); return; }
  if(name==='sit'){ leg(1,-1.5,1.5,0.05); leg(-1,-1.5,1.45,0.05); arm('L',-0.55,0.15,-0.9); arm('R',-0.55,-0.15,-0.9); J.chest.rotation.x=0.05+0.02*S(ph); J.head.rotation.y=0.2*S(ph); J.pelvis.position.y-=U.c-0.31; tent(ph); return; }
  if(name==='bomb'){ leg(1,-2.2,2.5); leg(-1,-2.2,2.5); arm('L',-1.25,0.25,-1.6); arm('R',-1.25,-0.25,-1.6); J.chest.rotation.x=0.45; J.head.rotation.x=0.2; f.position.y=0.25; return; }
  if(name==='peek'){ arm('L',-1.55,0.55,-2.0); arm('R',-1.55,-0.55,-2.0); J.chest.rotation.x=0.18; J.head.rotation.x=0.02; leg(1,-0.35,0.55,-0.1); leg(-1,-0.1,0.45,-0.2); J.pelvis.position.y-=0.035; J.pelvis.rotation.y=0.2*S(ph); return; }
  if(name==='mop'){ const s=S(ph); arm('R',-0.65+0.2*s,-0.25,-0.5); arm('L',-0.9+0.2*s,0.35,-0.8); J.chest.rotation.x=0.25; J.chest.rotation.y=0.25*s; leg(1,-0.2,0.25); leg(-1,0.15,0.15); return; }
  if(name==='repair'){ leg(1,-1.6,2.2,0.3); leg(-1,-0.3,1.9,1.0); J.pelvis.position.y-=0.19; J.chest.rotation.x=0.4; arm('R',-1.6+0.55*Math.abs(S(ph)),-0.2,-0.6); arm('L',-1.0,0.2,-0.6); J.head.rotation.x=0.2; return; }
  if(name==='whistle'){ arm('R',-1.05,-0.3,-2.2); arm('L',-1.5,0.8,0.0); J.head.rotation.x=-0.05; J.chest.rotation.x=-0.05; return; }
  if(name==='guard'){ arm('L',-0.7,0.25,-1.9); arm('R',-0.7,-0.25,-1.9); J.chest.rotation.x=-0.04; J.head.rotation.y=0.35*S(ph); leg(1,0,0); leg(-1,0,0); J['hpL']&&(J.hpL.rotation.z=0.1,J.hpR.rotation.z=-0.1); return; }
  if(name==='push'){ arm('R',-1.5,-0.1,-0.1); arm('L',-1.2,0.2,-0.8); J.chest.rotation.x=0.15; J.chest.rotation.y=-0.25; leg(1,-0.5,0.3); leg(-1,0.3,0.2); return; }
  if(name==='lie'){ // auf dem Rücken: Oberkörper an Lehne (35°), ein Knie hoch, Arm hinterm Kopf
    const a=v%2; f.rotation.x=-PI/2; J.chest.rotation.x=0.58; J.head.rotation.x=0.18+0.04*S(ph); J.head.rotation.y=a?0.35:-0.35;
    if(a){ arm('L',-3.0,0.55,-2.2); arm('R',0.2,-0.25,-0.3); leg(1,-0.15,0.1); leg(-1,-0.75,1.35); } else { arm('R',-3.0,-0.55,-2.2); arm('L',0.2,0.25,-0.3); leg(-1,-0.15,0.1); leg(1,-0.75,1.35); }
    J.pelvis.rotation.x=0.0; tent(ph); return; }
}
