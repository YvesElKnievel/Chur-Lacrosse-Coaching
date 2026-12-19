/*
 * Chur Lacrosse Trainer – Playbook für das Frauen-Team (Standard-Spielzüge)
 * -------------------------------------------------------------------------
 * Gleicher Aufbau wie js/plays.js (dort sind alle Felder erklärt). Die Kennungen beginnen mit „wp-“.
 * Eigene Spielzüge dauerhaft für alle hinzufügen: in der App im Bereich „Frauenlacrosse“ den eigenen Spielzug öffnen →
 * „⋯“ → „Als Code kopieren“ und den Code direkt unter der Zeile „window.CL_PLAYS_W = [“ einfügen.
 *
 * Spielfeld nach den Frauen-Regeln von World Lacrosse (2025–2026), 1 m = 1,1 Einheiten, x 0–60, y 0–110.
 * Das Gegnertor steht oben (30/13,2), unser Tor unten (30/96,8). Die Verteidigungs-Spielzüge werden mit turn() gespiegelt.
 * Im Angriffsraum sind höchstens sechs, im Verteidigungsraum höchstens sieben Spielerinnen (mit Goalie) erlaubt.
 */
(function () {
  'use strict';

  const r1 = (v) => Math.round(v * 10) / 10;
  const own = (x, y, label) => ({ type: 'player', team: 'own', x, y, label: label || '' });
  const opp = (x, y, label) => ({ type: 'player', team: 'opp', x, y, label: label || '' });
  /** Punkt auf dem Weg von a nach b, Abstand d */
  const toward = (a, b, d) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [r1(a[0] + ((b[0] - a[0]) / l) * d), r1(a[1] + ((b[1] - a[1]) / l) * d)];
  };
  /** Verteidigerin zwischen Gegnerin und Tor (Tor oben), Abstand d */
  const guard = (team, pos, label, d) => {
    const p = toward(pos, [30, 13.2], d == null ? 4.2 : d);
    return { type: 'player', team, x: p[0], y: p[1], label: label || '' };
  };
  const ball = (x, y) => ({ type: 'ball', x, y });
  /** Pfeil von Punkt a nach b. o.c = Bogen über diesen Punkt, o.s / o.e = Abstand am Anfang / Ende */
  const link = (kind, s0, e0) => (a, b, o) => {
    o = o || {};
    const p = toward(a, o.c || b, o.s == null ? s0 : o.s);
    const q = toward(b, o.c || a, o.e == null ? e0 : o.e);
    const out = { type: 'arrow', kind, x1: p[0], y1: p[1], x2: q[0], y2: q[1] };
    if (o.c) { out.cx = o.c[0]; out.cy = o.c[1]; }
    if (o.color) out.color = o.color;
    return out;
  };
  const run = link('run', 2.2, 0);
  const dodge = link('dodge', 2.2, 0);
  const pick = link('pick', 2.2, 0);
  const pass = link('pass', 2.2, 2.4);
  const shot = (a, x) => pass(a, [x == null ? 30 : x, 13.6], { e: 0.3, color: 'red' });
  const text = (x, y, t, color) => (color ? { type: 'text', x, y, text: t, color } : { type: 'text', x, y, text: t });
  const zone = (x, y, r, color) => ({ type: 'zone', x, y, r, color });
  const line = (pts, color) => ({ type: 'pen', pts, color });
  const step = (name, note, items) => ({ name, note, items });
  const red = (o) => Object.assign({ color: 'red' }, o);
  /** Spiegeln: Szene von „Tor oben“ vor unser Tor (unten) verschieben. Links und rechts bleiben gleich. */
  const turn = (layers) => layers.map((l) => Object.assign({}, l, {
    items: l.items.map((it) => {
      const o = Object.assign({}, it);
      ['y', 'y1', 'y2', 'cy'].forEach((k) => { if (typeof o[k] === 'number') o[k] = r1(110 - o[k]); });
      if (o.pts) o.pts = o.pts.map((v, i) => (i % 2 ? r1(110 - v) : v));
      return o;
    })
  }));

  /** Alle Spielerinnen einer Aufstellung { Label: [x, y] }; labels: eigene Beschriftung je Position */
  const lineup = (side, pos, labels) => Object.keys(pos).map((k) => (side === 'own' ? own : opp)(pos[k][0], pos[k][1], labels ? labels[k] || '' : k));
  const guards = (team, pos, dist, labels) => Object.keys(pos).map((k) => guard(team, pos[k], labels ? labels[k] : '', dist && dist[k]));
  const NONE = {};
  const goalie = (team) => (team === 'own' ? own : opp)(30, 14.8, 'G');

  /* 2-3-1: eine hinter dem Tor, zwei auf den Seiten, eine in der Mitte, zwei oben */
  const P = { A1: [30, 4.5], A2: [11, 17], A3: [49, 17], M3: [30, 23.5], M1: [20, 33], M2: [40, 33] };
  /* Offener Kreis: alle sechs ausserhalb des 15-m-Bogens, die Mitte ist frei */
  const K = { A1: [30, 3.5], A2: [11, 11], A3: [49, 11], M1: [13, 27.5], M2: [47, 27.5], M3: [30, 34.5] };
  /* Unsere Verteidigung gegen das 2-3-1 */
  const DLAB = { A1: 'D1', A2: 'D2', A3: 'D3', M3: 'M3', M1: 'M1', M2: 'M2' };
  /* Markierungen auf dem 11-m-Bogen: Mitte, erste, zweite und dritte auf jeder Seite */
  const H = { c: [30, 25.3], r1: [34.3, 24.5], r2: [38, 22.2], r3: [40.7, 18.8], l1: [25.7, 24.5], l2: [22, 22.2], l3: [19.3, 18.8] };

  window.CL_PLAYS_W = [

    /* ================================ ATTACK ================================ */
    {
      id: 'wp-231',
      name: '2-3-1 Grundaufstellung',
      side: 'attack',
      type: 'formation',
      level: 'einsteiger',
      summary: 'Die Grundaufstellung für den Angriff zu sechst: zwei oben, drei auf Höhe des Torraums, eine hinter dem Tor. Im Angriffsraum sind höchstens sechs Spielerinnen erlaubt, darum hat jede ihren eigenen Raum.',
      keys: [
        'Abstände von 8–10 m halten',
        'Den Ball auch hinter dem Tor laufen lassen: Dann müssen sich die Verteidigerinnen umdrehen',
        'Wer den Ball hat, schaut zuerst zum Tor und dann zur nächsten Mitspielerin',
        'Nach jedem Schnitt die leere Position auffüllen'
      ],
      mistakes: [
        'Alle wandern zum Ball und machen sich den Raum eng',
        'Eine siebte Spielerin läuft über die Restraining Line'
      ],
      video: '',
      search: 'women\'s lacrosse settled offense 2-3-1',
      board: {
        view: 'attack',
        layers: [
          step('Aufstellung', 'M1 und M2 stehen oben, A2 und A3 auf den Seiten, M3 in der Mitte, A1 hinter dem Tor. Die übrigen drei Feldspielerinnen bleiben hinter der Restraining Line.',
            lineup('own', P).concat(guards('opp', P), [goalie('opp'), ball(31.8, 3.2), own(15, 47), own(30, 47), own(45, 47), text(30, 51.6, 'bleiben hinter der Linie')])),
          step('Ball laufen lassen', 'Der Ball geht von hinten über die Seite nach oben. Jeder Pass zwingt die Verteidigung, sich neu zu ordnen.', [
            pass(P.A1, P.A3, { c: [42, 5] }), pass(P.A3, P.M2), pass(P.M2, P.M1)
          ]),
          step('Angriff aus der Bewegung', 'M1 zieht von oben links zum Tor. M3 macht ihr Platz, M2 rückt als Sicherung in die Mitte.', [
            dodge(P.M1, [24.5, 21.5], { c: [17, 25.5] }), run(P.M3, [38, 21.5]), run(P.M2, [31, 35])
          ])
        ]
      }
    },

    {
      id: 'wp-motion',
      name: 'Offener Kreis: Pass, Schnitt, Auffüllen',
      side: 'attack',
      type: 'grundlagen',
      level: 'einsteiger',
      summary: 'Alle sechs stehen ausserhalb des 15-m-Bogens, die Mitte bleibt frei. Wer passt, schneidet zum Tor, und die Nachbarinnen füllen auf. So entsteht ein Angriff ohne auswendig gelernten Spielzug.',
      keys: [
        'Nach jedem Pass sofort schneiden',
        'Immer nur eine Spielerin schneidet, die anderen halten die Breite',
        'Die Schneiderin hält den Stock hoch und rechnet mit dem Rückpass',
        'Auffüllen heisst: eine Position zum Ball hin nachrücken'
      ],
      mistakes: [
        'Die Schneiderin bleibt in der Mitte stehen und verstopft den Raum',
        'Niemand füllt oben auf: Bei einem Ballverlust fehlt die Sicherung'
      ],
      video: '',
      search: 'women\'s lacrosse motion offense pass cut replace',
      board: {
        view: 'attack',
        layers: [
          step('Aufstellung', 'Der Ball ist oben bei M3. Alle anderen stehen weit aussen, damit in der Mitte Platz für Schnitte ist.',
            lineup('own', K).concat(guards('opp', K, { A1: 5 }), [goalie('opp'), ball(31.8, 36)])),
          step('Pass und Schnitt', 'M3 passt zu M2 und schneidet sofort Richtung Tor. Ist sie frei, kommt der Ball direkt zurück.', [
            pass(K.M3, K.M2), run(K.M3, [31.5, 20.5], { c: [35, 28] })
          ]),
          step('Auffüllen', 'M3 läuft weiter nach aussen. M1 rückt nach oben nach, A2 übernimmt die Position von M1.', [
            run([31.5, 20.5], [12.5, 10.5], { s: 0.4, c: [19, 24] }), run(K.M1, [28, 34], { c: [17, 33.5] }), run(K.A2, [12.4, 24.8])
          ]),
          step('Gleich noch einmal', 'M2 passt zu A3 und schneidet. Diesmal ist die Verteidigerin zu spät: Rückpass und Abschluss.', [
            pass(K.M2, K.A3), run(K.M2, [36, 19.5]), pass(K.A3, [36, 19.5]), shot([36, 19.5], 30.5)
          ])
        ]
      }
    },

    {
      id: 'wp-doppelpass',
      name: 'Doppelpass zum Tor',
      side: 'attack',
      type: 'grundlagen',
      level: 'einsteiger',
      summary: 'Pass zur Seite, schneiden, Ball zurück: Die Verteidigerin schaut dem Ball nach und verliert dabei die Passgeberin.',
      keys: [
        'Kurz antäuschen und dann mit vollem Tempo schneiden',
        'Auf der Ballseite vor der Verteidigerin vorbei',
        'Der Rückpass geht neben das Ohr, nicht auf den Körper',
        'Vor dem Torkreis abschliessen und stoppen'
      ],
      mistakes: [
        'Nach dem Pass einen Moment zuschauen',
        'Der Rückpass kommt zu spät, wenn die Hilfe schon da ist'
      ],
      video: '',
      search: 'women\'s lacrosse give and go',
      board: {
        view: 'attack',
        layers: [
          step('Aufstellung', 'Der Ball ist oben rechts bei M2. A3 steht breit auf der Seite. M3 zieht ihre Verteidigerin nach links.',
            lineup('own', Object.assign({}, P, { M3: [23.5, 22] })).concat(guards('opp', Object.assign({}, P, { M3: [23.5, 22] })), [goalie('opp'), ball(41.8, 34.4)])),
          step('Pass und Schnitt', 'M2 spielt zu A3 und schneidet vor ihrer Verteidigerin durch. M1 füllt oben auf.', [
            pass(P.M2, P.A3), run(P.M2, [36.5, 21], { c: [42.5, 27] }), run(P.M1, [31, 35.5])
          ]),
          step('Rückpass und Schuss', 'A3 passt sofort in den Lauf zurück. Kommt Hilfe aus der Mitte, ist M3 links frei.', [
            pass(P.A3, [36.5, 21]), shot([36.5, 21], 30.5)
          ])
        ]
      }
    },

    {
      id: 'wp-block',
      name: 'Block am Ball und Abrollen',
      side: 'attack',
      type: 'spielzug',
      level: 'fortgeschritten',
      summary: 'Eine Mitspielerin stellt sich der Verteidigerin in den Weg, die Ballträgerin zieht daran vorbei. Danach rollt die Blockerin zum Tor ab und ist selbst anspielbar.',
      keys: [
        'Der Block steht still und im Blickfeld der Verteidigerin, ohne Kontakt',
        'Die Ballträgerin wartet, bis er steht, und läuft dann ganz eng daran vorbei',
        'Beim Abrollen den Ball immer im Blick behalten',
        'Die anderen halten Abstand, damit keine Hilfe in der Nähe ist'
      ],
      mistakes: [
        'Der Block kommt von hinten oder bewegt sich: Das ist ein Foul',
        'Die Ballträgerin startet zu früh oder lässt eine Lücke'
      ],
      video: '',
      search: 'women\'s lacrosse pick and roll legal pick',
      board: {
        view: 'attack',
        layers: [
          step('Aufstellung', 'Ball oben rechts bei M2. M3 steht in der Mitte und ist die Blockerin.',
            lineup('own', P).concat(guards('opp', P), [goalie('opp'), ball(41.8, 34.4)])),
          step('Block stellen', 'M3 läuft nach aussen und stellt sich links neben die Verteidigerin von M2. M1 macht auf der linken Seite Platz.', [
            pick(P.M3, [34, 29.4]), run(P.M1, [13.5, 29])
          ]),
          step('Vorbeiziehen', 'M2 läuft eng am Block vorbei Richtung Tor. Die Verteidigerin muss aussen herum.', [
            dodge(P.M2, [26.4, 22.6], { c: [30, 35.5] })
          ]),
          step('Schuss oder Abspiel', 'Ist der Weg frei, schiesst M2. Übernimmt die Verteidigerin der Blockerin, rollt M3 zum Tor ab und bekommt den Ball.', [
            shot([26.4, 22.6], 29.4), run([34, 29.4], [37, 20.5], { c: [38.5, 26] }), pass([26.4, 22.6], [37, 20.5], { c: [32, 28] })
          ])
        ]
      }
    },

    {
      id: 'wp-kreuz',
      name: 'Kreuzschnitt, von hinten bedient',
      side: 'attack',
      type: 'spielzug',
      level: 'fortgeschritten',
      summary: 'Der Ball ist hinter dem Tor, zwei Spielerinnen schneiden nacheinander durch die Mitte. Die erste zieht die Verteidigung mit, die zweite läuft in die Lücke.',
      keys: [
        'Zuerst die Mitte räumen, dann schneiden',
        'Eine Sekunde Abstand zwischen den beiden Schnitten',
        'A1 bleibt in Bewegung und schaut beide an, bevor sie passt',
        'Schnitte enden vor dem Torkreis'
      ],
      mistakes: [
        'Beide schneiden gleichzeitig und nehmen sich den Platz weg',
        'A1 steht zu nah am Tor: Dann fehlt der Winkel für den Pass'
      ],
      video: '',
      search: 'women\'s lacrosse feed from behind crossing cuts',
      board: {
        view: 'attack',
        layers: [
          step('Aufstellung', 'A1 hat den Ball hinter dem Tor. M1 und M2 stehen oben bereit.',
            lineup('own', P).concat(guards('opp', P), [goalie('opp'), ball(31.8, 3.2)])),
          step('Platz machen', 'M3 läuft aus der Mitte nach oben, ihre Verteidigerin folgt. A1 zieht nach rechts, damit alle zum Ball schauen.', [
            run(P.M3, [30, 35]), dodge(P.A1, [37.5, 5.5])
          ]),
          step('Erster Schnitt', 'M2 schneidet von rechts oben quer auf die linke Seite. Meistens geht die Hilfe mit ihr.', [
            run(P.M2, [24, 20], { c: [33, 24] })
          ]),
          step('Zweiter Schnitt', 'M1 startet eine Sekunde später in den frei gewordenen Raum auf der Ballseite. Pass von A1 und direkter Abschluss.', [
            run(P.M1, [36.5, 18.6], { c: [26, 26.5] }), pass([37.5, 5.5], [36.5, 18.6], { c: [40.5, 12] }), shot([36.5, 18.6], 30.6)
          ])
        ]
      }
    },

    {
      id: 'wp-stapel',
      name: 'Stapel vor dem Tor (Stack)',
      side: 'attack',
      type: 'spielzug',
      level: 'fortgeschritten',
      summary: 'Drei Spielerinnen stehen hintereinander vor dem Tor und brechen auf ein Zeichen in verschiedene Richtungen aus. Die Verteidigung muss in einem Moment drei Wege gleichzeitig lösen.',
      keys: [
        'Eng hintereinander stehen, damit niemand weiss, wer wohin läuft',
        'Das Zeichen gibt die Ballträgerin, zum Beispiel mit ihrem ersten Schritt',
        'Eine bleibt immer als Sicherung oben',
        'Die Wege vorher absprechen und jedes Mal wechseln'
      ],
      mistakes: [
        'Zwei laufen auf dieselbe Seite',
        'Der Ausbruch beginnt, bevor A1 passen kann'
      ],
      video: '',
      search: 'women\'s lacrosse stack play',
      board: {
        view: 'attack',
        layers: [
          step('Aufstellung', 'M1, M3 und M2 stehen in einer Reihe vor dem Tor, A2 und A3 bleiben breit. A1 hat den Ball hinter dem Tor.', [
            own(30, 4.5, 'A1'), own(11, 17, 'A2'), own(49, 17, 'A3'), own(30, 23, 'M1'), own(30, 27.3, 'M3'), own(30, 31.6, 'M2'),
            guard('opp', P.A1), guard('opp', P.A2), guard('opp', P.A3), opp(30, 18.9), opp(25.8, 25.4), opp(34.2, 29.6), goalie('opp'), ball(31.8, 3.2)
          ]),
          step('Ausbrechen', 'Auf das Zeichen läuft M1 nach links, M3 nach rechts zum Pfosten. M2 bleibt als Sicherung oben.', [
            run([30, 23], [22.5, 17.5], { c: [24, 23.5] }), run([30, 27.3], [38, 18], { c: [37.5, 26] }), run([30, 31.6], [30, 35.5])
          ]),
          step('Zuspiel', 'A1 macht zwei Schritte nach rechts und passt zu der Spielerin, die frei ist. Hier ist das M3: fangen, abschliessen.', [
            dodge([30, 4.5], [36.5, 5.5]), pass([36.5, 5.5], [38, 18], { c: [40.5, 11] }), shot([38, 18], 30.6)
          ])
        ]
      }
    },

    {
      id: 'wp-isolation',
      name: 'Platz für das 1 gegen 1',
      side: 'attack',
      type: 'spielzug',
      level: 'alle',
      summary: 'Fünf Spielerinnen verschieben auf eine Seite und nehmen ihre Verteidigerinnen mit. Die stärkste Einzelspielerin hat die andere Seite für sich.',
      keys: [
        'Alle ohne Ball bleiben in Bewegung, damit ihre Verteidigerinnen nicht helfen können',
        'Mit Tempo angreifen und früh eine Seite wählen',
        'Den Schussweg prüfen: Steht jemand drin, wird abgespielt',
        'Beim ersten Zeichen von Hilfe den Kopf heben'
      ],
      mistakes: [
        'Die freie Seite wird von einer Mitspielerin wieder zugestellt',
        'Zu langer Anlauf: Die Hilfe hat Zeit'
      ],
      video: '',
      search: 'women\'s lacrosse isolation 1v1 play',
      board: {
        view: 'attack',
        layers: [
          step('Aufstellung', 'A2 hat links den Ball und viel Platz. Alle anderen stehen rechts oder oben.', (() => {
            const I = { A2: [11.5, 21], A1: [38, 4], A3: [49.5, 13], M3: [40, 23], M2: [47.5, 29.5], M1: [30, 35.5] };
            return lineup('own', I).concat(guards('opp', I), [goalie('opp'), ball(9.8, 22.4)]);
          })()),
          step('Angriff', 'A2 täuscht zur Torlinie an und zieht dann über die Mitte zum Tor. Schuss, sobald der Weg frei ist.', [
            dodge([11.5, 21], [24, 20], { c: [18, 29] }), shot([24, 20], 29.6)
          ]),
          step('Hilfe kommt', 'Löst sich die Verteidigerin von M3, läuft M3 in die Lücke und bekommt den Ball.', [
            run([36.7, 19.6], [27.8, 20.6], red({ c: [32, 23.5] })), run([40, 23], [35.5, 18.8]), pass([24, 20], [35.5, 18.8], { c: [30, 26.5] }), shot([35.5, 18.8], 30.6)
          ])
        ]
      }
    },

    {
      id: 'wp-fastbreak',
      name: 'Fast Break 4 gegen 3',
      side: 'attack',
      type: 'umschalten',
      level: 'alle',
      summary: 'Nach einem Ballgewinn im Mittelfeld ist die Verteidigung noch nicht geordnet. Vier gegen drei wird mit zwei schnellen Pässen zum Tor gespielt.',
      keys: [
        'Im Vollsprint über die Restraining Line, der Ball ist in der Mitte',
        'Breit stehen: Eine Verteidigerin kann nie zwei decken',
        'Ziehen, bis die Verteidigerin kommt, dann sofort abspielen',
        'Insgesamt höchstens sechs im Angriffsraum, wer zu viel ist, bleibt hinter der Linie'
      ],
      mistakes: [
        'Der erste Pass kommt, bevor sich jemand bewegen muss',
        'Alle laufen zum Tor: Niemand sichert nach hinten'
      ],
      video: '',
      search: 'women\'s lacrosse fast break 4v3',
      board: {
        view: 'attack',
        layers: [
          step('Anlauf', 'M1 bringt den Ball, M2 läuft rechts mit. A2 und A3 stehen breit neben dem Tor. Die drei Verteidigerinnen bilden ein Dreieck.', [
            own(23, 46, 'M1'), own(38.5, 46, 'M2'), own(14, 20, 'A2'), own(46, 20, 'A3'), opp(29, 28.4), opp(22.5, 19.5), opp(37.5, 19.5), goalie('opp'), ball(21.4, 47.6)
          ]),
          step('Die Erste binden', 'M1 läuft auf die obere Verteidigerin zu. Sie muss herauskommen, und M2 wird frei.', [
            dodge([23, 46], [24, 35.8]), run([29, 28.4], [25.6, 32.2], red({ s: 1.9 })), run([38.5, 46], [37, 30.4]), pass([24, 35.8], [37, 30.4], { s: 0.6 })
          ]),
          step('Die Zweite binden', 'Jetzt kommt die rechte Verteidigerin zu M2. Der Ball geht weiter zu A3.', [
            run([37.5, 19.5], [37.3, 26.4], red()), pass([37, 30.4], [46, 20]), run([46, 20], [38.5, 17.6], { c: [43.5, 16.5] })
          ]),
          step('Abschluss', 'A3 zieht zum Tor und schiesst. Kommt die dritte Verteidigerin, steht A2 auf der anderen Seite frei.', [
            shot([38.5, 17.6], 30.6), run([14, 20], [23, 18.4])
          ])
        ]
      }
    },

    {
      id: 'wp-freie-position',
      name: 'Freie Position im Angriff',
      side: 'attack',
      type: 'standard',
      level: 'alle',
      summary: 'Nach einem schweren Foul im 11-m-Raum steht die Schützin an der nächsten Markierung und startet auf Pfiff. Alle anderen haben eine Aufgabe: Platz machen, sich anbieten, den zweiten Ball holen.',
      keys: [
        'Vor dem Pfiff stillstehen und wissen, wohin der Schuss geht',
        'Der erste Schritt geht Richtung Tor, nach drei bis vier Schritten kommt der Schuss',
        'M3 startet gleichzeitig: Sie ist die Anspielstation, wenn beide Nachbarinnen zur Schützin laufen',
        'A1 und A3 gehen auf den Abpraller'
      ],
      mistakes: [
        'Den Ball zu lange halten: Dann ist die Verteidigung da',
        'Mit einer Verteidigerin im Schussweg schiessen'
      ],
      video: '',
      search: 'women\'s lacrosse free position offense setup',
      board: {
        view: 'attack',
        layers: [
          step('Aufstellung', 'M2 steht an der Markierung rechts der Mitte. Links und rechts daneben je eine Verteidigerin, hinter ihr mit 4 m Abstand die Verursacherin. Der 11-m-Fächer ist geräumt.', [
            own(H.r1[0], H.r1[1], 'M2'), opp(H.c[0], H.c[1]), opp(H.r2[0] + 0.4, H.r2[1]), opp(36, 29.2),
            own(H.l1[0] - 0.4, H.l1[1], 'M3'), opp(H.l2[0] - 0.8, H.l2[1] - 0.4), own(13, 19, 'A2'), own(46, 17, 'A3'), opp(43, 20.6), own(30, 4, 'A1'), opp(25.4, 5.4),
            own(23, 34, 'M1'), goalie('opp'), ball(35.9, 25.9)
          ]),
          step('Pfiff und Schuss', 'M2 startet explosiv und schiesst, bevor sich die Lücke schliesst.', [
            dodge(H.r1, [32.8, 19.6], { s: 2 }), shot([32.8, 19.6], 30.4), run(H.c, [31, 22], red({ s: 1.8 })), run([38.4, 22.2], [35.2, 19.8], red({ s: 1.8 }))
          ]),
          step('Abspiel', 'Sind beide Nachbarinnen schneller, geht der Ball zu M3. Sie ist mit dem Pfiff mitgelaufen.', [
            run([25.3, 24.5], [25.8, 19.4]), pass([32.8, 19.6], [25.8, 19.4], { s: 0.8, c: [29.5, 23.8] }), shot([25.8, 19.4], 29.5)
          ]),
          step('Zweiter Ball', 'A3 und A1 rücken zum Torkreis nach und holen den Abpraller. M1 sichert oben gegen den Konter.', [
            run([46, 17], [36.2, 15.2]), run([30, 4], [24.4, 10.4], { c: [24, 4] }), run([23, 34], [30, 35.5])
          ])
        ]
      }
    },

    {
      id: 'wp-ueberzahl',
      name: 'Überzahl nach gelber Karte: 6 gegen 5',
      side: 'attack',
      type: 'ueberzahl',
      level: 'fortgeschritten',
      summary: 'Zwei Minuten lang fehlt dem Gegner eine Spielerin, auch in der Verteidigung. Wer den Ball schnell laufen lässt, findet immer jemanden, der frei ist.',
      keys: [
        'Schnelle, sichere Pässe: Der Ball läuft, nicht die Spielerin',
        'Geduldig bleiben, zwei Minuten sind lang',
        'Immer die Spielerin suchen, deren Verteidigerin gerade geholfen hat',
        'M3 bewegt sich im Rücken der Verteidigung'
      ],
      mistakes: [
        'Ein schneller Schuss nach dem ersten Pass',
        'In die Mitte laufen, wo alle fünf Verteidigerinnen stehen'
      ],
      video: '',
      search: 'women\'s lacrosse man up offense',
      board: {
        view: 'attack',
        layers: [
          step('Aufstellung', 'Wir spielen im 2-3-1. Die fünf Verteidigerinnen stehen eng vor dem Tor.',
            lineup('own', P).concat([opp(24.5, 28), opp(35.5, 28), opp(21, 18.6), opp(39, 18.6), opp(30, 19.4), goalie('opp'), ball(18.2, 34.4)])),
          step('Ball nach links und hinten', 'M1 zu A2, A2 zu A1. Die Verteidigung muss nach links verschieben und sich umdrehen.', [
            pass(P.M1, P.A2), pass(P.A2, P.A1, { c: [17, 6] }), run([21, 18.6], [16.2, 17.8], red({ s: 1.8 })), run([39, 18.6], [34.6, 17.4], red({ s: 1.8 })), run([35.5, 28], [32, 26], red({ s: 1.8 }))
          ]),
          step('Schnell auf die andere Seite', 'A1 spielt sofort zu A3. Sie zieht zum Tor und bindet die Verteidigerin, die zurückkommt.', [
            pass(P.A1, P.A3, { c: [43, 5] }), dodge(P.A3, [42.2, 19.5]), run([34.6, 17.4], [38.6, 18.6], red({ s: 0.4 }))
          ]),
          step('Die Freie anspielen', 'M2 rückt in die Lücke nach. Pass zurück und Abschluss vom 11-m-Bogen.', [
            run(P.M2, [38, 25.4]), pass([42.2, 19.5], [38, 25.4], { s: 1 }), shot([38, 25.4], 30.5)
          ])
        ]
      }
    },

    {
      id: 'wp-ball-halten',
      name: 'Eigene gelbe Karte: den Ball halten',
      side: 'attack',
      type: 'ueberzahl',
      level: 'alle',
      summary: 'Haben wir selbst eine Karte, spielen wir auch im Angriff nur zu fünft. Dann zählt nicht das Tor, sondern die Zeit: den Ball sicher halten, bis wir wieder vollzählig sind.',
      keys: [
        'Alle fünf stehen weit aussen, weg vom 15-m-Bogen',
        'Passen, bevor der Druck da ist',
        'Nach einem Foul den Self-Start ruhig ausführen',
        'Mit Shot Clock rechtzeitig einen sicheren Schuss aufs Tor suchen'
      ],
      mistakes: [
        'Ein riskanter Pass quer durch die Mitte',
        'In die Ecke laufen und sich doppeln lassen'
      ],
      video: '',
      search: 'women\'s lacrosse man down possession stall offense',
      board: {
        view: 'attack',
        layers: [
          step('Aufstellung', 'Fünf gegen sechs: Wir machen das Feld so gross wie möglich.', (() => {
            const F = { A1: [30, 3], A2: [7, 13], A3: [53, 13], M1: [14, 34], M2: [46, 34] };
            return lineup('own', F).concat(guards('opp', F, { A1: 5, A2: 6, A3: 5, M1: 6, M2: 4 }), [opp(30, 24), goalie('opp'), ball(47.8, 35.4)]);
          })()),
          step('Aussen herum spielen', 'Der Ball geht über die Seite hinter das Tor und weiter. Wer gepasst hat, bietet sich gleich wieder an.', [
            pass([46, 34], [53, 13]), pass([53, 13], [30, 3], { c: [45, 4] }), pass([30, 3], [7, 13], { c: [15, 4] })
          ]),
          step('Wenn gedoppelt wird', 'Kommen zwei zur Ballträgerin, ist anderswo jemand frei. Zurück nach hinten oder lang nach oben spielen.', [
            run([30, 24], [13.8, 16.6], red({ s: 1.9, c: [21, 22.5] })), pass([7, 13], [14, 34]), run([46, 34], [34, 36])
          ])
        ]
      }
    },

    {
      id: 'wp-draw',
      name: 'Draw auf die starke Seite',
      side: 'attack',
      type: 'standard',
      level: 'alle',
      summary: 'Mit dem Draw beginnt jedes Viertel und das Spiel nach jedem Tor. Alle drei Spielerinnen im Mittelfeld wissen vorher, wohin der Ball soll.',
      keys: [
        'Die Richtung wird vor jedem Draw leise abgesprochen',
        'Die Flügel stehen ausserhalb des Mittelkreises und starten auf den Pfiff',
        'Eine jagt den Ball, eine sichert den Raum dahinter',
        'Alle anderen bleiben hinter der Restraining Line, bis Ballbesitz gerufen wird'
      ],
      mistakes: [
        'Zu früh in den Kreis laufen',
        'Beide Flügel gehen auf denselben Ball und hinten ist alles offen'
      ],
      video: '',
      search: 'women\'s lacrosse draw control strategy',
      board: {
        view: 'full',
        layers: [
          step('Aufstellung', 'Unsere Spielerin am Draw (C) steht auf unserer Seite der Mittellinie. Die Flügel W1 und W2 warten ausserhalb des Kreises.', [
            own(30, 57.4, 'C'), opp(30, 52.6), ball(30, 55), own(18.4, 58, 'W1'), opp(18.8, 51.4), own(41.6, 58, 'W2'), opp(41.2, 51.4),
            own(16, 32, 'A1'), own(30, 33.5, 'A2'), own(44, 32, 'A3'), opp(19.5, 28.6), opp(33.5, 30), opp(40.5, 28.6), goalie('opp'),
            own(16, 78, 'D1'), own(30, 76.5, 'D2'), own(44, 78, 'D3'), opp(19.5, 81.4), opp(33.5, 80), opp(40.5, 81.4), own(30, 95.2, 'G')
          ]),
          step('Zug nach links', 'C zieht den Ball hoch nach links vorne. W1 läuft in den Landepunkt, C folgt. W2 sichert die Mitte ab.', [
            zone(22.5, 51, 3.4, 'yellow'), pass([30, 55], [22.5, 51], { s: 1, e: 1.6, c: [27, 49.5] }), run([18.4, 58], [20.6, 53.4]), run([30, 57.4], [26, 54.6]), run([41.6, 58], [32.5, 61.5])
          ]),
          step('Ballbesitz', 'Sobald Ballbesitz gerufen wird, dürfen alle über die Linie. W1 läuft an, die Angreiferinnen machen das Feld breit.', [
            dodge([22.5, 51], [25, 39.5], { s: 0.6 }), run([16, 32], [10.5, 22]), run([44, 32], [49.5, 22]), run([30, 33.5], [34, 24])
          ])
        ]
      }
    },

    {
      id: 'wp-ride',
      name: 'Ride: Ball sofort zurückholen',
      side: 'attack',
      type: 'umschalten',
      level: 'fortgeschritten',
      summary: 'Nach einem Ballverlust beginnt die Verteidigung schon vorne. Wir lenken den Ball an die Seitenlinie und nehmen dort die Anspielstationen weg.',
      keys: [
        'In den ersten drei Sekunden sprinten alle',
        'Die Nächste lenkt zur Seite, nie zur Mitte',
        'Die anderen decken die kurzen Pässe, nicht die Spielerin mit Ball',
        'Wird der Druck überspielt, sofort zurücklaufen'
      ],
      mistakes: [
        'Nur eine stört, alle anderen traben',
        'Die Ballträgerin kommt durch die Mitte'
      ],
      video: '',
      search: 'women\'s lacrosse ride redefending',
      board: {
        view: 'attack',
        layers: [
          step('Ballverlust', 'Die gegnerische Goalie hat den Ball und muss ihn innert fünf Sekunden aus dem Torkreis spielen. Wir nehmen die nächsten Anspielstationen auf.', [
            opp(30, 14.8, 'G'), ball(31.8, 13.4), opp(12, 20), opp(48, 20), opp(24, 29), opp(38, 30), opp(16, 44), opp(44, 44),
            own(30, 20.4, 'A1'), own(17, 22, 'A2'), own(43, 22, 'A3'), own(25, 33.2, 'M1'), own(37, 34.2, 'M2'), own(30, 46, 'M3')
          ]),
          step('An die Linie lenken', 'Der Ball geht nach links. A2 läuft von innen an und lässt nur den Weg der Seitenlinie entlang offen. A1 stellt den Rückpass zu.', [
            pass([30, 14.8], [12, 20], red()), run([17, 22], [14.6, 23.4]), run([30, 20.4], [20.6, 17.6]), dodge([12, 20], [7, 30], red({ c: [6, 23] }))
          ]),
          step('Falle zu', 'M1 kommt von oben dazu: zwei Verteidigerinnen und die Linie. M3 deckt den langen Pass, M2 sichert die Mitte.', [
            run([25, 33.2], [9.6, 33.6], { c: [17, 36.5] }), run([14.6, 23.4], [10.4, 29], { s: 0.6 }), run([30, 46], [19.2, 44.4]), run([37, 34.2], [28, 34])
          ])
        ]
      }
    },

    /* ================================ DEFENSE ================================ */
    {
      id: 'wp-d-grundstellung',
      name: 'Ball, Gegnerin, Tor: Grundstellung',
      side: 'defense',
      type: 'grundlagen',
      level: 'einsteiger',
      summary: 'Jede Verteidigerin steht zwischen ihrer Gegnerin und dem Tor und sieht gleichzeitig den Ball. Dazu kommen zwei Regeln, die es nur bei den Frauen gibt: den Schussweg freihalten und höchstens drei Sekunden ohne Gegnerin im 11-m-Fächer stehen.',
      keys: [
        'Am Ball: eine Stocklänge Abstand, Füsse bewegen, Stock aufrecht',
        'Weg vom Ball: einen Schritt Richtung Tor einrücken und den Kopf drehen',
        'Nie ungedeckt zwischen Ball und Tor stehen, ausser du bist auf Stocklänge bei der Ballträgerin',
        'Laut reden: „Ball“, „Hilfe links“, „Raus“'
      ],
      mistakes: [
        'Nur auf die eigene Gegnerin schauen',
        'Geradeaus durch den Schussweg zur Ballträgerin laufen'
      ],
      video: '',
      search: 'women\'s lacrosse team defense positioning',
      board: {
        view: 'defense',
        layers: turn([
          step('Grundstellung', 'Der Ball ist oben rechts. M2 steht eng am Ball, die anderen rücken ein, je weiter der Ball weg ist.',
            lineup('opp', P, NONE).concat(guards('own', P, { A2: 7, M1: 6.4, A3: 8.4 }, DLAB), [goalie('own'), ball(41.8, 34.4)])),
          step('Schussweg freihalten', 'Das gelbe Dreieck vom Ball zu den Pfosten ist der Schussweg. Nur M2 darf darin stehen, weil sie auf Stocklänge deckt. Alle anderen bleiben daneben.', [
            line([40, 32, 29, 13.2, 31, 13.2, 40, 32], 'yellow'), text(44, 24.4, 'Schussweg', 'yellow')
          ]),
          step('Der Ball wandert', 'Bei jedem Pass verschieben alle gleichzeitig. D3 geht zum Ball, M2 sinkt ein, die Mitte bleibt zu.', [
            pass(P.M2, P.A3, red()), run([40.8, 15.4], [45.2, 16.4], { s: 1.9 }), run([38.1, 29.3], [35.4, 24.6], { s: 1.9 }), run([17.9, 16.2], [22.8, 17.2], { s: 1.9 })
          ])
        ])
      }
    },

    {
      id: 'wp-d-drei-sekunden',
      name: 'Drei Sekunden im 11-m-Fächer',
      side: 'defense',
      type: 'grundlagen',
      level: 'einsteiger',
      summary: 'Wer im Fächer vor dem Tor steht, muss eine Gegnerin auf Stocklänge decken. Sonst gibt es nach drei Sekunden eine freie Position. Die Lösung ist ein ruhiger Rhythmus: rein, helfen, raus.',
      keys: [
        'Laut mitzählen: „eins, zwei, raus“',
        'Ein Fuss ausserhalb des Fächers genügt, dann beginnt das Zählen neu',
        'Beim Rausgehen Ball und Gegnerin im Blick behalten',
        'Immer nur so weit einrücken, dass der Rückweg kurz bleibt'
      ],
      mistakes: [
        'Im Fächer stehen bleiben und nur den Ball anschauen',
        'Alle gehen gleichzeitig hinaus, und die Mitte ist offen'
      ],
      video: '',
      search: 'women\'s lacrosse three seconds defense',
      board: {
        view: 'defense',
        layers: turn([
          step('Der Fächer', 'Der Fächer ist der Raum zwischen den schrägen Linien und dem 11-m-Bogen. Nur M3 darf hier länger bleiben, denn sie deckt ihre Gegnerin eng.',
            lineup('opp', P, NONE).concat([
              own(37.8, 28.6, 'M2'), own(44.8, 16.6, 'D3'), own(30, 19.4, 'M3'), own(21.4, 28.8, 'M1'), own(17.4, 17.6, 'D2'), own(30, 8.6, 'D1'), goalie('own'), ball(41.8, 34.4)
            ])),
          step('Rein', 'M2 wird angegriffen. D2 und M1 rücken von der ballfernen Seite ein und zählen laut.', [
            dodge(P.M2, [42, 25], red({ c: [45, 30] })), run([37.8, 28.6], [39.4, 23.6]), run([17.4, 17.6], [24.6, 18.4]), run([21.4, 28.8], [26, 23.8])
          ]),
          step('Raus', 'Der Ball geht zurück nach oben. Bevor drei gezählt ist, sind D2 und M1 wieder draussen bei ihren Gegnerinnen.', [
            pass([42, 25], P.M1, red({ c: [34, 38] })), run([24.6, 18.4], [18, 21.4], { s: 0.4, c: [22.6, 22.4] }), run([26, 23.8], [25, 31], { s: 0.4, c: [28.8, 28] }), text(10, 25.5, 'eins, zwei, raus', 'yellow')
          ])
        ])
      }
    },

    {
      id: 'wp-d-hilfe',
      name: 'Hilfe und Nachrücken (Crash)',
      side: 'defense',
      type: 'spielzug',
      level: 'fortgeschritten',
      summary: 'Wird eine Verteidigerin überlaufen, übernimmt die nächste die Ballträgerin. Die übrigen rücken nach und decken zuerst, was am gefährlichsten ist: die Mitte vor dem Tor.',
      keys: [
        'Die Hilfe ruft zuerst und läuft dann: „Hilfe da!“',
        'Von der Seite kommen und auf Stocklänge vor der Ballträgerin ankommen',
        'Von innen nach aussen nachrücken: Mitte vor Seite',
        'Die Überlaufene läuft Richtung Tor zurück, nicht der Ballträgerin hinterher'
      ],
      mistakes: [
        'Die Hilfe kommt erst, wenn die Schützin schon im Fächer ist',
        'Zwei helfen gleichzeitig, und hinter ihnen ist jemand frei'
      ],
      video: '',
      search: 'women\'s lacrosse crash slide defense',
      board: {
        view: 'defense',
        layers: turn([
          step('Ausgangslage', 'Der Ball ist oben rechts, alle stehen in Grundstellung. M3 ist die erste Hilfe.',
            lineup('opp', P, NONE).concat(guards('own', P, { A2: 7, M1: 6.4, A3: 5.6 }, DLAB), [goalie('own'), ball(41.8, 34.4)])),
          step('Durchbruch und Hilfe', 'M2 wird auf der Innenseite überlaufen. M3 löst sich und stellt sich der Ballträgerin in den Weg.', [
            dodge(P.M2, [35.2, 25.8], red({ c: [34.2, 33] })), run([30, 19.3], [35, 22.2], { s: 1.9 })
          ]),
          step('Nachrücken', 'D2 übernimmt die frei gewordene Gegnerin in der Mitte. M1 sinkt ein und deckt zwei Gegnerinnen halb.', [
            run([17.9, 16.2], [26.2, 20], { s: 1.9 }), run([22.9, 27.3], [19.4, 24.2], { s: 1.9 })
          ]),
          step('Neu ordnen', 'M2 läuft zurück und nimmt, wer übrig ist, hier die Gegnerin links oben. Danach stehen wieder sechs gegen sechs.', [
            run([38.1, 29.3], [24, 29.8], { s: 1.9, c: [30, 33] })
          ])
        ])
      }
    },

    {
      id: 'wp-d-hinten',
      name: 'Der Ball ist hinter dem Tor',
      side: 'defense',
      type: 'spielzug',
      level: 'alle',
      summary: 'Hinter dem Tor ist die Ballträgerin noch keine Gefahr. Gefährlich sind der Weg um den Torkreis und der Pass in die Mitte. Darum wartet D1 auf Höhe der Torlinie, und vor dem Tor zählt der Blick über die Schulter.',
      keys: [
        'D1 wartet neben dem Torkreis und lässt die Ballträgerin kommen',
        'Im Torkreis darf nur stehen bleiben, wer die Ballträgerin auf Stocklänge deckt. Durchlaufen ist erlaubt',
        'Vor dem Tor: Stock im Passweg, Körper bei der Gegnerin',
        'Die Goalie sagt laut an, auf welcher Seite der Ball ist'
      ],
      mistakes: [
        'D1 jagt die Ballträgerin hinter dem Tor herum',
        'Alle schauen nach hinten, und vorne schneidet jemand frei zum Tor'
      ],
      video: '',
      search: 'women\'s lacrosse defending ball behind goal',
      board: {
        view: 'defense',
        layers: turn([
          step('Grundstellung', 'D1 steht auf der Ballseite auf Höhe der Torlinie. Alle anderen decken eng, weil jeder Pass nach vorne gefährlich ist.',
            lineup('opp', P, NONE).concat([own(35.4, 13, 'D1')], guards('own', { A2: P.A2, A3: P.A3, M3: P.M3, M1: P.M1, M2: P.M2 }, { A2: 5.4, A3: 4.2, M3: 3.9, M1: 5.4, M2: 5.4 }, DLAB), [goalie('own'), ball(31.8, 3.2)])),
          step('Angriff um den Kreis', 'Die Ballträgerin läuft nach rechts. D1 besetzt den Weg neben dem Torkreis, bevor sie auf Torhöhe ist.', [
            dodge(P.A1, [42, 10], red({ c: [39, 3.4] })), run([35.4, 13], [40.2, 12.2], { s: 1.9 })
          ]),
          step('Wechsel auf die andere Seite', 'Dreht sie um, läuft D1 nicht hinterher, sondern den kurzen Weg durch den Torkreis. D2 hilft, bis sie da ist.', [
            dodge([42, 10], [19, 9.6], red({ s: 0.4, c: [31, -1] })), run([40.2, 12.2], [23, 11.6], { s: 0.4, c: [31, 8.6] }), run([16.4, 16.4], [20.4, 13.6], { s: 1.9 })
          ])
        ])
      }
    },

    {
      id: 'wp-d-freie-position',
      name: 'Freie Position verteidigen',
      side: 'defense',
      type: 'standard',
      level: 'alle',
      summary: 'Nach dem Pfiff bleiben etwa zwei Sekunden bis zum Schuss. Zwei Verteidigerinnen starten von den Markierungen neben der Schützin, alle anderen kennen ihre Gegnerin schon vorher.',
      keys: [
        'Vor dem Pfiff absprechen: Wer geht, wer deckt, wer holt den Abpraller?',
        'Auf den Pfiff reagieren, nicht auf die Schützin',
        'Zum Punkt vor der Schützin laufen, dort auf Stocklänge ankommen',
        'Wer zu spät kommt, verlässt den Schussweg'
      ],
      mistakes: [
        'Von hinten oder Richtung Kopf checken: Das gibt eine Karte',
        'Alle laufen zur Schützin, und die Spielerin daneben ist frei'
      ],
      video: '',
      search: 'women\'s lacrosse free position defense',
      board: {
        view: 'defense',
        layers: turn([
          step('Aufstellung', 'M3 und D3 stehen an den Markierungen links und rechts der Schützin. M2 hat das Foul gemacht und steht 4 m hinter ihr.', [
            opp(H.r1[0], H.r1[1]), ball(35.9, 25.9), own(H.c[0], H.c[1], 'M3'), own(H.r2[0] + 0.4, H.r2[1], 'D3'), own(36, 29.2, 'M2'),
            opp(H.l1[0] - 0.4, H.l1[1]), own(H.l2[0] - 0.8, H.l2[1] - 0.4, 'M1'), opp(13, 19), own(17.6, 17.4, 'D2'), opp(46, 16), opp(30, 3.6), own(25.4, 5.4, 'D1'), opp(23, 34), goalie('own')
          ]),
          step('Pfiff', 'M3 und D3 nehmen der Schützin von beiden Seiten den Weg. M1 geht sofort zur Spielerin daneben.', [
            dodge(H.r1, [32.9, 20.2], red({ s: 2 })), run(H.c, [31.2, 20.6], { s: 1.8 }), run([38.4, 22.2], [35.3, 18.8], { s: 1.8 }), run([21.2, 21.8], [24.9, 20.8], { s: 1.4 })
          ]),
          step('Die anderen decken', 'M2 läuft zur frei gewordenen Gegnerin rechts. D2 rückt ein und achtet auf Schnitte.', [
            run([36, 29.2], [42.4, 18.4], { s: 1.9, c: [42.5, 26] }), run([17.6, 17.4], [22.4, 16.4], { s: 1.8 })
          ]),
          step('Abpraller und Klären', 'D1 sichert den zweiten Ball und läuft mit ihm sofort nach aussen.', [
            run([25.4, 5.4], [25.2, 13.6], { s: 1.9, c: [23.4, 9.6] }), dodge([25.2, 13.6], [12, 11], { s: 0.6, c: [18, 14] })
          ])
        ])
      }
    },

    {
      id: 'wp-d-unterzahl',
      name: 'Unterzahl: 5 gegen 6',
      side: 'defense',
      type: 'ueberzahl',
      level: 'fortgeschritten',
      summary: 'Nach einer gelben Karte verteidigen wir zwei Minuten lang zu fünft. Wir rücken eng zusammen, schützen die Mitte und lassen den Pass zu, der am wenigsten wehtut.',
      keys: [
        'Zwei vorne, drei hinten: wie ein Haus um den Fächer',
        'Immer die Ballträgerin und die beste Anspielstation decken',
        'Die Spielerin, die am weitesten vom Ball weg ist, bleibt frei',
        'Nach einem Ballgewinn den Ball halten, bis wir wieder vollzählig sind'
      ],
      mistakes: [
        'Zu weit herauskommen: Dann öffnet sich die Mitte',
        'Länger als drei Sekunden ohne Gegnerin im Fächer stehen'
      ],
      video: '',
      search: 'women\'s lacrosse man down defense',
      board: {
        view: 'defense',
        layers: turn([
          step('Aufstellung', 'M1 und M2 stehen oben, D2, D1 und D3 unten. Hinter dem Tor lassen wir die Gegnerin allein.',
            lineup('opp', P, NONE).concat([own(24.6, 28.6, 'M1'), own(36.6, 28.8, 'M2'), own(19.4, 18.6, 'D2'), own(40.6, 18.6, 'D3'), own(30, 19.2, 'D1'), goalie('own'), ball(41.8, 34.4)])),
          step('Ball auf der Seite', 'Der Ball geht nach rechts. D3 geht hinaus, D1 rückt nach, D2 übernimmt die Mitte. Links bleibt jemand frei, das ist die weiteste Spielerin.', [
            pass(P.M2, P.A3, red()), run([40.6, 18.6], [45, 17.2], { s: 1.9 }), run([36.6, 28.8], [36.4, 24.6], { s: 1.9 }), run([30, 19.2], [34.6, 18.6], { s: 1.9 }), run([19.4, 18.6], [26.6, 20.6], { s: 1.9 }), run([24.6, 28.6], [25, 23.6], { s: 1.9 })
          ]),
          step('Ball hinter dem Tor', 'Alle sinken zurück, stehen eng vor dem Tor und schauen über die Schulter. Niemand läuft nach hinten.', [
            pass(P.A3, P.A1, red({ c: [42, 5] })), run([45, 17.2], [38.4, 21], { s: 0.4, c: [43.4, 21.4] }), run([26.6, 20.6], [21.4, 22], { s: 0.4 })
          ])
        ])
      }
    },

    {
      id: 'wp-d-doppeln',
      name: 'Doppeln an der Seitenlinie',
      side: 'defense',
      type: 'spielzug',
      level: 'fortgeschritten',
      summary: 'An der Seitenlinie hat die Ballträgerin nur noch eine Richtung. Genau dort greifen zwei Verteidigerinnen gemeinsam an, während die anderen die nächsten Pässe zustellen.',
      keys: [
        'Auf ein Zeichen warten: Rücken gedreht oder Blick zum Boden',
        'Füsse schliessen, damit niemand zwischen euch durchkommt',
        'Stöcke hoch in den Passweg, kein Schlagen',
        'Die übrigen vier decken die vier nächsten Gegnerinnen'
      ],
      mistakes: [
        'Zu zweit von derselben Seite kommen',
        'Nach einem gelungenen Pass stehen bleiben statt sofort zurückzulaufen'
      ],
      video: '',
      search: 'women\'s lacrosse double team trap',
      board: {
        view: 'defense',
        layers: turn([
          step('Ausgangslage', 'Die Gegnerin hat den Ball weit rechts aussen. D3 steht so, dass der Weg zur Mitte zu ist.', (() => {
            const S = Object.assign({}, P, { A3: [52, 20] });
            return lineup('opp', S, NONE).concat(guards('own', S, { A2: 7, M1: 6.4, A3: 4.2 }, DLAB), [goalie('own'), ball(53.8, 21.4)]);
          })()),
          step('Lenken und doppeln', 'D3 lenkt die Ballträgerin der Linie entlang nach oben. M2 kommt ihr entgegen, und die Falle schliesst sich.', [
            dodge([52, 20], [55.6, 27], red({ c: [56, 22] })), run([48, 18.8], [52, 24.8], { s: 1.9 }), run([38.1, 29.3], [51.8, 29.6], { s: 1.9, c: [45, 31.5] })
          ]),
          step('Passwege zustellen', 'M3 übernimmt die Gegnerin von M2. D1 und M1 rücken eine Position Richtung Ball, nur der weite Pass bleibt offen.', [
            run([30, 19.3], [37.8, 29], { s: 1.9, c: [36, 23] }), run([30, 8.7], [31, 19.6], { s: 1.9, c: [35.6, 14] }), run([22.9, 27.3], [27, 25.2], { s: 1.9 })
          ])
        ])
      }
    },

    {
      id: 'wp-d-klaeren',
      name: 'Klären nach einer Parade',
      side: 'defense',
      type: 'umschalten',
      level: 'alle',
      summary: 'Die Goalie hat fünf Sekunden Zeit, den Ball aus dem Torkreis zu bringen. Die Verteidigerinnen laufen sofort breit, das Mittelfeld kommt entgegen, und der Ball geht über die Aussenseite nach vorne.',
      keys: [
        'Im Moment der Parade starten, nicht erst schauen',
        'Breit stehen, Blick zum Ball, Stock auf der Aussenseite',
        'Nie quer vor dem eigenen Tor passen',
        'Ist der Ball draussen, darf er nicht zurück in den Torkreis'
      ],
      mistakes: [
        'Alle laufen nach vorne, und niemand ist für den kurzen Pass da',
        'Mehr als sechs laufen in den Angriffsraum mit'
      ],
      video: '',
      search: 'women\'s lacrosse clear after save',
      board: {
        view: 'full',
        layers: turn([
          step('Parade', 'Sobald die Goalie den Ball hat, laufen D1 und D2 breit nach aussen. D3 geht hinter das Tor, das Mittelfeld kommt entgegen.', [
            own(30, 14.8, 'G'), ball(31.8, 13.4), own(22, 20, 'D1'), own(38, 20, 'D2'), own(34, 25, 'D3'), own(14, 43, 'M1'), own(46, 43, 'M2'), own(30, 48, 'M3'),
            opp(26, 25), opp(38.6, 28), opp(30, 34.6),
            run([22, 20], [7, 24]), run([38, 20], [53, 24]), run([34, 25], [35, 6], { c: [43, 14] })
          ]),
          step('Pass nach aussen', 'Die Goalie spielt auf die Seite ohne Druck. D1 fängt im Lauf und geht der Seitenlinie entlang.', [
            pass([30, 14.8], [7, 24], { c: [17, 15] }), dodge([7, 24], [7.4, 36], { s: 1.6 }), run([26, 25], [12.4, 30.4], red()), run([14, 43], [14, 50])
          ]),
          step('Über die Restraining Line', 'Kommt eine Gegnerin, geht der Ball nach vorne zu M1. Im Mittelfeld nimmt sie Tempo auf, M2 und M3 laufen mit.', [
            pass([7.4, 36], [14, 50]), dodge([14, 50], [19, 64], { s: 1.6 }), run([30, 48], [32, 62]), run([46, 43], [46, 59]), text(47.5, 39.4, 'Restraining Line')
          ])
        ])
      }
    }
  ];
})();
