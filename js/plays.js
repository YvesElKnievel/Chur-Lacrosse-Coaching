/*
 * Chur Lacrosse Trainer – Playbook (Standard-Spielzüge)
 * -----------------------------------------------------
 * Diese Spielzüge sehen alle Spieler und Coaches, die die App öffnen.
 * Eigene Spielzüge dauerhaft für alle hinzufügen: in der App den eigenen Spielzug öffnen →
 * „⋯“ → „Als Code kopieren“ und den Code direkt unter der Zeile „window.CL_PLAYS = [“ einfügen.
 *
 * Felder:
 *   id        eindeutige Kennung (Kleinbuchstaben, Zahlen, Bindestriche)
 *   name      Name des Spielzugs
 *   side      'attack' | 'defense'
 *   type      'grundlagen' | 'formation' | 'spielzug' | 'umschalten' | 'ueberzahl'
 *   level     'alle' | 'einsteiger' | 'fortgeschritten'
 *   summary   Kurzbeschreibung
 *   keys      Darauf achten (Liste)
 *   mistakes  Häufige Fehler (Liste)
 *   video     optional: Link zu einem Video (YouTube, Vimeo oder .mp4)
 *   search    optional: Suchbegriff für die YouTube-Suche
 *   board     Whiteboard: { view, layers: [{ name, note, items }] } – jede Ebene ist ein Schritt
 *
 * Spielfeld-Koordinaten in Yards: x 0–60, y 0–110. Das Gegnertor steht oben (30/15), unser Tor unten (30/95).
 * Die Verteidigungs-Spielzüge werden mit turn() vor unser Tor gespiegelt (oben/unten).
 */
(function () {
  'use strict';

  const r1 = (v) => Math.round(v * 10) / 10;
  const own = (x, y, label) => ({ type: 'player', team: 'own', x, y, label: label || '' });
  const opp = (x, y, label) => ({ type: 'player', team: 'opp', x, y, label: label || '' });
  /** Verteidiger zwischen Gegenspieler und Tor (Tor oben bei 30/15), Abstand d in Yards */
  const guard = (team, x, y, label, d) => {
    const dx = 30 - x;
    const dy = 15 - y;
    const l = Math.hypot(dx, dy) || 1;
    const k = d == null ? 4.2 : d;
    return { type: 'player', team, x: r1(x + (dx / l) * k), y: r1(y + (dy / l) * k), label: label || '' };
  };
  const ball = (x, y) => ({ type: 'ball', x, y });
  const arrow = (kind) => (x1, y1, x2, y2, o) => Object.assign({ type: 'arrow', kind, x1, y1, x2, y2 }, o || {});
  const run = arrow('run');
  const pass = arrow('pass');
  const dodge = arrow('dodge');
  const pick = arrow('pick');
  const text = (x, y, t, color) => (color ? { type: 'text', x, y, text: t, color } : { type: 'text', x, y, text: t });
  const zone = (x, y, r, color) => ({ type: 'zone', x, y, r, color });
  const step = (name, note, items) => ({ name, note, items });
  const RED = { color: 'red' };
  const red = (o) => Object.assign({ color: 'red' }, o);
  /** Spiegeln: Szene von „Tor oben“ vor unser Tor (unten) verschieben. Links und rechts bleiben gleich. */
  const turn = (layers) => layers.map((l) => Object.assign({}, l, {
    items: l.items.map((it) => {
      const o = Object.assign({}, it);
      ['y', 'y1', 'y2', 'cy'].forEach((k) => { if (typeof o[k] === 'number') o[k] = r1(110 - o[k]); });
      return o;
    })
  }));

  /* 2-3-1-Aufstellung: X hinter dem Tor, zwei Wings, Crease, zwei oben */
  const P = { A1: [30, 6], A2: [12, 17], A3: [48, 17], M3: [30, 25], M1: [21, 32], M2: [39, 32] };
  const ours231 = () => Object.keys(P).map((k) => own(P[k][0], P[k][1], k));
  const theirs231 = () => Object.keys(P).map((k) => opp(P[k][0], P[k][1]));
  const guards = (team, dist, labels) => Object.keys(P).map((k) => guard(team, P[k][0], P[k][1], labels ? labels[k] : '', dist && dist[k]));
  const DLAB = { A1: 'D1', A2: 'D2', A3: 'D3', M3: 'M3', M1: 'M1', M2: 'M2' };

  window.CL_PLAYS = [

    /* ================================ ATTACK ================================ */
    {
      id: 'pb-231',
      name: '2-3-1 Grundaufstellung',
      side: 'attack',
      type: 'formation',
      level: 'einsteiger',
      summary: 'Die Standard-Aufstellung im 6 gegen 6: zwei Spieler oben, drei auf einer Linie vor dem Tor (zwei Wings und Crease) und einer hinter dem Tor (X). Gute Abstände öffnen Räume für Dodges.',
      keys: [
        'Abstände halten: etwa 10–12 m zwischen den Spielern',
        'Den Ball nie länger als 2–3 Sekunden halten – ausser beim Dodge',
        'Nach jedem Dodge die Positionen wieder auffüllen (Rotation)',
        'Immer anspielbar sein: Stock hoch, Blick zum Ball'
      ],
      mistakes: [
        'Alle laufen zum Ball und machen den Raum eng',
        'Quer passen ohne Ziel – kein Druck aufs Tor'
      ],
      video: '',
      search: 'lacrosse 2-3-1 offense',
      board: {
        view: 'attack',
        layers: [
          step('Aufstellung', 'Zwei oben (M1, M2), drei auf Torhöhe (A2, M3 an der Crease, A3) und einer hinter dem Tor (A1 auf X). Jeder hat seinen eigenen Raum.',
            ours231().concat(guards('opp'), [opp(30, 16.3, 'G'), ball(31.6, 4.4)])),
          step('Ball bewegen', 'Der Ball läuft schneller als jeder Verteidiger: schnelle Pässe rund um die Aufstellung, bis eine Lücke entsteht.', [
            pass(31.4, 7.2, 46.4, 16), pass(47.2, 18.8, 39.9, 30.2), pass(37.4, 32, 22.6, 32)
          ]),
          step('Dodge & Auffüllen', 'M1 dodged von oben Richtung Tor. M3 macht an der Crease Platz, M2 füllt oben die Mitte auf (Sicherheit und Rückpass).', [
            dodge(21, 32, 24.5, 21, { cx: 16.5, cy: 25 }), run(30, 25, 37, 22.5), run(39, 32, 31, 35)
          ])
        ]
      }
    },

    {
      id: 'pb-pick-roll',
      name: 'Pick & Roll von oben',
      side: 'attack',
      type: 'spielzug',
      level: 'fortgeschritten',
      summary: 'M2 stellt dem ballführenden M1 einen Block (Pick). M1 dodged eng am Block vorbei Richtung Tor, M2 dreht ab (Roll) und ist frei, wenn die Verteidigung wechselt.',
      keys: [
        'Block erst stellen, dann stillstehen – sonst Foul (Moving Pick)',
        'Ballträger wartet, bis der Block steht, und läuft Schulter an Schulter daran vorbei',
        'Roll immer Richtung Tor, Stock hoch als Ziel',
        'Der Rest hält die Abstände, damit niemand aushelfen kann'
      ],
      mistakes: [
        'Zu früh losdodgen, bevor der Block steht',
        'Der Blocksteller bleibt stehen, statt abzudrehen'
      ],
      video: '',
      search: 'lacrosse pick and roll',
      board: {
        view: 'attack',
        layers: [
          step('Aufstellung', 'Ball bei M1 oben links. M2 steht oben rechts und bereitet den Block vor.',
            ours231().concat(guards('opp'), [opp(30, 16.3, 'G'), ball(19.4, 30.4)])),
          step('Block stellen', 'M2 läuft zum Verteidiger von M1 und stellt sich neben ihn – breit, Stock senkrecht, dann still stehen.', [
            pick(39, 32, 27.6, 29.8)
          ]),
          step('Dodge & Roll', 'M1 zieht eng am Block vorbei Richtung Tor. M2 dreht sich zum Tor ab (Roll). Wechselt die Verteidigung, ist M2 frei – sonst schiesst M1.', [
            dodge(21, 32, 29.5, 22.5, { cx: 30, cy: 35 }), run(27.6, 29.8, 35, 22.5, { cx: 33, cy: 29 }), pass(29.8, 22.2, 33.4, 22.6)
          ])
        ]
      }
    },

    {
      id: 'pb-fastbreak',
      name: 'Fast Break 4 gegen 3',
      side: 'attack',
      type: 'umschalten',
      level: 'alle',
      summary: 'Nach einem Ballgewinn gibt es oft eine Überzahl. Vier Angreifer im Quadrat gegen drei Verteidiger im Dreieck: den Ball schnell aufs Tor bringen, bis ein Verteidiger kommt – dann abspielen. Der Ball ist schneller als die Verteidigung.',
      keys: [
        'Mit dem Ball geradeaus aufs Tor – die Verteidigung muss reagieren',
        'Kurze, sichere Pässe, Stock aussen (weg vom Verteidiger)',
        'Nie quer vor dem Tor durch die Mitte passen',
        'Abschluss nach wenigen Sekunden, bevor die Verteidigung zurück ist'
      ],
      mistakes: [
        'Zu früh passen, bevor ein Verteidiger kommt',
        'Die Angreifer laufen dem Ball entgegen statt die Positionen zu halten'
      ],
      video: '',
      search: 'lacrosse fast break 4v3',
      board: {
        view: 'attack',
        layers: [
          step('Situation', 'M bringt den Ball nach vorne. Drei Angreifer stehen im Quadrat bereit, die drei Verteidiger im Dreieck vor dem Tor.', [
            own(24, 38, 'M'), own(40, 27, 'A3'), own(19, 17, 'A1'), own(41, 17, 'A2'),
            opp(30, 24), opp(24, 18.8), opp(36, 18.8), opp(30, 16.3, 'G'), ball(25.6, 39.6)
          ]),
          step('Ball zum Tor', 'M läuft mit dem Ball direkt aufs Tor zu, bis ein Verteidiger kommt. Nicht zu früh abspielen!', [
            dodge(24, 38, 26, 28.6), run(30, 24, 27.6, 26.2, RED)
          ]),
          step('Pass & Abschluss', 'Der Pass geht zum Spieler, dessen Verteidiger herausgerückt ist. Weiterpassen, bis einer frei vor dem Tor steht – meist zwei Pässe, dann Schuss aus kurzer Distanz.', [
            pass(27.4, 28.2, 38.4, 27), run(36, 18.8, 39, 23.4, RED), pass(40.6, 25.2, 41, 19.4), pass(40, 16.4, 31.6, 15.4, RED), text(37, 11.5, 'Schuss', 'red')
          ])
        ]
      }
    },

    {
      id: 'pb-dodge-extra',
      name: 'Dodge vom Wing & Extra-Pass',
      side: 'attack',
      type: 'spielzug',
      level: 'alle',
      summary: 'A3 dodged vom rechten Wing Richtung Tor. Sobald ein Verteidiger aushilft (Slide), geht der Ball zum frei gewordenen Mitspieler – und von dort noch einmal weiter (Extra-Pass) zum besten Schuss.',
      keys: [
        'Dodge mit Ziel Tor – die Verteidigung zum Helfen zwingen',
        'Kopf hoch beim Dodge: Wer kommt? Wer ist frei?',
        'Der freie Mitspieler ruft und hält den Stock bereit',
        'Nicht der erste freie Schuss, sondern der beste: lieber ein Pass mehr'
      ],
      mistakes: [
        'Mit Tunnelblick weiterdodgen, obwohl die Hilfe schon da ist',
        'Der freie Spieler steht still statt anspielbar zu sein'
      ],
      video: '',
      search: 'lacrosse dodge and extra pass',
      board: {
        view: 'attack',
        layers: [
          step('Aufstellung', 'Ball bei A3 auf dem rechten Wing.',
            ours231().concat(guards('opp'), [opp(30, 16.3, 'G'), ball(49.6, 15.4)])),
          step('Dodge & Slide', 'A3 dodged nach oben Richtung Tor (Topside). Der Verteidiger von M2 hilft aus (Slide).', [
            dodge(48, 17, 40, 23, { cx: 47.5, cy: 25.5 }), run(37, 28.3, 41.4, 25, RED)
          ]),
          step('Pass & Extra-Pass', 'A3 spielt sofort zum frei gewordenen M2. Der Verteidiger von M1 rückt nach – also spielt M2 noch einmal weiter zu M1, der frei schiesst.', [
            pass(40, 23, 38.6, 30.2), run(23, 28.3, 33.4, 29.6, RED), pass(37.4, 32.4, 22.6, 32.4), pass(21.6, 30.4, 29.2, 16.4, RED)
          ])
        ]
      }
    },

    {
      id: 'pb-emo-33',
      name: 'Überzahl 3-3 (Man-Up)',
      side: 'attack',
      type: 'ueberzahl',
      level: 'fortgeschritten',
      summary: 'Bei einer Zeitstrafe des Gegners spielen wir 6 gegen 5. Aufstellung 3-3: drei oben, drei auf Torhöhe. Den Ball schnell bewegen, bis die Verteidigung nicht mehr nachkommt – dann der Schuss.',
      keys: [
        'Der Ball bewegt sich – die Spieler halten ihre Positionen',
        'Fangen in Schussposition: Stock oben, bereit zum sofortigen Schuss',
        'Geduld: der beste Schuss kommt oft nach 4–6 Pässen',
        'Die Strafzeit im Blick behalten'
      ],
      mistakes: [
        'Zu schnell aus schlechter Position schiessen',
        'Dodgen statt passen – in Überzahl gewinnt der Pass'
      ],
      video: '',
      search: 'lacrosse man up 3-3 offense',
      board: {
        view: 'attack',
        layers: [
          step('Aufstellung 3-3', 'Oben M1, M2, M3, unten A2, A1 an der Crease und A3. Die fünf Verteidiger stehen in einer Box mit einem Spieler an der Crease.', [
            own(18, 31, 'M1'), own(30, 33, 'M2'), own(42, 31, 'M3'), own(17, 17, 'A2'), own(30, 24.6, 'A1'), own(43, 17, 'A3'),
            opp(24, 27), opp(36, 27), opp(22, 19.4), opp(38, 19.4), opp(30, 20.4), opp(30, 16.2, 'G'), ball(31.6, 34.6)
          ]),
          step('Ball bewegen', 'Schnelle, harte Pässe – gerne mit Skip-Pass über einen Mitspieler hinweg. Die fünf Verteidiger müssen immer nachrotieren.', [
            pass(28.6, 33.4, 19.6, 31.6), pass(18.4, 33, 41.6, 33, { cx: 30, cy: 41.5 }), run(36, 27, 39.4, 28.6, RED)
          ]),
          step('Schuss', 'M3 schiesst, sobald er frei ist. A1 steht dem Goalie in der Sicht (Screen) und wartet auf Abpraller.', [
            pass(41.4, 29.4, 31.2, 15.8, RED), text(37, 12, 'Schuss', 'red')
          ])
        ]
      }
    },

    {
      id: 'pb-ride',
      name: 'Ride nach Ballverlust',
      side: 'attack',
      type: 'umschalten',
      level: 'alle',
      summary: 'Nach einem Save oder Ballverlust in der Angriffshälfte holen wir uns den Ball zurück: Die Angreifer stellen sofort die Passwege zu und drängen den Ballträger zur Seitenlinie, damit der Gegner nicht über die Mittellinie kommt.',
      keys: [
        'Sofort umschalten – die ersten Sekunden nach dem Ballverlust zählen',
        'Passwege zustellen statt dem Ball hinterherzulaufen',
        'Ballträger zur Seitenlinie drängen, nie in die Mitte',
        'An der Seitenlinie doppeln: die Linie hilft uns verteidigen'
      ],
      mistakes: [
        'Alle rennen zum Ball – hinten ist dann ein Gegner frei',
        'Unnötige Fouls aus Frust'
      ],
      video: '',
      search: 'lacrosse ride',
      board: {
        view: 'attack',
        layers: [
          step('Situation', 'Der gegnerische Goalie hat den Ball nach einem Save. Seine Verteidiger laufen breit an die Seiten (Break-out).', [
            opp(30, 16.3, 'G'), ball(32, 18.4), opp(9, 24), opp(51, 24), opp(30, 4.6), opp(22, 47), opp(38, 47),
            own(30, 23.6, 'A1'), own(13, 28, 'A2'), own(47, 28, 'A3'), own(21, 40, 'M1'), own(39, 40, 'M2'),
            run(22, 19, 10.4, 23.2, RED), run(38, 19, 49.6, 23.2, RED)
          ]),
          step('Passwege zu', 'A1 bleibt mit hohem Stock vor dem Goalie. A2 und A3 stellen sich in die Passwege zu den Verteidigern.', [
            run(13, 28, 17.6, 22.2), run(47, 28, 42.4, 22.2)
          ]),
          step('Doppeln an der Seite', 'Kommt der Pass trotzdem, sofort Druck auf den Ballträger und ihn zur Seitenlinie drängen. Der nächste Mittelfeldspieler kommt zum Doppeln.', [
            pass(29, 17.6, 10.6, 23.2, RED), run(17.6, 22.2, 11.6, 26.2), dodge(9, 24, 7.4, 35, RED), run(21, 40, 9.8, 36.6)
          ])
        ]
      }
    },

    /* ================================ DEFENSE ================================ */
    {
      id: 'pb-d-position',
      name: 'Ball – Mann – Tor: Grundstellung',
      side: 'defense',
      type: 'grundlagen',
      level: 'einsteiger',
      summary: 'Die Basis jeder Verteidigung: Jeder Verteidiger steht zwischen seinem Gegenspieler und dem eigenen Tor. Am Ball wird Druck gemacht, weiter weg vom Ball rücken die Verteidiger nach innen und helfen.',
      keys: [
        'Ball – Mann – Tor: immer zwischen Gegenspieler und Tor',
        'Am Ball: Druck machen, Stock auf die Hände des Gegners, Füsse bewegen',
        'Weg vom Ball: nach innen sinken, Kopf drehen – Ball und Gegenspieler sehen',
        'Laut reden: „Ball!“, „Hilfe da!“, „Ich hab ihn!“'
      ],
      mistakes: [
        'Nur auf den eigenen Gegenspieler schauen und den Ball verlieren',
        'Auf der ballfernen Seite zu weit draussen stehen'
      ],
      video: '',
      search: 'lacrosse team defense positioning',
      board: {
        view: 'defense',
        layers: turn([
          step('Grundstellung', 'Ball beim Gegner oben rechts. Der Verteidiger am Ball steht eng, die anderen rücken je nach Entfernung zum Ball nach innen.',
            theirs231().concat(guards('own', { A3: 8, M1: 7, A2: 7.5 }, DLAB), [own(30, 16.3, 'G'), ball(40.6, 33.6)])),
          step('Das Hole schützen', 'Der Raum direkt vor dem Tor („Hole“) wird immer geschützt. Auf der ballfernen Seite hat jeder ein Auge beim Ball und eines beim Gegenspieler.', [
            zone(30, 22, 6, 'yellow'), text(35.4, 23, 'Hole', 'yellow')
          ]),
          step('Ball wandert', 'Bei jedem Pass verschieben alle gemeinsam: Wer jetzt am Ball ist, geht auf Druck („Approach“), wer weiter weg ist, sinkt nach innen.', [
            pass(40.4, 30.4, 46.6, 18.8, RED), run(40, 16.1, 43.4, 16.8), run(37, 28.3, 34, 25)
          ])
        ])
      }
    },

    {
      id: 'pb-d-adjacent',
      name: 'Adjacent-Slide & Rotation',
      side: 'defense',
      type: 'spielzug',
      level: 'fortgeschritten',
      summary: 'Wird ein Verteidiger überlaufen, hilft der direkte Nachbar (Adjacent) und übernimmt den Ballträger. Die übrigen rotieren nach, damit niemand frei vor dem Tor steht.',
      keys: [
        'Früh und laut rufen: „Slide!“ bzw. „Hot!“',
        'Wer slidet, kommt kontrolliert und mit dem Stock voraus',
        'Rotation zum Tor hin denken: zuerst die gefährlichste Position decken',
        'Nach dem Slide neu sortieren – reden!'
      ],
      mistakes: [
        'Zu spät sliden – der Angreifer schiesst schon',
        'Zwei Verteidiger am Ball, aber niemand übernimmt den freien Spieler'
      ],
      video: '',
      search: 'lacrosse adjacent slide defense',
      board: {
        view: 'defense',
        layers: turn([
          step('Aufstellung', 'Ball beim Gegner oben rechts. Alle stehen in Grundstellung, der Wing-Verteidiger rechts ist bereit zum Helfen.',
            theirs231().concat(guards('own', { A3: 8, M1: 7, A2: 7.5 }, DLAB), [own(30, 16.3, 'G'), ball(40.6, 33.6)])),
          step('Dodge & Slide', 'Der Gegner oben rechts schlägt seinen Verteidiger M2. D3, der Nachbar am Wing, rückt sofort aus und stellt sich dem Ballträger („Slide!“).', [
            dodge(39, 32, 43, 24.5, red({ cx: 44.5, cy: 30 })), run(37, 28.3, 40, 25.4), run(40, 16.1, 42, 21.4)
          ]),
          step('Rotation', 'Jetzt ist der rechte Wing frei. M3 rotiert von der Crease zu ihm, M1 sinkt zur Crease. M2 läuft zurück in die Mitte und übernimmt den nächsten offenen Spieler.', [
            run(30, 20.8, 44.2, 17.8, { cx: 38, cy: 21.5 }), run(24.3, 25.8, 29, 23.4), run(40, 25.4, 33.6, 28.8)
          ])
        ])
      }
    },

    {
      id: 'pb-d-x',
      name: 'Dodge von hinter dem Tor (X)',
      side: 'defense',
      type: 'spielzug',
      level: 'fortgeschritten',
      summary: 'Der Angreifer hinter dem Tor dodged um die Torseite. Der Crease-Verteidiger ist „heiss“ (Hot) und kommt ihm vor dem Tor entgegen. Die ballferne Seite schliesst sofort die Crease.',
      keys: [
        'Vorher klären und ansagen: Wer ist Hot?',
        'Der Verteidiger auf X drängt nach aussen (weg vom Tor), nie nach innen',
        'Der Slide trifft den Ballträger, bevor er schiesst',
        'Der Goalie dirigiert: „Ball hinten!“, „Hot!“'
      ],
      mistakes: [
        'Der X-Verteidiger lässt den Angreifer innen vorbei',
        'Nach dem Slide bleibt die Crease offen'
      ],
      video: '',
      search: 'lacrosse defense dodge from X',
      board: {
        view: 'defense',
        layers: turn([
          step('Aufstellung', 'Ball hinter dem Tor (X). Die Verteidiger sinken nach innen, damit niemand frei vor dem Tor steht.',
            theirs231().concat(guards('own', { A2: 6, A3: 6, M1: 7, M2: 7 }, DLAB), [own(30, 16.3, 'G'), ball(31.6, 4.4)])),
          step('Dodge & Crease-Slide', 'Der Angreifer dodged um die rechte Torseite. D1 bleibt dran und drängt nach aussen, M3 an der Crease ist Hot und kommt ihm entgegen.', [
            dodge(30, 6, 37.8, 14.4, red({ cx: 39.5, cy: 5.5 })), run(30, 10.2, 35.4, 12.4, { cx: 35, cy: 9.4 }), run(30, 20.8, 36.4, 17.8)
          ]),
          step('Crease zumachen', 'Jetzt ist der Crease-Angreifer frei. D2 von der ballfernen Seite sinkt sofort zur Crease. Oben rücken alle eine Position nach.', [
            run(18, 16.3, 27, 22.4), run(24.3, 25.8, 17.2, 19.6)
          ])
        ])
      }
    },

    {
      id: 'pb-d-mandown',
      name: 'Unterzahl: Box (5 gegen 6)',
      side: 'defense',
      type: 'ueberzahl',
      level: 'fortgeschritten',
      summary: 'Nach einer Strafe verteidigen wir mit fünf Feldspielern gegen sechs. Vier bilden eine Box vor dem Tor, einer steht an der Crease. Am Ball wird kurz Druck gemacht, alle anderen schützen die Mitte und rotieren bei jedem Pass.',
      keys: [
        'Kompakt bleiben: Mitte zu, Schüsse nach aussen zwingen',
        'Stöcke in die Passwege halten',
        'Nicht jagen: kurz Druck, dann zurück in die Box',
        'Abpraller sichern und den Ball sofort clearen'
      ],
      mistakes: [
        'Zu weit herausrücken – hinter dem Verteidiger entsteht eine Lücke',
        'Dem Ball hinterherschauen und die Crease vergessen'
      ],
      video: '',
      search: 'lacrosse man down defense',
      board: {
        view: 'defense',
        layers: turn([
          step('Box + Crease', 'Vier Verteidiger bilden eine Box, einer steht an der Crease. Die Gegner stehen in einer 3-3-Aufstellung.', [
            opp(18, 31), opp(30, 33), opp(42, 31), opp(17, 17), opp(30, 24.6), opp(43, 17),
            own(24, 27, '1'), own(36, 27, '2'), own(22, 19.4, '3'), own(38, 19.4, '4'), own(30, 20.4, '5'), own(30, 16.2, 'G'), ball(16.4, 32.6)
          ]),
          step('Druck auf den Ball', 'Der nächste Box-Verteidiger macht Druck auf den Ball – aber nicht zu weit raus. Die anderen verschieben zur Ballseite und halten die Mitte zu.', [
            run(24, 27, 20.6, 28.6), run(36, 27, 31.6, 27.6), run(38, 19.4, 35, 20.4)
          ]),
          step('Pass & Rotation', 'Bei einem Pass rückt der nächste Verteidiger auf den Ball, die anderen drehen mit. Ziel: keine Schüsse aus der Mitte – Schüsse von aussen hält der Goalie.', [
            pass(19.6, 32.2, 40.4, 32.2, red({ cx: 30, cy: 41.5 })), run(31.6, 27.6, 38.6, 28.4), run(20.6, 28.6, 25, 26.4)
          ])
        ])
      }
    },

    {
      id: 'pb-d-clear',
      name: 'Clear nach einem Save',
      side: 'defense',
      type: 'umschalten',
      level: 'alle',
      summary: 'Nach einem Save bringt die Verteidigung den Ball über die Mittellinie. Die Verteidiger laufen breit an die Seiten (Break-out), der Goalie spielt den freien Spieler an, das Mittelfeld bietet sich vorne an.',
      keys: [
        'Break-out sofort beim Save – nicht erst schauen',
        'Breit spielen: Seitenlinien nutzen, die Mitte vor dem eigenen Tor meiden',
        'Nie quer vor dem eigenen Tor passen',
        'Das Mittelfeld bietet sich an und kommt dem Ball entgegen'
      ],
      mistakes: [
        'Alle laufen nach vorne – niemand ist für den kurzen Pass da',
        'Zu lange zögern: Die Zeit für den Clear ist begrenzt (Regelwerk beachten)'
      ],
      video: '',
      search: 'lacrosse clearing after save',
      board: {
        view: 'full',
        layers: turn([
          step('Save & Break-out', 'Sobald der Goalie den Ball hat: „Break!“ Die Verteidiger laufen breit Richtung Seitenlinien, einer hinter das Tor. So hat der Goalie mehrere Anspielstationen.', [
            own(30, 16.3, 'G'), ball(31.8, 17.8), own(22, 20, 'D1'), own(38, 20, 'D2'), own(34.6, 23, 'D3'),
            own(14, 42, 'M1'), own(46, 42, 'M2'), own(30, 47, 'M3'), opp(25, 28), opp(36, 29), opp(30, 36),
            run(22, 20, 8, 26), run(38, 20, 52, 26), run(34.6, 23, 34.4, 7.4, { cx: 43, cy: 13 })
          ]),
          step('Outlet-Pass', 'Der Goalie spielt den freien Verteidiger an – meist auf der Seite weg vom Druck. D1 läuft mit dem Ball an der Seitenlinie nach vorne, solange niemand kommt.', [
            pass(30.6, 18.4, 9.4, 25.4), dodge(8, 27.4, 8.4, 41.4), run(14, 42, 13, 49.6), run(25, 28, 12.4, 33, RED)
          ]),
          step('Über die Mittellinie', 'Spätestens wenn ein Gegner kommt: Pass nach vorne ins Mittelfeld. M1 trägt den Ball über die Mittellinie – das Zeitlimit für den Clear beachten.', [
            pass(9.6, 42.6, 12.4, 47.8), dodge(13, 51, 17, 63.4), text(30, 58.6, 'Mittellinie')
          ])
        ])
      }
    }
  ];
})();
