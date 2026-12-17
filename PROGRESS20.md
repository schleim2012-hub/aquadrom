# Aquadrom 2.0 – Fortschritt (vc7 / 2.0)
Basis: master 0567f75 (v1.5). Erst am Ende committen.

## Plan
A. Duell raus (9), Arschbomben-WM (11)
B. Neustart nur Kasse + "Bad eröffnen" (4)
C. HUD neu + Überlappungstest (1)
D. Render-Makeover: Three.js-Hintergrund (Boden/Wände/Fenster/Licht/Becken) pro Welt, Objekte grid-exakt, Maßstab (3,5)
E. Becken erweiterbar/verbunden (2)
F. Mehr Objekte (6), Themen-Gäste (7)
G. Shop-Einstellungen (8)
H. Ego: Schwimmen + Rutschen-Bau/Rutschen (10)
I. Musiksystem mit Platzhaltern (12)
J. Langer Playtest v20.js, Screens shots/v20, APK, Pages, Commit/Tag v2.0

## Log
- A erledigt: Duell aus main/ui raus, rival15.js -> devpages/old/, Arschbomben-WM (Text, Schild, Steuerung 'PAKET!')
- D Kern läuft: www/js/view20.js (Three-Iso-Ortho deckungsgleich zu iso()), world20.js (Diorama-Sockel, Wände+Deko, Außenränder, Becken-Zellraster verbindbar), tex20.js (prozedurale Texturen), models20.js (vorerst Wrapper um ego15.buildB), figbake Capture -> Figuren als Billboards. game.js render: G.v20-Zweig. Libs: lib/RoomEnvironment.js, lib/RoundedBoxGeometry.js (three r170, MIT). Testserver: www auf 18731, test/v20dev.js
- B/C/H(Teil) erledigt: open20.js (Eröffnung, Konfetti, Hinweis-Pille, HOOK.tick nur bei offen außer .always), shop20.js (Geschäfte-Fenster, Preise/Portion/Salz/Zucker/Qualität/Personal/Öffnungszeiten, Wirkung über HOOK.weight/fee/finish/entryMul/spawnMul, Personalkosten/min), music20.js + musiclist.js + tools/music_copy.py (Platzhalter, Fallback synth), Options-Lautstärke. Kasse-Panel: "Bad eröffnen!" + "Preise & Einstellungen". test/v20open.js läuft fehlerfrei.
- NÄCHSTES: models20 detailliert, UI-Panels/Modal im neuen Stil, sel-panel-Buttons, Gäste-Pools themenbezogen, Pool-Erweitern, Rutschenbau, Ego-Schwimmen.
- E Teil: models20.js komplett neu (alle Typen + 17 neue Objekte in data.js), Liege = figbake loungerModel, lying shift 1.05, LSC=1 in v20, Mülleimer-Logik, test/v20models.js
- F Teil: Becken erweitern (resizePool/RESIZABLE/tileCost, sel-panel rz20, canPlace size), 3D-Thumbs (view20.thumb3d), Panel-Stil v20, 14 neue normale Gäste (cast15/data GUESTS w-Gewichte), Monster nur alien/liminal (monster:true). NÄCHSTES: Rutschen-Baukasten rbau + rlande, Ego-Schwimmen/Rutschfahrt

## G – Rutschen-Baukasten (fertig)
- slide20.js (Layout/Segmente/Höhe/Landebecken), slideui20.js (Gäste rutschen sichtbar entlang Kurve, Plop), Rbau-Modell mit offener U-Rinne (eigene Geometrie, Öffnung immer oben), L3 Röhre.
- Sel-Panel: Gerade/Kurve/Kurve/Gefälle/Landebecken/Zurück, "Selbst rutschen (Ego)".
- bSig enthält Segmente → Modell baut sich bei jedem Segment neu. Test test/v20slide.js + v20slide2.js OK, shots/v20/slide_guest.png
- Hallenbad-Boden ruhiger (accentP 0.025).

## H – Ego 2.0 (fertig)
- Ego nutzt im 2.0-Modus world20.buildEnv({ego:true}: alle 4 Hallenwände voll hoch, 8,6 m, Oberlichtband) + models20 für alle Gebäude; alte Ego-Wände/Boden ausgeblendet, Decke angehoben.
- Schwimmen: Kamera an der Wasseroberfläche (leichtes Wippen), Tauchen-/Auftauchen-Knopf, Unterwasser-Tönung + Nebel + Kaustik, Schwimm-/Tauchtempo.
- Selbst rutschen: Knopf im Rutschen-Panel (window.__egoRide) oder "🛝 Rutschen!" in Ego nahe am Turm; Fahrt entlang der echten Kurve, beschleunigend, Platsch + Eintauchen im Landebecken.
- #g3d während Ego versteckt. Test test/v20ego.js, Shots shots/v20/ego_*.png

## I – Tests & Feinschliff
- test/v20hud.js: Bounding-Box-Überlappungstest (2340x1080 phys.) in 10 Zuständen → 0 Fehler (Sponsor-Karte wird bei offenem Panel ausgeblendet).
- test/v20mass.js: Maßtabelle aller Objekte (Höhe/Grundfläche/Bodenkontakt) → 0 Fehler; Ergebnis shots/v20/masstabelle.txt. Rasterfit (fitGrid) in models20, Gartenzwerg 0,72.
- Pommesbude Stufe 1 ist jetzt eine echte kleine Holzbude (statt Automaten).
- Liminal: dunkelblauer Hintergrund wie Vorschau w5, Fugen sichtbarer, Wasser türkis.
- Save-Migration 1.5→2.0 (S.v=20, alte Welten bleiben offen).
- Perf: WebGL-Antialias aus bei DPR≥1,5, Auflösungs-Automatik darf bis DPR 1 runter. 202 Draw-Calls/16k Dreiecke bei 45 Gästen.
- test/v20.js: langer Durchlauf (alle Punkte) – 0 Konsolenfehler.

## J – Abschluss (fertig)
- Themen-Gäste geprüft: Monster nur Alien-Strand/Liminal (Test ok).
- Screens vs. ZIEL_LOOK: Alien mit Planeten am Himmel + Neon-Meer, Liminal dunkler Hintergrund/türkis, Freibad Büsche + Blumenbeete am Zaun. Shots shots/v20/welt_*_fit.png neu.
- Minispiele: dt-Deckel 0,05→0,1 (läuft auf schwachen Geräten nicht mehr in Zeitlupe). Testklick bevorzugt LOS/Weiter.
- test/v20.js kompletter Durchlauf: FEHLER 0, Konsolenfehler 0.
- Lokaler Web-Build: /workspace/aquadrom-web20 (Kopie von www, ohne APK). Start: cd /workspace/aquadrom-web20 && python3 -m http.server 8020 → http://127.0.0.1:8020/ (geprüft 200, danach gestoppt). v20hud.js erneut FAILS 0.
- APK vc7/2.0 gebaut, signiert (Zertifikat ed5eef0d… wie 1.5), 17.550.591 Bytes, sha256 cc8cc46b7e6d24bff2b6316a66ab01e0b1550b30f68d490ad39ba16905b1f322, keine Dev-Dateien im APK.
- gh-pages 0ac0799 gepusht.
- Hinweis: art-src/music/titel.mp3 (3:30, 320 kbit/s) ist um 14:59 aufgetaucht, NICHT von mir; nicht eingebaut (Auftrag: Platzhalter bis 19.12). Einbau: python3 tools/music_copy.py + android/build.sh 8 2.0.1.

## K – Welten-Look 2 (fertig, NICHT gebaut/committet – wartet auf QA + echte MP3s)
- Neu: www/js/deco20.js – instanzierte Welt-Deko pro Welt, Boden-Details (unter Gebäuden automatisch ausgeblendet: maskDeco), Bahnenleinen/Startblöcke/Bodenlinien in Sportbecken, Sockel-Schnitt-Textur (Erde/Beton).
- world20: Diorama-Rand größer (Freibad 4,2 m, Strand/Alien 3,6 m hinten), Hallen-Wände nach außen (Hallenbad 1,5 m Gang, Liminal 3,2 m), Beckenboden mit Tiefenverlauf, Alien-Meer neon, Liminal vergilbt + klare Fugen, wärmeres Licht, Kamera-Fit mit Rand.
- art.js puff: negativer Radius bei negativer Zeit behoben (Konsolenfehler).
- Shots: shots/v20/welt_*_fit.png (alle 5), start_*_fit.png (nur Kasse), welt_*_zoom.png.
- Tests nach K: v20hud FAILS 0, v20mass FEHLER 0, v20.js FEHLER 0 / Konsolenfehler 0.
- Perf (test/perfw20.js, gleicher Objektsatz + 30 Gäste, Draw-Calls/Dreiecke; alt → neu): Hallenbad 359/28.7k → 323/35.7k, Freibad 917/123k → 362/90k, Strand 521/26.5k → 372/45k, Alien 366/24.8k → 333/37k, Liminal 324/20.8k → 350/24k. Frame-Zeit unter SwiftShader schwankt stark (paralleler QA-Lauf), grob gleich.
- Testserver 18731/18740 gestoppt. (http.server 8020 läuft – nicht von mir.)

## L – QA-Runde → 2.0.1 (vc8)
- A1 Baumenü: Kartennamen hatten dunklen Text-Schatten (2px ink) auf hellem Kartengrund → schwarze Balken. body.v20 .card b ohne Schatten. Geprüft: shots/v201/baumenue.png.
- A2 Ego-Kamera: FOV 68→56 (weniger Weitwinkel-Verzerrung am Rand), Near 0,04, Gäste < 1,45 m ausgeblendet (vorher 0,95). Rutschen nahe der Kamera werden transparent (Kurvenabstand < 2,4 m). Rutschenende: Spieler landet im Landebecken, Blick in die freie Richtung, taucht kurz auf (eyeY −0,28 → Schwimmhöhe).
  Zusatzfund: Ego-Horizontfläche (400×400) lag ÜBER dem Wasser – Becken in Außenwelten wirkten grün zugedeckt. Jetzt unter allem gezeichnet (renderOrder/depthWrite).
- A3 Tauchen: Unterwasser-Hintergrund + Fog (0,1–7 m), stärkere Tönung, Lichtstrahlen, aufsteigende Blasen, Wasseroberfläche von unten sichtbar (DoubleSide), Tauchtiefe nach Beckentiefe. Schwimmen: Wasser auf Augenhöhe (−0,095 m ±3,5 cm Wippen, leichtes Rollen).
- A4 Sprechblasen: max. 3 gleichzeitig, Mindestabstand 3,2 Felder, max. 2,1 s. Liminal-„Stier“ = Sauna-Teufel (Hörner) → in Liminal keine Teufel/Dämonin/Tentakel mehr, dafür Büro-Zombie häufiger. Rutschenbauer: „noch kein Teil – tipp unten ein Stück an · X m bis unten“ / „N Teile verbaut“.
- A5 Gras: Kegel → Grasbüschel aus gebogenen Halmen (2 Typen, 4 Grüntöne, Größe/Neigung zufällig) + Blumen mit Stiel (rot/gelb/lila/weiß).
- B Grafik: Boden-Makrovariation pro Welt als 1 Overlay (Flecken, Fußspuren, Nass-Saum Strand, Alien-Adern, Liminal-Wasserflecken + Vignette, Hallenbad Schmutz an Wänden) inkl. AO-Saum um Becken; Kontakt-AO unter Gebäuden (1 InstancedMesh). Palmen unregelmäßig gestreut, 2 Palmentypen, Neigung, Farne. Bäume: Laub/Nadel/Birke, Größe 0,7–1,35, keine Reihen. Meer mit Farbverlauf (Ufer türkis → tief) + Textur, Alien-Meer satter. Pilze: Lamellen-Textur unten, Glow-Verlauf zum Rand, Riefen. Liminal: gelblich-dunkler + seltenes Neon-Flackern. Hallenbad: Fenster-Lichtflecken, Pfützen, Gullys, Warnschilder, Schwimmbretter, Bälle. Arschbomben-WM: Tribüne mit ~96 Zuschauern (jubeln), Fahnen (wehen), Wimpelkette, Kampfrichtertisch, 1-m- und 3-m-Brett, Bäume.
- C Musik: tools/music_copy.py (alienstrand→alien, Cover-Bilder raus, 320k→192k, eroeffnung 26 s mit 4 s Fade-out). www/music 26 MB. Welt-Musik: Crossfade-Loop (3,2 s). Fanfare zusätzlich per JS nach 25,5 s ausgeblendet. Lautstärke-Regler unverändert.
- Gesangs-Heuristik tools/vocal_check.py (Mitte/Seite, Silbenrhythmus, Tonhöhen-Gleiten): liminal auffällig (0,73), Rest 0,45–0,59 → eher instrumental; nur Heuristik.
- Perf (perfw20, Draw-Calls/Dreiecke, K → L): Hallenbad 323→333 / 36,8k, Freibad 362→376 / 105k, Strand 372→380 / 46k, Alien 333→335 / 35k, Liminal 350→353 / 24k.
- Tests: v20.js FEHLER 0 / Konsolenfehler 0, v20hud FAILS 0, v20mass FEHLER 0, v20slide ok, v20ego ok, v20open ok, perfw20 errs 0, v201ego ERRS 0.
- Shots: shots/v201/ (welt_*_fit, baumenue, arschbomben_wm, ego_freibad_*, ego_schwimmen, ego_tauchen, ego_rutschenende_0/1, ego_unter_rutsche).
- APK vc8/2.0.1: 44.257.170 Bytes, sha256 df5f9e6152e57769eef9196c0d0b9ff764c4748625ac4a40b7d2ad141b87aa59, Zertifikat ed5eef0d… (gleich), keine Dev-Dateien. gh-pages dd6808d; curl: 200, application/vnd.android.package-archive, sha256 identisch.
