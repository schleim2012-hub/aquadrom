// Aquadrom 1.1 – Look → Low-Poly-Spec
const H=(s)=>{ let h=7; for(let i=0;i<s.length;i++) h=(h*31+s.charCodeAt(i))>>>0; return h; };
export const GUEST_SPEC={
  normalo:(L,f)=>({ mouth:'smile', hairStyle:f?'long':'short', suitPat:f?'plain':'plain' }),
  oma:()=>({ old:true, hairStyle:'bun', onepiece:true, suitPat:'flower', suit2:'#ffd0e8', cap:'#ff7fb0', mouth:'smile', brows:'up', glasses:true }),
  kind:()=>({ kid:true, hairStyle:'spiky', mouth:'grin', floaties:'#ff7a1a' }),
  touri:()=>({ skin:'#f08a74', hairStyle:'short', mouth:'o', shades:true, shirt:'#ffd23f', suitPat:'flower', camera:true, blush:true }),
  protz:()=>({ hairStyle:'slick', chain:true, mouth:'grin', shades:true, hairy:true }),
  rentner:()=>({ old:true, hairStyle:'bald', cap:'#ffffff', mustache:'#cfcfcf', mouth:'flat', belly:true }),
  schwitzer:()=>({ fat:true, towel:true, hairStyle:'short', mouth:'o', blush:true, brows:'sad' }),
  influ:()=>({ hairStyle:'long', phone:true, mouth:'pout', lips:'#ff3f8a', lashes:true }),
  muckis:()=>({ buff:true, hairStyle:'mohawk', mouth:'grin', brows:'angry' }),
  nixe:()=>({ hairStyle:'long', tail:true, mouth:'smile', lips:'#ff6fa0' }),
  kaltduscher:()=>({ hairStyle:'short', beard:'#f1e08a', mouth:'grin', blush:true, buff:true }),
  vip:()=>({ hairStyle:'slick', shades:true, chain:true, shirt:'#ffd400', shirtText:'★', mouth:'grin' }),
  sandburg:()=>({ hairStyle:'short', hat:'visor', hatCol:'#ffd23f', mouth:'smile', tool:true }),
  surfer:()=>({ hairStyle:'long', mouth:'grin', shades:true, sleeveless:true }),
  alien:()=>({ eyes:3, antenna:true, hairStyle:'none', ears:'pointy', mouth:'smile', glow:'#59ffe9' }),
  okto:()=>({ tentacles:true, tentCol:'#ff7a8a', hairStyle:'none', eyes:2, mouth:'o' }),
  glibber:()=>({ slime:true, hairStyle:'none', eyes:1, mouth:'grin' }),
  geist:()=>({ ghost:true, hairStyle:'bald', mustache:'#dfe9ef', whistle:true, shirt:'#d8302f', shirtText:'1987', mouth:'flat', hat:'visor', hatCol:'#d8302f' }),
  kumpel:()=>({ hairStyle:'messy', hair:'#6a4022', shirt:'#f4f2ee', print:'smiley', trim:'#c8202a', badge:'Kalle', suit:'#c8202a', suit2:'#ffffff', trunks:'board', mouth:'flat', brows:'up' }),
  // ---- neue Monster-Gäste ----
  daemonin:()=>({ fem:true, hairStyle:'spiky', fire:true, horns:'#d8c09a', ears:'pointy', mouth:'grin', brows:'angry', lips:'#c0203a', suit:'#d8302f', longPants:'#3f6ab0', denim:true, demonTail:true, eyeCol:'#ffcf3a' }),
  teufel:()=>({ skin:'#d84a3a', horns:'#2a1a1a', hairStyle:'slick', hair:'#1a0a0a', robe:'#ffffff', demonTail:true, mouth:'fangs', brows:'angry', beard:'#1a0a0a', eyeCol:'#ffcf3a' }),
  zombie:()=>({ skin:'#8fc27a', zombie:true, shirt:'#ffffff', tie:'#2a4a8a', floaties:'#ff7a1a', hairStyle:'short', hair:'#3a3a2a', mouth:'o', eyes:2, eyeCol:'#ffffff' }),
  traumbm:()=>({ eyes:5, skin:'#f6d8e8', shirt:'#ffcce8', shirtText:'BADEAUFSICHT', whistle:true, hairStyle:'none', mouth:'smile', glow:'#ff3fd8', hat:'visor', hatCol:'#b8f0ff' }),
  tentakel:()=>({ tentacles:true, tentCol:'#7a3bd8', skin:'#a77ae8', shirt:'#ffd23f', suitPat:'flower', camera:true, hat:'cap', hatCol:'#ff8a1f', eyes:2, mouth:'grin' }),
  cyborg:()=>({ cyborg:true, old:true, hairStyle:'bald', antenna:true, mustache:'#cfcfcf', belly:true, mouth:'flat', cane:true }),
  zauberer:()=>({ robe:'#3a2a8a', hat:'wizard', hatCol:'#3a2a8a', beard:'#f2f2f2', wand:true, old:true, mouth:'smile', hairStyle:'long', hair:'#f2f2f2' }),
  auge:()=>({ eyeball:true }),
  fischkopp:()=>({ fish:true, skin:'#6ac0d8', buff:true, hairStyle:'none' }),
  wolkenfee:()=>({ fem:true, wings:'#ffd0f0', hairStyle:'long', hair:'#ffc0e8', skin:'#fff0f6', suit:'#b8e8ff', mouth:'smile', blush:true, eyes:2, eyeCol:'#8ad8ff' }),
};
export function guestSpec(look,fem,fkk){ const L=look||{}; const id=L.id||'normalo'; const fn=GUEST_SPEC[id]||GUEST_SPEC.normalo; const x=fn(L,fem);
  const s={ skin:L.skin, suit:L.suit, hair:L.hair, fem:!!fem, kid:!!L.kid, cap:L.cap, chain:!!L.gold, shades:!!L.shades, towel:!!L.towel, phone:!!L.phone, buff:!!L.buff, ...x };
  if(x.fem) s.fem=true; if(s.kid) s.fem=false; if(L.cap&&!x.hat) s.cap=L.cap; if(fkk&&s.fem&&!s.kid&&!s.onepiece&&!s.robe&&!s.shirt) s.fkk=true;
  if(fkk&&s.fem&&!s.kid&&s.onepiece&&id==='oma'){ s.onepiece=false; s.fkk=true; }
  for(const k in s) if(s[k]===undefined||s[k]===false) delete s[k]; return s; }
export const STAFF_SPEC={
  bademeister:{ buff:true, suit:'#d8302f', skin:'#d9a37c', hair:'#3a2a1a', hairStyle:'short', whistle:true, hat:'visor', hatCol:'#d8302f', shades:true, mustache:'#3a2a1a', mouth:'flat', shirt:'#ffffff', sleeveless:true, shirtText:'BADEMEISTER', shirtTextCol:'#d8302f' },
  putzfrau:{ fem:true, skin:'#f1c7a5', hair:'#7a4a22', hairStyle:'bun', apron:'#ffb0d0', shirt:'#e86fa8', longPants:'#5a3a6a', cap:'#2fd1c5', mop:true, brows:'angry', mouth:'frown', old:true, gloves:'#ffd23f' },
  hausmeister:{ skin:'#e7b48f', hair:'#5a4a3a', shirt:'#2f6fc0', longPants:'#2f6fc0', hat:'cap', hatCol:'#1f3f7a', mustache:'#5a4a3a', tool:true, belly:true, mouth:'flat', brows:'flat', shirtText:'HM', longSleeves:true },
  kioskler:{ fat:true, skin:'#f1c7a5', hair:'#2a1a10', shirt:'#ffffff', apron:'#d8302f', hat:'paper', mustache:'#2a1a10', mouth:'grin', longPants:'#333333' },
  security:{ buff:true, skin:'#8d5a3b', hairStyle:'bald', shirt:'#1a1a22', shirtText:'SECURITY', shirtTextCol:'#ffd23f', shades:true, longPants:'#1a1a22', mouth:'flat', brows:'angry' },
  aufguss:{ robe:'#3a2a8a', hat:'wizard', hatCol:'#3a2a8a', beard:'#f2f2f2', hair:'#f2f2f2', hairStyle:'long', wand:true, skin:'#f4b49a', old:true, mouth:'grin', towel:true },
};
export function staffSpec(type,look){ const s={...(STAFF_SPEC[type]||STAFF_SPEC.hausmeister)}; if(look&&look.skin&&type!=='security'&&type!=='bademeister') s.skin=look.skin; return s; }
export const SPANNER_SPEC=(papa)=>papa?{ coat:'#2a2a30', hat:'fedora', hatCol:'#111111', camera:true, stubble:true, mouth:'grin', skin:'#e9c4a0', hair:'#1a1a1a', longPants:'#2a2a30', shades:true }
  :{ coat:'#b59a6a', hat:'fedora', hatCol:'#6b4a2a', bino:true, stubble:true, mouth:'grin', skin:'#e9c4a0', hair:'#3a2a1a', longPants:'#3a3a40', brows:'up' };
