# Audit pédagogique et scientifique — phase 3
25 décembre 2026 — ECE Learn Linux, environnement de développement et Preview.

## Périmètre et méthode

Relecture des sept supports LaTeX disponibles dans le chantier, des métadonnées et des transitions des 44 modèles, et confrontation aux scénarios et corrections des défis. Les références aux sections des cours et aux fiches ont été contrôlées ; seules des références pédagogiques, et non les documents privés, sont conservées dans le site. Les illustrations pédagogiques sont des modèles fictifs. L'audit ne prétend pas simuler toutes les fonctionnalités du noyau ou certifier la compatibilité avec chaque distribution.

## Couverture par partie

| Partie | Sections / mécanismes examinés | Simulateurs (identifiants) | Compléments hors simulation |
|---|---|---|---|
| P1 | Responsabilités de l'OS, sous-systèmes, API et appels système, modes CPU, démarrage, philosophie Unix | architecture, resources, privileges, unix-composition (4) | Histoire Unix/GNU/Linux, distributions, POSIX, FHS, commandes et aide dans les fiches et le Lab 1 |
| P2 | Flux standard, redirections, composition, grep/ERE, cut/sort/uniq/wc, awk, sed, tee, xargs/find, analyse et validation de journaux | pipes, regex, log-analysis, find-files, text-tools, awk-aggregate, cut-wc (7) | Options détaillées, modification sur fichier, consultation/surveillance live et analyse de données réelles dans les fiches et le Lab 2 |
| P3 | Variables et arguments, environnement, guillemets, conditions, case, for/while/until, fonctions et statuts, pipefail, trap et trace, cron | shell, shell-expansion, script-flow, bash-loops, bash-debug, cron-planner (6) | Shebang, documentation, tests variés, set -e/-u et scripts libres via fiches, atelier Bash et Lab 3 (pas de simulation exhaustive de leurs exceptions) |
| P4 | Programme/processus/thread, fork/exec/wait, ordonnancement, descripteurs/offsets, strace, jobs/signaux | process, lifecycle, synchronization, deadlock, fd-inheritance, strace-reading, job-control (7) | ps/top/htop/pstree, observation sur machine dans les fiches et Lab 4 ; mutex et interblocages sont des approfondissements du cours, également les politiques d’ordonnancement idéalisées |
| P5 | Inodes, liens, droits et masque, traversée, systèmes de fichiers et fstab, pseudo-systèmes, échecs de montage | filesystem, permissions, paths, mount-persistence, pseudo-filesystems, mount-errors (6) | Options détaillées des commandes, propriétaires/groupes, ACL non modélisées, observation système réelle dans les fiches et Lab 5 |
| P6 | Mémoire virtuelle et pagination, espaces et allocations, COW, cache/swap, free/meminfo, métriques, charge et sysctl, diagnostic | memory, address-space, observatory, cow, page-cache-swap, load-average, sysctl-parameters (7) | cpuinfo, cartes mémoire réelles, métriques fines et séries mesurées via les fiches et Lab 6 ; algorithmes de remplacement et modèles de récupération simplifiés |
| P7 | IP/DNS/routage, services et journaux, SSH, namespaces/cgroups, VM, objets Docker, BusyBox/Buildroot | network, containers, virtualization, services, ssh-session, docker-lifecycle, embedded-linux (7) | Détails des outils réseau, configurations de services, images et compilation réelles via les fiches et Lab 7 |

Les thèmes mécanistiques de l'inventaire sont représentés ; les intitulés décrivent la portée expérimentale. Les notions purement descriptives, options complètes des outils et travaux réels restent accessibles ailleurs. La bibliothèque et les intitulés des supports ont été vérifiés ; les exemples de chaque chapitre ne sont pas tous convertis en simulations.

## Vérification des scénarios

Le test statique réexécute les résultats attendus des 44 défis sur des états de modèle indépendants : transitions de privilèges, champs/agrégats, statut du script, ordre du CPU, état zombie, offsets partagés, permissions, COW, défauts de page, quota, etc. Les réponses ont été confrontées aux jeux de données : par exemple, les 4 défauts LRU vs 5 FIFO, les 20 déclenchements cron sur cinq jours, les 2 fichiers de plus de 10 Kio, la moyenne web de 100 ms et le budget de 13 Mio avec BusyBox. Le défi et son résultat ne garantissent pas la maîtrise hors de ce jeu de données.

Les missions ont été relues pour vérifier que les indices sont suffisants, les décisions plausibles, la correction ciblée et l'ordre logique. Le test vérifie les 21 décisions erronées puis correctes, le verrouillage de chaque étape et les sept bilans. Chaque mission mobilise au moins deux parties ; toutes les parties apparaissent dans le catalogue. Les commandes et mesures sont fictives.

Clarifications apportées : les paramètres qui réinitialisent un scénario (type de montage, état initial du volume, configuration swap et processus Docker) sont explicitement nommés. Le défi invite à repartir d'un état initial pour obtenir un résultat reproductible. Les trois modes séparent le rappel, l'exploration et la validation. Le contrôle de progression n'altère ni l'état des fichiers virtuels ni les points.

## Limites techniques et pédagogiques

- Aucun shell, système de fichiers, appel système, connexion réseau ou conteneur réel n'est lancé. Les valeurs illustratives et les traces ne sont pas des mesures de l'ordinateur de l'étudiant.
- Round Robin, FIFO et LRU sont des algorithmes didactiques. Les pages de 256 octets, les tailles flash, les courbes de charge, les états de mémoire/cache et les traces sont bornés par les scénarios. Ils ne décrivent pas exactement les politiques d'un noyau Linux actuel.
- Pas de contrôle d'identité côté serveur, pas de notes officielles. La progression demeure déclarative pour l'exploration et formative pour les défis et les missions, conservée dans le navigateur. Les étapes et réponses des défis et missions sont conservées localement après rechargement. L’état manipulable des simulateurs repart de son scénario initial : les expériences ne sont pas des machines virtuelles persistantes. Les validations antérieures restent acquises. Les corrections sont accessibles dans le code source public.
- Les 490 questions formatives existantes, 42 fiches conceptuelles, 79 fiches pratiques, 7 labos et leur progression restent inchangés. Aucun accès ni modification des questions officielles Moodle pour ce lot.

## Recette fonctionnelle et non-régression

- Tests statiques : références de fichiers, trois CSS, 44 objectifs et guides, 44 scénarios, 88 questions de défi (application et transfert), tous les liens conceptuels, 7 missions et 21 transitions, persistance des identifiants et tests historiques.
- Suite navigateur : modes et validations des 44 simulateurs en deux questions, reprise des défis et missions après rechargement, liens directs, filtre, retour de mission vers expérience, refus de progression après mauvaise réponse, missions et bilans, actualisation, progression globale et par domaine, affichage ordinateur/mobile et non-régression des fiches, exercices, labo, terminal et entraînement.
- Les résultats d'exécution de la suite navigateur et de la parité sont consultables dans les workflows GitHub Actions de développement et de Preview associés au commit. La recette humaine sur Preview et l'accord de l'enseignant précèdent la synchronisation officielle.


## Clôture approfondie — étapes 3.6 à 3.9 (25 décembre 2026)

| Étape | Travail effectué |
|---|---|
| 3.6 | Relecture des 44 scénarios et corrections de précision : P3 cron (script sous scripts/, répertoire initial HOME explicite et chemin relatif introuvable), P6 observatoire (MemAvailable estimée, valeurs distinctes de la RAM libre, et interprétation), P7 réseau (route vers la destination distincte de l’accès au résolveur ; ss observe les sockets de la machine du service). |
| 3.7 | 44 défis à deux questions : appliquer sur le modèle, puis transférer le mécanisme à une autre situation. Les deux réponses sont nécessaires pour une nouvelle validation ; explication après chaque réussite et réessai sans pénalité. 88 questions distinctes de la banque d'entraînement et rédigées pour les modèles, sans consultation ni reproduction des questions Moodle officielles. |
| 3.8 | Progression globale et par domaine (exploration, défis validés), conservation des étapes et réponses de défis et missions après actualisation, reset et export du bilan inchangés ; aucune nouvelle attribution d’XP ni suppression des validations historiques. |
| 3.9 | Tests statiques des deux questions de chaque défi et des transitions (réponse incorrecte, verrouillage des succès, reprise, progression), tests navigateur mis à jour pour les 44 défis, les 7 missions, la persistance et les 7 domaines. Validation des workflows et recette visuelle à réaliser sur le commit correspondant, avant toute publication officielle. |

Références techniques pour les précisions :
- Documentation du noyau Linux, [procfs et MemAvailable](https://docs.kernel.org/filesystems/proc.html).
- Manuel Linux [ss(8)](https://man7.org/linux/man-pages/man8/ss.8.html), qui donne les statistiques des sockets de l'environnement où la commande s'exécute.
- Manuel Linux [crontab(5)](https://man7.org/linux/man-pages/man5/crontab.5.html) ; le répertoire initial est ici fixé explicitement par le scénario, sans prétendre décrire toute configuration de cron.

Les autres limites documentées (pas de noyau ni d’exécution réelle, politiques de remplacement/ordonnancement idéalisées, données fictives, aucune certification officielle et options hors périmètre) sont intentionnelles : elles ne constituent pas des anomalies à corriger par une simulation de système d'exploitation réel.
