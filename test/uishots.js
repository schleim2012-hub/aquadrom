const {open,shot}=require('./lib.js');
(async()=>{ const {b,p,errs}=await open(); await p.waitForTimeout(3500); await shot(p,'01_titel');
 await p.tap('#t-new'); await p.waitForTimeout(1500);
 await p.evaluate(()=>{ const A=__aq, S=A.S(); S.level=30; for(const g of ['daemonin','kumpel','zombie','teufel','glibber','okto','alien','zauberer','cyborg','tentakel','oma','proll','rentner','influencer']) S.collection[g]=1; });
 await p.tap('#b-book'); await p.waitForTimeout(3000); await shot(p,'05_sammelbuch'); await p.tap('#m-close'); await p.waitForTimeout(400);
 await p.tap('#b-staff'); await p.waitForTimeout(2500); await shot(p,'06_personal'); await p.tap('#m-close');
 console.log('errs',JSON.stringify(errs)); await b.close(); })();
