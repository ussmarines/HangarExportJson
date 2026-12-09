# Notes for reviewers — 0.4.0

This desktop WebExtension has two related workflows: public local JSON export from the RSI hangar and optional, explicitly reviewed additions to an authorized Juliet personal hangar. The second feature does not grant Juliet membership or permissions. Its interface is French.

## Reproducible source

No minification, bundling, obfuscation, remote code or runtime dependency. The JavaScript in the browser ZIP is the source. `scripts/package.ps1` copies an explicit file allowlist and selects the browser-specific Manifest V3 background. `scripts/verify-package.py` compares all shipped bytes with local sources, verifies icons, permissions and SHA-256 files. Original icon source is `assets/icon.svg`; `scripts/publication-assets.cjs` renders its PNG sizes locally. Store artwork is not runtime code.

The source bundle contains build/test instructions, synthetic contracts and evidence. Node dependencies are development tools only. To reproduce local checks: `npm ci`, `npx playwright install chromium`, `npm test`, `npm run test:browser`, `npm run test:sync-browser`. Native-browser instructions are in `docs/VALIDATION.md` and `tests/native_sync.py`. The mocked browser suite explicitly marks its test-only pre-granted Juliet origin; shipped archives retain optional site permission.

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

Public JSON export requires the reviewer’s own normally authenticated RSI hangar. Do not send RSI credentials to the developer. The public Juliet feature is expected to refuse anonymous, unverified or unauthorized accounts. This refusal is intentional; local export remains available.

Authorized synchronization requires Juliet’s newly qualified session contract, including mandatory boolean `rsiVerified`. Missing/nonboolean values are rejected as invalid sessions; false requires verification. An older deployment without this field is not asserted compatible. Its authorized production delivery and authenticated acceptance are release prerequisites, distinct from the local synthetic PHP/MySQL recipe.

An authorized Juliet evaluation account, if requested by a store reviewer, must be provisioned by the Juliet owner and delivered only through the store’s private reviewer channel. Never place credentials in this document, the source ZIP, GitHub issues or store screenshots. A public account is not a substitute for authorized synchronization acceptance. The repository provides synthetic browser tests and the local PHP/MySQL integration protocol documented in validation, so the flows can be checked without modifying production hangars.

## Inert HTML parser warning

The linter flags the assignment to `template.innerHTML` in `content.js`. Fetched RSI HTML is parsed in a detached `<template>`. Its content is never attached to the live document. The parser reads an allowlist of vehicle fields; UI labels and diagnostics use `textContent`. There is no eval or code execution from fetched pages. Synthetic tests include remote image/script traps and reject unexpected network requests. This warning is documented, not suppressed or treated as a security approval.

## Update and distribution

Firefox add-on ID remains `hangarexportjson@ussmarines`. Do not change it for an update. Chrome Web Store identity is assigned by the publisher’s existing item or first submission. These ZIPs are unsigned candidates; signature and store approval are separate provider results. Neither a synthetic test nor these notes asserts production OAuth, live RSI completeness or store acceptance.
