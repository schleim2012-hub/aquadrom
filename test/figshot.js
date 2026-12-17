const pw=require('/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core');
(async()=>{ const q=process.argv[2]||''; const out=process.argv[3]||'/tmp/fig.png'; const W=+(process.argv[4]||2300), H=+(process.argv[5]||1500);
 const b=await pw.chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await (await b.newContext({viewport:{width:W,height:H}})).newPage(); const errs=[]; p.on('pageerror',e=>{p.evaluate(()=>window.__err=1).catch(()=>{});errs.push('PE '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' | '));}); p.on('console',m=>{ if(m.type()==='error'||m.type()==='warning') errs.push(m.type()+' '+m.text()); });
 const t0=Date.now(); await p.goto('http://localhost:18732/devpages/figdev/fig.html?'+q); await p.waitForFunction(()=>document.title==='done'||window.__err,null,{timeout:240000}).catch(e=>errs.push('timeout'));
 console.log('ms',Date.now()-t0); await p.screenshot({path:out,clip:{x:0,y:0,width:W,height:H}}); console.log(errs.slice(0,10).join('\n')); await b.close(); })();
