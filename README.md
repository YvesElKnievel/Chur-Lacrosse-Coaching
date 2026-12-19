# Chur Lacrosse – Trainingsplaner

Eine Web-App für Lacrosse-Coaches, Spielerinnen und Spieler, mit getrennten Bereichen für **Frauen- und Männerlacrosse** und vier Rubriken:

- **Mein Profil:** der eigene **Baukasten** für Drills, Spielzüge und Game-Day-Pläne, dazu Favoriten, gespeicherte Trainings und das Konto. Am Anfang leer und **nur für die Person selbst sichtbar**. Fertige Inhalte teilt man mit einem Tipp mit dem Team.
- **Training:** Drills nachschlagen, Trainings per Zufall oder Baustein für Baustein planen und das Training mit Timer auf dem Platz durchführen.
- **Playbook:** Taktik für Attack und Defense Schritt für Schritt auf dem Spielfeld anschauen, mit Erklärungen, Videos und einem Whiteboard zum Zeichnen.
- **Team:** Termine mit **Zusagen, Vielleicht und Absagen**, dazu die **Team-Datenbanken** mit allen geteilten Drills, Spielzügen und Game-Day-Plänen sowie die Mitglieder. Die App schlägt passend zu den Anmeldungen ein Training vor.

Oben in der Kopfzeile wechselt man zwischen den Rubriken. «Mein Profil» steht ganz links (auf sehr schmalen Handys kurz «Profil»).

### Frauen- und Männerlacrosse

Bei der Anmeldung wählt jede Person, ob sie **Frauen- oder Männerlacrosse** spielt. Danach richten sich Drill-Datenbank, Playbook, Spielfeld, Zufalls-Training, Game-Day-Bausteine, eigene Inhalte und das Team. Die beiden Bereiche mischen sich nie.

- **Wechseln:** über den Knopf «Frauenlacrosse» bzw. «Männerlacrosse» auf Start, Playbook und Mein Profil oder unter **Mein Profil → Konto**. Beim Wechseln geht nichts verloren, auch ein angefangener Entwurf bleibt liegen.
- **Beide Teams:** Wer in beiden Teams ist (z. B. als Coach), wechselt auch über das Symbol oben unter **Team → Termine**. Die App springt dann in den passenden Bereich.
- **Bestehende Profile:** Wer schon im Männer-Team ist, bleibt im Männer-Bereich. Wer noch in keinem Team ist, wird beim nächsten Öffnen einmal gefragt.
- **Regelbasis der Frauen:** Feld, Drills und Spielzüge richten sich nach den Frauenregeln von World Lacrosse (2025–2026, Feldlacrosse mit zehn Spielerinnen). Abweichungen der eigenen Liga, z. B. bei Spielzeit oder Schussuhr, bitte selbst prüfen.

Die App läuft im Browser auf **iPhone, Android, Tablet und Computer**. Man kann sie wie eine normale App auf den Home-Bildschirm legen, und nach dem ersten Öffnen funktioniert sie auch **offline**. GitHub Pages hostet sie gratis. Die ganze App (Training, Playbook und Team) ist **nur mit einem freigegebenen Konto** sichtbar: ohne Login erscheint nur die Anmeldung. Wer einmal freigegeben ist, kann die App auf diesem Gerät auch offline nutzen. Dafür braucht es einmalig ein kostenloses Firebase-Projekt (Anleitung unten).

---

## Funktionen

| Modus | Was er kann |
|---|---|
| **Drill-Datenbank** | **79 Drills für Frauen- und 88 für Männerlacrosse**, geordnet nach **Attack, Defense, Goalie und Team**. Suche und Filter nach Kategorie, Stufe und Favoriten. Jeder Drill hat eine Erklärung mit Aufbau, Ablauf, Coaching-Punkten und Varianten sowie einen Knopf «Videos dazu auf YouTube suchen». |
| **Eigene Drills** | Neue Drills erfassen und Standard-Drills anpassen, ausblenden oder kopieren. Jeder Drill braucht eine **Erklärung oder ein Video** (YouTube, Vimeo oder .mp4). |
| **Zufalls-Training** | Dauer, **Fokus** (Ausgeglichen, Attack, Defense oder Goalie), Spielerzahl und Stufe wählen, dann würfeln. Optional mit Goalie, Konditionsblock, Trinkpause oder gemerkten Drills. Einzelne Drills lassen sich neu würfeln. Positionen trainieren teils parallel an **Stationen**. |
| **Baustein-Modus** | Das eigene Training zusammenstellen: Drills und Pausen hinzufügen, die Reihenfolge per Ziehen ändern, Dauer anpassen, Stationen gleichzeitig laufen lassen und Notizen schreiben. Eine Anzeige zeigt, ob die Zielzeit passt. |
| **Meine Trainings** | Trainings mit Datum und Startzeit speichern. Teilen als Text (z. B. WhatsApp), drucken oder als PDF sichern, duplizieren, als Datei an andere Coaches schicken. |
| **Live-Modus** | Auf dem Platz: Timer pro Block, Signal mit Ton und Vibration beim Ablauf, Bildschirm bleibt an, Erklärung zum Aufklappen und Vorschau auf den nächsten Block. |
| **Playbook** | **Männer:** 24 Spielzüge für **Attack** (2-3-1, 1-4-1, 2-2-2, Invert, Pick & Roll, Give & Go, Backdoor, gegen die Zone, Fast Break, Face-off, Überzahl, Ride …) und **Defense** (Grundstellung, Adjacent- und Crease-Slide, Zone 3-3, Doppeln, Picks, Fast Break, Unterzahl, Clear …). In der Verteidigung steht immer ein **LSM** (Long Stick Middie) neben den Close-Defendern D1–D3 und den Kurzstock-Middies M1 und M2. **Frauen:** 21 Spielzüge für **Attack** (2-3-1, offener Kreis, Doppelpass, Block, Kreuzschnitt, Stack, Draw, freie Position, Überzahl, Ride …) und **Defense** (Grundstellung, drei Sekunden, Hilfe und Nachrücken, freie Position, Unterzahl, Doppeln, Klären …). Jeder Spielzug läuft auf dem Spielfeld **Schritt für Schritt** ab, mit Erklärung pro Schritt, Schlüsselpunkten, typischen Fehlern und Video. Vollbild zum Zeigen auf dem Tablet. |
| **Whiteboard** | Digitale Taktiktafel, mit dem Finger steuerbar: Spieler, Gegner, Goalie, Ball, Hütchen, Laufwege, Pässe, Dodges, Blocks, Stift, Text und Zonen. Elemente ziehen, mit zwei Fingern zoomen. **Ebenen** sind die Schritte eines Spielzugs und erscheinen beim Präsentieren nacheinander. Das **Gegnertor** ist immer oben (rot) und **unser Tor** unten (blau), damit alle sofort sehen, wohin es geht. Frauen und Männer haben je ihr eigenes **Spielfeld** (bei den Frauen mit 11-m- und 15-m-Raum und den Restraining Lines) und ein eigenes Whiteboard. |
| **Game Day** | In **Mein Profil → Game Day** den Plan fürs Spiel aus **Bausteinen** zusammenstellen: Spielzüge aus dem Playbook (mit Call oder Hinweis pro Spielzug) und Text-Bausteine wie Aufwärmen, Aufstellung & Linien, Matchups, Face-off, Clear & Ride, Über-/Unterzahl und Timeout-Plan (bei den Frauen Draw, freie Positionen sowie Karten & Unterzahl). Reihenfolge mit Pfeilen ändern, speichern, duplizieren, als Text oder **mit dem Team teilen** (dann stehen sie unter **Team → Game Day**). Pläne trägt ein Coach bei **Spiel-Terminen** ein, wie Trainings bei Trainings-Terminen; dann sehen alle im Team den Ablauf mit den Spielzug-Skizzen direkt im Termin. |
| **Eigene Spielzüge** | Auf dem Whiteboard zeichnen und mit Namen, Erklärung pro Schritt und Video ins Playbook speichern. Teilen per **Link** (öffnet sich direkt in der App), als Text oder als Datei. |
| **Profil & Login** | Mit E-Mail und Passwort ein Profil erstellen, mit **Frauen- oder Männerlacrosse**, Name und Position(en). Eigene Drills, Spielzüge, Trainings und Favoriten liegen dann im **privaten Bereich** des Profils und sind auf allen Geräten gleich. Unter **Mein Profil → Konto** lassen sich Name und Positionen ändern, das Team verwalten, abmelden oder das Konto löschen. |
| **Team & Einladungen** | Ein Coach erstellt das Team und lädt per **Link oder Code** ein. Rollen: **Admin** (verwaltet Mitglieder), **Coach** (setzt Termine an), **Spieler/in**. Frauen- und Männer-Team sind **zwei getrennte Teams** mit eigenen Terminen, Mitgliedern und Datenbanken. Man kann in mehreren Teams sein. |
| **Termine & An-/Abmeldung** | Coaches setzen **Trainings oder Spiele** an. Bei einem Spiel gibt es ein Feld für den Gegner und einen **Game-Day-Plan** (gespeichert oder neu erstellt) oder einfach ausgewählte Spielzüge aus dem Playbook, die alle im Team direkt im Termin anschauen können. Jeder Termin mit Ort zeigt eine **Google-Maps-Karte** mit «In Google Maps öffnen» und «Route planen». Termine gehen auch als **Serie von–bis**: jede Woche oder alle 2 Wochen, an einem oder mehreren Wochentagen (z. B. Di & Do). Die Vorschau zeigt alle Daten; Ferientage lassen sich mit einem Tipp auslassen. Änderungen gehen für einen Termin oder für «diesen und alle folgenden», Löschen zusätzlich für die **ganze Serie**. Pro Termin lassen sich **Coaches einteilen** (mehrere möglich, auch Spieler/innen, auch für die ganze Serie); sie sehen «Du coachst» und zählen beim Trainingsvorschlag wie alle anderen als Spieler, sobald sie zusagen. Alle antworten mit einem Tipp mit **Dabei, Vielleicht oder Nicht dabei**, optional mit Kommentar oder Grund – ähnlich wie bei Spielerplus. Die Übersicht zeigt, wer dabei ist, wer noch unsicher ist und wer fehlt, sortiert nach Position. Beim Trainingsvorschlag zählen nur feste Zusagen. Coaches können Antworten für andere eintragen und Termine absagen. |
| **Trainingsvorschlag** | Für jeden Termin erstellt die App einen **Vorschlag passend zu den Anmeldungen**: sind fast nur Angreifer dabei, liegt der Fokus auf Attack-Drills, bei Verteidigern auf Defense, bei vielen Goalies auf Goalie-Training. Alle Angemeldeten sehen den Vorschlag. |
| **Verantwortliche Person** | Pro Termin lässt sich festlegen, wer das Training leitet. Diese Person bekommt einen Hinweis, kann den Vorschlag übernehmen, neu würfeln, im Baustein-Modus anpassen oder ein gespeichertes Training wählen. Danach sehen alle den festgelegten Plan. |
| **Trainingsplan im Termin** | Den Plan direkt in den Termin einbauen: schon **beim Ansetzen** ein Training aus «Meine Trainings» wählen oder selbst zusammenstellen. Im Termin den Plan **bearbeiten**, ersetzen oder entfernen. Im Baustein-Modus legt **«Für Termin festlegen»** den Plan direkt fest, und gespeicherte Trainings sowie Zufalls-Trainings haben einen Knopf **«Für Termin»**. Das geht für Coaches und die verantwortliche Person. |
| **Mein Profil** | Der private Baukasten: **Drill bauen**, **Spielzug zeichnen**, **Game-Day-Plan** zusammenstellen und Trainings planen. Übersicht über alle eigenen Inhalte, Zuletzt bearbeitet und Favoriten. Jeder Eintrag zeigt, ob er **privat** oder **im Team geteilt** ist, mit dem Knopf **«Mit Team teilen»** bzw. «Nicht mehr teilen». Für alle anderen unsichtbar, bis man teilt. |
| **Team-Datenbanken** | Unter **Team → Drills, Spielzüge und Game Day** liegt alles, was im Team geteilt wurde, mit Suche. Bei jedem Eintrag steht, **von wem** er ist («von Ben», im Detail «Von Ben Berger · geteilt am …»). Geteilte Drills und Spielzüge stehen allen auch in der Drill-Datenbank, im Zufalls- und Baustein-Modus und im Playbook zur Verfügung. Fremde Inhalte lassen sich in den eigenen Bereich kopieren und dort anpassen; wer geteilt hat (und Coaches) kann sie wieder aus dem Team entfernen. |
| **Favoriten** | Drills **und Spielzüge** merken. Alle Favoriten gesammelt unter Mein Profil → Favoriten, im Profil gespeichert. |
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

## Team-Funktionen einrichten (Firebase)

Login, Profile und Termine brauchen eine Datenbank. Dafür nutzt die App **Google Firebase**. Für ein Vereinsteam ist der Gratis-Tarif («Spark») mehr als genug, eine Kreditkarte ist nicht nötig. Die Einrichtung dauert etwa 10 Minuten und ist nur einmal nötig.

1. **Projekt erstellen:** [console.firebase.google.com](https://console.firebase.google.com) öffnen, mit einem Google-Konto anmelden und ein neues Projekt erstellen, z. B. `chur-lacrosse`. Google Analytics braucht es nicht.
2. **Login aktivieren:** Im Menü **Build → Authentication** öffnen und starten. Unter **Anmeldemethode** den Anbieter **«E-Mail/Passwort»** aktivieren (nur den ersten Schalter) und speichern.
3. **Website erlauben:** In **Authentication → Einstellungen → Autorisierte Domains** die Domain der App hinzufügen, z. B. `yveselknievel.github.io`.
4. **Datenbank erstellen:** **Build → Firestore Database → Datenbank erstellen**. Als Standort einen in Europa wählen, z. B. `europe-west6` (Zürich). **Im Produktionsmodus starten** wählen.
5. **Regeln eintragen:** In Firestore den Tab **«Regeln»** öffnen, alles löschen, den Inhalt der Datei [`firestore.rules`](firestore.rules) einfügen und **«Veröffentlichen»** klicken. Die Regeln sorgen dafür, dass jede Person nur ihre eigenen privaten Daten sieht und nur Mitglieder ein Team sehen. **Bei App-Updates, die `firestore.rules` ändern, diesen Schritt wiederholen** – zuletzt nötig für Game-Day-Pläne (privat und im Team geteilt). Bis dahin zeigt die App unter Team → Game Day den Hinweis «Noch nicht freigeschaltet»; alles andere funktioniert weiter.
6. **Web-App registrieren:** Oben links beim Zahnrad die **Projekteinstellungen** öffnen. Unter «Meine Apps» auf das Web-Symbol **`</>`** klicken, einen Namen eingeben und registrieren. Firebase Hosting braucht es nicht.
7. **Konfiguration eintragen:** Firebase zeigt jetzt einen Block `const firebaseConfig = { apiKey: …, authDomain: …, projectId: …, … }`. Diese Werte in [`js/firebase-config.js`](js/firebase-config.js) bei `window.CL_FIREBASE_CONFIG = { … };` eintragen (statt `null`) und speichern.
8. *Optional:* In **Authentication → Vorlagen** die Sprache auf Deutsch stellen. Dann kommt die Mail «Passwort vergessen» auf Deutsch.

Nach dem Hochladen erscheint beim Öffnen der App die Anmeldung.

> **Ist das sicher?** Die Werte in `firebase-config.js` sind keine Passwörter. Sie sagen der App nur, welches Firebase-Projekt sie benutzt, und dürfen öffentlich sein. Geschützt werden die Daten durch die Regeln aus Schritt 5. GitHub meldet den `apiKey` eventuell als «Secret» – diese Meldung kann man schliessen. Wer will, schränkt den Schlüssel in der Google Cloud Console unter «APIs & Dienste → Anmeldedaten» auf die Website der App ein.

### Freigabe neuer Profile

Neue Profile sind gesperrt, bis die Admin-Person sie bestätigt. Die Sperre steckt in `firestore.rules`.

1. Auf [script.google.com](https://script.google.com) mit dem Konto, dem das Firebase-Projekt gehört, ein Projekt anlegen.
2. Inhalt von [`admin/freigabe.gs`](admin/freigabe.gs) und [`admin/appsscript.json`](admin/appsscript.json) einfügen (Projekteinstellungen → «Manifestdatei anzeigen»).
3. **Bereitstellen → Neue Bereitstellung → Web-App** (Ausführen als: ich, Zugriff: nur ich). Die URL bei `WEBAPP_URL` eintragen.
4. Die Funktion `setup` einmal ausführen und den Zugriff erlauben.

### So startet das Team

1. Der Coach erstellt beim ersten Öffnen ein Profil und tippt unter **Mein Profil → Konto** auf **«Team erstellen»**. Er ist dann Admin.
2. **Einladen** → den Link (oder den 8-stelligen Code) in den Team-Chat schicken.
3. Spielerinnen und Spieler öffnen den Link, erstellen ein Profil mit ihrer Position und treten mit einem Tipp bei.
4. Unter **Team → Termine** setzt der Coach Trainings an (**+**), wählt die verantwortliche Person und auf Wunsch eine Wiederholung mit Wochentagen und Enddatum, z. B. jeden Di & Do bis zu den Sommerferien.
5. Alle melden sich an, sagen «Vielleicht» oder ab. Die verantwortliche Person sieht den Vorschlag der App und legt den Plan fest.
6. Jede Person baut in **Mein Profil** eigene Drills, Spielzüge und Game-Day-Pläne und teilt die guten mit dem Team. Die Team-Datenbanken füllen sich so nach und nach.

Unter **Team → Mitglieder** macht der Admin weitere Personen zu Coaches oder Admins.

### Das Frauen-Team anlegen

1. Als Admin des Männer-Teams **Team → Termine** öffnen und auf der Karte **«Frauen-Team anlegen»** tippen. Ohne Männer-Team geht es über **Mein Profil → Konto → «Team erstellen»**. Wer das Team erstellt, ist Admin.
2. Im neuen Team auf **Einladen** tippen und den Link in den Chat der Frauen schicken. Bei der Anmeldung über diesen Link ist **Frauenlacrosse** schon gewählt.
3. Unter **Team → Mitglieder** die Coaches bestimmen.

An `firestore.rules` ändert sich dafür nichts.

### Testmodus ohne Firebase

Zum Ausprobieren auf dem eigenen Computer: in `js/firebase-config.js` `window.CL_FIREBASE_CONFIG = { demo: true };` eintragen und die App lokal starten (siehe «Lokal testen»). Dann laufen Login und Team nur im Browser dieses Geräts, ohne Server. Nicht so hochladen.

---

## Als App installieren

- **iPhone / iPad:** Den Link in **Safari** öffnen, auf **Teilen** tippen (Quadrat mit Pfeil) und **«Zum Home-Bildschirm»** wählen.
- **Android:** Den Link in **Chrome** öffnen, Menü **⋮** → **«App installieren»** bzw. «Zum Startbildschirm hinzufügen». Die App zeigt auch selbst einen Hinweis an.
- **Computer (Chrome / Edge):** Auf das Installieren-Symbol rechts in der Adressleiste klicken.

Nach der Installation startet die App ohne Browser-Leiste und funktioniert offline.

---

## Wo werden die Daten gespeichert?

- Die **Standard-Drills** stehen in `js/drills.js` (Männer) und `js/drills-women.js` (Frauen) und sind für alle gleich.
- **Ohne Login** bleiben eigene Drills, Spielzüge, Trainings, Favoriten, das Whiteboard und die Einstellungen **nur auf dem jeweiligen Gerät** im Speicher des Browsers.
- **Mit Login** liegen eigene Drills, Spielzüge, Trainings, Game-Day-Pläne und Favoriten in **Mein Profil**, also im privaten Bereich des Profils in Firebase, und sind auf allen Geräten gleich. Nur die Person selbst kann sie lesen. Was man **mit dem Team teilt**, sehen alle Mitglieder dieses Teams. Ändert man den Drill später, wird die geteilte Version automatisch nachgeführt. Das Team sieht ausserdem Name, Position(en) und An-/Abmeldungen (inkl. «Vielleicht»). Whiteboard-Skizzen und Einstellungen bleiben auf dem Gerät.
- Beim ersten Login werden Inhalte, die schon auf dem Gerät sind, ins Profil übernommen. Beim Abmelden werden die privaten Daten vom Gerät entfernt und sind beim nächsten Login wieder da.
- Die App funktioniert auch mit Login offline. Änderungen werden übertragen, sobald wieder Internet da ist.
- **Spielzüge an Spieler schicken:** Im Spielzug **⋯ → «Link teilen»**. Der ganze Spielzug steckt im Link, z. B. für den Team-Chat. Wer ihn öffnet, sieht den Spielzug sofort und kann ihn ins eigene Playbook übernehmen.
- **Austausch zwischen Coaches:** Ein Training, Drill oder Spielzug wird über **⋯ → «Als Datei teilen»** verschickt. Die Empfängerin oder der Empfänger importiert die Datei unter **Einstellungen → Importieren**. Beim Import wird zusammengeführt, gelöscht wird nichts.
- **Backup / Gerätewechsel:** **Einstellungen → Backup exportieren**, auf dem neuen Gerät **Importieren**.
- **Tipp für iPhone:** Die App auf den Home-Bildschirm legen und ab und zu ein Backup machen. Safari löscht Daten von Webseiten, die man lange nicht besucht hat.

---

## Drills dauerhaft für alle Coaches hinzufügen

Drills, die in der App erfasst werden, siehst zuerst nur du und nach dem Teilen dein Team. So kommt ein Drill für **alle** in die Standard-Datenbank:

1. Den Drill in der App erfassen und prüfen.
2. In der Drill-Ansicht **⋯ → «Als Code kopieren»** wählen.
3. Auf GitHub die Datei **`js/drills.js`** öffnen (für Frauen-Drills **`js/drills-women.js`**) und auf das Stift-Symbol tippen.
4. Den Code **direkt unter der Zeile `window.CL_DRILLS = [`** (Frauen: `window.CL_DRILLS_W = [`) einfügen und **«Commit changes»** klicken.

Nach dem Update ist der Drill bei allen sichtbar. Wer ihn ursprünglich erfasst hat, kann im Drill-Menü **«Auf Standard zurücksetzen»** wählen, damit nur noch die gemeinsame Version gilt. Alle möglichen Felder sind oben in `js/drills.js` beschrieben.

### Spielzüge für alle ins Playbook

Genau gleich wie bei den Drills: Spielzug in der App zeichnen, dann **⋯ → «Als Code kopieren»** und den Code in **`js/plays.js`** einfügen, direkt unter der Zeile `window.CL_PLAYS = [` (Frauen: **`js/plays-women.js`**, Zeile `window.CL_PLAYS_W = [`). Bei den mitgelieferten Spielzügen öffnet der Video-Knopf eine YouTube-Suche. Wer ein passendes Video hat, trägt den Link im Feld `video` ein.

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
| `js/drills.js` | Standard-Drill-Datenbank Männerlacrosse |
| `js/drills-women.js` | Standard-Drill-Datenbank Frauenlacrosse |
| `js/generator.js` | Logik für die Zufalls-Trainings |
| `js/plays.js` | Standard-Spielzüge des Playbooks, Männerlacrosse |
| `js/plays-women.js` | Standard-Spielzüge des Playbooks, Frauenlacrosse |
| `js/board.js` | Whiteboard: Spielfeld, Zeichnen, Ebenen, Touch-Steuerung |
| `js/app.js` | Ansichten, Speicher, Baustein- und Live-Modus, Playbook, Profil und Team |
| `js/firebase-config.js` | Verbindung zum eigenen Firebase-Projekt (siehe oben) |
| `js/cloud.js` | lädt Firebase und verbindet Login und Datenbank |
| `js/cloud-demo.js` | Testmodus ohne Server (nur zum lokalen Ausprobieren) |
| `firestore.rules` | Zugriffsregeln für die Datenbank, in der Firebase-Konsole einfügen |
| `sw.js` | Offline-Funktion und Updates |
| `manifest.webmanifest`, `icons/` | Installation als App |
| `.nojekyll` | sorgt dafür, dass GitHub Pages die Dateien unverändert ausliefert |

Die App braucht keine Installation und keinen Build-Schritt: einfach die Dateien hochladen. Die Firebase-Bibliothek lädt die App nur, wenn die Team-Funktionen eingerichtet sind.
