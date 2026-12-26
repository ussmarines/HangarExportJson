'use strict';
globalThis.HangarJournal = (() => {
  const api = globalThis.browser || globalThis.chrome;
  function entry(business, family, code, reason, level = 'info', details = {}) {
    const event = { time: new Date().toISOString(), version: api.runtime.getManifest().version,
      level, family, business, code, reason };
    for (const key of ['page','count','warnings','unresolved','added','removed','httpStatus','serverCode','uncertain']) {
      if (details[key] !== undefined) event[key] = details[key];
    }
    return event;
  }
  function append(events) {
    return navigator.locks.request('hej-journal', async () => {
      const { journal = [] } = await api.storage.local.get('journal');
      await api.storage.local.set({ journal: [...events].reverse().concat(journal).slice(0, 500) });
    });
  }
  return { entry, append };
})();
