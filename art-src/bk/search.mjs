// BlenderKit-Kandidatensuche (nur kostenlose Assets mit glTF)
import fs from 'fs';
const qs=JSON.parse(fs.readFileSync(process.argv[2],'utf8')); const out={};
for(const [key,terms] of Object.entries(qs)){ const seen=new Set(), c=[];
  for(const t of terms){ const url='https://www.blenderkit.com/api/v1/search/?query='+encodeURIComponent('asset_type:model is_free:true '+t)+'&page_size=60';
    let j; try{ j=await (await fetch(url)).json(); }catch(e){ continue; }
    for(const a of j.results||[]){ if(seen.has(a.id)) continue; seen.add(a.id); if(!a.isFree||a.isPrivate) continue; const g=(a.files||[]).find(f=>f.fileType==='gltf'); if(!g) continue;
      const P=a.dictParameters||{}; const fc=P.faceCount||0; const sz=g.fileUploadSize||0; if(sz>3.5e6||fc>60000) continue;
      const nm=(a.name+' '+(a.tags||[]).join(' ')).toLowerCase(); const words=t.toLowerCase().split(' ').filter(w=>w.length>2&&!['low','poly'].includes(w)); if(!words.some(w=>nm.includes(w.replace(/s$/,'')))) continue; let sc=-c.length*0.05; if(/low.?poly|lowpoly|stylized|cartoon|toon|game ready|game-ready/.test(nm)) sc+=2; if(P.modelStyle&&P.modelStyle!=='realistic') sc+=2; sc+= sz<800e3?2:sz<1.6e6?1:0; sc+=fc&&fc<8000?1:0; sc+=(a.ratingsAverage?.quality||0)/5;
      c.push({id:a.id,name:a.name,lic:a.license,style:P.modelStyle,fc,sz,dim:[P.dimensionX,P.dimensionY,P.dimensionZ].map(v=>+(v||0).toFixed(2)),thumb:a.thumbnailMiddleUrl||a.thumbnailSmallUrl,gltf:g.downloadUrl,author:(a.author&&a.author.fullName)||'',sc}); } }
  c.sort((a,b)=>b.sc-a.sc); out[key]=c.slice(0,12); console.log(key, c.length); }
fs.writeFileSync(process.argv[3],JSON.stringify(out,null,1));
