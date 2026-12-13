/*
 * Chur Lacrosse Trainer – Verbindung zu Firebase (Login & Team-Daten)
 * -------------------------------------------------------------------
 * Lädt die Firebase-Bibliothek erst bei Bedarf und stellt der App eine kleine,
 * einheitliche Schnittstelle zur Verfügung („Treiber“):
 *
 *   driver.auth: onChange(cb), signIn(mail, pw), signUp(mail, pw), reset(mail), signOut(),
 *                reauth(pw), deleteUser()
 *   driver.db:   watchDoc(path, cb(data, fromCache), err), watchCol(path, opts, cb(list, fromCache), err),
 *                get(path), set(path, data, merge), update(path, data), del(path), batch(ops), flush(), DELETE
 *
 * Mit { demo: true } in js/firebase-config.js wird stattdessen js/cloud-demo.js verwendet
 * (Testmodus ohne Internet, Daten nur auf diesem Gerät).
 */
(function (root) {
  'use strict';

  const CL = (root.CL = root.CL || {});
  const VERSION = '13.5.0';
  const BASE = 'https://www.gstatic.com/firebasejs/' + VERSION + '/';
  let starting = null;

  /** Entfernt undefined-Werte (Firestore lehnt sie ab). */
  const clean = (o) => JSON.parse(JSON.stringify(o));

  function makeDriver(A, U, F, config) {
    const app = A.initializeApp(config);
    const auth = U.initializeAuth(app, { persistence: [U.indexedDBLocalPersistence, U.browserLocalPersistence] });
    auth.languageCode = 'de';
    let db;
    try {
      db = F.initializeFirestore(app, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) });
    } catch (e) {
      db = F.getFirestore(app); // z. B. privater Modus ohne IndexedDB
    }
    const ref = (path) => F.doc(db, path);

    return {
      kind: 'firebase',
      auth: {
        onChange: (cb) => U.onAuthStateChanged(auth, (u) => cb(u ? { uid: u.uid, email: u.email || '' } : null)),
        signIn: (mail, pw) => U.signInWithEmailAndPassword(auth, mail, pw),
        signUp: (mail, pw) => U.createUserWithEmailAndPassword(auth, mail, pw),
        reset: (mail) => U.sendPasswordResetEmail(auth, mail),
        async signOut() {
          await U.signOut(auth);
          // Zwischengespeicherte Team-Daten von diesem Gerät entfernen
          try { await F.terminate(db); await F.clearIndexedDbPersistence(db); } catch (e) { /* egal */ }
        },
        deleteUser: () => (auth.currentUser ? U.deleteUser(auth.currentUser) : Promise.resolve()),
        reauth: (pw) => U.reauthenticateWithCredential(auth.currentUser, U.EmailAuthProvider.credential(auth.currentUser.email, pw))
      },
      db: {
        DELETE: F.deleteField(),
        watchDoc(path, cb, err) {
          return F.onSnapshot(ref(path), (s) => cb(s.exists() ? s.data() : null, s.metadata.fromCache), err);
        },
        watchCol(path, opts, cb, err) {
          let q = F.collection(db, path);
          if (opts && opts.where) q = F.query(q, F.where(opts.where[0], opts.where[1], opts.where[2]));
          return F.onSnapshot(q, (s) => cb(s.docs.map((d) => Object.assign({}, d.data(), { id: d.id })), s.metadata.fromCache), err);
        },
        async get(path) {
          const s = await F.getDoc(ref(path));
          return s.exists() ? s.data() : null;
        },
        set: (path, data, merge) => F.setDoc(ref(path), clean(data), merge ? { merge: true } : {}),
        update: (path, data) => F.updateDoc(ref(path), data),
        del: (path) => F.deleteDoc(ref(path)),
        /** Wartet, bis alle Änderungen beim Server angekommen sind. */
        flush: () => F.waitForPendingWrites(db),
        batch(ops) {
          const b = F.writeBatch(db);
          ops.forEach((o) => {
            if (o.op === 'delete') b.delete(ref(o.path));
            else if (o.op === 'update') b.update(ref(o.path), o.data);
            else b.set(ref(o.path), clean(o.data), o.merge ? { merge: true } : {});
          });
          return b.commit();
        }
      }
    };
  }

  /** Startet die Verbindung (einmalig). Liefert ein Promise mit dem Treiber. */
  function start(config) {
    if (starting) return starting;
    if (!config) return Promise.reject(new Error('not-configured'));
    if (config.demo) {
      starting = import(new URL('js/cloud-demo.js', document.baseURI).href).then((m) => m.createDemoDriver());
    } else {
      starting = Promise.all([
        import(BASE + 'firebase-app.js'),
        import(BASE + 'firebase-auth.js'),
        import(BASE + 'firebase-firestore.js')
      ]).then((mods) => makeDriver(mods[0], mods[1], mods[2], config));
    }
    starting.catch(() => { starting = null; });
    return starting;
  }

  CL.cloud = { start, VERSION };
})(typeof window !== 'undefined' ? window : this);
