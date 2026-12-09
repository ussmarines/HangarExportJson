# Synchronisation Juliet — 0.3.0

Version 0.3.0 du 3 décembre 2026. [Archives GitHub dédiées Firefox et Chrome](https://github.com/ussmarines/HangarExportJson/releases/tag/v0.3.0). Aucune publication Chrome Web Store ou AMO, aucune écriture sur un compte réel et aucune modification du dépôt Juliet. Les essais natifs sont détaillés dans [le rapport d’audit](AUDIT-2026-12-03.md).

## Utilisation

1. Construisez les archives avec `powershell -NoProfile -File scripts/package.ps1`, puis décompressez l’archive `chrome` ou `firefox` dans `output/installable/`. Chargez son dossier dans le gestionnaire d’extensions. Rechargez votre onglet RSI après une mise à jour.
2. Ouvrez `https://juliet.sibylla.fr` dans le même navigateur et connectez-vous au compte à mettre à jour.
3. Dans le hangar RSI, cliquez sur **Synchroniser avec Juliet**. La collecte démarre à ce clic et le rapport est transféré à l’écran de comparaison. Vous pouvez aussi ouvrir l’extension depuis sa barre d’outils et choisir un ancien fichier JSON au format 2.
4. Cliquez sur **Détecter mon onglet Juliet** et accordez l’accès à ce site. Si plusieurs onglets sont ouverts, choisissez celui à utiliser. Après ce premier accord, les onglets autorisés sont détectés automatiquement à l’ouverture de l’écran.
5. Vérifiez le compte affiché, les exemplaires, les origines et les diagnostics. Cochez l’acceptation du rapport puis cliquez sur **Synchroniser les exemplaires manquants**. Firefox demande séparément le consentement à la transmission des données de site et des informations potentiellement personnelles.

L’option **Ouvrir automatiquement la comparaison après chaque export RSI** prépare le bilan à chaque nouvel export. L’export classique continue de télécharger son JSON. Une synchronisation depuis le bouton RSI prépare directement le bilan sans téléchargement. Aucun fichier n’est surveillé sur le disque ; un fichier existant se sélectionne manuellement.

## Règles de comparaison

- Un exemplaire exporté correspond à un seul exemplaire à comparer. `quantity` ne multiplie pas une seconde fois les instances ; les références des parents des véhicules inclus ne créent pas de nouvelles possessions.
- La correspondance exige le modèle actif et son constructeur. Les seules équivalences orthographiques sont celles déjà utilisées par l’importeur Juliet inspecté. Les éditions et variantes restent distinctes. Un modèle ambigu ou inconnu n’est pas ajouté ; utilisez l’importeur Juliet pour le rapprocher manuellement.
- Les noms identiques sont associés en premier. Les autres exemplaires du même modèle consomment les quantités restantes et sont signalés comme noms différents. Sans identifiant de possession RSI fiable, l’extension ne renomme pas automatiquement ces exemplaires et ne crée pas un doublon pour compenser un simple écart de nom.
- Les achats en jeu (`in_game`) ne réduisent pas le nombre de véhicules `pledge` manquants. Les ajouts utilisent la catégorie Juliet `pledge`, y compris les véhicules secondaires inclus, dont la provenance reste visible dans le bilan.
- Les exemplaires présents uniquement dans Juliet sont affichés et conservés. Le collecteur émet toujours `complete: false` : une absence dans le rapport n’est pas une preuve de perte, de vente ou d’upgrade.

## Contrat et limites

### Accès réservé à Juliet (candidat 0.4.0)

L’export JSON est public et ne nécessite ni compte Juliet ni permission d’accès au site Juliet. Pour comparer puis synchroniser, `/api/v1/session` doit fournir un `accountId` non vide, les permissions `catalog.read`, `hangars.read`, `hangars.write.own`, les modules activés `catalog` et `hangars`, et le booléen obligatoire `rsiVerified: true`. Un champ absent ou de mauvais type bloque la session ; `rsiVerified: false` indique que la vérification RSI est requise. Les catégories d’affichage ne confèrent aucun droit.

Cette synchronisation exige le nouveau contrat de session Juliet qualifié avec le plugin. Une ancienne instance n’exposant pas ce booléen ne peut pas être déclarée compatible : elle reçoit `HEJ_AUTH_SESSION_INVALID`. La livraison du candidat Juliet reste une étape séparée et autorisée par son propriétaire ; l’export JSON reste utilisable pendant cette transition.

Un visiteur non connecté reçoit `HEJ_AUTH_REQUIRED` avec « Accès refusé ». Un compte connecté sans les droits nécessaires reçoit `HEJ_ACCESS_DENIED`. Une fermeture de module connue de la session reçoit `HEJ_ACCESS_MODULE_DISABLED`. Le contrôle précède la lecture du catalogue/hangar, se répète après la lecture et avant chaque ajout. Un refus invalide le bilan et sa confirmation ; aucune reprise automatique n’est effectuée. Le serveur Juliet reste l’autorité pour chaque requête, même si les droits changent après le contrôle client.

Le contrat a été coordonné avec l’agent Juliet et documenté côté Juliet dans `docs/ouverture-2026-12-13/03-extension-hangar.md`. Cela ne prouve pas sa présence en production. Les [codes d’erreur](ERRORS.md) distinguent refus, consentement navigateur, problèmes de session et écritures incertaines.

La lecture utilise les API existantes inspectées dans le checkout local de Juliet : `GET /api/v1/session`, `GET /api/v1/catalog/models` et `GET /api/v1/hangar/me?origin=all`. Les ajouts utilisent uniquement `POST /api/v1/hangar/me` avec `shipModelId`, `origin: pledge`, `details.callsign`, `x-csrf-token` et `idempotency-key`. Aucune API de modification, de suppression, d’administration ou de compte tiers n’est appelée.

Les requêtes sont exécutées dans le monde isolé de l’onglet Juliet, avec sa session normale. Le jeton CSRF reste dans ce contexte et n’est pas enregistré dans le stockage de l’extension. Le compte est vérifié lors des lectures et avant chaque ajout. Le serveur conserve la responsabilité des permissions et des validations.

Le site web `https://juliet.sibylla.fr` et son API `https://api.juliet.sibylla.fr` sont deux origines distinctes. Le client utilise ce seul mapping fermé, `credentials: include` et le CORS existant de Juliet. Le navigateur envoie le cookie de session host-only de l’API ; l’extension ne le lit pas. Aucun repli vers une origine arbitraire ou vers les anciennes routes `/api/v1` du site web, désormais retirées avec HTTP 410, n’est autorisé. Les anciens tests same-origin ne prouvaient pas cette compatibilité de déploiement.

Le bilan devient invalide si le fichier ou l’onglet change, ou si un nouvel export arrive. Avant écriture, le compte, le catalogue et les possessions sont relus et comparés au bilan approuvé. Les écritures sont séquentielles, protégées par un verrou entre écrans de l’extension, avec arrêt à la première erreur et lecture finale. Une modification faite dans Juliet pendant la série d’ajouts reste possible : il n’existe pas d’API transactionnelle de synchronisation dans le contrat inspecté. En cas d’interruption, des ajouts antérieurs peuvent être enregistrés ; relancez une comparaison avant de reprendre. Aucun réessai automatique n’est effectué après une réponse incertaine.

Limites : fichier de 2 Mio, 1 000 instances exportées, modèles de 160 caractères, noms de 100 caractères, catalogue et hangar de 10 000 lignes chacun, pages de 100 lignes, réponse de 5 Mio maximum et délai de 15 secondes par requête. Une pagination incomplète, répétée ou dont le total change bloque le bilan. Les filtres de l’interface Juliet ne sont pas repris.

Seule l’origine `https://juliet.sibylla.fr` est proposée, en permission optionnelle. Aucun accès global ni serveur intermédiaire. Les inventaires reçus restent en mémoire de session (`storage.session`) ; la préférence d’ouverture automatique est dans `storage.local`. Ils ne sont pas synchronisés entre appareils. Désinstaller supprime le stockage de l’extension, mais pas les JSON téléchargés.

## Validation et limites de preuve

Voir [VALIDATION.md](VALIDATION.md). Les tests utilisent uniquement des comptes et inventaires synthétiques. Le contrat local inspecté ne prouve pas la version déployée sur Juliet. La recette authentifiée sur un compte réel reste à effectuer par le propriétaire. L’automatisme livré prépare la comparaison ; chaque écriture exige une nouvelle validation humaine du rapport.
