# Notes for reviewers — 0.4.1

This desktop WebExtension has two related workflows: public local JSON export from the RSI hangar and optional, explicitly reviewed additions to an authorized Juliet personal hangar. The second feature does not grant Juliet membership or permissions. Its interface is French.

## Reproducible source

The Firefox package contains readable, unminified project JavaScript and uses Firefox 148+ native Document.parseHTML() with an explicit sanitizer configuration. No third-party library or remote code is shipped in that package. The Chrome package additionally contains the unmodified DOMPurify 3.5.1 distribution and Apache-2.0 license for Chromium without the native API; see THIRD_PARTY_NOTICES.md and the exact npm integrity in package-lock.json. `scripts/package.ps1` copies an explicit file allowlist and selects the browser-specific Manifest V3 background. `scripts/verify-package.py` compares all shipped bytes with local sources, verifies icons, permissions and SHA-256 files. Original icon source is `assets/icon.svg`; `scripts/publication-assets.cjs` renders its PNG sizes locally. Store artwork is not runtime code.

The source bundle contains build/test instructions, synthetic contracts and evidence. DOMPurify is vendored in Chrome only; the remaining Node dependencies are development tools. To reproduce local checks: `npm ci`, `npx playwright install chromium`, `npm test`, `npm run test:browser`, `npm run test:sync-browser`. Native-browser instructions are in `docs/VALIDATION.md` and `tests/native_sync.py`. The mocked browser suite explicitly marks its test-only pre-granted Juliet origin; shipped archives retain optional site permission.

## Permissions and data

- Static content scripts match only RSI `/account/pledges` and `/en/account/pledges` pages. A runtime pathname check repeats the restriction.
- `storage`: latest report in session storage; only the automatic-comparison preference in persistent local storage.
- `scripting`: isolated-world function execution in the selected, permitted Juliet tab. No page-world or externally connectable bridge, cookie API, broad host permission or remote script.
- Optional `https://juliet.sibylla.fr/*`: tab discovery, account verification, catalog/own-hangar reads and reviewed own-hangar additions.
- Requests run from this web tab to the closed API origin `https://api.juliet.sibylla.fr`, with CORS, `credentials: include` and rejected redirects. The browser sends the API host-only session; the extension does not inspect it. The web origin’s retired `/api/v1` paths intentionally return 410 and are not used as fallback.
- Firefox optional `websiteContent` / `personallyIdentifyingInfo`: explicit data consent before additions. Required data declaration is `none`; local export does not require Juliet transmission.
- POSTs contain model ID, `pledge` origin and optional callsign only, with the session CSRF token and one idempotency key. The token stays in the isolated tab, never in extension storage or diagnostics.

Privacy policy: `PRIVACY.md`. No telemetry or automatic reports. Downloads and user-confirmed Juliet additions remain under user control.

## Testing account restrictions

Public JSON export requires a normally authenticated RSI hangar. The publisher must arrange dedicated evaluation access; reviewers should not have to supply their personal RSI account or inventory. The public Juliet feature is expected to refuse anonymous, unverified or unauthorized accounts. This refusal is intentional; local export remains available.

Authorized synchronization requires Juliet’s newly qualified session contract, including mandatory boolean `rsiVerified`. Missing/nonboolean values are rejected as invalid sessions; false requires verification. An older deployment without this field is not asserted compatible. Its authorized production delivery and authenticated acceptance are release prerequisites, distinct from the local synthetic PHP/MySQL recipe.

Before final submission, the publisher must provision dedicated evaluation access for every account-restricted workflow, including a testable RSI hangar for collection and an authorized, RSI-verified Juliet account for synchronization. Supply the test URL, username, password and any MFA/login instructions only in the store’s private Notes to Reviewer. A reviewer’s personal RSI account must not be a prerequisite. Authorized Juliet access must be provisioned by its owner. No such credentials are included here: this part must be completed privately by the publisher before submission. Never place credentials in this document, the source ZIP, GitHub issues or store screenshots. A public account is not a substitute for authorized synchronization acceptance. The repository provides synthetic browser tests and the local PHP/MySQL integration protocol documented in validation, so the flows can be checked without modifying production hangars.

## HTML parsing correction in 0.4.1

The direct dynamic innerHTML assignment has been removed. Firefox calls Document.parseHTML() (the safe method, not parseHTMLUnsafe). The sanitizer removes scripts, styles, image/media/frame/embed nodes, SVG/MathML, templates, metadata and base/link nodes, and allows only class/href attributes. The returned document is read only for vehicle fields and pagination and is never attached to the live page. UI uses textContent. Missing native support fails closed as SANITIZER_UNAVAILABLE; the declared Firefox minimum is 148.0. The Chrome archive has the separately licensed sanitizer fallback described above.

The Firefox ZIP is validated without exclusions or disabled rules. Targeted real-browser checks cover fleet/pagination preservation, removal of active nodes/attributes, blocked external resource traps and fail-closed behavior. Historical native PHP/MySQL tests refer to the 0.4.0 archive hashes actually executed; they are not claimed as execution of the new 0.4.1 bytes. See docs/evidence/publication-0.4.1.json for the new package validation.

## Update and distribution

Firefox add-on ID remains `hangarexportjson@ussmarines`. Do not change it for an update. Chrome Web Store identity is assigned by the publisher’s existing item or first submission. These ZIPs are unsigned candidates; signature and store approval are separate provider results. Neither a synthetic test nor these notes asserts production OAuth, live RSI completeness or store acceptance.
