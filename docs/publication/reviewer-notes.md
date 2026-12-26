HangarExportJson 0.5.1 requires Firefox 148 or later. The interface is in French. All controls are in the toolbar popup.

Local export
1. Sign in to RSI and keep exactly one My Hangar tab open at https://robertsspaceindustries.com/account/pledges.
2. Open the popup and click "Analyser le hangar". You can close the popup and track progress on the toolbar icon. Keep the RSI tab open. Reopen the popup to check progress or cancel. The add-on reads hangar pages on demand using the browser's existing session.
3. Click "Exporter en JSON" to download the inventory. No Juliet account or optional permission is required. Under "Journal", the same button exports diagnostics instead.

Optional Juliet integration
1. In the same browser, sign in at https://juliet.sibylla.fr with a verified RSI account and access to the catalog and personal hangar. No demo credentials or public test environment are provided.
2. Click "Détecter Juliet" and allow site access. Select the Juliet tab if needed, then click "Comparer". The add-on uses the scripting permission to run packaged code in the selected tab. It reads the session, catalog and personal hangar via https://api.juliet.sibylla.fr. Check manually that the Juliet account matches the RSI account.
3. Open "Bilan" to review the proposed changes. Comparing, even automatically after a scan, never writes to Juliet. Only a fresh scan allows removals. Each removal starts unchecked. In-game purchases and name differences are left unchanged.
4. Stop here for a read-only review. "Synchroniser" changes the real Juliet hangar. To test writes, review the selection, tick the confirmation box, click "Synchroniser" and grant Firefox's optional data permissions if prompted. Keep the popup open until verification finishes.

Additions send model IDs, the pledge category and any custom names. Removals send possession IDs and versions. The raw export is never uploaded. Denying optional permissions leaves local export available.

The last successful scan is held in session storage. The comparison preference, interrupted sync counters and up to 500 diagnostic events are stored locally. Logs exclude account names and inventory contents. No telemetry or remotely hosted code is used.
