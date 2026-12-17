// Aquadrom 2.0 – Welt-Deko: dichtes Diorama pro Welt (instanziert), Bodendetails, Bahnen/Startblöcke, Sockel-Schnitt
import * as THREE from '../lib/three.module.js';
import { mergeGeometries } from '../lib/BufferGeometryUtils.js';
import * as TX from './tex20.js';
import { M, texM, box, T, waterMaterial } from './world20.js';

const GEO={};
function palmGeo(){ const pts=[]; for(let i=0;i<=8;i++){ const u=i/8; pts.push(new THREE.Vector3(Math.sin(u*1.2)*0.6,u*3.6,0)); }
  GEO.palmT=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),8,0.13,6); const top=pts[8]; const parts=[];
  for(let k=0;k<9;k++){ const a=k/9*Math.PI*2; const g=new THREE.PlaneGeometry(0.5,2.1,1,3); const p=g.attributes.position; for(let i=0;i<p.count;i++){ const y=p.getY(i); p.setZ(i,-Math.pow(y/2.1+0.5,2)*0.85); p.setX(i,p.getX(i)*(1-Math.abs(y/2.1)*0.9)); } g.computeVertexNormals(); const o=new THREE.Object3D(); o.position.copy(top); o.rotation.set(-0.95-(k%2)*0.25,a,0,'YXZ'); o.translateY(0.95); o.updateMatrix(); g.applyMatrix4(o.matrix); parts.push(g); }
  for(let k=0;k<3;k++){ const s=new THREE.IcosahedronGeometry(0.11,0).toNonIndexed(); s.translate(top.x+Math.cos(k*2.1)*0.15,top.y-0.15,Math.sin(k*2.1)*0.15); parts.push(s); }
  GEO.palmL=mergeGeometries(parts.map(g=>g.index?g.toNonIndexed():g)); }
function palmGeo2(){ const pts=[]; for(let i=0;i<=8;i++){ const u=i/8; pts.push(new THREE.Vector3(Math.sin(u*0.5)*0.25,u*4.3,Math.sin(u*2.2)*0.12)); }
  GEO.palmT2=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),8,0.11,6); const top=pts[8]; const parts=[];
  for(let k=0;k<12;k++){ const a=k/12*Math.PI*2+(k%3)*0.2; const L=1.5+(k%4)*0.25; const g=new THREE.PlaneGeometry(0.42,L,1,4); const p=g.attributes.position; for(let i=0;i<p.count;i++){ const y=p.getY(i); const u=y/L+0.5; p.setZ(i,-Math.pow(u,1.6)*1.25); p.setX(i,p.getX(i)*(1-Math.abs(y/L)*0.85)); } g.computeVertexNormals(); const o=new THREE.Object3D(); o.position.copy(top); o.rotation.set(-0.55-(k%2)*0.35,a,0,'YXZ'); o.translateY(L*0.45); o.updateMatrix(); g.applyMatrix4(o.matrix); parts.push(g); }
  GEO.palmL2=mergeGeometries(parts.map(g=>g.index?g.toNonIndexed():g)); }
function geo(k){ if(GEO[k]) return GEO[k]; let g;
  if(k==='box') g=new THREE.BoxGeometry(1,1,1);
  else if(k==='cyl') g=new THREE.CylinderGeometry(1,1,1,10);
  else if(k==='cyl6') g=new THREE.CylinderGeometry(1,1,1,6);
  else if(k==='sph') g=new THREE.IcosahedronGeometry(1,1);
  else if(k==='sph0') g=new THREE.IcosahedronGeometry(1,0);
  else if(k==='hemi') g=new THREE.SphereGeometry(1,12,6,0,Math.PI*2,0,Math.PI/2);
  else if(k==='cone') g=new THREE.ConeGeometry(1,1,12);
  else if(k==='tuft'||k==='tuft2'){ // Grasbüschel aus gebogenen Halmen statt Kegel
    const parts=[]; const nb=k==='tuft'?7:5; for(let b=0;b<nb;b++){ const a=b/nb*Math.PI*2+(b%2)*0.4, lean=0.35+((b*37)%10)/10*0.9, hgt=0.7+((b*53)%10)/10*0.5, w=0.32; const ca=Math.cos(a), sa=Math.sin(a);
      const v=[]; const seg=3; for(let i=0;i<seg;i++){ const u0=i/seg, u1=(i+1)/seg; const wf0=w*(1-u0), wf1=w*(1-u1); const off0=lean*u0*u0*1.4, off1=lean*u1*u1*1.4; const y0=-0.5+u0*hgt, y1=-0.5+u1*hgt; const px=-sa, pz=ca;
        const A=[ca*off0+px*wf0,y0,sa*off0+pz*wf0], B=[ca*off0-px*wf0,y0,sa*off0-pz*wf0], C=[ca*off1-px*wf1,y1,sa*off1-pz*wf1], Dd=[ca*off1+px*wf1,y1,sa*off1+pz*wf1]; v.push(...A,...B,...C,...A,...C,...Dd); }
      const bg=new THREE.BufferGeometry(); bg.setAttribute('position',new THREE.Float32BufferAttribute(v,3)); bg.computeVertexNormals(); parts.push(bg); }
    g=mergeGeometries(parts); }
  else if(k==='octa') g=new THREE.OctahedronGeometry(1,0);
  else if(k==='rock') g=new THREE.DodecahedronGeometry(1,0);
  else if(k==='flat'){ g=new THREE.PlaneGeometry(1,1); g.rotateX(-Math.PI/2); }
  else if(k==='disk'){ g=new THREE.CircleGeometry(1,16); g.rotateX(-Math.PI/2); }
  else if(k==='ring'){ g=new THREE.RingGeometry(0.74,1,24); g.rotateX(-Math.PI/2); }
  else if(k==='torus'){ g=new THREE.TorusGeometry(1,0.28,6,20); g.rotateX(Math.PI/2); }
  else if(k==='star'){ const s=new THREE.Shape(); for(let i=0;i<10;i++){ const a=i/10*Math.PI*2, r=i%2?0.42:1; const x=Math.sin(a)*r, y=Math.cos(a)*r; if(i) s.lineTo(x,y); else s.moveTo(x,y); } g=new THREE.ExtrudeGeometry(s,{depth:0.25,bevelEnabled:false}); g.rotateX(-Math.PI/2); }
  else if(k==='palmT'||k==='palmL'){ palmGeo(); return GEO[k]; }
  else if(k==='palmT2'||k==='palmL2'){ palmGeo2(); return GEO[k]; }
  else if(k==='fir'){ const ps=[]; for(let i=0;i<4;i++){ const c=new THREE.ConeGeometry(1-i*0.2,0.9,8).toNonIndexed(); c.translate(0,0.45+i*0.55,0); ps.push(c); } g=mergeGeometries(ps); }
  else if(k==='fern'){ const ps=[]; for(let i=0;i<7;i++){ const q=new THREE.PlaneGeometry(0.22,1,1,3); const p=q.attributes.position; for(let j=0;j<p.count;j++){ const y=p.getY(j)+0.5; p.setZ(j,-y*y*0.5); p.setX(j,p.getX(j)*(1-y*0.7)); } q.translate(0,0.5,0); q.rotateX(-0.5); q.rotateY(i/7*Math.PI*2); ps.push(q.toNonIndexed()); } g=mergeGeometries(ps); g.computeVertexNormals(); }
  GEO[k]=g; return g; }
// Instanz-Sammler: alles Gleiche (Geometrie+Material) wird ein InstancedMesh
class IB{ constructor(){ this.g=new Map(); }
  add(gk,mat,x,y,z,sx,sy,sz,ry=0,rx=0,rz=0,tile=null){ const k=gk+'|'+mat.uuid; let e=this.g.get(k); if(!e){ e={gk,mat,list:[]}; this.g.set(k,e); } e.list.push([x,y,z,sx,sy===undefined?sx:sy,sz===undefined?sx:sz,ry,rx,rz,tile]); }
  build(grp,o={}){ const d=new THREE.Object3D(); let n=0; for(const e of this.g.values()){ const m=new THREE.InstancedMesh(geo(e.gk),e.mat,e.list.length); const tl=[]; e.list.forEach((a,i)=>{ d.position.set(a[0],a[1],a[2]); d.rotation.set(a[7],a[6],a[8],'YXZ'); d.scale.set(a[3],a[4],a[5]); d.updateMatrix(); m.setMatrixAt(i,d.matrix); if(a[9]) tl.push([i,a[9][0],a[9][1],d.matrix.clone()]); }); m.castShadow=o.cast!==false; m.receiveShadow=true; if(tl.length) m.userData.decal=tl; m.instanceMatrix.needsUpdate=true; m.computeBoundingSphere(); m.userData.deco=1; grp.add(m); n+=e.list.length; } return n; } }
// Boden-Deko unter Gebäuden ausblenden (billig: nur Matrizen)
const ZM=new THREE.Matrix4().makeScale(0,0,0);
export const START_EMPTY=true; // 2.1: keine vorplatzierten Spinde/Duschen/Bänke/Bodenkram im Bad
export function maskDeco(grp,W){ const occ=new Set(); for(const b of W.b){ for(let y=b.y;y<b.y+b.h;y++) for(let x=b.x;x<b.x+b.w;x++) occ.add(x+','+y); }
  grp.traverse(o=>{ const L=o.userData&&o.userData.decal; if(!L) return; for(const [i,tx,ty,mx] of L) o.setMatrixAt(i,occ.has(tx+','+ty)?ZM:mx); o.instanceMatrix.needsUpdate=true; }); }
function hash(s){ let h=7; for(const ch of s) h=(h*31+ch.charCodeAt(0))%2147483647; return h||7; }
function mplane(w,d,mat,x,y,z,grp,s=1){ const g=new THREE.PlaneGeometry(w,d); const uv=g.attributes.uv; for(let i=0;i<uv.count;i++) uv.setXY(i,uv.getX(i)*w/s,uv.getY(i)*d/s); g.rotateX(-Math.PI/2); const m=new THREE.Mesh(g,mat); m.position.set(x,y,z); m.receiveShadow=true; grp.add(m); return m; }
// Kachel-Box mit Meter-UVs (Material mit repeat 1/Kachelgröße)
function tbox(w,h,d,mat,x,y,z,grp){ const g=new THREE.BoxGeometry(w,h,d); const uv=g.attributes.uv; const dm=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]]; for(let f=0;f<6;f++) for(let v=0;v<4;v++){ const i=f*4+v; uv.setXY(i,uv.getX(i)*dm[f][0],uv.getY(i)*dm[f][1]); } const m=new THREE.Mesh(g,mat); m.position.set(x,y,z); m.castShadow=m.receiveShadow=true; grp.add(m); return m; }
function archGeo(w,h,ow,oh,d){ const r=ow/2, s=new THREE.Shape(); s.moveTo(-w/2,0); s.lineTo(-r,0); s.lineTo(-r,oh-r); s.absarc(0,oh-r,r,Math.PI,0,true); s.lineTo(r,0); s.lineTo(w/2,0); s.lineTo(w/2,h); s.lineTo(-w/2,h); s.lineTo(-w/2,0); const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:14}); g.translate(0,0,-d/2); return g; }
// Statische Meshes einer Gruppe nach Material zusammenführen (weniger Draw-Calls)
function mergeInto(src,grp){ src.updateMatrixWorld(true); const by=new Map(); src.traverse(o=>{ if(!o.isMesh||o.isInstancedMesh) return; let g=o.geometry.clone().applyMatrix4(o.matrixWorld); if(g.index) g=g.toNonIndexed(); for(const k of Object.keys(g.attributes)) if(!['position','normal','uv'].includes(k)) g.deleteAttribute(k); const k=o.material.uuid; if(!by.has(k)) by.set(k,{mat:o.material,list:[]}); by.get(k).list.push(g); });
  for(const {mat,list} of by.values()){ const m=new THREE.Mesh(mergeGeometries(list),mat); m.castShadow=m.receiveShadow=true; grp.add(m); } }

// ---------- Sockel-Schnitt (Erde / Beton) ----------
export function sockelTex(wd,th){ return TX.canvasTex2('sockel2'+wd.id,512,256,(x,w,h)=>{ let sd=hash(wd.id); const R=()=>{ sd=(sd*16807)%2147483647; return sd/2147483647; };
  const indoor=wd.id==='hallenbad'||wd.id==='liminal';
  if(indoor){ const base=th.base; x.fillStyle=TX.shade(base,-0.04); x.fillRect(0,0,w,h);
    for(let i=0;i<6000;i++){ x.fillStyle=(R()<0.5?'rgba(0,0,0,':'rgba(255,255,255,')+(R()*0.09)+')'; x.fillRect(R()*w,R()*h,2,2); }
    for(let k=0;k<4;k++){ x.fillStyle='rgba(0,0,0,0.13)'; x.fillRect(k*w/4,0,2,h); x.fillStyle='rgba(255,255,255,0.1)'; x.fillRect(k*w/4+2,0,1,h); } x.fillStyle='rgba(0,0,0,0.1)'; x.fillRect(0,h*0.56,w,2);
    for(let k=0;k<4;k++) for(const yy of [0.34,0.8]){ x.fillStyle='rgba(40,40,40,0.45)'; x.beginPath(); x.arc(k*w/4+w/8,yy*h,3.2,0,7); x.fill(); x.fillStyle='rgba(255,255,255,0.25)'; x.beginPath(); x.arc(k*w/4+w/8+1,yy*h+1,1.4,0,7); x.fill(); }
    for(let k=0;k<14;k++){ const sx=R()*w, g=x.createLinearGradient(0,h*0.1,0,h); g.addColorStop(0,'rgba(90,70,40,0.22)'); g.addColorStop(1,'rgba(90,70,40,0)'); x.fillStyle=g; x.fillRect(sx,h*0.12,3+R()*9,h*(0.3+R()*0.6)); }
    x.strokeStyle='rgba(0,0,0,0.32)'; x.lineWidth=1.2; for(let k=0;k<6;k++){ let px=R()*w, py=h*0.15+R()*h*0.3; x.beginPath(); x.moveTo(px,py); for(let s=0;s<6;s++){ px+=(R()-0.5)*22; py+=8+R()*14; x.lineTo(px,py); } x.stroke(); }
    // Fliesen-Abschluss oben
    const tc=TX.shade(th.cap||base,0.05); for(let i=0;i<16;i++){ x.fillStyle=TX.shade(tc,(R()-0.5)*0.06); x.fillRect(i*w/16+1,0,w/16-2,h*0.1); } x.fillStyle='rgba(0,0,0,0.3)'; x.fillRect(0,h*0.1,w,3);
  } else { const id=wd.id; const top=id==='freibad'?'#5f9c3a':id==='alien'?'#9a78bc':'#ead39e'; const soil=id==='alien'?'#4c3068':id==='freibad'?'#6b4a2e':'#cfac6e'; const clay=id==='alien'?'#3a2456':id==='freibad'?'#8c6a46':'#b48c5a'; const rock=id==='alien'?'#26183e':'#6f6a62';
    const band=(y0,col,amp=5)=>{ x.fillStyle=col; x.beginPath(); x.moveTo(0,h); for(let xx=0;xx<=w;xx+=6) x.lineTo(xx,y0*h+Math.sin(xx*0.031+y0*17)*amp+Math.sin(xx*0.11)*amp*0.4+R()*1.5); x.lineTo(w,h); x.closePath(); x.fill(); };
    x.fillStyle=top; x.fillRect(0,0,w,h); band(0.1,soil,3); band(0.44,clay,6); band(0.76,rock,7);
    for(let i=0;i<5000;i++){ x.fillStyle=(R()<0.5?'rgba(0,0,0,':'rgba(255,255,255,')+(R()*0.1)+')'; x.fillRect(R()*w,h*0.1+R()*h*0.9,2,2); }
    for(let i=0;i<220;i++){ const px=R()*w, py=h*(0.3+R()*0.7), r=2+R()*(py>h*0.7?11:6); x.fillStyle=TX.shade(id==='alien'?'#6a5a8a':'#9a948a',(R()-0.5)*0.3); x.beginPath(); x.ellipse(px,py,r,r*(0.6+R()*0.3),R()*3,0,7); x.fill(); x.fillStyle='rgba(255,255,255,0.22)'; x.beginPath(); x.ellipse(px-r*0.3,py-r*0.3,r*0.4,r*0.25,0,0,7); x.fill(); x.fillStyle='rgba(0,0,0,0.25)'; x.beginPath(); x.ellipse(px+r*0.2,py+r*0.45,r*0.8,r*0.2,0,0,7); x.fill(); }
    if(id==='freibad'){ x.strokeStyle='rgba(70,45,25,0.55)'; for(let k=0;k<26;k++){ let px=R()*w, py=h*0.1; x.lineWidth=1+R()*2; x.beginPath(); x.moveTo(px,py); for(let s=0;s<5;s++){ px+=(R()-0.5)*16; py+=6+R()*10; x.lineTo(px,py); } x.stroke(); } }
    if(id==='alien'){ x.strokeStyle='rgba(90,255,230,0.55)'; x.lineWidth=1.5; for(let k=0;k<10;k++){ let px=R()*w, py=h*(0.45+R()*0.4); x.beginPath(); x.moveTo(px,py); for(let s=0;s<6;s++){ px+=8+R()*14; py+=(R()-0.5)*12; x.lineTo(px,py); } x.stroke(); } }
    // Überhang oben (Gras/Sand)
    for(let i=0;i<900;i++){ const px=R()*w, L=3+R()*(id==='freibad'?12:6); x.strokeStyle=TX.shade(top,(R()-0.5)*0.35); x.lineWidth=1+R(); x.beginPath(); x.moveTo(px,h*0.08); x.lineTo(px+(R()-0.5)*4,h*0.08+L); x.stroke(); } }
  const g=x.createLinearGradient(0,0,0,h); g.addColorStop(0,'rgba(255,255,255,0.08)'); g.addColorStop(1,'rgba(0,0,0,0.4)'); x.fillStyle=g; x.fillRect(0,0,w,h); }); }

// ---------- gemeinsame Bausteine ----------
const towelMats=()=>[['tw1','#ff4f6a','#ffffff'],['tw2','#2f86d8','#ffd23f'],['tw3','#3fbf7a','#ffffff'],['tw4','#ff8a2a','#7a3fd0'],['tw5','#ffd23f','#e8403a']].map(([k,a,b])=>M('#ffffff',{map:TX.stripes(k,a,b,6),roughness:0.85}));
function aoStrips(c,nz,wx,X1,Z1){ const t=TX.canvasTex2('aoGrad',4,64,(x,w,h)=>{ const g=x.createLinearGradient(0,0,0,h); g.addColorStop(0,'rgba(0,0,0,0.55)'); g.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle=g; x.fillRect(0,0,w,h); }); const m=new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,color:'#000000'}); m.color.set('#ffffff');
  c.F.add('flat',m,(wx+X1)/2,0.004,nz+0.4,X1-wx,1,0.8); c.F.add('flat',m,wx+0.4,0.004,(nz+Z1)/2,Z1-nz,1,0.8,Math.PI/2); }
function treeAt(c,x,z,s,mats){ const {D,rr}=c; const ty=rr(); if(mats.fir&&ty<0.28){ D.add('cyl',mats.trunk,x,0.35*s,z,0.1*s,0.7*s,0.1*s); D.add('fir',mats.fir[(rr()*2)|0],x,0.5*s,z,0.85*s,1.6*s*(0.9+rr()*0.3),0.85*s,rr()*6.3); return; }
  if(mats.birch&&ty<0.45){ D.add('cyl',mats.birch,x,1.0*s,z,0.07*s,2.0*s,0.07*s,0,(rr()-0.5)*0.15,(rr()-0.5)*0.15); for(let i=0;i<4;i++) D.add('sph',mats.leaf[(i+1)%2],x+(rr()-0.5)*0.7*s,(1.8+rr()*0.9)*s,z+(rr()-0.5)*0.7*s,(0.42+rr()*0.2)*s,(0.5+rr()*0.25)*s,(0.42+rr()*0.2)*s,rr()*3); return; }
  const rot=rr()*6.3, cr=Math.cos(rot), sr=Math.sin(rot); D.add('cyl',mats.trunk,x,0.8*s,z,0.13*s,1.6*s,0.13*s); const bl=[[0,2.2,0,1.05],[0.55,1.9,0.2,0.75],[-0.5,2.0,-0.2,0.8],[0.1,2.75,0.1,0.7],[-0.2,1.85,0.5,0.62]]; bl.forEach(([bx,by,bz,r],i)=>{ const k=0.8+rr()*0.4; D.add('sph',mats.leaf[(i+(rot>3?1:0))%2],x+(bx*cr-bz*sr)*s,by*s*(0.92+rr()*0.16),z+(bx*sr+bz*cr)*s,r*s*k,r*s*0.92*k,r*s*k,rr()*3); }); }
function bench(c,x,z,alongX,L,wood,leg){ const {D}=c; for(let k=0;k<3;k++){ const off=(k-1)*0.12; if(alongX) D.add('box',wood,x,0.45,z+off,L,0.045,0.1); else D.add('box',wood,x+off,0.45,z,0.1,0.045,L); } if(alongX) D.add('box',wood,x,0.68,z-0.2,L,0.09,0.035); else D.add('box',wood,x-0.2,0.68,z,0.035,0.09,L); for(const s of [-0.4,0.4]){ if(alongX) D.add('box',leg,x+s*L,0.3,z-0.05,0.05,0.6,0.38); else D.add('box',leg,x-0.05,0.3,z+s*L,0.38,0.6,0.05); } }
function plant(c,x,z,s,mats){ const {D,rr}=c; D.add('cyl',mats.pot,x,0.22*s,z,0.21*s,0.44*s,0.21*s); D.add('disk',mats.soil,x,0.445*s,z,0.19*s,1,0.19*s); for(let k=0;k<7;k++){ const a=k*0.9+rr(), r=0.11*s; D.add('sph',mats.lv[k%3],x+Math.cos(a)*r,(0.62+rr()*0.4)*s,z+Math.sin(a)*r,0.19*s,0.3*s,0.19*s); } D.add('sph',mats.lv[1],x,1.08*s,z,0.16*s,0.3*s,0.16*s); }
function eachFree(c,fn){ const [lx0,ly0,lx1,ly1]=c.land; const P=c.PC; for(let ty=ly0;ty<ly1;ty++) for(let tx=lx0;tx<lx1;tx++){ const i=tx*4+2, j=ty*4+2; if(i<P.gw&&j<P.gh&&P.cells[j*P.gw+i]) continue; fn(tx,ty); } }

// ---------- Sportbecken: Bahnenleinen, Startblöcke, Bodenlinien ----------
function lanes(c){ const {W,D,F,PC:P}=c; const cw=T/4; const red=M('#e8403a',{roughness:0.45}), wht=M('#f6f6f2',{roughness:0.45}), blu=M('#2f6fc0',{roughness:0.45}), yel=M('#ffd23f',{roughness:0.45}), blk=M('#f0efe8',{roughness:0.5}), top=M('#2f7fc0',{roughness:0.35}), line=M('#1f3f7a',{roughness:0.5});
  for(const b of W.b){ if(b.type!=='becken'||(b.buildEnd&&b.buildEnd>Date.now())) continue; let mi=1e9,ma=-1,mj=1e9,mb=-1,dep=1.2; for(let j=b.y*4;j<(b.y+b.h)*4;j++) for(let i=b.x*4;i<(b.x+b.w)*4;i++){ const d=P.cells[j*P.gw+i]; if(d){ if(i<mi) mi=i; if(i>ma) ma=i; if(j<mj) mj=j; if(j>mb) mb=j; dep=d; } } if(ma<0) continue;
    const x0=mi*cw, x1=(ma+1)*cw, z0=mj*cw, z1=(mb+1)*cw; const aX=(x1-x0)>=(z1-z0); const Lg=aX?x1-x0:z1-z0, Sh=aX?z1-z0:x1-x0; const n=Math.max(2,Math.min(8,Math.round(Sh/1.15))); const lw=Sh/n; const yw=-0.125;
    for(let k=1;k<n;k++){ const off=(aX?z0:x0)+k*lw; const segs=Math.max(6,Math.round(Lg/0.32)); const sl=(Lg-0.1)/segs; for(let s=0;s<segs;s++){ const u=(aX?x0:z0)+0.05+(s+0.5)*sl; const end=s<2||s>=segs-2; const mat=end?red:(k%2?(s%2?wht:blu):(s%2?wht:yel)); if(aX) D.add('cyl6',mat,u,yw,off,0.045,sl*0.9,0.045,0,0,Math.PI/2); else D.add('cyl6',mat,off,yw,u,0.045,sl*0.9,0.045,0,Math.PI/2,0); } }
    for(let k=0;k<n;k++){ const cc=(aX?z0:x0)+(k+0.5)*lw; // Bodenlinie + Startblock
      if(aX){ F.add('flat',line,(x0+x1)/2,-dep+0.012,cc,Lg-1.4,1,0.16); F.add('flat',line,x0+0.75,-dep+0.012,cc,0.16,1,0.7); F.add('flat',line,x1-0.75,-dep+0.012,cc,0.16,1,0.7); D.add('box',blk,x0-0.22,0.34,cc,0.42,0.44,0.5); D.add('box',top,x0-0.2,0.585,cc,0.5,0.05,0.54,0,0,-0.12); D.add('cyl6',wht,x0-0.42,0.5,cc,0.02,0.32,0.02); }
      else { F.add('flat',line,cc,-dep+0.012,(z0+z1)/2,0.16,1,Lg-1.4); F.add('flat',line,cc,-dep+0.012,z0+0.75,0.7,1,0.16); F.add('flat',line,cc,-dep+0.012,z1-0.75,0.7,1,0.16); D.add('box',blk,cc,0.34,z0-0.22,0.5,0.44,0.42); D.add('box',top,cc,0.585,z0-0.2,0.54,0.05,0.5,0,0.12,0); } } } }

// ---------- Hallenbad ----------
function hallenbad(c){ const {D,F,g,rr}=c; const {X0,Z0,X1,Z1,oB}=g; const nz=Z0-oB, wx=X0-oB;
  const wood=M('#b8865a',{roughness:0.6}), steel=M('#c9ced3',{metalness:0.75,roughness:0.3}), chrome=M('#e8ecef',{metalness:0.9,roughness:0.15}), drain=M('#6a737a',{metalness:0.6,roughness:0.4}), wet=M('#d8eeff',{transparent:true,opacity:0.3,roughness:0.02,depthWrite:false}), red=M('#e0402f',{roughness:0.5});
  const pm={pot:M('#e9e4d8',{roughness:0.5}),soil:M('#4a3424'),lv:[M('#2f7a34',{roughness:0.8}),M('#4f9a3e',{roughness:0.8}),M('#3a8a5a',{roughness:0.8})]}; const tw=towelMats();
  const lockC=[M('#3f7fb0',{roughness:0.4,metalness:0.25}),M('#4f9a8a',{roughness:0.4,metalness:0.25}),M('#e8a83a',{roughness:0.4,metalness:0.25})];
  const nearDoor=(dir,u)=>g.doors.some(d=>d.dir===dir&&Math.abs(d.u-u)<0.95);
  const shower=(x,z,alongN)=>{ const dx=alongN?0:1, dz=alongN?1:0; D.add('cyl',chrome,x,1.05,z,0.025,2.1,0.025); D.add('box',chrome,x+dx*0.14,2.08,z+dz*0.14,alongN?0.03:0.28,0.03,alongN?0.28:0.03); D.add('cyl',chrome,x+dx*0.28,2.04,z+dz*0.28,0.085,0.05,0.085); D.add('box',chrome,x+dx*0.03,1.1,z+dz*0.03,0.1,0.14,0.1); F.add('disk',drain,x+dx*0.38,0.008,z+dz*0.38,0.07,1,0.07); F.add('disk',wet,x+dx*0.42+(rr()-0.5)*0.2,0.006,z+dz*0.42+(rr()-0.5)*0.2,0.32+rr()*0.2,1,0.28); };
  // Nordgang
  let k=0; for(let x=wx+1.1;x<X1-0.5;x+=1.75,k++){ if(nearDoor('n',x)){ continue; } const m=k%5; if(START_EMPTY&&m!==4){ continue; }
    if(m===0||m===3){ bench(c,x,nz+0.42,true,1.5,wood,steel); D.add('box',tw[k%5],x-0.42,1.15,nz+0.03,0.36,0.62,0.025); D.add('box',tw[(k+2)%5],x+0.42,1.15,nz+0.03,0.36,0.62,0.025); D.add('cyl6',chrome,x-0.42,1.48,nz+0.04,0.015,0.08,0.015); D.add('cyl6',chrome,x+0.42,1.48,nz+0.04,0.015,0.08,0.015); }
    else if(m===1) plant(c,x,nz+0.42,1.15,pm);
    else if(m===2){ for(const s of [-0.55,0,0.55]) shower(x+s,nz,true); D.add('box',M('#9fc6e0',{transparent:true,opacity:0.35,roughness:0.05}),x+0.85,1.0,nz+0.4,0.03,1.8,0.75); D.add('box',M('#9fc6e0',{transparent:true,opacity:0.35,roughness:0.05}),x-0.85,1.0,nz+0.4,0.03,1.8,0.75); }
    else { D.add('torus',red,x,1.45,nz+0.06,0.22,0.22,0.22,0,-Math.PI/2); D.add('box',M('#ffffff'),x,1.45,nz+0.06,0.06,0.5,0.03); plant(c,x+0.55,nz+0.35,0.8,pm); D.add('box',M('#e8e4da',{roughness:0.4}),x-0.45,0.5,nz+0.22,0.35,1.0,0.35); D.add('box',M('#5aa0d8',{roughness:0.2,transparent:true,opacity:0.8}),x-0.45,1.15,nz+0.22,0.22,0.3,0.22); } }
  // Westgang: Spinde, Bänke, Pflanzen, Duschen
  k=0; for(let z=nz+1.25;z<Z1-0.6;z+=1.85,k++){ const m=k%4; if(START_EMPTY) continue;
    if(m<2){ for(let s=0;s<3;s++){ const zz=z-0.5+s*0.5, cm=lockC[(k>>1)%3]; D.add('box',cm,wx+0.24,0.95,zz,0.46,1.9,0.47); D.add('box',drain,wx+0.472,1.64,zz,0.01,0.025,0.28); D.add('box',drain,wx+0.472,1.57,zz,0.01,0.025,0.28); D.add('box',chrome,wx+0.478,1.0,zz+0.15,0.02,0.12,0.035); D.add('box',M('#f6f2e8'),wx+0.474,1.32,zz,0.01,0.07,0.12); } bench(c,wx+1.0,z,false,1.3,wood,steel); }
    else if(m===2) plant(c,wx+0.42,z,1.25,pm); else for(const s of [-0.55,0,0.55]) shower(wx,z+s,false); }
  if(!START_EMPTY){ plant(c,wx+0.45,nz+0.45,1.5,pm); plant(c,wx+1.1,nz+0.4,0.9,pm); }
  aoStrips(c,nz,wx,X1,Z1);
  // Boden: Zierband aus dunklen Fliesen entlang der Hallenkante (unter Gebäuden ausgeblendet)
  { const bandM=M('#2f5f94',{roughness:0.3}), bandL=M('#e8eef2',{roughness:0.3}); const [lx0,ly0,lx1,ly1]=c.land; eachFree(c,(tx,ty)=>{ const e=[]; if(ty===ly0) e.push('n'); if(ty===ly1-1) e.push('s'); if(tx===lx0) e.push('w'); if(tx===lx1-1) e.push('e'); for(const d of e){ const cx=(tx+0.5)*T, cz=(ty+0.5)*T, o=T/2-0.42; if(d==='n'||d==='s'){ const z=cz+(d==='n'?-o:o); F.add('flat',bandM,cx,0.004,z,T,1,0.26,0,0,0,[tx,ty]); F.add('flat',bandL,cx,0.0045,z+(d==='n'?0.17:-0.17),T,1,0.05,0,0,0,[tx,ty]); } else { const x=cx+(d==='w'?-o:o); F.add('flat',bandM,x,0.004,cz,0.26,1,T,0,0,0,[tx,ty]); F.add('flat',bandL,x+(d==='w'?0.17:-0.17),0.0045,cz,0.05,1,T,0,0,0,[tx,ty]); } } }); }
  // Boden: Pfützen, Abläufe
  const wet2=M('#d8eeff',{transparent:true,opacity:0.22,roughness:0.02,depthWrite:false}); eachFree(c,(tx,ty)=>{ const r=rr(); if(r<0.12) F.add('disk',wet2,(tx+0.2+rr()*0.6)*T,0.005,(ty+0.2+rr()*0.6)*T,0.25+rr()*0.35,1,0.18+rr()*0.25,rr()*3,0,0,[tx,ty]); else if(r<0.17&&!START_EMPTY) F.add('flat',drain,(tx+0.5)*T,0.006,(ty+0.5)*T,0.2,1,0.2,0,0,0,[tx,ty]); }); }

// ---------- Freibad ----------
function freibad(c){ const {D,F,g,rr,grp,th}=c; const {X0,Z0,X1,Z1,bx0,bz0,bx1,bz1}=g;
  const fm=M('#f4eee0',{roughness:0.7}), pm=M('#d9cfb8',{roughness:0.7}), wood=M('#a8784a',{roughness:0.7}), dk=M('#2f4a3a',{roughness:0.5,metalness:0.4}), glow=M('#fff2c8',{emissive:'#ffd890',emissiveIntensity:1.2}), tw=towelMats();
  const lvT=TX.leaves('tree','#3f7a2a','#77b845'); const tm={trunk:M('#6a4a2e',{roughness:0.9}),leaf:[M('#ffffff',{map:lvT,roughness:0.85}),M('#d8ecb0',{map:lvT,roughness:0.85})],fir:[M('#2f5a2a',{roughness:0.9}),M('#3a6a30',{roughness:0.9})],birch:M('#e8e4da',{roughness:0.8})};
  // Zaun außen
  const fenceX=(x0,x1,z,h)=>{ for(let x=x0;x<=x1;x+=0.2) D.add('box',fm,x,h/2,z,0.06,h,0.04); D.add('box',fm,(x0+x1)/2,h*0.78,z,x1-x0,0.06,0.05); D.add('box',fm,(x0+x1)/2,h*0.3,z,x1-x0,0.06,0.05); for(let x=x0;x<=x1+0.01;x+=2.4) D.add('box',pm,x,(h+0.15)/2,z,0.14,h+0.15,0.14); };
  const fenceZ=(z0,z1,x,h)=>{ for(let z=z0;z<=z1;z+=0.2) D.add('box',fm,x,h/2,z,0.04,h,0.06); D.add('box',fm,x,h*0.78,(z0+z1)/2,0.05,0.06,z1-z0); D.add('box',fm,x,h*0.3,(z0+z1)/2,0.05,0.06,z1-z0); for(let z=z0;z<=z1+0.01;z+=2.4) D.add('box',pm,x,(h+0.15)/2,z,0.14,h+0.15,0.14); };
  fenceX(bx0+0.25,bx1-0.3,bz0+0.25,1.0); fenceZ(bz0+0.25,bz1-0.3,bx0+0.25,1.0);
  // Wege
  const pvM=texM(TX.pavers('fbPath','#e4d8c0',{n:3}),{roughness:0.8}); mplane(X1+0.5-(X0-1.2),0.9,pvM,(X1+0.5+X0-1.2)/2,0.008,Z0-0.7,grp,1.2); mplane(0.9,Z1+0.5-(Z0-0.25),pvM,X0-0.7,0.009,(Z1+0.5+Z0-0.25)/2,grp,1.2);
  const edgeM=M('#bfb49c',{roughness:0.8}); D.add('box',edgeM,(X1+0.5+X0-1.2)/2,0.03,Z0-1.17,X1+0.5-(X0-1.2),0.06,0.06); D.add('box',edgeM,X0-1.17,0.03,(Z1+0.5+Z0-1.17)/2,0.06,0.06,Z1+0.5-(Z0-1.17));
  for(let x=X0+0.8;x<X1;x+=4.8){ D.add('cyl',dk,x,1.1,Z0-1.3,0.04,2.2,0.04); D.add('sph',glow,x,2.28,Z0-1.3,0.13); D.add('cyl',dk,x,2.18,Z0-1.3,0.09,0.04,0.09); bench(c,x+2.4,Z0-1.55,true,1.4,wood,dk); D.add('cyl',M('#3f8a4a',{roughness:0.6}),x+1.2,0.3,Z0-1.4,0.18,0.6,0.18); }
  for(let z=Z0+1.6;z<Z1;z+=4.8){ D.add('cyl',dk,X0-1.3,1.1,z,0.04,2.2,0.04); D.add('sph',glow,X0-1.3,2.28,z,0.13); bench(c,X0-1.55,z+2.4,false,1.4,wood,dk); }
  // Liegewiese: Bäume, Handtücher, Bälle
  const corner=(x,z)=>x<X0-1.3&&z<Z0-1.3; const trees=[];
  for(let x=X0+0.6;x<=X1+0.6;x+=2.6+rr()*1.6){ if(rr()<0.15) continue; const tx=x+rr()*0.9, tz=Z0-2.4-rr()*1.2; trees.push([tx,tz]); treeAt(c,tx,tz,0.7+rr()*0.65,tm); }
  for(let z=Z0+0.8;z<=Z1+0.4;z+=2.6+rr()*1.6){ if(rr()<0.15) continue; const tx=X0-2.4-rr()*1.2, tz=z+rr()*0.9; trees.push([tx,tz]); treeAt(c,tx,tz,0.7+rr()*0.65,tm); }
  const free=(x,z)=>!trees.some(([a,b])=>Math.hypot(a-x,b-z)<0.75)&&!corner(x,z);
  let n=0; for(let i=0;i<120&&n<30;i++){ const north=rr()<0.6; const x=north?X0-0.8+rr()*(X1-X0+1.2):X0-1.55-rr()*2.3, z=north?Z0-1.55-rr()*2.3:Z0+rr()*(Z1-Z0); if(!free(x,z)) continue; n++; const ry=(rr()-0.5)*0.7+(rr()<0.5?0:Math.PI/2); D.add('box',tw[n%5],x,0.012,z,0.7,0.02,1.45,ry); if(n%4===0) D.add('sph',M(n%8?'#e8403a':'#2f86d8',{roughness:0.4}),x+0.6,0.16,z+0.3,0.16); if(n%3===0) D.add('box',M('#ffd23f',{roughness:0.6}),x-0.3,0.08,z-0.5,0.25,0.16,0.15,ry); }
  // große Blumenbeete
  const fl=['#ff5a7a','#ffd23f','#ffffff','#b07aff','#ff8a3a','#ff3f9a'].map(cl=>M(cl,{roughness:0.7})); const bushM=[M('#4f8a30',{roughness:0.9}),M('#3f7a28',{roughness:0.9})], soil=M('#5a3e28',{roughness:1});
  const bedAt=(x,z,w,d)=>{ D.add('box',wood,x,0.09,z-d/2,w+0.1,0.18,0.08); D.add('box',wood,x,0.09,z+d/2,w+0.1,0.18,0.08); D.add('box',wood,x-w/2,0.09,z,0.08,0.18,d); D.add('box',wood,x+w/2,0.09,z,0.08,0.18,d); D.add('box',soil,x,0.08,z,w,0.14,d);
    for(let i=0;i<Math.round(w*d*14);i++) D.add('sph',bushM[i%2],x+(rr()-0.5)*w*0.9,0.2+rr()*0.08,z+(rr()-0.5)*d*0.9,0.12+rr()*0.05,0.1,0.12+rr()*0.05);
    for(let i=0;i<Math.round(w*d*34);i++) D.add('sph0',fl[(rr()*fl.length)|0],x+(rr()-0.5)*w*0.9,0.3+rr()*0.12,z+(rr()-0.5)*d*0.9,0.055+rr()*0.035); };
  for(let z=Z0+2.4;z<Z1-0.8;z+=3.3) if(free(X0-3.6,z)) bedAt(X0-3.55,z,0.9,2.0);
  for(let x=X0+2.2;x<X1-0.8;x+=3.3) bedAt(x,bz0+0.95,2.2,0.85);
  // Sprungbecken mit Turm + Rutsche (Ecke hinten links)
  const px0=bx0+0.55, pz0=bz0+0.55, px1=X0-1.35, pz1=Z0-1.35, pw=px1-px0, pd=pz1-pz0, pcx=(px0+px1)/2, pcz=(pz0+pz1)/2; const cop=M('#efe8d8',{roughness:0.6}), pblue=M('#3a9ad8',{roughness:0.4});
  if(pw>1.6){ D.add('box',pblue,pcx,0.012,pcz,pw,0.02,pd); for(const [x,z,w,d] of [[pcx,pz0,pw+0.3,0.15],[pcx,pz1,pw+0.3,0.15],[px0,pcz,0.15,pd],[px1,pcz,0.15,pd]]) D.add('box',cop,x,0.13,z,w,0.26,d); const wm=waterMaterial('#3ab8e8',0.78); const wp=mplane(pw,pd,wm,pcx,0.2,pcz,grp,1); wp.renderOrder=2;
    const con=M('#e6e0d2',{roughness:0.85}); D.add('box',con,px0+0.25,1.7,pz0+0.25,0.34,3.4,0.34); D.add('box',pblue,px0+0.75,3.3,pz0+0.75,0.5,0.08,1.4,-Math.PI/4); D.add('box',pblue,px0+0.75,1.1,pz0+0.4,0.45,0.07,1.0,-Math.PI/3); for(let i=0;i<10;i++) D.add('cyl6',steel(),px0+0.05,0.3+i*0.32,pz0+0.45,0.02,0.4,0.02,0,0,Math.PI/2);
    D.add('box',steel(),px0+0.38,3.62,pz0+0.52,0.03,0.6,0.03); D.add('box',steel(),px0+0.52,3.62,pz0+0.38,0.03,0.6,0.03);
    const pts=[new THREE.Vector3(px0+0.3,2.4,pz1-0.1),new THREE.Vector3(px0-0.15,2.0,pz1-0.6),new THREE.Vector3(px0+0.2,1.3,pz1-1.3),new THREE.Vector3(px0+0.9,0.75,pz1-0.9),new THREE.Vector3(px0+1.1,0.32,pz1-0.4)];
    const sl=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),40,0.2,10),M('#ffc21a',{roughness:0.25,metalness:0.05})); sl.castShadow=true; grp.add(sl); D.add('box',con,px0+0.3,1.2,pz1-0.1,0.26,2.4,0.26); D.add('box',pblue,px0+0.3,2.42,pz1-0.1,0.7,0.06,0.7); }
  // Hecke vorne + Blumenstreifen
  const hm=M('#ffffff',{map:TX.leaves('hedge','#3a6e26','#5f9c3a'),roughness:0.9}); box(X1-X0+1.6,0.5,0.45,hm,(X0+X1)/2+0.4,0.25,bz1-0.35,grp,{r:0.16}); box(0.45,0.5,Z1-Z0+1.0,hm,bx1-0.35,0.25,(Z0+Z1)/2,grp,{r:0.16});
  for(let x=X0;x<X1+0.6;x+=0.22) D.add('sph0',fl[(rr()*fl.length)|0],x+rr()*0.1,0.08,Z1+0.3+rr()*0.3,0.05+rr()*0.03);
  // Gras-Büschel/Blüten auf freien Kacheln
  const tuf=[M('#4f8a30',{roughness:0.9,side:THREE.DoubleSide}),M('#6aa83e',{roughness:0.9,side:THREE.DoubleSide}),M('#3f7426',{roughness:0.9,side:THREE.DoubleSide}),M('#8a9a3e',{roughness:0.9,side:THREE.DoubleSide})], dred=M('#e0483a',{roughness:0.6}), dlil=M('#a77be0',{roughness:0.6}), stem=M('#3f7426',{roughness:0.9}), dais=M('#ffffff',{roughness:0.6}), dyel=M('#ffd23f',{roughness:0.6}), clov=M('#4a8a2e',{roughness:0.95});
  const mow=M('#2f5a1a',{transparent:true,opacity:0.13,depthWrite:false}); eachFree(c,(tx,ty)=>{ if(ty%2===0) F.add('flat',mow,(tx+0.5)*T,0.003,(ty+0.5)*T,T,1,T,0,0,0,[tx,ty]); });
  eachFree(c,(tx,ty)=>{ const nT=2+((rr()*5)|0); for(let i=0;i<nT;i++){ const sc=0.035+rr()*0.04, hh=0.07+rr()*0.2; F.add(rr()<0.6?'tuft':'tuft2',tuf[(rr()*tuf.length)|0],(tx+rr())*T,hh*0.5-0.005,(ty+rr())*T,sc,hh,sc,rr()*6.3,(rr()-0.5)*0.25,(rr()-0.5)*0.25,[tx,ty]); } if(rr()<0.22){ const x=(tx+rr())*T, z=(ty+rr())*T, hh=0.12+rr()*0.14, fc=[dred,dyel,dlil,dais][(rr()*4)|0]; F.add('cyl6',stem,x,hh/2,z,0.006,hh,0.006,0,0,0,[tx,ty]); F.add('sph0',fc,x,hh+0.01,z,0.025+rr()*0.015,0.018,0.025+rr()*0.015,rr()*3,0,0,[tx,ty]); } if(rr()<0.3){ const x=(tx+0.2+rr()*0.6)*T, z=(ty+0.2+rr()*0.6)*T; F.add('disk',clov,x,0.004,z,0.22+rr()*0.15,1,0.18+rr()*0.1,rr()*3,0,0,[tx,ty]); for(let k=0;k<5;k++){ const a=rr()*6.3, r=rr()*0.2; F.add('disk',k%3?dais:dyel,x+Math.cos(a)*r,0.03,z+Math.sin(a)*r,0.03,1,0.03,0,0,0,[tx,ty]); } } });
  function steel(){ return M('#c9ced3',{metalness:0.75,roughness:0.3}); } }

// ---------- Strand + Alien ----------
function beach(c){ const {D,F,g,rr,grp,th,upd}=c; const {X0,Z0,X1,Z1,bx0,bz0,bx1,bz1}=g; const alien=c.wd.id==='alien'; const zc=Z0+(Z1-Z0)*0.32; const zl=bz1-bz0;
  const corner=(x,z)=>x<X0-1.6&&z<Z0-1.6;
  if(!alien){
    const trunk=M('#8a6a44',{roughness:0.95}), leaf=M('#4f9a3a',{roughness:0.8,side:THREE.DoubleSide}), leaf2=M('#6aae3e',{roughness:0.8,side:THREE.DoubleSide});
    const trunk2=M('#a08058',{roughness:0.95}), leaf3=M('#3f8a34',{roughness:0.8,side:THREE.DoubleSide}), fernM=[M('#4f9a3a',{roughness:0.85,side:THREE.DoubleSide}),M('#6aa83e',{roughness:0.85,side:THREE.DoubleSide})];
    const palmAt=(x,z,s)=>{ const ry=rr()*6.3, lx=(rr()-0.5)*0.16, lz=(rr()-0.5)*0.16; if(rr()<0.4){ D.add('palmT2',trunk2,x,0,z,s,s,s,ry,lx,lz); D.add('palmL2',rr()<0.5?leaf3:leaf2,x,0,z,s,s,s,ry,lx,lz); } else { D.add('palmT',trunk,x,0,z,s,s,s,ry,lx,lz); D.add('palmL',rr()<0.5?leaf:leaf2,x,0,z,s,s,s,ry,lx,lz); } if(rr()<0.55) D.add('fern',fernM[(rr()*2)|0],x+(rr()-0.5)*0.6,0,z+(rr()-0.5)*0.6,0.6+rr()*0.5,0.5+rr()*0.4,0.6+rr()*0.5,rr()*6.3); };
    const pp=[]; const okP=(x,z)=>!corner(x,z)&&!pp.some(([a,b])=>Math.hypot(a-x,b-z)<1.25);
    for(let i=0;i<260&&pp.length<Math.round((X1-X0+Z1-Z0)*0.75);i++){ const north=rr()<(X1-X0)/(X1-X0+Z1-Z0); const x=north?X0-0.6+rr()*(X1-X0-1.2):X0-0.9-rr()*2.9, z=north?Z0-0.9-rr()*2.9:Z0+rr()*(Z1-Z0+0.4); if(!okP(x,z)) continue; pp.push([x,z]); palmAt(x,z,0.62+rr()*0.68); }
    // Strandbar (Ecke)
    const pl=texM(TX.planks('hut','#b07a48',{nails:true}),{roughness:0.8}), straw=M('#d6ae62',{roughness:1}), strawD=M('#b88c42',{roughness:1}); const hx=X0-2.55, hz=Z0-2.55;
    tbox(1.9,1.3,1.5,pl,hx,0.65,hz,grp); D.add('cone',straw,hx,1.85,hz,1.55,1.0,1.4); D.add('cone',strawD,hx,1.42,hz,1.62,0.12,1.48); D.add('box',M('#8a5a32',{roughness:0.7}),hx+0.25,0.55,hz+0.95,1.6,0.1,0.4); for(const s of [-0.5,0.1,0.7]){ D.add('cyl',M('#6a4a2e'),hx+s,0.35,hz+1.35,0.04,0.7,0.04); D.add('cyl',M('#c8402a'),hx+s,0.72,hz+1.35,0.16,0.06,0.16); }
    for(const [tx,tz] of [[hx+1.1,hz+1.1],[hx-1.1,hz+1.0]]){ D.add('cyl',M('#5a3a20'),tx,0.7,tz,0.035,1.4,0.035); D.add('cone',M('#ffb040',{emissive:'#ff7a10',emissiveIntensity:1.4}),tx,1.5,tz,0.08,0.2,0.08); }
    // Rettungsturm
    const tw=M('#e8e0d0',{roughness:0.7}), rd=M('#d8302f',{roughness:0.5}), wd=M('#b8905a',{roughness:0.8}); const rx=X1-1.0, rz=Z0-2.3;
    for(const [a,b] of [[-0.5,-0.5],[0.5,-0.5],[-0.5,0.5],[0.5,0.5]]) D.add('box',wd,rx+a,1.0,rz+b,0.11,2.0,0.11); D.add('box',wd,rx,0.9,rz-0.5,1.0,0.06,0.06,0,0,0.55); D.add('box',wd,rx,0.9,rz+0.5,1.0,0.06,0.06,0,0,-0.55); D.add('box',tw,rx,2.05,rz,1.5,0.1,1.5);
    D.add('box',rd,rx,2.55,rz,1.1,0.9,1.0); D.add('box',tw,rx,2.62,rz+0.505,0.9,0.28,0.02); D.add('box',tw,rx-0.555,2.62,rz,0.02,0.28,0.8); D.add('box',rd,rx,3.08,rz,1.4,0.08,1.3,0,0.12); D.add('box',tw,rx,2.25,rz+0.74,1.5,0.06,0.04);
    for(let i=0;i<7;i++) D.add('box',wd,rx+0.2,0.25+i*0.28,rz+0.95+i*0.0,0.5,0.04,0.1); D.add('box',wd,rx-0.05,1.0,rz+0.95,0.05,2.0,0.05); D.add('box',wd,rx+0.45,1.0,rz+0.95,0.05,2.0,0.05);
    D.add('cyl',tw,rx+0.6,3.7,rz-0.4,0.025,1.3,0.025); D.add('box',rd,rx+0.85,4.15,rz-0.4,0.5,0.32,0.02); D.add('torus',rd,rx-0.57,2.4,rz+0.25,0.2,0.2,0.2,Math.PI/2,-Math.PI/2);
    // Holzsteg
    const pk=[M('#b88a5a',{roughness:0.8}),M('#a87a4a',{roughness:0.8}),M('#c49a68',{roughness:0.8})], post=M('#7a5a3a',{roughness:0.9});
    for(let x=X1+0.9,i=0;x<X1+9.2;x+=0.25,i++) D.add('box',pk[i%3],x,0.1,zc,0.21,0.05,1.3); for(let x=X1+1.2;x<X1+9.2;x+=1.6) for(const s of [-0.6,0.6]) D.add('cyl',post,x,-0.45,zc+s,0.07,1.4,0.07); D.add('box',post,(X1+0.9+X1+9.2)/2,0.04,zc-0.55,8.3,0.08,0.08); D.add('box',post,(X1+0.9+X1+9.2)/2,0.04,zc+0.55,8.3,0.08,0.08);
    for(let i=0;i<10;i++) for(let j=0;j<8;j++) D.add('box',pk[(i+j)%3],X1+9.3+j*0.26,0.1,zc-1.2+i*0.26,0.22,0.05,0.24); D.add('cyl',post,X1+10.3,0.6,zc+1.1,0.05,1.2,0.05); D.add('sph',M('#fff2c8',{emissive:'#ffcc66',emissiveIntensity:1.3}),X1+10.3,1.25,zc+1.1,0.12);
    // Schirme + Handtücher, Treibholz, Sandburg
    const tws=towelMats(); const um=[['um1','#ff4f4f','#ffffff'],['um2','#2f86d8','#ffffff'],['um3','#ffd23f','#ff8a2a']].map(([k,a,b])=>M('#ffffff',{map:TX.stripes(k,a,b,8),roughness:0.7,side:THREE.DoubleSide}));
    let n=0; for(let i=0;i<60&&n<9;i++){ const x=X0+rr()*(X1-X0-2), z=Z0-1.9-rr()*1.4; if(corner(x,z)) continue; n++; D.add('cyl',M('#eeeeee'),x,1.0,z,0.025,2.0,0.025); D.add('cone',um[n%3],x,2.05,z,0.95,0.35,0.95); D.add('box',tws[n%5],x+0.5,0.012,z+0.4,0.7,0.02,1.4,rr()*0.6); }
    const dw=M('#a89a86',{roughness:1}); for(const [x,z,l] of [[X0-1.9,Z1-1.5,1.6],[X1-3.5,bz0+0.6,1.3],[X1+1.4,Z1-2,1.1]]) D.add('cyl',dw,x,0.1,z,0.09,l,0.09,rr()*3,0,Math.PI/2);
    const sm=M('#e0c48a',{roughness:1}); const sx=X0-2.2, sz=Z1-3.6; D.add('cyl',sm,sx,0.15,sz,0.45,0.3,0.45); for(const [a,b] of [[-0.3,-0.3],[0.3,-0.3],[0,0.35]]){ D.add('cyl',sm,sx+a,0.45,sz+b,0.13,0.35,0.13); D.add('cone',sm,sx+a,0.74,sz+b,0.15,0.22,0.15); } D.add('cyl',M('#ff4f6a'),sx+0.7,0.12,sz+0.3,0.12,0.22,0.12);
    // Felsen am Ufer und im Meer, Schaum
    const rk=[M('#8f8a82',{roughness:0.95}),M('#a39a8c',{roughness:0.95}),M('#6f6a64',{roughness:0.95})], foam=new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0.7,depthWrite:false});
    for(let i=0;i<14;i++){ const x=X1+0.4+rr()*3.0, z=bz0+0.2+rr()*2.4, s=0.25+rr()*0.55; D.add('rock',rk[i%3],x,s*0.35,z,s,s*(0.6+rr()*0.4),s*(0.8+rr()*0.4),rr()*3,rr(),rr()); }
    for(let i=0;i<9;i++){ const x=X1+4+rr()*10, z=bz0+rr()*zl, s=0.3+rr()*0.7; if(Math.abs(z-zc)<1.6) continue; D.add('rock',rk[i%3],x,-0.25+s*0.25,z,s,s*0.7,s,rr()*3,rr(),rr()); F.add('ring',foam,x,-0.23,z,s*1.35,1,s*1.35); }
    const wetM=M('#8a6838',{transparent:true,opacity:0.32,roughness:0.15,depthWrite:false}); F.add('flat',wetM,X1+2.05,-0.012,(bz0+bz1)/2,1.2,1,zl); F.add('flat',foam,X1+2.6,-0.2,(bz0+bz1)/2,0.16,1,zl);
    // Muscheln, Seesterne, Kiesel
    const sh=[M('#f6dcd0',{roughness:0.5}),M('#fff4e6',{roughness:0.5}),M('#e8b8a0',{roughness:0.5})], st=M('#ff7a3a',{roughness:0.6}), peb=M('#b8ab98',{roughness:0.9});
    const scat=(x,z,tile)=>{ const r=rr(); if(r<0.45) F.add('hemi',sh[(rr()*3)|0],x,0.0,z,0.05,0.03,0.04,rr()*3,0,0,tile); else if(r<0.6) F.add('star',st,x,0.0,z,0.075,0.08,0.075,rr()*3,0,0,tile); else F.add('sph0',peb,x,0.01,z,0.035,0.02,0.03,rr()*3,0,0,tile); };
    for(let i=0;i<70;i++){ const north=rr()<0.6; scat(north?X0-1+rr()*(X1-X0+2.5):X0-0.3-rr()*3.3, north?Z0-0.3-rr()*3.3:Z0+rr()*(Z1-Z0)); }
    const dl=M('#fff4d8',{transparent:true,opacity:0.22,roughness:1,depthWrite:false}), dd=M('#b8945a',{transparent:true,opacity:0.14,roughness:1,depthWrite:false}); eachFree(c,(tx,ty)=>{ if(rr()<0.35) F.add('disk',rr()<0.5?dl:dd,(tx+rr())*T,0.003,(ty+rr())*T,0.5+rr()*0.8,1,0.3+rr()*0.5,rr()*3,0,0,[tx,ty]); });
    eachFree(c,(tx,ty)=>{ if(rr()<0.3) scat((tx+rr())*T,(ty+rr())*T,[tx,ty]); if(rr()<0.1) scat((tx+rr())*T,(ty+rr())*T,[tx,ty]); });
  } else {
    // Riesenpilze (leuchtend)
    const capG=TX.canvasTex2('capGlow',64,128,(x,w,h)=>{ const gr=x.createLinearGradient(0,0,0,h); gr.addColorStop(0,'#1a0a22'); gr.addColorStop(0.55,'#6a4a7a'); gr.addColorStop(0.85,'#e8d0ff'); gr.addColorStop(1,'#ffffff'); x.fillStyle=gr; x.fillRect(0,0,w,h); for(let i=0;i<90;i++){ x.fillStyle='rgba(0,0,0,'+(0.08+Math.random()*0.15)+')'; x.beginPath(); x.ellipse(Math.random()*w,Math.random()*h*0.8,1+Math.random()*3,2+Math.random()*5,0,0,7); x.fill(); } });
    const capC=TX.canvasTex2('capCol',64,128,(x,w,h)=>{ x.fillStyle='#fff'; x.fillRect(0,0,w,h); for(let i=0;i<40;i++){ x.strokeStyle='rgba(60,20,80,'+(0.06+Math.random()*0.1)+')'; x.lineWidth=1+Math.random()*2; const px=Math.random()*w; x.beginPath(); x.moveTo(px,0); x.lineTo(px+(Math.random()-0.5)*6,h); x.stroke(); } const gr=x.createLinearGradient(0,0,0,h); gr.addColorStop(0,'rgba(40,10,60,0.35)'); gr.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=gr; x.fillRect(0,0,w,h); });
    const gillT=TX.canvasTex2('gills',256,256,(x,w,h)=>{ x.fillStyle='#3a1650'; x.fillRect(0,0,w,h); const cx=w/2, cy=h/2; for(let i=0;i<150;i++){ const a=i/150*Math.PI*2; x.strokeStyle=i%2?'rgba(255,190,255,0.55)':'rgba(120,60,160,0.7)'; x.lineWidth=1.3; x.beginPath(); x.moveTo(cx+Math.cos(a)*18,cy+Math.sin(a)*18); x.lineTo(cx+Math.cos(a)*126,cy+Math.sin(a)*126); x.stroke(); } const gr=x.createRadialGradient(cx,cy,10,cx,cy,128); gr.addColorStop(0,'rgba(20,0,30,0.8)'); gr.addColorStop(0.7,'rgba(0,0,0,0)'); gr.addColorStop(1,'rgba(255,160,255,0.5)'); x.fillStyle=gr; x.fillRect(0,0,w,h); });
    const stem=M('#e8dcf8',{roughness:0.75,emissive:'#6a4a9a',emissiveIntensity:0.2}); const caps=[['#c040ff','#d070ff'],['#ff3fd8','#ff80e8'],['#3fe8ff','#80f4ff'],['#9a5aff','#b890ff']].map(([a,b])=>M(a,{map:capC,emissive:b,emissiveMap:capG,emissiveIntensity:1.25,roughness:0.6})); const spot=M('#ffffff',{emissive:'#ffe8ff',emissiveIntensity:1.3,roughness:0.7}); const gill=M('#ffffff',{map:gillT,emissive:'#ff9af0',emissiveMap:gillT,emissiveIntensity:0.55,roughness:0.9,side:THREE.DoubleSide});
    const shroom=(x,z,h,rc)=>{ const ci=(rr()*caps.length)|0; D.add('cyl',stem,x,h/2,z,rc*0.16,h,rc*0.16); D.add('cyl',stem,x,0.08,z,rc*0.24,0.16,rc*0.24); D.add('hemi',caps[ci],x,h-0.05,z,rc,rc*0.58,rc); D.add('disk',gill,x,h-0.049,z,rc*0.98,1,rc*0.98,0,Math.PI,0); for(let i=0;i<7;i++){ const a=rr()*6.3, e=0.35+rr()*0.9; D.add('sph0',spot,x+Math.cos(a)*Math.cos(e)*rc,h-0.05+Math.sin(e)*rc*0.58,z+Math.sin(a)*Math.cos(e)*rc,rc*0.07); } };
    for(let x=X0+0.4;x<X1-1;x+=2.4+rr()*1.8){ shroom(x+rr()*0.9,Z0-2.2-rr()*1.4,1.6+rr()*2.2,0.7+rr()*0.9); if(rr()<0.7) shroom(x+1.2+rr()*0.8,Z0-0.9-rr()*0.6,0.5+rr()*0.6,0.22+rr()*0.25); }
    for(let z=Z0+0.8;z<Z1;z+=2.4+rr()*1.8){ shroom(X0-2.2-rr()*1.4,z+rr()*0.9,1.6+rr()*2.2,0.7+rr()*0.9); if(rr()<0.7) shroom(X0-0.9-rr()*0.6,z+1.2+rr()*0.8,0.45+rr()*0.6,0.2+rr()*0.25); }
    // Kristall-Cluster
    const cr=[M('#59ffe9',{emissive:'#10c8b0',emissiveIntensity:1.3,roughness:0.08,metalness:0.2}),M('#ff7af0',{emissive:'#c020b0',emissiveIntensity:1.2,roughness:0.08,metalness:0.2}),M('#a8ff6a',{emissive:'#50b020',emissiveIntensity:1.0,roughness:0.1})];
    const cluster=(x,z,s)=>{ const ci=(rr()*3)|0; for(let i=0;i<5;i++) D.add('octa',cr[ci],x+(rr()-0.5)*0.7*s,0.3*s,z+(rr()-0.5)*0.7*s,(0.14+rr()*0.12)*s,(0.5+rr()*0.7)*s,(0.14+rr()*0.12)*s,rr()*3,(rr()-0.5)*0.6,(rr()-0.5)*0.6); };
    for(let i=0;i<9;i++){ const north=i%2===0; cluster(north?X0+rr()*(X1-X0):X0-0.6-rr()*3,north?Z0-0.6-rr()*3:Z0+rr()*(Z1-Z0),0.8+rr()*0.8); } for(let i=0;i<5;i++) cluster(X1+0.6+rr()*2.5,bz0+0.3+rr()*2.8,1+rr()); for(let i=0;i<6;i++){ const z=bz0+rr()*zl; if(Math.abs(z-zc)>1) cluster(X1+4+rr()*9,z,1.2+rr()*0.8); }
    // Krater
    const crR=M('#5a3a7a',{roughness:0.95}), crIn=M('#1c0c30',{roughness:1}), crG=M('#59ffe9',{emissive:'#20e0c8',emissiveIntensity:1.4});
    for(const [x,z,r] of [[X0-2.4,Z1-2.2,0.9],[X1-4,bz0+1.3,0.8],[X0+3,bz0+1.2,0.6],[X0-1.8,Z0+3.5,0.55]]){ D.add('torus',crR,x,0.04,z,r,0.5,r); F.add('disk',crIn,x,0.012,z,r*0.92,1,r*0.92); F.add('ring',crG,x,0.02,z,r*0.7,1,r*0.7); }
    // Alien-Wachturm (Ecke)
    const met=M('#9aa0b8',{metalness:0.8,roughness:0.3}), dome=M('#7af0ff',{emissive:'#20b8d8',emissiveIntensity:1.0,transparent:true,opacity:0.85,roughness:0.05}); const ax=X0-2.5, az=Z0-2.5;
    for(const [a,b] of [[-0.55,-0.55],[0.55,-0.55],[-0.55,0.55],[0.55,0.55]]) D.add('cyl',met,ax+a,1.35,az+b,0.06,2.7,0.06,0,b*0.18,-a*0.18); D.add('cyl',met,ax,2.7,az,0.95,0.14,0.95); D.add('hemi',dome,ax,2.77,az,0.72,0.62,0.72); D.add('cyl',met,ax,3.7,az,0.025,0.8,0.025); D.add('sph0',M('#ff3f6a',{emissive:'#ff2050',emissiveIntensity:2}),ax,4.12,az,0.07);
    // Felsen, Sporen, Leuchtsaum
    const rk=[M('#6a4a8a',{roughness:0.9}),M('#4a3266',{roughness:0.9})]; for(let i=0;i<22;i++){ const north=rr()<0.55, s=0.15+rr()*0.4; D.add('rock',rk[i%2],north?X0+rr()*(X1-X0+2):X0-0.3-rr()*3.2,s*0.35,north?Z0-0.3-rr()*3.2:Z0+rr()*(Z1-Z0),s,s*0.7,s,rr()*3,rr(),rr()); }
    const spore=[M('#bfffea',{emissive:'#59ffe9',emissiveIntensity:2}),M('#ffd0ff',{emissive:'#ff7af0',emissiveIntensity:2})]; for(let i=0;i<90;i++) F.add('sph0',spore[i%2],bx0+rr()*(bx1-bx0+3),0.4+rr()*2.8,bz0+rr()*zl,0.03+rr()*0.03);
    const neon=M('#59ffe9',{emissive:'#30ffe0',emissiveIntensity:2}); F.add('box',neon,X1+2.62,-0.19,(bz0+bz1)/2,0.07,0.02,zl);
    const crSoft=M('#5e3c86',{transparent:true,opacity:0.55,roughness:1,depthWrite:false});
    eachFree(c,(tx,ty)=>{ const r=rr(); const x=(tx+0.2+rr()*0.6)*T, z=(ty+0.2+rr()*0.6)*T; if(r<0.035){ const s=0.22+rr()*0.15; F.add('disk',crSoft,x,0.006,z,s,1,s*0.8,rr()*3,0,0,[tx,ty]); } else if(r<0.3) F.add('octa',cr[(rr()*3)|0],x,0.05,z,0.04,0.11,0.04,rr()*3,0,0,[tx,ty]); else if(r<0.42) F.add('sph0',spore[(rr()*2)|0],x,0.02,z,0.025,0.02,0.025,0,0,0,[tx,ty]); });
  } }

// ---------- Liminal ----------
function liminal(c){ const {D,F,g,rr,grp,th}=c; const {X0,Z0,X1,Z1,oB}=g; const nz=Z0-oB, wx=X0-oB;
  const tt=TX.texRepeat(th.floor(),1/1.6,1/1.6); const tm=texM(tt,{roughness:0.3}); const wt=TX.texRepeat(th.band(),1/1.6,1/1.6); const wm=texM(wt,{roughness:0.3});
  const pt=TX.tiles('pool'+th.poolTile.join(),{n:4,cols:th.poolTile,grout:th.poolGrout,gloss:0.2,vary:0.05}); const pm=texM(TX.texRepeat(pt,1/0.8,1/0.8),{roughness:0.3}); const water=waterMaterial('#7fe0e4',0.7);
  const dark=new THREE.MeshBasicMaterial({color:'#1a2230'});
  const corridor=(len,G)=>{ let k=0; for(let u=0.3; u<len-1.2; k++){ const m=k%5, w=m===1?2.4:m===3?1.8:3.0; if(u+w>len-0.3) break; const cx=u+w/2;
      if(m===0){ const h=k%10===0?1.2:0.7; tbox(w,h,1.9,tm,cx,h/2,0.95,G); if(h>1){ tbox(w*0.7,0.6,0.5,tm,cx,0.3,1.9+0.25,G); tbox(w*0.5,0.3,0.45,tm,cx,0.15,2.4+0.22,G); } else { tbox(w*0.55,0.35,0.45,tm,cx,0.175,1.9+0.22,G); } const a=new THREE.Mesh(archGeo(w-0.2,2.6,1.2,2.0,0.3),wm); a.position.set(cx,h,0.3); G.add(a); const dp=new THREE.Mesh(new THREE.PlaneGeometry(1.2,1.4),dark); dp.position.set(cx,h+0.7,0.149); G.add(dp); }
      else if(m===1){ const a=new THREE.Mesh(archGeo(w,3.2,1.4,2.5,0.4),wm); a.position.set(cx,0,1.7); G.add(a); }
      else if(m===2){ tbox(w,0.3,0.18,tm,cx,0.15,0.5,G); tbox(w,0.3,0.18,tm,cx,0.15,2.3,G); tbox(0.18,0.3,1.98,tm,u+0.09,0.15,1.4,G); tbox(0.18,0.3,1.98,tm,u+w-0.09,0.15,1.4,G); const b=new THREE.Mesh(new THREE.PlaneGeometry(w-0.36,1.62),pm); b.rotation.x=-Math.PI/2; b.position.set(cx,0.02,1.4); G.add(b); const wp=new THREE.Mesh(new THREE.PlaneGeometry(w-0.36,1.62),water); wp.rotation.x=-Math.PI/2; wp.position.set(cx,0.24,1.4); wp.renderOrder=2; wp.userData.keep=1; G.add(wp); }
      else if(m===3){ for(const s of [-0.6,0.6]) tbox(0.45,3.5,0.45,wm,cx+s,1.75,1.5,G); tbox(w,0.45,0.6,wm,cx,3.5,1.5,G); tbox(w*0.8,0.35,1.2,tm,cx,0.175,0.7,G); }
      else { tbox(w,0.35,2.6,tm,cx,0.175,1.3,G); tbox(w*0.5,0.7,1.3,tm,cx-w*0.2,0.35,0.65,G); tbox(w*0.25,1.05,0.65,tm,cx-w*0.32,0.525,0.33,G); }
      u+=w+0.35; } };
  const GN=new THREE.Group(); GN.position.set(wx,0,nz); grp.add(GN); corridor(X1-wx,GN);
  const GW=new THREE.Group(); GW.position.set(wx,0,Z1); GW.rotation.y=Math.PI/2; grp.add(GW); corridor(Z1-nz-oB,GW);
  // statische Teile zusammenführen (Wasser bleibt eigenes Mesh)
  for(const G of [GN,GW]){ const keep=G.children.filter(o=>o.userData.keep||o.material===dark); const tmp=new THREE.Group(); for(const o of G.children.slice()) if(!keep.includes(o)){ tmp.add(o); } G.updateMatrixWorld(true); tmp.position.copy(G.position); tmp.rotation.copy(G.rotation); grp.add(tmp); mergeInto(tmp,grp); grp.remove(tmp); tmp.traverse(o=>{ if(o.isMesh) o.geometry.dispose(); }); }
  aoStrips(c,nz,wx,X1,Z1);
  const stain=M('#b0a070',{transparent:true,opacity:0.16,roughness:0.6,depthWrite:false}), wet=M('#e8f8ff',{transparent:true,opacity:0.25,roughness:0.02,depthWrite:false}), drain=M('#8a9088',{metalness:0.5,roughness:0.4});
  eachFree(c,(tx,ty)=>{ const r=rr(); const x=(tx+0.2+rr()*0.6)*T, z=(ty+0.2+rr()*0.6)*T; if(r<0.14) F.add('disk',stain,x,0.004,z,0.2+rr()*0.4,1,0.15+rr()*0.3,rr()*3,0,0,[tx,ty]); else if(r<0.2) F.add('disk',wet,x,0.005,z,0.3+rr()*0.3,1,0.2+rr()*0.2,rr()*3,0,0,[tx,ty]); else if(r<0.23) F.add('flat',drain,(tx+0.5)*T,0.006,(ty+0.5)*T,0.18,1,0.18,0,0,0,[tx,ty]); }); }

// Makro-Variation + AO-Fake über die ganze Fläche (1 Draw-Call): Flecken, Spuren, Schmutz an Wänden, Schatten um Becken
function groundOverlay(c){ const {wd,land,PC,grp,rr}=c; const [lx0,ly0,lx1,ly1]=land; const tw=lx1-lx0, thh=ly1-ly0; const ppt=Math.max(16,Math.min(40,Math.floor(2048/Math.max(tw,thh)))); const Wc=tw*ppt, Hc=thh*ppt;
  const cv=document.createElement('canvas'); cv.width=Wc; cv.height=Hc; const x=cv.getContext('2d'); const id=wd.id;
  const blob=(col,n,r0,r1,a)=>{ for(let i=0;i<n;i++){ const px=rr()*Wc, py=rr()*Hc, r=(r0+rr()*(r1-r0))*ppt; const g=x.createRadialGradient(px,py,0,px,py,r); g.addColorStop(0,col.replace('A',a.toFixed(3))); g.addColorStop(1,col.replace('A','0')); x.fillStyle=g; x.save(); x.translate(px,py); x.scale(1,0.55+rr()*0.9); x.translate(-px,-py); x.beginPath(); x.arc(px,py,r,0,7); x.fill(); x.restore(); } };
  const area=tw*thh/100;
  if(id==='strand'){ blob('rgba(255,248,225,A)',Math.round(18*area),1.2,3.5,0.35); blob('rgba(140,100,50,A)',Math.round(14*area),1,3,0.22); const g=x.createLinearGradient(Wc*0.82,0,Wc,0); g.addColorStop(0,'rgba(120,85,40,0)'); g.addColorStop(1,'rgba(120,85,40,0.38)'); x.fillStyle=g; x.fillRect(0,0,Wc,Hc);
    for(let k=0;k<Math.round(5*area);k++){ let px=rr()*Wc, py=rr()*Hc; const a=rr()*6.3; for(let st=0;st<14;st++){ x.fillStyle='rgba(120,85,45,0.22)'; x.beginPath(); x.ellipse(px+(st%2?0.07:-0.07)*ppt*Math.sin(a),py-(st%2?0.07:-0.07)*ppt*Math.cos(a),0.06*ppt,0.1*ppt,a,0,7); x.fill(); px+=Math.cos(a)*0.28*ppt; py+=Math.sin(a)*0.28*ppt; } }
    for(let k=0;k<Math.round(30*area);k++){ x.strokeStyle='rgba(160,120,70,'+(0.08+rr()*0.1)+')'; x.lineWidth=1.5; x.beginPath(); const y0=rr()*Hc, x0=rr()*Wc, L=(1+rr()*3)*ppt; for(let t=0;t<=L;t+=4) x.lineTo(x0+t,y0+Math.sin(t*0.08)*3); x.stroke(); } }
  else if(id==='freibad'){ blob('rgba(200,190,90,A)',Math.round(12*area),0.8,2.6,0.3); blob('rgba(30,70,20,A)',Math.round(16*area),0.8,2.4,0.28); blob('rgba(150,120,70,A)',Math.round(4*area),0.5,1.2,0.25); }
  else if(id==='alien'){ blob('rgba(30,10,50,A)',Math.round(12*area),1.2,3.2,0.26); blob('rgba(190,140,255,A)',Math.round(6*area),1,2.4,0.1); for(let k=0;k<Math.round(4*area);k++){ x.strokeStyle='rgba(80,255,230,'+(0.1+rr()*0.15)+')'; x.lineWidth=1+rr(); x.shadowColor='#59ffe9'; x.shadowBlur=4; x.beginPath(); let px=rr()*Wc, py=rr()*Hc; x.moveTo(px,py); for(let st=0;st<8;st++){ px+=(rr()-0.5)*ppt*0.7; py+=(rr()-0.5)*ppt*0.7; x.quadraticCurveTo(px+(rr()-0.5)*ppt*0.4,py+(rr()-0.5)*ppt*0.4,px,py); } x.stroke(); } x.shadowBlur=0; }
  else if(id==='hallenbad'||id==='liminal'){ const lim=id==='liminal'; const e=(lim?2.2:1.4)*ppt; for(const [x0,y0,x1,y1] of [[0,0,0,e],[0,0,e,0]]){ const g=x.createLinearGradient(x0,y0,x1,y1); g.addColorStop(0,lim?'rgba(70,55,20,0.42)':'rgba(30,40,50,0.3)'); g.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle=g; x.fillRect(0,0,Wc,Hc); }
    if(lim){ blob('rgba(150,120,40,A)',Math.round(10*area),0.6,2.2,0.3); blob('rgba(90,80,30,A)',Math.round(6*area),1.5,3.5,0.18); const g=x.createRadialGradient(Wc*0.6,Hc*0.6,Math.min(Wc,Hc)*0.2,Wc*0.5,Hc*0.5,Math.max(Wc,Hc)*0.75); g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(1,'rgba(30,30,8,0.55)'); x.fillStyle=g; x.fillRect(0,0,Wc,Hc); }
    else { blob('rgba(220,240,255,A)',Math.round(10*area),0.5,1.6,0.3); blob('rgba(40,60,80,A)',Math.round(8*area),0.4,1.4,0.14); } }
  // AO um Becken: weicher dunkler Saum, danach Becken freistanzen
  const Q=PC.gw/c.wd.gw; const cs=ppt/Q; const m=document.createElement('canvas'); m.width=Wc; m.height=Hc; const mx=m.getContext('2d'); mx.fillStyle='#000';
  for(let j=ly0*Q;j<ly1*Q;j++) for(let i=lx0*Q;i<lx1*Q;i++){ if(i<PC.gw&&j<PC.gh&&PC.cells[j*PC.gw+i]) mx.fillRect((i-lx0*Q)*cs-0.5,(j-ly0*Q)*cs-0.5,cs+1,cs+1); }
  x.save(); x.globalAlpha=id==='alien'?0.5:0.32; x.filter='blur('+Math.round(ppt*0.18)+'px)'; x.drawImage(m,0,0); x.restore(); x.filter='none'; x.globalCompositeOperation='destination-out'; x.drawImage(m,0,0); x.globalCompositeOperation='source-over';
  const t=new THREE.CanvasTexture(cv); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4; const mat=new THREE.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  const pg=new THREE.PlaneGeometry(tw*T,thh*T); pg.rotateX(-Math.PI/2); const pl=new THREE.Mesh(pg,mat); pl.position.set((lx0+tw/2)*T,0.0025,(ly0+thh/2)*T); pl.receiveShadow=true; pl.renderOrder=1; pl.userData.keep=1; grp.add(pl); }
// Hallenbad: Lichtflecken der Fenster, Bodenkram auf freien Kacheln
function hallExtra(c){ const {D,F,g,rr,PC}=c; const {X0,Z0,X1,Z1}=g; const pool=(x,z)=>{ const i=Math.floor(x/T*4), j=Math.floor(z/T*4); return i>=0&&j>=0&&i<PC.gw&&j<PC.gh&&PC.cells[j*PC.gw+i]; };
  const lightM=new THREE.MeshBasicMaterial({color:'#ffe2a8',transparent:true,opacity:0.16,blending:THREE.AdditiveBlending,depthWrite:false});
  for(let x=X0+1.2;x<X1-0.5;x+=2.4){ for(let k=0;k<3;k++){ const z=Z0+0.8+k*0.9; if(pool(x+k*0.35,z)) continue; F.add('flat',lightM,x+k*0.35,0.007,z,0.8,1,0.75,0.35,0,0,[Math.floor((x+k*0.35)/T),Math.floor(z/T)]); } }
  for(let z=Z0+1.2;z<Z1-0.5;z+=2.4){ for(let k=0;k<3;k++){ const x=X0+0.8+k*0.9; if(pool(x,z+k*0.35)) continue; F.add('flat',lightM,x,0.007,z+k*0.35,0.75,1,0.8,-0.35,0,0,[Math.floor(x/T),Math.floor((z+k*0.35)/T)]); } }
  const yel=M('#ffd23f',{roughness:0.5}), drn=M('#5a646c',{metalness:0.6,roughness:0.4}), wet=M('#e8f6ff',{transparent:true,opacity:0.28,roughness:0.02,depthWrite:false}), kb=[M('#ff7a3a',{roughness:0.6}),M('#3a9ad8',{roughness:0.6}),M('#ffd23f',{roughness:0.6})], ball=M('#ff4f6a',{roughness:0.4});
  eachFree(c,(tx,ty)=>{ const r=rr(), x=(tx+0.2+rr()*0.6)*T, z=(ty+0.2+rr()*0.6)*T, tl=[tx,ty];
    if(r<0.14) F.add('disk',wet,x,0.005,z,0.25+rr()*0.35,1,0.18+rr()*0.25,rr()*3,0,0,tl);
    else if(START_EMPTY){ } else if(r<0.2) F.add('cyl',drn,x,0.006,z,0.09,0.01,0.09,0,0,0,tl);
    else if(START_EMPTY){ } else if(r<0.225){ D.add('box',yel,x,0.22,z-0.06,0.28,0.45,0.02,0,-0.25,0,tl); D.add('box',yel,x,0.22,z+0.06,0.28,0.45,0.02,0,0.25,0,tl); }
    else if(r<0.245){ for(let i=0;i<3;i++) D.add('box',kb[(rr()*3)|0],x,0.02+i*0.035,z,0.32,0.03,0.22,rr()*0.3,0,0,tl); }
    else if(r<0.255) D.add('sph',ball,x,0.12,z,0.12,0.12,0.12,0,0,0,tl); }); }
export function buildDeco(wd,th,land,W,grp,upd,PC,o,g){ const D=new IB(), F=new IB(); let sd=hash(wd.id); const rr=()=>{ sd=(sd*16807)%2147483647; return sd/2147483647; };
  const c={wd,th,land,W,grp,upd,PC,o,g,D,F,rr}; lanes(c);
  const f={hallenbad,freibad,strand:beach,alien:beach,liminal}[wd.id]; if(f) f(c); if(wd.id==='hallenbad') hallExtra(c); try{ groundOverlay(c); }catch(e){ console.warn('overlay',e); }
  const n=D.build(grp)+F.build(grp,{cast:false}); return n; }
