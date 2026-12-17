// Aquadrom 1.5 – Besetzung als echte 3D-Menschen (Spezifikation für humans.js)
// body: mann|frau|muskel|dick|oma|alien (für Höhe/FKK-Logik), g: m|f (Basismodell)
export const CAST15={
  kumpel:{ name:'Smiley-Sven', g:'m', body:'mann', skin:'#e9b896', hair:{s:'SimpleParted',c:'#6a4022'}, wear:[{k:'shirt',c:'#f4f2ee',trim:'#c8202a'},{k:'shorts',c:'#2a3f6a'},{k:'briefs',c:'#2a3f6a'}], decals:['smiley','tag:SVEN'] },
  oma:{ name:'Oma Hilde', g:'f', body:'oma', h:0.93, skin:'#efc9b0', shape:{fat:0.45,belly:1.3,age:1,slim:1.2}, cap:true, wear:[{k:'badeanzug',c:'#7a3e8e',pat:'floral'},{k:'swim',c:'#7a3e8e'}], decals:['pearls'], extras:['kappe:#ff7fb0','brille'] },
  touri:{ name:'Sonnenbrand-Touri', g:'m', body:'dick', skin:'#ee8a72', sunburn:true, shape:{fat:1}, hair:{s:'Buzzed',c:'#d8622a'}, wear:[{k:'shirt',c:'#ffd23f',pat:'hawaii',c2:'#ff4f7a'},{k:'shorts',c:'#d6362f'},{k:'briefs',c:'#d6362f'}], extras:['sonnenbrille:kopf','kamera'] },
  zombie:{ name:'Büro-Zombie Bernd', g:'m', body:'mann', skin:'#9bb487', zombie:true, hair:{s:'SimpleParted',c:'#3a3a2a'}, wear:[{k:'shirtTorn',c:'#dfe6ea'},{k:'tie',c:'#2a4a8a'},{k:'briefs',c:'#2a4a8a'}], extras:['schwimmfluegel'] },
  daemonin:{ name:'Feuerhaar-Dämonin Infernia', g:'f', body:'frau', skin:'#f0bf9c', hair:{s:'Long',c:'#ff6a1a',glow:'#ff3a00'}, eyesGlow:'#ffb020', wear:[{k:'bikini',c:'#c81e24'}], extras:['hoerner_klein'] },
  teufel:{ name:'Sauna-Teufel Luzi', g:'m', body:'mann', skin:'#cc4434', hair:{s:'Buzzed',c:'#1a0a0a'}, beard:'#1a0a0a', eyesGlow:'#ffd040', wear:[{k:'towel',c:'#ffffff',c2:'#d02020'},{k:'briefs',c:'#ffffff'}], extras:['hoerner','schwanz'] },
  cyborg:{ name:'Cyborg-Rentner Horst 2.0', g:'m', body:'mann', h:0.97, skin:'#e8bfa2', shape:{belly:1}, hair:{s:'Buzzed',c:'#d8d8d8'}, wear:[{k:'shorts',c:'#1f4f2f'},{k:'briefs',c:'#1f4f2f'}], metal:['arm_r','leg_l'], extras:['cyberauge','antenne'] },
  tentakel:{ name:'Tentakel-Touri Klaus', g:'m', body:'alien', skin:'#a27ae0', hair:null, wear:[{k:'shirt',c:'#ffd23f',pat:'hawaii2',c2:'#7a3bd8'},{k:'shorts',c:'#2a2a6a'},{k:'briefs',c:'#2a2a6a'}], extras:['tentakelbart:#8a5ad8','drittauge','kamera'] },
  // 1.5 Krawall-Gäste
  handtuch:{ name:'Handtuch-Hartmut', g:'m', body:'dick', skin:'#f0c4a4', shape:{fat:0.6}, hair:{s:'Buzzed',c:'#8a7a6a'}, beard:'#8a7a6a', wear:[{k:'trunks',c:'#1c1c1c'},{k:'briefs',c:'#1c1c1c'},{k:'shoes',c:'#3a6ad8'}], extras:['sonnenbrille'], krawall:'liege' },
  boxjunge:{ name:'Bluetooth-Boxen-Kevin', g:'m', body:'muskel', skin:'#d9a37c', shape:{muscle:0.5}, hair:{s:'Buzzed',c:'#1b1b1b'}, wear:[{k:'shorts',c:'#ff2fa0',pat:'camo'},{k:'briefs',c:'#ff2fa0'},{k:'shoes',c:'#ffffff'}], extras:['basecap:#111111'], krawall:'box' },
  meckeroma:{ name:'Mecker-Margot', g:'f', body:'oma', h:0.92, skin:'#ecc6ae', shape:{fat:0.6,belly:1.5,age:1,slim:1.2}, cap:true, wear:[{k:'badeanzug',c:'#1a3a6a',pat:'dots',c2:'#ffffff'},{k:'swim',c:'#1a3a6a'}], extras:['kappe:#ffffff','brille'], krawall:'meckern' },
  // 1.5 VIP-/Prüfer-Besuch
  pruefer:{ name:'Gesundheitsamt-Gerd', g:'m', body:'mann', skin:'#e8c0a0', hair:{s:'SimpleParted',c:'#6a6a6a'}, noFKK:true, wear:[{k:'longshirt',c:'#f0f0f0'},{k:'tie',c:'#6a1a1a'},{k:'pants',c:'#3a3a40'},{k:'shoes',c:'#1a1a1a'}], extras:['brille'] },
  influencer:{ name:'Influencerin Cheyenne', g:'f', body:'frau', skin:'#f0c09a', hair:{s:'Long',c:'#f2d27a'}, noFKK:true, wear:[{k:'bikini',c:'#ff4fb0'},{k:'swim',c:'#ff4fb0'}], extras:['sonnenbrille:kopf'] },
  buergermeister:{ name:'Bürgermeister Bodo', g:'m', body:'dick', skin:'#f0c0a4', shape:{fat:0.8}, hair:{s:'SimpleParted',c:'#9a9a9a'}, noFKK:true, wear:[{k:'trunks',c:'#2a2a6a',pat:'stripes',c2:'#ffffff'},{k:'briefs',c:'#2a2a6a'}], decals:['pearls'], extras:['brille'] },
  // Personal
  bademeister:{ name:'Bademeister', g:'m', body:'muskel', skin:'#d6a07a', shape:{muscle:0.8}, hair:{s:'SimpleParted',c:'#e3c36b'}, noFKK:true, wear:[{k:'tank',c:'#ffffff'},{k:'shorts',c:'#d42020'},{k:'briefs',c:'#d42020'}], decals:['cross'], extras:['pfeife','sonnenbrille'] },
  putzfrau:{ name:'Putzfrau', g:'f', body:'frau', skin:'#e8b58e', hair:{s:'Buns',c:'#5b3a1e'}, noFKK:true, wear:[{k:'kittel',c:'#6fa8dc'},{k:'gloves',c:'#f0e040'},{k:'boots',c:'#f0e040'}], extras:['kopftuch:#e04848'] },
  hausmeister:{ name:'Techniker', g:'m', body:'mann', skin:'#e2b08e', hair:{s:'Buzzed',c:'#3a2a1a'}, beard:'#3a2a1a', noFKK:true, wear:[{k:'shirt',c:'#f4f4f4'},{k:'overall',c:'#2f5fa8'},{k:'boots',c:'#5a3a20'}], extras:['basecap:#c8282a'] },
  spanner:{ name:'Spanner', g:'m', body:'mann', skin:'#e6b894', hair:{s:'Buzzed',c:'#6a4a30'}, beard:'#6a4a30', noFKK:true, wear:[{k:'longshirt',c:'#f2f2f2'},{k:'tie',c:'#1a1a1a'},{k:'trench',c:'#b89a62'},{k:'pants',c:'#2a2a2e'},{k:'shoes',c:'#1a1a1a'}], extras:['fedora','sonnenbrille','fernglas'] },
  kalle:{ name:'Security Kalle', g:'m', body:'muskel', skin:'#c98e62', shape:{muscle:1.2}, hair:{s:'Buzzed',c:'#2a2018'}, noFKK:true, guard:true, wear:[{k:'shirt',c:'#18181c'},{k:'pants',c:'#202024'},{k:'boots',c:'#111'}], decals:[{k:'back',t:'SECURITY',col:'#ffd23f'},{k:'front',t:'SECURITY',col:'#ffd23f'}], extras:['sonnenbrille','ohrstoepsel'] },
  kioskler:{ name:'Pommes-Paul', g:'m', body:'dick', skin:'#e8b894', shape:{fat:0.5}, hair:{s:'Buzzed',c:'#2a1a10'}, beard:'#2a1a10', noFKK:true, wear:[{k:'shirt',c:'#ffffff'},{k:'kittel',c:'#f4f4f4'},{k:'pants',c:'#3a3a3a'},{k:'shoes',c:'#222'}], decals:[{k:'front',t:'POMMES',col:'#d42020'}], extras:['basecap:#ffd23f'] },
  aufguss:{ name:'Aufguss-Achim', g:'m', body:'muskel', skin:'#d9a37c', shape:{muscle:0.6}, hair:{s:'Buzzed',c:'#1b1b1b'}, beard:'#1b1b1b', noFKK:true, wear:[{k:'towel',c:'#ffffff',c2:'#2a7ad0'},{k:'briefs',c:'#ffffff'}], extras:[] },
};
export const GUEST_IDS=['kumpel','oma','touri','zombie','daemonin','teufel','cyborg','tentakel','handtuch','boxjunge','meckeroma'];
export const VIP_IDS=['pruefer','influencer','buergermeister'];
export const STAFF_IDS=['bademeister','putzfrau','hausmeister','spanner','kalle','kioskler','aufguss'];
export function spec15(id){ const s=CAST15[id]; return s?JSON.parse(JSON.stringify(s)):null; }
