# Downloading and updating releases

## 0.3.0

Download the dedicated [Chrome ZIP](https://github.com/ussmarines/HangarExportJson/releases/download/v0.3.0/HangarExportJson-0.3.0-chrome.zip) or [Firefox ZIP](https://github.com/ussmarines/HangarExportJson/releases/download/v0.3.0/HangarExportJson-0.3.0-firefox.zip), then extract and load its root directory. Firefox requires 142+, Chrome 121+. The [GitHub prerelease](https://github.com/ussmarines/HangarExportJson/releases/tag/v0.3.0) includes SHA-256 files. Signing and browser-store publication are separate and have not been performed.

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
