HangarExportJson 0.4.1 — Firefox 148 minimum

FONCTIONNEMENT

L’extension exporte les véhicules du hangar RSI connecté vers un fichier JSON local, avec leurs quantités, variantes et noms personnalisés. Cet export fonctionne sans compte Juliet.

Une fonction facultative permet de comparer cet inventaire avec le hangar personnel Juliet et d’ajouter les exemplaires manquants après validation explicite.

La synchronisation Juliet est réservée aux utilisateurs connectés, vérifiés RSI et disposant des autorisations nécessaires. Elle n’est pas proposée en démonstration publique. Aucun compte de test ni environnement d’essai Juliet n’est fourni.

Un visiteur public ou un compte sans autorisation reçoit un refus explicite. L’export JSON local reste disponible. L’extension ne supprime et ne renomme aucun véhicule dans Juliet.

Les exports portent toujours complete: false et contiennent les diagnostics de collecte. Ils ne constituent pas une garantie d’exhaustivité du hangar.

CORRECTION DU SIGNALEMENT

L’affectation dynamique à innerHTML précédemment signalée dans content.js a été supprimée.

La version 0.4.1 utilise Document.parseHTML(), le parseur sécurisé natif de Firefox, avec une configuration supprimant les scripts, styles, médias, cadres et autres éléments actifs. Seuls les attributs class et href sont conservés.

Le document obtenu est uniquement lu pour extraire les données et la pagination. Il n’est jamais inséré dans la page affichée. Les messages de l’interface utilisent textContent.

Cette modification nécessite Firefox 148 ou supérieur. Si le nettoyage sécurisé est indisponible, la collecte s’arrête avec le code SANITIZER_UNAVAILABLE.

Le ZIP Firefox passe le validateur local web-ext 10.9.0 avec zéro erreur et zéro avertissement, sans exclusion de fichier ni désactivation de règle. Ce résultat ne constitue pas une acceptation par Mozilla.

PERMISSIONS ET DONNÉES

Les scripts RSI sont limités aux pages de hangar /account/pledges et /en/account/pledges.

storage conserve le dernier export pendant la session du navigateur et la préférence de comparaison automatique.

scripting permet l’exécution du client dans le contexte isolé de l’onglet Juliet choisi.

L’accès à https://juliet.sibylla.fr/* est facultatif. Les requêtes utilisent la session normale du navigateur vers https://api.juliet.sibylla.fr. Aucune API de lecture des cookies n’est utilisée.

Les ajouts transmettent le modèle, l’origine pledge et le nom personnalisé éventuel, après validation et consentement Firefox.

Le paquet Firefox contient du JavaScript lisible, sans minification, bibliothèque tierce ou code distant. Aucune publicité, télémétrie ou transmission automatique de rapports n’est intégrée.

Les captures de présentation utilisent des données fictives.
