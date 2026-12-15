/*
 * Chur Lacrosse Trainer – Testmodus ohne Firebase
 * ------------------------------------------------
 * Wird nur verwendet, wenn in js/firebase-config.js `{ demo: true }` steht.
 * Bildet Login und Datenbank im Browser nach (localStorage) – inklusive einer
 * vereinfachten Kopie der Sicherheitsregeln aus firestore.rules. So lassen sich
 * Login, Team, Termine und An-/Abmeldungen ohne Internet ausprobieren.
 * Mehrere Browser-Tabs teilen sich dieselben Testdaten (zum Testen mehrerer Personen).
 */
const DB_KEY = 'cl-demo-db';
const AUTH_KEY = 'cl-demo-auth';
const DELETE = Object.freeze({ __demoDelete: true });

const clone = (o) => (o === undefined ? undefined : JSON.parse(JSON.stringify(o)));
const isObj = (o) => o && typeof o === 'object' && !Array.isArray(o);
const later = (fn) => setTimeout(fn, 25);
const fail = (code) => { const e = new Error(code); e.code = code; return e; };

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(DB_KEY) || 'null');
    if (raw && raw.docs && raw.accounts) return raw;
  } catch (e) { /* neu anlegen */ }
  return { docs: {}, accounts: {} };
}

export function createDemoDriver() {
  let store = load();
  let current = localStorage.getItem(AUTH_KEY) || null;
  const authListeners = new Set();
  const listeners = new Set();

  const persist = () => localStorage.setItem(DB_KEY, JSON.stringify(store));
  const userObj = () => {
    if (!current) return null;
    const acc = Object.keys(store.accounts).map((m) => store.accounts[m]).find((a) => a.uid === current);
    return acc ? { uid: acc.uid, email: acc.email } : null;
  };

  /* ---------- Sicherheitsregeln (vereinfachte Kopie von firestore.rules) ---------- */
  const approved = (docs) => !!(current && docs['approvals/' + current] && docs['approvals/' + current].approved === true);
  function rulesFor(docs) {
    const getD = (p) => (docs[p] ? docs[p] : null);
    const memberOf = (t) => current && getD('teams/' + t + '/members/' + current);
    return {
      isMember: (t) => !!memberOf(t),
      role: (t) => (memberOf(t) || {}).role,
      get: getD
    };
  }
  function changedKeys(a, b) {
    const keys = new Set(Object.keys(a || {}).concat(Object.keys(b || {})));
    return Array.from(keys).filter((k) => JSON.stringify((a || {})[k]) !== JSON.stringify((b || {})[k]));
  }
  const only = (keys, allowed) => keys.every((k) => allowed.indexOf(k) >= 0);

  function canRead(path) {
    if (!current) return false;
    const s = path.split('/');
    const R = rulesFor(store.docs);
    if (s[0] === 'users') return s[1] === current;
    if (s[0] === 'approvals') return s[1] === current;
    if (!approved(store.docs)) return s[0] === 'teams' && s[2] === 'members' && s[3] === current && s.length === 4;
    if (s[0] === 'invites') return s.length === 2; // nur gezielt
    if (s[0] === 'teams') return R.isMember(s[1]) || (s[2] === 'members' && s[3] === current && s.length === 4);
    return false;
  }

  function canWrite(path, before, after, pre, post) {
    if (!current) return false;
    const s = path.split('/');
    const uid = current;
    const A = rulesFor(pre);
    const B = rulesFor(post);
    const isCoach = (t) => A.isMember(t) && ['admin', 'coach'].indexOf(A.role(t)) >= 0;
    const isAdmin = (t) => A.isMember(t) && A.role(t) === 'admin';
    const del = after === null;
    const create = before === null;
    if (s[0] === 'users') return s[1] === uid && (s.length === 2 || (approved(pre) && ['drills', 'plays', 'trainings', 'gameplans'].indexOf(s[2]) >= 0));
    if (s[0] === 'approvals') return s[1] === uid && (del || (create && after.approved === false && after.email === (userObj() || {}).email));
    if (!approved(pre)) return false;
    if (s[0] === 'invites') {
      if (del) return isCoach(before.teamId);
      if (!create) return false;
      const m = B.get('teams/' + after.teamId + '/members/' + uid);
      return !!m && ['admin', 'coach'].indexOf(m.role) >= 0;
    }
    if (s[0] !== 'teams') return false;
    const t = s[1];
    if (s.length === 2) {
      if (del) return false;
      if (create) return after.createdBy === uid;
      return isCoach(t) && only(changedKeys(before, after), ['name', 'inviteCode', 'place']);
    }
    const coll = s[2];
    if (coll === 'members') {
      const m = s[3];
      if (del) return (m === uid && A.isMember(t)) || isAdmin(t);
      if (create) {
        if (m !== uid) return false;
        if (after.role === 'admin') return !A.get('teams/' + t) && !!B.get('teams/' + t) && B.get('teams/' + t).createdBy === uid;
        if (after.role === 'player') { const inv = A.get('invites/' + after.invite); return !!inv && inv.teamId === t; }
        return false;
      }
      return (m === uid && A.isMember(t) && after.role === before.role) || isAdmin(t);
    }
    if (coll === 'drills' || coll === 'plays' || coll === 'gameplans') {
      if (!A.isMember(t)) return false;
      if (del) return before.authorId === uid || isCoach(t);
      if (typeof after.data !== 'string') return false;
      if (create) return after.authorId === uid;
      return after.authorId === before.authorId && (before.authorId === uid || isCoach(t));
    }
    if (coll === 'events') {
      if (del) return isCoach(t);
      if (create) return isCoach(t) && isObj(after.rsvp);
      if (isCoach(t)) return true;
      if (!A.isMember(t)) return false;
      const ch = changedKeys(before, after);
      if (before.responsibleId === uid && only(ch, ['planJson', 'planBy', 'updatedAt'])) return true;
      return only(ch, ['rsvp']) && only(changedKeys(before.rsvp, after.rsvp), [uid]);
    }
    return false;
  }

  /* ---------- Schreiben ---------- */
  function deepMerge(base, patch) {
    const out = isObj(base) ? clone(base) : {};
    Object.keys(patch).forEach((k) => {
      const v = patch[k];
      if (v === DELETE) delete out[k];
      else if (isObj(v) && isObj(out[k])) out[k] = deepMerge(out[k], v);
      else out[k] = clone(v);
    });
    return out;
  }
  function applyUpdate(base, data) {
    const out = clone(base);
    Object.keys(data).forEach((key) => {
      const parts = key.split('.');
      let o = out;
      for (let i = 0; i < parts.length - 1; i++) {
        if (!isObj(o[parts[i]])) o[parts[i]] = {};
        o = o[parts[i]];
      }
      const last = parts[parts.length - 1];
      if (data[key] === DELETE) delete o[last];
      else o[last] = clone(data[key]);
    });
    return out;
  }
  function stripDeletes(o) {
    if (!isObj(o)) return o;
    const out = {};
    Object.keys(o).forEach((k) => { if (o[k] !== DELETE) out[k] = isObj(o[k]) ? stripDeletes(o[k]) : clone(o[k]); });
    return out;
  }

  function commit(ops) {
    return new Promise((resolve, reject) => {
      later(() => {
        if (!current) { reject(fail('permission-denied')); return; }
        store = load();
        const pre = store.docs;
        const post = Object.assign({}, pre);
        for (const o of ops) {
          const before = post[o.path] || null;
          if (o.op === 'delete') delete post[o.path];
          else if (o.op === 'update') {
            if (!before) { reject(fail('not-found')); return; }
            post[o.path] = applyUpdate(before, o.data);
          } else post[o.path] = o.merge && before ? deepMerge(before, o.data) : stripDeletes(o.data);
        }
        for (const o of ops) {
          const before = pre[o.path] || null;
          const after = post[o.path] || null;
          if (!canWrite(o.path, before, after, pre, post)) {
            console.warn('[Testmodus] Regel verweigert:', o.op, o.path);
            reject(fail('permission-denied'));
            return;
          }
        }
        store.docs = post;
        if (localStorage.getItem('cl-demo-approval') !== 'manual') {
          Object.keys(store.docs).filter((p) => p.indexOf('approvals/') === 0).forEach((p) => { store.docs[p] = Object.assign({}, store.docs[p], { approved: true }); });
        }
        persist();
        resolve();
        notify();
      });
    });
  }

  /* ---------- Beobachten ---------- */
  function notify() {
    listeners.forEach((l) => l.check());
  }
  function addListener(compute, readPath, cb, err) {
    const l = {
      last: undefined,
      dead: false,
      check() {
        if (l.dead) return;
        if (!canRead(readPath)) { l.dead = true; listeners.delete(l); if (err) err(fail('permission-denied')); return; }
        const val = compute();
        const json = JSON.stringify(val);
        if (json === l.last) return;
        l.last = json;
        cb(clone(val), false);
      }
    };
    listeners.add(l);
    later(() => l.check());
    return () => { l.dead = true; listeners.delete(l); };
  }

  window.addEventListener('storage', (e) => {
    if (e.key === DB_KEY) { store = load(); notify(); }
    if (e.key === AUTH_KEY) {
      current = localStorage.getItem(AUTH_KEY) || null;
      const u = userObj();
      authListeners.forEach((cb) => cb(u));
    }
  });

  function setUser(uid) {
    current = uid;
    if (uid) localStorage.setItem(AUTH_KEY, uid); else localStorage.removeItem(AUTH_KEY);
    const u = userObj();
    authListeners.forEach((cb) => later(() => cb(u)));
    notify();
  }

  const okMail = (m) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m || '');

  return {
    kind: 'demo',
    auth: {
      onChange(cb) {
        authListeners.add(cb);
        later(() => cb(userObj()));
        return () => authListeners.delete(cb);
      },
      signIn(mail, pw) {
        return new Promise((resolve, reject) => later(() => {
          store = load();
          const acc = store.accounts[String(mail || '').toLowerCase()];
          if (!okMail(mail)) reject(fail('auth/invalid-email'));
          else if (!acc || acc.pw !== pw) reject(fail('auth/invalid-credential'));
          else { setUser(acc.uid); resolve(); }
        }));
      },
      signUp(mail, pw) {
        return new Promise((resolve, reject) => later(() => {
          store = load();
          const key = String(mail || '').toLowerCase();
          if (!okMail(mail)) reject(fail('auth/invalid-email'));
          else if (store.accounts[key]) reject(fail('auth/email-already-in-use'));
          else if (String(pw || '').length < 6) reject(fail('auth/weak-password'));
          else {
            const uid = 'u' + Math.random().toString(36).slice(2, 12);
            store.accounts[key] = { uid, email: mail, pw };
            persist();
            setUser(uid);
            resolve();
          }
        }));
      },
      reset(mail) {
        return new Promise((resolve, reject) => later(() => (okMail(mail) ? resolve() : reject(fail('auth/invalid-email')))));
      },
      signOut() {
        return new Promise((resolve) => later(() => { setUser(null); resolve(); }));
      },
      reauth(pw) {
        return new Promise((resolve, reject) => later(() => {
          store = load();
          const acc = Object.keys(store.accounts).map((m) => store.accounts[m]).find((a) => a.uid === current);
          if (acc && acc.pw === pw) resolve(); else reject(fail('auth/invalid-credential'));
        }));
      },
      deleteUser() {
        return new Promise((resolve) => later(() => {
          store = load();
          Object.keys(store.accounts).forEach((m) => { if (store.accounts[m].uid === current) delete store.accounts[m]; });
          persist();
          setUser(null);
          resolve();
        }));
      }
    },
    db: {
      DELETE,
      watchDoc(path, cb, err) {
        return addListener(() => store.docs[path] || null, path, cb, err);
      },
      watchCol(path, opts, cb, err) {
        const depth = path.split('/').length + 1;
        return addListener(() => Object.keys(store.docs)
          .filter((p) => p.indexOf(path + '/') === 0 && p.split('/').length === depth)
          .map((p) => Object.assign({}, store.docs[p], { id: p.split('/').pop() }))
          .filter((d) => {
            if (!opts || !opts.where) return true;
            const v = d[opts.where[0]];
            const w = opts.where[2];
            return opts.where[1] === '>=' ? v >= w : opts.where[1] === '<=' ? v <= w : v === w;
          }), path + '/x', cb, err);
      },
      get(path) {
        return new Promise((resolve, reject) => later(() => {
          store = load();
          if (!canRead(path)) reject(fail('permission-denied'));
          else resolve(clone(store.docs[path] || null));
        }));
      },
      set: (path, data, merge) => commit([{ op: 'set', path, data, merge }]),
      update: (path, data) => commit([{ op: 'update', path, data }]),
      del: (path) => commit([{ op: 'delete', path }]),
      flush: () => new Promise((resolve) => later(resolve)),
      batch: (ops) => commit(ops)
    }
  };
}
