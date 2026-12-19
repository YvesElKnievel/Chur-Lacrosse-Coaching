/*
 * Chur Lacrosse Trainer – Taktik-Whiteboard
 * -----------------------------------------
 * Spielfeld (Feldlacrosse), Ebenen, Touch-Bedienung.
 *
 * Koordinaten: x 0–60 (Breite), y 0–110 (Länge).
 * Das Gegnertor steht immer OBEN, unser Tor UNTEN:
 * Wir greifen also immer nach oben an – so sieht man sofort, welches Tor welches ist.
 *
 * Zwei Spielfelder:
 *   Männer (Standard): Masse in Yards, Tore bei y = 15 und 95.
 *   Frauen (field: 'women'): Regeln World Lacrosse 2025–2026 auf 100 × 54,5 m, 1 m = 1,1 Einheiten.
 *     Tore bei y = 13,2 und 96,8 · Torkreis 3 m · 11-m- und 15-m-Bogen · Restraining Line 22 m vor jedem Tor.
 *
 * Ein Board: { view: 'attack' | 'defense' | 'full', orient: true, active: 0, layers: [Ebene, …], field?: 'women' }
 * Eine Ebene: { name, note, visible, items: [Element, …] }   (Ebenen = Schritte beim Zeigen)
 * Elemente:
 *   { type: 'player', team: 'own' | 'opp', x, y, label }
 *   { type: 'ball', x, y }   { type: 'cone', x, y }
 *   { type: 'arrow', kind: 'run' | 'pass' | 'dodge' | 'pick', x1, y1, x2, y2, cx?, cy?, color? }
 *   { type: 'pen', pts: [x, y, x, y, …], color? }
 *   { type: 'text', x, y, text, color? }
 *   { type: 'zone', x, y, r, color? }
 */
(function (root) {
  'use strict';

  const CL = (root.CL = root.CL || {});

  const VIEWS = {
    attack: { x: -3, y: -7, w: 66, h: 65, label: 'Angriffshälfte', short: 'Angriff' },
    defense: { x: -3, y: 52, w: 66, h: 65, label: 'Verteidigungshälfte', short: 'Verteidigung' },
    full: { x: -3, y: -7, w: 66, h: 124, label: 'Ganzes Feld', short: 'Ganzes Feld' }
  };
  const COLORS = { white: '#ffffff', yellow: '#ffd23f', red: '#ff5247', blue: '#62b4ff', orange: '#ff9f1c', black: '#14202c' };
  const COLOR_LABELS = { white: 'Weiss', yellow: 'Gelb', red: 'Rot', blue: 'Blau', orange: 'Orange', black: 'Schwarz' };
  const OWN = '#1d5fd1';
  const OPP = '#d7372b';
  const TURF = '#2a7a4b';
  const KINDS = { run: 'Laufweg', pass: 'Pass', dodge: 'Dodge (mit Ball)', pick: 'Block (Pick)' };
  const KIND_COLOR = { run: 'white', pass: 'yellow', dodge: 'white', pick: 'white' };
  const MAX_LAYERS = 20;
  const MAX_ITEMS = 250;

  /* ---------- Hilfsfunktionen ---------- */
  let seq = 0;
  const nid = () => 'e' + Date.now().toString(36) + (seq++ % 1296).toString(36) + Math.random().toString(36).slice(2, 5);
  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ESC[c]);
  const f = (v) => Math.round(v * 100) / 100;
  const num = (v, d) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.round(Math.max(-20, Math.min(130, n)) * 10) / 10 : d;
  };
  const txt = (v, max) => (typeof v === 'string' ? v : v == null ? '' : String(v)).trim().slice(0, max);
  const isId = (s) => typeof s === 'string' && /^[\w-]{1,40}$/.test(s);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- Daten prüfen ---------- */
  function normItem(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const o = { id: isId(raw.id) ? raw.id : nid(), type: raw.type };
    const color = COLORS[raw.color] ? raw.color : '';
    switch (raw.type) {
      case 'player':
        return Object.assign(o, { team: raw.team === 'opp' ? 'opp' : 'own', x: num(raw.x, 30), y: num(raw.y, 30), label: txt(raw.label, 4) });
      case 'ball':
      case 'cone':
        return Object.assign(o, { x: num(raw.x, 30), y: num(raw.y, 30) });
      case 'arrow': {
        Object.assign(o, { kind: KINDS[raw.kind] ? raw.kind : 'run', x1: num(raw.x1, 25), y1: num(raw.y1, 30), x2: num(raw.x2, 35), y2: num(raw.y2, 30) });
        if (raw.cx != null && raw.cy != null && Number.isFinite(Number(raw.cx)) && Number.isFinite(Number(raw.cy))) { o.cx = num(raw.cx, 30); o.cy = num(raw.cy, 30); }
        if (color) o.color = color;
        return o;
      }
      case 'pen': {
        const pts = (Array.isArray(raw.pts) ? raw.pts : []).slice(0, 4000).map((v) => num(v, 0));
        if (pts.length % 2) pts.pop();
        if (pts.length < 4) return null;
        o.pts = pts;
        if (color) o.color = color;
        return o;
      }
      case 'text': {
        const t = txt(raw.text, 60);
        if (!t) return null;
        Object.assign(o, { x: num(raw.x, 30), y: num(raw.y, 30), text: t });
        if (color) o.color = color;
        return o;
      }
      case 'zone':
        Object.assign(o, { x: num(raw.x, 30), y: num(raw.y, 30), r: clamp(num(raw.r, 5), 1, 30) });
        if (color) o.color = color;
        return o;
      default:
        return null;
    }
  }
  function newLayer(name) {
    return { id: nid(), name: txt(name, 40) || 'Ebene', note: '', visible: true, items: [] };
  }
  function normLayer(raw) {
    if (!raw || typeof raw !== 'object') return null;
    return {
      id: isId(raw.id) ? raw.id : nid(),
      name: txt(raw.name, 40) || 'Ebene',
      note: txt(raw.note, 800),
      visible: raw.visible !== false,
      items: (Array.isArray(raw.items) ? raw.items : []).slice(0, MAX_ITEMS).map(normItem).filter(Boolean)
    };
  }
  function normalize(raw) {
    const b = raw && typeof raw === 'object' ? raw : {};
    let layers = (Array.isArray(b.layers) ? b.layers : []).slice(0, MAX_LAYERS).map(normLayer).filter(Boolean);
    if (!layers.length) layers = [newLayer('Aufstellung')];
    const active = Number.isInteger(b.active) ? clamp(b.active, 0, layers.length - 1) : 0;
    return withField({ view: VIEWS[b.view] ? b.view : 'attack', orient: b.orient !== false, active, layers }, b.field);
  }
  /** Nur das Frauen-Spielfeld wird vermerkt – ältere Boards ohne Angabe bleiben unverändert. */
  function withField(b, field) {
    if (field === 'women') b.field = 'women';
    return b;
  }
  function empty(view, field) {
    return withField({ view: VIEWS[view] ? view : 'attack', orient: true, active: 0, layers: [newLayer('Aufstellung'), newLayer('Laufwege')] }, field);
  }
  const clone = (b) => normalize(JSON.parse(JSON.stringify(b)));
  const count = (b) => (b && Array.isArray(b.layers) ? b.layers.reduce((n, l) => n + l.items.length, 0) : 0);
  /** Kompakte Kopie ohne interne Kennungen (für Teilen, Code, Export). */
  function strip(b) {
    const n = normalize(b);
    const out = withField({ view: n.view }, n.field);
    if (!n.orient) out.orient = false;
    out.layers = n.layers.map((l) => {
      const o = { name: l.name };
      if (l.note) o.note = l.note;
      o.items = l.items.map((it) => { const c = Object.assign({}, it); delete c.id; return c; });
      return o;
    });
    return out;
  }

  /* ---------- Zeichnen (SVG) ---------- */
  function banner(y, fill, text) {
    return '<g class="wb-banner"><rect x="5" y="' + (y - 2.4) + '" width="50" height="4.8" rx="2.4" fill="' + fill + '"/>' +
      '<text x="30" y="' + y + '" dy=".36em" text-anchor="middle" font-size="2.15" font-weight="800" fill="#fff">' + esc(text) + '</text></g>';
  }
  const MEN_LINES = '<path d="M0 55H60M0 35H60M0 75H60M10 0V35M50 0V35M10 75V110M50 75V110M10 45V65M50 45V65M29 54l2 2M31 54l-2 2"/>';
  /** Linien des Frauen-Spielfelds (Masse siehe oben); gerechnet fürs obere Tor, unten gespiegelt */
  const WOMEN_LINES = (() => {
    const G = 13.2;                                   // Torlinie
    const at = (r, deg) => [30 + r * Math.sin(deg * Math.PI / 180), G + r * Math.cos(deg * Math.PI / 180)];
    // Sieben Markierungen im Abstand von 4 m auf dem 11-m-Bogen
    const hash = [-62.5, -41.67, -20.83, 0, 20.83, 41.67, 62.5].map((d) => {
      const a = at(11.5, d);
      const z = at(12.7, d);
      return 'M' + f(a[0]) + ' ' + f(a[1]) + 'L' + f(z[0]) + ' ' + f(z[1]);
    }).join('');
    const end = '<path d="M13.5 ' + G + 'H26.7M33.3 ' + G + 'H46.5"/>' +                                             // verlängerte Torlinie
      '<path d="M13.5 ' + G + 'A16.5 16.5 0 0 0 46.5 ' + G + '"/>' +                                                  // 15-m-Bogen
      '<path d="M26.7 ' + G + 'L19.95 19.95A12.1 12.1 0 0 0 40.05 19.95L33.3 ' + G + '"/><path d="' + hash + '"/>' +  // 11-m-Bogen mit Markierungen
      '<path d="M0 37.4H60"/>' +                                                                                      // Restraining Line
      '<g fill="#fff" stroke="none"><circle cx="13.5" cy="4.4" r=".5"/><circle cx="46.5" cy="4.4" r=".5"/></g>';
    return end + '<g transform="translate(0 110) scale(1 -1)">' + end + '</g><circle cx="30" cy="55" r="9.9"/><path d="M28.35 55H31.65"/>';
  })();
  const isWomen = (b) => b.field === 'women';
  function fieldSvg(b, viewKey, thumb) {
    const v = VIEWS[viewKey] || VIEWS.attack;
    const women = isWomen(b);
    let s = '<rect x="-40" y="-40" width="140" height="190" fill="' + TURF + '"/>';
    for (let y = 0; y < 110; y += 20) s += '<rect x="0" y="' + y + '" width="60" height="10" fill="#fff" fill-opacity=".045"/>';
    s += '<g fill="none" stroke="#fff" stroke-opacity=".85" stroke-width=".32">' +
      '<rect x="0" y="0" width="60" height="110"/>' + (women ? WOMEN_LINES : MEN_LINES) + '</g>';
    const goal = (y, back, fill) => '<circle cx="30" cy="' + y + '" r="' + (women ? 3.3 : 3) + '" fill="' + fill + '" stroke="#fff" stroke-opacity=".9" stroke-width=".32"/>' +
      '<path d="M29 ' + y + 'L31 ' + y + 'L30 ' + f(y + back) + 'Z" fill="#fff" fill-opacity=".4" stroke="#fff" stroke-width=".28" stroke-linejoin="round"/>' +
      '<path d="M29 ' + y + 'H31" stroke="#fff" stroke-width=".5"/>';
    const o = b.orient !== false;
    s += goal(women ? 13.2 : 15, -1.8, o ? 'rgba(255,82,71,.4)' : 'rgba(255,255,255,.08)');
    s += goal(women ? 96.8 : 95, 1.8, o ? 'rgba(98,160,255,.4)' : 'rgba(255,255,255,.08)');
    if (women && !thumb) {
      const mark = (x, y, t) => '<text x="' + x + '" y="' + y + '" font-size="1.5" font-weight="700" fill="#fff" fill-opacity=".65">' + t + '</text>';
      s += mark(46.9, 16, '15 m') + mark(40.7, 20.6, '11 m') + mark(46.9, 95.2, '15 m') + mark(40.7, 90.6, '11 m');
    }
    if (o && !thumb) {
      s += banner(-3.6, OPP, '▲ GEGNERTOR · hier greifen wir an');
      s += banner(113.6, OWN, '▼ UNSER TOR · hier verteidigen wir');
      const hint = (y, t) => '<text x="30" y="' + y + '" dy=".36em" text-anchor="middle" font-size="1.7" font-weight="700" fill="#fff" fill-opacity=".8">' + esc(t) + '</text>';
      // beim Frauen-Feld zwischen Mittelkreis und Restraining Line
      if (viewKey === 'attack') s += hint(women ? 41.4 : 57, '▼ unser Tor liegt hinter uns');
      if (viewKey === 'defense') s += hint(women ? 68.6 : 53, '▲ Angriffsrichtung: zum Gegnertor');
      // Pfeile am Rand: Wir spielen immer nach oben
      const y1 = v.y + v.h - 8;
      const y2 = v.y + 9;
      const side = (x) => '<path d="M' + x + ' ' + y1 + 'V' + (y2 + 1.5) + '" stroke="#fff" stroke-opacity=".45" stroke-width=".5" stroke-linecap="round"/>' +
        '<path d="M' + (x - 1.1) + ' ' + (y2 + 2) + 'L' + x + ' ' + y2 + 'L' + (x + 1.1) + ' ' + (y2 + 2) + '" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width=".5" stroke-linecap="round" stroke-linejoin="round"/>';
      s += side(-1.5) + side(61.5);
    }
    return s;
  }

  const RENDER_ORDER = { zone: 0, pen: 1, arrow: 2, cone: 3, player: 4, ball: 5, text: 6 };

  function quadAt(p0, c, p2, t) {
    const u = 1 - t;
    return { x: u * u * p0.x + 2 * u * t * c.x + t * t * p2.x, y: u * u * p0.y + 2 * u * t * c.y + t * t * p2.y };
  }
  function quadD(p0, c, p2, t) {
    return { x: 2 * (1 - t) * (c.x - p0.x) + 2 * t * (p2.x - c.x), y: 2 * (1 - t) * (c.y - p0.y) + 2 * t * (p2.y - c.y) };
  }
  function wavePath(p0, c, p2) {
    const N = 48;
    const cum = [0];
    let len = 0;
    let prev = p0;
    for (let i = 1; i <= N; i++) {
      const q = quadAt(p0, c, p2, i / N);
      len += Math.hypot(q.x - prev.x, q.y - prev.y);
      cum.push(len);
      prev = q;
    }
    const M = Math.max(8, Math.ceil(len / 0.25));
    let d = 'M' + f(p0.x) + ' ' + f(p0.y);
    for (let j = 1; j <= M; j++) {
      const t = j / M;
      const q = quadAt(p0, c, p2, t);
      const dv = quadD(p0, c, p2, t);
      const dl = Math.hypot(dv.x, dv.y) || 1;
      const s = cum[Math.round(t * N)];
      const fade = Math.max(0, Math.min(1, s / 0.8, (len - s) / 1.2));
      const off = 0.6 * Math.sin((2 * Math.PI * s) / 2.2) * fade;
      d += 'L' + f(q.x - (dv.y / dl) * off) + ' ' + f(q.y + (dv.x / dl) * off);
    }
    return d;
  }
  function arrowMid(it) {
    const p0 = { x: it.x1, y: it.y1 };
    const p2 = { x: it.x2, y: it.y2 };
    if (it.cx == null) return { x: (p0.x + p2.x) / 2, y: (p0.y + p2.y) / 2 };
    return quadAt(p0, { x: it.cx, y: it.cy }, p2, 0.5);
  }
  function arrowSvg(it, hit) {
    const curved = it.cx != null;
    let tx = curved ? it.x2 - it.cx : it.x2 - it.x1;
    let ty = curved ? it.y2 - it.cy : it.y2 - it.y1;
    const tl = Math.hypot(tx, ty) || 1;
    tx /= tl; ty /= tl;
    const head = it.kind === 'pick' ? 0 : 1.2;
    const ex = it.x2 - tx * head;
    const ey = it.y2 - ty * head;
    const p0 = { x: it.x1, y: it.y1 };
    const e = { x: ex, y: ey };
    const c = curved ? { x: it.cx, y: it.cy } : { x: (p0.x + ex) / 2, y: (p0.y + ey) / 2 };
    const d = it.kind === 'dodge' ? wavePath(p0, c, e)
      : 'M' + f(p0.x) + ' ' + f(p0.y) + (curved ? 'Q' + f(c.x) + ' ' + f(c.y) + ' ' : 'L') + f(ex) + ' ' + f(ey);
    const col = COLORS[it.color || KIND_COLOR[it.kind]];
    let s = '<path class="wb-line' + (it.kind === 'pass' ? '' : ' wb-draw') + '" d="' + d + '" fill="none" stroke="' + col + '" stroke-width=".5" stroke-linecap="round" stroke-linejoin="round"' +
      (it.kind === 'pass' ? ' stroke-dasharray="1.3 1"' : ' pathLength="1"') + '/>';
    const nx = -ty;
    const ny = tx;
    if (it.kind === 'pick') {
      s += '<path class="wb-tip" d="M' + f(it.x2 + nx * 1.7) + ' ' + f(it.y2 + ny * 1.7) + 'L' + f(it.x2 - nx * 1.7) + ' ' + f(it.y2 - ny * 1.7) + '" stroke="' + col + '" stroke-width=".7" stroke-linecap="round"/>';
    } else {
      const bx = it.x2 - tx * 1.8;
      const by = it.y2 - ty * 1.8;
      s += '<path class="wb-tip" d="M' + f(it.x2) + ' ' + f(it.y2) + 'L' + f(bx + nx * 0.9) + ' ' + f(by + ny * 0.9) + 'L' + f(bx - nx * 0.9) + ' ' + f(by - ny * 0.9) + 'Z" fill="' + col + '" stroke="' + col + '" stroke-width=".2" stroke-linejoin="round"/>';
    }
    if (hit) s += '<path d="' + d + '" fill="none" stroke="transparent" stroke-width="3.2" stroke-linecap="round"/>';
    return s;
  }
  function penD(pts) {
    let d = 'M' + f(pts[0]) + ' ' + f(pts[1]);
    for (let i = 2; i < pts.length; i += 2) d += 'L' + f(pts[i]) + ' ' + f(pts[i + 1]);
    return d;
  }
  function textBox(it) {
    const w = Math.max(3, it.text.length * 1.32);
    return { x: it.x - w / 2, y: it.y - 1.9, w, h: 3.8 };
  }
  function itemSvg(it, hit) {
    switch (it.type) {
      case 'player': {
        const own = it.team !== 'opp';
        const goalie = /^g$/i.test(it.label);
        const stroke = goalie ? '#ffd23f' : '#fff';
        const sw = goalie ? 0.6 : 0.35;
        let s = own
          ? '<circle cx="' + it.x + '" cy="' + it.y + '" r="2.1" fill="' + OWN + '" stroke="' + stroke + '" stroke-width="' + sw + '"/>'
          : '<rect x="' + f(it.x - 2) + '" y="' + f(it.y - 2) + '" width="4" height="4" rx=".9" fill="' + OPP + '" stroke="' + stroke + '" stroke-width="' + sw + '"/>';
        if (it.label) {
          s += '<text x="' + it.x + '" y="' + it.y + '" dy=".36em" text-anchor="middle" font-size="' + (it.label.length > 2 ? 1.4 : 1.9) + '" font-weight="800" fill="#fff">' + esc(it.label) + '</text>';
        }
        if (hit) s += '<circle cx="' + it.x + '" cy="' + it.y + '" r="3.6" fill="transparent"/>';
        return s;
      }
      case 'ball':
        return '<circle cx="' + it.x + '" cy="' + it.y + '" r=".85" fill="#ff9f1c" stroke="#3b2300" stroke-width=".2"/>' +
          (hit ? '<circle cx="' + it.x + '" cy="' + it.y + '" r="2.6" fill="transparent"/>' : '');
      case 'cone':
        return '<path d="M' + it.x + ' ' + f(it.y - 1.3) + 'L' + f(it.x + 1.15) + ' ' + f(it.y + 0.9) + 'H' + f(it.x - 1.15) + 'Z" fill="#ff7a1a" stroke="#fff" stroke-width=".18" stroke-linejoin="round"/>' +
          (hit ? '<circle cx="' + it.x + '" cy="' + it.y + '" r="2.6" fill="transparent"/>' : '');
      case 'arrow':
        return arrowSvg(it, hit);
      case 'pen': {
        const d = penD(it.pts);
        return '<path class="wb-draw" d="' + d + '" pathLength="1" fill="none" stroke="' + COLORS[it.color || 'white'] + '" stroke-width=".5" stroke-linecap="round" stroke-linejoin="round"/>' +
          (hit ? '<path d="' + d + '" fill="none" stroke="transparent" stroke-width="2.8" stroke-linecap="round"/>' : '');
      }
      case 'text': {
        let s = '<text x="' + it.x + '" y="' + it.y + '" dy=".36em" text-anchor="middle" font-size="2.3" font-weight="800" fill="' + COLORS[it.color || 'white'] +
          '" stroke="#0b2a18" stroke-width=".55" stroke-linejoin="round" paint-order="stroke">' + esc(it.text) + '</text>';
        if (hit) { const bx = textBox(it); s += '<rect x="' + f(bx.x) + '" y="' + f(bx.y) + '" width="' + f(bx.w) + '" height="' + bx.h + '" fill="transparent"/>'; }
        return s;
      }
      case 'zone': {
        const c = COLORS[it.color || 'yellow'];
        return '<circle cx="' + it.x + '" cy="' + it.y + '" r="' + it.r + '" fill="' + c + '" fill-opacity=".2" stroke="' + c + '" stroke-width=".32" stroke-dasharray="1 .7" pointer-events="none"/>' +
          (hit ? '<circle cx="' + it.x + '" cy="' + it.y + '" r="' + it.r + '" fill="none" stroke="transparent" stroke-width="2.4"/>' : '');
      }
      default:
        return '';
    }
  }
  function layersSvg(b, o) {
    let s = '';
    b.layers.forEach((l, i) => {
      const vis = o.visible ? o.visible(i, l) : o.all ? true : l.visible !== false;
      if (!vis) return;
      const items = l.items.slice().sort((a, c) => RENDER_ORDER[a.type] - RENDER_ORDER[c.type]);
      s += '<g class="wb-layer' + (o.enter === i ? ' wb-enter' : '') + '" data-layer="' + i + '">' +
        items.map((it) => (o.hit ? '<g data-id="' + it.id + '">' + itemSvg(it, true) + '</g>' : itemSvg(it, false))).join('') + '</g>';
    });
    return s;
  }
  /** Ganzes Board als statisches SVG (Vorschau, Liste, Druck). */
  function toSvg(b, o) {
    o = o || {};
    const key = VIEWS[o.view] ? o.view : b.view;
    const v = VIEWS[key] || VIEWS.attack;
    return '<svg class="wb-svg' + (o.cls ? ' ' + o.cls : '') + '" viewBox="' + [v.x, v.y, v.w, v.h].join(' ') + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' +
      esc(o.label || 'Taktik-Skizze') + '" preserveAspectRatio="xMidYMid meet" font-family="system-ui, -apple-system, Segoe UI, Roboto, sans-serif">' +
      fieldSvg(b, key, o.thumb) + layersSvg(b, Object.assign({ all: true }, o)) + '</svg>';
  }

  /* ---------- Bühne: Grösse, Zoom, Verschieben ---------- */
  function createStage(svg, wrap, getBase, opts) {
    opts = opts || {};
    let vb = Object.assign({}, getBase());
    let pinch = null;
    let pan = null;
    const listeners = [];
    function apply() {
      svg.setAttribute('viewBox', [f(vb.x), f(vb.y), f(vb.w), f(vb.h)].join(' '));
      if (opts.onZoom) opts.onZoom(zoomed());
    }
    function fit() {
      const b = getBase();
      const ratio = b.h / b.w;
      let w = wrap.clientWidth;
      let h = w * ratio;
      if (opts.fill) {
        const H = wrap.clientHeight;
        if (h > H) { h = H; w = h / ratio; }
      } else {
        const maxH = opts.maxHeight ? opts.maxHeight() : Infinity;
        if (h > maxH) { h = maxH; w = h / ratio; }
        wrap.style.height = Math.round(h) + 'px';
      }
      svg.style.width = Math.floor(w) + 'px';
      svg.style.height = Math.floor(h) + 'px';
    }
    function limit() {
      const b = getBase();
      vb.w = clamp(vb.w, b.w / 6, b.w);
      vb.h = (vb.w * b.h) / b.w;
      vb.x = clamp(vb.x, b.x, b.x + b.w - vb.w);
      vb.y = clamp(vb.y, b.y, b.y + b.h - vb.h);
    }
    function zoomed() { return vb.w < getBase().w - 0.05; }
    function reset() { vb = Object.assign({}, getBase()); apply(); fit(); }
    function toBoard(cx, cy) {
      const r = svg.getBoundingClientRect();
      return { x: vb.x + ((cx - r.left) / (r.width || 1)) * vb.w, y: vb.y + ((cy - r.top) / (r.height || 1)) * vb.h };
    }
    function zoomAt(cx, cy, factor) {
      const r = svg.getBoundingClientRect();
      const p = toBoard(cx, cy);
      const b = getBase();
      vb.w = clamp(vb.w / factor, b.w / 6, b.w);
      vb.h = (vb.w * b.h) / b.w;
      vb.x = p.x - ((cx - r.left) / r.width) * vb.w;
      vb.y = p.y - ((cy - r.top) / r.height) * vb.h;
      limit();
      apply();
    }
    function pinchStart(a, c) {
      pan = null;
      const m = { x: (a.x + c.x) / 2, y: (a.y + c.y) / 2 };
      pinch = { d0: Math.hypot(a.x - c.x, a.y - c.y) || 1, vb0: Object.assign({}, vb), p0: toBoard(m.x, m.y) };
    }
    function pinchMove(a, c) {
      if (!pinch) return;
      const r = svg.getBoundingClientRect();
      const b = getBase();
      const m = { x: (a.x + c.x) / 2, y: (a.y + c.y) / 2 };
      const k = (Math.hypot(a.x - c.x, a.y - c.y) || 1) / pinch.d0;
      vb.w = clamp(pinch.vb0.w / k, b.w / 6, b.w);
      vb.h = (vb.w * b.h) / b.w;
      vb.x = pinch.p0.x - ((m.x - r.left) / r.width) * vb.w;
      vb.y = pinch.p0.y - ((m.y - r.top) / r.height) * vb.h;
      limit();
      apply();
    }
    function panStart(cx, cy) { pinch = null; pan = { cx, cy, vb0: Object.assign({}, vb) }; }
    function panMove(cx, cy) {
      if (!pan) return;
      const r = svg.getBoundingClientRect();
      vb.x = pan.vb0.x - ((cx - pan.cx) / r.width) * vb.w;
      vb.y = pan.vb0.y - ((cy - pan.cy) / r.height) * vb.h;
      limit();
      apply();
    }
    function endGesture() { pinch = null; pan = null; }
    const on = (el, ev, fn, o) => { el.addEventListener(ev, fn, o); listeners.push(() => el.removeEventListener(ev, fn, o)); };
    if (opts.wheel) {
      on(svg, 'wheel', (e) => {
        e.preventDefault();
        zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0022)));
      }, { passive: false });
    }
    let ro = null;
    if (window.ResizeObserver) { ro = new ResizeObserver(() => fit()); ro.observe(wrap); }
    else on(window, 'resize', fit);
    apply();
    fit();
    return {
      fit, reset, zoomed, toBoard, zoomAt, pinchStart, pinchMove, panStart, panMove, endGesture,
      setBase() { vb = Object.assign({}, getBase()); apply(); fit(); },
      destroy() { if (ro) ro.disconnect(); listeners.forEach((x) => x()); }
    };
  }

  /* Ist dieses Element in der obersten Ebene (kein Sheet darüber)? */
  function isTop(el) {
    const all = document.querySelectorAll('.sheet-backdrop');
    if (!all.length) return true;
    return all[all.length - 1] === el.closest('.sheet-backdrop');
  }

  /* ---------- Betrachter: Schritt für Schritt ---------- */
  function mountViewer(el, board, ui, opts) {
    opts = opts || {};
    const b = normalize(board);
    const n = b.layers.length;
    let step = opts.step != null ? clamp(opts.step, 0, n - 1) : n > 1 ? 0 : n - 1;
    let timer = 0;
    const I = ui.icon;
    el.innerHTML = '<div class="wbv' + (opts.full ? ' is-full' : '') + '">' +
      '<div class="wbv-stage"><svg class="wb-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Taktik-Skizze" font-family="system-ui, -apple-system, Segoe UI, Roboto, sans-serif"></svg>' +
      (opts.onFullscreen ? '<button class="wb-float wbv-fs" type="button" data-v="fs" aria-label="Vollbild" title="Vollbild">' + I('expand') + '</button>' : '') +
      '<button class="wb-float wb-zoomreset" type="button" data-v="reset" hidden>' + I('refresh') + 'Zoom zurück</button></div>' +
      (n > 1 ? '<div class="wbv-steps"><button class="icon-btn" type="button" data-v="prev" aria-label="Vorheriger Schritt">' + I('prev') + '</button>' +
        '<div class="wbv-chips">' + b.layers.map((l, i) => '<button class="wbv-chip" type="button" data-step="' + i + '"><b>' + (i + 1) + '</b>' + esc(l.name) + '</button>').join('') + '</div>' +
        '<button class="icon-btn" type="button" data-v="play" aria-label="Automatisch abspielen">' + I('play') + '</button>' +
        '<button class="icon-btn" type="button" data-v="next" aria-label="Nächster Schritt">' + I('next') + '</button></div>' : '') +
      '<div class="wbv-note" aria-live="polite"></div></div>';
    const root = el.firstElementChild;
    const svg = root.querySelector('svg.wb-svg');
    const wrap = root.querySelector('.wbv-stage');
    const noteEl = root.querySelector('.wbv-note');
    const resetBtn = root.querySelector('[data-v="reset"]');
    const stage = createStage(svg, wrap, () => VIEWS[b.view], {
      fill: !!opts.full,
      wheel: !!opts.full,
      maxHeight: () => Math.max(260, window.innerHeight * 0.62),
      onZoom: (z) => { resetBtn.hidden = !z; }
    });
    const field = fieldSvg(b, b.view, false);

    function draw(enter) {
      svg.innerHTML = field + layersSvg(b, { visible: (i) => i <= step, enter });
      root.querySelectorAll('[data-step]').forEach((c) => {
        const i = +c.getAttribute('data-step');
        c.classList.toggle('is-done', i < step);
        c.classList.toggle('is-active', i === step);
        c.setAttribute('aria-pressed', String(i === step));
      });
      const act = root.querySelector('.wbv-chip.is-active');
      if (act && act.parentNode.scrollWidth > act.parentNode.clientWidth) {
        const p = act.parentNode;
        const a = act.getBoundingClientRect();
        const pr = p.getBoundingClientRect();
        if (a.left < pr.left || a.right > pr.right) {
          p.scrollTo({ left: p.scrollLeft + (a.left - pr.left) - (pr.width - a.width) / 2, behavior: enter != null ? 'smooth' : 'auto' });
        }
      }
      const l = b.layers[step];
      noteEl.innerHTML = l && (l.note || n > 1)
        ? (n > 1 ? '<b>Schritt ' + (step + 1) + ' von ' + n + ': ' + esc(l.name) + '</b>' : '') + (l.note ? '<p>' + esc(l.note) + '</p>' : '')
        : '';
      noteEl.hidden = !noteEl.innerHTML;
      const pb = root.querySelector('[data-v="play"]');
      if (pb) { pb.innerHTML = I(timer ? 'pause' : 'play'); pb.setAttribute('aria-label', timer ? 'Anhalten' : 'Automatisch abspielen'); }
    }
    function go(i, animate) {
      const prev = step;
      step = clamp(i, 0, n - 1);
      draw(animate && step === prev + 1 ? step : undefined);
    }
    function stop() { clearInterval(timer); timer = 0; }
    function play() {
      if (timer) { stop(); draw(); return; }
      if (step >= n - 1) go(0);
      timer = setInterval(() => {
        if (step >= n - 1) { stop(); draw(); return; }
        go(step + 1, true);
      }, 2400);
      draw();
    }
    root.addEventListener('click', (e) => {
      const c = e.target.closest('[data-step]');
      if (c) { stop(); go(+c.getAttribute('data-step'), +c.getAttribute('data-step') === step + 1); return; }
      const a = e.target.closest('[data-v]');
      if (!a) return;
      const k = a.getAttribute('data-v');
      if (k === 'prev') { stop(); go(step - 1); }
      else if (k === 'next') { stop(); go(step + 1, true); }
      else if (k === 'play') play();
      else if (k === 'reset') stage.reset();
      else if (k === 'fs' && opts.onFullscreen) { stop(); draw(); opts.onFullscreen(step); }
    });

    // Gesten nur im Vollbild (sonst soll die Seite normal scrollen)
    const pts = new Map();
    const offs = [];
    if (opts.full) {
      const down = (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        try { svg.setPointerCapture(e.pointerId); } catch (x) { /* egal */ }
        pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
        const v = Array.from(pts.values());
        if (v.length === 2) stage.pinchStart(v[0], v[1]);
        else if (v.length === 1) stage.panStart(e.clientX, e.clientY);
      };
      const move = (e) => {
        if (!pts.has(e.pointerId)) return;
        pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
        const v = Array.from(pts.values());
        if (v.length >= 2) stage.pinchMove(v[0], v[1]);
        else if (stage.zoomed()) stage.panMove(e.clientX, e.clientY);
      };
      const up = (e) => {
        pts.delete(e.pointerId);
        stage.endGesture();
        const v = Array.from(pts.values());
        if (v.length === 1) stage.panStart(v[0].x, v[0].y);
      };
      svg.addEventListener('pointerdown', down);
      svg.addEventListener('pointermove', move);
      svg.addEventListener('pointerup', up);
      svg.addEventListener('pointercancel', up);
      offs.push(() => { svg.removeEventListener('pointerdown', down); svg.removeEventListener('pointermove', move); svg.removeEventListener('pointerup', up); svg.removeEventListener('pointercancel', up); });
      const key = (e) => {
        if (!isTop(root)) return;
        if (e.key === 'ArrowRight') { e.preventDefault(); stop(); go(step + 1, true); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); stop(); go(step - 1); }
      };
      document.addEventListener('keydown', key);
      offs.push(() => document.removeEventListener('keydown', key));
    }
    draw();
    return {
      setStep(i) { stop(); go(i); },
      step: () => step,
      destroy() { stop(); stage.destroy(); offs.forEach((x) => x()); }
    };
  }

  /* ---------- Editor ---------- */
  const T = (inner, fill) => '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false" fill="' + (fill || 'none') + '" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + inner + '</svg>';
  const TOOLS = [
    { id: 'select', label: 'Bewegen', svg: T('<path d="M5 3.5 18.5 10l-5.8 1.9-2 5.9z"/><path d="m13 13 5 5"/>'), hint: 'Element antippen und ziehen. Mit zwei Fingern zoomen und verschieben. Doppeltippen: beschriften.' },
    { id: 'own', label: 'Unser Team', svg: T('<circle cx="12" cy="12" r="8" fill="' + OWN + '" stroke="#fff" stroke-width="1.5"/>'), hint: 'Aufs Feld tippen: eigener Spieler (Kreis). Mehrmals tippen für mehrere Spieler.' },
    { id: 'opp', label: 'Gegner', svg: T('<rect x="4.5" y="4.5" width="15" height="15" rx="3.5" fill="' + OPP + '" stroke="#fff" stroke-width="1.5"/>'), hint: 'Aufs Feld tippen: Gegenspieler (Quadrat).' },
    { id: 'goalie', label: 'Goalie', svg: T('<circle cx="12" cy="12" r="8" fill="' + OWN + '" stroke="#ffd23f" stroke-width="2.5"/>'), hint: 'Aufs Feld tippen: eigener Goalie. Für den gegnerischen Goalie danach „Team wechseln“.' },
    { id: 'ball', label: 'Ball', svg: T('<circle cx="12" cy="12" r="5" fill="#ff9f1c" stroke="#3b2300" stroke-width="1.2"/>'), hint: 'Aufs Feld tippen: Ball.' },
    { id: 'cone', label: 'Hütchen', svg: T('<path d="M12 4 19 18H5z" fill="#ff7a1a" stroke="#ff7a1a"/>'), hint: 'Aufs Feld tippen: Hütchen.' },
    { id: 'run', label: 'Laufweg', svg: T('<path d="M5 19 17 7"/><path d="M10 6.5h7.5V14"/>'), hint: 'Von Start bis Ziel ziehen. Startet der Pfeil bei einem Spieler, rastet er dort ein.' },
    { id: 'pass', label: 'Pass', svg: T('<path d="M5 19 17 7" stroke-dasharray="2.6 2.6"/><path d="M10 6.5h7.5V14"/>'), hint: 'Pass: vom Passgeber zum Empfänger ziehen (gestrichelt).' },
    { id: 'dodge', label: 'Dodge', svg: T('<path d="M4.5 19.5c1.5-2.5 3.5 0 5-2.5s-.5-3.5 1.5-5 3 .5 4.5-1.5"/><path d="M12.5 6.5h5.5V12"/>'), hint: 'Dodge / Ballführung: Laufweg mit Ball (Wellenlinie).' },
    { id: 'pick', label: 'Block', svg: T('<path d="M5 19 15 9"/><path d="m11.5 5.5 7 7"/>'), hint: 'Block (Pick): Laufweg mit Querstrich, dort wird der Block gestellt.' },
    { id: 'pen', label: 'Stift', svg: T('<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/>'), hint: 'Frei zeichnen. Farbe unten rechts wählen.' },
    { id: 'text', label: 'Text', svg: T('<path d="M5 7V5h14v2M12 5v14M9 19h6"/>'), hint: 'Aufs Feld tippen und Text eingeben.' },
    { id: 'zone', label: 'Zone', svg: T('<circle cx="12" cy="12" r="8" stroke-dasharray="3 2.6"/>'), hint: 'Aufs Feld tippen: Zone markieren. Grösse mit dem Punkt am Rand ändern.' }
  ];
  const PLACE = { own: 1, opp: 1, goalie: 1, ball: 1, cone: 1, text: 1, zone: 1 };
  const ARROWS = { run: 1, pass: 1, dodge: 1, pick: 1 };
  const LABEL_CHIPS = {
    own: ['A1', 'A2', 'A3', 'M1', 'M2', 'M3', 'D1', 'D2', 'D3', 'LSM', 'FO', 'G'],
    opp: ['X1', 'X2', 'X3', 'X4', 'X5', 'X6', 'A', 'M', 'D', 'G'],
    ownWomen: ['A1', 'A2', 'A3', 'M1', 'M2', 'M3', 'D1', 'D2', 'D3', 'C', 'W1', 'W2', 'G']   // C = Center am Draw, W = Wing am Kreis
  };

  function mountEditor(el, board, ui, opts) {
    opts = opts || {};
    const I = ui.icon;
    let b = normalize(board);
    let tool = 'select';
    let color = '';
    let sel = null;
    let op = null;
    let lastTap = { id: null, t: 0 };
    let hintTimer = 0;
    const undo = [];
    const redo = [];
    const pts = new Map();
    const offs = [];

    el.innerHTML = '<div class="wb' + (opts.inSheet ? ' in-sheet' : '') + '">' +
      '<header class="wb-head">' +
      (opts.doneLabel ? '' : '<button class="icon-btn" type="button" data-wb="back" aria-label="Zurück">' + I('back') + '</button>') +
      '<button class="wb-layerbtn" type="button" data-wb="layers" aria-label="Ebenen verwalten"><small>' + esc(opts.title || 'Whiteboard') + '</small><b></b></button>' +
      '<button class="icon-btn" type="button" data-wb="undo" aria-label="Rückgängig" title="Rückgängig">' + I('undo') + '</button>' +
      '<button class="icon-btn" type="button" data-wb="redo" aria-label="Wiederholen" title="Wiederholen">' + I('redo') + '</button>' +
      '<button class="icon-btn" type="button" data-wb="layers" aria-label="Ebenen" title="Ebenen">' + I('layers') + '</button>' +
      '<button class="icon-btn" type="button" data-wb="more" aria-label="Weitere Aktionen" title="Weitere Aktionen">' + I('more') + '</button>' +
      (opts.doneLabel ? '<button class="btn btn-sm btn-primary wb-done" type="button" data-wb="back">' + esc(opts.doneLabel) + '</button>' : '') +
      '</header>' +
      '<div class="wb-stage"><svg class="wb-svg" xmlns="http://www.w3.org/2000/svg" font-family="system-ui, -apple-system, Segoe UI, Roboto, sans-serif" role="application" aria-label="Whiteboard">' +
      '<g class="wb-g-field"></g><g class="wb-g-items"></g><g class="wb-g-sel"></g><g class="wb-g-prev"></g></svg>' +
      '<button class="wb-float wb-zoomreset" type="button" data-wb="zoomreset" hidden>' + I('refresh') + 'Zoom zurück</button>' +
      '<div class="wb-hint" aria-live="polite"></div><div class="wb-ctx" hidden></div></div>' +
      '<div class="wb-tools" role="toolbar" aria-label="Werkzeuge">' +
      TOOLS.map((t) => '<button class="wb-tool" type="button" data-tool="' + t.id + '" aria-pressed="false" title="' + esc(t.label) + '">' + t.svg + '<span>' + esc(t.label) + '</span></button>').join('') +
      '<button class="wb-tool wb-colorbtn" type="button" data-wb="color" title="Farbe"><i class="wb-swatch"></i><span>Farbe</span></button>' +
      '</div></div>';

    const root = el.firstElementChild;
    const svg = root.querySelector('svg.wb-svg');
    const gField = svg.querySelector('.wb-g-field');
    const gItems = svg.querySelector('.wb-g-items');
    const gSel = svg.querySelector('.wb-g-sel');
    const gPrev = svg.querySelector('.wb-g-prev');
    const ctx = root.querySelector('.wb-ctx');
    const hintEl = root.querySelector('.wb-hint');
    const zoomBtn = root.querySelector('[data-wb="zoomreset"]');
    const stage = createStage(svg, root.querySelector('.wb-stage'), () => VIEWS[b.view], {
      fill: true,
      wheel: true,
      onZoom: (z) => { zoomBtn.hidden = !z; }
    });

    /* --- Daten --- */
    const layer = () => b.layers[b.active];
    function find(id) {
      for (let li = 0; li < b.layers.length; li++) {
        const L = b.layers[li];
        for (let ii = 0; ii < L.items.length; ii++) if (L.items[ii].id === id) return { li, ii, it: L.items[ii] };
      }
      return null;
    }
    function snap() {
      undo.push(JSON.stringify(b));
      if (undo.length > 80) undo.shift();
      redo.length = 0;
    }
    function changed() {
      if (opts.onChange) opts.onChange(b);
      updateChrome();
    }
    function nextLabel(team) {
      const used = new Set();
      b.layers.forEach((l) => l.items.forEach((it) => { if (it.type === 'player' && it.team === team) used.add(it.label); }));
      for (let i = 1; i < 99; i++) if (!used.has(String(i))) return String(i);
      return '';
    }
    function nearestPoint(p, maxD) {
      let best = null;
      let bd = maxD;
      b.layers.forEach((l) => {
        if (!l.visible) return;
        l.items.forEach((it) => {
          if (it.type !== 'player' && it.type !== 'ball') return;
          const d = Math.hypot(it.x - p.x, it.y - p.y);
          if (d < bd) { bd = d; best = it; }
        });
      });
      return best ? { x: best.x, y: best.y } : p;
    }
    const inField = (p) => ({ x: clamp(p.x, -2, 62), y: clamp(p.y, -6, 116) });

    /* --- Zeichnen --- */
    function drawField() { gField.innerHTML = fieldSvg(b, b.view, false); }
    function drawItems() {
      gItems.innerHTML = layersSvg(b, { hit: true });
      drawSel();
    }
    function handle(x, y, name) {
      return '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="1.25" fill="#fff" stroke="' + OWN + '" stroke-width=".4"/>' +
        '<circle data-handle="' + name + '" cx="' + f(x) + '" cy="' + f(y) + '" r="2.9" fill="transparent"/>';
    }
    function ring(x, y, r) {
      return '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + r + '" fill="none" stroke="#0b1a12" stroke-opacity=".5" stroke-width=".7"/>' +
        '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + r + '" fill="none" stroke="#fff" stroke-width=".35" stroke-dasharray=".9 .6"/>';
    }
    function box(x, y, w, h) {
      return '<rect x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(h) + '" rx=".6" fill="none" stroke="#fff" stroke-width=".3" stroke-dasharray=".9 .6"/>';
    }
    function drawSel() {
      const s = sel && find(sel);
      if (!s || !b.layers[s.li].visible) { gSel.innerHTML = ''; return; }
      const it = s.it;
      let h = '';
      if (it.type === 'player') h = ring(it.x, it.y, 3.3);
      else if (it.type === 'ball' || it.type === 'cone') h = ring(it.x, it.y, 2.2);
      else if (it.type === 'arrow') { const m = arrowMid(it); h = handle(it.x1, it.y1, 'a') + handle(m.x, m.y, 'c') + handle(it.x2, it.y2, 'b'); }
      else if (it.type === 'zone') h = ring(it.x, it.y, it.r + 0.6) + handle(it.x + it.r, it.y, 'r');
      else if (it.type === 'text') { const bx = textBox(it); h = box(bx.x - 0.5, bx.y - 0.3, bx.w + 1, bx.h + 0.6); }
      else if (it.type === 'pen') {
        let x0 = 999; let y0 = 999; let x1 = -999; let y1 = -999;
        for (let i = 0; i < it.pts.length; i += 2) { x0 = Math.min(x0, it.pts[i]); x1 = Math.max(x1, it.pts[i]); y0 = Math.min(y0, it.pts[i + 1]); y1 = Math.max(y1, it.pts[i + 1]); }
        h = box(x0 - 1, y0 - 1, x1 - x0 + 2, y1 - y0 + 2);
      }
      gSel.innerHTML = h;
    }
    function drawPreview() {
      if (!op) { gPrev.innerHTML = ''; return; }
      if (op.type === 'arrow') {
        gPrev.innerHTML = arrowSvg({ kind: tool, x1: op.x1, y1: op.y1, x2: op.x2, y2: op.y2, color: color || undefined }, false);
      } else if (op.type === 'pen' && op.pts.length >= 4) {
        gPrev.innerHTML = '<path d="' + penD(op.pts) + '" fill="none" stroke="' + COLORS[color || 'white'] + '" stroke-width=".5" stroke-linecap="round" stroke-linejoin="round"/>';
      } else gPrev.innerHTML = '';
    }
    function updateChrome() {
      const L = layer();
      root.querySelector('.wb-layerbtn b').textContent = 'Ebene ' + (b.active + 1) + ': ' + L.name + (L.visible ? '' : ' (ausgeblendet)');
      root.querySelector('[data-wb="undo"]').disabled = !undo.length;
      root.querySelector('[data-wb="redo"]').disabled = !redo.length;
      root.querySelectorAll('[data-tool]').forEach((t) => {
        const on = t.getAttribute('data-tool') === tool;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-pressed', String(on));
      });
      const sw = root.querySelector('.wb-swatch');
      sw.style.background = color ? COLORS[color] : 'conic-gradient(#fff 0 25%, #ffd23f 0 50%, #ff5247 0 75%, #62b4ff 0)';
      renderCtx();
    }
    function render() {
      drawField();
      drawItems();
      drawPreview();
      updateChrome();
    }
    function showHint(text) {
      clearTimeout(hintTimer);
      hintEl.textContent = text;
      hintEl.classList.add('is-on');
      hintTimer = setTimeout(() => hintEl.classList.remove('is-on'), 3200);
    }

    /* --- Kontextleiste für das ausgewählte Element --- */
    const cbtn = (k, ic, label, danger) => '<button class="wb-cbtn' + (danger ? ' is-danger' : '') + '" type="button" data-c="' + k + '">' + I(ic) + '<span>' + esc(label) + '</span></button>';
    function renderCtx() {
      const s = sel && find(sel);
      if (!s) { ctx.hidden = true; ctx.innerHTML = ''; return; }
      const it = s.it;
      let h = '';
      if (it.type === 'player') h += cbtn('label', 'edit', 'Beschriften') + cbtn('team', 'refresh', it.team === 'own' ? 'Zu Gegner' : 'Zu unserem Team');
      if (it.type === 'text') h += cbtn('label', 'edit', 'Text ändern');
      if (it.type === 'arrow') h += cbtn('kind', 'refresh', KINDS[it.kind]) + (it.cx != null ? cbtn('straight', 'minus', 'Gerade') : '');
      if (it.type === 'arrow' || it.type === 'pen' || it.type === 'text' || it.type === 'zone') h += cbtn('color', 'eye', 'Farbe');
      if (b.layers.length > 1) h += cbtn('layer', 'layers', 'Ebene …');
      h += cbtn('dup', 'copy', 'Kopieren') + cbtn('del', 'trash', 'Löschen', true);
      ctx.innerHTML = h;
      ctx.hidden = false;
    }
    function removeSel() {
      const s = sel && find(sel);
      if (!s) return;
      snap();
      b.layers[s.li].items.splice(s.ii, 1);
      sel = null;
      drawItems();
      changed();
    }
    function translate(it, dx, dy) {
      if (it.type === 'arrow') {
        it.x1 += dx; it.y1 += dy; it.x2 += dx; it.y2 += dy;
        if (it.cx != null) { it.cx += dx; it.cy += dy; }
      } else if (it.type === 'pen') {
        for (let i = 0; i < it.pts.length; i += 2) { it.pts[i] += dx; it.pts[i + 1] += dy; }
      } else {
        const p = inField({ x: it.x + dx, y: it.y + dy });
        it.x = p.x; it.y = p.y;
      }
    }
    function roundItem(it) {
      ['x', 'y', 'x1', 'y1', 'x2', 'y2', 'cx', 'cy', 'r'].forEach((k) => { if (typeof it[k] === 'number') it[k] = Math.round(it[k] * 10) / 10; });
      if (it.pts) it.pts = it.pts.map((v) => Math.round(v * 10) / 10);
    }

    /* --- Sheets (Eingabe, Farbe, Ebenen, Menü) --- */
    function prompt(title, label, value, chips, max) {
      return new Promise((resolve) => {
        let done = false;
        ui.openSheet({
          title,
          body: (chips ? '<div class="chips wrap wb-chips">' + chips.map((c) => '<button class="chip chip-sm" type="button" data-chip="' + esc(c) + '">' + esc(c) + '</button>').join('') + '</div>' : '') +
            '<label class="field"><span>' + esc(label) + '</span><input class="wb-input" maxlength="' + (max || 60) + '" autocomplete="off" enterkeyhint="done" value="' + esc(value || '') + '"></label>',
          foot: '<button class="btn" type="button" data-sheet-close>Abbrechen</button><button class="btn btn-primary" type="button" data-ok>Übernehmen</button>',
          onMount(sh) {
            const inp = sh.querySelector('.wb-input');
            const finish = (v) => { done = true; ui.closeSheet(() => resolve(v)); };
            sh.querySelector('[data-ok]').addEventListener('click', () => finish(inp.value.trim()));
            inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); finish(inp.value.trim()); } });
            sh.querySelectorAll('[data-chip]').forEach((c) => c.addEventListener('click', () => finish(c.getAttribute('data-chip'))));
            setTimeout(() => { try { inp.focus(); inp.select(); } catch (e) { /* egal */ } }, 60);
          },
          onClose() { if (!done) resolve(null); }
        });
      });
    }
    function pickColor(cur, withAuto) {
      return new Promise((resolve) => {
        let done = false;
        const opt = (k, label, bg) => '<button class="wb-colopt' + (cur === k ? ' is-active' : '') + '" type="button" data-col="' + k + '"><i style="background:' + bg + '"></i>' + esc(label) + '</button>';
        ui.openSheet({
          title: 'Farbe wählen',
          body: '<div class="wb-colors">' + (withAuto ? opt('', 'Automatisch', 'conic-gradient(#fff 0 25%, #ffd23f 0 50%, #ff5247 0 75%, #62b4ff 0)') : '') +
            Object.keys(COLORS).map((k) => opt(k, COLOR_LABELS[k], COLORS[k])).join('') + '</div>' +
            (withAuto ? '<p class="small muted">Automatisch: Laufwege weiss, Pässe gelb.</p>' : ''),
          onMount(sh) {
            sh.querySelectorAll('[data-col]').forEach((c) => c.addEventListener('click', () => { done = true; ui.closeSheet(() => resolve(c.getAttribute('data-col'))); }));
          },
          onClose() { if (!done) resolve(null); }
        });
      });
    }
    function menu(title, items) {
      ui.openSheet({
        title,
        body: '<div class="menu-list">' + items.map((m, i) => '<button class="menu-item' + (m.danger ? ' is-danger' : '') + '" type="button" data-m="' + i + '">' + I(m.icon || 'check') +
          '<span>' + esc(m.label) + (m.small ? '<small>' + esc(m.small) + '</small>' : '') + '</span></button>').join('') + '</div>',
        onMount(sh) {
          sh.querySelectorAll('[data-m]').forEach((x) => x.addEventListener('click', () => {
            const m = items[+x.getAttribute('data-m')];
            ui.closeSheet(() => m.run());
          }));
        }
      });
    }

    async function editLabel(it) {
      if (it.type === 'player') {
        const women = isWomen(b);
        const v = await prompt(women ? 'Spielerin beschriften' : 'Spieler beschriften', 'Beschriftung (max. 4 Zeichen)', it.label,
          LABEL_CHIPS[women && it.team === 'own' ? 'ownWomen' : it.team], 4);
        if (v == null) return;
        snap(); it.label = v.slice(0, 4);
      } else if (it.type === 'text') {
        const v = await prompt('Text ändern', 'Text', it.text, null, 60);
        if (v == null) return;
        snap();
        if (!v) { const s = find(it.id); if (s) b.layers[s.li].items.splice(s.ii, 1); sel = null; }
        else it.text = v;
      } else return;
      drawItems();
      changed();
    }

    function layersPanel() {
      let sheetEl = null;
      const body = () => {
        const n = b.layers.length;
        return '<p class="small muted">Ebenen sind die Schritte eines Spielzugs: Beim Zeigen erscheinen sie nacheinander. Neue Elemente landen in der aktiven Ebene.</p>' +
          '<div class="wbl-list">' + b.layers.map((l, i) => '<div class="wbl-row' + (i === b.active ? ' is-active' : '') + (l.visible ? '' : ' is-hidden') + '">' +
            '<button class="icon-btn" type="button" data-l="vis" data-i="' + i + '" aria-label="' + (l.visible ? 'Ausblenden' : 'Einblenden') + '" aria-pressed="' + l.visible + '">' + I(l.visible ? 'eye' : 'eyeOff') + '</button>' +
            '<button class="wbl-name" type="button" data-l="act" data-i="' + i + '"><b>' + (i + 1) + '. ' + esc(l.name) + (i === b.active ? ' <em>aktiv</em>' : '') + '</b><small>' +
            (l.items.length === 1 ? '1 Element' : l.items.length + ' Elemente') + (l.note ? ' · ' + esc(l.note) : '') + '</small></button>' +
            '<button class="icon-btn" type="button" data-l="up" data-i="' + i + '" aria-label="Früher"' + (i === 0 ? ' disabled' : '') + '>' + I('up') + '</button>' +
            '<button class="icon-btn" type="button" data-l="down" data-i="' + i + '" aria-label="Später"' + (i === n - 1 ? ' disabled' : '') + '>' + I('down') + '</button>' +
            '<button class="icon-btn" type="button" data-l="edit" data-i="' + i + '" aria-label="Umbenennen und Erklärung">' + I('edit') + '</button>' +
            '<button class="icon-btn" type="button" data-l="del" data-i="' + i + '" aria-label="Ebene löschen"' + (n < 2 ? ' disabled' : '') + '>' + I('trash') + '</button></div>').join('') + '</div>' +
          (n < MAX_LAYERS ? '<button class="btn btn-block" type="button" data-l="add">' + I('plus') + 'Neue Ebene (nächster Schritt)</button>' : '') +
          '<h3 class="wbl-h">Spielfeld</h3><div class="segmented">' + Object.keys(VIEWS).map((k) => '<button type="button" data-l="view" data-v="' + k + '" class="' + (b.view === k ? 'is-active' : '') + '" aria-pressed="' + (b.view === k) + '">' + VIEWS[k].short + '</button>').join('') + '</div>' +
          '<label class="switch"><span class="switch-text"><b>Tore beschriften</b><small>„Gegnertor“ oben, „Unser Tor“ unten und Pfeile in Angriffsrichtung</small></span><input type="checkbox" data-l="orient"' + (b.orient ? ' checked' : '') + '></label>';
      };
      const refreshPanel = () => { if (sheetEl) sheetEl.querySelector('.sheet-body').innerHTML = body(); };
      ui.openSheet({
        title: 'Ebenen & Spielfeld',
        tall: true,
        body: body(),
        onMount(sh) {
          sheetEl = sh;
          sh.addEventListener('change', (e) => {
            if (e.target.matches('[data-l="orient"]')) { snap(); b.orient = e.target.checked; drawField(); changed(); }
          });
          sh.addEventListener('click', async (e) => {
            const x = e.target.closest('[data-l]');
            if (!x || x.disabled || x.matches('input')) return;
            const k = x.getAttribute('data-l');
            const i = +x.getAttribute('data-i');
            const L = b.layers[i];
            if (k === 'act') { b.active = i; if (!L.visible) L.visible = true; drawItems(); changed(); ui.closeSheet(); return; }
            if (k === 'vis') { L.visible = !L.visible; if (!L.visible && sel && find(sel) && find(sel).li === i) sel = null; drawItems(); changed(); refreshPanel(); return; }
            if (k === 'up' || k === 'down') {
              const j = k === 'up' ? i - 1 : i + 1;
              if (j < 0 || j >= b.layers.length) return;
              snap();
              const act = b.layers[b.active];
              b.layers.splice(j, 0, b.layers.splice(i, 1)[0]);
              b.active = b.layers.indexOf(act);
              drawItems(); changed(); refreshPanel();
              return;
            }
            if (k === 'add') {
              snap();
              b.layers.push(newLayer('Schritt ' + (b.layers.length + 1)));
              b.active = b.layers.length - 1;
              drawItems(); changed(); refreshPanel();
              return;
            }
            if (k === 'view') { snap(); b.view = x.getAttribute('data-v'); stage.setBase(); drawField(); changed(); refreshPanel(); return; }
            if (k === 'edit') {
              await editLayer(i);
              refreshPanel();
              return;
            }
            if (k === 'del') {
              if (b.layers.length < 2) return;
              if (L.items.length && !(await ui.confirm({ title: 'Ebene löschen?', text: '„' + L.name + '“ mit ' + L.items.length + ' Element(en) wird gelöscht.', ok: 'Löschen', danger: true }))) return;
              snap();
              b.layers.splice(i, 1);
              b.active = clamp(b.active >= i ? b.active - 1 : b.active, 0, b.layers.length - 1);
              sel = null;
              drawItems(); changed(); refreshPanel();
            }
          });
        },
        onClose() { sheetEl = null; }
      });
    }
    function editLayer(i) {
      const L = b.layers[i];
      return new Promise((resolve) => {
        ui.openSheet({
          title: 'Ebene ' + (i + 1),
          body: '<label class="field"><span>Name (Schritt)</span><input class="wbl-n" maxlength="40" value="' + esc(L.name) + '"></label>' +
            '<label class="field"><span>Erklärung zu diesem Schritt</span><textarea class="wbl-t" rows="4" maxlength="800" placeholder="Was passiert hier? Worauf achten die Spieler?">' + esc(L.note) + '</textarea></label>',
          foot: '<button class="btn" type="button" data-sheet-close>Abbrechen</button><button class="btn btn-primary" type="button" data-ok>Speichern</button>',
          onMount(sh) {
            sh.querySelector('[data-ok]').addEventListener('click', () => {
              snap();
              L.name = txt(sh.querySelector('.wbl-n').value, 40) || L.name;
              L.note = txt(sh.querySelector('.wbl-t').value, 800);
              changed();
              ui.closeSheet();
            });
          },
          onClose() { resolve(); }
        });
      });
    }

    function present() {
      let v = null;
      ui.openSheet({
        title: 'Präsentieren',
        full: true,
        body: '<div class="wbv-host"></div>',
        onMount(sh) { v = mountViewer(sh.querySelector('.wbv-host'), b, ui, { full: true }); },
        onClose() { if (v) v.destroy(); }
      });
    }
    function moreMenu() {
      const items = (opts.menu || []).map((m) => Object.assign({}, m, { run: () => m.run(api) }));
      items.push({ icon: 'play', label: 'Präsentieren', small: 'Ebenen Schritt für Schritt zeigen, mit Zoom', run: present });
      items.push({ icon: 'layers', label: 'Ebenen & Spielfeld', small: 'Schritte, Ansicht, Tore beschriften', run: layersPanel });
      items.push({ icon: 'trash', label: 'Aktive Ebene leeren', small: 'Ebene ' + (b.active + 1) + ': ' + layer().name, danger: true, run: () => {
        if (!layer().items.length) return;
        snap(); layer().items = []; sel = null; drawItems(); changed();
        ui.toast('Ebene geleert – mit ↶ rückgängig machen');
      } });
      items.push({ icon: 'trash', label: 'Alles löschen', small: 'Alle Elemente auf allen Ebenen', danger: true, run: () => {
        if (!count(b)) return;
        snap(); b.layers.forEach((l) => { l.items = []; }); sel = null; drawItems(); changed();
        ui.toast('Whiteboard geleert – mit ↶ rückgängig machen');
      } });
      menu('Whiteboard', items);
    }

    /* --- Klicks auf Kopfzeile, Werkzeuge, Kontextleiste --- */
    root.addEventListener('click', async (e) => {
      const t = e.target.closest('[data-tool]');
      if (t) {
        tool = t.getAttribute('data-tool');
        if (tool !== 'select') sel = null;
        drawSel();
        updateChrome();
        const def = TOOLS.find((x) => x.id === tool);
        showHint(def.hint);
        return;
      }
      const a = e.target.closest('[data-wb]');
      if (a && !a.disabled) {
        const k = a.getAttribute('data-wb');
        if (k === 'back') { if (opts.onBack) opts.onBack(b); }
        else if (k === 'undo') api.undo();
        else if (k === 'redo') api.redo();
        else if (k === 'layers') layersPanel();
        else if (k === 'more') moreMenu();
        else if (k === 'zoomreset') stage.reset();
        else if (k === 'color') {
          const c = await pickColor(color, true);
          if (c != null) { color = c; updateChrome(); }
        }
        return;
      }
      const c = e.target.closest('[data-c]');
      if (!c) return;
      const s = sel && find(sel);
      if (!s) return;
      const it = s.it;
      const k = c.getAttribute('data-c');
      if (k === 'del') removeSel();
      else if (k === 'label') editLabel(it);
      else if (k === 'team') { snap(); it.team = it.team === 'own' ? 'opp' : 'own'; drawItems(); changed(); }
      else if (k === 'kind') {
        const keys = Object.keys(KINDS);
        snap(); it.kind = keys[(keys.indexOf(it.kind) + 1) % keys.length]; drawItems(); changed();
      } else if (k === 'straight') { snap(); delete it.cx; delete it.cy; drawItems(); changed(); }
      else if (k === 'color') {
        const col = await pickColor(it.color || '', it.type === 'arrow');
        if (col == null) return;
        snap();
        if (col) it.color = col; else delete it.color;
        drawItems(); changed();
      } else if (k === 'dup') {
        snap();
        const copy = normItem(Object.assign(JSON.parse(JSON.stringify(it)), { id: '' }));
        translate(copy, 2.5, 2.5);
        b.layers[s.li].items.push(copy);
        sel = copy.id;
        drawItems(); changed();
      } else if (k === 'layer') {
        menu('In Ebene verschieben', b.layers.map((l, i) => ({
          icon: i === s.li ? 'check' : 'layers',
          label: (i + 1) + '. ' + l.name,
          run: () => {
            const cur = find(it.id);
            if (!cur || cur.li === i) return;
            snap();
            b.layers[cur.li].items.splice(cur.ii, 1);
            b.layers[i].items.push(it);
            b.layers[i].visible = true;
            b.active = i;
            drawItems(); changed();
          }
        })));
      }
    });

    /* --- Zeigen und Zeichnen auf dem Feld (Maus, Finger, Stift) --- */
    function down(e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      try { svg.setPointerCapture(e.pointerId); } catch (x) { /* egal */ }
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2) {
        // Zwei Finger: laufende Aktion abbrechen, zoomen/verschieben
        if (op && op.type === 'move' && op.moved) { const prev = undo.pop(); if (prev) { b = normalize(JSON.parse(prev)); sel = null; drawItems(); } }
        op = { type: 'pinch' };
        drawPreview();
        const v = Array.from(pts.values());
        stage.pinchStart(v[0], v[1]);
        return;
      }
      if (pts.size > 2) return;
      const p = stage.toBoard(e.clientX, e.clientY);
      const start = { cx: e.clientX, cy: e.clientY, p };
      const hEl = e.target.closest && e.target.closest('[data-handle]');
      const iEl = e.target.closest && e.target.closest('[data-id]');
      if (tool === 'select') {
        if (hEl && sel && find(sel)) { op = { type: 'handle', name: hEl.getAttribute('data-handle'), start, moved: false }; return; }
        if (iEl) {
          const id = iEl.getAttribute('data-id');
          const s = find(id);
          if (s) {
            const again = lastTap.id === id && Date.now() - lastTap.t < 380;
            sel = id;
            if (b.active !== s.li) b.active = s.li;
            op = { type: 'move', id, last: p, start, moved: false, again };
            drawSel();
            updateChrome();
            return;
          }
        }
        if (sel) { sel = null; drawSel(); updateChrome(); }
        op = { type: 'pan', start };
        stage.panStart(e.clientX, e.clientY);
        return;
      }
      if (PLACE[tool]) { op = { type: 'place', start }; return; }
      if (ARROWS[tool]) {
        const s0 = nearestPoint(p, 3.2);
        op = { type: 'arrow', start, x1: s0.x, y1: s0.y, x2: p.x, y2: p.y };
        return;
      }
      if (tool === 'pen') op = { type: 'pen', start, pts: [f(p.x), f(p.y)] };
    }
    function move(e) {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (!op) return;
      if (op.type === 'pinch') {
        const v = Array.from(pts.values());
        if (v.length >= 2) stage.pinchMove(v[0], v[1]);
        return;
      }
      const p = stage.toBoard(e.clientX, e.clientY);
      const dist = Math.hypot(e.clientX - op.start.cx, e.clientY - op.start.cy);
      if (op.type === 'move') {
        if (!op.moved && dist < 5) return;
        const s = find(op.id);
        if (!s) return;
        if (!op.moved) { snap(); op.moved = true; }
        translate(s.it, p.x - op.last.x, p.y - op.last.y);
        op.last = p;
        drawItems();
      } else if (op.type === 'handle') {
        const s = sel && find(sel);
        if (!s) return;
        if (!op.moved && dist < 3) return;
        if (!op.moved) { snap(); op.moved = true; }
        const it = s.it;
        const q = inField(p);
        if (op.name === 'a') { it.x1 = q.x; it.y1 = q.y; }
        else if (op.name === 'b') { it.x2 = q.x; it.y2 = q.y; }
        else if (op.name === 'c') {
          const cx = 2 * q.x - (it.x1 + it.x2) / 2;
          const cy = 2 * q.y - (it.y1 + it.y2) / 2;
          const mx = (it.x1 + it.x2) / 2;
          const my = (it.y1 + it.y2) / 2;
          if (Math.hypot(q.x - mx, q.y - my) < 0.7) { delete it.cx; delete it.cy; } else { it.cx = cx; it.cy = cy; }
        } else if (op.name === 'r') it.r = clamp(Math.hypot(q.x - it.x, q.y - it.y), 1, 30);
        drawItems();
      } else if (op.type === 'pan') {
        if (stage.zoomed()) stage.panMove(e.clientX, e.clientY);
      } else if (op.type === 'arrow') {
        const q = inField(p);
        op.x2 = q.x; op.y2 = q.y;
        drawPreview();
      } else if (op.type === 'pen') {
        const n = op.pts.length;
        if (Math.hypot(p.x - op.pts[n - 2], p.y - op.pts[n - 1]) >= 0.45 && n < 4000) {
          op.pts.push(f(p.x), f(p.y));
          drawPreview();
        }
      }
    }
    async function up(e) {
      if (!pts.has(e.pointerId)) return;
      pts.delete(e.pointerId);
      if (!op) return;
      if (op.type === 'pinch') {
        stage.endGesture();
        if (!pts.size) op = null;
        return;
      }
      const cur = op;
      op = null;
      gPrev.innerHTML = '';
      const p = stage.toBoard(e.clientX, e.clientY);
      const dist = Math.hypot(e.clientX - cur.start.cx, e.clientY - cur.start.cy);
      stage.endGesture();
      if (cur.type === 'move' || cur.type === 'handle') {
        if (cur.moved) {
          const s = sel && find(sel);
          if (s) roundItem(s.it);
          drawItems();
          changed();
        } else if (cur.type === 'move') {
          if (cur.again) { lastTap = { id: null, t: 0 }; const s = find(cur.id); if (s) editLabel(s.it); }
          else lastTap = { id: cur.id, t: Date.now() };
        }
        return;
      }
      if (cur.type === 'place') {
        if (dist > 12) return;
        await place(inField(p));
        return;
      }
      if (cur.type === 'arrow') {
        if (Math.hypot(cur.x2 - cur.x1, cur.y2 - cur.y1) < 1.6) { showHint('Zum Zeichnen eines Pfeils ziehen – vom Start bis zum Ziel.'); return; }
        add({ type: 'arrow', kind: tool, x1: cur.x1, y1: cur.y1, x2: cur.x2, y2: cur.y2, color: color || undefined });
        return;
      }
      if (cur.type === 'pen') {
        if (cur.pts.length >= 4) add({ type: 'pen', pts: cur.pts, color: color || undefined });
      }
    }
    function cancel(e) {
      pts.delete(e.pointerId);
      if (op && (op.type === 'arrow' || op.type === 'pen' || op.type === 'place')) { op = null; gPrev.innerHTML = ''; }
      if (!pts.size) { op = null; stage.endGesture(); }
    }
    function add(raw) {
      const it = normItem(raw);
      if (!it) return null;
      const L = layer();
      if (L.items.length >= MAX_ITEMS) { ui.toast('Diese Ebene ist voll – bitte eine neue Ebene anlegen.'); return null; }
      snap();
      if (!L.visible) L.visible = true;
      roundItem(it);
      L.items.push(it);
      drawItems();
      changed();
      return it;
    }
    async function place(p) {
      if (tool === 'own' || tool === 'opp') add({ type: 'player', team: tool, x: p.x, y: p.y, label: nextLabel(tool) });
      else if (tool === 'goalie') add({ type: 'player', team: 'own', x: p.x, y: p.y, label: 'G' });
      else if (tool === 'ball' || tool === 'cone') add({ type: tool, x: p.x, y: p.y });
      else if (tool === 'zone') { const it = add({ type: 'zone', x: p.x, y: p.y, r: 5, color: color || undefined }); if (it) { tool = 'select'; sel = it.id; drawSel(); updateChrome(); } }
      else if (tool === 'text') {
        const v = await prompt('Text einfügen', 'Text', '', null, 60);
        if (v) add({ type: 'text', x: p.x, y: p.y, text: v, color: color || undefined });
      }
    }
    svg.addEventListener('pointerdown', down);
    svg.addEventListener('pointermove', move);
    svg.addEventListener('pointerup', up);
    svg.addEventListener('pointercancel', cancel);
    svg.addEventListener('contextmenu', (e) => e.preventDefault());

    const key = (e) => {
      if (!isTop(root)) return;
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      const mod = e.metaKey || e.ctrlKey;
      if (mod && (e.key === 'z' || e.key === 'Z')) { e.preventDefault(); if (e.shiftKey) api.redo(); else api.undo(); return; }
      if (mod && (e.key === 'y' || e.key === 'Y')) { e.preventDefault(); api.redo(); return; }
      if ((e.key === 'Delete' || e.key === 'Backspace') && sel) { e.preventDefault(); removeSel(); return; }
      if (e.key === 'Escape' && sel && !opts.inSheet) { sel = null; drawSel(); updateChrome(); }
    };
    document.addEventListener('keydown', key);
    offs.push(() => document.removeEventListener('keydown', key));

    const api = {
      getBoard: () => b,
      undo() {
        if (!undo.length) return;
        redo.push(JSON.stringify(b));
        b = normalize(JSON.parse(undo.pop()));
        sel = null;
        stage.setBase();
        render();
        changed();
      },
      redo() {
        if (!redo.length) return;
        undo.push(JSON.stringify(b));
        b = normalize(JSON.parse(redo.pop()));
        sel = null;
        stage.setBase();
        render();
        changed();
      },
      /** Ganzes Board ersetzen (rückgängig machbar). */
      setBoard(nb) {
        snap();
        b = normalize(nb);
        sel = null;
        stage.setBase();
        render();
        changed();
      },
      destroy() {
        clearTimeout(hintTimer);
        stage.destroy();
        offs.forEach((x) => x());
      }
    };
    render();
    if (opts.hint !== false) showHint(count(b) ? 'Tipp: Mit zwei Fingern zoomen. Ebenen (oben) sind die Schritte.' : 'Wähle unten ein Werkzeug und tippe aufs Feld.');
    return api;
  }

  CL.board = { VIEWS, COLORS, KINDS, normalize, empty, clone, count, strip, newLayer, toSvg, mountViewer, mountEditor };
})(window);
