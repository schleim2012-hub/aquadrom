const pw=require('/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core');
(async()=>{ const b=await pw.chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:1600,height:900}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{ if(m.type()==='error'||m.type()==='warning') errs.push(m.text()); });
 await p.goto('http://localhost:18732/devpages/'+(process.argv[4]||'closeup.html')+(process.argv[3]||'')); await p.waitForFunction(()=>window.done,null,{timeout:30000}).catch(()=>{}); await p.waitForTimeout(500);
 await p.screenshot({path:process.argv[2]||'/tmp/closeup.png'}); console.log(errs.join('\n')); await b.close(); })();
