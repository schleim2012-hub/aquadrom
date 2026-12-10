const pw=require('/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core');
(async()=>{ const b=await pw.chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']}); const p=await b.newPage({viewport:{width:1400,height:900}});
p.on('console',m=>console.log('C:',m.type(),m.text())); p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:18731/bake-test.html'+(process.argv[3]||'')); await p.waitForFunction(()=>window.__done!==undefined,{timeout:120000}).catch(e=>console.log('timeout'));
await p.screenshot({path:process.argv[2]}); await b.close(); })();
