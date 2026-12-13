/*
 * Chur Lacrosse Trainer – Standard-Drill-Datenbank
 * ------------------------------------------------
 * Diese Drills sind für alle Coaches sichtbar, die die App öffnen.
 * Neue Drills dauerhaft für alle hinzufügen: einfach ein weiteres Objekt in diese Liste einfügen
 * (In der App: eigenen Drill öffnen → „⋯“ → „Als Code kopieren“ und hier einfügen).
 *
 * Felder:
 *   id           eindeutige Kennung (nur Kleinbuchstaben, Zahlen, Bindestriche)
 *   name         Name des Drills
 *   positions    ['attack'] | ['defense'] | ['goalie'] | ['alle']  (mehrere möglich)
 *   category     'warmup' | 'stick' | 'technik' | 'team' | 'kondition' | 'cooldown'
 *   duration     empfohlene Dauer in Minuten
 *   level        'alle' | 'einsteiger' | 'fortgeschritten'
 *   minPlayers   minimale Anzahl Spieler (inkl. Goalies)
 *   needsGoalie  true, wenn der Drill ohne Goalie keinen Sinn ergibt
 *   equipment    Material
 *   summary      Kurzbeschreibung
 *   setup        Aufbau
 *   steps        Ablauf (Liste)
 *   coaching     Coaching-Punkte (Liste)
 *   variations   Varianten (Liste)
 *   video        optional: Link zu einem Video (YouTube, Vimeo oder .mp4)
 *   search       optional: Suchbegriff für die YouTube-Suche
 */
window.CL_DRILLS = [

  /* ============================== AUFWÄRMEN ============================== */
  {
    id: 'wu-dynamic',
    name: 'Dynamisches Aufwärmen (Lauf-ABC)',
    positions: ['alle'],
    category: 'warmup',
    duration: 10,
    level: 'alle',
    minPlayers: 1,
    needsGoalie: false,
    equipment: ['Hütchen'],
    summary: 'Strukturiertes Lauf-ABC mit Stock: bereitet Muskeln, Gelenke und Koordination auf das Training vor.',
    setup: 'Zwei Hütchenreihen im Abstand von ca. 20 m. Spieler in 3–4 Reihen an der Startlinie, Stock in der Hand.',
    steps: [
      'Lockeres Einlaufen hin und zurück (2 Längen).',
      'Kniehebelauf (High Knees) und Anfersen (Butt Kicks), je 1 Länge.',
      'Seitgalopp (Shuffle) links und rechts sowie Überkreuzlauf (Karaoke), je 1 Länge.',
      'Ausfallschritte mit Rumpfrotation (Stock vor der Brust), 1 Länge.',
      'Frankensteins: gestrecktes Bein zur gegenüberliegenden Hand schwingen, 1 Länge.',
      'Rückwärtslaufen mit Drop Steps (Hüfte öffnen), 1 Länge.',
      'Zum Schluss 2–3 Steigerungsläufe auf 80–90 % Tempo.'
    ],
    coaching: [
      'Saubere Ausführung vor Tempo.',
      'Stock immer in beiden Händen – die Cradle-Bewegung locker mitnehmen.',
      'Rumpf stabil halten, auf den Fussballen landen.'
    ],
    variations: [
      'Mit Ball im Stock: jede Übung mit Cradle ausführen.',
      'Bei Kälte: länger einlaufen und mehr Mobilisation einbauen.'
    ],
    video: '',
    search: 'lacrosse dynamic warm up'
  },
  {
    id: 'wu-line-drills',
    name: 'Line Drills (Passen in Linien)',
    positions: ['alle'],
    category: 'warmup',
    duration: 10,
    level: 'alle',
    minPlayers: 4,
    needsGoalie: false,
    equipment: ['Bälle'],
    summary: 'Klassisches Pass-Warm-up: Passen und Fangen in der Bewegung, dem Pass folgen.',
    setup: 'Zwei gegenüberliegende Reihen im Abstand von 15–20 m. Die Bälle liegen bei einer Reihe.',
    steps: [
      'Der erste Spieler läuft cradelnd auf die gegenüberliegende Reihe zu und passt nach 5–8 m zum ersten Spieler der anderen Reihe.',
      'Danach läuft er weiter und stellt sich hinten bei der gegenüberliegenden Reihe an (dem Pass folgen).',
      'Der Fänger läuft dem Ball entgegen, fängt in der Bewegung und spielt dasselbe in die Gegenrichtung.',
      'Runden: rechte Hand → linke Hand → Quick Stick (direkt weiterspielen) → Fake vor dem Pass.'
    ],
    coaching: [
      'Dem Ball entgegenlaufen – nie auf den Ball warten.',
      'Ziel ist die Stockseite des Fängers auf Ohrhöhe („Box“).',
      'Der Fänger zeigt mit dem Stock ein Ziel und ruft.',
      'Hände weg vom Körper, Stockkopf hoch.'
    ],
    variations: [
      'Zwei Bälle gleichzeitig im Umlauf für mehr Tempo.',
      'Passiver Verteidiger in der Mitte erzeugt Druck beim Fangen.'
    ],
    video: '',
    search: 'lacrosse line drills'
  },
  {
    id: 'wu-star',
    name: 'Star Drill (Sternpassen)',
    positions: ['alle'],
    category: 'warmup',
    duration: 10,
    level: 'alle',
    minPlayers: 5,
    needsGoalie: false,
    equipment: ['Bälle', 'Hütchen'],
    summary: 'Fünf Reihen im Kreis, gepasst wird immer zur übernächsten Reihe: Passgenauigkeit, Kommunikation und Fangen in der Bewegung.',
    setup: 'Fünf Hütchen als Fünfeck mit 12–15 m Abstand. An jedem Hütchen eine kurze Reihe mit 2–3 Spielern.',
    steps: [
      'Reihe 1 passt zu Reihe 3 (übernächste Reihe), dann 3 → 5, 5 → 2, 2 → 4, 4 → 1 – so entsteht ein Stern.',
      'Wer passt, läuft dem Pass hinterher und stellt sich bei der Reihe an, zu der er gepasst hat.',
      'Fänger kommen dem Ball 2–3 Schritte entgegen und drehen sich mit dem Ball zur nächsten Zielreihe.',
      'Nach 2 Minuten die Richtung wechseln (andere Hand).'
    ],
    coaching: [
      'Laut rufen: Name des Passgebers und „Ball!“.',
      'Läuft der Fänger, den Pass vor seinen Körper spielen.',
      'Beim Fangen die Schulter schon Richtung nächster Pass drehen.'
    ],
    variations: [
      'Einen zweiten Ball dazunehmen, sobald der erste läuft.',
      'Nur Quick Sticks erlauben.'
    ],
    video: '',
    search: 'lacrosse star drill passing'
  },
  {
    id: 'wu-box-passing',
    name: 'Box-Passing (Vier-Ecken-Drill)',
    positions: ['alle'],
    category: 'warmup',
    duration: 10,
    level: 'alle',
    minPlayers: 4,
    needsGoalie: false,
    equipment: ['Bälle', 'Hütchen'],
    summary: 'Passen um ein Quadrat: fangen, drehen, passen – mit Fokus auf Fussarbeit und Kommunikation.',
    setup: 'Quadrat mit ca. 12 m Seitenlänge, an jeder Ecke eine Reihe. Die Bälle liegen an einer Ecke.',
    steps: [
      'Ecke A passt zu Ecke B, läuft dem Ball hinterher und reiht sich bei B ein.',
      'B fängt im Entgegenlaufen, dreht über die Aussenseite (Stock geschützt) und passt zu C usw.',
      'Nach 1–2 Minuten Richtung wechseln: die andere Hand führt.',
      'Steigerung: zweiter und dritter Ball, sobald der Rhythmus stimmt.'
    ],
    coaching: [
      'Vor dem Fangen in Richtung des nächsten Passes öffnen (offene Hüfte).',
      'Stock beim Fangen hoch, beim Drehen nahe am Körper schützen.',
      'Kurze, harte Pässe – keine Lobs.'
    ],
    variations: [
      'Diagonalpässe (A → C) einbauen.',
      'Ball wird gerollt statt gepasst (Ground Ball an jeder Ecke).'
    ],
    video: '',
    search: 'lacrosse box passing drill four corners'
  },
  {
    id: 'wu-keep-away',
    name: 'Ballbesitz-Spiel (Keep Away)',
    positions: ['alle'],
    category: 'warmup',
    duration: 10,
    level: 'alle',
    minPlayers: 4,
    needsGoalie: false,
    equipment: ['Bälle', 'Leibchen', 'Hütchen'],
    summary: 'Zwei Teams halten in einem begrenzten Feld den Ball: spielerisches Aufwärmen für Passen, Freilaufen und Ground Balls.',
    setup: 'Feld von ca. 25 × 25 m mit Hütchen markieren. Zwei Teams mit Leibchen (z. B. 5 gegen 5).',
    steps: [
      'Das Team in Ballbesitz versucht, den Ball durch Pässe zu halten.',
      'Ein Punkt für 5 (bzw. 10) Pässe in Folge ohne Ballverlust.',
      'Mit Ball höchstens 3 Sekunden bzw. 3 Schritte, danach muss gepasst werden.',
      'Bei Ballverlust oder Ball im Aus wechselt der Ballbesitz. Keine Body-Checks, nur leichte Stock-Checks.'
    ],
    coaching: [
      'Nach dem Pass sofort freilaufen (Pass and Move).',
      'Dem Ballträger Anspielstationen im Dreieck anbieten.',
      'Ground Balls: zwei Hände, tief, durch den Ball schaufeln.'
    ],
    variations: [
      'Neutraler Joker, der immer für das ballbesitzende Team spielt.',
      'Nur die schwache Hand ist erlaubt.'
    ],
    video: '',
    search: 'lacrosse keep away drill'
  },
  {
    id: 'wu-sharks',
    name: 'Haie und Fische (Sharks & Minnows)',
    positions: ['alle'],
    category: 'warmup',
    duration: 8,
    level: 'einsteiger',
    minPlayers: 6,
    needsGoalie: false,
    equipment: ['Bälle', 'Hütchen'],
    summary: 'Fangspiel mit Ball im Stock – ideal für den Nachwuchs: Cradeln unter Druck und Ausweichen.',
    setup: 'Feld von ca. 20 × 30 m. Alle „Fische“ mit Ball im Stock an einer Grundlinie, 2–3 „Haie“ ohne Ball in der Mitte.',
    steps: [
      'Auf Signal laufen die Fische cradelnd auf die andere Seite.',
      'Die Haie versuchen, mit kontrollierten Stock-Checks den Ball herauszuschlagen.',
      'Wer den Ball verliert, wird ebenfalls zum Hai.',
      'Wer zuletzt übrig bleibt, gewinnt die Runde.'
    ],
    coaching: [
      'Stock mit dem Körper schützen – Stock weg vom Gegner.',
      'Kopf hoch: Räume erkennen statt in den Stock schauen.',
      'Haie checken nur kontrolliert auf den Stock, nie auf Körper oder Kopf.'
    ],
    variations: [
      'Die Fische dürfen nur mit der schwachen Hand cradeln.',
      'Haie müssen den herausgeschlagenen Ball als Ground Ball aufnehmen.'
    ],
    video: '',
    search: 'lacrosse sharks and minnows'
  },
  {
    id: 'wu-weave',
    name: 'Dreier-Weave (3-Man Weave)',
    positions: ['alle'],
    category: 'warmup',
    duration: 10,
    level: 'alle',
    minPlayers: 3,
    needsGoalie: false,
    equipment: ['Bälle', 'Hütchen'],
    summary: 'Drei Spieler laufen in Flechtform übers Feld und passen sich dabei den Ball zu: Passen und Fangen im vollen Lauf, Orientierung und Timing.',
    setup: 'Drei Reihen nebeneinander an der Grundlinie, ca. 10 m Abstand. Der Ball liegt bei der mittleren Reihe. Laufstrecke: bis zur Mittellinie oder über das ganze Feld.',
    steps: [
      'Der mittlere Spieler passt zum rechten Spieler und läuft danach hinter ihm vorbei nach aussen.',
      'Der Fänger zieht in die Mitte, passt zum linken Spieler und läuft ebenfalls hinter ihm vorbei.',
      'So geht es weiter: Wer passt, läuft hinter dem Fänger durch – es entsteht ein Zopfmuster.',
      'Am Ende der Strecke Abschluss aufs Tor oder auf ein Ziel, dann startet die nächste Dreiergruppe.'
    ],
    coaching: [
      'Den Pass vor den Läufer spielen, nicht auf ihn.',
      'Stock hoch als Ziel, Schultern zum Passgeber öffnen.',
      'Das Tempo erst steigern, wenn die Pässe sitzen.'
    ],
    variations: [
      'Nur mit der schwachen Hand.',
      'Mit Abschluss gegen einen Goalie am Ende der Strecke.'
    ],
    video: '',
    search: 'lacrosse 3 man weave drill'
  },

  /* ============================== STOCKTECHNIK ============================== */
  {
    id: 'st-partner',
    name: 'Partnerpassen (stationär)',
    positions: ['alle'],
    category: 'stick',
    duration: 10,
    level: 'alle',
    minPlayers: 2,
    needsGoalie: false,
    equipment: ['Bälle'],
    summary: 'Grundlagentraining für saubere Pässe und sicheres Fangen mit beiden Händen.',
    setup: 'Paare im Abstand von 10–15 m, ein Ball pro Paar.',
    steps: [
      'Je 20 Pässe rechts, dann 20 Pässe links (Overhand).',
      'Quick Sticks: den Ball ohne Cradle direkt zurückspielen (je 15 pro Hand).',
      'Catch & Switch: rechts fangen, Hand wechseln, links passen – und umgekehrt.',
      'Sidearm-Pässe, je 10 pro Hand.',
      'Zum Schluss den Abstand auf 20 m vergrössern (lange Pässe).'
    ],
    coaching: [
      'Obere Hand im oberen Drittel des Schafts, untere Hand am Schaftende.',
      'Passbewegung „Push-Pull“: obere Hand schiebt, untere Hand zieht.',
      'Nach dem Pass zeigt der Stockkopf aufs Ziel (Follow-Through).',
      'Fangen mit weichen Händen – den Ball „abfedern“.'
    ],
    variations: [
      'Wettkampf: Welches Paar schafft die meisten Pässe ohne Fehler in 60 Sekunden?',
      'Nach jedem gelungenen Pass einen Schritt zurück.'
    ],
    video: '',
    search: 'lacrosse partner passing fundamentals'
  },
  {
    id: 'st-wallball',
    name: 'Wall Ball Routine',
    positions: ['alle'],
    category: 'stick',
    duration: 10,
    level: 'alle',
    minPlayers: 1,
    needsGoalie: false,
    equipment: ['Bälle', 'Wand oder Rebounder'],
    summary: 'Stocktraining an der Wand: sehr viele Wiederholungen in kurzer Zeit, mit beiden Händen.',
    setup: 'Jeder Spieler mit Ball 3–5 m vor einer stabilen Wand (Mauer, Halle, Rebounder).',
    steps: [
      'Je 30 Wiederholungen Overhand rechts und links.',
      'Quick Sticks rechts und links: fangen und sofort zurückwerfen.',
      'Catch & Switch: rechts fangen, links werfen – und umgekehrt.',
      'Einhändig mit der oberen Hand, rechts und links.',
      'Für Fortgeschrittene: Sidearm und Behind-the-Back, je 15 pro Seite.'
    ],
    coaching: [
      'Eine kleine Zielfläche an der Wand anpeilen.',
      'Füsse in Bewegung halten, leicht in den Knien bleiben.',
      'Die schwache Hand doppelt so viel trainieren wie die starke.'
    ],
    variations: [
      'Als Hausaufgabe: 15 Minuten pro Tag.',
      'Mit Timer: Wie viele saubere Wiederholungen schaffst du in 30 Sekunden?'
    ],
    video: '',
    search: 'lacrosse wall ball routine'
  },
  {
    id: 'st-ground-balls',
    name: 'Ground Ball Battles (1 gegen 1)',
    positions: ['alle'],
    category: 'stick',
    duration: 10,
    level: 'alle',
    minPlayers: 4,
    needsGoalie: false,
    equipment: ['Bälle'],
    summary: 'Zweikampf um den Bodenball: Box-out, Aufnehmen und sofortiger Outlet-Pass.',
    setup: 'Zwei Reihen nebeneinander, Coach mit Bällen 10 m davor. Ein Outlet-Spieler steht 10 m seitlich.',
    steps: [
      'Der Coach rollt den Ball nach vorne, die ersten zwei Spieler starten.',
      'Beide kämpfen um den Ball und bringen den Körper zwischen Gegner und Ball (Box-out).',
      'Wer den Ball hat, ruft „Ball!“ und passt sofort zum Outlet, der „Outlet!“ ruft.',
      'Der Verlierer setzt den Ballbesitzer bis zum Pass kurz unter Druck.'
    ],
    coaching: [
      'Tief gehen: Knie beugen, nicht nur den Rücken.',
      'Beide Hände am Stock, die obere Hand tief am Schaft.',
      'Durch den Ball schaufeln (Scoop Through), nicht abstoppen.',
      'Nach dem Aufnehmen sofort Stock hoch und schützen.'
    ],
    variations: [
      '2 gegen 1 am Ball: schnelles Aufnehmen unter Druck.',
      '2 gegen 2: einer schirmt ab („Man“), einer nimmt auf („Ball“).'
    ],
    video: '',
    search: 'lacrosse ground ball 1v1 drill'
  },
  {
    id: 'st-cradle-course',
    name: 'Cradle-Parcours (Ballkontrolle)',
    positions: ['alle'],
    category: 'stick',
    duration: 8,
    level: 'einsteiger',
    minPlayers: 1,
    needsGoalie: false,
    equipment: ['Bälle', 'Hütchen'],
    summary: 'Slalom mit Ball im Stock: beidhändig cradeln, Richtungswechsel und Stockschutz.',
    setup: 'Hütchen-Slalom mit 6–8 Hütchen im Abstand von 2–3 m, 2–3 parallele Bahnen.',
    steps: [
      'Slalom hin mit Cradle in der rechten Hand, zurück mit der linken Hand.',
      'Bei jedem Hütchen ein Handwechsel (Switch) vor dem Körper.',
      'Roll Dodge um jedes zweite Hütchen.',
      'Am Ende des Parcours Pass zum nächsten Spieler der Reihe.'
    ],
    coaching: [
      'Stock nahe am Körper, Stockkopf auf Ohrhöhe.',
      'Cradle aus Handgelenk und Unterarm – kein Armkreisen.',
      'Kopf hoch: Blick nach vorne, nicht in den Stock.'
    ],
    variations: [
      'Als Staffel-Wettkampf zwischen den Bahnen.',
      'Mit einem Verteidiger, der passiv Druck macht.'
    ],
    video: '',
    search: 'lacrosse cradling drill cones'
  },
  {
    id: 'st-triangle',
    name: 'Dreieckspassen mit Quick Sticks',
    positions: ['alle'],
    category: 'stick',
    duration: 8,
    level: 'alle',
    minPlayers: 3,
    needsGoalie: false,
    equipment: ['Bälle'],
    summary: 'Drei Spieler im Dreieck leiten den Ball direkt weiter: schnelle Hände und flüssige Ballzirkulation.',
    setup: 'Gruppen à 3 Spieler im Dreieck mit 8–10 m Abstand, ein Ball pro Gruppe.',
    steps: [
      'Den Ball im Dreieck zirkulieren lassen – jeder Ball wird direkt als Quick Stick weitergespielt.',
      'Nach 1 Minute die Richtung wechseln.',
      'Einen zweiten Ball dazunehmen.',
      'Steigerung: nach dem Pass im Uhrzeigersinn die Position wechseln.'
    ],
    coaching: [
      'Den Stockkopf vor dem Fangen schon Richtung Ziel ausrichten.',
      'Fangen und im Rückschwung weiterspielen – kein Cradle.',
      'Füsse zum nächsten Ziel drehen.'
    ],
    variations: [
      'Mit Verteidiger in der Mitte (3 gegen 1).',
      'Nur mit der schwachen Hand.'
    ],
    video: '',
    search: 'lacrosse quick stick triangle passing'
  },
  {
    id: 'st-long-pass',
    name: 'Lange Pässe (Outlet & Clear)',
    positions: ['alle'],
    category: 'stick',
    duration: 10,
    level: 'alle',
    minPlayers: 6,
    needsGoalie: false,
    equipment: ['Bälle'],
    summary: 'Weite, präzise Pässe über 20–30 m, wie sie beim Clear und im Umschaltspiel gebraucht werden.',
    setup: 'Drei Reihen: A und C stehen sich im Abstand von 25–30 m gegenüber, Reihe B steht in der Mitte seitlich versetzt.',
    steps: [
      'Reihe A passt lang zu Reihe C – der Fänger läuft leicht entgegen.',
      'C passt kurz zur Mittelreihe B, B spielt den Ball wieder lang zu A.',
      'Nach jedem Pass dem Ball folgen und bei der Zielreihe anstellen.',
      'Steigerung: Der Fänger startet in einen Lauf, der Pass muss in den Lauf gespielt werden (Lead Pass).'
    ],
    coaching: [
      'Stock weit zurück, langer Hebel, Gewicht von hinten nach vorne verlagern.',
      'Höhe statt Härte: Der Ball muss fangbar sein.',
      'Fänger: Stock früh hoch als Ziel, den Ball über die Schulter fangen.'
    ],
    variations: [
      'Mit Long Poles (Defense) und Goalie-Stock.',
      'Ein Angreifer stört als Rider den Fänger.'
    ],
    video: '',
    search: 'lacrosse long pass outlet drill'
  },
  {
    id: 'st-scoop-and-go',
    name: 'Scoop & Go (Ground Ball im Lauf)',
    positions: ['alle'],
    category: 'stick',
    duration: 8,
    level: 'alle',
    minPlayers: 4,
    needsGoalie: false,
    equipment: ['Bälle'],
    summary: 'Bodenbälle im vollen Lauf aufnehmen und direkt in einen Pass übergehen – Grundtechnik für alle Positionen.',
    setup: 'Zwei Reihen gegenüber im Abstand von 20 m. Die Bälle liegen bei Reihe A.',
    steps: [
      'Spieler A rollt den Ball Richtung Mitte und läuft hinterher.',
      'Er nimmt den Ball im Lauf auf (Scoop Through), macht 2–3 Schritte mit Cradle und passt zu Reihe B.',
      'Danach stellt er sich hinten bei B an; B wiederholt das Ganze in die Gegenrichtung.',
      'Runden: rechte Hand vorne, linke Hand vorne, Ball rollt vom Spieler weg, Ball rollt auf den Spieler zu.'
    ],
    coaching: [
      'Den Fuss neben den Ball setzen, Stock flach, beide Hände tief.',
      'Durchlaufen – beim Aufnehmen nicht anhalten.',
      'Nach dem Scoop den Stock sofort hoch in die Cradle-Position bringen.'
    ],
    variations: [
      'Ein Verteidiger läuft von hinten nach.',
      'Der Coach rollt den Ball schräg oder springend.'
    ],
    video: '',
    search: 'lacrosse scoop ground balls on the run'
  },
  {
    id: 'st-hot-potato',
    name: 'Hot Potato (Quick Sticks im Kreis)',
    positions: ['alle'],
    category: 'stick',
    duration: 8,
    level: 'alle',
    minPlayers: 4,
    needsGoalie: false,
    equipment: ['Bälle'],
    summary: 'Der Ball darf nie zur Ruhe kommen: im Kreis direkt weiterspielen, ohne zu cradlen. Trainiert weiche Hände und schnelle Pässe.',
    setup: 'Gruppen von 4–6 Spielern im Kreis, ca. 6–8 m Abstand. Ein Ball pro Gruppe.',
    steps: [
      'Der Ball wird direkt aus dem Fangen weitergespielt (Quick Stick), ohne Cradle.',
      'Zuerst in fester Reihenfolge, dann frei mit Ansage des Namens.',
      'Fällt der Ball zu Boden, wird er aufgenommen und es geht weiter. Die Gruppe zählt ihre Pässe ohne Fehler.',
      'Ab der zweiten Runde kommt ein zweiter Ball dazu.'
    ],
    coaching: [
      'Den Stockkopf zum Passgeber drehen, bevor der Ball kommt.',
      'Handgelenke locker, die obere Hand führt.',
      'Der Blick geht schon zum nächsten Mitspieler, während der Ball unterwegs ist.'
    ],
    variations: [
      'Wettkampf: Welche Gruppe schafft zuerst 30 Pässe ohne Fehler?',
      'Nur mit der schwachen Hand.'
    ],
    video: '',
    search: 'lacrosse quick stick drill'
  },
  {
    id: 'st-zigzag',
    name: 'Zickzack-Passen im Lauf',
    positions: ['alle'],
    category: 'stick',
    duration: 10,
    level: 'alle',
    minPlayers: 6,
    needsGoalie: false,
    equipment: ['Bälle', 'Hütchen'],
    summary: 'Zwei Reihen laufen versetzt nebeneinander übers Feld und passen den Ball im Zickzack nach vorne. Passen in der Bewegung über kurze und mittlere Distanz.',
    setup: 'Zwei Reihen mit je 3–5 Spielern, 8–10 m auseinander und versetzt aufgestellt. Ein Ball beim ersten Spieler.',
    steps: [
      'Alle laufen locker in dieselbe Richtung. Der Ball wandert im Zickzack von Reihe zu Reihe nach vorne.',
      'Kommt der Ball beim letzten Spieler an, wird er auf demselben Weg zurückgespielt.',
      'Danach umdrehen und mit der anderen Hand zurück.',
      'Steigerung: höheres Lauftempo und kürzere Ballkontakte.'
    ],
    coaching: [
      'Den Mitspieler vor seinem Körper anspielen, in die Laufrichtung.',
      'Oberkörper zum Passgeber drehen, die Füsse laufen weiter.',
      'Laut rufen, bevor der Pass kommt.'
    ],
    variations: [
      'Wettrennen zweier Gruppen über eine Feldlänge.',
      'Ein Verteidiger läuft mit und versucht, Pässe abzufangen.'
    ],
    video: '',
    search: 'lacrosse zig zag passing drill'
  },
  {
    id: 'st-over-shoulder',
    name: 'Fangen über die Schulter',
    positions: ['alle'],
    category: 'stick',
    duration: 10,
    level: 'alle',
    minPlayers: 2,
    needsGoalie: false,
    equipment: ['Bälle', 'Hütchen'],
    summary: 'Fangen im Lauf weg vom Passgeber – wie beim Cut zum Tor oder beim Fast Break. Der Ball kommt von hinten über die Schulter.',
    setup: 'Der Passgeber steht an einem Hütchen, der Läufer startet 3 m daneben. Laufweg ca. 15 m geradeaus, weg vom Passgeber.',
    steps: [
      'Der Läufer startet auf Signal geradeaus, den Stock auf der Seite des Passgebers hoch.',
      'Nach 5–8 m spielt der Passgeber einen weichen Pass vor den Läufer.',
      'Der Läufer fängt ohne abzubremsen, cradelt kurz und spielt zurück.',
      'Danach die Seite wechseln (andere Hand).'
    ],
    coaching: [
      'Kopf drehen und den Ball beobachten, der Stock bleibt als Ziel stehen.',
      'Weich fangen: Den Stock beim Fangen leicht mit dem Ball zurückgeben.',
      'Nicht abbremsen – der Pass muss in den Lauf kommen.'
    ],
    variations: [
      'Mit Cut zum Tor und Abschluss.',
      'Diagonaler Laufweg, der Pass kommt über die Gegenseite.'
    ],
    video: '',
    search: 'lacrosse over the shoulder catch drill'
  },
  {
    id: 'st-weak-hand',
    name: 'Schwache-Hand-Challenge',
    positions: ['alle'],
    category: 'stick',
    duration: 10,
    level: 'alle',
    minPlayers: 2,
    needsGoalie: false,
    equipment: ['Bälle', 'Hütchen'],
    summary: 'Ein Wettkampf, bei dem nur die schwache Hand zählt: Passen, Fangen, Ground Balls und Schüsse. Wer mit beiden Händen spielt, ist viel schwerer zu verteidigen.',
    setup: 'Paare mit einem Ball, 10 m Abstand. Vier Stationen mit Hütchen markiert.',
    steps: [
      'Station 1: 20 Pässe mit der schwachen Hand, jeder Fehler kostet einen Punkt.',
      'Station 2: Ground Ball aufnehmen und sofort mit der schwachen Hand passen.',
      'Station 3: Cradle-Slalom durch die Hütchen, nur mit der schwachen Hand.',
      'Station 4: Schüsse mit der schwachen Hand auf ein Ziel oder ins Tor.'
    ],
    coaching: [
      'Die obere Hand nah am Stockkopf, die untere Hand führt das Stockende.',
      'Lieber langsam und sauber als schnell und ungenau.',
      'Fortschritte notieren: Wer verbessert sich von Woche zu Woche?'
    ],
    variations: [
      'Als Hausaufgabe mit der Wall-Ball-Routine kombinieren.',
      'Im Abschlussspiel zählt ein Tor mit der schwachen Hand doppelt.'
    ],
    video: '',
    search: 'lacrosse off hand drills'
  },
  {
    id: 'st-gb-2v2',
    name: 'Ground Balls 2 gegen 2',
    positions: ['attack', 'defense'],
    category: 'technik',
    duration: 10,
    level: 'alle',
    minPlayers: 4,
    needsGoalie: false,
    equipment: ['Bälle'],
    summary: 'Zwei gegen zwei um einen losen Ball: Wer ihn erobert, muss den Partner anspielen, bevor es einen Punkt gibt. Trainiert Ground Balls, Box-Out und den ersten Pass unter Druck.',
    setup: 'Zwei Teams mit je 2 Spielern stehen nebeneinander an einer Linie. Der Coach steht 10 m davor mit Bällen.',
    steps: [
      'Der Coach rollt den Ball ins Feld, alle vier gehen auf den Ball.',
      'Wer den Ball erobert, spielt ihn zum Partner. Erst ein gefangener Pass gibt einen Punkt.',
      'Das andere Team versucht sofort, den Ball zurückzuholen.',
      'Nach 20–30 Sekunden oder einem Punkt kommt die nächste Gruppe.'
    ],
    coaching: [
      'Den Gegner mit dem Körper vom Ball wegschieben (Box-Out), dann aufnehmen.',
      'Durch den Ball laufen, nicht davor abbremsen.',
      'Nach dem Aufnehmen: Kopf hoch, „Ball!“ rufen, sicherer Pass.'
    ],
    variations: [
      '3 gegen 3 mit Abschluss auf ein Tor.',
      'Den Ball werfen statt rollen – die Abpraller werden unberechenbarer.'
    ],
    video: '',
    search: 'lacrosse 2v2 ground ball drill'
  },

  /* ============================== ATTACK ============================== */
  {
    id: 'at-dodge-series',
    name: 'Dodge-Serie (Split, Roll, Face)',
    positions: ['attack'],
    category: 'technik',
    duration: 15,
    level: 'alle',
    minPlayers: 1,
    needsGoalie: false,
    equipment: ['Bälle', 'Hütchen', 'Tor'],
    summary: 'Die wichtigsten Dodges an einem Hütchen-Verteidiger üben und jeweils mit einem Torschuss abschliessen.',
    setup: 'Hütchen als „Verteidiger“ ca. 12 m vor dem Tor (Top Center und Flügel). Spieler mit Ball in einer Reihe bei der Mittellinie. Goalie optional.',
    steps: [
      'Split Dodge: mit Tempo aufs Hütchen zu, Ausfallschritt zur einen Seite, Stock vor dem Körper in die andere Hand wechseln, explosiv vorbei.',
      'Roll Dodge: vor dem Hütchen den Fuss aufsetzen, mit dem Rücken zum Hütchen abdrehen (Stock nahe am Körper) und die Hand wechseln.',
      'Face Dodge: den Stock vor dem Gesicht auf die andere Seite führen (gleiche Hand) und am Hütchen vorbeiziehen.',
      'Nach jedem Dodge 2–3 Schritte Richtung Tor und Schuss im Laufen.',
      'Pro Dodge-Art 4–5 Wiederholungen, von beiden Seiten.'
    ],
    coaching: [
      'Den Dodge 1–2 m vor dem Verteidiger einleiten, nicht direkt davor.',
      'Tempowechsel: kontrolliert anlaufen, explosiv aus dem Dodge.',
      'Den Stock beim Dodge mit dem Körper schützen.',
      'Nach dem Dodge sofort „Hände frei“ für Schuss oder Pass.'
    ],
    variations: [
      'Mit aktivem Verteidiger (Long Pole) und Goalie.',
      'Question-Mark-Dodge von hinter dem Tor (X).'
    ],
    video: '',
    search: 'lacrosse split dodge roll dodge face dodge'
  },
  {
    id: 'at-shoot-on-run',
    name: 'Schuss im Laufen (Alley Shooting)',
    positions: ['attack'],
    category: 'technik',
    duration: 12,
    level: 'alle',
    minPlayers: 3,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor'],
    summary: 'Torschüsse aus dem Lauf entlang der Flügel – die häufigste Schuss-Situation im Spiel.',
    setup: 'Zwei Reihen an der Restraining Line, links und rechts auf Höhe der Flügel. Bälle bei beiden Reihen, Goalie im Tor.',
    steps: [
      'Der Spieler sprintet mit Ball die Seite hinunter (Alley), parallel zur Seitenlinie.',
      'Auf ca. 10–12 m vor dem Tor schiesst er im Laufen und verlagert das Gewicht in den Schuss.',
      'Die linke Reihe schiesst mit links, die rechte mit rechts (Stock auf der Aussenseite).',
      'Danach den Rebound holen und bei der anderen Reihe anstellen.'
    ],
    coaching: [
      'Hände weg vom Körper (Hands Back), Ellbogen frei.',
      'Schulter Richtung Tor drehen und über die obere Schulter schiessen.',
      'Zielen, wo der Goalie nicht ist – Ecken oder Off-Stick-Hüfte.',
      'Follow-Through: Der Stockkopf zeigt nach dem Schuss zum Ziel.'
    ],
    variations: [
      'Ein Verteidiger setzt von hinten nach (Schuss unter Druck).',
      'Shot Fake vor dem Schuss, dann in die andere Ecke.'
    ],
    video: '',
    search: 'lacrosse shooting on the run alley'
  },
  {
    id: 'at-feed-from-x',
    name: 'Feed von X & Abschluss am Crease',
    positions: ['attack'],
    category: 'technik',
    duration: 12,
    level: 'alle',
    minPlayers: 3,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor'],
    summary: 'Zuspiel von hinter dem Tor (X) auf Cutter vor dem Tor – Timing zwischen Feeder und Cutter.',
    setup: 'Ein Feeder mit Bällen hinter dem Tor (X), eine Cutter-Reihe auf ca. 12 m (Flügel oder Top). Goalie im Tor.',
    steps: [
      'Der Cutter täuscht mit einem V-Cut vom Tor weg an und schneidet dann Richtung Crease.',
      'Er zeigt den Stockkopf als Ziel zum Feeder und ruft.',
      'Der Feeder passt präzise auf den Stockkopf; der Cutter schliesst mit Quick Stick oder schnellem Schuss ab.',
      'Nach 5 Bällen rotiert der Feeder.'
    ],
    coaching: [
      'Cutter: Augenkontakt mit dem Feeder, Stock früh zeigen.',
      'Feeder: auf den Stock passen, nicht auf den Körper – lieber etwas hoch als zu tief.',
      'Abschluss nahe am Tor: Goalie lesen, Fake vor dem Schuss.'
    ],
    variations: [
      'Mit einem Verteidiger am Cutter (Druck am Crease).',
      'Der Feeder dodged zuerst von X und spielt dann ab.'
    ],
    video: '',
    search: 'lacrosse feeding from X drill'
  },
  {
    id: 'at-inside-finishing',
    name: 'Inside Finishing (Abschluss nahe am Tor)',
    positions: ['attack'],
    category: 'technik',
    duration: 10,
    level: 'fortgeschritten',
    minPlayers: 3,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor'],
    summary: 'Schnelle Abschlüsse aus 3–6 m nach einem Pass: Fakes, Quick Sticks und Platzierung.',
    setup: 'Ein Passgeber auf Höhe Top Center (ca. 12 m), die Shooter-Reihe seitlich am Crease. Goalie im Tor.',
    steps: [
      'Der Shooter erhält den Pass nahe am Crease.',
      'Runde 1: Quick Stick – Schuss direkt aus dem Fangen.',
      'Runde 2: fangen, hoch antäuschen, tief schiessen (oder umgekehrt).',
      'Runde 3: fangen, den Goalie mit einem Fake verschieben und auf die offene Seite abschliessen.'
    ],
    coaching: [
      'Hände weg vom Körper, keine grosse Ausholbewegung.',
      'Den Goalie lesen: dorthin schiessen, wohin er sich nicht bewegt.',
      'Nahe am Tor gilt Platzierung vor Härte.'
    ],
    variations: [
      'Ein Verteidiger checkt den Stock (Abschluss unter Druck).',
      'Vor dem Pass muss der Shooter einen Ground Ball aufnehmen.'
    ],
    video: '',
    search: 'lacrosse inside finishing drill'
  },
  {
    id: 'at-2v1',
    name: '2 gegen 1 (Draw and Dish)',
    positions: ['attack'],
    category: 'technik',
    duration: 12,
    level: 'alle',
    minPlayers: 4,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor'],
    summary: 'Angreifer lernen, den Verteidiger zu binden und im richtigen Moment abzuspielen.',
    setup: 'Zwei Angreifer an den Flügeln (ca. 12 m vor dem Tor), ein Verteidiger in der Mitte, Goalie im Tor. Bälle beim Coach.',
    steps: [
      'Der Coach passt zu einem Angreifer, der sofort Richtung Tor attackiert.',
      'Der Verteidiger muss sich entscheiden: Ballführer stoppen oder Passweg zumachen.',
      'Kommt der Verteidiger zum Ball → Pass zum freien Mitspieler und Abschluss. Bleibt er weg → selbst schiessen.',
      'Danach rotieren: Angreifer → Verteidiger → Reihe.'
    ],
    coaching: [
      'Ballführer: hart aufs Tor ziehen, Stock in Passposition, Kopf hoch.',
      'Mitspieler: Abstand halten (nicht zum Ball laufen) und Stock als Ziel zeigen.',
      'Verteidiger: Stock in den Passweg, Ballführer aus der Mitte drängen.'
    ],
    variations: [
      'Als Steigerung 3 gegen 2.',
      'Zeitlimit: Abschluss innerhalb von 5 Sekunden.'
    ],
    video: '',
    search: 'lacrosse 2v1 drill'
  },
  {
    id: 'at-pick-roll',
    name: 'Pick & Roll (Zweierspiel)',
    positions: ['attack'],
    category: 'technik',
    duration: 12,
    level: 'fortgeschritten',
    minPlayers: 4,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor'],
    summary: 'Zwei Angreifer nutzen einen Block (Pick), um den Ballführer oder den Picker selbst freizuspielen.',
    setup: 'Ballführer auf dem Flügel, Mitspieler (Picker) weiter oben, beide mit einem Verteidiger – zuerst passiv. Goalie optional.',
    steps: [
      'Der Picker stellt einen stabilen Block seitlich am Verteidiger des Ballführers (beide Füsse am Boden, Stock senkrecht).',
      'Der Ballführer wartet, bis der Pick steht, und läuft eng am Picker vorbei (Schulter an Schulter).',
      'Nach dem Pick öffnet der Picker zum Tor („Roll“) oder nach aussen („Pop“) und zeigt den Stock.',
      'Der Ballführer entscheidet: Schuss, Pass zum Picker oder weiterziehen.',
      'Zuerst passiv, dann mit aktiver Verteidigung.'
    ],
    coaching: [
      'Kein Moving Pick: Der Picker steht, bevor der Kontakt kommt.',
      'Ballführer: den Verteidiger vorher in den Pick „setzen“ (Gegenrichtung antäuschen).',
      'Kommunikation: „Pick links!“, „Roll!“.'
    ],
    variations: [
      'Off-Ball-Pick für einen dritten Angreifer.',
      'Die Verteidiger üben Switch oder Fight Through.'
    ],
    video: '',
    search: 'lacrosse pick and roll'
  },
  {
    id: 'at-x-dodge',
    name: 'Dodge von X (hinter dem Tor)',
    positions: ['attack'],
    category: 'technik',
    duration: 12,
    level: 'fortgeschritten',
    minPlayers: 2,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor'],
    summary: 'Angriff von hinter dem Tor: um das Tor herumziehen, Richtungswechsel und Abschluss am Pfosten.',
    setup: 'Angreifer mit Ball hinter dem Tor (X), ein Verteidiger in Position, Goalie im Tor.',
    steps: [
      'Der Angreifer attackiert von X Richtung Pfosten bzw. GLE (Goal Line Extended).',
      'Variante 1: über die Torlinie hinaus und Abschluss von der Seite.',
      'Variante 2: Inside Roll zurück, wenn der Verteidiger überläuft.',
      'Variante 3: Question-Mark-Dodge – Richtung Torlinie, dann im Bogen nach oben ums Tor ziehen.',
      'Ist kein Schuss möglich, Pass zu einem Cutter auf der Gegenseite.'
    ],
    coaching: [
      'Den Verteidiger mit Tempo auf eine Seite zwingen, dann Richtungswechsel.',
      'Stock auf der Aussenseite, weg vom Verteidiger.',
      'Schusswinkel kennen: erst 1–2 m über der GLE schiessen.'
    ],
    variations: [
      'Mit zwei Cuttern vor dem Tor als Pass-Option.',
      'Unter Zeitdruck: 5 Sekunden pro Angriff.'
    ],
    video: '',
    search: 'lacrosse dodging from X behind the goal'
  },
  {
    id: 'at-target-shooting',
    name: 'Zielschiessen (Ecken treffen)',
    positions: ['attack'],
    category: 'technik',
    duration: 10,
    level: 'alle',
    minPlayers: 1,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor', 'Schussziele oder Hütchen'],
    summary: 'Präzisionstraining ohne Goalie: gezielt in die vier Ecken schiessen.',
    setup: 'Tor mit Zielen in den Ecken (Shooting Targets oder Leibchen an den Pfosten). Schützen in einer Reihe auf 8–10 m.',
    steps: [
      'Der Coach ruft kurz vor dem Schuss die Ecke (z. B. „oben rechts“).',
      'Zuerst aus dem Stand (Overhand), dann aus 2–3 Schritten Anlauf.',
      'Für Fortgeschrittene Runden mit Sidearm- und Underhand-Schüssen.',
      'Punkte zählen: Treffer in der gerufenen Ecke = 1 Punkt.'
    ],
    coaching: [
      'Das Ziel fixieren, nicht den Stock anschauen.',
      'Hände weg vom Körper, Schwung aus der Hüfte.',
      'Erst treffen, dann das Tempo erhöhen.'
    ],
    variations: [
      'Nur mit der schwachen Hand.',
      'Wettkampf: Wer trifft zuerst alle vier Ecken?'
    ],
    video: '',
    search: 'lacrosse shooting accuracy drill'
  },
  {
    id: 'at-off-ball',
    name: 'Off-Ball-Bewegung & Cuts',
    positions: ['attack'],
    category: 'technik',
    duration: 10,
    level: 'alle',
    minPlayers: 3,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor'],
    summary: 'Freilaufen ohne Ball: V-Cuts, Backdoor-Cuts und Räume füllen, damit der Ballführer Anspielstationen hat.',
    setup: 'Drei Angreifer: einer mit Ball hinter dem Tor (X), zwei vor dem Tor (Crease und Flügel). Optional passive Verteidiger.',
    steps: [
      'V-Cut: 2–3 Schritte vom Ball weg, dann explosiv zum Ball, Stock als Ziel.',
      'Backdoor-Cut: Macht der Verteidiger den Passweg zu, hinter ihm Richtung Tor schneiden.',
      'Fill: Nach dem Cut füllt ein Mitspieler die frei gewordene Position (Balance halten).',
      'Abschluss jeweils mit Schuss nach Pass.'
    ],
    coaching: [
      'Cutten, wenn der Ballführer den Kopf oben hat und passen kann.',
      '8–10 m Abstand zwischen den Angreifern halten.',
      'Nach dem Cut nicht stehen bleiben – rausgehen oder auffüllen.'
    ],
    variations: [
      'Mit aktiven Verteidigern (3 gegen 3).',
      'Tore nach einem Backdoor-Cut zählen doppelt.'
    ],
    video: '',
    search: 'lacrosse off ball movement cutting'
  },
  {
    id: 'at-catch-shoot',
    name: 'Catch & Shoot (schnelle Schussabgabe)',
    positions: ['attack'],
    category: 'technik',
    duration: 10,
    level: 'alle',
    minPlayers: 3,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor'],
    summary: 'Fangen und Schiessen in einer Bewegung von oben (Topside) – gegen einen verschiebenden Goalie.',
    setup: 'Zwei Passgeber hinter dem Tor (links und rechts auf Höhe GLE), Shooter-Reihe auf 10–12 m Top Center. Goalie im Tor.',
    steps: [
      'Ein Passgeber spielt von hinten zum Shooter, der sich aus der Reihe löst.',
      'Der Shooter fängt mit dem Stock bereits in Schussposition (hoch, hinten) und schiesst ohne Cradle.',
      'Abwechselnd von links und rechts füttern, damit der Goalie verschieben muss.'
    ],
    coaching: [
      'Vor dem Fangen die Füsse sortieren – Schulter zum Tor.',
      '„Catch high, shoot high“: den Ball nach dem Fangen nicht nach unten ziehen.',
      'Goalie: mit dem Pass verschieben (Pipe to Pipe).'
    ],
    variations: [
      'Mit Shot Fake vor dem Schuss.',
      'Der Shooter läuft während des Passes quer (Shooting on the Move).'
    ],
    video: '',
    search: 'lacrosse catch and shoot drill'
  },
  {
    id: 'at-question-mark',
    name: 'Fragezeichen-Dodge von X',
    positions: ['attack'],
    category: 'technik',
    duration: 10,
    level: 'fortgeschritten',
    minPlayers: 2,
    needsGoalie: true,
    equipment: ['Bälle', 'Tor', 'Hütchen'],
    summary: 'Der Angreifer startet hinter dem Tor, läuft um ein Hütchen auf Höhe der Torlinie und zieht dann nach oben zum Tor. Der Laufweg sieht aus wie ein Fragezeichen.',
    setup: 'Reihe hinter dem Tor (X). Ein Hütchen etwa 5 m seitlich vom Tor auf Höhe der Torlinie. Goalie im Tor.',
    steps: [
      'Der Angreifer cradelt von X Richtung Hütchen, als wolle er hinter dem Tor bleiben.',
      'Am Hütchen dreht er hart nach oben und zieht über die verlängerte Torlinie Richtung Tor.',
      'Schuss aus kurzer Distanz oder Pass zu einem Mitspieler an der Crease.',
      'Danach von der anderen Torseite mit der anderen Hand.'
    ],
    coaching: [
      'Den Stock auf der Aussenseite schützen, weg vom Verteidiger.',
      'Der erste Schritt nach oben entscheidet: explosiv und mit der Schulter voraus.',
      'Erst schiessen, wenn man oberhalb der Torlinie ist – sonst ist der Winkel zu spitz.'
    ],
    variations: [
      'Zuerst mit einem passiven, dann mit einem aktiven Verteidiger.',
      'Mit Crease-Slide: Der Angreifer entscheidet, ob er schiesst oder abspielt.'
    ],
    video: '',
    search: 'lacrosse question mark dodge'
  },
  {
    id: 'at-gauntlet',
    name: 'Gauntlet (Ball schützen in der Gasse)',
    positions: ['alle'],
    category: 'technik',
    duration: 8,
    level: 'alle',
    minPlayers: 6,
    needsGoalie: false,
    equipment: ['Bälle', 'Hütchen'],
    summary: 'Ein Spieler cradelt durch eine Gasse von Mitspielern, die kontrollierte Stockchecks setzen. So lernt man, den Ball unter Druck zu schützen.',
    setup: 'Zwei Reihen mit je 3–4 Spielern bilden eine Gasse, ca. 3 m breit und 15 m lang. Die Spieler stehen versetzt.',
    steps: [
      'Ein Spieler läuft mit Ball durch die Gasse.',
      'Die Spieler in der Gasse setzen leichte Checks auf Stock und Handschuhe (Poke, Slap) – nie auf Kopf oder Körper.',
      'Am Ende der Gasse: Pass zum nächsten Läufer oder Abschluss aufs Tor.',
      'Nach jeder Runde tauscht der Läufer mit einem Spieler aus der Gasse.'
    ],
    coaching: [
      'Stock nah am Körper, der Ellbogen schützt den Stockkopf.',
      'Die Schulter zwischen Gegner und Stock bringen.',
      'Kopf hoch – das Ziel am Ende der Gasse sehen.'
    ],
    variations: [
      'Mit einem Ground Ball zu Beginn der Gasse.',
      'Die Gasse enger machen oder etwas mehr Druck erlauben.'
    ],
    video: '',
    search: 'lacrosse gauntlet drill'
  },
  {
    id: 'at-1v1-gle',
    name: '1 gegen 1 vom Wing (Torlinie)',
    positions: ['attack', 'defense'],
    category: 'technik',
    duration: 12,
    level: 'alle',
    minPlayers: 3,
    needsGoalie: true,
    equipment: ['Bälle', 'Tor', 'Hütchen'],
    summary: 'Angreifer und Verteidiger spielen 1 gegen 1 von der Seite auf Höhe der Torlinie. Der Angreifer will nach oben vors Tor, der Verteidiger drängt ihn nach hinten weg.',
    setup: 'Je eine Reihe Angreifer und Verteidiger seitlich vom Tor, ca. 12 m entfernt auf Höhe der Torlinie. Der Coach steht mit Bällen hinter dem Tor.',
    steps: [
      'Der Coach passt zum Angreifer, der Verteidiger startet von der Torseite auf ihn zu.',
      'Der Angreifer hat 10 Sekunden für einen Schuss.',
      'Der Verteidiger zwingt ihn unter die Torlinie und hält ihn vom Tor weg.',
      'Nach Schuss oder Ballgewinn tauschen die Rollen.'
    ],
    coaching: [
      'Angreifer: Tempo- und Richtungswechsel, nach oben vors Tor ziehen.',
      'Verteidiger: oberer Fuss vorne, die Hüfte zwischen Angreifer und Tor.',
      'Der Goalie ruft die Position des Balls.'
    ],
    variations: [
      'Mit einem Crease-Angreifer: 2 gegen 1 mit Slide.',
      'Start von der anderen Seite (andere Hand).'
    ],
    video: '',
    search: 'lacrosse 1v1 from goal line extended'
  },
  {
    id: 'at-shoot-pressure',
    name: 'Schuss unter Druck',
    positions: ['attack'],
    category: 'technik',
    duration: 10,
    level: 'fortgeschritten',
    minPlayers: 3,
    needsGoalie: true,
    equipment: ['Bälle', 'Tor'],
    summary: 'Ein Verteidiger läuft hinterher und setzt leichte Checks, während der Angreifer zum Abschluss kommt. So wird der Schuss auch mit Gegnerkontakt sicher.',
    setup: 'Der Angreifer startet ca. 15 m vor dem Tor, ein Verteidiger 2 m hinter ihm. Goalie im Tor.',
    steps: [
      'Der Angreifer bekommt den Ball und dodged Richtung Tor.',
      'Der Verteidiger verfolgt ihn und setzt kontrollierte Checks auf den Stock.',
      'Der Angreifer schiesst, sobald er frei ist – möglichst aus 8–10 m.',
      'Danach Rollentausch, abwechselnd von links und rechts.'
    ],
    coaching: [
      'Den Stock beim Laufen hinter dem Körper schützen, erst zum Schuss hochnehmen.',
      'Kurze, schnelle Ausholbewegung statt grossem Schwung.',
      'Das Ziel vor dem Schuss wählen: hohe oder tiefe Ecke.'
    ],
    variations: [
      'Der Verteidiger startet seitlich und versucht, den Weg abzuschneiden.',
      'Abschluss je nach Situation über- oder unterhand.'
    ],
    video: '',
    search: 'lacrosse shooting under pressure drill'
  },
  {
    id: 'at-bounce-shot',
    name: 'Aufsetzer schiessen (Bounce Shots)',
    positions: ['attack'],
    category: 'technik',
    duration: 10,
    level: 'alle',
    minPlayers: 2,
    needsGoalie: true,
    equipment: ['Bälle', 'Tor', 'Hütchen'],
    summary: 'Der Ball springt kurz vor dem Goalie auf und ist dadurch schwer zu halten. Trainiert den gezielten Aufsetzer aus verschiedenen Positionen.',
    setup: 'Zwei Reihen oben links und rechts, ca. 12 m vor dem Tor. Hütchen markieren den Aufsetzpunkt etwa 1–2 m vor dem Tor.',
    steps: [
      'Pass zum Schützen, der den Ball in der Bewegung fängt.',
      'Schuss nach unten, sodass der Ball beim Hütchen aufspringt.',
      'Zuerst ins lange Eck, dann ins kurze Eck.',
      'Danach im Wechsel: tief antäuschen und hoch schiessen.'
    ],
    coaching: [
      'Oberkörper über den Ball, den Stock beim Abschluss nach unten durchziehen.',
      'Nah am Tor aufsetzen – zu früh aufgesetzt wird der Ball langsam.',
      'Hoch und tief abwechseln macht den Goalie unsicher.'
    ],
    variations: [
      'Auf nassem Rasen: Der Ball springt flacher und schneller.',
      'Punktespiel: Ein Aufsetzer ins Eck gibt 2 Punkte.'
    ],
    video: '',
    search: 'lacrosse bounce shot'
  },
  {
    id: 'at-fakes',
    name: 'Täuschen und Schiessen (Fakes)',
    positions: ['attack'],
    category: 'technik',
    duration: 10,
    level: 'alle',
    minPlayers: 2,
    needsGoalie: true,
    equipment: ['Bälle', 'Tor'],
    summary: 'Mit einer Schusstäuschung den Goalie bewegen und dann in die freie Ecke schiessen. Die wichtigsten Fakes für den Abschluss nah am Tor.',
    setup: 'Reihe ca. 8 m vor dem Tor, leicht seitlich. Ein Passgeber hinter dem Tor, Goalie im Tor.',
    steps: [
      'Der Passgeber spielt zum Angreifer, der Richtung Tor schneidet.',
      'Fake 1: hoch antäuschen, tief schiessen.',
      'Fake 2: auf der Stockseite antäuschen, auf die andere Seite wechseln und abschliessen.',
      'Fake 3 für Fortgeschrittene: Schuss antäuschen und um den Goalie herum spielen.'
    ],
    coaching: [
      'Der Fake muss echt aussehen: Kopf, Schultern und Stock gehen mit.',
      'Nach dem Fake schnell abschliessen, sonst ist der Goalie wieder da.',
      'Ein guter Fake reicht – zu viele Fakes kosten Zeit.'
    ],
    variations: [
      'Mit einem Verteidiger, der hinterherläuft.',
      'Punktespiel gegen den Goalie.'
    ],
    video: '',
    search: 'lacrosse inside finishing fakes'
  },

  /* ============================== DEFENSE ============================== */
  {
    id: 'df-approach',
    name: 'Approach & Breakdown',
    positions: ['defense'],
    category: 'technik',
    duration: 10,
    level: 'alle',
    minPlayers: 2,
    needsGoalie: false,
    equipment: ['Bälle', 'Hütchen'],
    summary: 'Korrektes Herauslaufen auf den Ballträger: Sprint, Abbremsen mit kurzen Schritten, stabile Grundstellung.',
    setup: 'Verteidiger-Reihe am Crease, ein Angreifer mit Ball auf 12–15 m (Top oder Flügel).',
    steps: [
      'Der Coach passt zum Angreifer – der Verteidiger sprintet heraus (Approach).',
      'Auf 3–4 m Abstand: Breakdown mit kurzen, schnellen Schritten, tief in die Knie, Gewicht auf den Fussballen.',
      'Grundstellung: Stock vor dem Körper auf Brusthöhe des Angreifers, Hüfte zwischen Angreifer und Tor.',
      'Der Angreifer macht zuerst einen, dann zwei Richtungswechsel – der Verteidiger bleibt vor ihm.'
    ],
    coaching: [
      '„Sprint – Chop – Sit“: sprinten, abbremsen, tief stehen.',
      'Nicht über das Ziel hinauslaufen – lieber kontrolliert ankommen.',
      'Den Angreifer auf seine schwache Hand bzw. nach aussen lenken, nie in die Mitte.'
    ],
    variations: [
      'Nach dem Breakdown darf der Angreifer live dodgen (1 gegen 1).',
      'Mit Check-Aufgabe: Poke Check beim ersten Kontakt.'
    ],
    video: '',
    search: 'lacrosse defense approach breakdown'
  },
  {
    id: 'df-mirror',
    name: 'Footwork ohne Stock (Spiegeln)',
    positions: ['defense'],
    category: 'technik',
    duration: 8,
    level: 'alle',
    minPlayers: 2,
    needsGoalie: false,
    equipment: ['Hütchen'],
    summary: 'Grundlage der Fussarbeit: Der Verteidiger spiegelt den Angreifer mit den Händen hinter dem Rücken – Körperposition statt Stock.',
    setup: 'Korridor von ca. 5 × 15 m mit Hütchen. Paare aus Angreifer (ohne Ball) und Verteidiger.',
    steps: [
      'Der Angreifer läuft mit Richtungswechseln durch den Korridor Richtung Grundlinie.',
      'Der Verteidiger hält die Hände hinter dem Rücken (oder den Stock quer hinter dem Rücken) und bleibt vor dem Angreifer.',
      'Bei Richtungswechsel: Drop Step – Hüfte öffnen, hinteren Fuss zurücksetzen und seitlich mitgleiten.',
      'Nach 3 Durchgängen Rollen tauschen.'
    ],
    coaching: [
      'Die Hüfte bleibt zwischen Angreifer und Tor.',
      'Beim Shuffle die Füsse nicht kreuzen – erst beim Sprint umdrehen.',
      'Tiefer Schwerpunkt, Brust aufrecht.'
    ],
    variations: [
      'Mit Stock: zuerst nur Stockposition, dann Poke Checks erlaubt.',
      'Der Angreifer cradelt einen Ball (realistischer).'
    ],
    video: '',
    search: 'lacrosse defensive footwork drop step'
  },
  {
    id: 'df-checks',
    name: 'Check-Technik (Poke, Slap, Lift)',
    positions: ['defense'],
    category: 'technik',
    duration: 10,
    level: 'alle',
    minPlayers: 2,
    needsGoalie: false,
    equipment: ['Bälle'],
    summary: 'Sichere, kontrollierte Stock-Checks lernen, ohne die Grundposition aufzugeben.',
    setup: 'Paare: Der Angreifer cradelt den Ball im Stand bzw. im Gehen, der Verteidiger steht in Grundstellung.',
    steps: [
      'Poke Check: den Stock mit der unteren Hand wie einen Billard-Queue nach vorne schieben, auf Handschuhe bzw. Schaft zielen und sofort zurückziehen.',
      'Slap Check: kurzer, kontrollierter Schlag von oben auf Handschuhe bzw. Schaft – nicht ausholen.',
      'Lift Check: beim Pass- oder Schussversuch den Ellbogen bzw. die untere Hand des Angreifers von unten anheben.',
      'Je 10 Wiederholungen pro Check, dann Rollen tauschen.'
    ],
    coaching: [
      'Checks sind ein Bonus: Füsse und Körperposition haben Vorrang.',
      'Nach jedem Check sofort zurück in die Grundstellung.',
      'Nie auf Kopf oder Hals checken – Sicherheit und Regeln beachten.'
    ],
    variations: [
      'Der Angreifer bewegt sich langsam, der Verteidiger checkt in der Bewegung.',
      'Wrap Check für Fortgeschrittene (nur unter Aufsicht).'
    ],
    video: '',
    search: 'lacrosse poke check slap check technique'
  },
  {
    id: 'df-1v1-top',
    name: '1 gegen 1 von oben (Topside)',
    positions: ['defense'],
    category: 'technik',
    duration: 12,
    level: 'alle',
    minPlayers: 3,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor'],
    summary: 'Live-Duell: Der Verteidiger verteidigt einen Dodge von oben und drängt den Angreifer nach aussen.',
    setup: 'Angreifer mit Ball auf ca. 15 m (Top oder Flügel), Verteidiger auf ca. 5 m. Goalie im Tor.',
    steps: [
      'Auf Pfiff dodged der Angreifer Richtung Tor.',
      'Der Verteidiger drängt ihn nach aussen auf einen schlechten Schusswinkel (Richtung Flügel bzw. Grundlinie).',
      'Ziel des Verteidigers: kein Weg in die Mitte, kein Schuss aus der Mitte.',
      'Ende mit Schuss, Ballgewinn oder nach 8 Sekunden – dann Rollen tauschen.'
    ],
    coaching: [
      'Topside: leicht oberhalb des Angreifers stehen, sodass er nur nach unten kann.',
      'Mit der Hüfte führen, der Stock zeigt auf die Hände des Angreifers.',
      'Kontrollierter Körperkontakt – drücken statt schlagen.'
    ],
    variations: [
      '1 gegen 1 von hinter dem Tor (X).',
      'Mit Slide-Verteidiger am Crease (1 gegen 1 plus Hilfe).'
    ],
    video: '',
    search: 'lacrosse 1v1 defense topside'
  },
  {
    id: 'df-slide',
    name: 'Slide & Recover (Slide-Package)',
    positions: ['defense'],
    category: 'technik',
    duration: 15,
    level: 'fortgeschritten',
    minPlayers: 7,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor'],
    summary: 'Abgestimmtes Aushelfen: Ein Verteidiger hilft beim Dodge aus (Slide), die anderen rotieren nach („Hot“ und „Two“).',
    setup: '3 gegen 3 oder 4 gegen 4 in einer Spielfeldhälfte, Goalie im Tor. Die Angreifer stehen fix, der Coach bestimmt den Dodger.',
    steps: [
      'Ein Angreifer dodged seinen Verteidiger – zuerst mit halber Geschwindigkeit.',
      'Der vorher bestimmte „Hot“-Verteidiger (meist am Crease) slidet zum Ballführer.',
      'Der „Two“-Verteidiger übernimmt den Angreifer des Hot-Verteidigers bzw. sichert den Crease.',
      'Der überspielte Verteidiger läuft zurück und übernimmt den frei gewordenen Angreifer (Recover).',
      'Die Angreifer spielen den Ball schnell weiter – die Verteidiger kommunizieren laut.'
    ],
    coaching: [
      'Kommunikation: „Ich bin Hot!“, „Ich bin Two!“, „Slide!“.',
      'Früh sliden – nicht erst, wenn der Angreifer schon frei ist.',
      'Rotation zum Tor hin: innen vor aussen.'
    ],
    variations: [
      '6 gegen 6 mit festgelegtem Slide-System (Adjacent oder Crease Slide).',
      'Nach dem Slide müssen die Angreifer innerhalb von 3 Pässen schiessen.'
    ],
    video: '',
    search: 'lacrosse defense slide drill'
  },
  {
    id: 'df-box-out',
    name: 'Ground Ball Box-Out (Man & Ball)',
    positions: ['defense'],
    category: 'technik',
    duration: 8,
    level: 'alle',
    minPlayers: 3,
    needsGoalie: false,
    equipment: ['Bälle'],
    summary: 'Verteidiger sichern Bodenbälle, indem einer den Gegner abschirmt und der andere den Ball aufnimmt.',
    setup: 'Der Coach rollt die Bälle, zwei Verteidiger gegen einen Angreifer.',
    steps: [
      'Der Coach rollt den Ball, ein Angreifer und zwei Verteidiger starten.',
      'Der erste Verteidiger schirmt den Angreifer mit dem Körper ab („Man!“), der zweite nimmt den Ball auf („Ball!“).',
      'Nach dem Aufnehmen sofort Outlet-Pass zum Coach oder Goalie.'
    ],
    coaching: [
      'Klar kommunizieren, wer Man und wer Ball nimmt.',
      'Mit Hüfte und Rücken abschirmen – kein Halten, kein Stossen von hinten.',
      'Den Ball erst sichern, dann spielen.'
    ],
    variations: [
      '2 gegen 2 um den Ground Ball.',
      'Nach dem Ballgewinn sofort ein langer Clear-Pass.'
    ],
    video: '',
    search: 'lacrosse ground ball man ball box out'
  },
  {
    id: 'df-recovery',
    name: 'Recovery-Lauf (Hip to Hip)',
    positions: ['defense'],
    category: 'technik',
    duration: 8,
    level: 'alle',
    minPlayers: 2,
    needsGoalie: false,
    equipment: ['Bälle', 'Hütchen', 'Tor'],
    summary: 'Überspielte Verteidiger holen den Angreifer auf dem richtigen Laufweg wieder ein.',
    setup: 'Angreifer mit Ball auf der Mittellinie, Verteidiger 3 m hinter ihm. Tor mit oder ohne Goalie.',
    steps: [
      'Auf Signal läuft der Angreifer cradelnd aufs Tor zu.',
      'Der Verteidiger sprintet auf der Innenbahn (zwischen Angreifer und Tor) hinterher.',
      'Sobald er auf gleicher Höhe ist (Hüfte an Hüfte): Lift Check oder Check von oben auf die Handschuhe und den Angreifer nach aussen drücken.',
      'Kommt der Verteidiger zu spät, schliesst der Angreifer mit einem Schuss ab.'
    ],
    coaching: [
      'Laufweg Richtung Tor wählen, nicht direkt zum Angreifer.',
      'Nie von hinten in den Rücken checken – das ist ein Foul.',
      'Erst Hüftkontakt herstellen, dann den Stock einsetzen.'
    ],
    variations: [
      'Mit einem zweiten Angreifer: Der Verteidiger muss sich entscheiden.',
      'Start aus der Liegestützposition.'
    ],
    video: '',
    search: 'lacrosse defensive recovery drill'
  },
  {
    id: 'df-crease',
    name: 'Crease-Verteidigung',
    positions: ['defense'],
    category: 'technik',
    duration: 10,
    level: 'fortgeschritten',
    minPlayers: 5,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor'],
    summary: 'Den Angreifer am Crease verteidigen: Ball sehen, Gegner spüren, Stock in den Passweg.',
    setup: 'Crease-Angreifer und Verteidiger vor dem Tor. Zwei Feeder: einer hinter dem Tor (X), einer oben (Top). Goalie im Tor.',
    steps: [
      'Die Feeder passen sich den Ball zu (X ↔ Top).',
      'Der Crease-Angreifer versucht, sich durch Bewegung für einen Pass freizumachen.',
      'Der Verteidiger hält Kontakt (Hand oder Stock am Gegner) und dreht den Kopf mit dem Ball.',
      'Beim Pass auf den Crease: Check auf die Hände (Lift oder Slap) im Moment des Fangens.'
    ],
    coaching: [
      'Position zwischen Ball und Angreifer, leicht ballseitig.',
      'Dem Ball nie komplett den Rücken zudrehen.',
      'Der Goalie ruft die Ballposition („Ball X!“, „Ball Top!“).'
    ],
    variations: [
      'Zwei Crease-Angreifer gegen zwei Verteidiger.',
      'Die Feeder dürfen auch selbst schiessen.'
    ],
    video: '',
    search: 'lacrosse crease defense drill'
  },
  {
    id: 'df-communication',
    name: 'Defensive Kommunikation (Talk Drill)',
    positions: ['defense', 'goalie'],
    category: 'technik',
    duration: 10,
    level: 'alle',
    minPlayers: 9,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor'],
    summary: 'Verteidiger und Goalie lernen die wichtigsten Kommandos und rufen sie konsequent: laut, kurz, klar.',
    setup: '4 Verteidiger und Goalie in Position, 4–5 Angreifer passen um die Zone herum (zunächst ohne Dodges).',
    steps: [
      'Die Angreifer passen langsam rund um die Zone.',
      'Der Verteidiger am Ball ruft „Ball!“, die Nachbarn rufen „Hilfe links!“ bzw. „Hilfe rechts!“, der Crease-Verteidiger ruft „Hot!“.',
      'Der Goalie ruft die Ballposition, z. B. „Ball Top links!“ oder „Ball X!“.',
      'Der Coach unterbricht, sobald jemand nicht kommuniziert, und lässt die Situation wiederholen.'
    ],
    coaching: [
      'Jeder hat einen Job und ruft ihn: Ball, Hilfe, Hot, Two.',
      'Kommunikation verkürzt die Reaktionszeit – lieber zu viel als zu wenig.',
      'Augen zum Ball, Ohren zu den Mitspielern.'
    ],
    variations: [
      'Steigerung: Die Angreifer dürfen dodgen → Slides mit Kommunikation.',
      'Wer einen Ruf vergisst, macht 5 Liegestützen.'
    ],
    video: '',
    search: 'lacrosse defensive communication drill'
  },
  {
    id: 'df-zigzag',
    name: 'Zickzack 1 gegen 1 (Fussarbeit)',
    positions: ['defense'],
    category: 'technik',
    duration: 10,
    level: 'einsteiger',
    minPlayers: 2,
    needsGoalie: false,
    equipment: ['Hütchen', 'Bälle'],
    summary: 'Der Angreifer cradelt im Zickzack übers Feld, der Verteidiger begleitet ihn rückwärts und seitwärts. Der Klassiker für saubere Fussarbeit in der Verteidigung.',
    setup: 'Ein Korridor von ca. 10 m Breite und 30 m Länge, mit Hütchen markiert. Paare aus einem Angreifer und einem Verteidiger.',
    steps: [
      'Der Angreifer läuft in halbem Tempo im Zickzack von einer Seite des Korridors zur anderen.',
      'Der Verteidiger bleibt vor ihm und öffnet bei jedem Richtungswechsel die Hüfte (Drop Step).',
      'Runde 1 ohne Stock (Hände auf dem Rücken), Runde 2 mit Stock und Poke-Checks auf die Handschuhe.',
      'Am Ende des Korridors tauschen die Rollen.'
    ],
    coaching: [
      'Tiefer Schwerpunkt, die Füsse nie überkreuzen.',
      'Die Hüfte zeigt in die Richtung, in die der Angreifer läuft.',
      'Abstand eine Stocklänge, der Stock zeigt auf die Hände des Gegners.'
    ],
    variations: [
      'Volles Tempo: Der Angreifer versucht, am Verteidiger vorbeizukommen.',
      'Am Ende des Korridors ein 1 gegen 1 aufs Tor.'
    ],
    video: '',
    search: 'lacrosse zig zag defense drill'
  },
  {
    id: 'df-double',
    name: 'Doppeln (Double Team)',
    positions: ['defense'],
    category: 'technik',
    duration: 12,
    level: 'fortgeschritten',
    minPlayers: 6,
    needsGoalie: false,
    equipment: ['Bälle', 'Hütchen'],
    summary: 'Zwei Verteidiger stellen den Ballträger in der Ecke oder an der Seitenlinie. Trainiert Timing und Winkel beim Doppeln und die Rotation dahinter.',
    setup: 'Ein Angreifer mit Ball hinter dem Tor oder an der Seitenlinie, zwei weitere Angreifer anspielbar. Drei Verteidiger.',
    steps: [
      'Der Verteidiger am Ball drängt den Angreifer Richtung Ecke oder Seitenlinie.',
      'Auf „Double!“ kommt der zweite Verteidiger aus dem toten Winkel des Ballträgers dazu.',
      'Beide schliessen den Ballträger mit hohen Stöcken ein und versuchen, den Ball herauszuchecken.',
      'Der dritte Verteidiger steht zwischen den beiden freien Angreifern und versucht, den Pass abzufangen.'
    ],
    coaching: [
      'Doppeln, wenn der Ballträger zur Linie läuft oder den Kopf unten hat.',
      'Stöcke hoch in die Passwege, nicht wild schlagen.',
      'Wer doppelt, ruft es laut. Die anderen rotieren sofort.'
    ],
    variations: [
      'Zeitlimit: Der Angreifer hat 5 Sekunden, um sich zu befreien.',
      'Im 6 gegen 6 nur auf Signal des Coaches doppeln.'
    ],
    video: '',
    search: 'lacrosse double team drill'
  },
  {
    id: 'df-picks',
    name: 'Picks verteidigen (Switch)',
    positions: ['defense'],
    category: 'technik',
    duration: 12,
    level: 'fortgeschritten',
    minPlayers: 4,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor'],
    summary: 'Zwei Angreifer spielen Pick & Roll gegen zwei Verteidiger. Die Verteidiger lernen, Blocks anzusagen und zu entscheiden: Gegenspieler tauschen (Switch) oder über den Block gehen.',
    setup: 'Zwei Angreifer ca. 15 m vor dem Tor, zwei Verteidiger. Ein Goalie im Tor, wenn möglich.',
    steps: [
      'Der Angreifer ohne Ball stellt dem Verteidiger des Ballträgers einen Block.',
      'Der Verteidiger des Blockstellers ruft laut: „Pick links!“ oder „Pick rechts!“.',
      'Variante A (Switch): Die Verteidiger tauschen die Gegenspieler. Variante B: Der Verteidiger des Ballträgers geht über den Block, der Kollege hilft kurz aus.',
      'Die Angreifer spielen bis zum Schuss oder Ballverlust, dann tauschen die Rollen.'
    ],
    coaching: [
      'Wer den Block sieht, sagt ihn an – früh und laut.',
      'Beim Switch Körper an Körper übergeben, niemand darf frei werden.',
      'Nicht hinter den Block geraten: Stock und Körper vor den Blocksteller bringen.'
    ],
    variations: [
      'Mit Picks hinter dem Tor.',
      '3 gegen 3 mit Pick und Pass zum dritten Angreifer.'
    ],
    video: '',
    search: 'lacrosse defending picks drill'
  },
  {
    id: 'df-lanes',
    name: 'Passwege zustellen (Abfangen)',
    positions: ['defense'],
    category: 'technik',
    duration: 10,
    level: 'alle',
    minPlayers: 4,
    needsGoalie: false,
    equipment: ['Bälle', 'Hütchen'],
    summary: 'Drei Angreifer passen sich den Ball zu, ein bis zwei Verteidiger versuchen mit dem Stock die Passwege zu schliessen und Pässe abzufangen.',
    setup: 'Ein Quadrat von ca. 12 x 12 m. Drei Angreifer an den Ecken, ein Verteidiger in der Mitte.',
    steps: [
      'Die Angreifer passen sich den Ball zu, Cradeln ist auf 2 Sekunden begrenzt.',
      'Der Verteidiger bewegt sich zwischen Ball und wahrscheinlichem Passziel, Stock hoch.',
      'Fängt oder lenkt der Verteidiger einen Pass ab, tauscht er mit dem Passgeber.',
      'Steigerung: zwei Verteidiger gegen vier Angreifer.'
    ],
    coaching: [
      'Stock hoch und breit – der Stock ist die längste Waffe des Verteidigers.',
      'Die Augen des Passgebers lesen.',
      'Kurze, schnelle Schritte statt Sprünge.'
    ],
    variations: [
      'Nur Quick Sticks erlaubt – das trainiert gleichzeitig die Angreifer.',
      'Langstock und Kurzstock im Vergleich: Wer fängt mehr Pässe ab?'
    ],
    video: '',
    search: 'lacrosse defense interception drill'
  },
  {
    id: 'df-clear-4v3',
    name: 'Clear 4 gegen 3 (mit Goalie)',
    positions: ['defense', 'goalie'],
    category: 'team',
    duration: 12,
    level: 'alle',
    minPlayers: 7,
    needsGoalie: true,
    equipment: ['Bälle', 'Tor', 'Hütchen'],
    summary: 'Der Goalie und drei Verteidiger bringen den Ball gegen drei Rider über eine Linie. Mit einem Spieler mehr gilt: Ball bewegen, bis jemand frei ist.',
    setup: 'Eine Spielhälfte. Goalie im Tor, drei Verteidiger, drei Angreifer als Rider. Ziellinie: Mittellinie oder eine Hütchenlinie.',
    steps: [
      'Der Coach schiesst aufs Tor oder rollt den Ball zum Goalie. Auf „Break!“ laufen die Verteidiger breit auseinander.',
      'Die Rider versuchen, die Passwege zuzustellen und den Ball zurückzuholen.',
      'Wer frei ist, ruft und bekommt den Ball.',
      'Punkt für die Verteidigung, wenn der Ball über die Ziellinie kommt. Punkt für die Rider bei Ballgewinn.'
    ],
    coaching: [
      'Breit stehen und die Seitenlinien nutzen.',
      'Der Goalie ist der vierte Spieler: zurückspielen ist erlaubt und oft klug.',
      'Kein Querpass vor dem eigenen Tor.'
    ],
    variations: [
      '5 gegen 4 mit je einem Mittelfeldspieler mehr.',
      'Mit Zeitlimit wie im Spiel.'
    ],
    video: '',
    search: 'lacrosse 4v3 clearing drill'
  },

  /* ============================== GOALIE ============================== */
  {
    id: 'gk-warmup',
    name: 'Goalie-Warm-up (Schussserie)',
    positions: ['goalie'],
    category: 'technik',
    duration: 10,
    level: 'alle',
    minPlayers: 2,
    needsGoalie: true,
    equipment: ['Bälle', 'Tor'],
    summary: 'Strukturiertes Einschiessen: feste Reihenfolge der Schussziele, damit der Goalie Rhythmus und Vertrauen findet.',
    setup: 'Ein Schütze (Coach oder Spieler) mit vielen Bällen auf 8–10 m. Goalie im Tor.',
    steps: [
      'Der Schütze schiesst kontrolliert (ca. 70 % Tempo) in fester Reihenfolge: Stockseite hoch, Off-Stick hoch, Stockseite Hüfte, Off-Stick Hüfte, Stockseite tief, Off-Stick tief.',
      'Je 3–5 Schüsse pro Zielbereich.',
      'Danach Aufsetzer (Bounce Shots) auf Stockseite und Off-Stick.',
      'Zum Schluss aus verschiedenen Winkeln (links, Mitte, rechts) – der Goalie verschiebt im Bogen.'
    ],
    coaching: [
      'Schütze: Präzision statt Härte.',
      'Goalie: den Ball bis in den Stock verfolgen, die Hände gehen zum Ball (obere Hand führt).',
      'Nach jedem Save zurück in die Grundstellung.'
    ],
    variations: [
      'Die Feldspieler schiessen in einer Reihe – gleichzeitig Shooting-Warm-up fürs Team.',
      'Mit Tennisbällen für mehr Tempo und weniger Schmerz.'
    ],
    video: '',
    search: 'lacrosse goalie warm up routine'
  },
  {
    id: 'gk-arc',
    name: 'Arc-Drill (Positionierung im Bogen)',
    positions: ['goalie'],
    category: 'technik',
    duration: 8,
    level: 'alle',
    minPlayers: 2,
    needsGoalie: true,
    equipment: ['Bälle', 'Tor', 'Markierungen'],
    summary: 'Der Goalie bewegt sich auf einem Bogen vor dem Tor und bleibt immer auf der Linie zwischen Ball und Tormitte.',
    setup: 'Goalie im Tor. Ein Coach oder Spieler mit Ball bewegt sich langsam im Halbkreis auf 10–12 m um das Tor (von GLE zu GLE).',
    steps: [
      'Den Bogen mit fünf Punkten am Boden markieren: Pfosten – 45° – Mitte – 45° – Pfosten.',
      'Der Ballführer läuft langsam um das Tor, der Goalie verschiebt mit kurzen Schritten auf dem Bogen.',
      'Der Coach stoppt unvermittelt: Der Goalie muss in Grundstellung stehen, Körper und Stock zum Ball ausgerichtet.',
      'Steigerung: Zwei Spieler passen sich den Ball zu, der Goalie verschiebt mit jedem Pass.'
    ],
    coaching: [
      'Grundstellung: Füsse schulterbreit, Knie leicht gebeugt, Gewicht auf den Fussballen.',
      'Stockkopf etwa auf Ohrhöhe, leicht vor dem Körper.',
      'Kleine Schritte – die Füsse nie kreuzen.'
    ],
    variations: [
      'Nach jedem Stopp folgt ein Schuss.',
      'Ball hinter dem Tor (X): Der Goalie dreht den Kopf mit dem Ball und bleibt am Pfosten.'
    ],
    video: '',
    search: 'lacrosse goalie arc drill'
  },
  {
    id: 'gk-reaction',
    name: 'Reaktionstraining mit Tennisbällen',
    positions: ['goalie'],
    category: 'technik',
    duration: 8,
    level: 'alle',
    minPlayers: 2,
    needsGoalie: true,
    equipment: ['Tennisbälle', 'Tor oder Wand'],
    summary: 'Schnelle Hände und Augen: Würfe aus kurzer Distanz, gefangen mit der Hand oder dem Stock.',
    setup: 'Goalie (mit Schutzausrüstung) im Tor oder vor einer Wand, Partner mit 10–20 Tennisbällen auf 5–6 m.',
    steps: [
      'Der Partner wirft zügig von Hand auf verschiedene Zielbereiche.',
      'Runde 1: Der Goalie fängt ohne Stock mit den Händen (Hand-Auge-Koordination).',
      'Runde 2: mit Stock – Fokus „die obere Hand führt“.',
      'Runde 3: Würfe in schneller Folge (alle 1–2 Sekunden).'
    ],
    coaching: [
      'Den Ball bis in den Stock bzw. die Hand verfolgen, Kopf ruhig.',
      'Zum Ball hin bewegen (Step to the Ball), nicht zurückweichen.',
      'Nach jedem Save sofort wieder in die Grundstellung.'
    ],
    variations: [
      'Farbige Bälle: Nur eine Farbe darf gehalten werden.',
      'Der Goalie dreht sich erst auf Zuruf zum Werfer.'
    ],
    video: '',
    search: 'lacrosse goalie reaction drill tennis balls'
  },
  {
    id: 'gk-bounce',
    name: 'Aufsetzer halten (Bounce Shots)',
    positions: ['goalie'],
    category: 'technik',
    duration: 8,
    level: 'alle',
    minPlayers: 2,
    needsGoalie: true,
    equipment: ['Bälle', 'Tor'],
    summary: 'Aufsetzer sicher halten: Stock zum Boden, Körper hinter den Ball, Rebound kontrollieren.',
    setup: 'Ein Schütze mit Bällen auf 8–10 m, Goalie im Tor.',
    steps: [
      'Der Schütze spielt gezielte Aufsetzer 1–2 m vor dem Tor – zuerst langsam.',
      'Der Goalie steppt mit dem Fuss Richtung Ball, der Stockkopf geht zuerst zum Boden.',
      'Den Körper hinter den Ball bringen und den Ball „schlucken“, nicht abprallen lassen.',
      'Steigerung: Aufsetzer abwechselnd auf Stockseite und Off-Stick, mit mehr Tempo.'
    ],
    coaching: [
      'Den Ball kurz nach dem Aufspringen abfangen – nicht auf den Absprung warten.',
      'Untere Hand weich, den Stockkopf zum Boden kippen.',
      'Bei tiefen Bällen zwischen den Füssen die Knie schliessen.'
    ],
    variations: [
      'Rebound-Kontrolle: Der Ball muss im Stock bleiben.',
      'Nach jedem Save folgt ein Outlet-Pass.'
    ],
    video: '',
    search: 'lacrosse goalie bounce shot drill'
  },
  {
    id: 'gk-outlet',
    name: 'Outlet-Pässe nach dem Save',
    positions: ['goalie'],
    category: 'technik',
    duration: 10,
    level: 'alle',
    minPlayers: 4,
    needsGoalie: true,
    equipment: ['Bälle', 'Tor'],
    summary: 'Vom Save direkt in den Angriff: Der Goalie spielt schnell und präzise zum freilaufenden Mitspieler.',
    setup: 'Goalie im Tor, ein Schütze auf ca. 10 m. Zwei Outlet-Spieler starten links und rechts auf Höhe des Tors.',
    steps: [
      'Der Schütze schiesst, der Goalie hält oder fängt.',
      'Der Goalie ruft „Break!“, die Outlets sprinten Richtung Seitenlinie bzw. Mittellinie.',
      'Der Goalie passt in den Lauf des freien Outlets (Lead Pass) über 15–25 m.',
      'Zweiter Durchgang: Ein Rider stört einen Outlet – der Goalie muss den freien Mann finden.'
    ],
    coaching: [
      'Nach dem Save zuerst Kopf hoch, dann passen – nie blind.',
      'Den Pass vor den Läufer spielen, weg vom Gegner.',
      'Lange Pässe mit Bogen, kurze Pässe hart und direkt.'
    ],
    variations: [
      'Mit vollständigem Clear (siehe Drill „Clearing“).',
      'Der Goalie verlässt den Crease mit dem Ball und clearet selbst.'
    ],
    video: '',
    search: 'lacrosse goalie outlet pass drill'
  },
  {
    id: 'gk-rapid-fire',
    name: 'Rapid Fire (Schnellfeuer)',
    positions: ['goalie'],
    category: 'technik',
    duration: 8,
    level: 'fortgeschritten',
    minPlayers: 5,
    needsGoalie: true,
    equipment: ['Bälle', 'Tor'],
    summary: 'Mehrere Schützen schiessen kurz nacheinander – der Goalie muss sich blitzschnell neu positionieren.',
    setup: '3–5 Schützen im Halbkreis auf 10–12 m (Flügel links, 45° links, Mitte, 45° rechts, Flügel rechts), jeder mit Bällen.',
    steps: [
      'Der Coach zeigt auf einen Schützen, dieser schiesst sofort.',
      '2–3 Sekunden später zeigt der Coach auf den nächsten Schützen.',
      'Der Goalie verschiebt nach jedem Schuss im Bogen zur neuen Ballposition und setzt sich.',
      'Serie von 8–10 Schüssen, dann kurze Pause.'
    ],
    coaching: [
      'Goalie: zuerst die Füsse setzen, dann der Stock – stabile Position vor dem Schuss.',
      'Schützen: erst schiessen, wenn der Goalie steht (Qualität vor Chaos).',
      'Kurze Serien mit hoher Intensität und genügend Pause.'
    ],
    variations: [
      'Feste Reihenfolge von links nach rechts.',
      'Mit Fakes: Ein Schütze täuscht an, ein anderer schiesst.'
    ],
    video: '',
    search: 'lacrosse goalie rapid fire drill'
  },
  {
    id: 'gk-x-feeds',
    name: 'Feeds von X lesen (Pipe-Drill)',
    positions: ['goalie'],
    category: 'technik',
    duration: 10,
    level: 'fortgeschritten',
    minPlayers: 3,
    needsGoalie: true,
    equipment: ['Bälle', 'Tor'],
    summary: 'Der Goalie verfolgt den Ball hinter dem Tor und reagiert auf Zuspiele zum Crease-Schützen.',
    setup: 'Ein Feeder mit Bällen hinter dem Tor (X), 1–2 Schützen vor dem Tor auf 5–7 m. Goalie im Tor.',
    steps: [
      'Der Feeder bewegt sich hinter dem Tor, der Goalie folgt mit dem Kopf über die Schulter und bleibt nahe am Pfosten auf der Ballseite.',
      'Beim Pass zum Schützen dreht der Goalie mit dem Ball (nicht mit dem Feeder) und setzt sich auf den Schützen.',
      'Der Schütze schliesst schnell ab (Quick Stick oder Fake).',
      'Variante des Coachs: Der Feeder darf auch selbst ums Tor ziehen.'
    ],
    coaching: [
      'Am Pfosten „kleben“, solange der Ball hinter dem Tor ist.',
      'Über die innere Schulter drehen – den Ball nie aus den Augen verlieren.',
      'Bei Schüssen vom Crease ruhig bleiben und nicht zu früh abtauchen.'
    ],
    variations: [
      'Zwei Feeder (X und GLE).',
      'Mit Verteidiger am Crease – der Goalie coacht laut.'
    ],
    video: '',
    search: 'lacrosse goalie behind the cage feed drill'
  },
  {
    id: 'gk-stance',
    name: 'Grundstellung & Fussarbeit (ohne Ball)',
    positions: ['goalie'],
    category: 'technik',
    duration: 6,
    level: 'einsteiger',
    minPlayers: 1,
    needsGoalie: true,
    equipment: ['Tor'],
    summary: 'Sauberer Stand und Schritte zum Ball – die Basis für jeden Save.',
    setup: 'Goalie im Tor, der Coach gibt Kommandos per Zuruf oder Handzeichen.',
    steps: [
      'Grundstellung einnehmen und 10 Sekunden halten: Füsse schulterbreit, Knie gebeugt, Hände vor dem Körper.',
      'Auf Zeichen Schattenparaden: Stockseite hoch, Off-Stick hoch, Stockseite tief, Off-Stick tief – jeweils mit Step.',
      'Danach Schritte entlang des Bogens: Pfosten – Mitte – Pfosten.',
      '3 Serien à 30 Sekunden mit kurzer Pause.'
    ],
    coaching: [
      'Der Fuss steppt Richtung Ball – nach vorne, nicht seitwärts.',
      'Die obere Hand führt den Stock, die untere folgt.',
      'Nach jeder Bewegung sofort zurück in die Grundstellung.'
    ],
    variations: [
      'Mit Handy-Video zur Selbstkontrolle.',
      'Zurufe in schneller Folge.'
    ],
    video: '',
    search: 'lacrosse goalie stance footwork'
  },
  {
    id: 'gk-wallball',
    name: 'Goalie Wall Ball',
    positions: ['goalie'],
    category: 'technik',
    duration: 8,
    level: 'alle',
    minPlayers: 1,
    needsGoalie: true,
    equipment: ['Bälle', 'Wand oder Rebounder'],
    summary: 'Stocktechnik für Goalies an der Wand: Ball-Tracking, schnelle Hände und Outlet-Bewegung.',
    setup: 'Goalie mit Goalie-Stock und Ball 3–5 m vor einer Wand.',
    steps: [
      'Je 30 Würfe und Fänge mit der starken und der schwachen Seite.',
      'Fangen auf verschiedenen Höhen: den Ball bewusst hoch, auf Hüfthöhe und flach an die Wand werfen.',
      'Werfen, sofort in die Grundstellung gehen und den Rebound fangen.',
      'Zum Schluss auf 2 m Distanz für schnelle Reaktionen.'
    ],
    coaching: [
      'Den Ball bis in den Stock verfolgen.',
      'Vor dem Körper fangen – den Stock zum Ball bringen.',
      'Lange Würfe am Ende üben die Outlet-Bewegung.'
    ],
    variations: [
      'Mit Tennisball statt Lacrosseball (schnellerer Rebound).',
      'Als tägliche Hausaufgabe.'
    ],
    video: '',
    search: 'lacrosse goalie wall ball'
  },
  {
    id: 'gk-pipe',
    name: 'Pfosten zu Pfosten (Pipe to Pipe)',
    positions: ['goalie'],
    category: 'technik',
    duration: 8,
    level: 'alle',
    minPlayers: 2,
    needsGoalie: true,
    equipment: ['Bälle', 'Tor'],
    summary: 'Der Goalie bewegt sich schnell zwischen den Pfosten im Bogen und hält danach einen Schuss. Trainiert die Fussarbeit, wenn der Ball hinter dem Tor die Seite wechselt.',
    setup: 'Goalie im Tor. Ein Passgeber hinter dem Tor (X), ein Schütze seitlich oder oben.',
    steps: [
      'Der Goalie tippt den linken Pfosten an, dann den rechten – mit kurzen, schnellen Schritten im Bogen.',
      'Auf Signal geht der Ball von X zum Schützen. Der Goalie dreht mit, findet seine Position und hält den Schuss.',
      'Zehn Wiederholungen, dann die Seite wechseln.',
      'Steigerung: Der Schütze schiesst sofort nach dem Fangen.'
    ],
    coaching: [
      'Nie mit dem Rücken zum Ball drehen – der Kopf führt die Bewegung.',
      'Kurze Schritte, Gewicht auf den Fussballen.',
      'Am Pfosten das Tor abdichten: Stock und Körper nah am Pfosten.'
    ],
    variations: [
      'Pass von hinten auf die Crease statt eines Schusses von aussen.',
      'Ohne Ball als Aufwärmen mit Zeitmessung.'
    ],
    video: '',
    search: 'lacrosse goalie pipe to pipe'
  },
  {
    id: 'gk-juggling',
    name: 'Jonglieren & Hand-Auge-Koordination',
    positions: ['goalie'],
    category: 'warmup',
    duration: 8,
    level: 'alle',
    minPlayers: 1,
    needsGoalie: false,
    equipment: ['Tennisbälle'],
    summary: 'Jonglieren und Fangübungen mit Tennisbällen schulen Reaktion und Hand-Auge-Koordination – ideal zum Aufwärmen oder für zu Hause.',
    setup: 'Zwei bis drei Tennisbälle, für die Varianten eine Wand.',
    steps: [
      'Zwei Bälle in einer Hand jonglieren, dann mit der anderen Hand.',
      'Drei Bälle jonglieren – Einsteiger beginnen mit zwei Bällen und beiden Händen.',
      'Ball an die Wand werfen und mit der anderen Hand fangen, den Abstand langsam verkürzen.',
      'Ein Partner wirft zwei Bälle gleichzeitig, der Goalie fängt den Ball, den der Partner ansagt.'
    ],
    coaching: [
      'Locker bleiben, die Augen auf dem höchsten Punkt des Balls.',
      'Täglich wenige Minuten bringen mehr als selten lange.',
      'Fortschritt messen: Wie viele Würfe ohne Fehler?'
    ],
    variations: [
      'Auf einem Bein stehend.',
      'Mit einem Reaktionsball, der unberechenbar springt.'
    ],
    video: '',
    search: 'lacrosse goalie hand eye coordination'
  },
  {
    id: 'gk-screens',
    name: 'Schüsse durch Sichtblock (Screen)',
    positions: ['goalie'],
    category: 'technik',
    duration: 10,
    level: 'fortgeschritten',
    minPlayers: 3,
    needsGoalie: true,
    equipment: ['Bälle', 'Tor'],
    summary: 'Ein Spieler steht dem Goalie vor der Crease in der Sicht. Der Goalie lernt, am Sichtblock vorbeizuschauen und den Ball trotzdem früh zu erkennen.',
    setup: 'Goalie im Tor, ein Spieler als Sichtblock 3–4 m vor dem Tor (ausserhalb der Crease), Schützen oben.',
    steps: [
      'Der Sichtblock bewegt sich leicht hin und her, ohne den Goalie zu berühren.',
      'Die Schützen schiessen mit mittlerer Kraft aus 10–12 m.',
      'Der Goalie sucht die Lücke neben dem Sichtblock und bleibt tief und kompakt.',
      'Steigerung: Der Sichtblock versucht, Abpraller zu verwerten.'
    ],
    coaching: [
      'Nicht über den Sichtblock schauen, sondern seitlich vorbei – dort kommt der Ball.',
      'Ruhig bleiben und den Ball aus der Hand des Schützen lesen.',
      'Abpraller sofort sichern oder zur Seite lenken.'
    ],
    variations: [
      'Zwei Sichtblöcke gleichzeitig.',
      'Schüsse nach einem Pass – der Goalie muss sich neu ausrichten.'
    ],
    video: '',
    search: 'lacrosse goalie screen shots'
  },
  {
    id: 'gk-commands',
    name: 'Goalie dirigiert (Kommandos)',
    positions: ['goalie', 'defense'],
    category: 'technik',
    duration: 10,
    level: 'alle',
    minPlayers: 6,
    needsGoalie: true,
    equipment: ['Bälle', 'Tor'],
    summary: 'Der Goalie sieht das ganze Spiel vor sich. In diesem Drill lernt er, die Verteidigung mit kurzen, festen Kommandos zu führen.',
    setup: 'Goalie im Tor, drei Verteidiger, drei bis vier Angreifer passen sich den Ball um das Tor herum zu. In der ersten Runde keine Schüsse.',
    steps: [
      'Die Angreifer passen langsam. Der Goalie sagt jede Ballposition an: „Ball oben links!“, „Ball hinten!“, „Ball Wing rechts!“.',
      'Die Verteidiger antworten mit ihrer Rolle: „Ich hab Ball!“, „Hilfe links!“.',
      'Bei Dodges ruft der Goalie „Hot!“ oder „Slide!“, beim Schuss „Check!“.',
      'Runde 2 mit Schüssen und vollem Tempo.'
    ],
    coaching: [
      'Kurz, laut und immer gleich: dieselben Wörter für dieselben Situationen.',
      'Der Goalie spricht ununterbrochen – Stille bedeutet Gefahr.',
      'Die Kommandos vorher mit der ganzen Verteidigung abstimmen.'
    ],
    variations: [
      'Mit dem Clear-Kommando „Break!“ nach jedem Save.',
      'Die Verteidiger dürfen nur auf Kommando des Goalies verschieben.'
    ],
    video: '',
    search: 'lacrosse goalie communication'
  },
  {
    id: 'gk-trap-scoop',
    name: 'Trap & Scoop für Goalies',
    positions: ['goalie'],
    category: 'technik',
    duration: 8,
    level: 'alle',
    minPlayers: 2,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor'],
    summary: 'Abpraller und Aufsetzer vor dem Tor sofort sichern: Ball mit dem Stock stoppen (Trap), aufnehmen (Scoop) und den ersten Pass spielen.',
    setup: 'Goalie im Tor, ein Partner mit Bällen 6–8 m davor, ein Anspielpartner an der Seite.',
    steps: [
      'Der Partner rollt oder wirft den Ball flach und springend Richtung Tor.',
      'Der Goalie stoppt den Ball mit dem Stockkopf auf dem Boden (Trap).',
      'Danach aufnehmen, Kopf hoch und Pass zum Anspielpartner.',
      'Steigerung: Der Partner läuft nach und macht Druck.'
    ],
    coaching: [
      'Den Stockkopf über den Ball legen, der Körper ist hinter dem Stock.',
      'Nicht hektisch werden: zuerst den Ball sichern, dann spielen.',
      'Kein Ball darf in der Crease liegen bleiben.'
    ],
    variations: [
      'Mit echten Schüssen und Abprallern.',
      'Ball rollt seitlich am Tor vorbei – der Goalie sichert ihn hinter dem Tor.'
    ],
    video: '',
    search: 'lacrosse goalie trap and scoop'
  },

  /* ============================== SPIELFORMEN & TAKTIK ============================== */
  {
    id: 'tm-fast-break',
    name: 'Fast Break 4 gegen 3',
    positions: ['attack', 'defense', 'goalie'],
    category: 'team',
    duration: 15,
    level: 'alle',
    minPlayers: 7,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor'],
    summary: 'Der Klassiker im Umschaltspiel: vier Angreifer gegen drei Verteidiger plus Goalie – schnelle Pässe, schnelle Entscheidungen.',
    setup: 'Drei Verteidiger im Dreieck vor dem Tor, Goalie im Tor. Drei Angreifer stehen in einem Quadrat, der vierte (Midfielder) startet mit Ball an der Mittellinie.',
    steps: [
      'Der Midfielder läuft mit Ball an, die Angreifer bilden mit ihm ein Quadrat.',
      'Der Point-Verteidiger stoppt den Ballführer, die anderen beiden rotieren im Dreieck.',
      'Die Angreifer passen schnell aussen herum (nicht durch die Mitte), bis jemand frei schiessen kann.',
      'Ziel: Abschluss innerhalb von 5 Sekunden bzw. 3–4 Pässen.',
      'Nach dem Abschluss clearet der Goalie, die nächste Gruppe startet.'
    ],
    coaching: [
      'Angriff: Ball schnell bewegen, Kopf hoch, zum Mann passen.',
      'Angriff: Wer frei ist, schiesst – nicht überpassen.',
      'Verteidigung: „Ich hab Ball!“, „Pass!“ – Rotation nach innen.',
      'Der Goalie dirigiert die Verteidigung.'
    ],
    variations: [
      '3 gegen 2 als Vorstufe.',
      'Fortlaufend: Wer den Ball gewinnt, startet den Fast Break auf die andere Seite.'
    ],
    video: '',
    search: 'lacrosse 4v3 fast break drill'
  },
  {
    id: 'tm-3v2-continuous',
    name: '3 gegen 2 fortlaufend',
    positions: ['attack', 'defense'],
    category: 'team',
    duration: 15,
    level: 'alle',
    minPlayers: 10,
    needsGoalie: false,
    equipment: ['Bälle', '2 Tore'],
    summary: 'Fortlaufendes Überzahlspiel über das ganze Feld: viel Tempo, viele Entscheidungen, hohe Belastung.',
    setup: 'Zwei Tore. An jedem Tor zwei Verteidiger (plus Goalie), drei Angreifer starten an der Mittellinie.',
    steps: [
      'Drei Angreifer greifen Tor A gegen zwei Verteidiger an (3 gegen 2).',
      'Nach dem Abschluss oder Ballgewinn laufen die zwei Verteidiger plus ein Spieler von der Seitenlinie als neue Dreiergruppe auf Tor B.',
      'Zwei der ursprünglichen Angreifer bleiben als neue Verteidiger an Tor A, der dritte geht an die Seitenlinie.',
      'So läuft das Spiel ohne Unterbruch hin und her.'
    ],
    coaching: [
      'Breit bleiben: Dreieck mit 10–12 m Abstand.',
      'Der Ballführer zieht einen Verteidiger an, bevor er passt.',
      'Verteidiger: einer am Ball, einer im Passweg bzw. am Crease – Kommunikation!'
    ],
    variations: [
      '4 gegen 3 fortlaufend bei grösserer Gruppe.',
      'Zeitlimit von 6 Sekunden für den Abschluss.'
    ],
    video: '',
    search: 'lacrosse 3v2 continuous drill'
  },
  {
    id: 'tm-3v3',
    name: '3 gegen 3 Halbfeld',
    positions: ['attack', 'defense'],
    category: 'team',
    duration: 15,
    level: 'alle',
    minPlayers: 6,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor', 'Leibchen'],
    summary: 'Kleinfeldspiel mit viel Ballkontakt: Dodges, Slides, Picks und Abschlüsse in realistischer Spielsituation.',
    setup: 'Halbes Feld oder ca. 30 × 30 m vor einem Tor, Goalie im Tor. Teams à 3 Spieler, weitere Teams warten an der Linie.',
    steps: [
      'Der Coach rollt einen Ground Ball ein oder passt einem Team den Ball zu.',
      'Das Team in Ballbesitz greift an; nach Ballgewinn muss das andere Team den Ball zuerst hinter die Restraining Line bzw. zum Coach clearen.',
      'Spielzeit 60–90 Sekunden pro Durchgang, dann wechseln.'
    ],
    coaching: [
      'Angriff: Raum schaffen (Abstand!), dann das 1 gegen 1 suchen oder Picks stellen.',
      'Verteidigung: kommunizieren und die Slide-Regeln anwenden.',
      'Nach Ballgewinn schnell umschalten.'
    ],
    variations: [
      '2 gegen 2 bzw. 4 gegen 4.',
      'Ein Tor zählt erst nach mindestens 3 Pässen.'
    ],
    video: '',
    search: 'lacrosse 3v3 small sided game'
  },
  {
    id: 'tm-6v6',
    name: '6 gegen 6 (Set Offense vs. Defense)',
    positions: ['attack', 'defense', 'goalie'],
    category: 'team',
    duration: 20,
    level: 'alle',
    minPlayers: 13,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor', 'Leibchen'],
    summary: 'Positionsangriff gegen Verteidigungssystem: Formationen und Slide-Package unter realen Bedingungen.',
    setup: 'Eine Spielfeldhälfte: 6 Angreifer (3 Attack, 3 Midfield) gegen 6 Verteidiger (3 Defense, 3 Midfield) plus Goalie.',
    steps: [
      'Der Angriff stellt sich in einer Formation auf, z. B. 2-3-1, 1-4-1 oder 2-2-2.',
      'Der Coach gibt ein Thema vor, z. B. Dodge von oben, Pick-Play oder Ballrotation.',
      'Die Verteidigung spielt ihr Slide-Package (Hot/Two) mit klarer Kommunikation.',
      'Ein Durchgang endet mit Abschluss, Ballverlust oder nach 60–90 Sekunden. Nach Ballgewinn muss die Verteidigung clearen.',
      'Nach einigen Durchgängen die Rollen tauschen.'
    ],
    coaching: [
      'Angriff: Geduld, Ball bewegen, Skip Passes über die Verteidigung.',
      'Verteidigung: Ballseite stark machen, den Crease schützen.',
      'Der Coach stoppt bei Fehlern kurz („Freeze“) und korrigiert.'
    ],
    variations: [
      'Shot Clock: 30 Sekunden für den Angriff.',
      'Überzahl 6 gegen 5 (siehe Extra Man / Man Down).'
    ],
    video: '',
    search: 'lacrosse 6v6 settled offense'
  },
  {
    id: 'tm-emo-mdd',
    name: 'Extra Man / Man Down (6 gegen 5)',
    positions: ['attack', 'defense', 'goalie'],
    category: 'team',
    duration: 15,
    level: 'fortgeschritten',
    minPlayers: 12,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor', 'Leibchen'],
    summary: 'Über- und Unterzahlspiel nach Strafen: Der Angriff sucht den freien Mann, die Verteidigung spielt Zone.',
    setup: 'Halbes Feld: 6 Angreifer gegen 5 Verteidiger plus Goalie. Angriff z. B. in einer 3-3- oder 1-3-2-Formation.',
    steps: [
      'Der Angriff (Extra Man) bewegt den Ball schnell um die Zone, bis ein Spieler frei steht.',
      'Die Verteidigung (Man Down) spielt eine Zone mit Rotation, der Goalie dirigiert.',
      'Ziel Angriff: Torschuss aus guter Position innerhalb von 30 Sekunden.',
      'Ziel Verteidigung: Passwege in die Mitte schliessen, Schüsse nur von aussen zulassen und Zeit herunterspielen.'
    ],
    coaching: [
      'Angriff: Quick Sticks und Skip Passes – der Ball ist schneller als jeder Spieler.',
      'Verteidigung: Stöcke in die Passwege, kompakt bleiben.',
      'Goalie: Kommunikation und schneller Clear nach dem Save.'
    ],
    variations: [
      'Mit Zeitlimit wie bei einer Strafe (30–60 Sekunden).',
      'Der Angriff muss vor dem Schuss mindestens 4 Pässe spielen.'
    ],
    video: '',
    search: 'lacrosse extra man offense man down defense'
  },
  {
    id: 'tm-clear',
    name: 'Clearing (Ballvortrag aus der Defensive)',
    positions: ['defense', 'goalie'],
    category: 'team',
    duration: 12,
    level: 'alle',
    minPlayers: 8,
    needsGoalie: true,
    equipment: ['Bälle', 'Tor'],
    summary: 'Nach Ballgewinn oder Save den Ball sicher über die Mittellinie bringen – mit Breite, Tiefe und klaren Laufwegen.',
    setup: 'Goalie und 4 Verteidiger bzw. Midfielder im Verteidigungsdrittel gegen 3 Rider (Angreifer). Der Coach schiesst aufs Tor.',
    steps: [
      'Der Coach schiesst, der Goalie hält – oder der Coach rollt einen Ground Ball ein.',
      'Auf „Break!“ laufen die Verteidiger sofort breit Richtung Seitenlinien und Mittellinie.',
      'Der Goalie spielt den Outlet zum freien Spieler, der den Ball nach vorne trägt oder weiterpasst.',
      'Ziel: Ball innerhalb von 20 Sekunden über die Mittellinie.',
      'Die Rider versuchen, Pässe abzufangen oder den Ballträger zu checken.'
    ],
    coaching: [
      'Breit und tief stehen: Seitenlinien nutzen, das Feld gross machen.',
      'Goalie: „Break!“ rufen, Kopf hoch, den freien Mann suchen.',
      'Kein Querpass vor dem eigenen Tor!',
      'Mit Tempo laufen – nicht auf den Pass warten.'
    ],
    variations: [
      'Zehn-Mann-Clear gegen den vollen Ride.',
      'Nach dem Clear direkt ein Fast Break auf der anderen Seite.'
    ],
    video: '',
    search: 'lacrosse clearing drill'
  },
  {
    id: 'tm-ride',
    name: 'Ride (Pressing nach Ballverlust)',
    positions: ['attack', 'defense'],
    category: 'team',
    duration: 12,
    level: 'fortgeschritten',
    minPlayers: 10,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor', 'Leibchen'],
    summary: 'Die Angreifer verteidigen nach Ballverlust sofort und versuchen, den Clear des Gegners zu verhindern.',
    setup: 'Ganzes Feld oder zwei Drittel. Clear-Team (Goalie und 4–5 Spieler) gegen Ride-Team (3–4 Angreifer und 1–2 Midfielder).',
    steps: [
      'Der Coach gibt dem Goalie den Ball (oder ein Schuss geht daneben).',
      'Das Ride-Team stellt sofort die Passwege zu: Die Angreifer stören Goalie und nahe Verteidiger.',
      'Ziel Ride: Ballgewinn oder 20 Sekunden ohne erfolgreichen Clear.',
      'Ziel Clear: den Ball kontrolliert über die Mittellinie bringen.'
    ],
    coaching: [
      'Den Ball auf eine Seite drücken – die Seitenlinie ist ein zusätzlicher Verteidiger.',
      'Kurze Passwege eng zustellen, lange Pässe „anbieten“ und abfangen.',
      'Nach Ballgewinn sofort den Abschluss suchen.'
    ],
    variations: [
      'Ride nach einem Torschuss oder Fehlpass im Spiel.',
      'Punkte: Ballgewinn im Ride zählt doppelt.'
    ],
    video: '',
    search: 'lacrosse riding drill'
  },
  {
    id: 'tm-faceoff',
    name: 'Face-off & Wing Play',
    positions: ['alle'],
    category: 'team',
    duration: 10,
    level: 'alle',
    minPlayers: 6,
    needsGoalie: false,
    equipment: ['Bälle'],
    summary: 'Anspiel-Situationen: Face-off-Technik und das Spiel der Flügel um den Ground Ball.',
    setup: 'Face-off-Spieler am Mittelpunkt, je zwei Wing-Spieler an den Flügellinien.',
    steps: [
      'Die Face-off-Spieler gehen in Position, der Coach gibt das Kommando („Down – Set – Pfiff“).',
      'Technik üben: Clamp (Ball unter dem Stockkopf sichern), Rake (Ball nach hinten ziehen) oder Plunger.',
      'Die Wings starten auf Pfiff und kämpfen um den Ground Ball bzw. sichern den Ball.',
      'Nach Ballgewinn: Pass zum Outlet oder Fast Break 2 gegen 1.'
    ],
    coaching: [
      'Face-off: schnelle Hände auf den Pfiff, tiefer Schwerpunkt.',
      'Wings: nicht zu früh starten, aggressiv zum Ball.',
      'Den Ground Ball zuerst sichern – kein Risiko-Pass.'
    ],
    variations: [
      'Face-off-Wettkampf: Best of 5.',
      'Mit vollständigem Mittelfeld (3 gegen 3).'
    ],
    video: '',
    search: 'lacrosse face off wing play drill'
  },
  {
    id: 'tm-ultimate',
    name: 'Ultimate Lacrosse (Passspiel)',
    positions: ['alle'],
    category: 'team',
    duration: 12,
    level: 'einsteiger',
    minPlayers: 6,
    needsGoalie: false,
    equipment: ['Bälle', 'Leibchen', 'Hütchen'],
    summary: 'Spielform ohne Laufen mit Ball: Punkte für einen gefangenen Pass in der Endzone – fördert Passen und Freilaufen.',
    setup: 'Feld von ca. 30 × 40 m mit zwei 5 m tiefen Endzonen. Zwei Teams mit Leibchen.',
    steps: [
      'Der Ballträger darf höchstens 3 Schritte machen und muss innerhalb von 3 Sekunden passen.',
      'Ein Punkt für einen gefangenen Pass in der gegnerischen Endzone.',
      'Bei Fehlpass, Ball am Boden oder Abfangen wechselt der Ballbesitz – Ground Balls dürfen erkämpft werden.',
      'Keine Checks: Die Verteidiger dürfen nur Passwege zustellen.'
    ],
    coaching: [
      'In den freien Raum laufen, nicht zum Ball.',
      'Kurze, sichere Pässe statt Risiko.',
      'Dreiecke bilden.'
    ],
    variations: [
      'Für Fortgeschrittene leichte Stock-Checks erlauben.',
      'Nur die schwache Hand ist erlaubt.'
    ],
    video: '',
    search: 'ultimate lacrosse game'
  },
  {
    id: 'tm-scrimmage',
    name: 'Abschlussspiel (Scrimmage)',
    positions: ['alle'],
    category: 'team',
    duration: 20,
    level: 'alle',
    minPlayers: 6,
    needsGoalie: false,
    equipment: ['Bälle', 'Tore', 'Leibchen'],
    summary: 'Freies Trainingsspiel zum Abschluss: Gelerntes im Spiel anwenden – und Spass haben.',
    setup: 'Ganzes oder verkleinertes Feld mit zwei Toren. Zwei Teams mit Leibchen, Goalies wenn vorhanden.',
    steps: [
      'Normales Spiel nach (vereinfachten) Regeln.',
      'Der Coach legt einen Schwerpunkt fest, z. B. „Tor nach Feed von X zählt doppelt“ oder „nur schwache Hand“.',
      'Linienwechsel im Mittelfeld alle 2–3 Minuten.',
      'Kurze Freeze-Momente, um Situationen zu zeigen.'
    ],
    coaching: [
      'Den Trainingsschwerpunkt im Spiel loben und einfordern.',
      'Kommunikation auf dem Feld verlangen.',
      'Sicherheit: Regeln für Checks klar festlegen.'
    ],
    variations: [
      'Kleinfeld 4 gegen 4 auf zwei Mini-Tore.',
      'Bei Unentschieden: Sudden Victory.'
    ],
    video: '',
    search: 'lacrosse scrimmage'
  },
  {
    id: 'tm-west-genny',
    name: 'West Genny (3 gegen 2, dann 2 gegen 1)',
    positions: ['alle'],
    category: 'team',
    duration: 15,
    level: 'fortgeschritten',
    minPlayers: 8,
    needsGoalie: true,
    equipment: ['Bälle', 'Tor', 'Leibchen'],
    summary: 'Ein Klassiker zum Umschalten: Drei Angreifer spielen gegen zwei Verteidiger. Nach dem Abschluss oder Ballgewinn geht es sofort in die andere Richtung – zwei gegen einen.',
    setup: 'Ganzfeld mit zwei Toren und Goalies oder Halbfeld mit einem Tor. Drei Reihen Angreifer an der Mittellinie, zwei Verteidiger vor dem einen Tor, ein Verteidiger wartet beim anderen Tor.',
    steps: [
      'Drei Angreifer laufen mit Ball aufs Tor, die zwei Verteidiger und der Goalie verteidigen (3 gegen 2).',
      'Nach Schuss oder Ballgewinn spielen die beiden Verteidiger den Ball nach vorne und greifen selbst an.',
      'Beim anderen Tor wartet ein Verteidiger: 2 gegen 1.',
      'Danach stellen sich alle wieder an, die nächste Gruppe startet.'
    ],
    coaching: [
      'Schnell umschalten: Der Ballgewinn ist der Startschuss.',
      'In Überzahl den Ball schnell bewegen und nach wenigen Sekunden schiessen.',
      'In Unterzahl den Raum vor dem Tor schützen und nur Schüsse von aussen zulassen.'
    ],
    variations: [
      'Halbfeld-Version: nach dem 3 gegen 2 ein 2 gegen 1 zurück zur Mittellinie.',
      'Mit einem Spieler mehr: 4 gegen 3, dann 3 gegen 2.'
    ],
    video: '',
    search: 'lacrosse west genesee drill'
  },
  {
    id: 'tm-faceoff-technik',
    name: 'Face-off-Technik (Clamp, Rake, Plunger)',
    positions: ['alle'],
    category: 'technik',
    duration: 10,
    level: 'fortgeschritten',
    minPlayers: 2,
    needsGoalie: false,
    equipment: ['Bälle'],
    summary: 'Die Technik für das Anspiel zu Beginn jedes Viertels und nach jedem Tor: Grundstellung, schneller Start auf den Pfiff und die wichtigsten Bewegungen, um den Ball zu gewinnen.',
    setup: 'Paare stehen sich an einer Linie gegenüber, der Ball liegt zwischen den Stockköpfen. Der Coach pfeift.',
    steps: [
      'Grundstellung: Hände breit am Schaft, Gewicht nach vorne, Stock flach am Boden.',
      'Clamp: Auf den Pfiff den Stockrücken über den Ball drücken und den Ball einklemmen.',
      'Rake: Den Ball seitlich nach hinten wegziehen und sofort aufnehmen.',
      'Plunger: Den Stock unter den Ball schieben und ihn nach vorne spielen.',
      'Zehn Wiederholungen pro Technik, dann im Wettkampf gegen einen Partner.'
    ],
    coaching: [
      'Auf den Pfiff reagieren, nicht auf den Gegner.',
      'Nach dem Gewinn den Ball sichern und weg vom Gegner.',
      'Regeln beachten: Hände und Stock vor dem Pfiff in der richtigen Position.'
    ],
    variations: [
      'Mit Wings: Der Ball wird zu einem Wing gespielt.',
      'Der Coach variiert die Zeit bis zum Pfiff.'
    ],
    video: '',
    search: 'lacrosse faceoff technique'
  },
  {
    id: 'tm-unsettled',
    name: 'Spiel ab Ground Ball (4 gegen 4)',
    positions: ['alle'],
    category: 'team',
    duration: 12,
    level: 'alle',
    minPlayers: 8,
    needsGoalie: true,
    equipment: ['Bälle', 'Tor', 'Leibchen'],
    summary: 'Der Coach wirft einen Ball ins Feld, beide Teams kämpfen darum. Wer ihn bekommt, greift sofort an. Trainiert Ground Balls und die chaotischen Sekunden nach einem Ballwechsel.',
    setup: 'Halbfeld mit Tor und Goalie. Zwei Teams mit je 4 Spielern an der Mittellinie. Der Coach steht mit Bällen an der Seitenlinie.',
    steps: [
      'Der Coach wirft den Ball irgendwo ins Feld.',
      'Beide Teams kämpfen um den Ball. Wer ihn erobert, greift das Tor an, das andere Team verteidigt.',
      'Gewinnt die Verteidigung den Ball, bringt sie ihn zur Mittellinie zurück und darf dann angreifen.',
      'Nach 45–60 Sekunden oder einem Tor kommt ein neuer Ball.'
    ],
    coaching: [
      'Zuerst der Ball: Box-Out und durch den Ball laufen.',
      'Sofort umschalten: Wer hat den Ball? Wer deckt wen?',
      'Reden: „Ball!“, „Ich hab ihn!“, „Break!“.'
    ],
    variations: [
      '3 gegen 3 oder 5 gegen 5.',
      'Zwei Bälle direkt nacheinander – kaum ist eine Aktion vorbei, kommt die nächste.'
    ],
    video: '',
    search: 'lacrosse unsettled ground ball drill'
  },
  {
    id: 'tm-vs-zone',
    name: '6 gegen 6 gegen Zonenverteidigung',
    positions: ['attack', 'defense'],
    category: 'team',
    duration: 15,
    level: 'fortgeschritten',
    minPlayers: 13,
    needsGoalie: true,
    equipment: ['Bälle', 'Tor', 'Leibchen'],
    summary: 'Die Verteidigung spielt Zone statt Mann gegen Mann. Die Angreifer lernen, sich in die Lücken zu stellen und den Ball schneller zu bewegen, als die Zone verschieben kann. Passt zu den Spielzügen „Zonenverteidigung 3-3“ und „Gegen die Zone“ im Playbook.',
    setup: 'Halbfeld, sechs Angreifer gegen sechs Verteidiger und einen Goalie. Die Verteidigung stellt sich in eine 3-3-Zone.',
    steps: [
      'Die Angreifer stellen sich in die Lücken zwischen zwei Verteidiger.',
      'Schnelle Pässe: Jeder Pass zwingt die Zone zum Verschieben.',
      'Dodge in die Lücke: Zwei Verteidiger müssen reagieren, ein Mitspieler wird frei.',
      'Skip-Pass über die Zone auf die andere Seite, dann sofort Schuss.',
      'Nach 90 Sekunden oder einem Tor tauschen die Rollen.'
    ],
    coaching: [
      'Nicht in die Zone hineinlaufen, sondern zwischen die Verteidiger spielen.',
      'Die ballferne Seite ist die Schwachstelle der Zone – Skip-Pässe nutzen.',
      'Geduld: Gegen die Zone gewinnt der Pass, nicht das Dribbling.'
    ],
    variations: [
      'Die Verteidigung wechselt auf Zuruf des Coaches zwischen Mann und Zone.',
      'Nur Quick Sticks erlaubt.'
    ],
    video: '',
    search: 'lacrosse offense vs zone defense'
  },
  {
    id: 'tm-small-sided',
    name: 'Kleinfeldspiel 4 gegen 4 auf kleine Tore',
    positions: ['alle'],
    category: 'team',
    duration: 15,
    level: 'einsteiger',
    minPlayers: 8,
    needsGoalie: false,
    equipment: ['Bälle', 'Hütchen', 'Leibchen'],
    summary: 'Ohne Goalie auf zwei kleine Tore: viele Ballkontakte, viele Abschlüsse und viel Umschalten. Ideal für Einsteiger und Junioren.',
    setup: 'Feld ca. 30 x 20 m. An beiden Enden ein kleines Tor oder ein Hütchentor (1,5 m breit). Zwei Teams mit je 4 Spielern.',
    steps: [
      'Normales Spiel 4 gegen 4. Tore zählen nur aus einer markierten Schusszone.',
      'Nach einem Tor startet das andere Team sofort von der eigenen Grundlinie.',
      'Jeder Spieler muss den Ball berührt haben, bevor geschossen werden darf (je nach Stufe anpassen).',
      'Spielzeit 3–4 Minuten, kurze Pause, dann neue Teams.'
    ],
    coaching: [
      'Ohne Ball freilaufen und anbieten.',
      'Kurze Pässe statt Einzelaktionen.',
      'Nach Ballverlust sofort umschalten.'
    ],
    variations: [
      'Nur mit der schwachen Hand.',
      'Ein Tor nach einem Pass von hinter dem Tor zählt doppelt.'
    ],
    video: '',
    search: 'lacrosse small sided games'
  },

  /* ============================== KONDITION ============================== */
  {
    id: 'ko-gassers',
    name: 'Gassers mit Stock',
    positions: ['alle'],
    category: 'kondition',
    duration: 6,
    level: 'alle',
    minPlayers: 1,
    needsGoalie: false,
    equipment: ['Hütchen'],
    summary: 'Sprintintervalle über die Feldbreite – mit Stock und Ball für spielnahe Belastung.',
    setup: 'Zwei Linien im Abstand von 40–50 m (Feldbreite). Spieler mit Stock und Ball.',
    steps: [
      'Hin und zurück sprinten (1 Gasser) in einer Zielzeit von z. B. 20–25 Sekunden.',
      'Pause = doppelte Laufzeit.',
      '4–6 Wiederholungen.',
      'Mit Ball durchgehend cradeln und bei jeder Wende die Hand wechseln.'
    ],
    coaching: [
      'Tiefe Wende mit kurzen Schritten.',
      'Den Stock auch bei Müdigkeit schützen.',
      'Intensität anpassen: Qualität vor Quantität.'
    ],
    variations: [
      'Als Staffel in Teams.',
      'An jeder Wende einen Ground Ball aufnehmen.'
    ],
    video: '',
    search: 'lacrosse conditioning gassers'
  },
  {
    id: 'ko-gb-relay',
    name: 'Ground-Ball-Staffel',
    positions: ['alle'],
    category: 'kondition',
    duration: 8,
    level: 'alle',
    minPlayers: 6,
    needsGoalie: false,
    equipment: ['Bälle', 'Hütchen'],
    summary: 'Teamstaffel mit Bodenbällen: Kondition und Technik unter Ermüdung.',
    setup: 'Teams à 3–5 Spieler in Reihen. Pro Team liegen 3 Bälle auf 10, 20 und 30 m.',
    steps: [
      'Der erste Spieler sprintet zum ersten Ball, nimmt ihn auf und bringt ihn zurück zur Reihe.',
      'Danach holt er den nächsten Ball usw. Der nächste Spieler legt die Bälle wieder aus.',
      'Welches Team ist zuerst fertig?'
    ],
    coaching: [
      'Auch unter Zeitdruck durch den Ball schaufeln.',
      'Fallen gelassener Ball = neu aufnehmen.',
      'Anfeuern und kommunizieren.'
    ],
    variations: [
      'Nur mit der schwachen Hand.',
      'Den Rückweg rückwärts laufen.'
    ],
    video: '',
    search: 'lacrosse ground ball relay'
  },
  {
    id: 'ko-agility',
    name: 'Shuttle Runs & Agility',
    positions: ['alle'],
    category: 'kondition',
    duration: 8,
    level: 'alle',
    minPlayers: 1,
    needsGoalie: false,
    equipment: ['Hütchen'],
    summary: 'Richtungswechsel, Antritte und Abbremsen wie im Spiel: 5-10-5-Shuttle und T-Drill.',
    setup: '5-10-5: drei Hütchen im Abstand von 5 m. T-Drill: Hütchen in T-Form (10 m nach vorne, je 5 m links und rechts).',
    steps: [
      '5-10-5: Start in der Mitte, 5 m nach rechts, 10 m nach links, 5 m zurück zur Mitte.',
      'T-Drill: Sprint nach vorne, Shuffle nach links, Shuffle nach rechts (über die Mitte), zurück zur Mitte, rückwärts zum Start.',
      'Je 3–4 Durchgänge pro Übung mit vollständiger Pause zwischen den Läufen.'
    ],
    coaching: [
      'Tief abbremsen, explosiv abdrücken.',
      'Mit Stock in der Hand (spielnah).',
      'Kurze, intensive Belastung – genügend Pause.'
    ],
    variations: [
      'Mit Ball: während der Shuttles cradeln.',
      'Start auf ein Signal (Reaktion).'
    ],
    video: '',
    search: 'lacrosse agility shuttle drill'
  },
  {
    id: 'kd-ladder',
    name: 'Koordinationsleiter (Agility Ladder)',
    positions: ['alle'],
    category: 'kondition',
    duration: 10,
    level: 'alle',
    minPlayers: 1,
    needsGoalie: false,
    equipment: ['Koordinationsleiter', 'Hütchen'],
    summary: 'Schnelle Füsse für Dodges, Verteidigung und Goalies: verschiedene Schrittfolgen durch eine Koordinationsleiter, mit oder ohne Ball.',
    setup: 'Eine bis zwei Koordinationsleitern (oder Felder mit Hütchen markiert). Die Spieler stehen in Reihen davor.',
    steps: [
      'Vorwärts: ein Kontakt pro Feld, dann zwei Kontakte pro Feld.',
      'Seitwärts: rein-rein-raus-raus.',
      'Überkreuzschritte und rückwärts.',
      'Am Ende der Leiter: 10 m Sprint mit Ball oder einen Ground Ball aufnehmen.'
    ],
    coaching: [
      'Auf den Fussballen bleiben, die Arme arbeiten mit.',
      'Zuerst sauber, dann schnell.',
      'Kurze Pausen, damit die Qualität stimmt.'
    ],
    variations: [
      'Mit Stock und Cradle.',
      'Am Ende der Leiter einen Pass vom Coach fangen und schiessen.'
    ],
    video: '',
    search: 'lacrosse agility ladder drills'
  },
  {
    id: 'kd-passing-runs',
    name: 'Passläufe übers ganze Feld',
    positions: ['alle'],
    category: 'kondition',
    duration: 10,
    level: 'alle',
    minPlayers: 2,
    needsGoalie: false,
    equipment: ['Bälle', 'Hütchen'],
    summary: 'Ausdauer mit Stock: Paare laufen das Feld hinauf und hinunter und passen sich dabei ständig den Ball zu. Auch müde muss der Pass sitzen – wie im Spiel.',
    setup: 'Paare an einer Grundlinie, ca. 10 m nebeneinander. Laufstrecke 60–100 m.',
    steps: [
      'Die Paare laufen in zügigem Tempo und passen sich ununterbrochen den Ball zu.',
      'Fällt der Ball zu Boden, machen beide 5 Liegestütze (Regel vorher ansagen).',
      'Vier bis sechs Längen, 30 Sekunden Pause, dann wiederholen.',
      'Die letzte Länge endet mit einem Schuss aufs Tor.'
    ],
    coaching: [
      'Auch müde den Stock als Ziel hochhalten.',
      'Tempo halten – zum Fangen nicht stehen bleiben.',
      'In den Pausen trinken.'
    ],
    variations: [
      'Dreiergruppen mit Weave.',
      'Bei jeder Länge die Hand wechseln.'
    ],
    video: '',
    search: 'lacrosse conditioning with sticks'
  },
  {
    id: 'kd-core',
    name: 'Rumpf-Zirkel (Core & Stabilität)',
    positions: ['alle'],
    category: 'kondition',
    duration: 10,
    level: 'alle',
    minPlayers: 1,
    needsGoalie: false,
    equipment: [],
    summary: 'Ein kurzer Kraftzirkel für den Rumpf: wichtig für harte Schüsse, Zweikämpfe und weniger Verletzungen.',
    setup: 'Fünf Übungen, je 30 Sekunden Arbeit und 15 Sekunden Pause. Zwei Durchgänge.',
    steps: [
      'Unterarmstütz (Plank).',
      'Seitstütz links und rechts.',
      'Rumpfdrehungen im Sitzen mit dem Stock in den Händen.',
      'Bergsteiger (Mountain Climbers).',
      'Ausfallschritte mit Rumpfdrehung zur Seite (wie beim Schuss).'
    ],
    coaching: [
      'Rücken gerade, Bauch angespannt.',
      'Saubere Technik vor vielen Wiederholungen.',
      'Gleichmässig weiteratmen.'
    ],
    variations: [
      'Mit Partner: Beim Plank einen Ball hin- und herrollen.',
      'Für Junioren: 20 Sekunden Arbeit.'
    ],
    video: '',
    search: 'lacrosse core workout'
  },

  /* ============================== ABSCHLUSS ============================== */
  {
    id: 'cd-stretch',
    name: 'Auslaufen & Dehnen',
    positions: ['alle'],
    category: 'cooldown',
    duration: 8,
    level: 'alle',
    minPlayers: 1,
    needsGoalie: false,
    equipment: [],
    summary: 'Puls herunterbringen und Muskulatur lockern – Verletzungsprophylaxe nach dem Training.',
    setup: 'Locker im Kreis aufstellen.',
    steps: [
      '2–3 Minuten locker auslaufen bzw. gehen.',
      'Dehnen: Oberschenkel vorne und hinten, Hüftbeuger, Waden, Leiste – je 20–30 Sekunden pro Seite.',
      'Oberkörper: Schultern, Brust, Unterarme und Handgelenke.',
      'Ruhig atmen.'
    ],
    coaching: [
      'Nicht wippen – die Dehnung halten.',
      'Genug trinken.',
      'Kurz Feedback zum Training einholen.'
    ],
    variations: [
      'Mit Faszienrolle oder Mobilitätsübungen.'
    ],
    video: '',
    search: 'lacrosse cool down stretching'
  },
  {
    id: 'cd-debrief',
    name: 'Teambesprechung & Feedback',
    positions: ['alle'],
    category: 'cooldown',
    duration: 5,
    level: 'alle',
    minPlayers: 1,
    needsGoalie: false,
    equipment: [],
    summary: 'Kurzer Abschluss im Kreis: Was lief gut? Was nehmen wir mit? Infos zum nächsten Training oder Spiel.',
    setup: 'Das Team steht im Kreis, der Coach ist Teil des Kreises.',
    steps: [
      'Der Coach fasst den Trainingsschwerpunkt in 1–2 Sätzen zusammen.',
      '2–3 Spieler nennen ein Highlight aus dem Training.',
      'Ein Lernpunkt fürs nächste Mal.',
      'Organisatorisches (nächstes Training, Spiel, Material) und Team-Ruf zum Schluss.'
    ],
    coaching: [
      'Kurz halten – höchstens 5 Minuten.',
      'Positives zuerst.',
      'Konkrete Beispiele nennen.'
    ],
    variations: [
      'Spieler des Tages küren.'
    ],
    video: '',
    search: 'lacrosse team huddle talk'
  },
  {
    id: 'cd-shootout',
    name: 'Shootout (Penalty-Schiessen)',
    positions: ['alle'],
    category: 'cooldown',
    duration: 8,
    level: 'alle',
    minPlayers: 4,
    needsGoalie: true,
    equipment: ['Bälle', 'Tor'],
    summary: 'Ein lockerer, lustiger Abschluss: Jeder Spieler hat einen Versuch allein gegen den Goalie. Wer trifft, ist eine Runde weiter.',
    setup: 'Alle Spieler in einer Reihe an einer markierten Linie, ca. 20 m vor dem Tor. Goalie im Tor.',
    steps: [
      'Der erste Spieler läuft mit Ball allein aufs Tor und hat 5 Sekunden für den Abschluss.',
      'Wer trifft, stellt sich wieder an. Wer nicht trifft, scheidet aus – oder macht 5 Liegestütze und bleibt im Spiel.',
      'Wird die Gruppe klein, rückt die Startlinie näher ans Tor.',
      'Der letzte Spieler gewinnt – oder der Goalie, wenn niemand mehr trifft.'
    ],
    coaching: [
      'Mit Plan aufs Tor: Fake oder Schuss vorher entscheiden.',
      'Goalie: ruhig bleiben und spät reagieren.',
      'Der Spass steht im Vordergrund.'
    ],
    variations: [
      'Teams gegeneinander: Welches Team trifft öfter?',
      'Nur Schüsse mit der schwachen Hand.'
    ],
    video: '',
    search: 'lacrosse shootout'
  },
  {
    id: 'cd-mobility',
    name: 'Mobilität & Faszienrolle',
    positions: ['alle'],
    category: 'cooldown',
    duration: 8,
    level: 'alle',
    minPlayers: 1,
    needsGoalie: false,
    equipment: ['Faszienrolle'],
    summary: 'Ruhiges Lösen der beanspruchten Muskeln nach dem Training: Hüfte, Oberschenkel, Rücken und Schultern.',
    setup: 'Im Kreis auf dem Rasen oder auf Matten. Pro Spieler eine Faszienrolle, falls vorhanden.',
    steps: [
      'Hüftbeuger: tiefer Ausfallschritt, je 45 Sekunden pro Seite.',
      'Oberschenkel vorne und hinten ausrollen oder dehnen.',
      'Taube (Pigeon Pose) für die Hüfte.',
      'Brustwirbelsäule: im Vierfüsslerstand einen Arm zur Seite nach oben aufdrehen.',
      'Schultern: Den Stock hinter dem Rücken greifen und langsam anheben.'
    ],
    coaching: [
      'Langsam und ruhig atmen, nicht wippen.',
      'Kein Schmerz – nur ein deutliches Ziehen.',
      'Gute Gelegenheit, das Training kurz zu besprechen.'
    ],
    variations: [
      'Ohne Rolle: nur Dehnübungen.',
      'Kurzversion: vier Übungen à 30 Sekunden.'
    ],
    video: '',
    search: 'mobility routine after practice'
  }
];
