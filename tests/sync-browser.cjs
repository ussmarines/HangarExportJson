'use strict';
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const fixture = require('../contracts/juliet-v2.synthetic.json');
const { page: htmlPage, row, item } = require('./fixtures.cjs');
(async () => {
  const output = path.resolve('output/sync-browser'); await fs.mkdir(output, { recursive: true });
  const store = process.env.HANGAR_STORE_ASSETS === '1' ? path.resolve('assets/store') : null;
  if (store) await fs.mkdir(store, { recursive: true });
  // Headless Chromium cannot accept native optional-host prompts. Pre-grant only
  // the mocked Juliet origin in a copy; all shipped runtime files stay unchanged.
  const extension = path.join(output, 'extension'); await fs.cp(path.resolve('extension'), extension, { recursive: true });
  const manifest = JSON.parse(await fs.readFile(path.join(extension, 'manifest.json'), 'utf8'));
  manifest.host_permissions = ['https://juliet.sibylla.fr/*'];
  await fs.writeFile(path.join(extension, 'manifest.json'), JSON.stringify(manifest));
  const profile = await fs.mkdtemp(path.join(output, 'profile-'));
  const context = await chromium.launchPersistentContext(profile, { channel: 'chromium', headless: true, viewport: { width: 1280, height: 800 },
    args: [`--disable-extensions-except=${extension}`, `--load-extension=${extension}`] });
  try {
    const worker = context.serviceWorkers()[0] || await context.waitForEvent('serviceworker');
    const id = new URL(worker.url()).hostname;
    const models = fixture.fleet.map((g, i) => ({ id: `m${i}`, name: g.model, active: true,
      manufacturer: { name: g.manufacturer.replace(/\s*\([^()]+\)$/, ''), code: g.manufacturer.match(/\(([^()]+)\)$/)[1] } }));
    let hangar = [{ id: 'existing', ownerId: 'owner', shipModelId: 'm0', origin: 'pledge', callsign: 'Synthetic North', version: 1, model: models[0] }];
    const writes = [], errors = [], unexpected = [];
    let deny = false, changeBeforeWrite = false, sessionStatus = 200, inventoryReads = 0;
    const session = { accountId: 'owner', discordName: 'Compte synthétique', capabilities: ['catalog.read', 'hangars.read', 'hangars.write.own'], enabledModules: ['catalog', 'hangars'], rsiVerified: true, csrfToken: 'synthetic-only' };
    await context.route(/^https:\/\/(?:api\.)?juliet\.sibylla\.fr\//, async (route) => {
      const req = route.request(), url = new URL(req.url());
      if (url.hostname === 'juliet.sibylla.fr') {
        if (url.pathname.startsWith('/api/')) { unexpected.push(req.url()); return route.fulfill({ status: 410, body: 'Retired web API' }); }
        return route.fulfill({ contentType: 'text/html; charset=utf-8', body: '<title>Juliet synthétique</title><h1>Juliet</h1>' });
      }
      if (url.pathname === '/native-login') return route.fulfill({ contentType: 'text/html',
        headers: { 'set-cookie': 'synthetic_api=session; Secure; HttpOnly; SameSite=Lax; Path=/api/v1' }, body: 'Synthetic API session' });
      const cors = { 'access-control-allow-origin': 'https://juliet.sibylla.fr', 'access-control-allow-credentials': 'true' };
      assert.equal(req.headers().origin, 'https://juliet.sibylla.fr');
      if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: { ...cors,
        'access-control-allow-methods': 'GET, POST, OPTIONS', 'access-control-allow-headers': 'content-type, x-csrf-token, idempotency-key' } });
      assert.match((await req.allHeaders()).cookie || '', /synthetic_api=session/);
      let data;
      if (url.pathname === '/api/v1/session') {
        if (sessionStatus !== 200) return route.fulfill({ status: sessionStatus, headers: cors, contentType: 'application/json', body: '{"code":"SESSION_EXPIRED"}' });
        data = session;
      }
      else if (url.pathname === '/api/v1/catalog/models') { inventoryReads++; data = { data: models, page: { total: models.length } }; }
      else if (url.pathname === '/api/v1/hangar/me' && req.method() === 'GET') {
        if (changeBeforeWrite) { changeBeforeWrite = false; hangar[0].callsign = 'Changed externally'; }
        data = { data: hangar, page: { total: hangar.length } };
      } else if (url.pathname === '/api/v1/hangar/me' && req.method() === 'POST') {
        assert.equal(req.headers()['x-csrf-token'], 'synthetic-only');
        assert.match(req.headers()['idempotency-key'], /^[a-f0-9-]{36}$/);
        writes.push(req.postDataJSON());
        if (deny) return route.fulfill({ status: 403, headers: cors, contentType: 'application/json', body: '{"code":"FORBIDDEN"}' });
        const draft = req.postDataJSON();
        const saved = { id: `saved${writes.length}`, ownerId: 'owner', shipModelId: draft.shipModelId, origin: draft.origin, callsign: draft.details.callsign,
          version: 1, model: models.find((m) => m.id === draft.shipModelId) };
        hangar.push(saved); data = saved;
      } else { unexpected.push(req.url()); return route.abort(); }
      await route.fulfill({ headers: cors, contentType: 'application/json', body: JSON.stringify(data) });
    });
    const juliet = await context.newPage(); await juliet.goto('https://api.juliet.sibylla.fr/native-login');
    await juliet.goto('https://juliet.sibylla.fr/hangar');
    const page = await context.newPage(); page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`chrome-extension://${id}/sync.html`);
    await page.getByRole('button', { name: 'Détecter mon onglet Juliet' }).click();
    await page.waitForFunction(() => document.getElementById('tab').value, null, { timeout: 5000 });
    await page.locator('#file').setInputFiles(path.resolve('contracts/juliet-v2.synthetic.json'));
    await page.locator('#review').waitFor({ state: 'visible' });
    assert.match(await page.locator('#summary').innerText(), /1 déjà présents · 4 à ajouter/);
    assert.equal(writes.length, 0); assert.equal(await page.locator('#apply').isEnabled(), false);
    // Access refusals are visible and discard an earlier reviewed plan before any inventory read.
    for (const [mode, code] of [['anonymous', 'HEJ_AUTH_REQUIRED'], ['public', 'HEJ_ACCESS_DENIED'], ['module', 'HEJ_ACCESS_MODULE_DISABLED'], ['rsi', 'HEJ_ACCESS_RSI_REQUIRED']]) {
      const readsBefore = inventoryReads;
      sessionStatus = mode === 'anonymous' ? 401 : 200;
      session.capabilities = mode === 'public' ? [] : ['catalog.read', 'hangars.read', 'hangars.write.own'];
      session.enabledModules = mode === 'module' ? [] : ['catalog', 'hangars'];
      session.rsiVerified = mode !== 'rsi';
      await page.locator('#compare').click();
      await page.waitForFunction((code) => document.getElementById('status').textContent.includes(code), code);
      assert.equal(await page.locator('#review').isVisible(), false);
      assert.equal(await page.locator('#apply').isEnabled(), false);
      assert.equal(inventoryReads, readsBefore);
      assert.equal(writes.length, 0);
      if (store && mode === 'public') {
        await page.evaluate(() => document.getElementById('juliet-title').scrollIntoView());
        await page.screenshot({ path: path.join(store, 'access-denied-1280x800.png') });
      }
    }
    sessionStatus = 200; session.capabilities = ['catalog.read', 'hangars.read', 'hangars.write.own'];
    session.enabledModules = ['catalog', 'hangars']; session.rsiVerified = true;
    await page.locator('#compare').click(); await page.locator('#review').waitFor({ state: 'visible' });
    await page.locator('#ack').check(); session.capabilities = [];
    await page.locator('#apply').click();
    await page.waitForFunction(() => document.getElementById('status').textContent.includes('HEJ_ACCESS_DENIED'));
    assert.equal(writes.length, 0, 'revocation after review must prevent POST');
    session.capabilities = ['catalog.read', 'hangars.read', 'hangars.write.own'];
    await page.locator('#compare').click(); await page.locator('#review').waitFor({ state: 'visible' });
    if (store) {
      await page.evaluate(() => document.getElementById('review').scrollIntoView());
      await page.screenshot({ path: path.join(store, 'comparison-1280x800.png') });
      await page.evaluate(() => window.scrollTo(0, 0));
    }
    await page.screenshot({ path: path.join(output, 'desktop.png'), fullPage: true });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ path: path.join(output, 'mobile.png'), fullPage: true });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await page.locator('#ack').check(); changeBeforeWrite = true;
    await page.locator('#apply').click();
    await page.waitForFunction(() => document.getElementById('status').textContent.includes('a changé'));
    assert.equal(writes.length, 0); assert.equal(await page.locator('#apply').isEnabled(), false);
    await page.locator('#compare').click(); await page.locator('#review').waitFor({ state: 'visible' });
    await page.locator('#ack').check(); await page.locator('#apply').click();
    await page.waitForFunction(() => !document.getElementById('connect').disabled);
    assert.match(await page.locator('#status').innerText(), /après vérification/);
    assert.equal(writes.length, 4); assert.equal(hangar.length, 5);
    assert.match(await page.locator('#summary').innerText(), /0 à ajouter/);
    assert.equal(await page.locator('#apply').isEnabled(), false);
    // Transfer a fresh collection through the real installed RSI content script and worker.
    await context.route('https://robertsspaceindustries.com/**', (route) => route.fulfill({ contentType: 'text/html', body: htmlPage(1, [row([item()])], 1) }));
    const rsi = await context.newPage(); await rsi.goto('https://robertsspaceindustries.com/en/account/pledges');
    await rsi.getByRole('button', { name: 'Synchroniser avec Juliet' }).click();
    await rsi.waitForFunction(() => document.querySelector('#hangar-export-json')?.shadowRoot.textContent.includes('Export prêt.'));
    await page.waitForFunction(() => document.getElementById('source').textContent.includes('1 exemplaires RSI'));
    assert.equal(await page.locator('#ack').isChecked(), false);
    await page.waitForFunction(() => !document.getElementById('connect').disabled);
    await page.locator('#automatic').check();
    await page.waitForFunction(async () => (await chrome.storage.local.get('compareAfterExport')).compareAfterExport === true);
    const revision = await worker.evaluate(async () => (await chrome.storage.session.get('latestReportRevision')).latestReportRevision);
    await page.locator('#ack').check();
    const download = rsi.waitForEvent('download');
    await rsi.getByRole('button', { name: 'Export my fleet as JSON', exact: true }).click(); await download;
    if (store) {
      await rsi.screenshot({ path: path.join(store, 'export-1280x800.png') });
      await fs.writeFile(path.join(store, 'screenshots.json'), JSON.stringify({
        version: manifest.version, browser: context.browser().version(), synthetic: true,
        source: 'tests/sync-browser.cjs; runtime copied unchanged; optional mocked Juliet host pre-granted only in test copy',
        screenshots: ['export-1280x800.png', 'comparison-1280x800.png', 'access-denied-1280x800.png'],
        viewport: { width: 1280, height: 800 }, realAccounts: false, productionRequests: false,
      }, null, 2) + '\n');
    }
    await page.waitForFunction(async (before) => (await chrome.storage.session.get('latestReportRevision')).latestReportRevision !== before, revision);
    await page.waitForFunction(() => !document.getElementById('ack').checked && !document.getElementById('connect').disabled);
    assert.equal(writes.length, 4, 'automatic comparison never writes, even for an identical fresh export');
    // A denied write stops immediately and removes the old consent/plan.
    hangar = [];
    await page.locator('#file').setInputFiles(path.resolve('contracts/juliet-v2.synthetic.json'));
    await page.waitForFunction(() => document.getElementById('summary').textContent.includes('5 à ajouter') && !document.getElementById('connect').disabled);
    deny = true; const before = writes.length;
    await page.locator('#ack').check(); await page.locator('#apply').click();
    await page.waitForFunction(() => document.getElementById('status').textContent.includes('FORBIDDEN'));
    assert.equal(writes.length, before + 1); assert.equal(await page.locator('#apply').isEnabled(), false);
    assert.deepEqual(errors, []); assert.deepEqual(unexpected, []);
    console.log('PASS Chromium extension (mocked Juliet host pre-granted in test manifest): anonymous/public/module/RSI refusals before inventory reads, revoked access before POST, comparison, consent, stale snapshot, quantity-safe additions, readback, repeat prevention, RSI bridge, automatic comparison and identical-export consent reset, refusal, 390px/desktop.');
  } finally { await context.close(); }
})().catch((e) => { console.error(e); process.exitCode = 1; });
