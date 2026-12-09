'use strict';
// Original vector artwork, rendered locally. No network or third-party assets.
const { chromium } = require('playwright');
const fs = require('node:fs/promises');
const path = require('node:path');
(async () => {
  const root = path.resolve(__dirname, '..');
  const icons = path.join(root, 'extension/icons'), store = path.join(root, 'assets/store');
  await fs.mkdir(icons, { recursive: true }); await fs.mkdir(store, { recursive: true });
  const svg = await fs.readFile(path.join(root, 'assets/icon.svg'), 'utf8');
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ deviceScaleFactor: 1 });
    await page.route('http://**/*', (route) => route.abort());
    await page.route('https://**/*', (route) => route.abort());
    for (const size of [16, 32, 48, 64, 96, 128]) {
      await page.setViewportSize({ width: size, height: size });
      await page.setContent(`<style>html,body{margin:0;background:transparent}svg{display:block;width:100vw;height:100vh}</style>${svg}`);
      await page.screenshot({ path: path.join(icons, `icon-${size}.png`), omitBackground: true });
    }
    for (const [width, height, file] of [[440, 280, 'promo-small.png'], [1400, 560, 'promo-marquee.png']]) {
      await page.setViewportSize({ width, height });
      await page.setContent(`<style>html,body{margin:0;width:100%;height:100%;background:#102436}main{height:100vh;display:flex;align-items:center;justify-content:center;gap:7vw}svg{width:44vh;height:44vh}.json{color:#afe8ce;font:700 29vh ui-monospace,monospace}.arrow{color:#aac9df;font:200 16vh system-ui}</style><main>${svg}<span class="arrow">→</span><span class="json">{ }</span></main>`);
      await page.screenshot({ path: path.join(store, file) });
    }
  } finally { await browser.close(); }
  console.log('PASS original icons (16/32/48/64/96/128), 440x280 and 1400x560 promotional images; local rendering only.');
})().catch((error) => { console.error(error.message); process.exitCode = 1; });
