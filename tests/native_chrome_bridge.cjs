'use strict';
// Playwright routes native Chrome traffic before it reaches TLS/security software.
// Selenium attaches to this owned browser to run the same UI acceptance scenarios.
const { chromium } = require('playwright');
const fs = require('node:fs/promises');
const http = require('node:http');
const path = require('node:path');
const [output, extension, fixturePort] = process.argv.slice(2);
let context;
const timeout = setTimeout(() => process.exit(1), 90000);
(async () => {
  const profile = await fs.mkdtemp(path.join(output, 'profile-'));
  context = await chromium.launchPersistentContext(profile, {
    channel: 'chrome', headless: false, acceptDownloads: true,
    ignoreDefaultArgs: ['--disable-extensions'],
    args: ['--enable-unsafe-extension-debugging', '--remote-debugging-port=0',
      `--proxy-server=http://127.0.0.1:${fixturePort}`, '--window-size=1280,950'],
  });
  await context.route('**/*', async (route) => {
    const request = route.request(), url = new URL(request.url());
    if (!['http:', 'https:'].includes(url.protocol)) return route.continue();
    if (!['juliet.sibylla.fr', 'api.juliet.sibylla.fr', 'robertsspaceindustries.com'].includes(url.hostname)) return route.abort();
    try {
      const headers = await request.allHeaders();
      const allowed = Object.fromEntries(Object.entries(headers).filter(([key]) =>
        ['cookie', 'content-type', 'x-csrf-token', 'idempotency-key', 'origin', 'access-control-request-method', 'access-control-request-headers'].includes(key)));
      const body = request.postDataBuffer();
      if (body) allowed['content-length'] = String(body.length);
      const response = await new Promise((resolve, reject) => {
        const upstream = http.request({ hostname: '127.0.0.1', port: fixturePort,
          path: url.pathname + url.search, method: request.method(), headers: { ...allowed, host: url.hostname } }, (res) => {
          const chunks = []; res.on('data', (c) => chunks.push(c));
          res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks) }));
        });
        upstream.on('error', reject); upstream.end(body);
      });
      await route.fulfill(response);
    } catch { await route.abort().catch(() => {}); }
  });
  const browser = context.browser(), cdp = await browser.newBrowserCDPSession();
  const installed = await cdp.send('Extensions.loadUnpacked', { path: path.resolve(extension) });
  const info = await cdp.send('SystemInfo.getProcessInfo');
  const browserPid = info.processInfo.find((p) => p.type === 'browser').id;
  const port = (await fs.readFile(path.join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0];
  clearTimeout(timeout);
  process.stdout.write(JSON.stringify({ extensionId: installed.id, debuggerAddress: `127.0.0.1:${port}`, browserPid }) + '\n');
  process.stdin.resume();
  process.stdin.once('data', async () => { await context.close(); process.exit(0); });
  process.stdin.once('end', async () => { await context.close(); process.exit(0); });
})().catch(async (error) => { console.error(error.message); clearTimeout(timeout); await context?.close(); process.exit(1); });
