# Changelog

## 0.5.1 — 2026-12-26

[GitHub release](https://github.com/ussmarines/HangarExportJson/releases/tag/v0.5.1) · [French release notes](docs/releases/0.5.1.fr.md) · [Chrome ZIP](https://github.com/ussmarines/HangarExportJson/releases/download/v0.5.1/HangarExportJson-0.5.1-chrome.zip) · [Firefox ZIP](https://github.com/ussmarines/HangarExportJson/releases/download/v0.5.1/HangarExportJson-0.5.1-firefox.zip)

- Keep RSI scans running when the popup closes or the user switches tabs.
- Show the percentage of pages read on the toolbar icon when the total is known. Otherwise, show the current page.
- Restore progress, entry count and cancellation controls when the popup reopens. Show `OK` or `!` on the icon for unattended results.

## 0.5.0 — 2026-12-26

[GitHub release and French release notes](https://github.com/ussmarines/HangarExportJson/releases/tag/v0.5.0) · [Chrome ZIP](https://github.com/ussmarines/HangarExportJson/releases/download/v0.5.0/HangarExportJson-0.5.0-chrome.zip) · [Firefox ZIP](https://github.com/ussmarines/HangarExportJson/releases/download/v0.5.0/HangarExportJson-0.5.0-firefox.zip)

- Moved scanning, comparison and diagnostics into a wider toolbar popup. Removed the RSI page overlay and JSON file import.
- Added individual selection of pledge removals after a fresh scan. No removal is preselected. In-game purchases are preserved.
- Improved comparison speed for large fleets and added verification after synchronization.
- Kept local JSON export available even when a fleet exceeds Juliet’s sync limits.
- Added recovery of the last successful scan during the browser session and a searchable JSON log of the last 500 local events.

## 0.4.1 — 2026-12-10

- Publish the stable [GitHub release](https://github.com/ussmarines/HangarExportJson/releases/tag/v0.4.1) as Latest, with French release notes, the unchanged Firefox/Chrome ZIPs and their checksums. Verify the remote tag commit, both public release endpoints and all four downloaded asset files; retain the [release receipt](docs/evidence/github-release-0.4.1.json).
- [Notes de version françaises](docs/releases/0.4.1.fr.md).

### Store submissions reported on 2026-12-09

- Record the owner-supplied Firefox listing URL and Chrome submission pending Google review. Update French/English installation links to the current 0.4.1 ZIPs; retain provider approval, signature and deployed-Juliet acceptance as separate evidence.
- Align publication text with the owner’s decision to provide no Juliet demo account or test environment. Preserve the exact submitted browser archives and historical validation receipts.

### Prepared candidate changes

- Remove the dynamic innerHTML assignment reported by Mozilla. Parse RSI responses with the native safe Document.parseHTML API, strip resource/active elements and retain only class/href attributes. Never attach fetched nodes to the live page.
- Require Firefox 148+ for the native sanitizer; keep Chrome 121+ using an unmodified, pinned DOMPurify 3.5.1 fallback in the Chrome package only, with its Apache-2.0 license. Do not suppress linter rules or modify third-party code.
- Fail closed with the documented SANITIZER_UNAVAILABLE collection diagnostic if no safe parser is available. Preserve JSON format 2, quantities, names and pagination.
- Add browser regression coverage for native/fallback equivalence, resource traps, removed attributes and missing sanitizer support. Prepare detailed Firefox version/reviewer notes, listing fields, source archive, icon, screenshots and submission guide. The owner provides no Juliet demo account or test environment; Juliet's required session contract still needs authorized server delivery.
- Preserve the 0.4.0 deliverables and their historical evidence. The repository ZIPs remain unsigned. The stable GitHub publication is recorded above; browser-store acceptance/signatures remain separate.

## 0.4.0 — Unreleased

- Keep public JSON export independent of Juliet. Refuse synchronization before reading inventory unless the connected session has catalog/hangar access, own-hangar write permission and both modules enabled.
- Recheck access after reading and before every addition; clear the approved plan on refusal. Honor the RSI verification restriction exposed by Juliet. Coordinate the server contract and revocation behavior with Juliet’s release preparation.
- Add stable HEJ error codes, business families and French recovery messages for authentication, access, browser consent, connectivity, responses, exports, synchronization and storage. Preserve bounded server codes separately, suppress raw exception text and distinguish uncertain writes from explicit refusals.
- Explain existing format-2 collection errors without changing their codes or JSON schema. Add refusal/revocation tests and package the shared error catalog in both browser archives.
- Local candidate only; signing and public store submission remain separate.
- Prepare original PNG icons, synthetic store screenshots, promotional images, French/English listings, privacy policy, permission disclosures, reviewer notes and an allowlisted submission dossier with source provenance and artifact checksums.
- Correct the deployed web/API split: from the strictly selected Juliet web tab, call only `https://api.juliet.sibylla.fr` with credentialed CORS and browser-managed API session cookies. Do not call the retired web `/api/v1` routes or broaden permissions/CORS. Update synthetic/native fixtures to exercise both origins; retain HTTP 410 as an explicit API-unavailable diagnostic.
- Require a boolean RSI verification field in the new Juliet session contract; reject missing/nonboolean values before inventory access and false before synchronization. Qualify final archives against isolated real PHP/MySQL, retaining prior scoped successes, the initial failed lifecycle guard and the passing targeted lifecycle/transport requalification separately.
- Deliver unsigned browser-specific test ZIPs with checksums and a manual test guide in `deliverables/0.4.0/`. Keep official release/signing deferred until owner acceptance. Normalize text to the repository's LF policy, produce deterministic ZIP metadata and support archive verification against a committed Git ref.

## 0.3.0 — 2026-12-03

- Add a French Juliet comparison page, opened from the toolbar or the new RSI synchronization button. Accept a fresh export directly or an existing format-2 JSON file.
- Read the connected user's own hangar and the full active catalogue through an explicitly permitted Juliet tab. Compare quantities, exact variants, callsigns and included-vehicle provenance; keep game purchases separate.
- Add missing matched instances after explicit report acknowledgment. Recheck account/catalogue/hangar, serialize synchronization across extension tabs, use CSRF and idempotency keys, stop on the first failure, and read back the result. Name differences, unmatched models and Juliet-only copies remain available for manual review; no automatic removal or rename.
- Offer automatic comparison after each user-triggered export. No unattended collection or write. Store only this preference persistently and the latest report in session storage.
- Package separate Manifest V3 Chrome 121+ and Firefox 142+ archives. Firefox uses an event page and optional built-in data-transmission consent; Chrome uses a service worker. No signing or store publication performed.
- Audit corrections: validate every creation receipt and its final hangar readback, retain `application/problem+json` diagnostics, and lock controls while the optional host request is pending.
- Add native Firefox/Chrome acceptance with unmodified packages, real permission approval/refusal, pagination, authenticated writes, partial failures, recovery, cross-tab locking, incoming-export interruption and timeout handling. Publish the audit and reproducible test instructions.

## 0.2.7 — 2026-11-01

- Document a shared desktop WebExtension package for Firefox and Chromium browsers, with installation steps for Chrome, Edge, Opera, Opera GX, Brave and Vivaldi.
- Record user-confirmed Firefox export and add actual Chrome/Edge extension execution to the synthetic browser suite, using isolated automation profiles.
- Add author/homepage manifest metadata. Collector, UI, permissions and JSON format are unchanged from 0.2.6; distinguish unexecuted branded targets, Firefox signing and unsupported Safari/mobile distribution.

## 0.2.6 — 2026-11-01

- Replace the on-page unresolved-item list with the total number of vehicle instances exported to JSON; keep cancellation, empty and interrupted outcomes explicit.
- Exclude explicitly typed non-fleet items before ancillary handling and recognize narrow untyped upgrade/digital-download/clothing labels without inferring vehicle ownership.
- Preserve JSON diagnostics, incomplete status, inclusion rules and permissions. Add summary and recognition regression coverage.

## 0.2.5 — 2026-11-01

- Fix manual-installation ZIP layout: manifest.json and runtime scripts are directly at the archive root.
- Add a reproducible allowlisted packaging script and SHA-256 checksum; clarify source ZIP versus installable ZIP instructions.
- Validate packaged extension loading and synthetic exports in Chromium; runtime scripts and permissions remain unchanged.

## 0.2.4 — 2026-11-01

- Refresh English/French download links and distinguish current release information from historical validation records.
- Document public release contents, checksum verification, manual updates, licensing and optional donations in one release guide.
- Keep runtime behavior, permissions, included-vehicle rules and JSON format 2 unchanged; reuse unaffected validation evidence.

## 0.2.3 — 2026-11-01

- Add the MIT License with copyright credit to ussmarines and explicit free distribution terms in both README languages.
- Add prominent optional PayPal donation links and GitHub funding configuration.
- Package the license with the new tagged prerelease; runtime export behavior and JSON format 2 remain unchanged.

## 0.2.2 — 2026-10-31

- Add a native format-2 Juliet consumer contract and a shared synthetic fixture covering multiplicity, custom names, ground vehicles, inclusion provenance and incomplete-result diagnostics.
- Add producer contract tests without changing runtime behavior or JSON format; keep existing release assets intact. Consumer integration is not verified by this repository.
- Bundle the consumer contract and synthetic fixture in the new prerelease archive, with updated English/French download links and a SHA-256 checksum.

## 0.2.1 — 2026-10-31

- Replace repeated fleet-group searches with collision-safe Map lookups.
- Index same-pledge child labels only for supported parents, avoiding repeated full-entry scans.
- Remove a redundant pagination-link fallback without changing the RSI contract.
- Verify the 10,000-item boundary, grouping keys and actual request-timeout recovery.
- Document production function usage, bounded loops, timer cleanup and idle behavior; keep JSON format 2 unchanged.
- Provide a manually installable GitHub prerelease ZIP, checksum and direct download links in both README languages.

## 0.2.0 — 2026-10-31

- Verify four included craft against RSI's official included-vessels table and bundle narrowly scoped local rules.
- Add 85X, Skylark, C8X Pisces Expedition and Ursa only for supported exact final-parent/manufacturer matches; do not infer temporary replacements.
- Follow RSI's current one-per-model secondary allocation and preserve all parent references, with independent pledged copies remaining distinct.
- Report same-pledge overlaps and block speculative allocations consistently across page order.
- Introduce JSON format 2 with per-instance source/parent provenance and dated rule metadata.
- Add inclusion, loaner-exclusion and actual Chromium download tests; update both README languages and technical documentation.

## 0.1.0 — 2026-10-31

- Add a dependency-free Manifest V3 extension targeting Firefox, Chrome and Opera.
- Export typed included-item candidates across bounded sequential hangar pages.
- Preserve per-instance custom names and distinct variants; report unknown contents and collection errors.
- Add cancellation, progress, a single-run guard and local JSON downloads.
- Correct the localized RSI path and distinguish next-page from last-page navigation using authorized DOM inspection.
- Document English/French installation, format, privacy boundaries and incomplete qualification.
- Add synthetic collector and actual Chromium extension browser checks.
