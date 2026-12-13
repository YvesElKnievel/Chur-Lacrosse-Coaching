/*
 * Chur Lacrosse Trainer – App-Logik
 * ---------------------------------
 * Single-Page-App ohne Build-Schritt: läuft direkt auf GitHub Pages und offline.
 * Alle Daten (eigene Drills, Trainings, Favoriten) bleiben lokal auf dem Gerät (localStorage).
 *
 * Aufbau dieser Datei:
 *   1. Hilfsfunktionen, Icons, Konstanten
 *   2. Zustand (Laden/Speichern) und Drill-Index
 *   3. Router, Kopfzeile, Tab-Leiste, Sheets, Hinweise
 *   4. Gemeinsame Bausteine (Karten, Ablauf, Video, Teilen)
 *   5. Ansichten: Start, Drills, Drill-Detail, Drill-Formular, Zufall, Bausteine,
 *      Trainings, Training-Detail, Live-Modus, Playbook (Spielzüge, Whiteboard), Einstellungen
 *
 * Zwei Rubriken: „Training“ (Drills, Zufall, Bausteine, Trainings) und „Playbook“ (Taktik + Whiteboard).
 *   6. Start der App (Farben, Service Worker, Installation)
 */
(function () {
  'use strict';

  const APP_VERSION = '1.0.0';
  const STORE_KEY = 'cl-trainer-v1';
  const GEN = window.CL.generator;
  const BOARD = window.CL.board;

  /* =====================================================================
     1. Hilfsfunktionen
     ===================================================================== */
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ESC_MAP[c]);
  const pad = (n) => String(n).padStart(2, '0');
  let uidSeq = 0;
  const uid = () => Date.now().toString(36) + (uidSeq++ % 1296).toString(36) + Math.random().toString(36).slice(2, 6);
  const clampInt = (v, min, max, def) => {
    const n = Math.round(Number(v));
    return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : def;
  };
  const str = (v, max) => (typeof v === 'string' ? v : v == null ? '' : String(v)).trim().slice(0, max || 2000);
  const lines = (text) => String(text || '').split(/\r?\n/)
    .map((l) => l.replace(/^\s*(?:[-•*–]|\d+[.)])\s+/, '').trim())
    .filter(Boolean);
  const toList = (v, max) => (Array.isArray(v) ? v : typeof v === 'string' ? lines(v) : [])
    .map((x) => str(x, 600)).filter(Boolean).slice(0, max || 40);
  const isId = (s) => typeof s === 'string' && /^[\w-]{1,80}$/.test(s);
  const strArr = (v) => Array.from(new Set((Array.isArray(v) ? v : []).filter(isId)));
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const nl2br = (s) => esc(s).replace(/\n/g, '<br>');
  const debounce = (fn, ms) => {
    let t;
    return function () { const a = arguments; clearTimeout(t); t = setTimeout(() => fn.apply(null, a), ms); };
  };
  const byName = (a, b) => a.name.localeCompare(b.name, 'de');
  const cssEsc = (s) => (window.CSS && CSS.escape ? CSS.escape(s) : String(s).replace(/["\\]/g, '\\$&'));
  const slug = (s) => norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'datei';
  const plural = (n, one, many) => n + ' ' + (n === 1 ? one : many);
  const fmtMin = (m) => m + ' Min.';

  /* Datum & Zeit */
  const WD = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
  const MON = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
  const todayISO = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  const isoToDate = (iso) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
  };
  function fmtDateLong(iso) {
    const d = isoToDate(iso);
    if (!d) return '';
    try { return d.toLocaleDateString('de-CH', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); }
    catch (e) { return WD[d.getDay()] + ', ' + d.getDate() + '. ' + MON[d.getMonth()] + ' ' + d.getFullYear(); }
  }
  const fmtDateShort = (iso) => { const d = isoToDate(iso); return d ? WD[d.getDay()] + ' ' + d.getDate() + '. ' + MON[d.getMonth()] : ''; };
  const parseHM = (s) => { const m = /^(\d{1,2}):(\d{2})$/.exec(s || ''); return m ? +m[1] * 60 + +m[2] : null; };
  const fmtHM = (min) => { const m = ((Math.round(min) % 1440) + 1440) % 1440; return pad(Math.floor(m / 60)) + ':' + pad(m % 60); };
  const fmtClock = (ms, over) => {
    const s = Math.max(0, over ? Math.floor(ms / 1000) : Math.ceil(ms / 1000));
    return Math.floor(s / 60) + ':' + pad(s % 60);
  };
  const defaultTitle = (iso) => {
    const d = isoToDate(iso);
    return d ? 'Training ' + WD[d.getDay()] + ' ' + pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' : 'Training';
  };

  /* Icons (24×24, Linien) */
  const ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/>',
    drills: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
    dice: '<rect x="3" y="3" width="18" height="18" rx="4"/><g fill="currentColor" stroke="none"><circle cx="8.5" cy="8.5" r="1.5"/><circle cx="15.5" cy="8.5" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="8.5" cy="15.5" r="1.5"/><circle cx="15.5" cy="15.5" r="1.5"/></g>',
    blocks: '<rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/><rect x="8" y="3" width="8" height="8" rx="1.5"/>',
    clipboard: '<path d="M9 4H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2"/><rect x="9" y="2.5" width="6" height="3.5" rx="1"/><path d="M9 11h6M9 15h4"/>',
    settings: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    play: '<path d="M7 4.8v14.4a.8.8 0 0 0 1.2.7l11.3-7.2a.8.8 0 0 0 0-1.4L8.2 4.1a.8.8 0 0 0-1.2.7z" fill="currentColor" stroke="none"/>',
    pause: '<rect x="6" y="4.5" width="4" height="15" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="4.5" width="4" height="15" rx="1" fill="currentColor" stroke="none"/>',
    next: '<path d="M5 5.5v13l10-6.5z" fill="currentColor"/><path d="M19 5v14"/>',
    prev: '<path d="M19 5.5v13L9 12z" fill="currentColor"/><path d="M5 5v14"/>',
    back: '<path d="M15 18l-6-6 6-6"/>',
    up: '<path d="m6 15 6-6 6 6"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    edit: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
    share: '<path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>',
    print: '<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1-5.4-2.9-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z"/>',
    video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
    grip: '<g fill="currentColor" stroke="none"><circle cx="9" cy="6" r="1.5"/><circle cx="15" cy="6" r="1.5"/><circle cx="9" cy="12" r="1.5"/><circle cx="15" cy="12" r="1.5"/><circle cx="9" cy="18" r="1.5"/><circle cx="15" cy="18" r="1.5"/></g>',
    more: '<g fill="currentColor" stroke="none"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></g>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    upload: '<path d="M12 16V5M7 10l5-5 5 5M5 20h14"/>',
    bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    shield: '<path d="M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6z"/>',
    goal: '<path d="M3 20V5h18v15"/><path d="M7 20V9h10v11M3 5l4 4M21 5l-4 4M7 14.5h10M12 9v11"/>',
    balance: '<path d="M12 4v16M8 20h8M5 7h14"/><path d="m5 7-3 6a3 3 0 0 0 6 0zM19 7l-3 6a3 3 0 0 0 6 0z"/>',
    water: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>',
    warn: '<path d="M10.3 4 2.6 17.5a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 4a2 2 0 0 0-3.4 0z"/><path d="M12 9.5v4M12 17v.01"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.6-4.5M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.6 4.5M20 20v-4h-4"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
    book: '<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H20v15H5.5A1.5 1.5 0 0 0 4 19.5z"/><path d="M4 19.5A1.5 1.5 0 0 0 5.5 21H20v-3"/>',
    list: '<path d="M10 6h10M10 12h10M10 18h10M4 5l1 1 2-2M4 11l1 1 2-2M4 17l1 1 2-2"/>',
    phone: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M11 18h2"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
    flag: '<path d="M5 21V4M5 4h12l-2.5 4L17 12H5"/>',
    code: '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>',
    eye: '<path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M3 3l18 18M10.6 5.1A9.8 9.8 0 0 1 12 5c6 0 9.5 7 9.5 7a16 16 0 0 1-3 3.8M6.5 6.6A16 16 0 0 0 2.5 12s3.5 7 9.5 7a9.6 9.6 0 0 0 4.6-1.2M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    box: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    note: '<path d="M5 4h14v11l-5 5H5z"/><path d="M14 20v-5h5M8.5 9h7M8.5 12.5h4"/>',
    level: '<path d="M5 20v-4M10 20v-8M15 20V8M20 20V4"/>',
    undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
    redo: '<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>',
    expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    board: '<rect x="3" y="3.5" width="18" height="13" rx="2"/><path d="M8 21l4-4.5 4 4.5"/><path d="M7 12.5l3-3 2.5 2.5 4.5-4.5"/>',
    sound: '<path d="M4 9.5v5h3.5L12 18V6L7.5 9.5z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/>'
  };
  const icon = (name, cls) => '<svg class="ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (ICONS[name] || '') + '</svg>';

  // Vereinslogo (icons/logo.png)
  const logo = (cls) => '<img class="logo' + (cls ? ' ' + cls : '') + '" src="icons/logo.png" alt="" width="64" height="64" decoding="async">';
  const FIELD = '<svg class="hero-field" viewBox="0 0 200 120" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false">' +
    '<rect x="4" y="4" width="192" height="112" rx="6"/><path d="M100 4v112M60 4v112M140 4v112"/>' +
    '<circle cx="100" cy="60" r="12"/><circle cx="28" cy="60" r="10"/><circle cx="172" cy="60" r="10"/></svg>';

  /* =====================================================================
     Konstanten
     ===================================================================== */
  const POSITIONS = {
    attack: { label: 'Attack', icon: 'bolt' },
    defense: { label: 'Defense', icon: 'shield' },
    goalie: { label: 'Goalie', icon: 'goal' },
    alle: { label: 'Team', icon: 'users' }
  };
  const POS_ORDER = ['attack', 'defense', 'goalie', 'alle'];
  const CATEGORIES = {
    warmup: 'Aufwärmen',
    stick: 'Stocktechnik',
    technik: 'Positionstechnik',
    team: 'Spielform & Taktik',
    kondition: 'Kondition',
    cooldown: 'Abschluss'
  };
  const CAT_ORDER = Object.keys(CATEGORIES);
  const LEVELS = { alle: 'Alle Stufen', einsteiger: 'Einsteiger', fortgeschritten: 'Fortgeschrittene' };
  const FOCUS_INFO = {
    balanced: { label: 'Ausgeglichen', icon: 'balance', cls: 'pos-balanced', text: 'Alle Positionen, mit Stationen' },
    attack: { label: 'Attack', icon: 'bolt', cls: 'pos-attack', text: 'Dodges, Abschluss, Feeds' },
    defense: { label: 'Defense', icon: 'shield', cls: 'pos-defense', text: 'Approach, Footwork, Slides' },
    goalie: { label: 'Goalie', icon: 'goal', cls: 'pos-goalie', text: 'Saves, Outlets, Kommunikation' }
  };
  const BLOCK_PRESETS = [
    { title: 'Trinkpause', duration: 3, icon: 'water' },
    { title: 'Teambesprechung', duration: 5, icon: 'users' },
    { title: 'Material aufstellen / Gruppen bilden', duration: 3, icon: 'box' },
    { title: 'Freier Block', duration: 10, icon: 'note' }
  ];
  const BRAND_PRESETS = ['#0f3d68', '#b3122e', '#1f6f43', '#1d1d1f', '#5b2a86', '#c25e00', '#0b6e99'];
  const SETTINGS_ACTION = { href: '#/einstellungen', icon: 'settings', label: 'Einstellungen' };
  const SIDES = {
    attack: { label: 'Attack', icon: 'bolt', cls: 'pos-attack' },
    defense: { label: 'Defense', icon: 'shield', cls: 'pos-defense' }
  };
  const PLAY_TYPES = { grundlagen: 'Grundprinzip', formation: 'Aufstellung', spielzug: 'Spielzug', umschalten: 'Umschalten', ueberzahl: 'Über-/Unterzahl' };

  /* =====================================================================
     2. Zustand: Laden, Prüfen, Speichern
     ===================================================================== */
  function safeUrl(u) {
    const s = str(u, 500);
    if (!s) return '';
    try {
      const x = new URL(s);
      return /^https?:$/.test(x.protocol) ? x.href : '';
    } catch (e) { return ''; }
  }

  function normalizeDrill(raw) {
    const d = raw && typeof raw === 'object' ? raw : {};
    const pos = Array.from(new Set((Array.isArray(d.positions) ? d.positions : [d.positions]).filter((p) => POSITIONS[p])));
    return {
      id: isId(d.id) ? d.id : 'c-' + uid(),
      name: str(d.name, 120) || 'Unbenannter Drill',
      positions: pos.length ? pos : ['alle'],
      category: CATEGORIES[d.category] ? d.category : 'technik',
      duration: clampInt(d.duration, 1, 120, 10),
      level: LEVELS[d.level] ? d.level : 'alle',
      minPlayers: clampInt(d.minPlayers, 1, 60, 1),
      needsGoalie: !!d.needsGoalie,
      equipment: toList(Array.isArray(d.equipment) ? d.equipment : String(d.equipment || '').split(','), 20),
      summary: str(d.summary, 600),
      setup: str(d.setup, 2000),
      steps: toList(d.steps),
      coaching: toList(d.coaching),
      variations: toList(d.variations),
      video: safeUrl(d.video),
      search: str(d.search, 120),
      updatedAt: Number(d.updatedAt) || 0
    };
  }

  function normalizePlay(raw) {
    const p = raw && typeof raw === 'object' ? raw : {};
    return {
      id: isId(p.id) ? p.id : 'p-' + uid(),
      name: str(p.name, 120) || 'Unbenannter Spielzug',
      side: SIDES[p.side] ? p.side : 'attack',
      type: PLAY_TYPES[p.type] ? p.type : 'spielzug',
      level: LEVELS[p.level] ? p.level : 'alle',
      summary: str(p.summary, 1000),
      keys: toList(p.keys),
      mistakes: toList(p.mistakes),
      video: safeUrl(p.video),
      search: str(p.search, 120),
      board: BOARD.normalize(p.board),
      updatedAt: Number(p.updatedAt) || 0
    };
  }

  function normalizeItem(it) {
    if (!it || typeof it !== 'object') return null;
    const type = it.type === 'block' ? 'block' : 'drill';
    const o = {
      uid: isId(it.uid) ? it.uid : 'i' + uid(),
      type,
      duration: clampInt(it.duration, 1, 240, 10),
      parallel: !!it.parallel,
      note: str(it.note, 500)
    };
    if (type === 'drill') {
      o.drillId = isId(it.drillId) ? it.drillId : '';
      if (!o.drillId) return null;
      o.name = str(it.name, 120);
      if (it.lane && POSITIONS[it.lane]) o.lane = it.lane;
    } else {
      o.title = str(it.title, 120) || 'Block';
    }
    return o;
  }
  function normalizeItems(list) {
    const items = (Array.isArray(list) ? list : []).map(normalizeItem).filter(Boolean).slice(0, 80);
    if (items[0]) items[0].parallel = false;
    return items;
  }

  function normalizeTraining(t) {
    if (!t || typeof t !== 'object') return null;
    return {
      id: isId(t.id) ? t.id : 't-' + uid(),
      title: str(t.title, 120) || 'Training',
      date: /^\d{4}-\d{2}-\d{2}$/.test(t.date || '') ? t.date : '',
      time: /^\d{1,2}:\d{2}$/.test(t.time || '') ? t.time : '',
      targetDuration: clampInt(t.targetDuration, 0, 300, 0),
      focus: FOCUS_INFO[t.focus] ? t.focus : '',
      source: t.source === 'zufall' ? 'zufall' : 'baustein',
      notes: str(t.notes, 3000),
      items: normalizeItems(t.items),
      createdAt: Number(t.createdAt) || Date.now(),
      updatedAt: Number(t.updatedAt) || Date.now()
    };
  }
  function normalizeDraft(d) {
    if (!d || typeof d !== 'object') return null;
    const t = normalizeTraining(d);
    t.title = str(d.title, 120);
    t.editingId = isId(d.editingId) ? d.editingId : null;
    return t;
  }
  function normalizeGenResult(r) {
    if (!r || typeof r !== 'object' || !Array.isArray(r.items)) return null;
    return {
      title: str(r.title, 120) || 'Zufallstraining',
      focus: FOCUS_INFO[r.focus] ? r.focus : 'balanced',
      targetDuration: clampInt(r.targetDuration, 0, 300, 0),
      items: normalizeItems(r.items),
      warnings: toList(r.warnings, 10)
    };
  }
  function normalizeLive(l) {
    if (!l || typeof l !== 'object' || !isId(l.trainingId)) return null;
    return {
      trainingId: l.trainingId,
      index: clampInt(l.index, 0, 200, 0),
      running: !!l.running,
      startedAt: Number(l.startedAt) || 0,
      elapsed: Number(l.elapsed) || 0,
      alerted: !!l.alerted,
      done: !!l.done
    };
  }

  function defaultState() {
    return {
      v: 1,
      settings: { teamName: 'Chur Lacrosse', brand: '#0f3d68', theme: 'system', defaultDuration: 90, sound: true, lastStartTime: '' },
      customDrills: [],
      customPlays: [],
      board: null,
      hiddenDrills: [],
      favorites: [],
      trainings: [],
      draft: null,
      genPrefs: { duration: 90, focus: 'balanced', players: 14, goalie: true, level: 'alle', conditioning: true, breaks: true, preferFavorites: true },
      genResult: null,
      live: null,
      flags: {}
    };
  }

  function uniqueById(list) {
    const m = new Map();
    list.forEach((x) => { if (x) m.set(x.id, x); });
    return Array.from(m.values());
  }

  function loadState() {
    const s = defaultState();
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(STORE_KEY) || 'null'); } catch (e) { raw = null; }
    if (!raw || typeof raw !== 'object') return s;
    const st = raw.settings || {};
    s.settings.teamName = str(st.teamName, 40) || s.settings.teamName;
    if (/^#[0-9a-f]{6}$/i.test(st.brand || '')) s.settings.brand = st.brand.toLowerCase();
    if (['system', 'light', 'dark'].indexOf(st.theme) >= 0) s.settings.theme = st.theme;
    s.settings.defaultDuration = clampInt(st.defaultDuration, 20, 240, 90);
    s.settings.sound = st.sound !== false;
    s.settings.lastStartTime = /^\d{1,2}:\d{2}$/.test(st.lastStartTime || '') ? st.lastStartTime : '';
    s.customDrills = uniqueById((Array.isArray(raw.customDrills) ? raw.customDrills : []).map(normalizeDrill));
    s.customPlays = uniqueById((Array.isArray(raw.customPlays) ? raw.customPlays : []).map(normalizePlay));
    s.board = raw.board && typeof raw.board === 'object' ? BOARD.normalize(raw.board) : null;
    s.hiddenDrills = strArr(raw.hiddenDrills);
    s.favorites = strArr(raw.favorites);
    s.trainings = uniqueById((Array.isArray(raw.trainings) ? raw.trainings : []).map(normalizeTraining));
    s.draft = normalizeDraft(raw.draft);
    const gp = raw.genPrefs || {};
    s.genPrefs = {
      duration: clampInt(gp.duration, 20, 240, s.settings.defaultDuration),
      focus: FOCUS_INFO[gp.focus] ? gp.focus : 'balanced',
      players: clampInt(gp.players, 2, 40, 14),
      goalie: gp.goalie !== false,
      level: LEVELS[gp.level] ? gp.level : 'alle',
      conditioning: gp.conditioning !== false,
      breaks: gp.breaks !== false,
      preferFavorites: gp.preferFavorites !== false
    };
    s.genResult = normalizeGenResult(raw.genResult);
    s.live = normalizeLive(raw.live);
    s.flags = raw.flags && typeof raw.flags === 'object' && !Array.isArray(raw.flags) ? raw.flags : {};
    return s;
  }

  let state = loadState();

  function save() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      toast('Speichern nicht möglich – ist der Speicher voll oder der private Modus aktiv?');
      return false;
    }
  }
  const saveSoon = debounce(save, 400);

  /** Bittet den Browser, die Daten nicht automatisch zu löschen (v. a. wichtig auf iPhones). */
  function requestPersistence() {
    if (state.flags.persistAsked || !navigator.storage || !navigator.storage.persist) return;
    state.flags.persistAsked = true;
    saveSoon();
    navigator.storage.persist().catch(() => {});
  }

  /* =====================================================================
     Drill-Index: Standard-Drills + eigene Drills (+ angepasste Standard-Drills)
     ===================================================================== */
  const DEFAULT_DRILLS = (Array.isArray(window.CL_DRILLS) ? window.CL_DRILLS : []).map(normalizeDrill);
  const DEFAULT_IDS = new Set(DEFAULT_DRILLS.map((d) => d.id));
  let drillMap = new Map();
  let drillList = [];

  function rebuildIndex() {
    const map = new Map();
    DEFAULT_DRILLS.forEach((d) => map.set(d.id, Object.assign({}, d, { isDefault: true })));
    state.customDrills.forEach((d) => {
      if (DEFAULT_IDS.has(d.id)) map.set(d.id, Object.assign({}, d, { isDefault: true, modified: true }));
      else map.set(d.id, Object.assign({}, d, { custom: true }));
    });
    drillMap = map;
    drillList = Array.from(map.values());
  }

  const getDrill = (id) => drillMap.get(id) || null;
  const allDrills = () => drillList;
  const isHidden = (id) => state.hiddenDrills.indexOf(id) >= 0;
  const isFav = (id) => state.favorites.indexOf(id) >= 0;
  const visibleDrills = () => { const h = new Set(state.hiddenDrills); return drillList.filter((d) => !h.has(d.id)); };
  const getTraining = (id) => state.trainings.find((t) => t.id === id) || null;
  const trainingsUsingDrill = (id) => state.trainings.filter((t) => t.items.some((it) => it.drillId === id));

  /* Playbook-Index: Standard-Spielzüge (js/plays.js) + eigene Spielzüge */
  const DEFAULT_PLAYS = (Array.isArray(window.CL_PLAYS) ? window.CL_PLAYS : []).map(normalizePlay);
  const DEFAULT_PLAY_IDS = new Set(DEFAULT_PLAYS.map((p) => p.id));
  let playMap = new Map();
  let playList = [];
  function rebuildPlays() {
    const map = new Map();
    DEFAULT_PLAYS.forEach((p) => map.set(p.id, Object.assign({}, p, { isDefault: true })));
    state.customPlays.forEach((p) => { if (!DEFAULT_PLAY_IDS.has(p.id)) map.set(p.id, Object.assign({}, p, { custom: true })); });
    playMap = map;
    playList = Array.from(map.values());
  }
  const getPlay = (id) => playMap.get(id) || null;

  /** Eine Position → diese; mehrere Positionen oder „Team“ → Team-Bereich */
  function sectionOf(d) {
    const p = (d.positions || []).filter((x) => x !== 'alle');
    return p.length === 1 ? p[0] : 'alle';
  }
  const posClass = (d) => 'pos-' + sectionOf(d);
  function matchesPos(d, pos) {
    if (!pos || pos === 'all') return true;
    if (pos === 'alle') return sectionOf(d) === 'alle';
    return d.positions.indexOf(pos) >= 0;
  }
  function posCounts(list) {
    const c = { all: list.length };
    POS_ORDER.forEach((p) => { c[p] = list.filter((d) => matchesPos(d, p)).length; });
    return c;
  }
  const catIndex = (d) => CAT_ORDER.indexOf(d.category);
  const byCatName = (a, b) => catIndex(a) - catIndex(b) || byName(a, b);

  /* =====================================================================
     3. Router & Navigation
     ===================================================================== */
  const ROUTES = [
    { re: /^\/$/, view: () => viewHome(), tab: 'home' },
    { re: /^\/drills$/, view: (m, q) => viewDrills(q), tab: 'drills' },
    { re: /^\/drills\/neu$/, view: (m, q) => viewDrillForm(null, q), tab: 'drills' },
    { re: /^\/drills\/([\w-]+)\/bearbeiten$/, view: (m) => viewDrillForm(m[1]), tab: 'drills' },
    { re: /^\/drills\/([\w-]+)$/, view: (m) => viewDrillDetail(m[1]), tab: 'drills' },
    { re: /^\/zufall$/, view: () => viewGenerator(), tab: 'zufall' },
    { re: /^\/baustein$/, view: () => viewBuilder(), tab: 'baustein' },
    { re: /^\/trainings$/, view: () => viewTrainings(), tab: 'trainings' },
    { re: /^\/trainings\/([\w-]+)$/, view: (m) => viewTrainingDetail(m[1]), tab: 'trainings' },
    { re: /^\/live\/([\w-]+)$/, view: (m) => viewLive(m[1]), tab: 'trainings' },
    { re: /^\/playbook$/, view: () => viewPlaybook('all'), tab: 'pb-all' },
    { re: /^\/playbook\/(attack|defense)$/, view: (m) => viewPlaybook(m[1]), tab: 'pb-all' },
    { re: /^\/spielzug\/neu$/, view: (m, q) => viewPlayForm(null, q), tab: 'pb-all' },
    { re: /^\/spielzug\/([\w-]+)\/bearbeiten$/, view: (m) => viewPlayForm(m[1]), tab: 'pb-all' },
    { re: /^\/spielzug\/([\w-]+)$/, view: (m) => viewPlayDetail(m[1]), tab: 'pb-all' },
    { re: /^\/geteilt$/, view: (m, q) => viewSharedPlay(q), tab: 'pb-all' },
    { re: /^\/whiteboard$/, view: () => viewWhiteboard(), tab: 'pb-board' },
    { re: /^\/einstellungen$/, view: () => viewSettings(), tab: '' }
  ];
  /* Zwei Rubriken mit je eigener Tab-Leiste */
  const SECTIONS = [
    { id: 'training', label: 'Training', icon: 'clipboard', href: '#/', tabs: [
      { id: 'home', href: '#/', icon: 'home', label: 'Start' },
      { id: 'drills', href: '#/drills', icon: 'drills', label: 'Drills' },
      { id: 'zufall', href: '#/zufall', icon: 'dice', label: 'Zufall' },
      { id: 'baustein', href: '#/baustein', icon: 'blocks', label: 'Bausteine' },
      { id: 'trainings', href: '#/trainings', icon: 'clipboard', label: 'Trainings' }
    ] },
    { id: 'playbook', label: 'Playbook', icon: 'book', href: '#/playbook', tabs: [
      { id: 'pb-all', href: '#/playbook', icon: 'book', label: 'Playbook' },
      { id: 'pb-attack', href: '#/playbook/attack', icon: 'bolt', label: 'Attack' },
      { id: 'pb-defense', href: '#/playbook/defense', icon: 'shield', label: 'Defense' },
      { id: 'pb-board', href: '#/whiteboard', icon: 'board', label: 'Whiteboard' }
    ] }
  ];
  const sectionOfTab = (tab) => (!tab ? null : String(tab).indexOf('pb-') === 0 ? 'playbook' : 'training');
  let curSection = 'training';
  const lastTop = { training: '#/', playbook: '#/playbook' };

  let currentView = null;
  let firstRender = true;
  let navIdx = -1;          // Position im Verlauf (für Zurück-Taste und Scroll-Position)
  let navReplace = false;
  let navHashes = [];
  try { navHashes = JSON.parse(sessionStorage.getItem('cl-nav') || '[]'); } catch (e) { navHashes = []; }
  if (!Array.isArray(navHashes)) navHashes = [];
  const scrollMem = {};

  const currentHash = () => (location.hash && location.hash !== '#' ? location.hash : '#/');

  function parseHash() {
    let h = currentHash().slice(1);
    const query = {};
    const qi = h.indexOf('?');
    if (qi >= 0) {
      new URLSearchParams(h.slice(qi + 1)).forEach((v, k) => { query[k] = v; });
      h = h.slice(0, qi);
    }
    if (h.length > 1) h = h.replace(/\/+$/, '');
    return { path: h || '/', query };
  }

  /** Navigiert zu einer Ansicht (replace = aktuellen Verlaufseintrag ersetzen). */
  function go(hash, replace) {
    if (currentHash() === hash) { render({ keep: true, scrollY: 0 }); return; }
    if (replace) { navReplace = true; location.replace(hash); }
    else location.hash = hash;
  }
  /** Zurück wie die Zurück-Taste – oder zum Fallback, wenn die App direkt hier geöffnet wurde. */
  function goBack(fallback) {
    if (navIdx > 0) history.back();
    else go(fallback || '#/', true);
  }
  /** Nach dem Speichern: zurück, falls die Zielseite direkt davor liegt, sonst ersetzen. */
  function afterSaveNavigate(target) {
    if (navIdx > 0 && navHashes[navIdx - 1] === target) history.back();
    else go(target, true);
  }

  function render(opts) {
    opts = opts || {};
    closeAllSheetsSilently();
    const { path, query } = parseHash();
    const route = ROUTES.find((r) => r.re.test(path));
    if (!route) { go('#/', true); return; }

    let restore = false;
    if (!opts.keep) {
      if (navIdx >= 0) scrollMem[navIdx] = window.scrollY;
      const st = history.state;
      if (navReplace) navReplace = false;
      else if (st && typeof st.clIdx === 'number') { navIdx = st.clIdx; restore = true; }
      else navIdx += 1;
      if (navIdx < 0) navIdx = 0;
      navHashes[navIdx] = currentHash();
      if (!restore) navHashes.length = navIdx + 1;
      try { sessionStorage.setItem('cl-nav', JSON.stringify(navHashes)); } catch (e) { /* egal */ }
      try { history.replaceState(Object.assign({}, history.state || {}, { clIdx: navIdx }), ''); } catch (e) { /* egal */ }
    }

    if (currentView && currentView.cleanup) {
      try { currentView.cleanup(); } catch (e) { console.error(e); }
    }
    currentView = null;

    let view = null;
    try { view = route.view(path.match(route.re), query); }
    catch (e) {
      console.error(e);
      view = messageView('Da ist etwas schiefgelaufen', 'Fehler: ' + (e && e.message ? e.message : e), '#/');
    }
    if (!view) return; // Ansicht hat selbst umgeleitet
    if (view.tab == null) view.tab = route.tab;
    currentView = view;

    const sec = sectionOfTab(view.tab);
    if (sec) {
      curSection = sec;
      if (!view.back && !view.fullscreen) lastTop[sec] = currentHash();
    }
    document.body.classList.toggle('is-fullscreen', !!view.fullscreen);
    renderTopbar(view);
    renderTabbar(view.tab);
    const main = $('#view');
    main.innerHTML = '<div class="view-root">' + view.html + '</div>';
    document.title = (view.docTitle || view.title || 'Trainingsplaner') + ' · ' + state.settings.teamName;
    if (view.mount) {
      try { view.mount(main.firstElementChild); } catch (e) { console.error(e); }
    }
    if (opts.keep) window.scrollTo(0, opts.scrollY || 0);
    else window.scrollTo(0, restore ? scrollMem[navIdx] || 0 : 0);
    if (!opts.keep && !firstRender && !view.fullscreen) {
      try { main.focus({ preventScroll: true }); } catch (e) { /* egal */ }
    }
    firstRender = false;
  }
  /** Aktuelle Ansicht neu aufbauen, Scroll-Position behalten. */
  function refresh() { render({ keep: true, scrollY: window.scrollY }); }

  function renderTopbar(view) {
    const left = view.back
      ? '<button class="icon-btn" type="button" data-action="nav-back" data-fallback="' + esc(view.back === true ? '#/' : view.back) + '" aria-label="Zurück">' + icon('back') + '</button>'
      : '<a class="brand-mark" href="#/" aria-label="Startseite">' + logo() + '</a>';
    // Hauptseiten: Umschalter zwischen den Rubriken „Training“ und „Playbook“
    const title = view.back
      ? '<div class="topbar-title"><h1>' + esc(view.title || state.settings.teamName) + '</h1>' +
        (view.subtitle ? '<small>' + esc(view.subtitle) + '</small>' : '') + '</div>'
      : '<div class="topbar-title has-switch"><h1 class="sr-only">' + esc(view.title || state.settings.teamName) + '</h1>' +
        '<nav class="section-switch" aria-label="Rubrik">' + SECTIONS.map((x) => {
          const on = x.id === curSection;
          return '<a href="' + (on ? x.href : lastTop[x.id]) + '" class="' + (on ? 'is-active' : '') + '"' + (on ? ' aria-current="true"' : '') + '>' + icon(x.icon) + '<span>' + esc(x.label) + '</span></a>';
        }).join('') + '</nav></div>';
    const actions = (view.actions || []).map((a) => {
      const attrs = ' aria-label="' + esc(a.label) + '" title="' + esc(a.label) + '"';
      if (a.href) return '<a class="icon-btn" href="' + esc(a.href) + '"' + attrs + '>' + icon(a.icon) + '</a>';
      const data = a.id ? ' data-id="' + esc(a.id) + '"' : '';
      return '<button class="icon-btn" type="button" data-action="' + esc(a.action) + '"' + data + attrs + '>' + icon(a.icon) + '</button>';
    }).join('');
    $('#topbar').innerHTML = left + title + actions;
  }

  function renderTabbar(active) {
    $('#tabbar').innerHTML = SECTIONS.map((s) => '<div class="tab-group' + (s.id === curSection ? ' is-current' : '') + '" data-section="' + s.id + '">' +
      '<div class="tab-head">' + esc(s.label) + '</div>' +
      s.tabs.map((t) => '<a class="tab' + (t.id === active ? ' is-active' : '') + '" href="' + t.href + '"' +
        (t.id === active ? ' aria-current="page"' : '') + '><span class="tab-pill">' + icon(t.icon) + '</span><span>' + t.label + '</span></a>').join('') + '</div>').join('');
  }

  function messageView(title, text, back) {
    return {
      title: 'Hinweis',
      back: back || '#/',
      html: '<div class="empty"><div class="empty-icon">' + icon('info') + '</div><h3>' + esc(title) + '</h3><p>' + esc(text || '') + '</p>' +
        '<div class="btn-row"><a class="btn" href="' + esc(back || '#/') + '">Zurück</a></div></div>'
    };
  }

  /* =====================================================================
     Sheets (Bottom Sheets mit Unterstützung für die Zurück-Taste)
     ===================================================================== */
  const sheets = [];
  let sheetSeq = 0;

  /**
   * Öffnet ein Sheet.
   * o: { title, body, foot, tall, onMount(sheetEl, entry), onClose() }
   */
  function openSheet(o) {
    const token = 'sh' + (++sheetSeq);
    const back = document.createElement('div');
    back.className = 'sheet-backdrop' + (o.full ? ' is-full' : '');
    back.innerHTML = '<div class="sheet' + (o.tall ? ' sheet-tall' : '') + (o.full ? ' sheet-full' : '') + (o.bare ? ' sheet-bare' : '') + '" role="dialog" aria-modal="true" ' +
      (o.bare ? 'aria-label="' + esc(o.title || '') + '"' : 'aria-labelledby="' + token + '-h"') + ' tabindex="-1">' +
      (o.bare ? '' : '<div class="sheet-grab"></div><div class="sheet-head"><h2 id="' + token + '-h">' + esc(o.title || '') + '</h2>' +
      '<button class="icon-btn" type="button" data-sheet-close aria-label="Schliessen">' + icon('x') + '</button></div>') +
      '<div class="sheet-body">' + (o.body || '') + '</div>' + (o.foot ? '<div class="sheet-foot">' + o.foot + '</div>' : '') + '</div>';
    $('#modal-root').appendChild(back);
    const entry = { el: back, sheet: back.firstElementChild, token, o, prevFocus: document.activeElement, pushed: false };
    sheets.push(entry);
    document.body.classList.add('has-sheet');
    try { history.pushState({ clSheet: token, clIdx: navIdx }, ''); entry.pushed = true; } catch (e) { /* egal */ }
    back.addEventListener('click', (e) => {
      if (e.target === back || e.target.closest('[data-sheet-close]')) closeSheet();
    });
    requestAnimationFrame(() => back.classList.add('is-open'));
    if (o.onMount) {
      try { o.onMount(entry.sheet, entry); } catch (e) { console.error(e); }
    }
    setTimeout(() => { try { entry.sheet.focus({ preventScroll: true }); } catch (e) { /* egal */ } }, 30);
    return entry;
  }

  /** Schliesst das oberste Sheet; after() läuft, wenn der Verlauf wieder stimmt. */
  function closeSheet(after) {
    const top = sheets[sheets.length - 1];
    if (!top) { if (after) after(); return; }
    if (after) top.after = after;
    if (top.closing) return;
    top.closing = true;
    if (top.pushed && history.state && history.state.clSheet === top.token) {
      history.back(); // → popstate → removeSheet
      top.fallback = setTimeout(() => removeSheet(top), 600);
    } else removeSheet(top);
  }
  function closeAllSheets(after) {
    if (sheets.length <= 1) { closeSheet(after); return; }
    closeSheet(() => closeAllSheets(after));
  }
  function removeSheet(entry) {
    const i = sheets.indexOf(entry);
    if (i < 0) return;
    clearTimeout(entry.fallback);
    sheets.splice(i, 1);
    if (entry.o.onClose) {
      try { entry.o.onClose(); } catch (e) { console.error(e); }
    }
    const el = entry.el;
    el.classList.remove('is-open');
    setTimeout(() => el.remove(), 220);
    if (!sheets.length) document.body.classList.remove('has-sheet');
    if (entry.prevFocus && entry.prevFocus.focus && document.contains(entry.prevFocus)) {
      try { entry.prevFocus.focus({ preventScroll: true }); } catch (e) { /* egal */ }
    }
    if (entry.after) { const fn = entry.after; entry.after = null; setTimeout(fn, 0); }
  }
  function closeAllSheetsSilently() {
    while (sheets.length) {
      const s = sheets[sheets.length - 1];
      s.after = null;
      removeSheet(s);
    }
  }
  window.addEventListener('popstate', (e) => {
    const st = e.state || {};
    while (sheets.length) {
      const top = sheets[sheets.length - 1];
      if (st.clSheet === top.token) break;
      removeSheet(top);
    }
  });

  /** Bestätigungsdialog → Promise<boolean> */
  function confirmDialog(o) {
    return new Promise((resolve) => {
      let done = false;
      openSheet({
        title: o.title,
        body: '<p class="confirm-text">' + esc(o.text || '') + '</p>',
        foot: '<button class="btn" type="button" data-sheet-close>' + esc(o.cancel || 'Abbrechen') + '</button>' +
          '<button class="btn ' + (o.danger ? 'btn-danger' : 'btn-primary') + '" type="button" data-confirm-ok>' + esc(o.ok || 'OK') + '</button>',
        onMount(el) {
          el.querySelector('[data-confirm-ok]').addEventListener('click', () => {
            done = true;
            closeSheet(() => resolve(true));
          });
        },
        onClose() { if (!done) resolve(false); }
      });
    });
  }

  /* Kurze Hinweise unten am Bildschirm */
  function toast(msg, o) {
    o = o || {};
    const root = $('#toast-root');
    if (!root) return { close() {} };
    const el = document.createElement('div');
    el.className = 'toast';
    el.setAttribute('role', 'status');
    el.innerHTML = '<span>' + esc(msg) + '</span>' + (o.action ? '<button type="button">' + esc(o.action) + '</button>' : '');
    // Reine Hinweise ersetzen sich gegenseitig; Meldungen mit Aktion (z. B. Rückgängig) bleiben stehen
    $$('.toast:not(.has-action)', root).forEach((t) => t.remove());
    if (o.action) el.classList.add('has-action');
    root.appendChild(el);
    while (root.children.length > 2) root.firstElementChild.remove();
    let timer = 0;
    const close = () => {
      clearTimeout(timer);
      el.classList.add('is-out');
      setTimeout(() => el.remove(), 260);
    };
    if (o.action) {
      el.querySelector('button').addEventListener('click', () => { close(); if (o.onAction) o.onAction(); });
    }
    timer = setTimeout(close, o.duration || (o.action ? 6000 : 2600));
    return { close };
  }

  /* =====================================================================
     Globale Ereignisse: Klicks auf [data-action], Tastatur
     ===================================================================== */
  const ACTIONS = {
    'nav-back': (el) => goBack(el.getAttribute('data-fallback') || '#/'),
    'toggle-fav': (el) => toggleFav(el.getAttribute('data-id')),
    'add-to-draft': (el) => addDrillToDraft(el.getAttribute('data-id')),
    'start-live': (el) => startLive(el.getAttribute('data-id')),
    'play-video': (el) => playVideo(el),
    'install-app': () => installApp(),
    'dismiss-install': () => { state.flags.installHintDismissed = true; save(); refresh(); }
  };

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (link && !link.hasAttribute('data-action') && link.closest('.sheet-backdrop')) {
      // Links in Sheets: erst Sheet schliessen, dann navigieren (sonst stimmt der Verlauf nicht)
      e.preventDefault();
      const href = link.getAttribute('href');
      closeAllSheets(() => go(href));
      return;
    }
    const el = e.target.closest('[data-action]');
    if (!el || el.disabled || el.getAttribute('aria-disabled') === 'true') return;
    const name = el.getAttribute('data-action');
    const fn = (currentView && currentView.on && currentView.on[name]) || ACTIONS[name];
    if (!fn) return;
    e.preventDefault();
    if (el.classList.contains('menu-item') && el.closest('.sheet-backdrop')) closeSheet(() => fn(el, e));
    else fn(el, e);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sheets.length) { e.preventDefault(); closeSheet(); return; }
    const t = e.target;
    if ((e.key === 'Enter' || e.key === ' ') && t && t.matches && t.matches('[role="button"][data-action]')) {
      e.preventDefault();
      t.click();
      return;
    }
    if (!sheets.length && currentView && currentView.onKey) currentView.onKey(e);
  });

  /* =====================================================================
     4. Gemeinsame Bausteine
     ===================================================================== */
  const posBadge = (p) => '<span class="badge pos-' + p + '">' + esc(POSITIONS[p].label) + '</span>';
  const posBadges = (d) => d.positions.map(posBadge).join('');
  const catBadge = (d) => '<span class="badge badge-soft">' + esc(CATEGORIES[d.category]) + '</span>';
  const originBadge = (d) => (d.custom ? '<span class="badge badge-custom">Eigener Drill</span>'
    : d.modified ? '<span class="badge badge-custom">Angepasst</span>' : '');
  function focusBadge(f) {
    const fi = FOCUS_INFO[f];
    return fi ? '<span class="badge ' + fi.cls + '">' + esc(fi.label) + '</span>' : '';
  }

  function drillMeta(d) {
    return '<div class="meta"><span>' + icon('clock') + fmtMin(d.duration) + '</span>' +
      (d.minPlayers > 1 ? '<span>' + icon('users') + 'ab ' + d.minPlayers + '</span>' : '') +
      (d.level !== 'alle' ? '<span>' + icon('level') + esc(LEVELS[d.level]) + '</span>' : '') +
      (d.video ? '<span class="has-video">' + icon('video') + 'Video</span>' : '') + '</div>';
  }

  function favButton(id) {
    const on = isFav(id);
    return '<button class="icon-btn fav-btn' + (on ? ' is-on' : '') + '" type="button" data-action="toggle-fav" data-id="' + id + '" aria-pressed="' + on + '" aria-label="Favorit">' + icon('star') + '</button>';
  }

  function drillCard(d) {
    return '<article class="drill-card ' + posClass(d) + '"><div class="drill-card-body">' +
      '<div class="badges">' + posBadges(d) + catBadge(d) + originBadge(d) + '</div>' +
      '<h3><a href="#/drills/' + d.id + '">' + esc(d.name) + '</a></h3>' +
      (d.summary ? '<p>' + esc(d.summary) + '</p>' : '') + drillMeta(d) + '</div>' + favButton(d.id) + '</article>';
  }

  function toggleFav(id) {
    if (!getDrill(id)) return;
    const i = state.favorites.indexOf(id);
    if (i >= 0) state.favorites.splice(i, 1); else state.favorites.push(id);
    const on = i < 0;
    if (on && !state.flags.favHint) {
      state.flags.favHint = true;
      toast('Gemerkt – Favoriten werden beim Zufalls-Training bevorzugt.');
    }
    save();
    $$('[data-action="toggle-fav"][data-id="' + cssEsc(id) + '"]').forEach((b) => {
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
      const label = b.querySelector('span');
      if (label) label.textContent = on ? 'Gemerkt' : 'Merken';
    });
    if (currentView && currentView.onFavChange) currentView.onFavChange();
  }

  /* ---------- Zeitanteile (farbiger Balken) ---------- */
  const MIX_PARTS = [
    ['attack', 'Attack', 'pos-attack'],
    ['defense', 'Defense', 'pos-defense'],
    ['goalie', 'Goalie', 'pos-goalie'],
    ['alle', 'Team', 'pos-alle'],
    ['block', 'Pausen & Blöcke', 'is-block']
  ];
  function mixData(items) {
    const t = { attack: 0, defense: 0, goalie: 0, alle: 0, block: 0 };
    items.forEach((it) => {
      if (it.type === 'block') { t.block += it.duration; return; }
      if (it.lane && POSITIONS[it.lane]) { t[it.lane] += it.duration; return; }
      const d = getDrill(it.drillId);
      const pos = d ? d.positions : ['alle'];
      const spec = pos.filter((x) => x !== 'alle');
      // Drill für zwei Positionen (z. B. Defense + Goalie): Zeit aufteilen; ganze Mannschaft = Team
      if (pos.indexOf('alle') >= 0 || !spec.length || spec.length >= 3) t.alle += it.duration;
      else spec.forEach((x) => { t[x] += it.duration / spec.length; });
    });
    return t;
  }
  function mixHtml(items, compact) {
    const t = mixData(items);
    const sum = MIX_PARTS.reduce((s, m) => s + t[m[0]], 0);
    if (!sum) return '';
    const parts = MIX_PARTS.filter((m) => t[m[0]] > 0);
    const label = 'Zeitanteile: ' + parts.map((m) => m[1] + ' ' + Math.round((t[m[0]] / sum) * 100) + ' %').join(', ');
    return '<div class="mix-wrap' + (compact ? ' is-compact' : '') + '"><div class="mix" role="img" aria-label="' + esc(label) + '">' +
      parts.map((m) => '<i class="' + m[2] + '" style="width:' + ((t[m[0]] / sum) * 100).toFixed(2) + '%"></i>').join('') + '</div>' +
      (compact ? '' : '<div class="mix-legend">' + parts.map((m) => '<span class="' + m[2] + '">' + m[1] + ' ' + fmtMin(Math.round(t[m[0]])) + '</span>').join('') + '</div>') +
      '</div>';
  }

  /* ---------- Ablauf eines Trainings ---------- */
  function blockIcon(title) {
    const t = norm(title);
    if (/trink|pause|wasser/.test(t)) return 'water';
    if (/besprech|team|info|feedback/.test(t)) return 'users';
    if (/material|aufstell|gruppe|aufbau/.test(t)) return 'box';
    return 'note';
  }
  const noteHtml = (n) => (n ? '<div class="tl-note">' + icon('note') + '<span>' + esc(n) + '</span></div>' : '');
  const itemName = (it) => {
    if (it.type === 'block') return it.title;
    const d = getDrill(it.drillId);
    return d ? d.name : it.name || 'Drill';
  };

  function drillExplHtml(d) {
    const list = (arr, tag, cls) => '<' + tag + ' class="' + cls + '">' + arr.map((s) => '<li>' + esc(s) + '</li>').join('') + '</' + tag + '>';
    return (d.summary ? '<p>' + esc(d.summary) + '</p>' : '') +
      (d.setup ? '<div><h3>Aufbau</h3><p>' + nl2br(d.setup) + '</p></div>' : '') +
      (d.steps.length ? '<div><h3>Ablauf</h3>' + list(d.steps, 'ol', 'steps') + '</div>' : '') +
      (d.coaching.length ? '<div><h3>Coaching-Punkte</h3>' + list(d.coaching, 'ul', 'checks') + '</div>' : '') +
      (d.equipment.length ? '<p class="small">Material: ' + esc(d.equipment.join(', ')) + '</p>' : '') +
      (d.video ? '<p><a href="' + esc(d.video) + '" target="_blank" rel="noopener">Video ansehen ↗</a></p>' : '');
  }

  function tlItem(it, o) {
    if (it.type === 'block') {
      return '<div class="tl-item is-block" data-uid="' + it.uid + '"><div class="tl-main"><div class="tl-title">' + icon(blockIcon(it.title)) + esc(it.title) + '</div>' +
        '<div class="tl-sub"><span>' + fmtMin(it.duration) + '</span></div>' + noteHtml(it.note) + '</div></div>';
    }
    const d = getDrill(it.drillId);
    if (!d) {
      return '<div class="tl-item pos-alle" data-uid="' + it.uid + '"><div class="tl-main"><div class="tl-title">' + esc(it.name || 'Drill') + '</div>' +
        '<div class="tl-sub"><span>Drill nicht mehr vorhanden · ' + fmtMin(it.duration) + '</span></div>' + noteHtml(it.note) + '</div></div>';
    }
    const lane = it.lane && POSITIONS[it.lane] ? it.lane : null;
    return '<div class="tl-item ' + (lane ? 'pos-' + lane : posClass(d)) + '" data-uid="' + it.uid + '"><div class="tl-main">' +
      '<a class="tl-title" href="#/drills/' + d.id + '">' + esc(d.name) + '</a>' +
      '<div class="tl-sub">' + (lane ? posBadge(lane) : posBadges(d)) + '<span>' + esc(CATEGORIES[d.category]) + ' · ' + fmtMin(it.duration) + '</span></div>' +
      noteHtml(it.note) + (o.expl ? '<div class="tl-expl">' + drillExplHtml(d) + '</div>' : '') + '</div>' +
      (o.swap ? '<button class="icon-btn swap-btn" type="button" data-action="gen-swap" data-uid="' + it.uid + '" aria-label="Anderen Drill würfeln" title="Anderen Drill würfeln">' + icon('dice') + '</button>' : '') +
      '</div>';
  }

  /** o: { time: 'HH:MM', swap: bool, expl: bool } */
  function timelineHtml(items, o) {
    o = o || {};
    const start = parseHM(o.time);
    let offset = 0;
    return '<ol class="timeline">' + GEN.groupItems(items).map((g) => {
      const t0 = offset;
      offset += g.duration;
      const par = g.items.length > 1;
      return '<li class="tl-group' + (par ? ' is-parallel' : '') + '"><div class="tl-time">' + (start != null ? fmtHM(start + t0) : t0 + '′') +
        '<small>' + fmtMin(g.duration) + '</small></div><div class="tl-body">' +
        (par ? '<div class="tl-par-label">' + icon('layers') + 'Stationen gleichzeitig</div>' : '') +
        g.items.map((it) => tlItem(it, o)).join('') + '</div></li>';
    }).join('') + '</ol>';
  }

  /* ---------- Videos ---------- */
  function parseYtTime(t) {
    if (!t) return 0;
    if (/^\d+$/.test(t)) return +t;
    const m = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/.exec(t);
    return m ? (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0) : 0;
  }
  function parseVideo(url) {
    let u;
    try { u = new URL(url); } catch (e) { return null; }
    if (!/^https?:$/.test(u.protocol)) return null;
    const host = u.hostname.replace(/^(www|m)\./, '');
    let id = null;
    if (host === 'youtu.be') id = u.pathname.slice(1).split('/')[0];
    else if (/(^|\.)youtube(-nocookie)?\.com$/.test(host)) {
      if (u.pathname === '/watch') id = u.searchParams.get('v');
      else {
        const m = /^\/(?:embed|shorts|live|v)\/([\w-]+)/.exec(u.pathname);
        if (m) id = m[1];
      }
    }
    if (id && /^[\w-]{6,20}$/.test(id)) {
      return { kind: 'youtube', id, start: parseYtTime(u.searchParams.get('t') || u.searchParams.get('start')), url: u.href, label: 'YouTube-Video' };
    }
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const m = /\/(?:video\/)?(\d{5,})/.exec(u.pathname);
      if (m) return { kind: 'vimeo', id: m[1], url: u.href, label: 'Vimeo-Video' };
    }
    if (/\.(mp4|webm|m4v|mov)$/i.test(u.pathname)) return { kind: 'file', url: u.href, label: 'Videodatei' };
    return { kind: 'link', url: u.href, label: 'Link (wird extern geöffnet)' };
  }

  function videoHtml(url) {
    const v = parseVideo(url);
    if (!v) return '';
    const src = '<a class="video-src" href="' + esc(v.url) + '" target="_blank" rel="noopener">' +
      (v.kind === 'youtube' ? 'Auf YouTube öffnen' : v.kind === 'vimeo' ? 'Auf Vimeo öffnen' : 'Video öffnen') + icon('external') + '</a>';
    if (v.kind === 'file') {
      return '<div class="video-wrap"><div class="video"><video controls playsinline preload="metadata" src="' + esc(v.url) + '"></video></div>' + src + '</div>';
    }
    if (v.kind === 'link') {
      return '<a class="btn btn-block" href="' + esc(v.url) + '" target="_blank" rel="noopener">' + icon('video') + 'Video ansehen' + icon('external') + '</a>';
    }
    // Kein Vorschaubild: YouTube/Vimeo werden erst nach dem Antippen geladen (Datenschutz)
    return '<div class="video-wrap"><div class="video"><button class="video-poster" type="button" data-action="play-video" data-kind="' + v.kind + '" data-vid="' + v.id + '" data-start="' + (v.start || 0) + '">' +
      '<span class="play">' + icon('play') + '</span><span class="label">' + esc(v.label) + ' abspielen</span></button></div>' + src + '</div>';
  }

  /** Video erst nach Klick laden (Datenschutz & Datenvolumen) */
  function playVideo(btn) {
    const kind = btn.getAttribute('data-kind');
    const id = btn.getAttribute('data-vid');
    if (!/^[\w-]+$/.test(id || '')) return;
    const start = clampInt(btn.getAttribute('data-start'), 0, 100000, 0);
    const src = kind === 'vimeo'
      ? 'https://player.vimeo.com/video/' + id + '?autoplay=1&dnt=1'
      : 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&playsinline=1' + (start ? '&start=' + start : '');
    const frame = document.createElement('iframe');
    frame.src = src;
    frame.title = 'Video';
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.setAttribute('allowfullscreen', '');
    frame.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    btn.replaceWith(frame);
  }

  /* ---------- Trainings-Elemente ---------- */
  const makeDrillItem = (d, dur) => ({ uid: 'i' + uid(), type: 'drill', drillId: d.id, name: d.name, duration: dur || d.duration || 10, parallel: false, note: '' });
  const makeBlockItem = (title, dur) => ({ uid: 'i' + uid(), type: 'block', title: title || 'Block', duration: dur || 5, parallel: false, note: '' });
  const cloneItems = (items) => items.map((it) => Object.assign({}, it, { uid: 'i' + uid() }));
  const planTotal = (items) => GEN.computeTotal(items);
  const countDrills = (items) => items.filter((it) => it.type === 'drill').length;
  const trainingEnd = (t) => { const s = parseHM(t.time); return s == null ? '' : fmtHM(s + planTotal(t.items)); };

  function ensureDraft() {
    if (!state.draft) {
      state.draft = normalizeDraft({
        title: '', date: '', time: state.settings.lastStartTime || '',
        targetDuration: state.settings.defaultDuration, source: 'baustein', items: []
      });
    }
    return state.draft;
  }

  function addDrillToDraft(id) {
    const d = getDrill(id);
    if (!d) return;
    const dr = ensureDraft();
    dr.items.push(makeDrillItem(d));
    dr.updatedAt = Date.now();
    save();
    toast('„' + d.name + '“ ist im Baustein-Modus', { action: 'Ansehen', onAction: () => go('#/baustein') });
  }

  function saveTrainingFromPlan(plan, existingId) {
    const now = Date.now();
    const old = existingId ? getTraining(existingId) : null;
    const t = normalizeTraining(Object.assign({}, plan, {
      id: old ? old.id : 't-' + uid(),
      title: str(plan.title, 120) || defaultTitle(plan.date),
      createdAt: old ? old.createdAt : now,
      updatedAt: now
    }));
    if (old) state.trainings[state.trainings.indexOf(old)] = t;
    else state.trainings.push(t);
    if (t.time) state.settings.lastStartTime = t.time;
    save();
    requestPersistence();
    return t;
  }

  function startLive(id) {
    const t = getTraining(id);
    if (!t) return;
    if (!t.items.length) { toast('Dieses Training hat noch keine Elemente.'); return; }
    const L = state.live;
    if (L && L.trainingId !== id && !L.done && getTraining(L.trainingId)) {
      confirmDialog({
        title: 'Anderes Training läuft',
        text: '„' + getTraining(L.trainingId).title + '“ ist noch nicht beendet. Stattdessen dieses Training starten?',
        ok: 'Starten'
      }).then((ok) => { if (ok) { state.live = null; save(); go('#/live/' + id); } });
      return;
    }
    if (L && L.trainingId === id && L.done) { state.live = null; save(); }
    go('#/live/' + id);
  }

  /* ---------- Teilen, Kopieren, Dateien ---------- */
  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) { /* Fallback unten */ }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  }
  function showTextSheet(title, text, hint) {
    openSheet({
      title,
      tall: true,
      body: (hint ? '<p class="small muted">' + hint + '</p>' : '') + '<textarea class="code" rows="16" readonly>' + esc(text) + '</textarea>',
      foot: '<button class="btn btn-primary" type="button" data-copy-text>' + icon('copy') + 'Kopieren</button>',
      onMount(el) {
        el.querySelector('[data-copy-text]').addEventListener('click', async () => {
          const ok = await copyText(text);
          if (ok) toast('Kopiert');
          else { const ta = el.querySelector('textarea'); ta.focus(); ta.select(); toast('Bitte markierten Text kopieren'); }
        });
      }
    });
  }
  async function shareText(title, text) {
    if (navigator.share) {
      try { await navigator.share({ title, text }); return; }
      catch (e) { if (e && e.name === 'AbortError') return; }
    }
    if (await copyText(text)) { toast('In die Zwischenablage kopiert'); return; }
    showTextSheet(title, text);
  }
  function downloadFile(filename, text) {
    const blob = new Blob([text], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }
  const isTouch = () => window.matchMedia && matchMedia('(pointer: coarse)').matches;
  /** Auf dem Handy über das Teilen-Menü (WhatsApp, Mail, Dateien …), am Computer als Download. */
  async function shareOrDownload(filename, text, title) {
    if (isTouch() && navigator.canShare && window.File) {
      try {
        const file = new File([text], filename, { type: 'application/json' });
        if (navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title }); return; }
      } catch (e) { if (e && e.name === 'AbortError') return; }
    }
    downloadFile(filename, text);
    toast('Datei gespeichert: ' + filename);
  }
  const exportJson = (kind, data) => JSON.stringify(Object.assign({
    app: 'cl-trainer', kind, version: 1, exportedAt: new Date().toISOString()
  }, data), null, 2);
  const stripDrill = (d) => {
    const o = normalizeDrill(d);
    delete o.updatedAt;
    return o;
  };

  /* =====================================================================
     5a. Start
     ===================================================================== */
  const isStandalone = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  function greeting() {
    const h = new Date().getHours();
    return h < 11 ? 'Guten Morgen' : h < 17 ? 'Hallo' : 'Guten Abend';
  }
  function nextTraining() {
    const today = todayISO();
    return state.trainings
      .filter((t) => t.date && t.date >= today)
      .sort((a, b) => (a.date + (a.time || '99')).localeCompare(b.date + (b.time || '99')))[0] || null;
  }
  function liveTraining() {
    const L = state.live;
    if (!L || L.done) return null;
    return getTraining(L.trainingId);
  }

  function modeCard(href, cls, ic, title, text, extra) {
    return '<a class="mode-card ' + cls + '" href="' + href + '"><span class="mode-icon">' + icon(ic) + '</span>' +
      '<span class="mode-title">' + esc(title) + '</span><span class="mode-text">' + esc(text) + '</span>' + (extra || '') + '</a>';
  }

  function installHint() {
    if (isStandalone() || state.flags.installHintDismissed) return '';
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const text = deferredPrompt ? 'Installiere den Planer als App – dann startet er direkt vom Home-Bildschirm und funktioniert auch offline.'
      : ios ? 'In Safari auf „Teilen“ tippen und „Zum Home-Bildschirm“ wählen – dann startet der Planer wie eine App, auch offline.'
        : 'Im Browser-Menü „App installieren“ bzw. „Zum Startbildschirm hinzufügen“ wählen – dann funktioniert der Planer auch offline.';
    return '<div class="card install-card">' + icon('phone') + '<div><b>Als App auf dem Handy</b><p>' + esc(text) + '</p>' +
      (deferredPrompt ? '<div class="btn-row" style="margin-top:10px"><button class="btn btn-primary btn-sm" type="button" data-action="install-app">' + icon('download') + 'Installieren</button></div>' : '') +
      '</div><button class="icon-btn" type="button" data-action="dismiss-install" aria-label="Hinweis ausblenden">' + icon('x') + '</button></div>';
  }

  function viewHome() {
    const vis = visibleDrills();
    const c = posCounts(vis);
    const live = liveTraining();
    const next = nextTraining();
    const draftN = state.draft ? state.draft.items.length : 0;
    const counts = '<span class="pos-counts">' + POS_ORDER.map((p) => '<span class="badge pos-' + p + '">' + POSITIONS[p].label + ' ' + c[p] + '</span>').join('') + '</span>';
    let html = '<section class="hero">' + FIELD + '<div class="hero-logo">' + logo() + '</div><div class="hero-text">' +
      '<div class="hero-kicker">' + esc(greeting()) + ', Coach</div><h2>Was trainieren wir heute?</h2></div></section>';
    if (live) {
      html += '<div class="notice">' + icon('play') + '<div><b>Training läuft: ' + esc(live.title) + '</b><br>' +
        '<a href="#/live/' + live.id + '">Zum Live-Modus</a></div></div>';
    }
    if (next) {
      html += '<div class="section-title"><span>Nächstes Training</span></div><div class="t-list">' + trainingCard(next, true) + '</div>';
    }
    html += '<div class="section-title"><span>Modi</span></div><div class="mode-grid">' +
      modeCard('#/drills', 'mode-db', 'drills', 'Drill-Datenbank', vis.length + ' Drills nach Positionen', counts) +
      modeCard('#/zufall', 'mode-rnd', 'dice', 'Zufalls-Training', 'Fokus wählen – fertiges Training in Sekunden') +
      modeCard('#/baustein', 'mode-blk', 'blocks', 'Baustein-Modus', draftN ? plural(draftN, 'Element', 'Elemente') + ' im Entwurf' : 'Training selbst zusammenstellen') +
      modeCard('#/trainings', 'mode-trn', 'clipboard', 'Meine Trainings', state.trainings.length ? plural(state.trainings.length, 'Training', 'Trainings') + ' gespeichert' : 'Gespeicherte Pläne & Live-Modus') +
      '</div>' +
      '<a class="pb-teaser" href="#/playbook"><span class="mode-icon">' + icon('book') + '</span><span class="pb-teaser-text"><b>Playbook</b><small>' +
      plural(playList.length, 'Spielzug', 'Spielzüge') + ' für Attack & Defense · Whiteboard</small></span>' + icon('back', 'chev-r') + '</a>' +
      '<div class="quick-actions"><a class="btn btn-ghost" href="#/drills/neu">' + icon('plus') + 'Eigenen Drill erfassen</a></div>' +
      installHint();
    return { title: state.settings.teamName, subtitle: 'Trainingsplaner', docTitle: 'Start', actions: [SETTINGS_ACTION], html };
  }

  /* =====================================================================
     5b. Drill-Datenbank
     ===================================================================== */
  const drillFilter = { q: '', pos: 'all', cat: '', level: '', fav: false };

  function filterDrills(list, f) {
    const q = norm(f.q).trim();
    const words = q ? q.split(/\s+/) : [];
    return list.filter((d) => {
      if (!matchesPos(d, f.pos)) return false;
      if (f.cat && d.category !== f.cat) return false;
      if (f.level && d.level !== 'alle' && d.level !== f.level) return false;
      if (f.fav && !isFav(d.id)) return false;
      if (!words.length) return true;
      const hay = norm([d.name, d.summary, d.equipment.join(' '), CATEGORIES[d.category], d.positions.map((p) => POSITIONS[p].label).join(' '), d.steps.join(' ')].join(' '));
      return words.every((w) => hay.indexOf(w) >= 0);
    });
  }

  function posChipsHtml(counts, active, attr) {
    const chip = (key, label, cls) => '<button class="chip' + (cls ? ' ' + cls : '') + (active === key ? ' is-active' : '') + '" type="button" ' + attr + '="' + key + '" aria-pressed="' + (active === key) + '">' +
      (cls ? '<span class="dot"></span>' : '') + esc(label) + ' <span class="count">' + counts[key] + '</span></button>';
    return chip('all', 'Alle', '') + POS_ORDER.map((p) => chip(p, POSITIONS[p].label, 'pos-' + p)).join('');
  }

  function viewDrills(query) {
    const f = drillFilter;
    if (query.pos && (query.pos === 'all' || POSITIONS[query.pos])) f.pos = query.pos;
    const vis = visibleDrills();
    const html = '<div class="toolbar">' +
      '<label class="search">' + icon('search') + '<input type="search" id="drill-q" placeholder="Drill suchen …" autocomplete="off" enterkeyhint="search" aria-label="Drills durchsuchen" value="' + esc(f.q) + '"></label>' +
      '<div class="chips" id="pos-chips">' + posChipsHtml(posCounts(vis), f.pos, 'data-pos') + '</div>' +
      '<div class="filter-row">' +
      '<select class="select" id="drill-cat" aria-label="Kategorie"><option value="">Alle Kategorien</option>' +
      CAT_ORDER.map((k) => '<option value="' + k + '"' + (f.cat === k ? ' selected' : '') + '>' + esc(CATEGORIES[k]) + '</option>').join('') + '</select>' +
      '<select class="select" id="drill-level" aria-label="Stufe"><option value="">Alle Stufen</option>' +
      '<option value="einsteiger"' + (f.level === 'einsteiger' ? ' selected' : '') + '>Für Einsteiger</option>' +
      '<option value="fortgeschritten"' + (f.level === 'fortgeschritten' ? ' selected' : '') + '>Für Fortgeschrittene</option></select>' +
      '<button class="chip' + (f.fav ? ' is-active' : '') + '" type="button" id="drill-fav" aria-pressed="' + f.fav + '">' + icon('star') + 'Favoriten</button>' +
      '</div></div>' +
      '<div id="drill-results" aria-live="polite"></div>' +
      '<a class="fab" href="#/drills/neu" aria-label="Eigenen Drill erfassen" title="Eigenen Drill erfassen">' + icon('plus') + '</a>';

    let resultsEl = null;
    function renderResults() {
      const list = filterDrills(visibleDrills(), f);
      let out = '';
      if (!list.length) {
        out = '<div class="empty"><div class="empty-icon">' + icon('search') + '</div><h3>Keine Drills gefunden</h3>' +
          '<p>' + (f.fav && !state.favorites.length ? 'Du hast noch keine Favoriten. Tippe auf den Stern bei einem Drill.' : 'Passe die Suche oder die Filter an – oder erfasse einen eigenen Drill.') + '</p>' +
          '<div class="btn-row"><button class="btn" type="button" data-action="reset-filter">Filter zurücksetzen</button>' +
          '<a class="btn btn-primary" href="#/drills/neu">' + icon('plus') + 'Eigener Drill</a></div></div>';
      } else if (f.pos === 'all') {
        POS_ORDER.forEach((p) => {
          const g = list.filter((d) => sectionOf(d) === p).sort(byCatName);
          if (!g.length) return;
          out += '<section class="drill-group"><div class="group-head pos-' + p + '"><span class="dot"></span><h2>' + (p === 'alle' ? 'Team & mehrere Positionen' : POSITIONS[p].label) + '</h2><span class="count">' + g.length + '</span></div>' +
            '<div class="drill-list">' + g.map(drillCard).join('') + '</div></section>';
        });
      } else {
        CAT_ORDER.forEach((k) => {
          const g = list.filter((d) => d.category === k).sort(byName);
          if (!g.length) return;
          out += '<section class="drill-group"><div class="group-head pos-' + f.pos + '"><span class="dot"></span><h2>' + esc(CATEGORIES[k]) + '</h2><span class="count">' + g.length + '</span></div>' +
            '<div class="drill-list">' + g.map(drillCard).join('') + '</div></section>';
        });
      }
      const hiddenN = state.hiddenDrills.filter((id) => drillMap.has(id)).length;
      if (hiddenN) out += '<p class="hint">' + icon('eyeOff') + plural(hiddenN, 'Drill ist', 'Drills sind') + ' ausgeblendet – <a href="#/einstellungen">wieder einblenden</a></p>';
      resultsEl.innerHTML = out;
    }

    return {
      title: 'Drill-Datenbank',
      subtitle: plural(vis.length, 'Drill', 'Drills') + ' · Attack, Defense, Goalie, Team',
      docTitle: 'Drills',
      actions: [SETTINGS_ACTION],
      html,
      mount(root) {
        resultsEl = $('#drill-results', root);
        renderResults();
        const search = $('#drill-q', root);
        search.addEventListener('input', debounce(() => { f.q = search.value; renderResults(); }, 150));
        search.addEventListener('keydown', (e) => { if (e.key === 'Enter') search.blur(); });
        $('#pos-chips', root).addEventListener('click', (e) => {
          const b = e.target.closest('[data-pos]');
          if (!b) return;
          f.pos = b.getAttribute('data-pos');
          $$('[data-pos]', root).forEach((x) => {
            const on = x === b;
            x.classList.toggle('is-active', on);
            x.setAttribute('aria-pressed', String(on));
          });
          renderResults();
        });
        $('#drill-cat', root).addEventListener('change', (e) => { f.cat = e.target.value; renderResults(); });
        $('#drill-level', root).addEventListener('change', (e) => { f.level = e.target.value; renderResults(); });
        $('#drill-fav', root).addEventListener('click', (e) => {
          f.fav = !f.fav;
          e.currentTarget.classList.toggle('is-active', f.fav);
          e.currentTarget.setAttribute('aria-pressed', String(f.fav));
          renderResults();
        });
      },
      onFavChange() { if (f.fav) renderResults(); },
      on: {
        'reset-filter': () => {
          Object.assign(f, { q: '', pos: 'all', cat: '', level: '', fav: false });
          refresh();
        }
      }
    };
  }

  /* =====================================================================
     5c. Drill-Detail
     ===================================================================== */
  const fact = (ic, value, label) => '<div class="fact">' + icon(ic) + '<b>' + esc(value) + '</b><span>' + esc(label) + '</span></div>';
  const sectionCard = (title, ic, body, cls) => '<section class="card' + (cls ? ' ' + cls : '') + '"><h2 class="sec-h">' + icon(ic) + esc(title) + '</h2>' + body + '</section>';
  const htmlList = (arr, tag, cls) => '<' + tag + ' class="' + cls + '">' + arr.map((s) => '<li>' + esc(s) + '</li>').join('') + '</' + tag + '>';
  const ytSearch = (d) => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(d.search || 'lacrosse ' + d.name);
  const menuItem = (action, ic, label, small, danger) => '<button class="menu-item' + (danger ? ' is-danger' : '') + '" type="button" data-action="' + action + '">' +
    icon(ic) + '<span>' + esc(label) + (small ? '<small>' + esc(small) + '</small>' : '') + '</span></button>';

  let pendingDrillPrefill = null;

  function drillText(d) {
    const out = ['🥍 ' + d.name, d.positions.map((p) => POSITIONS[p].label).join(', ') + ' · ' + CATEGORIES[d.category] + ' · ' + fmtMin(d.duration) +
      (d.minPlayers > 1 ? ' · ab ' + d.minPlayers + ' Spielern' : '')];
    if (d.summary) out.push('', d.summary);
    if (d.setup) out.push('', 'Aufbau: ' + d.setup);
    if (d.steps.length) out.push('', 'Ablauf:', ...d.steps.map((s, i) => (i + 1) + '. ' + s));
    if (d.coaching.length) out.push('', 'Coaching-Punkte:', ...d.coaching.map((s) => '• ' + s));
    if (d.variations.length) out.push('', 'Varianten:', ...d.variations.map((s) => '• ' + s));
    if (d.equipment.length) out.push('', 'Material: ' + d.equipment.join(', '));
    if (d.video) out.push('', 'Video: ' + d.video);
    return out.join('\n');
  }

  const jsStr = (s) => "'" + String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\r?\n/g, '\\n') + "'";
  /** Drill als Code im Format von js/drills.js */
  function drillCode(d) {
    const o = stripDrill(d);
    const arr = (a) => (a.length ? '[\n' + a.map((x) => '      ' + jsStr(x)).join(',\n') + '\n    ]' : '[]');
    return '  {\n' +
      '    id: ' + jsStr(o.id) + ',\n' +
      '    name: ' + jsStr(o.name) + ',\n' +
      '    positions: [' + o.positions.map(jsStr).join(', ') + '],\n' +
      '    category: ' + jsStr(o.category) + ',\n' +
      '    duration: ' + o.duration + ',\n' +
      '    level: ' + jsStr(o.level) + ',\n' +
      '    minPlayers: ' + o.minPlayers + ',\n' +
      '    needsGoalie: ' + o.needsGoalie + ',\n' +
      '    equipment: [' + o.equipment.map(jsStr).join(', ') + '],\n' +
      '    summary: ' + jsStr(o.summary) + ',\n' +
      '    setup: ' + jsStr(o.setup) + ',\n' +
      '    steps: ' + arr(o.steps) + ',\n' +
      '    coaching: ' + arr(o.coaching) + ',\n' +
      '    variations: ' + arr(o.variations) + ',\n' +
      '    video: ' + jsStr(o.video) + ',\n' +
      '    search: ' + jsStr(o.search) + '\n' +
      '  },\n';
  }

  function removeCustomDrill(id) {
    state.customDrills = state.customDrills.filter((x) => x.id !== id);
    rebuildIndex();
  }

  function viewDrillDetail(id) {
    const d = getDrill(id);
    if (!d) return messageView('Drill nicht gefunden', 'Dieser Drill existiert nicht (mehr).', '#/drills');
    const fav = isFav(id);
    const hidden = isHidden(id);
    const usedIn = trainingsUsingDrill(id).length;
    const lvl = { alle: 'Alle', einsteiger: 'Einsteiger', fortgeschritten: 'Fortgeschr.' }[d.level];
    const html = '<section class="detail-head ' + posClass(d) + '">' +
      '<div class="badges">' + posBadges(d) + catBadge(d) + originBadge(d) + (hidden ? '<span class="badge badge-soft">Ausgeblendet</span>' : '') + '</div>' +
      '<h1>' + esc(d.name) + '</h1>' + (d.summary ? '<p class="lead">' + esc(d.summary) + '</p>' : '') +
      '<div class="facts">' + fact('clock', fmtMin(d.duration), 'Dauer') + fact('users', d.minPlayers > 1 ? 'ab ' + d.minPlayers : 'beliebig', 'Spieler') +
      fact('level', lvl, 'Stufe') + fact('goal', d.needsGoalie ? 'nötig' : 'optional', 'Goalie') + '</div></section>' +
      '<div class="action-row">' +
      '<button class="btn btn-primary" type="button" data-action="add-to-draft" data-id="' + d.id + '">' + icon('plus') + 'Zum Training</button>' +
      '<button class="btn fav-toggle' + (fav ? ' is-on' : '') + '" type="button" data-action="toggle-fav" data-id="' + d.id + '" aria-pressed="' + fav + '">' + icon('star') + '<span>' + (fav ? 'Gemerkt' : 'Merken') + '</span></button>' +
      '</div>' +
      (d.video ? videoHtml(d.video) : '') +
      (d.setup ? sectionCard('Aufbau', 'layers', '<p>' + nl2br(d.setup) + '</p>') : '') +
      (d.steps.length ? sectionCard('Ablauf', 'list', htmlList(d.steps, 'ol', 'steps'), posClass(d)) : '') +
      (d.coaching.length ? sectionCard('Coaching-Punkte', 'target', htmlList(d.coaching, 'ul', 'checks')) : '') +
      (d.variations.length ? sectionCard('Varianten', 'refresh', htmlList(d.variations, 'ul', 'bullets')) : '') +
      (d.equipment.length ? sectionCard('Material', 'box', '<p>' + esc(d.equipment.join(', ')) + '</p>') : '') +
      '<a class="btn btn-block" href="' + esc(ytSearch(d)) + '" target="_blank" rel="noopener">' + icon('video') + 'Videos dazu auf YouTube suchen' + icon('external') + '</a>' +
      (usedIn ? '<p class="hint">' + icon('clipboard') + 'Verwendet in ' + plural(usedIn, 'gespeichertem Training', 'gespeicherten Trainings') + '</p>' : '');

    function openMenu() {
      const items = [menuItem('drill-edit', 'edit', d.custom ? 'Bearbeiten' : 'Anpassen', d.custom ? '' : 'Eigene Version dieses Standard-Drills')];
      items.push(menuItem('drill-copy', 'copy', 'Als eigenen Drill kopieren', 'Vorlage für eine Variante'));
      items.push(menuItem('drill-share', 'share', 'Beschreibung teilen', 'Als Text, z. B. für WhatsApp oder Mail'));
      if (d.custom || d.modified) {
        items.push(menuItem('drill-file', 'download', 'Als Datei teilen', 'Andere Coaches importieren sie in den Einstellungen'));
        items.push(menuItem('drill-code', 'code', 'Als Code kopieren', 'Für alle Coaches dauerhaft in js/drills.js'));
      }
      if (d.modified) items.push(menuItem('drill-reset', 'refresh', 'Auf Standard zurücksetzen', 'Deine Anpassungen werden verworfen'));
      if (d.custom) items.push(menuItem('drill-delete', 'trash', 'Löschen', '', true));
      else if (hidden) items.push(menuItem('drill-unhide', 'eye', 'Wieder einblenden'));
      else items.push(menuItem('drill-hide', 'eyeOff', 'Ausblenden', 'Nicht mehr in Liste und Zufalls-Training'));
      openSheet({ title: d.name, body: '<div class="menu-list">' + items.join('') + '</div>' });
    }

    const setHidden = (on) => {
      state.hiddenDrills = state.hiddenDrills.filter((x) => x !== id);
      if (on) state.hiddenDrills.push(id);
      save();
      refresh();
    };

    return {
      title: POSITIONS[sectionOf(d)].label + '-Drill',
      subtitle: CATEGORIES[d.category],
      docTitle: d.name,
      back: '#/drills',
      actions: [{ action: 'drill-menu', icon: 'more', label: 'Weitere Aktionen' }],
      html,
      on: {
        'drill-menu': openMenu,
        'drill-edit': () => go('#/drills/' + id + '/bearbeiten'),
        'drill-copy': () => {
          pendingDrillPrefill = Object.assign(stripDrill(d), { name: d.name + ' (Kopie)' });
          go('#/drills/neu');
        },
        'drill-share': () => shareText(d.name, drillText(d)),
        'drill-file': () => shareOrDownload('drill-' + slug(d.name) + '.json', exportJson('drills', { customDrills: [stripDrill(d)] }), d.name),
        'drill-code': () => showTextSheet('Code für js/drills.js', drillCode(d),
          'So wird der Drill für alle Coaches sichtbar: In deinem GitHub-Repository die Datei <code>js/drills.js</code> öffnen, diesen Code direkt unter der Zeile <code>window.CL_DRILLS = [</code> einfügen und speichern (Commit).' +
          (d.modified ? ' Bei einem angepassten Standard-Drill ersetzt du stattdessen den bestehenden Eintrag mit derselben <code>id</code>.' : '')),
        'drill-reset': async () => {
          const ok = await confirmDialog({ title: 'Auf Standard zurücksetzen?', text: 'Deine Anpassungen an „' + d.name + '“ werden verworfen.', ok: 'Zurücksetzen', danger: true });
          if (!ok) return;
          removeCustomDrill(id);
          save();
          refresh();
          toast('Standard-Version wiederhergestellt');
        },
        'drill-delete': async () => {
          const ok = await confirmDialog({
            title: 'Drill löschen?',
            text: '„' + d.name + '“ wird endgültig gelöscht.' + (usedIn ? ' Er bleibt in ' + plural(usedIn, 'Training', 'Trainings') + ' als Name stehen, ohne Erklärung.' : ''),
            ok: 'Löschen',
            danger: true
          });
          if (!ok) return;
          removeCustomDrill(id);
          state.favorites = state.favorites.filter((x) => x !== id);
          state.hiddenDrills = state.hiddenDrills.filter((x) => x !== id);
          save();
          toast('Drill gelöscht');
          goBack('#/drills');
        },
        'drill-hide': () => {
          setHidden(true);
          toast('Drill ausgeblendet', { action: 'Rückgängig', onAction: () => setHidden(false) });
        },
        'drill-unhide': () => { setHidden(false); toast('Drill wieder eingeblendet'); }
      }
    };
  }

  /* =====================================================================
     5d. Drill erfassen / bearbeiten
     ===================================================================== */
  function videoCheckHtml(val) {
    const v = String(val || '').trim();
    if (!v) return '';
    const p = /^https?:\/\//i.test(v) ? parseVideo(v) : null;
    if (!p) return '<span class="video-check bad">' + icon('warn') + 'Kein gültiger Link – er muss mit https:// beginnen.</span>';
    return '<span class="video-check ok">' + icon('check') + esc(p.label) + ' erkannt</span>';
  }

  function viewDrillForm(id, query) {
    query = query || {};
    const editing = id ? getDrill(id) : null;
    if (id && !editing) return messageView('Drill nicht gefunden', 'Dieser Drill existiert nicht (mehr).', '#/drills');
    let d;
    if (editing) d = editing;
    else if (pendingDrillPrefill) {
      d = normalizeDrill(Object.assign({}, pendingDrillPrefill, { id: 'neu' }));
      pendingDrillPrefill = null;
    } else {
      const pos = POSITIONS[query.pos] ? query.pos : POSITIONS[drillFilter.pos] ? drillFilter.pos : 'alle';
      d = normalizeDrill({ id: 'neu', positions: [pos], category: drillFilter.cat || (pos === 'alle' ? 'team' : 'technik'), duration: 10 });
      d.name = '';
    }
    const opt = (val, label, cur) => '<option value="' + val + '"' + (val === cur ? ' selected' : '') + '>' + esc(label) + '</option>';
    const html = (editing && !editing.custom ? '<div class="notice">' + icon('info') + '<div>Du passt einen Standard-Drill an. Die Änderung gilt nur auf diesem Gerät – „Auf Standard zurücksetzen“ stellt das Original wieder her.</div></div>' : '') +
      '<form class="form" id="drill-form" novalidate>' +
      '<div class="form-error" id="form-error" role="alert" tabindex="-1" hidden></div>' +
      '<section class="form-group"><div class="form-group-head"><h2>Grunddaten</h2></div>' +
      '<label class="field"><span>Name *</span><input name="name" maxlength="120" autocomplete="off" placeholder="z. B. 2-gegen-1 vom Wing" value="' + esc(d.name) + '"></label>' +
      '<fieldset class="field"><legend>Positionen *</legend><div class="chips wrap">' +
      POS_ORDER.map((p) => '<label class="check-chip pos-' + p + '"><input type="checkbox" name="positions" value="' + p + '"' + (d.positions.indexOf(p) >= 0 ? ' checked' : '') + '><span>' + icon(POSITIONS[p].icon) + POSITIONS[p].label + '</span></label>').join('') +
      '</div><small>„Team“ = für die ganze Mannschaft bzw. alle Positionen.</small></fieldset>' +
      '<div class="grid-3">' +
      '<label class="field"><span>Kategorie</span><select name="category">' + CAT_ORDER.map((k) => opt(k, CATEGORIES[k], d.category)).join('') + '</select></label>' +
      '<label class="field"><span>Dauer (Min.)</span><input name="duration" type="number" inputmode="numeric" min="1" max="120" value="' + d.duration + '"></label>' +
      '<label class="field"><span>Stufe</span><select name="level">' + Object.keys(LEVELS).map((k) => opt(k, LEVELS[k], d.level)).join('') + '</select></label>' +
      '</div><div class="grid-2">' +
      '<label class="field"><span>Mindestens Spieler</span><input name="minPlayers" type="number" inputmode="numeric" min="1" max="60" value="' + d.minPlayers + '"></label>' +
      '<label class="switch"><span class="switch-text"><b>Goalie nötig</b><small>Ohne Goalie nicht sinnvoll</small></span><input type="checkbox" name="needsGoalie"' + (d.needsGoalie ? ' checked' : '') + '></label>' +
      '</div></section>' +
      '<section class="form-group"><div class="form-group-head"><h2>Erklärung</h2><p>Pflicht ist eine Erklärung (Kurzbeschreibung, Aufbau oder Ablauf) <b>oder</b> ein Video – gerne beides.</p></div>' +
      '<label class="field"><span>Kurzbeschreibung</span><textarea name="summary" rows="2" maxlength="600" placeholder="Worum geht es in diesem Drill?">' + esc(d.summary) + '</textarea></label>' +
      '<label class="field"><span>Aufbau</span><textarea name="setup" rows="3" maxlength="2000" placeholder="Hütchen, Gruppen, Positionen …">' + esc(d.setup) + '</textarea></label>' +
      '<label class="field"><span>Ablauf</span><textarea name="steps" rows="5" placeholder="Ein Schritt pro Zeile">' + esc(d.steps.join('\n')) + '</textarea><small>Ein Schritt pro Zeile – wird automatisch nummeriert.</small></label>' +
      '<label class="field"><span>Coaching-Punkte</span><textarea name="coaching" rows="3" placeholder="Ein Punkt pro Zeile">' + esc(d.coaching.join('\n')) + '</textarea></label>' +
      '<label class="field"><span>Varianten</span><textarea name="variations" rows="2" placeholder="Eine Variante pro Zeile">' + esc(d.variations.join('\n')) + '</textarea></label>' +
      '</section>' +
      '<section class="form-group"><div class="form-group-head"><h2>Video</h2><p>Link zu YouTube, Vimeo oder einer Videodatei (.mp4). Tipp: Eigene Videos als „nicht gelistet“ auf YouTube hochladen.</p></div>' +
      '<label class="field"><span>Video-Link</span><input name="video" type="url" inputmode="url" autocomplete="off" placeholder="https://youtu.be/…" value="' + esc(d.video) + '"></label>' +
      '<div id="video-check" aria-live="polite">' + videoCheckHtml(d.video) + '</div>' +
      '<label class="field"><span>Suchbegriff für YouTube (optional)</span><input name="search" maxlength="120" placeholder="z. B. lacrosse 2v1 drill" value="' + esc(d.search) + '"></label>' +
      '</section>' +
      '<section class="form-group"><label class="field"><span>Material</span><input name="equipment" placeholder="Bälle, Hütchen, Tor" value="' + esc(d.equipment.join(', ')) + '"><small>Mit Komma trennen</small></label></section>' +
      '<div class="form-actions"><button class="btn" type="button" data-action="form-cancel">Abbrechen</button>' +
      '<button class="btn btn-primary" type="submit">' + icon('check') + 'Speichern</button></div></form>';

    let dirty = false;
    const fallback = editing ? '#/drills/' + editing.id : '#/drills';
    async function leave() {
      if (dirty && !(await confirmDialog({ title: 'Änderungen verwerfen?', text: 'Deine Eingaben gehen verloren.', ok: 'Verwerfen', danger: true }))) return;
      dirty = false;
      goBack(fallback);
    }

    function submit(form) {
      const fd = new FormData(form);
      const data = {
        name: str(fd.get('name'), 120),
        positions: fd.getAll('positions'),
        category: fd.get('category'),
        duration: fd.get('duration'),
        level: fd.get('level'),
        minPlayers: fd.get('minPlayers'),
        needsGoalie: fd.get('needsGoalie') === 'on',
        summary: fd.get('summary'),
        setup: fd.get('setup'),
        steps: lines(fd.get('steps')),
        coaching: lines(fd.get('coaching')),
        variations: lines(fd.get('variations')),
        equipment: String(fd.get('equipment') || '').split(','),
        video: str(fd.get('video'), 500),
        search: fd.get('search')
      };
      const errs = [];
      if (!data.name) errs.push('Bitte einen Namen eingeben.');
      if (!data.positions.length) errs.push('Bitte mindestens eine Position wählen.');
      if (data.video && !safeUrl(data.video)) errs.push('Der Video-Link ist ungültig – er muss mit https:// beginnen.');
      const hasExpl = str(data.summary).length > 0 || str(data.setup).length > 0 || data.steps.length > 0;
      if (!hasExpl && !data.video) errs.push('Jeder Drill braucht eine Erklärung (Kurzbeschreibung, Aufbau oder Ablauf) oder ein Video.');
      const errEl = $('#form-error', form);
      if (errs.length) {
        errEl.innerHTML = errs.map(esc).join('<br>');
        errEl.hidden = false;
        errEl.scrollIntoView({ block: 'center', behavior: 'smooth' });
        errEl.focus({ preventScroll: true });
        return;
      }
      errEl.hidden = true;
      const nd = normalizeDrill(Object.assign(data, { id: editing ? editing.id : 'c-' + uid(), updatedAt: Date.now() }));
      const i = state.customDrills.findIndex((x) => x.id === nd.id);
      if (i >= 0) state.customDrills[i] = nd; else state.customDrills.push(nd);
      rebuildIndex();
      if (!save()) return;
      requestPersistence();
      dirty = false;
      toast(editing ? 'Änderungen gespeichert' : 'Drill gespeichert');
      afterSaveNavigate('#/drills/' + nd.id);
    }

    return {
      title: editing ? (editing.custom ? 'Drill bearbeiten' : 'Drill anpassen') : 'Neuer Drill',
      subtitle: editing ? editing.name : 'Eigener Drill',
      back: fallback,
      html,
      mount(root) {
        const form = $('#drill-form', root);
        form.addEventListener('input', () => { dirty = true; });
        form.addEventListener('submit', (e) => { e.preventDefault(); submit(form); });
        const video = form.elements.video;
        video.addEventListener('input', debounce(() => { $('#video-check', root).innerHTML = videoCheckHtml(video.value); }, 200));
        if (!editing && !d.name) setTimeout(() => { if (!isTouch()) form.elements.name.focus(); }, 50);
      },
      on: {
        'form-cancel': leave,
        'nav-back': leave
      }
    };
  }

  /* =====================================================================
     5e. Zufalls-Training
     ===================================================================== */
  const DUR_CHIPS = [45, 60, 75, 90, 105, 120];

  function genResultHtml(r) {
    return '<section class="result" id="gen-result">' +
      '<div class="result-head"><div><div class="eyebrow">Vorschlag</div><h2>' + esc(r.title) + '</h2>' +
      '<div class="meta"><span>' + icon('clock') + fmtMin(planTotal(r.items)) + '</span><span>' + icon('list') + plural(countDrills(r.items), 'Drill', 'Drills') + '</span>' + focusBadge(r.focus) + '</div></div>' +
      '<button class="btn btn-sm" type="button" data-action="gen-run">' + icon('dice') + 'Neu</button></div>' +
      r.warnings.map((w) => '<div class="notice warn">' + icon('warn') + '<div>' + esc(w) + '</div></div>').join('') +
      mixHtml(r.items) +
      timelineHtml(r.items, { swap: true }) +
      '<p class="hint">' + icon('dice') + 'Auf den Würfel tippen, um einen einzelnen Drill zu tauschen.</p>' +
      '<div class="sticky-actions btn-row"><button class="btn" type="button" data-action="gen-edit">' + icon('edit') + 'Anpassen</button>' +
      '<button class="btn btn-primary" type="button" data-action="gen-save">' + icon('check') + 'Speichern</button></div>' +
      '</section>';
  }

  function viewGenerator() {
    const p = state.genPrefs;
    let root = null;

    const focusCard = (k) => {
      const fi = FOCUS_INFO[k];
      return '<button class="focus-card ' + fi.cls + (p.focus === k ? ' is-active' : '') + '" type="button" data-focus="' + k + '" aria-pressed="' + (p.focus === k) + '"' +
        (k === 'goalie' && !p.goalie ? ' disabled' : '') + '><span class="fi">' + icon(fi.icon) + '</span><b>' + esc(fi.label) + '</b><small>' + esc(fi.text) + '</small></button>';
    };
    const sw = (key, title, text) => '<label class="switch"><span class="switch-text"><b>' + title + '</b><small>' + text + '</small></span>' +
      '<input type="checkbox" data-pref="' + key + '"' + (p[key] ? ' checked' : '') + '></label>';
    const stepper = (key, d, val, less, more) => '<div class="stepper"><button type="button" data-step="' + key + '" data-d="-' + d + '" aria-label="' + less + '">−</button>' +
      '<output id="gen-' + key + '">' + val + '</output><button type="button" data-step="' + key + '" data-d="' + d + '" aria-label="' + more + '">+</button></div>';

    const html = '<section class="card gen-form">' +
      '<div class="gen-row"><span class="label">Dauer</span><div class="dur-row">' + stepper('duration', 5, fmtMin(p.duration), '5 Minuten weniger', '5 Minuten mehr') +
      '<div class="chips">' + DUR_CHIPS.map((m) => '<button class="chip chip-sm' + (p.duration === m ? ' is-active' : '') + '" type="button" data-dur="' + m + '">' + m + '</button>').join('') + '</div></div></div>' +
      '<div class="gen-row"><span class="label">Fokus</span><div class="focus-grid">' + Object.keys(FOCUS_INFO).map(focusCard).join('') + '</div></div>' +
      '<div class="gen-row-inline"><span class="label">Spieler<small>inkl. Goalies</small></span>' + stepper('players', 1, p.players, 'Ein Spieler weniger', 'Ein Spieler mehr') + '</div>' +
      '<div class="gen-row"><span class="label">Stufe</span><div class="segmented">' +
      [['alle', 'Gemischt'], ['einsteiger', 'Einsteiger'], ['fortgeschritten', 'Erfahren']].map((l) => '<button type="button" data-level="' + l[0] + '" class="' + (p.level === l[0] ? 'is-active' : '') + '" aria-pressed="' + (p.level === l[0]) + '">' + l[1] + '</button>').join('') +
      '</div></div>' +
      '<div class="switch-list">' +
      sw('goalie', 'Goalie im Training', 'Drills mit Goalie und Goalie-Stationen einplanen') +
      sw('conditioning', 'Kondition', 'Kurzen Konditionsblock einbauen (ab 50 Min.)') +
      sw('breaks', 'Trinkpause', '3 Minuten Pause bei Trainings ab 75 Min.') +
      sw('preferFavorites', 'Favoriten bevorzugen', 'Gemerkte Drills kommen öfter vor') +
      '</div>' +
      '<button class="btn btn-primary btn-lg btn-block" type="button" data-action="gen-run" id="gen-run">' + icon('dice') + '<span>' + (state.genResult ? 'Neues Training würfeln' : 'Training erstellen') + '</span></button>' +
      '</section>' +
      '<div id="gen-result-wrap">' + (state.genResult ? genResultHtml(state.genResult) : '') + '</div>';

    function sync() {
      $('#gen-duration', root).textContent = fmtMin(p.duration);
      $('#gen-players', root).textContent = p.players;
      $$('[data-dur]', root).forEach((b) => b.classList.toggle('is-active', +b.getAttribute('data-dur') === p.duration));
      $$('[data-focus]', root).forEach((b) => {
        const k = b.getAttribute('data-focus');
        b.classList.toggle('is-active', k === p.focus);
        b.setAttribute('aria-pressed', String(k === p.focus));
        b.disabled = k === 'goalie' && !p.goalie;
      });
      $$('[data-level]', root).forEach((b) => {
        const on = b.getAttribute('data-level') === p.level;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
    }
    function set(key, val) {
      p[key] = val;
      if (key === 'goalie' && !val && p.focus === 'goalie') p.focus = 'balanced';
      saveSoon();
      sync();
    }
    function renderResult(scroll) {
      $('#gen-result-wrap', root).innerHTML = state.genResult ? genResultHtml(state.genResult) : '';
      $('#gen-run span', root).textContent = state.genResult ? 'Neues Training würfeln' : 'Training erstellen';
      const el = $('#gen-result', root);
      if (scroll && el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    function run() {
      const res = GEN.generate(allDrills(), Object.assign({}, p, { favorites: state.favorites, hidden: state.hiddenDrills }));
      state.genResult = normalizeGenResult(res);
      save();
      renderResult(true);
    }
    function swap(itemUid) {
      const r = state.genResult;
      const it = r && r.items.find((x) => x.uid === itemUid);
      const cur = it && getDrill(it.drillId);
      if (!cur) return;
      const used = r.items.filter((x) => x.type === 'drill').map((x) => x.drillId);
      const alt = GEN.suggestReplacement(allDrills(), cur, {
        exclude: used, lane: it.lane, hidden: state.hiddenDrills, players: p.players, goalie: p.goalie, level: p.level
      });
      if (!alt) { toast('Keine passende Alternative gefunden'); return; }
      it.drillId = alt.id;
      it.name = alt.name;
      save();
      renderResult(false);
      const el = $('.tl-item[data-uid="' + cssEsc(itemUid) + '"]', root);
      if (el) el.classList.add('is-new');
    }
    async function toBuilder() {
      const r = state.genResult;
      if (!r) return;
      if (state.draft && state.draft.items.length) {
        const ok = await confirmDialog({
          title: 'Entwurf ersetzen?',
          text: 'Im Baustein-Modus liegt schon ein Entwurf mit ' + plural(state.draft.items.length, 'Element', 'Elementen') + '. Durch diesen Vorschlag ersetzen?',
          ok: 'Ersetzen'
        });
        if (!ok) return;
      }
      state.draft = normalizeDraft({
        title: r.title, date: '', time: state.settings.lastStartTime || '', targetDuration: r.targetDuration,
        focus: r.focus, source: 'zufall', items: cloneItems(r.items)
      });
      save();
      go('#/baustein');
    }
    function openSaveSheet() {
      const r = state.genResult;
      if (!r) return;
      openSheet({
        title: 'Training speichern',
        body: '<form class="form" id="gen-save-form">' +
          '<label class="field"><span>Titel</span><input name="title" maxlength="120" value="' + esc(r.title) + '"></label>' +
          '<div class="grid-2"><label class="field"><span>Datum</span><input type="date" name="date" value="' + todayISO() + '"></label>' +
          '<label class="field"><span>Startzeit</span><input type="time" name="time" value="' + esc(state.settings.lastStartTime) + '"></label></div>' +
          '<button type="submit" hidden></button></form>',
        foot: '<button class="btn" type="button" data-sheet-close>Abbrechen</button>' +
          '<button class="btn btn-primary" type="button" data-save-ok>' + icon('check') + 'Speichern</button>',
        onMount(el) {
          const form = $('#gen-save-form', el);
          let saved = false;
          const doSave = () => {
            if (saved) return;
            saved = true;
            const fd = new FormData(form);
            const t = saveTrainingFromPlan({
              title: str(fd.get('title'), 120) || r.title, date: fd.get('date'), time: fd.get('time'),
              targetDuration: r.targetDuration, focus: r.focus, source: 'zufall', items: cloneItems(r.items)
            });
            state.genResult = null;
            save();
            closeSheet(() => { toast('Training gespeichert'); go('#/trainings/' + t.id); });
          };
          $('[data-save-ok]', el).addEventListener('click', doSave);
          form.addEventListener('submit', (e) => { e.preventDefault(); doSave(); });
        }
      });
    }

    return {
      title: 'Zufalls-Training',
      subtitle: 'Fokus wählen, würfeln, anpassen',
      docTitle: 'Zufall',
      actions: [SETTINGS_ACTION],
      html,
      mount(r) {
        root = r;
        const form = $('.gen-form', root);
        form.addEventListener('click', (e) => {
          const st = e.target.closest('[data-step]');
          if (st) {
            const key = st.getAttribute('data-step');
            const d = +st.getAttribute('data-d');
            if (key === 'duration') set('duration', Math.min(240, Math.max(20, Math.round((p.duration + d) / 5) * 5)));
            else set('players', Math.min(40, Math.max(2, p.players + d)));
            return;
          }
          const dur = e.target.closest('[data-dur]');
          if (dur) { set('duration', +dur.getAttribute('data-dur')); return; }
          const fc = e.target.closest('[data-focus]');
          if (fc && !fc.disabled) { set('focus', fc.getAttribute('data-focus')); return; }
          const lv = e.target.closest('[data-level]');
          if (lv) set('level', lv.getAttribute('data-level'));
        });
        form.addEventListener('change', (e) => {
          const key = e.target.getAttribute('data-pref');
          if (key) set(key, e.target.checked);
        });
      },
      on: {
        'gen-run': run,
        'gen-swap': (el) => swap(el.getAttribute('data-uid')),
        'gen-edit': toBuilder,
        'gen-save': openSaveSheet
      }
    };
  }

  /* =====================================================================
     5f. Baustein-Modus
     ===================================================================== */
  const pickerFilter = { q: '', pos: 'all', cat: '', fav: false };

  /** Dauer in sinnvollen Schritten ändern: unter 10 Min. minutenweise, darüber in 5er-Schritten */
  function stepDur(cur, dir) {
    if (dir > 0) return Math.min(120, cur < 10 ? cur + 1 : cur % 5 ? Math.ceil(cur / 5) * 5 : cur + 5);
    return Math.max(1, cur <= 10 ? cur - 1 : cur % 5 ? Math.floor(cur / 5) * 5 : cur - 5);
  }

  function viewBuilder() {
    const d0 = state.draft || normalizeDraft({ title: '', time: state.settings.lastStartTime || '', targetDuration: state.settings.defaultDuration, items: [] });
    const editingT = d0.editingId ? getTraining(d0.editingId) : null;
    let root = null;
    let activeUid = null;
    const cur = () => state.draft || d0;

    const html = (editingT ? '<div class="notice">' + icon('edit') + '<div>Du bearbeitest <b>' + esc(editingT.title) + '</b>. Speichern überschreibt das Training.</div></div>' : '') +
      '<section class="card">' +
      '<label class="field"><span>Titel</span><input id="b-title" maxlength="120" autocomplete="off" placeholder="' + esc(defaultTitle(d0.date)) + '" value="' + esc(d0.title) + '"></label>' +
      '<div class="grid-3">' +
      '<label class="field"><span>Datum</span><input type="date" id="b-date" value="' + esc(d0.date) + '"></label>' +
      '<label class="field"><span>Start</span><input type="time" id="b-time" value="' + esc(d0.time) + '"></label>' +
      '<label class="field"><span>Ziel (Min.)</span><input type="number" id="b-target" inputmode="numeric" min="0" max="300" step="5" placeholder="–" value="' + (d0.targetDuration || '') + '"></label>' +
      '</div><label class="field"><span>Notizen</span><textarea id="b-notes" rows="2" maxlength="3000" placeholder="Schwerpunkt, Material, Infos ans Team …">' + esc(d0.notes) + '</textarea></label>' +
      '<div class="plan-progress" id="b-progress"></div></section>' +
      '<div class="section-title"><span>Ablauf</span><span id="b-count"></span></div>' +
      '<div id="b-list-wrap"></div>' +
      '<div class="btn-row add-row"><button class="btn" type="button" data-action="b-add-drill">' + icon('plus') + 'Drill</button>' +
      '<button class="btn" type="button" data-action="b-add-block">' + icon('plus') + 'Pause / Block</button></div>' +
      '<div class="form-actions" id="b-actions"></div>';

    const findIdx = (u) => (state.draft ? state.draft.items.findIndex((x) => x.uid === u) : -1);
    function touch() {
      const d = state.draft;
      if (!d) return;
      d.updatedAt = Date.now();
      if (d.items[0]) d.items[0].parallel = false;
      saveSoon();
    }

    function itemHtml(it, offset, isPar, start) {
      const d = it.type === 'drill' ? getDrill(it.drillId) : null;
      const lane = it.lane && POSITIONS[it.lane] ? it.lane : null;
      const cls = it.type === 'block' ? 'is-block' : lane ? 'pos-' + lane : d ? posClass(d) : 'pos-alle';
      const sub = it.type === 'block' ? 'Pause / Block'
        : d ? (lane ? POSITIONS[lane].label : d.positions.map((p) => POSITIONS[p].label).join(', ')) + ' · ' + CATEGORIES[d.category]
          : 'Drill nicht mehr vorhanden';
      return '<li class="b-item ' + cls + (isPar ? ' is-parallel' : '') + '" data-uid="' + it.uid + '">' +
        '<button class="drag-handle" type="button" aria-label="Verschieben: gedrückt halten und ziehen">' + icon('grip') + '</button>' +
        '<div class="b-main" role="button" tabindex="0" data-action="b-item" data-uid="' + it.uid + '">' +
        '<div class="b-time">' + icon(isPar ? 'layers' : 'clock') + (start != null ? fmtHM(start + offset) : offset + '′') + (isPar ? ' · gleichzeitig' : '') + '</div>' +
        '<div class="b-title">' + esc(itemName(it)) + '</div><div class="b-sub">' + esc(sub) + '</div>' +
        (it.note ? '<div class="b-note">' + esc(it.note) + '</div>' : '') + '</div>' +
        '<div class="b-dur"><button type="button" data-action="b-dur" data-uid="' + it.uid + '" data-d="-1" aria-label="Kürzer">−</button>' +
        '<span>' + it.duration + '′</span><button type="button" data-action="b-dur" data-uid="' + it.uid + '" data-d="1" aria-label="Länger">+</button></div></li>';
    }

    function renderProgress() {
      const d = cur();
      const el = $('#b-progress', root);
      const total = planTotal(d.items);
      const target = d.targetDuration;
      const start = parseHM(d.time);
      const end = start != null && total ? ' · Ende ' + fmtHM(start + total) : '';
      if (!target) {
        el.className = 'plan-progress';
        el.innerHTML = '<div class="plan-progress-text"><span>' + fmtMin(total) + ' geplant' + end + '</span><span></span></div>';
        return;
      }
      const diff = target - total;
      el.className = 'plan-progress' + (diff === 0 ? ' is-exact' : diff < 0 ? ' is-over' : '');
      el.innerHTML = '<div class="plan-progress-text"><span>' + total + ' von ' + fmtMin(target) + end + '</span><span>' +
        (diff === 0 ? 'passt genau ✓' : diff > 0 ? 'noch ' + fmtMin(diff) : fmtMin(-diff) + ' zu lang') + '</span></div>' +
        '<div class="bar"><i style="width:' + Math.min(100, (total / target) * 100).toFixed(1) + '%"></i></div>';
    }

    let actionsHtml = null;
    function renderActions() {
      const d = state.draft;
      const has = d && (d.items.length || d.editingId);
      const html = (has ? '<button class="btn" type="button" data-action="b-clear">' + icon(d.editingId ? 'x' : 'trash') + (d.editingId ? 'Verwerfen' : 'Leeren') + '</button>' : '') +
        '<button class="btn btn-primary" type="button" data-action="b-save"' + (d && d.items.length ? '' : ' disabled') + '>' + icon('check') + 'Speichern</button>';
      // Nur bei Änderungen neu aufbauen – sonst geht ein Tipp auf „Speichern“ direkt nach dem Tippen verloren
      const el = $('#b-actions', root);
      if (html === actionsHtml && el.firstChild) return;
      actionsHtml = html;
      el.innerHTML = html;
    }

    function renderList() {
      if (!root) return;
      const d = cur();
      const wrap = $('#b-list-wrap', root);
      if (!d.items.length) {
        wrap.innerHTML = '<div class="empty"><div class="empty-icon">' + icon('blocks') + '</div><h3>Noch keine Bausteine</h3>' +
          '<p>Füge Drills aus der Datenbank sowie Pausen hinzu. Mit dem Griff links an jedem Element änderst du die Reihenfolge.</p></div>';
      } else {
        const start = parseHM(d.time);
        let offset = 0;
        let out = '';
        GEN.groupItems(d.items).forEach((g) => {
          g.items.forEach((it, k) => { out += itemHtml(it, offset, k > 0, start); });
          offset += g.duration;
        });
        wrap.innerHTML = '<ul class="b-list">' + out + '</ul>';
      }
      $('#b-count', root).textContent = d.items.length ? plural(d.items.length, 'Element', 'Elemente') : '';
      renderProgress();
      renderActions();
    }

    function moveTo(u, newIndex) {
      const i = findIdx(u);
      if (i < 0) return;
      const items = state.draft.items;
      const it = items.splice(i, 1)[0];
      it.parallel = false;
      items.splice(Math.max(0, Math.min(items.length, newIndex)), 0, it);
      touch();
      renderList();
    }
    function changeDur(u, dir) {
      const i = findIdx(u);
      if (i < 0) return;
      const it = state.draft.items[i];
      const refocus = document.activeElement && document.activeElement.matches('[data-action="b-dur"]') ? dir : 0;
      it.duration = stepDur(it.duration, dir);
      touch();
      renderList();
      if (refocus) {
        const b = $('[data-action="b-dur"][data-uid="' + cssEsc(u) + '"][data-d="' + refocus + '"]', root);
        if (b) b.focus();
      }
    }
    function removeItem(u) {
      const i = findIdx(u);
      if (i < 0) return;
      const it = state.draft.items.splice(i, 1)[0];
      touch();
      renderList();
      toast('„' + itemName(it) + '“ entfernt', {
        action: 'Rückgängig',
        onAction: () => {
          const d = ensureDraft();
          d.items.splice(Math.min(i, d.items.length), 0, it);
          touch();
          if (currentView === view) renderList();
        }
      });
    }
    function duplicate(u) {
      const i = findIdx(u);
      if (i < 0) return;
      const items = state.draft.items;
      items.splice(i + 1, 0, Object.assign({}, items[i], { uid: 'i' + uid() }));
      touch();
      renderList();
    }
    function swapItem(u) {
      const i = findIdx(u);
      if (i < 0) return;
      const it = state.draft.items[i];
      const curDrill = getDrill(it.drillId);
      if (!curDrill) return;
      const gp = state.genPrefs;
      const alt = GEN.suggestReplacement(allDrills(), curDrill, {
        exclude: state.draft.items.filter((x) => x.type === 'drill').map((x) => x.drillId),
        lane: it.lane, hidden: state.hiddenDrills, players: gp.players, goalie: gp.goalie, level: gp.level
      });
      if (!alt) { toast('Keine passende Alternative gefunden'); return; }
      const prev = { drillId: it.drillId, name: it.name };
      it.drillId = alt.id;
      it.name = alt.name;
      touch();
      renderList();
      toast('Ersetzt durch „' + alt.name + '“', {
        action: 'Rückgängig',
        onAction: () => { Object.assign(it, prev); touch(); if (currentView === view) renderList(); }
      });
    }
    function addBlock(title, dur) {
      ensureDraft().items.push(makeBlockItem(title, dur));
      touch();
      toast('„' + title + '“ hinzugefügt', { duration: 1500 });
    }

    function openItemSheet(u) {
      const i = findIdx(u);
      if (i < 0) return;
      activeUid = u;
      const it = state.draft.items[i];
      const d = it.type === 'drill' ? getDrill(it.drillId) : null;
      const last = i === state.draft.items.length - 1;
      openSheet({
        title: itemName(it),
        body: (d ? (d.summary ? '<p class="muted">' + esc(d.summary) + '</p>' : '') + '<a class="btn btn-sm" href="#/drills/' + d.id + '">' + icon('book') + 'Erklärung ansehen</a>' : '') +
          (it.type === 'block' ? '<label class="field"><span>Titel</span><input id="si-title" maxlength="120" value="' + esc(it.title) + '"></label>' : '') +
          '<div class="gen-row-inline"><span class="label">Dauer</span><div class="stepper"><button type="button" data-si-dur="-1" aria-label="Kürzer">−</button>' +
          '<output id="si-dur">' + fmtMin(it.duration) + '</output><button type="button" data-si-dur="1" aria-label="Länger">+</button></div></div>' +
          '<label class="field"><span>Notiz</span><textarea id="si-note" rows="2" maxlength="500" placeholder="z. B. Gruppe A Attack, Gruppe B Midfield">' + esc(it.note) + '</textarea></label>' +
          (i > 0 ? '<label class="switch"><span class="switch-text"><b>Gleichzeitig wie das Element davor</b><small>Als Station parallel laufen lassen, z. B. Attack und Defense getrennt</small></span>' +
            '<input type="checkbox" id="si-par"' + (it.parallel ? ' checked' : '') + '></label>' : '') +
          '<div class="menu-list">' +
          (d ? menuItem('b-swap', 'dice', 'Ähnlichen Drill vorschlagen', 'Gleiche Kategorie und Position') : '') +
          (i > 0 ? menuItem('b-up', 'up', 'Nach oben') : '') +
          (!last ? menuItem('b-down', 'down', 'Nach unten') : '') +
          menuItem('b-dup', 'copy', 'Duplizieren') +
          menuItem('b-remove', 'trash', 'Entfernen', '', true) + '</div>',
        onMount(el) {
          el.addEventListener('click', (e) => {
            const b = e.target.closest('[data-si-dur]');
            if (!b) return;
            it.duration = stepDur(it.duration, +b.getAttribute('data-si-dur'));
            $('#si-dur', el).textContent = fmtMin(it.duration);
            touch();
          });
          const note = $('#si-note', el);
          note.addEventListener('input', () => { it.note = str(note.value, 500); touch(); });
          const title = $('#si-title', el);
          if (title) title.addEventListener('input', () => { it.title = str(title.value, 120) || 'Block'; touch(); });
          const par = $('#si-par', el);
          if (par) par.addEventListener('change', () => { it.parallel = par.checked; touch(); });
        },
        onClose() { if (currentView === view) renderList(); }
      });
    }

    function openPicker() {
      const f = pickerFilter;
      const countIn = (id) => (state.draft ? state.draft.items.filter((x) => x.drillId === id).length : 0);
      openSheet({
        title: 'Drill hinzufügen',
        tall: true,
        body: '<div class="picker-tools">' +
          '<label class="search">' + icon('search') + '<input type="search" id="pk-q" placeholder="Drill suchen …" autocomplete="off" enterkeyhint="search" aria-label="Drills durchsuchen" value="' + esc(f.q) + '"></label>' +
          '<div class="chips" id="pk-pos">' + posChipsHtml(posCounts(visibleDrills()), f.pos, 'data-pk-pos') + '</div>' +
          '<div class="filter-row"><select class="select" id="pk-cat" aria-label="Kategorie"><option value="">Alle Kategorien</option>' +
          CAT_ORDER.map((k) => '<option value="' + k + '"' + (f.cat === k ? ' selected' : '') + '>' + esc(CATEGORIES[k]) + '</option>').join('') + '</select>' +
          '<button class="chip' + (f.fav ? ' is-active' : '') + '" type="button" id="pk-fav" aria-pressed="' + f.fav + '">' + icon('star') + 'Favoriten</button></div>' +
          '</div><div class="pk-list" id="pk-list"></div>',
        foot: '<button class="btn btn-primary" type="button" data-sheet-close>Fertig</button>',
        onMount(el) {
          const listEl = $('#pk-list', el);
          const renderPk = () => {
            const list = filterDrills(visibleDrills(), { q: f.q, pos: f.pos, cat: f.cat, level: '', fav: f.fav })
              .sort((a, b) => (isFav(b.id) - isFav(a.id)) || byCatName(a, b));
            listEl.innerHTML = list.length ? list.map((d) => {
              const n = countIn(d.id);
              return '<div class="pk-item ' + posClass(d) + '"><div class="pk-main"><b>' + esc(d.name) + '</b><small>' + esc(CATEGORIES[d.category]) + ' · ' + fmtMin(d.duration) +
                (d.minPlayers > 1 ? ' · ab ' + d.minPlayers : '') + (isFav(d.id) ? ' · ★' : '') + '</small></div>' +
                '<span class="pk-count" data-count="' + d.id + '">' + (n ? icon('check') + n : '') + '</span>' +
                '<button class="btn btn-sm pk-add" type="button" data-pk-add="' + d.id + '" aria-label="' + esc(d.name) + ' hinzufügen">' + icon('plus') + '</button></div>';
            }).join('') : '<div class="empty"><h3>Keine Drills gefunden</h3><p>Suche oder Filter anpassen.</p></div>';
          };
          renderPk();
          const q = $('#pk-q', el);
          q.addEventListener('input', debounce(() => { f.q = q.value; renderPk(); }, 150));
          q.addEventListener('keydown', (e) => { if (e.key === 'Enter') q.blur(); });
          $('#pk-pos', el).addEventListener('click', (e) => {
            const b = e.target.closest('[data-pk-pos]');
            if (!b) return;
            f.pos = b.getAttribute('data-pk-pos');
            $$('[data-pk-pos]', el).forEach((x) => { x.classList.toggle('is-active', x === b); x.setAttribute('aria-pressed', String(x === b)); });
            renderPk();
          });
          $('#pk-cat', el).addEventListener('change', (e) => { f.cat = e.target.value; renderPk(); });
          $('#pk-fav', el).addEventListener('click', (e) => {
            f.fav = !f.fav;
            e.currentTarget.classList.toggle('is-active', f.fav);
            e.currentTarget.setAttribute('aria-pressed', String(f.fav));
            renderPk();
          });
          listEl.addEventListener('click', (e) => {
            const b = e.target.closest('[data-pk-add]');
            const d = b && getDrill(b.getAttribute('data-pk-add'));
            if (!d) return;
            ensureDraft().items.push(makeDrillItem(d));
            touch();
            const c = $('[data-count="' + cssEsc(d.id) + '"]', listEl);
            if (c) c.innerHTML = icon('check') + countIn(d.id);
            toast('„' + d.name + '“ hinzugefügt', { duration: 1400 });
          });
        },
        onClose() { if (currentView === view) renderList(); }
      });
    }

    function openBlockSheet() {
      openSheet({
        title: 'Pause / Block hinzufügen',
        body: '<div class="menu-list">' + BLOCK_PRESETS.map((b, i) => '<button class="menu-item" type="button" data-preset="' + i + '">' + icon(b.icon) +
          '<span>' + esc(b.title) + '<small>' + fmtMin(b.duration) + '</small></span>' + icon('plus') + '</button>').join('') + '</div>' +
          '<form class="form-group" id="blk-form"><div class="form-group-head"><h2>Eigener Block</h2></div><div class="grid-2">' +
          '<label class="field"><span>Titel</span><input name="title" maxlength="120" placeholder="z. B. Regelkunde"></label>' +
          '<label class="field"><span>Dauer (Min.)</span><input name="duration" type="number" inputmode="numeric" min="1" max="120" value="10"></label></div>' +
          '<button class="btn btn-block" type="submit">' + icon('plus') + 'Hinzufügen</button></form>',
        onMount(el) {
          el.addEventListener('click', (e) => {
            const b = e.target.closest('[data-preset]');
            if (!b) return;
            const p = BLOCK_PRESETS[+b.getAttribute('data-preset')];
            addBlock(p.title, p.duration);
            closeSheet();
          });
          $('#blk-form', el).addEventListener('submit', (e) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            addBlock(str(fd.get('title'), 120) || 'Block', clampInt(fd.get('duration'), 1, 120, 10));
            closeSheet();
          });
        },
        onClose() { if (currentView === view) renderList(); }
      });
    }

    /* Reihenfolge per Ziehen am Griff ändern (Maus, Finger, Stift) */
    function enableDrag(wrap) {
      wrap.addEventListener('pointerdown', (e) => {
        const handle = e.target.closest('.drag-handle');
        if (!handle || (e.pointerType === 'mouse' && e.button !== 0)) return;
        const li = handle.closest('.b-item');
        const list = li && li.parentElement;
        if (!list) return;
        e.preventDefault();
        const rect = li.getBoundingClientRect();
        const offsetY = e.clientY - rect.top;
        const ph = document.createElement('li');
        ph.className = 'b-placeholder';
        ph.style.height = rect.height + 'px';
        list.insertBefore(ph, li.nextSibling);
        li.classList.add('is-dragging');
        Object.assign(li.style, { position: 'fixed', left: rect.left + 'px', top: rect.top + 'px', width: rect.width + 'px', margin: '0' });
        try { handle.setPointerCapture(e.pointerId); } catch (err) { /* egal */ }
        let y = e.clientY;
        let raf = 0;
        const place = () => {
          li.style.top = (y - offsetY) + 'px';
          let before = null;
          for (const c of Array.from(list.children)) {
            if (c === li || c === ph) continue;
            const r = c.getBoundingClientRect();
            if (y < r.top + r.height / 2) { before = c; break; }
          }
          if (before) { if (ph.nextSibling !== before) list.insertBefore(ph, before); }
          else if (list.lastElementChild !== ph) list.appendChild(ph);
        };
        const tick = () => {
          const dy = y < 130 ? -8 : y > window.innerHeight - 120 ? 8 : 0;
          if (dy) { window.scrollBy(0, dy); place(); }
          raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        const move = (ev) => { y = ev.clientY; place(); };
        const end = () => {
          cancelAnimationFrame(raf);
          handle.removeEventListener('pointermove', move);
          handle.removeEventListener('pointerup', end);
          handle.removeEventListener('pointercancel', end);
          const newIndex = Array.from(list.children).filter((c) => c !== li).indexOf(ph);
          li.classList.remove('is-dragging');
          li.removeAttribute('style');
          ph.remove();
          const u = li.getAttribute('data-uid');
          if (newIndex >= 0 && newIndex !== findIdx(u)) moveTo(u, newIndex);
        };
        handle.addEventListener('pointermove', move);
        handle.addEventListener('pointerup', end);
        handle.addEventListener('pointercancel', end);
      });
    }

    async function saveDraft() {
      const d = state.draft;
      if (!d || !d.items.length) { toast('Füge zuerst Drills hinzu'); return; }
      const wasEditing = !!(d.editingId && getTraining(d.editingId));
      const t = saveTrainingFromPlan(Object.assign({}, d, { title: str(d.title, 120) || defaultTitle(d.date) }), d.editingId);
      state.draft = null;
      save();
      toast(wasEditing ? 'Training aktualisiert' : 'Training gespeichert');
      afterSaveNavigate('#/trainings/' + t.id);
    }
    async function clearDraft() {
      const d = state.draft;
      if (!d) return;
      const ok = await confirmDialog({
        title: d.editingId ? 'Bearbeitung verwerfen?' : 'Entwurf leeren?',
        text: d.editingId ? 'Deine Änderungen gehen verloren. Das gespeicherte Training bleibt unverändert.' : 'Alle Elemente werden aus dem Entwurf entfernt.',
        ok: d.editingId ? 'Verwerfen' : 'Leeren',
        danger: true
      });
      if (!ok) return;
      state.draft = null;
      save();
      refresh();
    }

    const view = {
      title: editingT ? 'Training bearbeiten' : 'Baustein-Modus',
      subtitle: editingT ? editingT.title : 'Training selbst zusammenstellen',
      docTitle: 'Bausteine',
      back: editingT ? '#/trainings/' + editingT.id : undefined,
      actions: [SETTINGS_ACTION],
      html,
      mount(r) {
        root = r;
        renderList();
        const bind = (sel, key, parse) => {
          const inp = $(sel, root);
          const handler = () => {
            const d = ensureDraft();
            const v = parse(inp.value);
            if (d[key] === v) return; // z. B. „change“ beim Verlassen des Feldes nach „input“: nichts neu aufbauen
            d[key] = v;
            touch();
            if (key === 'date') $('#b-title', root).placeholder = defaultTitle(d.date);
            if (key === 'time') renderList();
            else renderProgress();
            renderActions();
          };
          inp.addEventListener('input', handler);
          inp.addEventListener('change', handler);
        };
        bind('#b-title', 'title', (v) => v.slice(0, 120));
        bind('#b-date', 'date', (v) => (/^\d{4}-\d{2}-\d{2}$/.test(v) ? v : ''));
        bind('#b-time', 'time', (v) => (/^\d{1,2}:\d{2}$/.test(v) ? v : ''));
        bind('#b-target', 'targetDuration', (v) => clampInt(v, 0, 300, 0));
        bind('#b-notes', 'notes', (v) => v.slice(0, 3000));
        enableDrag($('#b-list-wrap', root));
      },
      on: {
        'b-add-drill': openPicker,
        'b-add-block': openBlockSheet,
        'b-item': (el) => openItemSheet(el.getAttribute('data-uid')),
        'b-dur': (el) => changeDur(el.getAttribute('data-uid'), +el.getAttribute('data-d')),
        'b-swap': () => swapItem(activeUid),
        'b-up': () => moveTo(activeUid, findIdx(activeUid) - 1),
        'b-down': () => moveTo(activeUid, findIdx(activeUid) + 1),
        'b-dup': () => duplicate(activeUid),
        'b-remove': () => removeItem(activeUid),
        'b-save': saveDraft,
        'b-clear': clearDraft
      }
    };
    return view;
  }

  /* =====================================================================
     5g. Trainings
     ===================================================================== */
  function trainingCard(t, highlight) {
    const d = isoToDate(t.date);
    const L = state.live;
    const running = L && L.trainingId === t.id && !L.done;
    const when = [t.date ? fmtDateShort(t.date) : '', t.time].filter(Boolean).join(' · ');
    return '<article class="t-card' + (highlight ? ' next-card' : '') + '">' +
      '<div class="t-date">' + (d ? '<span><b>' + d.getDate() + '</b><small>' + MON[d.getMonth()] + '</small></span>' : icon('calendar')) + '</div>' +
      '<div class="t-main"><h3><a href="#/trainings/' + t.id + '">' + esc(t.title) + '</a></h3>' +
      '<div class="meta">' + (when ? '<span>' + esc(when) + '</span>' : '') + '<span>' + icon('clock') + fmtMin(planTotal(t.items)) + '</span>' +
      '<span>' + plural(countDrills(t.items), 'Drill', 'Drills') + '</span>' + focusBadge(t.focus) + (running ? '<span class="badge badge-custom">läuft</span>' : '') + '</div>' +
      mixHtml(t.items, true) + '</div>' +
      '<button class="t-play" type="button" data-action="start-live" data-id="' + t.id + '" aria-label="' + esc(t.title) + ' starten">' + icon('play') + '</button></article>';
  }

  function viewTrainings() {
    const today = todayISO();
    const ts = state.trainings.slice();
    const key = (t) => t.date + ' ' + (t.time || '99:99');
    const upcoming = ts.filter((t) => t.date && t.date >= today).sort((a, b) => key(a).localeCompare(key(b)));
    const undated = ts.filter((t) => !t.date).sort((a, b) => b.updatedAt - a.updatedAt);
    const past = ts.filter((t) => t.date && t.date < today).sort((a, b) => key(b).localeCompare(key(a)));
    const section = (title, list) => (list.length ? '<div class="section-title"><span>' + title + '</span><span>' + list.length + '</span></div>' +
      '<div class="t-list">' + list.map((t) => trainingCard(t)).join('') + '</div>' : '');
    const html = ts.length
      ? '<div class="btn-row"><a class="btn" href="#/zufall">' + icon('dice') + 'Zufall</a><a class="btn" href="#/baustein">' + icon('blocks') + 'Bausteine</a></div>' +
        section('Geplant', upcoming) + section('Ohne Datum', undated) + section('Vergangen', past)
      : '<div class="empty"><div class="empty-icon">' + icon('clipboard') + '</div><h3>Noch keine Trainings</h3>' +
        '<p>Lass dir ein Training würfeln oder stelle es aus Bausteinen zusammen.</p>' +
        '<div class="btn-row"><a class="btn" href="#/zufall">' + icon('dice') + 'Zufalls-Training</a><a class="btn btn-primary" href="#/baustein">' + icon('blocks') + 'Baustein-Modus</a></div></div>';
    return {
      title: 'Meine Trainings',
      subtitle: ts.length ? plural(ts.length, 'Training', 'Trainings') + ' auf diesem Gerät' : 'Gespeicherte Pläne',
      docTitle: 'Trainings',
      actions: [SETTINGS_ACTION],
      html
    };
  }

  function trainingText(t) {
    const end = trainingEnd(t);
    const team = str(state.settings.teamName, 60);
    const out = ['🥍 ' + (team ? team + ' – ' : '') + t.title,
      [t.date ? fmtDateLong(t.date) : '', t.time ? t.time + (end ? '–' + end : '') : '', fmtMin(planTotal(t.items))].filter(Boolean).join(' · '), ''];
    const start = parseHM(t.time);
    let off = 0;
    const line = (it) => itemName(it) + ' (' + it.duration + '′)' + (it.note ? ' – ' + it.note : '');
    GEN.groupItems(t.items).forEach((g) => {
      const time = start != null ? fmtHM(start + off) : off + '′';
      if (g.items.length > 1) {
        out.push(time + '  Stationen gleichzeitig (' + fmtMin(g.duration) + '):');
        g.items.forEach((it) => out.push('      • ' + (it.lane ? POSITIONS[it.lane].label + ': ' : '') + line(it)));
      } else out.push(time + '  ' + line(g.items[0]));
      off += g.duration;
    });
    if (t.notes) out.push('', 'Notizen: ' + t.notes);
    return out.join('\n');
  }

  function viewTrainingDetail(id) {
    const t = getTraining(id);
    if (!t) return messageView('Training nicht gefunden', 'Dieses Training existiert nicht (mehr).', '#/trainings');
    const groups = GEN.groupItems(t.items);
    const L = state.live;
    const running = L && L.trainingId === id && !L.done;
    const showExpl = !!state.flags.showExpl;
    const when = t.date ? fmtDateLong(t.date) + (t.time ? ' · ' + t.time : '') : t.time ? 'Start ' + t.time : 'Ohne Datum';
    const html = '<section class="detail-head training-head">' +
      '<div class="badges">' + focusBadge(t.focus) + '<span class="badge badge-soft">' + (t.source === 'zufall' ? 'Zufalls-Training' : 'Baustein-Training') + '</span>' +
      (running ? '<span class="badge badge-custom">läuft</span>' : '') + '</div>' +
      '<h1>' + esc(t.title) + '</h1><p class="lead">' + esc(when) + '</p>' +
      '<div class="facts">' + fact('clock', fmtMin(planTotal(t.items)), 'Dauer') + fact('flag', trainingEnd(t) || '–', 'Ende') +
      fact('list', String(countDrills(t.items)), 'Drills') + fact('layers', String(groups.length), 'Blöcke') + '</div>' +
      mixHtml(t.items) + '</section>' +
      (t.items.length
        ? '<button class="btn btn-primary btn-lg btn-block no-print" type="button" data-action="start-live" data-id="' + id + '">' + icon('play') +
          (running ? 'Weiter (Block ' + (Math.min(L.index, groups.length - 1) + 1) + ' von ' + groups.length + ')' : 'Training starten') + '</button>'
        : '<div class="notice warn">' + icon('warn') + '<div>Dieses Training hat noch keine Elemente.</div></div>') +
      (running ? '<a class="resume-link no-print" href="#/live/' + id + '" data-action="live-restart">Von vorne beginnen</a>' : '') +
      '<div class="btn-row no-print"><button class="btn" type="button" data-action="t-edit">' + icon('edit') + 'Bearbeiten</button>' +
      '<button class="btn" type="button" data-action="t-share">' + icon('share') + 'Teilen</button></div>' +
      (t.notes ? sectionCard('Notizen', 'note', '<p>' + nl2br(t.notes) + '</p>', 'notes') : '') +
      '<div class="section-title"><span>Ablauf</span><label class="mini-switch no-print"><input type="checkbox" id="expl-toggle"' + (showExpl ? ' checked' : '') + '>Erklärungen</label></div>' +
      '<div id="t-timeline" class="' + (showExpl ? 'show-expl' : '') + '">' + timelineHtml(t.items, { time: t.time, expl: true }) + '</div>' +
      '<p class="print-only small">Erstellt mit dem Trainingsplaner · ' + esc(state.settings.teamName) + '</p>';

    function doPrint(withExpl) {
      const tl = $('#t-timeline');
      if (!tl) return;
      const before = tl.classList.contains('show-expl');
      tl.classList.toggle('show-expl', withExpl);
      const restore = () => { tl.classList.toggle('show-expl', before); window.removeEventListener('afterprint', restore); };
      window.addEventListener('afterprint', restore);
      setTimeout(() => window.print(), 60);
    }

    return {
      title: 'Training',
      subtitle: t.date ? fmtDateShort(t.date) + (t.time ? ' · ' + t.time : '') : 'Ohne Datum',
      docTitle: t.title,
      back: '#/trainings',
      actions: [{ action: 't-menu', icon: 'more', label: 'Weitere Aktionen' }],
      html,
      mount(root) {
        const cb = $('#expl-toggle', root);
        cb.addEventListener('change', () => {
          state.flags.showExpl = cb.checked;
          saveSoon();
          $('#t-timeline', root).classList.toggle('show-expl', cb.checked);
        });
      },
      on: {
        'live-restart': () => { state.live = null; save(); go('#/live/' + id); },
        't-edit': async () => {
          const dr = state.draft;
          if (dr && dr.editingId !== id && (dr.items.length || dr.editingId)) {
            const ok = await confirmDialog({
              title: 'Entwurf verwerfen?',
              text: 'Im Baustein-Modus liegt ein ungespeicherter Entwurf' + (dr.items.length ? ' mit ' + plural(dr.items.length, 'Element', 'Elementen') : '') + '. Verwerfen und dieses Training bearbeiten?',
              ok: 'Verwerfen & bearbeiten',
              danger: true
            });
            if (!ok) return;
          }
          if (!state.draft || state.draft.editingId !== id) {
            state.draft = normalizeDraft(Object.assign({}, t, { editingId: id, items: t.items.map((x) => Object.assign({}, x)) }));
          }
          save();
          go('#/baustein');
        },
        't-share': () => shareText(t.title, trainingText(t)),
        't-menu': () => openSheet({
          title: t.title,
          body: '<div class="menu-list">' + menuItem('t-print', 'print', 'Drucken / als PDF') +
            menuItem('t-dup', 'copy', 'Duplizieren', 'Als Vorlage für ein neues Training') +
            menuItem('t-file', 'download', 'Als Datei teilen', 'Andere Coaches importieren sie in den Einstellungen') +
            menuItem('t-delete', 'trash', 'Löschen', '', true) + '</div>'
        }),
        't-print': () => openSheet({
          title: 'Drucken / PDF',
          body: '<p class="small muted">Tipp: Im Druckdialog „Als PDF sichern“ wählen, um den Plan zu verschicken.</p><div class="menu-list">' +
            menuItem('print-short', 'list', 'Kurzer Ablauf', 'Nur Zeiten und Drills') +
            menuItem('print-long', 'book', 'Mit Erklärungen', 'Inklusive Aufbau, Ablauf und Coaching-Punkten') + '</div>'
        }),
        'print-short': () => doPrint(false),
        'print-long': () => doPrint(true),
        't-dup': () => {
          const now = Date.now();
          const copy = normalizeTraining(Object.assign({}, t, { id: 't-' + uid(), title: t.title + ' (Kopie)', date: '', items: cloneItems(t.items), createdAt: now, updatedAt: now }));
          state.trainings.push(copy);
          save();
          toast('Training dupliziert');
          go('#/trainings/' + copy.id);
        },
        't-file': () => {
          const ids = Array.from(new Set(t.items.filter((x) => x.type === 'drill').map((x) => x.drillId)));
          const custom = ids.map(getDrill).filter((d) => d && (d.custom || d.modified)).map(stripDrill);
          shareOrDownload('training-' + slug(t.title) + '.json', exportJson('training', { trainings: [t], customDrills: custom }), t.title);
        },
        't-delete': async () => {
          const ok = await confirmDialog({ title: 'Training löschen?', text: '„' + t.title + '“ wird endgültig gelöscht.', ok: 'Löschen', danger: true });
          if (!ok) return;
          state.trainings = state.trainings.filter((x) => x.id !== id);
          if (state.live && state.live.trainingId === id) state.live = null;
          if (state.draft && state.draft.editingId === id) state.draft.editingId = null;
          save();
          toast('Training gelöscht');
          goBack('#/trainings');
        }
      }
    };
  }

  /* =====================================================================
     5h. Live-Modus: Timer für das Training auf dem Platz
     ===================================================================== */
  let audioCtx = null;
  function unlockAudio() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!audioCtx && AC) audioCtx = new AC();
      if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    } catch (e) { audioCtx = null; }
  }
  function signal() {
    if (state.settings.sound && audioCtx) {
      try {
        [0, 0.32, 0.64].forEach((t, i) => {
          const o = audioCtx.createOscillator();
          const g = audioCtx.createGain();
          const st = audioCtx.currentTime + t;
          o.type = 'sine';
          o.frequency.value = i === 2 ? 1175 : 880;
          g.gain.setValueAtTime(0.0001, st);
          g.gain.exponentialRampToValueAtTime(0.4, st + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, st + 0.26);
          o.connect(g);
          g.connect(audioCtx.destination);
          o.start(st);
          o.stop(st + 0.3);
        });
      } catch (e) { /* egal */ }
    }
    if (state.settings.sound && navigator.vibrate) {
      try { navigator.vibrate([220, 120, 220, 120, 400]); } catch (e) { /* egal */ }
    }
  }

  let wakeLock = null;
  async function keepAwake(on) {
    try {
      if (on && !wakeLock && 'wakeLock' in navigator && document.visibilityState === 'visible') {
        wakeLock = await navigator.wakeLock.request('screen');
        wakeLock.addEventListener('release', () => { wakeLock = null; });
      } else if (!on && wakeLock) {
        const w = wakeLock;
        wakeLock = null;
        await w.release();
      }
    } catch (e) { wakeLock = null; }
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && currentView && currentView.isLive && state.live && state.live.running) keepAwake(true);
  });

  function viewLive(id) {
    const t = getTraining(id);
    if (!t) return messageView('Training nicht gefunden', 'Dieses Training existiert nicht (mehr).', '#/trainings');
    const groups = GEN.groupItems(t.items);
    if (!groups.length) return messageView('Keine Elemente', 'Dieses Training hat noch keine Elemente.', '#/trainings/' + id);
    if (!state.live || state.live.trainingId !== id) {
      state.live = { trainingId: id, index: 0, running: false, startedAt: 0, elapsed: 0, alerted: false, done: false };
      save();
    }
    const L = state.live;
    if (L.index >= groups.length) L.index = groups.length - 1;
    let root = null;
    let liveEl = null;
    let timer = 0;

    const elapsed = () => L.elapsed + (L.running ? Date.now() - L.startedAt : 0);
    const groupMs = () => groups[L.index].duration * 60000;
    const restMin = () => groups.slice(L.index + 1).reduce((s, g) => s + g.duration, 0);

    function explBlock(d, open) {
      return '<details class="live-info"' + (open ? ' open' : '') + ' data-expl><summary>' + icon('book') + 'Erklärung</summary><div class="expl">' + drillExplHtml(d) + '</div></details>';
    }
    function stationHtml(it) {
      const d = it.type === 'drill' ? getDrill(it.drillId) : null;
      const lane = it.lane && POSITIONS[it.lane] ? it.lane : d ? sectionOf(d) : null;
      return '<details class="live-station' + (lane ? ' pos-' + lane : '') + '"><summary>' + (lane ? '<span class="badge">' + POSITIONS[lane].label + '</span>' : '') +
        '<span>' + esc(itemName(it)) + ' · ' + it.duration + '′</span></summary><div class="expl">' + (it.note ? '<p><b>Notiz:</b> ' + esc(it.note) + '</p>' : '') +
        (d ? drillExplHtml(d) : '') + '</div></details>';
    }

    function renderDone() {
      keepAwake(false);
      liveEl.className = 'live';
      liveEl.innerHTML = '<div class="live-top"><button class="icon-btn" type="button" data-action="live-exit" aria-label="Schliessen">' + icon('x') + '</button></div>' +
        '<div class="live-done"><div class="done-icon">' + icon('check') + '</div><h1>Training beendet!</h1>' +
        '<p>Stark, Coach. ' + esc(t.title) + ' · ' + fmtMin(planTotal(t.items)) + '</p>' +
        '<div class="btn-row"><button class="btn" type="button" data-action="live-again">' + icon('refresh') + 'Nochmal</button>' +
        '<button class="btn btn-primary" type="button" data-action="live-finish">' + icon('check') + 'Fertig</button></div></div>';
    }

    function renderBlock() {
      if (L.done) { renderDone(); return; }
      const g = groups[L.index];
      const par = g.items.length > 1;
      const it = g.items[0];
      const d = !par && it.type === 'drill' ? getDrill(it.drillId) : null;
      const sec = d ? (it.lane && POSITIONS[it.lane] ? it.lane : sectionOf(d)) : null;
      const cat = par ? 'Stationen gleichzeitig' : it.type === 'block' ? 'Pause / Block' : d ? POSITIONS[sec].label + ' · ' + CATEGORIES[d.category] : 'Drill';
      const next = groups[L.index + 1];
      const nextName = next ? (next.items.length > 1 ? 'Stationen: ' + next.items.map(itemName).join(' / ') : itemName(next.items[0])) : '';
      liveEl.innerHTML = '<div class="live-top"><button class="icon-btn" type="button" data-action="live-exit" aria-label="Live-Modus verlassen">' + icon('x') + '</button>' +
        '<div class="live-progress"><div class="live-progress-text"><span>Block ' + (L.index + 1) + ' von ' + groups.length + '</span><span id="live-rest"></span></div>' +
        '<div class="bar"><i style="width:' + ((L.index / groups.length) * 100).toFixed(1) + '%"></i></div></div></div>' +
        '<div class="live-scroll"><div class="live-inner">' +
        '<div class="live-cat">' + esc(cat) + '</div>' +
        '<h1 class="live-title">' + esc(par ? g.items.map(itemName).join(' · ') : itemName(it)) + '</h1>' +
        '<div class="live-timer" id="live-timer" role="timer" aria-live="off"></div>' +
        '<div class="live-sub" id="live-sub"></div>' +
        '<div class="live-controls">' +
        '<button type="button" data-action="live-prev" aria-label="Vorheriger Block"' + (L.index === 0 ? ' disabled' : '') + '>' + icon('prev') + '</button>' +
        '<button class="live-play" type="button" data-action="live-toggle" id="live-play" aria-label="Start / Pause"></button>' +
        '<button type="button" data-action="live-next" aria-label="' + (next ? 'Nächster Block' : 'Training beenden') + '">' + icon('next') + '</button></div>' +
        '<div class="live-adjust"><button type="button" data-action="live-adj" data-d="-1" aria-label="Eine Minute weniger">' + icon('minus') + '1 Min.</button>' +
        '<button type="button" data-action="live-reset">' + icon('refresh') + 'Neu</button>' +
        '<button type="button" data-action="live-adj" data-d="1" aria-label="Eine Minute mehr">' + icon('plus') + '1 Min.</button></div>' +
        (!par && it.note ? '<div class="live-note">' + esc(it.note) + '</div>' : '') +
        (par ? '<div class="live-stations">' + g.items.map(stationHtml).join('') + '</div>' : d ? explBlock(d, !!state.flags.liveExplOpen) : '') +
        '</div></div>' +
        '<div class="live-next">' + (next ? icon('next') + '<span>Danach: <b>' + esc(nextName) + '</b> · ' + fmtMin(next.duration) + '</span>' : icon('flag') + '<span>Letzter Block</span>') + '</div>';
      const ex = $('[data-expl]', liveEl);
      if (ex) ex.addEventListener('toggle', () => { state.flags.liveExplOpen = ex.open; saveSoon(); });
      tick();
    }

    function tick() {
      if (L.done || !liveEl) return;
      const rem = groupMs() - elapsed();
      const over = rem < 0;
      const tEl = $('#live-timer', liveEl);
      if (!tEl) return;
      tEl.textContent = over ? '+' + fmtClock(-rem, true) : fmtClock(rem, false);
      liveEl.className = 'live' + (L.running ? '' : ' is-paused') + (over ? ' is-over' : '');
      $('#live-sub', liveEl).textContent = over ? 'Zeit abgelaufen – weiter zum nächsten Block' : L.running ? 'läuft' : elapsed() > 0 ? 'pausiert' : 'Bereit – Start drücken';
      const play = $('#live-play', liveEl);
      const want = L.running ? 'pause' : 'play';
      if (play.getAttribute('data-icon') !== want) { play.setAttribute('data-icon', want); play.innerHTML = icon(want); }
      const restAll = Math.max(0, Math.ceil(Math.max(0, rem) / 60000)) + restMin();
      const endAt = new Date(Date.now() + Math.max(0, rem) + restMin() * 60000);
      $('#live-rest', liveEl).textContent = 'noch ' + restAll + ' Min. · Ende ' + pad(endAt.getHours()) + ':' + pad(endAt.getMinutes());
      if (over && L.running && !L.alerted) {
        L.alerted = true;
        save();
        signal();
      }
    }

    function persist() { save(); tick(); }
    function toggle() {
      unlockAudio();
      if (L.running) { L.elapsed = elapsed(); L.running = false; keepAwake(false); }
      else { L.startedAt = Date.now(); L.running = true; keepAwake(true); }
      persist();
    }
    function goTo(index) {
      if (index < 0) return;
      if (index >= groups.length) {
        L.done = true;
        L.running = false;
        save();
        renderDone();
        return;
      }
      L.index = index;
      L.elapsed = 0;
      L.startedAt = Date.now();
      L.alerted = false;
      save();
      renderBlock();
      const sc = $('.live-scroll', liveEl);
      if (sc) sc.scrollTop = 0;
    }
    function adjust(min) {
      // +1 Min. = mehr Restzeit, −1 Min. = weniger Restzeit
      L.elapsed -= min * 60000;
      if (groupMs() - elapsed() > 0) L.alerted = false;
      persist();
    }
    function exit() {
      if (L.running) { L.elapsed = elapsed(); L.running = false; }
      save();
      goBack('#/trainings/' + id);
    }

    const view = {
      isLive: true,
      fullscreen: true,
      title: t.title,
      docTitle: 'Live · ' + t.title,
      html: '<div class="live" id="live"></div>',
      mount(r) {
        root = r;
        liveEl = $('#live', root);
        if (L.done) renderDone(); else renderBlock();
        timer = setInterval(tick, 250);
        if (L.running) keepAwake(true);
      },
      cleanup() {
        clearInterval(timer);
        keepAwake(false);
        liveEl = null;
      },
      onKey(e) {
        const tag = e.target && e.target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        if (e.key === ' ' && !(tag === 'BUTTON' || tag === 'SUMMARY')) { e.preventDefault(); if (!L.done) toggle(); }
        else if (e.key === 'ArrowRight' && !L.done) { e.preventDefault(); goTo(L.index + 1); }
        else if (e.key === 'ArrowLeft' && !L.done) { e.preventDefault(); goTo(L.index - 1); }
        else if (e.key === 'Escape') { e.preventDefault(); exit(); }
      },
      on: {
        'live-toggle': toggle,
        'live-next': () => goTo(L.index + 1),
        'live-prev': () => goTo(L.index - 1),
        'live-adj': (el) => adjust(+el.getAttribute('data-d')),
        'live-reset': () => { L.elapsed = 0; L.startedAt = Date.now(); L.alerted = false; persist(); },
        'live-exit': exit,
        'live-again': () => {
          Object.assign(L, { index: 0, running: false, startedAt: 0, elapsed: 0, alerted: false, done: false });
          save();
          renderBlock();
        },
        'live-finish': () => {
          state.live = null;
          save();
          goBack('#/trainings/' + id);
        }
      }
    };
    return view;
  }

  /* =====================================================================
     5i. Playbook: Spielzüge, Whiteboard, geteilte Spielzüge
     ===================================================================== */
  const BOARD_UI = { icon, esc, openSheet, closeSheet, toast, confirm: confirmDialog };
  const TYPE_ORDER = Object.keys(PLAY_TYPES);
  const playFilter = { q: '', type: '' };
  let pendingPlayPrefill = null;

  const sideBadge = (p) => '<span class="badge ' + SIDES[p.side].cls + '">' + icon(SIDES[p.side].icon) + esc(SIDES[p.side].label) + '</span>';
  const typeBadge = (p) => '<span class="badge badge-soft">' + esc(PLAY_TYPES[p.type]) + '</span>';
  const playOrigin = (p) => (p.custom ? '<span class="badge badge-custom">Eigener Spielzug</span>' : '');
  const byType = (a, b) => TYPE_ORDER.indexOf(a.type) - TYPE_ORDER.indexOf(b.type) || byName(a, b);

  function playCard(p) {
    return '<a class="play-card ' + SIDES[p.side].cls + '" href="#/spielzug/' + esc(p.id) + '">' +
      '<span class="play-thumb">' + BOARD.toSvg(p.board, { thumb: true, label: 'Skizze: ' + p.name }) + '</span>' +
      '<span class="play-body"><span class="badges">' + sideBadge(p) + typeBadge(p) + playOrigin(p) + '</span>' +
      '<span class="play-name">' + esc(p.name) + '</span>' + (p.summary ? '<span class="play-sum">' + esc(p.summary) + '</span>' : '') +
      '<span class="meta"><span>' + icon('layers') + plural(p.board.layers.length, 'Schritt', 'Schritte') + '</span>' +
      (p.video ? '<span class="has-video">' + icon('video') + 'Video</span>' : '') + '</span></span></a>';
  }

  function filterPlays(side, f) {
    const words = norm(f.q).trim().split(/\s+/).filter(Boolean);
    return playList.filter((p) => {
      if (side !== 'all' && p.side !== side) return false;
      if (f.type && p.type !== f.type) return false;
      if (!words.length) return true;
      const hay = norm([p.name, p.summary, SIDES[p.side].label, PLAY_TYPES[p.type], p.keys.join(' '), p.mistakes.join(' '),
        p.board.layers.map((l) => l.name + ' ' + l.note).join(' ')].join(' '));
      return words.every((w) => hay.indexOf(w) >= 0);
    });
  }

  function viewPlaybook(side) {
    const f = playFilter;
    const all = side === 'all';
    const cnt = (s) => playList.filter((p) => p.side === s).length;
    const types = TYPE_ORDER.filter((t) => playList.some((p) => (all || p.side === side) && p.type === t));
    if (f.type && types.indexOf(f.type) < 0) f.type = '';
    let html = '';
    if (all) {
      html += '<section class="hero pb-hero">' + FIELD + '<div class="hero-logo">' + logo() + '</div><div class="hero-text">' +
        '<div class="hero-kicker">Playbook · ' + esc(state.settings.teamName) + '</div><h2>So spielen wir</h2></div></section>' +
        '<div class="mode-grid">' +
        modeCard('#/playbook/attack', 'mode-rnd', 'bolt', 'Attack', plural(cnt('attack'), 'Spielzug', 'Spielzüge') + ' · Aufstellungen, Dodges, Überzahl') +
        modeCard('#/playbook/defense', 'mode-blk', 'shield', 'Defense', plural(cnt('defense'), 'Spielzug', 'Spielzüge') + ' · Grundstellung, Slides, Clear') +
        modeCard('#/whiteboard', 'mode-wb', 'board', 'Whiteboard', 'Taktiktafel mit Ebenen – zeichnen, Schritt für Schritt zeigen, erklären') +
        '</div>';
    }
    html += '<div class="pb-filter">' +
      '<label class="search">' + icon('search') + '<input type="search" id="pb-q" placeholder="Spielzug suchen …" autocomplete="off" enterkeyhint="search" aria-label="Spielzüge durchsuchen" value="' + esc(f.q) + '"></label>' +
      '<div class="chips" id="pb-types">' + [''].concat(types).map((t) => '<button class="chip chip-sm' + (f.type === t ? ' is-active' : '') + '" type="button" data-ptype="' + t + '" aria-pressed="' + (f.type === t) + '">' +
        esc(t ? PLAY_TYPES[t] : 'Alle Arten') + '</button>').join('') + '</div></div>' +
      '<div id="pb-results" aria-live="polite"></div>' +
      '<a class="fab" href="#/spielzug/neu' + (all ? '' : '?side=' + side) + '" aria-label="Eigenen Spielzug erstellen" title="Eigenen Spielzug erstellen">' + icon('plus') + '</a>';

    let resultsEl = null;
    function renderResults() {
      const list = filterPlays(side, f);
      let out = '';
      if (!list.length) {
        out = '<div class="empty"><div class="empty-icon">' + icon('search') + '</div><h3>Keine Spielzüge gefunden</h3>' +
          '<p>Passe die Suche an – oder zeichne einen eigenen Spielzug.</p><div class="btn-row">' +
          '<button class="btn" type="button" data-action="pb-reset">Filter zurücksetzen</button>' +
          '<a class="btn btn-primary" href="#/spielzug/neu">' + icon('plus') + 'Eigener Spielzug</a></div></div>';
      } else if (all) {
        ['attack', 'defense'].forEach((s) => {
          const g = list.filter((p) => p.side === s).sort(byType);
          if (!g.length) return;
          out += '<section class="drill-group"><div class="group-head ' + SIDES[s].cls + '"><span class="dot"></span><h2>' + SIDES[s].label + '</h2><span class="count">' + g.length + '</span></div>' +
            '<div class="play-list">' + g.map(playCard).join('') + '</div></section>';
        });
      } else {
        TYPE_ORDER.forEach((t) => {
          const g = list.filter((p) => p.type === t).sort(byName);
          if (!g.length) return;
          out += '<section class="drill-group"><div class="group-head ' + SIDES[side].cls + '"><span class="dot"></span><h2>' + esc(PLAY_TYPES[t]) + '</h2><span class="count">' + g.length + '</span></div>' +
            '<div class="play-list">' + g.map(playCard).join('') + '</div></section>';
        });
      }
      resultsEl.innerHTML = out;
    }

    return {
      title: all ? 'Playbook' : SIDES[side].label + ' · Playbook',
      docTitle: all ? 'Playbook' : SIDES[side].label,
      tab: all ? 'pb-all' : 'pb-' + side,
      actions: [SETTINGS_ACTION],
      html,
      mount(root) {
        resultsEl = $('#pb-results', root);
        renderResults();
        const q = $('#pb-q', root);
        q.addEventListener('input', debounce(() => { f.q = q.value; renderResults(); }, 150));
        q.addEventListener('keydown', (e) => { if (e.key === 'Enter') q.blur(); });
        $('#pb-types', root).addEventListener('click', (e) => {
          const b = e.target.closest('[data-ptype]');
          if (!b) return;
          f.type = b.getAttribute('data-ptype');
          $$('[data-ptype]', root).forEach((x) => {
            const on = x === b;
            x.classList.toggle('is-active', on);
            x.setAttribute('aria-pressed', String(on));
          });
          renderResults();
        });
      },
      on: {
        'pb-reset': () => { Object.assign(f, { q: '', type: '' }); refresh(); }
      }
    };
  }

  /* ---------- Spielzug: Anzeige, Teilen ---------- */
  function legendHtml() {
    const sw = (inner) => '<svg viewBox="0 0 30 14" width="45" height="21" aria-hidden="true" focusable="false"><rect width="30" height="14" rx="3" fill="#2a7a4b"/>' + inner + '</svg>';
    const head = (c) => '<path d="M26 7l-4-2.6v5.2z" fill="' + c + '"/>';
    const rows = [
      [sw('<circle cx="15" cy="7" r="4.6" fill="#1d5fd1" stroke="#fff"/>'), 'Unser Team'],
      [sw('<rect x="10.5" y="2.5" width="9" height="9" rx="2" fill="#d7372b" stroke="#fff"/>'), 'Gegner'],
      [sw('<circle cx="15" cy="7" r="4.6" fill="#1d5fd1" stroke="#ffd23f" stroke-width="1.6"/>'), 'Goalie (G)'],
      [sw('<circle cx="15" cy="7" r="2.2" fill="#ff9f1c" stroke="#3b2300" stroke-width=".6"/>'), 'Ball'],
      [sw('<path d="M4 7h18" stroke="#fff" stroke-width="1.4"/>' + head('#fff')), 'Laufweg'],
      [sw('<path d="M4 7h18" stroke="#ffd23f" stroke-width="1.4" stroke-dasharray="3 2.4"/>' + head('#ffd23f')), 'Pass'],
      [sw('<path d="M4 7c2-3 3 3 5 0s3 3 5 0 3 3 5 0" fill="none" stroke="#fff" stroke-width="1.4"/><path d="M19 7h3" stroke="#fff" stroke-width="1.4"/>' + head('#fff')), 'Dodge (mit Ball)'],
      [sw('<path d="M4 7h20M24 2.5v9" stroke="#fff" stroke-width="1.6"/>'), 'Block (Pick)'],
      [sw('<path d="M4 7h18" stroke="#ff5247" stroke-width="1.4"/>' + head('#ff5247')), 'Gegner bewegt sich / Schuss']
    ];
    return '<details class="card pb-legend"><summary>' + icon('info') + '<span>Legende: Symbole und Pfeile</span>' + icon('down', 'chev') + '</summary>' +
      '<div class="pb-legend-grid">' + rows.map((r) => '<div>' + r[0] + '<span>' + esc(r[1]) + '</span></div>').join('') + '</div>' +
      '<p class="small muted">Das Gegnertor ist immer oben, unser Tor unten. Wir greifen also immer nach oben an.</p></details>';
  }

  function playDetailHtml(p, o) {
    o = o || {};
    const layers = p.board.layers;
    return '<section class="detail-head ' + SIDES[p.side].cls + '"><div class="badges">' + sideBadge(p) + typeBadge(p) + playOrigin(p) +
      (o.shared ? '<span class="badge badge-custom">Geteilt</span>' : '') + '</div>' +
      '<h1>' + esc(p.name) + '</h1>' + (p.summary ? '<p class="lead">' + nl2br(p.summary) + '</p>' : '') + '</section>' +
      '<section class="card pb-board-card ' + SIDES[p.side].cls + '"><div class="pb-viewer"></div>' +
      '<div class="btn-row"><button class="btn" type="button" data-action="pb-full">' + icon('expand') + 'Vollbild</button>' +
      '<button class="btn" type="button" data-action="pb-wb">' + icon('board') + 'Im Whiteboard öffnen</button></div></section>' +
      (layers.length > 1 || layers.some((l) => l.note)
        ? sectionCard('Ablauf Schritt für Schritt', 'list', '<ol class="steps pb-steps">' + layers.map((l, i) =>
          '<li><button class="pb-step" type="button" data-action="pb-step" data-i="' + i + '"><b>' + esc(l.name) + '</b>' + (l.note ? '<span>' + esc(l.note) + '</span>' : '') + '</button></li>').join('') + '</ol>', SIDES[p.side].cls)
        : '') +
      (p.keys.length ? sectionCard('Darauf achten', 'target', htmlList(p.keys, 'ul', 'checks')) : '') +
      (p.mistakes.length ? sectionCard('Häufige Fehler', 'warn', htmlList(p.mistakes, 'ul', 'bullets')) : '') +
      (p.video ? videoHtml(p.video) : '') +
      '<a class="btn btn-block" href="' + esc(ytSearch({ search: p.search, name: p.name })) + '" target="_blank" rel="noopener">' + icon('video') + 'Videos dazu auf YouTube suchen' + icon('external') + '</a>' +
      legendHtml();
  }

  function playText(p) {
    const out = ['🥍 ' + p.name, SIDES[p.side].label + ' · ' + PLAY_TYPES[p.type]];
    if (p.summary) out.push('', p.summary);
    const ls = p.board.layers;
    if (ls.length) out.push('', 'Ablauf:', ...ls.map((l, i) => (i + 1) + '. ' + l.name + (l.note ? ': ' + l.note : '')));
    if (p.keys.length) out.push('', 'Darauf achten:', ...p.keys.map((s) => '• ' + s));
    if (p.mistakes.length) out.push('', 'Häufige Fehler:', ...p.mistakes.map((s) => '• ' + s));
    if (p.video) out.push('', 'Video: ' + p.video);
    return out.join('\n');
  }

  function stripPlay(p) {
    const o = normalizePlay(p);
    return {
      id: o.id, name: o.name, side: o.side, type: o.type, level: o.level, summary: o.summary,
      keys: o.keys, mistakes: o.mistakes, video: o.video, search: o.search, board: BOARD.strip(o.board)
    };
  }
  function playCode(p) {
    return '    ' + JSON.stringify(stripPlay(p), null, 2).replace(/\n/g, '\n    ') + ',\n';
  }

  /* Spielzug als Link (komprimiert im Link selbst, kein Server nötig) */
  const b64url = (bytes) => {
    let s = '';
    for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  };
  const unb64url = (s) => {
    const b = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
    const out = new Uint8Array(b.length);
    for (let i = 0; i < b.length; i++) out[i] = b.charCodeAt(i);
    return out;
  };
  async function packPlay(p) {
    const bytes = new TextEncoder().encode(JSON.stringify(stripPlay(p)));
    if (window.CompressionStream) {
      try {
        const buf = await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer();
        return 'z' + b64url(new Uint8Array(buf));
      } catch (e) { /* ohne Kompression weiter */ }
    }
    return 'j' + b64url(bytes);
  }
  async function unpackPlay(d) {
    const bytes = unb64url(d.slice(1));
    let json;
    if (d.charAt(0) === 'z') {
      if (!window.DecompressionStream) throw new Error('Dieser Browser kann den Link nicht öffnen. Bitte den Browser aktualisieren.');
      const buf = await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer();
      json = new TextDecoder().decode(buf);
    } else json = new TextDecoder().decode(bytes);
    return JSON.parse(json);
  }
  const playLink = async (p) => location.href.split('#')[0] + '#/geteilt?d=' + (await packPlay(p));
  async function sharePlayLink(p, ready) {
    let url = ready;
    if (!url) {
      try { url = await playLink(p); } catch (e) { toast('Der Link konnte nicht erstellt werden.'); return; }
    }
    const title = p.name + ' – Playbook ' + state.settings.teamName;
    if (navigator.share) {
      try { await navigator.share({ title, text: '🥍 ' + title, url }); return; }
      catch (e) { if (e && e.name === 'AbortError') return; }
    }
    if (await copyText(url)) { toast('Link kopiert – z. B. in den Team-Chat einfügen'); return; }
    showTextSheet('Link zum Spielzug', url);
  }

  function boardForWhiteboard(board) {
    const b = BOARD.clone(board);
    b.layers.forEach((l) => { l.visible = true; });
    if (b.layers.length < 20) b.layers.push(BOARD.newLayer('Notizen'));
    b.active = b.layers.length - 1;
    return b;
  }
  async function openInWhiteboard(p) {
    if (state.board && BOARD.count(state.board) &&
      !(await confirmDialog({ title: 'Whiteboard ersetzen?', text: 'Auf dem Whiteboard ist schon eine Zeichnung. Sie wird durch „' + p.name + '“ ersetzt.', ok: 'Ersetzen' }))) return;
    state.board = boardForWhiteboard(p.board);
    save();
    go('#/whiteboard');
  }
  function openPlayFull(p, step) {
    let v = null;
    openSheet({
      title: p.name,
      full: true,
      body: '<div class="wbv-host"></div>',
      onMount(el) { v = BOARD.mountViewer($('.wbv-host', el), p.board, BOARD_UI, { full: true, step: step || 0 }); },
      onClose() { if (v) v.destroy(); }
    });
  }
  /** Gemeinsame Aktionen für Spielzug-Detail und geteilten Spielzug */
  function playViewActions(p, getViewer) {
    return {
      'pb-full': () => openPlayFull(p, getViewer() ? getViewer().step() : 0),
      'pb-wb': () => openInWhiteboard(p),
      'pb-step': (el) => {
        const v = getViewer();
        if (!v) return;
        v.setStep(+el.getAttribute('data-i'));
        const box = $('.pb-board-card');
        if (box) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };
  }

  function viewPlayDetail(id) {
    const p = getPlay(id);
    if (!p) return messageView('Spielzug nicht gefunden', 'Diesen Spielzug gibt es (nicht mehr).', '#/playbook');
    let viewer = null;
    let link = '';

    function openMenu() {
      const items = [];
      if (p.custom) items.push(menuItem('pb-edit', 'edit', 'Bearbeiten'));
      items.push(menuItem('pb-copy', 'copy', 'Als eigenen Spielzug kopieren', 'Vorlage für eine Variante'));
      items.push(menuItem('pb-link', 'share', 'Link teilen', 'Spieler öffnen den Spielzug direkt in der App'));
      items.push(menuItem('pb-text', 'note', 'Als Text teilen', 'Erklärung für WhatsApp oder Mail'));
      if (p.custom) {
        items.push(menuItem('pb-file', 'download', 'Als Datei teilen', 'Andere Coaches importieren sie in den Einstellungen'));
        items.push(menuItem('pb-code', 'code', 'Als Code kopieren', 'Für alle dauerhaft in js/plays.js'));
        items.push(menuItem('pb-delete', 'trash', 'Löschen', '', true));
      }
      openSheet({ title: p.name, body: '<div class="menu-list">' + items.join('') + '</div>' });
    }

    return {
      title: 'Spielzug',
      subtitle: SIDES[p.side].label + ' · ' + PLAY_TYPES[p.type],
      docTitle: p.name,
      back: '#/playbook/' + p.side,
      tab: 'pb-' + p.side,
      actions: [{ action: 'pb-menu', icon: 'more', label: 'Weitere Aktionen' }],
      html: playDetailHtml(p),
      mount(root) {
        viewer = BOARD.mountViewer($('.pb-viewer', root), p.board, BOARD_UI, { onFullscreen: (s) => openPlayFull(p, s) });
        playLink(p).then((u) => { link = u; }).catch(() => {});
      },
      cleanup() { if (viewer) viewer.destroy(); viewer = null; },
      on: Object.assign(playViewActions(p, () => viewer), {
        'pb-menu': openMenu,
        'pb-edit': () => go('#/spielzug/' + p.id + '/bearbeiten'),
        'pb-copy': () => {
          pendingPlayPrefill = Object.assign(stripPlay(p), { name: p.name + ' (Kopie)' });
          go('#/spielzug/neu');
        },
        'pb-link': () => sharePlayLink(p, link),
        'pb-text': () => shareText(p.name, playText(p)),
        'pb-file': () => shareOrDownload('spielzug-' + slug(p.name) + '.json', exportJson('plays', { customPlays: [Object.assign(stripPlay(p), { updatedAt: p.updatedAt })] }), p.name),
        'pb-code': () => showTextSheet('Code für js/plays.js', playCode(p),
          'So sehen alle Spieler und Coaches den Spielzug: In deinem GitHub-Repository die Datei <code>js/plays.js</code> öffnen, diesen Code direkt unter der Zeile <code>window.CL_PLAYS = [</code> einfügen und speichern (Commit).'),
        'pb-delete': async () => {
          const ok = await confirmDialog({ title: 'Spielzug löschen?', text: '„' + p.name + '“ wird endgültig gelöscht.', ok: 'Löschen', danger: true });
          if (!ok) return;
          state.customPlays = state.customPlays.filter((x) => x.id !== p.id);
          rebuildPlays();
          save();
          toast('Spielzug gelöscht');
          goBack('#/playbook');
        }
      })
    };
  }

  function viewSharedPlay(query) {
    const d = String(query.d || '');
    let viewer = null;
    let play = null;
    const view = {
      title: 'Geteilter Spielzug',
      subtitle: 'Playbook',
      back: '#/playbook',
      tab: 'pb-all',
      html: '<div id="shared-play"><div class="empty"><div class="empty-icon">' + icon('book') + '</div><h3>Spielzug wird geladen …</h3></div></div>',
      async mount(root) {
        const host = $('#shared-play', root);
        try {
          if (!/^[zj][\w-]{10,}$/.test(d) || d.length > 80000) throw new Error('Der Link ist unvollständig. Bitte den ganzen Link kopieren.');
          play = normalizePlay(await unpackPlay(d));
        } catch (e) {
          if (!document.contains(host)) return;
          host.innerHTML = '<div class="empty"><div class="empty-icon">' + icon('warn') + '</div><h3>Link kann nicht geöffnet werden</h3><p>' +
            esc(e && e.message && e.message.length < 140 ? e.message : 'Der Link ist beschädigt.') + '</p><div class="btn-row"><a class="btn" href="#/playbook">Zum Playbook</a></div></div>';
          return;
        }
        if (!document.contains(host)) return;
        const known = getPlay(play.id);
        Object.assign(view.on, playViewActions(play, () => viewer));
        host.innerHTML = '<div class="notice">' + icon('share') + '<div>' +
          (known && known.isDefault ? 'Diesen Spielzug gibt es schon im Playbook.'
            : known ? 'Du hast diesen Spielzug schon. Du kannst ihn mit der geteilten Version ersetzen.'
              : 'Dieser Spielzug wurde mit dir geteilt. Übernimm ihn ins Playbook, damit du ihn jederzeit wieder findest – auch offline.') + '</div></div>' +
          playDetailHtml(play, { shared: true }) +
          '<div class="btn-row pb-take">' + (known ? '<a class="btn" href="#/spielzug/' + esc(known.id) + '">' + icon('book') + 'Im Playbook öffnen</a>' : '') +
          (known && known.isDefault ? '' : '<button class="btn btn-primary" type="button" data-action="pb-take">' + icon('download') + (known ? 'Ersetzen' : 'Ins Playbook übernehmen') + '</button>') + '</div>';
        viewer = BOARD.mountViewer($('.pb-viewer', host), play.board, BOARD_UI, { onFullscreen: (s) => openPlayFull(play, s) });
      },
      cleanup() { if (viewer) viewer.destroy(); viewer = null; },
      on: {
        'pb-take': () => {
          if (!play || DEFAULT_PLAY_IDS.has(play.id)) return;
          const np = normalizePlay(Object.assign({}, play, { updatedAt: Date.now() }));
          const i = state.customPlays.findIndex((c) => c.id === np.id);
          if (i >= 0) state.customPlays[i] = np; else state.customPlays.push(np);
          rebuildPlays();
          if (!save()) return;
          requestPersistence();
          toast('Ins Playbook übernommen');
          go('#/spielzug/' + np.id, true);
        }
      }
    };
    return view;
  }

  /* ---------- Spielzug erstellen / bearbeiten ---------- */
  function openBoardEditor(board, title, onDone) {
    let ed = null;
    let current = board;
    openSheet({
      title: 'Spielzug zeichnen',
      full: true,
      bare: true,
      body: '<div class="wb-host"></div>',
      onMount(el) {
        ed = BOARD.mountEditor($('.wb-host', el), board, BOARD_UI, {
          title,
          inSheet: true,
          doneLabel: 'Fertig',
          onBack: () => closeSheet(),
          onChange: (b) => { current = b; }
        });
      },
      onClose() {
        if (ed) { current = ed.getBoard(); ed.destroy(); }
        onDone(current);
      }
    });
  }

  function viewPlayForm(id, query) {
    query = query || {};
    const editing = id ? getPlay(id) : null;
    if (id && (!editing || !editing.custom)) {
      return messageView('Nicht bearbeitbar', 'Standard-Spielzüge kannst du über „⋯ → Als eigenen Spielzug kopieren“ als Vorlage für eine eigene Version verwenden.', id ? '#/spielzug/' + id : '#/playbook');
    }
    let d;
    if (editing) d = normalizePlay(JSON.parse(JSON.stringify(editing)));
    else if (pendingPlayPrefill) {
      d = normalizePlay(Object.assign({}, pendingPlayPrefill, { id: 'neu' }));
      if (!pendingPlayPrefill.name) d.name = '';
      pendingPlayPrefill = null;
    } else {
      const side = SIDES[query.side] ? query.side : 'attack';
      d = normalizePlay({ id: 'neu', side, board: BOARD.empty(side) });
      d.name = '';
    }
    const opt = (val, label, cur) => '<option value="' + val + '"' + (val === cur ? ' selected' : '') + '>' + esc(label) + '</option>';
    const html = '<form class="form" id="play-form" novalidate>' +
      '<div class="form-error" id="form-error" role="alert" tabindex="-1" hidden></div>' +
      '<section class="form-group"><div class="form-group-head"><h2>Grunddaten</h2></div>' +
      '<label class="field"><span>Name *</span><input name="name" maxlength="120" autocomplete="off" placeholder="z. B. Dodge von X mit Crease-Cut" value="' + esc(d.name) + '"></label>' +
      '<div class="field"><span>Seite *</span><div class="segmented" id="pf-side">' + Object.keys(SIDES).map((k) =>
        '<button type="button" data-side="' + k + '" class="' + (d.side === k ? 'is-active' : '') + '" aria-pressed="' + (d.side === k) + '">' + esc(SIDES[k].label) + '</button>').join('') + '</div></div>' +
      '<div class="grid-2"><label class="field"><span>Art</span><select name="type">' + TYPE_ORDER.map((k) => opt(k, PLAY_TYPES[k], d.type)).join('') + '</select></label>' +
      '<label class="field"><span>Stufe</span><select name="level">' + Object.keys(LEVELS).map((k) => opt(k, LEVELS[k], d.level)).join('') + '</select></label></div></section>' +
      '<section class="form-group"><div class="form-group-head"><h2>Whiteboard</h2><p>Zeichne den Spielzug. Jede Ebene ist ein Schritt: Beim Zeigen erscheinen die Ebenen nacheinander.</p></div>' +
      '<button class="pf-board" type="button" data-action="pf-draw" aria-label="Whiteboard öffnen"></button>' +
      '<button class="btn btn-primary btn-block" type="button" data-action="pf-draw">' + icon('board') + 'Whiteboard öffnen und zeichnen</button></section>' +
      '<section class="form-group"><div class="form-group-head"><h2>Erklärung</h2><p>Pflicht ist eine Erklärung (Kurzbeschreibung, Schritte oder Punkte) <b>oder</b> ein Video – gerne beides.</p></div>' +
      '<label class="field"><span>Kurzbeschreibung</span><textarea name="summary" rows="3" maxlength="1000" placeholder="Worum geht es? Wann setzen wir den Spielzug ein?">' + esc(d.summary) + '</textarea></label>' +
      '<div class="field"><span>Schritte (Ebenen)</span><div id="pf-steps" class="pf-steps"></div><small>Name und Erklärung pro Ebene. Ebenen hinzufügen oder sortieren im Whiteboard unter „Ebenen“.</small></div>' +
      '<label class="field"><span>Darauf achten</span><textarea name="keys" rows="3" placeholder="Ein Punkt pro Zeile">' + esc(d.keys.join('\n')) + '</textarea></label>' +
      '<label class="field"><span>Häufige Fehler</span><textarea name="mistakes" rows="2" placeholder="Ein Punkt pro Zeile">' + esc(d.mistakes.join('\n')) + '</textarea></label></section>' +
      '<section class="form-group"><div class="form-group-head"><h2>Video</h2><p>Link zu YouTube, Vimeo oder einer Videodatei (.mp4) – z. B. ein Spielausschnitt. Tipp: Eigene Videos als „nicht gelistet“ auf YouTube hochladen.</p></div>' +
      '<label class="field"><span>Video-Link</span><input name="video" type="url" inputmode="url" autocomplete="off" placeholder="https://youtu.be/…" value="' + esc(d.video) + '"></label>' +
      '<div id="video-check" aria-live="polite">' + videoCheckHtml(d.video) + '</div>' +
      '<label class="field"><span>Suchbegriff für YouTube (optional)</span><input name="search" maxlength="120" placeholder="z. B. lacrosse 2-3-1 offense" value="' + esc(d.search) + '"></label></section>' +
      '<div class="form-actions"><button class="btn" type="button" data-action="form-cancel">Abbrechen</button>' +
      '<button class="btn btn-primary" type="submit">' + icon('check') + 'Speichern</button></div></form>';

    let dirty = !editing && BOARD.count(d.board) > 0;
    let root = null;
    const fallback = editing ? '#/spielzug/' + editing.id : '#/playbook';
    async function leave() {
      if (dirty && !(await confirmDialog({ title: 'Änderungen verwerfen?', text: 'Deine Eingaben und die Zeichnung gehen verloren.', ok: 'Verwerfen', danger: true }))) return;
      dirty = false;
      goBack(fallback);
    }
    function renderBoard() {
      const n = BOARD.count(d.board);
      $('.pf-board', root).innerHTML = BOARD.toSvg(d.board, { label: 'Vorschau des Spielzugs' }) +
        '<span class="pf-board-meta">' + icon('layers') + plural(d.board.layers.length, 'Ebene', 'Ebenen') + ' · ' + plural(n, 'Element', 'Elemente') + (n ? '' : ' – noch leer') + '</span>';
    }
    function renderSteps() {
      $('#pf-steps', root).innerHTML = d.board.layers.map((l, i) => '<div class="pf-step"><span class="pf-num">' + (i + 1) + '</span><div class="pf-step-fields">' +
        '<input data-ln="' + i + '" maxlength="40" value="' + esc(l.name) + '" aria-label="Name von Schritt ' + (i + 1) + '">' +
        '<textarea data-lt="' + i + '" rows="2" maxlength="800" placeholder="Erklärung zu diesem Schritt" aria-label="Erklärung zu Schritt ' + (i + 1) + '">' + esc(l.note) + '</textarea></div></div>').join('');
    }

    function submit(form) {
      const fd = new FormData(form);
      const data = {
        name: str(fd.get('name'), 120),
        side: d.side,
        type: fd.get('type'),
        level: fd.get('level'),
        summary: fd.get('summary'),
        keys: lines(fd.get('keys')),
        mistakes: lines(fd.get('mistakes')),
        video: str(fd.get('video'), 500),
        search: fd.get('search'),
        board: d.board
      };
      const errs = [];
      if (!data.name) errs.push('Bitte einen Namen eingeben.');
      if (data.video && !safeUrl(data.video)) errs.push('Der Video-Link ist ungültig – er muss mit https:// beginnen.');
      const hasExpl = str(data.summary).length > 0 || data.keys.length > 0 || d.board.layers.some((l) => str(l.note).length > 0);
      if (!hasExpl && !data.video) errs.push('Jeder Spielzug braucht eine Erklärung (Kurzbeschreibung, Schritt-Erklärung oder Punkte) oder ein Video.');
      const errEl = $('#form-error', form);
      if (errs.length) {
        errEl.innerHTML = errs.map(esc).join('<br>');
        errEl.hidden = false;
        errEl.scrollIntoView({ block: 'center', behavior: 'smooth' });
        errEl.focus({ preventScroll: true });
        return;
      }
      errEl.hidden = true;
      const np = normalizePlay(Object.assign(data, { id: editing ? editing.id : 'p-' + uid(), updatedAt: Date.now() }));
      const i = state.customPlays.findIndex((x) => x.id === np.id);
      if (i >= 0) state.customPlays[i] = np; else state.customPlays.push(np);
      rebuildPlays();
      if (!save()) return;
      requestPersistence();
      dirty = false;
      toast(editing ? 'Änderungen gespeichert' : 'Spielzug gespeichert');
      afterSaveNavigate('#/spielzug/' + np.id);
    }

    return {
      title: editing ? 'Spielzug bearbeiten' : 'Neuer Spielzug',
      subtitle: editing ? editing.name : 'Eigener Spielzug',
      back: fallback,
      tab: 'pb-' + d.side,
      html,
      mount(r) {
        root = r;
        const form = $('#play-form', root);
        renderBoard();
        renderSteps();
        form.addEventListener('input', (e) => {
          dirty = true;
          const t = e.target;
          if (t.hasAttribute('data-ln')) { const L = d.board.layers[+t.getAttribute('data-ln')]; if (L) L.name = str(t.value, 40) || L.name; }
          if (t.hasAttribute('data-lt')) { const L = d.board.layers[+t.getAttribute('data-lt')]; if (L) L.note = str(t.value, 800); }
        });
        form.addEventListener('submit', (e) => { e.preventDefault(); submit(form); });
        $('#pf-side', root).addEventListener('click', (e) => {
          const b = e.target.closest('[data-side]');
          if (!b) return;
          d.side = b.getAttribute('data-side');
          dirty = true;
          $$('[data-side]', root).forEach((x) => { const on = x === b; x.classList.toggle('is-active', on); x.setAttribute('aria-pressed', String(on)); });
          if (!BOARD.count(d.board)) { d.board.view = d.side; renderBoard(); }
        });
        const video = form.elements.video;
        video.addEventListener('input', debounce(() => { $('#video-check', root).innerHTML = videoCheckHtml(video.value); }, 200));
        if (!editing && !d.name) setTimeout(() => { if (!isTouch()) form.elements.name.focus(); }, 50);
      },
      on: {
        'pf-draw': () => {
          const name = str($('#play-form', root).elements.name.value, 120);
          openBoardEditor(d.board, name || 'Neuer Spielzug', (b) => {
            if (JSON.stringify(b) !== JSON.stringify(d.board)) dirty = true;
            d.board = b;
            if (root && document.contains(root)) { renderBoard(); renderSteps(); }
          });
        },
        'form-cancel': leave,
        'nav-back': leave
      }
    };
  }

  /* ---------- Freies Whiteboard ---------- */
  function pickPlay(cb) {
    const list = playList.slice().sort((a, b) => a.side.localeCompare(b.side) || byType(a, b));
    openSheet({
      title: 'Spielzug als Vorlage',
      tall: true,
      body: '<div class="menu-list">' + list.map((p) => '<button class="menu-item" type="button" data-pick="' + esc(p.id) + '">' + icon(SIDES[p.side].icon) +
        '<span>' + esc(p.name) + '<small>' + esc(SIDES[p.side].label + ' · ' + PLAY_TYPES[p.type]) + '</small></span></button>').join('') + '</div>',
      onMount(el) {
        $$('[data-pick]', el).forEach((b) => b.addEventListener('click', () => {
          const p = getPlay(b.getAttribute('data-pick'));
          if (p) closeSheet(() => cb(p));
        }));
      }
    });
  }

  function viewWhiteboard() {
    if (!state.board) state.board = BOARD.empty('attack');
    let ed = null;
    return {
      title: 'Whiteboard',
      fullscreen: true,
      tab: 'pb-board',
      html: '<div class="wb-host wb-route"></div>',
      mount(root) {
        ed = BOARD.mountEditor($('.wb-host', root), state.board, BOARD_UI, {
          title: 'Whiteboard',
          onBack: () => goBack('#/playbook'),
          onChange: (b) => { state.board = b; saveSoon(); },
          menu: [
            { icon: 'check', label: 'Als Spielzug speichern', small: 'Mit Namen, Erklärung und Video ins Playbook', run: (api) => {
              const b = api.getBoard();
              pendingPlayPrefill = { side: b.view === 'defense' ? 'defense' : 'attack', board: BOARD.clone(b) };
              go('#/spielzug/neu');
            } },
            { icon: 'book', label: 'Spielzug als Vorlage laden', small: 'Einen Spielzug aus dem Playbook aufs Whiteboard holen', run: (api) => pickPlay((p) => {
              api.setBoard(boardForWhiteboard(p.board));
              toast('„' + p.name + '“ geladen – mit ↶ rückgängig');
            }) },
            { icon: 'plus', label: 'Neues leeres Whiteboard', small: 'Lässt sich mit ↶ rückgängig machen', run: (api) => api.setBoard(BOARD.empty(api.getBoard().view)) }
          ]
        });
      },
      cleanup() {
        if (!ed) return;
        state.board = ed.getBoard();
        ed.destroy();
        ed = null;
        save();
      }
    };
  }

  /* =====================================================================
     5j. Einstellungen, Backup & Import
     ===================================================================== */
  function importData(text) {
    let raw;
    try { raw = JSON.parse(text); } catch (e) { toast('Die Datei ist kein gültiges Backup (JSON).'); return; }
    if (!raw || typeof raw !== 'object' || raw.app !== 'cl-trainer') {
      toast('Diese Datei stammt nicht aus dem Trainingsplaner.');
      return;
    }
    let drills = 0;
    let trainings = 0;
    let plays = 0;
    const newTrainings = [];
    (Array.isArray(raw.customDrills) ? raw.customDrills : []).forEach((x) => {
      if (!x || !isId(x.id)) return;
      const d = normalizeDrill(x);
      const i = state.customDrills.findIndex((c) => c.id === d.id);
      if (i < 0) { d.updatedAt = d.updatedAt || Date.now(); state.customDrills.push(d); drills++; }
      else if (d.updatedAt > (state.customDrills[i].updatedAt || 0)) { state.customDrills[i] = d; drills++; }
    });
    (Array.isArray(raw.trainings) ? raw.trainings : []).forEach((x) => {
      if (!x || !isId(x.id)) return;
      const t = normalizeTraining(x);
      const i = state.trainings.findIndex((c) => c.id === t.id);
      if (i < 0) { state.trainings.push(t); newTrainings.push(t); trainings++; }
      else if (t.updatedAt > state.trainings[i].updatedAt) { state.trainings[i] = t; trainings++; }
    });
    (Array.isArray(raw.customPlays) ? raw.customPlays : []).forEach((x) => {
      if (!x || !isId(x.id) || DEFAULT_PLAY_IDS.has(x.id)) return;
      const p = normalizePlay(x);
      const i = state.customPlays.findIndex((c) => c.id === p.id);
      if (i < 0) { p.updatedAt = p.updatedAt || Date.now(); state.customPlays.push(p); plays++; }
      else if (p.updatedAt > (state.customPlays[i].updatedAt || 0)) { state.customPlays[i] = p; plays++; }
    });
    if (raw.kind === 'backup') {
      if (raw.board && typeof raw.board === 'object' && !(state.board && BOARD.count(state.board))) state.board = BOARD.normalize(raw.board);
      state.favorites = Array.from(new Set(state.favorites.concat(strArr(raw.favorites))));
      state.hiddenDrills = Array.from(new Set(state.hiddenDrills.concat(strArr(raw.hiddenDrills))));
      const st = raw.settings || {};
      if (str(st.teamName, 40)) state.settings.teamName = str(st.teamName, 40);
      if (/^#[0-9a-f]{6}$/i.test(st.brand || '')) state.settings.brand = st.brand.toLowerCase();
    }
    rebuildIndex();
    rebuildPlays();
    save();
    applyTheme();
    requestPersistence();
    refresh();
    const parts = [];
    if (drills) parts.push(plural(drills, 'Drill', 'Drills'));
    if (trainings) parts.push(plural(trainings, 'Training', 'Trainings'));
    if (plays) parts.push(plural(plays, 'Spielzug', 'Spielzüge'));
    if (!parts.length) { toast('Nichts Neues – alles war schon vorhanden.'); return; }
    if (newTrainings.length === 1) toast('Importiert: ' + parts.join(', '), { action: 'Öffnen', onAction: () => go('#/trainings/' + newTrainings[0].id) });
    else toast('Importiert: ' + parts.join(', '));
  }

  function readFile(file) {
    if (file.text) return file.text();
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result || ''));
      r.onerror = () => reject(r.error);
      r.readAsText(file);
    });
  }

  function viewSettings() {
    const s = state.settings;
    const customN = state.customDrills.filter((d) => !DEFAULT_IDS.has(d.id)).length;
    const modN = state.customDrills.length - customN;
    const hiddenN = state.hiddenDrills.filter((id) => drillMap.has(id)).length;
    const ua = navigator.userAgent;
    const os = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ? 'ios' : /android/i.test(ua) ? 'android' : 'desktop';
    const swatch = (c) => '<button class="swatch' + (c === s.brand ? ' is-active' : '') + '" type="button" data-color="' + c + '" style="--sw:' + c + '" aria-label="Teamfarbe ' + c + '" aria-pressed="' + (c === s.brand) + '"></button>';
    const html = sectionCard('Team', 'users',
      '<label class="field"><span>Teamname</span><input id="s-team" maxlength="40" autocomplete="off" value="' + esc(s.teamName) + '"></label>' +
      '<div class="field"><span>Teamfarbe</span><div class="swatches" id="s-swatches">' + BRAND_PRESETS.map(swatch).join('') +
      '<label class="swatch swatch-custom' + (BRAND_PRESETS.indexOf(s.brand) < 0 ? ' is-active' : '') + '" title="Eigene Farbe">' + icon('edit') +
      '<input type="color" id="s-color" value="' + esc(s.brand) + '" aria-label="Eigene Teamfarbe wählen"></label></div></div>') +
      sectionCard('Darstellung', 'eye', '<div class="segmented" id="s-theme">' + [['system', 'Automatisch'], ['light', 'Hell'], ['dark', 'Dunkel']].map((x) =>
        '<button type="button" data-theme-opt="' + x[0] + '" class="' + (s.theme === x[0] ? 'is-active' : '') + '" aria-pressed="' + (s.theme === x[0]) + '">' + x[1] + '</button>').join('') + '</div>') +
      sectionCard('Training', 'clock',
        '<div class="gen-row-inline"><span class="label">Standard-Dauer</span><div class="stepper"><button type="button" data-sdur="-5" aria-label="5 Minuten weniger">−</button>' +
        '<output id="s-dur">' + fmtMin(s.defaultDuration) + '</output><button type="button" data-sdur="5" aria-label="5 Minuten mehr">+</button></div></div>' +
        '<label class="switch"><span class="switch-text"><b>Signal im Live-Modus</b><small>Ton und Vibration, wenn die Zeit eines Blocks abgelaufen ist</small></span>' +
        '<input type="checkbox" id="s-sound"' + (s.sound ? ' checked' : '') + '></label>') +
      sectionCard('Daten & Backup', 'download',
        '<p class="small muted">Eigene Drills, Spielzüge, Trainings und Favoriten sind nur auf diesem Gerät gespeichert. Mit einem Backup überträgst du sie auf ein anderes Gerät oder an andere Coaches. Beim Import wird zusammengeführt – es wird nichts gelöscht.</p>' +
        '<p class="stats">' + plural(customN, 'eigener Drill', 'eigene Drills') + (modN ? ' · ' + plural(modN, 'angepasster', 'angepasste') : '') +
        ' · ' + plural(state.customPlays.length, 'eigener Spielzug', 'eigene Spielzüge') +
        ' · ' + plural(state.trainings.length, 'Training', 'Trainings') + ' · ' + plural(state.favorites.length, 'Favorit', 'Favoriten') + '</p>' +
        '<div class="btn-row"><button class="btn" type="button" data-action="s-export">' + icon('download') + 'Backup exportieren</button>' +
        '<label class="btn file-btn">' + icon('upload') + 'Importieren<input type="file" id="s-import" accept=".json,application/json"></label></div>' +
        (hiddenN ? '<button class="btn btn-block" type="button" data-action="s-unhide">' + icon('eye') + plural(hiddenN, 'ausgeblendeten Drill', 'ausgeblendete Drills') + ' einblenden</button>' : '') +
        '<button class="btn btn-block danger-text" type="button" data-action="s-reset">' + icon('trash') + 'Alle Daten auf diesem Gerät löschen</button>') +
      sectionCard('Als App installieren', 'phone',
        (isStandalone() ? '<p class="small muted">Läuft bereits als installierte App. ✓</p>' : '') +
        '<div class="install-steps">' +
        '<div class="install-os' + (os === 'ios' ? ' is-current' : '') + '"><b>iPhone / iPad (Safari)</b><ol><li>Diese Seite in Safari öffnen</li><li>Auf „Teilen“ tippen (Quadrat mit Pfeil)</li><li>„Zum Home-Bildschirm“ wählen</li></ol></div>' +
        '<div class="install-os' + (os === 'android' ? ' is-current' : '') + '"><b>Android (Chrome)</b><ol><li>Menü ⋮ oben rechts öffnen</li><li>„App installieren“ bzw. „Zum Startbildschirm hinzufügen“ wählen</li></ol></div>' +
        '<div class="install-os' + (os === 'desktop' ? ' is-current' : '') + '"><b>Computer (Chrome / Edge)</b><ol><li>Auf das Installieren-Symbol rechts in der Adressleiste klicken</li></ol></div>' +
        '</div>' + (deferredPrompt ? '<button class="btn btn-primary btn-block" type="button" data-action="install-app">' + icon('download') + 'Jetzt installieren</button>' : '')) +
      sectionCard('Über', 'info',
        '<p class="small muted">Trainingsplaner für ' + esc(s.teamName) + ' · Version ' + APP_VERSION + ' · ' + DEFAULT_DRILLS.length +
        ' Standard-Drills. Läuft komplett im Browser und funktioniert nach dem ersten Laden auch offline.</p>' +
        '<button class="btn btn-block" type="button" data-action="s-update">' + icon('refresh') + 'Nach Updates suchen</button>');

    function setBrand(c, live) {
      if (!/^#[0-9a-f]{6}$/i.test(c)) return;
      s.brand = c.toLowerCase();
      applyTheme();
      if (!live) save(); else saveSoon();
      $$('#s-swatches [data-color]').forEach((b) => {
        const on = b.getAttribute('data-color') === s.brand;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      const custom = $('#s-swatches .swatch-custom');
      if (custom) custom.classList.toggle('is-active', BRAND_PRESETS.indexOf(s.brand) < 0);
    }

    return {
      title: 'Einstellungen',
      back: '#/',
      html,
      mount(root) {
        const team = $('#s-team', root);
        team.addEventListener('input', () => { s.teamName = str(team.value, 40) || 'Chur Lacrosse'; saveSoon(); });
        team.addEventListener('change', () => { team.value = s.teamName; save(); });
        $('#s-swatches', root).addEventListener('click', (e) => {
          const b = e.target.closest('[data-color]');
          if (b) setBrand(b.getAttribute('data-color'));
        });
        const color = $('#s-color', root);
        color.addEventListener('input', () => setBrand(color.value, true));
        color.addEventListener('change', () => setBrand(color.value));
        $('#s-theme', root).addEventListener('click', (e) => {
          const b = e.target.closest('[data-theme-opt]');
          if (!b) return;
          s.theme = b.getAttribute('data-theme-opt');
          applyTheme();
          save();
          $$('[data-theme-opt]', root).forEach((x) => {
            const on = x === b;
            x.classList.toggle('is-active', on);
            x.setAttribute('aria-pressed', String(on));
          });
        });
        root.addEventListener('click', (e) => {
          const b = e.target.closest('[data-sdur]');
          if (!b) return;
          s.defaultDuration = Math.min(240, Math.max(20, s.defaultDuration + +b.getAttribute('data-sdur')));
          $('#s-dur', root).textContent = fmtMin(s.defaultDuration);
          saveSoon();
        });
        $('#s-sound', root).addEventListener('change', (e) => {
          s.sound = e.target.checked;
          save();
          if (s.sound) { unlockAudio(); signal(); }
        });
        const imp = $('#s-import', root);
        imp.addEventListener('change', async () => {
          const file = imp.files && imp.files[0];
          imp.value = '';
          if (!file) return;
          if (file.size > 5 * 1024 * 1024) { toast('Die Datei ist zu gross.'); return; }
          try { importData(await readFile(file)); } catch (e) { toast('Die Datei konnte nicht gelesen werden.'); }
        });
      },
      on: {
        's-export': () => {
          const data = exportJson('backup', {
            settings: { teamName: s.teamName, brand: s.brand, theme: s.theme, defaultDuration: s.defaultDuration, sound: s.sound },
            customDrills: state.customDrills,
            customPlays: state.customPlays,
            board: state.board,
            trainings: state.trainings,
            favorites: state.favorites,
            hiddenDrills: state.hiddenDrills
          });
          shareOrDownload('cl-trainer-backup-' + todayISO() + '.json', data, 'Backup Trainingsplaner');
        },
        's-unhide': () => {
          state.hiddenDrills = [];
          save();
          refresh();
          toast('Alle Drills sind wieder sichtbar');
        },
        's-reset': async () => {
          const ok = await confirmDialog({
            title: 'Alle Daten löschen?',
            text: 'Eigene Drills, Spielzüge, Whiteboard, Trainings, Favoriten und Einstellungen auf diesem Gerät werden endgültig gelöscht. Tipp: Vorher ein Backup exportieren.',
            ok: 'Alles löschen',
            danger: true
          });
          if (!ok) return;
          try { localStorage.removeItem(STORE_KEY); } catch (e) { /* egal */ }
          state = defaultState();
          rebuildIndex();
          rebuildPlays();
          applyTheme();
          save();
          toast('Alle Daten gelöscht');
          go('#/', true);
        },
        's-update': checkUpdates
      }
    };
  }

  /* =====================================================================
     6. Farben, Service Worker, Installation, Start
     ===================================================================== */
  const mqDark = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function hexToRgb(h) {
    const m = /^#?([0-9a-f]{6})$/i.exec(h || '');
    const n = m ? parseInt(m[1], 16) : 0x0f3d68;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const rgbToHex = (c) => '#' + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { const x = hexToRgb(a); const y = hexToRgb(b); return rgbToHex(x.map((v, i) => v + (y[i] - v) * t)); };
  const lum = (h) => hexToRgb(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); })
    .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const contrast = (a, b) => { const x = lum(a); const y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  function ensureContrast(color, bg, min, towards) {
    let c = color;
    for (let i = 0; i < 20 && contrast(c, bg) < min; i++) c = mix(c, towards, 0.12);
    return c;
  }
  const rgba = (h, a) => 'rgba(' + hexToRgb(h).join(', ') + ', ' + a + ')';

  /** Teamfarbe und Hell/Dunkel anwenden – Kontraste werden automatisch geprüft. */
  function applyTheme() {
    const s = state.settings;
    const theme = s.theme === 'system' ? (mqDark && mqDark.matches ? 'dark' : 'light') : s.theme;
    const el = document.documentElement;
    el.setAttribute('data-theme', theme);
    const brand = /^#[0-9a-f]{6}$/i.test(s.brand) ? s.brand : '#0f3d68';
    const accentL = ensureContrast(brand, '#ffffff', 4.5, '#000000');
    const accentD = ensureContrast(mix(brand, '#ffffff', 0.35), '#161b22', 5, '#ffffff');
    el.style.setProperty('--brand', brand);
    el.style.setProperty('--brand-2', mix(brand, '#000000', 0.38));
    el.style.setProperty('--on-brand', contrast(brand, '#ffffff') >= 3 ? '#ffffff' : '#111a24');
    el.style.setProperty('--accent-l', accentL);
    el.style.setProperty('--accent-d', accentD);
    el.style.setProperty('--accent-soft-l', rgba(accentL, 0.12));
    el.style.setProperty('--accent-soft-d', rgba(accentD, 0.16));
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', brand);
  }

  let deferredPrompt = null;
  let updateToastShown = false;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    if (currentView && currentView.tab === 'home' && !sheets.length) refresh();
  });
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    state.flags.installHintDismissed = true;
    save();
    toast('App installiert 🎉');
  });
  async function installApp() {
    if (!deferredPrompt) { go('#/einstellungen'); return; }
    const p = deferredPrompt;
    deferredPrompt = null;
    try { p.prompt(); await p.userChoice; } catch (e) { /* egal */ }
    refresh();
  }

  function registerSW() {
    if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
    navigator.serviceWorker.addEventListener('message', (e) => {
      if (e.data && e.data.type === 'UPDATED' && !updateToastShown) {
        updateToastShown = true;
        toast('Neue Version verfügbar', { action: 'Neu laden', onAction: () => location.reload(), duration: 15000 });
      }
    });
    const reg = () => navigator.serviceWorker.register('sw.js').catch((err) => console.warn('Service Worker:', err));
    if (document.readyState === 'complete') reg();
    else window.addEventListener('load', reg);
  }
  async function checkUpdates() {
    if (navigator.onLine === false) { toast('Keine Internetverbindung – bitte später nochmal versuchen.'); return; }
    toast('Suche nach Updates …');
    try {
      const r = navigator.serviceWorker && (await navigator.serviceWorker.getRegistration());
      if (r) await r.update();
    } catch (e) { /* egal */ }
    try {
      if (window.caches) { const keys = await caches.keys(); await Promise.all(keys.map((k) => caches.delete(k))); }
    } catch (e) { /* egal */ }
    location.reload();
  }

  function init() {
    rebuildIndex();
    rebuildPlays();
    applyTheme();
    if (mqDark) {
      const onScheme = () => { if (state.settings.theme === 'system') applyTheme(); };
      if (mqDark.addEventListener) mqDark.addEventListener('change', onScheme);
      else if (mqDark.addListener) mqDark.addListener(onScheme);
    }
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.addEventListener('hashchange', () => render());
    // Beim Schliessen/Wechseln sofort speichern (nicht erst nach der Verzögerung)
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') save(); });
    window.addEventListener('pagehide', () => save());
    render();
    registerSW();
  }

  init();
})();
