/* Pure comparison logic shared by the extension and synthetic tests. */
(function (root) {
  'use strict';
  const errors = typeof module !== 'undefined' ? require('./errors.js') : root.HangarErrors;
  const MAX_BYTES = 2 * 1024 * 1024;
  const MAX_ROWS = 1000;
  const record = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
  const label = (v, max = 200) => typeof v === 'string' && v.trim().length > 0 && v.length <= max;
  const name = (v) => v === null || (typeof v === 'string' && v.length <= 100);
  const normalize = (v) => v.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const aliases = new Map(Object.entries({
    '350rracer': '350r', idrispfrigate: 'idrisp', idrismfrigate: 'idrism', novatank: 'nova',
    dragonflystarkittenedition: 'dragonflystarkitten',
    carrackexpeditionwithpiscesexpedition: 'carrackexpeditionwc8x',
  }));
  function modelName(value) {
    const key = normalize(value);
    return aliases.get(key) || key;
  }
  function validate(report, local = false) {
    const invalid = () => { throw errors.create('HEJ_EXPORT_INVALID'); };
    if (new TextEncoder().encode(JSON.stringify(report)).length > (local ? 32 * 1024 * 1024 : MAX_BYTES))
      throw errors.create(local ? 'HEJ_EXPORT_INVALID' : 'HEJ_LIMIT_BYTES');
    if (!record(report) || report.format !== 'HangarExportJson' || report.version !== 2 ||
        typeof report.complete !== 'boolean' || !Array.isArray(report.fleet) ||
        !Array.isArray(report.warnings) || !report.warnings.every((v) => typeof v === 'string') ||
        !Array.isArray(report.errors) || !Array.isArray(report.unresolved) || !record(report.inclusionRules) ||
        !['revision', 'quantityPolicy', 'source'].every((k) => typeof report.inclusionRules[k] === 'string')) invalid();
    const positive = (v) => Number.isSafeInteger(v) && v > 0;
    if (!report.errors.every((v) => record(v) && positive(v.page) && typeof v.code === 'string') ||
        !report.unresolved.every((v) => record(v) && positive(v.page) && positive(v.entry) && typeof v.reason === 'string' &&
          (v.model === undefined || v.model === null || label(v.model)) &&
          (v.parentModel === undefined || label(v.parentModel)))) invalid();
    let count = 0;
    for (const group of report.fleet) {
      if (!record(group) || !label(group.model) || !label(group.manufacturer) ||
          !['ship', 'vehicle'].includes(group.category) || !positive(group.quantity) ||
          !Array.isArray(group.instances) || group.quantity !== group.instances.length) invalid();
      count += group.quantity;
      if (count > 10004) invalid(); // 10 000 observed items plus four included models
      if (!local && count > MAX_ROWS) throw errors.create('HEJ_LIMIT_ROWS');
      if (!local && group.model.length > 160) throw errors.create('HEJ_LIMIT_MODEL');
      for (const item of group.instances) {
        if (!record(item) || !(item.customName === null || typeof item.customName === 'string' && item.customName.length <= 200) || !['pledge', 'included'].includes(item.source)) invalid();
        if (!local && !name(item.customName)) throw errors.create('HEJ_LIMIT_NAME');
        if (item.source === 'pledge' ? item.includedWith !== null :
            !Array.isArray(item.includedWith) || !item.includedWith.length || !item.includedWith.every((v) =>
              record(v) && label(v.model) && (v.customName === null || typeof v.customName === 'string' && v.customName.length <= 200))) invalid();
      }
    }
    return report;
  }
  function compare(report, models, hangar) {
    validate(report);
    if (!Array.isArray(models) || !Array.isArray(hangar) || models.length > 10000 || hangar.length > 10000 ||
        !models.every((m) => record(m) && label(m.id) && label(m.name) && typeof m.active === 'boolean' &&
          record(m.manufacturer) && label(m.manufacturer.name) && label(m.manufacturer.code)) ||
        !hangar.every((h) => record(h) && label(h.id) && label(h.shipModelId) &&
          ['pledge', 'in_game'].includes(h.origin) && name(h.callsign)))
      throw errors.create('HEJ_CONTRACT_RESPONSE');
    const rows = [];
    const catalogue = new Map();
    for (const model of models) {
      if (!model.active) continue;
      const key = modelName(model.name);
      if (!key) continue;
      for (const maker of [model.manufacturer.code, model.manufacturer.name].map(normalize)) {
        if (!maker) continue;
        const pair = key + '/' + maker;
        if (!catalogue.has(pair)) catalogue.set(pair, new Set());
        catalogue.get(pair).add(model);
      }
    }
    for (const group of report.fleet) {
      const suffix = group.manufacturer.match(/^(.*?)\s*\(([^()]+)\)$/);
      const makers = (suffix ? [suffix[1], suffix[2]] : [group.manufacturer]).map(normalize);
      const key = modelName(group.model);
      const matches = new Set(makers.flatMap(maker => [...(catalogue.get(key + '/' + maker) || [])]));
      const modelId = matches.size === 1 ? matches.values().next().value.id : null;
      for (const item of group.instances) rows.push({
        model: group.model, callsign: item.customName,
        source: item.source, includedWith: item.includedWith,
        modelId,
        state: modelId ? 'missing' : 'unresolved',
      });
    }
    // Reverse insertion makes pop() consume the first possession in API order.
    const remaining = new Set(hangar.filter(h => h.origin === 'pledge'));
    function reserve(key, exact) {
      const buckets = new Map();
      for (const h of [...remaining].reverse()) {
        const id = key(h.shipModelId, h.callsign);
        if (!buckets.has(id)) buckets.set(id, []);
        buckets.get(id).push(h);
      }
      for (const row of rows) {
        if (row.state !== 'missing') continue;
        const hit = buckets.get(key(row.modelId, row.callsign))?.pop();
        if (!hit) continue;
        remaining.delete(hit);
        row.state = exact ? 'present' : 'name-difference';
        if (!exact) row.julietCallsign = hit.callsign;
      }
    }
    reserve((id, callsign) => JSON.stringify([id, callsign]), true);
    reserve(id => id, false);
    return { rows, extras: [...remaining], additions: rows.filter(r => r.state === 'missing') };
  }
  function fingerprint(snapshot) {
    return JSON.stringify({ accountId: snapshot.accountId,
      models: [...snapshot.models].sort((a, b) => a.id.localeCompare(b.id)),
      hangar: [...snapshot.hangar].sort((a, b) => a.id.localeCompare(b.id)) });
  }
  const api = { MAX_BYTES, validate, compare, fingerprint };
  if (typeof module !== 'undefined') module.exports = api;
  else root.HangarSync = api;
})(globalThis);
