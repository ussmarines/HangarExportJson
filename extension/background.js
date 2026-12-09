'use strict';
if (!globalThis.HangarSync && typeof importScripts === 'function') importScripts('errors.js', 'sync-core.js');
const ext = globalThis.browser || globalThis.chrome;
async function openSync() {
  const url = ext.runtime.getURL('sync.html');
  const tabs = await ext.tabs.query({ url });
  if (tabs.length) return ext.tabs.update(tabs[0].id, { active: true });
  return ext.tabs.create({ url });
}
ext.action.onClicked.addListener(() => { openSync().catch(() => {}); });
ext.runtime.onMessage.addListener((message, sender, respond) => {
  if (sender.id !== ext.runtime.id || message?.type !== 'HANGAR_EXPORT_READY' ||
      !sender.tab || !/^https:\/\/robertsspaceindustries\.com\/(en\/)?account\/pledges(?:\?|$)/.test(sender.url || '')) return;
  (async () => {
    HangarSync.validate(message.report);
    await ext.storage.session.set({ latestReport: message.report, latestReportRevision: crypto.randomUUID() });
    const { compareAfterExport } = await ext.storage.local.get('compareAfterExport');
    if (message.open === true || compareAfterExport === true) await openSync();
    return { ok: true };
  })().then(respond, (error) => respond({ ok: false, code: error.code || 'HEJ_EXPORT_TRANSFER' }));
  return true;
});
