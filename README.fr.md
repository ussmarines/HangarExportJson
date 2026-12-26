# HangarExportJson

**[Version stable 0.5.1](https://github.com/ussmarines/HangarExportJson/releases/tag/v0.5.1) · [ZIP Chrome](https://github.com/ussmarines/HangarExportJson/releases/download/v0.5.1/HangarExportJson-0.5.1-chrome.zip) · [ZIP Firefox](https://github.com/ussmarines/HangarExportJson/releases/download/v0.5.1/HangarExportJson-0.5.1-firefox.zip) · [English](README.md)**

Exportez les véhicules de votre hangar RSI en JSON, comparez votre flotte avec Juliet et consultez les 500 derniers événements depuis la fenêtre de l’extension.

L’export fonctionne sans Juliet. Pour synchroniser, connectez-vous à Juliet avec un compte vérifié auprès de RSI. Les modules concernés doivent être activés. Votre compte doit pouvoir consulter le catalogue, lire votre hangar personnel et le modifier.

[Compatibilité](docs/BROWSERS.md) · [Codes d’erreur](docs/ERRORS.md) · [Confidentialité](PRIVACY.md) · [Tests](TESTING.md) · [Publication](docs/publication/README.md)

Ouvrez l’extension depuis son icône. Gardez Juliet ouvert et connecté pour comparer. Après analyse directe, vérifiez les ajouts et cochez les retraits voulus avant validation. Le panneau permet d’exporter le hangar et le journal en JSON. [Guide](docs/SYNCHRONISATION.md).

**Inventaire expérimental : tous les exports portent `complete: false`.** Aucun véhicule absent de l’export n’est supprimé automatiquement. La synchronisation a été testée dans Firefox 162 et Chrome 159 avec leurs vrais écrans de permissions, sur des inventaires entièrement synthétiques. La recette sur un compte réel reste distincte. [Résultats des tests 0.5.1](docs/evidence/publication-0.5.1.json).

## Suivre une analyse en arrière-plan

Vous pouvez désormais changer d’onglet ou fermer la fenêtre de l’extension pendant l’analyse. Gardez simplement l’onglet **My Hangar** ouvert et connecté à RSI.

- L’icône affiche le pourcentage de pages lues quand RSI indique la dernière page. Sinon, elle affiche la page en cours, par exemple `P2`.
- Rouvrez la fenêtre pour retrouver la barre de progression, le nombre d’entrées lues et le bouton **Annuler**, sans relancer l’analyse.
- Si la fenêtre est fermée, le badge affiche `OK` à la fin de l’analyse ou `!` en cas d’interruption. Il disparaît à la réouverture.

L’analyse seule ne modifie pas votre hangar Juliet. Les retraits restent désactivés pour les inventaires restaurés.

## Installation

Installez l’extension depuis le [Chrome Web Store](https://chromewebstore.google.com/detail/lhlcgigdcclpkgpkgalhocnkhgciggpi?utm_source=item-share-cb) ou [Mozilla Add-ons pour Firefox](https://addons.mozilla.org/en-US/firefox/addon/hangarexportjson/).

Pour une installation manuelle, téléchargez puis décompressez l’archive actuelle de votre navigateur :

- [Chrome 121+ et navigateurs Chromium — ZIP 0.5.1](https://github.com/ussmarines/HangarExportJson/releases/download/v0.5.1/HangarExportJson-0.5.1-chrome.zip)
- [Firefox — ZIP 0.5.1](https://github.com/ussmarines/HangarExportJson/releases/download/v0.5.1/HangarExportJson-0.5.1-firefox.zip)

Chargez le dossier contenant directement `manifest.json`, puis rechargez votre onglet RSI. Aucun outil de compilation ni installation npm n’est nécessaire. Les ZIP GitHub sont destinés à l’installation manuelle et ne sont pas signés. Consultez les [empreintes SHA-256](docs/evidence/publication-0.5.1.json) pour vérifier votre téléchargement.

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

**Ce chargement du ZIP est temporaire et disparaît au redémarrage de Firefox.** La fiche Mozilla ci-dessus donne accès à la version distribuée par Mozilla ; aucun XPI signé n’est versionné dans ce dépôt. La 0.5.1 exige Firefox 148 minimum pour son parseur HTML sécurisé natif. La recette de la version installée depuis la boutique reste distincte des tests synthétiques locaux.

### Edge, Brave et Vivaldi

Ouvrez respectivement `edge://extensions`, `brave://extensions` ou `vivaldi://extensions`. Activez le **Mode développeur**, choisissez **Charger l’extension non empaquetée**, puis le dossier extrait contenant `manifest.json`. Rechargez le hangar RSI. Le [tableau de compatibilité](docs/BROWSERS.md) distingue les tests réels des cibles non exécutées. Safari et les navigateurs mobiles ne sont pas fournis ou qualifiés par ce ZIP.

## Utilisation

Gardez un onglet My Hangar connecté. Dans le popup natif de l’extension, cliquez sur **Analyser le hangar**, puis **Exporter en JSON**. **Annuler** interrompt la lecture. Juliet est facultatif pour cet export.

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
