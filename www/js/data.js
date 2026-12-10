// Aquadrom – Spieldaten (alles Deutsch, Ruhrpott-Humor)
export const WORLDS = [
  { id:'hallenbad', name:'Hallenbad', sub:'Städtisches Hallenbad „Glück Auf“', img:'img/w1.jpg', lvl:1, cost:0, gw:16, gh:12, start:[3,2,11,9], indoor:true,
    floor:['#cfe3ea','#bcd5de'], grout:'#9fb9c4', wall:'#d8cdb5', wallTrim:'#3f78a8', fee:3,
    blurb:'Gekachelt, nach Chlor müffelnd und mit Charme wie ein Pommes-Schranke. Hier fängt alles an.' },
  { id:'freibad', name:'Freibad', sub:'Sommerbad „Am Pütt“', img:'img/w2.jpg', lvl:6, cost:6000, gw:20, gh:15, start:[4,3,14,11], indoor:false,
    floor:['#7fbf4f','#73b346'], grout:'#69a43f', wall:'#5c8f3a', wallTrim:'#e9e1cf', fee:5,
    blurb:'Liegewiese, Pommes, Sonnenbrand. Die Mutter aller Freibäder.' },
  { id:'strand', name:'Strand', sub:'Bucht „Ruhrpott-Riviera“', img:'img/w3.jpg', lvl:11, cost:25000, gw:22, gh:16, start:[4,2,16,11], indoor:false, sea:true,
    floor:['#ecd49a','#e4c98b'], grout:'#d7ba7a', wall:'#7a6a4a', wallTrim:'#fff', fee:8,
    blurb:'Sand in jeder Ritze, rote Rettungstürme und Wellen wie im Fernsehen.' },
  { id:'alien', name:'Alien-Strand', sub:'Planet „Glorbax VII“', img:'img/w4.jpg', lvl:16, cost:90000, gw:22, gh:16, start:[4,2,16,11], indoor:false, sea:true, alien:true,
    floor:['#9a7fa8','#8e7299'], grout:'#7d6488', wall:'#3c2a5c', wallTrim:'#59ffe9', fee:13,
    blurb:'Neon-Wasser, Pilze so groß wie Trinkhallen und Gäste mit drei Augen.' },
  { id:'liminal', name:'Liminal-Space-Bad', sub:'Die Poolrooms – Ebene ∞', img:'img/w5.jpg', lvl:22, cost:300000, gw:26, gh:20, start:[2,2,24,18], indoor:true, liminal:true,
    floor:['#f1f1ec','#e7e8e2'], grout:'#cfd3cf', wall:'#ecece6', wallTrim:'#bfd8d4', fee:20,
    blurb:'Endlose Kacheln, türkises Wasser, kein Ausgang. Hier darfst du ALLES bauen.' },
];

// cat: becken, attraktion, ruhe, essen, service, technik, sauna, deko
// size [w,h] in Kacheln, cap = gleichzeitige Gäste, fee = Ausgabe pro Nutzung, joy = Laune+
// levels: [Name je Stufe], up = Kosten-Faktoren
export const BUILD = {
  kasse:   { name:'Kassenhäuschen', cat:'service', size:[2,1], cost:0, lvl:1, cap:0, fee:0, joy:0, levels:['Bretterbude','Kasse mit Drehkreuz','Empfangs-Palast'], up:[0,900,6000], noSell:true, desc:'Hier wird abkassiert. Höhere Stufe = mehr Eintritt und schnellerer Einlass.' },
  becken_k:{ name:'Nichtschwimmer\u00adbecken', cat:'becken', size:[3,3], cost:350, lvl:1, cap:6, fee:0, joy:6, pool:true, levels:['Gammelbecken','Gekacheltes Becken','Becken mit Unterwasserlicht'], up:[0,700,3500], desc:'Kleines Becken für Planscher. Ohne Becken kein Bad, logisch.' },
  becken:  { name:'Schwimmer\u00adbecken', cat:'becken', size:[5,3], cost:1400, lvl:2, cap:12, fee:0, joy:9, pool:true, levels:['25-m-Becken','Becken mit Bahnen','Wettkampfbecken'], up:[0,2500,9000], desc:'Bahnen ziehen, Arschbomben, Chlor in den Augen.' },
  kinder:  { name:'Kinderbecken', cat:'becken', size:[2,2], cost:500, lvl:3, cap:4, fee:0, joy:5, pool:true, kids:true, levels:['Planschbecken','Kinderbecken mit Fontäne','Piratenbecken'], up:[0,900,3000], desc:'Warm. Verdächtig warm. Frag nicht.' },
  sprung:  { name:'Sprungturm', cat:'attraktion', size:[2,3], cost:900, lvl:2, cap:3, fee:1, joy:12, pool:true, levels:['1-m-Brett','3-m-Turm','10-m-Turm'], up:[0,1800,7000], desc:'Mit eigenem Sprungbecken. Ab 10 m wird’s Mutprobe.' },
  rutsche: { name:'Wasserrutsche', cat:'attraktion', size:[2,4], cost:2200, lvl:4, cap:4, fee:2, joy:16, pool:true, levels:['Kinderrutsche','Röhrenrutsche','Black-Hole-Looping'], up:[0,4000,14000], desc:'Mit Landebecken. Je höher die Stufe, desto lauter das Gekreische.' },
  wellen:  { name:'Wellenbecken', cat:'becken', size:[5,4], cost:9000, lvl:10, cap:16, fee:2, joy:20, pool:true, levels:['Wellenbecken','Brandungsbecken','Tsunami-Becken'], up:[0,12000,35000], desc:'Alle 30 Sekunden geht die Welle. Und die Bikinihose.' },
  liege:   { name:'Liege', cat:'ruhe', size:[1,1], cost:40, lvl:1, cap:1, fee:0, joy:4, levels:['Plastikstuhl','Holzliege','Luxusliege mit Schirm'], up:[0,90,300], desc:'Handtuch drauf, Revier markiert.' },
  bank:    { name:'Sitzbank', cat:'ruhe', size:[1,1], cost:60, lvl:1, cap:2, fee:0, joy:2, levels:['Holzbank','Parkbank','Designerbank'], up:[0,120,400], desc:'Für Omas, Opas und Leute mit Wadenkrampf.' },
  umkleide:{ name:'Umkleide', cat:'service', size:[2,1], cost:300, lvl:1, cap:3, fee:0, joy:3, cap_bonus:6, levels:['Bretterverschlag','Umkleidekabinen','Spind-Center'], up:[0,600,2500], desc:'Mehr Gäste passen rein. Ohne Umkleide zieht man sich halt am Beckenrand um. Igitt.' },
  dusche:  { name:'Dusche', cat:'service', size:[1,1], cost:120, lvl:1, cap:2, fee:0, joy:3, clean:2, levels:['Kaltwasserdusche','Warmdusche','Regenwalddusche'], up:[0,250,900], desc:'Vor dem Baden duschen! Steht ja auch da. Macht trotzdem keiner.' },
  wc:      { name:'Klohäuschen', cat:'service', size:[1,1], cost:180, lvl:2, cap:2, fee:1, joy:3, clean:3, levels:['Dixi-Klo','Kachel-WC','Gold-Thron'], up:[0,400,1500], desc:'Weniger Pipi im Becken. Theoretisch.' },
  kiosk:   { name:'Pommesbude', cat:'essen', size:[2,2], cost:600, lvl:2, cap:3, fee:6, joy:7, dirt:3, levels:['Snackautomat','Pommesbude','Imbiss-Palast'], up:[0,1500,6000], desc:'Pommes Schranke, Currywurst, Pils. Macht Kohle – und Müll.' },
  eis:     { name:'Eiswagen', cat:'essen', size:[1,1], cost:450, lvl:5, cap:2, fee:4, joy:6, dirt:2, levels:['Eiskarre','Eiswagen','Gelato-Mobil'], up:[0,900,3000], desc:'Ein Bällchen Malaga, zwei Bällchen Zufriedenheit.' },
  bar:     { name:'Beach-Bar', cat:'essen', size:[2,2], cost:3500, lvl:11, cap:4, fee:12, joy:10, dirt:2, worlds:['strand','alien','liminal','freibad'], levels:['Bierbude','Cocktailbar','Tiki-Lounge'], up:[0,5000,15000], desc:'Schirmchen im Glas, Sonnenbrand im Nacken.' },
  filter:  { name:'Filteranlage', cat:'technik', size:[1,1], cost:250, lvl:2, cap:0, fee:0, joy:0, filter:1, levels:['Rumpelfilter','Sandfilter','Ozon-Turbofilter'], up:[0,700,3000], breaks:true, desc:'Hält das Wasser klar. Ohne Filter: Algensuppe.' },
  turm:    { name:'Rettungsturm', cat:'technik', size:[1,1], cost:400, lvl:3, cap:0, fee:0, joy:2, guard:1, levels:['Hochsitz','Rettungsturm','Baywatch-Turm'], up:[0,900,3500], desc:'Besserer Überblick für die Bademeister. Jeder Turm = ein Teleport-Punkt im 3D-Turm-Modus!' },
  // Sauna & Wellness
  dusche_s:{ name:'Erlebnisdusche', cat:'sauna', size:[1,1], cost:350, lvl:3, cap:2, fee:1, joy:5, sauna:true, levels:['Schwallbrause','Kübeldusche','Tropenregen-Dusche'], up:[0,700,2200], desc:'Schwall von oben. Wach in 0,3 Sekunden.' },
  sauna:   { name:'Finnische Sauna', cat:'sauna', size:[2,2], cost:1600, lvl:4, cap:4, fee:5, joy:12, sauna:true, breaks:true, levels:['Holzhütte 80 °C','Blockhaus-Sauna 90 °C','Aufguss-Tempel 100 °C'], up:[0,3500,10000], desc:'Ab Stufe 2 mit Aufguss. Handtuch drunter, sonst Ärger mit dem Aufguss-Meister!' },
  eiswasser:{name:'Eiswasser-Tauch\u00adbecken', cat:'sauna', size:[1,1], cost:700, lvl:5, cap:1, fee:1, joy:8, sauna:true, pool:true, cold:true, levels:['Eiswasser-Bottich','Eiswasser-Tauchbecken','Gletscher-Becken'], up:[0,1400,4500], desc:'Eiskaltes Wasser nach der Sauna. Erst Schrei, dann Glück.' },
  ruhe:    { name:'Ruheraum', cat:'sauna', size:[2,2], cost:1200, lvl:6, cap:4, fee:2, joy:9, sauna:true, levels:['Ruheecke','Ruheraum mit Wärmeliegen','Lounge mit Kamin'], up:[0,2400,7000], desc:'Psst! Wer hier schnarcht, fliegt raus.' },
  dampf:   { name:'Dampfbad', cat:'sauna', size:[2,2], cost:2400, lvl:7, cap:4, fee:5, joy:11, sauna:true, breaks:true, levels:['Dampfkammer','Kräuter-Dampfbad','Hamam'], up:[0,4500,12000], desc:'Nebel wie im Pott 1965 – nur mit Eukalyptus.' },
  whirl:   { name:'Whirlpool', cat:'sauna', size:[2,2], cost:3200, lvl:8, cap:4, fee:4, joy:14, sauna:true, pool:true, breaks:true, levels:['Blubberwanne','Whirlpool','Champagner-Whirlpool'], up:[0,5500,15000], desc:'Blubbert. Manchmal auch ohne Düse.' },
  holz:    { name:'Holzdeck', cat:'sauna', size:[1,1], cost:15, lvl:3, cap:0, fee:0, joy:1, floorItem:true, levels:['Holzdeck'], up:[0], desc:'Bodenbelag für den Saunabereich. Gemütlich wie ein Schrebergarten.' },
  // Deko
  pflanze: { name:'Topfpalme', cat:'deko', size:[1,1], cost:30, lvl:1, cap:0, fee:0, joy:2, deco:true, levels:['Topfpalme','Große Palme','Palme mit Lichterkette'], up:[0,60,200], desc:'Grün macht glücklich. Und versteckt Spanner. Ups.' },
  schirm:  { name:'Sonnenschirm', cat:'deko', size:[1,1], cost:50, lvl:2, cap:0, fee:0, joy:2, deco:true, levels:['Sonnenschirm','Großschirm','Sonnensegel'], up:[0,90,250], desc:'Schatten für Bleichgesichter.' },
  zwerg:   { name:'Gartenzwerg im Bademantel', cat:'deko', size:[1,1], cost:120, lvl:4, cap:0, fee:0, joy:4, deco:true, levels:['Gartenzwerg','Zwerg mit Schnorchel','Goldzwerg'], up:[0,200,900], desc:'Das Wahrzeichen jeder Schrebergarten-Kultur.' },
  blumen:  { name:'Blumenkübel', cat:'deko', size:[1,1], cost:25, lvl:1, cap:0, fee:0, joy:1, deco:true, levels:['Geranien','Blumenbeet','Rosenbogen'], up:[0,50,180], desc:'Für Oma Hildes Seelenfrieden.' },
  kristall:{ name:'Neon-Kristall', cat:'deko', size:[1,1], cost:400, lvl:16, cap:0, fee:0, joy:6, deco:true, worlds:['alien','liminal'], levels:['Glimmkristall','Neonkristall','Pulsar-Kristall'], up:[0,600,2000], desc:'Leuchtet. Summt. Bitte nicht ablecken.' },
  pilz:    { name:'Riesenpilz', cat:'deko', size:[1,1], cost:300, lvl:16, cap:0, fee:0, joy:5, deco:true, worlds:['alien','liminal'], levels:['Glühpilz','Riesen-Glühpilz','Kaiserpilz'], up:[0,500,1600], desc:'Alien-Flora. Nicht in die Pfanne hauen!' },
  saeule:  { name:'Kachelsäule', cat:'deko', size:[1,1], cost:200, lvl:6, cap:0, fee:0, joy:3, deco:true, levels:['Kachelsäule','Bogen-Säule','Endlos-Säule'], up:[0,300,1000], desc:'Für den gepflegten Liminal-Grusel.' },
};
export const BUILD_ORDER = ['becken_k','liege','umkleide','dusche','pflanze','blumen','bank','becken','kiosk','wc','filter','sprung','schirm','kinder','turm','dusche_s','holz','sauna','rutsche','zwerg','eis','eiswasser','ruhe','saeule','dampf','whirl','wellen','bar','kristall','pilz'];
export const CATS = { alle:'Alle', becken:'Becken', attraktion:'Spaß', ruhe:'Liegen', essen:'Futter', service:'Service', technik:'Technik', sauna:'Sauna & Wellness', deko:'Deko' };

export const STAFF = {
  bademeister:{ name:'Bademeister', lvl:2, cost:500, wage:2, color:'#d8302f', desc:'Wirft Spanner raus, rettet Ertrinkende, pfeift Arschbomben ab.', perk:'Spanner & Unfälle' },
  putzfrau:   { name:'Putzfrau', lvl:2, cost:350, wage:1.5, color:'#e86fa8', desc:'Frau Kowalski. Wischt alles weg – auch deine Ausreden.', perk:'Müll & Algen' },
  hausmeister:{ name:'Hausmeister', lvl:3, cost:600, wage:2, color:'#2f6fc0', desc:'Hat für alles einen Schlüssel und für nichts Zeit.', perk:'Reparaturen' },
  roboter:    { name:'Pool-Roboter', lvl:5, cost:1500, wage:0.5, color:'#9aa7b4', desc:'Saugt den Beckenboden – auch offline. Heißt „Kalle 3000“.', perk:'Wasser offline sauber' },
  kioskler:   { name:'Kiosk-Personal', lvl:4, cost:700, wage:2, color:'#f2f2f2', desc:'Brät Pommes in Rekordzeit. Mehr Umsatz, auch offline.', perk:'+Umsatz' },
  security:   { name:'Security', lvl:8, cost:1800, wage:3, color:'#22262b', desc:'Zwei Meter, Sonnenbrille, null Humor. Gegen Paparazzi & Krawallbrüder.', perk:'Paparazzi & Rowdys' },
  aufguss:    { name:'Aufguss-Meister', lvl:6, cost:1200, wage:2.5, color:'#f0f0f0', desc:'Wedelt das Handtuch wie ein Helikopter. Sauna-Gäste zahlen extra.', perk:'Sauna +Geld' },
};

// Besucher-Sammelbuch
export const GUESTS = [
  { id:'normalo', name:'Otto Normalbader', lvl:1, bonus:'—', quote:'„Einmal Erwachsener, bitte. Mit Pommes.“', skin:'#f1c7a5', suit:'#2a64b8', hair:'#5b3a1e' },
  { id:'oma', name:'Oma Hilde', lvl:1, bonus:'+Ruhe, mag Blumen', quote:'„Früher war das Wasser nasser.“', skin:'#efc9b0', suit:'#7a3e8e', hair:'#e8e8e8', cap:'#ff7fb0' },
  { id:'kind', name:'Arschbomben-Kevin', lvl:1, bonus:'+Spaß, macht Dreck', quote:'„GUCK MAL! GUCK MAL! GUCK MAAAL!“', skin:'#f3cdb0', suit:'#f2a51b', hair:'#d9a441', kid:true },
  { id:'touri', name:'Sonnenbrand-Touri', lvl:2, bonus:'kauft viel Eis', quote:'„Sonnencreme? Is was für Weicheier.“', skin:'#f08a74', suit:'#d6362f', hair:'#e3c36b' },
  { id:'protz', name:'Goldkettchen-Protzer', lvl:3, bonus:'zahlt doppelt am Kiosk', quote:'„Weißt du, wat die Kette gekostet hat?“', skin:'#d9a37c', suit:'#111', hair:'#1b1b1b', gold:true },
  { id:'rentner', name:'Bahnen-Rentner Horst', lvl:3, bonus:'zieht treu Bahnen, kommt jeden Tag', quote:'„Bahn 3 ist MEINE Bahn. Seit 1974.“', skin:'#eec3a4', suit:'#1f4f2f', hair:'#cfcfcf', cap:'#fff' },
  { id:'schwitzer', name:'Sauna-Schwitzer', lvl:4, bonus:'+Geld in der Sauna', quote:'„Noch’n Aufguss! Ich spür noch meine Ohren.“', skin:'#f4b49a', suit:'#fff', hair:'#7a4b2a', towel:true },
  { id:'influ', name:'Influencerin Cheyenne', lvl:5, bonus:'+Ruf (postet alles)', quote:'„Link in Bio, Schatzi!“', skin:'#f3caa8', suit:'#ff4fa3', hair:'#ffd35c', phone:true },
  { id:'muckis', name:'Muckibuden-Mike', lvl:6, bonus:'Spanner haben Angst vor ihm', quote:'„Bro, heute ist Bizeps-Tag. Jeden Tag.“', skin:'#c98a5c', suit:'#ff8a00', hair:'#2a1a10', buff:true },
  { id:'nixe', name:'Hobby-Nixe Jacqueline', lvl:7, bonus:'+Spaß im Becken', quote:'„Ich bin eigentlich ’ne Meerjungfrau. Nur halt aus Bottrop.“', skin:'#f3cdb3', suit:'#2fd1c5', hair:'#ff5b7a', tail:true },
  { id:'kaltduscher', name:'Eisbader Olaf', lvl:8, bonus:'liebt das Eiswasser-Tauchbecken', quote:'„Unter 4 Grad ist Warmduscher-Zone.“', skin:'#cfe2f3', suit:'#1d3b7a', hair:'#f1e08a' },
  { id:'vip', name:'Schlager-Star Heino Hasselfloß', lvl:9, bonus:'VIP: großer Ruf-Bonus', quote:'„Ich bin VIP. Very Important Plantscher.“', skin:'#f1c19c', suit:'#ffd400', hair:'#fff', gold:true, shades:true },
  { id:'sandburg', name:'Sandburg-Architekt', lvl:11, bonus:'+Laune am Strand', quote:'„Das wird der Kölner Dom. In klein. Aus Sand.“', skin:'#e8b58e', suit:'#3b7dd8', hair:'#7a4a22' },
  { id:'surfer', name:'Surfer-Dude Jannik', lvl:12, bonus:'+Spaß im Wellenbecken', quote:'„Alter, die Welle war voll gnarly, Digga.“', skin:'#d8a273', suit:'#14b88a', hair:'#f2d06b' },
  { id:'alien', name:'Alien-Diva Zorbla', lvl:16, bonus:'zahlt in Weltraum-Taler (x3)', quote:'„Auf Glorbax nennen wir das Planschen.“', skin:'#7fe28a', suit:'#c03bff', hair:'#59ffe9', alien:true },
  { id:'okto', name:'Oktopus-Schwimmer Günther', lvl:17, bonus:'schwimmt 8 Bahnen gleichzeitig', quote:'„Bademeister, ich hab acht Arme, natürlich halt ich mich fest!“', skin:'#ff7a8a', suit:'#ff7a8a', hair:'#ff7a8a', okto:true },
  { id:'glibber', name:'Glibber-Gast Blubb', lvl:18, bonus:'reinigt das Wasser (frisst Algen)', quote:'„Blubb.“', skin:'#7dff6a', suit:'#7dff6a', hair:'#7dff6a', slime:true },
  { id:'geist', name:'Der Bademeister von 1987', lvl:22, bonus:'Liminal: findet jeden Spanner', quote:'„Ich mach hier nur noch meine Runde … seit 1987.“', skin:'#dfe9ef', suit:'#d8302f', hair:'#dfe9ef', ghost:true },
  { id:'zombie', name:'Büro-Zombie Bernd', lvl:3, bonus:'bleibt ewig, zahlt Tagesticket', quote:'„Mittagspause. Seit 2009. Hab Schwimmflügel, alles gut.“', skin:'#8fc27a', suit:'#2a4a8a', hair:'#3a3a2a' },
  { id:'daemonin', name:'Feuerhaar-Dämonin Infernia', lvl:4, bonus:'heizt die Sauna gratis vor', quote:'„Heiß? Schätzchen, ICH bin der Aufguss.“', skin:'#f3c4a0', suit:'#d8302f', hair:'#ff5a14' },
  { id:'kumpel', name:'Smiley-Kalle', lvl:2, bonus:'beruhigt nervöse Monster (Hand an die Wange)', quote:'„Ganz ruhig, Leute. Ich hab nur ein Smiley-Shirt und ein Namensschild.“', skin:'#f1c7a5', suit:'#c8202a', hair:'#6a4022' },
  { id:'teufel', name:'Sauna-Teufel Luzi', lvl:5, bonus:'+Geld in der Sauna, kennt alle Aufgüsse', quote:'„Ich komm aus der Hölle. Eure Sauna ist mir zu kalt.“', skin:'#d84a3a', suit:'#ffffff', hair:'#1a0a0a', towel:true },
  { id:'zauberer', name:'Sauna-Magier Merlinski', lvl:10, bonus:'verzaubert Aufgüsse (+Laune)', quote:'„Abrakadabra – Eukalyptus!“', skin:'#f4b49a', suit:'#3a2a8a', hair:'#f2f2f2' },
  { id:'cyborg', name:'Cyborg-Rentner Horst 2.0', lvl:13, bonus:'zieht Bahnen mit Turbo', quote:'„Meine Hüfte hat jetzt Bluetooth.“', skin:'#eec3a4', suit:'#1f4f2f', hair:'#cfcfcf' },
  { id:'tentakel', name:'Tentakel-Touri Klaus', lvl:14, bonus:'kauft 8 Eis gleichzeitig', quote:'„Ein Foto mit allen Armen, bitte! Nee, mit ALLEN!“', skin:'#a77ae8', suit:'#ffd23f', hair:'#7a3bd8', worlds:['strand','alien','liminal'] },
  { id:'fischkopp', name:'Fischkopp Dieter', lvl:15, bonus:'+Spaß im Wellenbad', quote:'„Wasser? Ich wohn da, Digga.“', skin:'#6ac0d8', suit:'#1d3b7a', hair:'#6ac0d8', worlds:['strand','alien'] },
  { id:'auge', name:'Schwebe-Auge Glotzi', lvl:19, bonus:'sieht jeden Spanner zuerst', quote:'„……“ (starrt dich an. Immer.)', skin:'#ffffff', suit:'#ff3fd8', hair:'#ffffff', worlds:['alien','liminal'] },
  { id:'traumbm', name:'Traum-Bademeister Ω', lvl:20, bonus:'Liminal: keiner ertrinkt je wieder', quote:'„Ich sehe alle Bahnen. Gleichzeitig. Auch deine.“', skin:'#f6d8e8', suit:'#ffcce8', hair:'#f6d8e8', worlds:['liminal'] },
  { id:'wolkenfee', name:'Wolken-Fee Fluffi', lvl:21, bonus:'+Ruf, macht alles pastell', quote:'„Bin ich wach? Egal, Arschbombe!“', skin:'#fff0f6', suit:'#b8e8ff', hair:'#ffc0e8', worlds:['freibad','liminal','alien'] },
];

export const SPANNER_LINES = ['Ich guck nur die Fliesen an!','Ich bin vom Gesundheitsamt!','Is dat hier Bahn 3?','Ich such meinen Hund!','Ich hab mich nur verlaufen!','Fernglas? Welches Fernglas?','Ich bin Vogelkundler!','Ich wollt nur Pommes!'];
export const KICK_LINES = ['RAUS HIER!','Abflug!','Und tschüss!','Bis nie!','Ab in die Ruhr!','Hausverbot!','Zisch ab!'];
export const VISITOR_LINES = {
  happy:['Herrlich hier!','Wie Urlaub, nur in Herne.','Wasser 1A!','Geiles Bad, ey!','Pommes top!'],
  dirt:['Igitt, Müll!','Hier liegt ’n Pflaster!','Schmuddelig hier…'],
  algae:['Das Wasser is grün!','Ist das Erbsensuppe?','Ich seh meine Füße nich!'],
  broken:['Kaputt? Ernsthaft?','Wann wird das repariert?'],
  spanner:['Da guckt einer!','Bademeister! Spanner!','Iiih, der glotzt!'],
  sauna:['Aufguss!','Puh, heiß!','Hach…'],
  cold:['AAAAH KALT!','Uiuiui Eiswasser!','Herz läuft wieder!'],
  full:['Alles voll hier.','Keine Liege frei…'],
};

export const EVENTS = {
  hitze:  { name:'Hitzewelle!', icon:'☀️', dur:90, desc:'Doppelt Gäste, doppelt Kohle – und doppelt so viele Spanner.' },
  algen:  { name:'Algen-Alarm!', icon:'🦠', dur:60, desc:'Grüne Suppe in den Becken! Becken antippen = Chlor-Schock.' },
  kinder: { name:'Kackalarm im Kinderbecken!', icon:'💩', dur:45, desc:'Ein Kinderbecken ist gesperrt. Antippen zum Abfischen!' },
  amt:    { name:'Gesundheitsamt!', icon:'📋', dur:60, desc:'Prüfung läuft: kein Müll, keine Algen, nichts kaputt!' },
  vip:    { name:'VIP-Besuch!', icon:'⭐', dur:80, desc:'Ein Promi ist da. Halt seine Laune oben!' },
};

// Aufträge (laufend). check(s) -> Fortschritt 0..1
export const QUESTS = [
  { id:'q_liege', text:'Stell 3 Liegen auf', goal:3, key:'cnt_liege', money:150, xp:40 },
  { id:'q_besuch', text:'Begrüße 20 Gäste', goal:20, key:'visitors', money:200, xp:60 },
  { id:'q_spanner', text:'Wirf 5 Spanner raus', goal:5, key:'kicks', money:250, xp:70 },
  { id:'q_putz', text:'Räum 10x Müll weg', goal:10, key:'cleans', money:200, xp:60 },
  { id:'q_upgrade', text:'Rüste ein Gebäude auf', goal:1, key:'upgrades', money:300, xp:80 },
  { id:'q_staff', text:'Stell Personal ein', goal:1, key:'staff', money:300, xp:80 },
  { id:'q_td', text:'Spiel eine Runde Turm-Abwehr', goal:1, key:'tdRuns', money:500, xp:120 },
  { id:'q_kiosk', text:'Verdiene 500 Kohle am Kiosk', goal:500, key:'kioskMoney', money:400, xp:100 },
  { id:'q_sauna', text:'Eröffne die Finnische Sauna', goal:1, key:'cnt_sauna', money:800, xp:150 },
  { id:'q_eis', text:'Bau ein Eiswasser-Tauchbecken', goal:1, key:'cnt_eiswasser', money:600, xp:150 },
  { id:'q_besuch2', text:'Begrüße 200 Gäste', goal:200, key:'visitors', money:1500, xp:300 },
  { id:'q_spanner2', text:'Wirf 40 Spanner raus', goal:40, key:'kicks', money:1500, xp:300 },
  { id:'q_td2', text:'Schaff Welle 8 in der Turm-Abwehr', goal:8, key:'tdBest', money:2500, xp:500 },
  { id:'q_welt', text:'Eröffne das Freibad', goal:2, key:'worlds', money:2000, xp:400 },
  { id:'q_sammel', text:'Sammle 10 Gäste im Sammelbuch', goal:10, key:'collection', money:3000, xp:600 },
  { id:'q_rutsche', text:'Bau die Black-Hole-Rutsche (Stufe 3)', goal:3, key:'max_rutsche', money:5000, xp:800 },
  { id:'q_welt2', text:'Eröffne den Strand', goal:3, key:'worlds', money:8000, xp:1000 },
  { id:'q_besuch3', text:'Begrüße 2000 Gäste', goal:2000, key:'visitors', money:12000, xp:1500 },
  { id:'q_welt3', text:'Lande auf dem Alien-Strand', goal:4, key:'worlds', money:30000, xp:2500 },
  { id:'q_welt4', text:'Finde die Poolrooms', goal:5, key:'worlds', money:80000, xp:5000 },
];

// Turm-Abwehr
export const TD_WEAPONS = {
  pistole:{ name:'Wasserpistole', icon:'🔫', unlock:0, dmg:[1,1.4,1.9,2.6], rate:[0.33,0.28,0.23,0.18], upc:[0,400,1500,5000] },
  schlauch:{ name:'Feuerwehrschlauch', icon:'🚒', unlock:1200, dmg:[0.35,0.5,0.7,0.95], rate:[0.06,0.055,0.05,0.045], upc:[0,1500,5000,15000] },
  megafon:{ name:'Megafon-Schockwelle', icon:'📢', unlock:2000, dmg:[2,3,4,6], rate:[7,6,5,4], upc:[0,1800,6000,18000] },
  oel:    { name:'Sonnenöl-Kombo-Kanone', icon:'🧴', unlock:900, dmg:[0.5,0.7,0.9,1.2], rate:[0.5,0.42,0.35,0.28], upc:[0,1000,4000,12000] },
};
export const TD_ENEMIES = {
  spanner:{ name:'Spanner', hp:3, speed:2.2, xp:5, money:6, from:1 },
  busch:  { name:'Gebüsch-Schleicher', hp:4, speed:1.5, xp:8, money:9, from:2 },
  drohne: { name:'Drohnen-Spanner', hp:2.5, speed:3.4, xp:9, money:10, from:3, fly:true },
  schnorchel:{ name:'Unterwasser-Schnorchler', hp:3, speed:1.6, xp:10, money:12, from:4, water:true },
  opa:    { name:'Fernglas-Opa', hp:5, speed:1.0, xp:14, money:15, from:5, sniper:true },
  heli:   { name:'Paparazzi-Helikopter', hp:120, speed:4, xp:150, money:250, boss:true, fly:true },
};
export const TD_WAVES = 8;
