# Audit scientifique et pédagogique — phase 4
Date : 25 décembre 2026. Périmètre : 7 laboratoires guidés, 7 ateliers d'application et 14 diagnostics autonomes. La recette de l'enseignant sur Preview reste nécessaire avant publication sur main. Le dépôt Moodle et ses questions officielles n'ont pas servi à cet enrichissement ; les scénarios, relevés et décisions sont fictifs et originaux.

## 1. Méthode et couverture
Relecture des objectifs et des chapitres « Lab » des sept supports LaTeX fournis par l'enseignant, comparaison avec les fiches conceptuelles et les activités de la phase 4, contrôle des inférences et des limites, exécution des cas de référence sur le moteur pédagogique et contrôle indépendant avec les utilitaires Linux et Bash. Les supports privés ne sont pas inclus dans le dépôt. Il s'agit d'une revue formative de cohérence, non d'une certification GNU/Linux ni d'une observation d'étudiants réels.

| Domaine | Laboratoire guidé / atelier | Deux diagnostics autonomes | Vérification scientifique centrale |
|---|---|---|---|
| P1 | Profil d'une machine, identité, fichiers et métadonnées | Démarrage en secours ; accès refusé | Distinguer noyau/init/montages et identité Unix / privilège matériel. EACCES est interprété avec le relevé de chemin ; aucun accès réel. |
| P2 | Filtrer, compter, trier et regrouper ; journal HTTP | Pic HTTP 500 ; rapport incohérent | Contrôler format et fenêtre, compter les lignes correspondantes, trier avant uniq, ne pas déduire une causalité depuis une adresse. |
| P3 | Préparation de la collecte, mémoire et charge | Alerte mémoire ; collecte cron | Comparaisons entières, frontière stricte, statuts de sortie et environnement. Deux scripts avec 6 tests chacun, dont cas limites ; entrées valides explicitement préconditionnées. |
| P4 | Relevé de processus, trace EACCES, signal simulé | Zombies ; fin de flux retardée | Un zombie est terminé, wait/waitpid récupère son état ; EOF d'un tube vide exige fermeture de toutes les références d'écriture. Les traces sont des observations fictives, pas des exécutions. |
| P5 | Métadonnées, commandes conceptuelles de droits, fstab et mount | Inode sans lien ouvert ; montage absent | Lien/nom et référence ouverte sont distincts ; droit x nécessaire sur le chemin (hors privilèges exceptionnels) ; fstab n'est pas la liste des montages actifs. |
| P6 | Mémoire disponible, vmstat, charge, comparaison d'échantillons | Pression mémoire ; attente E/S | MemAvailable est une estimation, si/so des débits de swap, charge moyenne distincte de l'utilisation CPU ; aucune causalité certaine sur un seul relevé. |
| P7 | Interface, route, écoute, service et conteneurs | Écoute loopback ; port conteneur non publié | État actif et accessibilité distincts ; écoute locale et publication de port dans le scénario bridge ; actions ciblées, jamais suppression globale du filtrage. |

### Progression didactique
- Guidé : 28 étapes de manipulation guidée, avec des commandes de référence, des indices et les XP historiques.
- Application : 28 opérations et 7 restitutions corrigées, livrables et preuve de résultat.
- Autonome : 14 cas, 42 objectifs de preuve (40 objectifs sur relevés et 2 scripts), collecte hors ordre imposé, 80 commandes de référence pour les 40 objectifs de lecture, 28 décisions argumentées par feedback, 12 tests de scripts. Les deux cas par domaine abordent des incidents distincts plutôt que de simples variations de chiffres.
- Le carnet personnel exportable permet une restitution libre ; il n'est pas noté automatiquement. La réussite correspond à la collecte des 3 preuves et aux 2 décisions correctes. L'usage des indices, l'état intermédiaire et la réussite sont conservés localement ; les XP et validations historiques sont maintenus. Les indices ouvrent ensuite une référence sur demande, sans afficher toutes les réponses au départ.
- Les contrôles acceptent plusieurs commandes prédéfinies et les chemins relatifs équivalents quand le moteur les prend en charge. Une sortie fabriquée avec echo, une séquence de commandes ou une modification du relevé ne peut valider une preuve dans le terminal autonome en lecture seule. La progression n'est pas une évaluation sécurisée.

## 2. Corrections appliquées pendant l'audit
| Constat | Correction |
|---|---|
| P3 guidé annonçait la production d'un script avec boucle, alors que seules des commandes étaient exécutées. | Titre et consigne recentrés sur la préparation de collecte ; deux scripts à tests de frontière et de statut ajoutés au diagnostic autonome. |
| P5 guidé présentait chown comme découverte du propriétaire et suggérait une vraie modification de droits. | Distinguer observation et changement conceptuel, sans prétendre modifier les permissions Unix. |
| P7 guidé annonçait les journaux sans étape journalctl. | Description alignée sur les opérations effectivement proposées. |
| P4 atelier présentait les colonnes PID/PPID comme une sortie implicite universelle de ps. | Le relevé pédagogique est identifié ; indication de ps -eo pid,ppid,stat,comm pour obtenir explicitement ces champs. |
| P6 risque de confusion à propos de MemAvailable et du format de free -h. | Définition précisée ; affichage human-readable avec unités et cohérence approximative avec le relevé de référence. |
| grep annonçait le succès sans correspondance, ce qui contredisait le code retour utile aux scripts. | Statut 1 lorsqu'aucune ligne ne correspond, même avec -c ; statut 2 pour fichier absent ou expression invalide. Les lignes vides/fin de fichier sont traitées sans créer de ligne fantôme. |
| cat reconstruisait la fin de fichier ; ls et stat pouvaient présenter un mode de répertoire sans x, une taille en unités de chaîne ou un inode identique partout. | cat conserve les données du fichier ; le journal insère une séparation si nécessaire. ls/stat : tailles UTF-8, mode fictif de répertoire cohérent et identifiants déterministes explicitement simulés. Cela n'émule pas les liens physiques. |
| Une copie pouvait être vérifiée par simple égalité de deux fichiers modifiés dans l'atelier. | Pour les sources initiales et fixtures de référence, la copie doit reproduire aussi le contenu d'origine. Le dossier de collecte créé pendant P3 reste un livrable d'exercice, non une attestation sécurisée. |
| Le lien entre preuve et décision était encore principalement séquentiel. | Enquêtes libres, collecte des preuves dans un ordre quelconque, décision déverrouillée après les preuves, réponse réessayable, explication, bilan et carnet indépendant. |

## 3. Validation de référence
- Test indépendant `node tests/lab-scientific.test.mjs` : 80 commandes écrites pour le cours vérifiées par GNU/Linux sur des fichiers temporaires synthétiques, et 12 essais Bash (sorties et statuts). Les scripts étudiants ne sont jamais exécutés par ce test.
- `node tests/smoke-static.mjs` : régression des 7 laboratoires guidés, 7 ateliers, 14 diagnostics, contrôles des deux variantes de chaque preuve, ordre inverse, erreurs, faux résultats, isolation, indices, restauration et résultats de scripts, 42 concepts, 79 fiches pratiques, 490 questions, 44 simulateurs et sept missions de simulation.
- `node tests/smoke-browser.mjs` : navigation, filtres, commandes, erreurs de script, réponses erronées, persistance, alignements des cartes, progressions et XP indépendants sur ordinateur et mobile ; résultats des workflows disponibles dans Actions.
- Les deux scripts de référence sont du Bash réel valide, mais l'éditeur de diagnostic est un interpréteur borné d'un fragment if/else avec test ou [, opérandes numériques dont le premier argument, echo et exit. Les tests ne couvrent que les entrées valides indiquées ; une version de production doit gérer les arguments absents/invalides, chemins, environnement, fonctions, boucles, trap et erreurs E/S. Les simulateurs P3 et l'atelier Bash existant restent accessibles pour ces notions.
- Les relevés du terminal général ne sont pas une machine d'état Linux exhaustive : permissions, processus, inodes, montages, réseau et conteneurs restent des modèles ou sorties fictifs ; regex JavaScript et options de traitement de texte ne sont pas une implémentation complète de GNU grep, awk, cut, etc. Les échantillons vmstat des incidents sont des relevés d'intervalle (le premier rapport de la commande réelle peut moyenner l'activité depuis le démarrage). Pour des opérations réelles, utiliser une VM ou un conteneur de formation.
- Aucune limite du modèle n'est une question Moodle ni une évaluation notée. Une validation visuelle/pédagogique par l'enseignant et une mise en situation étudiante restent des compléments essentiels de la recette.

## 4. Références techniques consultées
- [Bash Reference Manual : expressions conditionnelles](https://www.gnu.org/software/bash/manual/bash.pdf) — opérateurs numériques et valeurs de comparaison.
- [GNU grep : statut de sortie](https://manpages.debian.org/bookworm/grep/grep.1.en.html) — sélection 0, aucune sélection 1, erreur 2.
- [Linux kernel documentation : /proc](https://www.kernel.org/doc/html/latest/filesystems/proc.html) — MemAvailable, cache et statistiques mémoire.
- [vmstat(8)](https://man7.org/linux/man-pages/man8/vmstat.8.html) — distinction des champs r, b, si, so et wa.
- [pipe(7)](https://man7.org/linux/man-pages/man7/pipe.7.html) — EOF et fermeture de toutes les extrémités d'écriture.
- [wait(2)](https://man7.org/linux/man-pages/man2/wait.2.html) — état zombie et récupération de statut.
- [path_resolution(7)](https://man7.org/linux/man-pages/man7/path_resolution.7.html) — recherche de chemin et droits.
- [Docker Engine : port publishing](https://docs.docker.com/engine/network/port-publishing/) — distinction port exposé et port publié.

## 5. Recette et publication
Le lot doit être livré sur développement et Preview, avec code applicatif identique hors workflows. La branche main officielle et version-stable ne doivent pas être modifiées avant une nouvelle validation explicite. L'étape 4.4 reste la recette et l'autorisation de publication.

### Harmonisation du parcours pratique (recette visuelle)
- Les trois niveaux (laboratoire guidé, atelier d’application, diagnostic autonome) sont visibles dans chaque domaine, avec compteurs globaux issus de la progression locale et compteur de diagnostics par domaine. Aucun prérequis obligatoire, aucun changement de barème ni de données.
- Le filtre par domaine est commun au catalogue pratique et à celui des diagnostics, avec une URL partageable et une restauration après rechargement. Les descriptions détaillées restent dans les activités.
- La disposition utilise les composants et tokens ECE existants, des pistes CSS partagées pour aligner les sections, états et boutons, et une grille responsive. Tests de navigation, alignement, compteurs, rechargement et non-régression sur ordinateur et mobile.

### Recette d’harmonisation des vues par domaine
- Le catalogue général est le seul espace doté d’un filtre par domaine. Un domaine sélectionné s’étend sur toute la largeur, avec les trois activités côte à côte sur ordinateur et empilées sur petit écran.
- Les sept pages thématiques des diagnostics présentent un objectif propre, deux scénarios, leur progression et les raccourcis vers le laboratoire guidé et l’atelier du même domaine. L’ancien lien global des diagnostics rejoint le catalogue général.
- Les en-têtes, libellés de progression, navigations et contrôles d’indices partagent les mêmes composants ; le compteur des indices autonomes reste enregistré sans double comptage. Les 28 activités pédagogiques et leur validation ne changent pas.
- La recette navigateur couvre la largeur du domaine filtré, l’alignement des activités, les sept pages sans filtre redondant, la navigation et la persistance des indices.
