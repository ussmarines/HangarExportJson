# HangarExportJson

**[Chrome — Chrome Web Store](https://chromewebstore.google.com/detail/lhlcgigdcclpkgpkgalhocnkhgciggpi?utm_source=item-share-cb) · [Firefox — Mozilla Add-ons](https://addons.mozilla.org/en-US/firefox/addon/hangarexportjson/) · [ZIP Firefox et Chrome 0.4.1](deliverables/0.4.1/README.md) · [Dernière release GitHub : 0.4.1](https://github.com/ussmarines/HangarExportJson/releases/tag/v0.4.1) · [English](README.md)**

**Disponible en boutique :** installez HangarExportJson depuis le Chrome Web Store ou Mozilla Add-ons avec les liens ci-dessus. Le [statut daté et ses limites de vérification](docs/publication/STATUS.md) conserve les détails des soumissions précédentes. La [release GitHub 0.4.1 stable](https://github.com/ussmarines/HangarExportJson/releases/tag/v0.4.1) est publiée avec les mêmes ZIP non signés et les notes de version françaises. Le [reçu de publication](docs/evidence/github-release-0.4.1.json) conserve le tag, le statut Latest et les empreintes des fichiers retéléchargés. Les [ZIP dédiés](deliverables/0.4.1/README.md) et le [guide de recette](TESTING.md) sont disponibles dans le dépôt. L’export JSON fonctionne sans Juliet. La synchronisation exige une session Juliet connectée et vérifiée RSI, les accès au catalogue et au hangar personnel, ainsi que les modules activés. Un utilisateur public reçoit un refus explicite. Voir les [codes d’erreur](docs/ERRORS.md), la [confidentialité](PRIVACY.md) et le [dossier de publication](docs/publication/README.md).

Extension de bureau pour exporter les véhicules du hangar RSI en JSON, les comparer à votre hangar Juliet et ajouter les exemplaires manquants après validation. Firefox utilise son parseur HTML sécurisé natif ; Chrome embarque un nettoyage de secours local. Firefox 148+ et Chrome 121+ ; les autres navigateurs Chromium restent des cibles compatibles. [Compatibilité et preuves](docs/BROWSERS.md).

[Préparer la soumission Firefox 0.4.1](docs/publication/FIREFOX.md) : correction du parseur signalé par Mozilla, Firefox 148 minimum.

**Synchronisation Juliet :** cliquez sur **Synchroniser avec Juliet** dans RSI, ou ouvrez l’extension pour choisir un JSON existant. Votre onglet Juliet connecté est détecté après accord d’accès au site. La comparaison conserve les quantités et signale les modèles inconnus, les noms différents et les véhicules présents uniquement dans Juliet. L’option automatique ouvre la comparaison après chaque export ; les ajouts exigent la validation du bilan. [Guide d’utilisation](docs/SYNCHRONISATION.md).

**Inventaire expérimental : tous les exports portent `complete: false`.** Aucun véhicule absent de l’export n’est supprimé automatiquement. La synchronisation a été testée dans Firefox 161 et Chrome 158 avec leurs vrais écrans de permissions, sur des inventaires entièrement synthétiques. La recette sur un compte réel reste distincte. [Audit et résultats](docs/AUDIT-2026-12-03.md).

## Installation

Installez l’extension depuis le [Chrome Web Store](https://chromewebstore.google.com/detail/lhlcgigdcclpkgpkgalhocnkhgciggpi?utm_source=item-share-cb) ou [Mozilla Add-ons pour Firefox](https://addons.mozilla.org/en-US/firefox/addon/hangarexportjson/).

Pour une installation manuelle, téléchargez puis décompressez l’archive actuelle de votre navigateur :

- [Chrome et navigateurs Chromium — ZIP 0.4.1](https://github.com/ussmarines/HangarExportJson/releases/download/v0.4.1/HangarExportJson-0.4.1-chrome.zip)
- [Firefox — ZIP 0.4.1](https://github.com/ussmarines/HangarExportJson/releases/download/v0.4.1/HangarExportJson-0.4.1-firefox.zip)

Chargez le dossier contenant directement `manifest.json`, puis rechargez votre onglet RSI. Aucun outil de compilation ni installation npm n’est nécessaire. Les empreintes SHA-256 sont jointes aux [livrables 0.4.1](deliverables/0.4.1/README.md). Les ZIP du dépôt servent au chargement manuel et ne sont pas signés ; les paquets distribués par les boutiques et leurs signatures sont des artefacts distincts.

Pour construire les mêmes archives depuis les sources : `powershell -NoProfile -File scripts/package.ps1`. Elles sont générées dans `output/installable/`. `python scripts/verify-package.py` vérifie leur contenu et leur empreinte. Avec **Code → Download ZIP**, le dossier de développement à charger est `extension` ; les archives dédiées restent préférables.

**Erreur « Manifest file is missing or unreadable » :** sélectionnez le dossier extrait contenant directement `manifest.json`, pas le dépôt ou un dossier parent. Le [guide des releases](docs/RELEASES.md) détaille les mises à jour.

### Chrome

Installez [HangarExportJson depuis le Chrome Web Store](https://chromewebstore.google.com/detail/lhlcgigdcclpkgpkgalhocnkhgciggpi?utm_source=item-share-cb), puis ouvrez ou rechargez [Mon hangar RSI](https://robertsspaceindustries.com/account/pledges).

Pour une installation manuelle depuis le ZIP :

1. Ouvrez `chrome://extensions`.
2. Activez le **Mode développeur**.
3. Cliquez sur **Charger l’extension non empaquetée** et sélectionnez le dossier extrait contenant `manifest.json`.
4. Ouvrez ou rechargez [Mon hangar RSI](https://robertsspaceindustries.com/account/pledges).

Cette installation reste normalement disponible après redémarrage si les fichiers restent en place. Les restrictions d’un navigateur administré peuvent empêcher ce chargement.

### Opera et Opera GX

1. Ouvrez `opera://extensions`.
2. Activez le **Mode développeur**.
3. Cliquez sur **Charger l’extension non empaquetée** et sélectionnez le dossier extrait contenant `manifest.json`.
4. Ouvrez ou rechargez [Mon hangar RSI](https://robertsspaceindustries.com/account/pledges).

Opera partage le code Chromium. Son chargement réel n’a pas encore été testé : la compatibilité est une cible, pas une certification.

### Firefox

1. Ouvrez `about:debugging#/runtime/this-firefox`.
2. Cliquez sur **Charger un module complémentaire temporaire…**.
3. Sélectionnez `manifest.json` dans le dossier extrait.
4. Ouvrez ou rechargez [Mon hangar RSI](https://robertsspaceindustries.com/account/pledges). Si nécessaire, accordez l’accès à ce site uniquement.

**Ce chargement du ZIP est temporaire et disparaît au redémarrage de Firefox.** La fiche Mozilla ci-dessus donne accès à la version distribuée par Mozilla ; aucun XPI signé n’est versionné dans ce dépôt. La 0.4.1 exige Firefox 148 minimum pour son parseur HTML sécurisé natif. La recette de la version installée depuis la boutique reste distincte des tests synthétiques locaux.

### Edge, Brave et Vivaldi

Ouvrez respectivement `edge://extensions`, `brave://extensions` ou `vivaldi://extensions`. Activez le **Mode développeur**, choisissez **Charger l’extension non empaquetée**, puis le dossier extrait contenant `manifest.json`. Rechargez le hangar RSI. Le [tableau de compatibilité](docs/BROWSERS.md) distingue les tests réels des cibles non exécutées. Safari et les navigateurs mobiles ne sont pas fournis ou qualifiés par ce ZIP.

## Utilisation

Connectez-vous à RSI normalement. Cliquez sur **Export my fleet as JSON** dans votre hangar. La collecte commence uniquement à ce clic, parcourt les pages successivement et demande le téléchargement d’un fichier `hangar-export-YYYY-MM-DD-HH-mm-ss.json` en heure UTC. Gardez cet onglet ouvert. **Cancel** annule sans télécharger.

Le bilan d’export affiche le nombre d’exemplaires et signale une collecte interrompue. Les champs `warnings`, `unresolved` et `errors` restent disponibles dans le JSON et dans l’écran de comparaison Juliet. Le navigateur peut demander une autorisation de téléchargement ; l’extension ne peut pas garantir que le fichier a été enregistré. Les commandes historiques d’export restent en anglais ; la synchronisation est en français.

La collecte repart de la première page sans les filtres de l’URL actuelle. Les pages identiques, erreurs réseau, limites ou structures inconnues arrêtent le parcours avec un rapport partiel. Un hangar apparemment vide est signalé comme ambigu, sans inventer une preuve de vacuité.

## Données et permissions

Les scripts de collecte restent limités aux pages HTTPS du hangar RSI, avec des GET et sans modification du compte RSI. La version 0.3.0 ajoute les permissions `storage` et `scripting`, un accès optionnel limité à `https://juliet.sibylla.fr` et un contexte d’arrière-plan adapté au navigateur. Elle n’utilise pas d’API cookies, d’accès global ni de serveur intermédiaire.

Aucune publicité, télémétrie ou code distant. La synchronisation transmet uniquement les modèles choisis et leurs noms à votre propre hangar Juliet après validation. Aucun identifiant d’achat, prix, paiement ou date d’achat n’est exporté. Les noms personnalisés peuvent être sensibles : vérifiez le bilan et le fichier avant de les transmettre ou de les partager.

Les véhicules terrestres sont inclus lorsqu’un élément de véhicule est typé, même si RSI utilise le type `Ship` : la catégorie d’un élément direct reprend son libellé RSI et ne prouve pas qu’il vole ou roule. Les variantes restent distinctes et chaque exemplaire garde son nom personnalisé ou `null`. Aucune quantité n’est déduite d’un titre. Les upgrades non appliqués, peintures et équipements ne deviennent jamais des vaisseaux sur la seule base de leur titre. Les éléments inclus du pack avec upgrade inspecté présentent bien son modèle actuel ; la généralisation à tous les cas reste à qualifier.

## Véhicules inclus, sans remplaçants temporaires

La version **0.3.0**, au format JSON **2**, utilise une table locale sourcée pour les quatre véhicules secondaires confirmés par RSI : **85X** avec le 890 Jump, **Skylark** avec le Constellation Mk V Centaurus, **C8X Pisces Expedition et Ursa** avec la variante Carrack Expedition équipée du C8X. Seuls les modèles actuels et constructeurs correspondant exactement aux règles déclenchent cet ajout. Aucun catalogue n’est téléchargé. [Règles et sources officielles](docs/INCLUDED_VEHICLES.md).

Chaque exemplaire indique `source: "pledge"` ou `source: "included"`. Les inclusions gardent leurs parents dans `includedWith`, sans hériter de leur nom personnalisé. Selon la règle RSI actuelle, plusieurs parents ne multiplient pas un même véhicule secondaire. Les exemplaires achetés séparément restent distincts. En cas de recouvrement ambigu dans un même pack, l’extension signale `INCLUSION_OVERLAP` et n’ajoute pas d’exemplaire hypothétique. Les loaners de remplacement et d’Arena Commander ne sont pas ajoutés. La table reste limitée à ces parents, ce que le fichier signale explicitement.

## Soutenir le projet

Si HangarExportJson vous est utile, vous pouvez [faire un don facultatif sur PayPal](https://www.paypal.com/paypalme/ussmarinesdot) pour soutenir son développement et sa maintenance. Aucun don n’est nécessaire pour télécharger ou utiliser l’extension.

## Licence et crédit

Extension créée et maintenue par **[ussmarines](https://github.com/ussmarines)**, distribuée gratuitement sous [licence MIT](LICENSE). L’utilisation, la modification et la redistribution, y compris commerciale, sont autorisées à condition de conserver la mention de copyright et le texte de la licence dans les copies ou parties substantielles. Les dons sont entièrement facultatifs.

Projet communautaire indépendant, sans affiliation avec Cloud Imperium Games. La licence du projet ne confère aucun droit sur les marques RSI ou les contenus tiers du jeu.

## Désinstallation et développement

Le [contrat d’import Juliet](docs/JULIET_CONTRACT.md) et sa [fixture synthétique](contracts/juliet-v2.synthetic.json) restent au format 2. Le checkout Juliet inspecté pour 0.3.0 possède désormais un importeur natif. Le pont de synchronisation utilise ses API existantes, sans modifier ce dépôt ni prouver la version déployée. Les réserves de collecte sont conservées et doivent être acceptées avant ajout.

La [revue de code 0.2.1](docs/CODE_REVIEW.md) documente les limites des boucles et le nettoyage des délais et écouteurs. Aucun travail de collecte n’est planifié au repos. Le regroupement et la détection des recouvrements utilisent des index en mémoire pour éviter les recherches répétées dans tout le hangar.

Supprimez HangarExportJson depuis le gestionnaire d’extensions. Les JSON déjà téléchargés doivent être supprimés séparément. Le dernier rapport reste en stockage de session ; seule la préférence de comparaison automatique est conservée entre sessions.

Pour les tests synthétiques uniquement, installez Node.js 22+ puis exécutez `npm test` à la racine. Pour les essais navigateur : `npm ci`, `npx playwright install chromium`, puis `npm run test:browser`. L’extension elle-même ne nécessite pas Node.js ni Playwright. Les preuves et prochaines étapes figurent dans [VALIDATION.md](docs/VALIDATION.md). Les références officielles et les détails techniques figurent dans le [README anglais](README.md).
