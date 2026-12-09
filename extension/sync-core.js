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
  const modelName = (v) => aliases.get(normalize(v)) || normalize(v);
  function validate(report) {
    const invalid = () => { throw errors.create('HEJ_EXPORT_INVALID'); };
    if (new TextEncoder().encode(JSON.stringify(report)).length > MAX_BYTES) invalid();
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
      if (!record(group) || !label(group.model, 160) || !label(group.manufacturer) ||
          !['ship', 'vehicle'].includes(group.category) || !positive(group.quantity) ||
          !Array.isArray(group.instances) || group.quantity !== group.instances.length) invalid();
      count += group.quantity;
      if (count > MAX_ROWS) invalid();
      for (const item of group.instances) {
        if (!record(item) || !name(item.customName) || !['pledge', 'included'].includes(item.source)) invalid();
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
    const remaining = hangar.filter((h) => h.origin === 'pledge');
    for (const group of report.fleet) {
      const suffix = group.manufacturer.match(/^(.*?)\s*\(([^()]+)\)$/);
      const makers = (suffix ? [suffix[1], suffix[2]] : [group.manufacturer]).map(normalize);
      const matches = models.filter((m) => m.active && modelName(m.name) === modelName(group.model) &&
        [m.manufacturer.code, m.manufacturer.name].some((v) => makers.includes(normalize(v))));
      for (const item of group.instances) rows.push({
        model: group.model, manufacturer: group.manufacturer, callsign: item.customName,
        source: item.source, includedWith: item.includedWith,
        modelId: matches.length === 1 ? matches[0].id : null,
        state: matches.length === 1 ? 'missing' : 'unresolved',
      });
    }
    // Reserve exact callsigns first, so an unnamed copy cannot consume a named possession.
    for (const row of rows) {
      if (!row.modelId) continue;
      const index = remaining.findIndex((h) => h.shipModelId === row.modelId && h.callsign === row.callsign);
      if (index >= 0) { row.state = 'present'; remaining.splice(index, 1); }
    }
    for (const row of rows.filter((r) => r.state === 'missing')) {
      const index = remaining.findIndex((h) => h.shipModelId === row.modelId);
      if (index >= 0) {
        row.state = 'name-difference';
        row.julietCallsign = remaining[index].callsign;
        remaining.splice(index, 1);
      }
    }
    return { rows, extras: remaining, additions: rows.filter((r) => r.state === 'missing'),
      needsAcknowledgment: !report.complete || report.warnings.length > 0 || report.errors.length > 0 || report.unresolved.length > 0 };
  }
  function fingerprint(snapshot) {
    return JSON.stringify({ accountId: snapshot.accountId,
      models: [...snapshot.models].sort((a, b) => a.id.localeCompare(b.id)),
      hangar: [...snapshot.hangar].sort((a, b) => a.id.localeCompare(b.id)) });
  }
  const api = { MAX_BYTES, MAX_ROWS, validate, compare, fingerprint };
  if (typeof module !== 'undefined') module.exports = api;
  else root.HangarSync = api;
})(globalThis);
