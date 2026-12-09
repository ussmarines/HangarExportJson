# Recette manuelle — HangarExportJson 0.4.1

Ce guide décrit le chargement manuel des [ZIP Firefox et Chrome 0.4.1](deliverables/0.4.1/README.md), avec leurs empreintes SHA-256. Le propriétaire a communiqué la fiche Firefox et confirmé la soumission Chrome pour revue ; voir le [statut des boutiques](docs/publication/STATUS.md). Ces ZIP restent non signés. La [release GitHub 0.4.1](https://github.com/ussmarines/HangarExportJson/releases/tag/v0.4.1) est publiée avec les mêmes ZIP non signés ; son reçu de vérification reste distinct de la recette des versions installées depuis les boutiques.

## Installation

Décompresse le ZIP de ton navigateur dans un dossier stable. Le dossier à sélectionner doit contenir directement `manifest.json`.

- **Firefox 148+** : ouvre `about:debugging#/runtime/this-firefox`, puis **Charger un module complémentaire temporaire…** et sélectionne `manifest.json`. Ce chargement disparaît au redémarrage de Firefox.
- **Chrome 121+** : ouvre `chrome://extensions`, active le **Mode développeur**, puis **Charger l’extension non empaquetée** et sélectionne le dossier extrait.

Recharge ensuite ton onglet du hangar RSI. Le numéro affiché dans le gestionnaire d’extensions doit être **0.4.1**. Évite de laisser une autre version de HangarExportJson active en parallèle.

## Export JSON autonome

1. Connecte-toi à RSI et ouvre ton hangar.
2. Clique sur **Export my fleet as JSON**.
3. Vérifie le téléchargement et les modèles, quantités, variantes et noms personnalisés. Les champs `errors`, `warnings` et `unresolved` signalent les réserves de collecte.
4. L’export conserve `complete: false` : une absence dans le fichier ne prouve pas qu’un véhicule n’existe plus. Vérifie aussi qu’annuler une collecte ne télécharge pas de fichier.

## Refus d’accès Juliet

Ouvre `https://juliet.sibylla.fr` dans le même navigateur et charge un JSON dans l’extension. Détecte l’onglet Juliet et accorde la permission de site si tu souhaites tester cette fonction.

- Sans session Juliet : message **Accès refusé**, code `HEJ_AUTH_REQUIRED`.
- Avec un compte sans autorisation : refus explicite, sans ajout.
- Avec un compte non vérifié RSI : `HEJ_ACCESS_RSI_REQUIRED`.
- Refuser une permission navigateur ne doit pas empêcher l’export JSON depuis RSI.

## Synchronisation autorisée

La synchronisation nécessite le **nouveau contrat de session Juliet**, qui expose la vérification RSI comme booléen obligatoire. Si cette version de Juliet n’est pas encore déployée, une ancienne session peut produire `HEJ_AUTH_SESSION_INVALID` ; cela bloque la synchronisation, pas l’export JSON. La disponibilité de ce contrat en production n’est pas affirmée par ces ZIP.

Au moment de cette livraison, l’agent Juliet confirme que ce nouveau contrat reste dans son candidat qualifié et n’a pas été livré. Tu peux donc tester l’export JSON immédiatement ; la recette de synchronisation sur le site attend cette livraison serveur.

1. Connecte-toi au compte Juliet autorisé, vérifié RSI, avec catalogue et hangar activés.
2. Depuis RSI, clique sur **Synchroniser avec Juliet**, ou choisis un JSON existant dans l’extension.
3. Vérifie le compte affiché, les quantités, les modèles inconnus, les écarts de nom et les diagnostics. Aucun ajout ne doit partir avant confirmation.
4. Si tu veux appliquer ce bilan, coche l’acceptation puis synchronise. Firefox peut demander séparément l’accord de transmission.
5. Actualise ton hangar Juliet et compare le résultat. Les seuls exemplaires manquants reconnus sont ajoutés ; aucun véhicule n’est supprimé ou renommé.
6. Relance la comparaison : les exemplaires ajoutés doivent être présents et ne pas être proposés une seconde fois.

Après une interruption, compare de nouveau avant de reprendre : une requête peut avoir été enregistrée sans que sa réponse ait été reçue. Ne multiplie pas les tentatives d’ajout à l’aveugle.

## Retour de test

Note le navigateur et sa version, le numéro 0.4.1, l’action, le résultat attendu/obtenu et les codes d’erreur. Utilise des exemples fictifs pour un retour public. N’ajoute pas de cookie, jeton ou export personnel dans une issue. La [référence des erreurs](docs/ERRORS.md) indique les familles et les consignes.

## English

This is an unsigned manual test build, not an official release. Extract the browser-specific ZIP. Firefox: temporarily load `manifest.json` through `about:debugging`; Chrome: load the extracted directory through `chrome://extensions` in Developer mode. Reload RSI and verify version 0.4.1.

Test local JSON download independently of Juliet. For synchronization, first verify explicit refusals for anonymous/unauthorized accounts. Authorized additions require Juliet’s new RSI-verification session contract, enabled modules and personal-hangar permissions. Review the displayed account and proposed additions before approving. Refresh Juliet and compare again to check that no duplicate addition is proposed. An older deployed Juliet version without the mandatory boolean can return `HEJ_AUTH_SESSION_INVALID`; JSON export remains usable.
