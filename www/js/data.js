// Aquadrom – Spieldaten (alles Deutsch, Ruhrpott-Humor)
export const WORLDS = [
  { id:'hallenbad', name:'Hallenbad', sub:'Städtisches Hallenbad „Glück Auf“', img:'img/w1.jpg', lvl:1, cost:0, gw:34, gh:34, start:[7,7,25,25], start20:[11,11,23,23], start21:[9,9,25,25], indoor:true,
    floor:['#cfe3ea','#bcd5de'], grout:'#9fb9c4', wall:'#d8cdb5', wallTrim:'#3f78a8', fee:3,
    blurb:'Gekachelt, nach Chlor müffelnd und mit Charme wie ein Pommes-Schranke. Hier fängt alles an.' },
  { id:'freibad', name:'Freibad', sub:'Sommerbad „Am Pütt“', img:'img/w2.jpg', lvl:6, cost:6000, gw:36, gh:34, start:[8,7,28,27], start20:[12,10,26,24], start21:[11,9,27,25], indoor:false,
    floor:['#7fbf4f','#73b346'], grout:'#69a43f', wall:'#5c8f3a', wallTrim:'#e9e1cf', fee:5,
    blurb:'Liegewiese, Pommes, Sonnenbrand. Die Mutter aller Freibäder.' },
  { id:'strand', name:'Strand', sub:'Bucht „Ruhrpott-Riviera“', img:'img/w3.jpg', lvl:11, cost:25000, gw:36, gh:32, start:[6,6,26,26], start20:[10,9,24,23], start21:[9,8,25,23], indoor:false, sea:true,
    floor:['#ecd49a','#e4c98b'], grout:'#d7ba7a', wall:'#7a6a4a', wallTrim:'#fff', fee:8,
    blurb:'Sand in jeder Ritze, rote Rettungstürme und Wellen wie im Fernsehen.' },
  { id:'alien', name:'Alien-Strand', sub:'Planet „Glorbax VII“', img:'img/w4.jpg', lvl:16, cost:90000, gw:36, gh:32, start:[6,6,26,26], start20:[10,9,24,23], start21:[9,8,25,23], indoor:false, sea:true, alien:true,
    floor:['#9a7fa8','#8e7299'], grout:'#7d6488', wall:'#3c2a5c', wallTrim:'#59ffe9', fee:13,
    blurb:'Neon-Wasser, Pilze so groß wie Trinkhallen und Gäste mit drei Augen.' },
  { id:'liminal', name:'Liminal-Space-Bad', sub:'Die Poolrooms – Ebene ∞', img:'img/w5.jpg', lvl:22, cost:300000, gw:40, gh:40, start:[7,7,31,31], start20:[13,13,27,27], start21:[12,12,28,28], indoor:true, liminal:true,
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
  // 2.0 – neue Objekte
  spind:   { name:'Spindwand', cat:'service', size:[1,1], cost:150, lvl:1, cap:0, fee:0, joy:1, cap_bonus:2, levels:['Blechspinde','Münzspinde','Chip-Spinde'], up:[0,300,900], desc:'Wertsachen weg, Schlüssel ans Handgelenk. Mehr Platz für Gäste.' },
  automat: { name:'Getränkeautomat', cat:'essen', size:[1,1], cost:250, lvl:1, cap:1, fee:2, joy:3, dirt:1, levels:['Brause-Automat','Kalt-Automat','Mega-Automat'], up:[0,500,1500], desc:'Schluckt Münzen. Manchmal sogar mit Getränk.' },
  muell:   { name:'Mülleimer', cat:'technik', size:[1,1], cost:40, lvl:1, cap:0, fee:0, joy:0, levels:['Mülleimer','Mülltrennung','Pressmüll-Tonne'], up:[0,80,300], desc:'Fängt Pommesschalen ein, bevor sie auf dem Boden landen.' },
  tischtennis:{ name:'Tischtennisplatte', cat:'attraktion', size:[2,1], cost:500, lvl:3, cap:2, fee:0, joy:7, worlds:['hallenbad','freibad','liminal'], levels:['Betonplatte','Turnierplatte','Profi-Platte'], up:[0,900,2500], desc:'Rundlauf! Wer verliert, holt Pommes.' },
  strandkorb:{ name:'Strandkorb', cat:'ruhe', size:[1,1], cost:180, lvl:2, cap:2, fee:0, joy:5, worlds:['strand','freibad','alien'], levels:['Strandkorb','Luxus-Strandkorb','Strandkorb mit Minibar'], up:[0,350,1000], desc:'Für zwei. Windgeschützt. Sandfrei? Niemals.' },
  surf:    { name:'Surfbrett-Verleih', cat:'essen', size:[1,1], cost:700, lvl:6, cap:2, fee:4, joy:7, worlds:['strand','alien'], levels:['Bretterständer','Surf-Shack','Pro-Surf-Center'], up:[0,1400,4000], desc:'Hang loose, Digger.' },
  volley:  { name:'Beachvolleyball', cat:'attraktion', size:[3,2], cost:900, lvl:5, cap:4, fee:0, joy:9, worlds:['strand','freibad','alien'], levels:['Feld mit Schnur','Feld mit Netz','Turnier-Feld'], up:[0,1500,4000], desc:'Baggern, pritschen, Sand in allen Ritzen.' },
  grill:   { name:'Würstchengrill', cat:'essen', size:[1,1], cost:400, lvl:4, cap:2, fee:3, joy:6, dirt:2, worlds:['freibad','strand'], levels:['Einweggrill','Kugelgrill','Grillmeister-Station'], up:[0,800,2500], desc:'Bratwurst im Brötchen. Senf? Senf!' },
  uhr:     { name:'Bahnhofsuhr', cat:'deko', size:[1,1], cost:80, lvl:1, cap:0, fee:0, joy:1, deco:true, worlds:['hallenbad','freibad','liminal'], levels:['Bahnhofsuhr','Doppeluhr','Atomuhr'], up:[0,150,500], desc:'Noch 10 Minuten bis zur Arschbomben-WM.' },
  ring:    { name:'Rettungsring', cat:'deko', size:[1,1], cost:40, lvl:1, cap:0, fee:0, joy:1, deco:true, levels:['Rettungsring','Ring mit Leine','Goldring'], up:[0,80,300], desc:'Sicherheit geht vor. Hängt da seit 1987.' },
  nudel:   { name:'Schwimmnudel-Kiste', cat:'deko', size:[1,1], cost:70, lvl:2, cap:0, fee:0, joy:2, deco:true, levels:['Nudelkiste','Nudel-Regal','Nudel-Paradies'], up:[0,140,450], desc:'Bunte Schaumstoff-Würste für alle.' },
  handtuch:{ name:'Handtuch-Reservierungs-Automat', cat:'deko', size:[1,1], cost:350, lvl:5, cap:0, fee:0, joy:4, deco:true, levels:['Reservier-Automat','Reservier-Automat Plus','Liegen-Imperium'], up:[0,600,1800], desc:'Liege um 6 Uhr reservieren, ohne aufzustehen. Deutsche Ingenieurskunst.' },
  kalle:   { name:'Kalle-Statue', cat:'deko', size:[1,1], cost:600, lvl:7, cap:0, fee:0, joy:6, deco:true, levels:['Kalle aus Gips','Kalle aus Bronze','Goldener Kalle'], up:[0,1000,3000], desc:'Bademeister Kalle in Siegerpose. Pfeift innerlich.' },
  ufo:     { name:'UFO-Landeplatz', cat:'deko', size:[2,2], cost:1500, lvl:16, cap:0, fee:0, joy:8, deco:true, worlds:['alien'], levels:['Mini-UFO','Untertasse','Mutterschiff-Beiboot'], up:[0,2500,7000], desc:'Parken nur für Außerirdische. Abschleppstrahl inklusive.' },
  tentakel:{ name:'Tentakel-Dusche', cat:'service', size:[1,1], cost:400, lvl:16, cap:2, fee:0, joy:6, clean:2, worlds:['alien'], levels:['Tentakel-Dusche','Schleim-Dusche','Ur-Tentakel'], up:[0,700,2000], desc:'Duscht. Streichelt. Fragt nicht.' },
  tuer:    { name:'Tür ins Nirgendwo', cat:'deko', size:[1,1], cost:300, lvl:16, cap:0, fee:0, joy:5, deco:true, worlds:['liminal'], levels:['Tür','Tür mit Licht','Tür, die zurückschaut'], up:[0,500,1500], desc:'Führt in den nächsten Flur. Und den nächsten.' },
  lampe:   { name:'Flackerlampe', cat:'deko', size:[1,1], cost:60, lvl:1, cap:0, fee:0, joy:2, deco:true, worlds:['liminal'], levels:['Flackerlampe','Neonröhre','Summ-Röhre'], up:[0,100,300], desc:'Summt. Immer. Seit es den Flur gibt.' },
  rbau:    { name:'Rutschen-Baukasten', cat:'attraktion', size:[2,2], cost:1500, lvl:3, cap:4, fee:2, joy:15, levels:['Holzturm 4 m','Stahlturm 5,5 m','Mega-Turm 7 m'], up:[0,3000,9000], desc:'Turm hinstellen, dann Stück für Stück deine eigene Rutsche bauen: Gerade, Kurven, Gefälle – und unten ein Landebecken.' },
  rlande:  { name:'Landebecken', cat:'attraktion', size:[2,2], cost:600, lvl:99, cap:0, fee:0, joy:0, pool:true, noSell:true, hidden:true, levels:['Landebecken'], up:[0], desc:'Hier landet man nach der Rutsche. Platsch!' },
};
export const BUILD_ORDER = ['becken_k','liege','umkleide','dusche','pflanze','blumen','bank','becken','kiosk','wc','filter','sprung','schirm','kinder','turm','dusche_s','holz','sauna','rutsche','zwerg','eis','eiswasser','ruhe','saeule','dampf','whirl','wellen','bar','kristall','pilz','rbau','muell','automat','spind','ring','uhr','nudel','strandkorb','tischtennis','grill','volley','handtuch','surf','kalle','ufo','tentakel','tuer','lampe'];
export const CATS = { alle:'Alle', becken:'Becken', attraktion:'Spaß', ruhe:'Liegen', essen:'Futter', service:'Service', technik:'Technik', sauna:'Sauna & Wellness', deko:'Deko' };

export const STAFF = {
  bademeister:{ name:'Bademeister', lvl:2, cost:500, wage:2, color:'#d8302f', desc:'Wirft Spanner raus, rettet Ertrinkende, pfeift Arschbomben ab.', perk:'Spanner & Unfälle' },
  putzfrau:   { name:'Putzfrau', lvl:2, cost:350, wage:1.5, color:'#e86fa8', desc:'Frau Kowalski. Wischt alles weg – auch deine Ausreden.', perk:'Müll & Algen' },
  hausmeister:{ name:'Techniker', lvl:2, cost:600, wage:2, color:'#2f6fc0', desc:'Hat für alles einen Schlüssel und für nichts Zeit.', perk:'Reparaturen' },
  security:   { name:'Security Kalle', lvl:3, cost:800, wage:2.5, color:'#18181c', desc:'Sonnenbrille, Knopf im Ohr, null Humor. Hält Spanner fern, bevor sie überhaupt glotzen – und wer doch reinkommt, fliegt.', perk:'Spanner fernhalten' },
  roboter:    { name:'Pool-Roboter', lvl:5, cost:1500, wage:0.5, color:'#9aa7b4', desc:'Saugt den Beckenboden – auch offline. Heißt „Robo-Rudi 3000“.', perk:'Wasser offline sauber' },
};

// Besucher-Sammelbuch
export const GUESTS = [
  { id:'kumpel', name:'Smiley-Sven', lvl:1, bonus:'beruhigt nervöse Monster (Hand an die Wange)', quote:'„Ganz ruhig, Leute. Ich hab nur ein Smiley-Shirt und ein Namensschild.“', skin:'#f1c7a5', suit:'#c8202a', hair:'#6a4022' },
  { id:'oma', name:'Oma Hilde', lvl:1, bonus:'+Ruhe, mag Blumen', quote:'„Früher war das Wasser nasser.“', skin:'#efc9b0', suit:'#7a3e8e', hair:'#e8e8e8', cap:'#ff7fb0' },
  { id:'touri', name:'Sonnenbrand-Touri', lvl:1, bonus:'kauft viel Eis', quote:'„Sonnencreme? Is was für Weicheier.“', skin:'#f08a74', suit:'#d6362f', hair:'#e3c36b' },
  { id:'zombie', monster:true, name:'Büro-Zombie Bernd', lvl:2, bonus:'bleibt ewig, zahlt Tagesticket', quote:'„Mittagspause. Seit 2009. Hab Schwimmflügel, alles gut.“', skin:'#8fc27a', suit:'#2a4a8a', hair:'#3a3a2a' },
  { id:'daemonin', monster:true, name:'Feuerhaar-Dämonin Infernia', lvl:3, bonus:'heizt die Sauna gratis vor', quote:'„Heiß? Schätzchen, ICH bin der Aufguss.“', skin:'#f3c4a0', suit:'#d8302f', hair:'#ff5a14' },
  { id:'teufel', monster:true, name:'Sauna-Teufel Luzi', lvl:4, bonus:'+Geld in der Sauna, kennt alle Aufgüsse', quote:'„Ich komm aus der Hölle. Eure Sauna ist mir zu kalt.“', skin:'#d84a3a', suit:'#ffffff', hair:'#1a0a0a', towel:true },
  { id:'cyborg', monster:true, name:'Cyborg-Rentner Horst 2.0', lvl:5, bonus:'zieht Bahnen mit Turbo', quote:'„Meine Hüfte hat jetzt Bluetooth.“', skin:'#eec3a4', suit:'#1f4f2f', hair:'#cfcfcf' },
  { id:'tentakel', monster:true, name:'Tentakel-Touri Klaus', lvl:6, bonus:'kauft 8 Eis gleichzeitig', quote:'„Ein Foto mit allen Armen, bitte! Nee, mit ALLEN!“', skin:'#a77ae8', suit:'#ffd23f', hair:'#7a3bd8' },
  // 2.0 – normale Gäste, passend zur Welt (w = Gewicht pro Welt)
  { id:'rentner', name:'Rentner-Rudi', lvl:1, bonus:'zieht morgens seine 40 Bahnen', quote:'„Ich schwimm hier seit 1974. Bahn 3 gehört mir.“', w:{hallenbad:2.2,freibad:1.2,liminal:0.6} },
  { id:'erna', name:'Oma Erna', lvl:1, bonus:'+Ruhe, bringt Kekse mit', quote:'„Junger Mann, das Wasser ist zu kalt. Und zu nass.“', w:{hallenbad:2,freibad:1} },
  { id:'vereinj', name:'Schwimmverein-Jonas', lvl:1, bonus:'trainiert für die Arschbomben-WM', quote:'„Noch 200 Meter Kraul, dann Pommes.“', w:{hallenbad:1.8,freibad:1} },
  { id:'vereinm', name:'Schwimmverein-Lea', lvl:1, bonus:'schneller als die Jungs', quote:'„Wer zuerst am Beckenrand ist!“', w:{hallenbad:1.8,freibad:1} },
  { id:'papa', name:'Familienvater Uwe', lvl:1, bonus:'kauft Pommes für alle', quote:'„KEVIN! Nicht vom Rand springen!“', w:{hallenbad:1.4,freibad:2,strand:1.2} },
  { id:'mama', name:'Mutti Sabine', lvl:1, bonus:'reserviert Liegen für die ganze Familie', quote:'„Hat jemand die Sonnencreme gesehen?“', w:{hallenbad:1.2,freibad:1.8,strand:1.2} },
  { id:'kindj', name:'Kevin (8)', lvl:1, bonus:'liebt Rutschen über alles', quote:'„Papa, guck mal! PAPA! GUCK MAL!“', w:{hallenbad:1.4,freibad:1.8,strand:1.2} },
  { id:'kindm', name:'Chantal (7)', lvl:1, bonus:'baut Sandburgen und will Eis', quote:'„Ich will ein Eis. Und noch eins.“', w:{hallenbad:1.2,freibad:1.8,strand:1.4} },
  { id:'surfsascha', name:'Surfer-Sascha', lvl:2, bonus:'liebt Wellen und Bars', quote:'„Alter, die Welle war voll gnadenlos!“', worlds:['strand','alien','freibad'], w:{strand:2.4,alien:1} },
  { id:'touristin', name:'Touristin Gabi', lvl:2, bonus:'kauft Andenken und Cocktails', quote:'„Ist das hier schon Mallorca?“', worlds:['strand','freibad','alien'], w:{strand:2.2,freibad:1,alien:1} },
  { id:'strandopa', name:'Strand-Opa Fiete', lvl:2, bonus:'sitzt am liebsten im Strandkorb', quote:'„Moin. Mehr sag ich nicht.“', worlds:['strand','freibad'], w:{strand:2,freibad:1} },
  { id:'teenie', name:'Teenie Justin', lvl:2, bonus:'macht Selfies auf dem Sprungturm', quote:'„Digga, ist das Wlan hier?“', w:{freibad:1.6,strand:1.2} },
  { id:'marco', name:'Muckibude-Marco', lvl:3, bonus:'posiert am Beckenrand', quote:'„Ich bin nicht dick, ich bin Masse.“', w:{freibad:1.4,strand:1.4} },
  { id:'broesel', name:'Frau Dr. Brösel', lvl:3, bonus:'liest Zeitung auf der Liege', quote:'„Das ist hier ein Ruhebereich, junger Mann.“', w:{hallenbad:1.3} },
];
for(const g of GUESTS){ if(!g.skin) g.skin='#efc4a6'; if(!g.suit) g.suit='#2a4a8a'; if(!g.hair) g.hair='#6a4022'; }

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
  vip:    { name:'Influencerin im Bad!', icon:'⭐', dur:80, desc:'Cheyenne filmt für ihre Story. Halt ihre Laune oben!' },
  buergermeister:{ name:'Bürgermeister-Besuch!', icon:'🎩', dur:70, desc:'Bodo will Hände schütteln – Bürgermeister antippen! Alles muss blitzen.' },
};

// Aufträge (laufend). check(s) -> Fortschritt 0..1
export const QUESTS = [
  { id:'q_liege', text:'Stell 3 Liegen auf', goal:3, key:'cnt_liege', money:150, xp:40 },
  { id:'q_besuch', text:'Begrüße 20 Gäste', goal:20, key:'visitors', money:200, xp:60 },
  { id:'q_spanner', text:'Wirf 5 Spanner raus', goal:5, key:'kicks', money:250, xp:70 },
  { id:'q_putz', text:'Räum 10x Müll weg', goal:10, key:'cleans', money:200, xp:60 },
  { id:'q_upgrade', text:'Rüste ein Gebäude auf', goal:1, key:'upgrades', money:300, xp:80 },
  { id:'q_staff', text:'Stell Personal ein', goal:1, key:'staff', money:300, xp:80 },
  { id:'q_td', text:'Nimm ein Event-Angebot an', goal:1, key:'offers', money:500, xp:120 },
  { id:'q_kiosk', text:'Verdiene 500 Kohle am Kiosk', goal:500, key:'kioskMoney', money:400, xp:100 },
  { id:'q_sauna', text:'Eröffne die Finnische Sauna', goal:1, key:'cnt_sauna', money:800, xp:150 },
  { id:'q_eis', text:'Bau ein Eiswasser-Tauchbecken', goal:1, key:'cnt_eiswasser', money:600, xp:150 },
  { id:'q_besuch2', text:'Begrüße 200 Gäste', goal:200, key:'visitors', money:1500, xp:300 },
  { id:'q_spanner2', text:'Wirf 40 Spanner raus', goal:40, key:'kicks', money:1500, xp:300 },
  { id:'q_td2', text:'Schaff 3× Weltklasse in einem Event-Minispiel', goal:3, key:'miniStar', money:2500, xp:500 },
  { id:'q_welt', text:'Eröffne das Freibad', goal:2, key:'worlds', money:2000, xp:400 },
  { id:'q_sammel', text:'Sammle alle 8 Stammgäste im Sammelbuch', goal:8, key:'collection', money:3000, xp:600 },
  { id:'q_rutsche', text:'Bau die Black-Hole-Rutsche (Stufe 3)', goal:3, key:'max_rutsche', money:5000, xp:800 },
  { id:'q_welt2', text:'Eröffne den Strand', goal:3, key:'worlds', money:8000, xp:1000 },
  { id:'q_besuch3', text:'Begrüße 2000 Gäste', goal:2000, key:'visitors', money:12000, xp:1500 },
  { id:'q_welt3', text:'Lande auf dem Alien-Strand', goal:4, key:'worlds', money:30000, xp:2500 },
  { id:'q_welt4', text:'Finde die Poolrooms', goal:5, key:'worlds', money:80000, xp:5000 },
];


// 1.4: Bauzeiten (Sekunden). Kasse & Startbecken sind sofort da (Startausstattung), Deko 0–30 s
export function buildTime(type,firstBuild){ const B=BUILD[type]; if(!B) return 0; if(B.floorItem) return 0; if(B.deco){ return B.cost<=60?0:Math.round(Math.min(30,10+B.cost/20)); }
  if(['liege','bank'].includes(type)) return B.cost<=60?0:20; if(type==='dusche'||type==='filter'||type==='turm') return 60+Math.round(B.cost/10);
  if(firstBuild&&B.cost<2500) return 300; if(B.cost<800) return 300; return Math.round(Math.min(900,420+(B.cost-800)/8000*480)); }
export const XP_SEC=5;   // 1 Tages-XP beschleunigt 5 Sekunden Bauzeit
