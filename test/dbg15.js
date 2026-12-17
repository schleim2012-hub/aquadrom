const pw=require('/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core');
(async()=>{ const b=await pw.chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const p=await b.newPage(); p.on('pageerror',e=>console.log('PE',e.message));
 await p.goto('http://localhost:18731/humantest.html'); await p.waitForTimeout(1500);
 console.log(await p.evaluate(async()=>{ const H=await import('./js/humans.js'); const THREE=await import('./lib/three.module.js'); await H.loadHumans(); const B=H.baseInfo('m'); const h=H.makeHuman({g:'m',shape:{fat:1}});
  const g0=B.body.geometry, g1=h.body.geometry; let mx=0; for(let i=0;i<g0.attributes.position.count;i++){ const d=Math.hypot(g1.attributes.position.getX(i)-g0.attributes.position.getX(i),g1.attributes.position.getY(i)-g0.attributes.position.getY(i),g1.attributes.position.getZ(i)-g0.attributes.position.getZ(i)); if(d>mx) mx=d; }
  const bb0=new THREE.Box3().setFromBufferAttribute(g0.attributes.position), bb1=new THREE.Box3().setFromBufferAttribute(g1.attributes.position);
  return 'same='+(g0===g1)+' maxd='+mx.toFixed(4)+' ms='+B.ms+' bb0='+JSON.stringify(bb0)+' bb1='+JSON.stringify(bb1)+' bodyname='+h.body.name+' morphAttr='+Object.keys(g1.morphAttributes||{}).join(',')+' NNsample='+Array.from(B.NN.slice(0,9)).map(x=>x.toFixed(2)); }));
 await b.close(); })();