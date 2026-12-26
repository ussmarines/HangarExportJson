'use strict';
if (!globalThis.HangarSync && typeof importScripts === 'function') importScripts('errors.js', 'journal.js', 'sync-core.js');
const ext = globalThis.browser || globalThis.chrome;
const session = ext.storage.session;
const tabKey = id => 'rsiTab' + id;
// The badge is global so changing the active browser tab keeps the same progress.
async function publish(attempt, extra = {}) {
  const running = attempt.status === 'running';
  const ok = attempt.status === 'ok';
  const cancelled = attempt.code === 'HEJ_EXPORT_CANCELLED';
  const progressText = attempt.total ? Math.floor(100 * (attempt.page - 1) / attempt.total) + '%' :
    attempt.page ? 'P' + attempt.page : '…';
  const text = running ? progressText : ok ? 'OK' : cancelled ? '' : '!';
  const title = running ? (attempt.page ? 'Analyse RSI · page ' + attempt.page + (attempt.total ? '/' + attempt.total : '') + ' · ' + attempt.entries + ' entrées lues' : 'Recherche du hangar RSI…')
    : ok ? 'Analyse RSI terminée' : cancelled ? 'Analyse annulée' : 'Analyse RSI interrompue';
  await session.set({ ...extra, attempt });
  await Promise.allSettled([
    ext.action.setBadgeBackgroundColor({ color: running ? '#155876' : ok ? '#09654f' : '#9d401c' }),
    ext.action.setBadgeText({ text }), ext.action.setTitle({ title })
  ]);
}
const locked = fn => navigator.locks.request('hej-scan', async () => fn((await session.get('attempt')).attempt));
function progress({ revision, page, entries, total }, tabId) {
  return locked(async attempt => {
    if (attempt?.status !== 'running' || attempt.revision !== revision || attempt.tabId !== tabId ||
        !Number.isInteger(page) || page <= (attempt.page || 0) || !Number.isInteger(entries) || entries < 0) return;
    await publish({ ...attempt, page, entries, total: Number.isSafeInteger(total) && total >= page ? total : null });
    await HangarJournal.append([HangarJournal.entry('Analyse RSI', 'RSI_COLLECTION', 'PAGE', 'Lecture RSI', 'info', { page })]);
  });
}
async function findHangars() {
  // A new document can finish registration just after the popup opens.
  for (const delay of [0, 150, 450, 800]) {
    if (delay) await new Promise(resolve => setTimeout(resolve, delay));
    const tabs = await ext.tabs.query({});
    const keys = await ext.storage.session.get(tabs.map(tab => 'rsiTab' + tab.id));
    const candidates = tabs.filter(tab => keys['rsiTab' + tab.id]);
    const matches = await Promise.all(candidates.map(async tab =>
      await ext.tabs.sendMessage(tab.id, { type: 'RSI_PING' }, { frameId: 0 }).catch(() => false) ? tab.id : null));
    const ids = matches.filter(id => id !== null);
    if (ids.length) return ids;
  }
  return [];
}

async function start(revision) {
  const accepted = await locked(async attempt => {
    if (attempt?.status === 'running') return false;
    await publish({ revision, time: Date.now(), status: 'running' });
    return true;
  });
  if (!accepted) return { code: 'HEJ_SYNC_BUSY' };
  try {
    const ids = await findHangars();
    if (ids.length !== 1) throw new Error();
    const tabId = ids[0];
    await locked(attempt => publish({ ...attempt, tabId }));
    const result = await ext.tabs.sendMessage(tabId, { type: 'RSI_SCAN', revision }, { frameId: 0 });
    if (!result) throw new Error();
    if (!result.stored && !result.logged) await interrupt({ revision });
    return result;
  } catch {
    return (await interrupt({ revision })) || { code: 'HEJ_RSI_TAB', logged: true };
  }
}
function interrupt({ revision, tabId }) {
  return locked(async attempt => {
    if (attempt?.status !== 'running' || (revision ? attempt.revision !== revision : attempt.tabId !== tabId)) return;
    const code = 'HEJ_RSI_TAB';
    await publish({ ...attempt, status: 'failed', code });
    const error = HangarErrors.create(code);
    await HangarJournal.append([HangarJournal.entry('Analyse RSI', error.family, code, error.message, 'error')]);
    return { code, logged: true };
  });
}
ext.tabs.onRemoved.addListener(tabId => {
  session.remove(tabKey(tabId));
  interrupt({ tabId }).catch(() => {});
});

async function finish(message) {
  const { revision, report } = message;
  const events = [];
  const event = (...args) => events.push(HangarJournal.entry('Analyse RSI', ...args));
  if (report) {
    HangarSync.validate(report, true);
    for (const issue of report.errors) {
      const detail = HangarErrors.collection(issue.code);
      event(detail.family, issue.code, detail.message, 'error', { page: issue.page });
    }
    const counts = new Map();
    for (const { reason } of report.unresolved) counts.set(reason, (counts.get(reason) || 0) + 1);
    for (const [reason, count] of counts) event('RSI_COLLECTION', reason, 'Éléments à vérifier', 'warning', { count });
    event('EXPORT', 'SCAN_DONE', report.errors.length ? 'Analyse partielle' : 'Analyse terminée',
      report.errors.length ? 'warning' : 'info', { count: report.fleet.reduce((s,g) => s + g.quantity, 0),
        unresolved: report.unresolved.length, warnings: report.warnings.length });
  } else {
    const error = HangarErrors.create(message.code);
    event(error.family, error.code, error.message, 'error');
  }
  return locked(async attempt => {
    if (attempt?.status !== 'running' || attempt.revision !== revision || attempt.tabId !== message.tabId) return { obsolete: true };
    const logged = await HangarJournal.append(events).then(() => true, () => false);
    const time = Date.now();
    const success = report && !report.errors.length;
    const state = {};
    if (success) Object.assign(state, { latestReport: report, latestReportRevision: revision, latestTime: time });
    await publish({ revision, time, status: success ? 'ok' : 'failed', code: message.code || null }, state);
    return { stored: !!success, logged };
  });
}
// Keep completed scans available even if the toolbar popup loses focus.
ext.runtime.onMessage.addListener((message, sender, respond) => {
  if (sender.id !== ext.runtime.id) return;
  if (sender.url === ext.runtime.getURL('sync.html')) {
    if (message.type === 'RSI_START') {
      start(message.revision).then(respond, () => respond({ code: 'HEJ_STORAGE_UNAVAILABLE' }));
    } else if (message.type === 'RSI_SEEN') {
      locked(async attempt => {
        if (attempt?.status === 'running' || attempt?.revision !== message.revision) return;
        await ext.action.setBadgeText({ text: '' });
        await ext.action.setTitle({ title: ext.runtime.getManifest().action.default_title });
      }).then(() => respond(true), () => respond(false));
    } else return;
    return true;
  }
  if (!sender.tab ||
      !/^https:\/\/robertsspaceindustries\.com\/(en\/)?account\/pledges(?:[?#]|$)/.test(sender.url || '')) return;
  if (message?.type === 'RSI_REGISTER') {
    session.set({ [tabKey(sender.tab.id)]: true }).then(() => respond(true), () => respond(false));
  } else if (message?.type === 'RSI_PROGRESS') {
    progress(message, sender.tab.id).then(() => respond(true), () => respond(false));
  } else if (message?.type === 'RSI_RESULT') {
    finish({ ...message, tabId: sender.tab.id }).then(respond, () => respond({ failed: true }));
  } else return;
  return true;
});
