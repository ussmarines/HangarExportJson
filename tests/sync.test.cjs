'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const sync = require('../extension/sync-core.js');
const request = require('../extension/juliet-client.js');
const fixture = require('../contracts/juliet-v2.synthetic.json');
const copy = () => structuredClone(fixture);
const models = fixture.fleet.map((g, i) => ({ id: `m${i}`, name: g.model, active: true,
  manufacturer: { name: g.manufacturer.replace(/\s*\([^()]+\)$/, ''), code: g.manufacturer.match(/\(([^()]+)\)$/)[1] } }));
const possession = (id, model = 'm0', callsign = null, origin = 'pledge') => ({ id, shipModelId: model, callsign, origin });
test('comparison preserves duplicate instances, exact callsigns and included children', () => {
  const plan = sync.compare(copy(), models, [possession('one', 'm0', 'Synthetic North')]);
  assert.equal(plan.rows.length, 5);
  assert.equal(plan.additions.length, 4);
  assert.equal(plan.rows[0].state, 'present');
  assert.equal(plan.rows[1].state, 'missing');
  assert.equal(plan.rows.find((r) => r.source === 'included').includedWith.length, 2);
  assert.equal(plan.extras.length, 0);
});
test('in-game copies do not mask missing pledges and Juliet-only copies are retained', () => {
  const plan = sync.compare(copy(), models, [possession('game', 'm0', null, 'in_game'), possession('extra', 'other')]);
  assert.equal(plan.additions.length, 5);
  assert.deepEqual(plan.extras.map((r) => r.id), ['extra']);
});
test('reserve exact names before matching remaining quantities; name mismatches never duplicate or rename', () => {
  const report = copy(); report.fleet[0].instances[0].customName = null;
  const plan = sync.compare(report, models, [possession('named', 'm0', 'Synthetic South'), possession('old', 'm0', 'Old name')]);
  assert.equal(plan.rows[1].state, 'present');
  assert.equal(plan.rows[0].state, 'name-difference');
  assert.equal(plan.rows[0].julietCallsign, 'Old name');
  assert.equal(plan.additions.filter((r) => r.modelId === 'm0').length, 0);
});
test('unknown makers, inactive models, ambiguous catalog and variants require manual resolution', () => {
  for (const change of [
    (m) => { m[0].active = false; },
    (m) => { m[0].manufacturer = { name: 'Other', code: 'OTHER' }; },
    (m) => { m.push({ ...m[0], id: 'duplicate' }); },
    (m) => { m[0].name += ' Executive'; },
  ]) {
    const catalog = structuredClone(models); change(catalog);
    assert.equal(sync.compare(copy(), catalog, []).rows[0].state, 'unresolved');
  }
});
test('invalid input, over-limit labels, quantities, names and diagnostics block comparison', () => {
  for (const change of [
    (r) => { r.version = 3; }, (r) => { r.complete = 'false'; },
    (r) => { delete r.warnings; }, (r) => { r.errors[0].page = 0; },
    (r) => { r.unresolved[0].reason = {}; }, (r) => { r.fleet[0].quantity++; },
    (r) => { r.fleet[0].model = 'a'.repeat(161); },
    (r) => { r.fleet[0].instances[0].customName = 'a'.repeat(101); },
    (r) => { r.fleet[0].instances[0].includedWith = []; },
    (r) => { r.fleet[0].instances[0].source = 'unknown'; },
    (r) => { r.warnings = ['a'.repeat(sync.MAX_BYTES)]; },
    (r) => { r.fleet[0].instances = Array(1001).fill(r.fleet[0].instances[0]); r.fleet[0].quantity = 1001; },
  ]) { const report = copy(); change(report); assert.throws(() => sync.validate(report)); }
});
test('snapshot comparison ignores order but detects account, callsign and catalogue changes', () => {
  const s = { accountId: 'owner', models, hangar: [possession('a'), possession('b')] };
  assert.equal(sync.fingerprint(s), sync.fingerprint({ ...s, models: [...models].reverse(), hangar: [...s.hangar].reverse() }));
  for (const change of [(v) => { v.accountId = 'other'; }, (v) => { v.hangar[0].callsign = 'Changed'; }, (v) => { v.models[0].active = false; }]) {
    const changed = structuredClone(s); change(changed); assert.notEqual(sync.fingerprint(s), sync.fingerprint(changed));
  }
});
test('real Juliet adapter bounds pagination, rejects changed accounts and uses CSRF plus idempotency', async (t) => {
  const oldFetch = global.fetch, oldLocation = global.location;
  t.after(() => { global.fetch = oldFetch; global.location = oldLocation; });
  global.location = { origin: 'https://juliet.sibylla.fr' };
  const session = { accountId: 'owner', discordName: 'Synthetic', capabilities: ['catalog.read', 'hangars.read', 'hangars.write.own'], enabledModules: ['catalog', 'hangars'], rsiVerified: true, csrfToken: 'synthetic-only' };
  let mode = 'normal', sessionCalls = 0, writes = [];
  global.fetch = async (path, init) => {
    assert.equal(new URL(path).origin, 'https://api.juliet.sibylla.fr');
    assert.equal(init.credentials, 'include'); assert.equal(init.mode, 'cors'); assert.equal(init.redirect, 'error');
    path = path.slice('https://api.juliet.sibylla.fr'.length);
    let data;
    if (path === '/api/v1/session') { sessionCalls++; data = { ...session, accountId: mode === 'switch' && sessionCalls > 1 ? 'other' : 'owner' }; }
    else if (init.method === 'POST') { writes.push({ path, init }); const draft = JSON.parse(init.body); data = {
      id: 'saved', ownerId: session.accountId, shipModelId: draft.shipModelId, origin: draft.origin, callsign: draft.details.callsign, version: 1,
    }; }
    else if (path.startsWith('/api/v1/catalog/models')) data = { data: mode === 'broken' ? [] : models, page: { total: models.length } };
    else data = { data: [], page: { total: 0 } };
    return new Response(JSON.stringify(data), { headers: { 'content-type': 'application/json' } });
  };
  assert.equal((await request(global.location.origin, 'snapshot')).ok, true);
  assert.equal(writes.length, 0);
  mode = 'broken'; assert.equal((await request(global.location.origin, 'snapshot')).ok, false);
  mode = 'switch'; sessionCalls = 0; assert.equal((await request(global.location.origin, 'snapshot')).ok, false);
  mode = 'normal';
  assert.equal((await request(global.location.origin, 'add', { accountId: 'other' })).ok, false);
  assert.equal(writes.length, 0);
  assert.equal((await request(global.location.origin, 'add', { accountId: 'owner', key: 'synthetic-key', modelId: 'm0', callsign: 'New' })).ok, true);
  assert.equal(writes.length, 1);
  assert.equal(writes[0].init.headers['x-csrf-token'], 'synthetic-only');
  assert.equal(writes[0].init.headers['idempotency-key'], 'synthetic-key');
  assert.deepEqual(JSON.parse(writes[0].init.body), { shipModelId: 'm0', origin: 'pledge', details: { callsign: 'New' } });
  assert.equal((await request('https://other.invalid', 'snapshot')).ok, false);
});

test('local download stays lossless beyond Juliet limits', () => {
  for (const [field, limit, code] of [['customName',100,'HEJ_LIMIT_NAME'], ['model',160,'HEJ_LIMIT_MODEL']]) {
    const data = copy(), group = data.fleet[0];
    const target = field === 'model' ? group : group.instances[0];
    for (const size of [limit - 1, limit, limit + 1, 200]) {
      target[field] = 'a'.repeat(size);
      assert.equal(sync.validate(data, true), data);
      if (size > limit) assert.throws(() => sync.validate(data), {code});
      else sync.validate(data);
    }
    target[field] = 'a'.repeat(201);
    assert.throws(() => sync.validate(data,true));
  }
  const data = copy(); data.fleet = data.fleet.slice(0,1);
  const group = data.fleet[0];
  for (const quantity of [999,1000,1001]) {
    group.quantity = quantity;
    group.instances = Array(quantity).fill(group.instances[0]);
    assert.equal(sync.validate(data,true),data);
    if (quantity > 1000) assert.throws(() => sync.validate(data), {code:'HEJ_LIMIT_ROWS'});
    else sync.validate(data);
  }
  const big = copy();
  big.warnings = [''];
  const overhead = Buffer.byteLength(JSON.stringify(big));
  for (const delta of [-1,0,1]) {
    big.warnings[0] = 'x'.repeat(sync.MAX_BYTES-overhead+delta);
    sync.validate(big,true);
    if (delta > 0) assert.throws(() => sync.validate(big), {code:'HEJ_LIMIT_BYTES'});
    else sync.validate(big);
  }
});
