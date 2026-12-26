'use strict';
const ext = globalThis.browser || globalThis.chrome;
const JULIET = 'https://juliet.sibylla.fr';
const $ = (id) => document.getElementById(id);
let report, plan, snapshot, target, busy = false, generation = 0;
let following, initialized = false;
let previous, compatible = false, live = false, revision, scanning, business = 'Ouverture';
const selected = new Set();
const states = { present: 'Déjà présent', missing: 'À ajouter', unresolved: 'Modèle inconnu ou ambigu', 'name-difference': 'Nom différent dans Juliet' };
function status(text, error = false) { $('status').textContent = text; $('status').classList.toggle('error', error); }
function showError(error, fallback) {
  const safe = HangarErrors.create(error?.code || fallback, error);
  log(safe.family, safe.code, safe.message, 'error', safe);
  status(HangarErrors.format(safe), true);
}
function view(id) {
  for (const [button, panel] of [['home','overview'], ['results','review'], ['journal','log']]) {
    $(panel).hidden = button !== id;
    $(button).setAttribute('aria-pressed', String(button === id));
  }
  $('status').hidden = id === 'journal';
  $('workspace').scrollTop = 0;
}
$('home').onclick = () => view('home');
$('results').onclick = () => view('results');
function invalidate() { view('home'); generation++; selected.clear(); plan = snapshot = target = null; $('ack').checked = false; $('review').hidden = true; controls(); }
function controls() {
  $('results').disabled = busy || !plan;
  $('journal').disabled = $('home').disabled = busy;
  $('download').disabled = busy || !report;
  $('scan').disabled = busy;
  $('recover').disabled = busy;
  $('extra-rows').inert = busy;
  const changes = (plan?.additions.length || 0) + ' ajout(s) et ' + selected.size + ' retrait(s)';
  $('confirmation').textContent = 'Je confirme que les deux comptes correspondent. Je confirme ' + changes + ' dans Juliet.';
  $('apply').classList.toggle('danger', selected.size > 0);
  $('apply').textContent = selected.size ? 'Synchroniser et retirer ' + selected.size + ' exemplaire(s)' : 'Synchroniser les ajouts';
  $('compare').disabled = busy || !compatible || !report || !$('tab').value;
  $('apply').disabled = busy || !(plan?.additions.length || selected.size) || !snapshot || !$('ack').checked;
  for (const id of ['connect', 'automatic', 'ack']) $(id).disabled = busy;
  $('tab').disabled = busy || !$('tab').value;
}
async function execute(tabId, operation, input) {
  let results;
  try { results = await ext.scripting.executeScript({ target: { tabId }, func: julietRequest, args: [JULIET, operation, input || null] }); }
  catch { throw HangarErrors.create('HEJ_CONNECTION_TAB_UNAVAILABLE', { uncertain: operation !== 'snapshot' }); }
  const result = results.find((r) => r.frameId === 0)?.result;
  if (!result?.ok) throw HangarErrors.create(result?.code || 'HEJ_CONNECTION_TAB_UNAVAILABLE', result || { uncertain: operation !== 'snapshot' });
  return result;
}
function render() {
  $('identity').textContent = `Compte Juliet : ${snapshot.displayName}`;
  const totals = new Map(), names = new Map(snapshot.models.map(m => [m.id, m.name]));
  for (const { state } of plan.rows) totals.set(state, (totals.get(state) || 0) + 1);
  const counts = state => totals.get(state) || 0;
  $('summary').textContent = `${counts('present')} déjà présents · ${plan.additions.length} à ajouter · ${counts('name-difference')} noms différents · ${counts('unresolved')} modèles à vérifier · ${plan.extras.length} présents uniquement dans Juliet.`;
  $('rows').replaceChildren();
  for (const row of plan.rows) {
    const tr = document.createElement('tr'); tr.dataset.state = row.state;
    const provenance = row.source === 'included' ? `Inclus avec ${row.includedWith.map((v) => v.model).join(', ')}` : 'Acheté';
    const comparison = row.state === 'name-difference' ? `${states[row.state]} : ${row.julietCallsign || 'sans nom'}` : states[row.state];
    for (const text of [row.model, row.callsign || 'Sans nom', provenance, comparison]) {
      const td = document.createElement('td'); td.textContent = text; tr.append(td);
    }
    $('rows').append(tr);
  }
  $('diagnostics').textContent = `Inventaire déclaré complet : ${report.complete ? 'oui' : 'non'}\n` +
    JSON.stringify({ warnings: report.warnings, errors: report.errors.map((error) => ({ ...error, ...HangarErrors.collection(error.code) })),
      unresolved: report.unresolved, inclusionRules: report.inclusionRules }, null, 2);
  $('extra-rows').replaceChildren();
  selected.clear();
  const allow = live && report.fleet.length && !report.errors.length &&
    !report.unresolved.some(v => v.reason === 'MISSING_CONTENTS') && !counts('unresolved');
  $('extras').hidden = !plan.extras.length;
  $('extras').open = !!plan.extras.length;
  $('policy').textContent = allow
    ? 'RSI ne garantit pas un inventaire exhaustif. Vérifiez chaque absence, notamment les packs et prêts. Cochez uniquement les retraits vérifiés.'
    : 'Retraits bloqués. Lancez une analyse directe non vide, sans erreur, contenu manquant ni modèle ambigu.';
  for (const item of plan.extras) {
    const li = document.createElement('li'), label = document.createElement('label');
    const name = item.model?.name || names.get(item.shipModelId) || item.shipModelId;
    if (allow) {
      const box = document.createElement('input'); box.type = 'checkbox';
      box.checked = false;
      box.onchange = () => {
        if (box.checked) selected.add(item); else selected.delete(item);
        $('ack').checked = false; controls();
      };
      label.append(box);
    }
    label.append((allow ? 'Retirer ' : 'Conserver ') + name + ' — ' + (item.callsign || 'sans nom') + ' · ' + item.id.slice(-8));
    li.append(label); $('extra-rows').append(li);
  }
  if (allow && report.unresolved.length) $('policy').textContent += ' Contenu RSI non identifié. Cochez uniquement les absences vérifiées.';
  log('SYNC', 'COMPARISON', $('summary').textContent);
  $('extras-title').textContent = `${plan.extras.length} exemplaires présents uniquement dans Juliet`;
  $('ack').checked = false; view('results'); controls();
}
async function compare() {
  if (!compatible || !report || !$('tab').value || busy) return;
  business = 'Comparaison'; invalidate(); busy = true; controls(); status('Lecture du catalogue et du hangar Juliet…');
  const current = generation;
  try {
    target = Number($('tab').value);
    const result = await execute(target, 'snapshot');
    if (current !== generation) return;
    snapshot = result;
    plan = HangarSync.compare(report, snapshot.models, snapshot.hangar);
    render(); status('Comparaison prête. Vérifiez le bilan avant de synchroniser.');
  } catch (error) { invalidate(); showError(error); }
  finally { busy = false; controls(); }
}
function showAttempt(attempt) {
  const failed = attempt && attempt.status !== 'ok';
  $('attempt').hidden = !failed;
  $('recover').hidden = !failed || !previous?.latestReport;
  if (failed) {
    $('attempt').textContent = 'Analyse du ' + new Date(attempt.time).toLocaleString('fr') +
      (attempt.code === 'HEJ_EXPORT_CANCELLED' ? ' annulée.' : ' interrompue.');
    if (previous?.latestTime) $('attempt').textContent += ' Dernier succès le ' + new Date(previous.latestTime).toLocaleString('fr') + '.';
  }
}
$('recover').onclick = () => {
  $('recover').hidden = true;
  loadReport(previous.latestReport);
};
async function loadReport(value, direct = false, autoOnly = direct) {
  invalidate(); report = undefined; compatible = false; live = direct;
  try {
    report = HangarSync.validate(value, true);
    const count = report.fleet.reduce((s, g) => s + g.quantity, 0);
    const date = previous?.latestTime ? new Date(previous.latestTime).toLocaleString('fr') : '';
    $('source').textContent = (direct ? '' : 'Rapport restauré ' + date + ' · ') + count +
      (count === 1 ? ' exemplaire RSI' : ' exemplaires RSI') + (report.errors.length ? ' · Analyse interrompue' : '');
    HangarSync.validate(report);
    compatible = true;
    status($('tab').value ? 'Inventaire chargé. Cliquez sur Comparer.' : 'Inventaire chargé. Détectez Juliet pour comparer.');
    if (report.errors.length) status('Analyse interrompue. Retraits bloqués. ' + HangarErrors.collection(report.errors[0].code).message, true);
    controls();
    if ($('tab').value && (!autoOnly || ($('automatic').checked && !report.errors.length))) await compare();
  } catch (error) {
    if (!report) $('source').textContent = 'Aucun export valide chargé.';
    showError(error, 'HEJ_EXPORT_INVALID'); controls();
  }
}
async function detectTabs() {
  const tabs = await ext.tabs.query({ url: JULIET + '/*' });
  $('tab').replaceChildren(...tabs.map(tab => new Option(tab.title || JULIET, String(tab.id))));
  if (!tabs.length) $('tab').append(new Option('Aucun onglet Juliet ouvert', ''));
  controls();
  return tabs;
}
$('connect').onclick = async () => {
  if (busy) return;
  invalidate(); busy = true; controls();
  try {
    business = 'Connexion Juliet';
    // Called directly from the click: Firefox requires a live user gesture.
    if (!await ext.permissions.request({ origins: [`${JULIET}/*`] })) throw HangarErrors.create('HEJ_PERMISSION_SITE_DENIED');
    const tabs = await detectTabs();
    log('CONNECTION', 'JULIET_TABS', 'Détection Juliet', 'info', { count: tabs.length });
    controls(); status(tabs.length ? 'Onglet Juliet détecté.' : 'Ouvrez juliet.sibylla.fr, connectez-vous, puis relancez la détection.');
  } catch (error) { showError(error, 'HEJ_CONNECTION_TAB_UNAVAILABLE'); }
  finally { busy = false; controls(); }
  if (report && $('tab').value) await compare();
};
$('tab').onchange = () => { invalidate(); if (report) compare(); };
$('compare').onclick = compare;
$('ack').onchange = controls;
$('automatic').onchange = async () => {
  try { await ext.storage.local.set({ compareAfterExport: $('automatic').checked }); }
  catch { showError(null, 'HEJ_STORAGE_UNAVAILABLE'); }
};
$('apply').onclick = async () => {
  if (busy || !(plan?.additions.length || selected.size) || !snapshot || !$('ack').checked) return;
  business = 'Synchronisation'; busy = true; controls(); const approved = plan, before = snapshot, tabId = target;
  const current = generation;
  const reviewedReport = report;
  const removals = [...selected];
  let added = 0, removed = 0, started = false;
  const created = [];
  try {
    // Firefox data consent is separate from site access, and requested at this click.
    if (ext.runtime.getBrowserInfo && !await ext.permissions.request({ data_collection: ['websiteContent', 'personallyIdentifyingInfo'] }))
      throw HangarErrors.create('HEJ_PERMISSION_DATA_DENIED');
    await navigator.locks.request('hangarexportjson-juliet-sync', { ifAvailable: true }, async (lock) => {
    if (!lock) throw HangarErrors.create('HEJ_SYNC_BUSY');
    status('Vérification du hangar avant synchronisation…');
    const checkpoint = () => ext.storage.local.set({ syncPending: { time: Date.now(), added, removed } });
    await checkpoint();
    started = true;
    log('SYNC', 'START', 'Vérification avant écriture', 'info', { count: approved.additions.length + removals.length });
    const fresh = await execute(tabId, 'snapshot');
    if (HangarSync.fingerprint(fresh) !== HangarSync.fingerprint(before))
      throw HangarErrors.create('HEJ_SYNC_STALE');
    // Stop at the first uncertain write; never retry automatically after a timeout.
    for (const row of approved.additions) {
      if (current !== generation) throw HangarErrors.create('HEJ_EXPORT_REPLACED');
      status(`Synchronisation : ${added + 1} / ${approved.additions.length}…`);
      const response = await execute(tabId, 'add', { accountId: before.accountId, key: crypto.randomUUID(), modelId: row.modelId, callsign: row.callsign });
      created.push(response.saved);
      added++; await checkpoint();
      log('SYNC', 'ADD_OK', 'Ajout confirmé', 'info', { added });
    }
    for (const item of removals) {
      if (current !== generation) throw HangarErrors.create('HEJ_EXPORT_REPLACED');
      status('Retrait ' + (removed + 1) + ' / ' + removals.length);
      await execute(tabId, 'remove', { accountId: before.accountId, key: crypto.randomUUID(), id: item.id, version: item.version });
      removed++; await checkpoint();
      log('SYNC', 'REMOVE_OK', 'Retrait confirmé', 'info', { removed });
    }
    status(`${added} exemplaire(s) ajouté(s). Lecture de vérification…`);
    const verified = await execute(tabId, 'snapshot');
    if (current !== generation) throw HangarErrors.create('HEJ_EXPORT_REPLACED');
    if (verified.accountId !== before.accountId || created.some((saved) => !verified.hangar.some((item) =>
        item.id === saved.id && item.shipModelId === saved.shipModelId && item.origin === saved.origin && item.callsign === saved.callsign)))
      throw HangarErrors.create('HEJ_SYNC_READBACK');
    if (removals.some(r => verified.hangar.some(h => h.id === r.id))) throw HangarErrors.create('HEJ_DELETE_READBACK');
    await ext.storage.local.remove('syncPending');
    $('interrupted').hidden = true;
    log('SYNC', 'VERIFIED', 'Hangar relu', 'info', { added, removed });
    snapshot = verified; plan = HangarSync.compare(reviewedReport, snapshot.models, snapshot.hangar); render();
    status(`${added} exemplaire(s) ajouté(s), ${removed} retiré(s). ${plan.additions.length} encore manquant(s) après vérification. Actualisez le hangar ouvert dans Juliet.`);
    });
  } catch (error) {
    if (started && !error.uncertain && !added && !removed) await ext.storage.local.remove('syncPending').catch(() => {});
    invalidate(); showError(error); status(`${removed} retrait(s), ${added} ajout(s) confirmé(s). ${HangarErrors.format(error)}` +
      (error.uncertain ? ' Une requête interrompue peut avoir été enregistrée : comparez à nouveau avant toute reprise.' : ''), true); }
  finally { busy = false; $('ack').checked = false; controls(); }
};
function showProgress(attempt) {
  scanning = attempt.tabId;
  const bar = $('progress');
  bar.hidden = false;
  if (attempt.total) {
    bar.max = attempt.total;
    bar.value = attempt.page - 1;
  } else bar.removeAttribute('value');
  const detail = attempt.total ? ' sur ' + attempt.total + ' · ' + Math.floor(100 * bar.value / bar.max) + ' %' : '';
  $('cancel').hidden = !attempt.page;
  $('source').textContent = attempt.page
    ? 'Page RSI ' + attempt.page + detail + ' · ' + attempt.entries + (attempt.entries === 1 ? ' entrée lue' : ' entrées lues')
    : 'Recherche du hangar RSI…';
  status('Vous pouvez fermer cette fenêtre. Gardez l’onglet du hangar RSI ouvert.');
}
function endProgress() {
  $('progress').hidden = $('cancel').hidden = true;
  scanning = undefined;
}
function seen(attempt) {
  if (attempt) ext.runtime.sendMessage({ type: 'RSI_SEEN', revision: attempt.revision }).catch(() => {});
}
async function follow(attempt) {
  if (attempt.status === 'running') {
    if (!following) {
      following = attempt.revision;
      busy = true; report = undefined; invalidate(); showAttempt(null);
    }
    showProgress(attempt);
    return;
  }
  if (following !== attempt.revision) return;
  following = undefined;
  endProgress();
  try {
    previous = await ext.storage.session.get(['latestReport','latestTime','latestReportRevision']);
    busy = false;
    showAttempt(attempt);
    if (attempt.status === 'ok' && previous.latestReportRevision === attempt.revision) {
      await loadReport(previous.latestReport, false, true);
    } else {
      $('source').textContent = 'Aucun inventaire chargé.';
      status(HangarErrors.format(HangarErrors.create(attempt.code || 'HEJ_EXPORT_FAILED')), true);
    }
    seen(attempt);
  } finally { busy = false; controls(); }
}
ext.storage.onChanged.addListener((changes, area) => {
  const attempt = changes.attempt?.newValue;
  if (area === 'session' && attempt?.status === 'running' && attempt.revision === revision) {
    showProgress(attempt); return;
  }
  if (initialized && area === 'session' && attempt && attempt.revision !== revision &&
      (following || (!busy && attempt.status === 'running'))) {
    follow(attempt).catch(error => showError(error, 'HEJ_STORAGE_UNAVAILABLE'));
    return;
  }
  if (changes.latestReportRevision?.newValue === revision) return;
  if (area !== 'session' || !changes.latestReportRevision) return;
  // An incoming export invalidates consent, including during an in-flight apply.
  if (busy) { report = undefined; invalidate(); showError(null, 'HEJ_EXPORT_REPLACED'); return; }
  (async () => {
    previous = await ext.storage.session.get(['latestReport','latestTime']);
    showAttempt(null);
    const value = changes.latestReport?.newValue || (await ext.storage.session.get('latestReport')).latestReport;
    await loadReport(value);
  })().catch((error) => showError(error, 'HEJ_STORAGE_UNAVAILABLE'));
});
async function initialize() {
  busy = true; controls();
  try {
    const preferences = await ext.storage.local.get(['compareAfterExport','syncPending']);
    $('automatic').checked = preferences.compareAfterExport !== false;
    if (await ext.permissions.contains({ origins: [JULIET + '/*'] })) await detectTabs();
    previous = await ext.storage.session.get(['latestReport','latestTime','attempt']);
    initialized = true;
    if (previous.attempt?.status === 'running') return follow(previous.attempt);
    seen(previous.attempt);
    showAttempt(previous.attempt);
    if (previous.attempt?.code) status(HangarErrors.format(HangarErrors.create(previous.attempt.code)), true);
    busy = false;
    if (previous.latestReport && (!previous.attempt || previous.attempt.status === 'ok')) await loadReport(previous.latestReport, false, true);
    if (plan) view('home');
    const last = preferences.syncPending;
    if (last) {
      $('interrupted').hidden = false;
      $('interrupted').textContent = 'Synchronisation non confirmée du ' + new Date(last.time).toLocaleString('fr') +
        ' · ' + last.added + ' ajout(s), ' + last.removed + ' retrait(s) confirmés. Relisez le hangar avant de reprendre.';
    }
  } catch (error) { showError(error, 'HEJ_STORAGE_UNAVAILABLE'); }
  finally { initialized = true; busy = !!following; controls(); }
}
let pending = Promise.resolve(), batch = [];
function flush() {
  if (!batch.length) return pending;
  const events = batch; batch = [];
  pending = pending.then(() => HangarJournal.append(events)).catch(() => { $('storageError').hidden = false; });
  return pending;
}
function log(...args) {
  batch.push(HangarJournal.entry(business, ...args));
  flush();
}
window.addEventListener('pagehide', flush);
let logEntries = [];
function displayLog(entries) {
  logEntries = entries;
  const query = $('search').value.toLocaleLowerCase('fr');
  const level = $('level').value;
  const matches = entries.filter(e => (!level || e.level === level) &&
    [e.business, e.family, e.code, e.reason, e.serverCode].join(' ').toLocaleLowerCase('fr').includes(query));
  $('events').replaceChildren(...matches.map(event => {
    const li = document.createElement('li'), title = document.createElement('strong');
    li.dataset.level = event.level;
    title.textContent = event.family + ' / ' + event.code;
    const meta = document.createElement('small');
    meta.textContent = new Date(event.time).toLocaleString('fr') + ' · ' + event.business;
    li.append(meta, title, event.reason + (event.serverCode ? ' · ' + event.serverCode : ''));
    return li;
  }));
  if (!matches.length) $('events').textContent = entries.length ? 'Aucun résultat.' : 'Aucun événement enregistré.';
}
$('search').oninput = $('level').onchange = () => displayLog(logEntries);
function download(data, prefix) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  link.download = prefix + new Date().toISOString().slice(0,19).replace(/[:T]/g, '-') + '.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
async function readLog(save) {
  try {
    await flush();
    const { journal = [] } = await ext.storage.local.get('journal');
    if (save) download(journal, 'hangar-journal-'); else displayLog(journal);
  } catch { $('storageError').hidden = false; }
}
$('journal').onclick = () => {
  view('journal'); readLog(false);
};
$('saveLog').onclick = () => readLog(true);

$('download').onclick = () => {
  download(report, 'hangar-export-');
  business = 'Export JSON';
  log('EXPORT', 'DOWNLOAD', 'Téléchargement demandé');
};
$('cancel').onclick = () => ext.tabs.sendMessage(scanning,
  { type: 'RSI_CANCEL', revision: following || revision }, { frameId: 0 }).catch(() => showError(null, 'HEJ_RSI_TAB'));
$('scan').onclick = async () => {
  if (busy) return;
  business = 'Analyse RSI';
  busy = true; report = undefined; invalidate();
  log('RSI_COLLECTION', 'SCAN_START', 'Recherche du hangar');
  try {
    revision = crypto.randomUUID();
    showAttempt(null);
    showProgress({});
    const reply = await ext.runtime.sendMessage({ type: 'RSI_START', revision });
    endProgress();
    seen({ revision });
    if (reply?.code) throw Object.assign(HangarErrors.create(reply.code), { logged: reply.logged });
    if (reply?.failed) $('storageError').hidden = false;
    await flush();
    previous = await ext.storage.session.get(['latestReport','latestTime','latestReportRevision','attempt']);
    if (previous.attempt?.revision !== revision || (reply?.stored && previous.latestReportRevision !== revision))
      throw HangarErrors.create('HEJ_EXPORT_REPLACED');
    if (!reply?.stored && !reply?.report) throw HangarErrors.create('HEJ_RSI_TAB');
    showAttempt(previous.attempt);
    busy = false;
    await loadReport(reply.report || previous.latestReport, true);
  } catch (error) {
    $('source').textContent = 'Aucun inventaire chargé.';
    if (error.logged) status(HangarErrors.format(error), true); else showError(error, 'HEJ_RSI_TAB');
    previous = await ext.storage.session.get(['latestReport','latestTime','attempt']);
    showAttempt(previous.attempt);
  } finally { endProgress(); busy = false; controls(); }
};

initialize();
