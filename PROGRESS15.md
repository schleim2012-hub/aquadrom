# Aquadrom 1.5 – Fortschritt
Stand 12:15 (MEZ)
FERTIG: Punkte 1–8 implementiert (fun15/offers15/minigames15/ego15/rival15/unlock15/ops15/editor15/stage15), TD entfernt, CSS 1.5, News-Modal, Zeitung oben in Tagesbilanz, GLBs komprimiert (Originale art-src/glb-orig), LIZENZ.txt in www/models, Sauna-Sitzpose, Wasser-Löcher im Boden, test/v15.js 37/37 (Lauf 11:50).
Perf (soft, 48 Gäste, fixe DPR): 1.4 = 33.9 fps (29.5 ms), 1.5 = 43.5 fps (23.0 ms).
OFFEN: Ego (Kopf/Kollision), 07e-Kamera, Editor-Gesicht weicher/heller, dev-Seiten nach devpages/, finaler Testlauf, APK, Deploy, Commit/Tag, Server stoppen.
12:30 (MEZ): Ego-Kollision (Becken/Liegen/Gebäude blockiert, Start auf freies Feld, Figuren <0.95 m ausgeblendet) + Test; Editor cleanFace (Rand weich, dunkle Hintergrund-Flecken raus, Aufhellung); 07e-Test zentriert+pausiert; dev-Seiten nach devpages/, _dev_*.png weg. Finaler v15-Lauf gestartet (/tmp/v15run.log).
12:45 (MEZ): v15 komplett 39/39 grün (12:23) + ed-Nachlauf 15/15 nach 07e-Fix; Screens 03/07c/07e geprüft OK. Nächster Schritt: APK bauen.
APK vc6/1.5 gebaut+signiert (gleiches Zertifikat ed5eef0d… wie 1.4), sha256 6a745066…, humantest_page.js auch nach devpages/. Nächster: Deploy.
FERTIG 12:29 MEZ: Pages-Deploy 9bfa41f curl-verifiziert, master 0567f75 + Tag v1.5 gepusht, Testserver gestoppt.
