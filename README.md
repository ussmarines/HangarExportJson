# HangarExportJson

**[Chrome — Chrome Web Store](https://chromewebstore.google.com/detail/lhlcgigdcclpkgpkgalhocnkhgciggpi?utm_source=item-share-cb) · [Firefox — Mozilla Add-ons](https://addons.mozilla.org/en-US/firefox/addon/hangarexportjson/) · [0.4.1 browser ZIPs](deliverables/0.4.1/README.md) · [Latest GitHub release: 0.4.1](https://github.com/ussmarines/HangarExportJson/releases/tag/v0.4.1) · [Français](README.fr.md)**

**Available in stores:** install HangarExportJson from the Chrome Web Store or Mozilla Add-ons using the links above. The [dated store status and evidence limits](docs/publication/STATUS.md) record earlier submission details. The [stable GitHub 0.4.1 release](https://github.com/ussmarines/HangarExportJson/releases/tag/v0.4.1) is published with the exact unsigned ZIPs and French release notes. The [release receipt](docs/evidence/github-release-0.4.1.json) records the verified tag, Latest status and downloaded asset hashes. The repository includes [browser-specific ZIPs](deliverables/0.4.1/README.md) and a [test guide](TESTING.md). JSON export works without Juliet. Synchronization requires a signed-in, RSI-verified Juliet session with catalog access, own-hangar read/write permissions and enabled modules; public users receive an explicit access refusal. See the [error codes (French)](docs/ERRORS.md), [privacy policy](PRIVACY.md) and [publication dossier (French)](docs/publication/README.md).

Export RSI hangar vehicles as JSON, compare them with your Juliet hangar and add missing instances after review. Firefox uses its native safe HTML parser; Chrome bundles a local sanitizer fallback. Targets Firefox 148+ and Chrome 121+; other desktop Chromium browsers remain compatibility targets. [Browser evidence](docs/BROWSERS.md).

[Firefox 0.4.1 submission guide (French)](docs/publication/FIREFOX.md): Mozilla parser warning corrected; Firefox 148 minimum.

**Juliet synchronization:** click **Synchroniser avec Juliet** in RSI, or open the extension to select an existing format-2 file. Grant optional site access to discover your connected Juliet tab. Compare quantities, unknown models, name differences and Juliet-only possessions. Automatic mode opens a comparison after each export; additions still require explicit review. [Usage guide (French)](docs/SYNCHRONISATION.md).

**Experimental inventory: all exports report `complete: false`.** Missing export rows never trigger automatic deletion. Native Firefox 161 and Chrome 158 synchronization tests use real permission prompts and entirely synthetic inventories. Live-account acceptance remains a separate step. [Audit and results (French)](docs/AUDIT-2026-12-03.md).

## Installation

Install from the [Chrome Web Store](https://chromewebstore.google.com/detail/lhlcgigdcclpkgpkgalhocnkhgciggpi?utm_source=item-share-cb) or [Mozilla Add-ons for Firefox](https://addons.mozilla.org/en-US/firefox/addon/hangarexportjson/).

For manual installation, download and extract the current browser-specific archive:

- [Chrome and Chromium browsers — 0.4.1 ZIP](https://github.com/ussmarines/HangarExportJson/releases/download/v0.4.1/HangarExportJson-0.4.1-chrome.zip)
- [Firefox — 0.4.1 ZIP](https://github.com/ussmarines/HangarExportJson/releases/download/v0.4.1/HangarExportJson-0.4.1-firefox.zip)

Load the extracted directory containing `manifest.json` directly, then reload RSI. No build or npm installation is needed. The [0.4.1 delivery directory](deliverables/0.4.1/README.md) includes SHA-256 files. The repository ZIPs are unsigned manual-install packages; provider-distributed store packages and their signatures are separate artifacts.

Build from source with `powershell -NoProfile -File scripts/package.ps1`. Both archives are written under `output/installable/`; verify them with `python scripts/verify-package.py`. With **Code → Download ZIP**, the development directory is `extension`; dedicated browser archives are recommended.

**“Manifest file is missing or unreadable”:** select the extracted directory containing `manifest.json`, not a parent directory or repository root. See the [release guide](docs/RELEASES.md) for updates.

### Chrome

Install [HangarExportJson from the Chrome Web Store](https://chromewebstore.google.com/detail/lhlcgigdcclpkgpkgalhocnkhgciggpi?utm_source=item-share-cb), then open or reload [My Hangar](https://robertsspaceindustries.com/account/pledges).

For manual installation from the ZIP:

1. Open `chrome://extensions`.
2. Enable **Developer mode**.
3. Select **Load unpacked**, then the extracted folder containing `manifest.json`.
4. Open or reload [My Hangar](https://robertsspaceindustries.com/account/pledges).

The unpacked installation normally remains after a browser restart as long as its files remain available. Developer-mode notices and managed-browser policies may apply.

### Opera and Opera GX

1. Open `opera://extensions`.
2. Enable **Developer mode**.
3. Select **Load unpacked** and choose the extracted folder containing `manifest.json`.
4. Open or reload [My Hangar](https://robertsspaceindustries.com/account/pledges).

Opera uses the shared Chromium manifest and code. Actual Opera loading has not yet been tested; this is an intended compatibility target, not a certified result.

### Firefox

1. Open `about:debugging#/runtime/this-firefox`.
2. Select **Load Temporary Add-on…**.
3. Choose `manifest.json` in the extracted folder.
4. Open or reload [My Hangar](https://robertsspaceindustries.com/account/pledges). If Firefox requests site access, grant it for this site only.

**This ZIP installation is temporary and ends when Firefox restarts.** Use the Mozilla listing above for the version distributed by Mozilla; no signed XPI is committed in this repository. Version 0.4.1 requires Firefox 148+ for its native safe HTML parser. Store-installed acceptance is separate from the local synthetic tests.

### Edge, Brave and Vivaldi

Open `edge://extensions`, `brave://extensions` or `vivaldi://extensions`, respectively. Enable **Developer mode**, choose **Load unpacked**, and select the extracted folder containing `manifest.json`. Reload the RSI hangar. The [compatibility table](docs/BROWSERS.md) separates actual tests from unexecuted targets. This ZIP does not provide or qualify Safari or mobile installations.

## Use

Sign in to RSI normally. In My Hangar, select **Export my fleet as JSON**. Collection starts only on this click, reads pages sequentially and requests a download named `hangar-export-YYYY-MM-DD-HH-mm-ss.json` (UTC). Keep the tab open. Select **Cancel** to stop without downloading. Browser download policies may require allowing the download.

The export summary shows the number of vehicle instances written to JSON, without displaying unresolved-item lists. Interrupted collection is marked as partial. Diagnostic arrays remain in the JSON. Explicit non-fleet types and narrowly recognized untyped upgrade/non-fleet labels are excluded; unknown items remain unresolved. Review `warnings`, `unresolved` and `errors` in the file when investigating an export. A download request is not confirmation that the browser saved the file. No dashboard or configuration is needed.

The collector starts from page 1 without the current page's filters and uses the observed `/en/account/pledges` path. It follows next-page links and inspects nested pack contents. Unrecognized pages, login redirects, HTTP failures, identical page contents and limits stop collection with an explicit partial report. An empty page is reported as ambiguous, never as a proven empty account.

## Scope and privacy

The RSI collector stays restricted to the HTTPS hangar paths and authenticated same-origin GET requests. It never changes the RSI account. Version 0.3.0 adds `storage`, `scripting`, a browser-specific background context and optional host access only to `https://juliet.sibylla.fr`. No cookie API, broad host access, intermediary server, polling or automatic retry is used. See [security](docs/SECURITY.md).

No analytics or remote code. Synchronization transmits only matched model IDs and callsigns to your own Juliet hangar after review, using the existing Juliet tab's session. Exported fleet fields remain limited to model, manufacturer, category, quantity, names and source/parent references. Purchase IDs, prices, payment details, account identity and purchase dates are not exported. Review names before sharing or synchronizing them.

Direct ship and ground-vehicle candidates require supported item labels. Variants remain distinct; quantities are not guessed from titles. Unapplied upgrades, paints and equipment never become ships based on a title alone. The observed upgraded pack supplies its current model through included contents. General completeness across all RSI representations is **not qualified** yet.

## Included vehicles, without temporary loaners

Version 0.3.0 exports JSON format **2**, including four officially documented secondary models: **85X** with the 890 Jump, **Skylark** with the Constellation Mk V Centaurus, and **C8X Pisces Expedition + Ursa** with the Carrack Expedition C8X variant. Exact current parent/manufacturer matches trigger a local, dated rule table; no extra web request occurs. [Rules and official sources](docs/INCLUDED_VEHICLES.md).

Each instance identifies `source: "pledge"` or `source: "included"`. Included instances list their parents in `includedWith`. Multiple parents do not multiply a secondary allocation under the current RSI rule; independently pledged copies remain separate. Ambiguous same-pledge overlaps are reported rather than silently counted twice. Temporary replacement and Arena Commander loaners are never inferred. The rule table covers only these parents and always declares that limited coverage.

## Development

The [native format-2 Juliet contract](docs/JULIET_CONTRACT.md) and [synthetic fixture](contracts/juliet-v2.synthetic.json) remain available. The local Juliet checkout inspected for 0.3.0 now includes a native importer; synchronization targets its existing session, catalogue and own-hangar APIs. This does not establish which version is deployed. Collection diagnostics remain visible and require acknowledgment before additions.

Requires Node.js 22+ for tests only; no npm installation is required to use the extension. See THIRD_PARTY_NOTICES.md for the bundled Chrome sanitizer. Playwright is a development-only dependency for actual browser checks.

```sh
npm test
```

For browser checks, run `npm ci`, `npx playwright install chromium`, then `npm run test:browser`. All test responses are synthetic; no connected RSI account is used. Installation by players does not require these steps.

Load the `extension` directory directly after edits and reload the add-on and hangar tab. See [validation](docs/VALIDATION.md) before changing the adapter. Tests use synthetic data and do not prove real RSI behavior.

The [0.2.1 code review](docs/CODE_REVIEW.md) records each loop and timer's bound and cleanup. The extension schedules no collection while idle; grouping and overlap checks use in-memory indexes rather than repeated full scans.

## Support the project

If you find HangarExportJson useful, you can [make an optional donation through PayPal](https://www.paypal.com/paypalme/ussmarinesdot). Donations support the project's development and maintenance. No donation is required to download or use the extension.

## Uninstall

Open your browser's extensions manager and remove HangarExportJson. Remove downloaded JSON files separately if desired. Only the automatic-comparison preference is stored persistently; the latest report uses session storage. For an unpacked install, remove it before deleting its source directory.

## Browser references

Installation and extension guidance checked on 2026-10-31: [Chrome unpacked installation](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world), [Opera unpacked installation](https://help.opera.com/en/extensions/testing/), [Firefox temporary installation](https://extensionworkshop.com/documentation/develop/temporary-installation-in-firefox/), [Firefox signing](https://extensionworkshop.com/documentation/publish/signing-and-distribution-overview/), [MDN content scripts](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/Content_scripts).

## License and credit

Created and maintained by **[ussmarines](https://github.com/ussmarines)**. HangarExportJson is distributed free of charge under the [MIT License](LICENSE). You may use, modify and redistribute it, including commercially, provided you retain the copyright and license notice in copies or substantial portions. Donations are entirely optional.

This is an independent community project, not affiliated with Cloud Imperium Games. The project license does not grant rights to RSI trademarks or third-party game content.
