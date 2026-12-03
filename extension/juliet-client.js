/* Executed in the isolated world of an explicitly selected Juliet tab.
 * No cookie inspection, page-world bridge or token returned to extension storage. */
(function (root) {
  'use strict';
  async function julietRequest(expectedOrigin, operation, input) {
    try {
      if (location.origin !== expectedOrigin || !['snapshot', 'add'].includes(operation))
        throw new Error('Onglet Juliet remplacé. Recommencez la comparaison.');
      async function request(path, init = {}) {
        const response = await fetch(path, { ...init, credentials: 'same-origin', redirect: 'error',
          signal: AbortSignal.timeout(15000), headers: { Accept: 'application/json', ...init.headers } });
        if (!/^application\/(?:json|problem\+json)(?:\s*;|$)/i.test(response.headers.get('content-type') || ''))
          throw new Error('Réponse inattendue. Connectez-vous dans Juliet puis recommencez.');
        const reader = response.body.getReader(), decoder = new TextDecoder();
        let text = '', bytes = 0;
        try {
          for (;;) {
            const { done, value } = await reader.read(); if (done) break;
            bytes += value.byteLength;
            if (bytes > 5 * 1024 * 1024) throw new Error('Réponse Juliet trop volumineuse.');
            text += decoder.decode(value, { stream: true });
          }
          text += decoder.decode();
        } finally { await reader.cancel().catch(() => {}); }
        const data = JSON.parse(text);
        if (!response.ok) throw new Error(`Juliet : ${typeof data?.code === 'string' ? data.code : response.status}. Rechargez la comparaison avant de réessayer.`);
        return data;
      }
      const session = await request('/api/v1/session');
      if (typeof session.accountId !== 'string' || !Array.isArray(session.capabilities))
        throw new Error('Session Juliet invalide. Reconnectez-vous.');
      if (operation === 'add') {
        if (session.accountId !== input.accountId || typeof session.csrfToken !== 'string' ||
            !session.capabilities.includes('hangars.write.own'))
          throw new Error('Compte ou droits Juliet modifiés. Rechargez la comparaison.');
        const saved = await request('/api/v1/hangar/me', { method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-csrf-token': session.csrfToken, 'idempotency-key': input.key },
          body: JSON.stringify({ shipModelId: input.modelId, origin: 'pledge', details: { callsign: input.callsign ?? null } }) });
        if (!saved || typeof saved.id !== 'string' || !saved.id || saved.ownerId !== session.accountId ||
            saved.shipModelId !== input.modelId || saved.origin !== 'pledge' || saved.callsign !== (input.callsign ?? null) ||
            !Number.isSafeInteger(saved.version) || saved.version < 1)
          throw new Error('Réponse d’ajout Juliet invalide. Vérifiez le hangar et rechargez la comparaison avant de reprendre.');
        return { ok: true, saved };
      }
      async function pages(path) {
        const rows = [], ids = new Set();
        let total;
        for (let page = 0; page < 101; page++) {
          const result = await request(`${path}${path.includes('?') ? '&' : '?'}limit=100&offset=${rows.length}&q=`);
          if (!Array.isArray(result.data) || !Number.isSafeInteger(result.page?.total) || result.page.total < 0 ||
              result.page.total > 10000 || result.data.length > 100 ||
              total !== undefined && total !== result.page.total)
            throw new Error('Pagination Juliet incomplète ou modifiée. Rechargez la comparaison.');
          total = result.page.total;
          for (const row of result.data) {
            if (!row || typeof row.id !== 'string' || ids.has(row.id)) throw new Error('Pagination Juliet répétée.');
            ids.add(row.id); rows.push(row);
          }
          if (rows.length === total) return rows;
          if (!result.data.length || rows.length > total) throw new Error('Pagination Juliet incomplète.');
        }
        throw new Error('Limite de pagination Juliet atteinte.');
      }
      const models = await pages('/api/v1/catalog/models');
      const hangar = await pages('/api/v1/hangar/me?origin=all');
      if (hangar.some((h) => h.ownerId !== session.accountId)) throw new Error('Propriétaire du hangar inattendu.');
      const after = await request('/api/v1/session');
      if (after.accountId !== session.accountId) throw new Error('Compte Juliet modifié pendant la lecture.');
      return { ok: true, accountId: session.accountId, displayName: session.discordName || session.accountId,
        canWrite: session.capabilities.includes('hangars.write.own'), models, hangar };
    } catch (error) {
      return { ok: false, error: error.name === 'TimeoutError' ? 'Juliet ne répond pas. Rechargez la comparaison.' : error.message };
    }
  }
  if (typeof module !== 'undefined') module.exports = julietRequest;
  else root.julietRequest = julietRequest;
})(globalThis);
