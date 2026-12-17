// Aquadrom 2.1 – Umgebung rund ums Bad (Straße, Gehweg, Parkplatz, Nachbarhäuser …) und Eingangsbereich pro Welt
import * as THREE from '../lib/three.module.js';
import { T, M, texM, THEME } from './world20.js';
import * as TX from './tex20.js';
import { glb, has, Inst } from './models21.js';
const PI=Math.PI;
function rng(seed){ let s=seed||7; return ()=>{ s=(s*16807)%2147483647; return s/2147483647; }; }
function gp(grp,w,d,mat,x,z,y=0,ry=0){ const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),mat); m.rotation.x=-PI/2; m.rotation.z=ry; m.position.set(x,y,z); m.receiveShadow=true; grp.add(m); return m; }
function rep(t,w,d,s){ return TX.texRepeat(t,w/s,d/s); }
function bx(grp,w,h,d,mat,x,y,z,cast=true){ const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat); m.position.set(x,y+h/2,z); m.castShadow=cast; m.receiveShadow=true; grp.add(m); return m; }
// ---------- Texturen ----------
const asphalt=(k,base='#4f545b')=>TX.canvasTex2('asph21'+k,512,512,(x,w,h)=>{ x.fillStyle=base; x.fillRect(0,0,w,h); for(let i=0;i<9000;i++){ const v=Math.random(); x.fillStyle=v<0.5?'rgba(0,0,0,'+(0.05+v*0.12)+')':'rgba(255,255,255,'+((v-0.5)*0.12)+')'; x.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*2,1+Math.random()*2); } for(let i=0;i<6;i++){ x.strokeStyle='rgba(20,20,20,.18)'; x.lineWidth=1.5; x.beginPath(); let px=Math.random()*w, py=Math.random()*h; x.moveTo(px,py); for(let k=0;k<6;k++){ px+=(Math.random()-0.5)*80; py+=(Math.random()-0.5)*80; x.lineTo(px,py); } x.stroke(); } });
const pavers=(k,base,line)=>TX.canvasTex2('pav21'+k,256,256,(x,w,h)=>{ x.fillStyle=line; x.fillRect(0,0,w,h); const n=4; for(let j=0;j<n*2;j++) for(let i=0;i<n;i++){ const off=(j%2)*w/n/2; const v=(Math.random()-0.5)*0.08; x.fillStyle=TX.shade(base,v); x.fillRect(i*w/n+off+2,j*h/(n*2)+2,w/n-4,h/(n*2)-4); x.fillStyle=TX.shade(base,v-0.05); x.fillRect(i*w/n+off+2,j*h/(n*2)+h/(n*2)-5,w/n-4,3); } });
const lawn=(k,a,b)=>TX.grass('l21'+k,a,b);
const signTex=(k,txt,bg,fg,w=1024,h=256,font='Lilita')=>TX.canvasTex2('sg21'+k,w,h,(x,W,H)=>{ x.clearRect(0,0,W,H); if(bg){ x.fillStyle=bg; x.beginPath(); x.roundRect(4,4,W-8,H-8,H*0.18); x.fill(); x.strokeStyle='rgba(255,255,255,.55)'; x.lineWidth=8; x.stroke(); } x.font=Math.round(H*0.62)+"px '"+font+"',sans-serif"; x.textAlign='center'; x.textBaseline='middle'; x.lineWidth=H*0.08; x.strokeStyle='rgba(0,0,0,.45)'; x.strokeText(txt,W/2,H*0.54); x.fillStyle=fg; x.fillText(txt,W/2,H*0.54); });
// ---------- Themen ----------
const TH={
 hallenbad:{ground:()=>lawn('hb','#5d9a3c','#78b54a'), plaza:()=>pavers('hbp','#d8cfc0','#b9ae9c'), walk:()=>pavers('hbw','#c4c7c9','#9fa4a8'), road:()=>asphalt('hb'), houses:['haus_hoch','haus_buero','laden2','haus_a','cafe','laden_lp','haus_b'], trees:['baum_rund','baum_lp','tanne','tanne2'], cars:['auto_blau','auto_gruen','auto_sport','auto_teal','auto_weiss','pickup'], carCols:['#d8302f','#2f6fd8','#f2c230','#3aa05a','#e8e8e8','#222831','#ff7a2a','#7a3fd0'], sign:'AQUADROM', signBg:'#1f6fb8', city:true},
 freibad:{ground:()=>lawn('fb','#62a23e','#82c04e'), plaza:()=>pavers('fbp','#ddd3bf','#b8ab94'), walk:()=>pavers('fbw','#c9cccd','#a2a7aa'), road:()=>asphalt('fb'), houses:['haus_a','haus_b','haus_c','cafe','haus_hoch'], trees:['baum_rund','baum_lp','tanne','tanne2'], cars:['auto_blau','auto_gruen','auto_teal','pickup','auto_weiss'], carCols:['#d8302f','#2f6fd8','#f2c230','#3aa05a','#e8e8e8','#ff7a2a'], sign:'FREIBAD AQUADROM', signBg:'#2d8a3e', city:true, fence:true},
 strand:{ground:()=>TX.sand('s21','#ecd49a'), plaza:()=>TX.planks('st21','#b9895a'), walk:()=>pavers('stw','#e6dcc6','#c9bb9c'), road:()=>asphalt('st','#5a5d61'), houses:['haus_a','haus_b','haus_c','cafe','haus_hoch'], trees:['palmen_lp'], cars:['auto_sport','auto_teal','pickup','auto_blau'], carCols:['#ff4f6a','#2fb8e0','#ffd23f','#ffffff','#ff8a2a'], sign:'STRANDBAD AQUADROM', signBg:'#e0702a', beach:true},
 alien:{ground:()=>TX.sand('a21','#8d6fa0',{}), plaza:()=>pavers('alp','#5b4a7a','#2e2244'), walk:()=>pavers('alw','#4a3d66','#231a36'), road:()=>asphalt('al','#2a2238'), houses:[], trees:['pilz_a','pilz_b','alienblume','alienblume2','kristall'], cars:['auto_sport','pickup','lkw'], carCols:['#59ffe9','#ff4fd8','#b6ff3a','#8a5cff'], sign:'AQUADROM GLORBAX VII', signBg:'#5a1aa8', alien:true, beach:true},
 liminal:{ground:()=>pavers('lim','#d9cf9a','#b8ab6a'), plaza:()=>pavers('limp','#e0d8a8','#c0b47a'), walk:()=>pavers('limw','#d9cf9a','#b8ab6a'), road:null, houses:[], trees:[], cars:[], sign:'EBENE ∞ · AQUADROM', signBg:'#6a6440', liminal:true}
};
export function themeOut(id){ return TH[id]||TH.hallenbad; }
// Wo der Eingang liegt (Weltmeter), passend zu game.entrance()
export function entranceX(land){ return (land[0]+2)*T; }
// ---------- Hauptfunktion ----------
export function buildOutside(wd,land,W,grp,upd,o={}){ const th=TH[wd.id]||TH.hallenbad; const [lx0,ly0,lx1,ly1]=land; const X0=lx0*T, Z0=ly0*T, X1=lx1*T, Z1=ly1*T; const R=rng(lx0*131+ly1*17+wd.id.length*999); const I=new Inst();
  const og=new THREE.Group(); og.name='outside21'; grp.add(og); const kb=W.b.find(b=>b.type==='kasse'); const ex=kb?(kb.x+kb.w)*T:entranceX(land); const indoor=!!wd.indoor; const wallO=indoor?0.5:0.6;
  const FZ=Z1+wallO; const BO=indoor?((THEME[wd.id]||{}).wallOut||0.18)+0.37:wallO; // Vorderkante außen / Rückseite
  const PL=6.5, SW=3.2, RD=8.4; const zW0=FZ+PL, zR0=zW0+SW, zR1=zR0+RD, zW1=zR1+SW; // Vorplatz, Gehweg, Straße, Gehweg gegenüber
  const big=170; const cx=(X0+X1)/2, cz=(Z0+Z1)/2;
  // Boden rund ums Grundstück (Loch fürs Bad)
  const gT=th.ground(); const gM=texM(rep(gT,1,1,1),{roughness:0.95}); const gs=th.liminal?3.2:th.beach?6:5;
  const RX1=th.beach?X1+wallO:cx+big; const ring=[[cx-big,cz-big,RX1,Z0-BO],[cx-big,FZ,RX1,cz+big],[cx-big,Z0-BO,X0-BO,FZ]]; if(!th.beach) ring.push([X1+wallO,Z0-BO,cx+big,FZ]);
  if(th.beach){ const oc=new THREE.Mesh(new THREE.PlaneGeometry(260,2*big),new THREE.MeshStandardMaterial({color:th.alien?'#00585a':'#1a6fa8',roughness:0.3,metalness:0.1,emissive:th.alien?'#004a48':'#000000'})); oc.rotation.x=-PI/2; oc.position.set(X1+wallO+130,-0.3,cz); og.add(oc); }
  for(const [a0,c0,a1,c1] of ring){ const w=a1-a0, d=c1-c0; if(w<=0||d<=0) continue; gp(og,w,d,texM(rep(gT,w,d,gs),{roughness:0.95}),(a0+a1)/2,(c0+c1)/2,-0.03); }
  // Vorplatz
  const pT=th.plaza(); const plx0=X0-wallO-3, plx1=X1+wallO+(th.beach?0:3); gp(og,plx1-plx0,PL,texM(rep(pT,plx1-plx0,PL,th.beach&&!th.alien?2.4:3.2),{roughness:0.85}),(plx0+plx1)/2,FZ+PL/2,-0.01);
  if(th.road){ const wT=th.walk(), rT=th.road(); const rx0=cx-big, rx1=th.beach?X1+wallO:cx+big; const L=rx1-rx0, rcx=(rx0+rx1)/2;
    gp(og,L,SW,texM(rep(wT,L,SW,2.4),{roughness:0.85}),rcx,zW0+SW/2,0.0); gp(og,L,SW,texM(rep(wT,L,SW,2.4),{roughness:0.85}),rcx,zW1-SW/2,0.0);
    gp(og,L,RD,texM(rep(rT,L,RD,6),{roughness:0.9}),rcx,zR0+RD/2,-0.02);
    const curb=M(th.alien?'#6a5a8a':'#b9bcbf',{roughness:0.7}); bx(og,L,0.14,0.22,curb,rcx,-0.02,zR0+0.08,false); bx(og,L,0.14,0.22,curb,rcx,-0.02,zR1-0.08,false);
    const lineM=new THREE.MeshBasicMaterial({color:th.alien?'#59ffe9':'#f4f2ea'}); const yel=new THREE.MeshBasicMaterial({color:'#f2c230'});
    for(let x=rx0;x<rx1-3;x+=6) gp(og,3,0.16,lineM,x+1.5,(zR0+zR1)/2,-0.005);
    gp(og,L,0.12,lineM,rcx,zR0+0.45,-0.006); gp(og,L,0.12,lineM,rcx,zR1-0.45,-0.006);
    // Zebrastreifen vor dem Eingang
    for(let k=0;k<7;k++) gp(og,3.2,0.55,lineM,ex,zR0+0.9+k*1.1,-0.004);
    // Parkbucht-Markierung gegenüber
    for(let k=-6;k<=8;k++){ if(Math.abs(k)<2) continue; gp(og,0.12,2.2,lineM,ex+k*5.2,zR1-1.1,-0.004); }
    // geparkte Autos gegenüber (Straßenseite)
    for(let k=-6;k<8;k++){ if(Math.abs(k)<2||R()<0.35||ex+k*5.2+5>rx1) continue; const n=th.cars[(R()*th.cars.length)|0]; const col=th.carCols[(R()*th.carCols.length)|0]; addCar(og,n,col,ex+k*5.2+2.6,zR1-1.25,k%2?PI/2:-PI/2); }
    // fahrende Autos (zwei Spuren)
    const movers=[]; for(let k=0;k<4;k++){ const lane=k%2; const n=th.cars[k%th.cars.length]; const col=th.carCols[(k*3+1)%th.carCols.length]; const c=addCar(og,n,col,0,lane?zR0+RD*0.72:zR0+RD*0.3,lane?-PI/2:PI/2); if(c){ c.userData.v=(lane?-1:1)*(6.5+k*1.3); c.userData.x0=cx-big*0.55+k*31; c.position.x=c.userData.x0; movers.push(c); } }
    if(movers.length) upd.push((dt)=>{ for(const c of movers){ c.position.x+=c.userData.v*dt; const xa=cx-big*0.6, xb=Math.min(rx1-3,cx+big*0.6); if(c.position.x>xb) c.position.x=xa; if(c.position.x<xa) c.position.x=xb; } });
    // Laternen, Straßenbäume, Mülleimer, Hydrant, Bushaltestelle
    for(let x=cx-big*0.5, k=0;x<Math.min(rx1-4,cx+big*0.5);x+=12,k++){ if(Math.abs(x-ex)<4) continue; I.add('laterne',x,0,zW0+SW-0.5,0,1,th.alien?'*#59ffe9':undefined); I.add('laterne',x+6,0,zW1-SW+0.5,PI,1,th.alien?'*#ff4fd8':undefined);
      if(th.trees.length&&k%2===0&&Math.abs(x+3-ex)>6){ const tn=th.trees[(R()*th.trees.length)|0]; I.add(tn,x+3,0,zW0+SW*0.5,R()*6.28,th.beach&&!th.alien?0.42+R()*0.12:0.55+R()*0.25); } }
    if(has('bushalt')&&!th.alien){ const b=glb('bushalt'); b.position.set(X1-3,0,zW0+SW-0.8); b.rotation.y=PI/2; og.add(b); }
    for(const dx of [-5.5,5.5]) I.add('muell_park',ex+dx,0,zW0+0.4,0,1);
  }
  // Eingang je Welt
  entrance(og,th,wd,ex,FZ,PL,upd,I,R,{X0,X1,Z0,Z1,wallO});
  // Seiten/hinten: Nachbarhäuser, Bäume, Zaun, Parkplatz
  if(th.city){ // Parkplatz rechts
    const px0=X1+wallO+3.5, px1=px0+14.5, pz0=Math.max(Z0, FZ-22), pz1=FZ+PL; const rT=th.road(); gp(og,px1-px0,pz1-pz0,texM(rep(rT,px1-px0,pz1-pz0,6),{roughness:0.9}),(px0+px1)/2,(pz0+pz1)/2,-0.015); gp(og,6,PL+SW,texM(rep(rT,6,PL+SW,6),{roughness:0.9}),px0+3.5,pz1+(SW)/2-0.2,-0.016);
    const lM=new THREE.MeshBasicMaterial({color:'#f4f2ea'}); for(let z=pz0+0.5;z<pz1-4.5;z+=2.7){ gp(og,4.8,0.1,lM,px1-2.6,z,-0.01); gp(og,4.8,0.1,lM,px0+2.6+6.6,z,-0.01); }
    for(let z=pz0+1.85;z<pz1-4.5;z+=2.7){ if(R()<0.62){ const n=th.cars[(R()*th.cars.length)|0]; addCar(og,n,th.carCols[(R()*th.carCols.length)|0],px1-2.5,z,R()<0.5?PI/2:-PI/2); } if(R()<0.45){ const n=th.cars[(R()*th.cars.length)|0]; addCar(og,n,th.carCols[(R()*th.carCols.length)|0],px0+9.2,z,R()<0.5?PI/2:-PI/2); } }
    I.add('laterne',px0+6.2,0,(pz0+pz1)/2,0,1.15); I.add('laterne',px0+6.2,0,pz0+2,0,1.15);
    const sg=new THREE.Mesh(new THREE.PlaneGeometry(1.0,1.0),new THREE.MeshStandardMaterial({map:signTex('P','P','#1f5fb8','#fff',256,256),transparent:true})); sg.position.set(px0+0.4,2.4,pz1-0.4); sg.rotation.y=PI/4; og.add(sg); bx(og,0.08,2.0,0.08,M('#9aa0a6',{metalness:0.6,roughness:0.4}),px0+0.4,0,pz1-0.4);
    // Hecke/Baumreihe zwischen Bad und Parkplatz
    for(let z=Z0+1;z<FZ-1;z+=3.2) I.add('tanne2',X1+wallO+1.7,0,z,R()*6,0.42+R()*0.1);
  }
  if(th.city||th.beach){ // Nachbarhäuser hinten/links (hinter dem Bad, verdecken nichts)
    const hs=th.houses; if(hs.length){ let k=0; for(let x=X0-34;x<X1+40;x+=15+R()*6,k++){ const n=hs[k%hs.length]; addHouse(og,n,x,Z0-wallO-15-R()*6,R()); }
      k=3; for(let z=Z0-6;z<FZ+2;z+=16+R()*5,k++){ const n=hs[k%hs.length]; addHouse(og,n,X0-wallO-15-R()*5,z,R(),PI/2); } }
    // Bäume/Büsche verstreut auf Wiesen
    const tr=th.trees; if(tr.length){ for(let i=0;i<70;i++){ const x=cx+(R()-0.5)*150, z=cz+(R()-0.5)*150; if(x>X0-wallO-3&&x<X1+wallO+(th.city?19:3)&&z>Z0-wallO-3&&z<zW1+1) continue; if(z>FZ&&z<zW1+1) continue; const n=tr[(R()*tr.length)|0]; I.add(n,x,0,z,R()*6.28,th.beach&&!th.alien?0.35+R()*0.15:0.5+R()*0.5); } }
    if(!th.beach) for(let i=0;i<40;i++){ const x=X0-BO-1.6-R()*12, z=Z0-BO+R()*(FZ-Z0); I.add(R()<0.5?'tanne2':'baum_rund',x,0,z,R()*6,0.25+R()*0.2); }
    if(th.fence||th.city){ for(let x=X0-wallO-30;x<X1+30;x+=2.55) I.add('holzzaun',x,0,Z0-wallO-7,0,1); }
    if(th.beach&&!th.alien){ for(let i=0;i<10;i++) I.add(R()<0.5?'fels':'fels2',X0-wallO-4-R()*20,0,Z0+R()*(FZ-Z0),R()*6,0.6+R()*0.8); }
    if(th.alien){ for(let i=0;i<26;i++){ const n=['fels','fels2','kristall','pilz_a','alienblume'][i%5]; I.add(n,X0-BO-3-R()*26,0,Z0-BO-3-R()*20+R()*(FZ-Z0+10),R()*6,0.7+R()*1.1,n.startsWith('fels')?(R()<0.5?'#6a4a8a':'#4a3a6a'):undefined); } }
  }
  if(th.liminal) liminalOut(og,X0,X1,Z0,Z1,FZ,wallO,I,R,upd);
  I.build(og);
  return og; }
function addCar(g,n,col,x,z,ry){ const c=glb(n,{tint:col}); if(!c) return null; c.position.set(x,0,z); c.rotation.y=ry; g.add(c); return c; }
function addHouse(g,n,x,z,r,ry=0){ const h=glb(n); if(!h) return; h.position.set(x,0,z); h.rotation.y=ry+(r<0.5?0:PI/2)*0; h.scale.setScalar(0.9+r*0.3); g.add(h); }
// ---------- Eingangsbereiche ----------
function entrance(g,th,wd,ex,FZ,PL,upd,I,R,geo){ const glass=new THREE.MeshPhysicalMaterial({color:'#bfe6f5',transparent:true,opacity:0.28,roughness:0.05,metalness:0.1,depthWrite:false}); const frame=M('#2a3138',{metalness:0.6,roughness:0.35}); const white=M('#f2efe8',{roughness:0.6});
  const signM=(k,txt,bg,fg,w,h)=>new THREE.MeshStandardMaterial({map:signTex(k,txt,bg,fg,w,h),transparent:true,emissive:'#ffffff',emissiveIntensity:0.25,emissiveMap:signTex(k,txt,bg,fg,w,h)});
  if(th.liminal){ const d=new THREE.Group(); d.position.set(ex,0,FZ+1.2); g.add(d); bx(d,2.6,2.6,0.25,M('#d9cf9a'),0,0,0); const exit=new THREE.Mesh(new THREE.PlaneGeometry(1.6,0.5),signM('lim','EINGANG','#1a7a3a','#eaffea',512,160)); exit.position.set(0,2.95,0.14); d.add(exit); if(has('glastuer')){ const t=glb('glastuer'); t.position.set(0,0,0.14); d.add(t); } const sg=new THREE.Mesh(new THREE.PlaneGeometry(4.2,0.7),signM('limS',th.sign,null,'#fffbe0',1024,170)); sg.position.set(0,3.6,0.15); d.add(sg); return; }
  if(wd.indoor){ // Hallenbad: Foyer-Pavillon aus Glas mit Vordach, Drehkreuzen, Schild
    const fw=7.2, fd=4.2, fh=3.4; const f=new THREE.Group(); f.position.set(ex,0,FZ); g.add(f);
    const roofG=new THREE.Mesh(new THREE.BoxGeometry(fw+0.3,0.06,fd+0.3),glass); roofG.position.set(0,fh+0.03,fd/2); f.add(roofG); for(const s of [-1,1]) bx(f,0.18,0.24,fd+0.3,frame,s*fw/2,fh,fd/2); bx(f,fw+0.3,0.24,0.2,frame,0,fh,0.1); // Glasdach (Kasse bleibt sichtbar)
    bx(f,fw+1.6,0.16,3.0,M('#e9e4da',{roughness:0.5}),0,fh-0.25,fd+1.4); // Vordach
    for(const s of [-1,1]){ bx(f,0.14,fh-0.25,0.14,frame,s*(fw/2+0.6),0,fd+2.7); bx(f,0.2,fh,0.2,frame,s*fw/2,0,fd); const sw=new THREE.Mesh(new THREE.BoxGeometry(0.05,fh,fd),glass); sw.position.set(s*fw/2,fh/2,fd/2); f.add(sw); bx(f,0.22,0.9,fd,white,s*fw/2,0,fd/2); }
    // Glasfront mit Sprossen, Lücke für Türen
    for(const s of [-1,1]){ const gl=new THREE.Mesh(new THREE.BoxGeometry(fw/2-1.2,fh-0.2,0.05),glass); gl.position.set(s*(fw/4+0.6),fh/2,fd); f.add(gl); for(let k=0;k<3;k++) bx(f,0.06,fh,0.08,frame,s*(1.2+k*(fw/2-1.2)/2.2),0,fd); }
    bx(f,fw,0.12,0.1,frame,0,fh-0.12,fd); bx(f,fw,0.1,0.1,frame,0,0,fd);
    if(has('glastuer')) for(const s of [-1,1]){ const t=glb('glastuer'); t.position.set(s*0.55,0,fd); f.add(t); }
    if(has('drehkreuz')) for(const s of [-1.6,-0.5,0.6,1.7]){ const t=glb('drehkreuz'); t.position.set(s,0,1.4); f.add(t); }
    gp(f,fw-0.2,fd-0.1,texM(rep(TX.tiles('foy21',{n:4,cols:['#e8e2d6','#ded6c6'],grout:'#b8ad98'}),fw,fd,1.6),{roughness:0.4}),0,fd/2,0.012);
    gp(f,2.6,1.2,M('#8a2430',{roughness:0.9}),0,fd+0.9,0.004); // Fußmatte
    const sg=new THREE.Mesh(new THREE.PlaneGeometry(6.4,1.4),signM('hb',th.sign,th.signBg,'#ffffff',1024,224)); sg.position.set(0,fh+0.95,fd+0.1); f.add(sg); bx(f,6.6,0.12,0.3,frame,0,fh+0.18,fd);
    const lamp=new THREE.Mesh(new THREE.PlaneGeometry(fw,3),new THREE.MeshBasicMaterial({color:'#ffe4a8',transparent:true,opacity:0.18,blending:THREE.AdditiveBlending,depthWrite:false})); lamp.rotation.x=-PI/2; lamp.position.set(0,0.02,fd+1.5); f.add(lamp);
    // Fahrradständer, Pflanzkübel, Bank, Notausgang
    for(let k=0;k<6;k++) I.add('fahrradbuegel',ex-fw/2-1.6-k*0.9,0,FZ+PL-1.6,PI/2,1);
    I.add('pflanzkasten',ex+fw/2+2.4,0,FZ+1.2,0,1); I.add('pflanzkasten',ex-fw/2-2.6,0,FZ+1.2,0,1); I.add('bank',ex+fw/2+3.2,0,FZ+PL-1.5,PI,1);
    const nx=geo.X1-3.2; const nd=new THREE.Group(); nd.position.set(nx,0,FZ); g.add(nd); bx(nd,1.3,2.3,0.12,M('#3a8a4a',{roughness:0.5}),0,0,0.06); const ns=new THREE.Mesh(new THREE.PlaneGeometry(1.2,0.36),signM('notaus','NOTAUSGANG','#1a8a3a','#ffffff',512,150)); ns.position.set(0,2.55,0.14); nd.add(ns);
    return; }
  // Außenwelten: Tor mit Schild, Kassenhütte, Drehkreuze, Zaun
  const gw=8; const f=new THREE.Group(); f.position.set(ex,0,FZ+0.6); g.add(f);
  const postM=th.alien?M('#2a1a48',{emissive:'#59ffe9',emissiveIntensity:0.35}):th.beach?M('#8a5a32',{roughness:0.8}):M('#e9e4da',{roughness:0.6});
  for(const s of [-1,1]) bx(f,0.4,4.2,0.4,postM,s*gw/2,0,0);
  bx(f,gw+0.8,0.5,0.45,postM,0,4.2,0);
  const sg=new THREE.Mesh(new THREE.PlaneGeometry(gw-0.4,1.3),signM(wd.id,th.sign,th.signBg,'#ffffff',1024,190)); sg.position.set(0,4.45,0.25); f.add(sg);
  if(has('drehkreuz')) for(const s of [-1.6,-0.5,0.6,1.7]){ const t=glb('drehkreuz'); t.position.set(s,0,0.2); f.add(t); }
  if(th.alien){ const ring=new THREE.Mesh(new THREE.TorusGeometry(3.4,0.14,10,48,PI),new THREE.MeshBasicMaterial({color:'#59ffe9'})); ring.position.set(0,1.0,0.3); f.add(ring); upd.push((dt,t)=>{ ring.material.color.setHSL(0.5+Math.sin(t*1.3)*0.08,1,0.6); }); }
  if(th.fence||th.beach){ const fx0=geo.X0-geo.wallO, fx1=geo.X1+geo.wallO; for(let x=fx0+1.3;x<fx1;x+=2.55){ if(Math.abs(x-ex)<gw/2+1) continue; I.add(th.alien?'kristall':'holzzaun',x,0,FZ+0.6,0,th.alien?0.6:1); } }
  if(th.beach&&!th.alien){ for(const s of [-1,1]) I.add('palmen_lp',ex+s*(gw/2+2.2),0,FZ+2,R()*6,0.42); I.add('ruderboot',ex+gw/2+6,0,FZ+PL-1.4,0.4,1); }
  for(let k=0;k<5;k++) I.add('fahrradbuegel',ex-gw/2-2-k*0.9,0,FZ+PL-1.6,PI/2,1);
}
function liminalOut(g,X0,X1,Z0,Z1,FZ,wallO,I,R,upd){ // endlose Poolrooms-Gänge: Säulen, Leuchtstoffröhren, verlorene Stühle
  const colM=M('#e9e0b0',{roughness:0.8}); const geo=new THREE.BoxGeometry(0.7,4.2,0.7); const n=220; const im=new THREE.InstancedMesh(geo,colM,n); const o=new THREE.Object3D(); let k=0;
  for(let x=-60;x<=60&&k<n;x+=8) for(let z=-60;z<=60&&k<n;z+=8){ const wx=(X0+X1)/2+x, wz=(Z0+Z1)/2+z; if(wx>X0-wallO-2&&wx<X1+wallO+2&&wz>Z0-wallO-2&&wz<FZ+9) continue; o.position.set(wx,2.1,wz); o.updateMatrix(); im.setMatrixAt(k++,o.matrix); }
  im.count=k; im.castShadow=true; im.receiveShadow=true; im.frustumCulled=false; g.add(im);
  for(let i=0;i<14;i++){ const x=X0-6-R()*30, z=Z0+R()*(FZ-Z0+10); I.add(R()<0.5?'buerostuhl':'automat',x,0,z,R()*6,1); }
  for(let i=0;i<8;i++) I.add('buerostuhl',X1+4+R()*25,0,Z0+R()*(FZ-Z0),R()*6,1);
}
