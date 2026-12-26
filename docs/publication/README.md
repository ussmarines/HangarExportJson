# Dossier de sortie publique — 0.5.0

## Historique au 10 décembre 2026

Le propriétaire a communiqué la [fiche Firefox](https://addons.mozilla.org/en-US/firefox/addon/hangarexportjson/) et confirmé l’envoi de Chrome pour revue Google. Le [statut daté](STATUS.md) distingue ces déclarations des validations, signatures et installations effectivement vérifiées. Les ZIP 0.4.1 soumis restent inchangés dans [`deliverables/0.4.1/`](../../deliverables/0.4.1/README.md). La [release GitHub 0.4.1 stable](https://github.com/ussmarines/HangarExportJson/releases/tag/v0.4.1) est publiée avec les notes françaises, les deux ZIP et leurs empreintes ; le [reçu](../evidence/github-release-0.4.1.json) atteste le tag, le statut Latest et les fichiers retéléchargés.

Le [guide Firefox](FIREFOX.md), le [guide Chrome Web Store](CHROME.md) et les [notes françaises aux évaluateurs](reviewer-notes-fr.md) conservent les textes préparés. Le propriétaire ne fournit aucun compte de démonstration ni environnement d’essai Juliet. Les modèles demandant des identifiants sont retirés des nouveaux dossiers générés.

## Contenu préparé

- Archives installables Firefox/Chrome et empreintes SHA-256.
- Source de l’icône originale, PNG 16/32/48/64/96/128 ; le PNG 128 a une marge transparente autour de l’illustration.
- Trois captures 1280×800 produites par le vrai code de l’extension avec un site et un compte synthétiques : export local, comparaison et refus d’accès. Le popup de 760 × 600 est placé à taille réelle sur un support légendé ; ce n’est pas une preuve d’exécution en production.
- Visuels promotionnels 440×280 et 1400×560, sans marques ni médias tiers.
- `listing-fr.md`, `listing-en.md`, `release-notes.md`, `permission-disclosures.md`, `reviewer-notes.md` et `PRIVACY.md`.
- Rapport de validation et reçu de publication local décrivant les sources et les artefacts effectivement empaquetés.

## Reproduction

Depuis la racine :

```powershell
npm ci
npx playwright install chromium
node scripts/publication-assets.cjs
powershell -NoProfile -File scripts/package.ps1
python scripts/verify-package.py
$env:HANGAR_STORE_ASSETS='1'
npm run test:sync-browser
Remove-Item Env:HANGAR_STORE_ASSETS
npm exec --yes --package=web-ext@10.9.0 -- web-ext lint --source-dir output/installable/HangarExportJson-0.5.0-firefox --output json
python scripts/build-publication.py
python scripts/build-firefox-submission.py
```

Le script `build-publication.py` constitue `output/publication/0.5.0/`, sans profil navigateur, export personnel, environnement local ou identifiant. Le ZIP sources inclut le contenu du checkout candidat : son empreinte décrit les fichiers réels et ne prétend pas correspondre à un commit tant que les changements ne sont pas enregistrés. Les recettes PHP/MySQL sont documentées séparément dans le rapport de validation ; elles ne sont pas remplacées par une capture de boutique.

## Étapes finales côté éditeur

La synchronisation nécessite d’abord la livraison autorisée du contrat Juliet qualifié, avec `rsiVerified` booléen obligatoire. Une ancienne instance sans ce champ n’est pas déclarée compatible. La vérification publique anonyme de l’API ne prouve pas cette compatibilité authentifiée. L’export JSON autonome reste disponible.

1. Examiner les notes de version, la confidentialité et les preuves ; enregistrer les changements retenus puis reconstruire le dossier pour rattacher les artefacts au commit choisi.
2. Rendre `PRIVACY.md` et la documentation accessibles publiquement. Vérifier leurs URL finales ; ne pas soumettre le lien GitHub d’un fichier encore uniquement local.
3. Depuis le compte éditeur Mozilla, choisir la fiche existante de cet identifiant si elle existe, ou créer la première fiche publique. Envoyer le ZIP Firefox, les textes, captures, politique et notes de revue. Un XPI n’est déclaré signé qu’après réception et vérification de la signature Mozilla.
4. Depuis le compte éditeur Chrome Web Store, choisir l’élément existant s’il existe, ou créer la première fiche. Envoyer le ZIP Chrome, les textes, l’icône 128, les captures et les déclarations de données. Le compte/identité éditeur et les éventuels frais sont gérés par le propriétaire.
5. Les notes retenues indiquent qu’aucun compte de démonstration ni environnement d’essai Juliet n’est fourni. Ne pas inventer d’identifiants ni présenter le refus d’accès public comme une recette complète du parcours autorisé. Les décisions de revue des boutiques restent externes.
6. Après acceptation, relever les URL/identifiants publics, installer depuis chaque boutique et vérifier version, export, refus public puis synchronisation avec un compte d’évaluation autorisé. Conserver les preuves séparément de la recette locale.
7. La release GitHub 0.5.0 est publiée avec ses notes françaises et les archives/empreintes inchangées. Les liens courants pointent vers cette version. Ne pas déplacer le tag publié ni remplacer ses fichiers silencieusement.

Les soumissions ont été réalisées par le propriétaire, d’après ses déclarations. La publication GitHub 0.5.0 est vérifiée séparément ; les scripts de constitution des dossiers n’effectuent aucune soumission, livraison Juliet ou écriture de compte. Les décisions des boutiques et leur recette restent distinctes des preuves locales.

## Revue Mozilla

`web-ext 10.9.0` sur le ZIP Firefox 0.5.0 : zéro erreur, zéro avertissement, sans exclusion de fichier ni désactivation de règle. Le parseur sécurisé natif impose Firefox 148 minimum. Le reçu versionné conserve les empreintes exactes ; la validation AMO après téléversement reste distincte.

## Références officielles

- [Images Chrome Web Store](https://developer.chrome.com/docs/webstore/images)
- [Données utilisateur Chrome Web Store](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq)
- [Soumission Mozilla](https://extensionworkshop.com/documentation/publish/submitting-an-add-on/)
- [Consentement Firefox](https://extensionworkshop.com/documentation/develop/firefox-builtin-data-consent/)

Exigences consultées le 9 décembre 2026 ; vérifier les éventuels changements affichés par le fournisseur au moment de la soumission.
