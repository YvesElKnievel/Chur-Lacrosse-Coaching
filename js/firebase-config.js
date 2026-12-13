/*
 * Zugang zu Firebase für Login, Profile und Team-Funktionen.
 * ----------------------------------------------------------
 * Solange hier null steht, läuft die App wie bisher nur auf dem Gerät
 * (ohne Login). Anleitung zum Einrichten: README → „Team-Funktionen einrichten“.
 *
 * Die Werte unten sind KEIN Passwort: Firebase-Webkonfigurationen sind öffentlich.
 * Geschützt werden die Daten durch die Regeln in firestore.rules.
 *
 * Beispiel:
 * window.CL_FIREBASE_CONFIG = {
 *   apiKey: 'AIza…',
 *   authDomain: 'chur-lacrosse.firebaseapp.com',
 *   projectId: 'chur-lacrosse',
 *   storageBucket: 'chur-lacrosse.firebasestorage.app',
 *   messagingSenderId: '123456789',
 *   appId: '1:123456789:web:abc123'
 * };
 *
 * Testmodus ohne Firebase (nur zum Ausprobieren, Daten bleiben auf diesem Gerät):
 * window.CL_FIREBASE_CONFIG = { demo: true };
 */
window.CL_FIREBASE_CONFIG = {
  apiKey: 'AIzaSyCEg_oZJioOZnR42ZC7b1iwFwO48FZinJE',
  authDomain: 'chur-lacrosse.firebaseapp.com',
  projectId: 'chur-lacrosse',
  storageBucket: 'chur-lacrosse.firebasestorage.app',
  messagingSenderId: '92436598390',
  appId: '1:92436598390:web:4500353fc731f25a0b5957'
};
