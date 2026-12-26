(function () {
  'use strict';
  const api = globalThis.HangarExportJson;
  const ext = globalThis.browser || globalThis.chrome;
  let controller, activeRevision;
  ext.runtime.sendMessage({ type: 'RSI_REGISTER' }).catch(() => {});
  ext.runtime.onMessage.addListener((message, sender, respond) => {
    if (sender.id !== ext.runtime.id || (sender.tab && sender.url !== ext.runtime.getURL('sync.html')) ||
        !/^\/(en\/)?account\/pledges$/.test(location.pathname)) return;
    if (message.type === 'RSI_PING') respond(true);
    if (message.type === 'RSI_CANCEL' && activeRevision === message.revision) {
      controller?.abort(); respond(true);
    }
    if (message.type === 'RSI_SCAN') {
      if (controller) return respond({ code: 'HEJ_SYNC_BUSY' });
      run(message.revision).then(respond, () => respond({ code: 'HEJ_EXPORT_FAILED' }));
      return true;
    }
  });
  async function run(revision) {
    activeRevision = revision;
    controller = new AbortController();
    const { signal } = controller;
    let totalBytes = 0;
    const start = Date.now();
    const overallTimer = setTimeout(() => controller?.abort('TIME_LIMIT'), api.LIMITS.duration);
    try {
      const output = await api.collect({
        signal,
        progress: (page, entries, total) => {
          ext.runtime.sendMessage({ type: 'RSI_PROGRESS', revision, page, entries, total }).catch(() => {});
        },
        load: async (page) => {
          if (page > 1)
            await new Promise((resolve, reject) => {
              const onAbort = () => {
                clearTimeout(timer);
                reject(new DOMException('Cancelled', 'AbortError'));
              };
              const timer = setTimeout(() => {
                signal.removeEventListener('abort', onAbort);
                resolve();
              }, api.LIMITS.delay);
              signal.addEventListener('abort', onAbort, { once: true });
            });
          signal.throwIfAborted();
          const url = new URL(api.BASE);
          url.searchParams.set('page', page);
          url.searchParams.set('pagesize', '10');
          const request = new AbortController();
          const abort = () => request.abort();
          signal.addEventListener('abort', abort, { once: true });
          const timer = setTimeout(
            abort,
            Math.min(api.LIMITS.timeout, api.LIMITS.duration - (Date.now() - start)),
          );
          try {
            const response = await fetch(url, {
              method: 'GET',
              credentials: 'same-origin',
              redirect: 'error',
              signal: request.signal,
            });
            if (!response.ok)
              throw new Error(response.status === 429 ? 'RATE_LIMITED' : 'HTTP_ERROR');
            if (!response.headers.get('content-type')?.includes('text/html'))
              throw new Error('UNEXPECTED_RESPONSE');
            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let html = '',
              bytes = 0;
            try {
              for (;;) {
                const { done, value } = await reader.read();
                if (done) break;
                bytes += value.byteLength;
                totalBytes += value.byteLength;
                if (bytes > api.LIMITS.bytes || totalBytes > api.LIMITS.totalBytes)
                  throw new Error('RESPONSE_LIMIT');
                html += decoder.decode(value, { stream: true });
              }
              html += decoder.decode();
            } finally {
              await reader.cancel().catch(() => {});
            }
            // Read only sanitized, detached nodes. Never attach fetched markup to the page.
            return api.parse(HangarRsiHtml.parse(html), page);
          } catch (error) {
            if (request.signal.aborted && !signal.aborted) throw new Error('REQUEST_TIMEOUT');
            throw error;
          } finally {
            clearTimeout(timer);
            signal.removeEventListener('abort', abort);
          }
        },
      });
      signal.throwIfAborted();
      const result = await ext.runtime.sendMessage({ type: 'RSI_RESULT', revision, report: output }).catch(() => null);
      if (result?.obsolete) return { code: 'HEJ_EXPORT_REPLACED' };
      return { stored: !!result?.stored, failed: !result?.logged, report: result?.stored ? undefined : output };
    } catch {
      const code = !signal.aborted ? 'HEJ_EXPORT_FAILED' :
        signal.reason === 'TIME_LIMIT' ? 'HEJ_EXPORT_TIME_LIMIT' : 'HEJ_EXPORT_CANCELLED';
      const result = await ext.runtime.sendMessage({ type: 'RSI_RESULT', revision, code }).catch(() => null);
      return { code, logged: result?.logged };
    } finally {
      clearTimeout(overallTimer);
      controller = null;
      activeRevision = undefined;
    }
  }
})();
