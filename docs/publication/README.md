# Dossier de sortie publique — 0.4.1

## Livraison retenue avant les tests du propriétaire

Le propriétaire demande maintenant de livrer les ZIP et de mettre à jour le dépôt, puis réserve toute release officielle au résultat de ses tests. Les livrables sont dans [`deliverables/0.4.1/`](../../deliverables/0.4.1/README.md), avec un [guide de recette](../../TESTING.md). Les étapes de soumission ci-dessous restent une préparation : aucune signature, soumission ou release officielle 0.4.1 n’est lancée.

Le [dossier Firefox](FIREFOX.md) indique quel ZIP envoyer et fournit les champs prêts à copier.

## Contenu préparé

- Archives installables Firefox/Chrome et empreintes SHA-256.
- Source de l’icône originale, PNG 16/32/48/64/96/128 ; le PNG 128 a une marge transparente autour de l’illustration.
- Trois captures 1280×800 produites par le vrai code de l’extension avec un site et un compte synthétiques : export local, comparaison et refus d’accès. Une capture déroulée est un état réel de l’écran ; ce n’est pas une preuve d’exécution en production.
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
npm exec --yes --package=web-ext@10.9.0 -- web-ext lint --source-dir output/installable/HangarExportJson-0.4.1-firefox --output json
python scripts/build-publication.py
```

Le dernier script constitue `output/publication/0.4.1/`, sans profil navigateur, export personnel, environnement local ou identifiant. Le ZIP sources inclut le contenu du checkout candidat : son empreinte décrit les fichiers réels et ne prétend pas correspondre à un commit tant que les changements ne sont pas enregistrés. Les recettes PHP/MySQL sont documentées séparément dans le rapport de validation ; elles ne sont pas remplacées par une capture de boutique.

## Étapes finales côté éditeur

La synchronisation nécessite d’abord la livraison autorisée du contrat Juliet qualifié, avec `rsiVerified` booléen obligatoire. Une ancienne instance sans ce champ n’est pas déclarée compatible. La vérification publique anonyme de l’API ne prouve pas cette compatibilité authentifiée. L’export JSON autonome reste disponible.

1. Examiner les notes de version, la confidentialité et les preuves ; enregistrer les changements retenus puis reconstruire le dossier pour rattacher les artefacts au commit choisi.
2. Rendre `PRIVACY.md` et la documentation accessibles publiquement. Vérifier leurs URL finales ; ne pas soumettre le lien GitHub d’un fichier encore uniquement local.
3. Depuis le compte éditeur Mozilla, choisir la fiche existante de cet identifiant si elle existe, ou créer la première fiche publique. Envoyer le ZIP Firefox, les textes, captures, politique et notes de revue. Un XPI n’est déclaré signé qu’après réception et vérification de la signature Mozilla.
4. Depuis le compte éditeur Chrome Web Store, choisir l’élément existant s’il existe, ou créer la première fiche. Envoyer le ZIP Chrome, les textes, l’icône 128, les captures et les déclarations de données. Le compte/identité éditeur et les éventuels frais sont gérés par le propriétaire.
5. Avant de finaliser la soumission, fournir aux évaluateurs un accès de test pour les parcours restreints RSI et Juliet ; faire provisionner le compte Juliet autorisé par son propriétaire et transmettre les identifiants uniquement dans les notes privées de Mozilla. Aucun secret dans ce dossier ou une issue publique. La fonction publique doit rester testable sans cet accès ; la fonction réservée doit continuer de le refuser.
6. Après acceptation, relever les URL/identifiants publics, installer depuis chaque boutique et vérifier version, export, refus public puis synchronisation avec un compte d’évaluation autorisé. Conserver les preuves séparément de la recette locale.
7. Créer la release publique du commit retenu avec les archives/empreintes et les notes préparées, puis remplacer les anciens liens 0.3.0 par les URL réellement disponibles. Ne pas remplacer un ancien tag ou ses archives silencieusement.

La demande actuelle prépare la sortie ; elle ne constitue pas une soumission aux boutiques, une acceptation de leurs contrats, un achat, un déploiement Juliet ou un envoi public de données de compte. Les éléments nécessitant le compte éditeur restent à effectuer lors de la publication.

## Revue Mozilla

`web-ext 10.9.0` sur le ZIP Firefox 0.4.1 : zéro erreur, zéro avertissement, sans exclusion de fichier ni désactivation de règle. Le parseur sécurisé natif impose Firefox 148 minimum. Le reçu versionné conserve les empreintes exactes ; la validation AMO après téléversement reste distincte.

## Références officielles

- [Images Chrome Web Store](https://developer.chrome.com/docs/webstore/images)
- [Données utilisateur Chrome Web Store](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq)
- [Soumission Mozilla](https://extensionworkshop.com/documentation/publish/submitting-an-add-on/)
- [Consentement Firefox](https://extensionworkshop.com/documentation/develop/firefox-builtin-data-consent/)

Exigences consultées le 9 décembre 2026 ; vérifier les éventuels changements affichés par le fournisseur au moment de la soumission.
