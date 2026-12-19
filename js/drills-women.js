/*
 * Chur Lacrosse Trainer – Standard-Drills für das Frauen-Team
 * -----------------------------------------------------------
 * Gleicher Aufbau wie js/drills.js (dort sind alle Felder erklärt). Die Kennungen beginnen mit „w-“.
 * Neue Drills dauerhaft für alle hinzufügen: in der App im Bereich „Frauenlacrosse“ den eigenen Drill öffnen →
 * „⋯“ → „Als Code kopieren“ und hier einfügen.
 *
 * Grundlage sind die Frauen-Regeln von World Lacrosse (2025–2026): 10 Spielerinnen auf dem Feld,
 * Torkreis 3 m, 11-m- und 15-m-Bogen, Restraining Line 22 m vor jedem Tor, kein Bodycheck.
 * Weicht die Schweizer Liga davon ab, gelten ihre Regeln.
 */
window.CL_DRILLS_W = [

  /* ============================== AUFWÄRMEN ============================== */
  {
    id: 'w-wu-stabil',
    name: 'Aufwärmen mit stabilen Knien',
    positions: ['alle'],
    category: 'warmup',
    duration: 12,
    level: 'alle',
    minPlayers: 1,
    needsGoalie: false,
    equipment: ['Hütchen'],
    summary: 'Einlaufen, Mobilisieren und saubere Landungen: Das Programm bereitet auf Stopps, Sprünge und Richtungswechsel vor.',
    setup: 'Zwei Hütchenreihen im Abstand von 15 m. Die Spielerinnen stehen zu viert nebeneinander, Stock in der Hand.',
    steps: [
      'Zwei Längen locker einlaufen, dann je eine Länge Kniehebelauf, Anfersen und Seitgalopp in beide Richtungen.',
      'Ausfallschritte mit Drehung des Oberkörpers, eine Länge.',
      'Laufen und auf Kommando in zwei Schritten stoppen: tief, beide Füsse am Boden, Blick nach vorne. 6 Mal.',
      'Beidbeinig nach vorne springen und zwei Sekunden ruhig stehen. 5 Mal, danach 4 Mal auf jedem Bein.',
      'Seitliche Sprünge von Bein zu Bein, jede Landung kurz halten. 8 Mal.',
      'Zum Schluss drei Steigerungsläufe mit einem Richtungswechsel in der Mitte.'
    ],
    coaching: [
      'Das Knie zeigt immer in dieselbe Richtung wie die Fussspitze und fällt nicht nach innen.',
      'Leise landen: Hüfte und Knie beugen, Gewicht über dem ganzen Fuss.',
      'Erst sauber, dann schnell.'
    ],
    variations: [
      'Mit Ball im Stock: nach der Landung sofort wegcradeln.',
      'Zu zweit: Die Partnerin gibt die Richtung nach der Landung vor.'
    ],
    video: '',
    search: 'women\'s lacrosse dynamic warm up landing mechanics'
  },
  {
    id: 'w-wu-passpendel',
    name: 'Passpendel über die Mitte',
    positions: ['alle'],
    category: 'warmup',
    duration: 8,
    level: 'alle',
    minPlayers: 6,
    needsGoalie: false,
    equipment: ['Bälle'],
    summary: 'Passen und Fangen im Lauf mit vielen Ballkontakten. Ideal als erste Übung mit Ball.',
    setup: 'Gruppen zu sechst, je drei Spielerinnen hintereinander, die zwei Reihen 18 m auseinander. Ein Ball pro Gruppe.',
    steps: [
      'Die erste Spielerin läuft cradelnd los und passt nach etwa 6 m zur Gegenreihe.',
      'Die Fängerin startet rechtzeitig und fängt in vollem Lauf neben dem Ohr.',
      'Nach dem Pass weiterlaufen und hinten an der Gegenreihe anstehen.',
      'Je 90 Sekunden: rechts, links, rechts fangen und links passen, zum Schluss Ball vom Boden aufnehmen statt fangen.'
    ],
    coaching: [
      'Die Fängerin zeigt mit dem Stockkopf, wohin der Ball soll.',
      'Beim Fangen nachgeben: Der Stockkopf geht mit dem Ball nach hinten.',
      'Füsse laufen beim Passen weiter.'
    ],
    variations: [
      'Wettkampf: Welche Gruppe schafft zuerst 30 gefangene Pässe?',
      'Zweiter Ball, sobald der erste sicher läuft.'
    ],
    video: '',
    search: 'women\'s lacrosse line passing drill'
  },
  {
    id: 'w-wu-viereck',
    name: 'Viereck mit Doppelpass',
    positions: ['alle'],
    category: 'warmup',
    duration: 10,
    level: 'alle',
    minPlayers: 8,
    needsGoalie: false,
    equipment: ['Bälle', 'Hütchen'],
    summary: 'Passen, schneiden, wieder fangen: Der Doppelpass wird von Anfang an zur Gewohnheit.',
    setup: 'Viereck mit 15 m Seitenlänge, an jeder Ecke mindestens zwei Spielerinnen. Der Ball startet an einer Ecke.',
    steps: [
      'Ecke 1 passt zu Ecke 2 und läuft sofort Richtung Mitte los.',
      'Ecke 2 spielt den Ball zurück in den Lauf.',
      'Ecke 1 fängt, passt weiter zu Ecke 2 und stellt sich dort hinten an.',
      'Ecke 2 macht dasselbe mit Ecke 3 und so weiter. Nach 3 Minuten Richtung und Hand wechseln.'
    ],
    coaching: [
      'Nach dem Pass nicht stehen bleiben: Der erste Schritt folgt direkt.',
      'Der Rückpass geht vor die Läuferin, nicht auf den Körper.',
      'Stockhand ist immer aussen, weg von der gedachten Verteidigerin in der Mitte.'
    ],
    variations: [
      'Zwei Bälle an gegenüberliegenden Ecken.',
      'In der Mitte steht eine Verteidigerin, die nur Passwege stört.'
    ],
    video: '',
    search: 'women\'s lacrosse give and go passing drill box'
  },
  {
    id: 'w-wu-cradle-fangis',
    name: 'Cradle-Fangis im 15-m-Raum',
    positions: ['alle'],
    category: 'warmup',
    duration: 8,
    level: 'alle',
    minPlayers: 6,
    needsGoalie: false,
    equipment: ['Bälle', 'Leibchen'],
    summary: 'Fangspiel mit Ball im Stock: warm werden, den Kopf oben halten und den Ball schützen.',
    setup: 'Alle im Bereich vor dem Tor bis zum 15-m-Bogen, jede mit Ball im Stock. Zwei Fängerinnen mit Leibchen ohne Ball.',
    steps: [
      'Die Fängerinnen versuchen, andere mit der Hand an der Schulter zu berühren.',
      'Wer berührt wird oder den Ball verliert, macht ausserhalb fünf Ground Balls und kommt zurück.',
      'Nach 60 Sekunden wechseln die Fängerinnen.',
      'Ab der dritten Runde: nur mit der schwächeren Hand.'
    ],
    coaching: [
      'Blick vom Ball lösen: Wer ist frei, wo ist Platz?',
      'Den Stock vom Druck wegdrehen und den Körper dazwischen halten.',
      'Der Stock bleibt frei und wird nicht an Kopf oder Körper gedrückt. Das ist im Spiel ein Foul.'
    ],
    variations: [
      'Erlösen: Ein gefangener Pass von einer Mitspielerin zählt als Freilauf.',
      'Kleinerer Raum für mehr Richtungswechsel.'
    ],
    video: '',
    search: 'women\'s lacrosse cradling tag game'
  },
  {
    id: 'w-wu-spiegel',
    name: 'Spiegeln zu zweit',
    positions: ['alle'],
    category: 'warmup',
    duration: 8,
    level: 'alle',
    minPlayers: 2,
    needsGoalie: false,
    equipment: ['Hütchen'],
    summary: 'Beinarbeit in Paaren: Die eine führt, die andere bleibt vor ihr. Gut für Reaktion und tiefe Haltung.',
    setup: 'Pro Paar ein Korridor von 6 m Breite und 12 m Länge, mit Hütchen markiert.',
    steps: [
      'Beide stehen sich mit einer Stocklänge Abstand gegenüber.',
      'Die Angreiferin bewegt sich seitlich hin und her, die Verteidigerin spiegelt jede Bewegung. 20 Sekunden.',
      'Danach darf die Angreiferin nach vorne: Die Verteidigerin führt sie mit den Füssen zur Seitenlinie.',
      'Rollen tauschen, je vier Durchgänge.'
    ],
    coaching: [
      'Tief bleiben und kurze Schritte machen, Füsse nicht kreuzen.',
      'Blick auf die Hüfte der Gegnerin, nicht auf den Stock.',
      'Den Weg mit dem Körper versperren, ohne zu schieben.'
    ],
    variations: [
      'Beide mit Stock, die Angreiferin mit Ball.',
      'Auf Pfiff wechseln die Rollen sofort.'
    ],
    video: '',
    search: 'women\'s lacrosse mirror drill footwork'
  },
  {
    id: 'w-wu-kreis',
    name: 'Passen am Mittelkreis',
    positions: ['alle'],
    category: 'warmup',
    duration: 8,
    level: 'alle',
    minPlayers: 7,
    needsGoalie: false,
    equipment: ['Bälle'],
    summary: 'Passen quer durch den Mittelkreis mit Namen und Blickkontakt. Bringt alle schnell ins Reden.',
    setup: 'Alle stehen verteilt auf dem Mittelkreis (Radius 9 m), zwei bis drei Bälle im Umlauf.',
    steps: [
      'Namen rufen, passen und dem Ball auf die andere Seite nachlaufen.',
      'Die Fängerin kommt zwei Schritte entgegen und passt sofort weiter.',
      'Nach zwei Minuten kommt ein weiterer Ball dazu.',
      'Letzte Runde: Wer den Ball fallen lässt, holt ihn im vollen Tempo zurück, alle anderen spielen weiter.'
    ],
    coaching: [
      'Erst schauen, dann rufen, dann passen.',
      'Wer durch die Mitte läuft, hält den Kopf oben.',
      'Pässe auf Ohrhöhe der Stockseite.'
    ],
    variations: [
      'Nur Pässe mit der schwächeren Hand.',
      'Zwei Spielerinnen in der Mitte stören die Passwege.'
    ],
    video: '',
    search: 'women\'s lacrosse circle passing drill'
  },
  {
    id: 'w-wu-endzone',
    name: 'Endzonen-Spiel ohne Laufen mit Ball',
    positions: ['alle'],
    category: 'warmup',
    duration: 12,
    level: 'alle',
    minPlayers: 8,
    needsGoalie: false,
    equipment: ['Bälle', 'Hütchen', 'Leibchen'],
    summary: 'Zwei Teams spielen sich mit Pässen in die Endzone. Wer den Ball hat, darf nur drei Schritte machen.',
    setup: 'Feld von 40 × 25 m mit je einer 6 m tiefen Endzone. Zwei Teams mit vier bis sechs Spielerinnen.',
    steps: [
      'Nach dem Fangen höchstens drei Schritte, der Ball muss innert fünf Sekunden weg sein.',
      'Ein gefangener Pass in der Endzone gibt einen Punkt.',
      'Fällt der Ball, gehört er dem anderen Team.',
      'Gespielt wird zwei Mal fünf Minuten mit kurzer Pause.'
    ],
    coaching: [
      'Nach dem eigenen Pass sofort freilaufen.',
      'In den freien Raum schneiden statt um den Ball herum stehen.',
      'Die Verteidigung stellt Passwege zu, ohne Körperkontakt.'
    ],
    variations: [
      'Erst nach fünf Pässen darf ein Punkt erzielt werden.',
      'Jede Spielerin muss vor dem Punkt einmal gefangen haben.'
    ],
    video: '',
    search: 'lacrosse ultimate passing game warm up'
  },

  /* ============================== STOCKTECHNIK ============================== */
  {
    id: 'w-st-wand',
    name: 'Wandprogramm für den flachen Pocket',
    positions: ['alle'],
    category: 'stick',
    duration: 12,
    level: 'alle',
    minPlayers: 1,
    needsGoalie: false,
    equipment: ['Bälle', 'Wand oder Rebounder'],
    summary: 'Kurzes Programm an der Wand. Im Frauen-Stock liegt der Ball flacher, darum zählen weiche Hände und ein sauberer Abwurf.',
    setup: '4–5 m Abstand zur Wand, jede Spielerin mit eigenem Ball und genug Platz nach links und rechts.',
    steps: [
      '30 Mal rechts passen und fangen, dann 30 Mal links.',
      '20 Mal rechts passen und links fangen, dazwischen die Hände wechseln.',
      '20 Mal auf der Gegenseite fangen (Reverse Stick): Stockkopf vor dem Gesicht auf die andere Seite drehen.',
      '20 schnelle Pässe ohne Cradle aus 3 m Abstand.',
      '10 Mal mit einer Vierteldrehung nach dem Fangen: fangen, Schulter drehen, weg vom Druck.'
    ],
    coaching: [
      'Beim Fangen den Ball wie ein rohes Ei annehmen: Der Stockkopf gibt nach.',
      'Die obere Hand führt, die untere zieht beim Passen zum Ellbogen.',
      'Ziel an der Wand wählen und immer dieselbe Stelle treffen.'
    ],
    variations: [
      'Auf Zeit: Wie viele saubere Pässe schaffst du in 60 Sekunden?',
      'Als Hausaufgabe: 5 Minuten pro Tag und Anzahl notieren.'
    ],
    video: '',
    search: 'women\'s lacrosse wall ball routine'
  },
  {
    id: 'w-st-cradle',
    name: 'Cradle-Schule',
    positions: ['alle'],
    category: 'stick',
    duration: 8,
    level: 'einsteiger',
    minPlayers: 1,
    needsGoalie: false,
    equipment: ['Bälle', 'Hütchen'],
    summary: 'Cradeln von Grund auf: im Stand, im Gehen, im Lauf und mit Handwechsel. Der Ball bleibt auch im flachen Pocket ruhig.',
    setup: 'Jede Spielerin mit Ball, genug Platz zur Seite. Danach ein Slalom aus sechs Hütchen.',
    steps: [
      'Im Stand: Die obere Hand dreht den Stock vom Ohr bis vor die Nase und zurück, die untere Hand bleibt locker.',
      'Dasselbe im Gehen, dann im lockeren Lauf.',
      'Handwechsel: Stock vor das Gesicht, Hände tauschen, auf der anderen Seite weitercradeln.',
      'Durch den Slalom: Der Stock ist immer auf der Seite, die vom Hütchen weg zeigt.',
      'Zum Schluss im Sprint über 20 m, Ball sichern und kontrolliert stoppen.'
    ],
    coaching: [
      'Die Bewegung kommt aus Handgelenk und Arm, nicht aus der Schulter.',
      'Der Stock steht fast senkrecht, der Kopf des Stocks auf Ohrhöhe.',
      'Augen nach vorne. Den Ball spürst du, du musst ihn nicht sehen.'
    ],
    variations: [
      'Einhändig cradeln und mit dem freien Arm das Gleichgewicht halten.',
      'Eine Partnerin zeigt Zahlen mit den Fingern, die laut genannt werden.'
    ],
    video: '',
    search: 'women\'s lacrosse cradling for beginners'
  },
  {
    id: 'w-st-weiche-haende',
    name: 'Weiche Hände: Fangen zu zweit',
    positions: ['alle'],
    category: 'stick',
    duration: 8,
    level: 'einsteiger',
    minPlayers: 2,
    needsGoalie: false,
    equipment: ['Bälle'],
    summary: 'Fangen aus kurzer Distanz, Schritt für Schritt schwieriger. Baut Vertrauen in die eigenen Hände auf.',
    setup: 'Paare stehen 5 m auseinander, ein Ball pro Paar.',
    steps: [
      'Ball von Hand werfen: Die Partnerin fängt mit dem Stock und lässt den Ball im Pocket ausrollen. 10 Mal.',
      'Mit dem Stock passen, jede Seite 10 Mal.',
      'Absichtlich hoch, tief und auf die Gegenseite passen.',
      'Abstand auf 10 m vergrössern, dann auf 15 m.'
    ],
    coaching: [
      'Der Stockkopf kommt dem Ball entgegen und zieht dann mit ihm zurück.',
      'Füsse zum Ball bewegen statt den Arm ausstrecken.',
      'Nach dem Fangen sofort ein Cradle, dann erst der nächste Pass.'
    ],
    variations: [
      'Auf einem Bein fangen.',
      'Wer zehn Pässe ohne Fehler schafft, geht einen Schritt zurück.'
    ],
    video: '',
    search: 'women\'s lacrosse catching soft hands drill'
  },
  {
    id: 'w-st-groundballs',
    name: 'Ground Balls: entgegen, weg, seitlich',
    positions: ['alle'],
    category: 'stick',
    duration: 10,
    level: 'alle',
    minPlayers: 3,
    needsGoalie: false,
    equipment: ['Bälle'],
    summary: 'Bälle aus allen Richtungen im Lauf aufnehmen und sofort in Sicherheit bringen.',
    setup: 'Reihen zu dritt, davor eine Werferin mit fünf Bällen in 8 m Abstand.',
    steps: [
      'Ball rollt auf dich zu: entgegenlaufen, aufnehmen, hochziehen, wegdrehen.',
      'Ball rollt von dir weg: überholen, tief werden, durchlaufen.',
      'Ball rollt quer: den Weg abschneiden, den Fuss neben den Ball setzen.',
      'Nach jeder Aufnahme drei schnelle Schritte und ein Pass zurück.'
    ],
    coaching: [
      'Knie beugen und den Stock flach führen. Die hintere Hand ist knapp über dem Boden.',
      'Durch den Ball durchlaufen, nicht anhalten.',
      'Den Ball nicht mit dem Stock zudecken: Das ist ein Foul.'
    ],
    variations: [
      'Zwei Spielerinnen starten gleichzeitig, die Schnellere nimmt den Ball, die andere stört.',
      'Mit der schwächeren Hand aufnehmen.'
    ],
    video: '',
    search: 'women\'s lacrosse ground ball drills'
  },
  {
    id: 'w-st-handwechsel',
    name: 'Handwechsel im vollen Lauf',
    positions: ['alle'],
    category: 'stick',
    duration: 8,
    level: 'alle',
    minPlayers: 2,
    needsGoalie: false,
    equipment: ['Bälle', 'Hütchen'],
    summary: 'Links so sicher wie rechts: Handwechsel an jedem Hütchen, danach ein genauer Pass.',
    setup: 'Fünf Hütchen im Zickzack mit 5 m Abstand. Am Ende wartet eine Partnerin 10 m entfernt.',
    steps: [
      'Auf jedes Hütchen zulaufen, mit dem äusseren Fuss abdrücken und die Seite wechseln.',
      'Gleichzeitig den Stock vor dem Gesicht auf die neue Seite ziehen.',
      'Nach dem letzten Hütchen im Lauf mit der aktuellen Hand passen.',
      'Die Fängerin macht den Lauf in die Gegenrichtung.'
    ],
    coaching: [
      'Der Stock geht eng am Körper vorbei, nicht weit ausholen.',
      'Tempo verändern: langsam hinein, schnell hinaus.',
      'Den Körper zwischen Hütchen und Ball halten.'
    ],
    variations: [
      'Statt Handwechsel eine Rolle mit dem Rücken zum Hütchen.',
      'Statt Hütchen passive Verteidigerinnen.'
    ],
    video: '',
    search: 'women\'s lacrosse switching hands drill'
  },
  {
    id: 'w-st-schulter',
    name: 'Pass in den Lauf über die Schulter',
    positions: ['alle'],
    category: 'stick',
    duration: 8,
    level: 'alle',
    minPlayers: 4,
    needsGoalie: false,
    equipment: ['Bälle'],
    summary: 'Der Pass kommt von hinten in den Lauf. Genau das brauchst du beim Klären und im Fast Break.',
    setup: 'Eine Passgeberin an der Torlinie, die Läuferinnen in einer Reihe neben ihr. Laufweg Richtung Restraining Line.',
    steps: [
      'Die Läuferin startet im Sprint und schaut nach 10 m über die Schulter zurück.',
      'Die Passgeberin spielt hoch und vor die Läuferin.',
      'Die Läuferin fängt mit dem Stock vor dem Körper, ohne langsamer zu werden.',
      'Drei Mal über rechts, drei Mal über links, dann Rollen tauschen.'
    ],
    coaching: [
      'Nur der Kopf dreht sich, Hüfte und Füsse laufen geradeaus weiter.',
      'Den Stock früh zeigen: hoch und vor dem Körper.',
      'Passgeberin: lieber etwas zu weit als in den Rücken.'
    ],
    variations: [
      'Eine Verteidigerin läuft hinterher.',
      'Nach dem Fangen Abschluss auf das andere Tor.'
    ],
    video: '',
    search: 'women\'s lacrosse over the shoulder catch drill'
  },
  {
    id: 'w-st-fernpass',
    name: 'Lange Pässe von Linie zu Linie',
    positions: ['alle'],
    category: 'stick',
    duration: 8,
    level: 'alle',
    minPlayers: 4,
    needsGoalie: false,
    equipment: ['Bälle'],
    summary: 'Genaue Pässe über 20 bis 30 m, damit der Ball schneller ist als jede Verteidigerin.',
    setup: 'Zwei Gruppen stehen sich mit 20 m Abstand gegenüber. Ein Ball pro Paar.',
    steps: [
      'Zehn lange Pässe im Stand mit ganzem Schwung aus Schulter und Hüfte.',
      'Zehn Pässe nach drei Anlaufschritten.',
      'Auf 25–30 m vergrössern.',
      'Zum Schluss läuft die Fängerin quer, der Ball geht in den Lauf.'
    ],
    coaching: [
      'Seitlich stehen, hintere Schulter zurück, dann aus den Beinen heraus passen.',
      'Stockkopf zeigt am Ende auf das Ziel.',
      'Flache, schnelle Pässe statt hoher Bogen.'
    ],
    variations: [
      'Mit der schwächeren Hand auf 15 m.',
      'Über drei Stationen das ganze Feld entlang: Wie schnell ist der Ball am anderen Tor?'
    ],
    video: '',
    search: 'women\'s lacrosse long passes drill'
  },
  {
    id: 'w-st-dreieck',
    name: 'Schnelles Dreieck am Torkreis',
    positions: ['alle'],
    category: 'stick',
    duration: 8,
    level: 'fortgeschritten',
    minPlayers: 3,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor'],
    summary: 'Kurze, schnelle Pässe rund um den Torkreis. Schult den Blick und die Hände auf engem Raum.',
    setup: 'Drei Spielerinnen um den Torkreis: eine hinter dem Tor, zwei vorne links und rechts.',
    steps: [
      'Den Ball im Dreieck laufen lassen, höchstens ein Cradle pro Kontakt.',
      'Nach zehn Pässen die Richtung wechseln.',
      'Danach ohne Cradle direkt weiterspielen.',
      'Auf Zuruf schliesst die Spielerin mit Ball ab, alle rücken eine Position weiter.'
    ],
    coaching: [
      'Stockkopf oben und spielbereit, bevor der Ball kommt.',
      'Niemand tritt auf oder in den Torkreis.',
      'Vor dem Fangen wissen, wohin der nächste Pass geht.'
    ],
    variations: [
      'Eine Verteidigerin in der Mitte stört die Passwege.',
      'Wettkampf: meiste Pässe in 60 Sekunden.'
    ],
    video: '',
    search: 'women\'s lacrosse quick stick drill crease'
  },
  {
    id: 'w-st-unter-druck',
    name: 'Passen unter Druck im Viereck',
    positions: ['alle'],
    category: 'stick',
    duration: 10,
    level: 'alle',
    minPlayers: 5,
    needsGoalie: false,
    equipment: ['Bälle', 'Hütchen'],
    summary: 'Drei gegen zwei auf engem Raum: den Ball schützen, freilaufen und im richtigen Moment abspielen.',
    setup: 'Viereck von 12 × 12 m. Drei Spielerinnen mit Ball gegen zwei Verteidigerinnen.',
    steps: [
      'Die drei halten den Ball so lange wie möglich im Viereck.',
      'Fünf Pässe in Folge geben einen Punkt.',
      'Nach Ballverlust oder 60 Sekunden wechseln zwei Spielerinnen in die Verteidigung.',
      'Vier bis sechs Runden.'
    ],
    coaching: [
      'Beim Passen einen Schritt weg vom Druck machen.',
      'Wer ohne Ball ist, zeigt sich im freien Passweg und ruft.',
      'Verteidigung: Stock im Passweg, Füsse in Bewegung, kein Schieben.'
    ],
    variations: [
      'Vier gegen drei in einem grösseren Feld.',
      'Nur ein Cradle nach dem Fangen erlaubt.'
    ],
    video: '',
    search: 'women\'s lacrosse keep away small sided passing under pressure'
  },
  {
    id: 'w-st-self-start',
    name: 'Self-Start: Pfiff, Stand, weiter',
    positions: ['alle'],
    category: 'stick',
    duration: 8,
    level: 'alle',
    minPlayers: 4,
    needsGoalie: false,
    equipment: ['Bälle'],
    summary: 'Nach einem Foul ausserhalb des Torraums darfst du ohne weiteren Pfiff weiterspielen. Wer das schnell macht, hat freie Bahn.',
    setup: 'Paare im Mittelfeld, eine Spielerin mit Ball, eine Verteidigerin. Coach mit Pfeife.',
    steps: [
      'Die Spielerin läuft mit Ball, die Verteidigerin begleitet sie.',
      'Auf Pfiff: am Ort des Fouls mit beiden Füssen stehen, Ball im Stock.',
      'Die Verteidigerin macht den geforderten Abstand von 4 m.',
      'Sobald sie steht, startet die Ballträgerin selbst: antreten oder passen.',
      'Nach vier Durchgängen Rollen tauschen.'
    ],
    coaching: [
      'Wirklich kurz stillstehen, sonst wird der Start zurückgepfiffen.',
      'Schon während des Stehens den Blick nach vorne richten.',
      'Verteidigung: Beim Pfiff sofort zurück, dann neu annehmen.',
      'Nahe am Tor, nach einem Timeout und nach einem Foul an der Restraining Line gilt der Self-Start nicht.'
    ],
    variations: [
      'Zwei gegen zwei: Die Mitspielerin schneidet, sobald der Pfiff kommt.',
      'Als Regel in jedes Trainingsspiel einbauen.'
    ],
    video: '',
    search: 'women\'s lacrosse self start drill'
  },

  /* ============================== ATTACK-TECHNIK ============================== */
  {
    id: 'w-at-freie-position',
    name: 'Freie Position: Schuss vom 11-m-Bogen',
    positions: ['attack'],
    category: 'technik',
    duration: 12,
    level: 'alle',
    minPlayers: 3,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor'],
    summary: 'Der wichtigste Standard im Frauenlacrosse: Start auf Pfiff von einer Markierung auf dem 11-m-Bogen und platzierter Abschluss.',
    setup: 'Je eine kurze Reihe hinter den fünf mittleren Markierungen auf dem 11-m-Bogen. Goalie im Tor oder Ziele in den Ecken.',
    steps: [
      'Mit beiden Füssen an der Markierung stehen, Ball im Stock, Blick aufs Tor.',
      'Auf Pfiff explosiv starten, der erste Schritt geht Richtung Tor.',
      'Nach drei bis vier Schritten aus 6–7 m schiessen, ohne abzubremsen.',
      'Die nächste Markierung ist an der Reihe. Danach rutschen alle eine Markierung weiter.',
      'Jede schiesst zwei Mal von jeder Markierung.'
    ],
    coaching: [
      'Vor dem Pfiff ist klar, welche Ecke du nimmst.',
      'Stock beim Start vor den Körper ziehen, weg von der Verteidigerin daneben.',
      'Von aussen auf die lange Ecke oder tief schiessen, aus der Mitte sind beide Ecken offen.',
      'Den Torkreis weder vor noch nach dem Schuss betreten.'
    ],
    variations: [
      'Mit Punkten: Ecke oben 2, Ecke unten 1.',
      'Eine Verteidigerin startet von der Markierung nebenan.'
    ],
    video: '',
    search: 'women\'s lacrosse free position shot drill'
  },
  {
    id: 'w-at-freie-position-wahl',
    name: 'Freie Position: schiessen, ziehen oder abspielen',
    positions: ['attack'],
    category: 'technik',
    duration: 12,
    level: 'fortgeschritten',
    minPlayers: 5,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor'],
    summary: 'Nach dem Pfiff entscheidet die Schützin: freier Schuss, an der Verteidigerin vorbei oder Pass zur Mitspielerin.',
    setup: 'Schützin an der mittleren Markierung, je eine Verteidigerin an den Markierungen links und rechts davon. Eine zweite Angreiferin wartet am 15-m-Bogen.',
    steps: [
      'Auf Pfiff starten alle gleichzeitig.',
      'Kommt keine Verteidigerin rechtzeitig: direkt schiessen.',
      'Kommt eine von der Seite: antäuschen und auf die andere Seite ziehen.',
      'Kommen beide: Pass zur zweiten Angreiferin, die in die Lücke schneidet.',
      'Nach fünf Versuchen wechseln.'
    ],
    coaching: [
      'Kopf hoch beim ersten Schritt. Die Entscheidung fällt früh.',
      'Steht eine Verteidigerin im Schussweg, wird nicht geschossen: Das ist gefährlich und wird abgepfiffen.',
      'Die zweite Angreiferin startet erst, wenn die Verteidigerin sich löst.'
    ],
    variations: [
      'Start von den äusseren Markierungen.',
      'Coach zeigt den Verteidigerinnen verdeckt an, wer stört.'
    ],
    video: '',
    search: 'women\'s lacrosse 8 meter options free position attack'
  },
  {
    id: 'w-at-dodges',
    name: 'Dodge-Schule: Tempo, Seitenwechsel, Rolle',
    positions: ['attack'],
    category: 'technik',
    duration: 12,
    level: 'alle',
    minPlayers: 3,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor', 'Hütchen'],
    summary: 'Drei Wege an der Verteidigerin vorbei, zuerst am Hütchen und dann gegen eine Mitspielerin.',
    setup: 'Drei Bahnen Richtung Tor. In jeder Bahn steht ein Hütchen auf 12 m und ein zweites auf 8 m.',
    steps: [
      'Tempowechsel: langsam anlaufen, am Hütchen in drei Schritten voll beschleunigen.',
      'Seitenwechsel: nach links antäuschen, Stock vor dem Gesicht wechseln, rechts vorbei.',
      'Rolle: Fuss vor das Hütchen setzen, über den Rücken drehen, der Stock bleibt eng am Körper.',
      'Nach jedem Dodge Abschluss aus etwa 6 m.',
      'In der zweiten Hälfte ersetzt eine halbaktive Verteidigerin das erste Hütchen.'
    ],
    coaching: [
      'Auf die Verteidigerin zulaufen und sie zum Stehen bringen, erst dann gehen.',
      'Der erste Schritt nach dem Dodge ist der schnellste.',
      'Nicht mit der Schulter oder dem freien Arm wegdrücken: Ward und Charge sind Fouls.'
    ],
    variations: [
      'Coach ruft die Dodge-Art erst im letzten Moment.',
      'Zwei Dodges nacheinander kombinieren.'
    ],
    video: '',
    search: 'women\'s lacrosse dodging drills'
  },
  {
    id: 'w-at-schussfenster',
    name: 'Schussfenster erkennen',
    positions: ['attack'],
    category: 'technik',
    duration: 10,
    level: 'alle',
    minPlayers: 4,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor', 'Tennisbälle'],
    summary: 'Schiessen nur, wenn der Weg zum Tor frei ist. Trainiert den Blick vor dem Schuss und schützt die Mitspielerinnen.',
    setup: 'Schützin am 11-m-Bogen, seitlich daneben eine Verteidigerin. Passgeberin hinter dem Tor. Gespielt wird mit Tennisbällen.',
    steps: [
      'Die Passgeberin spielt zur Schützin.',
      'Während des Passes bleibt die Verteidigerin aussen oder tritt in den Schussweg.',
      'Weg frei: direkt schiessen.',
      'Weg zu: Ball halten, einen Schritt zur Seite ziehen oder zurückpassen.',
      'Acht Pässe, dann wechseln.'
    ],
    coaching: [
      'Vor dem Fangen einmal zum Tor schauen, nach dem Fangen noch einmal.',
      'Wer mit einer Verteidigerin im Schussweg schiesst, gefährdet sie. Ohne Helm gilt: im Zweifel nicht schiessen.',
      'Zwei schnelle Schritte zur Seite öffnen oft ein neues Fenster.'
    ],
    variations: [
      'Zwei Schützinnen nebeneinander: Ist der Weg zu, geht der Ball quer.',
      'Mit richtigem Ball, sobald alle sicher entscheiden. Die Verteidigerin bleibt dann immer aussen.'
    ],
    video: '',
    search: 'women\'s lacrosse shooting space attack decision drill'
  },
  {
    id: 'w-at-cuts',
    name: 'Freilaufen: drei Cuts zum Ball',
    positions: ['attack'],
    category: 'technik',
    duration: 10,
    level: 'alle',
    minPlayers: 4,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor', 'Hütchen'],
    summary: 'V-Cut, Back-Cut und Schnitt von der schwachen Seite: So kommst du frei, bevor der Ball kommt.',
    setup: 'Passgeberin am linken 15-m-Bogen, die Schneiderinnen in einer Reihe rechts oben. Hütchen markieren die Stelle für den Richtungswechsel.',
    steps: [
      'V-Cut: vom Ball weg laufen, am Hütchen scharf umdrehen und zum Ball kommen.',
      'Back-Cut: zum Ball antäuschen, dann hinter dem Rücken der Verteidigerin zum Tor.',
      'Schnitt von der schwachen Seite: quer vor dem Tor durch die Mitte.',
      'Nach dem Fangen höchstens zwei Schritte bis zum Abschluss.',
      'Wer geschossen hat, holt einen Ball und wird Passgeberin.'
    ],
    coaching: [
      'Langsam weg, schnell zum Ball: Der Tempowechsel macht dich frei.',
      'Stock hoch als Ziel, weg von der Verteidigerin.',
      'Blickkontakt mit der Passgeberin, erst dann schneiden.'
    ],
    variations: [
      'Mit Verteidigerin, die zuerst nur begleitet und dann voll verteidigt.',
      'Zwei Schneiderinnen starten nacheinander: Die zweite nutzt die Lücke der ersten.'
    ],
    video: '',
    search: 'women\'s lacrosse cutting drills'
  },
  {
    id: 'w-at-feed-hinten',
    name: 'Zuspiele von hinter dem Tor',
    positions: ['attack'],
    category: 'technik',
    duration: 12,
    level: 'alle',
    minPlayers: 4,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor'],
    summary: 'Von hinten ist das Spiel am schwersten zu verteidigen: Die Verteidigerinnen sehen nie Ball und Gegnerin zugleich.',
    setup: 'Passgeberin 5 m hinter dem Tor, zwei Reihen Schneiderinnen am 11-m-Bogen.',
    steps: [
      'Die Passgeberin bewegt sich mit Ball hin und her.',
      'Läuft sie nach rechts, startet die linke Reihe Richtung Tor und umgekehrt.',
      'Zuspiel zwischen Ohr und Schulter der Schneiderin, Abschluss innert zwei Schritten.',
      'Nach zehn Zuspielen die Passgeberin wechseln.'
    ],
    coaching: [
      'Beim Passen Abstand zum Tor halten, damit der Ball über die Latte und am Pfosten vorbei kommt.',
      'Die Füsse bleiben in Bewegung, der Kopf ist oben.',
      'Die Schneiderin stoppt vor dem Torkreis oder läuft seitlich daran vorbei.'
    ],
    variations: [
      'Verteidigerin auf der Passgeberin.',
      'Die Schneiderin gibt auf die zweite Reihe weiter, statt selbst zu schiessen.'
    ],
    video: '',
    search: 'women\'s lacrosse feeding from behind the goal drill'
  },
  {
    id: 'w-at-kreis-rolle',
    name: 'Angriff von der verlängerten Torlinie',
    positions: ['attack'],
    category: 'technik',
    duration: 12,
    level: 'fortgeschritten',
    minPlayers: 3,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor'],
    summary: 'Von hinten um den Torkreis herum zum Abschluss, mit Rolle nach innen, wenn die Verteidigerin zu weit läuft.',
    setup: 'Zwei Reihen hinter dem Tor links und rechts. Eine Verteidigerin steht auf Höhe der Torlinie.',
    steps: [
      'Mit Tempo von hinten Richtung Torlinie laufen, Stock auf der Aussenseite.',
      'Ist die Verteidigerin zu spät: eng am Kreis vorbei und auf Torhöhe abschliessen.',
      'Läuft sie zu weit vor: Fuss setzen, über den Rücken nach innen rollen und sofort schiessen.',
      'Seiten abwechseln, jede Seite sechs Mal.'
    ],
    coaching: [
      'Abstand zum Torkreis einplanen: Schon die Linie zählt als betreten.',
      'Erst auf Höhe der Torlinie wird der Winkel gut. Davor nicht schiessen.',
      'Stock bei der Rolle eng am Körper, aber nicht angedrückt.'
    ],
    variations: [
      'Eine Mitspielerin am kurzen Pfosten für das Abspiel.',
      'Erst passiv, dann halbaktiv, dann voll verteidigen.'
    ],
    video: '',
    search: 'women\'s lacrosse crease roll drill attack from behind'
  },
  {
    id: 'w-at-block',
    name: 'Legaler Block und Abrollen',
    positions: ['attack'],
    category: 'technik',
    duration: 12,
    level: 'fortgeschritten',
    minPlayers: 4,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor'],
    summary: 'Den Block (Pick) so stellen, dass er erlaubt ist, und danach selbst zum Tor gehen.',
    setup: 'Ballträgerin und Verteidigerin am 15-m-Bogen, eine zweite Angreiferin 5 m daneben. Passgeberin hinter dem Tor.',
    steps: [
      'Die zweite Angreiferin stellt sich ins Blickfeld der Verteidigerin und steht still.',
      'Die Ballträgerin wartet, bis der Block steht, und läuft dann ganz eng daran vorbei.',
      'Die Blockerin dreht sich zum Ball auf und schneidet zum Tor.',
      'Ballträgerin entscheidet: selbst schiessen oder zur Blockerin abspielen.',
      'Nach vier Versuchen Rollen tauschen.'
    ],
    coaching: [
      'Erlaubt ist der Block nur, wenn die Verteidigerin ihn sehen und noch ausweichen kann.',
      'Füsse schulterbreit, Stock am eigenen Körper, keine Bewegung in die Gegnerin und kein Kontakt.',
      'Schulter an Schulter am Block vorbei, sonst kommt die Verteidigerin durch.'
    ],
    variations: [
      'Zwei gegen zwei: Die zweite Verteidigerin darf wechseln.',
      'Block ohne Ball auf der schwachen Seite.'
    ],
    video: '',
    search: 'women\'s lacrosse legal pick and roll drill'
  },
  {
    id: 'w-at-schuss-lauf',
    name: 'Schuss aus dem Lauf',
    positions: ['attack'],
    category: 'technik',
    duration: 12,
    level: 'alle',
    minPlayers: 2,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor'],
    summary: 'Schiessen ohne abzubremsen: hoch, auf Hüfthöhe und als Aufsetzer, mit beiden Händen.',
    setup: 'Zwei Reihen links und rechts auf 18 m. Die Schützinnen laufen abwechselnd Richtung Tor.',
    steps: [
      'Anlaufen, Schuss aus 8–9 m über die starke Seite. Fünf Mal hoch.',
      'Fünf Mal auf Hüfthöhe, fünf Mal als Aufsetzer kurz vor der Torlinie.',
      'Dieselbe Serie mit der anderen Hand.',
      'Zum Schluss wählt jede Schützin frei, wohin sie schiesst.'
    ],
    coaching: [
      'Vorderer Fuss zeigt zum Tor, Hüfte und Schulter drehen mit.',
      'Arme weg vom Körper, langer Weg des Stockkopfs.',
      'Der Schuss wird nach vorne abgeschlossen, nicht um den Körper herum: Niemand darf vom Stock getroffen werden.'
    ],
    variations: [
      'Nach einem Pass von der Seite oder von hinten.',
      'Zielschiessen mit Punkten für jede Ecke.'
    ],
    video: '',
    search: 'women\'s lacrosse shooting on the run drill'
  },
  {
    id: 'w-at-nah',
    name: 'Abschluss am Torkreis',
    positions: ['attack'],
    category: 'technik',
    duration: 10,
    level: 'alle',
    minPlayers: 3,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor'],
    summary: 'Aus kurzer Distanz zählen Ruhe und Täuschung, nicht die Härte.',
    setup: 'Schützin 4–5 m vor dem Tor, Passgeberinnen links und rechts neben dem Torkreis.',
    steps: [
      'Pass von links, fangen und sofort platziert abschliessen.',
      'Pass von rechts, einmal antäuschen, dann in die andere Ecke.',
      'Pass von hinten, über die Schulter drehen und tief abschliessen.',
      'Serie von zehn Bällen, dann wechseln.'
    ],
    coaching: [
      'Stock bleibt oben und vor dem Körper, nicht weit ausholen.',
      'Auf die Goalie schauen: Geht sie runter, schiess hoch.',
      'Nach dem Schuss vor dem Torkreis stoppen.'
    ],
    variations: [
      'Eine Verteidigerin stört mit aktiven Füssen von der Seite.',
      'Wettkampf gegen die Goalie: Wer hat zuerst fünf Punkte?'
    ],
    video: '',
    search: 'women\'s lacrosse close range finishing drill fakes'
  },
  {
    id: 'w-at-neu-ansetzen',
    name: 'Rausziehen und neu ansetzen',
    positions: ['attack'],
    category: 'technik',
    duration: 10,
    level: 'fortgeschritten',
    minPlayers: 4,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor', 'Hütchen'],
    summary: 'Wenn der erste Dodge nicht reicht: Ball in Sicherheit bringen, Raum schaffen und sofort wieder angreifen.',
    setup: 'Eins gegen eins am 15-m-Bogen, eine zweite Verteidigerin wartet in der Mitte.',
    steps: [
      'Die Angreiferin zieht zum Tor und wird gestoppt oder gedoppelt.',
      'Drei schnelle Schritte zurück und zur Seite, der Stock ist weg vom Druck.',
      'Sobald die Verteidigerinnen stehen, sofort in die Lücke angreifen.',
      'Abschluss oder Pass nach spätestens zehn Sekunden.'
    ],
    coaching: [
      'Nicht in zwei Verteidigerinnen hineinlaufen.',
      'Beim Rückzug den Kopf heben: Wer ist frei geworden?',
      'Der zweite Antritt ist schneller als der erste.'
    ],
    variations: [
      'Eine Mitspielerin bietet sich beim Rückzug als Ausweg an.',
      'Coach zählt laut von acht herunter.'
    ],
    video: '',
    search: 'women\'s lacrosse re-dodge drill'
  },
  {
    id: 'w-at-1v1',
    name: '1 gegen 1 vom Bogen',
    positions: ['attack', 'defense'],
    category: 'technik',
    duration: 12,
    level: 'alle',
    minPlayers: 4,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor'],
    summary: 'Das direkte Duell aus vier Startpositionen, mit den Regeln des Torraums.',
    setup: 'Startpunkte: oben, links, rechts und hinter dem Tor. Je ein Paar, Coach mit Bällen und Pfeife.',
    steps: [
      'Die Verteidigerin passt zur Angreiferin und läuft sofort an.',
      'Die Angreiferin hat acht Sekunden Zeit bis zum Abschluss.',
      'Bei einem Foul der Verteidigerin: freie Position von der nächsten Markierung.',
      'Nach dem Durchgang beginnt das Paar am nächsten Startpunkt. Danach Rollen tauschen.'
    ],
    coaching: [
      'Angriff: mit Plan starten, zum Beispiel über die starke Hand und mit Rolle als zweite Möglichkeit.',
      'Verteidigung: Füsse vor Stock, Richtung Seite drängen.',
      'Beide: Auf Pfiff sofort anhalten.'
    ],
    variations: [
      'Punkte zählen: Tor 1, Ballgewinn 1, Foul der Verteidigung 1 für den Angriff.',
      'Aus dem Spielfluss mit einem Pass von der Seite.'
    ],
    video: '',
    search: 'women\'s lacrosse 1v1 drill'
  },

  /* ============================== DEFENSE-TECHNIK ============================== */
  {
    id: 'w-de-anlaufen',
    name: 'Anlaufen, stoppen, begleiten',
    positions: ['defense'],
    category: 'technik',
    duration: 10,
    level: 'alle',
    minPlayers: 2,
    needsGoalie: false,
    equipment: ['Bälle', 'Hütchen'],
    summary: 'Die Grundlage jeder Verteidigung: schnell zur Ballträgerin, unter Kontrolle ankommen und vor ihr bleiben.',
    setup: 'Verteidigerin am 11-m-Bogen, Angreiferin 8 m weiter aussen.',
    steps: [
      'Die Angreiferin bekommt den Pass, die Verteidigerin startet mit dem Pass.',
      'Die letzten zwei Meter in kurzen Schritten abbremsen.',
      'In einem leichten Bogen von der Mitte her ankommen, damit der direkte Weg zum Tor zu ist.',
      'Angreiferin zieht zur Seite, Verteidigerin begleitet sie fünf Sekunden lang.',
      'Je sechs Durchgänge, dann wechseln.'
    ],
    coaching: [
      'Eine Stocklänge Abstand, Knie gebeugt, Stock aufrecht im Schuss- und Passweg.',
      'Hüfte öffnen und mitlaufen statt rückwärts stolpern.',
      'Nie geradeaus in den Schussweg laufen: Die Schützin darf sonst nicht gefahrlos schiessen und es gibt Foul.'
    ],
    variations: [
      'Coach zeigt, auf welche Seite gelenkt wird.',
      'Nach zehn Sekunden ohne Durchbruch gibt es einen Punkt.'
    ],
    video: '',
    search: 'women\'s lacrosse defense approach breakdown drill'
  },
  {
    id: 'w-de-fuesse',
    name: 'Verteidigen ohne Stock',
    positions: ['defense'],
    category: 'technik',
    duration: 8,
    level: 'alle',
    minPlayers: 2,
    needsGoalie: false,
    equipment: ['Bälle', 'Hütchen'],
    summary: 'Ohne Stock in der Hand bleibt nur eines: mit den Füssen arbeiten. Danach fällt das Verteidigen mit Stock leichter.',
    setup: 'Bahn von 8 m Breite und 15 m Länge. Die Verteidigerin hält die Hände vor der Brust oder auf dem Rücken.',
    steps: [
      'Die Angreiferin versucht mit Ball, über die hintere Linie zu kommen.',
      'Die Verteidigerin bleibt zwischen ihr und der Linie und lenkt sie zur Seite.',
      'Wer die Angreiferin über die Seitenlinie drängt, gewinnt, ohne zu schieben.',
      'Nach vier Läufen Rollen tauschen. Letzte Runde mit Stock.'
    ],
    coaching: [
      'Der Bauch bleibt vor der Ballträgerin: Wer nur noch die Schulter davor hat, ist zu spät.',
      'Drop Step: den hinteren Fuss öffnen, sobald die Richtung wechselt.',
      'Ruhige Arme. Schieben und Festhalten sind Fouls.'
    ],
    variations: [
      'Schmalere Bahn für Einsteigerinnen, breitere für Fortgeschrittene.',
      'Angreiferin darf eine Rolle machen.'
    ],
    video: '',
    search: 'women\'s lacrosse defensive footwork no stick drill'
  },
  {
    id: 'w-de-check',
    name: 'Kontrollierter Check',
    positions: ['defense'],
    category: 'technik',
    duration: 10,
    level: 'fortgeschritten',
    minPlayers: 2,
    needsGoalie: false,
    equipment: ['Bälle'],
    summary: 'Kurz antippen, sofort lösen: So kommt der Ball heraus, ohne dass es ein Foul gibt.',
    setup: 'Paare ohne Tempo, Ballträgerin cradelt am Ort. Danach im Gehen und im Lauf.',
    steps: [
      'Am Ort: auf die Ecke des Stockkopfs tippen und den eigenen Stock sofort zurückziehen. 10 Mal.',
      'Im Gehen: den Moment abwarten, in dem der Stock vor den Körper kommt.',
      'Im Lauf auf gleicher Höhe: ein Check, dann wieder Position halten.',
      'Fällt der Ball, nehmen ihn beide als Ground Ball auf.'
    ],
    coaching: [
      'Nur vom Kopf weg checken. Rund um den Kopf der Gegnerin bleibt der Stock weg.',
      'Aus dem Handgelenk, kein Ausholen und kein Schlag quer über den Körper.',
      'Zuerst die Position, dann der Check. Wer hinterherläuft, checkt nicht.'
    ],
    variations: [
      'Coach nennt die Zahl der erlaubten Checks.',
      'Ballträgerin wechselt die Hand, der Check kommt genau in diesem Moment.'
    ],
    video: '',
    search: 'women\'s lacrosse checking technique drill legal check'
  },
  {
    id: 'w-de-drei-sekunden',
    name: 'Drei Sekunden: rein, zählen, raus',
    positions: ['defense'],
    category: 'technik',
    duration: 10,
    level: 'alle',
    minPlayers: 6,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor', 'Leibchen'],
    summary: 'Vor dem Tor aushelfen, ohne den Drei-Sekunden-Pfiff zu kassieren: Das Timing wird zur Gewohnheit.',
    setup: 'Drei Angreiferinnen am 15-m-Bogen, drei Verteidigerinnen im 11-m-Fächer.',
    steps: [
      'Der Angriff passt den Ball langsam im Bogen.',
      'Wer nicht am Ball ist, rückt in den Fächer ein und zählt laut: eins, zwei, raus.',
      'Vor drei entweder eine Gegnerin auf Stocklänge decken oder mit einem Fuss aus dem Fächer treten.',
      'Die Coach pfeift jede Verletzung sofort. Danach freie Position für den Angriff.',
      'Nach drei Minuten schneidet der Angriff zusätzlich durch die Mitte.'
    ],
    coaching: [
      'Ein Fuss ausserhalb genügt, dann beginnt das Zählen neu.',
      'Gegnerin auf Stocklänge heisst: wirklich bewachen, nicht nur in der Nähe stehen.',
      'Laut sprechen. Auch die Goalie zählt mit.'
    ],
    variations: [
      'Fünf gegen fünf.',
      'Jeder Pfiff kostet die Verteidigung einen Punkt, jede Minute ohne Pfiff gibt einen.'
    ],
    video: '',
    search: 'women\'s lacrosse 3 seconds defense drill'
  },
  {
    id: 'w-de-schussraum',
    name: 'Den Schussraum richtig anlaufen',
    positions: ['defense'],
    category: 'technik',
    duration: 10,
    level: 'alle',
    minPlayers: 4,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor', 'Hütchen'],
    summary: 'Wer ungedeckt im Schussweg steht, macht ein Foul und bringt sich in Gefahr. Geübt wird der Weg von der Seite.',
    setup: 'Zwei Angreiferinnen am 11-m-Bogen, zwei Verteidigerinnen in der Mitte. Ein Dreieck aus Hütchen zeigt den Schussweg vom Ball zu den Pfosten. Es wird nicht geschossen.',
    steps: [
      'Der Ball wird quer gepasst.',
      'Die zuständige Verteidigerin läuft neben dem Dreieck an, nicht mitten hindurch.',
      'Auf Stocklänge bei der Ballträgerin angekommen, darf sie vor ihr stehen.',
      'Die zweite Verteidigerin räumt gleichzeitig den Schussweg.',
      'Nach jedem Pass das Dreieck neu vorstellen. Zehn Pässe, dann wechseln.'
    ],
    coaching: [
      'Immer wissen: Wo ist der Ball, wo sind die Pfosten?',
      'Seitlich hinaus, dann nach vorne. Ein Schritt reicht oft.',
      'Nahe an der Gegnerin ist erlaubt, im leeren Raum dazwischen nicht.'
    ],
    variations: [
      'Vier gegen vier ohne Schuss: Der Angriff ruft „Schuss“, wenn der Weg frei wäre.',
      'Coach stoppt mit Pfiff, alle schauen, wer im Schussweg steht.'
    ],
    video: '',
    search: 'women\'s lacrosse shooting space defense drill'
  },
  {
    id: 'w-de-freie-position',
    name: 'Freie Position verteidigen',
    positions: ['defense'],
    category: 'technik',
    duration: 12,
    level: 'alle',
    minPlayers: 5,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor'],
    summary: 'Nach dem Pfiff zählt der erste Schritt: Zwei Verteidigerinnen nehmen der Schützin Winkel und Zeit.',
    setup: 'Schützin an einer Markierung des 11-m-Bogens, Verteidigerinnen an den Markierungen links und rechts davon. Das Foul gehört zur dritten, sie steht 4 m hinter der Schützin.',
    steps: [
      'Alle stehen still und sind startbereit, Stock auf der Seite der Schützin.',
      'Auf Pfiff starten beide zum Punkt vor der Schützin, nicht zur Markierung, wo sie steht.',
      'Die nähere stellt den Weg zu, die andere deckt die Rückseite.',
      'Die dritte holt auf und übernimmt die frei gewordene Angreiferin.',
      'Nach vier Starts rücken alle weiter.'
    ],
    coaching: [
      'Auf den Pfiff reagieren, nicht auf die Bewegung der Schützin.',
      'In den Weg laufen und auf Stocklänge ankommen, nicht von hinten schlagen.',
      'Wer zu spät ist, läuft aus dem Schussweg und sichert den Abpraller.'
    ],
    variations: [
      'Alle Markierungen der Reihe nach, auch aussen.',
      'Schützin darf auch abspielen.'
    ],
    video: '',
    search: 'women\'s lacrosse defending free position 8 meter'
  },
  {
    id: 'w-de-cutter',
    name: 'Schnittläuferinnen begleiten',
    positions: ['defense'],
    category: 'technik',
    duration: 10,
    level: 'alle',
    minPlayers: 4,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor'],
    summary: 'Ball und Gegnerin gleichzeitig im Blick behalten und den Pass in die Mitte verhindern.',
    setup: 'Passgeberin links am 15-m-Bogen, Angreiferin und Verteidigerin auf der rechten Seite.',
    steps: [
      'Die Verteidigerin steht im Dreieck zwischen Ball, Gegnerin und Tor.',
      'Die Angreiferin schneidet durch die Mitte, die Verteidigerin läuft auf der Ballseite mit.',
      'Stock in den Passweg halten, bis der Schnitt vorbei ist.',
      'Kommt der Pass trotzdem, sofort auf Verteidigung am Ball wechseln.',
      'Acht Schnitte, dann wechseln.'
    ],
    coaching: [
      'Kopf drehen, ein Arm zeigt zum Ball und einer zur Gegnerin.',
      'Früh losgehen: Wer wartet, läuft hinterher.',
      'Den Weg besetzen ist erlaubt, festhalten oder schieben nicht.'
    ],
    variations: [
      'Zwei Schnitte direkt nacheinander.',
      'Passgeberin hinter dem Tor, damit der Blick wandern muss.'
    ],
    video: '',
    search: 'women\'s lacrosse defending cutters drill'
  },
  {
    id: 'w-de-crash',
    name: 'Aushelfen und nachrücken (Crash)',
    positions: ['defense'],
    category: 'technik',
    duration: 12,
    level: 'fortgeschritten',
    minPlayers: 6,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor', 'Leibchen'],
    summary: 'Ist eine Mitspielerin geschlagen, hilft die nächste sofort und die übernächste deckt die Lücke.',
    setup: 'Drei gegen drei vor dem Tor. Die Angreiferin am Ball startet mit einem Schritt Vorsprung.',
    steps: [
      'Die Ballträgerin zieht zum Tor, ihre Verteidigerin ist absichtlich zu spät.',
      'Die nächste ruft „Ich hab Ball“ und stellt sich auf Stocklänge vor die Ballträgerin.',
      'Die dritte rückt in die Mitte und deckt die gefährlichere der beiden freien Angreiferinnen.',
      'Die geschlagene Verteidigerin läuft zum Tor zurück und nimmt die übrig gebliebene.',
      'Weiterspielen bis zum Abschluss oder Ballgewinn.'
    ],
    coaching: [
      'Früh losgehen: Die Hilfe kommt, bevor die Ballträgerin im 11-m-Fächer ist.',
      'Von der Seite kommen und den Schussweg nicht leer durchqueren.',
      'Der Ruf kommt vor dem Schritt.'
    ],
    variations: [
      'Vier gegen vier.',
      'Hilfe bewusst von der Seite, von der keine Schützin droht.'
    ],
    video: '',
    search: 'women\'s lacrosse crash slide defense drill'
  },
  {
    id: 'w-de-doppeln',
    name: 'Doppeln an der Seitenlinie',
    positions: ['defense'],
    category: 'technik',
    duration: 10,
    level: 'fortgeschritten',
    minPlayers: 4,
    needsGoalie: false,
    equipment: ['Bälle', 'Hütchen'],
    summary: 'Zwei Verteidigerinnen nehmen der Ballträgerin den Raum. Die Linie hilft als dritte mit.',
    setup: 'Viereck von 15 × 15 m an der Seitenlinie. Eine Ballträgerin, zwei Verteidigerinnen, eine Anspielerin ausserhalb.',
    steps: [
      'Die erste Verteidigerin lenkt die Ballträgerin zur Linie.',
      'Sobald sie den Rücken dreht oder den Kopf senkt, kommt die zweite von der Innenseite.',
      'Beide stehen auf Stocklänge, Füsse eng beieinander, Stöcke hoch im Passweg.',
      'Die Ballträgerin hat fünf Sekunden, um zur Anspielerin zu passen.',
      'Nach drei Versuchen rotieren.'
    ],
    coaching: [
      'Keine Lücke zwischen den beiden Körpern lassen.',
      'Geduld: Der Fehler kommt von selbst. Kein wildes Checken.',
      'Die zweite wählt den Moment, nicht die Ballträgerin.'
    ],
    variations: [
      'Hinter dem Tor doppeln.',
      'Nach dem Ballgewinn sofort Fast Break auf das andere Tor.'
    ],
    video: '',
    search: 'women\'s lacrosse double team drill'
  },
  {
    id: 'w-de-block',
    name: 'Blocks ansagen und lösen',
    positions: ['defense'],
    category: 'technik',
    duration: 10,
    level: 'fortgeschritten',
    minPlayers: 5,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor'],
    summary: 'Wer den Block früh ansagt, wird nicht davon überrascht: durchgehen oder wechseln.',
    setup: 'Zwei gegen zwei am 15-m-Bogen, dazu eine Passgeberin oben.',
    steps: [
      'Die Verteidigerin der Blockerin ruft „Block links“ oder „Block rechts“.',
      'Variante 1: Die Verteidigerin am Ball tritt einen Schritt vor und geht zwischen Block und Ballträgerin durch.',
      'Variante 2: Beide rufen „Wechsel“ und tauschen die Gegnerin.',
      'Der Angriff spielt bis zum Abschluss weiter.',
      'Sechs Wiederholungen pro Variante.'
    ],
    coaching: [
      'Die Ansage kommt, bevor der Block steht.',
      'Beim Wechsel die Innenseite zuerst schliessen, also den Weg zum Tor.',
      'Nicht in den Block hineinlaufen: Ausweichen ist Pflicht, sobald du ihn siehst.'
    ],
    variations: [
      'Der Coach entscheidet nach der Ansage über die Variante.',
      'Drei gegen drei mit Blocks ohne Ball.'
    ],
    video: '',
    search: 'women\'s lacrosse defending picks switch drill'
  },
  {
    id: 'w-de-torlinie',
    name: 'Verteidigen hinter dem Tor',
    positions: ['defense'],
    category: 'technik',
    duration: 10,
    level: 'alle',
    minPlayers: 3,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor'],
    summary: 'Angriffe von hinten stoppen, bevor die Ballträgerin auf Höhe des Tores kommt.',
    setup: 'Ballträgerin 6 m hinter dem Tor, Verteidigerin auf Höhe der verlängerten Torlinie.',
    steps: [
      'Die Verteidigerin wartet auf Höhe der Torlinie und lässt die Ballträgerin kommen.',
      'Sie besetzt den Weg neben dem Torkreis, noch bevor die Ballträgerin dort ist.',
      'Bei der Rolle nach innen bleibt sie auf der Torseite.',
      'Läuft die Ballträgerin auf die andere Seite, nimmt die Verteidigerin den kürzesten Weg.',
      'Je fünf Angriffe pro Seite.'
    ],
    coaching: [
      'Verteidigerinnen dürfen durch den Torkreis laufen, aber nicht darin stehen bleiben, ausser sie decken die Ballträgerin auf Stocklänge.',
      'Geduld: Hinter dem Tor ist die Ballträgerin noch keine Gefahr.',
      'Goalie sagt an, auf welcher Seite der Ball ist.'
    ],
    variations: [
      'Eine zweite Verteidigerin übernimmt auf der anderen Seite.',
      'Mit Schneiderin vor dem Tor, damit auch der Passweg zählt.'
    ],
    video: '',
    search: 'women\'s lacrosse defending behind the goal drill'
  },
  {
    id: 'w-de-abfangen',
    name: 'Passwege lesen und abfangen',
    positions: ['defense'],
    category: 'technik',
    duration: 10,
    level: 'alle',
    minPlayers: 5,
    needsGoalie: false,
    equipment: ['Bälle'],
    summary: 'Blick und Stock bringen mehr Ballgewinne als jeder Check.',
    setup: 'Vier Angreiferinnen im Halbkreis am 15-m-Bogen, eine bis zwei Verteidigerinnen dazwischen.',
    steps: [
      'Die Angreiferinnen passen in ruhigem Tempo, auch über eine Position hinweg.',
      'Die Verteidigerinnen starten, sobald sich die Schultern der Passgeberin drehen.',
      'Abgefangene oder abgefälschte Bälle zählen einen Punkt.',
      'Nach 60 Sekunden wechseln.'
    ],
    coaching: [
      'Auf Schulter und Stockkopf der Passgeberin schauen.',
      'Stock auf der Seite des Passwegs und hoch.',
      'Nur starten, wenn du den Ball sicher erreichst. Sonst Position halten.'
    ],
    variations: [
      'Angreiferinnen dürfen Pässe antäuschen.',
      'Nach dem Ballgewinn fünf schnelle Schritte und ein langer Pass.'
    ],
    video: '',
    search: 'women\'s lacrosse interception drill defense'
  },

  /* ============================== GOALIE-TECHNIK ============================== */
  {
    id: 'w-go-bogen',
    name: 'Stellungsspiel auf dem Bogen',
    positions: ['goalie'],
    category: 'technik',
    duration: 10,
    level: 'alle',
    minPlayers: 2,
    needsGoalie: true,
    equipment: ['Bälle', 'Tor', 'Hütchen'],
    summary: 'Fünf feste Punkte im Torkreis: So steht die Goalie immer zwischen Ball und Tormitte.',
    setup: 'Fünf Hütchen im Halbkreis vor der Torlinie, etwa eine Stocklänge vor dem Tor. Passgeberinnen am 11-m-Bogen.',
    steps: [
      'Ohne Ball: Von Pfosten zu Pfosten in kurzen Schritten über alle fünf Punkte gehen.',
      'Mit geschlossenen Augen einen Punkt ansteuern, Augen öffnen und korrigieren.',
      'Die Passgeberinnen spielen im Bogen, die Goalie wandert mit jedem Pass mit.',
      'Auf Zuruf wird geschossen, zuerst locker, dann mit Tempo.'
    ],
    coaching: [
      'Mit jedem Pass sind die Füsse schneller als der Ball.',
      'Gewicht auf den Fussballen, Hände vor dem Körper.',
      'Am kurzen Pfosten den Fuss an den Pfosten setzen, keine Lücke lassen.'
    ],
    variations: [
      'Zusätzlich ein Ball von hinter dem Tor.',
      'Coach korrigiert mit einer Schnur vom Ball zur Tormitte.'
    ],
    video: '',
    search: 'women\'s lacrosse goalie arc positioning drill'
  },
  {
    id: 'w-go-haende',
    name: 'Hände zuerst: Reaktion mit Tennisbällen',
    positions: ['goalie'],
    category: 'technik',
    duration: 8,
    level: 'alle',
    minPlayers: 2,
    needsGoalie: true,
    equipment: ['Tennisbälle', 'Tor'],
    summary: 'Schnelle Hände ohne Angst vor dem Ball. Ideal zum Einstieg in jedes Goalie-Training.',
    setup: 'Werferin 5 m vor dem Tor mit einem Eimer Tennisbällen. Goalie zuerst ohne Stock.',
    steps: [
      '20 Bälle mit der oberen Hand fangen, Wurf auf alle Ecken.',
      '20 Bälle mit dem Stock halten, Schritt immer zum Ball.',
      'Die Goalie dreht sich weg und dreht sich erst auf Zuruf um. 15 Bälle.',
      'Zum Schluss zwei Bälle kurz nacheinander.'
    ],
    coaching: [
      'Der Stockkopf geht auf dem kürzesten Weg zum Ball.',
      'Schritt schräg nach vorne, nie zurück.',
      'Augen folgen dem Ball bis in den Pocket.'
    ],
    variations: [
      'Abstand verkürzen oder vergrössern.',
      'Verschiedenfarbige Bälle: Nur eine Farbe wird gehalten.'
    ],
    video: '',
    search: 'lacrosse goalie tennis ball reaction drill'
  },
  {
    id: 'w-go-freie-position',
    name: 'Freie Position halten',
    positions: ['goalie'],
    category: 'technik',
    duration: 12,
    level: 'alle',
    minPlayers: 3,
    needsGoalie: true,
    equipment: ['Bälle', 'Tor'],
    summary: 'Schüsse nach dem Pfiff vom 11-m-Bogen: Winkel verkleinern, stehen, halten.',
    setup: 'Schützinnen an den fünf mittleren Markierungen. Goalie startet auf dem passenden Punkt ihres Bogens.',
    steps: [
      'Vor dem Pfiff: Standort der Schützin ansehen, Verteidigerinnen einweisen, Stellung nehmen.',
      'Auf Pfiff einen bis zwei Schritte vor, dann ruhig stehen, bevor der Schuss kommt.',
      'Schuss halten oder zur Seite abwehren.',
      'Je drei Schüsse pro Markierung, dazwischen kurz durchatmen.'
    ],
    coaching: [
      'Im Moment des Schusses stehen beide Füsse am Boden.',
      'Auf den Stockkopf schauen, nicht in die Augen der Schützin.',
      'Von aussen den kurzen Pfosten zustellen, der lange Weg gehört den Händen.'
    ],
    variations: [
      'Zwei Verteidigerinnen starten mit, die Goalie dirigiert.',
      'Schützin darf bis zum Torkreis laufen und täuschen.'
    ],
    video: '',
    search: 'women\'s lacrosse goalie free position saves'
  },
  {
    id: 'w-go-aufsetzer',
    name: 'Aufsetzer lesen und sichern',
    positions: ['goalie'],
    category: 'technik',
    duration: 10,
    level: 'alle',
    minPlayers: 2,
    needsGoalie: true,
    equipment: ['Bälle', 'Tor'],
    summary: 'Aufsetzer springen auf nassem Rasen und Kunstrasen ganz verschieden. Wer nach vorne geht, nimmt ihnen die Wirkung.',
    setup: 'Schützin auf 8–9 m, zehn Bälle. Goalie in Grundstellung.',
    steps: [
      'Fünf Aufsetzer mittig: Schritt nach vorne, Stock nach unten, Körper dahinter.',
      'Fünf Aufsetzer auf die Ecken.',
      'Nach jedem Schuss den Abpraller aufnehmen oder aus dem Torkreis spielen.',
      'Seite wechseln und wiederholen.'
    ],
    coaching: [
      'Den Ball möglichst direkt nach dem Aufspringen nehmen.',
      'Stockkopf zeigt nach unten, die Hände bleiben vor den Knien.',
      'Brust über dem Ball: Dann bleibt er vor dir liegen.'
    ],
    variations: [
      'Schützin mischt hohe Schüsse dazu.',
      'Zwei Schützinnen, der zweite Ball folgt sofort.'
    ],
    video: '',
    search: 'lacrosse goalie bounce shot saves drill'
  },
  {
    id: 'w-go-nah',
    name: 'Nahschüsse und Täuschungen',
    positions: ['goalie'],
    category: 'technik',
    duration: 10,
    level: 'fortgeschritten',
    minPlayers: 3,
    needsGoalie: true,
    equipment: ['Bälle', 'Tor', 'Tennisbälle'],
    summary: 'Im Eins-gegen-eins am Torkreis geduldig bleiben und erst auf den Schuss reagieren.',
    setup: 'Zwei Angreiferinnen 4 m vor dem Tor, Passgeberin daneben. Start mit Tennisbällen.',
    steps: [
      'Pass zur ersten Angreiferin: Sie darf einmal täuschen und schiesst.',
      'Goalie folgt dem Stockkopf und bleibt möglichst lange gross.',
      'Dann die zweite Angreiferin, zum Schluss wählt die Passgeberin.',
      'Zehn Bälle, danach mit richtigem Ball und halbem Tempo.'
    ],
    coaching: [
      'Nicht auf die erste Bewegung hereinfallen. Füsse bleiben am Boden.',
      'Den Stock dorthin halten, wo der Stockkopf der Schützin ist.',
      'Ein kleiner Schritt nach vorne nimmt viel Winkel weg.'
    ],
    variations: [
      'Angreiferin kommt aus dem Lauf.',
      'Punkte zählen: Goalie gegen Schützinnen.'
    ],
    video: '',
    search: 'women\'s lacrosse goalie close range 1v1 saves'
  },
  {
    id: 'w-go-hinten',
    name: 'Der Ball ist hinter dem Tor',
    positions: ['goalie'],
    category: 'technik',
    duration: 10,
    level: 'alle',
    minPlayers: 4,
    needsGoalie: true,
    equipment: ['Bälle', 'Tor'],
    summary: 'Umdrehen, mitwandern und im richtigen Moment wieder nach vorne: So überrascht dich kein Zuspiel.',
    setup: 'Passgeberin hinter dem Tor, zwei Schützinnen am 11-m-Bogen.',
    steps: [
      'Die Goalie steht mittig nahe der Torlinie und schaut über die Schulter zum Ball.',
      'Läuft die Passgeberin zur Seite, geht die Goalie auf dieser Seite zum Pfosten.',
      'Beim Zuspiel nach vorne: drehen, einen Schritt vor, Stellung nehmen.',
      'Schützin schiesst sofort. Zwölf Zuspiele, dann wechseln.'
    ],
    coaching: [
      'Beim Drehen den Ball nie aus den Augen verlieren: Der Kopf dreht zuerst.',
      'Stockkopf auf Höhe der Latte, um Zuspiele abzufangen.',
      'Laut ansagen: „Hinten links“, „hinten rechts“.'
    ],
    variations: [
      'Die Passgeberin darf selbst um den Kreis kommen und schiessen.',
      'Verteidigerinnen auf den Schützinnen.'
    ],
    video: '',
    search: 'women\'s lacrosse goalie ball behind drill'
  },
  {
    id: 'w-go-querpass',
    name: 'Querpass und Pfostenwechsel',
    positions: ['goalie'],
    category: 'technik',
    duration: 10,
    level: 'fortgeschritten',
    minPlayers: 3,
    needsGoalie: true,
    equipment: ['Bälle', 'Tor'],
    summary: 'Der Ball geht von einer Seite zur anderen, die Goalie ist vor dem Schuss wieder da.',
    setup: 'Zwei Schützinnen links und rechts am 11-m-Bogen, auf Höhe der äusseren Markierungen.',
    steps: [
      'Pass von links nach rechts, die Goalie wechselt mit drei schnellen Schritten.',
      'Schuss nach kurzem Anlauf.',
      'Dann der Wechsel in die andere Richtung, acht Mal.',
      'Danach entscheidet die Passgeberin: selbst schiessen oder querspielen.'
    ],
    coaching: [
      'Mit dem Pass starten, nicht erst beim Fangen.',
      'Gerade durch den Kreis laufen, nicht aussen herum.',
      'Vor dem Schuss stoppen: lieber einen Schritt zu wenig als in Bewegung.'
    ],
    variations: [
      'Dritte Schützin in der Mitte.',
      'Der Querpass kommt von hinter dem Tor.'
    ],
    video: '',
    search: 'lacrosse goalie skip pass post to post drill'
  },
  {
    id: 'w-go-fuenf-sekunden',
    name: 'Halten, schauen, klären in fünf Sekunden',
    positions: ['goalie'],
    category: 'technik',
    duration: 12,
    level: 'alle',
    minPlayers: 4,
    needsGoalie: true,
    equipment: ['Bälle', 'Tor', 'Hütchen'],
    summary: 'Nach der Parade bleiben fünf Sekunden, um den Ball aus dem Torkreis zu bringen. Das ist der Start in den eigenen Angriff.',
    setup: 'Schützin am 11-m-Bogen, zwei Anspielerinnen aussen auf Höhe des 15-m-Bogens, eine dritte an der Restraining Line.',
    steps: [
      'Schuss halten, der Coach zählt laut mit.',
      'Erster Blick lang, zweiter Blick nach aussen.',
      'Pass in den Lauf der freien Anspielerin.',
      'Ist niemand frei: mit Ball aus dem Torkreis laufen und dann passen.',
      'Zehn Durchgänge.'
    ],
    coaching: [
      'Ist der Ball aus dem Torkreis heraus, darf er nicht wieder hineingespielt werden.',
      'Nach der Parade zuerst sichern, dann entscheiden.',
      'Auf die Aussenseite der Mitspielerin passen, nie quer vor dem eigenen Tor.'
    ],
    variations: [
      'Eine Gegnerin stört die Anspielerinnen.',
      'Die Goalie läuft bis zur Restraining Line mit. Weiter nach vorne in den Angriffsraum darf sie nicht.'
    ],
    video: '',
    search: 'women\'s lacrosse goalie clearing outlet pass drill'
  },
  {
    id: 'w-go-ausserhalb',
    name: 'Raus aus dem Torkreis',
    positions: ['goalie'],
    category: 'technik',
    duration: 10,
    level: 'fortgeschritten',
    minPlayers: 3,
    needsGoalie: true,
    equipment: ['Bälle', 'Tor'],
    summary: 'Lose Bälle hinter und neben dem Tor holen. Dort bist du eine Feldspielerin wie alle anderen.',
    setup: 'Coach rollt Bälle hinter das Tor und seitlich neben den Torkreis. Eine Angreiferin startet aus 10 m.',
    steps: [
      'Vor jedem Ball entscheiden: Bin ich zuerst dort? Dann raus, sonst bleiben.',
      'Ball in vollem Lauf aufnehmen und vom Druck wegdrehen.',
      'Pass zu einer Mitspielerin oder selbst ins Mittelfeld tragen.',
      'Bei Nein: zurück in Grundstellung, Schuss erwarten.',
      'Acht Bälle.'
    ],
    coaching: [
      'Ausserhalb des Kreises hat die Goalie keine Sonderrechte und muss Kontakt vermeiden wie alle.',
      '„Ja“ oder „Nein“ laut rufen, damit die Verteidigung Bescheid weiss.',
      'Geht die Goalie hinaus, stellt sich niemand anderes zum Halten ins Tor: Das ist nicht erlaubt.'
    ],
    variations: [
      'Zuspiele von hinter dem Tor abfangen.',
      'Zwei Angreiferinnen setzen nach.'
    ],
    video: '',
    search: 'women\'s lacrosse goalie ground balls outside crease'
  },
  {
    id: 'w-go-kommando',
    name: 'Die Verteidigung führen',
    positions: ['goalie', 'defense'],
    category: 'technik',
    duration: 12,
    level: 'alle',
    minPlayers: 8,
    needsGoalie: true,
    equipment: ['Bälle', 'Tor', 'Leibchen'],
    summary: 'Die Goalie sieht als Einzige alles. Sie lernt, kurz und früh zu rufen, und die anderen lernen, darauf zu hören.',
    setup: 'Vier Angreiferinnen gegen drei bis vier Verteidigerinnen im 15-m-Raum, Goalie im Tor.',
    steps: [
      'Erste Runde: Der Angriff passt nur, die Goalie sagt jede Ballposition an.',
      'Zweite Runde: Zusätzlich ruft sie „Hilfe“, sobald jemand geschlagen ist.',
      'Dritte Runde: Sie zählt die drei Sekunden im Fächer laut mit.',
      'Vierte Runde: volles Spiel bis zum Abschluss.'
    ],
    coaching: [
      'Kurze Wörter und immer dieselben: „Links“, „Mitte“, „Hilfe“, „Raus“.',
      'Früh rufen ist wichtiger als perfekt rufen.',
      'Die Verteidigerinnen antworten mit „Ball“, wenn sie übernehmen.'
    ],
    variations: [
      'Eine Runde ganz ohne Worte zum Vergleich.',
      'Eine Verteidigerin übernimmt das Kommando.'
    ],
    video: '',
    search: 'women\'s lacrosse goalie communication defense drill'
  },
  {
    id: 'w-go-serie',
    name: 'Schuss-Serie aus allen Winkeln',
    positions: ['goalie', 'attack'],
    category: 'technik',
    duration: 12,
    level: 'alle',
    minPlayers: 5,
    needsGoalie: true,
    equipment: ['Bälle', 'Tor'],
    summary: 'Viele Schüsse mit Plan: erst zum Einschiessen, dann mit Tempo. Goalie und Schützinnen haben gleich viel davon.',
    setup: 'Vier Schützinnen auf dem 11-m-Bogen verteilt, jede mit fünf Bällen.',
    steps: [
      'Runde 1: der Reihe nach von links nach rechts, Schüsse mit 70 % Kraft.',
      'Runde 2: Coach ruft die Schützin auf.',
      'Runde 3: Schuss nach einem Pass von der Nachbarin.',
      'Nach jeder Runde eine Minute Pause und eine kurze Rückmeldung.'
    ],
    coaching: [
      'Goalie: nach jedem Ball zurück in die Grundstellung, erst dann kommt der nächste.',
      'Schützinnen: auf Ecken zielen, nicht auf den Körper.',
      'Nur eine schiesst, alle anderen stehen hinter dem Bogen.'
    ],
    variations: [
      'Wettkampf: Paraden gegen Tore.',
      'Schützinnen sagen die Ecke an, die Goalie übt den sauberen Weg dorthin.'
    ],
    video: '',
    search: 'women\'s lacrosse goalie warm up shooting drill'
  },

  /* ============================== DRAW ============================== */
  {
    id: 'w-dr-technik',
    name: 'Draw: Griff, Stand und Zug',
    positions: ['attack', 'defense'],
    category: 'technik',
    duration: 12,
    level: 'alle',
    minPlayers: 2,
    needsGoalie: false,
    equipment: ['Bälle'],
    summary: 'Nach jedem Tor entscheidet der Draw, wer den Ball hat. Geübt wird erst die Technik, dann die Richtung.',
    setup: 'Paare stehen sich an einer Linie gegenüber, beide Stöcke Rücken an Rücken über der Linie und über Hüfthöhe. Eine dritte legt den Ball ein und pfeift.',
    steps: [
      'Stand: ein Fuss nahe an der Linie, Knie gebeugt, Gewicht nach vorne.',
      'Nach „Ready“ steht alles still, auch der Stock.',
      'Auf Pfiff gleichzeitig nach oben und vom Gegenstock weg ziehen.',
      'Zehn Versuche nur für die Höhe: Der Ball steigt über beide Köpfe.',
      'Danach auf Ansage: zu sich, nach vorne, nach hinten.'
    ],
    coaching: [
      'Die obere Hand führt die Richtung, die untere gibt das Tempo.',
      'Der Zug kommt aus Beinen und Rumpf.',
      'Nach dem Zug sofort Stock hoch und selbst zum Ball springen.',
      'Zu früh ziehen oder den Ball nicht hoch genug spielen ist ein Foul.'
    ],
    variations: [
      'Allein gegen ein festes Netz oder einen Zaun üben.',
      'Beste aus sieben, Siegerin steigt eine Station auf.'
    ],
    video: '',
    search: 'women\'s lacrosse draw control technique'
  },
  {
    id: 'w-dr-kreis',
    name: 'Flügel am Draw-Kreis',
    positions: ['attack', 'defense'],
    category: 'technik',
    duration: 10,
    level: 'alle',
    minPlayers: 4,
    needsGoalie: false,
    equipment: ['Bälle'],
    summary: 'Die zwei Flügel gewinnen die meisten Draws. Sie brauchen Stellung, Timing und hohe Hände.',
    setup: 'Zwei Paare am Rand des Mittelkreises, je eine Spielerin pro Team innen und aussen. Coach wirft den Ball hoch.',
    steps: [
      'Bis zum Pfiff bleiben alle ausserhalb des Kreises.',
      'Auf Pfiff wirft der Coach den Ball auf 4–6 m Höhe in den Kreis.',
      'Innere Spielerin besetzt den Raum, äussere versucht, davor zu kommen.',
      'Ball in der Luft fangen und sofort aus dem Kreis laufen.',
      'Je acht Bälle, dann wechseln Innen- und Aussenseite.'
    ],
    coaching: [
      'Erster Schritt zum Landepunkt, dann breit machen.',
      'Stock mit gestreckten Armen hoch, nicht nach unten schlagen.',
      'Den Raum mit dem Körper besetzen, aber nicht wegstossen.'
    ],
    variations: [
      'Mit echtem Draw in der Mitte.',
      'Fällt der Ball, zählt der Ground Ball doppelt.'
    ],
    video: '',
    search: 'women\'s lacrosse draw circle wing drill'
  },

  /* ============================== SPIELFORMEN ============================== */
  {
    id: 'w-te-draw-spiel',
    name: 'Draw 3 gegen 3 mit Anschluss',
    positions: ['alle'],
    category: 'team',
    duration: 15,
    level: 'alle',
    minPlayers: 6,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor', 'Leibchen'],
    summary: 'Der Draw wie im Spiel: Drei gegen drei zwischen den Restraining Lines, und wer den Ball gewinnt, greift sofort an.',
    setup: 'Pro Team eine Spielerin im Zentrum und zwei Flügel ausserhalb des Mittelkreises. Wer wartet, steht hinter der Restraining Line.',
    steps: [
      'Jedes Team spricht vor dem Draw kurz ab, wohin der Ball soll.',
      'Draw auf Pfiff, alle drei gehen auf den Ball.',
      'Das Team mit Ball greift drei gegen drei auf das nächste Tor an.',
      'Nach einem Abschluss oder 30 Sekunden kommen die nächsten sechs.',
      'Punkte: Draw gewonnen 1, Tor 1.'
    ],
    coaching: [
      'Flügel starten auf den Pfiff, nicht auf die Flugbahn.',
      'Wer den Ball hat, läuft aus dem Getümmel, die anderen machen Platz.',
      'Auch die Spielerin am Draw ist nach dem Zug eine Jägerin.'
    ],
    variations: [
      'Sobald „Possession“ gerufen wird, dürfen weitere Spielerinnen über die Linie nachrücken.',
      'Ein Team in Unterzahl: zwei gegen drei, wie nach einer gelben Karte.'
    ],
    video: '',
    search: 'women\'s lacrosse draw controls 3v3 drill'
  },
  {
    id: 'w-te-2g1',
    name: '2 gegen 1: ziehen und abspielen',
    positions: ['alle'],
    category: 'team',
    duration: 12,
    level: 'alle',
    minPlayers: 3,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor'],
    summary: 'Die kleinste Überzahl im Spiel. Wer sie ausspielen kann, gewinnt auch die grossen.',
    setup: 'Zwei Angreiferinnen mit Ball am 15-m-Bogen, 8 m auseinander. Eine Verteidigerin steht am 11-m-Bogen.',
    steps: [
      'Die Ballträgerin läuft zum Tor und zwingt die Verteidigerin zur Entscheidung.',
      'Kommt die Verteidigerin: Pass zur Mitspielerin.',
      'Bleibt sie weg: selbst abschliessen.',
      'Nach jedem Durchgang rückt eine neue Dreiergruppe nach.'
    ],
    coaching: [
      'Breit bleiben, damit eine Verteidigerin nicht beide decken kann.',
      'Der Pass kommt, bevor die Verteidigerin auf Stocklänge da ist.',
      'Verteidigerin: lange abwarten, den Passweg zustellen und von der Seite anlaufen.'
    ],
    variations: [
      'Start im Mittelfeld mit vollem Tempo.',
      'Eine zweite Verteidigerin setzt mit 5 m Rückstand nach.'
    ],
    video: '',
    search: 'women\'s lacrosse 2v1 drill draw and dump'
  },
  {
    id: 'w-te-wellen',
    name: 'Fast Break in Wellen: 3 gegen 2',
    positions: ['alle'],
    category: 'team',
    duration: 15,
    level: 'alle',
    minPlayers: 8,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor', 'Leibchen'],
    summary: 'Schneller Angriff in Überzahl, gleich danach geht es in die andere Richtung weiter.',
    setup: 'Zwei Tore. Gruppen zu dritt an der Mittellinie, je zwei Verteidigerinnen vor beiden Toren.',
    steps: [
      'Drei Angreiferinnen laufen breit gegen zwei Verteidigerinnen an.',
      'Abschluss spätestens zehn Sekunden nach dem Überqueren der Restraining Line.',
      'Nach Tor, Parade oder Ballverlust starten die zwei Verteidigerinnen mit einer wartenden Mitspielerin in die Gegenrichtung.',
      'Zwei der Angreiferinnen bleiben als neue Verteidigerinnen.',
      'Durchlaufend fünf Minuten, kurze Pause, zweite Runde.'
    ],
    coaching: [
      'Ball in die Mitte, beide Seiten besetzen.',
      'Die Ballträgerin zieht auf die Innenseite einer Verteidigerin und spielt dann ab.',
      'Verteidigung: zuerst die Mitte schliessen und reden, wer den Ball nimmt.'
    ],
    variations: [
      'Eine dritte Verteidigerin startet von hinten.',
      'Nur Tore nach mindestens zwei Pässen.'
    ],
    video: '',
    search: 'women\'s lacrosse 3v2 continuous fast break drill'
  },
  {
    id: 'w-te-nummern',
    name: 'Nummernspiel',
    positions: ['alle'],
    category: 'team',
    duration: 15,
    level: 'alle',
    minPlayers: 8,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor', 'Leibchen'],
    summary: 'Der Coach ruft die Spielsituation, zum Beispiel „3 gegen 2“. Alle müssen sofort wissen, was zu tun ist.',
    setup: 'Zwei Teams stehen nebeneinander an der Restraining Line, Blick zum Tor. Coach mit Bällen in der Mitte.',
    steps: [
      'Der Coach ruft zwei Zahlen und rollt den Ball Richtung Tor.',
      'Entsprechend viele Spielerinnen aus jedem Team laufen los.',
      'Wer den Ball aufnimmt, greift an, die anderen verteidigen.',
      'Gespielt wird bis zum Abschluss oder 20 Sekunden.',
      'Wer fertig ist, läuft aussen herum zurück.'
    ],
    coaching: [
      'Die Erste am Ball entscheidet das Spiel: Vollgas auf den Ground Ball.',
      'Überzahl sofort ausspielen, Unterzahl das Tor schützen.',
      'Laut abzählen, wer wen deckt.'
    ],
    variations: [
      'Ball hoch werfen statt rollen.',
      'Während des Angriffs ruft der Coach eine weitere Spielerin hinein.'
    ],
    video: '',
    search: 'women\'s lacrosse numbers drill ground ball small sided'
  },
  {
    id: 'w-te-3g3',
    name: '3 gegen 3 im 15-m-Raum',
    positions: ['alle'],
    category: 'team',
    duration: 15,
    level: 'alle',
    minPlayers: 6,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor', 'Leibchen'],
    summary: 'Viele Ballkontakte und klare Aufgaben auf engem Raum. Alle Torraum-Regeln gelten.',
    setup: 'Drei Angreiferinnen gegen drei Verteidigerinnen, Start mit Pass vom Coach am 15-m-Bogen.',
    steps: [
      'Der Angriff hat 25 Sekunden Zeit.',
      'Bei einem schweren Foul der Verteidigung gibt es eine freie Position.',
      'Gewinnt die Verteidigung den Ball, spielt sie ihn über die Restraining Line hinaus.',
      'Das Siegerteam bleibt, das andere wechselt.',
      'Bis fünf Punkte.'
    ],
    coaching: [
      'Nach jedem Pass bewegen: schneiden oder Block stellen.',
      'Den Raum hinter dem Tor nutzen.',
      'Verteidigung: drei Sekunden zählen, Schussweg freihalten.'
    ],
    variations: [
      'Pflicht: Vor dem Abschluss muss ein Schnitt durch die Mitte kommen.',
      'Vier gegen vier.'
    ],
    video: '',
    search: 'women\'s lacrosse 3v3 drill'
  },
  {
    id: 'w-te-pass-schnitt',
    name: 'Angriff ohne Gegnerinnen: Pass, Schnitt, Auffüllen',
    positions: ['attack'],
    category: 'team',
    duration: 12,
    level: 'alle',
    minPlayers: 6,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor', 'Hütchen'],
    summary: 'Der Bewegungsablauf für den Angriff zu sechst. Zuerst ohne Verteidigung, damit alle die Wege kennen.',
    setup: 'Sechs Positionen mit Hütchen markiert: eine hinter dem Tor, zwei seitlich, drei vorne am 15-m-Bogen.',
    steps: [
      'Passen und sofort zum Tor schneiden.',
      'Wer neben der frei gewordenen Position steht, füllt sie auf.',
      'Die Schneiderin läuft durch und nimmt die letzte freie Position ein.',
      'Nach sechs Pässen geht der Ball auf die nächste Schneiderin: Abschluss.',
      'Danach die andere Richtung.'
    ],
    coaching: [
      'Erst schneiden, dann auffüllen: Nie stehen zwei am selben Ort.',
      'Abstand halten, etwa 8–10 m zwischen den Positionen.',
      'Tempo steigern, sobald die Wege sitzen.'
    ],
    variations: [
      'Einen Block ohne Ball einbauen.',
      'Verteidigerinnen nach und nach dazunehmen: zwei, vier, sechs.'
    ],
    video: '',
    search: 'women\'s lacrosse motion offense pass cut fill'
  },
  {
    id: 'w-te-6g6',
    name: 'Halbfeld 6 gegen 6 plus Goalie',
    positions: ['alle'],
    category: 'team',
    duration: 20,
    level: 'alle',
    minPlayers: 12,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor', 'Leibchen'],
    summary: 'Die Grundsituation im Frauenlacrosse: sechs Angreiferinnen gegen sechs Verteidigerinnen und die Goalie hinter der Restraining Line.',
    setup: 'Ein Tor, Spielfeld von der Restraining Line bis zur Endlinie. Coach mit Ersatzbällen oben.',
    steps: [
      'Jeder Angriff dauert höchstens 80 Sekunden.',
      'Nach jedem Angriff 20 Sekunden Rückmeldung: ein Punkt für den Angriff, einer für die Verteidigung.',
      'Fünf Angriffe, dann Rollen tauschen.',
      'Verteidigung klärt den Ball nach Ballgewinn über die Restraining Line.'
    ],
    coaching: [
      'Angriff: breit stehen, Ball über hinten laufen lassen, geduldig bleiben.',
      'Verteidigung: Ball, Gegnerin und Tor im Blick, früh helfen.',
      'Alle: Auf Pfiff stehen bleiben und 4 m Abstand geben.'
    ],
    variations: [
      'Ein Spielzug aus dem Playbook ist Pflicht.',
      'Tore nach einem Schnitt zählen doppelt.'
    ],
    video: '',
    search: 'women\'s lacrosse half field settled offense 7v7'
  },
  {
    id: 'w-te-gelbe-karte',
    name: 'Gelbe Karte: 6 gegen 5',
    positions: ['alle'],
    category: 'team',
    duration: 15,
    level: 'fortgeschritten',
    minPlayers: 11,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor', 'Leibchen'],
    summary: 'Zwei Minuten in Über- oder Unterzahl. Das Team mit Karte spielt vorne und hinten mit einer weniger.',
    setup: 'Sechs Angreiferinnen gegen fünf Verteidigerinnen plus Goalie. Uhr auf zwei Minuten.',
    steps: [
      'Der Angriff spielt die zwei Minuten in Überzahl aus.',
      'Gewinnt die Verteidigung den Ball, hält sie ihn so lange wie möglich.',
      'Danach gibt es eine Minute Besprechung und einen zweiten Durchgang.',
      'Teams tauschen die Rollen.'
    ],
    coaching: [
      'Überzahl: Ball schnell laufen lassen, bis jemand frei steht. Nicht nach dem ersten Pass schiessen.',
      'Unterzahl: zusammenrücken, Mitte schliessen, den Pass zur ungefährlichsten Spielerin zulassen.',
      'Drei Sekunden gelten auch in Unterzahl.'
    ],
    variations: [
      'Fünf gegen sechs: Das Team mit Karte hat den Ball und soll ihn 60 Sekunden behalten.',
      'Zwei Karten: sechs gegen vier.'
    ],
    video: '',
    search: 'women\'s lacrosse man up offense yellow card'
  },
  {
    id: 'w-te-klaeren',
    name: 'Klären unter Druck bis über die Linie',
    positions: ['defense', 'goalie'],
    category: 'team',
    duration: 15,
    level: 'alle',
    minPlayers: 9,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor', 'Leibchen'],
    summary: 'Vom gehaltenen Ball bis ins Mittelfeld: Verteidigung und Goalie bringen den Ball sicher nach vorne.',
    setup: 'Goalie und vier Verteidigerinnen gegen vier Angreiferinnen vor einem Tor. Zwei Mittelfeldspielerinnen warten an der Restraining Line.',
    steps: [
      'Start mit einem leichten Schuss oder Wurf des Coachs auf die Goalie.',
      'Zwei Verteidigerinnen laufen breit nach aussen, zwei suchen den Raum weiter oben.',
      'Der Ball muss den Torkreis innert fünf Sekunden verlassen.',
      'Ziel: mit höchstens fünf Pässen kontrolliert über die Restraining Line.',
      'Der Angriff stört und will den Ball zurück.'
    ],
    coaching: [
      'Breite vor Tiefe. Wer aussen steht, schaut zum Ball zurück.',
      'Ist eine Seite zu, geht der Ball hinten herum auf die andere.',
      'Im Mittelfeld entgegenkommen statt zu warten.'
    ],
    variations: [
      'Ohne Goalie: Start mit einem Ground Ball hinter dem Tor.',
      'Nach dem Klären sofort Fast Break auf das andere Tor.'
    ],
    video: '',
    search: 'women\'s lacrosse clearing drill'
  },
  {
    id: 'w-te-ride',
    name: 'Ride: den Ball sofort zurückholen',
    positions: ['attack'],
    category: 'team',
    duration: 12,
    level: 'fortgeschritten',
    minPlayers: 10,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor', 'Leibchen'],
    summary: 'Nach einem Ballverlust stört der Angriff das Klären. Jeder gewonnene Ball ist eine Torchance.',
    setup: 'Fünf Angreiferinnen gegen fünf Spielerinnen, die klären wollen. Start beim Tor, Ziel ist die Restraining Line.',
    steps: [
      'Coach gibt der klärenden Gruppe den Ball.',
      'Die nächste Angreiferin setzt die Ballträgerin unter Druck und lenkt sie zur Seite.',
      'Die anderen stellen die kurzen Pässe zu, eine sichert die Mitte.',
      'Ballgewinn: sofort Angriff aufs Tor.',
      'Nach sechs Versuchen Rollen tauschen.'
    ],
    coaching: [
      'In den ersten drei Sekunden nach dem Ballverlust sprinten, dann ordnen.',
      'Nie von beiden Seiten überlaufen lassen: lieber verzögern.',
      'Auf der eigenen Seite der Linie genug Spielerinnen zurücklassen. Im Angriffsraum sind höchstens sechs erlaubt.'
    ],
    variations: [
      'Doppeln an der Seitenlinie ist erlaubt.',
      'Wer den Ball 20 Sekunden lang aufhält, bekommt einen Punkt.'
    ],
    video: '',
    search: 'women\'s lacrosse redefend ride drill'
  },
  {
    id: 'w-te-linie',
    name: 'Linien-Spiel: sechs vorne, sieben hinten',
    positions: ['alle'],
    category: 'team',
    duration: 20,
    level: 'alle',
    minPlayers: 16,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor', 'Leibchen'],
    summary: 'Ganzes Feld mit Augenmerk auf die Restraining Line: Wer geht mit, wer bleibt?',
    setup: 'Zwei Teams auf dem ganzen Feld, bis zu zehn gegen zehn. Coach steht auf Höhe einer Restraining Line.',
    steps: [
      'Freies Spiel, jeder Angriff beginnt hinter der eigenen Linie.',
      'Im Angriffsraum sind höchstens sechs, im Verteidigungsraum höchstens sieben mit Goalie.',
      'Wer als überzählige Spielerin über die Linie tritt, gibt den Ball ab.',
      'Zwischendurch friert der Coach das Spiel ein und lässt beide Teams durchzählen.'
    ],
    coaching: [
      'Mittelfeldspielerinnen sprechen sich mit „Ich bleibe“ und „Du gehst“ ab.',
      'Mit dem Stock über die Linie greifen ist erlaubt, mit dem Fuss nicht.',
      'Nach dem Ballgewinn zuerst schauen, wer schon vorne ist.'
    ],
    variations: [
      'Zwei feste Spielerinnen pro Team bleiben immer hinten.',
      'Bei kleinem Kader: im Angriff höchstens vier, hinten höchstens fünf.'
    ],
    video: '',
    search: 'women\'s lacrosse restraining line transition drill'
  },
  {
    id: 'w-te-uhr',
    name: '80 Sekunden: Angriff mit Uhr',
    positions: ['attack'],
    category: 'team',
    duration: 15,
    level: 'fortgeschritten',
    minPlayers: 10,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor', 'Leibchen'],
    summary: 'Mit Shot Clock braucht jeder Angriff einen Plan: aufbauen, angreifen, rechtzeitig abschliessen.',
    setup: 'Fünf gegen fünf oder sechs gegen sechs im Halbfeld. Der Coach stoppt die Zeit und ruft bei 30 und bei 10 Sekunden.',
    steps: [
      'Bis 60 Sekunden vor Schluss: Ball sicher in den Angriffsraum bringen und aufstellen.',
      'Danach einen Spielzug laufen.',
      'Bei 30 Sekunden: direkt angreifen, zum Beispiel eins gegen eins von hinten.',
      'Bei 10 Sekunden muss ein Schuss aufs Tor kommen.',
      'Fünf Angriffe pro Team, jedes Tor und jeder Schuss aufs Tor zählen.'
    ],
    coaching: [
      'Eine Spielerin führt und sagt die Zeit an.',
      'Kein Notschuss bei 60 Sekunden, aber auch kein Warten bis 5.',
      'Nach dem Schuss den Abpraller holen: Der Angriff kann weitergehen.'
    ],
    variations: [
      'Nur 40 Sekunden Zeit.',
      'Ob mit Uhr gespielt wird, hängt von Liga und Turnier ab. Ohne Uhr: Wie lange hält das Team den Ball?'
    ],
    video: '',
    search: 'women\'s lacrosse shot clock offense drill'
  },
  {
    id: 'w-te-standard',
    name: 'Freie Position im Spiel 6 gegen 6',
    positions: ['alle'],
    category: 'team',
    duration: 15,
    level: 'alle',
    minPlayers: 12,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor', 'Leibchen'],
    summary: 'Wer steht wo, wenn der Pfiff kommt? Beide Teams üben Aufstellung, Start und den zweiten Ball.',
    setup: 'Sechs gegen sechs im Halbfeld. Coach legt das Foul fest, Schützin an die nächste Markierung.',
    steps: [
      'Alle räumen den 11-m-Fächer und halten 4 m Abstand zur Schützin.',
      'Die Verteidigung besetzt die Markierungen links und rechts der Schützin, der Angriff die nächsten freien.',
      'Beide Teams sprechen kurz ab: Wer hilft, wer deckt, wer holt den Abpraller?',
      'Auf Pfiff spielen, bis der Ball im Tor, geklärt oder im Aus ist.',
      'Nach drei Versuchen die Markierung wechseln, nach sechs die Teams.'
    ],
    coaching: [
      'In zehn Sekunden stehen alle richtig.',
      'Angriff: Auch ohne Ball im Moment des Pfiffs starten.',
      'Verteidigung: Niemand schaut zu. Jede hat eine Gegnerin oder eine Zone.'
    ],
    variations: [
      'Foul neben oder hinter dem Tor: Start am Punkt auf der Seite.',
      'Angriff wählt zwischen Schuss und einstudiertem Abspiel.'
    ],
    video: '',
    search: 'women\'s lacrosse free position team setup'
  },
  {
    id: 'w-te-zwei-tore',
    name: '4 gegen 4 auf zwei Tore',
    positions: ['alle'],
    category: 'team',
    duration: 15,
    level: 'alle',
    minPlayers: 8,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor', 'Leibchen', 'Hütchen'],
    summary: 'Kleines Feld, viele Umschaltmomente. Passt in jede Halle und zu jeder Kadergrösse.',
    setup: 'Feld von 35 × 25 m, an beiden Enden ein Tor. Zwei Teams zu viert, die anderen warten als nächste.',
    steps: [
      'Freies Spiel, nach einem Tor geht es sofort beim eigenen Tor weiter.',
      'Nach Fouls gibt es einen Self-Start.',
      'Nach zwei Minuten wechseln beide Teams fliegend.',
      'Wer zuerst zehn Tore hat, gewinnt.'
    ],
    coaching: [
      'Im Moment des Ballgewinns läuft mindestens eine Spielerin nach vorne.',
      'Im Moment des Ballverlusts laufen alle zuerst zurück.',
      'Kurze Pässe, viel Bewegung ohne Ball.'
    ],
    variations: [
      'Ohne Goalies: Tore nur aus höchstens 5 m oder mit Aufsetzer.',
      'Eine neutrale Spielerin hilft immer dem Team am Ball.'
    ],
    video: '',
    search: 'women\'s lacrosse small sided game 4v4'
  },
  {
    id: 'w-te-overtime',
    name: 'Das nächste Tor gewinnt',
    positions: ['alle'],
    category: 'team',
    duration: 15,
    level: 'alle',
    minPlayers: 12,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor', 'Leibchen'],
    summary: 'Verlängerung wie im Ernstfall: vier Minuten, Start mit einem Draw, das erste Tor entscheidet.',
    setup: 'Zwei Teams auf dem ganzen oder halben Feld. Jedes Team hat ein Timeout.',
    steps: [
      'Beide Teams besprechen eine Minute lang Draw, Aufstellung und ersten Spielzug.',
      'Draw, danach läuft die Uhr vier Minuten.',
      'Fällt ein Tor, ist Schluss. Das Team darf kurz jubeln.',
      'Drei bis fünf Verlängerungen, das Team mit mehr Siegen gewinnt.'
    ],
    coaching: [
      'Ballbesitz ist wichtiger als der erste schnelle Schuss.',
      'Ruhig sprechen, klare Aufgaben.',
      'Das Timeout bewusst einsetzen, zum Beispiel nach einem Ballgewinn.'
    ],
    variations: [
      'Ein Team startet mit einer Spielerin weniger.',
      'Nur noch 60 Sekunden und ein Tor Rückstand.'
    ],
    video: '',
    search: 'women\'s lacrosse overtime situations practice'
  },
  {
    id: 'w-te-trainingsspiel',
    name: 'Trainingsspiel mit Regel-Stopps',
    positions: ['alle'],
    category: 'team',
    duration: 25,
    level: 'alle',
    minPlayers: 14,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor', 'Leibchen'],
    summary: 'Ganz normales Spiel, in dem Regelfragen sofort geklärt werden. Ideal für neue Spielerinnen.',
    setup: 'Zwei Teams auf dem ganzen Feld, wenn möglich zehn gegen zehn. Eine Person pfeift.',
    steps: [
      'Zwei Mal zehn Minuten, Start mit Draw nach jedem Tor.',
      'Bei jedem Foul sagt die Person mit der Pfeife kurz, was es war und wo es weitergeht.',
      'Höchstens ein längerer Stopp pro Viertelstunde für eine Regel, zum Beispiel Schussraum oder drei Sekunden.',
      'Am Schluss nennt jede Spielerin eine Regel, die sie heute gelernt hat.'
    ],
    coaching: [
      'Das Spiel laufen lassen. Nicht jeder Fehler braucht eine Erklärung.',
      'Auf Sicherheit zuerst achten: Stöcke rund um den Kopf und Schüsse mit jemandem im Weg sofort abpfeifen.',
      'Spielerinnen dürfen fragen.'
    ],
    variations: [
      'Spielerinnen pfeifen abwechselnd selbst.',
      'Jedes Team bekommt eine Aufgabe, zum Beispiel drei Blocks pro Viertel.'
    ],
    video: '',
    search: 'women\'s lacrosse scrimmage rules explained'
  },

  /* ============================== KONDITION ============================== */
  {
    id: 'w-ko-linien',
    name: 'Sprints zwischen den Restraining Lines',
    positions: ['alle'],
    category: 'kondition',
    duration: 10,
    level: 'alle',
    minPlayers: 1,
    needsGoalie: false,
    equipment: [],
    summary: 'Die typische Laufstrecke einer Mittelfeldspielerin: schnell hin, locker zurück.',
    setup: 'Alle an der Restraining Line (22 m vor dem Tor). Ohne Markierung: Strecke von etwa 45 m.',
    steps: [
      'Sprint bis zur anderen Restraining Line, locker zurücktraben. Sechs Mal.',
      'Zwei Minuten Pause.',
      'Sprint bis zum Mittelkreis, Stopp, rückwärts 5 m, wieder nach vorne. Vier Mal.',
      'Zum Schluss eine Länge mit 100 %.'
    ],
    coaching: [
      'Tempo so wählen, dass der letzte Lauf so schnell ist wie der erste.',
      'Beim Stoppen tief werden und die Knie gerade halten.',
      'In der Pause gehen, nicht sitzen.'
    ],
    variations: [
      'Mit Ball und Pass am Ende.',
      'Als Staffel in zwei Gruppen.'
    ],
    video: '',
    search: 'lacrosse midfield conditioning sprints'
  },
  {
    id: 'w-ko-mittelfeld',
    name: 'Mittelfeld-Intervalle mit Ball',
    positions: ['alle'],
    category: 'kondition',
    duration: 12,
    level: 'fortgeschritten',
    minPlayers: 4,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor', 'Hütchen'],
    summary: 'Angreifen, zurücksprinten, verteidigen: ein Umlauf ohne Pause, danach Erholung.',
    setup: 'Zweierteams, Start an der Mittellinie. Ein Tor, Bälle an der Mittellinie.',
    steps: [
      'Mit Ball zum Tor laufen und abschliessen.',
      'Sofort zurück zur Mittellinie sprinten.',
      'Rückwärts und seitlich 10 m verteidigen, dann Ground Ball aufnehmen.',
      'Pass zur Partnerin, sie startet. Wer fertig ist, hat Pause.',
      'Sechs Umläufe pro Person.'
    ],
    coaching: [
      'Auch müde sauber cradeln und platziert schiessen.',
      'Der Rückweg ist der wichtigste Sprint.',
      'Tief atmen und den Kopf oben behalten.'
    ],
    variations: [
      'Zwei Teams gegeneinander.',
      'Ohne Tor: Der Pass zum Coach ersetzt den Abschluss.'
    ],
    video: '',
    search: 'women\'s lacrosse conditioning with ball drill'
  },
  {
    id: 'w-ko-faecher',
    name: 'Fächer-Läufe vor dem Tor',
    positions: ['alle'],
    category: 'kondition',
    duration: 8,
    level: 'alle',
    minPlayers: 2,
    needsGoalie: false,
    equipment: ['Hütchen'],
    summary: 'Kurze Wege mit vielen Richtungswechseln, genau wie in der Verteidigung vor dem Tor.',
    setup: 'Fünf Hütchen auf dem 11-m-Bogen, ein Hütchen in der Mitte vor dem Torkreis.',
    steps: [
      'Vom mittleren Hütchen zum ersten auf dem Bogen sprinten, antippen und zurück.',
      'So der Reihe nach alle fünf Hütchen.',
      'Vorwärts hinaus, rückwärts oder seitlich zurück.',
      'Eine Person läuft, die andere erholt sich. Je fünf Durchgänge.'
    ],
    coaching: [
      'Kurze Schritte vor dem Hütchen, tiefe Hüfte.',
      'Beim Rückweg bleibt der Blick beim gedachten Ball.',
      'Knie und Fuss zeigen in die Laufrichtung.'
    ],
    variations: [
      'Die Partnerin ruft die Nummer des Hütchens.',
      'Mit Stock in Verteidigungshaltung.'
    ],
    video: '',
    search: 'lacrosse defense agility cone drill'
  },
  {
    id: 'w-ko-kraft',
    name: 'Kraftkreis für Beine und Rumpf',
    positions: ['alle'],
    category: 'kondition',
    duration: 12,
    level: 'alle',
    minPlayers: 1,
    needsGoalie: false,
    equipment: [],
    summary: 'Sechs Übungen ohne Geräte. Starke Beine und ein stabiler Rumpf helfen bei Sprints, Stopps und im Schuss.',
    setup: 'Sechs Stationen im Kreis, 40 Sekunden Arbeit, 20 Sekunden Wechsel. Zwei Runden.',
    steps: [
      'Kniebeuge auf einem Bein, so tief es sauber geht.',
      'Seitstütz, nach der Hälfte die Seite wechseln.',
      'Ausfallschritte rückwärts im Wechsel.',
      'Liegestütz, bei Bedarf auf den Knien.',
      'Beckenheben auf einem Bein.',
      'Unterarmstütz mit abwechselndem Antippen der Schulter.'
    ],
    coaching: [
      'Das Knie bleibt über dem Fuss und kippt nicht nach innen.',
      'Rücken gerade, ruhig weiteratmen.',
      'Lieber fünf saubere Wiederholungen als zehn schnelle.'
    ],
    variations: [
      'Zu zweit: Die eine hält die Position, die andere zählt und korrigiert.',
      'Bei Schmerzen die Übung auslassen und mit dem Coach sprechen.'
    ],
    video: '',
    search: 'lacrosse bodyweight strength circuit knee stability'
  },
  {
    id: 'w-ko-staffel',
    name: 'Staffel: Ground Balls holen',
    positions: ['alle'],
    category: 'kondition',
    duration: 8,
    level: 'alle',
    minPlayers: 6,
    needsGoalie: false,
    equipment: ['Bälle', 'Hütchen'],
    summary: 'Sprint, Ball aufnehmen, zurück: Wettkampf, der fast vergessen lässt, wie anstrengend er ist.',
    setup: 'Zwei bis drei Teams hinter einer Linie. 20 m entfernt liegen fünf Bälle pro Team.',
    steps: [
      'Die Erste sprintet los, nimmt einen Ball auf und cradelt zurück.',
      'Sie übergibt den Ball mit einem kurzen Pass an die Nächste, diese legt ihn ab und startet.',
      'Gewonnen hat das Team, das zuerst alle fünf Bälle geholt hat.',
      'Drei Durchgänge, danach zwei mit der schwächeren Hand.'
    ],
    coaching: [
      'Tief zum Ball und durchlaufen.',
      'Fällt der Ball unterwegs, wird er selbst wieder aufgenommen.',
      'Anfeuern ist Pflicht.'
    ],
    variations: [
      'Hütchen-Slalom auf dem Rückweg.',
      'Zwei Spielerinnen aus verschiedenen Teams kämpfen um denselben Ball.'
    ],
    video: '',
    search: 'lacrosse ground ball relay race'
  },

  /* ============================== ABSCHLUSS ============================== */
  {
    id: 'w-cd-auslaufen',
    name: 'Auslaufen und Beweglichkeit',
    positions: ['alle'],
    category: 'cooldown',
    duration: 8,
    level: 'alle',
    minPlayers: 1,
    needsGoalie: false,
    equipment: [],
    summary: 'Puls senken, Hüfte und Schultern lockern, gut in den Feierabend kommen.',
    setup: 'Zwei Runden um das Feld, danach alle im Kreis.',
    steps: [
      'Zwei Runden ganz locker auslaufen und dabei reden.',
      'Hüftbeuger im Ausfallschritt, 30 Sekunden pro Seite.',
      'Oberschenkel hinten und Waden, je 30 Sekunden pro Seite.',
      'Schulter quer vor den Körper ziehen, dann Arme hinter dem Rücken öffnen.',
      'Auf dem Rücken liegen, Knie zur Seite fallen lassen und ruhig atmen.'
    ],
    coaching: [
      'Dehnen bis zum leichten Zug, nicht bis zum Schmerz.',
      'Trinken nicht vergessen.',
      'Wer etwas spürt, meldet es jetzt.'
    ],
    variations: [
      'Eine Spielerin leitet die Übungen an.',
      'Mit Ruhepuls-Wettbewerb: Wer ist zuerst unter 100?'
    ],
    video: '',
    search: 'cool down stretching routine field sport'
  },
  {
    id: 'w-cd-duell',
    name: 'Freie-Position-Duell',
    positions: ['alle'],
    category: 'cooldown',
    duration: 10,
    level: 'alle',
    minPlayers: 6,
    needsGoalie: false,
    equipment: ['Bälle', 'Tor'],
    summary: 'Zum Schluss ein Wettkampf vom 11-m-Bogen: zwei Teams, ein Pfiff, ein Schuss.',
    setup: 'Zwei Teams an je einer Markierung links und rechts der Mitte. Goalie im Tor oder Ziele in den Ecken.',
    steps: [
      'Abwechselnd startet je eine Schützin auf Pfiff.',
      'Tor gibt einen Punkt, Tor in die angesagte Ecke zwei.',
      'Nach jeder Runde eine Markierung weiter nach aussen.',
      'Wer nach fünf Runden vorne liegt, gewinnt. Das andere Team räumt die Bälle auf.'
    ],
    coaching: [
      'Dieselbe Vorbereitung wie im Spiel: stehen, atmen, Ecke wählen.',
      'Nach dem Schuss vor dem Torkreis bleiben.',
      'Beide Teams klatschen für die Goalie mit.'
    ],
    variations: [
      'Wer trifft, bleibt im Spiel, wer verschiesst, scheidet aus.',
      'Goalie gegen alle: Bei fünf Paraden gewinnt sie.'
    ],
    video: '',
    search: 'women\'s lacrosse free position competition'
  },
  {
    id: 'w-cd-passkette',
    name: 'Passkette ohne Fehler',
    positions: ['alle'],
    category: 'cooldown',
    duration: 6,
    level: 'alle',
    minPlayers: 5,
    needsGoalie: false,
    equipment: ['Bälle'],
    summary: 'Locker ausklingen mit einem gemeinsamen Ziel: so viele Pässe am Stück wie möglich.',
    setup: 'Alle im Kreis, 5–8 m Abstand, ein Ball.',
    steps: [
      'Den Ball mit Namen quer durch den Kreis passen und laut mitzählen.',
      'Fällt er, beginnt die Zählung von vorne.',
      'Drei Versuche, die beste Zahl wird aufgeschrieben.',
      'Nächstes Training: Rekord brechen.'
    ],
    coaching: [
      'Einfache, gut fangbare Pässe.',
      'Vor dem Pass Blickkontakt aufnehmen.',
      'Ruhig bleiben, wenn die Zahl steigt.'
    ],
    variations: [
      'Nur mit der schwächeren Hand.',
      'Zwei Bälle im Umlauf.'
    ],
    video: '',
    search: 'lacrosse circle passing game'
  },
  {
    id: 'w-cd-kreis',
    name: 'Schlusskreis',
    positions: ['alle'],
    category: 'cooldown',
    duration: 5,
    level: 'alle',
    minPlayers: 2,
    needsGoalie: false,
    equipment: [],
    summary: 'Fünf Minuten für das Team: Was war gut, was nehmen wir mit, wer braucht etwas?',
    setup: 'Alle stehen im Kreis, Handys bleiben in der Tasche.',
    steps: [
      'Jede nennt eine gute Aktion einer Mitspielerin.',
      'Coach fasst einen Lernpunkt in einem Satz zusammen.',
      'Nächster Termin, Fahrgemeinschaften und offene Fragen.',
      'Teamruf zum Abschluss.'
    ],
    coaching: [
      'Alle kommen zu Wort, auch die Neuen.',
      'Kurz bleiben: Fünf Minuten genügen.',
      'Zu- oder Absage für den nächsten Termin gleich in der App eintragen.'
    ],
    variations: [
      'Eine Spielerin leitet den Kreis.',
      'Vor einem Spiel: Jede sagt, worauf sie sich freut.'
    ],
    video: '',
    search: 'team huddle end of practice ideas'
  }
];
