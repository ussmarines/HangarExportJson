# Recette locale de HangarExportJson 0.5.1

Les versions publiées et leurs preuves restent dans deliverables et docs/evidence. Cette recette concerne les sources de travail et les archives locales non signées. Ne pas utiliser un compte réel pour les scénarios destructifs.

## Préparation

Installer les dépendances verrouillées avec `npm ci`, Chromium avec `npx playwright install chromium` et, pour les essais natifs Windows, les dépendances de tests/requirements-native.txt dans un environnement isolé. Installer Chrome et Firefox. Depuis la racine du dépôt sous PowerShell, exécuter les contrôles suivants.

```powershell
npm test
./scripts/package.ps1
python scripts/verify-package.py
npm run test:popup
npm run test:browser
npm run test:sync-browser
python tests/native_sync.py --browser all
python tests/native_sync.py --browser all --scenario readback
```

Le test du popup ouvre la véritable action Chromium et contrôle les dimensions et le nombre d’onglets. Il simule aussi une collecte sur deux pages et vérifie la progression après fermeture, la reprise de l’affichage, l’annulation et la fermeture du hangar. Les tests de parcours chargent le document du popup dans le profil éphémère pour piloter les scénarios de manière reproductible. Les API sont simulées. La recette PHP/MySQL de tests/native_backend.py demande un environnement Juliet dédié en état RUNNING et une autorisation du coordinateur. Ne pas la lancer sur une instance publique.

## Suivi de l’analyse en arrière-plan

Épingler l’extension à la barre d’outils et lancer une analyse sur un hangar de plusieurs pages. Changer d’onglet sans fermer My Hangar. Tant que RSI ne fournit pas de dernière page fiable, le badge indique la page en cours, par exemple `P1`. Ensuite, le pourcentage correspond aux pages entièrement lues. Rouvrir la fenêtre et vérifier que le compteur d’entrées et la barre reprennent au même point, sans deuxième analyse. Le bouton Annuler reste disponible.

Fermer la fenêtre et laisser l’analyse se terminer. Vérifier que le badge affiche `OK` en cas de succès ou `!` en cas d’interruption, puis disparaît à la réouverture. Une annulation volontaire efface le badge. Le rapport restauré conserve les restrictions sur les retraits.

## Contrôles fonctionnels

1. Charger le dossier décompressé de output/installable dans un profil de test. Vérifier la version et recharger l’onglet My Hangar. Cliquer sur l’icône. Seul le popup natif doit apparaître.
2. Essayer sans onglet puis avec deux hangars ouverts. Vérifier le refus. Avec un seul hangar connecté, vérifier la progression, l’annulation et l’export JSON indépendant de Juliet. Un nom de 101 caractères doit rester intact dans l’export et bloquer la comparaison.
3. Relancer puis interrompre la collecte. Une réouverture doit distinguer la tentative du dernier succès. Reprendre volontairement ce rapport et vérifier que les retraits restent indisponibles.
4. Refuser puis accorder l’accès au site Juliet. Vérifier les messages de session expirée, de droits insuffisants et de module désactivé. Choisir le bon onglet et contrôler le compte. Lier les deux identités demande une vérification humaine.
5. Avec les données synthétiques, vérifier les quantités, noms, achats en jeu et modèles ambigus. Aucun retrait ne doit être coché par défaut. Cocher trois absences, modifier la sélection et vérifier que la confirmation est réinitialisée. Confirmer puis relire les possessions. Une nouvelle comparaison ne doit pas créer de doublon.
6. Simuler conflit de version, refus partiel, reçu invalide, interruption et résultat absent à la relecture. Vérifier l’arrêt sans réessai, les compteurs confirmés et le nouvel examen avant reprise.
7. Parcourir les trois vues au clavier, vérifier les largeurs réduites et les textes longs. Filtrer le journal puis exporter tous ses événements. Contrôler l’absence de noms de comptes, inventaires, en-têtes et jetons.

Pour les captures de boutique et la préparation hors ligne, suivre [le dossier de publication](docs/publication/README.md). La vérification avec `--git-ref HEAD` exige une archive reconstruite depuis ce commit.
