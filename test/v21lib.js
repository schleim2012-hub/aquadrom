const pw=require('/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core');
// Handy-Viewports: S26 Ultra FHD+ (2340x1080 @2.8125) quer 832x384 / hoch 384x832; Alt-Test 891x411
exports.VP={quer:{width:832,height:384,dpr:2.8125},hoch:{width:384,height:832,dpr:2.8125},quer2:{width:891,height:411,dpr:2.626},pete:{width:1024,height:473,dpr:1}};
exports.open=async(vp='quer',opts={})=>{ const V=typeof vp==='string'?exports.VP[vp]:vp; const PORT=process.env.AQ_PORT||18731; const b=await pw.chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const ctx=await b.newContext({viewport:{width:V.width,height:V.height},deviceScaleFactor:opts.dpr||Math.min(V.dpr,1.5),isMobile:true,hasTouch:true});
 const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push('PE '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' | '))); p.on('console',m=>{ if(m.type()==='error'&&!/favicon|404/.test(m.text())) errs.push('CE '+m.text()); });
 if(opts.clear!==false){ await p.goto('http://127.0.0.1:'+PORT+'/index.html'); await p.evaluate(()=>{ localStorage.clear(); indexedDB.deleteDatabase('aquadrom_gaeste'); indexedDB.deleteDatabase('aquadrom_figuren'); }); }
 await p.goto('http://127.0.0.1:'+PORT+'/index.html'); await p.waitForFunction(()=>window.__aq&&document.getElementById('t-new'),null,{timeout:180000}); return {b,p,errs,ctx}; };
exports.newGame=async(p)=>{ await p.tap('#t-new'); await p.waitForTimeout(1500); await p.evaluate(()=>{ const m=document.getElementById('modal'); if(m) m.classList.add('hidden'); }); await p.waitForTimeout(1200); };
