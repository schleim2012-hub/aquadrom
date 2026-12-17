// Aquadrom 1.5 – Echte 3D-Menschen
// Modelle: Quaternius „Universal Base Characters“ + „Universal Animation Library 1+2“ (beide CC0 1.0, quaternius.com)
// Anpassung zur Laufzeit: Hautton, Badekleidung/Kleidung per UV-Positionskarte, Körperform per Knochen, Haare, Extras, Foto-Gesicht
import * as THREE from '../lib/three.module.js';
import { GLTFLoader } from '../lib/GLTFLoader.js';
import { MeshoptDecoder } from '../lib/meshopt_decoder.module.js';
import { clone as skClone } from '../lib/SkeletonUtils.js';

const BASE={}; export const CLIPS={}; const HAIR={}; let loading=null, okFlag=false;
export function humansReady(){ return okFlag; }
const PART={ Head:1, neck_01:2, spine_03:3, spine_02:4, spine_01:5, pelvis:6, root:6, clavicle_l:7, clavicle_r:7, upperarm_l:8, upperarm_r:8, lowerarm_l:9, lowerarm_r:9, thigh_l:11, thigh_r:11, calf_l:12, calf_r:12, foot_l:13, foot_r:13, ball_l:13, ball_r:13, ball_leaf_l:13, ball_leaf_r:13 };
const CHILD={ Head:null, neck_01:'Head', spine_03:'neck_01', spine_02:'spine_03', spine_01:'spine_02', pelvis:'spine_01', clavicle_l:'upperarm_l', clavicle_r:'upperarm_r', upperarm_l:'lowerarm_l', upperarm_r:'lowerarm_r', lowerarm_l:'hand_l', lowerarm_r:'hand_r', thigh_l:'calf_l', thigh_r:'calf_r', calf_l:'foot_l', calf_r:'foot_r', foot_l:'ball_l', foot_r:'ball_r' };
function partOf(name){ if(PART[name]) return PART[name]; if(/hand|thumb|index|middle|ring|pinky/.test(name)) return 10; return 6; }
export function loadHumans(base='models/'){ if(loading) return loading; loading=(async()=>{ const L=new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder);
  const [m,f,h,a]=await Promise.all(['body_m','body_f','hair','anims'].map(n=>L.loadAsync(base+n+'.glb')));
  BASE.m=prepBody(m.scene,'m'); BASE.f=prepBody(f.scene,'f');
  for(const c of a.animations){ c.tracks=c.tracks.filter(t=>!/\.scale$/.test(t.name)&&!/^root\.position/.test(t.name)); CLIPS[c.name.replace(/_Armature.*$/,'')]=c; }
  h.scene.updateMatrixWorld(true); for(const o of h.scene.children){ if(/^Hair_/.test(o.name)) HAIR[o.name.replace('Hair_','')]=o; }
  h.scene.traverse(o=>{ if(o.isMesh){ o.material.side=THREE.DoubleSide; o.material.alphaTest=0.45; o.material.transparent=false; } });
  okFlag=true; return true; })(); return loading; }

// ---------- Basis vorbereiten: UV-Karte mit Ruhe-Position, Normale, Körperteil ----------
const MW=512;
function prepBody(scene,g){ scene.updateMatrixWorld(true); let body=null,eyes=null,brows=null;
  scene.traverse(o=>{ if(!o.isMesh) return; const n=o.name.toLowerCase(); if(n.includes('brow')) brows=o; else if(n.includes('eye')) eyes=o; else if(o.isSkinnedMesh) body=o; });
  const bones={}; body.skeleton.bones.forEach(b=>bones[b.name]=b);
  const wp=n=>bones[n].getWorldPosition(new THREE.Vector3());
  // Blickrichtung bestimmen (Augen vor Kopfmitte)
  const eb=new THREE.Box3().setFromObject(eyes), ec=eb.getCenter(new THREE.Vector3()); const hp=wp('Head'); const front=Math.sign(ec.z-hp.z)||1;
  const geo=body.geometry, pos=geo.attributes.position, uv=geo.attributes.uv, nor=geo.attributes.normal, si=geo.attributes.skinIndex, sw=geo.attributes.skinWeight, idx=geo.index;
  const N=pos.count, P=new Float32Array(N*3), NN=new Float32Array(N*3), PT=new Uint8Array(N), SG=new Float32Array(N); const v=new THREE.Vector3(), nm=new THREE.Matrix3().getNormalMatrix(body.matrixWorld);
  let minY=1e9,maxY=-1e9; const segA={}, segB={};
  for(const k in CHILD){ if(!bones[k]) continue; segA[k]=wp(k); segB[k]=CHILD[k]&&bones[CHILD[k]]?wp(CHILD[k]):null; }
  for(let i=0;i<N;i++){ body.getVertexPosition(i,v); v.applyMatrix4(body.matrixWorld); v.x*=front; v.z*=front; P[i*3]=v.x; P[i*3+1]=v.y; P[i*3+2]=v.z; if(v.y<minY)minY=v.y; if(v.y>maxY)maxY=v.y;
    const n=new THREE.Vector3(nor.getX(i),nor.getY(i),nor.getZ(i)).applyMatrix3(nm).normalize(); NN[i*3]=n.x*front; NN[i*3+1]=n.y; NN[i*3+2]=n.z*front;
    let bj=si.getX(i), bw=sw.getX(i); for(let k=1;k<4;k++){ const w=sw.getComponent(i,k); if(w>bw){ bw=w; bj=si.getComponent(i,k); } } const bn=body.skeleton.bones[bj].name; PT[i]=partOf(bn);
    const A=segA[bn], B=segB[bn]; if(A&&B){ const ax=B.x*front-A.x*front, ay=B.y-A.y, az=B.z*front-A.z*front; const L2=ax*ax+ay*ay+az*az; SG[i]=((v.x-A.x*front)*ax+(v.y-A.y)*ay+(v.z-A.z*front)*az)/L2; } }
  // Rasterisieren in UV-Raum
  const MP=new Float32Array(MW*MW*3), MN=new Float32Array(MW*MW*3), MPT=new Uint8Array(MW*MW), MSG=new Float32Array(MW*MW), COV=new Uint8Array(MW*MW);
  const T=idx?idx.count/3:N/3; for(let t=0;t<T;t++){ const a=idx?idx.getX(t*3):t*3, b=idx?idx.getX(t*3+1):t*3+1, c=idx?idx.getX(t*3+2):t*3+2;
    const ax=uv.getX(a)*MW, ay=uv.getY(a)*MW, bx=uv.getX(b)*MW, by=uv.getY(b)*MW, cx=uv.getX(c)*MW, cy=uv.getY(c)*MW; const den=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy); if(Math.abs(den)<1e-9) continue;
    const x0=Math.max(0,Math.floor(Math.min(ax,bx,cx))), x1=Math.min(MW-1,Math.ceil(Math.max(ax,bx,cx))), y0=Math.max(0,Math.floor(Math.min(ay,by,cy))), y1=Math.min(MW-1,Math.ceil(Math.max(ay,by,cy)));
    for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++){ const px=x+0.5, py=y+0.5; const l1=((by-cy)*(px-cx)+(cx-bx)*(py-cy))/den, l2=((cy-ay)*(px-cx)+(ax-cx)*(py-cy))/den, l3=1-l1-l2; if(l1<-0.02||l2<-0.02||l3<-0.02) continue;
      const o=y*MW+x; for(let k=0;k<3;k++){ MP[o*3+k]=P[a*3+k]*l1+P[b*3+k]*l2+P[c*3+k]*l3; MN[o*3+k]=NN[a*3+k]*l1+NN[b*3+k]*l2+NN[c*3+k]*l3; } const best=l1>=l2&&l1>=l3?a:l2>=l3?b:c; MPT[o]=PT[best]; MSG[o]=SG[a]*l1+SG[b]*l2+SG[c]*l3; COV[o]=1; } }
  // Ränder 3px erweitern (Nähte)
  for(let it=0;it<3;it++){ const add=[]; for(let y=1;y<MW-1;y++) for(let x=1;x<MW-1;x++){ const o=y*MW+x; if(COV[o]) continue; for(const d of [1,-1,MW,-MW]){ if(COV[o+d]===1){ add.push([o,o+d]); break; } } } for(const [o,s] of add){ for(let k=0;k<3;k++){ MP[o*3+k]=MP[s*3+k]; MN[o*3+k]=MN[s*3+k]; } MPT[o]=MPT[s]; MSG[o]=MSG[s]; COV[o]=2; } for(const [o] of add) COV[o]=1; }
  // Basistextur
  const img=body.material.map.image; const TW=1024; const tc=document.createElement('canvas'); tc.width=tc.height=TW; const tx=tc.getContext('2d',{willReadFrequently:true}); tx.drawImage(img,0,0,TW,TW); const orig=tx.getImageData(0,0,TW,TW);
  const LM={}; for(const k of ['Head','neck_01','spine_03','spine_02','spine_01','pelvis','thigh_l','calf_l','foot_l','upperarm_l','lowerarm_l','hand_l','clavicle_l']){ const p=wp(k); LM[k]={x:p.x*front,y:p.y,z:p.z*front}; }
  const ecw={x:ec.x*front,y:ec.y,z:ec.z*front};
  // Unterwäsche-Maske & mittlerer Hautton
  const MASK=new Uint8Array(TW*TW); const d=orig.data; let sr=0,sg=0,sb=0,sn=0, mlum=0, mn=0;
  for(let y=0;y<TW;y++) for(let x=0;x<TW;x++){ const o=y*TW+x, m=(y>>1)*MW+(x>>1); if(!COV[m]) continue; const r=d[o*4],gg=d[o*4+1],b=d[o*4+2]; const lum=(0.3*r+0.59*gg+0.11*b)/255; const pt=MPT[m];
    if(lum<0.3&&pt>=3&&pt<=11&&pt!==8&&pt!==9&&pt!==10&&pt!==7){ MASK[o]=1; mlum+=lum; mn++; } else if(pt===1||pt===4||pt===5){ sr+=r; sg+=gg; sb+=b; sn++; } }
  // Maske leicht weichzeichnen/aufräumen (1px schließen)
  const skinAvg=[sr/sn,sg/sn,sb/sn];
  const H0=maxY-minY; const eyesTop=eb.max.y;
  const nrm=body.material.normalMap||null;
  const ms=new THREE.Vector3().setFromMatrixScale(body.matrixWorld).x;
  return { ms, NN, PT, SG, g, scene, body, eyes, brows, bones, front, P, MP, MN, MPT, MSG, COV, orig, MASK, skinAvg, maskLum:mlum/Math.max(1,mn), LM, minY, maxY, H0, eye:ecw, eyeW:(eb.max.x-eb.min.x), eyesTop, nrm, TW };
}

// ---------- Farben & Muster ----------
const hex=h=>{ h=(h||'#888').replace('#',''); if(h.length===3) h=h.split('').map(c=>c+c).join(''); const n=parseInt(h,16); return [(n>>16)&255,(n>>8)&255,n&255]; };
const clamp8=v=>v<0?0:v>255?255:v|0;
const patCache={};
function patData(k,col,col2){ const key=k+col+(col2||''); if(patCache[key]) return patCache[key]; const S=256; const c=document.createElement('canvas'); c.width=c.height=S; const x=c.getContext('2d'); x.fillStyle=col; x.fillRect(0,0,S,S);
  let rs=7; const R=()=>{ rs=(rs*16807)%2147483647; return rs/2147483647; };
  const flower=(cx,cy,r,pc,cc)=>{ for(let w=-1;w<=1;w++) for(let h=-1;h<=1;h++){ const X=cx+w*S, Y=cy+h*S; x.fillStyle=pc; for(let i=0;i<5;i++){ const a=i/5*Math.PI*2; x.beginPath(); x.ellipse(X+Math.cos(a)*r*0.55,Y+Math.sin(a)*r*0.55,r*0.55,r*0.32,a,0,Math.PI*2); x.fill(); } x.fillStyle=cc; x.beginPath(); x.arc(X,Y,r*0.22,0,Math.PI*2); x.fill(); } };
  const leaf=(cx,cy,r,a,lc)=>{ for(let w=-1;w<=1;w++) for(let h=-1;h<=1;h++){ x.save(); x.translate(cx+w*S,cy+h*S); x.rotate(a); x.fillStyle=lc; x.beginPath(); x.ellipse(0,0,r,r*0.38,0,0,Math.PI*2); x.fill(); x.strokeStyle='rgba(0,0,0,0.25)'; x.lineWidth=1.5; x.beginPath(); x.moveTo(-r,0); x.lineTo(r,0); x.stroke(); x.restore(); } };
  if(k==='hawaii'||k==='hawaii2'){ for(let i=0;i<14;i++) leaf(R()*S,R()*S,22+R()*18,R()*6.3,i%2?'#1f7a4a':'#2e9a5a'); for(let i=0;i<9;i++) flower(R()*S,R()*S,18+R()*10,i%3?'#ffffff':(col2||'#ff4f7a'),'#ffd23f'); }
  else if(k==='floral'){ for(let i=0;i<16;i++) flower(R()*S,R()*S,10+R()*9,i%2?'#ff9fd0':'#ffffff',i%2?'#ffffff':'#ffd23f'); }
  else if(k==='stripes'){ x.fillStyle=col2||'#fff'; for(let i=0;i<S;i+=32) x.fillRect(0,i,S,14); }
  else if(k==='dots'){ x.fillStyle=col2||'#fff'; for(let i=0;i<S;i+=32) for(let j=0;j<S;j+=32){ x.beginPath(); x.arc(i+16+((j/32)%2)*16,j+16,6,0,7); x.fill(); } }
  else if(k==='camo'){ for(let i=0;i<40;i++){ x.fillStyle=['#3a4a2a','#5a6a3a','#2a2a1a','#7a7a4a'][i%4]; x.beginPath(); x.ellipse(R()*S,R()*S,20+R()*20,10+R()*14,R()*3,0,7); x.fill(); } }
  const dt=x.getImageData(0,0,S,S).data; patCache[key]=dt; return dt; }

// Kleidungs-Tests: p=part, s=Segment, y,x,z (Ruhepose), L=Landmarks
function garmentHit(k,p,s,X,Y,Z,L,B){ const w=L.spine_01.y, hip=L.thigh_l.y; switch(k){
  case 'shirt': return p===3||p===4||p===5||p===7||(p===8&&s<0.5)||(p===6&&Y>w-0.06*B.H0*0.55)||(p===2&&Y<L.neck_01.y+0.012&&Z<L.neck_01.z+0.02&&false);
  case 'longshirt': return p===3||p===4||p===5||p===7||p===8||(p===9&&s<0.9)||(p===6&&Y>w-0.05);
  case 'shirtTorn': return (p===3||p===4||p===5||p===7||(p===8&&s<0.45)||(p===6&&Y>w-0.05));
  case 'tank': return (p===4||p===5||(p===3&&Math.abs(X)<B.tankX)||(p===6&&Y>w-0.05));
  case 'shorts': return p===6||(p===11&&s<0.42)||(p===5&&Y<w-0.005);
  case 'trunks': return p===6||(p===11&&s<0.25);
  case 'pants': return p===6||p===11||(p===12&&s<0.93)||(p===5&&Y<w-0.005);
  case 'badeanzug': return (p===4||p===5||p===6||(p===3&&Y<L.spine_03.y+0.06&&Math.abs(X)<B.tankX*1.05)||(p===11&&s<0.06));
  case 'kittel': return p===3||p===4||p===5||p===7||(p===8&&s<0.6)||p===6||(p===11&&s<0.7);
  case 'overall': return p===6||p===11||(p===12&&s<0.93)||p===5||p===4||(p===3&&(Math.abs(X)<0.07*B.H0/1.8&&Z>0||Math.abs(Math.abs(X)-0.075*B.H0/1.8)<0.016));
  case 'trench': if(Z>0&&Y>L.spine_02.y-0.02&&(p===3||p===4)&&Math.abs(X)<0.012+(Y-L.spine_02.y+0.02)*0.45) return false; return p===3||p===4||p===5||p===7||p===8||(p===9&&s<0.85)||p===6||p===11||(p===12&&s<0.35);
  case 'towel': return p===6||(p===11&&s<0.55)||(p===5&&Y<w+0.01);
  case 'shoes': return p===13||(p===12&&s>0.88);
  case 'boots': return p===13||(p===12&&s>0.6);
  case 'gloves': return p===10||(p===9&&s>0.8);
  case 'skirt': return p===6||(p===11&&s<0.5); }
  return false; }

// ---------- Textur zusammensetzen ----------
function composeTex(B,spec){ const TW=B.TW; const out=new ImageData(TW,TW); const o8=out.data, d=B.orig.data; const tgt=hex(spec.skin||'#e0ac86'); const ratio=[tgt[0]/B.skinAvg[0],tgt[1]/B.skinAvg[1],tgt[2]/B.skinAvg[2]];
  const L=B.LM; const wear=(spec.wear||[]).map(w=>({...w,rgb:hex(w.c),rgb2:w.c2?hex(w.c2):null,pd:w.pat?patData(w.pat,w.c,w.c2):null}));
  const swim=wear.find(w=>['briefs','bikini','swim'].includes(w.k)); const fkk=spec.fkk; const metal=spec.metal||[]; const zombie=spec.zombie; const H=B.H0; const waist=L.spine_01.y+0.02;
  B.tankX=0.085*H/1.8;
  let seed=1; const rnd=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; };
  for(let y=0;y<TW;y++) for(let x=0;x<TW;x++){ const o=y*TW+x, m=(y>>1)*MW+(x>>1); const i4=o*4; let r=d[i4],g=d[i4+1],b=d[i4+2];
    if(!B.COV[m]){ o8[i4]=r*ratio[0]; o8[i4+1]=g*ratio[1]; o8[i4+2]=b*ratio[2]; o8[i4+3]=255; continue; }
    const p=B.MPT[m], s=B.MSG[m], X=B.MP[m*3], Y=B.MP[m*3+1], Z=B.MP[m*3+2]; const lum=(0.3*r+0.59*g+0.11*b)/255; const mask=B.MASK[o];
    // Haut
    let R=r*ratio[0], G=g*ratio[1], Bb=b*ratio[2];
    if(mask){ const sh=0.97+0.06*(rnd()-0.5); R=tgt[0]*sh; G=tgt[1]*sh; Bb=tgt[2]*sh; }
    if(zombie&&(p===1)){ const ex=Math.abs(Math.abs(X-B.eye.x)-B.eyeW*0.22), ey=Y-B.eye.y; const dd=Math.hypot(ex*1.1,ey*1.6); if(Z>B.eye.z-0.05&&dd<0.03){ const k=1-dd/0.03; R*=1-0.55*k; G*=1-0.5*k; Bb*=1-0.35*k; } }
    if(spec.sunburn&&p===1){ const ex=Math.abs(X-B.eye.x), ey=Y-B.eye.y; if(Z>B.eye.z-0.04&&ex<0.065&&Math.abs(ey)<0.018){ R=R*0.8+tgt[0]*0+60; G=G*1.25+30; Bb=Bb*1.3+30; } }
    // Kleidung (letzte Schicht gewinnt)
    let cloth=null;
    if(mask&&swim){ const top=Y>waist; if(!(fkk==='nackt'||(fkk==='oben'&&top))) cloth=swim; }
    for(const w of wear){ if(w===swim) continue; if(w.k==='tie'){ if((p===3||p===4||p===5)&&Z>0&&Y<L.neck_01.y-0.01&&Y>L.spine_01.y-0.02){ const half=0.011+0.012*(1-(Y-L.spine_01.y)/(L.neck_01.y-L.spine_01.y)); if(Math.abs(X)<half) cloth=w; } continue; }
      if(fkk&&w.swimLike) continue; if(garmentHit(w.k,p,s,X,Y,Z,L,B)){ if(w.k==='shirtTorn'&&((Math.sin(X*170)+Math.sin(Y*130+X*40)+Math.sin(Z*150))>1.6)) continue; cloth=w; } }
    if(cloth){ const base=mask?B.maskLum:0.62; const lw=LOOSE[cloth.k]?0.14:0.42; let sh=0.9+lw*((lum/base)-1); sh=sh<0.62?0.62:sh>1.12?1.12:sh; let cr=cloth.rgb[0],cg=cloth.rgb[1],cb=cloth.rgb[2];
      if(cloth.pd){ const u=((x*1.6)|0)&255, v=((y*1.6)|0)&255; const q=(v*256+u)*4; cr=cloth.pd[q]; cg=cloth.pd[q+1]; cb=cloth.pd[q+2]; }
      if(cloth.k==='towel'){ sh*=0.94+0.12*rnd(); if(Math.abs(((Y*90)%1))<0.08){ cr=cloth.rgb2?cloth.rgb2[0]:cr*0.7; cg=cloth.rgb2?cloth.rgb2[1]:cg*0.7; cb=cloth.rgb2?cloth.rgb2[2]:cb*1.1; } }
      if(cloth.k==='trench'&&Math.abs(Y-L.spine_01.y-0.03)<0.018){ cr*=0.72; cg*=0.72; cb*=0.72; }
      if(cloth.k==='overall'&&p===3&&Math.abs(Math.abs(X)-0.05)<0.008&&Math.abs(Y-L.spine_03.y-0.02)<0.008){ cr=200; cg=200; cb=200; }
      if(cloth.trim&&(cloth.k==='shirt'||cloth.k==='tank')){ const t=hex(cloth.trim); if((p===8&&s>0.42)||(p===3&&Y>L.neck_01.y-0.035)){ cr=t[0]; cg=t[1]; cb=t[2]; } }
      const fab=0.97+0.06*rnd(); R=cr*sh*fab; G=cg*sh*fab; Bb=cb*sh*fab; }
    else if(metal.length){ const side=X<0?'r':'l'; const hit=metal.some(k=>(k==='arm_'+side&&(p===8||p===9||p===10))||(k==='leg_'+side&&(p===11||p===12||p===13))); if(hit){ const panel=((Math.floor(Y*60)+Math.floor(X*60))&1)?1:0.86; const seam=Math.abs((Y*30)%1)<0.06?0.55:1; R=150*panel*seam+lum*80; G=158*panel*seam+lum*80; Bb=172*panel*seam+lum*90; } }
    o8[i4]=clamp8(R); o8[i4+1]=clamp8(G); o8[i4+2]=clamp8(Bb); o8[i4+3]=255; }
  // Brustwarzen bei FKK (dezent)
  if(fkk&&B.g==='f'){ const cy=L.spine_03.y+0.012*H/1.8; for(const sx of [-1,1]){ let bz=-1,bx=0; for(let m=0;m<MW*MW;m++){ if(!B.COV[m]) continue; const p=B.MPT[m]; if(p!==3&&p!==4) continue; const X=B.MP[m*3],Y=B.MP[m*3+1],Z=B.MP[m*3+2]; if(Math.sign(X)!==sx||Math.abs(Y-cy)>0.05) continue; if(Z>bz){ bz=Z; bx=X; B._ny=Y; } }
      paintSpot(B,out,bx,B._ny,bz,0.016*H/1.8,[tgt[0]*0.72,tgt[1]*0.55,tgt[2]*0.55],0.7); } }
  for(const dc of (spec.decals||[])) decal(B,out,dc,spec);
  if(spec.face&&spec.face.img) faceDecal(B,out,spec);
  const c=document.createElement('canvas'); c.width=c.height=TW; c.getContext('2d').putImageData(out,0,0); return c; }
// Normalenkarte: unter lockerer Kleidung Muskeln glätten + Stofffalten
function composeNrm(B,spec){ const loose=(spec.wear||[]).filter(w=>LOOSE[w.k]&&!(spec.fkk&&w.swimLike)); if(!loose.length||!B.nrm||!B.nrm.image) return null;
  if(!B.nrmData){ const im=B.nrm.image; const c=document.createElement('canvas'); c.width=c.height=MW; const x=c.getContext('2d',{willReadFrequently:true}); x.drawImage(im,0,0,MW,MW); B.nrmData=x.getImageData(0,0,MW,MW); }
  const src=B.nrmData.data; const out=new ImageData(MW,MW); const o=out.data; o.set(src); const L=B.LM;
  for(let m=0;m<MW*MW;m++){ if(!B.COV[m]) continue; const p=B.MPT[m], s=B.MSG[m], X=B.MP[m*3], Y=B.MP[m*3+1], Z=B.MP[m*3+2]; let hit=null; for(const w of loose){ if(garmentHit(w.k,p,s,X,Y,Z,L,B)){ hit=w; break; } } if(!hit) continue;
    const k=0.8; const fx=Math.sin(Y*90+Math.sin(X*40)*2)*14, fy=Math.sin(X*70+Y*25)*10; const i=m*4; o[i]=src[i]*(1-k)+(128+fx)*k; o[i+1]=src[i+1]*(1-k)+(128+fy)*k; o[i+2]=src[i+2]*(1-k)+250*k; }
  const c=document.createElement('canvas'); c.width=c.height=MW; c.getContext('2d').putImageData(out,0,0); return c; }
function paintSpot(B,out,cx,cy,cz,rad,col,al){ const TW=B.TW,o8=out.data; for(let y=0;y<TW;y++) for(let x=0;x<TW;x++){ const m=(y>>1)*MW+(x>>1); if(!B.COV[m]) continue; const dx=B.MP[m*3]-cx, dy=B.MP[m*3+1]-cy, dz=B.MP[m*3+2]-cz; const dd=Math.sqrt(dx*dx+dy*dy+dz*dz); if(dd>rad) continue; const k=al*Math.min(1,(1-dd/rad)*2.2); const i=(y*TW+x)*4; o8[i]=o8[i]*(1-k)+col[0]*k; o8[i+1]=o8[i+1]*(1-k)+col[1]*k; o8[i+2]=o8[i+2]*(1-k)+col[2]*k; } }
// Planare Projektion eines Bildes (Canvas) auf die Figur: front=+1 Brust, -1 Rücken
function project(B,out,img,cx,cy,w,h,front,parts,fade=0.25,zmin=-9){ const iw=img.width, ih=img.height; const id=img.getContext('2d').getImageData(0,0,iw,ih).data; const TW=B.TW,o8=out.data;
  for(let y=0;y<TW;y++) for(let x=0;x<TW;x++){ const m=(y>>1)*MW+(x>>1); if(!B.COV[m]) continue; const p=B.MPT[m]; if(parts&&!parts.includes(p)) continue; const nz=B.MN[m*3+2]*front; if(nz<0.05) continue; if(B.MP[m*3+2]*front<zmin) continue;
    const u=(B.MP[m*3]*front-cx*front)/w+0.5, v=0.5-(B.MP[m*3+1]-cy)/h; if(u<0||u>=1||v<0||v>=1) continue; const sx=(u*iw)|0, sy=(v*ih)|0; const q=(sy*iw+sx)*4; let a=id[q+3]/255; if(a<=0) continue; a*=Math.min(1,(nz-0.05)/fade);
    const i=(y*TW+x)*4; o8[i]=o8[i]*(1-a)+id[q]*a; o8[i+1]=o8[i+1]*(1-a)+id[q+1]*a; o8[i+2]=o8[i+2]*(1-a)+id[q+2]*a; } }
function decal(B,out,dc,spec){ const L=B.LM, H=B.H0/1.8; const c=document.createElement('canvas'); const k=typeof dc==='string'?dc.split(':'):[dc.k,dc.t]; const kind=k[0], txt=k[1]||'';
  if(kind==='smiley'){ c.width=c.height=128; const x=c.getContext('2d'); x.fillStyle='#ffd23f'; x.beginPath(); x.arc(64,64,58,0,7); x.fill(); x.lineWidth=6; x.strokeStyle='#1a1a1a'; x.stroke(); x.fillStyle='#1a1a1a'; x.beginPath(); x.ellipse(44,50,7,11,0,0,7); x.ellipse(84,50,7,11,0,0,7); x.fill(); x.lineWidth=8; x.lineCap='round'; x.beginPath(); x.arc(64,66,32,0.2*Math.PI,0.8*Math.PI); x.stroke();
    project(B,out,c,0,L.spine_03.y-0.045*H,0.15*H,0.15*H,1,[3,4,5]); }
  else if(kind==='tag'){ c.width=160; c.height=64; const x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(4,4,152,56); x.lineWidth=5; x.strokeStyle='#1a1a1a'; x.strokeRect(4,4,152,56); x.fillStyle='#1a1a1a'; x.font='bold 40px sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(txt,80,34);
    project(B,out,c,-0.07*H,L.spine_03.y+0.075*H,0.085*H,0.034*H,1,[3,7]); }
  else if(kind==='back'||kind==='front'){ c.width=512; c.height=128; const x=c.getContext('2d'); x.fillStyle=dc.col||'#ffd23f'; x.font='900 96px sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(txt,256,66);
    if(kind==='back') project(B,out,c,0,L.spine_03.y+0.01*H,0.30*H,0.075*H,-1,[3,4,7]); else project(B,out,c,0,L.spine_02.y+0.03*H,0.24*H,0.06*H,1,[3,4]); }
  else if(kind==='cross'){ c.width=c.height=64; const x=c.getContext('2d'); x.fillStyle='#e02020'; x.fillRect(22,6,20,52); x.fillRect(6,22,52,20); project(B,out,c,0.07*H,L.spine_03.y+0.02*H,0.07*H,0.07*H,1,[3]); }
  else if(kind==='pearls'){ const TW=B.TW,o8=out.data; for(let y=0;y<TW;y++) for(let xx=0;xx<TW;xx++){ const m=(y>>1)*MW+(xx>>1); if(!B.COV[m]) continue; const p=B.MPT[m]; if(p!==3&&p!==2) continue; const X=B.MP[m*3],Y=B.MP[m*3+1],Z=B.MP[m*3+2]; if(Z<L.neck_01.z-0.02) continue; const ty=L.neck_01.y-0.025*H-0.03*H*Math.cos(Math.min(1.5,Math.abs(X)/(0.06*H))); const dd=Math.abs(Y-ty); if(dd<0.009*H&&Math.abs(X)<0.075*H){ const bead=Math.abs(((X/(0.017*H))%1+1)%1-0.5)*2; const sh=1-0.5*bead*bead; const i=(y*TW+xx)*4; o8[i]=240*sh+10; o8[i+1]=236*sh+10; o8[i+2]=226*sh+12; } } } }
function faceDecal(B,out,spec){ const F=spec.face; const img=F.img; const H=B.H0/1.8; const eyeY=B.eye.y; const fw=(0.165*H)*(F.s||1), fh=fw*1.28; const cx=B.eye.x+(F.dx||0)*fw, cy=eyeY-0.012*H+(F.dy||0)*fh;
  // Bild drehen/Helligkeit vorbereiten
  const c=document.createElement('canvas'); c.width=img.width; c.height=img.height; const x=c.getContext('2d'); x.translate(c.width/2,c.height/2); x.rotate((F.rot||0)*Math.PI/180); x.translate(-c.width/2,-c.height/2); x.filter='brightness('+(F.bright||1)+') saturate('+(F.sat||1)+')'; x.drawImage(img,0,0); x.filter='none';
  project(B,out,c,cx,cy,fw,fh,1,[1,2],0.35,B.LM.Head.z-0.01); }

// ---------- Körperform per Vertex-Verschiebung (Bauch, Speck, weniger Superhelden-Muskeln, lockere Kleidung) ----------
const LOOSE={ shirt:0.007, longshirt:0.008, shirtTorn:0.006, kittel:0.012, overall:0.012, trench:0.018, towel:0.014, shorts:0.008, pants:0.008, skirt:0.01 };
function morph(B,spec){ const sh=spec.shape||{}; const g=B.g; const slim=sh.muscle?0:(sh.slim??1); const loose=(spec.wear||[]).filter(w=>LOOSE[w.k]&&!(spec.fkk&&w.swimLike));
  const fat=sh.fat||0, bel=sh.belly||0; const geo=B.body.geometry.clone(); const pos=geo.attributes.position, nor=geo.attributes.normal; const s=1/B.ms; const L=B.LM; const H=B.H0/1.8;
  const by=(L.spine_01.y+L.pelvis.y)/2+0.02*H; B.tankX=0.085*H;
  for(let i=0;i<pos.count;i++){ const X=B.P[i*3],Y=B.P[i*3+1],Z=B.P[i*3+2], nx=B.NN[i*3], nz=B.NN[i*3+2]; const p=B.PT[i], sg=B.SG[i]; let a=0;
    const torso=p>=3&&p<=6;
    if(torso||p===11){ const gy=Math.exp(-Math.pow((Y-by)/(0.15*H),2)); const front=Math.max(0,(nz+0.35)/1.35); a+=(fat*1.1+bel)*0.075*H*gy*front*front; a+=(fat*0.035+bel*0.012)*H*gy; }
    if(fat){ if(torso) a+=0.018*fat*H; if(p===11) a+=0.022*fat*H*(1-sg*0.6); if(p===8||p===9) a+=0.01*fat*H; if(p===2) a+=0.02*fat*H; if(p===1&&Y<B.eye.y-0.05*H&&Z>B.eye.z-0.1) a+=0.008*fat*H; }
    if(slim){ if(p===8) a-=0.011*slim*H; if(p===9) a-=0.006*slim*H; if(p===7) a-=0.006*slim*H; if(p===3&&g==='m'&&nz>0.3) a-=0.006*slim*H; if(p===11) a-=0.006*slim*H*(g==='f'?1:0.5); if(p===12) a-=0.004*slim*H; if(p===2) a-=0.004*slim*H; }
    if(sh.age&&p===3&&nz>0.2&&Y<L.spine_03.y) a+=0.006*sh.age*H;
    for(const w of loose){ if(garmentHit(w.k,p,sg,X,Y,Z,L,B)) { a+=LOOSE[w.k]*H; break; } }
    if(a!==0) pos.setXYZ(i,pos.getX(i)+nor.getX(i)*a*s,pos.getY(i)+nor.getY(i)*a*s,pos.getZ(i)+nor.getZ(i)*a*s); }
  pos.needsUpdate=true; geo.computeBoundingSphere(); return geo; }

// ---------- Figur bauen ----------
const HAIRSTYLE={ kurz:'SimpleParted', lang:'Long', dutt:'Buns', glatze:null, stoppel:'Buzzed', stoppelF:'BuzzedFemale' };
export function makeHuman(spec){ const g=spec.g||(['frau','oma','daemonin'].includes(spec.body)?'f':'m'); const B=BASE[g]; if(!B) return null;
  const inner=skClone(B.scene); let body=null,eyes=null,brows=null; inner.traverse(o=>{ if(!o.isMesh) return; const n=o.name.toLowerCase(); if(n.includes('brow')) brows=o; else if(n.includes('eye')) eyes=o; else if(o.isSkinnedMesh) body=o; });
  const bones={}; body.skeleton.bones.forEach(b=>bones[b.name]=b);
  const mg=morph(B,spec); if(mg) body.geometry=mg;
  const tex=new THREE.CanvasTexture(composeTex(B,spec)); tex.colorSpace=THREE.SRGBColorSpace; tex.flipY=false; tex.anisotropy=4;
  const metalOn=(spec.metal||[]).length>0;
  const nc=composeNrm(B,spec); let nmap=B.nrm; if(nc){ nmap=new THREE.CanvasTexture(nc); nmap.flipY=false; nmap.colorSpace=THREE.NoColorSpace; }
  body.material=new THREE.MeshStandardMaterial({ map:tex, normalMap:nmap, normalScale:new THREE.Vector2(spec.shape&&spec.shape.muscle?0.85:0.5,spec.shape&&spec.shape.muscle?0.85:0.5), roughness:spec.oil?0.32:0.6, metalness:0 });
  body.castShadow=true; body.receiveShadow=true; body.frustumCulled=false;
  if(spec.face&&spec.face.img){ if(eyes) eyes.visible=false; if(brows) brows.visible=false; }
  if(brows){ brows.material=brows.material.clone(); brows.material.color=new THREE.Color(spec.brow||(spec.hair&&spec.hair.c)||'#3a2a1a'); }
  if(eyes&&spec.eyesGlow){ eyes.material=new THREE.MeshStandardMaterial({color:spec.eyesGlow,emissive:spec.eyesGlow,emissiveIntensity:1.6}); }
  if(B.front<0) inner.rotation.y=Math.PI;
  const root=new THREE.Group(); root.add(inner); const sc=(spec.h||1)*1/B.H0; inner.scale.setScalar(sc*(spec.bodyScale||1)); root.userData.H=B.H0*sc;
  // Körperform
  const sh=spec.shape||{}; const S3=(n,a,bb,c)=>{ if(bones[n]) bones[n].scale.set(a,bb,c); };
  const fat=sh.fat||0, mus=sh.muscle||0, bel=sh.belly||0;
  if(fat||bel){ const a=1+0.26*fat+0.12*bel, z=1+0.36*fat+0.2*bel; S3('spine_01',a,1,z); S3('spine_02',1+0.12*fat,1,1+0.1*fat); S3('spine_03',1/(1+0.12*fat)*(1+0.04*fat),1,1/(1+0.1*fat)); S3('pelvis',1+0.1*fat,1,1+0.12*fat); S3('thigh_l',(1+0.1*fat)/(1+0.1*fat),1,1); S3('thigh_r',1,1,1); }
  if(mus){ for(const s of ['l','r']){ S3('upperarm_'+s,1+0.16*mus,1,1+0.16*mus); S3('lowerarm_'+s,(1+0.1*mus)/(1+0.16*mus),1,(1+0.1*mus)/(1+0.16*mus)); S3('hand_'+s,1/(1+0.1*mus),1,1/(1+0.1*mus)); S3('clavicle_'+s,1+0.06*mus,1,1+0.06*mus); S3('thigh_'+s,1+0.08*mus,1,1+0.08*mus); S3('calf_'+s,1/(1+0.08*mus)*(1+0.05*mus),1,1/(1+0.08*mus)*(1+0.05*mus)); } S3('spine_03',1+0.1*mus,1,1+0.08*mus); S3('neck_01',1/(1+0.1*mus)*(1+0.12*mus),1,1/(1+0.08*mus)*(1+0.1*mus)); }
  // Haare
  const head=bones.Head; const restInv=new THREE.Matrix4();
  { const bh=B.bones.Head; bh.updateMatrixWorld(true); restInv.copy(bh.matrixWorld).invert(); }
  const addRest=(obj,mw)=>{ const m=new THREE.Matrix4().multiplyMatrices(restInv,mw); m.decompose(obj.position,obj.quaternion,obj.scale); head.add(obj); };
  const hs=spec.hair&&spec.hair.s; const hc=new THREE.Color((spec.hair&&spec.hair.c)||'#3a2a1a');
  const addHair=(name,col,glow)=>{ const src=HAIR[name]; if(!src) return; const cl=src.clone(true); cl.traverse(o=>{ if(o.isMesh){ o.material=o.material.clone(); o.material.color=col.clone(); if(glow){ o.material.emissive=new THREE.Color(glow); o.material.emissiveIntensity=0.55; } o.castShadow=true; } }); src.updateMatrixWorld(true); addRest(cl,src.matrixWorld); };
  if(hs&&!spec.cap) addHair(hs,hc,spec.hair.glow);
  if(spec.beard) addHair('Beard',new THREE.Color(spec.beard));
  // Extras an Knochen
  for(const e of (spec.extras||[])) extra(e,bones,B,addRest,spec);
  const mixer=new THREE.AnimationMixer(inner);
  const h={ root, inner, body, bones, mixer, spec, g, B, act:null, tex };
  return h; }
function sm(col,o={}){ return new THREE.MeshStandardMaterial({color:col,roughness:o.r??0.5,metalness:o.m??0,emissive:o.e||0x000000,emissiveIntensity:o.ei??1,transparent:!!o.op,opacity:o.op??1}); }
function extra(e,bones,B,addRest,spec){ const [k,arg]=e.split(':'); const L=B.LM, H=B.H0/1.8, hy=B.eye.y, hz=B.eye.z; const hb=B.bones.Head; const hw=new THREE.Vector3(); hb.getWorldPosition(hw);
  const at=(mesh,x,y,z,parent='Head')=>{ const m=new THREE.Matrix4(); mesh.updateMatrix(); const pw=new THREE.Matrix4().makeTranslation(x*B.front,y,z*B.front).multiply(new THREE.Matrix4().makeRotationY(B.front<0?Math.PI:0)).multiply(mesh.matrix);
      const pb=B.bones[parent]; pb.updateMatrixWorld(true); const inv=new THREE.Matrix4().copy(pb.matrixWorld).invert(); const mm=new THREE.Matrix4().multiplyMatrices(inv,pw); const o=new THREE.Group(); o.add(mesh); mesh.position.set(0,0,0); mesh.rotation.set(0,0,0); mesh.scale.set(1,1,1); mm.decompose(o.position,o.quaternion,o.scale);
      // Rotation/Skalierung des Meshes erhalten
      const keep=new THREE.Matrix4().copy(pw); o.matrixAutoUpdate=true; bones[parent].add(o); o.traverse(q=>{ if(q.isMesh){ q.castShadow=true; } }); return o; };
  const grp=()=>new THREE.Group();
  const top=B.maxY;
  if(k==='brille'||k==='sonnenbrille'){ const g=grp(); const lens=sm(k==='brille'?'#a0c8e0':'#101418',{r:0.15,m:0.3,op:k==='brille'?0.35:0.92}); const fr=sm(k==='brille'?'#c09050':'#111',{r:0.3,m:0.6});
    for(const s of [-1,1]){ const l=new THREE.Mesh(new THREE.CylinderGeometry(0.019*H,0.019*H,0.004,20),lens); l.rotation.x=Math.PI/2; l.scale.set(1.25,1,0.9); l.position.set(s*0.032*H,0,0); g.add(l); const ring=new THREE.Mesh(new THREE.TorusGeometry(0.02*H,0.0025*H,6,20),fr); ring.scale.set(1.2,0.9,1); ring.position.set(s*0.032*H,0,0.001); g.add(ring); const arm=new THREE.Mesh(new THREE.BoxGeometry(0.003*H,0.003*H,0.09*H),fr); arm.position.set(s*0.058*H,0.004,-0.045*H); g.add(arm); }
    const br=new THREE.Mesh(new THREE.BoxGeometry(0.02*H,0.003*H,0.003*H),fr); br.position.set(0,0.004,0.001); g.add(br); const up=arg==='kopf'?0.075*H:0; at(g,B.eye.x,hy+up,hz+0.022*H+(arg==='kopf'?-0.02*H:0)); }
  else if(k==='kappe'){ // Badekappe
    const m=new THREE.Mesh(new THREE.SphereGeometry(0.104*H,28,16,0,Math.PI*2,0,Math.PI*0.52),sm(arg||'#ff7fb0',{r:0.35})); m.scale.set(0.98,1.02,1.12); m.position.set(0,0,0); m.rotation.x=-0.25; at(m,B.eye.x,hy-0.003*H,hz-0.075*H);
    // Gummi-Blüten
    for(let i=0;i<7;i++){ const f=new THREE.Mesh(new THREE.SphereGeometry(0.012*H,8,6),sm(i%2?'#ffffff':'#ff4f9a',{r:0.4})); const a=i/7*Math.PI*2; f.position.set(Math.cos(a)*0.07*H,0.0,Math.sin(a)*0.07*H); const gg=grp(); gg.add(f); at(gg,B.eye.x,hy+0.08*H,hz-0.08*H); } }
  else if(k==='basecap'){ const g=grp(); const c=sm(arg||'#c8282a',{r:0.7}); const dome=new THREE.Mesh(new THREE.SphereGeometry(0.1*H,24,12,0,Math.PI*2,0,Math.PI*0.5),c); dome.scale.set(1,0.78,1.08); g.add(dome); const brim=new THREE.Mesh(new THREE.CylinderGeometry(0.075*H,0.075*H,0.006*H,24,1,false,-Math.PI/2,Math.PI),c); brim.position.set(0,0.004,0.07*H); brim.scale.set(1,1,1.1); g.add(brim); at(g,B.eye.x,hy+0.035*H,hz-0.07*H); }
  else if(k==='fedora'){ const g=grp(); const c=sm(arg||'#6a4a30',{r:0.8}); const crown=new THREE.Mesh(new THREE.CylinderGeometry(0.085*H,0.1*H,0.1*H,24),c); crown.position.y=0.05*H; g.add(crown); const brim=new THREE.Mesh(new THREE.CylinderGeometry(0.17*H,0.17*H,0.008*H,28),c); g.add(brim); const band=new THREE.Mesh(new THREE.CylinderGeometry(0.101*H,0.101*H,0.022*H,24),sm('#2a1a10')); band.position.y=0.014*H; g.add(band); g.rotation.x=-0.08; at(g,B.eye.x,hy+0.065*H,hz-0.07*H); }
  else if(k==='kopftuch'){ const m=new THREE.Mesh(new THREE.SphereGeometry(0.106*H,24,14,0,Math.PI*2,0,Math.PI*0.56),sm(arg||'#e04848',{r:0.8})); m.scale.set(1,1,1.1); m.rotation.x=-0.35; at(m,B.eye.x,hy+0.005*H,hz-0.08*H); }
  else if(k==='hoerner'||k==='hoerner_klein'){ const s=k==='hoerner'?1:0.65; for(const sx of [-1,1]){ const pts=[]; for(let i=0;i<=8;i++){ const t=i/8; pts.push(new THREE.Vector3(sx*(0.0+0.05*t)*H*s,(0.0+0.07*t*t+0.02*t)*H*s,-0.01*t*H)); } const cv=new THREE.CatmullRomCurve3(pts); const geo=new THREE.TubeGeometry(cv,12,0.014*H*s,10,false); const p=geo.attributes.position; // verjüngen
      const m=new THREE.Mesh(geo,sm(k==='hoerner'?'#2a1a14':'#f4e8d0',{r:0.35})); const cone=new THREE.Mesh(new THREE.ConeGeometry(0.014*H*s,0.04*H*s,10),m.material); const e=pts[8]; cone.position.copy(e); cone.lookAt(e.clone().add(pts[8].clone().sub(pts[7]))); cone.rotateX(Math.PI/2); const g=grp(); g.add(m); g.add(cone); at(g,B.eye.x+sx*0.045*H,hy+0.07*H,hz-0.05*H); } }
  else if(k==='schwanz'){ const pts=[]; for(let i=0;i<=10;i++){ const t=i/10; pts.push(new THREE.Vector3(Math.sin(t*3)*0.06*H,-0.05*H-t*0.22*H+t*t*0.2*H,-0.02*H-t*0.22*H)); } const geo=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,0.012*H,8,false); const m=new THREE.Mesh(geo,sm(spec.skin||'#d84a3a',{r:0.5})); const tip=new THREE.Mesh(new THREE.ConeGeometry(0.03*H,0.06*H,4),sm('#2a1a14')); tip.position.copy(pts[10]); tip.rotation.x=-1.0; const g=grp(); g.add(m); g.add(tip); at(g,0,L.pelvis.y,L.pelvis.z-0.09*H,'pelvis'); }
  else if(k==='tentakelbart'){ const g=grp(); const mat=sm(arg||'#8a5ad8',{r:0.35}); const sm2=sm('#e0c8ff',{r:0.4}); for(let i=0;i<7;i++){ const a=(i/6-0.5)*1.7; const L0=(0.09+0.05*Math.cos(a*1.3))*H; const pts=[]; for(let j=0;j<=10;j++){ const t=j/10; pts.push(new THREE.Vector3(Math.sin(a)*0.045*H+Math.sin(a)*t*0.03*H+Math.sin(t*5+i)*0.012*H,-t*L0,0.01*H+t*0.03*H*Math.cos(a)-t*t*0.02*H)); } const geo=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),16,0.011*H,8,false); const p=geo.attributes.position; const ctr=new THREE.Vector3();
      // spitz zulaufen
      for(let q=0;q<p.count;q++){ const seg=Math.floor(q/9)/16; const c0=new THREE.CatmullRomCurve3(pts).getPoint(Math.min(1,seg)); ctr.set(p.getX(q),p.getY(q),p.getZ(q)).sub(c0).multiplyScalar(1-0.75*seg).add(c0); p.setXYZ(q,ctr.x,ctr.y,ctr.z); } geo.computeVertexNormals(); g.add(new THREE.Mesh(geo,mat));
      for(let j=2;j<9;j+=2){ const s=new THREE.Mesh(new THREE.SphereGeometry(0.0045*H,6,4),sm2); const pp=pts[j]; s.position.set(pp.x,pp.y,pp.z+0.009*H); g.add(s); } }
    at(g,B.eye.x,hy-0.045*H,hz-0.005*H); }
  else if(k==='cyberauge'){ const g=grp(); const ring=new THREE.Mesh(new THREE.CylinderGeometry(0.022*H,0.022*H,0.012*H,16),sm('#8a929c',{r:0.25,m:0.9})); ring.rotation.x=Math.PI/2; g.add(ring); const lens=new THREE.Mesh(new THREE.SphereGeometry(0.014*H,12,8),sm('#ff2020',{e:'#ff2020',ei:2.2})); lens.position.z=0.006*H; g.add(lens); at(g,B.eye.x-0.032*H,hy,hz+0.012*H); }
  else if(k==='antenne'){ const g=grp(); const st=new THREE.Mesh(new THREE.CylinderGeometry(0.003*H,0.003*H,0.12*H,6),sm('#9aa0a8',{m:0.9,r:0.3})); st.position.y=0.06*H; g.add(st); const bl=new THREE.Mesh(new THREE.SphereGeometry(0.01*H,10,8),sm('#40ff80',{e:'#40ff80',ei:2})); bl.position.y=0.125*H; g.add(bl); g.rotation.z=0.3; at(g,B.eye.x+0.05*H,hy+0.08*H,hz-0.08*H); }
  else if(k==='pfeife'){ const g=grp(); const w=new THREE.Mesh(new THREE.BoxGeometry(0.03*H,0.014*H,0.014*H),sm('#d0d4d8',{m:0.9,r:0.25})); w.position.set(0,-0.15*H,0.07*H); g.add(w); const cord=new THREE.Mesh(new THREE.TorusGeometry(0.068*H,0.0025*H,4,24,Math.PI),sm('#ff3030')); cord.rotation.z=Math.PI; cord.rotation.x=-0.5; cord.position.set(0,-0.085*H,0.02*H); g.add(cord); at(g,0,L.neck_01.y,L.neck_01.z,'neck_01'); }
  else if(k==='ohrstoepsel'){ const g=grp(); const e=new THREE.Mesh(new THREE.SphereGeometry(0.008*H,8,6),sm('#202020',{r:0.3})); g.add(e); const coil=new THREE.Mesh(new THREE.TorusGeometry(0.02*H,0.0015*H,4,16),sm('#e0e0e0',{op:0.7})); coil.position.set(0,-0.03*H,-0.01*H); coil.rotation.y=Math.PI/2; g.add(coil); at(g,B.eye.x+0.075*H,hy-0.01*H,hz-0.075*H); }
  else if(k==='fernglas'){ const g=grp(); const m=sm('#1a1a1a',{r:0.4}); for(const s of [-1,1]){ const t=new THREE.Mesh(new THREE.CylinderGeometry(0.018*H,0.022*H,0.07*H,12),m); t.rotation.x=Math.PI/2; t.position.x=s*0.022*H; g.add(t); } const strap=new THREE.Mesh(new THREE.TorusGeometry(0.07*H,0.003*H,4,20,Math.PI),sm('#3a2a1a')); strap.rotation.z=Math.PI; strap.position.set(0,0.07*H,-0.02*H); g.add(strap); at(g,0,L.spine_03.y-0.02*H,L.spine_03.z+0.11*H,'spine_03'); }
  else if(k==='schwimmfluegel'){ for(const s of ['l','r']){ const m=new THREE.Mesh(new THREE.TorusGeometry(0.04*H,0.022*H,10,18),sm('#ff8a20',{r:0.3})); const ua=B.bones['upperarm_'+s], la=B.bones['lowerarm_'+s]; const a=new THREE.Vector3(), b=new THREE.Vector3(); ua.getWorldPosition(a); la.getWorldPosition(b); const mid=a.clone().lerp(b,0.55); const dir=b.clone().sub(a).normalize(); m.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),dir); m.position.set(0,0,0); const gg=grp(); gg.add(m); at(gg,mid.x*B.front,mid.y,mid.z*B.front,'upperarm_'+s); } }
  else if(k==='kamera'){ const g=grp(); const bd=new THREE.Mesh(new THREE.BoxGeometry(0.07*H,0.045*H,0.035*H),sm('#222',{r:0.4})); g.add(bd); const ln=new THREE.Mesh(new THREE.CylinderGeometry(0.016*H,0.016*H,0.03*H,14),sm('#111',{r:0.2,m:0.5})); ln.rotation.x=Math.PI/2; ln.position.z=0.03*H; g.add(ln); const strap=new THREE.Mesh(new THREE.TorusGeometry(0.075*H,0.003*H,4,20,Math.PI),sm('#c02020')); strap.rotation.z=Math.PI; strap.position.set(0,0.075*H,-0.02*H); g.add(strap); at(g,0,L.spine_02.y+0.01*H,L.spine_02.z+0.12*H,'spine_03'); }
  else if(k==='drittauge'){ const g=grp(); const w=new THREE.Mesh(new THREE.SphereGeometry(0.017*H,14,10),sm('#ffffff',{r:0.2})); g.add(w); const p=new THREE.Mesh(new THREE.SphereGeometry(0.008*H,10,8),sm('#20c080',{e:'#108040',ei:0.6})); p.position.z=0.012*H; g.add(p); at(g,B.eye.x,hy+0.045*H,hz+0.004*H); }
}

// ---------- Posen ----------
const ANIM={ walk:'Walk_Loop', stand:'Idle_Loop', wave:'Idle_Loop', talk:'Idle_Talking_Loop', eat:'Consume', shower:'Idle_Loop', scared:'Hit_Chest', igitt:'Idle_No_Loop', cheer:'Dance_Loop', swim:'Swim_Fwd_Loop', planschen:'Swim_Idle_Loop', tub:'Sitting_Idle_Loop', sit:'Sitting_Talking_Loop', bomb:'Jump_Loop', peek:'Crouch_Idle_Loop', mop:'Push_Loop', repair:'Fixing_Kneeling', whistle:'Consume', guard:'Idle_FoldArms_Loop', push:'Push_Loop', lie:'LayToIdle', jog:'Jog_Fwd_Loop', sprint:'Sprint_Loop', aerobic:'Dance_Loop', yes:'Yes', phone:'Idle_TalkingPhone_Loop', crawl:'Crouch_Fwd_Loop', roll:'Roll', water:'Farm_Watering', jumpstart:'Jump_Start', carry:'Walk_Carry_Loop', punch:'Punch_Jab', die:'Death01', interact:'Interact', call:'Idle_Rail_Call', zwalk:'Zombie_Walk_Fwd_Loop', zidle:'Zombie_Idle_Loop' };
export function clipFor(anim,spec){ let n=ANIM[anim]||anim; if(spec&&spec.zombie){ if(anim==='walk') n='Zombie_Walk_Fwd_Loop'; if(anim==='stand') n='Zombie_Idle_Loop'; } if(spec&&spec.guard&&anim==='stand') n='Idle_FoldArms_Loop'; return CLIPS[n]?n:'Idle_Loop'; }
const _q=new THREE.Quaternion(), _v1=new THREE.Vector3(), _v2=new THREE.Vector3(), _v3=new THREE.Vector3(), _pq=new THREE.Quaternion();
// Knochen so drehen, dass er (Richtung zum Kind) in Weltrichtung dir zeigt (dir im Figurenraum: +z vorn, +y oben, +x links der Figur)
function aim(h,bn,cn,dir,k=1){ const b=h.bones[bn], c=h.bones[cn]; if(!b||!c) return; h.root.updateMatrixWorld(true); b.getWorldPosition(_v1); c.getWorldPosition(_v2); const cur=_v2.sub(_v1).normalize();
  const tq=h.root.getWorldQuaternion(new THREE.Quaternion()); const want=_v3.copy(dir).normalize().applyQuaternion(tq);
  const dq=new THREE.Quaternion().setFromUnitVectors(cur,want); if(k<1) dq.slerp(new THREE.Quaternion(),1-k); b.parent.getWorldQuaternion(_pq); const bw=b.getWorldQuaternion(new THREE.Quaternion()); const nw=dq.multiply(bw); b.quaternion.copy(_pq.invert().multiply(nw)); b.updateMatrixWorld(true); }
export function poseHuman(h,anim,t,v=0){ const name=clipFor(anim,h.spec); const clip=CLIPS[name]; const m=h.mixer; if(h.act!==name){ m.stopAllAction(); const a=m.clipAction(clip); a.play(); h.action=a; h.act=name; }
  let tt=t; if(anim==='lie') tt=0.0; if(anim==='bomb') tt=0.35; if(anim==='repair') tt=0.3+t*0.4;
  h.action.time=(((tt%1)+1)%1)*clip.duration; m.update(0); h.inner.updateMatrixWorld(true);
  const sx=h.B.front;
  if(anim==='wave'){ const w=Math.sin(t*Math.PI*2); aim(h,'upperarm_r','lowerarm_r',new THREE.Vector3(-0.9,0.35,0.2)); aim(h,'lowerarm_r','hand_r',new THREE.Vector3(-0.15+0.45*w,1,0.25)); }
  if(anim==='shower'){ const w=Math.sin(t*Math.PI*2)*0.15; aim(h,'upperarm_r','lowerarm_r',new THREE.Vector3(-0.7,0.6,0.25)); aim(h,'lowerarm_r','hand_r',new THREE.Vector3(0.6,0.5+w,-0.1)); aim(h,'upperarm_l','lowerarm_l',new THREE.Vector3(0.7,0.6,0.25)); aim(h,'lowerarm_l','hand_l',new THREE.Vector3(-0.6,0.5-w,-0.1)); }
  if(anim==='cheer'&&v){ aim(h,'upperarm_r','lowerarm_r',new THREE.Vector3(-0.3,1,0.1)); aim(h,'upperarm_l','lowerarm_l',new THREE.Vector3(0.3,1,0.1)); }
  if(anim==='aerobic'){ const w=Math.sin(t*Math.PI*2); aim(h,'upperarm_r','lowerarm_r',new THREE.Vector3(-0.8,0.3+0.7*w,0.1)); aim(h,'upperarm_l','lowerarm_l',new THREE.Vector3(0.8,0.3-0.7*w,0.1)); }
  if(anim==='bomb'){ aim(h,'thigh_l','calf_l',new THREE.Vector3(0.1,0.2,1)); aim(h,'thigh_r','calf_r',new THREE.Vector3(-0.1,0.2,1)); aim(h,'calf_l','foot_l',new THREE.Vector3(0,-1,-0.2)); aim(h,'calf_r','foot_r',new THREE.Vector3(0,-1,-0.2)); aim(h,'upperarm_l','lowerarm_l',new THREE.Vector3(0.2,-0.3,1)); aim(h,'upperarm_r','lowerarm_r',new THREE.Vector3(-0.2,-0.3,1)); }
  h.root.updateMatrixWorld(true); }
// 1.5: leichter Klon (teilt Geometrie/Textur, eigenes Skelett) – für viele Figuren in der Ego-Sicht
export function cloneHuman(h){ const root=skClone(h.root); const inner=root.children[0]; const bones={}; let body=null; root.traverse(o=>{ if(o.isBone) bones[o.name]=o; if(o.isSkinnedMesh&&!body&&o.material===h.body.material) body=o; }); return { root, inner, body, bones, mixer:new THREE.AnimationMixer(inner), spec:h.spec, g:h.g, B:h.B, act:null, tex:null, clone:true }; }
export function disposeHuman(h){ if(h&&h.clone) return; if(!h) return; h.tex&&h.tex.dispose(); h.root.traverse(o=>{ if(o.isMesh&&o!==h.body){ o.geometry&&o.geometry.dispose&&!o.isSkinnedMesh&&o.geometry.dispose(); } }); }
export function baseInfo(g){ return BASE[g]; }
