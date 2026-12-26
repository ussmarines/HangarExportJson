# Downloading and updating releases

## 0.5.1 — 2026-12-26

[GitHub release](https://github.com/ussmarines/HangarExportJson/releases/tag/v0.5.1) · [Chrome ZIP](https://github.com/ussmarines/HangarExportJson/releases/download/v0.5.1/HangarExportJson-0.5.1-chrome.zip) · [Firefox ZIP](https://github.com/ussmarines/HangarExportJson/releases/download/v0.5.1/HangarExportJson-0.5.1-firefox.zip) · [SHA-256 checksums](evidence/publication-0.5.1.json)

See the [French release notes](releases/0.5.1.fr.md) for background scan progress and the [installation guide](../README.md#installation) for manual loading. Store versions may differ.

## 0.4.1 — historical GitHub release, 2026-12-10

The [GitHub release](https://github.com/ussmarines/HangarExportJson/releases/tag/v0.4.1) was verified as Latest at publication. It targets the existing annotated tag v0.4.1 at the exact commit recorded in the [publication receipt](evidence/github-release-0.4.1.json). Both browser ZIPs and their SHA-256 files were downloaded after publication and compared byte for byte with the tagged Git files. The [French release notes](releases/0.4.1.fr.md) match the published body.

### Browser stores

On 15 December 2026, Chrome Web Store and Mozilla Add-ons both reported version 0.4.1. See the [store verification and submission history](publication/STATUS.md).

The 0.4.1 manual-install [Firefox and Chrome ZIPs](../deliverables/0.4.1/README.md) remain exactly as submitted, with their SHA-256 files. Firefox 0.4.1 requires 148+ for its native safe parser; Chrome requires 121+. The stable GitHub 0.4.1 release uses these unchanged archives; it does not create another store submission. The older 0.3.0 GitHub release is retained as a separate historical distribution.

The [Firefox guide](publication/FIREFOX.md), [Chrome guide](publication/CHROME.md) and [French reviewer notes](publication/reviewer-notes-fr.md) retain the owner-selected text. No Juliet demonstration account or test environment is offered. Required server-contract delivery, production account acceptance and store-installed testing are not inferred from local results.

Package verification: `python scripts/verify-package.py --git-ref HEAD`. The current ZIPs are in `output/installable/HangarExportJson-0.4.1-{chrome,firefox}.zip` after packaging; generating documentation/source dossiers does not replace the submitted ZIPs. Historical validation receipts retain the exact hashes and scope of their original runs.

## Historical local 0.4.0 candidate

The owner-selected delivery is now an unsigned manual test build. [Firefox/Chrome ZIPs in the repository](../deliverables/0.4.0/README.md) and the [test guide](../TESTING.md) are available before any official 0.4.0 release. Signing, store submission and official release remain deferred until the owner's test acceptance.

The source version is 0.4.0. No tag, GitHub release, signed XPI or browser-store publication is created by this preparation. Existing 0.3.0 download links still refer to that older version.

Build with `powershell -NoProfile -File scripts/package.ps1` and verify with `python scripts/verify-package.py`. The output is `output/installable/HangarExportJson-0.4.0-{chrome,firefox}.zip` with SHA-256 files; it additionally includes `errors.js` and six PNG icon sizes. Load the extracted browser-specific directory for local acceptance.

The [publication dossier](publication/README.md) contains original icons, synthetic screenshots, promotional artwork, French/English listing text, reviewer instructions, permission disclosures and release notes. The [privacy policy](../PRIVACY.md) must become publicly accessible before submission. `python scripts/build-publication.py` creates the source archive, a local submission bundle and a manifest with exact source/artifact hashes. Firefox signing, store review and authenticated acceptance against the deployed Juliet version remain separate steps. JSON inventory still reports `complete: false`; synchronization adds reviewed missing instances only. See [access and error behavior](ERRORS.md) and [validation](VALIDATION.md).

## 0.3.0

Download the dedicated [Chrome ZIP](https://github.com/ussmarines/HangarExportJson/releases/download/v0.3.0/HangarExportJson-0.3.0-chrome.zip) or [Firefox ZIP](https://github.com/ussmarines/HangarExportJson/releases/download/v0.3.0/HangarExportJson-0.3.0-firefox.zip), then extract and load its root directory. Firefox requires 142+, Chrome 121+. The [GitHub release](https://github.com/ussmarines/HangarExportJson/releases/tag/v0.3.0) includes SHA-256 files. Signing and browser-store publication are separate and have not been performed.

Run `powershell -NoProfile -File scripts/package.ps1` to reproduce both archives under `output/installable/`, then `python scripts/verify-package.py` to verify their allowlist, current source bytes, browser manifests and checksums.

The allowlist contains `manifest.json`, `core.js`, `content.js`, `sync-core.js`, `juliet-client.js`, `background.js`, `sync.html`, `sync.css`, `sync.js` and `LICENSE`. Both archives carry the same scripts; the Chrome manifest uses a service worker, while the Firefox manifest uses event-page scripts and declares optional data-transmission consent. The packager archives only these listed files, even when its staging directory already exists. See [synchronization](SYNCHRONISATION.md) and [validation](VALIDATION.md).

## Previously published 0.2.7

Previous package: **0.2.7**, experimental prerelease dated **2026-11-01** (Europe/Paris). [Release page](https://github.com/ussmarines/HangarExportJson/releases/tag/v0.2.7) · [ZIP download](https://github.com/ussmarines/HangarExportJson/releases/download/v0.2.7/HangarExportJson-0.2.7.zip). The remaining archived instructions describe the code at that tag; the current packaging command creates the dedicated 0.3.0 archives described above.

## Contents and installation

Extract the release ZIP and load the extracted directory containing **manifest.json** directly. It contains only `manifest.json`, `core.js`, `content.js` and the MIT `LICENSE`. No build or npm installation is required. Firefox temporary loading uses the extracted `manifest.json`; no signed XPI is provided.

The old 0.2.4 release and GitHub **Code → Download ZIP** archives contain the source tree: load their **extension** subfolder instead. Selecting their repository root produces “Manifest file is missing or unreadable”.

For updates, extract into a stable directory, remove the previous unpacked installation and load the new directory. Reload the RSI hangar tab afterward. Previously downloaded JSON files are unaffected.

## Packaging and integrity

Run `powershell -File scripts/package.ps1` from the repository. It writes `output/installable/HangarExportJson-0.2.7.zip` and its `.zip.sha256` checksum. Packaging uses an explicit allowlist to exclude local exports, dependencies and browser profiles. Compare the downloaded ZIP hash with the accompanying SHA-256 file. This detects accidental changes; it is not a signing certificate. Source, documentation and synthetic contracts remain available at tag `v0.2.7`. Older assets are not overwritten.

## Scope and retained limitations

Version 0.2.7 adds cross-browser documentation, author/homepage metadata and actual Chrome/Edge extension test channels. Runtime scripts and permissions are unchanged from 0.2.6. The user confirmed real-account Firefox execution; the exact version was not supplied. Opera, Opera GX, Brave and Vivaldi are intended compatible desktop targets not executed here. Safari and mobile installation are not supplied or qualified. See the [browser matrix](BROWSERS.md). Every export still reports `complete: false`. See [validation](VALIDATION.md) and the [Juliet contract](JULIET_CONTRACT.md).

## Free distribution and optional support

Created and maintained by **ussmarines**. The project is publicly available and distributed free of charge under the [MIT License](../LICENSE), with the copyright/license notice retained when copying or redistributing. MIT also permits commercial redistribution.

[PayPal donations](https://www.paypal.com/paypalme/ussmarinesdot) are optional. They are linked in the documentation, GitHub funding configuration and release notes; the extension does not contact PayPal or require a donation.
