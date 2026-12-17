// Offline-Bäckerei: backt die komplette Stamm-Besetzung exakt beschnitten in Atlas-Seiten
globalThis.__FB_EXACT=true;
const FB=await import('./figbake.js'); const C=await import('./cast15.js');
window.bakeAll=async(sel)=>{ await FB.loadHumans(); FB.bakeOK();
  const GA=['walk','stand','wave','talk','eat','shower','scared','igitt','cheer','swim','planschen','tub','sit','bomb'];
  const FA=['walk','stand','wave','talk','shower','swim','planschen','tub','cheer','sit'];
  const ST={ bademeister:['walk','stand','whistle','guard','wave','swim'], putzfrau:['walk','stand','mop','igitt'], hausmeister:['walk','stand','repair','scared'], kalle:['walk','stand','guard','push','talk'], kioskler:['walk','stand','talk','wave'], aufguss:['walk','stand','wave','cheer'], spanner:['walk','stand','peek','scared'] };
  const ids=[]; const add=(id,anims,mode)=>{ const fid=mode?id+'#'+mode:id; for(const a of anims) for(let d=0;d<4;d++) for(let i=0;i<FB.NF[a];i++) ids.push(FB.key(fid,a,d,i)); };
  const addY=(id,mode)=>{ for(let r=0;r<4;r++) for(let v=0;v<2;v++) for(let fi=0;fi<2;fi++) ids.push(['Y',id,r,v,fi,mode||'-'].join('|')); };
  for(const id of C.GUEST_IDS){ if(sel&&!sel.includes(id)) continue; add(id,GA); const m=FB.fkkMode(id); if(m){ add(id,FA,m); addY(id,m); } addY(id); }
  for(const id of C.VIP_IDS){ if(sel&&!sel.includes(id)) continue; add(id,GA); addY(id); }
  for(const id in ST){ if(sel&&!sel.includes(id)) continue; add(id,ST[id]); }
  for(let l=1;l<=3;l++) for(let r=0;r<4;r++) ids.push(['L',l,r].join('|'));
  const t0=performance.now(); for(const k of ids) FB.get(k); while(FB.pending()){ FB.pump(500); await new Promise(r=>setTimeout(r,0)); }
  const all=[...C.GUEST_IDS,...C.VIP_IDS,...Object.keys(ST)]; const PW=192, PH=230; const pc=document.createElement('canvas'); pc.width=PW*6; pc.height=PH*Math.ceil(all.length/6); const px=pc.getContext('2d'); const pmeta={w:PW,h:PH,ids:{}};
  all.forEach((id,i)=>{ const cv=FB.portrait(id,PW,PH); if(cv){ px.drawImage(cv,(i%6)*PW,Math.floor(i/6)*PH); pmeta.ids[id]=i; } }); window.__portraits=pc; window.__pmeta=pmeta;
  const {meta,pages}=FB.exportAtlas(); meta.pages=pages.map((p,i)=>'p'+i+'.webp'); window.__pages=pages; return {meta,n:ids.length,ms:performance.now()-t0,np:pages.length}; };
window.pageData=(i)=>window.__pages[i].toDataURL('image/png');
window.ready=true;
window.portraitData=()=>({url:window.__portraits.toDataURL('image/png'),meta:window.__pmeta});
