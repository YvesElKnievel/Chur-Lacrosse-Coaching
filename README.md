# Chur Lacrosse – Trainingsplaner

Eine Web-App für Lacrosse-Coaches und Spieler mit zwei Rubriken:

- **Training:** Drills nachschlagen, Trainings per Zufall oder Baustein für Baustein planen und das Training mit Timer auf dem Platz durchführen.
- **Playbook:** Taktik für Attack und Defense Schritt für Schritt auf dem Spielfeld anschauen, mit Erklärungen, Videos und einem Whiteboard zum Zeichnen.

Oben in der Kopfzeile wechselt man zwischen den Rubriken.

Die App läuft im Browser auf **iPhone, Android, Tablet und Computer**. Man kann sie wie eine normale App auf den Home-Bildschirm legen, und nach dem ersten Öffnen funktioniert sie auch **offline**. Es gibt keinen Server, kein Login und keine Kosten: GitHub Pages hostet sie gratis.

---

## Funktionen

| Modus | Was er kann |
|---|---|
| **Drill-Datenbank** | 88 Drills, geordnet nach **Attack, Defense, Goalie und Team**. Suche und Filter nach Kategorie, Stufe und Favoriten. Jeder Drill hat eine Erklärung mit Aufbau, Ablauf, Coaching-Punkten und Varianten sowie einen Knopf «Videos dazu auf YouTube suchen». |
| **Eigene Drills** | Neue Drills erfassen und Standard-Drills anpassen, ausblenden oder kopieren. Jeder Drill braucht eine **Erklärung oder ein Video** (YouTube, Vimeo oder .mp4). |
| **Zufalls-Training** | Dauer, **Fokus** (Ausgeglichen, Attack, Defense oder Goalie), Spielerzahl und Stufe wählen, dann würfeln. Optional mit Goalie, Konditionsblock, Trinkpause oder gemerkten Drills. Einzelne Drills lassen sich neu würfeln. Positionen trainieren teils parallel an **Stationen**. |
| **Baustein-Modus** | Das eigene Training zusammenstellen: Drills und Pausen hinzufügen, die Reihenfolge per Ziehen ändern, Dauer anpassen, Stationen gleichzeitig laufen lassen und Notizen schreiben. Eine Anzeige zeigt, ob die Zielzeit passt. |
| **Meine Trainings** | Trainings mit Datum und Startzeit speichern. Teilen als Text (z. B. WhatsApp), drucken oder als PDF sichern, duplizieren, als Datei an andere Coaches schicken. |
| **Live-Modus** | Auf dem Platz: Timer pro Block, Signal mit Ton und Vibration beim Ablauf, Bildschirm bleibt an, Erklärung zum Aufklappen und Vorschau auf den nächsten Block. |
| **Playbook** | 24 Spielzüge für **Attack** (2-3-1, 1-4-1, 2-2-2, Invert, Pick & Roll, Give & Go, Backdoor, gegen die Zone, Fast Break, Face-off, Überzahl, Ride …) und **Defense** (Grundstellung, Adjacent- und Crease-Slide, Zone 3-3, Doppeln, Picks, Fast Break, Unterzahl, Clear …). Jeder Spielzug läuft auf dem Spielfeld **Schritt für Schritt** ab, mit Erklärung pro Schritt, Schlüsselpunkten, typischen Fehlern und Video. Vollbild zum Zeigen auf dem Tablet. |
| **Whiteboard** | Digitale Taktiktafel, mit dem Finger steuerbar: Spieler, Gegner, Goalie, Ball, Hütchen, Laufwege, Pässe, Dodges, Blocks, Stift, Text und Zonen. Elemente ziehen, mit zwei Fingern zoomen. **Ebenen** sind die Schritte eines Spielzugs und erscheinen beim Präsentieren nacheinander. Das **Gegnertor** ist immer oben (rot) und **unser Tor** unten (blau), damit die Spieler sofort sehen, wohin es geht. |
| **Eigene Spielzüge** | Auf dem Whiteboard zeichnen und mit Namen, Erklärung pro Schritt und Video ins Playbook speichern. Teilen per **Link** (öffnet sich direkt in der App), als Text oder als Datei. |
| **Einstellungen** | Teamname, Teamfarbe, Hell- oder Dunkel-Modus, Standard-Dauer sowie Backup exportieren und importieren. |

---

## Auf GitHub Pages veröffentlichen

### Variante A: im Browser, ohne Programmierkenntnisse

1. Auf [github.com](https://github.com) anmelden oder ein kostenloses Konto erstellen.
2. Oben rechts **«+» → «New repository»** wählen.
   - Als Name z. B. `trainingsplaner` eingeben.
   - **Public** wählen, denn mit einem Gratis-Konto funktioniert GitHub Pages nur mit öffentlichen Repositories. Im Repository liegen nur die App und die Standard-Drills. Trainings und eigene Daten der Coaches gehören nicht dazu.
   - Auf **«Create repository»** klicken.
3. Auf der neuen Seite auf den Link **«uploading an existing file»** klicken. Alternativ: **«Add file» → «Upload files»**.
4. Den **Inhalt** dieses Ordners in das Upload-Feld ziehen: `index.html`, `sw.js`, `manifest.webmanifest`, `README.md` und die Ordner `css`, `js` und `icons`. Ordner werden mit hochgeladen.
   > Wichtig: `index.html` muss **direkt im Repository** liegen, nicht in einem Unterordner.
   > Die versteckte Datei `.nojekyll` ist optional. Falls der Mac sie beim Hochladen nicht anzeigt, einfach weglassen.
5. Unten auf **«Commit changes»** klicken.
6. **Settings → Pages** öffnen. Unter «Build and deployment» die Quelle **«Deploy from a branch»** wählen, Branch **`main`** und Ordner **`/ (root)`**, dann **Save**.
7. Nach 1–2 Minuten ist die App online, und GitHub zeigt den Link oben auf der Pages-Seite an:
   `https://<dein-benutzername>.github.io/<repository-name>/`

Diesen Link an die anderen Coaches schicken. Fertig.

### Variante B: mit Git im Terminal

```bash
cd chur-lacrosse-trainer
git init
git add .
git commit -m "Trainingsplaner"
git branch -M main
git remote add origin https://github.com/<benutzername>/<repository>.git
git push -u origin main
```

Danach GitHub Pages wie in Schritt 6 oben aktivieren.

### Updates

Dateien direkt auf GitHub ändern: Datei anklicken, auf das Stift-Symbol tippen und mit **«Commit changes»** speichern. Nach wenigen Minuten ist die neue Version online. Beim nächsten Öffnen zeigt die App **«Neue Version verfügbar → Neu laden»**. Unter **Einstellungen → «Nach Updates suchen»** lässt sich das auch manuell auslösen. GitHub Pages speichert Dateien bis zu 10 Minuten zwischen, darum kann es kurz dauern.

---

## Als App installieren

- **iPhone / iPad:** Den Link in **Safari** öffnen, auf **Teilen** tippen (Quadrat mit Pfeil) und **«Zum Home-Bildschirm»** wählen.
- **Android:** Den Link in **Chrome** öffnen, Menü **⋮** → **«App installieren»** bzw. «Zum Startbildschirm hinzufügen». Die App zeigt auch selbst einen Hinweis an.
- **Computer (Chrome / Edge):** Auf das Installieren-Symbol rechts in der Adressleiste klicken.

Nach der Installation startet die App ohne Browser-Leiste und funktioniert offline.

---

## Wo werden die Daten gespeichert?

- Die **Standard-Drills** stehen in `js/drills.js` und sind für alle gleich.
- **Eigene Drills, Spielzüge, Trainings, Favoriten, das Whiteboard und die Einstellungen** bleiben **nur auf dem jeweiligen Gerät** im Speicher des Browsers. Es gibt keinen Server und kein Konto, deshalb verlassen keine Daten das Gerät. Dafür gibt es aber auch **keine automatische Synchronisation** zwischen Geräten oder Coaches.
- **Spielzüge an Spieler schicken:** Im Spielzug **⋯ → «Link teilen»**. Der ganze Spielzug steckt im Link, z. B. für den Team-Chat. Wer ihn öffnet, sieht den Spielzug sofort und kann ihn ins eigene Playbook übernehmen.
- **Austausch zwischen Coaches:** Ein Training, Drill oder Spielzug wird über **⋯ → «Als Datei teilen»** verschickt. Die Empfängerin oder der Empfänger importiert die Datei unter **Einstellungen → Importieren**. Beim Import wird zusammengeführt, gelöscht wird nichts.
- **Backup / Gerätewechsel:** **Einstellungen → Backup exportieren**, auf dem neuen Gerät **Importieren**.
- **Tipp für iPhone:** Die App auf den Home-Bildschirm legen und ab und zu ein Backup machen. Safari löscht Daten von Webseiten, die man lange nicht besucht hat.

---

## Drills dauerhaft für alle Coaches hinzufügen

Drills, die in der App erfasst werden, sieht nur das eigene Gerät. So kommt ein Drill für **alle** in die Datenbank:

1. Den Drill in der App erfassen und prüfen.
2. In der Drill-Ansicht **⋯ → «Als Code kopieren»** wählen.
3. Auf GitHub die Datei **`js/drills.js`** öffnen und auf das Stift-Symbol tippen.
4. Den Code **direkt unter der Zeile `window.CL_DRILLS = [`** einfügen und **«Commit changes»** klicken.

Nach dem Update ist der Drill bei allen sichtbar. Wer ihn ursprünglich erfasst hat, kann im Drill-Menü **«Auf Standard zurücksetzen»** wählen, damit nur noch die gemeinsame Version gilt. Alle möglichen Felder sind oben in `js/drills.js` beschrieben.

### Spielzüge für alle ins Playbook

Genau gleich wie bei den Drills: Spielzug in der App zeichnen, dann **⋯ → «Als Code kopieren»** und den Code in **`js/plays.js`** einfügen, direkt unter der Zeile `window.CL_PLAYS = [`. Bei den mitgelieferten Spielzügen öffnet der Video-Knopf eine YouTube-Suche. Wer ein passendes Video hat, trägt den Link im Feld `video` ein.

### Videos

- Ins Feld «Video-Link» passen YouTube-Links (auch `youtu.be`, Shorts und Links mit Startzeit), Vimeo-Links und direkte `.mp4`-Links.
- Eigene Videos am einfachsten auf YouTube als **«Nicht gelistet»** hochladen. Dann findet sie nur, wer den Link hat.
- Videos laden erst, wenn man auf «Abspielen» tippt. Vorher wird keine Verbindung zu YouTube aufgebaut, und eingebettete YouTube-Videos laufen über `youtube-nocookie.com`.

---

## Anpassen

- **Teamname und Teamfarbe:** in der App unter **Einstellungen**. Diese Einstellung gilt pro Gerät.
- **Vorgaben für alle:** Teamname und Farbe ändert man in `js/app.js`, Funktion `defaultState()`, Felder `teamName` und `brand`. Den App-Namen auf dem Home-Bildschirm und die Farben ändert man in `manifest.webmanifest`.
- **Positionsfarben:** stehen in `css/app.css` ganz oben, Variablen `--att` (Attack), `--def` (Defense), `--goa` (Goalie) und `--all` (Team).
- **App-Symbol:** die Bilder im Ordner `icons/` durch eigene ersetzen, in den Grössen 192×192, 512×512 und 180×180 Pixel. Die «maskable»-Variante braucht etwas Rand.

---

## Lokal testen

```bash
cd chur-lacrosse-trainer
python3 -m http.server 8000
```

Dann im Browser `http://localhost:8000` öffnen. Ein Doppelklick auf `index.html` geht zwar auch, aber Offline-Modus und Installation funktionieren nur über einen Webserver.

---

## Dateien

| Datei | Inhalt |
|---|---|
| `index.html` | Grundgerüst der App |
| `css/app.css` | Design (hell und dunkel, Handy und Computer) |
| `js/drills.js` | Standard-Drill-Datenbank |
| `js/generator.js` | Logik für die Zufalls-Trainings |
| `js/plays.js` | Standard-Spielzüge des Playbooks |
| `js/board.js` | Whiteboard: Spielfeld, Zeichnen, Ebenen, Touch-Steuerung |
| `js/app.js` | Ansichten, Speicher, Baustein- und Live-Modus, Playbook |
| `sw.js` | Offline-Funktion und Updates |
| `manifest.webmanifest`, `icons/` | Installation als App |
| `.nojekyll` | sorgt dafür, dass GitHub Pages die Dateien unverändert ausliefert |

Die App braucht keine Installation, keinen Build-Schritt und keine Abhängigkeiten: einfach die Dateien hochladen.
