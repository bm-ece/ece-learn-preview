# Recette de test — ECE Learn

**Statut : ECE Learn Linux 1.0, validée le 28 décembre 2026 pour publication officielle.** Les scénarios ci-dessous restent applicables aux futures évolutions.

## Périmètre

- Portail officiel : https://bm-ece.github.io/ece-learn/.
- Cours Linux : https://bm-ece.github.io/ece-learn/linux/.
- Environnement Preview : https://bm-ece.github.io/ece-learn-preview/.
- Référence visuelle : commit `52354f55`.

## Scénarios de recette

| Fonction | Contrôle attendu |
| --- | --- |
| Portail | Présentation conforme sur ordinateur et mobile |
| Niveaux | ING1 et ING2 sans cours attribué ; Linux visible en ING3 |
| Navigation | Ouverture de Linux et retour au portail |
| Notions | 79 fiches, cinq cartes pédagogiques, quiz et missions |
| Laboratoires | 7 laboratoires et 28 étapes de manipulation guidée |
| Outils | Terminal, atelier Bash et 44 simulateurs (7 domaines, 3 modes, 44 défis, réinitialisation et liens conceptuels) et 7 missions de diagnostic |
| Progression | Sauvegarde et rechargement dans le navigateur |
| Liens directs | Notions, laboratoires, simulateurs et modes, missions et bibliothèque |
| Preview | Clé de progression distincte du site officiel |
| Qualité | CI verte, ressources accessibles, parité avec développement |

Les tests automatisés sur des formats ordinateur et mobile ne remplacent pas la recette humaine. Ne pas attribuer à un testeur des appareils, navigateurs ou résultats non explicitement constatés.

## Conditions de validation

1. CI développement réussie.
2. Synchronisation complète de Preview et contrôle de parité réussi.
3. Déploiement GitHub Pages Preview réussi.
4. Vérification fonctionnelle et visuelle par le responsable.
5. Accord explicite avant toute modification du site officiel.

**Important :** une publication technique ne constitue pas à elle seule une validation pédagogique. Cette validation a été donnée pour Linux 1.0 ; la mise à disposition effective aux étudiants relève de l’enseignant.


### Terminal — arborescence virtuelle (recette complémentaire)

- Racine `/`, dossiers repliables avec commandes natives au clavier, fichiers indentés, chemin absolu au survol et répertoire courant distingué.
- Un clic sur un dossier ne lance aucune commande et ne modifie ni le répertoire courant, ni les fichiers, ni l’historique.
- Vérifier `cd`, `mkdir -p`, `touch`, `cp`, `mv` et `rm` ; les nouvelles entrées sont révélées et les anciennes disparaissent. Les branches volontairement repliées restent fermées lors d’une commande sans modification de leur contenu. Les entrées sans parent, possibles dans le moteur simplifié, sont signalées à part plutôt que de présenter un dossier fictif supplémentaire.
- Aucun changement des commandes interprétées, du stockage de progression ou du contenu de l’Atelier Bash.


### Atelier Bash — enrichissement transversal (recette complémentaire)

- Trois rubriques : éditeur libre, huit exemples et huit exercices avec filtre parmi P1–P7 ; chaque domaine possède au moins un exemple et un exercice. P3 comporte en plus une condition et un exercice de shebang. Les brouillons restent disponibles entre les rubriques au cours de la session ; l’export .sh est conservé.
- Deux modes d’exécution : `bash script.sh` (fichier lisible, permission x non requise ; l’interpréteur est choisi explicitement) et `./script.sh` **depuis Bash** (permission x nécessaire, interpréteur issu du shebang ou repli du Bash appelant pour un fichier texte sans shebang utilisable). Les chemins reconnus sont /bin/bash, /usr/bin/bash et /usr/bin/env bash sans options avancées.
- Vérification native des cas commentés, absents, shebang valides ou interpréteur manquant, avec et sans permission x. Les statuts 126 et 127 sont distingués dans le modèle. Pour l’exécution directe d’un fichier exécutable avec un interpréteur absent, les tests natifs acceptent exclusivement 126 ou 127 (observés respectivement sur Ubuntu 26.04 et 24.04), vérifient le diagnostic et l’absence d’exécution du corps du script ; le modèle conserve le statut 127. Les autres cas restent comparés strictement. Un interpréteur hors périmètre est signalé sans inventer de code de retour.
- Sous-ensemble annoncé : variables simples, guillemets et code de retour, echo, for, if / test numérique, pipelines simples et commandes virtuelles sélectionnées. Pas de fonctions, redirections, substitutions, arguments positionnels, options avancées ou Bash complet ; les données d’observation restent fictives. Les opérations du script s’exercent sur une copie neuve du système de fichiers de référence, non sur celui du Terminal.
- Les exercices donnent un indice, une correction et un retour formatif sur le résultat observé. Les preuves attendues ne constituent ni certification ni note. Aucun changement dans le calcul de progression et les banques de questions.


### Simulateurs — catalogue et pages dédiées

- Le menu Simulateurs affiche uniquement le catalogue (44 cartes avec « Découvrir → »). Changer le filtre parmi les sept domaines ou Tous les domaines ne déclenche pas d'ouverture.
- Le bandeau de présentation et de filtrage est séparé du catalogue. Les cartes reprennent le style de la Bibliothèque, jusqu’à cinq colonnes sur grand écran, avec un bouton visuel « Découvrir → » en pied de carte. L’intégralité de chaque carte reste cliquable. Vérifier également l’affichage adaptatif sur mobile.
- Un clic sur une carte ouvre immédiatement une page dédiée, dans la zone principale de l'application : le menu latéral reste accessible, sans dialogue ni défilement superposé. L'en-tête (domaine, statut, titre, description, objectif, retour) suit la présentation des fiches et laboratoires. Les trois modes (Découverte, Expérimentation, Défi) sont conservés.
- Le bouton « ← Simulateurs Linux » ou le menu Simulateurs rétablit le filtre, la position du catalogue et le focus sur la carte d'origine lorsque l'étudiant est arrivé depuis le catalogue. Le navigateur Précédent/Suivant conserve les routes. Un lien direct contenant `simulateur` (et éventuellement `mode`, `domaine`) ouvre la page au chargement ; les liens des fiches, des missions et de la progression restent fonctionnels.
- Vérifier les 44 modèles, leurs défis, les compteurs d'exploration/validation, la persistance après rechargement, le focus clavier et l'absence de débordement horizontal. Aucun changement de contenu ni de calcul de progression.
- Les badges « Non exploré », « Exploré » et « Validé » restent alignés en haut à droite de chaque carte, en face de P1–P7, et distinguent le statut de l’action « Découvrir → », conservée en bas. Le statut apparaît également en haut de la page dédiée et s’actualise lors d’une manipulation ou d’un défi réussi.
- Dans la page dédiée, domaine et statut sont alignés à gauche et à droite de la même ligne, avant le titre et l’objectif. La commande « Réinitialiser » se trouve sous les trois modes, alignée à droite, et reste absente en Découverte. Vérifier l’alignement et le repli du libellé de domaine sur mobile, sans recouvrement.
- Le menu latéral distingue la rubrique Simulateurs et le domaine : aucun domaine sélectionné pour Tous les domaines, le domaine filtré dans le catalogue, et le domaine du simulateur dans sa page dédiée. La mise en évidence ne modifie pas le filtre mémorisé. Vérifier aussi les attributs aria-current et le retour depuis un simulateur ouvert sans filtre.
