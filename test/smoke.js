const pw=require('/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core');
(async()=>{
 const b=await pw.chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const ctx=await b.newContext({viewport:{width:891,height:411},deviceScaleFactor:2.626,isMobile:true,hasTouch:true});
 const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push('PE '+e.message+' '+(e.stack||'').split('\n')[1])); p.on('console',m=>{ if(m.type()==='error') errs.push('CE '+m.text()); });
 await p.goto('http://localhost:18731/index.html'); await p.waitForTimeout(1500);
 await p.screenshot({path:'/workspace/aquadrom/shots/v10/00_title.png'});
 await p.tap('#t-new'); await p.waitForTimeout(2500);
 await p.screenshot({path:'/workspace/aquadrom/shots/v10/01_start.png'});
 console.log(errs.join('\n'));
 await b.close();
})();
