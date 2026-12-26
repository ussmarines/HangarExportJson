'use strict';
// Exercise the installed toolbar action, with no tab navigation to sync.html.
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require('playwright');
const { page, row, item } = require('./fixtures.cjs');
const { version } = require('../extension/manifest.json');

async function check(screen, expected) {
  const dir = path.resolve('output/installable/HangarExportJson-' + version + '-chrome');
  const context = await chromium.launchPersistentContext('', {
    channel: 'chromium', headless: true, viewport: null,
    args: ['--screen-info={' + screen + '}', '--window-size=1440,1000',
      '--disable-extensions-except=' + dir, '--load-extension=' + dir],
  });
  try {
    const worker = context.serviceWorkers()[0] || await context.waitForEvent('serviceworker');
    const before = await worker.evaluate(async () => (await chrome.tabs.query({})).length);
    const cdp = await context.browser().newBrowserCDPSession();
    const url = await worker.evaluate(() => chrome.action.getPopup({}));
    async function open() {
      await worker.evaluate(() => chrome.action.openPopup());
      let popup;
      for (let i = 0; i < 50 && !popup; i++) {
        await new Promise(resolve => setTimeout(resolve, 100));
        popup = (await cdp.send('Target.getTargets')).targetInfos.find(t => t.url === url);
      }
      assert.ok(popup);
      const { sessionId } = await cdp.send('Target.attachToTarget', { targetId: popup.targetId, flatten: false });
      async function call(id, method, params = {}) {
        return new Promise((resolve, reject) => {
          const timer = setTimeout(() => reject(new Error('Popup inspection timeout')), 10000);
          function receive(evt) {
            if (evt.sessionId !== sessionId) return;
            const response = JSON.parse(evt.message);
            if (response.id !== id) return;
            clearTimeout(timer);
            cdp.off('Target.receivedMessageFromTarget', receive);
            if (response.error) reject(new Error(response.error.message));
            else resolve(response.result);
          }
          cdp.on('Target.receivedMessageFromTarget', receive);
          cdp.send('Target.sendMessageToTarget', {sessionId, message: JSON.stringify({id,method,params})}).catch(reject);
        });
      }
      await new Promise(resolve => setTimeout(resolve, 600));
      return call;
    }
    let call = await open();
    const { result } = await call(1, 'Runtime.evaluate', { returnByValue:true,
      expression: '({w:innerWidth,h:innerHeight,font:getComputedStyle(document.body).fontSize,overflow:document.querySelector("main").scrollWidth>innerWidth,ready:!document.querySelector("#scan").disabled})' });
    const dimensions = result.value;
    assert.ok(dimensions.ready && !dimensions.overflow);
    assert.equal(dimensions.font,'16px');
    if (expected) assert.deepEqual([dimensions.w,dimensions.h],expected);
    assert.ok(dimensions.w <= 800 && dimensions.h <= 600);
    const { data } = await call(2, 'Page.captureScreenshot');
    await fs.mkdir('output/audit', {recursive:true});
    await fs.writeFile('output/audit/popup-' + screen + '.png',Buffer.from(data,'base64'));
    assert.equal(await worker.evaluate(async () => (await chrome.runtime.getContexts({contextTypes:['POPUP']})).length),1);
    assert.equal(await worker.evaluate(async () => (await chrome.tabs.query({})).length),before);
    console.log('PASS native popup',screen,dimensions);
    if (!expected) return;
    const wait = async (test, label) => {
      for (let i = 0; i < 100; i++) {
        if (await test()) return;
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      throw new Error('Timeout: ' + label);
    };
    let id = 10;
    const evaluate = async expression => (await call(id++, 'Runtime.evaluate', {expression, returnByValue:true})).result.value;
    const badge = () => worker.evaluate(() => chrome.action.getBadgeText({}));
    const closed = () => worker.evaluate(async () => !(await chrome.runtime.getContexts({contextTypes:['POPUP']})).length);
    const hangar = await context.newPage();
    await wait(closed, 'opening a tab closes popup');
    let release, requests = 0;
    let gate = new Promise(resolve => { release = resolve; });
    await hangar.route('**/*', async route => {
      const url = new URL(route.request().url());
      const n = Number(url.searchParams.get('page') || 1);
      if (url.searchParams.has('pagesize')) {
        requests++;
        if (n === 2) await gate;
      }
      await route.fulfill({ contentType:'text/html', body:page(n, [row([item({model:'Scout ' + n})])], 2) });
    });
    await hangar.goto('https://robertsspaceindustries.com/en/account/pledges');
    call = await open();
    await evaluate('document.querySelector("#scan").click()');
    await context.pages()[0].bringToFront();
    await wait(closed, 'changing tabs closes popup');
    await wait(async () => await badge() === '50%', 'background progress');
    call = await open();
    assert.equal(await evaluate('document.querySelector("#progress").position'), 0.5);
    assert.match(await evaluate('document.querySelector("#source").textContent'), /2 sur 2 · 50 % · 1 entrée lue/);
    assert.ok(await evaluate('document.querySelector("#scan").disabled && !document.querySelector("#cancel").hidden'));
    const shot = await call(id++, 'Page.captureScreenshot');
    await fs.writeFile('output/audit/progress.png',Buffer.from(shot.data,'base64'));
    await evaluate('window.close()').catch(() => {});
    await wait(closed, 'manual close');
    release();
    await wait(async () => await badge() === 'OK', 'completion badge');
    call = await open();
    assert.ok(await evaluate('!document.querySelector("#download").disabled && document.querySelector("#progress").hidden'));
    assert.equal(await badge(), '');
    assert.equal(requests, 2);
    console.log('PASS native popup switch, reopen, close, completion and badge reset');

    for (const action of ['finish', 'cancel', 'close RSI']) {
      gate = new Promise(resolve => { release = resolve; });
      await evaluate('document.querySelector("#scan").click()');
      await wait(async () => await badge() === '50%', 'new scan');
      await evaluate('window.close()').catch(() => {});
      await wait(closed, 'popup closed during scan');
      if (action === 'close RSI') {
        await hangar.close();
        release();
        await wait(async () => await badge() === '!', 'RSI tab closed');
        call = await open();
        assert.match(await evaluate('document.querySelector("#status").textContent'), /HEJ_RSI_TAB/);
      } else {
        call = await open();
        if (action === 'cancel') await evaluate('document.querySelector("#cancel").click()');
        else release();
        await wait(async () => await evaluate('!document.querySelector("#scan").disabled'), action);
        if (action === 'cancel') {
          release();
          assert.match(await evaluate('document.querySelector("#status").textContent'), /HEJ_EXPORT_CANCELLED/);
        } else assert.ok(await evaluate('!document.querySelector("#download").disabled'));
      }
      assert.ok(await evaluate('document.querySelector("#progress").hidden'));
      await wait(async () => await badge() === '', 'reset');
      console.log('PASS reopened popup:', action);
    }
  } finally { await context.close(); }
}
(async () => {
  await check('1920x1080',[760,600]);
  await check('800x600');
})().catch(err => { console.error(err); process.exitCode = 1; });
