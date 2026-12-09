# HangarExportJson 0.4.1

Correction de l’avertissement Mozilla « Unsafe assignment to innerHTML » : les pages RSI passent désormais par le parseur HTML sécurisé natif de Firefox, avec suppression des scripts, styles, médias, cadres et attributs inutiles. Le contenu reçu n’est jamais inséré dans la page affichée.

Cette version exige **Firefox 148 ou supérieur**. Le minimum Chrome reste 121 grâce à un nettoyage local embarqué dans son archive dédiée. Si aucun parseur sécurisé n’est disponible, la collecte s’arrête avec le code `SANITIZER_UNAVAILABLE`.

Le format JSON 2, les quantités, variantes, noms personnalisés et contrôles de pagination sont conservés. Les tests couvrent les chargements de ressources indésirables, les deux modes de nettoyage et le refus lorsque le nettoyage est indisponible.

Depuis la 0.4.0 : export JSON autonome, comparaison facultative et ajout des exemplaires manquants dans le hangar personnel Juliet après validation ; accès refusé aux visiteurs publics et comptes sans droits ou sans vérification RSI ; familles d’erreurs et codes explicites. Le compte et les accès sont revérifiés avant chaque ajout. Aucune suppression ni modification automatique des noms.

La synchronisation nécessite une version de Juliet exposant le nouveau contrat de session avec `rsiVerified` booléen. La livraison de ce contrat et sa recette sur le site déployé restent à effectuer par son propriétaire. L’export JSON fonctionne sans Juliet. Les exports portent toujours `complete: false` et les diagnostics doivent être examinés.

Projet gratuit et open source sous licence MIT, créé par ussmarines, sans affiliation avec Cloud Imperium Games. Les données des captures sont fictives. Les archives de préparation sont non signées ; leur validation locale ne constitue pas une acceptation AMO.
