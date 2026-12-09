# Chrome Web Store — 0.4.1

Le propriétaire a confirmé l’envoi de la version 0.4.1 pour revue Google le 9 décembre 2026. Aucune acceptation ni URL publique Chrome n’a été communiquée. Le [statut des boutiques](STATUS.md) conserve la provenance de cette déclaration.

## Paquet et fiche

- Module soumis : [`HangarExportJson-0.4.1-chrome.zip`](../../deliverables/0.4.1/HangarExportJson-0.4.1-chrome.zip), sans modification après soumission.
- SHA-256 : `493abb8e12c8cc159237bc75dd89c1954a0166c404d1535ab6bafd32a9d5339b`.
- Nom : HangarExportJson ; version : 0.4.1 ; Chrome minimum : 121 ; Manifest V3 avec service worker.
- Langue de fiche : français ; catégorie conseillée : Outils / Tools ; gratuit ; visibilité publique souhaitée ; sans contenu réservé aux adultes.
- Le nom et le résumé court sont issus du manifeste du ZIP. Le résumé embarqué reste en anglais ; la description détaillée française est une donnée de fiche distincte. Ne pas modifier le paquet déjà soumis pour une simple mise à jour documentaire.

Description détaillée retenue : [fiche française](listing-fr.md). Pour Chrome, omettre la phrase décrivant le consentement natif propre à Firefox et conserver le minimum Chrome 121. L’export reste indépendant de Juliet ; la synchronisation exige une session et un contrat serveur compatibles.

## Objectif unique

```text
Exporter l’inventaire des véhicules du hangar RSI en JSON et permettre son rapprochement avec le hangar personnel Juliet, avec ajout facultatif des exemplaires manquants après validation explicite par un utilisateur autorisé.
```

## Justification de storage

```text
Conserver temporairement le dernier export dans le stockage de session afin de le transmettre à la page de comparaison. Le stockage local conserve uniquement la préférence d’ouverture automatique de cette comparaison après un export. Aucun cookie, mot de passe ou jeton de connexion n’est enregistré dans le stockage de l’extension.
```

## Justification de scripting

```text
Exécuter le client Juliet dans le contexte isolé de l’onglet Juliet choisi et autorisé par l’utilisateur. Cette exécution permet de vérifier le compte et ses droits, de lire le catalogue et le hangar personnel, puis d’effectuer les ajouts explicitement validés avec les protections de session du site.
```

## Justification des accès aux sites

```text
L’accès aux pages robertsspaceindustries.com/account/pledges et /en/account/pledges permet d’afficher les boutons de l’extension et de lire les véhicules après une action de l’utilisateur. La collecte parcourt uniquement les pages du hangar RSI.

L’accès facultatif à https://juliet.sibylla.fr/* permet de trouver l’onglet Juliet, de vérifier le compte connecté et de préparer la comparaison. Les requêtes utilisent exclusivement l’API https://api.juliet.sibylla.fr pour la session, le catalogue et le hangar personnel. Les ajouts nécessitent une validation explicite et restent soumis aux autorisations du serveur.
```

## Code distant

Réponse : **Non**.

```text
Tout le JavaScript exécuté est inclus dans le ZIP de l’extension, y compris DOMPurify 3.5.1 utilisé comme nettoyage de secours. Aucun script n’est téléchargé depuis un serveur ou un CDN. Les réponses HTML et JSON des services sont traitées comme des données ; aucun code provenant de ces réponses n’est exécuté.
```

## Cases de données retenues

| Catégorie | Déclaration et portée |
| --- | --- |
| Informations permettant d’identifier personnellement l’utilisateur | Coché : nom et identifiant du compte Juliet, noms personnalisés pouvant identifier une personne |
| Informations d’authentification | Coché : session existante et jeton CSRF ; aucun mot de passe demandé |
| Historique Web | Coché : détection des onglets Juliet, lecture de leur titre et accès aux pages du hangar RSI ; aucun suivi général |
| Contenu du site Web | Coché : véhicules, quantités, noms, diagnostics, catalogue et hangar |
| Information sur la santé | Décoché |
| Informations financières et de paiement | Décoché |
| Communications personnelles | Décoché |
| Localisation | Décoché |
| Activité de l’utilisateur | Décoché |

Les traitements locaux et fonctions facultatives sont inclus dans la déclaration. Les attestations d’absence de vente des données, d’utilisation limitée à la fonction annoncée et d’absence d’utilisation pour le crédit correspondent au code livré. Voir [les déclarations détaillées](permission-disclosures.md) et [la confidentialité](../../PRIVACY.md).

## Liens et images

- Site : https://github.com/ussmarines/HangarExportJson
- Assistance : https://github.com/ussmarines/HangarExportJson/issues
- Confidentialité : https://github.com/ussmarines/HangarExportJson/blob/main/PRIVACY.md
- Icône : `extension/icons/icon-128.png`, 128×128.
- Captures : `assets/store/export-1280x800.png`, `comparison-1280x800.png`, `access-denied-1280x800.png`, toutes en 1280×800 avec données fictives.
- Promotions : `assets/store/promo-small.png` en 440×280 ; `promo-marquee.png` en 1400×560.

## Notes aux évaluateurs

```text
L’extension propose un export JSON local depuis un hangar RSI connecté et une synchronisation facultative avec le hangar personnel Juliet.

La synchronisation Juliet est réservée aux comptes connectés, vérifiés RSI et autorisés. Elle n’est pas proposée en démonstration publique. Aucun compte de test ni environnement d’essai Juliet n’est fourni.

Un visiteur public ou un compte sans autorisation reçoit un refus explicite. L’export JSON reste disponible indépendamment de Juliet.

Les ajouts nécessitent une validation explicite. L’extension revérifie les accès, contrôle les réponses d’ajout et relit le hangar. Elle ne supprime et ne renomme aucun véhicule.

La synchronisation nécessite une version compatible de Juliet exposant le contrat de session avec rsiVerified booléen. La recette sur le site déployé n’est pas attestée par les tests locaux.

Tout le code exécuté est inclus dans le paquet. DOMPurify 3.5.1 est embarqué localement avec sa licence. Aucun code distant, publicité ou outil de télémétrie n’est utilisé.

Les captures et tests locaux utilisent des données fictives. Les exports portent complete: false et doivent être examinés avec leurs diagnostics.
```

## Références consultées pendant la préparation

- [Fiche et visuels](https://developer.chrome.com/docs/webstore/cws-dashboard-listing)
- [Pratiques de confidentialité](https://developer.chrome.com/docs/webstore/cws-dashboard-privacy)
- [Données utilisateur, y compris traitement local](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq)
- [Code distant](https://developer.chrome.com/docs/extensions/develop/migrate/remote-hosted-code)
