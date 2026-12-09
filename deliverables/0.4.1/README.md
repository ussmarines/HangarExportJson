# HangarExportJson 0.4.1 — candidat de soumission

- [Firefox — ZIP corrigé](HangarExportJson-0.4.1-firefox.zip) · [SHA-256](HangarExportJson-0.4.1-firefox.zip.sha256)
- [Chrome — ZIP](HangarExportJson-0.4.1-chrome.zip) · [SHA-256](HangarExportJson-0.4.1-chrome.zip.sha256)

Le ZIP Firefox corrige l’avertissement d’affectation dynamique à innerHTML. Il utilise le parseur sécurisé natif et exige **Firefox 148+**. Chrome conserve son minimum 121 grâce au nettoyage local DOMPurify 3.5.1 embarqué dans son seul paquet. Les archives 0.4.0 et leurs résultats historiques sont conservés sans remplacement.

Pour Mozilla, envoyer uniquement le ZIP Firefox dans le champ module. Les textes, captures, notes détaillées et consignes d’accès privé sont expliqués dans le [guide Firefox](../../docs/publication/FIREFOX.md). Le dossier complet est généré par `python scripts/build-publication.py` puis `python scripts/build-firefox-submission.py` dans `output/firefox-submission/`.

Les ZIP conservés ici restent non signés et leurs octets sont inchangés après soumission. Le propriétaire a communiqué la fiche Firefox et confirmé l’envoi de Chrome pour revue ; voir le [statut daté](../../docs/publication/STATUS.md). La [release GitHub 0.4.1](https://github.com/ussmarines/HangarExportJson/releases/tag/v0.4.1) publie ces mêmes archives avec les notes françaises et les empreintes. Aucune livraison serveur n’est effectuée ici. La synchronisation exige un contrat de session Juliet compatible et un compte autorisé, vérifié RSI. L’export JSON fonctionne indépendamment. Aucun compte de démonstration ni environnement d’essai Juliet n’est fourni.

[Guide de test manuel](../../TESTING.md) · [Validation et limites](../../docs/VALIDATION.md) · [Notes de version](../../docs/publication/release-notes.md)

Reconstruction depuis la racine :

```powershell
powershell -NoProfile -File scripts/package.ps1
python scripts/verify-package.py --git-ref HEAD
```

Les ZIP versionnés sont les livrables retenus. Les empreintes vérifient leur intégrité ; elles ne constituent pas une signature Mozilla.
