/*
 * Chur Lacrosse Trainer – Zufalls-Generator
 * -----------------------------------------
 * Baut aus der Drill-Datenbank ein Training nach einer Vorlage:
 * Aufwärmen → Stocktechnik → Positionsblock → Spielform → (Kondition) → Abschluss.
 * Der Fokus (Ausgeglichen / Attack / Defense / Goalie) bestimmt, wie viel Zeit
 * in welchen Block fliesst und welche Drills bevorzugt werden.
 */
(function (root) {
  'use strict';

  const CL = (root.CL = root.CL || {});

  // share = Anteil an der Gesamtzeit. "flex" bekommt die Restzeit.
  // lanes = parallele Stationen (jede Position macht gleichzeitig ihren eigenen Drill).
  const FOCUS = {
    balanced: {
      label: 'Ausgeglichen',
      slots: [
        { key: 'warmup', label: 'Aufwärmen', cats: ['warmup'], share: 0.12, max: 1 },
        { key: 'stick', label: 'Stocktechnik', cats: ['stick'], share: 0.17, max: 2 },
        { key: 'stations', label: 'Positions-Stationen', cats: ['technik'], lanes: ['attack', 'defense', 'goalie'], share: 0.25 },
        { key: 'team', label: 'Spielform', cats: ['team'], alt: ['technik', 'stick'], share: 0.31, max: 2, flex: true },
        { key: 'kondition', label: 'Kondition', cats: ['kondition'], share: 0.07, max: 1, optional: 'conditioning' },
        { key: 'cooldown', label: 'Abschluss', cats: ['cooldown'], share: 0.08, max: 1 }
      ]
    },
    attack: {
      label: 'Attack',
      slots: [
        { key: 'warmup', label: 'Aufwärmen', cats: ['warmup'], share: 0.12, max: 1 },
        { key: 'stick', label: 'Stocktechnik', cats: ['stick'], share: 0.13, max: 1 },
        { key: 'focus', label: 'Attack-Technik', cats: ['technik'], pos: 'attack', share: 0.35, max: 3 },
        { key: 'team', label: 'Spielform', cats: ['team'], alt: ['technik', 'stick'], prefer: 'attack', share: 0.28, max: 2, flex: true },
        { key: 'kondition', label: 'Kondition', cats: ['kondition'], share: 0.05, max: 1, optional: 'conditioning' },
        { key: 'cooldown', label: 'Abschluss', cats: ['cooldown'], share: 0.07, max: 1 }
      ]
    },
    defense: {
      label: 'Defense',
      slots: [
        { key: 'warmup', label: 'Aufwärmen', cats: ['warmup'], share: 0.12, max: 1 },
        { key: 'stick', label: 'Stocktechnik', cats: ['stick'], share: 0.13, max: 1 },
        { key: 'focus', label: 'Defense-Technik', cats: ['technik'], pos: 'defense', share: 0.35, max: 3 },
        { key: 'team', label: 'Spielform', cats: ['team'], alt: ['technik', 'stick'], prefer: 'defense', share: 0.28, max: 2, flex: true },
        { key: 'kondition', label: 'Kondition', cats: ['kondition'], share: 0.05, max: 1, optional: 'conditioning' },
        { key: 'cooldown', label: 'Abschluss', cats: ['cooldown'], share: 0.07, max: 1 }
      ]
    },
    goalie: {
      label: 'Goalie',
      slots: [
        { key: 'warmup', label: 'Aufwärmen', cats: ['warmup'], share: 0.10, max: 1 },
        { key: 'stick', label: 'Stocktechnik', cats: ['stick'], share: 0.10, max: 1 },
        { key: 'stations', label: 'Stationen', cats: ['technik'], lanes: ['goalie', 'attack', 'defense'], share: 0.20 },
        { key: 'focus', label: 'Goalie-Training mit Schützen', cats: ['technik'], pos: 'goalie', share: 0.28, max: 3 },
        { key: 'team', label: 'Spielform', cats: ['team'], alt: ['technik', 'stick'], prefer: 'goalie', share: 0.25, max: 2, flex: true },
        { key: 'cooldown', label: 'Abschluss', cats: ['cooldown'], share: 0.07, max: 1 }
      ]
    }
  };

  /* ---------- Hilfsfunktionen ---------- */

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const toSet = (arr) => {
    const s = Object.create(null);
    (arr || []).forEach((x) => { s[x] = true; });
    return s;
  };
  const sum = (arr) => arr.reduce((a, b) => a + b, 0);
  const roundTo5 = (n) => Math.round(n / 5) * 5;

  let uidCounter = 0;
  function makeUid(rng) {
    uidCounter = (uidCounter + 1) % 1e6;
    return 'i' + Date.now().toString(36) + uidCounter.toString(36) + Math.floor(rng() * 1e6).toString(36);
  }

  function weightedPick(list, weightFn, rng) {
    const weights = list.map(weightFn);
    const total = sum(weights);
    if (total <= 0) return list[Math.floor(rng() * list.length)];
    let r = rng() * total;
    for (let i = 0; i < list.length; i++) {
      r -= weights[i];
      if (r <= 0) return list[i];
    }
    return list[list.length - 1];
  }

  /** Passt der Drill zur Gruppe (Spielerzahl, Goalie, Niveau)? */
  function fitsGroup(d, opts) {
    if (opts.players && d.minPlayers && d.minPlayers > opts.players) return false;
    if (opts.goalie === false && d.needsGoalie) return false;
    if (opts.level === 'einsteiger' && d.level === 'fortgeschritten') return false;
    if (opts.level === 'fortgeschritten' && d.level === 'einsteiger') return false;
    return true;
  }

  /** Verteilt ein Zeitbudget auf mehrere Drills (proportional zur empfohlenen Dauer). */
  function distribute(weights, budget) {
    const n = weights.length;
    if (n === 0) return [];
    if (n === 1) return [budget];
    const step = budget % 5 === 0 && budget / n >= 10 ? 5 : 1;
    const wsum = sum(weights) || n;
    const durs = weights.map((w) => Math.max(step, Math.round(((w / wsum) * budget) / step) * step));
    let diff = budget - sum(durs);
    let guard = 0;
    while (diff !== 0 && guard++ < 200) {
      if (diff > 0) {
        const i = durs.indexOf(Math.max.apply(null, durs));
        const add = Math.min(diff, step);
        durs[i] += add;
        diff -= add;
      } else {
        let j = -1;
        durs.forEach((d, k) => { if (d > step && (j < 0 || d > durs[j])) j = k; });
        if (j < 0) break;
        const dec = Math.min(-diff, step);
        durs[j] -= dec;
        diff += dec;
      }
    }
    return durs;
  }

  /** Fasst parallele Blöcke (Stationen) zu Zeitgruppen zusammen. */
  function groupItems(items) {
    const groups = [];
    (items || []).forEach((it, i) => {
      if (i > 0 && it.parallel && groups.length) groups[groups.length - 1].items.push(it);
      else groups.push({ items: [it] });
    });
    groups.forEach((g) => {
      g.duration = Math.max.apply(null, g.items.map((it) => Number(it.duration) || 0));
    });
    return groups;
  }

  function computeTotal(items) {
    return groupItems(items).reduce((s, g) => s + g.duration, 0);
  }

  /* ---------- Generator ---------- */

  function normalizeOptions(o) {
    o = Object.assign({}, o || {});
    o.duration = Math.max(20, Math.min(240, Math.round(Number(o.duration) || 90)));
    o.players = Math.max(1, Math.min(60, Math.round(Number(o.players) || 14)));
    o.goalie = o.goalie !== false;
    o.level = ['alle', 'einsteiger', 'fortgeschritten'].indexOf(o.level) >= 0 ? o.level : 'alle';
    o.conditioning = o.conditioning !== false;
    o.breaks = o.breaks !== false;
    o.preferFavorites = o.preferFavorites !== false;
    return o;
  }

  /**
   * Erstellt ein zufälliges Training.
   * @param {Array} drills  alle Drills (Standard + eigene)
   * @param {Object} options { duration, focus, players, goalie, level, conditioning, breaks,
   *                           preferFavorites, favorites:[ids], hidden:[ids], seed }
   */
  function generate(drills, options) {
    const opts = normalizeOptions(options);
    const rng = typeof opts.seed === 'number' ? mulberry32(opts.seed) : Math.random;
    let focusKey = FOCUS[opts.focus] ? opts.focus : 'balanced';
    if (focusKey === 'goalie' && !opts.goalie) focusKey = 'balanced';
    const tpl = FOCUS[focusKey];
    const T = opts.duration;
    const hidden = toSet(opts.hidden);
    const ctx = {
      opts,
      rng,
      fav: toSet(opts.favorites),
      all: drills.filter((d) => !hidden[d.id]),
      used: Object.create(null),
      warnings: []
    };
    ctx.base = ctx.all.filter((d) => fitsGroup(d, opts));

    let slots = tpl.slots.filter((s) => !(s.optional && !opts[s.optional]));
    if (T < 50) slots = slots.filter((s) => s.key !== 'kondition');

    const breakMin = opts.breaks && T >= 75 ? 3 : 0;
    const budgets = slots.map((s) => (s.flex ? 0 : roundTo5(T * s.share)));
    const flexIdx = slots.findIndex((s) => s.flex);
    budgets[flexIdx] = T - sum(budgets) - breakMin;
    // Spielform braucht mindestens 10 Minuten – sonst bei den grössten Blöcken kürzen
    let guard = 0;
    while (budgets[flexIdx] < 10 && guard++ < 20) {
      let k = -1;
      budgets.forEach((b, i) => { if (i !== flexIdx && b > 5 && (k < 0 || b > budgets[k])) k = i; });
      if (k < 0) break;
      budgets[k] -= 5;
      budgets[flexIdx] += 5;
    }

    const weightFor = (slot) => (d) => {
      let w = 1;
      if (opts.preferFavorites && ctx.fav[d.id]) w *= 3;
      if (slot.prefer && d.positions.indexOf(slot.prefer) >= 0) w *= 3;
      if (opts.level !== 'alle' && d.level === opts.level) w *= 1.5;
      if (d.custom) w *= 1.25;
      return w;
    };

    const matches = (d, cats, pos) => cats.indexOf(d.category) >= 0 && (!pos || d.positions.indexOf(pos) >= 0);
    const unused = (d) => !ctx.used[d.id];
    const goalieOk = (d) => opts.goalie || !d.needsGoalie;
    const playersOk = (d) => !d.minPlayers || d.minPlayers <= opts.players;

    const poolFor = (slot, pos) => {
      // 1. passt in allen Punkten
      let p = ctx.base.filter((d) => unused(d) && matches(d, slot.cats, pos));
      if (p.length) return p;
      // 2. Niveau ignorieren
      p = ctx.all.filter((d) => unused(d) && goalieOk(d) && playersOk(d) && matches(d, slot.cats, pos));
      if (p.length) return p;
      // 3. verwandte Kategorie, passend zur Gruppe (z. B. Spielform → Technik bei wenigen Spielern)
      if (slot.alt) {
        p = ctx.base.filter((d) => unused(d) && matches(d, slot.alt, pos));
        if (p.length) return p;
      }
      // 4. letzte Möglichkeit: Spielerzahl ignorieren
      p = ctx.all.filter((d) => unused(d) && goalieOk(d) && matches(d, slot.cats, pos));
      if (p.length) ctx.groupSizeWarning = true;
      return p;
    };

    const item = (d, duration, parallel, slot, lane) => ({
      uid: makeUid(rng),
      type: 'drill',
      drillId: d.id,
      name: d.name,
      duration,
      parallel: !!parallel,
      note: '',
      slot: slot.key,
      lane: lane || null
    });

    // Jeder Slot erzeugt ein Segment. Die Spielform (flex) wird zuletzt gefüllt,
    // damit sie die Zeit von leeren Slots übernehmen kann.
    const segments = slots.map(() => []);
    let spare = 0;

    const fillStations = (slot, budget) => {
      const lanes = slot.lanes.filter((l) => l !== 'goalie' || opts.goalie);
      const rounds = budget >= 20 ? 2 : 1;
      const roundDur = distribute(new Array(rounds).fill(1), budget);
      const out = [];
      for (let r = 0; r < rounds; r++) {
        const group = [];
        lanes.forEach((lane) => {
          const pool = poolFor(slot, lane);
          if (!pool.length) return;
          const d = weightedPick(pool, weightFor(slot), rng);
          ctx.used[d.id] = true;
          group.push(item(d, roundDur[r], group.length > 0, slot, lane));
        });
        if (group.length) out.push.apply(out, group);
        else if (out.length) {
          // keine weiteren Drills: vorherige Runde verlängern
          out.filter((it) => it.duration === roundDur[r - 1]).forEach((it) => { it.duration += roundDur[r]; });
        } else return [];
      }
      return out;
    };

    const fillSlot = (slot, budget) => {
      if (budget <= 0) return [];
      if (slot.lanes) return fillStations(slot, budget);
      const max = Math.max(1, Math.min(slot.max || 1, Math.floor(budget / 6)));
      const picks = [];
      let acc = 0;
      while (picks.length < max && acc < budget * 0.8) {
        const pool = poolFor(slot, slot.pos);
        if (!pool.length) break;
        const d = weightedPick(pool, weightFor(slot), rng);
        ctx.used[d.id] = true;
        picks.push(d);
        acc += d.duration || 10;
      }
      const durs = distribute(picks.map((d) => d.duration || 10), budget);
      return picks.map((d, i) => item(d, durs[i], false, slot));
    };

    slots.forEach((slot, i) => {
      if (slot.flex) return;
      const seg = fillSlot(slot, budgets[i]);
      if (!seg.length && budgets[i] > 0) spare += budgets[i];
      segments[i] = seg;
    });
    segments[flexIdx] = fillSlot(slots[flexIdx], budgets[flexIdx] + spare);
    if (!segments[flexIdx].length && budgets[flexIdx] + spare > 0) {
      ctx.warnings.push('Keine passende Spielform gefunden – die Zeit wurde auf die anderen Blöcke verteilt.');
    }

    const items = [];
    segments.forEach((seg, i) => {
      if (i === flexIdx && breakMin) {
        items.push({ uid: makeUid(rng), type: 'block', title: 'Trinkpause', duration: breakMin, parallel: false, note: '' });
      }
      items.push.apply(items, seg);
    });

    // Exakt auf die Zieldauer bringen
    const groups = groupItems(items);
    const drillGroups = groups.filter((g) => g.items[0].type === 'drill');
    let diff = T - computeTotal(items);
    if (diff !== 0 && drillGroups.length) {
      const flexGroups = drillGroups.filter((g) => g.items.length === 1 && g.items[0].slot === slots[flexIdx].key);
      const singles = drillGroups.filter((g) => g.items.length === 1);
      const pool = flexGroups.length ? flexGroups : singles.length ? singles : drillGroups;
      const target = pool.reduce((a, b) => (b.duration > a.duration ? b : a));
      const newDur = Math.max(3, target.duration + diff);
      target.items.forEach((it) => { it.duration = newDur; });
    }

    if (ctx.groupSizeWarning) {
      ctx.warnings.push('Für ' + opts.players + ' Spieler gibt es nicht genug passende Drills – einzelne Drills brauchen mehr Spieler. Bitte kurz prüfen.');
    }
    if (!items.some((it) => it.type === 'drill')) {
      ctx.warnings.push('Mit diesen Einstellungen wurden keine passenden Drills gefunden.');
    }

    return {
      title: 'Zufallstraining · ' + tpl.label,
      focus: focusKey,
      targetDuration: T,
      items,
      warnings: ctx.warnings,
      options: {
        duration: T,
        focus: focusKey,
        players: opts.players,
        goalie: opts.goalie,
        level: opts.level,
        conditioning: opts.conditioning,
        breaks: opts.breaks
      }
    };
  }

  /**
   * Schlägt einen ähnlichen Drill vor (gleiche Kategorie, gleiche Position).
   * options: { exclude:[ids], lane, hidden:[ids], players, goalie, level, seed }
   */
  function suggestReplacement(drills, current, options) {
    const o = options || {};
    const rng = typeof o.seed === 'number' ? mulberry32(o.seed) : Math.random;
    const excl = toSet(o.exclude);
    const hidden = toSet(o.hidden);
    const primary = current.positions && current.positions[0] !== 'alle' ? current.positions[0] : null;
    const pos = o.lane || primary;
    const base = drills.filter((d) => !hidden[d.id] && !excl[d.id] && d.id !== current.id && d.category === current.category);
    const byPos = pos ? base.filter((d) => d.positions.indexOf(pos) >= 0) : base;
    const fitting = byPos.filter((d) => fitsGroup(d, o));
    const goalieOk = (list) => list.filter((d) => o.goalie !== false || !d.needsGoalie);
    const list = fitting.length ? fitting : goalieOk(byPos).length ? goalieOk(byPos) : goalieOk(base);
    if (!list.length) return null;
    return list[Math.floor(rng() * list.length)];
  }

  CL.generator = {
    FOCUS,
    generate,
    suggestReplacement,
    groupItems,
    computeTotal,
    distribute,
    fitsGroup,
    mulberry32
  };
})(typeof window !== 'undefined' ? window : globalThis);
