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
    let deletion = '', deletes = 0;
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
        'access-control-allow-methods': 'GET, POST, DELETE, OPTIONS', 'access-control-allow-headers': 'content-type, x-csrf-token, idempotency-key' } });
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
      } else if (req.method() === 'DELETE') {
        const id = url.pathname.split('/').pop();
        assert.equal(url.pathname, '/api/v1/hangar/me/' + id);
        assert.equal(req.headers()['x-csrf-token'], 'synthetic-only');
        assert.match(req.headers()['idempotency-key'], /^[a-f0-9-]{36}$/);
        assert.deepEqual(req.postDataJSON(), { version: 3 });
        assert.equal(hangar.find(h => h.id === id).origin, 'pledge');
        deletes++;
        if (deletion === 'partial' && deletes === 2) return route.fulfill({ status: 403, headers: cors, contentType: 'application/json', body: '{"code":"FORBIDDEN"}' });
        if (deletion !== 'readback') hangar = hangar.filter(h => h.id !== id);
        data = { deleted: true, id: deletion === 'receipt' ? 'wrong' : id };
      } else { unexpected.push(req.url()); return route.abort(); }
      await route.fulfill({ headers: cors, contentType: 'application/json', body: JSON.stringify(data) });
    });
    const juliet = await context.newPage(); await juliet.goto('https://api.juliet.sibylla.fr/native-login');
    await juliet.goto('https://juliet.sibylla.fr/hangar');
    assert.equal(manifest.action.default_popup, 'sync.html');
    const page = await context.newPage(); page.on('pageerror', (e) => errors.push(e.message));
    await page.setViewportSize({ width: 760, height: 600 });
    await page.goto(`chrome-extension://${id}/sync.html`);
    assert.equal(await page.locator('input[type=file]').count(), 0);
    await page.waitForFunction(() => !document.getElementById('scan').disabled);
    assert.equal(await page.evaluate(() => document.getElementById('workspace').scrollHeight <= document.getElementById('workspace').clientHeight), true);
    await page.screenshot({path: path.join(output, 'popup.png')});
    async function capture(name, title, caption) {
      // Present the real 760 × 600 viewport at 1:1, without stretching it.
      await page.evaluate(() => document.getElementById('workspace').scrollTop = 0);
      const shot = await page.screenshot();
      assert.equal(shot.readUInt32BE(16), 760);
      assert.equal(shot.readUInt32BE(20), 600);
      const canvas = await context.newPage();
      try {
        await canvas.setViewportSize({ width: 1280, height: 800 });
        await canvas.setContent(`<style>body{margin:0;background:#11263b;color:white;font:24px/1.5 system-ui;display:flex;align-items:center;justify-content:space-evenly;height:100vh}main{width:340px}h1{font-size:42px;line-height:1.1}b{color:#68e0ca}img{border:1px solid #49627c;border-radius:14px}</style>
          <main><b>HangarExportJson</b><h1>${title}</h1><p>${caption}</p></main><img src="data:image/png;base64,${shot.toString('base64')}">`);
        await canvas.locator('img').evaluate(img => img.decode());
        await canvas.screenshot({path: path.join(store, name + '-1280x800.png')});
      } finally { await canvas.close(); }
    }
    const restore = () => page.evaluate(latestReport => chrome.storage.session.set({
      latestReport, latestReportRevision: crypto.randomUUID()
    }), fixture);
    await page.getByRole('button', { name: 'Détecter Juliet' }).click();
    await page.waitForFunction(() => document.getElementById('tab').value, null, { timeout: 5000 });
    await restore();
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
      await page.locator('#home').click(); await page.locator('#compare').click();
      await page.waitForFunction((code) => document.getElementById('status').textContent.includes(code), code);
      assert.equal(await page.locator('#review').isVisible(), false);
      assert.equal(await page.locator('#apply').isEnabled(), false);
      assert.equal(inventoryReads, readsBefore);
      assert.equal(writes.length, 0);
      if (store && mode === 'public') {
        await capture('access-denied', 'Accès à Juliet', 'En cas de refus, le code d’erreur indique la marche à suivre. L’export JSON reste disponible.');
      }
    }
    sessionStatus = 200; session.capabilities = ['catalog.read', 'hangars.read', 'hangars.write.own'];
    session.enabledModules = ['catalog', 'hangars']; session.rsiVerified = true;
    await page.locator('#home').click(); await page.locator('#compare').click(); await page.locator('#review').waitFor({ state: 'visible' });
    await page.locator('#ack').check(); session.capabilities = [];
    await page.locator('#apply').click();
    await page.waitForFunction(() => document.getElementById('status').textContent.includes('HEJ_ACCESS_DENIED'));
    assert.equal(writes.length, 0, 'revocation after review must prevent POST');
    session.capabilities = ['catalog.read', 'hangars.read', 'hangars.write.own'];
    await page.locator('#home').click(); await page.locator('#compare').click(); await page.locator('#review').waitFor({ state: 'visible' });
    if (store) await capture('comparison', 'Vérifiez chaque écart', 'Comparez les modèles et les quantités avant de confirmer les changements dans Juliet.');
    await page.screenshot({ path: path.join(output, 'desktop.png'), fullPage: true });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ path: path.join(output, 'mobile.png'), fullPage: true });
    assert.equal(await page.evaluate(() => document.querySelector('main').scrollWidth <= innerWidth && document.getElementById('workspace').scrollWidth <= innerWidth), true);
    await page.locator('#ack').check(); changeBeforeWrite = true;
    await page.locator('#apply').click();
    await page.waitForFunction(() => document.getElementById('status').textContent.includes('a changé'));
    assert.equal(writes.length, 0); assert.equal(await page.locator('#apply').isEnabled(), false);
    await page.locator('#home').click(); await page.locator('#compare').click(); await page.locator('#review').waitFor({ state: 'visible' });
    await page.locator('#ack').check(); await page.locator('#apply').click();
    await page.waitForFunction(() => !document.getElementById('connect').disabled);
    assert.match(await page.locator('#status').innerText(), /après vérification/);
    assert.equal(writes.length, 4); assert.equal(hangar.length, 5);
    assert.match(await page.locator('#summary').innerText(), /0 à ajouter/);
    assert.equal(await page.locator('#apply').isEnabled(), false);
    // Transfer a fresh collection through the real installed RSI content script and worker.
    await context.route('https://robertsspaceindustries.com/**', (route) => route.fulfill({ contentType: 'text/html', body: htmlPage(1, [row([item()])], 1) }));
    const rsi = await context.newPage(); await rsi.goto('https://robertsspaceindustries.com/en/account/pledges');
    await page.bringToFront();
    await page.waitForFunction(async () => (await Promise.all((await chrome.tabs.query({})).map(t =>
      chrome.tabs.sendMessage(t.id, { type: 'RSI_PING' }).catch(() => false)))).includes(true));
    assert.equal(await rsi.locator('#hangar-export-json').count(), 0);
    models.push({ id: 'scout', name: 'Synthetic Scout', active: true, manufacturer: { name: 'Synthetic Works', code: 'SW' } });
    hangar = [{ ...hangar[0], shipModelId: 'scout', callsign: null },
      ...Array.from({ length: 4 }, (_, i) => ({ ...hangar[0], id: crypto.randomUUID(), version: 3, origin: i === 3 ? 'in_game' : 'pledge' }))];
    await page.locator('#home').click();
    await page.locator('#automatic').check();
    await page.locator('#scan').click();
    await page.waitForFunction(() => !document.getElementById('review').hidden && !document.getElementById('connect').disabled, null, {timeout:5000})
      .catch(async e => { console.log(await page.innerText('body'), errors, await page.locator('#automatic').isChecked()); throw e; });
    assert.equal(await page.locator('#extra-rows input:checked').count(), 0);
    assert.equal(await page.locator('#extra-rows input').count(), 3);
    assert.equal(await page.locator('#ack').isChecked(), false);
    assert.equal(hangar.length, 5);
    const revision = await worker.evaluate(async () => (await chrome.storage.session.get('latestReportRevision')).latestReportRevision);
    await page.setViewportSize({ width: 760, height: 600 });
    await page.screenshot({ path: path.join(output, 'removals.png'), fullPage: true });
    await page.locator('#ack').check();
    await page.locator('#home').click(); await page.locator('#scan').click();
    if (store) {
      await page.waitForFunction(() => !document.getElementById('connect').disabled && !document.getElementById('review').hidden);
      await page.locator('#home').click();
      await capture('export', 'Votre hangar en JSON', 'Analysez votre flotte depuis l’icône du navigateur. Téléchargez le fichier sans ouvrir Juliet.');
      await page.locator('#results').click();
      await fs.writeFile(path.join(store, 'screenshots.json'), JSON.stringify({
        version: manifest.version, browser: context.browser().version(), synthetic: true,
        source: 'tests/sync-browser.cjs; runtime copied unchanged; optional mocked Juliet host pre-granted only in test copy',
        screenshots: ['export-1280x800.png', 'comparison-1280x800.png', 'access-denied-1280x800.png'],
        viewport: { width: 1280, height: 800 }, realAccounts: false, productionRequests: false,
      }, null, 2) + '\n');
    }
    await page.waitForFunction(async (before) => (await chrome.storage.session.get('latestReportRevision')).latestReportRevision !== before, revision);
    await page.waitForFunction(() => !document.getElementById('ack').checked && !document.getElementById('connect').disabled);
    await page.locator('#results').click();
    for (const box of await page.locator('#extra-rows input').all()) await box.check();
    assert.equal(writes.length, 4, 'automatic comparison never writes, even for an identical fresh export');
    await page.locator('#ack').check();
    await page.locator('#apply').click();
    await page.waitForFunction(() => document.getElementById('status').textContent.includes('3 retiré'));
    assert.deepEqual(hangar.map(h => h.origin), ['pledge', 'in_game']);
    assert.equal(await page.locator('#extra-rows li').count(), 0);
    await page.locator('#journal').click();
    await page.locator('#search').fill('remove_ok');
    await page.locator('#events li').nth(2).waitFor();
    assert.equal(await page.locator('#events li').count(), 3);
    await page.locator('#level').selectOption('error');
    assert.equal(await page.locator('#events li').count(), 0);
    const savedLog = page.waitForEvent('download');
    await page.locator('#saveLog').click();
    const contents = await fs.readFile(await (await savedLog).path(), 'utf8');
    assert.equal(JSON.parse(contents).filter(e => e.code === 'REMOVE_OK').length, 3);
    assert.doesNotMatch(contents, /synthetic-only|Synthetic Scout|Compte synthétique/);
    // A restored report cannot authorize removals.
    hangar.push({ ...hangar[0], id: crypto.randomUUID(), version: 3 });
    await page.reload();
    await page.waitForFunction(() => !document.getElementById('results').disabled && !document.getElementById('connect').disabled);
    await page.locator('#results').click();
    assert.equal(await page.locator('#extra-rows li').count(), 1);
    assert.equal(await page.locator('#extra-rows input').count(), 0);
    const baseline = hangar.slice(0, 2);
    for (const [mode, code] of [['receipt','HEJ_DELETE_RECEIPT'], ['readback','HEJ_DELETE_READBACK'], ['partial','FORBIDDEN'], ['stale','HEJ_SYNC_STALE']]) {
      deletion = mode; deletes = 0;
      hangar = baseline.concat(Array.from({length:3}, () => ({ ...baseline[0], id: crypto.randomUUID(), version:3 })));
      await page.locator('#home').click(); await page.locator('#scan').click();
      await page.locator('#review').waitFor({state:'visible'});
      const boxes = page.locator('#extra-rows input');
      await boxes.nth(0).check(); await page.locator('#ack').check(); await boxes.nth(1).check();
      assert.equal(await page.locator('#ack').isChecked(), false);
      if (mode === 'stale') hangar[2].version++;
      await page.locator('#ack').check(); await page.locator('#apply').click();
      await page.waitForFunction(c => document.getElementById('status').textContent.includes(c), code);
      assert.equal(deletes, mode === 'stale' ? 0 : mode === 'receipt' ? 1 : 2);
      assert.equal(hangar.at(-1).version, 3);
    }
    // A denied write stops immediately and removes the old consent/plan.
    hangar = [];
    await restore();
    await page.waitForFunction(() => document.getElementById('summary').textContent.includes('5 à ajouter') && !document.getElementById('connect').disabled);
    deny = true; const before = writes.length;
    await page.locator('#ack').check(); await page.locator('#apply').click();
    await page.waitForFunction(() => document.getElementById('status').textContent.includes('FORBIDDEN'));
    assert.equal(writes.length, before + 1); assert.equal(await page.locator('#apply').isEnabled(), false);
    assert.deepEqual(errors, []); assert.deepEqual(unexpected, []);
    console.log('PASS Chromium extension (mocked Juliet host pre-granted in test manifest): anonymous/public/module/RSI refusals before inventory reads, revoked access before POST, comparison, consent, stale snapshot, quantity-safe additions, readback, repeat prevention, RSI bridge, automatic comparison and identical-export consent reset, refusal, 390px/desktop.');
  } finally { await context.close(); }
})().catch((e) => { console.error(e); process.exitCode = 1; });
