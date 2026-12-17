// Maßtabellen-Test: echte Größen der 3D-Modelle (Meter) gegen Sollwerte, Grundfläche gegen Raster
const {open}=require('./lib.js');
const NOFIT=['volley','schirm','pflanze','kasse'];
const SOLL={ // Höhe min..max (m), Mensch = 1,75 m
 liege:[0.3,1.1], bank:[0.4,1.1], dusche:[2.0,2.9], schirm:[1.9,3.0], kiosk:[1.7,3.6], eis:[0.8,2.2], pflanze:[0.5,2.6], umkleide:[2.0,3.2], wc:[2.0,3.4], sauna:[2.1,4.2], dampf:[2.0,4.0],
 automat:[1.7,2.2], muell:[0.7,1.2], tischtennis:[0.7,1.0], strandkorb:[1.3,2.0], volley:[2.2,2.8], grill:[0.8,1.5], uhr:[2.4,3.5], ring:[1.2,1.9], kasse:[2.2,3.8], turm:[1.8,4.8],
 zwerg:[0.25,0.9], blumen:[0.15,1.0], tuer:[1.9,2.7], lampe:[2.2,4.6], spind:[1.8,2.2], surf:[1.0,2.2], nudel:[0.9,2.0], kalle:[0.8,2.4], handtuch:[0.0,1.8], filter:[0.6,2.2], ruhe:[2.0,4.0], whirl:[0.4,1.2], eiswasser:[0.4,1.5], saeule:[1.8,4.0], pilz:[0.4,3.0], kristall:[0.4,2.6], ufo:[0.5,3.5], tentakel:[0.8,3.2] };
(async()=>{ const {b,p,errs}=await open(); try{
 await p.waitForFunction(()=>window.__aq&&document.getElementById('t-new'),null,{timeout:180000});
 const res=await p.evaluate(async(SOLL)=>{ const THREE=await import('./lib/three.module.js'); const Mo=await import('./js/models20.js'); const {BUILD}=await import('./js/data.js'); const rows=[];
   for(const t of Object.keys(SOLL)){ const B=BUILD[t]; if(!B){ rows.push({t,miss:true}); continue; } const [w,h]=B.size; const fake={id:-5,type:t,x:4,y:4,w,h,rot:0,lvl:1,q:1,users:0}; const g=new THREE.Group(); try{ Mo.buildModel(fake,{id:(B.worlds&&B.worlds[0])||'hallenbad'},g,[],{thumb:true}); }catch(e){ rows.push({t,err:String(e)}); continue; }
     g.updateMatrixWorld(true); const bb=new THREE.Box3(); g.traverse(m=>{ if(!m.isMesh&&!m.isSprite) return; const mt=Array.isArray(m.material)?m.material[0]:m.material; if(mt&&mt.transparent&&mt.depthWrite===false) return; if(!m.visible) return; bb.expandByObject(m); });
     const s=bb.getSize(new THREE.Vector3()); rows.push({t,h:+s.y.toFixed(2),wx:+s.x.toFixed(2),dz:+s.z.toFixed(2),fx:+(w*1.6).toFixed(2),fz:+(h*1.6).toFixed(2),minY:+bb.min.y.toFixed(2)}); }
   return rows; },SOLL);
 let bad=0; console.log('Typ          Höhe   Breite x Tiefe   Raster      Soll-Höhe   Boden');
 for(const r of res){ if(r.miss||r.err){ console.log(r.t,r.miss?'fehlt':r.err); continue; } const [a,z]=SOLL[r.t]; const okH=r.h>=a&&r.h<=z; const okF=NOFIT.includes(r.t)||(r.wx<=r.fx+0.35&&r.dz<=r.fz+0.35); const okY=r.minY>-0.25&&r.minY<0.12; const ok=okH&&okF&&okY; if(!ok) bad++;
   console.log((r.t+'            ').slice(0,12),String(r.h).padEnd(6),(r.wx+' x '+r.dz).padEnd(16),(r.fx+' x '+r.fz).padEnd(11),(a+'-'+z).padEnd(11),String(r.minY).padEnd(6),ok?'OK':'FEHLER'+(okH?'':' Höhe')+(okF?'':' Raster')+(okY?'':' Bodenkontakt')); }
 console.log('FEHLER gesamt',bad);
}catch(e){ console.log('ERR',e.message); } console.log(errs.slice(0,15).join('\n')); await b.close(); })();