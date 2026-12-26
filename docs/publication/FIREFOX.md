# Soumission Firefox — 0.5.0

Statut : le propriétaire a communiqué la [fiche Mozilla](https://addons.mozilla.org/en-US/firefox/addon/hangarexportjson/). Voir le [registre des boutiques](STATUS.md) pour la portée de cette information.

## Fichiers à utiliser

Le dossier est généré dans `output/firefox-submission/0.5.0/` et regroupé dans `output/firefox-submission/HangarExportJson-0.5.0-firefox-submission.zip`.

**Dans le champ de téléversement du module, envoyer uniquement `HangarExportJson-0.5.0-firefox.zip`.** Le ZIP `firefox-submission` est un dossier de préparation : ne pas le téléverser comme extension. Ne pas utiliser le ZIP Chrome ou le ZIP sources à cet emplacement.

La 0.4.1 corrige l’affectation dynamique à `innerHTML` signalée sur la 0.4.0. Elle exige **Firefox 148 minimum** pour utiliser `Document.parseHTML()`, le parseur sécurisé natif. Le ZIP est non signé ; Mozilla assurera sa signature pendant sa procédure. Les anciennes archives 0.4.0 restent conservées séparément.

## Formulaire Mozilla

Depuis [le centre des développeurs Mozilla](https://addons.mozilla.org/developers/), ouvrir la fiche existante de HangarExportJson si elle existe. Conserver l’identifiant `hangarexportjson@ussmarines`. Pour une première publication publique, choisir la distribution **sur addons.mozilla.org**. Pour une nouvelle version, utiliser le parcours de mise à jour de la fiche existante.

| Champ | Valeur ou fichier du dossier |
| --- | --- |
| Module à téléverser | `HangarExportJson-0.5.0-firefox.zip` |
| Nom | HangarExportJson |
| Version / compatibilité | 0.5.0 / Firefox bureau 148+ ; ne pas déclarer Android testé |
| Langue principale proposée | Français ; textes anglais fournis en complément |
| Résumé | `textes/resume-fr.txt` |
| Description | `textes/description-fr.txt` |
| Notes de version détaillées | `textes/notes-version-fr.txt` |
| Notes privées aux évaluateurs | `textes/reviewer-notes-fr.txt`, sans identifiants ni procédure d’essai Juliet |
| Icône | `images/icon-128.png` |
| Captures | Les trois PNG 1280×800 dans `images/` ; données fictives |
| Site | https://github.com/ussmarines/HangarExportJson |
| Assistance | https://github.com/ussmarines/HangarExportJson/issues |
| Confidentialité | https://github.com/ussmarines/HangarExportJson/blob/main/PRIVACY.md ; copie dans le dossier |
| Licence | MIT ; le paquet Firefox ne contient pas la bibliothèque tierce du paquet Chrome |
| Fonction payante | Non : gratuit, sans achat ni don requis |
| Sources pour la revue | `HangarExportJson-0.5.0-source.zip`, dans le champ sources séparé si demandé |

Choisir dans les catégories réellement proposées celle correspondant aux jeux/utilitaires. Aucun thème, aucun contenu réservé aux adultes. Le champ « expérimental » dépend de ton choix de publication ; `complete: false` décrit les limites de l’inventaire et n’oblige pas à lui seul à cocher ce champ. Si Mozilla demande un courriel d’assistance, renseigner celui du propriétaire : aucun courriel n’est inventé dans ce dossier.

Le JavaScript du paquet Firefox est lisible, sans minification, compilation ni bibliothèque générée. Le ZIP sources contient les scripts de reproduction, tests et preuves. Il couvre également Chrome : sa dépendance DOMPurify locale n’est pas incluse dans l’archive Firefox.

## Accès Juliet réservé

Le propriétaire ne fournit aucun compte de démonstration ni environnement d’essai Juliet pour cette soumission. Les [notes françaises](reviewer-notes-fr.md) décrivent cette restriction sans identifiants ni procédure d’essai Juliet. L’export JSON s’utilise avec une session RSI habituelle et reste indépendant de Juliet.

Les tests synthétiques du dépôt restent des preuves locales et ne constituent pas une recette du parcours autorisé sur le site déployé. Ne jamais présenter la synchronisation comme publique ou une validation de boutique comme une preuve de compatibilité du serveur.

**Prérequis Juliet encore ouvert :** le nouveau contrat de session avec `rsiVerified` booléen obligatoire est qualifié localement, mais sa livraison sur le site n’est pas attestée. Un ancien serveur sans ce champ sera refusé avec `HEJ_AUTH_SESSION_INVALID`. Il faut livrer ce contrat et vérifier le compte d’évaluation avant de présenter la synchronisation comme entièrement testable sur le site public. L’export JSON reste indépendant de Juliet.

## Vérification avant envoi

1. Vérifier le ZIP 0.5.0 et son SHA-256, puis refaire ton test d’export dans Firefox. Le validateur local doit afficher zéro erreur et zéro avertissement ; une validation AMO après téléversement reste distincte.
2. Coller les textes préparés et joindre les images souhaitées. Contrôler que les URL publiques s’ouvrent sans authentification.
3. Utiliser les notes retenues, qui précisent l’absence de compte de démonstration et d’environnement d’essai Juliet. Aucun identifiant ne doit être ajouté au dossier. Le compte public doit recevoir un refus explicite ; aucune modification ne doit partir avant validation.
4. Finaliser toi-même la soumission. Après validation/signature Mozilla, installer la version distribuée par la boutique et vérifier version, export, refus public et synchronisation autorisée. Conserver les preuves séparément des résultats locaux.

## Reproduction du dossier

```powershell
powershell -NoProfile -File scripts/package.ps1
python scripts/verify-package.py --git-ref HEAD
npm exec --yes --package=web-ext@10.9.0 -- web-ext lint --source-dir output/installable/HangarExportJson-0.5.0-firefox.zip --output json
python scripts/build-publication.py
python scripts/build-firefox-submission.py
```

Ces commandes ne soumettent, ne signent et ne publient rien. Les textes de ce guide suivent la [procédure Mozilla](https://extensionworkshop.com/documentation/publish/submitting-an-add-on/), la [politique de revue](https://extensionworkshop.com/documentation/publish/add-on-policies/) et les [consignes de soumission des sources](https://extensionworkshop.com/documentation/publish/source-code-submission/), consultées pour cette préparation.
