# Synchronisation Juliet — version de travail

## Utilisation

1. Construisez les archives avec `powershell -NoProfile -File scripts/package.ps1`, puis décompressez l’archive `chrome` ou `firefox` dans `output/installable/`. Chargez son dossier dans le gestionnaire d’extensions. Rechargez votre onglet RSI après une mise à jour.
2. Ouvrez `https://juliet.sibylla.fr` dans le même navigateur et connectez-vous au compte à mettre à jour.
3. Gardez un seul onglet My Hangar connecté. Cliquez sur l’icône de l’extension, puis **Analyser le hangar**. **Exporter en JSON** fonctionne sans Juliet.
4. Cliquez sur **Détecter Juliet**, autorisez le site et vérifiez le compte. La comparaison automatique est facultative.
5. Contrôlez les exemplaires à retirer et les diagnostics. Une analyse directe non vide sans erreur, contenu manquant ni modèle non résolu permet les retraits. Les retraits sont toujours à cocher individuellement. La session ne fournit pas de preuve que le compte RSI ouvert correspond à celui vérifié par Juliet. Confirmez ce lien manuellement. Les rapports restaurés ne permettent aucun retrait.
6. Validez le nombre d’ajouts et de retraits. Firefox peut demander une autorisation supplémentaire. Gardez le panneau ouvert pendant la synchronisation. Une fermeture peut interrompre les écritures. En cas de doute, relancez une analyse et contrôlez le bilan. Actualisez Juliet après vérification. Le **Journal** conserve localement les 500 derniers événements exportables en JSON.

## Règles de comparaison

- Un exemplaire exporté correspond à un seul exemplaire à comparer. `quantity` ne multiplie pas une seconde fois les instances ; les références des parents des véhicules inclus ne créent pas de nouvelles possessions.
- La correspondance exige le modèle actif et son constructeur. Les seules équivalences orthographiques sont celles déjà utilisées par l’importeur Juliet inspecté. Les éditions et variantes restent distinctes. Un modèle ambigu ou inconnu n’est pas ajouté ; utilisez l’importeur Juliet pour le rapprocher manuellement.
- Les noms identiques sont associés en premier. Les autres exemplaires du même modèle consomment les quantités restantes et sont signalés comme noms différents. Sans identifiant de possession RSI fiable, l’extension ne renomme pas automatiquement ces exemplaires et ne crée pas un doublon pour compenser un simple écart de nom.
- Les achats en jeu (`in_game`) ne réduisent pas le nombre de véhicules `pledge` manquants. Les ajouts utilisent la catégorie Juliet `pledge`, y compris les véhicules secondaires inclus, dont la provenance reste visible dans le bilan.
- Les exemplaires présents uniquement dans Juliet sont proposés à la vérification. Le collecteur émet toujours `complete: false` : une absence dans le rapport n’est pas une preuve de perte, de vente ou d’upgrade.

## Contrat et limites

### Accès réservé à Juliet (candidat 0.4.0)

L’export JSON est public et ne nécessite ni compte Juliet ni permission d’accès au site Juliet. Pour comparer puis synchroniser, `/api/v1/session` doit fournir un `accountId` non vide, les permissions `catalog.read`, `hangars.read`, `hangars.write.own`, les modules activés `catalog` et `hangars`, et le booléen obligatoire `rsiVerified: true`. Un champ absent ou de mauvais type bloque la session ; `rsiVerified: false` indique que la vérification RSI est requise. Les catégories d’affichage ne confèrent aucun droit.

Cette synchronisation exige le nouveau contrat de session Juliet qualifié avec le plugin. Une ancienne instance n’exposant pas ce booléen ne peut pas être déclarée compatible : elle reçoit `HEJ_AUTH_SESSION_INVALID`. La livraison du candidat Juliet reste une étape séparée et autorisée par son propriétaire ; l’export JSON reste utilisable pendant cette transition.

Un visiteur non connecté reçoit `HEJ_AUTH_REQUIRED` avec « Accès refusé ». Un compte connecté sans les droits nécessaires reçoit `HEJ_ACCESS_DENIED`. Une fermeture de module connue de la session reçoit `HEJ_ACCESS_MODULE_DISABLED`. Le contrôle précède la lecture du catalogue/hangar, se répète après la lecture et avant chaque écriture. Un refus invalide le bilan et sa confirmation ; aucune reprise automatique n’est effectuée. Le serveur Juliet reste l’autorité pour chaque requête, même si les droits changent après le contrôle client.

Le contrat a été coordonné avec l’agent Juliet et documenté côté Juliet dans `docs/ouverture-2026-12-13/03-extension-hangar.md`. Cela ne prouve pas sa présence en production. Les [codes d’erreur](ERRORS.md) distinguent refus, consentement navigateur, problèmes de session et écritures incertaines.

La lecture utilise les API existantes inspectées dans le checkout local de Juliet : `GET /api/v1/session`, `GET /api/v1/catalog/models` et `GET /api/v1/hangar/me?origin=all`. Les ajouts utilisent uniquement `POST /api/v1/hangar/me` avec `shipModelId`, `origin: pledge`, `details.callsign`, `x-csrf-token` et `idempotency-key`. Les retraits utilisent `DELETE /api/v1/hangar/me/{id}` avec la version approuvée, une clé d’idempotence et le jeton CSRF. Le reçu doit confirmer la suppression du même identifiant.

Les requêtes sont exécutées dans le monde isolé de l’onglet Juliet, avec sa session normale. Le jeton CSRF reste dans ce contexte et n’est pas enregistré dans le stockage de l’extension. Le compte est vérifié lors des lectures et avant chaque écriture. Le serveur conserve la responsabilité des permissions et des validations.

Le site web `https://juliet.sibylla.fr` et son API `https://api.juliet.sibylla.fr` sont deux origines distinctes. Le client utilise ce seul mapping fermé, `credentials: include` et le CORS existant de Juliet. Le navigateur envoie le cookie de session host-only de l’API ; l’extension ne le lit pas. Aucun repli vers une origine arbitraire ou vers les anciennes routes `/api/v1` du site web, désormais retirées avec HTTP 410, n’est autorisé. Les anciens tests same-origin ne prouvaient pas cette compatibilité de déploiement.

Le bilan devient invalide si l’onglet change, ou si un nouvel export arrive. Avant écriture, le compte, le catalogue et les possessions sont relus et comparés au bilan approuvé. Les écritures sont séquentielles, protégées par un verrou entre écrans de l’extension, avec arrêt à la première erreur et lecture finale. Une modification faite dans Juliet pendant la série de modifications reste possible : il n’existe pas d’API transactionnelle de synchronisation dans le contrat inspecté. En cas d’interruption, des changements antérieurs peuvent être enregistrés ; relancez une comparaison avant de reprendre. Aucun réessai automatique n’est effectué après une réponse incertaine.

Le téléchargement local conserve les noms jusqu’à 200 caractères et reste disponible si seules les limites de comparaison sont dépassées. Limites de comparaison pour Juliet — rapport de 2 Mio, 1 000 instances exportées, modèles de 160 caractères, noms de 100 caractères, catalogue et hangar de 10 000 lignes chacun, pages de 100 lignes, réponse de 5 Mio maximum et délai de 15 secondes par requête. Une pagination incomplète, répétée ou dont le total change bloque le bilan. Les filtres de l’interface Juliet ne sont pas repris.

Seule l’origine `https://juliet.sibylla.fr` est proposée, en permission optionnelle. Aucun accès global ni serveur intermédiaire. Les inventaires reçus restent en mémoire de session (`storage.session`) ; la préférence de comparaison et le journal sont dans `storage.local`. Ils ne sont pas synchronisés entre appareils. Désinstaller supprime le stockage de l’extension, mais pas les JSON téléchargés.

## Validation et limites de preuve

Voir [VALIDATION.md](VALIDATION.md). Les tests utilisent uniquement des comptes et inventaires synthétiques. Le contrat local inspecté ne prouve pas la version déployée sur Juliet. La recette authentifiée sur un compte réel reste à effectuer par le propriétaire. L’automatisme livré prépare la comparaison ; chaque écriture exige une nouvelle validation humaine du rapport.
