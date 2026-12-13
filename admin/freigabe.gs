/**
 * Freigabe neuer Profile – Chur Lacrosse Trainer
 * ------------------------------------------------
 * Google Apps Script im Konto der Admin-Person (muss Inhaberin des Firebase-Projekts sein).
 * Prüft alle 5 Minuten auf neue Profile und schickt eine Mail mit Freigabe-Link.
 */
const PROJECT = 'chur-lacrosse';
const DOCS = 'https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents';
const WEBAPP_URL = ''; // nach dem Bereitstellen eintragen (endet auf /exec)

/** Einmal von Hand ausführen: richtet den 5-Minuten-Takt ein. */
function setup() {
  ScriptApp.getProjectTriggers().forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('checkRequests').timeBased().everyMinutes(5).create();
  checkRequests();
}

function checkRequests() {
  if (!WEBAPP_URL) throw new Error('Bitte zuerst WEBAPP_URL eintragen.');
  const open = pending_().filter((u) => !u.notified);
  if (!open.length) return;
  const rows = open.map((u) =>
    '<p><b>' + esc_(u.name) + '</b><br>' + esc_(u.email) + '<br><a href="' + WEBAPP_URL + '?uid=' + u.id + '">Profil prüfen und freigeben</a></p>').join('');
  MailApp.sendEmail({
    to: Session.getEffectiveUser().getEmail(),
    subject: 'Chur Lacrosse: ' + open.length + (open.length === 1 ? ' neues Profil' : ' neue Profile') + ' zur Freigabe',
    htmlBody: rows + '<p>Die E-Mail-Adressen sind nicht geprüft. Gib nur Personen frei, die du kennst. ' +
      'Wenn du nichts tust, bleibt das Profil gesperrt.</p>'
  });
  open.forEach((u) => setFlag_(u.id, 'notified'));
}

/** Seite hinter dem Link. Freigegeben wird erst beim Klick auf den Knopf. */
function doGet(e) {
  const id = String((e && e.parameter && e.parameter.uid) || '');
  const u = pending_().filter((x) => x.id === id)[0];
  const body = u
    ? '<h2>Profil freigeben?</h2><p><b>' + esc_(u.name) + '</b><br>' + esc_(u.email) + '</p>' +
      '<button id="b" onclick="this.disabled=true;google.script.run' +
      '.withSuccessHandler(function(){document.getElementById(\'m\').textContent=\'Freigegeben.\'})' +
      '.withFailureHandler(function(x){document.getElementById(\'m\').textContent=x.message})' +
      '.approve(\'' + u.id + '\')">Freigeben</button><p id="m"></p>'
    : '<h2>Nichts freizugeben</h2><p>Dieses Profil ist schon freigegeben oder wurde gelöscht.</p>';
  return HtmlService.createHtmlOutput('<div style="font-family:sans-serif;padding:24px">' + body + '</div>')
    .setTitle('Freigabe Chur Lacrosse')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function approve(id) {
  if (!/^[A-Za-z0-9]{1,128}$/.test(id)) throw new Error('Ungültige Kennung.');
  setFlag_(id, 'approved');
}

function pending_() {
  const rows = api_('post', DOCS + ':runQuery', { structuredQuery: {
    from: [{ collectionId: 'approvals' }],
    where: { fieldFilter: { field: { fieldPath: 'approved' }, op: 'EQUAL', value: { booleanValue: false } } },
    limit: 100
  } });
  return rows.filter((r) => r.document).map((r) => {
    const f = r.document.fields || {};
    return {
      id: r.document.name.split('/').pop(),
      name: (f.name && f.name.stringValue) || '(ohne Name)',
      email: (f.email && f.email.stringValue) || '',
      notified: !!(f.notified && f.notified.booleanValue)
    };
  }).filter((u) => /^[A-Za-z0-9]{1,128}$/.test(u.id));
}

function setFlag_(id, field) {
  const fields = {};
  fields[field] = { booleanValue: true };
  api_('patch', DOCS + '/approvals/' + id + '?updateMask.fieldPaths=' + field + '&currentDocument.exists=true', { fields: fields });
}

function api_(method, url, body) {
  const res = UrlFetchApp.fetch(url, {
    method: method,
    contentType: 'application/json',
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken(), 'x-goog-user-project': PROJECT },
    payload: JSON.stringify(body),
    muteHttpExceptions: true
  });
  if (res.getResponseCode() >= 300) throw new Error('Firestore ' + res.getResponseCode() + ': ' + res.getContentText());
  return JSON.parse(res.getContentText());
}

function esc_(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
