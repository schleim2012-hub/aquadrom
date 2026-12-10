const pw=require('/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core');
exports.open=async(opts={})=>{ const b=await pw.chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const ctx=await b.newContext({viewport:{width:891,height:411},deviceScaleFactor:2.626,isMobile:true,hasTouch:true});
 const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push('PE '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' | '))); p.on('console',m=>{ if(m.type()==='error') errs.push('CE '+m.text()); });
 if(opts.clear!==false){ await p.goto('http://localhost:18731/index.html'); await p.evaluate(()=>{ localStorage.clear(); indexedDB.deleteDatabase('aquadrom_gaeste'); indexedDB.deleteDatabase('aquadrom_figuren'); }); }
 await p.goto('http://localhost:18731/index.html'); await p.waitForTimeout(1200); return {b,p,errs}; };
exports.shot=async(p,name)=>{ await p.screenshot({path:'/workspace/aquadrom/shots/v14/'+name+'.png'}); };
