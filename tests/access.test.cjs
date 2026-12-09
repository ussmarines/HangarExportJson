'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const request = require('../extension/juliet-client.js');
const errors = require('../extension/errors.js');
const origin = 'https://juliet.sibylla.fr';
const session = () => ({ accountId: 'owner', capabilities: ['catalog.read', 'hangars.read', 'hangars.write.own'],
  enabledModules: ['catalog', 'hangars'], rsiVerified: true, csrfToken: 'synthetic-only' });
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } });

test('public, anonymous, missing permissions/modules and unverified RSI stop before any inventory read or write', async (t) => {
  const oldFetch = global.fetch, oldLocation = global.location;
  t.after(() => { global.fetch = oldFetch; global.location = oldLocation; });
  global.location = { origin };
  const cases = [
    [() => json({ code: 'AUTH_REQUIRED' }, 401), 'HEJ_AUTH_REQUIRED'],
    [() => new Response('private proxy HTML', { status: 403 }), 'HEJ_ACCESS_DENIED'],
    [() => json({ ...session(), accountId: null }), 'HEJ_AUTH_REQUIRED'],
    [() => json({ ...session(), capabilities: [] }), 'HEJ_ACCESS_DENIED'],
    [() => json({ ...session(), accessCategory: 'public' }), 'HEJ_ACCESS_DENIED'],
    [() => json({ ...session(), rsiVerified: false }), 'HEJ_ACCESS_RSI_REQUIRED'],
    [() => json({ ...session(), enabledModules: [] }), 'HEJ_ACCESS_MODULE_DISABLED'],
    [() => json({ ...session(), enabledModules: undefined }), 'HEJ_AUTH_SESSION_INVALID'],
    [() => json({ ...session(), accountId: 1 }), 'HEJ_AUTH_SESSION_INVALID'],
    ...[undefined, null, 'true', 'false', 0, 1, {}, []].map((rsiVerified) => [() => json({ ...session(), rsiVerified }), 'HEJ_AUTH_SESSION_INVALID']),
    ...session().capabilities.map((cap) => [() => json({ ...session(), capabilities: session().capabilities.filter((v) => v !== cap) }), 'HEJ_ACCESS_DENIED']),
  ];
  for (const [reply, expected] of cases) {
    for (const operation of ['snapshot', 'add']) {
      const calls = [];
      global.fetch = async (path) => { calls.push(path); return reply(); };
      const result = await request(origin, operation, { accountId: 'owner', modelId: 'm0', key: 'synthetic' });
      assert.equal(result.code, expected);
      assert.equal(result.ok, false);
      assert.equal(result.uncertain, false);
      assert.deepEqual(calls, ['https://api.juliet.sibylla.fr/api/v1/session']);
      assert.ok(!JSON.stringify(result).includes('private proxy HTML'));
    }
  }
});

test('revocation during reading discards snapshot; revocation between additions prevents next POST', async (t) => {
  const oldFetch = global.fetch, oldLocation = global.location;
  t.after(() => { global.fetch = oldFetch; global.location = oldLocation; });
  global.location = { origin };
  let sessions = 0, posts = 0;
  global.fetch = async (path) => new URL(path).pathname === '/api/v1/session' ? json(++sessions === 1 ? session() : { ...session(), capabilities: [] }) : json({ data: [], page: { total: 0 } });
  assert.equal((await request(origin, 'snapshot')).code, 'HEJ_ACCESS_DENIED');
  sessions = 0;
  global.fetch = async (path, init) => {
    if (new URL(path).pathname === '/api/v1/session') return json(++sessions === 1 ? session() : { ...session(), enabledModules: [] });
    posts++;
    assert.equal(init.method, 'POST');
    return json({ id: 'saved', ownerId: 'owner', shipModelId: 'm0', origin: 'pledge', callsign: null, version: 1 });
  };
  const input = { accountId: 'owner', modelId: 'm0', callsign: null, key: 'synthetic' };
  assert.equal((await request(origin, 'add', input)).ok, true);
  assert.equal((await request(origin, 'add', input)).code, 'HEJ_ACCESS_MODULE_DISABLED');
  assert.equal(posts, 1);
});

test('HTTP refusals, malformed responses, timeout and uncertain writes retain distinct safe codes', async (t) => {
  const oldFetch = global.fetch, oldLocation = global.location;
  t.after(() => { global.fetch = oldFetch; global.location = oldLocation; });
  global.location = { origin };
  const cases = [
    [() => json({ code: 'SESSION_EXPIRED' }, 401), 'HEJ_AUTH_REQUIRED', false, 'SESSION_EXPIRED'],
    [() => json({ code: 'RSI_VERIFICATION_REQUIRED' }, 403), 'HEJ_ACCESS_RSI_REQUIRED', false, 'RSI_VERIFICATION_REQUIRED'],
    [() => json({ code: 'CSRF_INVALID' }, 403), 'HEJ_AUTH_CSRF', false, 'CSRF_INVALID'],
    [() => json({ code: 'RATE_LIMITED' }, 429), 'HEJ_NETWORK_RATE_LIMITED', false, 'RATE_LIMITED'],
    [() => json({ code: 'VALIDATION_FAILED' }, 422), 'HEJ_CONTRACT_HTTP', false, 'VALIDATION_FAILED'],
    [() => json({ code: 'MODEL_NOT_FOUND' }, 404), 'HEJ_CONTRACT_HTTP', false, 'MODEL_NOT_FOUND'],
    [() => new Response('retired endpoint HTML', { status: 410 }), 'HEJ_CONTRACT_API_UNAVAILABLE', false],
    [() => json({ code: 'PRIVATE_TOKEN=secret' }, 500), 'HEJ_NETWORK_SERVER', true, undefined],
    [() => { throw new DOMException('secret timeout', 'TimeoutError'); }, 'HEJ_NETWORK_TIMEOUT', true],
    [() => { throw new TypeError('secret network headers'); }, 'HEJ_NETWORK_UNAVAILABLE', true],
    [() => new Response('<private>', { headers: { 'content-type': 'application/json' } }), 'HEJ_CONTRACT_RESPONSE', true],
    [() => json({}), 'HEJ_CONTRACT_RECEIPT', true],
  ];
  for (const [reply, code, uncertain, serverCode] of cases) {
    global.fetch = async (path) => new URL(path).pathname === '/api/v1/session' ? json(session()) : reply();
    const result = await request(origin, 'add', { accountId: 'owner', modelId: 'm0', callsign: null, key: 'synthetic' });
    assert.equal(result.code, code);
    assert.equal(result.uncertain, uncertain);
    assert.equal(result.serverCode, serverCode);
    assert.doesNotMatch(errors.format(result), /secret|private|headers/);
  }
});

test('injected adapter works without closure dependencies; error catalog always provides a family and safe recovery text', async () => {
  const isolated = vm.runInNewContext(`(${request.toString()})`, { location: { origin }, fetch: async () => json({ code: 'AUTH_REQUIRED' }, 401),
    AbortSignal, TextDecoder, Error, SyntaxError });
  assert.equal((await isolated(origin, 'snapshot')).code, 'HEJ_AUTH_REQUIRED');
  for (const code of Object.keys(errors.definitions)) {
    const error = errors.create(code);
    assert.match(error.family, /^[A-Z]+$/);
    assert.match(errors.format(error), new RegExp(`^\\[${code}\\] .+`));
  }
  assert.match(errors.format(null), /HEJ_INTERNAL_UNEXPECTED/);
  assert.match(errors.format({ code: 'UNKNOWN', message: 'secret' }), /HEJ_INTERNAL_UNEXPECTED/);
  assert.doesNotMatch(errors.format({ code: 'HEJ_ACCESS_DENIED', serverCode: '<script>private</script>' }), /script|private/);
});
