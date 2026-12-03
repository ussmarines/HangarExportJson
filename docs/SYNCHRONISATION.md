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

La lecture utilise les API existantes inspectées dans le checkout local de Juliet : `GET /api/v1/session`, `GET /api/v1/catalog/models` et `GET /api/v1/hangar/me?origin=all`. Les ajouts utilisent uniquement `POST /api/v1/hangar/me` avec `shipModelId`, `origin: pledge`, `details.callsign`, `x-csrf-token` et `idempotency-key`. Aucune API de modification, de suppression, d’administration ou de compte tiers n’est appelée.

Les requêtes sont exécutées dans le monde isolé de l’onglet Juliet, avec sa session normale. Le jeton CSRF reste dans ce contexte et n’est pas enregistré dans le stockage de l’extension. Le compte est vérifié lors des lectures et avant chaque ajout. Le serveur conserve la responsabilité des permissions et des validations.

Le bilan devient invalide si le fichier ou l’onglet change, ou si un nouvel export arrive. Avant écriture, le compte, le catalogue et les possessions sont relus et comparés au bilan approuvé. Les écritures sont séquentielles, protégées par un verrou entre écrans de l’extension, avec arrêt à la première erreur et lecture finale. Une modification faite dans Juliet pendant la série d’ajouts reste possible : il n’existe pas d’API transactionnelle de synchronisation dans le contrat inspecté. En cas d’interruption, des ajouts antérieurs peuvent être enregistrés ; relancez une comparaison avant de reprendre. Aucun réessai automatique n’est effectué après une réponse incertaine.

Limites : fichier de 2 Mio, 1 000 instances exportées, modèles de 160 caractères, noms de 100 caractères, catalogue et hangar de 10 000 lignes chacun, pages de 100 lignes, réponse de 5 Mio maximum et délai de 15 secondes par requête. Une pagination incomplète, répétée ou dont le total change bloque le bilan. Les filtres de l’interface Juliet ne sont pas repris.

Seule l’origine `https://juliet.sibylla.fr` est proposée, en permission optionnelle. Aucun accès global ni serveur intermédiaire. Les inventaires reçus restent en mémoire de session (`storage.session`) ; la préférence d’ouverture automatique est dans `storage.local`. Ils ne sont pas synchronisés entre appareils. Désinstaller supprime le stockage de l’extension, mais pas les JSON téléchargés.

## Validation et limites de preuve

Voir [VALIDATION.md](VALIDATION.md). Les tests utilisent uniquement des comptes et inventaires synthétiques. Le contrat local inspecté ne prouve pas la version déployée sur Juliet. La recette authentifiée sur un compte réel reste à effectuer par le propriétaire. L’automatisme livré prépare la comparaison ; chaque écriture exige une nouvelle validation humaine du rapport.
