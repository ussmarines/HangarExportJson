/* Executed in the isolated world of an explicitly selected Juliet tab.
 * No cookie inspection, page-world bridge or token returned to extension storage. */
(function (root) {
  'use strict';
  async function julietRequest(expectedOrigin, operation, input) {
    // This function is serialized by scripting.executeScript: keep it self-contained.
    const webOrigin = 'https://juliet.sibylla.fr', apiOrigin = 'https://api.juliet.sibylla.fr';
    let writeStarted = false;
    const fail = (code, details = {}) => { throw Object.assign(new Error(code), { code, ...details }); };
    const httpCode = (status) => status === 401 ? 'HEJ_AUTH_REQUIRED' : status === 403 ? 'HEJ_ACCESS_DENIED' :
      status === 429 ? 'HEJ_NETWORK_RATE_LIMITED' : status === 410 ? 'HEJ_CONTRACT_API_UNAVAILABLE' : status >= 500 ? 'HEJ_NETWORK_SERVER' : 'HEJ_CONTRACT_HTTP';
    function authorize(session) {
      if (session?.accountId === null || session?.accountId === '') fail('HEJ_AUTH_REQUIRED');
      if (typeof session?.accountId !== 'string' || !Array.isArray(session.capabilities) ||
          !session.capabilities.every((v) => typeof v === 'string') || !Array.isArray(session.enabledModules) ||
          !session.enabledModules.every((v) => typeof v === 'string') || typeof session.rsiVerified !== 'boolean') fail('HEJ_AUTH_SESSION_INVALID');
      if (session.rsiVerified === false) fail('HEJ_ACCESS_RSI_REQUIRED');
      if (session.accessCategory === 'public' ||
          !['catalog.read', 'hangars.read', 'hangars.write.own'].every((cap) => session.capabilities.includes(cap)))
        fail('HEJ_ACCESS_DENIED');
      if (!['catalog', 'hangars'].every((mod) => session.enabledModules.includes(mod))) fail('HEJ_ACCESS_MODULE_DISABLED');
    }
    try {
      if (expectedOrigin !== webOrigin || location.origin !== webOrigin || !['snapshot', 'add', 'remove'].includes(operation))
        fail('HEJ_CONNECTION_TAB_CHANGED');
      async function request(path, init = {}) {
        if (init.method === 'POST' || init.method === 'DELETE') writeStarted = true;
        const response = await fetch(apiOrigin + path, { ...init, credentials: 'include', mode: 'cors', redirect: 'error',
          signal: AbortSignal.timeout(15000), headers: { Accept: 'application/json', ...init.headers } });
        // Authentication refusals remain explicit even when a proxy returns HTML.
        if (!/^application\/(?:json|problem\+json)(?:\s*;|$)/i.test(response.headers.get('content-type') || ''))
          fail(response.ok ? 'HEJ_CONTRACT_RESPONSE' : httpCode(response.status), { httpStatus: response.status });
        if (!response.body) fail('HEJ_CONTRACT_RESPONSE', { httpStatus: response.status });
        const reader = response.body.getReader(), decoder = new TextDecoder();
        let text = '', bytes = 0;
        try {
          for (;;) {
            const { done, value } = await reader.read(); if (done) break;
            bytes += value.byteLength;
            if (bytes > 5 * 1024 * 1024) fail('HEJ_CONTRACT_RESPONSE_LIMIT');
            text += decoder.decode(value, { stream: true });
          }
          text += decoder.decode();
        } finally { await reader.cancel().catch(() => {}); }
        let data;
        try { data = JSON.parse(text); }
        catch { fail(response.ok ? 'HEJ_CONTRACT_RESPONSE' : httpCode(response.status), { httpStatus: response.status }); }
        if (!response.ok) {
          const serverCode = typeof data?.code === 'string' && /^[A-Z][A-Z0-9_]{0,79}$/.test(data.code) ? data.code : undefined;
          const code = response.status === 403 && serverCode === 'CSRF_INVALID' ? 'HEJ_AUTH_CSRF' :
            response.status === 403 && serverCode === 'RSI_VERIFICATION_REQUIRED' ? 'HEJ_ACCESS_RSI_REQUIRED' : httpCode(response.status);
          fail(code, { httpStatus: response.status, serverCode });
        }
        return data;
      }
      const session = await request('/api/v1/session');
      authorize(session);
      if (operation !== 'snapshot') {
        if (session.accountId !== input?.accountId) fail('HEJ_AUTH_ACCOUNT_CHANGED');
        if (typeof session.csrfToken !== 'string' || !session.csrfToken) fail('HEJ_AUTH_SESSION_INVALID');
        if (operation === 'remove') {
          if (!/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i.test(input.id) ||
              !Number.isSafeInteger(input.version) || input.version < 1) fail('HEJ_SYNC_STALE');
          const receipt = await request('/api/v1/hangar/me/' + input.id, { method: 'DELETE',
            headers: { 'Content-Type': 'application/json', 'x-csrf-token': session.csrfToken, 'idempotency-key': input.key },
            body: JSON.stringify({ version: input.version }) });
          if (receipt?.deleted !== true || receipt.id !== input.id) fail('HEJ_DELETE_RECEIPT');
          return { ok: true };
        }
        const saved = await request('/api/v1/hangar/me', { method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-csrf-token': session.csrfToken, 'idempotency-key': input.key },
          body: JSON.stringify({ shipModelId: input.modelId, origin: 'pledge', details: { callsign: input.callsign ?? null } }) });
        if (!saved || typeof saved.id !== 'string' || !saved.id || saved.ownerId !== session.accountId ||
            saved.shipModelId !== input.modelId || saved.origin !== 'pledge' || saved.callsign !== (input.callsign ?? null) ||
            !Number.isSafeInteger(saved.version) || saved.version < 1)
          fail('HEJ_CONTRACT_RECEIPT');
        return { ok: true, saved };
      }
      async function pages(path) {
        const rows = [], ids = new Set();
        let total;
        for (let page = 0; page < 101; page++) {
          const result = await request(`${path}${path.includes('?') ? '&' : '?'}limit=100&offset=${rows.length}&q=`);
          if (!Array.isArray(result?.data) || !Number.isSafeInteger(result.page?.total) || result.page.total < 0 ||
              result.page.total > 10000 || result.data.length > 100 ||
              total !== undefined && total !== result.page.total)
            fail('HEJ_CONTRACT_PAGINATION');
          total = result.page.total;
          for (const row of result.data) {
            if (!row || typeof row.id !== 'string' || !row.id || ids.has(row.id)) fail('HEJ_CONTRACT_PAGINATION');
            ids.add(row.id); rows.push(row);
          }
          if (rows.length === total) return rows;
          if (!result.data.length || rows.length > total) fail('HEJ_CONTRACT_PAGINATION');
        }
        fail('HEJ_CONTRACT_PAGINATION');
      }
      const models = await pages('/api/v1/catalog/models');
      const hangar = await pages('/api/v1/hangar/me?origin=all');
      if (hangar.some((h) => h.ownerId !== session.accountId)) fail('HEJ_CONTRACT_OWNER');
      const after = await request('/api/v1/session');
      authorize(after);
      if (after.accountId !== session.accountId) fail('HEJ_AUTH_ACCOUNT_CHANGED');
      return { ok: true, accountId: session.accountId, displayName: session.discordName || session.accountId,
        models, hangar };
    } catch (error) {
      const code = typeof error.code === 'string' && /^HEJ_[A-Z_]+$/.test(error.code) ? error.code : (error.name === 'TimeoutError' ? 'HEJ_NETWORK_TIMEOUT' :
        error instanceof SyntaxError ? 'HEJ_CONTRACT_RESPONSE' : 'HEJ_NETWORK_UNAVAILABLE');
      return { ok: false, code, httpStatus: error.httpStatus, serverCode: error.serverCode,
        uncertain: writeStarted && !(error.httpStatus >= 400 && error.httpStatus < 500) };
    }
  }
  if (typeof module !== 'undefined') module.exports = julietRequest;
  else root.julietRequest = julietRequest;
})(globalThis);
