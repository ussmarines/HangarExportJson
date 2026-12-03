# Validation and remaining work

## Final native synchronization audit — 2026-12-03

The initial qualification below is superseded by the [native audit](AUDIT-2026-12-03.md). The shipped Firefox 161.0.1 package passes 29 full-flow checks and the native Google Chrome 158.0.8127.88 package passes 26. Both additionally pass the targeted inconsistent-readback scenario (four Firefox checks / three Chrome checks, including loading and real consent prompts). All use unmodified manifests, fresh profiles, real browser permission approval/refusal and synthetic network responses. No existing profile, authentication cookie or production inventory is used.

Audit fixes validate POST receipts and final readback, retain problem+json errors and serialize UI changes during host approval. Node tests pass (31); npm audit reports zero advisories. The original exporter runtime is unchanged. Current source/ZIP integrity and Mozilla manifest validation remain recorded in the audit. Live deployment/API acceptance on the owner's account, Mozilla signing and store distribution are separate from synthetic native tests and GitHub delivery.

Reproduce the native flows after packaging:

```powershell
python -m pip install --target output/native-deps -r tests/requirements-native.txt
npm run test:sync-native -- --browser firefox
npm run test:sync-native -- --browser chrome
npm run test:sync-native -- --browser all --scenario readback
```

Chrome's real permission dialog uses Windows UI Automation and requires an interactive desktop. Firefox uses its browser-chrome WebDriver context in a new headless test profile. The test-scoped `MOZ_REMOTE_ALLOW_SYSTEM_ACCESS` variable is supplied only to that owned Firefox process. The Chrome debugging flag is confined to its fresh automation profile. Firefox network responses are supplied through BiDi; native Chrome uses Playwright interception while Selenium drives the same window. The fixture binds only to loopback, blocks external hosts and never forwards requests. No certificate exception or system security change is required.

## Initial 0.3.0 local qualification — superseded by native audit above

- `npm test`: 31 passing tests, including seven new synchronization tests. Cases cover multiplicity, exact-name priority, retained extras, game-purchase exclusion, included-child provenance, unknown/ambiguous/inactive models, variants, malformed and oversized reports, stale snapshots, account changes, pagination rejection, CSRF and idempotency headers.
- `npm run test:browser`: the original 24 synthetic browser scenarios pass with the actual updated extension installed in Chromium 156.0.8078.4. Collection remains click-triggered and the local JSON download is retained.
- The dedicated Chrome package also passes those 24 synthetic scenarios in native Google Chrome 158.0.8127.88, in an isolated automation profile. This validates package loading and export; the new synchronization workflow was exercised in Chromium as described below.
- `npm run test:sync-browser`: Chromium loads a test copy of the extension with **only the mocked Juliet host pre-granted in the test manifest**. Runtime files are copied unchanged. Headless automation cannot accept the native optional-permission prompt; this is not evidence that the shipped prompt was clicked. The suite verifies comparison, no writes before acknowledgment, rejection of a changed snapshot, four sequential missing-instance additions, authenticated-header shape, final readback, repeat prevention, the RSI-to-worker-to-comparison transfer, acknowledgment reset and stopping at the first 403. Desktop and 390px screenshots are generated under `output/sync-browser/` and inspected; no page-level horizontal overflow.
- `powershell -NoProfile -File scripts/package.ps1`: separate allowlisted Chrome and Firefox archives with root-level manifests and SHA-256 files. No live export or browser profile is packaged.
- Mozilla `web-ext lint` against the dedicated Firefox build: **0 errors**, one existing `UNSAFE_VAR_ASSIGNMENT` warning at the inert `template.innerHTML` RSI parser. Firefox-specific manifest warnings are absent from this build. The parser boundary remains documented in [SECURITY.md](SECURITY.md).
- The dedicated Firefox archive directory was successfully installed as a temporary add-on in native Firefox 161.0.1 via `web-ext run`, with a new disposable profile. The owned test browser was stopped afterward. This proves loading, not the complete synchronization flow or its native data-consent prompt.
- Impeccable's mechanical UI detector returned an empty finding list for tracked changes. The new comparison page was also rendered and inspected directly.

At this initial qualification, real browser permission prompts and Firefox synchronization had not yet been tested. The native audit above subsequently resolved those test gaps without using a real account. Remaining limits are the deployed API version, live account/RSI acceptance and Mozilla signing. Automatic mode still prepares comparisons only; it does not apply additions without acknowledgment.

The final synchronization browser run additionally verifies automatic comparison after an ordinary JSON export and acknowledgment reset for a fresh export with identical content. It starts with a new isolated profile on each run to avoid cached extension workers and retained preferences. ZIP integrity checks verify the exact allowlist, current runtime bytes, browser-specific background/manifest fields, scoped permissions and both SHA-256 files.

Historical evidence below concerns the named versions and does not replace these limits.

## Evidence recorded on 2026-10-31

### Authorized live RSI inspection

An authenticated hangar was inspected through the Codex in-app browser, using only document reads and the existing pagination links. Its rendered pages were traversed in order; no purchase, upgrade, exchange, gift, naming or profile control was activated. No authentication secrets, purchase identifiers, prices or payment details were selected. No real account HTML, fleet export, custom name or purchase record is committed to this repository.

Observed contracts:

- The current visible path is `/en/account/pledges`. Legacy `/account/pledges` links redirect there.
- `.list-items` contains pledge rows; nested `.item` nodes carry included contents without needing to expand the account's action panels.
- `.title`, `.kind`, `.liner` and `.custom-name-text` provide item model, item type, manufacturer label and an optional custom name.
- `a.gt` is the next-page link; `a.raquo` is the last-page link. Treating the latter as the next page would skip inventory.
- The included content of an observed upgraded pledge shows its current model even though its pledge heading retains the original model. The adapter reads included content, not that heading.
- Ship, Skin, FPS Equipment, Component, Credits, Insurance and Hangar decoration types were observed. Some extras and unapplied upgrade items have no usable kind.

This validates DOM observations for one account snapshot. It does **not** prove that authenticated fetched HTML is identical to the hydrated DOM, that every historical pack/upgrade/quantity representation is supported, or that no item was ambiguously typed. The installed extension was not run against that connected session: the in-app browser does not expose extension installation here. Do not describe this as a successful real-account extension export.

### Synthetic extension execution

Environment: Windows (`win32`), Node.js 26.7.0, Playwright 1.64.1, bundled Chromium 156.0.8078.4, headless persistent isolated test profile. The actual Manifest V3 extension was loaded using Chromium extension flags. No existing browser profile or connected RSI session was used. All page and collection requests were intercepted and fulfilled with synthetic data.

The browser suite verified automatic content-script loading, explicit-click collection, two pages, nested pack contents, legitimate identical copies, a distinct variant, a custom name, an explicit ground-vehicle label, an upgraded final-model item, excluded non-vehicles, an ambiguous extra, downloaded JSON and its filename, concurrent-run prevention, cancellation without a download, 429 termination without retry, unknown markup, streamed-response size limits and pagination selection. Remote resource traps in fetched HTML produced no extra requests or execution. Untrusted labels remained text. A screenshot was visually inspected.

Twenty-one Node tests cover grouping and names, unknown contents, multiple pages, repeat-page ambiguity, partial errors, cancellation, page/entry limits, output-field privacy and the included-vehicle rules. They include 10,000 distinct items and collision-safe tuple grouping. These are synthetic logic tests and do not qualify RSI behavior.

### Included-vehicle verification (0.2.0)

The four derived models are supported by the official RSI source reviewed in [INCLUDED_VEHICLES.md](INCLUDED_VEHICLES.md). Rules require the final parent variant and manufacturer, preserve parent provenance, apply the documented non-stacking secondary allocation, and never consume the temporary Loaner Ship Matrix. Tests cover independently pledged child copies, same-pledge ambiguity, traversal-order independence, upgrading away from a parent and negative loaner-provider cases.

The actual Chromium extension was also exercised with a second synthetic two-page scenario containing all supported parents, two legitimate copies of one parent, an independently pledged child and a temporary-loaner provider. The downloaded version-2 file contained the four supported secondary models, one shared secondary allocation for repeated parents, the independent child and no temporary substitutes. The rest of the browser suite remained green.

A private offline comparison using only model/manufacturer projections from user-supplied export files produced the same model quantities after the documented spelling equivalences. Those input files and results remain outside tracked project files. This checks the expansion logic against an external export, not the extension's real authenticated download or a live ASOP inventory.

## Reproduce

Release 0.2.4 preserves the runtime and JSON format validated above. Packaging checks compare the archived files with the tagged commit, confirm the manifest's version-only change, verify the included synthetic contract and generate a SHA-256 checksum. Unchanged runtime and browser evidence is reused; the two additional contract tests have their own successful evidence. The original release assets remain intact.

Two additional producer contract tests verify the shared [Juliet fixture](../contracts/juliet-v2.synthetic.json) against real `result()` output and check five expanded instances, distinct callsigns, a terrestrial vehicle, shared inclusion provenance and retained diagnostics. They can be run independently with `node --test tests/contract.test.cjs`. The existing 21 unchanged Node checks and Chromium evidence remain applicable: no production or browser-test code changed for this contract. No Juliet consumer integration test has passed or been claimed here; the legacy parser rejected the canonical object at the recorded inspection. This does not establish the current state of a newer consumer.

The [0.2.1 source review](CODE_REVIEW.md) describes the removal of repeated full scans and a redundant link fallback. The affected browser suite additionally exercises a genuinely stalled synthetic response until the production 15-second request timeout, then verifies the controls recover. No real account is used for this check.

Installation needs no development tools. To run checks from the repository root:

```sh
npm ci
npm test
npx playwright install chromium
npm run test:browser
```

Browser checks use an isolated profile and synthetic data only. Artifacts under `output/playwright/` are ignored by Git, including the synthetic screenshot and sample export. Do not put real account data there for publication. Unit tests require no browser.

Re-run affected checks after adapter, UI, manifest or transport changes. Reuse unchanged successful evidence. Documentation-only edits do not require re-running browser tests.

## Historical release gaps (see current browser evidence below)

- Execute the installed extension in an explicitly authorized real RSI browser session and compare its file against the visible inventory, including filtered starting pages and session expiry. Never copy session cookies into an automated profile.
- Test actual Firefox loading, permissions, cancellation and download behavior. Firefox's signing declaration is present, but no signed XPI is available. Browser-engine DOM tests alone do not prove add-on installation.
- Test the unpacked extension in actual Chrome and Opera. Chromium execution is evidence for the shared engine, not certification for every branded browser.
- Qualify multi-ship packs, repeated identical pages, applied and unapplied upgrades, explicit quantities, long/ambiguous names and ground vehicles across additional independent layouts.
- Define stronger completeness evidence before changing `complete` to `true`. Untyped extras remain unresolved; the small included-vehicle table is explicitly partial and requires source review when RSI changes it.
- The project is distributed free of charge under the MIT License with the ussmarines copyright notice retained. The GitHub v0.2.4 prerelease distributes the committed source, license, consumer contract and synthetic fixture as a ZIP with a SHA-256 checksum. It does not provide a signed XPI, store submission or completed real-account qualification; browser settings have not been changed.

No compatibility with Juliet or other fleet importers has been tested.

## 0.2.6 summary and non-fleet recognition

The user supplied a real Firefox-generated JSON with 40 vehicle instances and no declared collection errors. This is user-reported Firefox execution evidence, not an independently observed complete inventory or browser qualification. No private export or pasted account data is committed.

Synthetic checks cover compact instance counts, hidden on-page diagnostics, empty/interrupted summaries, typed ancillary non-fleet exclusions, and narrow untyped labels. Unknown ancillary content stays unresolved in the JSON. Labels alone never add a vehicle. Downloads are requested; successful disk storage cannot be inferred by the extension.

## 0.2.7 desktop browser compatibility

On 2026-11-01, the user explicitly confirmed that Firefox works. Keep this as user-confirmed real-account execution with exact browser/add-on versions unspecified. It is not proof of complete inventory or Firefox 140 minimum-version qualification. Runtime core.js and content.js are unchanged from 0.2.6.

Actual Chrome 156.0.8078.74 and Edge 156.0.4314.58 on Windows each passed all 24 synthetic extension scenarios. Tests used fresh isolated automation profiles and CDP installation of the real unpacked extension, not script injection in place of installation. Initial harness attempts had disabled extensions by default; the final harness explicitly permits extensions only in its owned test process. The successful runs include content-script injection, JSON downloads, summary counts, cancellation, timeouts and rate limits. Existing 24 Node tests and Chromium 0.2.6 evidence remain valid for unchanged runtime logic.

See [BROWSERS.md](BROWSERS.md) for installation, version evidence, unexecuted Opera/Opera GX/Brave/Vivaldi targets and Safari/mobile limits. This supersedes the historical Firefox/Chrome/Edge execution gaps above, without claiming an independently checked live Firefox account or branded-browser live RSI exports. No signing protections or user browser settings were changed.
