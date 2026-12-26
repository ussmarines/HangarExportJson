# Familles et codes d’erreur

Référence du candidat local 0.5.0. Les codes sont stables et indépendants du texte traduit. Un refus de synchronisation ne bloque pas le téléchargement JSON.

## Familles métier

| Famille | Domaine |
| --- | --- |
| AUTH | Connexion, identité, session et protection CSRF |
| ACCESS | Autorisation Juliet, modules et vérification RSI |
| PERMISSION | Consentement du navigateur pour le site ou les données |
| CONNECTION | Onglets RSI et Juliet |
| NETWORK | Disponibilité réseau et serveur, délai et limitation |
| CONTRACT | Réponses API, pagination, propriétaire et reçu d’ajout |
| EXPORT | Fichier JSON, collecte, transfert et remplacement du rapport |
| SYNC | Bilan périmé, concurrence et vérification des ajouts |
| STORAGE | Préférences et stockage de session de l’extension |
| INTERNAL | Erreur inattendue nécessitant investigation |
| RSI_NETWORK / RSI_STRUCTURE / RSI_LIMIT / RSI_COLLECTION | Collecte RSI, codes historiques du format 2 |

## Codes de l’extension

| Code | Famille | Message et action |
| --- | --- | --- |
| HEJ_AUTH_REQUIRED | AUTH | Accès refusé : connectez-vous à Juliet avec un compte autorisé, puis relancez la comparaison. |
| HEJ_AUTH_SESSION_INVALID | AUTH | La session Juliet est invalide. Reconnectez-vous puis relancez la comparaison. |
| HEJ_AUTH_ACCOUNT_CHANGED | AUTH | Le compte Juliet a changé. Vérifiez le compte puis relancez la comparaison. |
| HEJ_AUTH_CSRF | AUTH | La protection de session Juliet a refusé la requête. Rechargez Juliet puis relancez la comparaison. |
| HEJ_ACCESS_DENIED | ACCESS | Accès refusé : votre compte Juliet ne dispose pas des accès nécessaires au catalogue et à votre hangar. Contactez un administrateur Juliet. L’export JSON reste disponible. |
| HEJ_ACCESS_MODULE_DISABLED | ACCESS | Accès refusé : le catalogue ou le hangar Juliet est désactivé. Contactez un administrateur Juliet. L’export JSON reste disponible. |
| HEJ_ACCESS_RSI_REQUIRED | ACCESS | Accès refusé : faites vérifier votre compte RSI dans Juliet avant de synchroniser. L’export JSON reste disponible. |
| HEJ_PERMISSION_SITE_DENIED | PERMISSION | Accès au site Juliet refusé dans le navigateur. Autorisez ce site pour synchroniser. L’export JSON reste disponible. |
| HEJ_PERMISSION_DATA_DENIED | PERMISSION | Transmission à Juliet refusée. Aucun ajout effectué. |
| HEJ_CONNECTION_TAB_CHANGED | CONNECTION | L’onglet Juliet a changé. Détectez à nouveau votre onglet puis relancez la comparaison. |
| HEJ_CONNECTION_TAB_UNAVAILABLE | CONNECTION | Onglet Juliet inaccessible. Ouvrez Juliet, connectez-vous puis relancez la détection. |
| HEJ_NETWORK_TIMEOUT | NETWORK | Juliet ne répond pas dans le délai prévu. Relancez la comparaison avant de reprendre. |
| HEJ_NETWORK_UNAVAILABLE | NETWORK | Connexion à Juliet interrompue. Vérifiez votre connexion puis relancez la comparaison. |
| HEJ_NETWORK_RATE_LIMITED | NETWORK | Juliet limite les requêtes. Patientez puis relancez la comparaison. |
| HEJ_NETWORK_SERVER | NETWORK | Juliet rencontre une erreur serveur. Réessayez la comparaison plus tard. |
| HEJ_CONTRACT_HTTP | CONTRACT | Juliet a refusé la requête. Relancez la comparaison ; si le refus persiste, communiquez ce code au support. |
| HEJ_CONTRACT_API_UNAVAILABLE | CONTRACT | L’API de synchronisation Juliet n’est plus disponible à cette adresse. Contactez un administrateur Juliet avec ce code. L’export JSON reste disponible. |
| HEJ_CONTRACT_RESPONSE | CONTRACT | Réponse Juliet invalide. Rechargez la comparaison ; si le problème persiste, communiquez ce code au support. |
| HEJ_CONTRACT_RESPONSE_LIMIT | CONTRACT | Réponse Juliet trop volumineuse. Contactez le support avec ce code. |
| HEJ_CONTRACT_PAGINATION | CONTRACT | Pagination Juliet incomplète ou modifiée. Rechargez la comparaison. |
| HEJ_CONTRACT_OWNER | CONTRACT | Propriétaire du hangar inattendu. Synchronisation bloquée ; reconnectez-vous à Juliet. |
| HEJ_CONTRACT_RECEIPT | CONTRACT | Réponse d’ajout Juliet invalide. Vérifiez le hangar et rechargez la comparaison avant de reprendre. |
| HEJ_LIMIT_BYTES | EXPORT | Rapport de plus de 2 Mio. |
| HEJ_LIMIT_ROWS | EXPORT | Plus de 1 000 exemplaires. |
| HEJ_LIMIT_MODEL | EXPORT | Modèle de plus de 160 caractères. |
| HEJ_LIMIT_NAME | EXPORT | Nom personnalisé de plus de 100 caractères. |
| HEJ_EXPORT_INVALID | EXPORT | Export HangarExportJson format 2 invalide ou trop volumineux. Exportez à nouveau votre hangar. |
| HEJ_EXPORT_REPLACED | EXPORT | Un nouvel export est disponible. Rechargez la page et validez la nouvelle comparaison. |
| HEJ_EXPORT_CANCELLED | EXPORT | Collecte annulée. Aucun fichier téléchargé. |
| HEJ_EXPORT_TIME_LIMIT | EXPORT | Durée maximale de collecte atteinte. Aucun fichier téléchargé. |
| HEJ_EXPORT_FAILED | EXPORT | Échec de la collecte. Aucun fichier téléchargé. Réessayez depuis votre hangar RSI connecté. |
| HEJ_SYNC_STALE | SYNC | Le compte, le catalogue ou le hangar a changé. Rechargez et validez la nouvelle comparaison. |
| HEJ_SYNC_BUSY | SYNC | Une synchronisation est déjà en cours dans un autre onglet. Attendez sa fin. |
| HEJ_SYNC_READBACK | SYNC | Les ajouts ne sont pas tous retrouvés dans le hangar relu. Rechargez la comparaison avant de reprendre. |
| HEJ_STORAGE_UNAVAILABLE | STORAGE | Stockage de l’extension indisponible. Rechargez l’extension puis réessayez. |
| HEJ_INTERNAL_UNEXPECTED | INTERNAL | Erreur inattendue de l’extension. Rechargez-la ; si le problème persiste, communiquez ce code au support. |

## Codes de collecte conservés dans le JSON

Ces codes préexistants restent inchangés dans errors[].code, avec errors[].page. Leur famille et leur explication sont ajoutées uniquement à l’affichage. Les warnings et unresolved sont des réserves d’inventaire, pas des preuves d’exhaustivité. Les codes inconnus d’un futur producteur restent visibles dans les diagnostics.

| Code | Famille | Message et action |
| --- | --- | --- |
| SANITIZER_UNAVAILABLE | RSI_COLLECTION | Le nettoyage sécurisé des pages RSI est indisponible. Rechargez l’extension puis refaites un export. |
| RATE_LIMITED | RSI_NETWORK | RSI limite les requêtes. Patientez avant de refaire un export. |
| HTTP_ERROR | RSI_NETWORK | RSI a refusé la lecture d’une page. Vérifiez votre connexion à RSI puis refaites un export. |
| REQUEST_TIMEOUT | RSI_NETWORK | Une page RSI ne répond pas. Refaites un export lorsque RSI est disponible. |
| UNEXPECTED_RESPONSE | RSI_STRUCTURE | RSI a renvoyé un contenu inattendu. Vérifiez votre connexion à RSI. |
| UNRECOGNIZED_PAGE | RSI_STRUCTURE | La page RSI n’est pas reconnue. Signalez ce code au support. |
| EMPTY_OR_UNRECOGNIZED_HANGAR | RSI_STRUCTURE | Aucun véhicule n’a pu être confirmé. Vérifiez le hangar RSI ; cet export ne prouve pas qu’il est vide. |
| UNKNOWN_PAGINATION | RSI_STRUCTURE | La pagination RSI n’est pas reconnue. Refaites un export ; si le problème persiste, signalez ce code. |
| PAGE_MISMATCH | RSI_STRUCTURE | La page reçue ne correspond pas à la page demandée. Refaites un export. |
| REPEATED_OR_IDENTICAL_PAGE | RSI_STRUCTURE | RSI a répété une page. La collecte est arrêtée pour éviter de compter deux fois les véhicules. |
| COLLECTION_LIMIT | RSI_LIMIT | La limite de durée ou de pages est atteinte. Vérifiez les données partielles avant de les utiliser. |
| ENTRY_LIMIT | RSI_LIMIT | Le nombre maximal d’entrées RSI est atteint. Vérifiez les données partielles. |
| ITEM_LIMIT | RSI_LIMIT | Le nombre maximal d’éléments RSI est atteint. Vérifiez les données partielles. |
| RESPONSE_LIMIT | RSI_LIMIT | La taille maximale de lecture RSI est atteinte. Vérifiez les données partielles. |
| COLLECTION_FAILED | RSI_COLLECTION | La collecte RSI a échoué. Refaites un export puis signalez ce code si le problème persiste. |

## Codes du serveur Juliet

Le code HEJ reste celui de l’extension. Le code serveur est conservé séparément lorsqu’il respecte la forme A–Z, chiffres et underscores, sur 80 caractères maximum. Les réponses et exceptions brutes ne sont jamais affichées.

| Réponse Juliet | Code extension |
| --- | --- |
| HTTP 401, notamment AUTH_REQUIRED / SESSION_EXPIRED | HEJ_AUTH_REQUIRED |
| HTTP 403, notamment MEMBERSHIP_REQUIRED / ACCOUNT_DISABLED / FORBIDDEN | HEJ_ACCESS_DENIED |
| HTTP 403 RSI_VERIFICATION_REQUIRED | HEJ_ACCESS_RSI_REQUIRED |
| HTTP 403 CSRF_INVALID | HEJ_AUTH_CSRF |
| HTTP 429 | HEJ_NETWORK_RATE_LIMITED |
| HTTP 410, y compris page HTML de retrait | HEJ_CONTRACT_API_UNAVAILABLE |
| HTTP 5xx | HEJ_NETWORK_SERVER |
| Autres refus HTTP, modèle invalide, validation ou conflit idempotent | HEJ_CONTRACT_HTTP |

Une fermeture de module peut retourner FORBIDDEN côté serveur ; HEJ_ACCESS_MODULE_DISABLED est émis lorsque la session montre directement un module désactivé. Aucun code serveur MODULE_DISABLED n’est supposé.

## Journal local

Ouvrez **Journal** puis **Exporter en JSON**. Les 500 derniers événements incluent l’heure UTC, la version, le niveau, la famille, l’opération métier, le code et la raison. Selon le cas, ils précisent aussi la page RSI, les compteurs, le statut HTTP, le code Juliet et le caractère incertain d’une écriture.

| Code | Que faire |
| --- | --- |
| HEJ_RSI_TAB | Gardez un seul onglet My Hangar connecté et actualisez-le. |
| HEJ_DELETE_RECEIPT | Juliet n’a pas confirmé le bon retrait. Comparez avant toute reprise. |
| HEJ_DELETE_READBACK | Un exemplaire retiré figure encore dans le hangar relu. Comparez de nouveau. |

## Dépannage et remontée

Communiquez le code HEJ, le code Juliet affiché, la version de l’extension et du navigateur, l’action effectuée et une reproduction synthétique. Pour la collecte, ajoutez le code et le numéro de page. Ne transmettez ni export personnel, cookie, jeton, en-tête, capture privée ou HTML RSI.

Après toute erreur de synchronisation, une nouvelle comparaison et une nouvelle confirmation sont nécessaires. Le compteur indique uniquement les reçus d’ajout et de retrait validés. Si le message signale une requête interrompue, une modification peut avoir été enregistrée sans reçu : relisez le hangar avant de reprendre. L’extension ne rejoue jamais automatiquement cette opération avec une nouvelle clé.
