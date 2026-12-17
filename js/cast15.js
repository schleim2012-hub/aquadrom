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
  // 2.0 – normale Badegäste (Vielfalt: Alter, Körper, Kleidung, Haare)
  rentner:{ name:'Rentner-Rudi', g:'m', body:'dick', h:0.95, skin:'#efc4a6', shape:{fat:0.5,belly:1.4,age:1}, hair:{s:'Buzzed',c:'#d6d6d6'}, wear:[{k:'trunks',c:'#2a4a8a'},{k:'briefs',c:'#2a4a8a'}], extras:['brille'] },
  erna:{ name:'Oma Erna', g:'f', body:'oma', h:0.91, skin:'#f0cbb4', shape:{fat:0.3,belly:1.1,age:1,slim:1.1}, cap:true, wear:[{k:'badeanzug',c:'#2a8a6a',pat:'floral'},{k:'swim',c:'#2a8a6a'}], extras:['kappe:#ffffff'] },
  vereinj:{ name:'Schwimmverein-Jonas', g:'m', body:'mann', h:0.92, skin:'#ecbf9c', shape:{muscle:0.35}, cap:true, wear:[{k:'briefs',c:'#1f5fae'}], extras:['kappe:#1f5fae'] },
  vereinm:{ name:'Schwimmverein-Lea', g:'f', body:'frau', h:0.9, skin:'#f2c8a8', cap:true, wear:[{k:'badeanzug',c:'#d8302f',pat:'stripes',c2:'#ffffff'},{k:'swim',c:'#d8302f'}], extras:['kappe:#d8302f'] },
  papa:{ name:'Familienvater Uwe', g:'m', body:'dick', skin:'#e8b894', shape:{fat:0.35,belly:1.25}, hair:{s:'SimpleParted',c:'#4a3020'}, beard:'#4a3020', wear:[{k:'trunks',c:'#3a6a3a',pat:'stripes',c2:'#ffffff'},{k:'briefs',c:'#3a6a3a'}], extras:[] },
  mama:{ name:'Mutti Sabine', g:'f', body:'frau', skin:'#f0c2a0', shape:{fat:0.25}, hair:{s:'Buns',c:'#8a5a2a'}, wear:[{k:'badeanzug',c:'#ff7a4a',pat:'dots',c2:'#ffffff'},{k:'swim',c:'#ff7a4a'}], extras:['sonnenbrille:kopf'] },
  kindj:{ name:'Kevin (8)', g:'m', body:'mann', h:0.6, kid:true, skin:'#f2c8a4', hair:{s:'Buzzed',c:'#e0b060'}, wear:[{k:'shorts',c:'#ffd23f'},{k:'briefs',c:'#ffd23f'}], extras:['schwimmfluegel'] },
  kindm:{ name:'Chantal (7)', g:'f', body:'frau', h:0.58, kid:true, skin:'#f4cdb0', hair:{s:'Long',c:'#6a4022'}, wear:[{k:'bikini',c:'#ff7ab8'},{k:'swim',c:'#ff7ab8'}], extras:['schwimmfluegel'] },
  surfsascha:{ name:'Surfer-Sascha', g:'m', body:'muskel', skin:'#d29a70', shape:{muscle:0.4}, hair:{s:'Long',c:'#f2d27a'}, wear:[{k:'shorts',c:'#2fb0c0',pat:'hawaii',c2:'#ffd23f'},{k:'briefs',c:'#2fb0c0'}], extras:[] },
  touristin:{ name:'Touristin Gabi', g:'f', body:'frau', skin:'#f4b89a', sunburn:true, shape:{fat:0.3}, hair:{s:'Long',c:'#c87a3a'}, wear:[{k:'bikini',c:'#2fb0c0'},{k:'swim',c:'#2fb0c0'}], extras:['sonnenbrille','fedora'] },
  strandopa:{ name:'Strand-Opa Fiete', g:'m', body:'dick', h:0.94, skin:'#d8a07a', shape:{fat:0.6,belly:1.5,age:1}, hair:{s:'Buzzed',c:'#f0f0f0'}, beard:'#f0f0f0', wear:[{k:'briefs',c:'#d8302f'}], extras:['fedora'] },
  teenie:{ name:'Teenie Justin', g:'m', body:'mann', h:0.86, skin:'#e6b48e', shape:{slim:1.2}, hair:{s:'SimpleParted',c:'#1b1b1b'}, wear:[{k:'shorts',c:'#2a2a2a',pat:'camo'},{k:'briefs',c:'#2a2a2a'}], extras:['basecap:#ff2fa0'] },
  marco:{ name:'Muckibude-Marco', g:'m', body:'muskel', skin:'#c98e62', shape:{muscle:1.0}, hair:{s:'Buzzed',c:'#2a2018'}, wear:[{k:'briefs',c:'#ff2fa0'}], extras:['sonnenbrille'] },
  broesel:{ name:'Frau Dr. Brösel', g:'f', body:'frau', h:0.96, skin:'#f2cdb4', shape:{fat:0.15,age:0.6}, hair:{s:'Buns',c:'#9a9a9a'}, wear:[{k:'badeanzug',c:'#1a3a6a'},{k:'swim',c:'#1a3a6a'}], extras:['brille'] },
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
