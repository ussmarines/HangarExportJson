'use strict';
if (!globalThis.HangarSync && typeof importScripts === 'function') importScripts('errors.js', 'journal.js', 'sync-core.js');
const ext = globalThis.browser || globalThis.chrome;
const session = ext.storage.session;
const tabKey = id => 'rsiTab' + id;
ext.tabs.onRemoved.addListener(id => session.remove(tabKey(id)));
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
  const logged = await HangarJournal.append(events).then(() => true, () => false);
  return navigator.locks.request('hej-scan', async () => {
    const { attempt } = await session.get('attempt');
    if (attempt?.revision !== revision) return { obsolete: true };
    const time = Date.now();
    const success = report && !report.errors.length;
    const state = { attempt: { revision, time, status: success ? 'ok' : 'failed' } };
    if (success) Object.assign(state, { latestReport: report, latestReportRevision: revision, latestTime: time });
    await session.set(state);
    return { stored: !!success, logged };
  });
}
// Keep completed scans available even if the toolbar popup loses focus.
ext.runtime.onMessage.addListener((message, sender, respond) => {
  if (sender.id !== ext.runtime.id || !sender.tab ||
      !/^https:\/\/robertsspaceindustries\.com\/(en\/)?account\/pledges(?:[?#]|$)/.test(sender.url || '')) return;
  if (message?.type === 'RSI_REGISTER') {
    session.set({ [tabKey(sender.tab.id)]: true }).then(() => respond(true), () => respond(false));
  } else if (message?.type === 'RSI_RESULT') {
    finish(message).then(respond, () => respond({ failed: true }));
  } else return;
  return true;
});
