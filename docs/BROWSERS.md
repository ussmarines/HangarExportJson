# Browser compatibility — 0.4.1 candidate

Firefox 0.4.1 now requires **148+**, using the native safe HTML Sanitizer API. Its archive omits DOMPurify entirely. Chrome keeps its **121+** minimum through an unmodified local DOMPurify 3.5.1 fallback. Feature detection selects native parsing where available; no unsafe parsing fallback is used. Current-package tests: Chromium 156 export suite 27 checks, synchronization mock suite, and native Firefox 161.0.1 full flow 30 checks. The native run passed its assertions and exited 0; a Selenium BiDi callback exception during teardown is retained in the validation receipt and is not an extension or AMO validator warning. Every intermediate browser version is not individually qualified.

## Historical 0.4.0 evidence

Historical corrected 0.4.0 packages pass native Windows full-flow tests in Firefox 161.0.1 (**30 checks**) and Chrome 158.0.8127.108 (**27 checks**), plus inconsistent-readback scenarios. Both use a strict Juliet web tab and the separate API origin with the browser-managed host-only HttpOnly session. Native optional permissions are approved/refused in fresh profiles. These runs use synthetic intercepted responses; PHP/MySQL integration and public read-only results are recorded separately in [validation](VALIDATION.md). They do not prove OAuth or live-account writes. Declared minima remain Firefox 142 and Chrome 121; no claim is made for every intermediate version or untested branded browser.

## Historical 0.3.0 evidence

Version 0.3.0 builds two Manifest V3 archives with identical runtime scripts and browser-specific manifests. Chrome 121+ uses `background.service_worker`; Firefox 142+ uses `background.scripts` and optional built-in data-transmission consent. The source manifest includes both background entries for development; the packaging script removes the irrelevant entry for each browser. This follows the documented [cross-browser background fallback](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/background).

Build with `powershell -NoProfile -File scripts/package.ps1`. The Chrome archive also targets desktop Chromium derivatives. The Firefox archive has no Chrome-only manifest fields; the Chrome archive has no Gecko-only fields. Runtime access to Juliet is optional and limited to `https://juliet.sibylla.fr/*`; there is no `<all_urls>` permission. See [the synchronization guide](SYNCHRONISATION.md).

Current native synchronization evidence on Windows: **Firefox 161.0.1: 29 full-flow checks; Chrome 158.0.8127.88: 26 full-flow checks.** Both dedicated packages keep their shipped manifests unchanged. Optional site permissions are approved and denied through the real browser prompts; Firefox's optional data consent is also tested in both directions. Each browser additionally rejects a final hangar readback that disagrees with the saved receipts. HTTPS application responses are synthetic and provided through browser network interception; no real-account session or production write is used. See [audit and exact evidence](AUDIT-2026-12-03.md). Earlier Chrome/Edge/Firefox evidence below belongs to 0.2.x.

## Historical 0.2.7 evidence

The following table and download examples describe the previously published package. They do not establish native synchronization support for 0.3.0 in every browser.

## Evidence and installation

Extract `HangarExportJson-0.2.7.zip` first. The selected folder must contain `manifest.json` directly. Reload the RSI hangar tab after installing or updating. Allow access to the RSI hangar if requested. Managed-browser policies may prevent manual loading.

| Desktop browser | Evidence | Manual installation |
| --- | --- | --- |
| Firefox 140+ | User confirmed successful real-account export on 2026-11-01; exact Firefox/add-on versions not supplied. No runtime change in 0.2.7. The minimum 140 version is declared, not separately tested. | `about:debugging#/runtime/this-firefox` → Load Temporary Add-on → extracted `manifest.json`. |
| Google Chrome | Actual Chrome 156.0.8078.74, 24 synthetic extension scenarios on Windows. | `chrome://extensions` → Developer mode → Load unpacked → extracted folder. |
| Microsoft Edge | Actual Edge 156.0.4314.58, 24 synthetic extension scenarios on Windows. | `edge://extensions` → Developer mode → Load unpacked → extracted folder. |
| Chromium | 24 synthetic extension scenarios passed for unchanged 0.2.6 runtime. | `chrome://extensions` → Developer mode → Load unpacked. |
| Opera / Opera GX | Intended compatible desktop targets through Chromium extension support; not installed or executed here. | `opera://extensions` → Developer mode → Load unpacked → extracted folder. |
| Brave | Intended compatible desktop target through Chromium extension support; not installed or executed here. | `brave://extensions` → Developer mode → Load unpacked → extracted folder. |
| Vivaldi | Intended compatible desktop target through Chromium extension support; not installed or executed here. | `vivaldi://extensions` → Developer mode → Load unpacked → extracted folder. |
| Safari | Not provided by this ZIP. Requires Apple conversion/packaging and testing. | No Safari installation artifact supplied. |
| Mobile browsers | Not qualified by this release. | Desktop instructions do not establish Android/iOS support. |

A successful synthetic browser test checks actual add-on loading, content-script injection, collection, JSON download, compact count, cancellation and error handling. It does not prove complete live RSI inventories, other operating systems or every branded Chromium browser. Version 0.2.7 changes manifest metadata and test/documentation coverage only; the collector and UI are byte-for-byte unchanged from 0.2.6.

## Firefox persistence

Temporary loading works without signing and ends when Firefox closes. A permanent standard-Firefox installation requires Mozilla signing. This release does not contain a signed XPI and does not require disabling signing checks. See [Mozilla temporary installation](https://extensionworkshop.com/documentation/develop/temporary-installation-in-firefox/) and [signing and distribution](https://extensionworkshop.com/documentation/publish/signing-and-distribution-overview/).

## Reproduce branded-browser checks

With development dependencies installed, use PowerShell from the repository root:

```powershell
$env:HANGAR_BROWSER_CHANNEL = 'chrome' # or 'msedge'; default is 'chromium'
npm run test:browser
```

Tests load the actual unpacked extension into an isolated persistent automation profile, serve only synthetic responses and close the owned browser afterward. Chrome/Edge use CDP `Extensions.loadUnpacked`; the debugging switch is confined to the test process. These are not user installation steps. No existing browser profile, login session or global setting is used. Test results and profiles remain ignored under `output/`.

## Official browser references

- [Chrome unpacked installation](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world#load-unpacked)
- [Edge sideloading](https://learn.microsoft.com/en-us/microsoft-edge/extensions-chromium/getting-started/extension-sideloading)
- [Opera extension platform](https://help.opera.com/en/extensions/)
- [Brave Chrome-extension support](https://brave.com/learn/using-chrome-extensions-in-brave/)
- [Vivaldi extension installation](https://help.vivaldi.com/desktop/appearance-customization/extensions/)
- [Safari extension packaging](https://developer.apple.com/safari/extensions/)
