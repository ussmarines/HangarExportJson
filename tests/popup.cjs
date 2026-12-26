'use strict';
// Exercise the installed toolbar action, with no tab navigation to sync.html.
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require('playwright');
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
  } finally { await context.close(); }
}
(async () => {
  await check('1920x1080',[760,600]);
  await check('800x600');
})().catch(err => { console.error(err); process.exitCode = 1; });
