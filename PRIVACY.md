# Confidentialité / Privacy — HangarExportJson

Version de travail / Development version. Mainteneur : ussmarines.

## Français

HangarExportJson lit les pages du hangar RSI à votre demande pour construire un fichier JSON local. Il traite les modèles, constructeurs, quantités, noms personnalisés et origines des véhicules, ainsi que les diagnostics de collecte. Le fichier ne contient ni prix, données de paiement, identifiants d’achat, cookies ni jetons de connexion. Un nom personnalisé peut néanmoins vous identifier : vérifiez le fichier avant de le partager.

Le téléchargement JSON fonctionne sans Juliet. L’extension n’envoie pas votre export à un service d’analyse, de publicité ou de télémétrie. Elle n’exécute pas de collecte au repos. Les lectures RSI sont des requêtes HTTPS vers RSI, avec votre session normale gérée par le navigateur.

La synchronisation facultative utilise l’onglet `https://juliet.sibylla.fr` et son API fixe `https://api.juliet.sibylla.fr`. Après votre autorisation d’accès au site, elle lit votre session, le catalogue et votre hangar personnel afin de préparer la comparaison. L’identifiant du compte, le nom d’affichage, les droits et les modules activés servent à vérifier et afficher le compte utilisé. Votre session doit être connectée et autorisée. Un accès public ou insuffisant est refusé.

Après votre validation du bilan, l’extension transmet à Juliet pour les ajouts les identifiants des modèles manquants, la catégorie de hangar `pledge` et leurs noms personnalisés éventuels. Le JSON brut, ses diagnostics et les références des parents des véhicules inclus ne font pas partie des ajouts. La comparaison automatique après un export reste facultative ; elle n’autorise aucun ajout automatique.

Les requêtes utilisent la session normale de l’onglet Juliet. L’extension ne vous demande aucun mot de passe, ne lit pas les cookies par une API et ne copie pas votre session dans son stockage. Le jeton de protection CSRF est utilisé uniquement dans le contexte isolé de l’onglet Juliet, sans être renvoyé au stockage de l’extension. Les services RSI et Juliet reçoivent aussi les données habituelles d’une requête réseau, notamment l’adresse IP et les en-têtes gérés par le navigateur. Leurs propres règles de conservation s’appliquent aux données qu’ils reçoivent.

Le dernier rapport réussi, la date et l’état de la tentative ainsi que les numéros locaux des onglets RSI sont conservés dans le stockage de session de l’extension ; ils sont effacés à la fin de la session du navigateur ou lors du rechargement/désinstallation de l’extension. Les retraits confirmés transmettent à Juliet l’identifiant et la version de chaque possession. La préférence de comparaison, la date et les compteurs d’une synchronisation interrompue et les 500 derniers événements restent en local entre sessions. Le journal JSON contient dates, version, opérations, compteurs, codes et motifs, sans inventaire ni nom de compte. Les fichiers téléchargés restent sur votre disque jusqu’à leur suppression par vos soins. Désinstaller l’extension n’efface ni ces fichiers ni les possessions déjà ajoutées dans Juliet ; gérez ces dernières depuis votre compte Juliet.

Les erreurs sont affichées localement avec des codes fixes. Aucun rapport automatique n’est transmis au mainteneur. Si vous ouvrez une demande d’assistance, partagez une reproduction synthétique et les codes d’erreur, sans export personnel, cookie, jeton ou capture privée. L’extension n’utilise ni ne transfère les données pour la publicité, la revente ou une activité étrangère à l’export et à la synchronisation demandés. Son utilisation des données respecte les exigences Limited Use de la politique des données utilisateur du Chrome Web Store.

Contact : [assistance du projet](https://github.com/ussmarines/HangarExportJson/issues). Les liens facultatifs de don dans la documentation ouvrent un service séparé ; l’extension ne contacte pas ce service.

## English

HangarExportJson reads RSI hangar pages only when you request an export. It processes vehicle models, manufacturers, quantities, custom names, provenance and collection diagnostics to produce a local JSON file. Purchase IDs, prices, payment data, cookies and login tokens are excluded. Custom names may identify you; review files before sharing them.

JSON download requires no Juliet account. There is no analytics, advertising, telemetry or idle collection. RSI reads use HTTPS and the browser’s normal RSI session.

Optional synchronization uses the `https://juliet.sibylla.fr` tab and its fixed API at `https://api.juliet.sibylla.fr`. After site permission, it reads your session, catalog and personal hangar. Account ID, display name, permissions and enabled modules verify and identify the selected account. A signed-in, authorized account is required; public or insufficient access is refused.

After explicit review approval, additions send only missing model IDs, the `pledge` hangar category and optional custom names. The raw report, diagnostics and parent references are not sent as additions. Optional automatic comparison never authorizes automatic writes.

The extension uses the selected Juliet tab’s existing session, does not ask for passwords, does not inspect cookies through an API, and does not store login credentials. The CSRF token stays in the isolated Juliet tab context. RSI and Juliet receive normal request metadata, including IP address and browser-managed headers; their own retention rules apply.

The last successful scan, attempt time and status, and local RSI tab numbers stay in extension session storage until the browser session ends or the extension is reloaded/uninstalled. Confirmed removals send possession IDs and versions to Juliet. The comparison preference, interrupted sync time and counts, and last 500 events persist locally. The JSON log includes timestamps, version, operations, counts, codes and reasons without inventory or account names. Downloaded files remain until you delete them. Uninstalling does not delete downloaded files or possessions already added to Juliet; manage the latter through Juliet.

Error codes are displayed locally; no automatic report is sent. Support requests should contain synthetic reproductions and error codes, never personal exports, cookies, tokens or private captures. Data is not used or transferred for advertising, resale or purposes unrelated to the requested export and synchronization. Its use complies with the Chrome Web Store User Data Policy, including Limited Use requirements.

Contact: [project support](https://github.com/ussmarines/HangarExportJson/issues). Optional donation links in documentation open a separate service; the extension does not contact that service.
