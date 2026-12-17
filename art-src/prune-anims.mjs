// Aquadrom 1.5: ungenutzte Animationen aus anims.glb entfernen, dann resample + meshopt (CC0-Quelle bleibt in art-src/glb-orig)
import { NodeIO } from '/home/box/.local/lib/node_modules/@gltf-transform/cli/node_modules/@gltf-transform/core/dist/index.js';
import fs from 'fs';
const [inp,out,usedFile]=process.argv.slice(2); const used=new Set(fs.readFileSync(usedFile,'utf8').split(/\s+/).filter(Boolean));
const io=new NodeIO(); const doc=await io.read(inp); let kept=0, drop=[];
for(const a of doc.getRoot().listAnimations()){ if(used.has(a.getName())){ kept++; } else { drop.push(a.getName()); for(const c of a.listChannels()) c.dispose(); for(const s of a.listSamplers()){ const i=s.getInput(), o=s.getOutput(); s.dispose(); } a.dispose(); } }
for(const acc of doc.getRoot().listAccessors()){ if(acc.listParents().filter(p=>p.propertyType!=='Root').length===0) acc.dispose(); }
await io.write(out,doc); console.log('behalten',kept,'entfernt',drop.length,drop.join(','));