# Déclarations des boutiques — 0.5.0

Ces réponses décrivent le code 0.5.0 en préparation locale. Le lien Firefox a été communiqué et Chrome est annoncé en attente de revue ; voir [le statut des boutiques](STATUS.md).

## Fonction unique

Exporter et rapprocher l’inventaire des véhicules du hangar RSI, avec téléchargement JSON local et ajouts et retraits facultatifs dans le hangar personnel Juliet autorisé.

## Justification des permissions

| Permission | Usage actuel |
| --- | --- |
| Pages RSI de hangar uniquement | Détecter les onglets et lire les véhicules après un clic ; parcourir les pages avec la session RSI normale |
| storage | Rapport, tentative et numéros d’onglets en session. Préférence, journal et compteurs de reprise en local |
| scripting | Exécuter le client API isolé dans l’onglet Juliet choisi |
| Origine Juliet facultative | Trouver cet onglet et accéder aux seules API session, catalogue et hangar personnel |
| Firefox websiteContent facultatif | Transmettre les modèles, noms et identifiants de possession sélectionnés et les informations de requête à Juliet après validation |
| Firefox personallyIdentifyingInfo facultatif | Noms personnalisés potentiellement personnels ; compte Juliet vérifié pendant le parcours |

Pas de permission globale, d’API cookies, d’historique, de téléchargement, de débogage ou de messagerie externe dans l’extension. Les outils de débogage des recettes appartiennent au harness local et ne sont pas livrés.

Les requêtes API partent de l’onglet web autorisé vers `https://api.juliet.sibylla.fr`, seul mapping accepté, avec CORS et la session API normale envoyée par le navigateur (`credentials: include`). Aucune permission hôte API supplémentaire ou lecture du cookie n’est nécessaire à ce parcours ; aucun contournement CORS n’est livré.

## Données à déclarer honnêtement dans Chrome Web Store

Le traitement local est aussi un traitement de données selon la politique de la boutique. Ne cochez pas « aucune donnée traitée » au seul motif qu’il n’existe pas de télémétrie.

- **Contenu de site web** : véhicules, noms, diagnostics, catalogue et hangar Juliet ; traitement pour export/comparaison uniquement.
- **Informations personnelles identifiables** : noms personnalisés et nom/identifiant du compte Juliet. Ils peuvent identifier un utilisateur.
- **Informations d’authentification** : utilisation technique de la session existante et du jeton CSRF dans l’onglet isolé, sans mot de passe demandé, sans API de lecture de cookies et sans copie dans le stockage de l’extension. Décrire ce traitement dans la rubrique correspondante du formulaire.
- **Historique Web** : détection des onglets Juliet et lecture de leur titre, accès aux pages du hangar RSI. Déclarer cette portée limitée, sans suivi général de navigation.
- Pas de données financières, de santé, de communications privées, de localisation volontaire ou d’interactions enregistrées à des fins d’analyse.

Finalités : fonctionnement demandé par l’utilisateur, sans publicité, revente, profilage ou décision de crédit. Pas de code distant. Les données envoyées à Juliet restent soumises à l’autorisation serveur et à la gestion de l’instance ; l’absence de télémétrie de l’extension ne signifie pas l’absence de journaux du site destinataire.

Pour le formulaire Chrome actuel : cocher informations personnelles identifiables, informations d’authentification, historique Web et contenu du site Web. Laisser décochés santé, finances/paiement, communications personnelles, localisation et activité de l’utilisateur. Le traitement local et les fonctions facultatives restent concernés.

## Firefox

Le manifeste déclare `required: [none]` et les deux types facultatifs ci-dessus. La taxonomie Mozilla inclut les cookies et les informations de requête/réponse dans `websiteContent`. L’extension ne propose pas de création de compte, ne recueille aucun mot de passe et n’exporte pas de secret d’authentification. Le consentement natif aux transmissions est demandé avant les écritures ; le téléchargement JSON reste disponible après refus. Une décision du validateur ou du relecteur Mozilla reste une décision externe, pas une certification donnée par ce dossier.

## Sources vérifiées le 9 décembre 2026

- https://developer.chrome.com/docs/webstore/program-policies/user-data-faq
- https://developer.chrome.com/docs/webstore/images
- https://extensionworkshop.com/documentation/develop/firefox-builtin-data-consent/
- https://extensionworkshop.com/documentation/publish/add-on-policies/
- https://extensionworkshop.com/documentation/publish/submitting-an-add-on/
