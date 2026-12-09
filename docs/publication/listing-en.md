# English listing — 0.4.0

## Name

HangarExportJson

## Short summary

Export your RSI hangar as JSON. Compare and add missing vehicles to Juliet when your account has access.

## Description

Export RSI hangar vehicles to a local JSON file, keeping quantities, variants and custom names. JSON download works without a Juliet account.

Click “Export my fleet as JSON” in your RSI hangar. Collection reads the pages and requests a file download. Read failures and unrecognized entries remain visible in the report. Every export carries `complete: false`; it is not proof of a complete inventory.

Use Juliet? “Synchroniser avec Juliet” prepares a comparison with your personal hangar. You can also select an existing HangarExportJson format-2 file. Open Juliet in the same browser and sign in with an account authorized for the catalog and personal hangar. Public visitors and accounts without access receive an explicit refusal. The synchronization interface is in French.

Synchronization requires a Juliet version supporting the new session and RSI-verification contract. Older deployments are not declared compatible; JSON export remains available.

Review models, quantities and diagnostics before confirming additions. Only recognized missing instances are added. Name differences and ambiguous models require manual review. The extension never deletes or renames Juliet possessions. In-game purchases remain outside the comparison.

Juliet access is optional and limited to juliet.sibylla.fr. After approval, only selected model IDs and custom names are sent to your own hangar. Custom names may identify you; review them before transmission. Firefox separately requests data-transmission consent. Refusing synchronization leaves local JSON export available.

No advertising, telemetry or remote code. The latest report remains in session storage; only the automatic-comparison preference persists across sessions. This optional mode opens a comparison after an export and never applies additions automatically.

Free and open source under the MIT License, created by ussmarines. Independent community project, not affiliated with Cloud Imperium Games. Store screenshots contain fictitious demonstration data. Desktop Firefox 142+ and Chrome 121+ are declared targets; every intermediate browser version is not individually qualified.

## Links

- Homepage and source: https://github.com/ussmarines/HangarExportJson
- Support: https://github.com/ussmarines/HangarExportJson/issues
- Privacy policy, to make public before submission: https://github.com/ussmarines/HangarExportJson/blob/main/PRIVACY.md
- License: MIT
- Price: free; no purchase or donation required.
