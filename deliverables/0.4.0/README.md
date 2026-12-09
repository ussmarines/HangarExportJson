# HangarExportJson 0.4.0 — livraison de test

- [Firefox — ZIP](HangarExportJson-0.4.0-firefox.zip) · [SHA-256](HangarExportJson-0.4.0-firefox.zip.sha256)
- [Chrome — ZIP](HangarExportJson-0.4.0-chrome.zip) · [SHA-256](HangarExportJson-0.4.0-chrome.zip.sha256)

Décompresse l’archive de ton navigateur et suis le [guide de test](../../TESTING.md). Les archives contiennent directement `manifest.json`, les scripts, les icônes et la licence.

**Firefox** : chargement temporaire via `about:debugging`, sans signature Mozilla. **Chrome** : chargement non empaqueté via `chrome://extensions`. Les versions minimales déclarées sont Firefox 142 et Chrome 121.

L’export JSON fonctionne sans Juliet. La synchronisation exige une session autorisée, vérifiée RSI, et le nouveau contrat Juliet ; son déploiement effectif n’est pas prouvé par ces archives. Aucun véhicule n’est supprimé ou renommé automatiquement.

Cette livraison est destinée aux tests du propriétaire. Aucune release officielle, publication en boutique ou signature 0.4.0 n’est effectuée. Les archives sont générées avec une liste explicite de fichiers et vérifiées contre les sources du dépôt.

Reconstruction depuis la racine :

```powershell
powershell -NoProfile -File scripts/package.ps1
python scripts/verify-package.py --git-ref HEAD
```

Le résultat est écrit dans `output/installable/`. Les ZIP versionnés ici sont les livrables retenus pour cette recette ; une reconstruction ne les remplace pas automatiquement.
