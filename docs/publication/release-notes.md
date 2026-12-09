# HangarExportJson 0.4.0

Exportez votre hangar RSI en JSON local et, si votre compte y est autorisé, synchronisez les véhicules manquants dans votre hangar Juliet après comparaison et validation.

- L’export JSON reste utilisable sans Juliet.
- La synchronisation exige une session Juliet connectée, les accès au catalogue et au hangar personnel, ainsi que les modules activés. Les accès publics ou insuffisants sont refusés explicitement.
- Les droits sont contrôlés après la lecture et avant chaque ajout. Une erreur invalide le bilan ; aucune mutation incertaine n’est rejouée automatiquement.
- Les erreurs sont regroupées par famille avec un code stable et une consigne en français. Les codes historiques du JSON sont conservés.
- Les archives Firefox et Chrome comprennent les icônes de l’extension. Une politique de confidentialité et un guide de dépannage accompagnent cette version.
- Le client utilise l’API dédiée de Juliet avec sa session normale, au lieu des anciennes routes retirées du site web. La synchronisation exige le nouveau contrat de connexion Juliet avec vérification RSI ; les anciennes instances ne sont pas déclarées compatibles.

Les exports restent au format 2 avec `complete: false`. Les diagnostics et les modèles ambigus doivent être examinés. L’extension ne supprime et ne renomme aucun véhicule Juliet ; elle n’ajoute pas automatiquement les loaners temporaires.

Les preuves locales, la recette du serveur et les limites sont consignées dans `docs/VALIDATION.md`. Les captures de présentation utilisent des données fictives. Les signatures, identifiants de boutique et liens de téléchargement publics ne sont ajoutés qu’après les résultats réels des fournisseurs.

Archives candidates : `HangarExportJson-0.4.0-chrome.zip` et `HangarExportJson-0.4.0-firefox.zip`, accompagnées de leurs empreintes SHA-256. Firefox 142+ et Chrome 121+ sur ordinateur sont les cibles déclarées.

Projet gratuit et open source, sous licence MIT, créé par ussmarines. Sans affiliation avec Cloud Imperium Games. Aucun achat ni don requis.
