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
  /* Unsere Verteidigung: drei Close-Defender (D1–D3), zwei Kurzstock-Middies (M1, M2) und immer ein LSM (Langstock-Middie) */
  const DLAB = { A1: 'D1', A2: 'D2', A3: 'D3', M3: 'LSM', M1: 'M1', M2: 'M2' };

  /** Spieler einer Aufstellung { Label: [x, y] }; labels: eigene Beschriftung je Position */
  const lineup = (side, pos, labels) => Object.keys(pos).map((k) => (side === 'own' ? own : opp)(pos[k][0], pos[k][1], (labels && labels[k]) || k));
  const guardsOf = (team, pos, dist, labels) => Object.keys(pos).map((k) => guard(team, pos[k][0], pos[k][1], labels ? labels[k] : '', dist && dist[k]));
  /* Invert: Mittelfeldspieler hinter dem Tor, Angreifer oben */
  const INV = { A1: 'M1', A2: 'A2', A3: 'A3', M3: 'M3', M1: 'A1', M2: 'M2' };
  /* 1-4-1: einer oben, vier auf einer Linie, einer hinter dem Tor */
  const F141 = { A1: [30, 6], A2: [10, 23], M2: [23, 25.5], M3: [37, 25.5], A3: [50, 23], M1: [30, 37] };
  /* 2-2-2: zwei oben, zwei an der Crease, zwei hinter dem Tor */
  const F222 = { M1: [22, 33], M2: [38, 33], M3: [25, 22], A3: [35, 22], A1: [22, 8], A2: [38, 8] };
  /* Überzahl 1-4-1 */
  const E141 = { M1: [30, 34], A2: [13, 25], M2: [25, 22], M3: [35, 22], A3: [47, 25], A1: [30, 6] };
  /* 3-3-Zone: drei oben, drei vor dem Tor */
  const Z33 = [[20, 29], [30, 30.5], [40, 29], [19, 18.5], [30, 20.6], [41, 18.5]];
  /* Angriff gegen die Zone: in den Lücken */
  const VZ = { M1: [24.5, 35.5], M2: [35.5, 35.5], A2: [10.5, 25.5], A3: [49.5, 25.5], M3: [30, 25.4], A1: [30, 6] };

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

    {
      id: 'pb-141',
      name: '1-4-1 mit Crease-Picks',
      side: 'attack',
      type: 'formation',
      level: 'fortgeschritten',
      summary: 'Einer oben, vier auf einer Linie vor dem Tor, einer hinter dem Tor. Die beiden Crease-Spieler stellen sich gegenseitig Blocks (Picks) und werden so direkt vor dem Tor frei. Oben ist viel Platz für Dodges.',
      keys: [
        'Die zwei Crease-Spieler arbeiten zusammen: einer blockt, der andere läuft eng daran vorbei',
        'Der Spieler oben hält den Ball bereit und spielt erst, wenn der Cutter frei ist',
        'Fangen in Schussposition – vor dem Tor bleibt keine Zeit',
        'Nach dem Block zum Tor abdrehen (Roll): Oft ist der Blocksteller frei'
      ],
      mistakes: [
        'Der Block wird in der Bewegung gestellt (Foul)',
        'Beide Crease-Spieler laufen in denselben Raum'
      ],
      video: '',
      search: 'lacrosse 1-4-1 offense crease picks',
      board: {
        view: 'attack',
        layers: [
          step('Aufstellung', 'Oben M1 mit dem Ball. Auf einer Linie vor dem Tor: A2 und A3 auf den Wings, M2 und M3 an der Crease. A1 steht hinter dem Tor.',
            lineup('own', F141).concat(guardsOf('opp', F141), [opp(30, 16.3, 'G'), ball(31.6, 35.4)])),
          step('Crease-Pick', 'M2 stellt dem Verteidiger von M3 einen Block. M3 läuft eng daran vorbei nach oben in die Mitte – sein Verteidiger bleibt am Block hängen.', [
            pick(23, 25.5, 32, 24.4), run(37, 25.5, 26.5, 29.5, { cx: 34.5, cy: 30 })
          ]),
          step('Pass & Abschluss', 'M1 spielt M3 an, der sofort schiesst. Hilft ein anderer Verteidiger aus, dreht M2 nach dem Block zum Tor ab (Roll) und ist frei für den Pass.', [
            pass(29.6, 35.4, 27.2, 30.8), pass(26.8, 28.2, 29, 17.4, RED), run(32, 24.4, 35.6, 20.6)
          ])
        ]
      }
    },

    {
      id: 'pb-222',
      name: '2-2-2: Dodge von hinter dem Tor',
      side: 'attack',
      type: 'formation',
      level: 'alle',
      summary: 'Zwei oben, zwei an der Crease, zwei hinter dem Tor. Die Aufstellung ist ausgeglichen und eignet sich gut, um von hinten anzugreifen: Ein Angreifer dodged um die Torseite, die Crease-Spieler machen Platz und sind für den kurzen Pass bereit.',
      keys: [
        'Der Dodger hinter dem Tor greift die Torseite an, nicht die Ecke',
        'Der Crease-Spieler auf der Dodge-Seite macht Platz (Fade) und bleibt anspielbar',
        'Der zweite Spieler hinter dem Tor sichert X für Fehlschüsse (Backup)',
        'Erst oberhalb der Torlinie schiessen – sonst ist der Winkel zu spitz'
      ],
      mistakes: [
        'Der Crease-Spieler bleibt stehen und zieht den Verteidiger mit in den Dodge-Weg',
        'Niemand sichert hinter dem Tor – nach einem Fehlschuss ist der Ball weg'
      ],
      video: '',
      search: 'lacrosse 2-2-2 offense dodge from behind',
      board: {
        view: 'attack',
        layers: [
          step('Aufstellung', 'Oben M1 und M2, an der Crease M3 und A3, hinter dem Tor A1 (mit Ball) und A2.',
            lineup('own', F222).concat(guardsOf('opp', F222), [opp(30, 16.3, 'G'), ball(20.4, 6.6)])),
          step('Dodge & Fade', 'A1 dodged um die linke Torseite nach oben. M3 macht an der Crease Platz und gleitet zur Mitte (Fade). A2 rückt hinter dem Tor nach X, um Fehlschüsse zu sichern.', [
            dodge(22, 8, 21, 18.6, { cx: 13.5, cy: 11 }), run(25, 22, 29, 24.5), run(38, 8, 31.5, 4.6)
          ]),
          step('Slide & Pass', 'Hilft der Crease-Verteidiger aus, ist M3 frei: kurzer Pass und Schuss aus der Nahdistanz. Kommt keine Hilfe, schiesst A1 selbst.', [
            run(27.4, 18.6, 23.4, 18.4, RED), pass(22.2, 19.2, 28.4, 23.6), pass(29, 23, 29.8, 17.4, RED)
          ])
        ]
      }
    },

    {
      id: 'pb-invert',
      name: 'Invert: Mittelfeldspieler dodged von X',
      side: 'attack',
      type: 'spielzug',
      level: 'fortgeschritten',
      summary: 'Wie die 2-3-1, aber ein Mittelfeldspieler (M1) steht hinter dem Tor und ein Angreifer oben. Gegen M1 verteidigt oft ein Kurzstock-Mittelfeldspieler, der hinter dem Tor wenig Übung hat. Diesen Vorteil nutzen wir mit einem Dodge von X.',
      keys: [
        'Der Mittelfeldspieler auf X sucht das Duell gegen den schwächeren Verteidiger',
        'Der Wing auf der Dodge-Seite macht Platz (läuft nach oben weg)',
        'Der Crease-Spieler tritt in die Lücke, sobald sein Verteidiger hilft',
        'Nach dem Spielzug zurück in die normalen Positionen'
      ],
      mistakes: [
        'Zu lange warten: Die Verteidigung stellt sich auf den Wechsel ein',
        'Der Wing bleibt stehen und blockiert den Weg zum Tor'
      ],
      video: '',
      search: 'lacrosse invert offense midfielder behind the goal',
      board: {
        view: 'attack',
        layers: [
          step('Aufstellung', 'M1 steht hinter dem Tor, A1 oben links. Gegen M1 verteidigt ein Kurzstock (Mittelfeldspieler). Der Ball ist bei A3 auf dem rechten Wing.',
            lineup('own', P, INV).concat(guards('opp'), [opp(30, 16.3, 'G'), ball(49.6, 15.4), text(21.6, 10.6, 'Kurzstock', 'yellow')])),
          step('Ball nach hinten', 'A3 spielt den Ball hinter das Tor zu M1 und läuft danach nach oben weg – so ist die rechte Torseite frei.', [
            pass(48.2, 15.2, 32, 6.6), run(48, 17, 47, 27.5)
          ]),
          step('Dodge & Feed', 'M1 dodged um die rechte Torseite. Hilft der Crease-Verteidiger aus, tritt M3 in die Lücke und bekommt den Ball – Schuss aus kurzer Distanz.', [
            dodge(30, 6, 37.4, 15.6, { cx: 40.5, cy: 6 }), run(30, 20.8, 35, 17.6, RED), run(30, 25, 26.6, 21.4),
            pass(37, 16.6, 27.4, 21.2), pass(26.6, 20.4, 28.6, 16.4, RED)
          ])
        ]
      }
    },

    {
      id: 'pb-backdoor',
      name: 'Backdoor-Cut vom Wing',
      side: 'attack',
      type: 'spielzug',
      level: 'alle',
      summary: 'Wenn der Ball hinter dem Tor ist, schauen die Verteidiger zum Ball. Der Wing auf der Ballseite nutzt das und schneidet hinter dem Rücken seines Verteidigers zum Tor (Backdoor).',
      keys: [
        'Der Cut startet, wenn der Verteidiger zum Ball schaut',
        'Explosiver Antritt, Stock hoch als Ziel auf der Torseite',
        'Der Passgeber hinter dem Tor spielt einen kurzen, weichen Pass',
        'Der Crease-Spieler räumt vorher den Raum'
      ],
      mistakes: [
        'Zu früh schneiden – der Verteidiger sieht den Cut kommen',
        'Der Pass geht durch die Crease oder hinter den Cutter'
      ],
      video: '',
      search: 'lacrosse backdoor cut offense',
      board: {
        view: 'attack',
        layers: [
          step('Aufstellung', 'Ball hinter dem Tor bei A1. Alle Verteidiger drehen den Kopf zum Ball – genau das nutzen wir.',
            ours231().concat(guards('opp'), [opp(30, 16.3, 'G'), ball(31.6, 4.4)])),
          step('Ball nach links', 'A1 trägt den Ball nach links hinter dem Tor. M3 räumt die Crease und läuft nach rechts.', [
            dodge(30, 6, 21.6, 7.4, { cx: 26, cy: 3 }), run(30, 25, 37, 24.5)
          ]),
          step('Backdoor & Schuss', 'A2 schneidet hinter dem Rücken seines Verteidigers zum Tor. A1 spielt ihn an, A2 schliesst aus kurzer Distanz ab.', [
            run(12, 17, 23.6, 20.6, { cx: 15.5, cy: 23.5 }), pass(22.4, 8.8, 23.6, 19.4), pass(24.4, 19.6, 28.4, 16.2, RED)
          ])
        ]
      }
    },

    {
      id: 'pb-give-go',
      name: 'Give & Go (Passen und Schneiden)',
      side: 'attack',
      type: 'grundlagen',
      level: 'einsteiger',
      summary: 'Das einfachste Zweierspiel im Lacrosse: Pass zum Mitspieler und sofort zum Tor schneiden. Der Verteidiger schaut dem Ball nach – und der Passgeber ist frei für den Rückpass. Der nächste Spieler füllt die leere Position auf.',
      keys: [
        'Nach dem Pass nicht stehen bleiben – sofort schneiden',
        'Der Cut geht vor dem Verteidiger durch, auf der Torseite',
        'Der Rückpass kommt in den Lauf, Stock hoch als Ziel',
        'Leere Positionen auffüllen: Cut und Fill gehören zusammen'
      ],
      mistakes: [
        'Pass spielen und zuschauen',
        'Zwei Spieler schneiden gleichzeitig in denselben Raum'
      ],
      video: '',
      search: 'lacrosse give and go',
      board: {
        view: 'attack',
        layers: [
          step('Aufstellung', 'Ball bei M1 oben links. A2 steht auf dem linken Wing bereit.',
            ours231().concat(guards('opp'), [opp(30, 16.3, 'G'), ball(19.4, 30.4)])),
          step('Pass & Schnitt', 'M1 spielt zu A2 und schneidet sofort vor seinem Verteidiger vorbei Richtung Tor. M2 füllt oben die leere Position auf.', [
            pass(19.4, 30.2, 13.2, 19), run(21, 32, 25.6, 21.6, { cx: 27, cy: 29.5 }), run(39, 32, 26, 34.5)
          ]),
          step('Rückpass & Schuss', 'A2 spielt sofort zurück in den Lauf von M1 – Schuss aus kurzer Distanz. Bleibt der Verteidiger dran, ist M2 oben frei.', [
            pass(13.8, 18.4, 24.8, 21.2), pass(25.8, 20.4, 28.8, 16.4, RED)
          ])
        ]
      }
    },

    {
      id: 'pb-vs-zone',
      name: 'Gegen die Zone: In die Lücken spielen',
      side: 'attack',
      type: 'spielzug',
      level: 'fortgeschritten',
      summary: 'Verteidigt der Gegner in einer Zone, stellen wir uns in die Lücken zwischen zwei Verteidiger. Der Ball wandert schnell, bis ein Verteidiger herausrückt – dann dodged der Ballträger in die Lücke und spielt den frei gewordenen Mitspieler an.',
      keys: [
        'In die Lücken stellen, nicht direkt vor einen Verteidiger',
        'Schnelle Pässe: Die Zone muss bei jedem Pass verschieben',
        'Dodge in die Lücke zwingt zwei Verteidiger zur Entscheidung',
        'Ein Spieler steht mitten in der Zone (im Loch) und wartet auf den Pass'
      ],
      mistakes: [
        'Gegen die Zone dribbeln statt passen',
        'Alle stehen auf einer Linie – die Zone muss sich nicht bewegen'
      ],
      video: '',
      search: 'lacrosse offense vs zone defense',
      board: {
        view: 'attack',
        layers: [
          step('Aufstellung', 'Die Gegner verteidigen in einer 3-3-Zone: drei oben, drei vor dem Tor. Wir stehen in den Lücken, M3 mitten im Loch der Zone. Ball bei A1 hinter dem Tor.',
            lineup('own', VZ).concat(Z33.map((p) => opp(p[0], p[1])), [opp(30, 16.3, 'G'), ball(31.6, 4.4)])),
          step('Ball bewegen', 'A1 spielt zu A3, der Zonen-Verteidiger rückt heraus. A3 spielt sofort weiter zu M2 – wieder muss ein Verteidiger herauskommen.', [
            pass(32, 5.6, 48.4, 23.8), run(41, 18.5, 45, 22.2, RED), pass(48.6, 27, 36.8, 34.4), run(40, 29, 37.6, 31.4, RED)
          ]),
          step('In die Lücke', 'M2 dodged in die Lücke zwischen zwei Verteidiger. Der mittlere kommt ihm entgegen – M3 tritt nach links und bekommt den Ball zum Schuss.', [
            dodge(35.5, 35.5, 33.8, 28.6), run(30, 30.5, 32, 29.8, RED), run(30, 25.4, 26.4, 24),
            pass(33, 28.2, 27.2, 24.4), pass(26.4, 23, 28.6, 16.6, RED)
          ])
        ]
      }
    },

    {
      id: 'pb-emo-141',
      name: 'Überzahl 1-4-1 (Man-Up)',
      side: 'attack',
      type: 'ueberzahl',
      level: 'fortgeschritten',
      summary: 'Zweite Überzahl-Aufstellung neben der 3-3: einer oben, zwei Wings, zwei an der Crease, einer hinter dem Tor. Die Crease-Spieler binden die inneren Verteidiger, der Ball geht schnell von hinten auf den Wing und mit einem Skip-Pass auf die andere Seite.',
      keys: [
        'Die Crease-Spieler stehen breit und halten die inneren Verteidiger fest',
        'Skip-Pass hoch über die Mitte – nie flach durch die Box',
        'Der Schütze fängt in Schussposition und schiesst sofort',
        'Die Crease-Spieler stehen dem Goalie in der Sicht und holen Abpraller'
      ],
      mistakes: [
        'Zu viele Pässe hinten herum, ohne Druck aufs Tor',
        'Der Skip-Pass wird flach gespielt und abgefangen'
      ],
      video: '',
      search: 'lacrosse man up 1-4-1',
      board: {
        view: 'attack',
        layers: [
          step('Aufstellung', 'Sechs gegen fünf: M1 oben, A2 und A3 auf den Wings, M2 und M3 an der Crease, A1 mit Ball hinter dem Tor.',
            lineup('own', E141).concat([
              opp(30, 28.6), opp(19.5, 23.4), opp(40.5, 23.4), guard('opp', 25, 22, '', 3.4), guard('opp', 35, 22, '', 3.4),
              opp(30, 16.3, 'G'), ball(31.6, 4.4)
            ])),
          step('Ball auf den Wing', 'A1 spielt zu A3. Der rechte Verteidiger rückt heraus, die ganze Box verschiebt nach rechts.', [
            pass(32, 5.4, 46, 23.4), run(40.5, 23.4, 44, 24.4, RED), run(30, 28.6, 34.6, 27.6, RED), run(27, 19.2, 30, 20.2, RED)
          ]),
          step('Skip-Pass & Schuss', 'A3 spielt einen hohen Skip-Pass über die Mitte zu A2. Die Box kommt nicht nach – A2 schiesst, M2 steht dem Goalie in der Sicht.', [
            pass(46.2, 26.4, 14.2, 26.6, { cx: 30, cy: 46 }), pass(14.6, 23.6, 28.4, 15.8, RED), text(10.5, 19.5, 'Schuss', 'red')
          ])
        ]
      }
    },

    {
      id: 'pb-faceoff',
      name: 'Face-off & schneller Angriff',
      side: 'attack',
      type: 'umschalten',
      level: 'alle',
      summary: 'Ein gewonnenes Face-off ist die beste Chance auf einen schnellen Angriff. Der Face-off-Spieler drückt den Ball nach vorne, der Wing nimmt ihn im Lauf auf und greift sofort an, bevor die gegnerischen Mittelfeldspieler zurück sind.',
      keys: [
        'Wings starten auf den Pfiff, nicht erst, wenn der Ball frei ist',
        'Ball im Lauf aufnehmen und Kopf hoch: Wo ist die Überzahl?',
        'Die Angreifer stehen breit und warten auf den schnellen Pass',
        'Verloren? Sofort umschalten und verteidigen'
      ],
      mistakes: [
        'Der Wing wartet ab und lässt den Gegner zuerst an den Ball',
        'Nach dem Ballgewinn langsam spielen – die Überzahl ist weg'
      ],
      video: '',
      search: 'lacrosse faceoff wing play fast break',
      board: {
        view: 'full',
        layers: [
          step('Aufstellung', 'Face-off an der Mittellinie. Unsere Wings (W1, W2) warten an den Flügellinien, die Angreifer in der Angriffshälfte.', [
            own(30, 57, 'FO'), opp(30, 53), ball(30, 55), own(10, 57.5, 'W1'), own(50, 57.5, 'W2'), opp(10, 52.5), opp(50, 52.5),
            own(19, 17, 'A1'), own(41, 17, 'A2'), own(36, 27, 'A3'), opp(24, 18.8), opp(36, 18.8), opp(30, 24), opp(30, 16.3, 'G'),
            text(30, 61.5, 'Face-off')
          ]),
          step('Ball gewinnen', 'Unser FO klemmt den Ball (Clamp) und drückt ihn nach vorne links. W1 startet auf den Pfiff und nimmt den Ball im Lauf auf.', [
            pass(29.4, 54.2, 22.6, 48.6), run(10, 57.5, 21, 49.6)
          ]),
          step('Schnell aufs Tor', 'W1 läuft mit dem Ball sofort Richtung Tor, der FO kommt durch die Mitte nach. Vorne entsteht eine Überzahl – weiter wie beim Fast Break 4 gegen 3.', [
            dodge(22.4, 48.4, 25, 33.6), run(30, 57, 33.6, 40.4)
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
      summary: 'Die Basis jeder Verteidigung: Jeder Verteidiger steht zwischen seinem Gegenspieler und dem eigenen Tor. Am Ball wird Druck gemacht, weiter weg vom Ball rücken die Verteidiger nach innen und helfen. Auf dem Feld stehen drei Close-Defender (D1–D3), zwei Kurzstock-Middies (M1, M2) und immer ein LSM – ein Middie mit langem Stock.',
      keys: [
        'Aufstellung: D1–D3 mit langem Stock, dazu immer ein LSM (Long Stick Middie) und zwei Kurzstock-Middies',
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
          step('Grundstellung', 'Ball beim Gegner oben rechts. Der Verteidiger am Ball steht eng, die anderen rücken je nach Entfernung zum Ball nach innen. Der LSM deckt den Gegner an der Crease – mit dem langen Stock schützt er die Mitte vor dem Tor.',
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
          step('Rotation', 'Jetzt ist der rechte Wing frei. Der LSM rotiert von der Crease zu ihm, M1 sinkt zur Crease. M2 läuft zurück in die Mitte und übernimmt den nächsten offenen Spieler.', [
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
          step('Dodge & Crease-Slide', 'Der Angreifer dodged um die rechte Torseite. D1 bleibt dran und drängt nach aussen, der LSM an der Crease ist Hot und kommt ihm entgegen.', [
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
          step('Box + Crease', 'Vier Verteidiger bilden eine Box, einer steht an der Crease. Auf dem Feld: die drei Close-Defender, der LSM und ein Kurzstock-Middie. Die Gegner stehen in einer 3-3-Aufstellung.', [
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
            own(14, 42, 'M1'), own(46, 42, 'M2'), own(30, 47, 'LSM'), opp(25, 28), opp(36, 29), opp(30, 36),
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
    },

    {
      id: 'pb-d-crease',
      name: 'Crease-Slide gegen Dodge von oben',
      side: 'defense',
      type: 'spielzug',
      level: 'fortgeschritten',
      summary: 'Ein Mittelfeldspieler dodged von oben durch die Mitte. Der Crease-Verteidiger ist „Hot“ und tritt ihm entgegen. Danach muss sofort jemand den frei gewordenen Crease-Angreifer übernehmen: der Verteidiger von der ballfernen Seite (2. Slide).',
      keys: [
        'Vor jedem Angriff klären: Wer ist Hot (1. Slide), wer kommt als Zweiter?',
        'Der Hot-Verteidiger trifft den Dodger, bevor er schiessen kann',
        'Der 2. Slide kommt immer von der ballfernen Seite',
        'Der Goalie ruft laut mit: „Hot!“, „Crease!“'
      ],
      mistakes: [
        'Der Crease-Verteidiger wartet zu lange vor dem Tor',
        'Nach dem Slide steht der Crease-Angreifer allein vor dem Tor'
      ],
      video: '',
      search: 'lacrosse crease slide defense',
      board: {
        view: 'defense',
        layers: turn([
          step('Aufstellung', 'Ball beim Gegner oben rechts. Der LSM steht an der Crease und ist heute „Hot“ – er hilft als Erster.',
            theirs231().concat(guards('own', { A3: 8, M1: 7, A2: 7.5 }, DLAB), [own(30, 16.3, 'G'), ball(40.6, 33.6)])),
          step('Dodge & Hot', 'Der Gegner oben rechts schlägt M2 Richtung Mitte. Der LSM verlässt die Crease und tritt ihm mit dem langen Stock entgegen, bevor er schiessen kann.', [
            dodge(39, 32, 33.4, 24.6, red({ cx: 40.5, cy: 26.5 })), run(37, 28.3, 35.6, 26.4), run(30, 20.8, 32.6, 22.6)
          ]),
          step('2. Slide', 'Jetzt ist der Crease-Angreifer frei. D2 von der ballfernen Seite übernimmt ihn, M1 sinkt nach unten und deckt den linken Wing ab. Frei bleibt der Gegner, der am weitesten vom Ball weg ist.', [
            run(19.4, 16.2, 27.2, 21.8), run(24.3, 25.8, 17.8, 20.4)
          ])
        ])
      }
    },

    {
      id: 'pb-d-zone',
      name: 'Zonenverteidigung 3-3',
      side: 'defense',
      type: 'formation',
      level: 'fortgeschritten',
      summary: 'Statt Mann gegen Mann hat jeder Verteidiger einen Raum: drei oben, drei vor dem Tor. Wer in deinen Raum kommt, ist deiner. Die Zone schützt den Raum vor dem Tor und hilft gegen starke Dodger.',
      keys: [
        'Den eigenen Raum kennen und laut übergeben: „Deiner!“, „Ich hab ihn!“',
        'Der Verteidiger am Ball macht Druck, alle anderen verschieben zur Ballseite',
        'Stöcke hoch in die Passwege',
        'Der Raum direkt vor dem Tor wird nie leer'
      ],
      mistakes: [
        'Einem Gegner durch die ganze Zone hinterherlaufen',
        'Die ballferne Seite schläft und lässt Skip-Pässe zu'
      ],
      video: '',
      search: 'lacrosse zone defense 3-3',
      board: {
        view: 'defense',
        layers: turn([
          step('Aufstellung', 'Drei Verteidiger oben (1, 2, 3) und drei vor dem Tor (4, 5, 6). Oben stehen die Middies – einer davon ist immer der LSM –, vor dem Tor die Close-Defender. Die Kreise zeigen ungefähr, wer für welchen Raum zuständig ist. Ball beim Gegner oben links.',
            theirs231().concat(Z33.map((p, i) => own(p[0], p[1], String(i + 1))), Z33.map((p) => zone(p[0], p[1], 5, 'yellow')), [own(30, 16.3, 'G'), ball(19.4, 30.4)])),
          step('Ball auf dem Wing', 'Kommt der Ball auf den Wing, geht 4 auf Druck. Alle verschieben zur Ballseite: 5 deckt die Crease, 1 sinkt, die ballferne Seite (3 und 6) rückt in die Mitte.', [
            pass(19.6, 30.6, 13.4, 19, RED), run(19, 18.5, 15.4, 18.6), run(30, 20.6, 26.6, 20.6), run(20, 29, 21.4, 25),
            run(41, 18.5, 36, 20), run(40, 29, 36.5, 27.6)
          ]),
          step('Ball hinter dem Tor', 'Geht der Ball hinter das Tor, folgt ihm 4. Die anderen ziehen sich eng um die Crease zusammen, 1 übernimmt den Raum von 4.', [
            pass(13.2, 16, 28.4, 5.6, RED), run(15.4, 18.6, 25.6, 9.8), run(21.4, 25, 16.6, 20)
          ])
        ])
      }
    },

    {
      id: 'pb-d-double',
      name: 'Doppeln hinter dem Tor',
      side: 'defense',
      type: 'spielzug',
      level: 'fortgeschritten',
      summary: 'Zieht der Ballträger hinter dem Tor in die Ecke, schliessen ihn zwei Verteidiger ein (Double Team). Die Ecke und die Seitenlinie helfen mit. Damit niemand frei wird, rotieren die anderen sofort nach.',
      keys: [
        'Doppeln, wenn der Ballträger in die Ecke läuft oder den Kopf unten hat',
        'Der zweite Verteidiger kommt aus dem toten Winkel, Stock hoch in den Passweg',
        'Laut ansagen: „Double!“ – dann rotieren alle',
        'Frei bleiben darf nur der Gegner, der am weitesten vom Ball weg ist'
      ],
      mistakes: [
        'Wild nach dem Ball schlagen – Foul oder Ballträger entwischt',
        'Doppeln ohne Rotation: Der Gegner hinter dem Doppel ist frei'
      ],
      video: '',
      search: 'lacrosse double team behind the goal',
      board: {
        view: 'defense',
        layers: turn([
          step('Aufstellung', 'Ball beim Gegner hinter dem Tor. D1 deckt ihn, die anderen sinken nach innen.',
            theirs231().concat(guards('own', { A2: 6, A3: 6, M1: 7, M2: 7 }, DLAB), [own(30, 16.3, 'G'), ball(31.6, 4.4)])),
          step('In die Ecke drängen', 'Der Gegner zieht nach rechts. D1 bleibt auf der Torseite und drängt ihn in die Ecke – weg vom Tor.', [
            dodge(30, 6, 41, 5.6, red({ cx: 36, cy: 2.5 })), run(30, 10.2, 39.4, 9.4)
          ]),
          step('Doppeln & Rotation', 'D3 verlässt seinen Gegner und doppelt. M2 rotiert nach unten zum frei gewordenen Wing, M1 rückt in die Mitte.', [
            run(42, 16.3, 43.8, 8.6), text(49, 6.4, 'Double!', 'yellow'), run(35.7, 25.8, 44.4, 19.8), run(24.3, 25.8, 31.4, 28.4)
          ])
        ])
      }
    },

    {
      id: 'pb-d-picks',
      name: 'Picks verteidigen: Switch',
      side: 'defense',
      type: 'spielzug',
      level: 'fortgeschritten',
      summary: 'Stellt ein Gegner einen Block (Pick), tauschen die beiden betroffenen Verteidiger ihre Gegenspieler (Switch). Wer den Block kommen sieht, sagt ihn laut an. So wird niemand frei.',
      keys: [
        'Der Verteidiger des Blockstellers sieht den Pick zuerst und ruft: „Pick links!“',
        'Switch: Körper an Körper übergeben, beide Gegner bleiben gedeckt',
        'Der neue Verteidiger am Ball geht sofort auf Druck',
        'Der andere übernimmt den Blocksteller, der zum Tor abdreht'
      ],
      mistakes: [
        'Niemand sagt den Block an – der Verteidiger läuft hinein',
        'Beide Verteidiger gehen zum Ballträger, der Blocksteller ist frei'
      ],
      video: '',
      search: 'lacrosse defending pick switch',
      board: {
        view: 'defense',
        layers: turn([
          step('Aufstellung', 'Ball beim Gegner oben links, gedeckt von M1. Rechts daneben steht der Gegner, der den Block stellen wird, gedeckt von M2.',
            theirs231().concat(guards('own', { A2: 6, A3: 7.5 }, DLAB), [own(30, 16.3, 'G'), ball(19.4, 30.4)])),
          step('Block kommt', 'Der Gegner läuft zu M1 und stellt ihm einen Block. M2 läuft mit und ruft laut: „Pick links!“', [
            pick(39, 32, 25.6, 30.4, RED), run(37, 28.3, 28, 27.4), text(31, 36.6, '„Pick links!“', 'yellow')
          ]),
          step('Switch', 'Der Ballträger läuft am Block vorbei. Die Verteidiger tauschen: M2 übernimmt den Ballträger, M1 geht unter dem Block durch und nimmt den Blocksteller, der zum Tor abdreht.', [
            dodge(21, 32, 27.6, 23.6, red({ cx: 27, cy: 36 })), run(25.6, 30.4, 33.6, 24.8, RED),
            run(28, 27.4, 27.6, 25.4), run(23, 28.3, 31.6, 25.8, { cx: 26, cy: 24.5 })
          ])
        ])
      }
    },

    {
      id: 'pb-d-fastbreak',
      name: 'Fast Break verteidigen (3 gegen 4)',
      side: 'defense',
      type: 'umschalten',
      level: 'alle',
      summary: 'Vier Angreifer kommen auf drei Verteidiger zu. Die Verteidiger bilden ein Dreieck vor dem Tor, stoppen den Ballträger und drehen das Dreieck bei jedem Pass mit. Ziel: Zeit gewinnen, bis Hilfe kommt, und nur Schüsse von aussen zulassen.',
      keys: [
        'Sofort ins Dreieck: einer vorne (Point), zwei tiefer links und rechts',
        'Der Point stoppt den Ballträger etwa 12–15 m vor dem Tor',
        'Bei jedem Pass dreht sich das Dreieck mit – kurze Wege',
        'Der Goalie ruft „Fast Break!“ und dirigiert'
      ],
      mistakes: [
        'Die tiefen Verteidiger laufen zu früh heraus – vor dem Tor ist alles offen',
        'Dem Ball hinterherlaufen statt zu rotieren'
      ],
      video: '',
      search: 'lacrosse fast break defense triangle',
      board: {
        view: 'defense',
        layers: turn([
          step('Situation', 'Vier Angreifer kommen auf drei Verteidiger zu. Dreieck vor dem Tor: P (Point) vorne, L und R tiefer links und rechts.', [
            opp(24, 38), opp(40, 27), opp(19, 17), opp(41, 17), ball(25.6, 39.6),
            own(30, 24, 'P'), own(24, 18.8, 'L'), own(36, 18.8, 'R'), own(30, 16.3, 'G')
          ]),
          step('Ball stoppen', 'P geht dem Ballträger entgegen und stoppt ihn. L und R bleiben innen – niemand verlässt das Dreieck zu früh.', [
            dodge(24, 38, 25.2, 33.8, RED), run(30, 24, 26.4, 30.8)
          ]),
          step('Rotation beim Pass', 'Pass nach rechts: R geht auf den neuen Ballträger, P lässt sich nach rechts unten fallen und übernimmt den Platz von R, L schiebt in die Mitte. Das Dreieck dreht sich mit dem Ball.', [
            pass(26.6, 33.2, 38.6, 28, RED), run(36, 18.8, 38.6, 24.6), run(26.4, 30.8, 34.8, 20.4), run(24, 18.8, 28.6, 19.8)
          ])
        ])
      }
    }
  ];
})();
