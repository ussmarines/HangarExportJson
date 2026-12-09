# Fiche française — 0.4.0

## Nom

HangarExportJson

## Résumé court

Exportez votre hangar RSI en JSON. Comparez et ajoutez les véhicules manquants dans Juliet, si vous y êtes autorisé.

## Description

Exportez les véhicules de votre hangar RSI dans un fichier JSON local, avec leurs quantités, variantes et noms personnalisés. Le téléchargement fonctionne sans compte Juliet.

Depuis votre hangar RSI, cliquez sur « Export my fleet as JSON ». La collecte parcourt les pages et demande le téléchargement du fichier. Les problèmes de lecture et les éléments non reconnus restent signalés : l’inventaire porte toujours la réserve `complete: false`.

Vous utilisez Juliet ? Le bouton « Synchroniser avec Juliet » prépare une comparaison avec votre hangar personnel. Vous pouvez aussi choisir un fichier HangarExportJson au format 2. Il faut ouvrir Juliet dans le même navigateur, être connecté et disposer des accès nécessaires au catalogue et au hangar. Un visiteur public ou un compte sans autorisation reçoit un refus explicite.

La synchronisation nécessite la version de Juliet prenant en charge le nouveau contrat de session et la vérification RSI. Les anciennes instances ne sont pas déclarées compatibles ; l’export JSON reste disponible.

Vérifiez les modèles, les quantités et les diagnostics, puis confirmez pour ajouter les seuls exemplaires manquants reconnus. Les noms différents et les modèles ambigus demandent une vérification manuelle. L’extension ne supprime et ne renomme aucun véhicule dans Juliet. Les véhicules achetés en jeu restent hors comparaison.

Les permissions Juliet sont facultatives et limitées à juliet.sibylla.fr. Après validation, seuls les modèles choisis et leurs noms sont transmis à votre propre hangar. Les noms personnalisés peuvent être personnels : contrôlez-les avant l’envoi. Firefox demande séparément le consentement aux transmissions. Le refus de synchronisation laisse l’export JSON disponible.

Pas de publicité, de télémétrie ou de code distant. Le dernier export reste dans le stockage de session ; seule la préférence de comparaison automatique est conservée entre sessions. Cette option ouvre la comparaison après un export, sans effectuer d’ajout à votre place.

Extension gratuite et open source sous licence MIT, créée par ussmarines. Projet communautaire indépendant, sans affiliation avec Cloud Imperium Games. Les données de démonstration des captures sont fictives. Firefox 142+ et Chrome 121+ sur ordinateur ; les versions minimales sont déclarées, sans qualification individuelle de chaque version intermédiaire.

## Liens

- Site et sources : https://github.com/ussmarines/HangarExportJson
- Assistance : https://github.com/ussmarines/HangarExportJson/issues
- Confidentialité à rendre publique avant soumission : https://github.com/ussmarines/HangarExportJson/blob/main/PRIVACY.md
- Licence : MIT
- Prix : gratuit ; aucun achat ni don requis.
