/*
 * Chur Lacrosse Trainer – App-Logik
 * ---------------------------------
 * Single-Page-App ohne Build-Schritt: läuft direkt auf GitHub Pages und offline.
 * Ohne Login bleiben alle Daten lokal auf dem Gerät (localStorage). Mit Login (Firebase, js/cloud.js)
 * werden eigene Inhalte im Profil gespeichert und Termine, An-/Abmeldungen und Geteiltes im Team.
 *
 * Aufbau dieser Datei:
 *   1. Hilfsfunktionen, Icons, Konstanten
 *   2. Zustand (Laden/Speichern) und Drill-Index
 *   3. Router, Kopfzeile, Tab-Leiste, Sheets, Hinweise
 *   4. Gemeinsame Bausteine (Karten, Ablauf, Video, Teilen)
 *   5. Ansichten: Start, Drills, Drill-Detail, Drill-Formular, Zufall, Bausteine,
 *      Trainings, Training-Detail, Live-Modus, Playbook (Spielzüge, Whiteboard), Einstellungen,
 *      Login/Profil und Team (Termine, An-/Abmeldung, Trainingsvorschlag, Mitglieder, Geteiltes)
 *
 * Drei Rubriken: „Training“ (Drills, Zufall, Bausteine, Trainings), „Playbook“ (Taktik + Whiteboard)
 * und „Team“ (Termine, Geteiltes, Mitglieder, Profil).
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
    maybe: '<path d="M9.1 9a3 3 0 1 1 4.3 2.7c-.9.5-1.4 1.1-1.4 2v.8"/><path d="M12 18v.01"/>',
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
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    logout: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 17l-5-5 5-5M5 12h11"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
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
  // Rechts oben auf den Hauptseiten: Profil (mit Login, Favoriten und Einstellungen)
  const SETTINGS_ACTION = { href: '#/profil', icon: 'user', label: 'Konto & Einstellungen', profile: true };
  // Positionen im Spielerprofil (für den Trainingsvorschlag nach Anmeldungen)
  const PLAYER_POS = {
    attack: { label: 'Attack', cls: 'pos-attack' },
    midfield: { label: 'Midfield', cls: 'pos-alle' },
    defense: { label: 'Defense', cls: 'pos-defense' },
    goalie: { label: 'Goalie', cls: 'pos-goalie' }
  };
  const ROLES = { admin: 'Admin', coach: 'Coach', player: 'Spieler/in' };
  /* Zwei getrennte Bereiche im Verein – je mit eigenen Drills, Spielzügen, Trainings, Plänen und Teams.
     Einträge ohne Angabe gehören zu „men“: So bleibt alles gleich, was vor der Trennung entstanden ist. */
  const DIVISIONS = {
    women: { label: 'Frauenlacrosse', short: 'Frauen', team: 'Frauen-Team', param: 'frauen', suffix: '-women', global: '_W' },
    men: { label: 'Männerlacrosse', short: 'Männer', team: 'Männer-Team', param: 'maenner', suffix: '', global: '' }
  };
  const isDiv = (v) => v === 'women' || v === 'men';
  const divOf = (x) => (x && x.division === 'women' ? 'women' : 'men');
  /** Bereich übernehmen – „men“ wird nicht gespeichert, damit bestehende Einträge unverändert bleiben. */
  const tagDiv = (out, x) => { if (divOf(x) === 'women') out.division = 'women'; return out; };
  // Termin-Arten
  const KINDS = { training: { label: 'Training', icon: 'clipboard' }, game: { label: 'Spiel', icon: 'goal' } };
  const SIDES = {
    attack: { label: 'Attack', icon: 'bolt', cls: 'pos-attack' },
    defense: { label: 'Defense', icon: 'shield', cls: 'pos-defense' }
  };
  const PLAY_TYPES = { grundlagen: 'Grundprinzip', formation: 'Aufstellung', spielzug: 'Spielzug', umschalten: 'Umschalten', ueberzahl: 'Über-/Unterzahl', standard: 'Standardsituation' };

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
    return tagDiv({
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
    }, d);
  }

  function normalizePlay(raw) {
    const p = raw && typeof raw === 'object' ? raw : {};
    return tagDiv({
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
      board: boardFor(divOf(p), p.board),
      updatedAt: Number(p.updatedAt) || 0
    }, p);
  }
  /** Whiteboard-Daten prüfen; der Bereich bestimmt, welches Spielfeld gezeichnet wird. */
  function boardFor(div, raw) {
    const b = BOARD.normalize(raw);
    if (div === 'women') b.field = 'women'; else delete b.field;
    return b;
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

  /* Game-Day-Plan: Ablauf fürs Spiel aus Spielzügen (Playbook) und Text-Bausteinen */
  const GD_BLOCKS = {
    men: [
      { title: 'Aufwärmen', icon: 'clock', hint: 'Ablauf und Zeiten vor dem Anpfiff' },
      { title: 'Aufstellung & Linien', icon: 'users', hint: 'Wer startet, welche Linien wechseln' },
      { title: 'Matchups', icon: 'shield', hint: 'Wer deckt wen? Gefährliche Spieler des Gegners' },
      { title: 'Face-off', icon: 'target', hint: 'Wer geht ans Face-off, was machen die Wings?' },
      { title: 'Clear & Ride', icon: 'refresh', hint: 'Wie bringen wir den Ball nach vorne, wie stören wir?' },
      { title: 'Über- & Unterzahl', icon: 'bolt', hint: 'Aufstellung und Calls bei Strafen' },
      { title: 'Timeout-Plan', icon: 'flag', hint: 'Was sagen wir im Timeout?' },
      { title: 'Notiz', icon: 'note', hint: 'Freier Text' }
    ],
    women: [
      { title: 'Aufwärmen', icon: 'clock', hint: 'Ablauf und Zeiten vor dem Anpfiff' },
      { title: 'Aufstellung & Linien', icon: 'users', hint: 'Wer startet, welche Linien wechseln' },
      { title: 'Matchups', icon: 'shield', hint: 'Wer deckt wen? Gefährliche Spielerinnen des Gegners' },
      { title: 'Draw', icon: 'target', hint: 'Wer geht an den Draw, wer steht aussen am Kreis?' },
      { title: 'Freie Positionen', icon: 'goal', hint: 'Wer schiesst von der 11-m-Linie, wie verteidigen wir?' },
      { title: 'Clear & Ride', icon: 'refresh', hint: 'Wie bringen wir den Ball nach vorne, wie stören wir?' },
      { title: 'Karten & Unterzahl', icon: 'bolt', hint: 'Aufstellung nach einer gelben Karte – vorne und hinten' },
      { title: 'Timeout-Plan', icon: 'flag', hint: 'Was sagen wir im Timeout?' },
      { title: 'Notiz', icon: 'note', hint: 'Freier Text' }
    ]
  };
  function normalizeGamePlan(g) {
    if (!g || typeof g !== 'object' || Array.isArray(g)) return null;
    const items = (Array.isArray(g.items) ? g.items : []).slice(0, 60).map((it) => {
      if (!it || typeof it !== 'object') return null;
      if (it.k === 'play' && isId(it.playId)) {
        return { k: 'play', playId: it.playId, name: str(it.name, 120) || 'Spielzug', side: it.side === 'defense' ? 'defense' : 'attack', note: str(it.note, 500) };
      }
      if (it.k === 'block') return { k: 'block', title: str(it.title, 80) || 'Notiz', note: str(it.note, 2000) };
      return null;
    }).filter(Boolean);
    return tagDiv({
      id: isId(g.id) ? g.id : 'g' + uid(),
      title: str(g.title, 120) || 'Game-Day-Plan',
      opponent: str(g.opponent, 80),
      notes: str(g.notes, 3000),
      items,
      createdAt: Number(g.createdAt) || Date.now(),
      updatedAt: Number(g.updatedAt) || Date.now()
    }, g);
  }

  function normalizeTraining(t) {
    if (!t || typeof t !== 'object') return null;
    return tagDiv({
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
    }, t);
  }
  function normalizeDraft(d) {
    if (!d || typeof d !== 'object') return null;
    const t = normalizeTraining(d);
    t.title = str(d.title, 120);
    t.editingId = isId(d.editingId) ? d.editingId : null;
    const fe = d.forEvent;
    t.forEvent = !t.editingId && fe && typeof fe === 'object' && isId(fe.teamId) && isId(fe.eventId)
      ? { teamId: fe.teamId, eventId: fe.eventId, label: str(fe.label, 160) } : null;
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
      division: 'men',   // aktiver Bereich (men | women)
      parked: {},        // angefangene Arbeit im anderen Bereich: { men|women: { draft, genResult, board } }
      settings: { teamName: 'Chur Lacrosse', brand: '#0f3d68', theme: 'system', defaultDuration: 90, sound: true, lastStartTime: '' },
      customDrills: [],
      customPlays: [],
      board: null,
      hiddenDrills: [],
      favorites: [],
      favPlays: [],
      trainings: [],
      gamePlans: [],
      draft: null,
      genPrefs: { duration: 90, focus: 'balanced', players: 14, goalie: true, level: 'alle', conditioning: true, breaks: true, preferFavorites: true },
      genResult: null,
      live: null,
      flags: {},
      syncMeta: defaultSyncMeta()
    };
  }
  /** Stand des letzten Abgleichs mit dem Profil (für Offline-Änderungen und Löschungen). */
  function defaultSyncMeta() { return { owner: '', fav: '', drills: {}, plays: {}, trainings: {}, gameplans: {} }; }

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
    s.division = divOf(raw);
    const other = s.division === 'women' ? 'men' : 'women';
    const pk = raw.parked && typeof raw.parked === 'object' ? raw.parked[other] : null;
    if (pk && typeof pk === 'object') {
      s.parked[other] = {
        draft: normalizeDraft(pk.draft),
        genResult: normalizeGenResult(pk.genResult),
        board: pk.board && typeof pk.board === 'object' ? boardFor(other, pk.board) : null
      };
    }
    const st = raw.settings || {};
    s.settings.teamName = str(st.teamName, 40) || s.settings.teamName;
    if (/^#[0-9a-f]{6}$/i.test(st.brand || '')) s.settings.brand = st.brand.toLowerCase();
    if (['system', 'light', 'dark'].indexOf(st.theme) >= 0) s.settings.theme = st.theme;
    s.settings.defaultDuration = clampInt(st.defaultDuration, 20, 240, 90);
    s.settings.sound = st.sound !== false;
    s.settings.lastStartTime = /^\d{1,2}:\d{2}$/.test(st.lastStartTime || '') ? st.lastStartTime : '';
    s.customDrills = uniqueById((Array.isArray(raw.customDrills) ? raw.customDrills : []).map(normalizeDrill));
    s.customPlays = uniqueById((Array.isArray(raw.customPlays) ? raw.customPlays : []).map(normalizePlay));
    s.board = raw.board && typeof raw.board === 'object' ? boardFor(s.division, raw.board) : null;
    s.hiddenDrills = strArr(raw.hiddenDrills);
    s.favorites = strArr(raw.favorites);
    s.favPlays = strArr(raw.favPlays);
    s.trainings = uniqueById((Array.isArray(raw.trainings) ? raw.trainings : []).map(normalizeTraining));
    s.gamePlans = uniqueById((Array.isArray(raw.gamePlans) ? raw.gamePlans : []).map(normalizeGamePlan));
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
    const sm = raw.syncMeta && typeof raw.syncMeta === 'object' ? raw.syncMeta : {};
    const metaMap = (o) => {
      const out = {};
      if (o && typeof o === 'object') Object.keys(o).forEach((k) => { if (isId(k)) out[k] = Number(o[k]) || 1; });
      return out;
    };
    s.syncMeta = { owner: isId(sm.owner) ? sm.owner : '', fav: typeof sm.fav === 'string' ? sm.fav : '', drills: metaMap(sm.drills), plays: metaMap(sm.plays), trainings: metaMap(sm.trainings), gameplans: metaMap(sm.gameplans) };
    return s;
  }

  let state = loadState();

  /** Gehört ein Eintrag zum aktiven Bereich (Männer- oder Frauenlacrosse)? */
  const inDiv = (x) => divOf(x) === state.division;
  /** Wortwahl je Bereich, z. B. W('Spieler', 'Spielerinnen') – mit x nach dem Bereich dieses Eintrags */
  const W = (men, women, x) => ((x ? divOf(x) : state.division) === 'women' ? women : men);

  /** Nur auf dem Gerät speichern. */
  function writeLocal() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      toast('Speichern nicht möglich – ist der Speicher voll oder der private Modus aktiv?');
      return false;
    }
  }
  /** Speichern – mit Login werden Änderungen danach automatisch ins Profil geladen. */
  function save() {
    const ok = writeLocal();
    if (ok && cloud.user) schedulePush();
    return ok;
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
  /** Standard-Inhalte beider Bereiche: js/drills.js + js/drills-women.js bzw. js/plays.js + js/plays-women.js */
  const bothDivs = (men, women) => [['men', men], ['women', women]].reduce((all, [division, list]) =>
    all.concat((Array.isArray(list) ? list : []).map((x) => Object.assign({}, x, { division }))), []);
  const DEFAULT_DRILLS = bothDivs(window.CL_DRILLS, window.CL_DRILLS_W).map(normalizeDrill);
  const DEFAULT_IDS = new Set(DEFAULT_DRILLS.map((d) => d.id));
  const WOMEN_DRILL_IDS = new Set(DEFAULT_DRILLS.filter((d) => divOf(d) === 'women').map((d) => d.id));
  let drillMap = new Map();     // aktiver Bereich
  let drillList = [];
  let otherDrills = new Map();  // der andere Bereich: nur damit Links und offene Trainings weiter funktionieren

  /* Login & Team (Details in Abschnitt 5k) */
  const CLOUD_CFG = window.CL_FIREBASE_CONFIG || null;
  const cloud = {
    configured: !!CLOUD_CFG,
    status: CLOUD_CFG ? 'loading' : 'off', // off | loading | ready | error
    driver: null,
    user: null,          // { uid, email }
    profile: null,       // users/{uid}
    profileLoaded: false,
    teamId: '',
    team: null,          // teams/{teamId}
    member: null,        // eigene Mitgliedschaft (Rolle, Positionen)
    members: [],
    events: [],
    teamLoaded: false,
    approved: null,      // approvals/{uid}: null = noch unbekannt
    error: ''
  };
  const teamData = { drills: [], plays: [], gameplans: [], gpDenied: false };   // im Team geteilte Drills, Spielzüge, Game-Day-Pläne
  let extraDrills = new Map();                    // in Terminplänen mitgelieferte Drills
  const myUid = () => (cloud.user ? cloud.user.uid : '');

  /** Team-Inhalte gehören immer zum Bereich des Teams – und der ist der aktive. */
  const asTeamItem = (x) => Object.assign({}, x, { team: true, division: state.division });
  const otherDiv = () => (state.division === 'women' ? 'men' : 'women');

  function rebuildIndex() {
    const maps = { men: new Map(), women: new Map() };
    DEFAULT_DRILLS.forEach((d) => maps[divOf(d)].set(d.id, Object.assign({}, d, { isDefault: true })));
    teamData.drills.forEach((d) => { if (!DEFAULT_IDS.has(d.id)) maps[state.division].set(d.id, asTeamItem(d)); });
    state.customDrills.forEach((d) => {
      if (DEFAULT_IDS.has(d.id)) {
        const division = WOMEN_DRILL_IDS.has(d.id) ? 'women' : 'men';
        maps[division].set(d.id, Object.assign({}, d, { isDefault: true, modified: true, division }));
      } else {
        const map = maps[divOf(d)];
        const t = map.get(d.id);
        map.set(d.id, Object.assign({}, d, { custom: true, shared: !!(t && t.team && t.authorId === myUid()) }));
      }
    });
    drillMap = maps[state.division];
    drillList = Array.from(drillMap.values());
    otherDrills = maps[otherDiv()];
  }

  const getDrill = (id) => drillMap.get(id) || extraDrills.get(id) || otherDrills.get(id) || null;
  const allDrills = () => drillList;
  const isHidden = (id) => state.hiddenDrills.indexOf(id) >= 0;
  const isFav = (id) => state.favorites.indexOf(id) >= 0;
  const visibleDrills = () => { const h = new Set(state.hiddenDrills); return drillList.filter((d) => !h.has(d.id)); };
  const getTraining = (id) => state.trainings.find((t) => t.id === id) || null;
  const trainingsUsingDrill = (id) => state.trainings.filter((t) => t.items.some((it) => it.drillId === id));
  /** Eigene Trainings des aktiven Bereichs */
  const myTrainings = () => state.trainings.filter(inDiv);

  /* Playbook-Index: Standard-Spielzüge (js/plays.js, js/plays-women.js) + eigene Spielzüge */
  const DEFAULT_PLAYS = bothDivs(window.CL_PLAYS, window.CL_PLAYS_W).map(normalizePlay);
  const DEFAULT_PLAY_IDS = new Set(DEFAULT_PLAYS.map((p) => p.id));
  let playMap = new Map();     // aktiver Bereich
  let playList = [];
  let otherPlays = new Map();  // der andere Bereich (für Links)
  function rebuildPlays() {
    const maps = { men: new Map(), women: new Map() };
    DEFAULT_PLAYS.forEach((p) => maps[divOf(p)].set(p.id, Object.assign({}, p, { isDefault: true })));
    teamData.plays.forEach((p) => { if (!DEFAULT_PLAY_IDS.has(p.id)) maps[state.division].set(p.id, asTeamItem(p)); });
    state.customPlays.forEach((p) => {
      if (DEFAULT_PLAY_IDS.has(p.id)) return;
      const map = maps[divOf(p)];
      const t = map.get(p.id);
      map.set(p.id, Object.assign({}, p, { custom: true, shared: !!(t && t.team && t.authorId === myUid()) }));
    });
    playMap = maps[state.division];
    playList = Array.from(playMap.values());
    otherPlays = maps[otherDiv()];
  }
  const getPlay = (id) => playMap.get(id) || otherPlays.get(id) || null;
  const isFavPlay = (id) => state.favPlays.indexOf(id) >= 0;
  /** Favoriten des aktiven Bereichs (gespeichert wird eine gemeinsame Liste) */
  const favDrills = () => state.favorites.map((id) => drillMap.get(id)).filter(Boolean);
  const favPlayList = () => state.favPlays.map((id) => playMap.get(id)).filter(Boolean);

  /** Whiteboard-Zeichnung im richtigen Bereich ablegen (auch wenn inzwischen gewechselt wurde) */
  function storeBoard(div, board) {
    if (div === state.division) state.board = board;
    else state.parked[div] = Object.assign({ draft: null, genResult: null }, state.parked[div], { board });
  }

  /**
   * Aktiven Bereich umstellen. Entwurf, Zufalls-Training und Whiteboard bleiben im bisherigen Bereich liegen
   * und sind beim Zurückwechseln wieder da. Liefert true, wenn sich etwas geändert hat.
   */
  function applyDivision(div) {
    if (!isDiv(div) || div === state.division) return false;
    const back = state.parked[div] || {};
    state.parked = { [state.division]: { draft: state.draft, genResult: state.genResult, board: state.board } };
    state.draft = back.draft || null;
    state.genResult = back.genResult || null;
    state.board = back.board || null;
    state.division = div;
    resetViewMemory();
    rebuildIndex();
    rebuildPlays();
    save();
    return true;
  }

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
    { re: /^\/drills\/neu$/, view: (m, q) => viewDrillForm(null, q), tab: 'drills', inherit: 'drills' },
    { re: /^\/drills\/([\w-]+)\/bearbeiten$/, view: (m) => viewDrillForm(m[1]), tab: 'drills', inherit: 'drills' },
    { re: /^\/drills\/([\w-]+)$/, view: (m) => viewDrillDetail(m[1]), tab: 'drills', inherit: 'drills' },
    { re: /^\/zufall$/, view: () => viewGenerator(), tab: 'zufall' },
    { re: /^\/baustein$/, view: () => viewBuilder(), tab: 'baustein' },
    { re: /^\/trainings$/, view: () => viewTrainings(), tab: 'trainings' },
    { re: /^\/trainings\/([\w-]+)$/, view: (m) => viewTrainingDetail(m[1]), tab: 'trainings' },
    { re: /^\/live\/([\w-]+)$/, view: (m) => viewLive(m[1]), tab: 'trainings' },
    { re: /^\/playbook$/, view: (m, q) => viewPlaybook('all', q), tab: 'pb-all' },
    { re: /^\/playbook\/(attack|defense)$/, view: (m, q) => viewPlaybook(m[1], q), tab: 'pb-all' },
    { re: /^\/spielzug\/neu$/, view: (m, q) => viewPlayForm(null, q), tab: 'pb-all', inherit: 'plays' },
    { re: /^\/spielzug\/([\w-]+)\/bearbeiten$/, view: (m) => viewPlayForm(m[1]), tab: 'pb-all', inherit: 'plays' },
    { re: /^\/spielzug\/([\w-]+)$/, view: (m) => viewPlayDetail(m[1]), tab: 'pb-all', inherit: 'plays' },
    { re: /^\/geteilt$/, view: (m, q) => viewSharedPlay(q), tab: 'pb-all' },
    { re: /^\/whiteboard$/, view: () => viewWhiteboard(), tab: 'pb-board' },
    { re: /^\/mein$/, view: () => viewMine(), tab: 'my-home' },
    { re: /^\/mein\/drills$/, view: () => viewMyDrills(), tab: 'my-drills' },
    { re: /^\/mein\/spielzuege$/, view: () => viewMyPlays(), tab: 'my-plays' },
    { re: /^\/gameday$/, view: () => viewGameDays(), tab: 'my-gameday' },
    { re: /^\/gameday\/neu$/, view: (m, q) => viewGameBuilder(null, q), tab: 'my-gameday', inherit: 'gameday' },
    { re: /^\/gameday\/([\w-]+)\/bearbeiten$/, view: (m, q) => viewGameBuilder(m[1], q), tab: 'my-gameday', inherit: 'gameday' },
    { re: /^\/gameday\/([\w-]+)$/, view: (m) => viewGameDay(m[1]), tab: 'my-gameday', inherit: 'gameday' },
    { re: /^\/einstellungen$/, view: () => viewSettings(), tab: '' },
    { re: /^\/team$/, view: () => viewEvents(), tab: 'tm-events' },
    { re: /^\/team\/drills$/, view: () => viewTeamDrills(), tab: 'tm-drills' },
    { re: /^\/team\/spielzuege$/, view: () => viewTeamPlays(), tab: 'tm-plays' },
    { re: /^\/team\/gameday$/, view: () => viewTeamGameDays(), tab: 'tm-gameday' },
    { re: /^\/team\/inhalte$/, view: () => { go('#/team/drills', true); return null; }, tab: 'tm-drills' },
    { re: /^\/team\/mitglieder$/, view: () => viewMembers(), tab: 'tm-members' },
    { re: /^\/termin\/neu$/, view: () => viewEventForm(null), tab: 'tm-events' },
    { re: /^\/termin\/([\w-]+)\/bearbeiten$/, view: (m) => viewEventForm(m[1]), tab: 'tm-events' },
    { re: /^\/termin\/([\w-]+)$/, view: (m) => viewEventDetail(m[1]), tab: 'tm-events' },
    { re: /^\/profil$/, view: () => viewProfile(), tab: 'my-profile' },
    { re: /^\/favoriten$/, view: () => viewFavorites(), tab: 'my-home' },
    { re: /^\/beitreten$/, view: (m, q) => viewJoin(q), tab: 'my-profile' }
  ];
  /* Vier Rubriken mit je eigener Tab-Leiste: Mein Profil (privat), Training, Playbook, Team */
  const SECTIONS = [
    { id: 'mine', label: 'Mein Profil', short: 'Profil', icon: 'user', href: '#/mein', tabs: [
      { id: 'my-home', href: '#/mein', icon: 'home', label: 'Übersicht' },
      { id: 'my-drills', href: '#/mein/drills', icon: 'drills', label: 'Drills' },
      { id: 'my-plays', href: '#/mein/spielzuege', icon: 'book', label: 'Spielzüge' },
      { id: 'my-gameday', href: '#/gameday', icon: 'goal', label: 'Game Day' },
      { id: 'my-profile', href: '#/profil', icon: 'user', label: 'Konto' }
    ] },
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
    ] },
    { id: 'team', label: 'Team', icon: 'users', href: '#/team', tabs: [
      { id: 'tm-events', href: '#/team', icon: 'calendar', label: 'Termine' },
      { id: 'tm-drills', href: '#/team/drills', icon: 'drills', label: 'Drills' },
      { id: 'tm-plays', href: '#/team/spielzuege', icon: 'book', label: 'Spielzüge' },
      { id: 'tm-gameday', href: '#/team/gameday', icon: 'goal', label: 'Game Day' },
      { id: 'tm-members', href: '#/team/mitglieder', icon: 'users', label: 'Mitglieder' }
    ] }
  ];
  const sectionOfTab = (tab) => {
    const t = String(tab || '');
    if (!t) return null;
    return t.indexOf('pb-') === 0 ? 'playbook' : t.indexOf('tm-') === 0 ? 'team' : t.indexOf('my-') === 0 ? 'mine' : 'training';
  };
  let curSection = 'training';
  let lastTab = '';
  const lastTop = { training: '#/', playbook: '#/playbook', mine: '#/mein', team: '#/team' };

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
    try { view = (OPEN_ROUTE.test(path) ? null : accountGate(route)) || route.view(path.match(route.re), query); }
    catch (e) {
      console.error(e);
      view = messageView('Da ist etwas schiefgelaufen', 'Fehler: ' + (e && e.message ? e.message : e), '#/');
    }
    if (!view) return; // Ansicht hat selbst umgeleitet
    const ownSec = sectionOfTab(view.tab);   // von der Ansicht selbst gewählt (z. B. Team-Plan)
    if (view.tab == null) view.tab = route.tab;
    // Drill, Spielzug oder Game-Day-Plan aus „Mein Profil“ bzw. dem Team-Bereich: dort bleiben
    const lastSec = sectionOfTab(lastTab);
    if (route.inherit && !firstRender && (lastSec === 'mine' || lastSec === 'team') && ownSec !== 'mine' && ownSec !== 'team') {
      view.tab = (lastSec === 'mine' ? 'my-' : 'tm-') + route.inherit;
    }
    if (view.tab) lastTab = view.tab;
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
          const label = x.short ? '<span class="lbl-l">' + esc(x.label) + '</span><span class="lbl-s" aria-hidden="true">' + esc(x.short) + '</span>' : '<span>' + esc(x.label) + '</span>';
          return '<a href="' + (on ? x.href : lastTop[x.id]) + '" class="' + (on ? 'is-active' : '') + '"' + (on ? ' aria-current="true"' : '') +
            (x.short ? ' aria-label="' + esc(x.label) + '"' : '') + '>' + icon(x.icon) + label + '</a>';
        }).join('') + '</nav></div>';
    const actions = (view.actions || []).map((a) => {
      const attrs = ' aria-label="' + esc(a.label) + '" title="' + esc(a.label) + '"';
      if (a.profile && cloud.user && cloud.profile) {
        return '<a class="icon-btn avatar-btn" href="' + esc(a.href) + '"' + attrs + '>' + avatar(cloud.profile.name, 'avatar-sm') + '</a>';
      }
      if (a.href) return '<a class="icon-btn" href="' + esc(a.href) + '"' + attrs + '>' + icon(a.icon) + '</a>';
      const data = a.id ? ' data-id="' + esc(a.id) + '"' : '';
      return '<button class="icon-btn" type="button" data-action="' + esc(a.action) + '"' + data + attrs + '>' + icon(a.icon) + '</button>';
    }).join('');
    $('#topbar').innerHTML = left + title + actions;
  }

  function renderTabbar(active) {
    // Handy: Tabs der aktuellen Rubrik. Computer (Seitenleiste): die anderen Rubriken als je eine Zeile.
    $('#tabbar').innerHTML = SECTIONS.map((s) => {
      const cur = s.id === curSection;
      return '<div class="tab-group' + (cur ? ' is-current' : '') + '" data-section="' + s.id + '">' + (cur
        ? '<div class="tab-head">' + esc(s.label) + '</div>' + s.tabs.map((t) => '<a class="tab' + (t.id === active ? ' is-active' : '') + '" href="' + t.href + '"' +
          (t.id === active ? ' aria-current="page"' : '') + '><span class="tab-pill">' + icon(t.icon) + '</span><span>' + t.label + '</span></a>').join('')
        : '<a class="tab tab-sec" href="' + lastTop[s.id] + '"><span class="tab-pill">' + icon(s.icon) + '</span><span>' + esc(s.label) + '</span></a>') + '</div>';
    }).join('');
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
    if (!sheets.length) { document.body.classList.remove('has-sheet'); flushCloudRefresh(); }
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
    'toggle-favplay': (el) => toggleFavPlay(el.getAttribute('data-id')),
    'rsvp': (el) => setRsvp(el.getAttribute('data-id'), el.getAttribute('data-s')),
    'add-to-draft': (el) => addDrillToDraft(el.getAttribute('data-id')),
    'start-live': (el) => startLive(el.getAttribute('data-id')),
    'play-video': (el) => playVideo(el),
    'install-app': () => installApp(),
    'dismiss-install': () => { state.flags.installHintDismissed = true; save(); refresh(); },
    'div-menu': () => openDivisionSheet(),
    'div-set': (el) => { const div = el.getAttribute('data-div'); closeAllSheets(() => setDivision(div)); },
    'own-share': (el) => shareOwn(el.getAttribute('data-kind'), el.getAttribute('data-id')),
    'own-unshare': (el) => {
      const kind = el.getAttribute('data-kind');
      const x = ownLookup(kind, el.getAttribute('data-id'));
      if (x) unshareFromTeam(kind, x);
    }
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
  /** Über einen Link geöffnet, gehört aber zum anderen Bereich */
  const divBadge = (x) => (inDiv(x) ? '' : '<span class="badge badge-soft">' + DIVISIONS[divOf(x)].label + '</span>');
  const originBadge = (d) => (d.team ? '<span class="badge badge-team">' + icon('user') + 'von ' + esc(firstName(d.authorName) || 'Team') + '</span>'
    : d.custom ? '<span class="badge badge-custom">' + icon('user') + (d.shared ? 'von dir · geteilt' : 'von dir') + '</span>'
    : d.embedded ? '<span class="badge badge-soft">Aus Terminplan</span>'
    : d.modified ? '<span class="badge badge-custom">Angepasst</span>' : '') + divBadge(d);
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

  function toggleFavPlay(id) {
    if (!getPlay(id)) return;
    const i = state.favPlays.indexOf(id);
    if (i >= 0) state.favPlays.splice(i, 1); else state.favPlays.push(id);
    const on = i < 0;
    save();
    $$('[data-action="toggle-favplay"][data-id="' + cssEsc(id) + '"]').forEach((b) => {
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
      const label = b.querySelector('span');
      if (label) label.textContent = on ? 'Gemerkt' : 'Merken';
    });
    if (on) toast('Gemerkt – du findest ihn unter Mein Profil → Favoriten.');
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
      division: old ? divOf(old) : state.division,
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
    return myTrainings()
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
    const savedN = myTrainings().length;
    const counts = '<span class="pos-counts">' + POS_ORDER.map((p) => '<span class="badge pos-' + p + '">' + POSITIONS[p].label + ' ' + c[p] + '</span>').join('') + '</span>';
    let html = '<section class="hero">' + FIELD + '<div class="hero-logo">' + logo() + '</div><div class="hero-text">' +
      '<div class="hero-kicker">' + esc(greeting()) + ', ' + esc(cloud.profile ? firstName(cloud.profile.name) || 'Coach' : 'Coach') + '</div><h2>Was trainieren wir heute?</h2>' + divChip() + '</div></section>';
    if (live) {
      html += '<div class="notice">' + icon('play') + '<div><b>Training läuft: ' + esc(live.title) + '</b><br>' +
        '<a href="#/live/' + live.id + '">Zum Live-Modus</a></div></div>';
    }
    if (inTeam()) {
      html += myResponsibilityNotice(21);
      const nextEv = cloud.events.find((e) => e.date >= todayISO() && !e.cancelled);
      if (nextEv) html += '<div class="section-title"><span>Nächster Termin · ' + esc(cloud.team.name) + '</span><a class="small" href="#/team">Alle</a></div><div class="t-list">' + eventCard(nextEv, true) + '</div>';
    }
    if (next) {
      html += '<div class="section-title"><span>Nächstes Training</span></div><div class="t-list">' + trainingCard(next, true) + '</div>';
    }
    html += '<div class="section-title"><span>Modi</span></div><div class="mode-grid">' +
      modeCard('#/drills', 'mode-db', 'drills', 'Drill-Datenbank', vis.length + ' Drills nach Positionen', counts) +
      modeCard('#/zufall', 'mode-rnd', 'dice', 'Zufalls-Training', 'Fokus wählen – fertiges Training in Sekunden') +
      modeCard('#/baustein', 'mode-blk', 'blocks', 'Baustein-Modus', draftN ? plural(draftN, 'Element', 'Elemente') + ' im Entwurf' : 'Training selbst zusammenstellen') +
      modeCard('#/trainings', 'mode-trn', 'clipboard', 'Meine Trainings', savedN ? plural(savedN, 'Training', 'Trainings') + ' gespeichert' : 'Gespeicherte Pläne & Live-Modus') +
      '</div>' +
      '<a class="pb-teaser" href="#/playbook"><span class="mode-icon">' + icon('book') + '</span><span class="pb-teaser-text"><b>Playbook</b><small>' +
      plural(playList.length, 'Spielzug', 'Spielzüge') + ' für Attack & Defense · Whiteboard</small></span>' + icon('back', 'chev-r') + '</a>' +
      '<div class="quick-actions"><a class="btn btn-ghost" href="#/drills/neu">' + icon('plus') + 'Eigenen Drill erfassen</a></div>' +
      installHint();
    return { title: state.settings.teamName, subtitle: 'Trainingsplaner', docTitle: 'Start', actions: [SETTINGS_ACTION], html, cloudRefresh: true };
  }

  /* =====================================================================
     5b. Drill-Datenbank
     ===================================================================== */
  const drillFilter = { q: '', pos: 'all', cat: '', level: '', fav: false, src: '' };
  const DRILL_SRC = { std: 'Standard-Drills', team: 'Vom Team geteilt', mine: 'Meine Drills' };

  function filterDrills(list, f) {
    const q = norm(f.q).trim();
    const words = q ? q.split(/\s+/) : [];
    return list.filter((d) => {
      if (!matchesPos(d, f.pos)) return false;
      if (f.cat && d.category !== f.cat) return false;
      if (f.level && d.level !== 'alle' && d.level !== f.level) return false;
      if (f.fav && !isFav(d.id)) return false;
      if (f.src === 'std' && !d.isDefault) return false;
      if (f.src === 'team' && !d.team && !d.shared) return false;
      if (f.src === 'mine' && !d.custom && !d.modified) return false;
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
    if (query.src != null && (query.src === '' || DRILL_SRC[query.src])) f.src = query.src;
    if (f.src === 'team' && !inTeam()) f.src = '';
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
      '<select class="select" id="drill-src" aria-label="Herkunft"><option value="">Alle Drills</option>' +
      Object.keys(DRILL_SRC).filter((k) => k !== 'team' || inTeam()).map((k) => '<option value="' + k + '"' + (f.src === k ? ' selected' : '') + '>' + esc(DRILL_SRC[k]) + '</option>').join('') + '</select>' +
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
          '<p>' + (f.fav && !favDrills().length ? 'Du hast noch keine Favoriten. Tippe auf den Stern bei einem Drill.' : 'Passe die Suche oder die Filter an – oder erfasse einen eigenen Drill.') + '</p>' +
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
      cloudRefresh: ['drills', 'fav', 'auth'],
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
        $('#drill-src', root).addEventListener('change', (e) => { f.src = e.target.value; renderResults(); });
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
          Object.assign(f, { q: '', pos: 'all', cat: '', level: '', fav: false, src: '' });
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
  const ytSearch = (d) => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(d.search || W('lacrosse ', 'women\'s lacrosse ', d) + d.name);
  const menuItem = (action, ic, label, small, danger) => '<button class="menu-item' + (danger ? ' is-danger' : '') + '" type="button" data-action="' + action + '">' +
    icon(ic) + '<span>' + esc(label) + (small ? '<small>' + esc(small) + '</small>' : '') + '</span></button>';

  let pendingDrillPrefill = null;

  function drillText(d) {
    const out = ['🥍 ' + d.name, d.positions.map((p) => POSITIONS[p].label).join(', ') + ' · ' + CATEGORIES[d.category] + ' · ' + fmtMin(d.duration) +
      (d.minPlayers > 1 ? ' · ab ' + d.minPlayers + ' ' + W('Spielern', 'Spielerinnen', d) : '')];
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
  /** Datei mit den Standard-Inhalten des Bereichs – für die Anleitung „Als Code kopieren“ */
  const codeFile = (kind, x) => 'js/' + kind + DIVISIONS[divOf(x)].suffix + '.js';
  const codeVar = (kind, x) => 'window.CL_' + kind.toUpperCase() + DIVISIONS[divOf(x)].global + ' = [';
  /** Drill als Code im Format von js/drills.js bzw. js/drills-women.js */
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
      '<h1>' + esc(d.name) + '</h1>' + (d.summary ? '<p class="lead">' + esc(d.summary) + '</p>' : '') + authorLine(d, 'Drill') +
      '<div class="facts">' + fact('clock', fmtMin(d.duration), 'Dauer') + fact('users', d.minPlayers > 1 ? 'ab ' + d.minPlayers : 'beliebig', W('Spieler', 'Spielerinnen', d)) +
      fact('level', lvl, 'Stufe') + fact('goal', d.needsGoalie ? 'nötig' : 'optional', 'Goalie') + '</div></section>' + shareStrip('drills', d) +
      '<div class="action-row">' +
      (inDiv(d) ? '<button class="btn btn-primary" type="button" data-action="add-to-draft" data-id="' + d.id + '">' + icon('plus') + 'Zum Training</button>' : '') +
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
      const items = [];
      if (!d.team) items.push(menuItem('drill-edit', 'edit', d.custom ? 'Bearbeiten' : 'Anpassen', d.custom ? '' : 'Eigene Version dieses Standard-Drills'));
      items.push(menuItem('drill-copy', 'copy', 'Als eigenen Drill kopieren', d.team ? 'Eigene Version zum Anpassen' : 'Vorlage für eine Variante'));
      if (inTeam() && d.custom && inDiv(d)) {
        items.push(d.shared ? menuItem('drill-unshare', 'users', 'Nicht mehr mit dem Team teilen', 'Bleibt in deinem privaten Bereich')
          : menuItem('drill-teamshare', 'users', 'Mit Team teilen', 'Alle in „' + cloud.team.name + '“ sehen ihn'));
      }
      if (inTeam() && d.team && (d.authorId === myUid() || isCoachRole())) items.push(menuItem('drill-unshare', 'trash', 'Aus dem Team entfernen', 'Für alle im Team', true));
      items.push(menuItem('drill-share', 'share', 'Beschreibung teilen', 'Als Text, z. B. für WhatsApp oder Mail'));
      if (d.custom || d.modified) {
        items.push(menuItem('drill-file', 'download', 'Als Datei teilen', 'Andere Coaches importieren sie in den Einstellungen'));
        items.push(menuItem('drill-code', 'code', 'Als Code kopieren', 'Für alle Coaches dauerhaft in ' + codeFile('drills', d)));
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
      cloudRefresh: ['drills', 'fav', 'auth', 'events'],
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
        'drill-teamshare': () => shareOwn('drills', id),
        'drill-unshare': () => unshareFromTeam('drills', d, () => { if (d.team) goBack('#/team/drills'); }),
        'drill-file': () => shareOrDownload('drill-' + slug(d.name) + '.json', exportJson('drills', { customDrills: [stripDrill(d)] }), d.name),
        'drill-code': () => showTextSheet('Code für ' + codeFile('drills', d), drillCode(d),
          'So wird der Drill für alle Coaches sichtbar: In deinem GitHub-Repository die Datei <code>' + codeFile('drills', d) + '</code> öffnen, diesen Code direkt unter der Zeile <code>' + codeVar('drills', d) + '</code> einfügen und speichern (Commit).' +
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
            text: '„' + d.name + '“ wird endgültig gelöscht.' + (d.shared ? ' Er wird auch aus dem Team entfernt.' : '') + (usedIn ? ' Er bleibt in ' + plural(usedIn, 'Training', 'Trainings') + ' als Name stehen, ohne Erklärung.' : ''),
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
    // Neue Drills gehören zum aktiven Bereich, bearbeitete bleiben in ihrem
    const division = editing ? divOf(editing) : state.division;
    const opt = (val, label, cur) => '<option value="' + val + '"' + (val === cur ? ' selected' : '') + '>' + esc(label) + '</option>';
    const html = (editing && !editing.custom ? '<div class="notice">' + icon('info') + '<div>Du passt einen Standard-Drill an. Die Änderung gilt nur ' + (cloud.user ? 'für dich' : 'auf diesem Gerät') + ' – „Auf Standard zurücksetzen“ stellt das Original wieder her.</div></div>' : '') +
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
      '<label class="field"><span>Mindestens ' + W('Spieler', 'Spielerinnen', { division }) + '</span><input name="minPlayers" type="number" inputmode="numeric" min="1" max="60" value="' + d.minPlayers + '"></label>' +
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
      '<label class="field"><span>Suchbegriff für YouTube (optional)</span><input name="search" maxlength="120" placeholder="z. B. ' + W('lacrosse 2v1 drill', 'women&#39;s lacrosse 2v1 drill', { division }) + '" value="' + esc(d.search) + '"></label>' +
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
      const nd = normalizeDrill(Object.assign(data, { id: editing ? editing.id : 'c-' + uid(), division, updatedAt: Date.now() }));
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
      keepOnDivision: true,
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
      (plannableEvents().length ? '<button class="btn" type="button" data-action="gen-event">' + icon('calendar') + 'Für Termin</button>' : '') +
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
      '<div class="gen-row-inline"><span class="label">' + W('Spieler', 'Spielerinnen') + '<small>inkl. Goalies</small></span>' +
      stepper('players', 1, p.players, W('Ein Spieler weniger', 'Eine Spielerin weniger'), W('Ein Spieler mehr', 'Eine Spielerin mehr')) + '</div>' +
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
        'gen-save': openSaveSheet,
        'gen-event': () => {
          const r = state.genResult;
          if (r) pickEventForPlan((ev) => makeEventPlan(r.title, r.focus, r.targetDuration || ev.duration, r.items));
        }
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
    const evLink = d0.forEvent;
    let root = null;
    let activeUid = null;
    const cur = () => state.draft || d0;

    const html = (editingT ? '<div class="notice">' + icon('edit') + '<div>Du bearbeitest <b>' + esc(editingT.title) + '</b>. Speichern überschreibt das Training.</div></div>' : '') +
      (evLink ? '<div class="notice ev-link">' + icon('calendar') + '<div>Plan für den Termin <b>' + esc(evLink.label) + '</b>. ' +
        '„Für Termin festlegen“ übernimmt ihn direkt – alle im Team sehen ihn dann. <button class="link-btn" type="button" data-action="b-unlink">Verknüpfung lösen</button></div></div>' : '') +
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
      const linked = !!(d ? d.forEvent : evLink);
      const toEvent = !linked && d && d.items.length && plannableEvents().length;
      const html = (has ? '<button class="btn" type="button" data-action="b-clear">' + icon(d.editingId ? 'x' : 'trash') + (d.editingId ? 'Verwerfen' : 'Leeren') + '</button>' : '') +
        (toEvent ? '<button class="btn" type="button" data-action="b-event">' + icon('calendar') + 'Für Termin</button>' : '') +
        '<button class="btn btn-primary" type="button" data-action="b-save"' + (d && d.items.length ? '' : ' disabled') + '>' + icon('check') + (linked ? 'Für Termin festlegen' : 'Speichern') + '</button>';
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
      if (d.forEvent) {
        const fe = d.forEvent;
        const ev = cloud.user && cloud.teamId === fe.teamId ? getEvent(fe.eventId) : null;
        if (ev && canPlanEvent(ev)) {
          setEventPlan(ev, makeEventPlan(str(d.title, 120) || ev.title, d.focus, d.targetDuration || ev.duration, d.items, d.notes));
          state.draft = null;
          save();
          toast('Plan festgelegt – alle im Team sehen ihn jetzt.');
          afterSaveNavigate('#/termin/' + ev.id);
          return;
        }
        const ok = await confirmDialog({
          title: 'Termin nicht verfügbar',
          text: 'Für „' + fe.label + '“ kannst du den Plan gerade nicht festlegen (Termin gelöscht, abgesagt oder anderes Team aktiv). Stattdessen in „Meine Trainings“ speichern?',
          ok: 'In Meine Trainings'
        });
        if (!ok) return;
        d.forEvent = null;
      }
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
      const back = d.forEvent ? '#/termin/' + d.forEvent.eventId : '';
      state.draft = null;
      save();
      if (back) goBack(back); else refresh();
    }

    const view = {
      title: editingT ? 'Training bearbeiten' : evLink ? 'Plan für Termin' : 'Baustein-Modus',
      subtitle: editingT ? editingT.title : evLink ? evLink.label : 'Training selbst zusammenstellen',
      docTitle: 'Bausteine',
      back: editingT ? '#/trainings/' + editingT.id : evLink ? '#/termin/' + evLink.eventId : undefined,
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
        'b-clear': clearDraft,
        'b-unlink': () => {
          if (state.draft) { state.draft.forEvent = null; save(); }
          toast('Verknüpfung gelöst – „Speichern“ legt das Training in „Meine Trainings“ ab.');
          refresh();
        },
        'b-event': () => {
          const d = state.draft;
          if (!d || !d.items.length) return;
          pickEventForPlan(
            (ev) => makeEventPlan(str(d.title, 120) || ev.title, d.focus, d.targetDuration || ev.duration, d.items, d.notes),
            (ev) => { state.draft = null; save(); toast('Plan festgelegt – alle im Team sehen ihn jetzt.'); go('#/termin/' + ev.id); }
          );
        }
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
    const ts = myTrainings();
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
      subtitle: ts.length ? plural(ts.length, 'Training', 'Trainings') + (cloud.user ? ' in deinem Profil' : ' auf diesem Gerät') : 'Gespeicherte Pläne',
      cloudRefresh: ['trainings', 'auth'],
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
      mixHtml(t.items) + '</section>' + areaStrip(t) +
      (t.items.length
        ? '<button class="btn btn-primary btn-lg btn-block no-print" type="button" data-action="start-live" data-id="' + id + '">' + icon('play') +
          (running ? 'Weiter (Block ' + (Math.min(L.index, groups.length - 1) + 1) + ' von ' + groups.length + ')' : 'Training starten') + '</button>'
        : '<div class="notice warn">' + icon('warn') + '<div>Dieses Training hat noch keine Elemente.</div></div>') +
      (running ? '<a class="resume-link no-print" href="#/live/' + id + '" data-action="live-restart">Von vorne beginnen</a>' : '') +
      '<div class="btn-row no-print">' + (inDiv(t) ? '<button class="btn" type="button" data-action="t-edit">' + icon('edit') + 'Bearbeiten</button>' : '') +
      (inDiv(t) && t.items.length && plannableEvents().length ? '<button class="btn" type="button" data-action="t-event">' + icon('calendar') + 'Für Termin</button>' : '') +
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
      cloudRefresh: ['trainings', 'drills', 'auth'],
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
        't-event': () => pickEventForPlan((ev) => planFromTraining(t, ev)),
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
      keepOnDivision: true,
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
  const playFilter = { q: '', type: '', src: '' };
  /** Suche und Filter gelten nur für den Bereich, in dem sie gesetzt wurden */
  function resetViewMemory() {
    Object.assign(drillFilter, { q: '', pos: 'all', cat: '', level: '', fav: false, src: '' });
    Object.assign(pickerFilter, { q: '', pos: 'all', cat: '', fav: false });
    Object.assign(playFilter, { q: '', type: '', src: '' });
  }
  const PLAY_SRC = { fav: 'Favoriten', team: 'Vom Team geteilt', mine: 'Meine Spielzüge' };
  let pendingPlayPrefill = null;

  const sideBadge = (p) => '<span class="badge ' + SIDES[p.side].cls + '">' + icon(SIDES[p.side].icon) + esc(SIDES[p.side].label) + '</span>';
  const typeBadge = (p) => '<span class="badge badge-soft">' + esc(PLAY_TYPES[p.type]) + '</span>';
  const playOrigin = (p) => (p.team ? '<span class="badge badge-team">' + icon('user') + 'von ' + esc(firstName(p.authorName) || 'Team') + '</span>'
    : p.custom ? '<span class="badge badge-custom">' + icon('user') + (p.shared ? 'von dir · geteilt' : 'von dir') + '</span>' : '') + divBadge(p);
  /** Wer hat den Eintrag erstellt? (Detailansicht von Drills und Spielzügen) */
  function authorLine(x, what) {
    if (x.embedded) return '';
    if (x.team) {
      return '<p class="author-line">' + icon('user') + '<span>Von <b>' + esc(x.authorName || 'Mitglied') + '</b>' +
        (x.sharedAt ? ' · geteilt am ' + esc(fmtDateShort(dateISO(new Date(x.sharedAt)))) : '') + '</span></p>';
    }
    if (x.custom) {
      return '<p class="author-line">' + icon('user') + '<span>Von <b>dir</b>' + (myName() ? ' (' + esc(myName()) + ')' : '') + '</span></p>';
    }
    return '<p class="author-line">' + icon('book') + '<span>Standard-' + what + ' von ' + esc(state.settings.teamName) + (x.modified ? ' · von dir angepasst' : '') + '</span></p>';
  }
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
      if (f.src === 'fav' && !isFavPlay(p.id)) return false;
      if (f.src === 'team' && !p.team && !p.shared) return false;
      if (f.src === 'mine' && !p.custom) return false;
      if (!words.length) return true;
      const hay = norm([p.name, p.summary, SIDES[p.side].label, PLAY_TYPES[p.type], p.keys.join(' '), p.mistakes.join(' '),
        p.board.layers.map((l) => l.name + ' ' + l.note).join(' ')].join(' '));
      return words.every((w) => hay.indexOf(w) >= 0);
    });
  }

  function viewPlaybook(side, query) {
    const f = playFilter;
    if (query && query.src != null && (query.src === '' || PLAY_SRC[query.src])) f.src = query.src;
    if (f.src === 'team' && !inTeam()) f.src = '';
    const all = side === 'all';
    const cnt = (s) => playList.filter((p) => p.side === s).length;
    const types = TYPE_ORDER.filter((t) => playList.some((p) => (all || p.side === side) && p.type === t));
    if (f.type && types.indexOf(f.type) < 0) f.type = '';
    let html = '';
    if (all) {
      html += '<section class="hero pb-hero">' + FIELD + '<div class="hero-logo">' + logo() + '</div><div class="hero-text">' +
        '<div class="hero-kicker">Playbook · ' + esc(state.settings.teamName) + '</div><h2>So spielen wir</h2>' + divChip() + '</div></section>' +
        '<div class="mode-grid">' +
        modeCard('#/playbook/attack', 'mode-rnd', 'bolt', 'Attack', plural(cnt('attack'), 'Spielzug', 'Spielzüge') + ' · ' + W('Aufstellungen, Dodges, Überzahl', 'Aufstellungen, Draw, freie Positionen')) +
        modeCard('#/playbook/defense', 'mode-blk', 'shield', 'Defense', plural(cnt('defense'), 'Spielzug', 'Spielzüge') + ' · ' + W('Grundstellung, Slides, Clear', 'Grundstellung, Hilfe, Clear, Unterzahl')) +
        modeCard('#/gameday', 'mode-gd', 'goal', 'Game Day', 'Spielpläne aus Spielzügen und Bausteinen – bauen in „Mein Profil“, teilen im Team') +
        modeCard('#/whiteboard', 'mode-wb', 'board', 'Whiteboard', 'Taktiktafel mit Ebenen – zeichnen, Schritt für Schritt zeigen, erklären') +
        '</div>';
    }
    html += '<div class="pb-filter">' +
      '<label class="search">' + icon('search') + '<input type="search" id="pb-q" placeholder="Spielzug suchen …" autocomplete="off" enterkeyhint="search" aria-label="Spielzüge durchsuchen" value="' + esc(f.q) + '"></label>' +
      '<div class="filter-row"><select class="select" id="pb-src" aria-label="Auswahl"><option value="">Alle Spielzüge</option>' +
      Object.keys(PLAY_SRC).filter((k) => k !== 'team' || inTeam()).map((k) => '<option value="' + k + '"' + (f.src === k ? ' selected' : '') + '>' + esc(PLAY_SRC[k]) + '</option>').join('') + '</select></div>' +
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
      cloudRefresh: ['plays', 'fav', 'auth'],
      html,
      mount(root) {
        resultsEl = $('#pb-results', root);
        renderResults();
        const q = $('#pb-q', root);
        q.addEventListener('input', debounce(() => { f.q = q.value; renderResults(); }, 150));
        $('#pb-src', root).addEventListener('change', (e) => { f.src = e.target.value; renderResults(); });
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
        'pb-reset': () => { Object.assign(f, { q: '', type: '', src: '' }); refresh(); }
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
      '<h1>' + esc(p.name) + '</h1>' + (p.summary ? '<p class="lead">' + nl2br(p.summary) + '</p>' : '') + authorLine(p, 'Spielzug') + '</section>' +
      (o.fav ? shareStrip('plays', p) : '') +
      (o.fav ? '<div class="action-row"><button class="btn fav-toggle' + (isFavPlay(p.id) ? ' is-on' : '') + '" type="button" data-action="toggle-favplay" data-id="' + esc(p.id) + '" aria-pressed="' + isFavPlay(p.id) + '">' +
        icon('star') + '<span>' + (isFavPlay(p.id) ? 'Gemerkt' : 'Merken') + '</span></button></div>' : '') +
      '<section class="card pb-board-card ' + SIDES[p.side].cls + '"><div class="pb-viewer"></div>' +
      '<div class="btn-row"><button class="btn" type="button" data-action="pb-full">' + icon('expand') + 'Vollbild</button>' +
      (inDiv(p) ? '<button class="btn" type="button" data-action="pb-wb">' + icon('board') + 'Im Whiteboard öffnen</button>' : '') + '</div></section>' +
      (layers.length > 1 || layers.some((l) => l.note)
        ? sectionCard('Ablauf Schritt für Schritt', 'list', '<ol class="steps pb-steps">' + layers.map((l, i) =>
          '<li><button class="pb-step" type="button" data-action="pb-step" data-i="' + i + '"><b>' + esc(l.name) + '</b>' + (l.note ? '<span>' + esc(l.note) + '</span>' : '') + '</button></li>').join('') + '</ol>', SIDES[p.side].cls)
        : '') +
      (p.keys.length ? sectionCard('Darauf achten', 'target', htmlList(p.keys, 'ul', 'checks')) : '') +
      (p.mistakes.length ? sectionCard('Häufige Fehler', 'warn', htmlList(p.mistakes, 'ul', 'bullets')) : '') +
      (p.video ? videoHtml(p.video) : '') +
      '<a class="btn btn-block" href="' + esc(ytSearch(p)) + '" target="_blank" rel="noopener">' + icon('video') + 'Videos dazu auf YouTube suchen' + icon('external') + '</a>' +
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
    return tagDiv({
      id: o.id, name: o.name, side: o.side, type: o.type, level: o.level, summary: o.summary,
      keys: o.keys, mistakes: o.mistakes, video: o.video, search: o.search, board: BOARD.strip(o.board)
    }, o);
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
    state.board = boardFor(state.division, boardForWhiteboard(p.board));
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

  /* ---------- Game Day: Liste, Ansicht, Baukasten ---------- */
  function gdCard(g, origin) {
    return '<a class="gd-card" href="#/gameday/' + esc(g.id) + '"><span class="gd-card-icon">' + icon('goal') + '</span><span class="play-body">' +
      (origin ? '<span class="badges">' + playOrigin(g) + '</span>' : '') + '<span class="play-name">' + esc(g.title) + '</span>' +
      '<span class="meta">' + (g.opponent ? '<span>' + icon('shield') + 'gegen ' + esc(g.opponent) + '</span>' : '') + '<span>' + icon('list') + esc(gdCounts(g)) + '</span></span></span>' +
      icon('back', 'chev-r') + '</a>';
  }

  /** „Mein Profil“ → Game Day: eigene Pläne */
  function viewGameDays() {
    const gs = myGamePlans();
    const n = gs.filter((g) => g.shared).length;
    let html = mineHead('Meine Game-Day-Pläne', n ? 'Nur für dich · ' + n + ' im Team geteilt' : 'Nur für dich sichtbar') +
      '<section class="card gd-intro"><h2 class="sec-h">' + icon('goal') + 'Game-Day-Baukasten</h2>' +
      '<p class="small">Stelle den Plan fürs Spiel aus <b>Spielzügen</b> und <b>Bausteinen</b> zusammen – Aufwärmen, Matchups, ' + W('Face-off', 'Draw, freie Positionen') + ', Clear & Ride, Timeout-Plan. ' +
      'Danach teilst du ihn mit dem Team oder trägst ihn bei einem Spiel-Termin ein.</p></section>';
    if (!gs.length) {
      html += '<div class="empty"><div class="empty-icon">' + icon('goal') + '</div><h3>Noch keine Game-Day-Pläne</h3><p>Erstelle deinen ersten Plan für das nächste Spiel.</p>' +
        '<div class="btn-row"><a class="btn btn-primary" href="#/gameday/neu">' + icon('plus') + 'Neuer Game-Day-Plan</a></div></div>';
    } else {
      html += '<div class="play-list">' + gs.map((g) => mineItem('gameplans', g, gdCard(g))).join('') + '</div>';
    }
    if (inTeam()) html += '<a class="btn btn-ghost btn-block" href="#/team/gameday">' + icon('users') + 'Game-Day-Pläne des Teams</a>';
    html += '<a class="fab" href="#/gameday/neu" aria-label="Neuer Game-Day-Plan" title="Neuer Game-Day-Plan">' + icon('plus') + '</a>';
    return { title: 'Game Day', docTitle: 'Meine Game-Day-Pläne', actions: [SETTINGS_ACTION], html, cloudRefresh: ['gameplans', 'plays', 'auth'] };
  }

  function viewGameDay(id) {
    const g = getGamePlan(id);
    if (!g) return Object.assign(messageView('Plan nicht gefunden', 'Diesen Game-Day-Plan gibt es (nicht mehr).', '#/gameday'), { cloudRefresh: ['gameplans'] });
    const own = !!g.custom;
    const here = inDiv(g);
    const coachEv = here && inTeam() && isCoachRole();
    const canRemove = !own && inTeam() && (g.authorId === myUid() || isCoachRole());
    const html = '<section class="detail-head gd-head"><div class="badges"><span class="badge badge-game">' + icon('goal') + 'Game Day</span>' + playOrigin(g) + '</div>' +
      '<h1>' + esc(g.title) + '</h1>' + (g.opponent ? '<p class="ev-series ev-opp">' + icon('shield') + 'Gegner: ' + esc(g.opponent) + '</p>' : '') +
      '<p class="author-line">' + icon('list') + '<span>' + esc(gdCounts(g)) + '</span></p>' + (own ? '' : authorLine(g, 'Plan')) +
      (g.notes ? '<p class="plan-notes">' + nl2br(g.notes) + '</p>' : '') + '</section>' +
      (own ? shareStrip('gameplans', g) : areaStrip(g)) + (!here ? '' :
      '<div class="action-row">' + (coachEv ? '<button class="btn btn-primary" type="button" data-action="gd-event">' + icon('calendar') + 'Für Spiel-Termin</button>' : '') +
      (own ? '<a class="btn' + (coachEv ? '' : ' btn-primary') + '" href="#/gameday/' + g.id + '/bearbeiten">' + icon('edit') + 'Bearbeiten</a>'
        : '<button class="btn' + (coachEv ? '' : ' btn-primary') + '" type="button" data-action="gd-copy">' + icon('copy') + 'In meine Pläne</button>') + '</div>') +
      '<div class="section-title"><span>Ablauf</span><span>' + g.items.length + '</span></div>' + gameFlowHtml(g);
    return {
      title: g.title, subtitle: own ? 'Mein Game-Day-Plan' : 'Game-Day-Plan des Teams', back: own ? '#/gameday' : '#/team/gameday', docTitle: g.title,
      tab: own ? undefined : 'tm-gameday',
      actions: [{ action: 'gd-menu', icon: 'more', label: 'Weitere Aktionen' }],
      html, cloudRefresh: ['gameplans', 'plays', 'events', 'auth'],
      on: {
        'gd-menu': () => {
          const items = [];
          if (coachEv) items.push(menuItem('gd-event', 'calendar', 'Für Spiel-Termin', 'Plan bei einem Spiel eintragen'));
          if (own && here && inTeam()) {
            items.push(g.shared ? menuItem('gd-unshare', 'users', 'Nicht mehr mit dem Team teilen', 'Bleibt in „Mein Profil“')
              : menuItem('gd-teamshare', 'users', 'Mit Team teilen', 'Alle in „' + cloud.team.name + '“ sehen ihn'));
          }
          if (!own) items.push(menuItem('gd-copy', 'copy', 'In meine Pläne kopieren', 'Eigene Version zum Anpassen'));
          items.push(menuItem('gd-share', 'share', 'Als Text teilen', 'Z. B. für den WhatsApp-Chat'));
          if (own) items.push(menuItem('gd-dup', 'copy', 'Duplizieren', 'Vorlage für das nächste Spiel'));
          if (canRemove) items.push(menuItem('gd-unshare', 'trash', 'Aus dem Team entfernen', 'Für alle im Team', true));
          if (own) items.push(menuItem('gd-delete', 'trash', 'Löschen', '', true));
          openSheet({ title: g.title, body: '<div class="menu-list">' + items.join('') + '</div>' });
        },
        'gd-event': () => pickGameEvent(g),
        'gd-teamshare': () => shareOwn('gameplans', g.id),
        'gd-unshare': () => unshareFromTeam('gameplans', g, () => { if (!own) goBack('#/team/gameday'); }),
        'gd-copy': () => {
          const c = normalizeGamePlan(Object.assign({}, g, { id: 'g' + uid(), division: state.division, createdAt: Date.now(), updatedAt: Date.now() }));
          state.gamePlans.push(c);
          save();
          toast('In „Mein Profil“ gespeichert', { action: 'Öffnen', onAction: () => { lastTab = 'my-gameday'; go('#/gameday/' + c.id); } });
        },
        'gd-share': () => shareText(g.title, gameText(g)),
        'gd-dup': () => {
          const c = normalizeGamePlan(Object.assign({}, g, { id: 'g' + uid(), title: g.title + ' (Kopie)', createdAt: Date.now(), updatedAt: Date.now() }));
          state.gamePlans.push(c);
          save();
          go('#/gameday/' + c.id + '/bearbeiten');
        },
        'gd-delete': async () => {
          const ok = await confirmDialog({
            title: 'Plan löschen?',
            text: '„' + g.title + '“ wird aus deinen Game-Day-Plänen gelöscht.' + (g.shared ? ' Er wird auch aus dem Team-Bereich entfernt.' : '') + ' Spiele, in die du ihn eingetragen hast, behalten ihn.',
            ok: 'Löschen',
            danger: true
          });
          if (!ok) return;
          state.gamePlans = state.gamePlans.filter((x) => x.id !== g.id);
          save();
          toast('Plan gelöscht');
          go('#/gameday', true);
        }
      }
    };
  }

  /** Arbeitskopie des Baukastens – bleibt erhalten, wenn man zwischendurch einen Spielzug anschaut */
  let gdWork = null;
  function viewGameBuilder(id, query) {
    const evId = query && isId(query.ev) ? query.ev : '';
    const key = (id || 'neu') + '|' + evId + '|' + state.division;
    if (!gdWork || gdWork.key !== key) {
      const ev = evId ? getEvent(evId) : null;
      const src = id ? getGamePlan(id) || (ev && ev.game && ev.game.id === id ? ev.game : null) : null;
      if (id && !src) return messageView('Plan nicht gefunden', 'Diesen Game-Day-Plan gibt es (nicht mehr).', '#/gameday');
      const g = src ? normalizeGamePlan(JSON.parse(JSON.stringify(src)))
        : normalizeGamePlan({ title: ev ? ev.title : 'Game-Day-Plan', opponent: ev ? ev.opponent : '', items: ev && ev.plays.length
          ? ev.plays.map((x) => ({ k: 'play', playId: x.id, name: x.name, side: x.side })) : [{ k: 'block', title: 'Aufwärmen' }, { k: 'block', title: 'Matchups' }] });
      // Plan von jemand anderem (Team oder Termin): als eigene Kopie bearbeiten
      const foreign = !!src && !state.gamePlans.some((x) => x.id === id);
      if (foreign) { g.id = 'g' + uid(); g.createdAt = Date.now(); }
      if (foreign || !src) { delete g.division; tagDiv(g, state); }
      gdWork = { key, g, isNew: !src, hadEv: !!ev, copyOf: foreign ? src.authorName || (ev && ev.gameBy) || 'Team' : '' };
    }
    const g = gdWork.g;
    const blocks = GD_BLOCKS[divOf(g)];
    const ev = evId ? getEvent(evId) : null; // direkt nach dem Ansetzen evtl. noch unterwegs
    if (ev && !gdWork.hadEv) {
      // Termin ist erst jetzt geladen: Titel und Gegner übernehmen, falls noch nichts eingetragen ist
      gdWork.hadEv = true;
      if (gdWork.isNew && g.title === 'Game-Day-Plan') g.title = ev.title;
      if (!g.opponent) g.opponent = ev.opponent;
    }
    const back = ev ? '#/termin/' + ev.id : id ? '#/gameday/' + id : '#/gameday';
    const html = (ev ? '<div class="notice ev-link">' + icon('calendar') + '<div><b>Für ' + esc(eventLabel(ev)) + '</b><br>„Für Termin festlegen“ speichert den Plan und trägt ihn direkt im Spiel ein.</div></div>' : '') +
      (gdWork.copyOf ? '<div class="notice">' + icon('copy') + '<div><b>Eigene Kopie</b><br>Der Plan ist von ' + esc(firstName(gdWork.copyOf) || gdWork.copyOf) +
        '. Du bearbeitest eine Kopie in „Mein Profil“ – das Original bleibt unverändert.</div></div>' : '') +
      '<form class="form" id="gd-form" novalidate><div class="form-error" id="form-error" role="alert" tabindex="-1" hidden></div>' +
      '<section class="form-group"><label class="field"><span>Titel *</span><input name="title" maxlength="120" autocomplete="off" value="' + esc(g.title) + '"></label>' +
      '<label class="field"><span>Gegner</span><input name="opponent" maxlength="80" autocomplete="off" placeholder="optional" value="' + esc(g.opponent) + '"></label>' +
      '<label class="field"><span>Notizen zum Spiel</span><textarea name="notes" rows="3" maxlength="3000" placeholder="z. B. Treffpunkt, Ziele, worauf wir achten">' + esc(g.notes) + '</textarea></label></section>' +
      '<div class="section-title"><span>Ablauf</span><span id="gd-count"></span></div><div id="gd-items" class="gd-items"></div>' +
      '<section class="card gd-add"><h2 class="sec-h">' + icon('plus') + 'Baustein hinzufügen</h2>' +
      '<button class="btn btn-primary btn-block" type="button" data-gd-plays>' + icon('layers') + 'Spielzüge aus dem Playbook</button>' +
      '<div class="chips wrap gd-chips">' + blocks.map((b, i) => '<button class="chip" type="button" data-gd-block="' + i + '">' + icon(b.icon) + esc(b.title) + '</button>').join('') + '</div></section>' +
      '<div class="form-actions"><button class="btn" type="button" data-action="gd-cancel">Abbrechen</button>' +
      '<button class="btn btn-primary" type="submit">' + icon('check') + (ev ? 'Für Termin festlegen' : 'Speichern') + '</button></div></form>';
    return {
      title: gdWork.isNew ? 'Neuer Game-Day-Plan' : gdWork.copyOf ? 'Kopie bearbeiten' : 'Plan bearbeiten', subtitle: 'Game Day', back, html, docTitle: 'Game-Day-Baukasten',
      cloudRefresh: evId && !ev ? ['events'] : false,
      keepOnDivision: true,
      on: { 'gd-cancel': () => { gdWork = null; go(back); } },
      mount(root) {
        const form = $('#gd-form', root);
        const box = $('#gd-items', form);
        function renderItems() {
          $('#gd-count', form).textContent = g.items.length;
          box.innerHTML = g.items.length ? g.items.map((it, i) => {
            const tools = '<div class="gd-tools"><button class="icon-btn" type="button" data-gd-up="' + i + '" aria-label="Nach oben"' + (i ? '' : ' disabled') + '>' + icon('up') + '</button>' +
              '<button class="icon-btn" type="button" data-gd-down="' + i + '" aria-label="Nach unten"' + (i < g.items.length - 1 ? '' : ' disabled') + '>' + icon('down') + '</button>' +
              '<button class="icon-btn" type="button" data-gd-rm="' + i + '" aria-label="Entfernen">' + icon('trash') + '</button></div>';
            if (it.k === 'play') {
              return '<article class="gd-item ' + SIDES[it.side].cls + '"><div class="gd-item-head"><span class="gd-num">' + (i + 1) + '</span>' + icon(SIDES[it.side].icon, 'gd-ic') +
                '<span class="gd-name"><b>' + esc(it.name) + '</b><small>' + esc(SIDES[it.side].label) + ' · Spielzug</small></span>' + tools + '</div>' +
                '<input class="input gd-note" data-gd-note="' + i + '" maxlength="500" placeholder="Call oder Hinweis (optional)" value="' + esc(it.note) + '"></article>';
            }
            const b = gdBlock(it.title);
            return '<article class="gd-item gd-block"><div class="gd-item-head"><span class="gd-num">' + (i + 1) + '</span>' + icon(b.icon, 'gd-ic') +
              '<input class="input gd-title" data-gd-title="' + i + '" maxlength="80" aria-label="Titel des Bausteins" value="' + esc(it.title) + '">' + tools + '</div>' +
              '<textarea class="input gd-note" data-gd-note="' + i + '" rows="2" maxlength="2000" placeholder="' + esc(b.hint) + '">' + esc(it.note) + '</textarea></article>';
          }).join('') : '<p class="small muted gd-empty">Noch leer – füge unten Spielzüge oder Bausteine hinzu.</p>';
        }
        renderItems();
        form.addEventListener('input', (e) => {
          const t = e.target;
          if (t.name === 'title') g.title = t.value;
          else if (t.name === 'opponent') g.opponent = t.value;
          else if (t.name === 'notes') g.notes = t.value;
          else if (t.hasAttribute('data-gd-note')) g.items[+t.getAttribute('data-gd-note')].note = t.value;
          else if (t.hasAttribute('data-gd-title')) g.items[+t.getAttribute('data-gd-title')].title = t.value;
        });
        form.addEventListener('click', (e) => {
          const b = e.target.closest('button');
          if (!b) return;
          const swap = (i, j) => { const x = g.items[i]; g.items[i] = g.items[j]; g.items[j] = x; renderItems(); };
          if (b.hasAttribute('data-gd-up')) { const i = +b.getAttribute('data-gd-up'); if (i > 0) swap(i, i - 1); return; }
          if (b.hasAttribute('data-gd-down')) { const i = +b.getAttribute('data-gd-down'); if (i < g.items.length - 1) swap(i, i + 1); return; }
          if (b.hasAttribute('data-gd-rm')) { g.items.splice(+b.getAttribute('data-gd-rm'), 1); renderItems(); return; }
          if (b.hasAttribute('data-gd-block')) {
            const blk = blocks[+b.getAttribute('data-gd-block')];
            g.items.push({ k: 'block', title: blk.title, note: '' });
            renderItems();
            const last = box.querySelector('.gd-item:last-child textarea');
            if (last) { last.scrollIntoView({ block: 'center', behavior: 'smooth' }); last.focus({ preventScroll: true }); }
            return;
          }
          if (b.hasAttribute('data-gd-plays')) {
            const cur = g.items.filter((it) => it.k === 'play').map((it) => it.playId);
            pickPlaysSheet(cur, (plays) => {
              const keep = new Set(plays.map((x) => x.id));
              g.items = g.items.filter((it) => it.k !== 'play' || keep.has(it.playId));
              const have = new Set(g.items.filter((it) => it.k === 'play').map((it) => it.playId));
              plays.forEach((x) => { if (!have.has(x.id)) g.items.push({ k: 'play', playId: x.id, name: x.name, side: x.side, note: '' }); });
              renderItems();
            });
          }
        });
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          if (document.activeElement) document.activeElement.blur();
          const errEl = $('#form-error', form);
          if (!str(g.title, 120)) { errEl.textContent = 'Bitte einen Titel eingeben.'; errEl.hidden = false; errEl.focus(); return; }
          if (!g.items.length) { errEl.textContent = 'Füge mindestens einen Spielzug oder Baustein hinzu.'; errEl.hidden = false; errEl.focus(); return; }
          const out = normalizeGamePlan(Object.assign({}, g, { updatedAt: Date.now() }));
          const i = state.gamePlans.findIndex((x) => x.id === out.id);
          if (i >= 0) state.gamePlans[i] = out; else state.gamePlans.push(out);
          save();
          gdWork = null;
          const evNow = evId ? getEvent(evId) : null;
          if (evNow) {
            setEventGame(evNow, out);
            toast('Game-Day-Plan festgelegt – alle im Team sehen ihn jetzt.');
            go('#/termin/' + evNow.id, true);
            return;
          }
          toast('Plan gespeichert');
          go('#/gameday/' + out.id, true);
        });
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
      if (inTeam() && p.custom && inDiv(p)) {
        items.push(p.shared ? menuItem('pb-unshare', 'users', 'Nicht mehr mit dem Team teilen', 'Bleibt in deinem privaten Bereich')
          : menuItem('pb-teamshare', 'users', 'Mit Team teilen', 'Alle in „' + cloud.team.name + '“ sehen ihn'));
      }
      if (inTeam() && p.team && (p.authorId === myUid() || isCoachRole())) items.push(menuItem('pb-unshare', 'trash', 'Aus dem Team entfernen', 'Für alle im Team', true));
      items.push(menuItem('pb-copy', 'copy', 'Als eigenen Spielzug kopieren', 'Vorlage für eine Variante'));
      items.push(menuItem('pb-link', 'share', 'Link teilen', W('Spieler', 'Spielerinnen', p) + ' öffnen den Spielzug direkt in der App'));
      items.push(menuItem('pb-text', 'note', 'Als Text teilen', 'Erklärung für WhatsApp oder Mail'));
      if (p.custom) {
        items.push(menuItem('pb-file', 'download', 'Als Datei teilen', 'Andere Coaches importieren sie in den Einstellungen'));
        items.push(menuItem('pb-code', 'code', 'Als Code kopieren', 'Für alle dauerhaft in ' + codeFile('plays', p)));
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
      html: playDetailHtml(p, { fav: true }),
      cloudRefresh: ['plays', 'auth'],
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
        'pb-teamshare': () => shareOwn('plays', p.id),
        'pb-unshare': () => unshareFromTeam('plays', p, () => { if (p.team) goBack('#/team/spielzuege'); }),
        'pb-file': () => shareOrDownload('spielzug-' + slug(p.name) + '.json', exportJson('plays', { customPlays: [Object.assign(stripPlay(p), { updatedAt: p.updatedAt })] }), p.name),
        'pb-code': () => showTextSheet('Code für ' + codeFile('plays', p), playCode(p),
          'So sehen alle ' + W('Spieler', 'Spielerinnen', p) + ' und Coaches den Spielzug: In deinem GitHub-Repository die Datei <code>' + codeFile('plays', p) +
          '</code> öffnen, diesen Code direkt unter der Zeile <code>' + codeVar('plays', p) + '</code> einfügen und speichern (Commit).'),
        'pb-delete': async () => {
          const ok = await confirmDialog({ title: 'Spielzug löschen?', text: '„' + p.name + '“ wird endgültig gelöscht.' + (p.shared ? ' Er wird auch aus dem Team entfernt.' : ''), ok: 'Löschen', danger: true });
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
          toast(inDiv(np) ? 'Ins Playbook übernommen' : 'Übernommen – im Playbook von ' + DIVISIONS[divOf(np)].label);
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
    // Neue Spielzüge gehören zum aktiven Bereich, bearbeitete bleiben in ihrem
    const division = editing ? divOf(editing) : state.division;
    let d;
    if (editing) d = normalizePlay(JSON.parse(JSON.stringify(editing)));
    else if (pendingPlayPrefill) {
      d = normalizePlay(Object.assign({}, pendingPlayPrefill, { id: 'neu', division }));
      if (!pendingPlayPrefill.name) d.name = '';
      pendingPlayPrefill = null;
    } else {
      const side = SIDES[query.side] ? query.side : 'attack';
      d = normalizePlay({ id: 'neu', division, side, board: BOARD.empty(side, division) });
      d.name = '';
    }
    const opt = (val, label, cur) => '<option value="' + val + '"' + (val === cur ? ' selected' : '') + '>' + esc(label) + '</option>';
    const html = '<form class="form" id="play-form" novalidate>' +
      '<div class="form-error" id="form-error" role="alert" tabindex="-1" hidden></div>' +
      '<section class="form-group"><div class="form-group-head"><h2>Grunddaten</h2></div>' +
      '<label class="field"><span>Name *</span><input name="name" maxlength="120" autocomplete="off" placeholder="' + W('z. B. Dodge von X mit Crease-Cut', 'z. B. Give &amp; Go von oben', d) + '" value="' + esc(d.name) + '"></label>' +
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
      '<label class="field"><span>Suchbegriff für YouTube (optional)</span><input name="search" maxlength="120" placeholder="z. B. ' + W('lacrosse 2-3-1 offense', 'women&#39;s lacrosse 2-3-1 offense', d) + '" value="' + esc(d.search) + '"></label></section>' +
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
        division,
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
      keepOnDivision: true,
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
    const div = state.division;
    if (!state.board) state.board = BOARD.empty('attack', div);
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
          onChange: (b) => { storeBoard(div, b); saveSoon(); },
          menu: [
            { icon: 'check', label: 'Als Spielzug speichern', small: 'Mit Namen, Erklärung und Video ins Playbook', run: (api) => {
              const b = api.getBoard();
              pendingPlayPrefill = { side: b.view === 'defense' ? 'defense' : 'attack', board: BOARD.clone(b) };
              go('#/spielzug/neu');
            } },
            { icon: 'book', label: 'Spielzug als Vorlage laden', small: 'Einen Spielzug aus dem Playbook aufs Whiteboard holen', run: (api) => pickPlay((p) => {
              api.setBoard(boardFor(div, boardForWhiteboard(p.board)));
              toast('„' + p.name + '“ geladen – mit ↶ rückgängig');
            }) },
            { icon: 'plus', label: 'Neues leeres Whiteboard', small: 'Lässt sich mit ↶ rückgängig machen', run: (api) => api.setBoard(BOARD.empty(api.getBoard().view, div)) }
          ]
        });
      },
      cleanup() {
        if (!ed) return;
        storeBoard(div, ed.getBoard());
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
    let elsewhere = 0;
    const newTrainings = [];
    [raw.customDrills, raw.trainings, raw.gamePlans, raw.customPlays].forEach((l) => { if (Array.isArray(l)) elsewhere += l.filter((x) => !inDiv(x)).length; });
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
    (Array.isArray(raw.gamePlans) ? raw.gamePlans : []).forEach((x) => {
      const g = x && isId(x.id) ? normalizeGamePlan(x) : null;
      if (!g) return;
      const i = state.gamePlans.findIndex((c) => c.id === g.id);
      if (i < 0) { state.gamePlans.push(g); trainings++; } else if (g.updatedAt > state.gamePlans[i].updatedAt) { state.gamePlans[i] = g; trainings++; }
    });
    (Array.isArray(raw.customPlays) ? raw.customPlays : []).forEach((x) => {
      if (!x || !isId(x.id) || DEFAULT_PLAY_IDS.has(x.id)) return;
      const p = normalizePlay(x);
      const i = state.customPlays.findIndex((c) => c.id === p.id);
      if (i < 0) { p.updatedAt = p.updatedAt || Date.now(); state.customPlays.push(p); plays++; }
      else if (p.updatedAt > (state.customPlays[i].updatedAt || 0)) { state.customPlays[i] = p; plays++; }
    });
    if (raw.kind === 'backup') {
      if (raw.board && typeof raw.board === 'object' && inDiv(raw) && !(state.board && BOARD.count(state.board))) state.board = boardFor(state.division, raw.board);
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
    if (elsewhere) parts.push('teils bei ' + DIVISIONS[otherDiv()].label);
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
    const stdN = (div) => DEFAULT_DRILLS.filter((d) => divOf(d) === div).length;
    // Mit Konto steht die Auswahl unter „Konto“ (Bereich und Team gehören dort zusammen)
    const html = (cloud.user ? '' : divisionCard()) + sectionCard('Team', 'users',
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
        '<p class="small muted">Eigene Drills, Spielzüge, Trainings und Favoriten sind ' + (cloud.user
          ? 'in deinem Konto gespeichert und auf allen deinen Geräten gleich. Ein Backup ist eine zusätzliche Kopie, z. B. für andere Coaches.'
          : 'nur auf diesem Gerät gespeichert. Mit einem Backup überträgst du sie auf ein anderes Gerät oder an andere Coaches.') +
        ' Beim Import wird zusammengeführt – es wird nichts gelöscht.</p>' +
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
        '<p class="small muted">Trainingsplaner für ' + esc(s.teamName) + ' · Version ' + APP_VERSION + ' · ' + stdN('women') + ' Standard-Drills für Frauen- und ' + stdN('men') +
        ' für Männerlacrosse. Läuft komplett im Browser und funktioniert nach dem ersten Laden auch offline.</p>' +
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
            division: state.division,
            board: state.board,
            trainings: state.trainings,
            gamePlans: state.gamePlans,
            favorites: state.favorites,
            hiddenDrills: state.hiddenDrills
          });
          shareOrDownload('cl-trainer-backup-' + todayISO() + '.json', data, 'Backup Trainingsplaner');
        },
        's-unhide': () => {
          state.hiddenDrills = state.hiddenDrills.filter((x) => !drillMap.has(x));
          save();
          refresh();
          toast('Alle Drills sind wieder sichtbar');
        },
        's-reset': async () => {
          if (cloud.user) {
            toast('Du bist angemeldet – bitte zuerst unter „Mein Profil“ → Konto abmelden. Deine Profil-Daten bleiben dabei erhalten.', { duration: 6000 });
            go('#/profil');
            return;
          }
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
     5k. Login, Profil & Team (Firebase)
     ---------------------------------------------------------------------
     Ohne Eintrag in js/firebase-config.js läuft alles wie bisher nur lokal.
     Mit Login:
       - Privater Bereich: eigene Drills, Spielzüge, Trainings und Favoriten liegen im
         Profil (users/{uid}) und sind auf allen Geräten gleich.
       - Team-Bereich (teams/{teamId}): Termine mit An-/Abmeldung, Trainingsvorschlag
         nach den Zusagen, verantwortliche Person, geteilte Drills und Spielzüge.
     Gespeichert wird lokal wie bisher; save() lädt Änderungen danach automatisch hoch.
     ===================================================================== */
  const PRIV_KINDS = {
    drills: { key: 'customDrills', norm: normalizeDrill, rebuild: () => rebuildIndex(), label: ['eigener Drill', 'eigene Drills'] },
    plays: { key: 'customPlays', norm: normalizePlay, rebuild: () => rebuildPlays(), label: ['eigener Spielzug', 'eigene Spielzüge'] },
    trainings: { key: 'trainings', norm: normalizeTraining, rebuild: () => {}, label: ['Training', 'Trainings'], private: true },
    gameplans: { key: 'gamePlans', norm: normalizeGamePlan, rebuild: () => {}, label: ['Game-Day-Plan', 'Game-Day-Pläne'], optional: true }
  };
  /** Was zuletzt mit der Datenbank abgeglichen wurde (id → JSON). null = noch nicht geladen. */
  const synced = { drills: null, plays: null, trainings: null, gameplans: null, fav: null };
  const privSubs = [];
  const teamSubs = [];
  let pendingProfile = null;
  let leavingTeam = '';
  const ownSubs = [];
  let requestKnown = false;
  let retriedTeam = '';
  let migratedCount = 0;
  const suggestRolls = {};
  const JOIN_KEY = 'cl-join-code';
  const JOIN_DIV_KEY = 'cl-join-div';

  const loggedIn = () => !!cloud.user;
  const inTeam = () => !!(cloud.user && cloud.teamId && cloud.member && cloud.team);
  const isCoachRole = () => !!(cloud.member && (cloud.member.role === 'admin' || cloud.member.role === 'coach'));
  const isAdminRole = () => !!(cloud.member && cloud.member.role === 'admin');
  const myName = () => (cloud.profile && cloud.profile.name) || (cloud.user ? cloud.user.email.split('@')[0] : '');
  const teamPath = (sub) => 'teams/' + cloud.teamId + (sub ? '/' + sub : '');
  const unsubAll = (arr) => { arr.forEach((u) => { try { u(); } catch (e) { /* egal */ } }); arr.length = 0; };
  const isObj = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
  const union = (a, b) => Array.from(new Set((a || []).concat(b || [])));
  const posList = (v) => Array.from(new Set((Array.isArray(v) ? v : []).filter((p) => PLAYER_POS[p])));
  const firstName = (n) => String(n || '').trim().split(/\s+/)[0] || '';
  function initials(n) {
    const w = String(n || '').trim().split(/\s+/).filter(Boolean);
    return ((w[0] || '?').charAt(0) + (w.length > 1 ? w[w.length - 1].charAt(0) : '')).toUpperCase();
  }
  const avatar = (n, cls) => '<span class="avatar' + (cls ? ' ' + cls : '') + '" aria-hidden="true">' + esc(initials(n)) + '</span>';
  const ppBadge = (p) => '<span class="badge ' + PLAYER_POS[p].cls + '">' + esc(PLAYER_POS[p].label) + '</span>';
  const ppBadges = (list) => (list || []).map(ppBadge).join('');
  const addDaysISO = (iso, n) => {
    const d = isoToDate(iso) || new Date();
    d.setDate(d.getDate() + n);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  };
  const evKey = (e) => e.date + ' ' + (e.time || '99:99');
  const byEv = (a, b) => evKey(a).localeCompare(evKey(b));
  const evEnd = (e) => (parseHM(e.time) == null ? '' : fmtHM(parseHM(e.time) + e.duration));
  /* ---------- Serien (wiederkehrende Termine) ---------- */
  const SERIES_MAX = 100;
  const WD_ORDER = [1, 2, 3, 4, 5, 6, 0];   // Mo … So
  const dateISO = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const fmtDateYear = (iso) => { const d = isoToDate(iso); return d ? d.getDate() + '. ' + MON[d.getMonth()] + ' ' + d.getFullYear() : ''; };
  /** Alle Daten von start bis until an den Wochentagen wds (0 = So), jede bzw. jede zweite Woche. */
  function seriesDates(start, until, wds, every) {
    const out = [];
    const s0 = isoToDate(start);
    const u = isoToDate(until);
    if (!s0 || !u || u < s0 || !wds.length) return out;
    const monday = new Date(s0);
    monday.setDate(s0.getDate() - ((s0.getDay() + 6) % 7));
    for (const d = new Date(s0); d <= u && out.length <= SERIES_MAX; d.setDate(d.getDate() + 1)) {
      if (wds.indexOf(d.getDay()) < 0) continue;
      const week = Math.floor(Math.round((d - monday) / 86400000) / 7);
      if (week % (every || 1)) continue;
      out.push(dateISO(d));
    }
    return out;
  }
  function seriesText(wds, every, last) {
    const days = WD_ORDER.filter((w) => wds.indexOf(w) >= 0).map((w) => WD[w]);
    const list = days.length > 1 ? days.slice(0, -1).join(', ') + ' & ' + days[days.length - 1] : days[0] || '';
    return (every === 2 ? 'Alle 2 Wochen' : 'Jede Woche') + ' ' + list + (last ? ' · bis ' + fmtDateYear(last) : '');
  }
  /** Dieser und alle folgenden Termine derselben Serie (sortiert). */
  const seriesFrom = (ev) => (ev.seriesId ? cloud.events.filter((e) => e.seriesId === ev.seriesId && e.date >= ev.date) : [ev]);
  /** Alle Termine einer Serie – auch ältere, die nicht mehr geladen sind – einmalig abfragen. */
  function fetchSeries(seriesId) {
    return new Promise((resolve, reject) => {
      let un = null;
      let done = false;
      let cached = null;
      const stop = () => setTimeout(() => { if (un) un(); }, 0);
      const finish = (docs) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        stop();
        resolve(docs.map(normalizeEvent).filter(Boolean).sort((a, b) => evKey(a).localeCompare(evKey(b))));
      };
      const timer = setTimeout(() => {
        if (cached) { finish(cached); return; }
        if (done) return;
        done = true;
        stop();
        reject(Object.assign(new Error('timeout'), { code: 'timeout' }));
      }, 8000);
      un = cloud.driver.db.watchCol(teamPath('events'), { where: ['seriesId', '==', seriesId] }, (docs, fromCache) => {
        if (fromCache) { cached = docs; return; }
        finish(docs);
      }, (e) => { if (done) return; done = true; clearTimeout(timer); reject(e); });
    });
  }
  /** Coaches eines Termins */
  const isEvCoach = (ev, u) => ev.coaches.some((c) => c.id === (u || cloud.user.uid));
  const coachNamesOf = (ev) => ev.coaches.map((c) => memberName(c.id, c.name)).filter(Boolean);
  const coachList = (ids) => ids.map((u) => { const m = memberById(u); return m ? { id: u, name: m.name } : null; }).filter(Boolean);
  /** Coach-Auswahl: alle Mitglieder gleichwertig – auch Spieler/innen können ein Training coachen. */
  function coachChips(selected) {
    const chip = (m) => '<label class="check-chip"><input type="checkbox" name="coach" value="' + esc(m.uid) + '"' + (selected.indexOf(m.uid) >= 0 ? ' checked' : '') + '><span>' + esc(m.name) + '</span></label>';
    return '<div class="chips wrap coach-chips">' + cloud.members.slice().sort(byName).map(chip).join('') + '</div>';
  }

  /* Termin-Art (Training/Spiel), Google Maps und Spielzüge fürs Spiel */
  const isGame = (ev) => !!ev && ev.kind === 'game';
  const kindWord = (ev) => KINDS[isGame(ev) ? 'game' : 'training'].label;
  const mapsUrl = (q) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
  const routeUrl = (q) => 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(q);
  const mapsEmbed = (q) => 'https://maps.google.com/maps?q=' + encodeURIComponent(q) + '&z=15&output=embed';
  /** Bisherige Orte, neueste zuerst – als Vorschläge im Formular */
  function knownPlaces() {
    const seen = new Set();
    return cloud.events.slice().sort((a, b) => b.createdAt - a.createdAt).map((e) => e.place)
      .filter((x) => x && !seen.has(x.toLowerCase()) && seen.add(x.toLowerCase())).slice(0, 15);
  }
  /** Karte mit Ort, „In Google Maps öffnen“ und „Route planen“ */
  function placeCard(place) {
    if (!place) return '';
    return '<section class="card map-card"><h2 class="sec-h">' + icon('pin') + 'Ort</h2><p class="map-place">' + esc(place) + '</p>' +
      (navigator.onLine === false ? '' : '<div class="map-frame"><iframe src="' + esc(mapsEmbed(place)) + '" title="Karte: ' + esc(place) + '" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>') +
      '<div class="btn-row"><a class="btn" href="' + esc(mapsUrl(place)) + '" target="_blank" rel="noopener">' + icon('pin') + 'In Google Maps öffnen</a>' +
      '<a class="btn" href="' + esc(routeUrl(place)) + '" target="_blank" rel="noopener">' + icon('external') + 'Route planen</a></div></section>';
  }
  /** Spielzüge aus dem Playbook fürs Spiel wählen (Standard, Team und eigene) */
  function pickPlaysSheet(selected, onDone) {
    const sel = new Set(selected);
    const groups = Object.keys(SIDES).map((side) => {
      const list = playList.filter((x) => x.side === side).sort((a, b) => (isFavPlay(b.id) - isFavPlay(a.id)) || byName(a, b));
      if (!list.length) return '';
      return '<p class="sheet-sub">' + esc(SIDES[side].label) + '</p><div class="pick-list">' + list.map((x) => {
        const priv = x.custom && !x.shared;
        const sub = [PLAY_TYPES[x.type] || '', isFavPlay(x.id) ? '★ Favorit' : '', x.team ? 'Team' : '',
          priv ? 'Nur bei dir gespeichert – andere sehen ihn erst, wenn du ihn mit dem Team teilst' : ''].filter(Boolean).join(' · ');
        return '<label class="pick-row"><input type="checkbox" value="' + esc(x.id) + '"' + (sel.has(x.id) ? ' checked' : '') + '>' +
          '<span class="pick-box">' + icon('check') + '</span><span class="pick-text"><b>' + esc(x.name) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span></label>';
      }).join('') + '</div>';
    }).join('');
    openSheet({
      title: 'Spielzüge fürs Spiel',
      tall: true,
      body: '<p class="small muted">Wähle die Spielzüge aus dem Playbook, die ihr im Spiel braucht. Alle im Team sehen sie im Termin und können sie Schritt für Schritt anschauen.</p>' +
        (groups || '<p class="small muted">Das Playbook ist noch leer.</p>'),
      foot: '<button class="btn" type="button" data-sheet-close>Abbrechen</button><button class="btn btn-primary" type="button" data-pp-ok>' + icon('check') + '<span>Übernehmen</span></button>',
      onMount(el) {
        const ok = el.querySelector('[data-pp-ok]');
        const checked = () => $$('.pick-list input', el).filter((x) => x.checked);
        const upd = () => { const n = checked().length; ok.lastChild.textContent = n ? 'Übernehmen (' + n + ')' : 'Übernehmen'; };
        el.addEventListener('change', upd);
        upd();
        ok.addEventListener('click', () => {
          const plays = checked().map((x) => getPlay(x.value)).filter(Boolean).map((x) => ({ id: x.id, name: x.name, side: x.side }));
          closeSheet(() => onDone(plays));
        });
      }
    });
  }
  /** Game-Plan im Termin: gewählte Spielzüge, nach Attack und Defense */
  function gamePlaysHtml(ev, canEdit) {
    if (ev.game) {
      const g = ev.game;
      return '<section class="card plan-card game-card"><div class="plan-head"><div><div class="eyebrow">' + icon('goal') + 'Game-Day-Plan</div>' +
        '<h2>' + esc(g.title) + '</h2><div class="meta"><span>' + icon('list') + esc(gdCounts(g)) + '</span>' + (ev.gameBy ? '<span>von ' + esc(firstName(ev.gameBy)) + '</span>' : '') + '</div></div></div>' +
        (g.notes ? '<p class="plan-notes">' + nl2br(g.notes) + '</p>' : '') +
        '<div class="btn-row"><button class="btn" type="button" data-action="game-share">' + icon('share') + 'Teilen</button>' +
        '<button class="btn" type="button" data-action="game-copy">' + icon('copy') + 'In meine Pläne</button></div>' +
        (canEdit ? '<div class="btn-row"><button class="btn btn-ghost btn-sm" type="button" data-action="game-edit">' + icon('edit') + 'Plan bearbeiten</button>' +
          '<button class="btn btn-ghost btn-sm" type="button" data-action="game-pick">' + icon('clipboard') + 'Anderer Plan</button>' +
          '<button class="btn btn-ghost btn-sm danger-text" type="button" data-action="game-clear">' + icon('trash') + 'Entfernen</button></div>' : '') + '</section>' +
        '<div class="section-title"><span>Ablauf</span><span>' + g.items.length + '</span></div>' + gameFlowHtml(g);
    }
    const n = ev.plays.length;
    let html = '<section class="card plan-card game-card"><div class="plan-head"><div><div class="eyebrow">' + icon('goal') + 'Game-Plan</div>' +
      '<h2>' + (n ? plural(n, 'Spielzug', 'Spielzüge') + ' fürs Spiel' : 'Spielzüge fürs Spiel') + '</h2>' +
      (n ? '<div class="meta">' + Object.keys(SIDES).map((sd) => {
        const k = ev.plays.filter((x) => x.side === sd).length;
        return k ? '<span>' + icon(SIDES[sd].icon) + k + ' ' + esc(SIDES[sd].label) + '</span>' : '';
      }).join('') + '</div>' : '') + '</div></div>' +
      (n ? '' : '<p class="small">' + (canEdit ? 'Wähle Spielzüge aus dem Playbook – das Team sieht sie hier und kann sie vor dem Spiel anschauen.' : 'Der Coach wählt die Spielzüge fürs Spiel noch aus.') + '</p>') +
      (canEdit ? '<div class="btn-row"><button class="btn btn-primary" type="button" data-action="game-pick">' + icon('blocks') + 'Game-Day-Plan wählen</button>' +
        '<button class="btn" type="button" data-action="game-plays">' + icon(n ? 'edit' : 'plus') + (n ? 'Spielzüge ändern' : 'Nur Spielzüge') + '</button></div>' : '') + '</section>';
    Object.keys(SIDES).forEach((sd) => {
      const list = ev.plays.filter((x) => x.side === sd);
      if (!list.length) return;
      html += '<div class="section-title"><span>' + esc(SIDES[sd].label) + '</span><span>' + list.length + '</span></div><div class="play-list">' + list.map((x) => {
        const pl = getPlay(x.id);
        return pl ? playCard(pl) : '<div class="play-card play-missing ' + SIDES[sd].cls + '"><span class="play-body"><span class="play-name">' + esc(x.name || 'Spielzug') + '</span>' +
          '<span class="play-sum">Nicht verfügbar – dieser Spielzug ist nicht (mehr) mit dem Team geteilt.</span></span></div>';
      }).join('') + '</div>';
    });
    return html;
  }

  /* ---------- Game-Day-Pläne ---------- */
  /** Eigener Plan (custom, evtl. auch im Team geteilt) oder ein im Team geteilter Plan (team) */
  function getGamePlan(id) {
    const t = teamData.gameplans.find((g) => g.id === id) || null;
    const own = state.gamePlans.find((g) => g.id === id);
    if (own) return Object.assign({}, own, { custom: true, shared: !!(t && t.authorId === myUid()) });
    return t ? Object.assign({}, t, { team: true }) : null;
  }
  const myGamePlans = () => state.gamePlans.filter(inDiv).map((g) => getGamePlan(g.id)).filter(Boolean).sort((a, b) => b.updatedAt - a.updatedAt);
  /** Im Team geteilte Pläne, die nicht (mehr) in „Mein Profil“ liegen */
  const teamPlansOthers = () => teamData.gameplans.filter((g) => !state.gamePlans.some((x) => x.id === g.id))
    .map((g) => getGamePlan(g.id)).filter(Boolean).sort((a, b) => (b.sharedAt || 0) - (a.sharedAt || 0));
  const ALL_GD_BLOCKS = GD_BLOCKS.men.concat(GD_BLOCKS.women);
  const gdBlock = (title) => ALL_GD_BLOCKS.find((b) => b.title === title) || ALL_GD_BLOCKS[ALL_GD_BLOCKS.length - 1];
  /** Spielzüge eines Plans (für Termin-Karte, Teilen und Zählen) */
  function playsOfPlan(g) {
    const seen = new Set();
    return g.items.filter((it) => it.k === 'play' && !seen.has(it.playId) && seen.add(it.playId)).map((it) => ({ id: it.playId, name: it.name, side: it.side }));
  }
  function gdCounts(g) {
    const n = g.items.filter((it) => it.k === 'play').length;
    const b = g.items.length - n;
    return [n ? plural(n, 'Spielzug', 'Spielzüge') : '', b ? plural(b, 'Baustein', 'Bausteine') : ''].filter(Boolean).join(' · ') || 'Noch leer';
  }
  /** Ablauf eines Game-Day-Plans: Bausteine und Spielzüge (mit Skizze) in Reihenfolge */
  function gameFlowHtml(g) {
    if (!g.items.length) return '<p class="small muted">Dieser Plan hat noch keine Bausteine.</p>';
    return '<ol class="gd-flow">' + g.items.map((it, i) => {
      if (it.k === 'block') {
        const b = gdBlock(it.title);
        return '<li class="gd-step"><span class="gd-num">' + (i + 1) + '</span><section class="card gd-block-view"><h3>' + icon(b.icon) + esc(it.title) + '</h3>' +
          (it.note ? '<p>' + nl2br(it.note) + '</p>' : '') + '</section></li>';
      }
      const pl = getPlay(it.playId);
      return '<li class="gd-step"><span class="gd-num">' + (i + 1) + '</span><div class="gd-play-view">' +
        (pl ? playCard(pl) : '<div class="play-card play-missing ' + SIDES[it.side].cls + '"><span class="play-body"><span class="play-name">' + esc(it.name) + '</span>' +
          '<span class="play-sum">Nicht verfügbar – dieser Spielzug ist nicht (mehr) mit dem Team geteilt.</span></span></div>') +
        (it.note ? '<p class="gd-call">' + icon('flag') + esc(it.note) + '</p>' : '') + '</div></li>';
    }).join('') + '</ol>';
  }
  function gameText(g) {
    const out = ['🥍 ' + g.title + (g.opponent ? ' – gegen ' + g.opponent : '')];
    if (g.notes) out.push('', g.notes);
    g.items.forEach((it, i) => {
      out.push('', (i + 1) + '. ' + (it.k === 'play' ? it.name + ' (' + SIDES[it.side].label + ')' : it.title));
      if (it.note) out.push('   ' + it.note);
    });
    return out.join('\n');
  }
  /** Game-Day-Plan in einen Spiel-Termin übernehmen (null = entfernen) */
  function setEventGame(ev, g) {
    const data = g
      ? { gameJson: JSON.stringify(normalizeGamePlan(Object.assign({}, g, { updatedAt: Date.now() }))), gameBy: myName(), plays: playsOfPlan(g), updatedAt: Date.now() }
      : { gameJson: '', gameBy: '', plays: [], updatedAt: Date.now() };
    cloud.driver.db.update(teamPath('events/' + ev.id), data).catch(writeError);
  }
  const gameEvents = () => {
    if (!inTeam() || !isCoachRole()) return [];
    const today = todayISO();
    return cloud.events.filter((e) => isGame(e) && !e.cancelled && e.date >= today);
  };
  /** Gespeicherten Plan einem Spiel-Termin zuweisen */
  function pickGameEvent(g) {
    const evs = gameEvents();
    openSheet({
      title: 'Für welches Spiel?',
      tall: evs.length > 4,
      body: evs.length
        ? '<div class="menu-list">' + evs.map((e) => '<button class="menu-item" type="button" data-pick-ev="' + e.id + '">' + icon('goal') + '<span>' + esc(e.title) +
          '<small>' + esc(fmtDateShort(e.date) + (e.time ? ' · ' + e.time : '') + (e.game ? ' · hat schon einen Plan' : '')) + '</small></span></button>').join('') + '</div>'
        : '<p class="small muted">Es gibt noch kein kommendes Spiel. Setze unter Team → Termine ein Spiel an (Art „Spiel“).</p>' +
          '<div class="btn-row"><button class="btn btn-primary" type="button" data-go-new>' + icon('plus') + 'Termin ansetzen</button></div>',
      onMount(el) {
        el.addEventListener('click', (e) => {
          if (e.target.closest('[data-go-new]')) { closeSheet(() => go('#/termin/neu')); return; }
          const b = e.target.closest('[data-pick-ev]');
          if (!b) return;
          const ev = getEvent(b.getAttribute('data-pick-ev'));
          if (!ev) return;
          closeSheet(async () => {
            if (ev.game && !(await confirmDialog({ title: 'Plan ersetzen?', text: '„' + ev.title + '“ hat schon den Game-Day-Plan „' + ev.game.title + '“. Durch „' + g.title + '“ ersetzen?', ok: 'Ersetzen' }))) return;
            setEventGame(ev, g);
            toast('Plan für ' + fmtDateShort(ev.date) + ' eingetragen', { action: 'Ansehen', onAction: () => go('#/termin/' + ev.id) });
          });
        });
      }
    });
  }
  /** Im Spiel-Termin: eigenen oder im Team geteilten Plan wählen – oder neu erstellen */
  function pickGamePlanFor(ev) {
    const gs = myGamePlans();
    const tp = teamPlansOthers();
    const row = (g, extra) => '<button class="menu-item" type="button" data-gd-pick="' + esc(g.id) + '">' + icon('goal') + '<span>' + esc(g.title) +
      '<small>' + esc([extra, g.opponent ? 'gegen ' + g.opponent : '', gdCounts(g)].filter(Boolean).join(' · ')) + '</small></span></button>';
    openSheet({
      title: 'Game-Day-Plan für ' + fmtDateShort(ev.date),
      tall: gs.length + tp.length > 3,
      body: '<div class="menu-list"><button class="menu-item" type="button" data-gd-new>' + icon('blocks') + '<span>Neuen Plan erstellen<small>Im Game-Day-Baukasten – „Für Termin festlegen“ übernimmt ihn direkt</small></span></button></div>' +
        '<p class="sheet-sub">Meine Game-Day-Pläne</p>' +
        (gs.length ? '<div class="menu-list">' + gs.map((g) => row(g, '')).join('') + '</div>'
          : '<p class="small muted">Noch keine eigenen Pläne. Du baust sie in „Mein Profil“ unter „Game Day“.</p>') +
        (tp.length ? '<p class="sheet-sub">Im Team geteilt</p><div class="menu-list">' + tp.map((g) => row(g, 'von ' + (firstName(g.authorName) || 'Team'))).join('') + '</div>' : ''),
      onMount(el) {
        el.addEventListener('click', (e) => {
          if (e.target.closest('[data-gd-new]')) { closeSheet(() => go('#/gameday/neu?ev=' + ev.id)); return; }
          const b = e.target.closest('[data-gd-pick]');
          if (!b) return;
          const g = getGamePlan(b.getAttribute('data-gd-pick'));
          if (!g) return;
          closeSheet(async () => {
            if (ev.game && !(await confirmDialog({ title: 'Plan ersetzen?', text: 'Der bisherige Game-Day-Plan „' + ev.game.title + '“ wird ersetzt.', ok: 'Ersetzen' }))) return;
            setEventGame(ev, g);
            toast('Game-Day-Plan eingetragen – alle im Team sehen ihn jetzt.');
          });
        });
      }
    });
  }

  const evWhen = (e) => fmtDateLong(e.date) + (e.time ? ' · ' + e.time + '–' + evEnd(e) : '');
  const getEvent = (id) => cloud.events.find((e) => e.id === id) || null;
  const memberById = (u) => cloud.members.find((m) => m.uid === u) || null;
  const memberName = (u, fallback) => { const m = memberById(u); return m ? m.name : fallback || ''; };
  function hashStr(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  const INVITE_ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  function newCode() {
    const a = new Uint32Array(8);
    crypto.getRandomValues(a);
    return Array.from(a, (n) => INVITE_ABC[n % INVITE_ABC.length]).join('');
  }
  const cleanCode = (s) => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  const fmtCode = (c) => (c ? c.slice(0, 4) + '-' + c.slice(4) : '');
  const appUrl = () => location.origin + location.pathname;
  function pendingJoinCode() {
    try { return cleanCode(localStorage.getItem(JOIN_KEY) || ''); } catch (e) { return ''; }
  }
  /** Bereich aus dem Einladungslink ('' = unbekannt, z. B. bei einem älteren Link) */
  function pendingJoinDiv() {
    try { const v = localStorage.getItem(JOIN_DIV_KEY); return isDiv(v) && pendingJoinCode() ? v : ''; } catch (e) { return ''; }
  }
  function setPendingJoin(code, div) {
    try {
      if (code) localStorage.setItem(JOIN_KEY, code); else localStorage.removeItem(JOIN_KEY);
      if (code && isDiv(div)) localStorage.setItem(JOIN_DIV_KEY, div); else localStorage.removeItem(JOIN_DIV_KEY);
    } catch (e) { /* egal */ }
  }

  function withTimeout(p, ms) {
    return Promise.race([p, new Promise((resolve, reject) => setTimeout(() => {
      const e = new Error('timeout');
      e.code = 'timeout';
      reject(e);
    }, ms || 15000))]);
  }
  function cloudErrorText(e) {
    const c = (e && e.code) || (e && e.message) || '';
    const M = {
      'auth/invalid-credential': 'E-Mail oder Passwort stimmt nicht.',
      'auth/invalid-login-credentials': 'E-Mail oder Passwort stimmt nicht.',
      'auth/wrong-password': 'E-Mail oder Passwort stimmt nicht.',
      'auth/user-not-found': 'E-Mail oder Passwort stimmt nicht.',
      'auth/invalid-email': 'Diese E-Mail-Adresse ist ungültig.',
      'auth/missing-password': 'Bitte ein Passwort eingeben.',
      'auth/email-already-in-use': 'Mit dieser E-Mail gibt es schon ein Profil – bitte anmelden.',
      'auth/weak-password': 'Das Passwort braucht mindestens 6 Zeichen.',
      'auth/too-many-requests': 'Zu viele Versuche – bitte in ein paar Minuten nochmal.',
      'auth/network-request-failed': 'Keine Verbindung – bitte Internet prüfen.',
      'auth/requires-recent-login': 'Aus Sicherheitsgründen bitte ab- und wieder anmelden und es dann nochmal versuchen.',
      'auth/operation-not-allowed': 'Login mit E-Mail ist in Firebase noch nicht eingeschaltet (Authentication → Sign-in method).',
      'auth/unauthorized-domain': 'Diese Web-Adresse ist in Firebase noch nicht freigegeben (Authentication → Settings → Authorized domains).',
      'permission-denied': 'Dafür fehlt die Berechtigung.',
      'unavailable': 'Keine Verbindung – bitte später nochmal versuchen.',
      'timeout': 'Keine Antwort vom Server – bist du online?',
      'not-found': 'Nicht gefunden – wurde es inzwischen gelöscht?',
      'invalid-code': 'Diesen Einladungscode gibt es nicht. Bitte nochmal prüfen.'
    };
    return M[c] || 'Das hat nicht geklappt' + (c ? ' (' + c + ')' : '') + '.';
  }
  function writeError(e) {
    console.warn('Speichern im Profil/Team:', e);
    toast(cloudErrorText(e));
  }
  function subError(e) {
    console.warn('Datenbank:', e);
    if (e && e.code === 'permission-denied') cloud.error = 'rules';
    cloudChanged('auth');
  }

  /* ---------- Normalisieren (Daten aus der Datenbank sind nie vertrauenswürdig) ---------- */
  function normalizeProfile(d) {
    const names = {};
    if (isObj(d.teamNames)) Object.keys(d.teamNames).forEach((k) => { if (isId(k)) names[k] = str(d.teamNames[k], 60); });
    const divs = {};
    if (isObj(d.teamDivs)) Object.keys(d.teamDivs).forEach((k) => { if (isId(k) && isDiv(d.teamDivs[k])) divs[k] = d.teamDivs[k]; });
    return {
      name: str(d.name, 60),
      positions: posList(d.positions),
      division: isDiv(d.division) ? d.division : '',   // '' = noch nicht gewählt (Profil von früher)
      teams: strArr(d.teams),
      teamNames: names,
      teamDivs: divs,
      activeTeam: isId(d.activeTeam) ? d.activeTeam : '',
      favorites: strArr(d.favorites),
      favPlays: strArr(d.favPlays)
    };
  }
  const normalizeMember = (d, id) => ({
    uid: id,
    name: str(d.name, 60) || 'Mitglied',
    positions: posList(d.positions),
    role: ROLES[d.role] ? d.role : 'player',
    joinedAt: Number(d.joinedAt) || 0
  });
  const normalizeTeam = (d, id) => ({ id, name: str(d.name, 60) || 'Team', division: divOf(d), inviteCode: cleanCode(d.inviteCode), createdBy: str(d.createdBy, 80) });
  function normalizeEventPlan(p) {
    if (!isObj(p) || !Array.isArray(p.items)) return null;
    return {
      title: str(p.title, 120),
      focus: FOCUS_INFO[p.focus] ? p.focus : '',
      targetDuration: clampInt(p.targetDuration, 0, 300, 0),
      notes: str(p.notes, 3000),
      items: normalizeItems(p.items),
      drills: (Array.isArray(p.drills) ? p.drills : []).slice(0, 60).map(normalizeDrill)
    };
  }
  function normalizeEvent(d) {
    if (!d || !isId(d.id) || !/^\d{4}-\d{2}-\d{2}$/.test(d.date || '')) return null;
    const rsvp = {};
    if (isObj(d.rsvp)) {
      Object.keys(d.rsvp).forEach((u) => {
        const r = d.rsvp[u];
        if (isId(u) && r && (r.s === 'yes' || r.s === 'no' || r.s === 'maybe')) rsvp[u] = { s: r.s, c: str(r.c, 200), n: str(r.n, 60), t: Number(r.t) || 0 };
      });
    }
    let plan = null;
    if (typeof d.planJson === 'string' && d.planJson) {
      try { plan = normalizeEventPlan(JSON.parse(d.planJson)); } catch (e) { plan = null; }
    }
    const kind = d.kind === 'game' ? 'game' : 'training';
    return {
      id: d.id,
      kind,
      title: str(d.title, 120) || KINDS[kind].label,
      opponent: str(d.opponent, 80),
      plays: (Array.isArray(d.plays) ? d.plays : []).filter((x) => x && isId(x.id)).slice(0, 30)
        .map((x) => ({ id: x.id, name: str(x.name, 120), side: x.side === 'defense' ? 'defense' : 'attack' })),
      date: d.date,
      time: /^\d{1,2}:\d{2}$/.test(d.time || '') ? d.time : '',
      duration: clampInt(d.duration, 15, 300, 90),
      place: str(d.place, 120),
      note: str(d.note, 1000),
      responsibleId: isId(d.responsibleId) ? d.responsibleId : '',
      responsibleName: str(d.responsibleName, 60),
      cancelled: !!d.cancelled,
      plan,
      planBy: str(d.planBy, 60),
      rsvp,
      game: (() => { try { return typeof d.gameJson === 'string' && d.gameJson ? normalizeGamePlan(JSON.parse(d.gameJson)) : null; } catch (e) { return null; } })(),
      gameBy: str(d.gameBy, 60),
      coaches: (Array.isArray(d.coaches) ? d.coaches : []).filter((c) => c && isId(c.id)).slice(0, 12).map((c) => ({ id: c.id, name: str(c.name, 60) })),
      seriesId: isId(d.seriesId) ? d.seriesId : '',
      seriesInfo: str(d.seriesInfo, 120),
      createdAt: Number(d.createdAt) || 0
    };
  }
  const teamItem = (norm) => (doc) => {
    try {
      const x = norm(JSON.parse(doc.data));
      return Object.assign(x, { id: doc.id, authorId: str(doc.authorId, 80), authorName: str(doc.authorName, 60) || 'Mitglied', sharedAt: Number(doc.sharedAt) || 0 });
    } catch (e) { return null; }
  };

  /* ---------- Änderungen anzeigen ---------- */
  let cloudTimer = 0;
  let cloudPending = false;
  const cloudTopics = new Set();
  const isEditing = () => {
    const a = document.activeElement;
    return !!(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.closest('#view'));
  };
  /**
   * Meldet geänderte Daten (Themen: auth, fav, drills, plays, trainings, events, members).
   * Ansichten mit cloudRefresh: true bzw. [Themen] werden neu aufgebaut – aber nie mitten
   * im Tippen oder bei offenem Sheet (dann nach dem Schliessen).
   */
  function cloudChanged() {
    for (let i = 0; i < arguments.length; i++) cloudTopics.add(arguments[i]);
    if (!arguments.length) cloudTopics.add('auth');
    clearTimeout(cloudTimer);
    cloudTimer = setTimeout(applyCloudChange, 60);
  }
  const wantsRefresh = (v, topics) => !!v && (v.cloudRefresh === true || (Array.isArray(v.cloudRefresh) && v.cloudRefresh.some((t) => topics.has(t))));
  function applyCloudChange() {
    const topics = new Set(cloudTopics);
    cloudTopics.clear();
    rebuildIndex();
    rebuildPlays();
    if (!currentView) return;
    // Abgemeldet oder Freigabe entzogen: jede Ansicht sofort sperren
    if (!currentView.gate && gateBlocks()) { closeAllSheetsSilently(); cloudPending = false; refresh(); return; }
    // Bereich gewechselt (auch auf einem anderen Gerät): alles neu aufbauen – ausser beim Erfassen und im Live-Modus
    if (topics.has('division') && !currentView.keepOnDivision) { closeAllSheetsSilently(); cloudPending = false; refresh(); return; }
    if (!wantsRefresh(currentView, topics)) { renderTopbar(currentView); return; }
    if (sheets.length || isEditing()) { cloudPending = true; return; }
    cloudPending = false;
    refresh();
  }
  function flushCloudRefresh() {
    if (!cloudPending) return;
    setTimeout(() => {
      if (cloudPending && !sheets.length && !isEditing() && currentView && currentView.cloudRefresh) { cloudPending = false; refresh(); }
    }, 250);
  }
  document.addEventListener('focusout', flushCloudRefresh);

  /* ---------- Start & Anmeldestatus ---------- */
  function startCloud() {
    if (!cloud.configured) return;
    if (!window.CL || !CL.cloud) { cloud.status = 'error'; return; }
    cloud.status = 'loading';
    CL.cloud.start(CLOUD_CFG).then((driver) => {
      cloud.driver = driver;
      driver.auth.onChange(onAuth);
    }).catch((e) => {
      console.warn('Login/Team nicht verfügbar:', e);
      cloud.status = 'error';
      cloudChanged('auth');
    });
  }
  function retryCloud() {
    cloud.status = 'loading';
    refresh();
    startCloud();
  }

  function clearPrivateData() {
    state.customDrills = [];
    state.customPlays = [];
    state.trainings = [];
    state.gamePlans = [];
    state.favorites = [];
    state.favPlays = [];
    state.draft = null;
    state.genResult = null;
    state.live = null;
    Object.keys(state.parked).forEach((k) => { state.parked[k] = { draft: null, genResult: null, board: state.parked[k].board || null }; });
    state.syncMeta = defaultSyncMeta();
    writeLocal();
    rebuildIndex();
    rebuildPlays();
  }

  function onAuth(user) {
    const prev = cloud.user ? cloud.user.uid : '';
    cloud.status = 'ready';
    if (user && prev === user.uid) { cloudChanged('auth'); return; }
    unsubAll(privSubs);
    unsubAll(teamSubs);
    Object.keys(synced).forEach((k) => { synced[k] = null; });
    resetTeamData();
    cloud.teamId = '';
    cloud.user = user;
    cloud.profile = null;
    cloud.profileLoaded = false;
    cloud.approved = null;
    cloud.error = '';
    retriedTeam = '';
    if (!user) {
      // Abgemeldet (auch in einem anderen Tab): private Daten des früheren Logins vom Gerät entfernen
      if (state.syncMeta.owner) clearPrivateData();
    } else {
      if (state.syncMeta.owner && state.syncMeta.owner !== user.uid) clearPrivateData();
      state.syncMeta.owner = user.uid;
      writeLocal();
      attachPrivate();
    }
    cloudChanged('auth', 'fav', 'drills', 'plays', 'trainings');
  }

  function attachPrivate() {
    const db = cloud.driver.db;
    const u = cloud.user.uid;
    migratedCount = 0;
    privSubs.push(db.watchDoc('users/' + u, (d, fromCache) => { if (!d && fromCache) return; onProfile(d); }, subError));
    requestKnown = false;
    privSubs.push(() => unsubAll(ownSubs));
    privSubs.push(db.watchDoc('approvals/' + u, (d, fromCache) => {
      if (!d && fromCache) return;
      onApproval(d);
    }, subError));
  }

  /* ---------- Freigabe durch die Admin-Person ---------- */
  function onApproval(doc) {
    if (!cloud.user) return;
    if (doc) requestKnown = true;
    const ok = !!(doc && doc.approved === true);
    const was = cloud.approved;
    cloud.approved = ok;
    if (!ok) requestApproval();
    if (ok === was) return;
    cloud.error = '';
    if (ok) {
      const db = cloud.driver.db;
      const u = cloud.user.uid;
      Object.keys(PRIV_KINDS).forEach((kind) => {
        // optional: Fehlen dafür noch die Regeln, bleibt es auf dem Gerät – ohne Fehlermeldung
        const onErr = PRIV_KINDS[kind].optional ? (e) => console.warn('Profil-Sync ' + kind + ' (Regeln?):', e) : subError;
        ownSubs.push(db.watchCol('users/' + u + '/' + kind, null, (docs) => onPrivSnap(kind, docs), onErr));
      });
      if (cloud.profile && cloud.profile.activeTeam !== cloud.teamId) attachTeam(cloud.profile.activeTeam);
      if (was === false) toast('Dein Profil ist freigeschaltet.');
    } else {
      unsubAll(ownSubs);
      Object.keys(PRIV_KINDS).forEach((kind) => { synced[kind] = null; });
      attachTeam('');
    }
    cloudChanged('auth', 'drills', 'plays', 'trainings', 'events');
  }

  /** Legt die Anfrage an, sobald der Name bekannt ist (einmal pro Anmeldung). */
  function requestApproval() {
    if (requestKnown || cloud.approved !== false || !cloud.user || !cloud.profile) return;
    requestKnown = true;
    cloud.driver.db.set('approvals/' + cloud.user.uid, {
      approved: false, email: cloud.user.email, name: cloud.profile.name, requestedAt: Date.now()
    }).catch((e) => { requestKnown = false; writeError(e); });
  }

  /* ---------- Privater Bereich: abgleichen ---------- */
  function updateMeta(kind) {
    const meta = {};
    synced[kind].forEach((json, id) => {
      let t = 1;
      try { t = JSON.parse(json).updatedAt || 1; } catch (e) { t = 1; }
      meta[id] = t;
    });
    state.syncMeta[kind] = meta;
  }

  function onPrivSnap(kind, docs) {
    if (!cloud.user) return;
    const K = PRIV_KINDS[kind];
    const remote = new Map();
    docs.forEach((doc) => {
      let x = null;
      try { x = K.norm(JSON.parse(doc.data)); } catch (e) { x = null; }
      if (x && x.id === doc.id) remote.set(x.id, x);
    });
    const local = new Map(state[K.key].map((x) => [x.id, x]));
    const out = new Map(remote);
    const prev = synced[kind];
    let added = 0;
    if (!prev) {
      // Erster Abgleich auf diesem Gerät: Offline-Änderungen und neue lokale Einträge übernehmen
      const meta = state.syncMeta[kind] || {};
      local.forEach((x, id) => {
        const r = remote.get(id);
        if (r) { if ((x.updatedAt || 0) > (r.updatedAt || 0)) out.set(id, x); }
        else if (!meta[id]) { out.set(id, x); added++; }
      });
      remote.forEach((r, id) => {
        if (!local.has(id) && meta[id] && (r.updatedAt || 0) <= meta[id]) out.delete(id); // offline gelöscht
      });
    } else {
      // Noch nicht hochgeladene lokale Änderungen behalten
      local.forEach((x, id) => { if (prev.get(id) !== JSON.stringify(x)) out.set(id, x); });
      prev.forEach((json, id) => { if (!local.has(id)) out.delete(id); });
    }
    const now = new Map();
    remote.forEach((r, id) => now.set(id, JSON.stringify(r)));
    synced[kind] = now;
    updateMeta(kind);
    state[K.key] = Array.from(out.values());
    K.rebuild();
    save();
    if (added) {
      migratedCount += added;
      clearTimeout(onPrivSnap.t);
      onPrivSnap.t = setTimeout(() => {
        if (migratedCount) toast(plural(migratedCount, 'Eintrag', 'Einträge') + ' von diesem Gerät ins Profil übernommen');
        migratedCount = 0;
      }, 800);
    }
    cloudChanged(kind);
  }

  const favJson = () => JSON.stringify([state.favorites.slice().sort(), state.favPlays.slice().sort()]);

  function onProfile(doc) {
    if (!cloud.user) return;
    cloud.profileLoaded = true;
    if (!doc) {
      cloud.profile = null;
      if (pendingProfile) {
        const p = pendingProfile;
        pendingProfile = null;
        writeProfile(p.name, p.positions, p.division);
      }
      if (cloud.teamId) attachTeam('');
      cloudChanged('auth');
      return;
    }
    const p = normalizeProfile(doc);
    cloud.profile = p;
    // Das aktive Team bestimmt den Bereich, ohne Team die Wahl im Profil
    const moved = applyDivision(p.activeTeam ? teamDivOf(p.activeTeam) : p.division);
    const remoteFav = JSON.stringify([p.favorites.slice().sort(), p.favPlays.slice().sort()]);
    if (synced.fav === null) {
      // erstes Laden: unveränderte lokale Favoriten ersetzen, sonst zusammenführen
      if (favJson() === state.syncMeta.fav || !state.syncMeta.fav) {
        state.favorites = state.syncMeta.fav ? p.favorites.slice() : union(p.favorites, state.favorites);
        state.favPlays = state.syncMeta.fav ? p.favPlays.slice() : union(p.favPlays, state.favPlays);
      } else {
        state.favorites = union(p.favorites, state.favorites);
        state.favPlays = union(p.favPlays, state.favPlays);
      }
    } else if (favJson() === synced.fav) {
      state.favorites = p.favorites.slice();
      state.favPlays = p.favPlays.slice();
    }
    synced.fav = remoteFav;
    state.syncMeta.fav = remoteFav;
    save();
    if (cloud.approved === true && p.activeTeam !== cloud.teamId) attachTeam(p.activeTeam);
    requestApproval();
    cloudChanged('auth', 'fav');
    if (moved) cloudChanged('division');
  }

  const schedulePush = debounce(pushPrivate, 400);

  /** Lädt lokale Änderungen (eigene Drills, Spielzüge, Trainings, Favoriten) ins Profil. */
  function pushPrivate() {
    if (!cloud.user || !cloud.driver) return;
    const db = cloud.driver.db;
    const base = 'users/' + cloud.user.uid + '/';
    let metaChanged = false;
    Object.keys(PRIV_KINDS).forEach((kind) => {
      const prev = synced[kind];
      if (!prev) return;
      const K = PRIV_KINDS[kind];
      const seen = new Set();
      let changed = false;
      state[K.key].forEach((x) => {
        seen.add(x.id);
        const json = JSON.stringify(x);
        if (prev.get(x.id) === json) return;
        prev.set(x.id, json);
        changed = true;
        db.set(base + kind + '/' + x.id, { data: json, updatedAt: x.updatedAt || Date.now() }).catch((e) => {
          // Nicht gespeichert: wieder als „nur auf dem Gerät“ führen, sonst gilt der Eintrag später als gelöscht
          const cur = synced[kind];
          if (cur && cur.get(x.id) === json) { cur.delete(x.id); updateMeta(kind); writeLocal(); }
          if (K.optional) console.warn('Profil-Sync ' + kind + ':', e); else writeError(e);
        });
        if (!K.private) updateSharedCopy(kind, x, json);
      });
      Array.from(prev.keys()).forEach((id) => {
        if (seen.has(id)) return;
        prev.delete(id);
        changed = true;
        db.del(base + kind + '/' + id).catch(K.optional ? (e) => console.warn(e) : writeError);
        if (!K.private) removeSharedCopy(kind, id);
      });
      if (changed) { updateMeta(kind); metaChanged = true; }
    });
    if (synced.fav !== null && cloud.profile) {
      const fav = favJson();
      if (fav !== synced.fav) {
        synced.fav = fav;
        state.syncMeta.fav = fav;
        metaChanged = true;
        db.set('users/' + cloud.user.uid, { favorites: state.favorites, favPlays: state.favPlays, updatedAt: Date.now() }, true).catch(writeError);
      }
    }
    if (metaChanged) writeLocal();
  }

  function teamList(kind) { return kind === 'drills' ? teamData.drills : kind === 'gameplans' ? teamData.gameplans : teamData.plays; }
  function updateSharedCopy(kind, x, json) {
    if (!inTeam()) return;
    const t = teamList(kind).find((y) => y.id === x.id);
    if (!t || t.authorId !== cloud.user.uid) return;
    cloud.driver.db.set(teamPath(kind + '/' + x.id), {
      data: json, authorId: cloud.user.uid, authorName: myName(), sharedAt: t.sharedAt || Date.now(), updatedAt: Date.now()
    }).catch(writeError);
  }
  function removeSharedCopy(kind, id) {
    if (!inTeam()) return;
    const t = teamList(kind).find((y) => y.id === id);
    if (t && t.authorId === cloud.user.uid) cloud.driver.db.del(teamPath(kind + '/' + id)).catch(writeError);
  }

  /* ---------- Profil ---------- */
  function writeProfile(name, positions, division) {
    const db = cloud.driver.db;
    const u = cloud.user.uid;
    const now = Date.now();
    const data = cloud.profile
      ? { name, positions, updatedAt: now }
      : { name, positions, division: isDiv(division) ? division : '', teams: [], teamNames: {}, teamDivs: {}, activeTeam: '', favorites: state.favorites, favPlays: state.favPlays, createdAt: now, updatedAt: now };
    db.set('users/' + u, data, true).catch(writeError);
    (cloud.profile ? cloud.profile.teams : []).forEach((tid) => {
      db.update('teams/' + tid + '/members/' + u, { name, positions }).catch(() => { /* nicht mehr Mitglied */ });
    });
  }

  /* ---------- Bereich: Frauen- oder Männerlacrosse ---------- */
  /** Bereich eines eigenen Teams; Teams von früher haben keine Angabe und sind Männer-Teams. */
  const teamDivOf = (tid) => (cloud.profile && cloud.profile.teamDivs[tid]) || 'men';
  const hasTeamIn = (div) => !!cloud.profile && cloud.profile.teams.some((t) => teamDivOf(t) === div);
  /** Profil von früher ohne Team: Bereich wurde noch nie gewählt */
  const needsDivision = () => !!(cloud.user && cloud.profile && !cloud.profile.division && !cloud.profile.activeTeam);

  /** Bereich wechseln. Mit Konto gilt die Wahl auf allen Geräten, und das passende Team wird aktiv. */
  function setDivision(div) {
    if (!isDiv(div)) return;
    const done = () => toast('Du bist jetzt bei ' + DIVISIONS[div].label + '.');
    const p = cloud.profile;
    if (cloud.user && p) {
      if (div === state.division && !needsDivision()) return;
      const activeTeam = p.teams.find((t) => teamDivOf(t) === div) || '';
      cloud.driver.db.set('users/' + cloud.user.uid, { division: div, activeTeam, updatedAt: Date.now() }, true).catch(writeError);
      done();
      return;
    }
    if (cloud.status === 'loading') { toast('Einen Moment – dein Profil wird noch geladen.'); return; }
    if (applyDivision(div)) { refresh(); done(); }
  }

  /** Zeigt auf den Hauptseiten den aktiven Bereich; antippen öffnet den Wechsel. */
  function divChip() {
    return '<button class="div-chip" type="button" data-action="div-menu" aria-label="Bereich: ' + DIVISIONS[state.division].label + '. Wechseln">' +
      DIVISIONS[state.division].label + icon('down') + '</button>';
  }
  const DIV_TEXT = 'Drills, Playbook, Trainings, Game-Day-Pläne und Teams sind getrennt. Beim Wechseln geht nichts verloren.';
  function openDivisionSheet() {
    const sub = (k) => (cloud.profile ? (hasTeamIn(k) ? cloud.profile.teamNames[cloud.profile.teams.find((t) => teamDivOf(t) === k)] || DIVISIONS[k].team : 'Noch kein Team') : '');
    openSheet({
      title: 'Bereich wählen',
      body: '<p class="small muted">' + DIV_TEXT + '</p><div class="menu-list">' + Object.keys(DIVISIONS).map((k) =>
        '<button class="menu-item" type="button" data-action="div-set" data-div="' + k + '">' + icon(k === state.division ? 'check' : 'users') +
        '<span>' + DIVISIONS[k].label + '<small>' + esc([k === state.division ? 'Aktiv' : '', sub(k)].filter(Boolean).join(' · ')) + '</small></span></button>').join('') + '</div>'
    });
  }
  function divisionCard() {
    return '<section class="card"><h2 class="sec-h">' + icon('users') + 'Bereich</h2><div class="segmented" role="group" aria-label="Frauen- oder Männerlacrosse">' +
      Object.keys(DIVISIONS).map((k) => '<button type="button" data-action="div-set" data-div="' + k + '" class="' + (k === state.division ? 'is-active' : '') + '" aria-pressed="' + (k === state.division) + '">' +
        DIVISIONS[k].label + '</button>').join('') + '</div><p class="small muted div-note">' + DIV_TEXT + '</p></section>';
  }
  /** Auswahl in Formularen (Anmeldung, Profil, neues Team) */
  function divisionChoice(legend, selected, note) {
    return '<fieldset class="field"><legend>' + esc(legend) + '</legend><div class="div-options">' + Object.keys(DIVISIONS).map((k) =>
      '<label class="check-chip"><input type="radio" name="division" value="' + k + '"' + (selected === k ? ' checked' : '') + '><span>' + DIVISIONS[k].label + '</span></label>').join('') +
      '</div>' + (note ? '<small>' + esc(note) + '</small>' : '') + '</fieldset>';
  }
  const DIV_MISSING = 'Bitte wähle Frauen- oder Männerlacrosse.';
  /** Einmalige Frage für Profile von früher, die noch in keinem Team sind */
  function divisionView(base) {
    return Object.assign(base, {
      html: '<section class="hero">' + FIELD + '<div class="hero-logo">' + logo() + '</div><div class="hero-text"><div class="hero-kicker">' + esc(state.settings.teamName) + '</div><h2>Was spielst du?</h2></div></section>' +
        '<section class="card"><p>Frauen- und Männerlacrosse haben neu je einen eigenen Bereich mit Drills, Playbook, Trainings und Team.</p>' +
        '<div class="btn-row">' + Object.keys(DIVISIONS).map((k) => '<button class="btn btn-primary btn-lg" type="button" data-action="div-set" data-div="' + k + '">' + DIVISIONS[k].label + '</button>').join('') + '</div>' +
        '<p class="small muted">Du kannst später unter „Mein Profil“ → Konto jederzeit wechseln.</p></section>'
    });
  }

  /* ---------- Team beobachten ---------- */
  function resetTeamData() {
    cloud.team = null;
    cloud.member = null;
    cloud.members = [];
    cloud.events = [];
    cloud.teamLoaded = false;
    teamData.drills = [];
    teamData.plays = [];
    teamData.gameplans = [];
    teamData.gpDenied = false;
    extraDrills = new Map();
  }
  function rebuildExtra() {
    extraDrills = new Map();
    cloud.events.forEach((e) => {
      if (e.plan) e.plan.drills.forEach((d) => { if (!extraDrills.has(d.id)) extraDrills.set(d.id, Object.assign({}, d, { embedded: true })); });
    });
  }

  function attachTeam(tid) {
    unsubAll(teamSubs);
    resetTeamData();
    cloud.teamId = tid || '';
    rebuildIndex();
    rebuildPlays();
    if (!tid || !cloud.user) return;
    const db = cloud.driver.db;
    const base = 'teams/' + tid;
    const mine = cloud.user.uid;
    const still = () => cloud.teamId === tid;
    let watching = false;
    let retrying = false;
    const err = (e) => {
      if (!still() || retrying) return;
      if (e && e.code === 'permission-denied') {
        // Direkt nach Erstellen/Beitreten kennt der Server die Mitgliedschaft evtl. noch nicht
        if (retriedTeam !== tid) {
          retriedTeam = tid;
          retrying = true;
          withTimeout(db.flush(), 10000).catch(() => {}).then(() => setTimeout(() => {
            if (!still()) return;
            cloud.error = '';
            attachTeam(tid);
            cloudChanged('auth');
          }, 800));
          return;
        }
        // Meist: aus dem Team entfernt worden → Mitgliedschaft prüfen
        db.get(base + '/members/' + mine).then((d) => { if (!still()) return; if (!d) lostTeam(tid); else subError(e); }).catch(() => subError(e));
        return;
      }
      subError(e);
    };
    teamSubs.push(db.watchDoc(base + '/members/' + mine, (doc, fromCache) => {
      if (!still()) return;
      if (!doc) { if (!fromCache) lostTeam(tid); return; }
      cloud.member = normalizeMember(doc, mine);
      if (!watching) {
        watching = true;
        const since = addDaysISO(todayISO(), -60);
        teamSubs.push(db.watchDoc(base, (d) => {
          if (!still()) return;
          cloud.team = d ? normalizeTeam(d, tid) : null;
          cloud.teamLoaded = true;
          if (cloud.team && cloud.profile) {
            const fix = {};
            if (cloud.profile.teamNames[tid] !== cloud.team.name) fix.teamNames = { [tid]: cloud.team.name };
            // z. B. mit einer älteren App-Version beigetreten
            if (teamDivOf(tid) !== cloud.team.division) Object.assign(fix, { teamDivs: { [tid]: cloud.team.division }, division: cloud.team.division });
            if (Object.keys(fix).length) db.set('users/' + mine, fix, true).catch(() => {});
          }
          cloudChanged('auth');
        }, err));
        teamSubs.push(db.watchCol(base + '/members', null, (docs) => {
          if (!still()) return;
          cloud.members = docs.map((d) => normalizeMember(d, d.id)).sort(byName);
          cloudChanged('members');
        }, err));
        teamSubs.push(db.watchCol(base + '/drills', null, (docs) => {
          if (!still()) return;
          teamData.drills = docs.map(teamItem(normalizeDrill)).filter(Boolean);
          cloudChanged('drills');
        }, err));
        teamSubs.push(db.watchCol(base + '/plays', null, (docs) => {
          if (!still()) return;
          teamData.plays = docs.map(teamItem(normalizePlay)).filter(Boolean);
          cloudChanged('plays');
        }, err));
        // Game-Day-Pläne: Fehlen die neuen Regeln noch, bleibt der Rest des Teams nutzbar
        teamSubs.push(db.watchCol(base + '/gameplans', null, (docs) => {
          if (!still()) return;
          teamData.gameplans = docs.map(teamItem(normalizeGamePlan)).filter(Boolean);
          teamData.gpDenied = false;
          cloudChanged('gameplans');
        }, (e) => {
          if (!still()) return;
          console.warn('Team-Game-Day-Pläne (Regeln aktualisiert?):', e);
          teamData.gpDenied = true;
          cloudChanged('gameplans');
        }));
        teamSubs.push(db.watchCol(base + '/events', { where: ['date', '>=', since] }, (docs) => {
          if (!still()) return;
          cloud.events = docs.map(normalizeEvent).filter(Boolean).sort(byEv);
          rebuildExtra();
          cloudChanged('events');
        }, err));
      }
      cloudChanged('auth');
    }, err));
  }

  function lostTeam(tid) {
    const p = cloud.profile;
    const name = (cloud.team && cloud.team.name) || (p && p.teamNames[tid]) || '';
    const deliberate = leavingTeam === tid;
    leavingTeam = '';
    cloud.error = '';
    attachTeam('');
    if (p && cloud.user && p.teams.indexOf(tid) >= 0) {
      cloud.driver.db.set('users/' + cloud.user.uid, withoutTeam(tid), true).catch(writeError);
    }
    if (!deliberate) toast(name ? 'Du bist nicht mehr Mitglied von „' + name + '“.' : 'Du bist nicht mehr Mitglied dieses Teams.');
    cloudChanged('auth', 'drills', 'plays', 'gameplans', 'events');
  }

  /** Profil-Felder nach dem Verlassen eines Teams: weiter mit einem Team desselben Bereichs, sonst mit einem anderen eigenen Team */
  function withoutTeam(tid) {
    const teams = cloud.profile.teams.filter((x) => x !== tid);
    const next = teams.find((x) => teamDivOf(x) === state.division) || teams[0] || '';
    return { teams, activeTeam: next, division: next ? teamDivOf(next) : state.division, updatedAt: Date.now() };
  }

  /* ---------- Team: erstellen, beitreten, verlassen ---------- */
  async function createTeam(name, division) {
    const db = cloud.driver.db;
    const u = cloud.user.uid;
    const p = cloud.profile;
    const tid = 'tm' + uid().replace(/[^a-z0-9]/g, '');
    const code = newCode();
    const now = Date.now();
    await withTimeout(db.batch([
      { op: 'set', path: 'teams/' + tid, data: { name, division, createdBy: u, createdAt: now, inviteCode: code, place: '' } },
      { op: 'set', path: 'teams/' + tid + '/members/' + u, data: { name: p.name, positions: p.positions, role: 'admin', joinedAt: now } },
      { op: 'set', path: 'invites/' + code, data: { teamId: tid, teamName: name, division, createdBy: u, createdAt: now } },
      { op: 'set', path: 'users/' + u, data: { teams: union(p.teams, [tid]), teamNames: { [tid]: name }, teamDivs: { [tid]: division }, division, activeTeam: tid, updatedAt: now }, merge: true }
    ]));
  }

  async function joinTeam(code) {
    const db = cloud.driver.db;
    const u = cloud.user.uid;
    const p = cloud.profile;
    const inv = await withTimeout(db.get('invites/' + code));
    if (!inv || !isId(inv.teamId)) { const e = new Error('invalid-code'); e.code = 'invalid-code'; throw e; }
    const tid = inv.teamId;
    const teamName = str(inv.teamName, 60) || 'Team';
    const division = divOf(inv);   // der Einladungscode bestimmt den Bereich
    const now = Date.now();
    const existing = await withTimeout(db.get('teams/' + tid + '/members/' + u)).catch(() => null);
    const ops = [];
    if (!existing) ops.push({ op: 'set', path: 'teams/' + tid + '/members/' + u, data: { name: p.name, positions: p.positions, role: 'player', joinedAt: now, invite: code } });
    ops.push({ op: 'set', path: 'users/' + u, data: { teams: union(p.teams, [tid]), teamNames: { [tid]: teamName }, teamDivs: { [tid]: division }, division, activeTeam: tid, updatedAt: now }, merge: true });
    await withTimeout(db.batch(ops));
    return teamName;
  }

  async function leaveTeam() {
    if (!inTeam()) return;
    const admins = cloud.members.filter((m) => m.role === 'admin');
    if (isAdminRole() && admins.length === 1 && cloud.members.length > 1) {
      toast('Ernenne zuerst eine andere Person zum Admin – sonst kann niemand mehr das Team verwalten.', { duration: 6000 });
      return;
    }
    const ok = await confirmDialog({
      title: 'Team verlassen?',
      text: 'Du verlässt „' + cloud.team.name + '“. Termine und geteilte Inhalte des Teams siehst du danach nicht mehr. Deine eigenen Drills und Spielzüge bleiben in deinem Profil.',
      ok: 'Verlassen',
      danger: true
    });
    if (!ok) return;
    const tid = cloud.teamId;
    const u = cloud.user.uid;
    const next = withoutTeam(tid);
    const moved = next.division !== state.division;
    leavingTeam = tid;
    try {
      await withTimeout(cloud.driver.db.batch([
        { op: 'delete', path: 'teams/' + tid + '/members/' + u },
        { op: 'set', path: 'users/' + u, data: next, merge: true }
      ]));
      toast('Team verlassen' + (moved ? ' – du bist jetzt bei ' + DIVISIONS[next.division].label + '.' : ''));
    } catch (e) { leavingTeam = ''; writeError(e); }
  }

  function switchTeam(tid) {
    if (!cloud.profile || cloud.profile.activeTeam === tid) return;
    cloud.driver.db.set('users/' + cloud.user.uid, { activeTeam: tid, division: teamDivOf(tid), updatedAt: Date.now() }, true).catch(writeError);
  }

  /* ---------- Teilen im Team ---------- */
  const GP_RULES_MSG = 'Game-Day-Pläne lassen sich erst teilen, wenn die Admin-Person die neuen Datenbank-Regeln in Firebase veröffentlicht hat.';
  function shareToTeam(kind, id) {
    if (!inTeam()) return;
    const own = state[PRIV_KINDS[kind].key].find((x) => x.id === id);
    if (!own) return;
    const now = Date.now();
    cloud.driver.db.set(teamPath(kind + '/' + id), {
      data: JSON.stringify(own), authorId: cloud.user.uid, authorName: myName(), sharedAt: now, updatedAt: now
    }).catch((e) => {
      if (kind === 'gameplans' && e && e.code === 'permission-denied') toast(GP_RULES_MSG);
      else writeError(e);
    });
    toast('Mit „' + cloud.team.name + '“ geteilt – alle sehen es jetzt im Team-Bereich.');
  }
  async function unshareFromTeam(kind, item, after) {
    const own = item.custom || item.authorId === cloud.user.uid;
    const ok = await confirmDialog({
      title: own ? 'Nicht mehr mit dem Team teilen?' : 'Aus dem Team entfernen?',
      text: own
        ? '„' + (item.name || item.title) + '“ verschwindet aus dem Team-Bereich. In „Mein Profil“ bleibt es erhalten.'
        : '„' + (item.name || item.title) + '“ wird für alle im Team entfernt. ' + (item.authorName || 'Die Person') + ' behält die eigene Version.',
      ok: 'Entfernen',
      danger: !own
    });
    if (!ok) return;
    cloud.driver.db.del(teamPath(kind + '/' + item.id)).catch(writeError);
    toast('Aus dem Team entfernt');
    if (after) after();
  }

  /* ---------- Termine: An-/Abmelden (Dabei, Vielleicht, Nicht dabei) ---------- */
  const RSVP_ICON = { yes: 'check', maybe: 'maybe', no: 'x' };
  const RSVP_LABEL = { yes: 'Dabei', maybe: 'Vielleicht', no: 'Nicht dabei' };
  function setRsvp(evId, s, comment, forUid) {
    const ev = getEvent(evId);
    if (!ev || !inTeam()) return;
    const who = forUid || cloud.user.uid;
    const cur = ev.rsvp[who];
    const db = cloud.driver.db;
    let val;
    if (!s) val = db.DELETE;
    else {
      const m = memberById(who);
      val = { s, c: comment != null ? str(comment, 200) : cur && cur.s === s ? cur.c : '', n: m ? m.name : myName(), t: Date.now() };
    }
    if (!forUid && comment == null && cur && cur.s === s) return; // schon so gemeldet
    db.update(teamPath('events/' + evId), { ['rsvp.' + who]: val }).catch(writeError);
    if (forUid) { toast('Gespeichert'); return; }
    if (s === 'yes' && comment == null) toast('Zugesagt – bis dann! 🥍');
    if (s === 'no' && comment == null) toast('Abgesagt', { action: 'Grund angeben', onAction: () => openRsvpComment(evId) });
    if (s === 'maybe' && comment == null) toast('Vielleicht – sag Bescheid, sobald du es weisst.', { action: 'Kommentar', onAction: () => openRsvpComment(evId) });
  }
  function openRsvpComment(evId) {
    const ev = getEvent(evId);
    const cur = ev && ev.rsvp[cloud.user.uid];
    if (!cur) return;
    openSheet({
      title: cur.s === 'no' ? 'Grund für die Absage' : cur.s === 'maybe' ? 'Kommentar zu „Vielleicht“' : 'Kommentar zur Zusage',
      body: '<label class="field"><span>' + (cur.s === 'no' ? 'Grund (optional, sieht das Team)' : 'Kommentar (optional, sieht das Team)') + '</span>' +
        '<input id="rsvp-c" maxlength="200" autocomplete="off" placeholder="' + (cur.s === 'no' ? 'z. B. krank, Arbeit, Ferien' : cur.s === 'maybe' ? 'z. B. weiss ich am Mittwoch' : 'z. B. komme 10 Min. später') + '" value="' + esc(cur.c) + '"></label>',
      foot: '<button class="btn" type="button" data-sheet-close>Abbrechen</button><button class="btn btn-primary" type="button" data-rsvp-save>Speichern</button>',
      onMount(el) {
        const inp = el.querySelector('#rsvp-c');
        setTimeout(() => inp.focus(), 80);
        const saveIt = () => { const v = inp.value; closeSheet(() => setRsvp(evId, cur.s, v)); };
        el.querySelector('[data-rsvp-save]').addEventListener('click', saveIt);
        inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); saveIt(); } });
      }
    });
  }

  /** Wer kommt? → { yes, maybe, no, open } mit Name und Positionen aus dem Profil */
  function rosterOf(ev) {
    const yes = [];
    const maybe = [];
    const no = [];
    const open = [];
    Object.keys(ev.rsvp).forEach((u) => {
      const r = ev.rsvp[u];
      const m = memberById(u);
      const entry = { uid: u, name: m ? m.name : r.n || 'Ehemaliges Mitglied', positions: m ? m.positions : [], role: m ? m.role : '', comment: r.c };
      (r.s === 'yes' ? yes : r.s === 'maybe' ? maybe : no).push(entry);
    });
    cloud.members.forEach((m) => { if (!ev.rsvp[m.uid]) open.push({ uid: m.uid, name: m.name, positions: m.positions, role: m.role, comment: '' }); });
    [yes, maybe, no, open].forEach((l) => l.sort(byName));
    return { yes, maybe, no, open };
  }
  function tallyText(list) {
    const parts = Object.keys(PLAYER_POS).map((p) => {
      const n = list.filter((x) => x.positions.indexOf(p) >= 0).length;
      return n ? n + ' ' + PLAYER_POS[p].label : '';
    }).filter(Boolean);
    const none = list.filter((x) => !x.positions.length).length;
    if (none) parts.push(none + ' ohne Position');
    return parts.join(' · ');
  }

  /** Fokus aus den Positionen der Zusagen ableiten (z. B. nur Angreifer → Attack). */
  function suggestFocus(yes) {
    if (!yes.length) return { focus: 'balanced', reason: 'Noch keine Zusagen – darum vorerst ein ausgeglichenes Training. Der Vorschlag passt sich an, sobald sich ' + W('Spieler', 'Spielerinnen') + ' anmelden.' };
    let A = 0;
    let D = 0;
    let G = 0;
    yes.forEach((x) => {
      const ps = x.positions;
      if (!ps.length) return;
      ps.forEach((p) => {
        const w = 1 / ps.length;
        if (p === 'attack') A += w;
        else if (p === 'defense') D += w;
        else if (p === 'midfield') { A += w / 2; D += w / 2; }
        else if (p === 'goalie') G += w;
      });
    });
    if (A + D === 0 && G > 0) return { focus: 'goalie', reason: 'Angemeldet sind nur Goalies – darum Fokus Goalie.' };
    if (A + D === 0) return { focus: 'balanced', reason: 'Bei den Zusagen ist noch keine Position im Profil hinterlegt – darum ausgeglichen.' };
    if (G >= 2 && G / yes.length >= 0.3) return { focus: 'goalie', reason: 'Viele Goalies dabei – darum Fokus Goalie mit ' + W('Schützen', 'Schützinnen') + '.' };
    const share = A / (A + D);
    const att = W('Angreifer', 'Angreiferinnen');
    const def = W('Verteidiger', 'Verteidigerinnen');
    if (share >= 0.7) return { focus: 'attack', reason: (share >= 0.99 ? 'Angemeldet sind nur ' + att : 'Vor allem ' + att + ' angemeldet') + ' – darum Fokus Attack.' };
    if (share <= 0.3) return { focus: 'defense', reason: (share <= 0.01 ? 'Angemeldet sind nur ' + def : 'Vor allem ' + def + ' angemeldet') + ' – darum Fokus Defense.' };
    return { focus: 'balanced', reason: att + ' und ' + def + ' gemischt – darum ausgeglichen mit Positions-Stationen.' };
  }

  /** Trainingsvorschlag für einen Termin – für alle im Team gleich (gleicher Zufallswert). */
  function eventSuggestion(ev) {
    const ro = rosterOf(ev);
    // Alle Zusagen zählen als Spieler – auch eingeteilte Coaches können mitspielen
    const players = ro.yes;
    const f = suggestFocus(players);
    const goalies = players.filter((x) => x.positions.indexOf('goalie') >= 0).length;
    const pool = DEFAULT_DRILLS.filter(inDiv).concat(teamData.drills.filter((d) => !DEFAULT_IDS.has(d.id)));
    const res = GEN.generate(pool, {
      focus: f.focus,
      duration: ev.duration,
      players: players.length ? Math.max(2, players.length) : 14,
      goalie: players.length ? goalies > 0 : true,
      level: 'alle',
      conditioning: true,
      breaks: true,
      preferFavorites: false,
      favorites: [],
      hidden: [],
      seed: hashStr(ev.id) + (suggestRolls[ev.id] || 0) * 7919
    });
    const r = normalizeGenResult(res);
    r.title = ev.title;
    return { info: f, roster: ro, players, result: r, goalies };
  }

  function makeEventPlan(title, focus, targetDuration, items, notes) {
    const its = normalizeItems(cloneItems(items));
    const ids = Array.from(new Set(its.filter((x) => x.type === 'drill').map((x) => x.drillId)));
    const drills = ids.map(getDrill).filter((d) => d && !d.isDefault).map(stripDrill);
    return { title, focus: focus || '', targetDuration, notes: str(notes, 3000), items: its, drills };
  }
  const planFromTraining = (t, ev) => makeEventPlan(t.title, t.focus, t.targetDuration || ev.duration, t.items, t.notes);

  /** Darf ich den Plan dieses Termins festlegen? (Coach/Admin oder verantwortliche Person) */
  function canPlanEvent(ev) {
    return !!ev && inTeam() && !ev.cancelled && !isGame(ev) && (isCoachRole() || ev.responsibleId === cloud.user.uid);
  }
  function plannableEvents() {
    if (!inTeam()) return [];
    const today = todayISO();
    return cloud.events.filter((e) => e.date >= today && canPlanEvent(e));
  }
  const eventLabel = (ev) => ev.title + ', ' + fmtDateShort(ev.date) + (ev.time ? ' · ' + ev.time : '');

  /**
   * Einen Plan (gespeichertes Training, Zufalls-Ergebnis, Entwurf) einem kommenden Termin zuweisen.
   * getPlan(ev) liefert den Plan, onDone(ev) läuft danach (sonst Hinweis mit „Ansehen“).
   */
  function pickEventForPlan(getPlan, onDone) {
    const evs = plannableEvents();
    if (!evs.length) { toast('Kein kommender Termin, für den du den Plan festlegen kannst.'); return; }
    openSheet({
      title: 'Für welchen Termin?',
      tall: evs.length > 5,
      body: '<p class="small muted">Der Plan steht danach im Termin – alle im Team sehen ihn.</p><div class="menu-list">' +
        evs.map((e) => '<button class="menu-item" type="button" data-ev="' + e.id + '">' + icon('calendar') + '<span>' + esc(e.title) + ' · ' + esc(fmtDateShort(e.date)) +
          '<small>' + esc([e.time, e.plan ? 'hat schon einen Plan' : 'noch kein Plan', e.responsibleId === cloud.user.uid ? 'du leitest' : ''].filter(Boolean).join(' · ')) + '</small></span></button>').join('') + '</div>',
      onMount(el) {
        el.addEventListener('click', (e) => {
          const b = e.target.closest('[data-ev]');
          if (!b) return;
          const ev = getEvent(b.getAttribute('data-ev'));
          if (!ev) return;
          closeSheet(async () => {
            if (ev.plan) {
              const ok = await confirmDialog({ title: 'Plan ersetzen?', text: '„' + eventLabel(ev) + '“ hat schon einen Trainingsplan. Durch diesen ersetzen?', ok: 'Ersetzen' });
              if (!ok) return;
            }
            const plan = getPlan(ev);
            if (!plan) return;
            setEventPlan(ev, plan);
            if (onDone) onDone(ev);
            else toast('Plan für ' + fmtDateShort(ev.date) + ' festgelegt', { action: 'Ansehen', onAction: () => go('#/termin/' + ev.id) });
          });
        });
      }
    });
  }

  /** Baustein-Modus für den Plan eines Termins öffnen; „Für Termin festlegen“ übernimmt ihn dort direkt. */
  async function openEventBuilder(ev, src) {
    const d = state.draft;
    if (d && d.forEvent && d.forEvent.eventId === ev.id && d.items.length) {
      toast('Weiter mit deinem Entwurf für diesen Termin');
      go('#/baustein');
      return;
    }
    if (d && (d.items.length || d.editingId)) {
      const ok = await confirmDialog({
        title: 'Entwurf ersetzen?',
        text: 'Im Baustein-Modus liegt schon ein Entwurf' + (d.items.length ? ' mit ' + plural(d.items.length, 'Element', 'Elementen') : '') + '. Verwerfen und den Plan für diesen Termin zusammenstellen?',
        ok: 'Ersetzen',
        danger: true
      });
      if (!ok) return;
    }
    src = src || {};
    state.draft = normalizeDraft({
      title: src.title || ev.title, date: ev.date, time: ev.time, targetDuration: src.targetDuration || ev.duration,
      focus: src.focus || '', source: src.source || 'baustein', notes: src.notes || '', items: cloneItems(src.items || []),
      forEvent: { teamId: cloud.teamId, eventId: ev.id, label: eventLabel(ev) }
    });
    save();
    go('#/baustein');
  }
  function setEventPlan(ev, plan) {
    cloud.driver.db.update(teamPath('events/' + ev.id), {
      planJson: plan ? JSON.stringify(plan) : '',
      planBy: plan ? myName() : '',
      updatedAt: Date.now()
    }).catch(writeError);
  }

  /** Plan eines Termins als eigenes Training speichern (für Live-Modus, Notizen, Druck). */
  function eventToTraining(ev) {
    const plan = ev.plan;
    if (!plan) return null;
    let added = false;
    plan.drills.forEach((d) => {
      if (!drillMap.has(d.id)) { state.customDrills.push(normalizeDrill(Object.assign({}, d, { division: state.division, updatedAt: Date.now() }))); added = true; }
    });
    if (added) rebuildIndex();
    const id = 'ev-' + ev.id;
    const old = getTraining(id);
    const now = Date.now();
    const t = normalizeTraining({
      id, division: state.division, title: ev.title, date: ev.date, time: ev.time, targetDuration: ev.duration, focus: plan.focus, source: 'baustein',
      notes: old ? old.notes : ev.note, items: cloneItems(plan.items), createdAt: old ? old.createdAt : now, updatedAt: now
    });
    if (old) state.trainings[state.trainings.indexOf(old)] = t;
    else state.trainings.push(t);
    if (state.live && state.live.trainingId === id && !state.live.done && old && JSON.stringify(old.items) !== JSON.stringify(t.items)) state.live = null;
    save();
    return t;
  }

  /* ---------- Bausteine für die Ansichten ---------- */
  const loadingHtml = (text) => '<div class="empty"><div class="spinner" aria-hidden="true"></div><p>' + esc(text || 'Einen Moment …') + '</p></div>';

  function cloudStateView(base) {
    if (!cloud.configured) {
      return Object.assign(base, {
        html: '<div class="empty"><div class="empty-icon">' + icon('users') + '</div><h3>Login & Team sind noch nicht eingerichtet</h3>' +
          '<p>Profile, An- und Abmeldungen und das Teilen im Team brauchen eine kleine Online-Datenbank (Firebase). ' +
          'Wer die App betreut, findet die Anleitung im README unter „Team-Funktionen einrichten“.</p>' +
          '<p class="small">Bis dahin funktioniert alles andere wie gewohnt auf diesem Gerät.</p>' +
          '<div class="btn-row"><a class="btn" href="#/favoriten">' + icon('star') + 'Favoriten</a><a class="btn" href="#/einstellungen">' + icon('settings') + 'Einstellungen</a></div></div>'
      });
    }
    if (cloud.status === 'error') {
      return Object.assign(base, {
        html: '<div class="empty"><div class="empty-icon">' + icon('warn') + '</div><h3>Keine Verbindung</h3>' +
          '<p>Login und Team-Daten konnten nicht geladen werden. Bist du online? Alles andere funktioniert auch offline.</p>' +
          '<div class="btn-row"><button class="btn btn-primary" type="button" data-action="cloud-retry">' + icon('refresh') + 'Nochmal versuchen</button></div></div>',
        on: Object.assign({}, base.on, { 'cloud-retry': retryCloud })
      });
    }
    if (cloud.status !== 'ready') return Object.assign(base, { html: loadingHtml('Verbinde …') });
    return null;
  }

  function rulesNotice() {
    return cloud.error === 'rules'
      ? '<div class="notice warn">' + icon('warn') + '<div><b>Keine Berechtigung</b><br>Die Datenbank-Regeln fehlen oder sind veraltet. Wer die App betreut: Inhalt von <code>firestore.rules</code> in der Firebase-Konsole unter Firestore → Regeln einfügen und veröffentlichen.</div></div>'
      : '';
  }

  /* Ganze App nur mit freigegebenem Konto. Offen bleiben nur Login/Profil und der Einladungslink. */
  const OPEN_ROUTE = /^\/(profil|beitreten)$/;
  const GATE_KEY = 'cl-gate-ok';
  function accountGate(route) {
    if (!cloud.configured) return null;
    const base = { title: state.settings.teamName, subtitle: 'Trainingsplaner', docTitle: 'Anmelden', tab: route.tab, cloudRefresh: true, gate: true };
    let known = '';
    try { known = localStorage.getItem(GATE_KEY) || ''; } catch (e) { /* egal */ }
    // Schon einmal freigegeben: beim Start und offline (z. B. auf dem Platz) nicht warten
    if (cloud.status !== 'ready') return known ? null : Object.assign(cloudStateView(base) || base, { loading: cloud.status !== 'error' });
    const lock = (v) => { try { localStorage.removeItem(GATE_KEY); } catch (e) { /* egal */ } return v; };
    if (!cloud.user) {
      return lock(Object.assign(base, {
        html: '<section class="hero">' + FIELD + '<div class="hero-logo">' + logo() + '</div><div class="hero-text"><div class="hero-kicker">' + esc(state.settings.teamName) + '</div><h2>Nur für Team-Mitglieder</h2></div></section>' +
          sectionCard('Mit deinem Konto siehst du', 'users', '<ul class="checks"><li>„Mein Profil“ mit dem Baukasten für eigene Drills und Game-Day-Pläne</li>' +
            '<li>Drills, Trainingsplaner und Playbook – für Frauen- und Männerlacrosse je ein eigener Bereich</li>' +
            '<li>Termine, An- und Abmeldung und alles, was dein Team teilt</li></ul>') +
          '<div class="btn-row"><a class="btn btn-primary btn-lg" href="#/profil" data-action="go-login">' + icon('user') + 'Anmelden oder Profil erstellen</a></div>' +
          '<p class="small muted center">Neue Profile werden zuerst von der Admin-Person freigegeben.</p>',
        on: { 'go-login': () => { authMode = 'login'; go('#/profil'); } }
      }));
    }
    if (needsDivision() && cloud.approved === true) return divisionView(base);
    if (cloud.user.uid === known && cloud.approved !== false) return null;
    if (!cloud.profileLoaded) return Object.assign(base, { loading: true, html: rulesNotice() + loadingHtml('Profil wird geladen …') });
    if (!cloud.profile) return lock(Object.assign(base, { html: '<div class="empty"><h3>Fast geschafft</h3><p>Bitte vervollständige zuerst dein Profil.</p><div class="btn-row"><a class="btn btn-primary" href="#/profil">Zum Profil</a></div></div>' }));
    const wait = approvalView(base);
    if (wait) return cloud.approved === false ? lock(wait) : Object.assign(wait, { loading: true });
    try { localStorage.setItem(GATE_KEY, cloud.user.uid); } catch (e) { /* egal */ }
    return null;
  }

  function gateBlocks() {
    const path = parseHash().path;
    if (OPEN_ROUTE.test(path)) return false;
    const route = ROUTES.find((r) => r.re.test(path));
    const v = route ? accountGate(route) : null;
    return !!v && !v.loading;
  }

  function approvalView(base) {
    if (cloud.approved === true) return null;
    if (cloud.approved === null) return Object.assign(base, { html: rulesNotice() + loadingHtml('Freigabe wird geprüft …') });
    return Object.assign(base, {
      html: '<div class="empty"><div class="empty-icon">' + icon('clock') + '</div><h3>Warte auf Freigabe</h3>' +
        '<p>Dein Profil (' + esc(cloud.user.email) + ') muss zuerst bestätigt werden. Die Admin-Person bekommt dafür eine E-Mail. ' +
        'Sobald sie bestätigt hat, ist dein Profil automatisch aktiv.</p>' +
        '<p class="small muted">Danach siehst du Drills, Playbook und Termine deines Teams.</p>' +
        '<div class="btn-row"><button class="btn" type="button" data-action="auth-logout">' + icon('logout') + 'Abmelden</button>' +
        '<button class="btn btn-ghost danger-text" type="button" data-action="account-delete">' + icon('trash') + 'Profil löschen</button></div></div>',
      on: Object.assign({}, base.on, { 'auth-logout': () => doSignOut(), 'account-delete': deleteAccount })
    });
  }

  function joinCreateHtml() {
    const code = pendingJoinCode();
    const own = W('euer Team', 'euer Frauen-Team');
    return '<section class="card join-card"><h2 class="sec-h">' + icon('users') + 'Team beitreten</h2>' +
      '<p class="small muted">Den Einladungscode bekommst du von einem Coach oder Admin deines Teams.</p>' +
      '<div class="join-row"><input class="input code-input" id="join-code" maxlength="9" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD-EFGH" aria-label="Einladungscode" value="' + esc(fmtCode(code)) + '">' +
      '<button class="btn btn-primary" type="button" data-action="team-join">Beitreten</button></div></section>' +
      '<section class="card"><h2 class="sec-h">' + icon('plus') + 'Neues Team</h2><p class="small muted">Du bist Coach und ' + own + ' ist noch nicht in der App? Erstelle es – du wirst Admin und kannst alle einladen.</p>' +
      '<button class="btn btn-block" type="button" data-action="team-create">' + icon('plus') + 'Team erstellen</button></section>';
  }

  /** Aktionen rund ums Team, die in mehreren Ansichten vorkommen */
  function teamActions() {
    return {
      'cloud-retry': retryCloud,
      'team-join': async (el) => {
        const inp = document.getElementById('join-code');
        const code = cleanCode(inp ? inp.value : pendingJoinCode());
        if (code.length !== 8) { toast('Der Code hat 8 Zeichen, z. B. ABCD-EFGH.'); if (inp) inp.focus(); return; }
        el.disabled = true;
        try {
          const name = await joinTeam(code);
          setPendingJoin('');
          toast('Willkommen bei „' + name + '“! 🥍');
          go('#/team');
        } catch (e) { el.disabled = false; toast(cloudErrorText(e)); }
      },
      'join-dismiss': () => { setPendingJoin(''); refresh(); },
      'team-hint-off': () => { state.flags.womenTeamHintOff = true; save(); refresh(); },
      'team-create': (src) => openSheet({
        title: 'Team erstellen',
        body: '<form class="form" id="tc-form" novalidate><div class="form-error" id="form-error" role="alert" tabindex="-1" hidden></div>' +
          divisionChoice('Für wen ist das Team?', newTeamDiv(src), 'Lässt sich später nicht mehr ändern.') +
          '<label class="field"><span>Name des Teams</span><input id="team-name" maxlength="60" autocomplete="off" value=""></label>' +
          '<p class="small muted">Du wirst Admin. Danach lädst du alle mit einem Code ein.</p></form>',
        foot: '<button class="btn" type="button" data-sheet-close>Abbrechen</button><button class="btn btn-primary" type="button" data-team-ok>Erstellen</button>',
        onMount(el) {
          const inp = el.querySelector('#team-name');
          const btn = el.querySelector('[data-team-ok]');
          const form = el.querySelector('#tc-form');
          const picked = () => { const r = form.querySelector('[name="division"]:checked'); return r ? r.value : ''; };
          let edited = false;
          // Namensvorschlag passend zur Auswahl, bis jemand selbst tippt
          const suggest = () => { if (!edited) inp.value = state.settings.teamName + (picked() === 'women' ? ' Frauen' : ''); };
          suggest();
          inp.addEventListener('input', () => { edited = true; });
          form.addEventListener('change', suggest);
          form.addEventListener('submit', (e) => { e.preventDefault(); btn.click(); });
          btn.addEventListener('click', async () => {
            const name = str(inp.value, 60);
            const div = picked();
            const errEl = el.querySelector('#form-error');
            errEl.hidden = !!div;
            if (!div) { errEl.textContent = DIV_MISSING; errEl.focus({ preventScroll: true }); return; }
            if (!name) { inp.focus(); return; }
            btn.disabled = true;
            try {
              await createTeam(name, div);
              closeSheet(() => {
                toast('Team „' + name + '“ erstellt', { action: 'Einladen', onAction: openInvite });
                go('#/team/mitglieder');
              });
            } catch (e) { btn.disabled = false; toast(cloudErrorText(e)); }
          });
        }
      }),
      'team-invite': () => openInvite(),
      'team-leave': () => leaveTeam(),
      'team-switch': () => {
        const p = cloud.profile;
        openSheet({
          title: 'Team wechseln',
          body: '<div class="menu-list">' + p.teams.map((tid) => '<button class="menu-item" type="button" data-pick-team="' + esc(tid) + '">' + icon(tid === p.activeTeam ? 'check' : 'users') +
            '<span>' + esc(p.teamNames[tid] || 'Team') + '<small>' + DIVISIONS[teamDivOf(tid)].label + (tid === p.activeTeam ? ' · aktuelles Team' : '') + '</small></span></button>').join('') +
            '<button class="menu-item" type="button" data-pick-team="">' + icon('plus') + '<span>Weiterem Team beitreten oder neues erstellen</span></button></div>',
          onMount(el) {
            el.addEventListener('click', (e) => {
              const b = e.target.closest('[data-pick-team]');
              if (!b) return;
              const tid = b.getAttribute('data-pick-team');
              closeSheet(() => {
                if (tid) { switchTeam(tid); return; }
                openSheet({ title: 'Weiteres Team', body: joinCreateHtml(), onMount(s) { s.addEventListener('click', (ev) => {
                  const a = ev.target.closest('[data-action]');
                  if (!a) return;
                  ev.preventDefault();
                  ev.stopPropagation();
                  const fn = teamActions()[a.getAttribute('data-action')];
                  if (fn) closeSheet(() => fn(a));
                }); } });
              });
            });
          }
        });
      }
    };
  }

  /** Vorauswahl beim Erstellen: Knopf mit festem Bereich, sonst der aktive – ausser man hat dort schon ein Team */
  function newTeamDiv(src) {
    const d = src && src.getAttribute ? src.getAttribute('data-div') : '';
    return isDiv(d) ? d : hasTeamIn(state.division) ? '' : state.division;
  }
  /** Admins des Männer-Teams: Hinweis, solange sie in keinem Frauen-Team sind */
  function womenTeamHint() {
    if (state.division !== 'men' || !isAdminRole() || state.flags.womenTeamHintOff || hasTeamIn('women')) return '';
    return '<div class="card install-card">' + icon('users') + '<div><b>Frauen-Team anlegen</b><p>Das Frauen-Team läuft getrennt: mit eigenen Terminen, Mitgliedern, Drills und Spielzügen. ' +
      'Du wirst Admin und lädst die Spielerinnen mit einem eigenen Link ein.</p><div class="btn-row"><button class="btn btn-primary btn-sm" type="button" data-action="team-create" data-div="women">' + icon('plus') + 'Frauen-Team anlegen</button></div></div>' +
      '<button class="icon-btn" type="button" data-action="team-hint-off" aria-label="Hinweis ausblenden">' + icon('x') + '</button></div>';
  }

  function openInvite() {
    if (!inTeam()) return;
    let code = cloud.team.inviteCode;
    const division = cloud.team.division;
    const share = (c) => 'Komm ins Team „' + cloud.team.name + '“ im Trainingsplaner von ' + state.settings.teamName + ':\n' + appUrl() + '#/beitreten?code=' + c + '&team=' + DIVISIONS[division].param +
      '\n\nOder in der App unter Mein Profil → Konto den Code ' + fmtCode(c) + ' eingeben.';
    openSheet({
      title: 'Ins Team einladen',
      body: '<p>Mit diesem Code treten ' + W('Spieler', 'Spielerinnen') + ' und Coaches „' + esc(cloud.team.name) + '“ bei:</p>' +
        '<div class="invite-code" id="inv-code">' + esc(fmtCode(code) || '–') + '</div>' +
        '<p class="small muted">Neue Mitglieder sind zuerst Spieler/in. Admins machen sie danach bei Bedarf zu Coaches.</p>' +
        (isCoachRole() ? '<button class="btn btn-ghost btn-block" type="button" data-inv-new>' + icon('refresh') + 'Neuen Code erstellen (alter wird ungültig)</button>' : ''),
      foot: '<button class="btn" type="button" data-inv-copy>' + icon('copy') + 'Code kopieren</button><button class="btn btn-primary" type="button" data-inv-share>' + icon('share') + 'Einladung teilen</button>',
      onMount(el) {
        el.querySelector('[data-inv-copy]').addEventListener('click', async () => { if (await copyText(fmtCode(code))) toast('Code kopiert'); });
        el.querySelector('[data-inv-share]').addEventListener('click', () => shareText('Einladung ' + cloud.team.name, share(code)));
        const nb = el.querySelector('[data-inv-new]');
        if (nb) {
          nb.addEventListener('click', async () => {
            const next = newCode();
            const ops = [
              { op: 'set', path: 'invites/' + next, data: { teamId: cloud.teamId, teamName: cloud.team.name, division, createdBy: cloud.user.uid, createdAt: Date.now() } },
              { op: 'update', path: 'teams/' + cloud.teamId, data: { inviteCode: next } }
            ];
            if (code) ops.unshift({ op: 'delete', path: 'invites/' + code });
            nb.disabled = true;
            try {
              await withTimeout(cloud.driver.db.batch(ops));
              code = next;
              el.querySelector('#inv-code').textContent = fmtCode(next);
              toast('Neuer Code erstellt');
            } catch (e) { toast(cloudErrorText(e)); }
            nb.disabled = false;
          });
        }
      }
    });
  }

  function positionChips(selected) {
    return '<fieldset class="field"><legend>Position(en)</legend><div class="chips wrap">' +
      Object.keys(PLAYER_POS).map((p) => '<label class="check-chip ' + PLAYER_POS[p].cls + '"><input type="checkbox" name="positions" value="' + p + '"' +
        (selected.indexOf(p) >= 0 ? ' checked' : '') + '><span>' + esc(PLAYER_POS[p].label) + '</span></label>').join('') +
      '</div><small>Damit schlägt die App Trainings passend zu den Anmeldungen vor.</small></fieldset>';
  }

  function openProfileEdit() {
    const p = cloud.profile;
    openSheet({
      title: 'Profil bearbeiten',
      body: '<form class="form" id="pf-form" novalidate><label class="field"><span>Name</span><input name="name" maxlength="60" autocomplete="name" value="' + esc(p.name) + '"></label>' +
        positionChips(p.positions) + '</form>',
      foot: '<button class="btn" type="button" data-sheet-close>Abbrechen</button><button class="btn btn-primary" type="button" data-pf-save>Speichern</button>',
      onMount(el) {
        el.querySelector('[data-pf-save]').addEventListener('click', () => {
          const fd = new FormData(el.querySelector('#pf-form'));
          const name = str(fd.get('name'), 60);
          if (!name) { el.querySelector('[name="name"]').focus(); return; }
          writeProfile(name, posList(fd.getAll('positions')));
          closeSheet(() => toast('Profil gespeichert'));
        });
      }
    });
  }

  /* ---------- Ansicht: Profil / Login ---------- */
  let authMode = 'login';
  let authMail = '';

  function viewAuth(base) {
    const signup = authMode === 'signup';
    const html = '<section class="hero auth-hero">' + FIELD + '<div class="hero-logo">' + logo() + '</div><div class="hero-text">' +
      '<div class="hero-kicker">' + esc(state.settings.teamName) + '</div><h2>' + (signup ? 'Profil erstellen' : 'Anmelden') + '</h2></div></section>' +
      (pendingJoinCode() ? '<div class="notice">' + icon('users') + '<div>Du wurdest in ein Team eingeladen. Melde dich an oder erstelle ein Profil – danach trittst du dem Team mit einem Tipp bei.</div></div>' : '') +
      rulesNotice() +
      '<section class="card"><div class="segmented" role="group" aria-label="Anmelden oder registrieren">' +
      '<button type="button" data-action="auth-mode" data-mode="login" class="' + (signup ? '' : 'is-active') + '" aria-pressed="' + !signup + '">Anmelden</button>' +
      '<button type="button" data-action="auth-mode" data-mode="signup" class="' + (signup ? 'is-active' : '') + '" aria-pressed="' + signup + '">Neues Profil</button></div>' +
      '<form class="form auth-form" id="auth-form" novalidate><div class="form-error" id="form-error" role="alert" tabindex="-1" hidden></div>' +
      (signup ? divisionChoice('Was spielst du?', pendingJoinDiv(), 'Danach richten sich Drills, Playbook und Team. Du kannst später wechseln.') +
        '<label class="field"><span>Vor- und Nachname</span><input name="name" maxlength="60" autocomplete="name" placeholder="z. B. Lena Muster"></label>' + positionChips([]) : '') +
      '<label class="field"><span>E-Mail</span><input name="email" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" value="' + esc(authMail) + '"></label>' +
      '<label class="field"><span>Passwort</span><input name="password" type="password" autocomplete="' + (signup ? 'new-password' : 'current-password') + '">' +
      (signup ? '<small>Mindestens 6 Zeichen. Nutze ein Passwort, das du sonst nirgends verwendest.</small>' : '') + '</label>' +
      '<button class="btn btn-primary btn-lg btn-block" type="submit" id="auth-submit">' + (signup ? 'Profil erstellen' : 'Anmelden') + '</button>' +
      (signup ? '' : '<button class="btn btn-ghost btn-block" type="button" data-action="auth-reset">Passwort vergessen?</button>') +
      '</form></section>' +
      sectionCard('Was bringt ein Profil?', 'info', '<ul class="checks">' +
        '<li>Eigene Drills, Spielzüge, Trainings und Favoriten auf allen Geräten</li>' +
        '<li>Inhalte mit dem Team teilen – oder privat behalten</li>' +
        '<li>Für Trainings an- und abmelden; die App schlägt ein passendes Training vor</li></ul>') +
      '<p class="hint">' + icon('shield') + 'Das Team sieht deinen Namen, deine Positionen, deine An- und Abmeldungen und was du teilst. Deine E-Mail sieht niemand.</p>' +
      '<div class="btn-row"><a class="btn btn-ghost" href="#/einstellungen">' + icon('settings') + 'Einstellungen</a></div>';
    return Object.assign(base, {
      html,
      mount(root) {
        const form = $('#auth-form', root);
        const mail = form.elements.email;
        mail.addEventListener('input', () => { authMail = mail.value; });
        form.addEventListener('submit', async (e) => {
          e.preventDefault();
          const fd = new FormData(form);
          const email = str(fd.get('email'), 200);
          const pw = String(fd.get('password') || '');
          const errEl = $('#form-error', form);
          const showErr = (t) => { errEl.textContent = t; errEl.hidden = false; errEl.focus({ preventScroll: true }); };
          errEl.hidden = true;
          let name = '';
          let positions = [];
          const division = fd.get('division') || '';
          if (signup) {
            name = str(fd.get('name'), 60);
            positions = posList(fd.getAll('positions'));
            if (!isDiv(division)) { showErr(DIV_MISSING); return; }
            if (!name) { showErr('Bitte deinen Namen eingeben – so erkennt dich dein Team.'); return; }
          }
          if (!email) { showErr('Bitte die E-Mail-Adresse eingeben.'); return; }
          if (!pw) { showErr('Bitte das Passwort eingeben.'); return; }
          const btn = $('#auth-submit', form);
          btn.disabled = true;
          // Tastatur schliessen – sonst wartet die Ansicht mit dem Neuaufbau, bis man woanders hintippt
          if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
          try {
            if (signup) {
              pendingProfile = { name, positions, division };
              await withTimeout(cloud.driver.auth.signUp(email, pw), 20000);
              toast('Willkommen, ' + firstName(name) + '!');
            } else {
              await withTimeout(cloud.driver.auth.signIn(email, pw), 20000);
            }
            authMail = '';
          } catch (err) {
            pendingProfile = null;
            btn.disabled = false;
            showErr(cloudErrorText(err));
          }
        });
      },
      on: Object.assign(teamActions(), {
        'auth-mode': (el) => { authMode = el.getAttribute('data-mode'); refresh(); },
        'auth-reset': async () => {
          const email = str(authMail, 200);
          if (!email) { toast('Bitte zuerst oben deine E-Mail-Adresse eingeben.'); const m = document.querySelector('#auth-form [name="email"]'); if (m) m.focus(); return; }
          try {
            await withTimeout(cloud.driver.auth.reset(email), 20000);
            toast('Falls es ein Profil mit dieser E-Mail gibt, ist jetzt ein Link zum Zurücksetzen unterwegs.', { duration: 6000 });
          } catch (err) { toast(cloudErrorText(err)); }
        }
      })
    });
  }

  function viewCompleteProfile(base) {
    const html = '<section class="card"><h2 class="sec-h">' + icon('user') + 'Profil vervollständigen</h2>' +
      '<p class="small muted">Angemeldet als ' + esc(cloud.user.email) + '.</p>' +
      '<form class="form" id="cp-form" novalidate><div class="form-error" id="form-error" role="alert" tabindex="-1" hidden></div>' +
      divisionChoice('Was spielst du?', pendingJoinDiv(), 'Danach richten sich Drills, Playbook und Team. Du kannst später wechseln.') +
      '<label class="field"><span>Vor- und Nachname</span><input name="name" maxlength="60" autocomplete="name"></label>' +
      positionChips([]) + '<button class="btn btn-primary btn-block" type="submit">Speichern</button></form></section>' +
      '<div class="btn-row"><button class="btn btn-ghost" type="button" data-action="auth-logout">' + icon('logout') + 'Abmelden</button></div>';
    return Object.assign(base, {
      html,
      mount(root) {
        $('#cp-form', root).addEventListener('submit', (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          const name = str(fd.get('name'), 60);
          const division = fd.get('division') || '';
          const errEl = $('#form-error', e.target);
          errEl.hidden = isDiv(division);
          if (!isDiv(division)) { errEl.textContent = DIV_MISSING; errEl.focus({ preventScroll: true }); return; }
          if (!name) { e.target.elements.name.focus(); return; }
          if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
          writeProfile(name, posList(fd.getAll('positions')), division);
        });
      },
      on: { 'auth-logout': () => doSignOut() }
    });
  }

  async function doSignOut() {
    const ok = await confirmDialog({
      title: 'Abmelden?',
      text: 'Deine eigenen Drills, Spielzüge, Trainings und Favoriten bleiben in deinem Profil und werden von diesem Gerät entfernt. Beim nächsten Anmelden sind sie wieder da.',
      ok: 'Abmelden'
    });
    if (!ok) return;
    pushPrivate();
    try { await withTimeout(cloud.driver.db.flush(), 6000); }
    catch (e) {
      const go2 = await confirmDialog({
        title: 'Noch nicht alles gespeichert',
        text: 'Du bist offline – die letzten Änderungen sind noch nicht im Profil angekommen und gehen beim Abmelden verloren. Trotzdem abmelden?',
        ok: 'Trotzdem abmelden',
        danger: true
      });
      if (!go2) return;
    }
    const was = cloud.user;
    unsubAll(privSubs);
    unsubAll(teamSubs);
    cloud.user = null;
    if (was) clearPrivateData();
    try { await withTimeout(cloud.driver.auth.signOut(), 8000); } catch (e) { /* trotzdem weiter */ }
    try { sessionStorage.setItem('cl-toast', 'Abgemeldet'); } catch (e) { /* egal */ }
    location.replace(appUrl() + '#/profil');
    location.reload();
  }

  function deleteAccount() {
    if (inTeam() && isAdminRole() && cloud.members.filter((m) => m.role === 'admin').length === 1 && cloud.members.length > 1) {
      toast('Ernenne zuerst eine andere Person zum Admin von „' + cloud.team.name + '“.', { duration: 6000 });
      return;
    }
    openSheet({
      title: 'Profil löschen',
      body: '<p class="confirm-text">Dein Profil, deine eigenen Drills, Spielzüge, Trainings und Favoriten werden <b>endgültig gelöscht</b>. Du wirst aus deinen Teams entfernt. Was du mit dem Team geteilt hast, bleibt dort.</p>' +
        '<label class="field"><span>Zur Bestätigung dein Passwort</span><input id="del-pw" type="password" autocomplete="current-password"></label>',
      foot: '<button class="btn" type="button" data-sheet-close>Abbrechen</button><button class="btn btn-danger" type="button" data-del-ok>Endgültig löschen</button>',
      onMount(el) {
        const btn = el.querySelector('[data-del-ok]');
        btn.addEventListener('click', async () => {
          const pw = el.querySelector('#del-pw').value;
          if (!pw) { el.querySelector('#del-pw').focus(); return; }
          btn.disabled = true;
          const db = cloud.driver.db;
          const u = cloud.user.uid;
          try {
            await withTimeout(cloud.driver.auth.reauth(pw), 20000);
            const p = cloud.profile;
            for (const tid of (p ? p.teams : [])) {
              try { await withTimeout(db.del('teams/' + tid + '/members/' + u), 10000); } catch (e) { /* schon weg */ }
            }
            const ops = [];
            Object.keys(PRIV_KINDS).forEach((kind) => { (synced[kind] || new Map()).forEach((j, id) => ops.push({ op: 'delete', path: 'users/' + u + '/' + kind + '/' + id })); });
            ops.push({ op: 'delete', path: 'users/' + u });
            ops.push({ op: 'delete', path: 'approvals/' + u });
            requestKnown = true; // nicht neu anlegen, während gelöscht wird
            for (let i = 0; i < ops.length; i += 400) await withTimeout(db.batch(ops.slice(i, i + 400)));
            unsubAll(privSubs);
            unsubAll(teamSubs);
            cloud.user = null;
            clearPrivateData();
            await withTimeout(cloud.driver.auth.deleteUser(), 20000);
            try { sessionStorage.setItem('cl-toast', 'Profil gelöscht'); } catch (e) { /* egal */ }
            location.replace(appUrl() + '#/');
            location.reload();
          } catch (e) {
            btn.disabled = false;
            toast(cloudErrorText(e));
          }
        });
      }
    });
  }

  function viewProfile() {
    const base = { title: cloud.user ? 'Konto' : 'Anmelden', docTitle: cloud.user ? 'Konto' : 'Anmelden', tab: 'my-profile', cloudRefresh: true, actions: [{ href: '#/einstellungen', icon: 'settings', label: 'Einstellungen' }] };
    const st = cloudStateView(base);
    if (st) return st;
    if (!cloud.user) return viewAuth(base);
    if (!cloud.profileLoaded) return Object.assign(base, { html: rulesNotice() + loadingHtml('Profil wird geladen …') });
    if (!cloud.profile) return viewCompleteProfile(base);
    const wait = approvalView(base);
    if (wait) return wait;
    if (needsDivision() && !pendingJoinCode()) return divisionView(base);
    const p = cloud.profile;
    const code = pendingJoinCode();
    const row = (href, ic, label, sub, n) => '<a class="menu-item" href="' + href + '">' + icon(ic) + '<span>' + esc(label) + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span>' +
      (n != null ? '<span class="count">' + n + '</span>' : '') + icon('back', 'chev-r') + '</a>';
    let html = rulesNotice() + '<section class="card profile-head">' + avatar(p.name, 'avatar-lg') + '<div class="profile-id"><h1>' + esc(p.name) + '</h1>' +
      '<p class="small muted">' + esc(cloud.user.email) + '</p><div class="badges">' + (ppBadges(p.positions) || '<span class="badge badge-soft">Keine Position</span>') + '</div></div>' +
      '<button class="icon-btn" type="button" data-action="profile-edit" aria-label="Profil bearbeiten" title="Profil bearbeiten">' + icon('edit') + '</button></section>';
    if (code && !(inTeam() && cloud.team.inviteCode === code)) {
      html += '<div class="notice">' + icon('users') + '<div><b>Einladung erhalten</b><br>Code ' + esc(fmtCode(code)) + ' – jetzt dem ' + (pendingJoinDiv() ? DIVISIONS[pendingJoinDiv()].team : 'Team') + ' beitreten?' +
        '<div class="btn-row" style="margin-top:10px"><button class="btn btn-primary btn-sm" type="button" data-action="team-join">Beitreten</button>' +
        '<button class="btn btn-sm" type="button" data-action="join-dismiss">Später</button></div></div></div>';
    }
    html += divisionCard() + '<div class="section-title"><span>Team</span></div>';
    if (inTeam()) {
      html += '<section class="card team-card"><div class="team-card-head">' + logo() + '<div><h2>' + esc(cloud.team.name) + '</h2><p class="small muted">' + teamMeta() + '</p></div></div>' +
        '<div class="btn-row"><a class="btn" href="#/team">' + icon('calendar') + 'Termine</a><button class="btn" type="button" data-action="team-invite">' + icon('share') + 'Einladen</button></div>' +
        '<div class="btn-row">' + (p.teams.length > 1 ? '<button class="btn btn-ghost btn-sm" type="button" data-action="team-switch">' + icon('refresh') + 'Team wechseln</button>' : '<button class="btn btn-ghost btn-sm" type="button" data-action="team-switch">' + icon('plus') + 'Weiteres Team</button>') +
        '<button class="btn btn-ghost btn-sm danger-text" type="button" data-action="team-leave">' + icon('logout') + 'Verlassen</button></div></section>';
    } else if (cloud.teamId) {
      html += loadingHtml('Team wird geladen …');
    } else {
      html += joinCreateHtml();
    }
    html += '<div class="section-title"><span>Konto</span></div><section class="card menu-card"><div class="menu-list">' +
      row('#/einstellungen', 'settings', 'Einstellungen', 'Teamfarbe, Darstellung, Backup') +
      '<button class="menu-item" type="button" data-action="auth-logout">' + icon('logout') + '<span>Abmelden</span></button>' +
      '<button class="menu-item is-danger" type="button" data-action="account-delete">' + icon('trash') + '<span>Profil löschen</span></button>' +
      '</div></section>' +
      '<p class="hint">' + icon('shield') + 'Privat bleibt alles in „Mein Profil“. Das Team sieht deinen Namen, deine Positionen, An- und Abmeldungen und was du teilst.</p>';
    return Object.assign(base, {
      title: p.name,
      html,
      on: Object.assign(teamActions(), {
        'profile-edit': openProfileEdit,
        'auth-logout': () => doSignOut(),
        'account-delete': deleteAccount
      })
    });
  }

  function viewJoin(query) {
    const code = cleanCode(query.code);
    if (code) setPendingJoin(code, Object.keys(DIVISIONS).find((k) => DIVISIONS[k].param === query.team) || '');
    go(inTeam() ? '#/profil' : cloud.user ? '#/team' : '#/profil', true);
    return null;
  }

  /* ---------- Team-Ansichten ---------- */
  /** Liefert eine Ansicht, solange (noch) kein Team-Zugang besteht – sonst null. */
  /** Zeigt Laden/Login/Freigabe statt der Ansicht – und baut sie neu auf, sobald die Daten da sind. */
  function teamGuard(base) {
    const v = teamGuardView(base);
    if (v && !v.cloudRefresh) v.cloudRefresh = true;
    return v;
  }
  function teamGuardView(base) {
    const st = cloudStateView(base);
    if (st) return st;
    if (!cloud.user) {
      return Object.assign(base, {
        html: '<section class="hero">' + FIELD + '<div class="hero-logo">' + logo() + '</div><div class="hero-text"><div class="hero-kicker">Team</div><h2>Gemeinsam planen</h2></div></section>' +
          sectionCard('Mit Profil kannst du …', 'users', '<ul class="checks"><li>dich für Trainings an- und abmelden</li><li>sehen, wer kommt – und welches Training dazu passt</li>' +
            '<li>Drills und Spielzüge mit dem Team teilen</li><li>deine Favoriten und Pläne auf allen Geräten nutzen</li></ul>') +
          '<div class="btn-row"><a class="btn btn-primary btn-lg" href="#/profil" data-action="go-login">' + icon('user') + 'Anmelden oder Profil erstellen</a></div>',
        on: Object.assign({}, base.on, { 'go-login': () => { authMode = 'login'; go('#/profil'); } })
      });
    }
    if (!cloud.profileLoaded) return Object.assign(base, { html: rulesNotice() + loadingHtml('Profil wird geladen …') });
    if (!cloud.profile) return Object.assign(base, { html: '<div class="empty"><h3>Fast geschafft</h3><p>Bitte vervollständige zuerst dein Profil.</p><div class="btn-row"><a class="btn btn-primary" href="#/profil">Zum Profil</a></div></div>' });
    const wait = approvalView(base);
    if (wait) return wait;
    if (!cloud.teamId) {
      const o = otherDiv();
      return Object.assign(base, {
        html: '<div class="empty compact"><div class="empty-icon">' + icon('users') + '</div><h3>Noch in keinem ' + DIVISIONS[state.division].team + '</h3><p>Tritt deinem Team bei oder erstelle ein neues.</p>' +
          (hasTeamIn(o) ? '<div class="btn-row"><button class="btn" type="button" data-action="div-set" data-div="' + o + '">' + icon('refresh') + 'Zum ' + DIVISIONS[o].team + '</button></div>' : '') + '</div>' + joinCreateHtml(),
        on: Object.assign(teamActions(), base.on)
      });
    }
    if (!inTeam()) return Object.assign(base, { html: rulesNotice() + loadingHtml('Team wird geladen …') });
    return null;
  }

  /** Zeile unter dem Teamnamen: Bereich, eigene Rolle, Grösse */
  const teamMeta = () => esc([DIVISIONS[cloud.team.division].team, ROLES[cloud.member.role], plural(cloud.members.length, 'Mitglied', 'Mitglieder')].join(' · '));

  function rsvpQuick(ev) {
    const mine = ev.rsvp[cloud.user.uid];
    const st = mine ? mine.s : '';
    const b = (s, ic, label) => '<button type="button" class="rq rq-' + s + (st === s ? ' is-on' : '') + '" data-action="rsvp" data-id="' + ev.id + '" data-s="' + s + '" aria-pressed="' + (st === s) + '" aria-label="' + label + '" title="' + label + '">' + icon(ic) + '</button>';
    return '<div class="rsvp-quick" role="group" aria-label="An- oder abmelden">' + b('yes', 'check', 'Zusagen') + b('maybe', 'maybe', 'Vielleicht') + b('no', 'x', 'Absagen') + '</div>';
  }

  function eventCard(ev, highlight) {
    const d = isoToDate(ev.date);
    const ro = rosterOf(ev);
    const past = ev.date < todayISO();
    const resp = ev.responsibleId ? memberName(ev.responsibleId, ev.responsibleName) : '';
    const mine = ev.rsvp[cloud.user.uid];
    const mineIsResp = ev.responsibleId === cloud.user.uid;
    return '<article class="t-card ev-card' + (ev.cancelled ? ' is-cancelled' : '') + (highlight ? ' next-card' : '') + (past ? ' is-past' : '') + '">' +
      '<div class="t-date"><span><b>' + d.getDate() + '</b><small>' + MON[d.getMonth()] + '</small></span></div>' +
      '<div class="t-main"><h3><a href="#/termin/' + ev.id + '">' + esc(ev.title) + '</a></h3>' +
      '<div class="meta"><span>' + WD[d.getDay()] + (ev.time ? ' · ' + ev.time + '–' + evEnd(ev) : '') + '</span>' + (ev.place ? '<span>' + icon('pin') + esc(ev.place) + '</span>' : '') + '</div>' +
      '<div class="meta">' + (isGame(ev) ? '<span class="badge badge-game">' + icon('goal') + 'Spiel' + (ev.opponent ? ' · ' + esc(ev.opponent) : '') + '</span>' : '') +
      (ev.cancelled ? '<span class="badge badge-danger">Abgesagt</span>'
        : '<span class="att-mini"><b>' + ro.yes.length + '</b> dabei · ' + (ro.maybe.length ? ro.maybe.length + ' vielleicht · ' : '') + ro.no.length + ' nicht · ' + ro.open.length + ' offen</span>') +
      (mineIsResp ? '<span class="badge badge-custom">' + icon('flag') + 'Du leitest</span>' : resp ? '<span>' + icon('flag') + esc(firstName(resp)) + '</span>' : '') +
      (!mineIsResp && isEvCoach(ev) ? '<span class="badge badge-custom">' + icon('users') + 'Du coachst</span>' : '') +
      (isGame(ev) ? (ev.game ? '<span>' + icon('clipboard') + 'Game-Plan</span>' : ev.plays.length ? '<span>' + icon('layers') + plural(ev.plays.length, 'Spielzug', 'Spielzüge') + '</span>' : '')
        : ev.plan ? '<span>' + icon('clipboard') + 'Plan</span>' : '') + '</div></div>' +
      (ev.cancelled || past ? (mine ? '<span class="rsvp-state rs-' + mine.s + '" title="' + RSVP_LABEL[mine.s] + '">' + icon(RSVP_ICON[mine.s]) + '</span>' : '') : rsvpQuick(ev)) +
      '</article>';
  }

  function myResponsibilityNotice(limitDays) {
    if (!inTeam()) return '';
    const today = todayISO();
    const until = addDaysISO(today, limitDays || 21);
    const ev = cloud.events.find((e) => !e.cancelled && e.responsibleId === cloud.user.uid && e.date >= today && e.date <= until);
    if (!ev) {
      const ce = cloud.events.find((e) => !e.cancelled && isEvCoach(e) && e.date >= today && e.date <= until);
      if (!ce) return '';
      const resp = ce.responsibleId ? memberName(ce.responsibleId, ce.responsibleName) : '';
      return '<a class="notice resp-notice" href="#/termin/' + ce.id + '">' + icon('users') + '<div><b>Du coachst: ' + esc(ce.title) + ', ' + esc(fmtDateShort(ce.date)) + (ce.time ? ' · ' + ce.time : '') + '</b><br>' +
        (isGame(ce) ? (ce.plays.length ? 'Game-Plan mit ' + plural(ce.plays.length, 'Spielzug', 'Spielzügen') + '. Antippen zum Ansehen.' : 'Antippen für alle Details.')
          : ce.plan ? 'Der Plan steht. Antippen zum Ansehen.' : resp ? esc(firstName(resp)) + ' legt den Plan fest – bis dahin siehst du den Vorschlag der App.' : 'Noch kein fester Plan – antippen für den Vorschlag der App.') +
        '</div>' + icon('back', 'chev-r') + '</a>';
    }
    return '<a class="notice resp-notice" href="#/termin/' + ev.id + '">' + icon('flag') + '<div><b>Du bist verantwortlich: ' + esc(ev.title) + ', ' + esc(fmtDateShort(ev.date)) + (ev.time ? ' · ' + ev.time : '') + '</b><br>' +
      (isGame(ev) ? 'Antippen für alle Details' + (ev.plays.length ? ' und den Game-Plan.' : '.')
        : ev.plan ? 'Der Plan steht. Antippen zum Ansehen oder Ändern.' : 'Die App hat einen Vorschlag passend zu den Anmeldungen. Antippen und Plan festlegen.') + '</div>' + icon('back', 'chev-r') + '</a>';
  }

  function viewEvents() {
    const base = { title: 'Termine', docTitle: 'Termine', tab: 'tm-events', actions: [SETTINGS_ACTION], cloudRefresh: true };
    const g = teamGuard(base);
    if (g) return g;
    const today = todayISO();
    const up = cloud.events.filter((e) => e.date >= today);
    const past = cloud.events.filter((e) => e.date < today).reverse();
    const coach = isCoachRole();
    let html = rulesNotice() + '<div class="team-strip">' + logo() + '<div><b>' + esc(cloud.team.name) + '</b><small>' + teamMeta() + '</small></div>' +
      (cloud.profile.teams.length > 1 ? '<button class="icon-btn" type="button" data-action="team-switch" aria-label="Team wechseln" title="Team wechseln">' + icon('refresh') + '</button>' : '') +
      '<button class="btn btn-sm" type="button" data-action="team-invite">' + icon('share') + 'Einladen</button></div>' + womenTeamHint() + myResponsibilityNotice(14);
    if (!up.length) {
      html += '<div class="empty"><div class="empty-icon">' + icon('calendar') + '</div><h3>Keine Termine geplant</h3>' +
        '<p>' + (coach ? 'Setze das nächste Training oder Spiel an – auf Wunsch gleich für mehrere Wochen.' : 'Sobald ein Coach Trainings oder Spiele ansetzt, meldest du dich hier an oder ab.') + '</p>' +
        (coach ? '<div class="btn-row"><a class="btn btn-primary" href="#/termin/neu">' + icon('plus') + 'Termin ansetzen</a></div>' : '') + '</div>';
    } else {
      html += '<div class="section-title"><span>Nächste Termine</span><span>' + up.length + '</span></div><div class="t-list">' + up.map((e, i) => eventCard(e, i === 0)).join('') + '</div>';
    }
    if (past.length) {
      html += '<details class="past-events"><summary>' + icon('clock') + 'Vergangene Termine (' + past.length + ')' + icon('down', 'chev') + '</summary><div class="t-list">' + past.map((e) => eventCard(e)).join('') + '</div></details>';
    }
    if (coach) html += '<a class="fab" href="#/termin/neu" aria-label="Termin ansetzen" title="Termin ansetzen">' + icon('plus') + '</a>';
    return Object.assign(base, { html, on: teamActions() });
  }

  function attRow(x, kind, canEdit) {
    const inner = avatar(x.name) + '<span class="att-name">' + esc(x.name) + (x.uid === cloud.user.uid ? ' <small class="you">(du)</small>' : '') +
      (x.comment ? '<small>' + esc(x.comment) + '</small>' : '') + '</span><span class="badges">' +
      (x.lead ? '<span class="badge badge-custom">Leitung</span>' : '') + (x.evCoach ? '<span class="badge badge-custom">Coach</span>' : '') + ppBadges(x.positions) + '</span>';
    return '<li class="att-row att-' + kind + '">' + (canEdit
      ? '<button type="button" class="att-btn" data-action="rsvp-other" data-uid="' + esc(x.uid) + '" aria-label="Antwort von ' + esc(x.name) + ' ändern">' + inner + '</button>'
      : '<div class="att-static">' + inner + '</div>') + '</li>';
  }
  function attGroup(title, kind, list, canEdit) {
    if (!list.length) return '';
    return '<div class="att-group"><h3 class="att-h att-h-' + kind + '">' + icon(kind === 'open' ? 'clock' : RSVP_ICON[kind]) + esc(title) + '<span class="count">' + list.length + '</span></h3>' +
      '<ul class="att-list">' + list.map((x) => attRow(x, kind, canEdit)).join('') + '</ul></div>';
  }

  function eventText(ev) {
    const out = ['🥍 ' + cloud.team.name + ' – ' + ev.title + (ev.cancelled ? ' (ABGESAGT)' : ''), evWhen(ev)];
    if (isGame(ev) && ev.opponent) out.push('🆚 ' + ev.opponent);
    if (ev.place) out.push('📍 ' + ev.place, '🗺️ ' + mapsUrl(ev.place));
    if (ev.coaches.length) out.push('Coaches: ' + coachNamesOf(ev).join(', '));
    const resp = ev.responsibleId ? memberName(ev.responsibleId, ev.responsibleName) : '';
    if (resp) out.push('Verantwortlich: ' + resp);
    if (ev.note) out.push('', ev.note);
    if (isGame(ev) && ev.game) out.push('', 'Game-Day-Plan: ' + ev.game.title);
    if (isGame(ev) && ev.plays.length) out.push((ev.game ? '' : '\n') + 'Spielzüge: ' + ev.plays.map((x) => x.name).join(', '));
    out.push('', 'Bitte in der App an- oder abmelden: ' + appUrl() + '#/termin/' + ev.id);
    return out.join('\n');
  }

  const planView = { expl: false };

  function viewEventDetail(id) {
    const base = { title: 'Termin', back: '#/team', tab: 'tm-events', cloudRefresh: true };
    const g = teamGuard(base);
    if (g) return g;
    const ev = getEvent(id);
    if (!ev) return Object.assign(messageView('Termin nicht gefunden', 'Diesen Termin gibt es nicht (mehr), oder er liegt länger zurück.', '#/team'), { cloudRefresh: ['events'] });
    const me = cloud.user.uid;
    const mine = ev.rsvp[me];
    const ro = rosterOf(ev);
    [ro.yes, ro.maybe, ro.no, ro.open].forEach((l) => l.forEach((x) => { x.evCoach = isEvCoach(ev, x.uid); x.lead = x.uid === ev.responsibleId; }));
    const isResp = ev.responsibleId === me;
    const coach = isCoachRole();
    const canPlan = isResp || coach;
    const past = ev.date < todayISO();
    const resp = ev.responsibleId ? memberName(ev.responsibleId, ev.responsibleName) : '';
    let html = '<section class="detail-head ev-head' + (ev.cancelled ? ' is-cancelled' : '') + '"><div class="badges">' +
      (isGame(ev) ? '<span class="badge badge-game">' + icon('goal') + 'Spiel</span>' : '') +
      (ev.cancelled ? '<span class="badge badge-danger">Abgesagt</span>' : '') + (past ? '<span class="badge badge-soft">Vergangen</span>' : '') +
      (isResp ? '<span class="badge badge-custom">' + icon('flag') + 'Du bist verantwortlich</span>' : '') + '</div>' +
      '<h1>' + esc(ev.title) + '</h1><p class="lead">' + esc(evWhen(ev)) + '</p>' +
      (isGame(ev) && ev.opponent ? '<p class="ev-series ev-opp">' + icon('shield') + 'Gegner: ' + esc(ev.opponent) + '</p>' : '') +
      (ev.place ? '<a class="ev-place" href="' + esc(mapsUrl(ev.place)) + '" target="_blank" rel="noopener" title="In Google Maps öffnen">' + icon('pin') + '<span>' + esc(ev.place) + '</span>' + icon('external', 'ext') + '</a>' : '') +
      (ev.seriesInfo ? '<p class="ev-series">' + icon('refresh') + esc(ev.seriesInfo) + '</p>' : '') +
      '<p class="ev-series ev-lead">' + icon('flag') + (resp ? '<span>Leitung: ' + esc(resp) + '</span>' : '<span class="muted">Leitung: noch offen</span>') + '</p>' +
      (ev.coaches.length || coach
        ? '<p class="ev-series ev-coaches">' + icon('users') + (ev.coaches.length ? '<span>' + (ev.coaches.length > 1 ? 'Coaches: ' : 'Coach: ') + esc(coachNamesOf(ev).join(', ')) + '</span>' : '<span class="muted">Noch kein Coach eingeteilt</span>') +
          (coach ? '<button class="link-btn" type="button" data-action="ev-coaches">' + (ev.coaches.length ? 'Ändern' : 'Coach hinzufügen') + '</button>' : '') + '</p>'
        : '') +
      '<div class="facts ev-facts">' + fact('check', String(ro.yes.length), 'Dabei') + fact('maybe', String(ro.maybe.length), 'Vielleicht') +
      fact('x', String(ro.no.length), 'Nicht dabei') + fact('clock', String(ro.open.length), 'Offen') + '</div></section>';
    if (ev.note) html += sectionCard('Info', 'note', '<p>' + nl2br(ev.note) + '</p>', 'notes');
    if (!ev.cancelled && !past) {
      const st = mine ? mine.s : '';
      html += '<section class="card rsvp-card"><h2 class="sec-h">' + icon('users') + 'Bist du dabei?</h2><div class="rsvp-big">' +
        ['yes', 'maybe', 'no'].map((s) => '<button type="button" class="rsvp-btn rsvp-' + s + (st === s ? ' is-on' : '') + '" data-action="rsvp" data-id="' + ev.id + '" data-s="' + s + '" aria-pressed="' + (st === s) + '">' +
          icon(RSVP_ICON[s]) + '<span>' + RSVP_LABEL[s] + '</span></button>').join('') + '</div>' +
        (mine
          ? '<p class="small muted rsvp-note">' + (mine.c ? '„' + esc(mine.c) + '“ · ' : '') + '<button class="link-btn" type="button" data-action="rsvp-comment">' + (mine.c ? 'Ändern' : mine.s === 'no' ? 'Grund angeben' : 'Kommentar hinzufügen') + '</button>' +
            ' · <button class="link-btn" type="button" data-action="rsvp-clear">Antwort zurücknehmen</button></p>'
          : '<p class="small muted rsvp-note">Du hast noch nicht geantwortet.</p>') + '</section>';
    }
    if (!past && !ev.cancelled) html += placeCard(ev.place);
    // Anmeldungen
    html += '<section class="card att-card"><h2 class="sec-h">' + icon('list') + 'Anmeldungen</h2>' +
      (ro.yes.length ? '<p class="att-tally">' + esc(tallyText(ro.yes)) + '</p>' : '') +
      attGroup('Dabei', 'yes', ro.yes, coach) + attGroup('Vielleicht', 'maybe', ro.maybe, coach) + attGroup('Nicht dabei', 'no', ro.no, coach) + attGroup('Noch offen', 'open', ro.open, coach) +
      (coach ? '<p class="hint">' + icon('edit') + 'Als Coach kannst du Antworten für andere eintragen – Name antippen.</p>' : '') + '</section>';
    // Spiel: Spielzüge aus dem Playbook
    if (isGame(ev) && !ev.cancelled) html += gamePlaysHtml(ev, coach);
    // Trainingsplan
    let sug = null;
    if (!ev.cancelled && !isGame(ev)) {
      if (ev.plan) {
        const items = ev.plan.items;
        html += '<section class="card plan-card"><div class="plan-head"><div><div class="eyebrow">Trainingsplan</div><h2>' + esc(ev.plan.title || ev.title) + '</h2>' +
          '<div class="meta"><span>' + icon('clock') + fmtMin(planTotal(items)) + '</span><span>' + icon('list') + plural(countDrills(items), 'Drill', 'Drills') + '</span>' + focusBadge(ev.plan.focus) +
          (ev.planBy ? '<span>von ' + esc(firstName(ev.planBy)) + '</span>' : '') + '</div></div></div>' + mixHtml(items) +
          (ev.plan.notes ? '<p class="plan-notes">' + nl2br(ev.plan.notes) + '</p>' : '') +
          '<div class="btn-row"><button class="btn btn-primary" type="button" data-action="plan-live">' + icon('play') + 'Live starten</button>' +
          '<button class="btn" type="button" data-action="plan-copy">' + icon('copy') + 'In meine Trainings</button></div>' +
          (canPlan ? '<div class="btn-row"><button class="btn btn-ghost btn-sm" type="button" data-action="plan-edit">' + icon('edit') + 'Plan bearbeiten</button>' +
            '<button class="btn btn-ghost btn-sm" type="button" data-action="plan-pick">' + icon('clipboard') + 'Anderes Training</button>' +
            '<button class="btn btn-ghost btn-sm danger-text" type="button" data-action="plan-clear">' + icon('trash') + 'Entfernen</button></div>' : '') + '</section>' +
          '<div class="section-title"><span>Ablauf</span><label class="mini-switch"><input type="checkbox" id="expl-toggle"' + (planView.expl ? ' checked' : '') + '>Erklärungen</label></div>' +
          '<div id="t-timeline" class="' + (planView.expl ? 'show-expl' : '') + '">' + timelineHtml(items, { time: ev.time, expl: true }) + '</div>';
      } else {
        sug = eventSuggestion(ev);
        const r = sug.result;
        html += '<section class="card plan-card is-suggestion ' + FOCUS_INFO[sug.info.focus].cls + '"><div class="plan-head"><div><div class="eyebrow">' + icon('dice') + 'Vorschlag der App</div>' +
          '<h2>Fokus ' + esc(FOCUS_INFO[r.focus].label) + '</h2></div>' +
          '<button class="btn btn-sm" type="button" data-action="sug-roll">' + icon('dice') + 'Neu</button></div>' +
          '<p class="small">' + esc(sug.info.reason) + '</p>' +
          (sug.players.length ? '<p class="small muted">Zusagen: ' + esc(tallyText(sug.players)) + (sug.roster.maybe.length ? ' · ' + sug.roster.maybe.length + ' vielleicht (nicht eingerechnet)' : '') + '</p>'
            : sug.roster.maybe.length ? '<p class="small muted">' + sug.roster.maybe.length + ' vielleicht – noch nicht eingerechnet</p>' : '') +
          '<div class="meta"><span>' + icon('clock') + fmtMin(planTotal(r.items)) + '</span><span>' + icon('list') + plural(countDrills(r.items), 'Drill', 'Drills') + '</span></div>' +
          r.warnings.map((w) => '<div class="notice warn">' + icon('warn') + '<div>' + esc(w) + '</div></div>').join('') +
          mixHtml(r.items) +
          (canPlan
            ? '<div class="btn-row"><button class="btn btn-primary" type="button" data-action="sug-adopt">' + icon('check') + 'Als Plan festlegen</button>' +
              '<button class="btn" type="button" data-action="sug-builder">' + icon('edit') + 'Anpassen</button></div>' +
              '<div class="btn-row"><button class="btn btn-ghost btn-sm" type="button" data-action="plan-pick">' + icon('clipboard') + 'Eigenen Plan wählen oder erstellen</button></div>'
            : '<p class="hint">' + icon('info') + (resp ? esc(firstName(resp)) + ' legt' : 'Die verantwortliche Person legt') + ' den Plan fest. Bis dahin siehst du hier den Vorschlag.</p>') +
          '</section>' +
          '<div class="section-title"><span>Ablauf (Vorschlag)</span><label class="mini-switch"><input type="checkbox" id="expl-toggle"' + (planView.expl ? ' checked' : '') + '>Erklärungen</label></div>' +
          '<div id="t-timeline" class="' + (planView.expl ? 'show-expl' : '') + '">' + timelineHtml(r.items, { time: ev.time, expl: true }) + '</div>';
      }
    }

    function openMenu() {
      const items = [menuItem('ev-share', 'share', 'Termin teilen', 'Als Text, z. B. für den WhatsApp-Chat')];
      if (coach) {
        items.push(menuItem('ev-edit', 'edit', 'Bearbeiten', 'Datum, Zeit, Ort, Verantwortliche/r'));
        items.push(ev.cancelled ? menuItem('ev-uncancel', 'refresh', 'Wieder ansetzen') : menuItem('ev-cancel', 'x', kindWord(ev) + ' absagen', 'Bleibt sichtbar, mit Hinweis „Abgesagt“'));
        items.push(menuItem('ev-delete', 'trash', 'Löschen', ev.seriesId ? 'Diesen Termin, die folgenden oder die ganze Serie' : '', true));
      }
      openSheet({ title: ev.title + ' · ' + fmtDateShort(ev.date), body: '<div class="menu-list">' + items.join('') + '</div>' });
    }
    function pickTraining() {
      const ts = myTrainings().filter((t) => t.items.length && t.id !== 'ev-' + ev.id).sort((a, b) => b.updatedAt - a.updatedAt);
      openSheet({
        title: 'Plan für ' + fmtDateShort(ev.date),
        tall: ts.length > 3,
        body: '<div class="menu-list">' +
          '<button class="menu-item" type="button" data-pick-new>' + icon('blocks') + '<span>Selbst zusammenstellen<small>Im Baustein-Modus – „Für Termin festlegen“ übernimmt ihn direkt</small></span></button></div>' +
          '<p class="sheet-sub">Aus „Meine Trainings“</p>' +
          (ts.length
            ? '<div class="menu-list">' + ts.map((t) => '<button class="menu-item" type="button" data-pick-t="' + t.id + '">' + icon('clipboard') + '<span>' + esc(t.title) +
              '<small>' + esc([t.date ? fmtDateShort(t.date) : '', fmtMin(planTotal(t.items)), plural(countDrills(t.items), 'Drill', 'Drills')].filter(Boolean).join(' · ')) + '</small></span></button>').join('') + '</div>'
            : '<p class="small muted">Noch keine gespeicherten Trainings. Würfle eins im Zufalls-Training oder stelle es selbst zusammen.</p>'),
        onMount(el) {
          el.addEventListener('click', (e) => {
            if (e.target.closest('[data-pick-new]')) { closeSheet(() => openEventBuilder(ev, { items: [] })); return; }
            const b = e.target.closest('[data-pick-t]');
            if (!b) return;
            const t = getTraining(b.getAttribute('data-pick-t'));
            if (!t) return;
            closeSheet(() => {
              setEventPlan(ev, planFromTraining(t, ev));
              toast('Plan festgelegt – alle im Team sehen ihn jetzt.');
            });
          });
        }
      });
    }

    return Object.assign(base, {
      title: ev.title,
      subtitle: fmtDateShort(ev.date) + (ev.time ? ' · ' + ev.time : ''),
      docTitle: ev.title + ' ' + fmtDateShort(ev.date),
      actions: [{ action: 'ev-menu', icon: 'more', label: 'Weitere Aktionen' }],
      html,
      mount(root) {
        const cb = $('#expl-toggle', root);
        if (cb) cb.addEventListener('change', () => { planView.expl = cb.checked; $('#t-timeline', root).classList.toggle('show-expl', cb.checked); });
      },
      on: {
        'ev-menu': openMenu,
        'ev-share': () => shareText(ev.title, eventText(ev)),
        'ev-coaches': () => {
          const next = seriesFrom(ev);
          openSheet({
            title: 'Coaches · ' + fmtDateShort(ev.date),
            body: '<p class="small muted">Wer coacht ' + (isGame(ev) ? 'dieses Spiel' : 'dieses Training') + '? Mehrere möglich – auch Spieler/innen.' + (isGame(ev) ? '' : ' Coaches, die zusagen, zählen beim Vorschlag auch als ' + W('Spieler', 'Spielerinnen') + '.') + '</p>' +
              coachChips(ev.coaches.map((c) => c.id)) +
              (next.length > 1 ? '<label class="mini-switch co-next"><input type="checkbox" id="co-next">Auch für alle folgenden Termine der Serie (' + next.length + ')</label>' : ''),
            foot: '<button class="btn" type="button" data-sheet-close>Abbrechen</button><button class="btn btn-primary" type="button" data-co-ok>' + icon('check') + 'Speichern</button>',
            onMount(el) {
              el.querySelector('[data-co-ok]').addEventListener('click', () => {
                const coaches = coachList($$('input[name="coach"]', el).filter((x) => x.checked).map((x) => x.value));
                const all = el.querySelector('#co-next');
                const list = all && all.checked ? next : [ev];
                cloud.driver.db.batch(list.map((x) => ({ op: 'update', path: teamPath('events/' + x.id), data: { coaches, updatedAt: Date.now() } }))).catch(writeError);
                closeSheet(() => toast(list.length > 1 ? 'Coaches für ' + plural(list.length, 'Termin', 'Termine') + ' gespeichert' : 'Coaches gespeichert'));
              });
            }
          });
        },
        'ev-edit': () => go('#/termin/' + ev.id + '/bearbeiten'),
        'game-pick': () => pickGamePlanFor(ev),
        'game-edit': () => go('#/gameday/' + ev.game.id + '/bearbeiten?ev=' + ev.id),
        'game-share': () => shareText(ev.game.title, gameText(ev.game)),
        'game-copy': () => {
          const g = normalizeGamePlan(Object.assign({}, ev.game, { id: getGamePlan(ev.game.id) ? 'g' + uid() : ev.game.id, division: state.division, createdAt: Date.now(), updatedAt: Date.now() }));
          state.gamePlans.push(g);
          save();
          toast('In „Mein Profil“ gespeichert', { action: 'Öffnen', onAction: () => { lastTab = 'my-gameday'; go('#/gameday/' + g.id); } });
        },
        'game-clear': async () => {
          const ok = await confirmDialog({ title: 'Game-Day-Plan entfernen?', text: 'Der Plan „' + ev.game.title + '“ wird aus diesem Spiel entfernt. In „Meine Game-Day-Pläne“ bleibt er erhalten.', ok: 'Entfernen', danger: true });
          if (ok) setEventGame(ev, null);
        },
        'game-plays': () => pickPlaysSheet(ev.plays.map((x) => x.id), (plays) => {
          cloud.driver.db.update(teamPath('events/' + ev.id), { plays, updatedAt: Date.now() }).catch(writeError);
          toast(plays.length ? plural(plays.length, 'Spielzug', 'Spielzüge') + ' fürs Spiel gespeichert' : 'Spielzüge entfernt');
        }),
        'ev-cancel': async () => {
          const ok = await confirmDialog({ title: kindWord(ev) + ' absagen?', text: 'Der Termin bleibt sichtbar und ist als „Abgesagt“ markiert. Tipp: Danach über „Termin teilen“ im Team-Chat Bescheid geben.', ok: 'Absagen', danger: true });
          if (ok) cloud.driver.db.update(teamPath('events/' + ev.id), { cancelled: true, updatedAt: Date.now() }).catch(writeError);
        },
        'ev-uncancel': () => cloud.driver.db.update(teamPath('events/' + ev.id), { cancelled: false, updatedAt: Date.now() }).catch(writeError),
        'ev-delete': async () => {
          const next = seriesFrom(ev);
          const delMany = async (list, whole) => {
            if (!list.length) return;
            const range = 'vom ' + fmtDateShort(list[0].date) + ' bis ' + fmtDateShort(list[list.length - 1].date);
            const ok = await confirmDialog({
              title: whole ? 'Ganze Serie löschen?' : list.length > 1 ? plural(list.length, 'Termin', 'Termine') + ' löschen?' : 'Termin löschen?',
              text: whole
                ? 'Gelöscht wird die ganze Serie' + (ev.seriesInfo ? ' „' + ev.seriesInfo + '“' : '') + ': ' + plural(list.length, 'Termin', 'Termine') + ' ' + range + ', auch vergangene, mit allen An- und Abmeldungen.'
                : list.length > 1
                  ? 'Gelöscht werden alle Termine dieser Serie ' + range + ', mit allen An- und Abmeldungen.'
                  : '„' + ev.title + '“ am ' + fmtDateShort(ev.date) + ' wird mit allen An- und Abmeldungen gelöscht.',
              ok: 'Löschen',
              danger: true
            });
            if (!ok) return;
            cloud.driver.db.batch(list.map((e) => ({ op: 'delete', path: teamPath('events/' + e.id) }))).catch(writeError);
            toast(list.length > 1 ? plural(list.length, 'Termin', 'Termine') + ' gelöscht' : 'Termin gelöscht');
            afterSaveNavigate('#/team');
          };
          if (!ev.seriesId) { delMany([ev]); return; }
          openSheet({
            title: 'Termin aus einer Serie löschen',
            body: (ev.seriesInfo ? '<p class="ev-series">' + icon('refresh') + esc(ev.seriesInfo) + '</p>' : '') + '<div class="menu-list">' +
              menuItem('evd-one', 'trash', 'Nur diesen Termin', fmtDateShort(ev.date)) +
              (next.length > 1 ? menuItem('evd-next', 'layers', 'Diesen und alle folgenden', plural(next.length, 'Termin', 'Termine') + ' bis ' + fmtDateShort(next[next.length - 1].date)) : '') +
              menuItem('evd-all', 'refresh', 'Ganze Serie löschen', 'Alle Termine dieser Serie, auch vergangene', true) + '</div>',
            onMount(el) {
              el.addEventListener('click', (e) => {
                const b = e.target.closest('[data-action]');
                if (!b) return;
                const a = b.getAttribute('data-action');
                if (['evd-one', 'evd-next', 'evd-all'].indexOf(a) < 0) return;
                e.stopPropagation();
                if (a !== 'evd-all') { closeSheet(() => delMany(a === 'evd-one' ? [ev] : next)); return; }
                closeSheet(async () => {
                  let list;
                  try { list = await fetchSeries(ev.seriesId); } catch (err) { writeError(err); return; }
                  if (!list.some((x) => x.id === ev.id)) list.push(ev);
                  delMany(list, true);
                });
              });
            }
          });
        },
        'rsvp-comment': () => openRsvpComment(ev.id),
        'rsvp-clear': () => setRsvp(ev.id, '', null, cloud.user.uid),
        'rsvp-other': (el) => {
          const u = el.getAttribute('data-uid');
          const m = memberById(u);
          const cur = ev.rsvp[u];
          openSheet({
            title: (m ? m.name : 'Mitglied') + ' · ' + fmtDateShort(ev.date),
            body: '<div class="menu-list">' +
              '<button class="menu-item" type="button" data-set-s="yes">' + icon('check') + '<span>Dabei' + (cur && cur.s === 'yes' ? '<small>Aktuelle Antwort</small>' : '') + '</span></button>' +
              '<button class="menu-item" type="button" data-set-s="maybe">' + icon('maybe') + '<span>Vielleicht' + (cur && cur.s === 'maybe' ? '<small>Aktuelle Antwort</small>' : '') + '</span></button>' +
              '<button class="menu-item" type="button" data-set-s="no">' + icon('x') + '<span>Nicht dabei' + (cur && cur.s === 'no' ? '<small>Aktuelle Antwort</small>' : '') + '</span></button>' +
              '<button class="menu-item" type="button" data-set-s="">' + icon('clock') + '<span>Offen (keine Antwort)' + (!cur ? '<small>Aktuell</small>' : '') + '</span></button></div>',
            onMount(sh) {
              sh.addEventListener('click', (e) => {
                const b = e.target.closest('[data-set-s]');
                if (!b) return;
                const s = b.getAttribute('data-set-s');
                closeSheet(() => setRsvp(ev.id, s, cur && cur.s === s ? cur.c : '', u));
              });
            }
          });
        },
        'sug-roll': () => { suggestRolls[ev.id] = (suggestRolls[ev.id] || 0) + 1; refresh(); },
        'sug-adopt': () => {
          if (!sug) return;
          setEventPlan(ev, makeEventPlan(ev.title, sug.result.focus, ev.duration, sug.result.items));
          toast('Plan festgelegt – alle im Team sehen ihn jetzt.');
        },
        'sug-builder': () => {
          if (sug) openEventBuilder(ev, { focus: sug.result.focus, source: 'zufall', items: sug.result.items });
        },
        'plan-edit': () => {
          const pl = ev.plan;
          if (pl) openEventBuilder(ev, { title: pl.title, focus: pl.focus, targetDuration: pl.targetDuration, notes: pl.notes, items: pl.items });
        },
        'plan-pick': pickTraining,
        'plan-clear': async () => {
          const ok = await confirmDialog({ title: 'Plan entfernen?', text: 'Danach zeigt die App wieder ihren Vorschlag passend zu den Anmeldungen.', ok: 'Entfernen', danger: true });
          if (ok) setEventPlan(ev, null);
        },
        'plan-copy': () => {
          const t = eventToTraining(ev);
          if (t) toast('In „Meine Trainings“ gespeichert', { action: 'Öffnen', onAction: () => go('#/trainings/' + t.id) });
        },
        'plan-live': () => {
          const t = eventToTraining(ev);
          if (t) startLive(t.id);
        }
      }
    });
  }

  function viewEventForm(id) {
    const base = { title: id ? 'Termin bearbeiten' : 'Termin ansetzen', back: id ? '#/termin/' + id : '#/team', tab: 'tm-events' };
    const g = teamGuard(base);
    if (g) return g;
    if (!isCoachRole()) return messageView('Nur für Coaches', 'Termine ansetzen und bearbeiten können Coaches und Admins.', '#/team');
    const ev = id ? getEvent(id) : null;
    if (id && !ev) return Object.assign(messageView('Termin nicht gefunden', 'Diesen Termin gibt es nicht (mehr).', '#/team'), { cloudRefresh: ['events'] });
    const lastOf = (k) => cloud.events.filter((e) => e.kind === k).sort((a, b) => a.createdAt - b.createdAt).pop();
    const lastTr = lastOf('training');
    const lastGame = lastOf('game');
    // Vorgaben je Art – übernommen, solange das Feld nicht selbst geändert wurde
    const defs = {
      training: {
        title: (lastTr && lastTr.title) || 'Training', time: (lastTr && lastTr.time) || state.settings.lastStartTime || '19:00',
        duration: (lastTr && lastTr.duration) || state.settings.defaultDuration || 90, place: (lastTr && lastTr.place) || ''
      },
      game: {
        title: 'Spiel', time: (lastGame && lastGame.time) || (lastTr && lastTr.time) || '14:00',
        duration: (lastGame && lastGame.duration) || 120, place: ''
      }
    };
    const d = ev || Object.assign({ kind: 'training', date: todayISO(), note: '', responsibleId: '', opponent: '', plays: [],
      coaches: (lastTr && lastTr.coaches) || [] }, defs.training);
    const game0 = isGame(d);
    const opt = (val, label, cur) => '<option value="' + esc(val) + '"' + (val === cur ? ' selected' : '') + '>' + esc(label) + '</option>';
    const trs = myTrainings().filter((t) => t.items.length).sort((a, b) => b.updatedAt - a.updatedAt);
    const gps = myGamePlans();
    const planCur = ev && ev.plan ? '__keep' : '';
    const following = ev ? seriesFrom(ev) : [];
    const startWd = (isoToDate(d.date) || new Date()).getDay();
    const places = knownPlaces();
    const html = '<form class="form' + (game0 ? ' is-game' : '') + '" id="ev-form" novalidate><div class="form-error" id="form-error" role="alert" tabindex="-1" hidden></div>' +
      '<section class="form-group">' +
      '<div class="field"><span>Art</span><div class="segmented ev-kind" id="ev-kind" role="group" aria-label="Art des Termins">' + Object.keys(KINDS).map((k) =>
        '<button type="button" data-kind="' + k + '" class="' + ((k === 'game') === game0 ? 'is-active' : '') + '" aria-pressed="' + ((k === 'game') === game0) + '">' + icon(KINDS[k].icon) + esc(KINDS[k].label) + '</button>').join('') +
      '</div><input type="hidden" name="kind" value="' + (game0 ? 'game' : 'training') + '"></div>' +
      '<label class="field k-game"><span>Gegner</span><input name="opponent" maxlength="80" autocomplete="off" placeholder="Name des gegnerischen Teams" value="' + esc(d.opponent || '') + '"></label>' +
      '<label class="field"><span>Titel</span><input name="title" maxlength="120" autocomplete="off" value="' + esc(d.title) + '"></label>' +
      '<label class="field"><span id="ev-date-label">Datum *</span><input name="date" type="date" value="' + esc(d.date) + '"></label>' +
      '<div class="grid-2"><label class="field"><span>Beginn</span><input name="time" type="time" value="' + esc(d.time) + '"></label>' +
      '<label class="field"><span>Dauer (Min.)</span><input name="duration" type="number" inputmode="numeric" min="15" max="300" value="' + d.duration + '"></label></div>' +
      '<label class="field"><span>Ort</span><input name="place" maxlength="120" autocomplete="off" list="ev-places" placeholder="Halle oder Adresse" value="' + esc(d.place) + '"></label>' +
      (places.length ? '<datalist id="ev-places">' + places.map((x) => '<option value="' + esc(x) + '"></option>').join('') + '</datalist>' : '') +
      '<p class="field-link" id="ev-map-link"' + (d.place ? '' : ' hidden') + '><a href="' + esc(d.place ? mapsUrl(d.place) : '#') + '" target="_blank" rel="noopener">' + icon('pin') + 'Ort auf Google Maps prüfen</a></p>' +
      '<label class="field"><span>Verantwortlich fürs <span class="k-training">Training</span><span class="k-game">Spiel</span></span><select name="responsible">' + opt('', 'Noch offen', d.responsibleId) +
      cloud.members.map((m) => opt(m.uid, m.name + (m.role !== 'player' ? ' (' + ROLES[m.role] + ')' : ''), d.responsibleId)).join('') + '</select>' +
      '<small class="k-training">Diese Person sieht den Trainingsvorschlag und legt den Plan fest.</small><small class="k-game">Diese Person organisiert das Spiel, z. B. Treffpunkt und Material.</small></label>' +
      '<fieldset class="field"><legend>Coaches</legend>' + coachChips(d.coaches.map((c) => c.id)) +
      '<small>Mehrere möglich – auch Spieler/innen.<span class="k-training"> Coaches, die zusagen, zählen beim Trainingsvorschlag auch als ' + W('Spieler', 'Spielerinnen') + '.</span></small></fieldset>' +
      '<label class="field k-game"><span>Game-Day-Plan</span><select name="gplan">' +
      (ev && ev.game ? opt('__keep', 'Aktuellen Plan behalten: ' + ev.game.title, '__keep') : '') +
      opt('', ev && ev.game ? 'Plan entfernen' : 'Kein Plan (nur Spielzüge)', ev && ev.game ? '__keep' : '') +
      opt('__new', 'Neu erstellen (Game-Day-Baukasten)', '') +
      (gps.length ? '<optgroup label="Meine Game-Day-Pläne">' + gps.map((g) => opt('g:' + g.id, g.title + (g.opponent ? ' · ' + g.opponent : ''), '')).join('') + '</optgroup>' : '') +
      (teamPlansOthers().length ? '<optgroup label="Im Team geteilt">' + teamPlansOthers()
        .map((g) => opt('g:' + g.id, g.title + ' · von ' + (firstName(g.authorName) || 'Team'), '')).join('') + '</optgroup>' : '') +
      '</select><small>Ein Game-Day-Plan bringt seine Spielzüge und Bausteine mit. Bauen kannst du ihn auch in „Mein Profil“ unter „Game Day“.</small></label>' +
      '<div class="field k-game" id="ev-plays-field"><span>Spielzüge aus dem Playbook</span><div id="ev-plays" class="ev-plays"></div>' +
      '<div><button class="btn btn-sm" type="button" id="ev-plays-btn">' + icon('layers') + 'Spielzüge wählen</button></div>' +
      '<small>Alle im Team sehen die gewählten Spielzüge im Termin und können sie Schritt für Schritt anschauen.</small></div>' +
      '<label class="field"><span>Info fürs Team</span><textarea name="note" rows="3" maxlength="1000" placeholder="z. B. Bitte ' + W('Helm und Handschuhe', 'Mundschutz und Schutzbrille') + ' mitnehmen">' + esc(d.note) + '</textarea></label>' +
      '<label class="field k-training"><span>Trainingsplan</span><select name="plan">' +
      (ev && ev.plan ? opt('__keep', 'Aktuellen Plan behalten: ' + (ev.plan.title || ev.title), planCur) : '') +
      opt('', ev && ev.plan ? 'Plan entfernen (Vorschlag der App)' : 'Vorschlag der App (automatisch)', planCur) +
      opt('__new', 'Selbst zusammenstellen (Baustein-Modus)', planCur) +
      (trs.length ? '<optgroup label="Aus „Meine Trainings“">' + trs.map((t) => opt('t:' + t.id, t.title + ' · ' + fmtMin(planTotal(t.items)), planCur)).join('') + '</optgroup>' : '') +
      '</select><small id="ev-plan-hint">' + (ev ? 'Die verantwortliche Person kann den Plan später noch ändern.' : 'Ohne festen Plan schlägt die App ein Training passend zu den Anmeldungen vor. Bei Wiederholung gilt ein gewählter Plan für den ersten Termin.') + '</small></label>' +
      (ev ? '' : '<label class="field"><span>Wiederholen</span><select name="repeat">' + opt('0', 'Nicht wiederholen', '0') +
        opt('1', 'Jede Woche', '') + opt('2', 'Alle 2 Wochen', '') + '</select></label>' +
        '<div id="ev-series" class="ev-series-box" hidden>' +
        '<fieldset class="field"><legend>An diesen Tagen</legend><div class="chips wrap wd-chips">' +
        WD_ORDER.map((w) => '<label class="check-chip"><input type="checkbox" name="wd" value="' + w + '"' + (w === startWd ? ' checked' : '') + '><span>' + WD[w] + '</span></label>').join('') +
        '</div></fieldset>' +
        '<label class="field"><span>Bis *</span><input name="until" type="date" value="' + esc(addDaysISO(d.date, 7 * 12)) + '"></label>' +
        '<div id="ev-series-prev" class="series-prev" aria-live="polite"></div></div>') +
      (ev && following.length > 1 ? '<label class="field"><span>Änderungen übernehmen für</span><select name="scope">' +
        opt('one', 'Nur diesen Termin', 'one') + opt('next', 'Diesen und alle folgenden (' + plural(following.length, 'Termin', 'Termine') + ')', '') +
        '</select><small>Datum und Trainingsplan ändern sich nur bei diesem Termin.</small></label>' : '') +
      '</section><div class="form-actions"><button class="btn" type="button" data-action="nav-back" data-fallback="' + esc(base.back) + '">Abbrechen</button>' +
      '<button class="btn btn-primary" type="submit">' + icon('check') + (ev ? 'Speichern' : 'Ansetzen') + '</button></div></form>';
    return Object.assign(base, {
      html,
      mount(root) {
        const form = $('#ev-form', root);
        // Art: Training oder Spiel – Vorgaben wechseln mit, solange das Feld nicht selbst geändert wurde
        const touched = new Set();
        const kindIn = form.elements.kind;
        const autoTitle = () => {
          if (touched.has('title')) return;
          const cur = form.elements.title.value.trim();
          if (ev && [defs.training.title, 'Training', 'Spiel', ''].indexOf(cur) < 0 && !/^Spiel gegen /.test(cur)) return;
          const opp = str(form.elements.opponent.value, 80);
          form.elements.title.value = kindIn.value === 'game' ? (opp ? 'Spiel gegen ' + opp : defs.game.title) : defs.training.title;
        };
        $('#ev-kind', form).addEventListener('click', (e) => {
          const b = e.target.closest('[data-kind]');
          if (!b || b.getAttribute('data-kind') === kindIn.value) return;
          const k = b.getAttribute('data-kind');
          kindIn.value = k;
          $$('#ev-kind [data-kind]', form).forEach((x) => { const on = x === b; x.classList.toggle('is-active', on); x.setAttribute('aria-pressed', String(on)); });
          form.classList.toggle('is-game', k === 'game');
          if (!ev) ['time', 'duration', 'place'].forEach((f) => { if (!touched.has(f)) form.elements[f].value = defs[k][f]; });
          autoTitle();
          mapLink();
        });
        form.addEventListener('input', (e) => {
          const n = e.target.name;
          if (['title', 'time', 'duration', 'place'].indexOf(n) >= 0) touched.add(n);
          if (n === 'opponent') autoTitle();
          if (n === 'place') mapLink();
        });
        // Ort: Link zu Google Maps
        function mapLink() {
          const v = form.elements.place.value.trim();
          const box = $('#ev-map-link', form);
          box.hidden = !v;
          if (v) box.querySelector('a').href = mapsUrl(v);
        }
        // Spielzüge fürs Spiel
        let selPlays = (d.plays || []).slice();
        function renderPlays() {
          const box = $('#ev-plays', form);
          box.innerHTML = selPlays.length
            ? '<ul class="ev-play-list">' + selPlays.map((x) => '<li class="' + SIDES[x.side].cls + '">' + icon(SIDES[x.side].icon) + '<span>' + esc(x.name) + '</span>' +
              '<button class="icon-btn" type="button" data-rm-play="' + esc(x.id) + '" aria-label="' + esc(x.name) + ' entfernen">' + icon('x') + '</button></li>').join('') + '</ul>'
            : '<p class="small muted">Noch keine Spielzüge gewählt.</p>';
          $('#ev-plays-btn', form).lastChild.textContent = selPlays.length ? 'Spielzüge ändern' : 'Spielzüge wählen';
        }
        $('#ev-plays', form).addEventListener('click', (e) => {
          const b = e.target.closest('[data-rm-play]');
          if (!b) return;
          selPlays = selPlays.filter((x) => x.id !== b.getAttribute('data-rm-play'));
          renderPlays();
        });
        $('#ev-plays-btn', form).addEventListener('click', () => pickPlaysSheet(selPlays.map((x) => x.id), (plays) => { selPlays = plays; renderPlays(); }));
        renderPlays();
        const gSelEl = form.elements.gplan;
        const gToggle = () => { $('#ev-plays-field', form).hidden = !!gSelEl.value && gSelEl.value !== ''; };
        gSelEl.addEventListener('change', gToggle);
        gToggle();
        // Serie: Vorschau aller Daten; einzelne Daten (z. B. Ferien) lassen sich abwählen
        const excluded = new Set();
        let wdTouched = false;
        let untilTouched = false;
        const seriesBox = $('#ev-series', form);
        const every = () => clampInt(form.elements.repeat ? form.elements.repeat.value : 0, 0, 2, 0);
        const wdsSel = () => $$('input[name="wd"]', form).filter((x) => x.checked).map((x) => +x.value);
        const planned = () => seriesDates(form.elements.date.value, form.elements.until.value, wdsSel(), every());
        function seriesPreview() {
          if (!seriesBox) return;
          const rep = every() > 0;
          seriesBox.hidden = !rep;
          $('#ev-date-label', form).textContent = rep ? 'Ab *' : 'Datum *';
          if (!rep) return;
          const all = planned();
          const prev = $('#ev-series-prev', form);
          if (!wdsSel().length) { prev.innerHTML = '<p class="small warn-text">Bitte mindestens einen Wochentag wählen.</p>'; return; }
          if (!all.length) { prev.innerHTML = '<p class="small warn-text">Im gewählten Zeitraum gibt es keinen Termin. Prüfe „Ab“ und „Bis“.</p>'; return; }
          if (all.length > SERIES_MAX) { prev.innerHTML = '<p class="small warn-text">Mehr als ' + SERIES_MAX + ' Termine – bitte den Zeitraum kürzen.</p>'; return; }
          prev.innerHTML = '<p class="small"><b id="ev-series-count"></b> · Tippe ein Datum an, um es auszulassen (z. B. Ferien).</p>' +
            '<div class="chips wrap date-chips">' + all.map((x) => {
              const dt = isoToDate(x);
              return '<label class="check-chip"><input type="checkbox" data-xd="' + x + '"' + (excluded.has(x) ? '' : ' checked') + '><span>' + WD[dt.getDay()] + ' ' + dt.getDate() + '.' + (dt.getMonth() + 1) + '.</span></label>';
            }).join('') + '</div>';
          seriesCount();
        }
        function seriesCount() {
          const el = $('#ev-series-count', form);
          if (!el) return;
          const n = planned().filter((x) => !excluded.has(x)).length;
          el.textContent = plural(n, 'Termin', 'Termine');
        }
        if (seriesBox) {
          form.addEventListener('change', (e) => {
            const t = e.target;
            if (t.hasAttribute('data-xd')) {
              if (t.checked) excluded.delete(t.getAttribute('data-xd')); else excluded.add(t.getAttribute('data-xd'));
              seriesCount();
              return;
            }
            if (t.name === 'wd') wdTouched = true;
            if (t.name === 'until') untilTouched = true;
            const dt = t.name === 'date' ? isoToDate(t.value) : null;
            if (dt && !wdTouched) $$('input[name="wd"]', form).forEach((x) => { x.checked = +x.value === dt.getDay(); });
            if (dt && !untilTouched) form.elements.until.value = addDaysISO(t.value, 7 * 12);
            if (['repeat', 'wd', 'date', 'until'].indexOf(t.name) >= 0) seriesPreview();
          });
          seriesPreview();
        }
        form.addEventListener('submit', async (e) => {
          e.preventDefault();
          const fd = new FormData(form);
          const date = String(fd.get('date') || '');
          const errEl = $('#form-error', form);
          const showErr = (msg) => { errEl.textContent = msg; errEl.hidden = false; errEl.focus(); };
          if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) { showErr('Bitte ein Datum wählen.'); return; }
          let dates = [date];
          let seriesId = '';
          let seriesInfo = '';
          if (!ev && every() > 0) {
            const all = planned();
            if (!wdsSel().length) { showErr('Bitte mindestens einen Wochentag wählen.'); return; }
            if (!/^\d{4}-\d{2}-\d{2}$/.test(String(fd.get('until') || ''))) { showErr('Bitte bei „Bis“ ein Datum wählen.'); return; }
            if (all.length > SERIES_MAX) { showErr('Mehr als ' + SERIES_MAX + ' Termine – bitte den Zeitraum kürzen.'); return; }
            dates = all.filter((x) => !excluded.has(x));
            if (!dates.length) { showErr('Im gewählten Zeitraum bleibt kein Termin übrig.'); return; }
            if (dates.length > 1) {
              seriesId = 's' + uid();
              seriesInfo = seriesText(wdsSel(), every(), dates[dates.length - 1]);
            }
          }
          const respId = String(fd.get('responsible') || '');
          const kind = fd.get('kind') === 'game' ? 'game' : 'training';
          const game = kind === 'game';
          const data = {
            kind,
            title: str(fd.get('title'), 120) || KINDS[kind].label,
            opponent: game ? str(fd.get('opponent'), 80) : '',
            plays: game ? selPlays : [],
            date,
            time: /^\d{1,2}:\d{2}$/.test(fd.get('time') || '') ? fd.get('time') : '',
            duration: clampInt(fd.get('duration'), 15, 300, 90),
            place: str(fd.get('place'), 120),
            note: str(fd.get('note'), 1000),
            responsibleId: memberById(respId) ? respId : '',
            responsibleName: memberById(respId) ? memberById(respId).name : '',
            coaches: coachList(fd.getAll('coach').map(String)),
            updatedAt: Date.now()
          };
          // Trainingsplan: null = nicht ändern, '' = kein fester Plan, sonst JSON
          const planSel = game ? (ev ? '__keep' : '') : String(fd.get('plan') || '');
          // Spiel: Game-Day-Plan (null = nicht ändern)
          const gSel = game ? String(fd.get('gplan') || '') : (ev && ev.game ? '' : '__keep');
          const gNew = game && gSel === '__new';
          let gPlan = null;
          if (gSel.indexOf('g:') === 0) gPlan = getGamePlan(gSel.slice(2));
          if (gPlan) Object.assign(data, { gameJson: JSON.stringify(normalizeGamePlan(gPlan)), gameBy: myName(), plays: playsOfPlan(gPlan) });
          else if (gSel === '' && ev && ev.game) Object.assign(data, { gameJson: '', gameBy: '' });
          else if (gSel === '__keep' && ev && ev.game) data.plays = ev.plays;
          const buildNew = planSel === '__new';
          let planJson = buildNew || planSel === '__keep' ? null : '';
          if (planSel.indexOf('t:') === 0) {
            const t = getTraining(planSel.slice(2));
            planJson = t ? JSON.stringify(planFromTraining(t, data)) : '';
          }
          const db = cloud.driver.db;
          if (ev) {
            const common = Object.assign({}, data);
            delete common.date;
            if (planJson !== null && (planJson || ev.plan)) Object.assign(data, { planJson, planBy: planJson ? myName() : '' });
            const others = fd.get('scope') === 'next' ? following.filter((x) => x.id !== ev.id) : [];
            if (others.length) {
              db.batch([{ op: 'update', path: teamPath('events/' + ev.id), data }]
                .concat(others.map((x) => ({ op: 'update', path: teamPath('events/' + x.id), data: common })))).catch(writeError);
              toast(plural(others.length + 1, 'Termin', 'Termine') + ' gespeichert');
            } else {
              db.update(teamPath('events/' + ev.id), data).catch(writeError);
              toast('Termin gespeichert');
            }
            if (buildNew) {
              go('#/termin/' + ev.id, true);
              openEventBuilder(Object.assign({}, ev, data), { items: [] });
            } else if (gNew) go('#/gameday/neu?ev=' + ev.id, true);
            else afterSaveNavigate('#/termin/' + ev.id);
            return;
          }
          const n = dates.length;
          const now = Date.now();
          const ops = [];
          let firstId = '';
          dates.forEach((day, i) => {
            const eid = 'e' + uid();
            if (!firstId) firstId = eid;
            const withPlan = i === 0 && planJson;
            ops.push({ op: 'set', path: teamPath('events/' + eid), data: Object.assign({}, data, {
              date: day, cancelled: false, planJson: withPlan ? planJson : '', planBy: withPlan ? myName() : '',
              rsvp: {}, createdBy: cloud.user.uid, createdAt: now + i
            }, seriesId ? { seriesId, seriesInfo } : {}) });
          });
          db.batch(ops).catch(writeError);
          toast(n > 1 ? n + ' Termine angesetzt' + (planJson ? ' – Plan beim ersten' : '') : KINDS[kind].label + ' angesetzt');
          if (gNew) { go('#/gameday/neu?ev=' + firstId, true); return; }
          go(n > 1 && !buildNew ? '#/team' : '#/termin/' + firstId, true);
          if (buildNew) openEventBuilder(Object.assign({ id: firstId }, data, { date: dates[0] }), { items: [] });
        });
      }
    });
  }

  function viewMembers() {
    const base = { title: 'Mitglieder', docTitle: 'Mitglieder', tab: 'tm-members', actions: [SETTINGS_ACTION], cloudRefresh: true };
    const g = teamGuard(base);
    if (g) return g;
    const ms = cloud.members;
    const admin = isAdminRole();
    const order = { admin: 0, coach: 1, player: 2 };
    const sorted = ms.slice().sort((a, b) => order[a.role] - order[b.role] || byName(a, b));
    const html = '<section class="card team-card"><div class="team-card-head">' + logo() + '<div><h2>' + esc(cloud.team.name) + '</h2>' +
      '<p class="small muted">' + plural(ms.length, 'Mitglied', 'Mitglieder') + (ms.length ? ' · ' + esc(tallyText(ms)) : '') + '</p></div></div>' +
      '<div class="btn-row"><button class="btn btn-primary" type="button" data-action="team-invite">' + icon('share') + 'Mitglieder einladen</button>' +
      (admin ? '<button class="btn" type="button" data-action="team-rename">' + icon('edit') + 'Umbenennen</button>' : '') + '</div></section>' +
      '<section class="card"><ul class="att-list member-list">' + sorted.map((m) => {
        const inner = avatar(m.name) + '<span class="att-name">' + esc(m.name) + (m.uid === cloud.user.uid ? ' <small class="you">(du)</small>' : '') + '</span>' +
          '<span class="badges">' + (m.role !== 'player' ? '<span class="badge badge-custom">' + esc(ROLES[m.role]) + '</span>' : '') + ppBadges(m.positions) + '</span>';
        return '<li class="att-row">' + (admin ? '<button type="button" class="att-btn" data-action="member-menu" data-uid="' + esc(m.uid) + '" aria-label="' + esc(m.name) + ' verwalten">' + inner + '</button>' : '<div class="att-static">' + inner + '</div>') + '</li>';
      }).join('') + '</ul></section>' +
      '<p class="hint">' + icon('info') + (admin ? 'Als Admin tippst du auf eine Person, um sie zum Coach zu machen oder zu entfernen.' : 'Rollen vergeben die Admins des Teams.') + '</p>';
    return Object.assign(base, {
      html,
      on: Object.assign(teamActions(), {
        'team-rename': () => openSheet({
          title: 'Team umbenennen',
          body: '<label class="field"><span>Name</span><input id="tn" maxlength="60" value="' + esc(cloud.team.name) + '"></label>',
          foot: '<button class="btn" type="button" data-sheet-close>Abbrechen</button><button class="btn btn-primary" type="button" data-tn-ok>Speichern</button>',
          onMount(el) {
            el.querySelector('[data-tn-ok]').addEventListener('click', () => {
              const name = str(el.querySelector('#tn').value, 60);
              if (!name) return;
              cloud.driver.db.update(teamPath(), { name }).catch(writeError);
              closeSheet(() => toast('Gespeichert'));
            });
          }
        }),
        'member-menu': (el) => {
          const m = memberById(el.getAttribute('data-uid'));
          if (!m) return;
          const admins = ms.filter((x) => x.role === 'admin').length;
          const lastAdmin = m.role === 'admin' && admins === 1;
          openSheet({
            title: m.name,
            body: '<p class="small muted">Rolle im Team</p><div class="menu-list">' + ['player', 'coach', 'admin'].map((r) => '<button class="menu-item" type="button" data-role="' + r + '"' + (lastAdmin && r !== 'admin' ? ' disabled' : '') + '>' +
              icon(m.role === r ? 'check' : r === 'player' ? 'user' : r === 'coach' ? 'clipboard' : 'shield') + '<span>' + esc(ROLES[r]) +
              '<small>' + (r === 'player' ? 'An-/Abmelden, Inhalte teilen' : r === 'coach' ? 'Zusätzlich Termine ansetzen und Team-Inhalte verwalten' : 'Zusätzlich Rollen vergeben und Mitglieder entfernen') + '</small></span></button>').join('') +
              (m.uid !== cloud.user.uid ? '<button class="menu-item is-danger" type="button" data-remove>' + icon('trash') + '<span>Aus dem Team entfernen</span></button>' : '') + '</div>' +
              (lastAdmin ? '<p class="small muted">Das Team braucht mindestens einen Admin.</p>' : ''),
            onMount(sh) {
              sh.addEventListener('click', async (e) => {
                const rb = e.target.closest('[data-role]');
                if (rb && !rb.disabled) {
                  const r = rb.getAttribute('data-role');
                  closeSheet(() => {
                    if (r === m.role) return;
                    cloud.driver.db.update(teamPath('members/' + m.uid), { role: r }).catch(writeError);
                    toast(m.name + ' ist jetzt ' + ROLES[r]);
                  });
                  return;
                }
                if (e.target.closest('[data-remove]')) {
                  closeSheet(async () => {
                    const ok = await confirmDialog({ title: 'Aus dem Team entfernen?', text: m.name + ' sieht danach keine Termine und Team-Inhalte mehr. Mit einem Einladungscode kann die Person wieder beitreten.', ok: 'Entfernen', danger: true });
                    if (ok) cloud.driver.db.del(teamPath('members/' + m.uid)).catch(writeError);
                  });
                }
              });
            }
          });
        }
      })
    });
  }

  /* ---------- Mein Profil: eigener Baukasten, nur für die Person sichtbar ---------- */
  const myDrillList = () => state.customDrills.map((d) => drillMap.get(d.id)).filter(Boolean).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  const myPlayList = () => state.customPlays.map((p) => playMap.get(p.id)).filter(Boolean).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  const ownLookup = (kind, id) => (kind === 'drills' ? getDrill(id) : kind === 'plays' ? getPlay(id) : getGamePlan(id));
  function shareOwn(kind, id) {
    if (!inTeam()) { toast('Zum Teilen musst du in einem Team sein – siehe Rubrik Team.'); return; }
    const x = ownLookup(kind, id);
    if (x && !inDiv(x)) { toast('Gehört zu ' + DIVISIONS[divOf(x)].label + ' – wechsle zum Teilen zuerst den Bereich.'); return; }
    if (kind === 'gameplans' && teamData.gpDenied) { toast(GP_RULES_MSG); return; }
    shareToTeam(kind, id);
  }
  /** Eintrag aus dem anderen Bereich (z. B. über „Zurück“ oder einen Link geöffnet): Hinweis mit Knopf zum Wechseln */
  function areaStrip(x) {
    if (inDiv(x)) return '';
    const k = divOf(x);
    return '<div class="share-strip no-print">' + icon('users') + '<div><b>Gehört zu ' + DIVISIONS[k].label + '</b><small>Wechsle den Bereich, um damit zu arbeiten.</small></div>' +
      '<button class="btn btn-sm" type="button" data-action="div-set" data-div="' + k + '">Wechseln</button></div>';
  }
  /** Eigener Eintrag in der Detailansicht: privat oder im Team – mit Knopf zum Teilen */
  function shareStrip(kind, x) {
    if (!x) return '';
    if (!inDiv(x)) return areaStrip(x);
    if (!x.custom) return '';
    if (!inTeam()) {
      return '<div class="share-strip">' + icon('eyeOff') + '<div><b>Nur für dich sichtbar</b><small>Liegt in „Mein Profil“. Teilen kannst du, sobald du in einem Team bist.</small></div></div>';
    }
    const btn = (action, cls, label) => '<button class="btn btn-sm' + cls + '" type="button" data-action="' + action + '" data-kind="' + kind + '" data-id="' + esc(x.id) + '">' + label + '</button>';
    return x.shared
      ? '<div class="share-strip is-shared">' + icon('users') + '<div><b>Im Team geteilt</b><small>Alle in „' + esc(cloud.team.name) + '“ sehen ihn im Team-Bereich. Deine Änderungen übernimmt das Team automatisch.</small></div>' +
        btn('own-unshare', '', 'Nicht mehr teilen') + '</div>'
      : '<div class="share-strip">' + icon('eyeOff') + '<div><b>Nur für dich sichtbar</b><small>Liegt in „Mein Profil“. Geteilt erscheint er im Team-Bereich.</small></div>' +
        btn('own-share', ' btn-primary', icon('users') + 'Mit Team teilen') + '</div>';
  }
  /** Listeneintrag in „Mein Profil“: Karte plus Zeile mit Status und Teilen-Knopf */
  function mineItem(kind, x, card) {
    let foot;
    if (x.modified) foot = '<span class="share-state">' + icon('eyeOff') + 'Angepasster Standard-Drill · nur für dich</span>';
    else if (!inTeam()) foot = '<span class="share-state">' + icon('eyeOff') + 'Privat</span>';
    else if (x.shared) {
      foot = '<span class="share-state is-shared">' + icon('users') + 'Im Team geteilt</span>' +
        '<button class="link-btn" type="button" data-action="own-unshare" data-kind="' + kind + '" data-id="' + esc(x.id) + '">Nicht mehr teilen</button>';
    } else {
      foot = '<span class="share-state">' + icon('eyeOff') + 'Privat</span>' +
        '<button class="btn btn-sm" type="button" data-action="own-share" data-kind="' + kind + '" data-id="' + esc(x.id) + '">' + icon('users') + 'Mit Team teilen</button>';
    }
    return '<div class="mine-item">' + card + '<div class="mine-foot">' + foot + '</div></div>';
  }
  function mineHead(title, text) {
    return '<div class="team-strip mine-strip">' + (cloud.profile ? avatar(cloud.profile.name) : '<span class="mine-ic">' + icon('user') + '</span>') +
      '<div><b>' + esc(title) + '</b><small>' + icon('eyeOff') + esc(text) + '</small></div></div>';
  }

  function viewMine() {
    const drills = myDrillList();
    const plays = myPlayList();
    const plans = myGamePlans();
    const favN = favDrills().length + favPlayList().length;
    const row = (href, ic, label, sub, n) => '<a class="menu-item" href="' + href + '">' + icon(ic) + '<span>' + esc(label) + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span>' +
      (n != null ? '<span class="count">' + n + '</span>' : '') + icon('back', 'chev-r') + '</a>';
    const sharedOf = (l) => { const n = l.filter((x) => x.shared).length; return n ? n + ' davon im Team geteilt' : 'Privat'; };
    let html = '<section class="card mine-hero">' + (cloud.profile ? avatar(cloud.profile.name, 'avatar-lg') : '<span class="mine-ic">' + icon('user') + '</span>') +
      '<div><h1>Mein Profil</h1><p class="small muted">' + icon('eyeOff') + '<span>Nur für dich sichtbar. Was du mit dem Team teilst, erscheint im Team-Bereich.</span></p>' + divChip() + '</div></section>' +
      '<div class="section-title"><span>Baukasten</span></div><div class="mode-grid">' +
      modeCard('#/drills/neu', 'mode-db', 'drills', 'Drill bauen', 'Ablauf, Coaching-Punkte, Material und Video') +
      modeCard('#/spielzug/neu', 'mode-rnd', 'board', 'Spielzug zeichnen', 'Auf dem Whiteboard, Schritt für Schritt') +
      modeCard('#/gameday/neu', 'mode-blk', 'goal', 'Game-Day-Plan', 'Spielzüge und Bausteine fürs Spiel') +
      modeCard('#/baustein', 'mode-trn', 'blocks', 'Training planen', 'Drills zu einem Training zusammenstellen') + '</div>' +
      '<div class="section-title"><span>Meine Inhalte</span><span class="small">' + icon('eyeOff') + ' privat</span></div>' +
      '<section class="card menu-card"><div class="menu-list">' +
      row('#/mein/drills', 'drills', 'Meine Drills', sharedOf(drills), drills.length) +
      row('#/mein/spielzuege', 'book', 'Meine Spielzüge', sharedOf(plays), plays.length) +
      row('#/gameday', 'goal', 'Meine Game-Day-Pläne', sharedOf(plans), plans.length) +
      row('#/trainings', 'clipboard', 'Meine Trainings', 'Gespeicherte Pläne & Live-Modus', myTrainings().length) +
      row('#/favoriten', 'star', 'Favoriten', 'Gemerkte Drills und Spielzüge', favN) +
      '</div></section>';
    const recent = drills.map((d) => ({ x: d, t: d.updatedAt || 0, href: '#/drills/' + d.id, name: d.name, ic: 'drills', what: 'Drill' }))
      .concat(plays.map((p) => ({ x: p, t: p.updatedAt || 0, href: '#/spielzug/' + p.id, name: p.name, ic: 'book', what: 'Spielzug' })))
      .concat(plans.map((g) => ({ x: g, t: g.updatedAt || 0, href: '#/gameday/' + g.id, name: g.title, ic: 'goal', what: 'Game-Day-Plan' })))
      .sort((a, b) => b.t - a.t).slice(0, 5);
    if (!recent.length) {
      html += '<div class="empty compact"><div class="empty-icon">' + icon('blocks') + '</div><h3>Noch leer</h3>' +
        '<p>Bau dir oben deinen ersten Drill, Spielzug oder Game-Day-Plan. Niemand sonst sieht ihn – bis du ihn mit dem Team teilst.</p></div>';
    } else {
      html += '<div class="section-title"><span>Zuletzt bearbeitet</span></div><section class="card menu-card"><div class="menu-list">' +
        recent.map((r) => '<a class="menu-item" href="' + r.href + '">' + icon(r.ic) + '<span>' + esc(r.name) + '<small>' + r.what + ' · ' +
          (r.x.modified ? 'angepasst' : r.x.shared ? 'im Team geteilt' : 'privat') + '</small></span>' + icon('back', 'chev-r') + '</a>').join('') + '</div></section>';
    }
    if (inTeam()) html += '<p class="hint">' + icon('users') + 'Geteilte Inhalte findest du im Team-Bereich unter Drills, Spielzüge und Game Day.</p>';
    return { title: 'Mein Profil', docTitle: 'Mein Profil', actions: [SETTINGS_ACTION], html, cloudRefresh: ['drills', 'plays', 'gameplans', 'trainings', 'fav', 'auth'] };
  }

  function viewMyDrills() {
    const list = myDrillList();
    const n = list.filter((d) => d.shared).length;
    let html = mineHead('Meine Drills', n ? 'Nur für dich · ' + n + ' im Team geteilt' : 'Nur für dich sichtbar');
    html += list.length
      ? '<div class="drill-list">' + list.map((d) => mineItem('drills', d, drillCard(d))).join('') + '</div>'
      : '<div class="empty"><div class="empty-icon">' + icon('drills') + '</div><h3>Noch keine eigenen Drills</h3>' +
        '<p>Bau deinen ersten Drill – mit Ablauf, Coaching-Punkten, Material und Video. Erst wenn du ihn teilst, sieht ihn das Team.</p>' +
        '<div class="btn-row"><a class="btn btn-primary" href="#/drills/neu">' + icon('plus') + 'Drill bauen</a></div></div>';
    html += '<a class="fab" href="#/drills/neu" aria-label="Drill bauen" title="Drill bauen">' + icon('plus') + '</a>';
    return { title: 'Meine Drills', docTitle: 'Meine Drills', actions: [SETTINGS_ACTION], html, cloudRefresh: ['drills', 'auth'] };
  }

  function viewMyPlays() {
    const list = myPlayList();
    const n = list.filter((p) => p.shared).length;
    let html = mineHead('Meine Spielzüge', n ? 'Nur für dich · ' + n + ' im Team geteilt' : 'Nur für dich sichtbar');
    html += list.length
      ? '<div class="play-list">' + list.map((p) => mineItem('plays', p, playCard(p))).join('') + '</div>'
      : '<div class="empty"><div class="empty-icon">' + icon('board') + '</div><h3>Noch keine eigenen Spielzüge</h3>' +
        '<p>Zeichne deinen ersten Spielzug auf dem Whiteboard – Schritt für Schritt mit Erklärung. Erst wenn du ihn teilst, sieht ihn das Team.</p>' +
        '<div class="btn-row"><a class="btn btn-primary" href="#/spielzug/neu">' + icon('plus') + 'Spielzug zeichnen</a></div></div>';
    html += '<a class="fab" href="#/spielzug/neu" aria-label="Spielzug zeichnen" title="Spielzug zeichnen">' + icon('plus') + '</a>';
    return { title: 'Meine Spielzüge', docTitle: 'Meine Spielzüge', actions: [SETTINGS_ACTION], html, cloudRefresh: ['plays', 'auth'] };
  }

  /* ---------- Team-Bereich: Datenbanken für Drills, Spielzüge und Game-Day-Pläne ---------- */
  /** Gemeinsame Ansicht einer Team-Datenbank mit Suche (filtert direkt in der Liste) */
  function teamDbView(o) {
    const base = { title: o.title, docTitle: o.title, tab: o.tab, actions: [SETTINGS_ACTION], cloudRefresh: true };
    const g = teamGuard(base);
    if (g) return g;
    const list = o.list();
    let html = '<div class="team-strip">' + logo() + '<div><b>' + esc(o.title) + '</b><small>Team-Datenbank von „' + esc(cloud.team.name) + '“ · für alle Mitglieder sichtbar</small></div></div>' +
      (o.top ? o.top() : '');
    if (!list.length) {
      html += '<div class="empty"><div class="empty-icon">' + icon(o.icon) + '</div><h3>' + esc(o.emptyTitle) + '</h3><p>' + esc(o.emptyText) + '</p>' +
        '<div class="btn-row"><a class="btn btn-primary" href="' + o.mineHref + '">' + icon('user') + esc(o.mineLabel) + '</a></div></div>';
    } else {
      if (list.length > 4) {
        html += '<label class="search">' + icon('search') + '<input type="search" id="tdb-q" placeholder="' + esc(o.searchPh) + '" autocomplete="off" enterkeyhint="search" aria-label="' + esc(o.searchPh) + '"></label>';
      }
      html += '<div class="section-title"><span>Geteilt</span><span id="tdb-n">' + list.length + '</span></div>' +
        '<div class="' + o.listCls + '">' + list.map((x) => '<div class="tdb-item" data-q="' + esc(norm(x.q)) + '">' + o.card(x.item) + '</div>').join('') + '</div>' +
        '<p class="small muted center" id="tdb-none" hidden>Nichts gefunden.</p>';
    }
    if (o.hint) html += '<p class="hint">' + icon('info') + esc(o.hint) + '</p>';
    return Object.assign(base, {
      html,
      on: teamActions(),
      mount(root) {
        const q = $('#tdb-q', root);
        if (!q) return;
        q.addEventListener('input', () => {
          const words = norm(q.value).trim().split(/\s+/).filter(Boolean);
          let n = 0;
          $$('.tdb-item', root).forEach((el) => {
            const hay = el.getAttribute('data-q') || '';
            const on = words.every((w) => hay.indexOf(w) >= 0);
            el.hidden = !on;
            if (on) n++;
          });
          $('#tdb-n', root).textContent = n;
          $('#tdb-none', root).hidden = n > 0;
        });
      }
    });
  }
  const bySharedDesc = (a, b) => (b.sharedAt || 0) - (a.sharedAt || 0);

  function viewTeamDrills() {
    return teamDbView({
      title: 'Team-Drills', tab: 'tm-drills', icon: 'drills', listCls: 'drill-list', searchPh: 'Team-Drills durchsuchen …',
      list: () => teamData.drills.slice().sort(bySharedDesc).map((t) => {
        const d = getDrill(t.id);
        return d && !d.isDefault ? { item: d, q: [d.name, d.summary, t.authorName].join(' ') } : null;
      }).filter(Boolean),
      card: drillCard,
      emptyTitle: 'Noch keine Team-Drills',
      emptyText: 'Hier sammelt das Team seine Drills. Bau einen Drill in „Mein Profil“ und tippe auf „Mit Team teilen“.',
      mineHref: '#/mein/drills', mineLabel: 'Zu meinen Drills',
      hint: 'Team-Drills stehen allen auch in der Drill-Datenbank, im Zufalls-Training und im Baustein-Modus zur Verfügung.'
    });
  }

  function viewTeamPlays() {
    return teamDbView({
      title: 'Team-Spielzüge', tab: 'tm-plays', icon: 'book', listCls: 'play-list', searchPh: 'Team-Spielzüge durchsuchen …',
      list: () => teamData.plays.slice().sort(bySharedDesc).map((t) => {
        const p = getPlay(t.id);
        return p && !p.isDefault ? { item: p, q: [p.name, p.summary, t.authorName].join(' ') } : null;
      }).filter(Boolean),
      card: playCard,
      emptyTitle: 'Noch keine Team-Spielzüge',
      emptyText: 'Zeichne einen Spielzug in „Mein Profil“ und tippe auf „Mit Team teilen“ – dann sehen ihn alle hier und im Playbook.',
      mineHref: '#/mein/spielzuege', mineLabel: 'Zu meinen Spielzügen',
      hint: 'Team-Spielzüge erscheinen auch im Playbook – mit dem Namen, wer sie geteilt hat.'
    });
  }

  function upcomingGamesHtml() {
    const today = todayISO();
    const games = cloud.events.filter((e) => isGame(e) && !e.cancelled && e.date >= today).slice(0, 3);
    if (!games.length) return '';
    return '<div class="section-title"><span>Nächste Spiele</span></div><section class="card menu-card"><div class="menu-list">' + games.map((e) =>
      '<a class="menu-item" href="#/termin/' + e.id + '">' + icon('goal') + '<span>' + esc(e.title) + '<small>' +
      esc(fmtDateShort(e.date) + (e.time ? ' · ' + e.time : '') + ' · ' + (e.game ? 'Plan: ' + e.game.title : 'noch kein Plan')) + '</small></span>' + icon('back', 'chev-r') + '</a>').join('') +
      '</div></section>';
  }

  function viewTeamGameDays() {
    return teamDbView({
      title: 'Team-Game-Day-Pläne', tab: 'tm-gameday', icon: 'goal', listCls: 'play-list', searchPh: 'Pläne durchsuchen …',
      list: () => teamData.gameplans.slice().sort(bySharedDesc).map((t) => {
        const g = getGamePlan(t.id);
        return g ? { item: g, q: [g.title, g.opponent, t.authorName].join(' ') } : null;
      }).filter(Boolean),
      card: (g) => gdCard(g, true),
      top: () => (teamData.gpDenied
        ? '<div class="notice warn">' + icon('warn') + '<div><b>Noch nicht freigeschaltet</b><br>Damit Game-Day-Pläne im Team geteilt werden können, muss die Admin-Person die neuen Datenbank-Regeln in Firebase veröffentlichen (Anleitung im README).</div></div>'
        : '') + upcomingGamesHtml(),
      emptyTitle: 'Noch keine Game-Day-Pläne im Team',
      emptyText: 'Bau einen Plan in „Mein Profil“ unter „Game Day“ und tippe auf „Mit Team teilen“.',
      mineHref: '#/gameday', mineLabel: 'Zu meinen Game-Day-Plänen',
      hint: 'Coaches tragen Pläne bei Spiel-Terminen ein – dann sehen alle den Ablauf direkt im Termin.'
    });
  }

  function viewFavorites() {
    const drills = favDrills().sort(byCatName);
    const plays = favPlayList().sort(byName);
    let html = '';
    if (!drills.length && !plays.length) {
      html = '<div class="empty"><div class="empty-icon">' + icon('star') + '</div><h3>Noch keine Favoriten</h3>' +
        '<p>Tippe bei einem Drill oder Spielzug auf den Stern, um ihn hier zu sammeln. Favoriten kommen auch im Zufalls-Training öfter vor.</p>' +
        '<div class="btn-row"><a class="btn" href="#/drills">' + icon('drills') + 'Drills</a><a class="btn" href="#/playbook">' + icon('book') + 'Playbook</a></div></div>';
    }
    if (drills.length) html += '<div class="section-title"><span>Drills</span><span>' + drills.length + '</span></div><div class="drill-list">' + drills.map(drillCard).join('') + '</div>';
    if (plays.length) html += '<div class="section-title"><span>Spielzüge</span><span>' + plays.length + '</span></div><div class="play-list">' + plays.map(playCard).join('') + '</div>';
    return {
      title: 'Favoriten',
      subtitle: cloud.user ? 'In deinem Profil gespeichert' : 'Auf diesem Gerät',
      back: '#/mein',
      tab: 'my-home',
      cloudRefresh: true,
      html,
      onFavChange() { refresh(); }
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
    startCloud();
    try {
      const t = sessionStorage.getItem('cl-toast');
      if (t) { sessionStorage.removeItem('cl-toast'); setTimeout(() => toast(t), 300); }
    } catch (e) { /* egal */ }
  }

  init();
})();
