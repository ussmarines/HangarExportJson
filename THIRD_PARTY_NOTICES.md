# Third-party notices

The Firefox 0.4.1 package uses the browser's native `Document.parseHTML()` sanitizer and contains no third-party runtime library. It requires Firefox 148 or newer.

The Chrome package includes DOMPurify 3.5.1 by Cure53 and contributors as a fallback for Chromium versions without `Document.parseHTML()`. The official, unmodified `dist/purify.js` distribution and `LICENSE` from the exact npm package are copied to `extension/vendor/purify.js` and `extension/vendor/DOMPurify-LICENSE.txt`. We distribute it under its Apache License 2.0 option. Its copyright/license header is preserved. No library is downloaded at runtime.

- Upstream: https://github.com/cure53/DOMPurify/tree/3.5.1
- npm package: `dompurify@3.5.1`, pinned with integrity in `package-lock.json`.
- Reproduce the vendor copy after `npm ci`: copy `node_modules/dompurify/dist/purify.js` and `node_modules/dompurify/LICENSE` byte for byte to the paths above. Do not edit them or normalize their bytes.

The rest of the extension is licensed under the repository's MIT license. Playwright and native acceptance tools are development tools and are not shipped in the browser ZIPs.
