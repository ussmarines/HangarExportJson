# Security and privacy

## Public candidate 0.4.0

JSON download requires no Juliet access. Synchronization denies sessions without catalog/hangar read permissions, own-hangar write permission or enabled catalog/hangar modules, before any inventory read. Missing session contract fields and explicit negative RSI verification also block access. Authorization is checked again after snapshot reads and before each addition; failures discard the reviewed plan. These checks complement the server’s per-request authority and cannot grant access.

Errors use a fixed local catalog with stable codes, families and recovery text. Raw exception messages, HTML and server messages are never displayed as connection errors. Only uppercase server codes of at most 80 characters may be preserved separately. No new diagnostic persistence or telemetry is added. Explicit HTTP refusals differ from writes whose outcome is uncertain; neither is retried automatically. See [error reference](ERRORS.md).

## Trust boundaries

The extension uses Manifest V3 with a static RSI content script, a local comparison page, and a background service worker (Chrome) or event page (Firefox). It has no backend, runtime dependency, telemetry, remote code or project update URL. Playwright is development-only and is not part of the installed extension. Version 0.3.0 can read Juliet and add reviewed missing possessions using the existing authenticated Juliet tab.

Static content-script matches remain restricted to the exact HTTPS RSI hangar paths, with and without `/en` and with optional query parameters. A second runtime pathname guard prevents execution on other RSI account pages. Permissions are `storage` and `scripting`, plus optional host access only to `https://juliet.sibylla.fr/*`. The host permission is requested from the connection button. There is no global host permission, cookie API, page-world script or external messaging bridge. Internal export messages require the extension's sender ID and an RSI hangar tab URL. Reports are validated before session storage.

Firefox declares no required data transmission for local export, but declares `websiteContent` and `personallyIdentifyingInfo` as optional data types. The synchronization click requests that separate built-in consent before transmitting selected model IDs and callsigns to Juliet. Denial prevents synchronization. Neither browser receives telemetry.

The player must grant hangar site access for the content script to work. This lets it read the hangar DOM and add export controls. An ordinary Blob link requests a download without the `downloads` permission. No `activeTab`, `tabs`, `<all_urls>` or access to other RSI subdomains is requested. The optional Juliet host grant permits discovery of its tab URL and isolated-world execution via `scripting`.

## Read-only RSI requests

After an explicit export click, requests are sequential GETs to `https://robertsspaceindustries.com/en/account/pledges?page=N&pagesize=10`. The ordinary same-origin browser session authenticates them. No cookie, token, authorization header or authentication storage is extracted. Redirects are rejected, rather than followed into an unknown page or host. Non-HTML responses and HTTP failures stop collection; 429 is never retried.

Limits: 100 pages, 10,000 entries and 10,000 included items per run, 5,000,000 bytes per response, 25,000,000 bytes overall, 15 seconds per request and 5 minutes per run. Subsequent requests wait 1.5 seconds. There are no retries, concurrent requests, permanent polling or automatic resume. Cancel aborts the current request or delay and discards the pending result. Each tab has a concurrent-run guard; separate tabs are independent, so use one export tab at a time.

There are no purchases, POST requests, upgrade applications, gifts, exchanges, renames, profile edits or account mutations on RSI. The separately reviewed Juliet synchronization uses POST requests only to the user's own hangar; it does not modify RSI. RSI's own page scripts remain outside the extension's control.

## Juliet synchronization boundary

Juliet reads and writes execute in the isolated world of the strictly checked `https://juliet.sibylla.fr` tab. The closed mapping targets only `https://api.juliet.sibylla.fr`, with `credentials: include`, CORS and rejected redirects. The ordinary browser sends the API’s host-only session cookie; the extension never reads it. There is no arbitrary origin, web-origin fallback or CORS relaxation. Each addition obtains a current session, verifies account and access, and sends the current CSRF token plus a fresh idempotency key. Tokens never leave this tab context for extension storage. The server remains the authority for authentication, CORS and permissions. Earlier same-origin mocks did not cover this deployment boundary.

Only session, model catalogue and own-hangar GETs, and own-hangar POSTs, are used. Pages are sequential and bounded at 10,000 rows per resource; missing, repeated or changing totals are rejected. Responses are streamed with a 5 MiB cap and 15-second timeout. Reports are restricted to 2 MiB and 1,000 instances, and validated against consumer name limits. No diagnostics, parent references, raw JSON or account identity are included in possession-write bodies.

The comparison preserves multiplicity, exact-name priority and strict model/manufacturer matching. Unknown models, naming differences, Juliet-only rows and in-game possessions do not cause speculative writes. Collection diagnostics are visible; the user must review and acknowledge every new plan. The automatic preference prepares comparisons after a user-triggered export and never grants unattended-write consent.

Before writing, the account, full catalogue and hangar are read again and checked against the approved snapshot. A Web Lock prevents concurrent synchronization from extension pages sharing this browser origin. Additions are sequential and stop at the first uncertain failure; there is no automatic retry. A new export invalidates the plan and stops subsequent additions after the current in-flight request. Existing successful additions remain saved and the user is told to compare again. Changes made independently in Juliet during the series cannot be excluded without a server-side transaction API; this is not an atomic replace operation. No automatic PATCH or DELETE is performed.

## Data handling

Fetched HTML may contain account information as part of RSI's normal response. It remains transient in browser memory. The adapter selects only included-item title, kind, manufacturer and custom-name text, the explicit no-items label and pagination links. It never selects hidden inputs, purchase IDs, pledge titles, dates, prices, payment fields, account handles or login information. Export construction explicitly allowlists fields. Raw page HTML, request headers and account information are never logged or saved by the extension.

Fetched markup is parsed inside an unattached HTML template. Template contents stay inert; they are never inserted into the document. This avoids executing scripts or loading resources embedded in a fetched page. The extension UI uses `textContent` for all data and diagnostics. There is no `eval`, `Function`, page-world script injection, HTML rendering of labels or external script inclusion. The single `innerHTML` assignment is an inert parsing boundary, not an insertion of RSI content into the live page.

The result exists in memory, in `storage.session` as the latest export, and in any locally downloaded file. Session storage is cleared when the browser session ends or the extension is reloaded/uninstalled; no fleet inventory is written to persistent local or sync storage. Only the automatic-comparison preference uses `storage.local`. Blob URLs are revoked after 30 seconds. Names can be personal; review them before sharing or synchronizing. Downloaded files are not removed when uninstalling.

Version 0.2.0 adds only a local inclusion-rule table and JSON provenance. It does not expand site permissions or introduce requests. Derived children are limited to four models and do not recurse. Their public rule-source URL and review date are export metadata, not remote code or a runtime lookup. A same-pledge overlap blocks speculative allocation for that child model across the run, regardless of traversal order.

## Review evidence and reporting

The [code review](CODE_REVIEW.md) lists all loop bounds, timer cleanup and idle behavior. Version 0.2.1 changes local grouping/indexing only; its format, supported included models and permission boundary remain unchanged.

Historically, 0.2.2 packaged the [Juliet contract](JULIET_CONTRACT.md) and a synthetic fixture without a bridge. The 0.3.0 bridge described above retains the incomplete-inventory acknowledgment requirement.

The 0.2.3 distribution includes the MIT License and optional PayPal links in repository documentation, GitHub funding metadata and release notes. The extension does not contact PayPal or any payment service. Following a donation link is a separate user action outside the extension.

See [VALIDATION.md](VALIDATION.md) for the distinction between real DOM inspection, synthetic extension execution, native installation and live integration. Collector tests reject unexpected mutations and include remote-image/script traps. Synchronization tests use only mocked Juliet responses; POSTs are restricted to synthetic own-hangar fixtures. No production write or real-account synchronization is claimed.

Report problems through the repository's GitHub issues using a synthetic reproduction. Do not attach account exports, screenshots containing private account details, request headers, cookies, tokens or full RSI HTML. No security-support SLA is offered.
