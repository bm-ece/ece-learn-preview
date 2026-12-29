# Enrichissement pédagogique

**Version 1.0 : les cinq phases et le lot final de consolidation sont validés le 28 décembre 2026.** Les sections ci-dessous constituent l’historique des étapes et des recettes, et non une liste de travaux restant à réaliser. Voir le [rapport d’audit final](AUDIT-FINAL.md).

## Historique — lot 1
- 42 concepts originaux (6 par chapitre), rattachés aux sections pré-Lab des supports LaTeX et aux fiches pratiques historiques. Identifiants C-Pn-nn distincts des liens 1–79.
- 140 questions formatives indépendantes, 20 par chapitre : 11 QCU, 5 QCM, 2 V/F, 2 RC ; 6 Comprendre, 8 Appliquer, 6 Analyser. Objectif ultérieur : 490 après recette pédagogique.
- Les banques Moodle privées ne sont ni copiées, ni importées dans ce site public. Les réponses formatives locales sont inspectables dans le code : ce module n'est pas une évaluation officielle sécurisée.
- Les examens blancs du lot 1 mélangent l'ordre des questions et des réponses (pas encore plusieurs tirages distincts dans une même partie). Chronomètre facultatif. Une actualisation de la page interrompt la session en cours ; les bilans terminés sont sauvegardés.
- Les concepts étudiés sont déclaratifs ; la réussite aux exercices est suivie séparément des XP historiques. La progression et les résultats restent dans le navigateur, sans authentification ni synchronisation.
- Les nouveaux simulateurs et les laboratoires enrichis feront l'objet d'une étape ultérieure.

## Phase 1 — finalisation de la bibliothèque (recette enseignant en Preview)
- 121 fiches, réparties en 79 fiches pratiques et 42 fiches conceptuelles. Tous les identifiants, les URLs, les exercices et l'ancien calcul XP sont conservés.
- Chaque fiche pratique indique un objectif d'apprentissage et une référence exacte (section et sous-section) de son support. Chaque concept contient un objectif, deux points clés, une observation guidée et une ou plusieurs références aux sections du cours.
- Les associations entre les deux bibliothèques sont réciproques. Les liens transversaux historiques restent disponibles, y compris les exemples relatifs au démarrage qui se travaillent dans les domaines processus et services.
- L'accueil, la progression par domaine et les compteurs distinguent fiches pratiques validées et concepts déclarés étudiés. Une étape terminée suppose maintenant aussi d'avoir étudié ses six concepts. Cela ne change ni les validations historiques ni les XP.
- L'audit local des intitulés des sept supports LaTeX (avant les sections Lab) est reproductible avec `python tests/verify-course-alignment.py /chemin/vers/les/archives`. Aucun support privé n'est ajouté au dépôt. L'audit vérifie les références, pas l'exhaustivité de tous les sujets du cours ni la validation pédagogique par l'enseignant.
- Le lot initial de 140 questions reste inchangé. L’extension de 350 questions est traitée en phase 2 ; les simulateurs et les laboratoires enrichis relèvent des phases suivantes.

### Bibliothèque unifiée
La navigation latérale propose une seule entrée **Bibliothèque**, avec deux onglets : **Fiches conceptuelles (42)** pour comprendre et **Fiches pratiques (79)** pour appliquer. L'entrée générale ouvre les concepts ; depuis une fiche détaillée, elle revient à son type et son domaine. Les liens directs historiques `?view=catalog`, `?view=concepts`, `?view=learn&notion=...` et `?view=concept&concept=...` sont conservés. Le filtre de domaine reste commun aux onglets ; la recherche est propre à chaque type et se réinitialise au changement d'onglet. L'entraînement est une rubrique distincte. Aucun contenu, identifiant ni état de progression n'est modifié.

### Tableau de bord harmonisé
L'accueil présente quatre cartes dans l'ordre Fiches conceptuelles étudiées (sur 42), Fiches pratiques validées (sur 79), Laboratoires réussis (sur 7) et Questions disponibles (140 dans le lot 1). Les trois indicateurs de progression ont des barres ; l'entraînement affiche le nombre de sessions terminées enregistrées, sans assimiler le stock de questions à des validations. Chaque carte ouvre son activité. Quatre colonnes sur grand écran, deux sur écran intermédiaire et une sur petit écran. L'en-tête suit l'ordre concepts, fiches pratiques, laboratoires, XP. Les deux descriptions de la Bibliothèque reprennent exactement la formulation validée par l'enseignant. Les données pédagogiques et les clés de progression ne changent pas.
La navigation ouvre désormais chaque destination en haut de son panneau de contenu, y compris depuis les cartes situées en bas de l'accueil : le défilement indépendant sur ordinateur et celui de la fenêtre sur mobile sont traités ensemble.

Les intitulés des deux collections sont harmonisés sur les onglets, les retours à la bibliothèque, le parcours et la progression. Les compteurs de l’en-tête emploient les formes courtes « fiches conceptuelles » et « fiches pratiques », tandis que les cartes du tableau de bord précisent « étudiées » et « validées ».


## Phase 2 — Évaluation formative et entraînement (recette Preview)

### Banque
- 490 questions, soit 70 par domaine : 37 QCU, 18 QCM, 8 V/F (4 vraies, 4 fausses) et 7 réponses courtes. Les identifiants des 140 questions initiales sont conservés ; les contenus ont été révisés lors de la recette pédagogique du 24 décembre.
- Les sept fichiers `courses/linux/practice/p1.js` à `p7.js` ajoutent chacun 50 questions rédigées pour le site (ID EP-Pn-21 à EP-Pn-70). Ils utilisent le même modèle de données et les six fiches conceptuelles du domaine comme références de révision.
- Le référentiel enseignant inspire les formats, les niveaux cognitifs et les quotas ; les énoncés Moodle ne sont ni copiés ni importés. Un contrôle lexical des énoncés normalisés des deux banques n'a relevé ni égalité exacte ni forte similarité (Jaccard ≥ 0,70 sur les mots significatifs, pour les énoncés d'au moins quatre mots significatifs). Cela ne remplace pas une revue sémantique ou pédagogique par l'enseignant.
- Le niveau cognitif et la difficulté sont renseignés par question ; les deux axes sont indépendants. Les classifications, les distracteurs et les corrections restent à valider pédagogiquement. Les réponses correctes du site public sont consultables dans son code.

### Sessions
- Apprentissage guidé : choix du domaine, de la fiche conceptuelle et de la taille de session. Tirage sans remise réparti entre les niveaux disponibles, puis ordonné Comprendre → Appliquer → Analyser. Rappel facultatif des points clés de la fiche conceptuelle avant la réponse.
- Entraînement ciblé : choix du domaine, de la fiche conceptuelle, du niveau cognitif, de la difficulté, du type et de la taille de session. Travail autonome sans indice ni indication de réussite avant le bilan.
- Pour ces deux modes, 5, 10, 20, 40 ou 70 questions, dans la limite du stock filtré.
- Examen blanc : tirage sans remise de 20 questions sur 70, avec 11 QCU, 5 QCM, 2 V/F (une vraie et une fausse) et 2 RC ; 6 Comprendre, 8 Appliquer, 6 Analyser. Les questions et les choix QCU/QCM sont mélangés. Le chronomètre est facultatif.
- Le moteur cherche une allocation compatible entre types et niveaux. Il exclut les identifiants du dernier examen terminé du même domaine quand une combinaison complète est possible ; sinon il utilise le stock complet. Les quotas ne garantissent pas l'équivalence psychométrique.
- Correction immédiate en mode guidé, uniquement à la fin en mode ciblé et en examen blanc. Réponse attendue, marquage des choix, explication, source de cours et raccourci de révision. Bilan par niveau cognitif et score sur 20 ; possibilité de demander un nouveau tirage.
- Le barème historique est conservé : 1 point par question, crédit partiel et pénalité de 0,5 pour les QCM avec plancher zéro, réponses courtes sensibles à la casse. Les scores et les identifiants du tirage terminé sont mémorisés localement (100 sessions maximum), sans nouvelle clé ni changement des anciens résultats. Une actualisation interrompt toujours la session en cours : il ne s'agit pas d'une évaluation Moodle/SEB sécurisée.
- La charte ECE 2026 et l'architecture CSS à trois imports sont conservées. Les 121 fiches, les exercices, les XP et les laboratoires déjà validés ne sont pas modifiés.

### Contrôles
- Tests automatiques de validation de la structure des 490 questions, des références aux 42 fiches, des quotas, de l'équilibre vrai/faux et du barème.
- 120 tirages successifs déterministes par domaine (840 au total), contrôle des quotas, de la diversité, de la couverture des 70 questions et de l'absence de répétition immédiate dans cet échantillon.
- Tests navigateur de la progression guidée, du rappel facultatif, des filtres ciblés, de la correction différée, du nouveau tirage, du chronomètre et de l'historique.

### Recette pédagogique — 24 décembre 2026

- Relecture des 490 questions, confrontées aux chapitres LaTeX ; 381 fiches de question ont été modifiées (dont 120 énoncés, 310 ensembles de propositions et 48 explications). Les identifiants, les types, les quotas et le barème restent stables. La réussite historique d'une session n'est pas recalculée.
- Rédaction en français naturel et distracteurs fondés sur des confusions techniques plausibles ; correction des ambiguïtés et des références à l'ordre des réponses. Les exercices sur les outils et les scénarios sont écrits à partir des cours, indépendamment des évaluations notées.
- Couverture renforcée : GNU, FHS, démarrage et manuel ; xargs, awk et sed ; conditions, boucles, cron, débogage et shebang ; signaux et terminaison des processus ; umask, propriétaires/groupes et fstab ; mmap et sysctl ; SSH, Docker, traceroute et recherche DNS. 35 questions comportent une référence de cours spécifique, vérifiée dans les sources LaTeX ; la fiche conceptuelle reste accessible.
- Classification affinée : 158 Comprendre, 211 Appliquer, 121 Analyser ; les niveaux et les difficultés sont des indications pédagogiques et non des mesures psychométriques issues d'étudiants.
- Contrôle d'indépendance effectué après rédaction : comparaison des 490 énoncés formatifs aux 490 énoncés des évaluations officielles (240 100 paires, normalisation, similarité de mots significatifs, sous-chaînes et n-grammes). Aucun doublon exact ni alerte forte après revue. Aucun texte, corrigé, fichier ou identifiant Moodle n'est ajouté au site. Les recouvrements de notions et de vocabulaire Linux restent naturels ; le contrôle lexical n'est pas une preuve d'absence de toute proximité sémantique.
- 840 tirages vérifiés après révision ; les quotas historiques et la séparation des évaluations notées ne changent pas. La reprise d'une session interrompue par actualisation reste hors de ce lot.


## Phase 3 — Simulateurs interactifs (recette Preview)

Dix expériences locales, couvrant les sept domaines et reliées dans les deux sens aux fiches conceptuelles. Les quatre entrées historiques (`process`, `permissions`, `memory`, `network`) sont conservées ; `process` reste l’ordonnanceur. Les états des expériences ne modifient ni les fichiers virtuels du terminal, ni les XP, ni la progression, ni les questions formatives. Réinitialisation indépendante et état éphémère au rechargement.

| Domaine | Simulateur / ID | Expérience |
| --- | --- | --- |
| P1 | Architecture Linux / architecture | Démarrage firmware → chargeur → noyau → PID 1 → services ; appels read, write, getpid. |
| P2 | Tubes et redirections / pipes | grep puis wc, stdout/stderr, >, >> et ordre de 2>&1. Fichier virtuel isolé. |
| P3 | Environnement Bash / shell | export, expansion entre guillemets, statut de pipeline et pipefail. |
| P4 | Ordonnancement CPU / process | FCFS, SJF non préemptif et Round Robin, quantum, arrivées, chronogramme et temps de réponse/attente/séjour. |
| P4 | Cycle des processus / lifecycle | fork, exec, SIGSTOP, SIGCONT, exit, zombie, wait bloquant et récupération du statut. |
| P5 | Inodes et fichiers / filesystem | Deux noms physiques, lien symbolique pendant, descripteur conservant un fichier sans nom. |
| P5 | Permissions et umask / permissions | Classes rwx, fichier/répertoire, vérification des accès et masque de création. |
| P6 | Mémoire virtuelle / memory | Adresses, pages et cadres, déplacement, défauts de page, FIFO/LRU, accès et pression illustrative. |
| P7 | Diagnostic réseau / network | Scénarios de DNS, routage, interface et service, diagnostic par étapes. |
| P7 | Conteneurs Linux / containers | Visibilité des PID, namespaces, quota cgroup CPU illustratif, noyau partagé. |

Les références conceptuelles renvoient aux sections des sept supports LaTeX. Les algorithmes d'ordonnancement et de remplacement constituent des extensions didactiques : ils ne prétendent pas reproduire le comportement de la version actuelle du noyau. Pages de 256 octets pour faciliter les calculs ; ordonnanceur mono-CPU sans coûts de commutation ; droits classiques hors ACL et root ; scénarios Bash/réseau/conteneurs déterministes. Les dix expériences ne constituent pas une émulation système complète.

Contrôles : essais déterministes des modèles (chronogrammes, états, inodes, masques, traduction d’adresse, défauts FIFO/LRU et ordre des flux) ; essais navigateur sur ordinateur/mobile des dix activités et de leurs liens directs, avec retour vers la fiche associée. La validation visuelle et pédagogique reste à effectuer sur Preview.

### Architecture Linux — ajustement visuel du 25 décembre

Les étapes affichent un résumé court ; le panneau actif apporte une explication distincte pour les deux parcours (démarrage, appel système). Une flèche relie chaque transition parcourue jusqu’à l’étape active, horizontalement sur écran large et verticalement sur écran étroit. Navigation par cartes ou boutons précédent/suivant, remise à zéro lors du changement de parcours ou d’opération.

### Catalogue des simulateurs — filtrage par domaine

La présentation explicite le rôle pédagogique de l’espace. Le sélecteur reprend les sept domaines du référentiel commun, avec un compteur dynamique. Le filtre s’appuie sur les métadonnées des simulateurs ; il inclura automatiquement les activités ajoutées. Si le simulateur actif ne correspond plus au domaine, le premier du domaine est ouvert sans réinitialiser les modèles. Le filtre est conservé dans l’URL, et les anciens liens directs restent compatibles.

### Phase 3.3 — huit expériences complémentaires

| Domaine | Activité | Source / portée |
|---|---|---|
| P1 | Privilèges et protection | Modes d'exécution et niveaux de privilège ; distinction UID et mode CPU. |
| P3 | Expansion des commandes Bash | Expansions et guillemets ; arguments selon le contexte. |
| P4 | Concurrence et synchronisation | Approfondissement explicite de la section sur les threads (non explicitement traité dans le support). |
| P4 | Interblocage | Approfondissement explicite : verrous exclusifs et attente circulaire. |
| P5 | Résolution des chemins | Résolution, droits de traversée, liens et points de montage. |
| P6 | Mémoire d'un processus | Espace d'adressage, pile et tas ; allocations logiques illustratives. |
| P6 | Observatoire système | Diagnostic CPU, mémoire et I/O ; mesures synthétiques, hypothèse et rétroaction. |
| P7 | Machines virtuelles et conteneurs | Architecture, noyaux et portée d'une panne dans un modèle simplifié. |

Les 18 activités sont enregistrées dans le catalogue et filtrables (2/1/2/4/3/3/3). Les huit nouveaux modèles sont isolés dans advanced.js ; les dix anciens identifiants, les progressions et les données de cours restent intacts. Chaque expérience présente un objectif, une interaction, une rétroaction, un défi et les limites de son modèle. Les modes pédagogiques transversaux et missions de diagnostic multi-simulateurs restent une étape ultérieure.

### Phase 3.3 — P2 : traitement textuel et exploration des fichiers

Quatre nouveaux simulateurs s'ajoutent aux 18 déjà testés : Expressions régulières (sous-ensemble ERE borné et corpus fixe), Analyse de journaux Apache (source synthétique, contrôle, filtrage, extraction, tri, agrégation, tee), Recherche avancée de fichiers (find, type, nom et taille, sans exécuter find), Transformations et arguments (sed, uniq et xargs, dont -print0/-0). Les scénarios de Tubes et redirections couvrent désormais aussi la redirection de l'entrée et la redirection séparée de stderr. La section « Traiter des fichiers trouvés avec find » du P2 justifie le lien avec le cours. 22 activités au total, dont 5 en P2.

### Audit de couverture continue des sept parties (supports LaTeX et fiches)

La couverture doit se juger par les mécanismes que l'étudiant peut observer, expliquer et vérifier, pas par le nombre de cartes ou de simulateurs. Les notions purement descriptives peuvent être étudiées dans la bibliothèque et l'entraînement ; les mécanismes évolutifs bénéficient d'une simulation. Les liens conceptuels indiquent une relation pédagogique, non une preuve de couverture exhaustive.

| Partie | Couverture expérimentale actuelle | Mécanismes à approfondir lors des prochaines itérations |
|---|---|---|
| P1 | Architecture, démarrage, API, appels système, privilèges ; philosophie Unix illustrée par les traitements P2 | Arbitrage de ressources et rôle des sous-systèmes, composition Unix, exploration de l'environnement (terminal et Lab 1 déjà disponibles). |
| P2 | Flux, redirections, pipelines, grep, expressions, awk, tri, uniq, tee, sed, find/xargs, analyse Apache | Exercices sur cut, wc, calculs et regroupements awk, analyse temporelle et validation des sources ; renforcer les défis sans dupliquer le laboratoire. |
| P3 | Environnement et portée, guillemets, expansion, pipefail | Contrôle du flux (if/case/boucles), fonctions/arguments, erreurs/trace/trap, planification cron et surveillance automatisée. |
| P4 | Création et cycle des processus, ordonnancement, pthreads conceptualisés, synchronisation et interblocage en approfondissement | Descripteurs partagés/hérités, interprétation de strace, jobs et signaux. |
| P5 | Inodes, liens, permissions, umask, résolution, montage | Types et propriétés des systèmes de fichiers, lecture des pseudo-systèmes /proc et /sys, fstab et montage persistant. |
| P6 | Mémoire virtuelle, MMU, défauts de page, allocations, pression et diagnostic | Copy-on-write explicite, cache/swap et séries temporelles/charge moyenne, sysctl temporaire vs persistant. |
| P7 | Diagnostic réseau, sockets, isolation, conteneurs et VM | Cycle de vie des services systemd et journaux, SSH, contraintes de Linux embarqué (BusyBox/Buildroot), cycle de vie d'un conteneur. |

Le chantier continue par ces thèmes prioritaires ; les étapes ultérieures harmonisent la découverte, l'expérimentation et les défis pour chaque mécanisme, puis proposent des missions intégratrices. Aucune modification de la banque Moodle ni du contenu officiel des épreuves. Les activités sont des modèles fictifs et documentent leurs limites.


### Complément de l’étape 3.3 — Harmonisation des objectifs et premier lot transversal

L'objectif est une métadonnée obligatoire, rendue une seule fois par le panneau commun avant les contrôles. Les dix anciens simulateurs reçoivent chacun un objectif explicite ; les douze plus récents conservent leurs objectifs et les deux badges d'approfondissement.

| Partie | Nouveau simulateur | Couverture expérimentale | Encore à approfondir |
|---|---|---|---|
| P1 | Partage des ressources | Concurrence CPU/E/S et coordination du noyau | Composition Unix et compatibilité des flux (liens P2). |
| P2 | Calculs et regroupements awk | Validation des champs, filtre par heure/service, somme et moyenne | Exercices cut/wc et composition de traitements plus variés. |
| P3 | Contrôle du flux Bash | case, if, for, local, return, statut de fin et choix de stratégie d'erreur | while/until, trace, trap et cron. |
| P4 | Héritage des descripteurs | Description ouverte partagée, offset, close, FD_CLOEXEC et exec | Lecture de traces strace plus générales, jobs et signaux. |
| P5 | Systèmes de fichiers et montages | ext4, tmpfs, procfs, sysfs, fstab et redémarrage | Exploration plus riche des attributs de /proc et /sys, erreurs de montage. |
| P6 | Copy-on-write | Cadres partagés après fork, copie lors d'une écriture, libération | Cache/swap, séries temporelles de charge et sysctl. |
| P7 | Services systemd et journaux | start/stop/restart, enable/disable, boot et diagnostic d'échec | SSH, cycle de vie des conteneurs, Linux embarqué. |

29 simulateurs au total (3/6/3/5/4/4/4). Chaque ajout possède un défi, un modèle calculé ou une trace pédagogique déterministe, une note de limites et des liens vers les concepts du domaine. Les simulations n'exécutent aucune commande sur la machine. Les nouvelles activités utilisent des exemples fictifs originaux et ne reprennent aucune question Moodle officielle. La couverture exhaustive demeure un chantier ; l'inventaire des mécanismes restants sera actualisé après chaque lot.

### Complément de l’étape 3.3 — Couverture des mécanismes restants de l’inventaire

Les 15 activités suivantes complètent les thèmes encore ouverts dans le tableau du lot précédent. Chaque mécanisme est relié aux fiches conceptuelles du domaine ; les exemples et mesures sont synthétiques, sans exécution sur le système de l’étudiant.

| Partie | Simulateurs ajoutés | Mécanismes couverts |
|---|---|---|
| P1 | Philosophie Unix et composition | Contrat de format, séparation des responsabilités, ordre de cut/sort/uniq. |
| P2 | Extraction et comptage | Séparateurs, champs, lignes rejetées, wc -l/-w/-m/-c et UTF-8. |
| P3 | Boucles while et until ; Débogage et trap ; Planification avec cron | Tests et terminaison bornée, trace set -x, INT/EXIT, cinq champs temporels (mois et jour du mois *), contexte et journal. |
| P4 | Lecture de traces strace ; Jobs et signaux | Appels système et errno, filtres, état et terminal, fg/bg, SIGTSTP/SIGCONT/SIGTERM/SIGKILL. |
| P5 | Explorer procfs et sysfs ; Diagnostic des montages | Attributs virtuels, durée de vie du processus, réseau et stockage, source/point/type et EBUSY. |
| P6 | Page cache et swap ; Charge moyenne et activité CPU ; Paramètres du noyau avec sysctl | Cache propre récupérable, transferts et occupation, charge exponentielle simplifiée R/D, valeur active et configuration persistante. |
| P7 | Connexion SSH et confiance ; Cycle de vie des conteneurs ; Construire un Linux embarqué | Vérification hôte/utilisateur, image et couche, opérations Docker, BusyBox, Buildroot, architecture et budget fictif. |

Le catalogue contient 44 activités (4/7/6/7/6/7/7). Les 15 activités constituent un module dédié `mechanisms.js`, branché sur les mêmes contrôles et objectifs communs. Les 29 identifiants existants, les fiches, les laboratoires et les 490 questions formatives restent inchangés. Le registre central valide les paramètres autorisés et maintient les états indépendants.

L'ensemble des thèmes de l'inventaire 3.4 dispose désormais d'au moins une expérience pédagogique. Ce constat ne signifie pas une émulation exhaustive de Linux ni une vérification ligne à ligne de chaque support ; notamment cron, strace, la récupération mémoire et les contraintes embarquées sont des modèles bornés. Une prochaine étape utile serait l'enrichissement des défis intégrateurs, et une recette pédagogique par chapitre sur les supports.

## Finalisation de la phase 3 — feuille de route validée

La numérotation retrouve le plan d’origine : 3.1 création des dix activités ; 3.2 harmonisation et filtrage ; 3.3 extensions à 44 activités (quatre lots de 8, 4, 7 et 15) ; 3.4 modes ; 3.5 missions ; 3.6 validation globale.

### 3.4 — Découverte, expérimentation et défi

- Chaque simulateur propose trois modes : présentation courte du principe et manipulation conseillée ; modèle interactif libre avec observation et limites ; défi d’application propre au jeu de données du modèle. En mode défi, le modèle reste utilisable et l’ancien volet de correction d’observation est masqué. Trois réponses, choix réessayable, correction explicative après réussite. Les scénarios sont écrits indépendamment des questions officielles Moodle. Le défi ne mesure pas à lui seul une maîtrise exhaustive.
- Les liens directs existants ouvrent toujours l’expérimentation. Les modes découverte et défi disposent d'un paramètre URL `mode=discovery` / `mode=challenge`. Le changement de mode ne réinitialise pas le modèle. Le bouton Réinitialiser ne retire aucune validation enregistrée.
- Progression additive : un contrôle ou une action marque le simulateur exploré ; la réussite du défi le marque validé. Les identifiants sont enregistrés dans le même profil local, dans trois nouvelles collections filtrées à la lecture (`simExplored`, `simValidated`, `missionDone`). Aucune modification du calcul historique des XP, des quatre cartes du tableau de bord, des fiches, des laboratoires ou des notes. Export et effacement global prennent en compte ces trois collections. Les réponses et états d’expérience intermédiaires ne persistent pas après actualisation ; les réussites persistent. Les profils Preview et officiel restent séparés.

### 3.5 — Missions de diagnostic transversales

Sept incidents synthétiques, trois décisions successives par incident (21 décisions). Une réponse erronée fournit une rétroaction contextualisée ; seule une décision cohérente ouvre le relevé suivant. Chaque relevé est fictif et indépendant du modèle interactif auquel il renvoie. La navigation aller-retour conserve l’étape en mémoire. Le bilan explicite le raisonnement complet ; la réussite est enregistrée lorsque le dernier relevé est validé et que le bilan est ouvert. L’étudiant peut recommencer librement. Le catalogue est accessible depuis Simulateurs et Progression.

| Mission | Domaines mobilisés | Raisonnement |
|---|---|---|
| Un service absent après redémarrage | P1, P5, P7 | Noyau opérationnel, montage manquant, contrôle du service |
| Le rapport de nuit sous-estime les erreurs | P1, P2, P3 | Validation de source, agrégation, contexte cron |
| Espace non libéré après rotation des journaux | P4, P5 | Inode sans nom, procfs, références héritées |
| Une station très lente malgré un CPU disponible | P1, P6 | Charge, swap, attente E/S et test ciblé |
| Une collecte fonctionne à la main mais échoue en service | P4, P5 | EACCES, recherche du chemin, droits minimaux |
| Un service conteneurisé indisponible | P4, P7 | Fin du processus, quota, exposition réseau |
| Déploiement d’un capteur Linux embarqué | P3, P7 | Budget, robustesse et vérification de confiance SSH |

### 3.6 — Audit global

Voir [AUDIT-PHASE3.md](AUDIT-PHASE3.md) pour la couverture des sept supports LaTeX, les limites, les contrôles de chaque activité, les corrections et les conditions de validation. La revue a lieu sur développement et Preview ; la publication officielle reste conditionnée à la recette de l’enseignant.

## Phase 4 — Laboratoires et mise en situation professionnelle (premier lot)

Objectif : passer de la visualisation des mécanismes à la production de preuves dans un environnement d'exercice. Les sept laboratoires guidés existants (28 étapes de manipulation guidée, XP historiques) sont conservés. Un atelier d'application distinct par domaine comporte quatre opérations à réaliser et une restitution interprétative. Les activités et relevés sont originaux et synthétiques ; aucune question de la banque Moodle ni support LaTeX privé n'est publié.

| Domaine | Atelier | Production attendue |
|---|---|---|
| P1 | Établir un profil système | Dossier, copie d'un fichier et métadonnées |
| P2 | Analyser les erreurs HTTP | Fichier filtré, comptage et regroupement |
| P3 | Construire une collecte de supervision | Relevé RAM/charge et copie |
| P4 | Enquêter sur un agent défaillant | Liste de processus, trace EACCES et statut |
| P5 | Vérifier un espace de publication | Droits du chemin et relevés de montage |
| P6 | Confronter les preuves de performance | MemAvailable et activité swap |
| P7 | Vérifier un service réseau | Interface, route, socket et état du service |

- Chaque mission possède son propre système de fichiers virtuel, répertoire courant, historique, plan et journal. La réinitialisation d'une mission ne modifie ni le terminal libre ni les autres missions. Les états sont conservés localement, sous réserve de disponibilité du stockage du navigateur.
- La validation nécessite une commande pertinente ET la preuve attendue (sortie, fichier, copie ou répertoire). Les commandes de référence et certaines variantes de guillemets, blancs et chemins sont reconnues ; il ne s'agit pas d'un correcteur Bash universel. Une simple sortie artificielle avec echo ne suffit plus.
- Les ateliers proposent des indices progressifs, la commande de référence sur demande, une restitution corrigée et un export des observations. Leur suivi est distinct des XP des laboratoires guidés ; les validations historiques restent acquises. Il s'agit d'entraînement formatif, non d'évaluation sécurisée.
- Les mesures et traces sont fictives. P3 prépare une collecte mais n'exécute pas de véritable script cron ; P5 étudie les permissions et montages sans contrôle des droits de la machine ; P7 ne se connecte à aucun serveur réel.

### Suite proposée
4.1 Laboratoires guidés et ateliers d'application : isolation, persistance, preuves et restitution (premier lot).
4.2 Approfondissement des ateliers par domaine, notamment script Bash, scénarios multi-étapes, variantes et diagnostic autonome.
4.3 Audit scientifique, pédagogique et ergonomique des ateliers et des variantes.
4.4 Recette sur Preview puis publication officielle uniquement après validation de l'enseignant.

### 4.2 — Diagnostics autonomes et variantes
14 diagnostics (deux par domaine), 42 preuves dont deux scripts à tests multiples, 28 décisions, carnet personnel exportable, filtre par domaine, indices progressifs, navigation et reprise locale. Les 14 activités sont accessibles depuis Laboratoires et depuis l'atelier du domaine. Les relevés sont fictifs et en lecture seule ; les différentes méthodes de collecte reconnues sont contrôlées par les tests. La progression et les XP historiques sont préservés.

### 4.3 — Audit scientifique et pédagogique
Voir [AUDIT-PHASE4.md](AUDIT-PHASE4.md) : analyse des 28 activités (7 guidées, 7 ateliers, 14 diagnostics), corrections appliquées, 80 commandes de référence vérifiées avec les utilitaires natifs et 12 tests Bash indépendants. Les tests navigateur étendent également la recette aux deux cas de chaque domaine. Les limites du modèle, l'entraînement non noté et les références sont documentés. La recette enseignant (phase 4.4) reste sur Preview.

## Phase 5 — Suivi personnalisé des apprentissages (recette Preview)

La suite n'était pas détaillée dans la feuille de route écrite. Ce lot propose de relier les activités des phases 1 à 4 sans modifier les contenus ni transformer le suivi formatif en note.

- **5.1 — Tableau de progression** : sept cartes par domaine, indicateurs distincts des fiches conceptuelles et pratiques, exploration et défis des simulateurs, laboratoires, ateliers et diagnostics. Les missions transversales sont comptées séparément. Un domaine « activités parcourues » signifie que toutes ces activités ont été suivies/validées selon leurs règles propres et qu'une session spécifique ou une réponse existe ; cela ne signifie pas que le domaine est maîtrisé.
- **5.2 — Recommandation** : une activité accessible directement depuis l'accueil et depuis chaque carte, avec raison explicite. Priorité au premier domaine entamé et non parcouru, puis à un domaine non parcouru ; dans le domaine, fiches conceptuelles, thèmes à retravailler, pratiques, entraînement, défis, laboratoire, atelier et diagnostics. Le conseil n'impose pas de verrouillage. Une session d'entraînement en cours reste prioritaire si l'on clique sur une recommandation d'entraînement.
- **5.3 — Historique formatif** : les nouvelles sessions terminées sauvegardent uniquement les identifiants et points par question effectivement répondue (1, crédit partiel ou 0) en complément du bilan existant. L'indicateur « à retravailler » se fonde sur la dernière réponse de chaque question, sans pénaliser une absence de réponse. Les réponses guidées peuvent avoir bénéficié d'aide ; le détail n'est pas une mesure de maîtrise indépendante. Les sessions anciennes sans détail restent lisibles mais ne donnent lieu à aucune estimation par thème. Une session mixte contribue à chaque domaine par ses réponses détaillées, sans compter comme session spécifique à ce domaine. Les 100 sessions les plus récentes restent la limite de conservation.
- **5.4 — Contrôles et recette** : tests des recommandations, du calcul des indicateurs, de la non-régression des XP, de la conservation des données historiques, de la réinitialisation et des liens. Validation enseignant sur Preview avant toute synchronisation officielle.

L'export JSON historique inclut les nouvelles observations dans `entrainements` ; l'effacement des résultats supprime aussi ces observations. La distinction de clés entre Preview et le site officiel est conservée. Aucun envoi de données, aucune modification de Moodle, aucune nouvelle question officielle. Ce lot ne réalise pas encore la répétition espacée ni la reprise d'un examen interrompu par actualisation.

### Second lot — 5.5 à 5.9

- **5.5 — Cartographie affinée** : les 42 thèmes (6 par domaine) sont consultables par domaine. Pour chaque thème : fiche étudiée, couverture par questions distinctes, dernières réponses entièrement réussies, partielles ou incorrectes à revoir, mode avec/sans indice, et détail Comprendre / Appliquer / Analyser. Les liens permettent de revenir au cours ou de s'entraîner. Pas de pourcentage de maîtrise déduit d'un faible échantillon.
- **5.6 — Répétition espacée** : la dernière observation datée de chaque question formative est conservée au-delà des 100 bilans. Une réponse partielle, incorrecte ou guidée donne une échéance à J+1 ; une réussite complète en mode sans indice à échéance permet d'espacer progressivement les retours (1, 3, 7, 14, 30 jours). Une réussite anticipée ne repousse pas l'échéance existante. Priorité aux scores faibles, puis aux échéances les plus anciennes. Les questions non répondues et historiques sans détail daté ne reçoivent aucune échéance. Le parcours de révision réutilise les questions originales, sans indice et avec correction immédiate.
- **5.7 — Planification** : calendrier glissant de sept jours, choix du domaine ou de tous les domaines, objectif de 5, 10 ou 20 questions par jour, report des excédents sans perte, révision à la demande. Les échéances et prévisions se recalculent après chaque bilan ; c'est un objectif, pas une limite obligatoire ni une notification externe.
- **5.8 — Reprise** : une seule session active, sauvegarde de la sélection, de l'ordre des questions et propositions, des réponses validées, du brouillon et du chronomètre absolu. Reprise via Accueil, Progression ou Entraînement. L'examen continue pendant l'absence et se termine à échéance ; l'abandon explicite ne crée ni bilan ni observation. Les données restent locales au navigateur.
- **5.9 — Audit** : voir [AUDIT-PHASE5.md](AUDIT-PHASE5.md) pour les choix, contrôles et limites. Validation enseignant sur Preview avant toute synchronisation officielle.


**Ajustements de recette 5.9 :** filtre de progression (tous les domaines par défaut, carte pleine largeur sur sélection, compteur global conservé, indépendant du planning et de la cartographie), introduction actualisée et menu ordonné selon la démarche pédagogique : Accueil, Bibliothèque, Simulateurs, Terminal, Atelier Bash, Laboratoires, Entraînement, Progression. Aucun changement de contenu ni de calcul.

**Organisation de la page Progression :** quatre onglets (Vue d’ensemble, Par domaine, Compétences, Révisions) accessibles directement sous le titre, avec navigation et historique navigateur. Le menu latéral conserve une seule rubrique Progression. Le lien Mon planning ouvre directement Révisions ; l'export et la réinitialisation restent accessibles depuis Vue d’ensemble. Le point de retour avant ce changement est la branche `backup/phase5-avant-onglets-20261226` (commit `4aa74579`).
