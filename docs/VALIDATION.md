# Validation and remaining work

## Native regression tests after the Firefox BiDi fix — 2026-12-15

These runs used the test harness at commit `e8ae30a`, Selenium 4.55.0 and Playwright 1.66.0 on Windows. The harness removes the Firefox network intercept before closing the BiDi connection. Both browser packages matched the released 0.4.1 ZIPs byte for byte.

| Browser | Full native synchronization (`--scenario full`) | Final readback mismatch (`--scenario readback`) |
| --- | --- | --- |
| Firefox 162.0 | PASS, 30 checks on each of two runs | PASS, 4 checks |
| Chrome 158.0.8127.108 | PASS, 27 checks | PASS, 3 checks |

All runs exited successfully. The Firefox logs showed no BiDi callback exception during teardown. The full scenarios exercised native permission prompts, reviewed additions, and recovery after partial or uncertain writes. The targeted readback scenario verified that a mismatch prevents the extension from reporting success.

The tests used fresh profiles and synthetic loopback responses. This evidence covers local native browser testing. Store-installed builds and production Juliet are outside its scope.

### BiDi teardown failure detection — commit `dca9386`

- **Firefox 162.0, injected teardown failure.** The four `readback` checks passed. A local probe then injected an `AttributeError` in a simulated Selenium BiDi callback during teardown. The native test reported `Firefox BiDi background exception`, exited with code 1 and did not write a success `result.json`.
- **Firefox 162.0, normal full run.** All 30 checks passed, and the runner reported success after teardown.
- **Chrome 158.0.8127.108, full run.** All 27 checks passed against the verified 0.4.1 ZIP. The runner exited with code 0 without a teardown exception.

## Stable GitHub release 0.4.1 — 2026-12-10

The [release](https://github.com/ussmarines/HangarExportJson/releases/tag/v0.4.1) is public, isDraft=false, isPrerelease=false and verified through releases/latest. Its exact remote tag commit, French body and four downloaded assets are recorded in [the release receipt](evidence/github-release-0.4.1.json). The Firefox/Chrome ZIPs remain identical to the validated and submitted archives. No runtime change or new browser/store/production test is inferred from this publication.

## Store submissions reported by the owner — 2026-12-09

The owner supplied the Firefox AMO listing and reported Chrome 0.4.1 submitted for Google review. See [store status](publication/STATUS.md) and its [structured record](evidence/store-status-0.4.1.json). The Firefox page could not be independently retrieved by the public browsing tool; no installed store version or signature is asserted. Chrome approval and its listing URL remain unknown. No production Juliet acceptance, runtime change or replacement of submitted ZIPs is inferred. Historical local receipts retain their original scope and status.

## Firefox submission correction 0.4.1

The direct dynamic innerHTML assignment is removed. Firefox's safe Document.parseHTML() performs sanitization with only class/href attributes retained and active/resource elements removed. Fetched nodes are never attached. Firefox now requires 148+, and its archive contains no third-party library. Chrome retains 121+ using an unmodified DOMPurify 3.5.1 fallback, separately licensed and pinned.

Current exact package checks: 35 unit tests; Chromium 156 export suite 27 checks (including native/fallback equivalence, resource traps and unavailable sanitizer); mocked synchronization suite; native Firefox 161.0.1 full-flow 30 assertions, including collector/background transfer and native host/data permission approval/refusal. The native run exited 0 and wrote its result before a Selenium BiDi callback exception during teardown; this harness cleanup warning is retained separately in the receipt. No new PHP/MySQL or production recipe was performed or inferred from historical 0.4.0 results.

Mozilla web-ext 10.9.0 validates the actual Firefox ZIP with **0 errors, 0 warnings, 0 notices**, without file exclusions or disabled rules. Exact artifact hashes and limits are in [the 0.4.1 receipt](evidence/publication-0.4.1.json), with the [validator JSON](evidence/web-ext-0.4.1.json). The [Firefox submission guide](publication/FIREFOX.md) covers version notes and the owner’s decision to provide no Juliet demo account or test environment. Store submissions are now owner-reported as documented above; provider decisions/signatures, required Juliet server-contract delivery and store-installed acceptance remain separate evidence.

## Manual test delivery 0.4.0 — 2026-12-09

The owner requested repository delivery and browser ZIPs for manual acceptance, deferring official release/signing. Final artifacts are versioned in `deliverables/0.4.0/`, with installation and test steps in `TESTING.md`. Chrome SHA-256: `b0926a143d9b41d93b419e2179223c7e2270f567ccd8514d36d9d2cc12323062`; Firefox: `d0284e414d72087d77e07add4deea0689a9d08e4ca3778bbeeeb6573aa26751e`.

The runtime differs from the preceding qualified candidate only by LF line-ending normalization required by `.gitattributes`; canonical runtime hashes were compared before/after. The packager now fixes ZIP timestamps before opening each entry, and two builds produce identical hashes. The first timestamp-setting attempt failed and was corrected before the retained ZIPs were built. Each ZIP passes manifest, allowlist, source-byte, icon and checksum validation; `--git-ref HEAD` also verifies the committed source bytes and derived browser manifest after commit.

The [member-level canonical comparison receipt](evidence/delivery-canonical-comparison-0.4.0.json) keeps native-executed and delivered archive hashes separate. Nine runtime text members per browser match the retained pre-LF canonical fingerprints; the manifest matches the unchanged canonical source and browser derivation, and remaining members match committed sources. Neither side retained the original native ZIP copies, so no fresh raw old-member/new-member comparison or old raw digest is claimed. Native results remain `PASS_REUSED_BY_SCOPE` for unchanged behavior and are not directly attributed to the delivered container hashes. No browser/MySQL recipe was repeated for this documentation check.

Current checks: **35 unit tests pass**, **24 Chromium export scenarios pass**, and the cross-origin Chromium synchronization suite passes. Historical native/server evidence below is reused only for unchanged behavior, not as a claim that its old ZIP hashes match these normalized delivery files. No live-account browser session or production write was used for this final delivery.

Juliet's agent confirmed that no server release/deployment was started by this coordination and the mandatory RSI session contract remains in its qualified candidate. The owner can test JSON export now; authenticated synchronization requires that contract to be delivered separately. No official 0.4.0 release, tag, store submission or signing is performed.

## Local public candidate 0.4.0 — 2026-12-09

The publication-preparation pass adds six icon sizes and manifest references. A read-only check exposed a deployment mismatch: the web origin’s `/api/v1` routes intentionally return HTTP 410, while Juliet uses `https://api.juliet.sibylla.fr`. The adapter now uses only that closed mapping, credentialed CORS and browser-managed API session cookies from the strictly selected web tab. No host permission or CORS policy was broadened. `HEJ_CONTRACT_API_UNAVAILABLE` distinguishes a retired endpoint from user access denial.

Current corrected archives verify with Chrome SHA-256 `880ae445c24ef3f18a71052f3a0092b01423d9f3fb10b86c97a97d446af4d830` and Firefox `725d8985bebe428b73deef3df7fdf69a5b361862d9f4594b2c9818530ce972b2`. The 35 unit tests and updated Chromium sync suite pass. Native corrected packages pass **30 Firefox / 27 Chrome checks**, including real consent approval/refusal, API host-only HttpOnly session, web Origin, authorized writes, revocation, uncertain response recovery and readback. Results: `output/native-sync/firefox-q0enodw8/result.json`, `output/native-sync/chrome-9ste9j7c/result.json`. Interception did not expose automatic OPTIONS; no browser preflight proof is claimed from those mock runs. Two initial fixture failures (favicon routing and an unsupported preflight-observation assertion) were corrected without changing runtime; only the final runs above are PASS.

The 24 export scenarios remain valid for the unchanged collector/download path. Store captures use the real extension UI with synthetic data; three 1280×800 captures and original promotional images were inspected. `web-ext 10.9.0` reports zero errors and the documented inert-template warning. The separate current server receipt records **11 targeted PASS / zero failures**, including 13 business refusals without side effects, three authorized creations and idempotent replays. The real browser-to-PHP/MySQL integration is tracked separately below when available.

Public read-only verification against the corrected API returns **401 AUTH_REQUIRED** for session/catalog/personal-hangar requests without credentials, with the expected credentialed CORS response for the web origin. Retired web paths return the expected 410. Evidence: `docs/evidence/juliet-public-readonly-0.4.0.json`. No authenticated production request or production write was performed.

### Real archives against the isolated PHP/MySQL server

The first composed run passes **13 Firefox / 12 Chrome scoped checks** with unchanged archives, real browser permissions, two origins, API host-only HttpOnly sessions and real PHP/MySQL handlers. For each browser: anonymous and revoked RSI access are refused; closing Hangars/Catalog after comparison prevents POSTs; five reviewed additions produce exactly five possessions, receipts and audits; losing a real 201 after commit leaves exactly one effect and recovery adds the four remaining instances without duplication. Provider effects and production writes are zero.

The first parent run remains **FAIL** because its proxy failure counter is one. Browser-flow successes do not override this lifecycle guard. PHP/proxy shutdown and MySQL shutdown/server exit zero were confirmed by Juliet’s coordinator, and an independent rehash found no incoming source drift. The original parent’s missing final source hash is not rewritten into a PASS. First-attempt receipt: `docs/evidence/juliet-addon-archives-first-attempt-0.4.0.json`.

Review of that ledger found one Firefox OPTIONS 403. The browser transport filters omitted the preflight request headers; they now preserve `Access-Control-Request-Method` and `Access-Control-Request-Headers`. No runtime/archive or server CORS policy changed. A short two-browser comparison/add/readback case tests this harness correction; unchanged business refusal and recovery cases are not blindly repeated. Explicit real-server OPTIONS probes are distinguished from browser-generated preflights. OAuth and production TLS/authenticated writes remain outside the local recipe.

**Final targeted requalification passes:** six Firefox and five Chrome checks on the final archives, with the corrected transport and mandatory boolean RSI session field. Each archive creates and reads back exactly one possession/receipt/audit. Real server OPTIONS accepts the exact web origin (204) and rejects a foreign origin (403); no automatic browser OPTIONS was observed in this short intercepted run. The lifecycle retains one startup connection failure in its counters, while the peer phase records **zero failures**, two successful writes and no provider/production effect. The new parent is **PASS**, with identical before/after source hash `3963436d1d3038527837a278f0da9a234989459dfb0d61cd0b042393d8cfebc5`, PHP/proxy stopped, and MySQL shutdown/server exit zero. Receipts: `docs/evidence/juliet-addon-archives-0.4.0.json`, `docs/evidence/juliet-addon-lifecycle-0.4.0.json`.

Final ZIP hashes: Chrome `2e5f65e5c6b22f6909ed00d227b8adb03af2d5e6f0e08edabcb449cc42300f14`, Firefox `1a1269220e196b957acb1a75bb7e33c55fcdbd3c4f279079ba2c456837233826`. The 35 unit tests pass with missing, null, string, numeric, object and array RSI verification values rejected before inventory reads/writes. The current cross-origin Chromium sync/store-capture suite also passes. Earlier true/false branch results are reused only by scope; this does not rename their failed parent or claim their older ZIP hashes match these final archives. Current Mozilla lint has zero errors and the documented warning.

The new Juliet session contract must be delivered separately before claiming authenticated compatibility on the public deployment. An older instance without mandatory boolean `rsiVerified` is rejected. No deployment, signed store submission, publisher agreement, authenticated production session or production mutation was performed here. The local publication dossier is complete; publisher-controlled steps and deployed-account acceptance remain explicit release gates.

### Earlier local candidate, before the web/API correction

- `npm test`: **35 tests pass**. Access cases include anonymous/public sessions, each missing capability, missing/disabled modules, unverified RSI, revocation during reads and between additions, HTTP refusals, malformed responses, timeout codes, uncertain writes, safe error formatting and the serialized adapter without closure dependencies. Existing format-2 producer/consumer tests still pass.
- `npm run test:browser`: **24 Chromium 156.0.8078.4 export scenarios pass**, including local JSON download without Juliet requests, cancellation, timeout, rate limiting, inclusion rules and inert parsing.
- `npm run test:sync-browser`: passes with unchanged runtime scripts and a test-only pre-granted mocked Juliet host. It additionally checks anonymous/public/module/RSI refusals before inventory reads, revocation after review with zero POSTs, invalidation of the earlier plan and normal authorized recovery. Desktop and 390px captures are generated under `output/sync-browser/`; both inspected. Native permissions are covered separately below.
- `python tests/native_sync.py --browser all`: **29 Firefox 161.0.1 checks and 26 Chrome 158.0.8127.108 checks pass**, with unmodified 0.4.0 packages, fresh profiles, real browser permission approval/refusal and entirely synthetic responses. Results: `output/native-sync/firefox-n1vuqlfa/result.json` and `output/native-sync/chrome-mwdb0i76/result.json`.
- `python tests/native_sync.py --browser all --scenario readback`: **4 Firefox / 3 Chrome checks pass**, including refusal to claim success when the final readback differs. Results: `output/native-sync/firefox-71zo2u5e/result.json` and `output/native-sync/chrome-8xl5mt22/result.json`.
- Packaging and `python scripts/verify-package.py`: both archives pass manifest, exact runtime bytes, allowlist including `errors.js`, scoped permissions and SHA-256 verification. Chrome: `34d6c2edcb00658d37f7e37518b7dac2db6a5d2793b887637d2836e6912e1908`; Firefox: `4965f2b167b32f7afc2f10b1ad058fa5a81c68d8bdb83c40af663a44f662ab6b`.

Juliet’s agent documented the server contract and current revocation controls in `docs/ouverture-2026-12-13/03-extension-hangar.md` in its repository. That source review is separate from server SQL/HTTP qualification, which remains pending for this specific path at this recording. No production request, existing browser profile or real account inventory was used. No signing, store approval, tag or remote release was performed. Deployed-version authenticated acceptance and public store preparation remain separate gates.

The following sections are historical evidence for their named versions.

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
