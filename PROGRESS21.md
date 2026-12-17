# Aquadrom 2.1 (vc9) – Fortschritt (neustartfähig)
Stand: 2026-12-17 ~19:15 MEZ, pausiert wegen Limit. Branch wip-2.1 (nicht master, kein Build/gh-pages).
Ziel-Look: art-src/pete_feedback_201/08_ZIEL_LOOK.jpg. Auftrag Punkte 1–12 siehe Brief (Chat 2026-12-17).

## Fertig
- 1 Assets: 67 kostenlose BlenderKit-Modelle (API ohne Login, KEIN Konto nötig) -> art-src/bk/raw (Original), www/models/bk/*.glb (Meshopt+WebP ≤512px, 8 MB). Tools: art-src/bk/search.mjs, sheet.py, dl.mjs, picks.json, meta.json; Vorschau devpages/glbview.html + test/glbview.js (Server Wurzel 18732, URL 127.0.0.1!). Kenney: curl 403, nicht genutzt. Lizenzen: art-src/LICENSES_21.md.
- www/js/models21.js: preload21 (in main.js prebakeCast), glb(name,{tint,s}), Inst (InstancedMesh), MAN-Maßtabelle, AUTOTINT.
- www/js/glbmap21.js + Hook in models20.buildModel: liege, bank, eis(Snackwagen), kiosk(Café), automat, pflanze, blumen, muell, tischtennis, dusche, pilz, kristall, ring, nudel als echte Modelle. Rest bleibt Code-Modell (kein freies Modell).
- 2/3 Umgebung www/js/env21.js (buildOutside, Aufruf in view20.sync): Boden-Ring, Vorplatz, Gehwege, Straße mit Markierung/Zebrastreifen, parkende + fahrende Autos, Laternen, Straßenbäume, Bushaltestelle, Parkplatz rechts (Hallenbad/Freibad), Nachbarhäuser hinten/links, Bäume, Zaun; Strand (Meer-Erweiterung, Palmen, Boote), Alien (Neon), Liminal (Säulen, Stühle). Eingang je Welt: Hallenbad Glas-Foyer mit Vordach, Schild AQUADROM, Glastüren, 4 Drehkreuze, Fußmatte, Fahrradständer, Pflanzkübel, Bank, Notausgang; Außenwelten Tor+Schild+Drehkreuze+Zaun. Sockel-Diorama abgeschaltet (world20 ENV21.on).
- Baufläche: data.js start21 (Hallenbad 16x16 statt 12x12, andere +2), state.js startRect/landRect (s20===21: keine Erweiterung nach vorne, Straße bleibt), newWorld s20:21, game.entrance nutzt startRect. Alte Saves unverändert (s20:true).
- 4 Start leer: deco20 START_EMPTY (keine Spinde/Bänke/Duschen/Bodenkram/Abläufe). Hallenbad-Boden hell (hbF3).
- 5 Müll: Antippen größerer Radius, +1–3 Kohle, Ruf; Sauberkeits-Anzeige (#v-clean) in Topbar.
- 6 UI: www/hud21.css (quer+hoch, Panel scrollbar/vollständig, Banner aus bei drawer/selopen/building/modal21 – Klassen per syncCls in ui.js), Icons www/js/icons21.js (game-icons CC BY), neue Topbar/Bottom/Baubalken-Icons. fitCam zMin hoch 0.27.
- 7 Platzieren: ghostStart (Bildmitte, freier Platz), Ein-Finger-Ziehen bewegt Geist, Kamera fix; grün/rote Bodenmarkierung; Bugfix #b-td null (verhinderte Geist).
- 8 teilweise: Sprechblasen neu (art.js bubble: rund, Schatten, konst. Größe, ≤28 Zeichen), Spanner seltener (110–230 s, max 1, erst ab 3 Gästen, Start 60–120 s), Spanner-Abgang als Staubwolke statt 2D-Sprite (Bodenstück-Artefakt), Größen normiert (figbake normH).

## Offen / Nächstes (Reihenfolge)
1. test/v21place.js: Hochformat platziert 0 (Geist nach Ziehen ungültig?) prüfen (shots/v21/pl_hoch_drag.png).
2. Kassen-Panel quer: Inhalt passt nur scrollend – kompakter machen. Drawer hoch prüfen (Tabs).
3. Gäste laufen von Straße/Gehweg zum Eingang (spawnVisitor-Startpunkt).
4. 8 Kleidung (Atlas neu backen), 9 Ego: Leiter-Einstieg, Liege „Hinlegen“, Rutschen-Interaktion + 8 Rutschentypen (slide20 Presets).
5. Credits-Zeile für game-icons im Optionen-Menü.
6. 11 alle alten Tests (v20*.js, perfw20) anpassen; neue Tests Panels/Ego/Müll; Shots shots/v21/; Vergleich Ziel-Look.
7. 12 Build android/build.sh 9 2.1, gh-pages, curl, master+Tag v2.1.
Testserver: www auf 18731 (python3 -m http.server), Root auf 18732. Test-Lib: test/v21lib.js (Viewports quer 832x384 / hoch 384x832), test/v21look.js, v21base.js, v21place.js.
