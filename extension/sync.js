'use strict';
const ext = globalThis.browser || globalThis.chrome;
const JULIET = 'https://juliet.sibylla.fr';
const $ = (id) => document.getElementById(id);
let report, plan, snapshot, target, busy = false, generation = 0;
const states = { present: 'Déjà présent', missing: 'À ajouter', unresolved: 'Modèle inconnu ou ambigu', 'name-difference': 'Nom différent dans Juliet' };
function status(text, error = false) { $('status').textContent = text; $('status').classList.toggle('error', error); }
function showError(error, fallback) { status(HangarErrors.format(error, fallback), true); }
function invalidate() { generation++; plan = snapshot = target = null; $('ack').checked = false; $('review').hidden = true; controls(); }
function controls() {
  $('compare').disabled = busy || !report || !$('tab').value;
  $('apply').disabled = busy || !plan?.additions.length || !snapshot?.canWrite || !$('ack').checked;
  for (const id of ['connect', 'file', 'automatic', 'ack']) $(id).disabled = busy;
  $('tab').disabled = busy || !$('tab').value;
}
async function execute(tabId, operation, input) {
  let results;
  try { results = await ext.scripting.executeScript({ target: { tabId }, func: julietRequest, args: [JULIET, operation, input || null] }); }
  catch { throw HangarErrors.create('HEJ_CONNECTION_TAB_UNAVAILABLE', { uncertain: operation === 'add' }); }
  const result = results.find((r) => r.frameId === 0)?.result;
  if (!result?.ok) throw HangarErrors.create(result?.code || 'HEJ_CONNECTION_TAB_UNAVAILABLE', result || { uncertain: operation === 'add' });
  return result;
}
function render() {
  $('identity').textContent = `Compte Juliet : ${snapshot.displayName}`;
  const counts = (state) => plan.rows.filter((r) => r.state === state).length;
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
  for (const item of plan.extras) {
    const li = document.createElement('li'); li.textContent = `${item.model?.name || item.shipModelId} — ${item.callsign || 'sans nom'} (conservé)`; $('extra-rows').append(li);
  }
  $('extras-title').textContent = `${plan.extras.length} exemplaires présents uniquement dans Juliet`;
  $('ack').checked = false; $('review').hidden = false; controls();
}
async function compare() {
  if (!report || !$('tab').value || busy) return;
  invalidate(); busy = true; controls(); status('Lecture du catalogue et du hangar Juliet…');
  const current = generation;
  try {
    target = Number($('tab').value);
    const result = await execute(target, 'snapshot');
    if (current !== generation) return;
    snapshot = result;
    plan = HangarSync.compare(report, snapshot.models, snapshot.hangar);
    render(); status(snapshot.canWrite ? 'Comparaison prête. Vérifiez le bilan avant de synchroniser.' : 'Comparaison prête. Votre compte ne dispose pas du droit d’ajout au hangar.');
  } catch (error) { invalidate(); showError(error); }
  finally { busy = false; controls(); }
}
async function loadReport(value) {
  invalidate(); report = undefined;
  try {
    report = HangarSync.validate(value);
    $('source').textContent = `${report.fleet.reduce((s, g) => s + g.quantity, 0)} exemplaires RSI chargés. Inventaire ${report.complete ? 'déclaré complet' : 'potentiellement incomplet'}.`;
    status('Export chargé. Détectez votre onglet Juliet pour comparer les hangars.');
    controls(); if ($('tab').value) await compare();
  } catch (error) { $('source').textContent = 'Aucun export valide chargé.'; showError(error, 'HEJ_EXPORT_INVALID'); controls(); }
}
$('connect').onclick = async () => {
  if (busy) return;
  invalidate(); busy = true; controls();
  try {
    // Called directly from the click: Firefox requires a live user gesture.
    if (!await ext.permissions.request({ origins: [`${JULIET}/*`] })) throw HangarErrors.create('HEJ_PERMISSION_SITE_DENIED');
    const tabs = await ext.tabs.query({ url: `${JULIET}/*` });
    $('tab').replaceChildren();
    for (const tab of tabs) { const option = document.createElement('option'); option.value = tab.id; option.textContent = tab.title || JULIET; $('tab').append(option); }
    if (!tabs.length) { const option = document.createElement('option'); option.value = ''; option.textContent = 'Aucun onglet Juliet ouvert'; $('tab').append(option); }
    controls(); status(tabs.length ? 'Onglet Juliet détecté.' : 'Ouvrez juliet.sibylla.fr, connectez-vous, puis relancez la détection.');
  } catch (error) { showError(error, 'HEJ_CONNECTION_TAB_UNAVAILABLE'); }
  finally { busy = false; controls(); }
  if (report && $('tab').value) await compare();
};
$('tab').onchange = () => { invalidate(); if (report) compare(); };
$('compare').onclick = compare;
$('ack').onchange = controls;
$('file').onchange = async () => {
  const file = $('file').files[0]; if (!file) return;
  // Allow selecting the same file again after a live export replaces the report.
  $('file').value = '';
  invalidate(); report = undefined; controls(); const current = generation;
  try {
    if (file.size > HangarSync.MAX_BYTES) throw HangarErrors.create('HEJ_EXPORT_SIZE');
    const text = await file.text(); if (current !== generation) return;
    await loadReport(JSON.parse(text.replace(/^\uFEFF/, '')));
  } catch (error) { showError(error, error instanceof SyntaxError ? 'HEJ_EXPORT_JSON' : 'HEJ_EXPORT_INVALID'); }
};
$('automatic').onchange = async () => {
  try { await ext.storage.local.set({ compareAfterExport: $('automatic').checked }); }
  catch { showError(null, 'HEJ_STORAGE_UNAVAILABLE'); }
};
$('apply').onclick = async () => {
  if (busy || !plan?.additions.length || !snapshot?.canWrite || !$('ack').checked) return;
  busy = true; controls(); const approved = plan, before = snapshot, tabId = target;
  const current = generation;
  const reviewedReport = report;
  let added = 0;
  const created = [];
  try {
    // Firefox data consent is separate from site access, and requested at this click.
    if (ext.runtime.getBrowserInfo && !await ext.permissions.request({ data_collection: ['websiteContent', 'personallyIdentifyingInfo'] }))
      throw HangarErrors.create('HEJ_PERMISSION_DATA_DENIED');
    await navigator.locks.request('hangarexportjson-juliet-sync', { ifAvailable: true }, async (lock) => {
    if (!lock) throw HangarErrors.create('HEJ_SYNC_BUSY');
    status('Vérification du hangar avant synchronisation…');
    const fresh = await execute(tabId, 'snapshot');
    if (HangarSync.fingerprint(fresh) !== HangarSync.fingerprint(before))
      throw HangarErrors.create('HEJ_SYNC_STALE');
    // Stop at the first uncertain write; never retry automatically after a timeout.
    for (const row of approved.additions) {
      if (current !== generation) throw HangarErrors.create('HEJ_EXPORT_REPLACED');
      status(`Synchronisation : ${added + 1} / ${approved.additions.length}…`);
      const response = await execute(tabId, 'add', { accountId: before.accountId, key: crypto.randomUUID(), modelId: row.modelId, callsign: row.callsign });
      created.push(response.saved);
      added++;
    }
    status(`${added} exemplaire(s) ajouté(s). Lecture de vérification…`);
    const verified = await execute(tabId, 'snapshot');
    if (current !== generation) throw HangarErrors.create('HEJ_EXPORT_REPLACED');
    if (verified.accountId !== before.accountId || created.some((saved) => !verified.hangar.some((item) =>
        item.id === saved.id && item.shipModelId === saved.shipModelId && item.origin === saved.origin && item.callsign === saved.callsign)))
      throw HangarErrors.create('HEJ_SYNC_READBACK');
    snapshot = verified; plan = HangarSync.compare(reviewedReport, snapshot.models, snapshot.hangar); render();
    status(`${added} exemplaire(s) ajouté(s). ${plan.additions.length} encore manquant(s) après vérification. Actualisez le hangar ouvert dans Juliet.`);
    });
  } catch (error) { invalidate(); status(`${added} ajout(s) confirmé(s). ${HangarErrors.format(error)}` +
      (error.uncertain ? ' Une requête interrompue peut avoir été enregistrée : comparez à nouveau avant toute reprise.' : ''), true); }
  finally { busy = false; $('ack').checked = false; controls(); }
};
ext.storage.onChanged.addListener((changes, area) => {
  if (area !== 'session' || !changes.latestReportRevision) return;
  // An incoming export invalidates consent, including during an in-flight apply.
  if (busy) { report = undefined; invalidate(); showError(null, 'HEJ_EXPORT_REPLACED'); return; }
  (async () => {
    const value = changes.latestReport?.newValue || (await ext.storage.session.get('latestReport')).latestReport;
    await loadReport(value);
  })().catch((error) => showError(error, 'HEJ_STORAGE_UNAVAILABLE'));
});
(async () => {
  try {
    const preferences = await ext.storage.local.get('compareAfterExport'); $('automatic').checked = preferences.compareAfterExport === true;
    const latest = await ext.storage.session.get('latestReport');
    if (latest.latestReport) await loadReport(latest.latestReport);
    if (await ext.permissions.contains({ origins: [`${JULIET}/*`] })) {
      const tabs = await ext.tabs.query({ url: `${JULIET}/*` });
      if (tabs.length) {
        $('tab').replaceChildren(); for (const tab of tabs) { const option = document.createElement('option'); option.value = tab.id; option.textContent = tab.title || JULIET; $('tab').append(option); }
        controls(); if (report) await compare();
      }
    }
  } catch (error) { showError(error, 'HEJ_STORAGE_UNAVAILABLE'); }
})();
