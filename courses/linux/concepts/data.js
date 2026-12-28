// Fiches originales dérivées des sections pré-Lab des sept supports du cours.
// ID stable C-Pn-nn ; liens vers les notions historiques (1–79).
(function(){
 const rows=[
[1,"Rôle du système d’exploitation","Pourquoi un système d'exploitation ?","Le système d’exploitation fournit des abstractions (processus, fichiers, sockets), partage les ressources et contrôle les accès. Le noyau arbitre les opérations sur le matériel.","Deux applications demandent le CPU et le disque : le noyau ordonnance leurs tâches et arbitre les E/S.","Le système d’exploitation ne se résume ni à l’interface graphique ni au noyau seul.",[11,13]],
[1,"Architecture Linux","Architecture générale d'un système Linux","Une application en espace utilisateur peut passer par une bibliothèque pour demander un service au noyau via un appel système. Les pilotes prennent en charge les périphériques.","cat ouvre puis lit un fichier et écrit des octets sur la sortie standard. Le noyau résout le chemin et vérifie les accès.","Toutes les fonctions de bibliothèque ne déclenchent pas un appel système.",[9,48]],
[1,"Espace utilisateur et noyau","Espace utilisateur et espace noyau (User Space et Kernel Space)","Les modes matériels de privilège limitent ce que le code peut effectuer. Une application demande les opérations protégées au noyau par une entrée contrôlée.","Une lecture de fichier peut échouer avec EACCES si le noyau refuse l’accès ; une application ne lit pas directement le disque.","Être root ne signifie pas exécuter son programme en mode noyau.",[44,48,50]],
[1,"POSIX, API et appels système","Architecture générale d'un système Linux","POSIX spécifie des interfaces et comportements portables. Une API définit un contrat de programmation ; son implémentation peut faire appel au noyau.","Une application C utilise read() pour lire un descripteur. La convention POSIX permet de porter le code, sous réserve des interfaces employées.","POSIX n’est pas une couche exécutée entre le noyau et le matériel.",[14,48]],
[1,"Chaîne de démarrage","Le démarrage d'un système Linux","Le firmware initialise le matériel ; un chargeur amorce le noyau, qui prépare le système puis lance le premier processus utilisateur, généralement systemd.","Observer le PID 1 avec ps -p 1 -o pid,comm et la version du noyau avec uname -r.","Le shell interactif n'est pas nécessairement le PID 1.",[41,75]],
[1,"Philosophie Unix","La philosophie Unix","Des outils spécialisés peuvent être composés par des flux et des formats textuels échangeables. Les fichiers et descripteurs offrent une abstraction commune à de nombreuses ressources.","printf 'beta\nalpha\n' | sort : une sortie devient une entrée sans fichier intermédiaire.","Toutes les ressources ne sont pas littéralement des fichiers ordinaires.",[9,18,25]],
[2,"Flux standard","Les flux standard","Un processus reçoit généralement trois descripteurs : 0 (entrée), 1 (sortie normale), 2 (erreur). Ils peuvent désigner le terminal, un fichier ou un tube.","Une commande qui échoue peut écrire un diagnostic sur stderr sans produire de données sur stdout.","Une sortie vide ne signifie pas toujours que l’opération a échoué.",[25,26,28]],
[2,"Redirection de l’entrée","Les redirections","L’opérateur < ouvre un fichier comme entrée standard de la commande. Le shell prépare la redirection avant son exécution.","sort < noms.txt trie les lignes lues via stdin sans que le nom soit passé comme argument à sort.","< ne modifie pas le fichier source.",[18,25]],
[2,"Ordre des redirections","Les redirections","Le shell applique les redirections de gauche à droite. 2>&1 duplique la destination actuelle du descripteur 1 vers le descripteur 2.","outil > rapport.txt 2>&1 regroupe les deux sorties ; outil 2>&1 > rapport.txt laisse stderr vers l’ancienne destination de stdout.","2>&1 n’est pas une liaison dynamique avec les changements ultérieurs de stdout.",[26,27,28]],
[2,"Circulation dans un pipeline","Les pipelines Unix","Un tube transporte un flux d’octets entre processus ; les étapes peuvent travailler concurremment. Les ports standard non redirigés restent indépendants.","grep WARN journal.txt | cut -d' ' -f1 | sort | uniq -c compte des identifiants de manière agrégée.","uniq ne fusionne que les lignes adjacentes.",[16,17,18,19,25]],
[2,"Expressions régulières","sed : transformer des flux","Une expression régulière décrit un motif de texte. ^ et $ ancrent le début et la fin ; les classes de caractères et répétitions donnent des contraintes.","grep -E '^[0-9]+$' données.txt sélectionne des lignes non vides formées uniquement de chiffres.","Les motifs du shell (globs) et les expressions régulières ne sont pas interchangeables.",[16,21,22]],
[2,"Lire un journal Apache","Analyse de journaux système","Un journal d’accès contient notamment client, date, requête, statut HTTP et taille. Il faut connaître le format avant d’extraire les champs.","Dans le format Combined usuel, le statut figure après la requête entre guillemets. Compter les 5xx décrit le volume d’erreurs serveur, pas leur cause.","Une adresse IP ne désigne pas nécessairement un utilisateur unique.",[16,21,23]],
[3,"Expansions et guillemets","Variables et arguments","Le shell développe les variables et peut effectuer découpage et expansion de motifs. Les guillemets doubles conservent la valeur comme un argument ; les simples empêchent l’expansion.","nom='rapport final.txt'; printf '%s\\n' \"$nom\" transmet un seul argument de valeur.","Un texte contenu dans une variable n’est pas automatiquement interprété comme du code shell.",[30,31]],
[3,"Environnement des processus","Variables et arguments","Une variable Bash locale n’est pas nécessairement transmise aux programmes enfants. export place une variable dans l’environnement des enfants.","export LANG=C fixe une variable transmise aux commandes lancées ensuite par le shell.","Un enfant ne modifie pas directement l’environnement de son parent.",[30,31]],
[3,"Choisir avec case","Contrôle du flux","case compare une valeur à des motifs du shell ; chaque branche se termine généralement par ;; et le motif * traite les autres valeurs.","case \"$1\" in start) echo démarrage;; stop) echo arrêt;; *) echo inconnu;; esac","Les motifs case ne sont pas des expressions régulières.",[33,35]],
[3,"Portée des variables","Les fonctions","Les fonctions Bash s’exécutent dans le shell courant dans le cas ordinaire. local limite une variable à la fonction et aux appels effectués dans sa portée dynamique.","f(){ local n=2; echo \"$n\"; }; n=9; f; echo \"$n\" affiche 2 puis 9.","return transmet un statut de 0 à 255, pas un texte arbitraire.",[30,36]],
[3,"Statut d’un pipeline et pipefail","Écrire des scripts robustes","Par défaut, le statut d’un pipeline est celui de sa dernière commande. Avec pipefail, il est le statut de la commande la plus à droite ayant échoué (statut non nul), ou zéro si toutes réussissent.","false | true : statut 0 sans pipefail, 1 avec pipefail.","set -e possède des exceptions ; il ne remplace pas les tests explicites.",[32,37]],
[3,"Gestion robuste des erreurs","Écrire des scripts robustes","Un script fiable valide les entrées, contrôle les codes de retour et prévoit le nettoyage des ressources temporaires ; trap peut déclencher une action à la sortie.","Vérifier qu’un fichier existe avant de le lire, puis journaliser une erreur en stderr si la condition échoue.","Un diagnostic lisible ne suffit pas : le code de retour doit refléter l’échec.",[32,38,39,40]],
[4,"Programme et processus","Qu'est-ce qu'un processus ?","Un programme est un ensemble d’instructions ; un processus est une instance en cours d’exécution avec un PID, un espace d’adressage et des ressources.","Deux exécutions du même binaire peuvent avoir deux PID et des fichiers ouverts différents.","Le nom d’un programme n’identifie pas un processus unique.",[41,47]],
[4,"Processus et threads","Qu'est-ce qu'un processus ?","Les threads d’un même processus partagent notamment son espace d’adressage et ses fichiers ouverts, mais possèdent un contexte d’exécution et une pile propres.","Un serveur peut utiliser un thread pour une requête pendant qu’un autre attend des données.","Les accès concurrents aux données partagées nécessitent une synchronisation appropriée.",[41,42]],
[4,"Cycle de vie des processus","Qu'est-ce qu'un processus ?","Un processus peut être exécutable, en attente, arrêté ou terminé. Un zombie a terminé mais son statut n’a pas encore été récupéré par son parent.","Un état Z dans ps indique un processus terminé ; le parent doit récupérer son statut.","Un zombie ne consomme plus de temps CPU et un signal ne le fait pas exécuter à nouveau.",[41,44,47]],
[4,"Appels système","Les appels système : interface avec le noyau","Les appels système permettent de demander au noyau des services protégés : ouvrir, lire, écrire, créer ou attendre un processus.","strace peut montrer openat, read et write lors de l’exécution d’une commande de lecture.","Un appel qui retourne une erreur est une observation, pas toujours la cause racine.",[47,48]],
[4,"Héritage des ressources","Les appels système : interface avec le noyau","fork crée un enfant avec un nouvel identifiant, des descripteurs hérités et un espace mémoire initialement similaire. exec remplace l’image du processus sans créer un PID.","Le shell crée un enfant, prépare ses redirections, puis exécute le programme externe.","L’héritage des descripteurs ne signifie pas que tous les fichiers sont copiés.",[47,25]],
[4,"Descripteurs de fichiers","Les descripteurs de fichiers","Un descripteur est un entier local au processus référençant une description de fichier ouvert. Il ne s’agit pas du numéro d’inode.","Deux descripteurs dupliqués peuvent partager la même position de lecture ; fermer l’un ne ferme pas nécessairement l’autre.","Le même nombre de descripteur dans deux processus peut désigner des ressources différentes.",[25,28,48]],
[5,"Inodes et noms","Le fichier sous Linux","Un inode contient des métadonnées et permet d’accéder aux données ; un répertoire associe un nom à un inode. Les numéros d’inodes sont propres au système de fichiers.","stat et ls -i permettent de comparer les numéros d’inodes dans un même système de fichiers.","Le nom de fichier n’est pas stocké comme un attribut unique de l’inode.",[11,54]],
[5,"Résolution des chemins et droits","Permissions et sécurité","La traversée d’un répertoire exige x ; r permet d’en lister les entrées. Supprimer une entrée dépend notamment de w et x sur son répertoire parent.","Un fichier lisible peut rester inaccessible si un répertoire de son chemin interdit la traversée.","L’autorisation de lire un fichier et celle de supprimer son nom sont distinctes.",[2,50,51,52]],
[5,"Liens physiques et symboliques","Les liens","Un lien physique associe un autre nom au même inode ; un lien symbolique contient un chemin vers une cible.","Après suppression d’un des deux noms physiques, l’autre reste valide. Un lien symbolique peut devenir pendant.","Un lien physique ordinaire ne traverse pas deux systèmes de fichiers.",[54,6]],
[5,"Types de systèmes de fichiers","Les systèmes de fichiers","ext4 est un système de stockage persistant ; tmpfs utilise la mémoire virtuelle ; procfs et sysfs exposent des informations et interfaces du noyau.","Comparer les types avec findmnt ou mount. Un fichier sous /proc peut être généré à la lecture.","tmpfs peut recourir au swap selon la configuration et ne garantit pas la persistance.",[55,57,59]],
[5,"Points de montage","Monter un système de fichiers","Un montage rattache la racine d’un système de fichiers à un répertoire de la hiérarchie. Les entrées initiales au point de montage deviennent masquées.","Monter un système de fichiers sur /mnt/test masque temporairement le contenu local du répertoire.","Démonter ne supprime pas les fichiers du système de fichiers monté.",[55,56,58]],
[5,"Pseudo-systèmes de fichiers","Explorer les pseudo-systèmes de fichiers","procfs expose des informations sur les processus et le système ; sysfs représente les objets et périphériques du noyau.","/proc/self/status renseigne le processus qui lit le fichier ; /sys/class/net expose les interfaces.","Certains fichiers virtuels acceptent des écritures qui modifient l’état du noyau : observer avec prudence.",[59,63,65]],
[6,"Espace d’adressage virtuel","La mémoire sous Linux","Les processus utilisent des adresses virtuelles propres. Le matériel traduit les adresses et applique les protections configurées par le noyau.","Deux processus peuvent utiliser la même adresse virtuelle sans accéder aux mêmes données physiques.","La taille virtuelle n’est pas la quantité de RAM effectivement occupée.",[65,60]],
[6,"Pagination et MMU","Pagination et traduction d'adresses","La mémoire virtuelle est découpée en pages. Les tables de pages permettent à la MMU de trouver les cadres physiques et les permissions ; le TLB accélère la traduction.","Pour une page de 4096 octets, les 12 bits de poids faible représentent le déplacement dans la page.","Les pages n’ont pas toujours la même taille sur toutes les configurations.",[65]],
[6,"Défauts de page","Pagination et traduction d'adresses","Un défaut de page se produit lorsque la traduction ou l’accès ne peut être résolu directement. Le noyau peut fournir une page, charger des données ou refuser l’accès.","Le premier accès à une zone allouée peut déclencher une allocation de page physique.","Un défaut de page n’est pas nécessairement une erreur fatale ni une lecture disque.",[60,65]],
[6,"Copy-on-write","Le rôle du noyau dans la gestion de la mémoire","Après fork, des pages privées peuvent être partagées en lecture entre parent et enfant. Lors d’une écriture, le noyau réalise une copie privée si nécessaire.","Un enfant qui modifie une variable privée après fork ne modifie pas la variable du parent.","Le mécanisme ne signifie pas que toutes les pages sont copiées immédiatement.",[47,65]],
[6,"Page cache et swap","Swap et cache mémoire","Le page cache accélère les accès à des fichiers ; le noyau peut récupérer des pages de cache. Le swap peut accueillir des pages anonymes selon la configuration.","Dans free, available est souvent plus informative que free pour estimer la mémoire mobilisable.","Un swap utilisé n’établit pas à lui seul une pression mémoire actuelle.",[60,63,61]],
[6,"Diagnostic CPU, mémoire et I/O","Diagnostic d'un système","Confronter des mesures dans le temps : CPU occupé, tâches en attente, activité swap, entrées-sorties et capacité de calcul.","Une charge élevée avec CPU peu occupé invite à examiner des tâches en attente d’I/O via vmstat.","Le load average n’est pas un pourcentage CPU.",[61,62,42]],
[7,"Routage et résolution DNS","Linux et les réseaux","DNS associe des noms à des informations d’adresse ; la table de routage décide du chemin IP. Ce sont deux mécanismes indépendants.","Si une destination IP répond mais pas son nom, examiner la résolution ; si elle ne répond pas, examiner aussi la route et les filtres.","Une réponse DNS ne prouve pas qu’un service est joignable.",[67,68,69,72,73]],
[7,"Sockets et ports","Linux et les réseaux","Un socket est un point de communication. Un serveur TCP peut écouter une adresse locale et un port ; une connexion possède deux extrémités.","ss -ltn permet d’observer des sockets TCP en écoute sans tester leur accessibilité distante.","Un port en écoute ne garantit ni le bon fonctionnement applicatif ni l’accessibilité à travers un pare-feu.",[70,69]],
[7,"Cycle de vie des services","Services et administration","systemd gère des unités et leurs dépendances ; systemctl observe ou pilote leur état, journalctl consulte les journaux.","Une unité activée au démarrage peut être inactive aujourd’hui. Examiner status puis les journaux de l’unité.","enable et start répondent à deux objectifs différents.",[75,76]],
[7,"Machines virtuelles et conteneurs","Conteneurs","Une VM exécute généralement son propre noyau invité sur du matériel virtualisé. Un conteneur Linux isole des processus qui partagent le noyau de l’environnement hôte.","Deux conteneurs peuvent utiliser des images différentes sans démarrer deux noyaux invités distincts.","Une image est un modèle ; un conteneur est une instance avec un état d’exécution.",[77]],
[7,"Namespaces et cgroups","Conteneurs","Les namespaces isolent certaines vues des ressources ; les cgroups organisent, mesurent et peuvent limiter la consommation des ressources.","Un namespace PID peut modifier les PID visibles ; une limite mémoire de cgroup contraint la consommation du groupe.","L’isolation n’est pas une garantie absolue de sécurité.",[77,41]],
[7,"Contraintes du Linux embarqué","Linux embarqué","Le système embarqué doit concilier ressources, temps de démarrage, stockage, maintenance et besoins fonctionnels. BusyBox regroupe des utilitaires ; Buildroot construit un système adapté.","Sur une cible à faible stockage, sélectionner le noyau, les pilotes et les outils nécessaires plutôt qu’une distribution généraliste complète.","BusyBox n’est pas un noyau ; Buildroot n’est pas un outil d’administration réseau.",[78,79]]
 ];
 const details=Object.fromEntries([
  [
    "C-P1-01",
    {
      "objective": "Distinguer système d’exploitation, noyau, distribution et ressources matérielles.",
      "keyPoints": [
        "Le noyau réalise les mécanismes de gestion et de protection ; les outils GNU et services utilisateur complètent l'environnement.",
        "Une distribution assemble le noyau, des bibliothèques, des programmes et une politique de maintenance : elle n'est pas un noyau différent par définition."
      ],
      "observation": "Comparer la version du noyau à l'identité de la distribution. Ce sont deux informations distinctes.",
      "additionalSources": [
        "De Unix à Linux",
        "Les responsabilités d'un système d'exploitation"
      ]
    }
  ],
  [
    "C-P1-02",
    {
      "objective": "Relier une commande, une bibliothèque, les appels système et les sous-systèmes du noyau.",
      "keyPoints": [
        "Le terminal présente l'entrée-sortie ; le shell interprète la ligne de commande. Ils ne constituent pas une seule couche logicielle.",
        "Le noyau monolithique modulaire s’appuie notamment sur le VFS, la mémoire, l’ordonnanceur et les pilotes ; un module de noyau ne s’exécute pas comme une application ordinaire."
      ],
      "observation": "Suivre le chemin : commande cat → ouverture du fichier → lecture → écriture. Observer que le chemin du fichier est interprété selon l'arborescence et les montages.",
      "additionalSources": [
        "Le noyau Linux",
        "Première exploration de votre environnement Linux"
      ]
    }
  ],
  [
    "C-P1-03",
    {
      "objective": "Expliquer comment la séparation des modes protège les processus et les ressources.",
      "keyPoints": [
        "Les instructions privilégiées et les contrôles mémoire limitent les actions directes d’une application. Une transition contrôlée permet au noyau de vérifier la demande.",
        "UID 0, mode noyau et droits d'accès sont trois notions distinctes ; le noyau peut également refuser une demande d'un processus privilégié selon sa configuration."
      ],
      "observation": "Comparer une lecture autorisée et une lecture refusée : le code de retour et le diagnostic distinguent une demande valide d’un accès refusé.",
      "additionalSources": [
        "Les responsabilités d'un système d'exploitation"
      ]
    }
  ],
  [
    "C-P1-04",
    {
      "objective": "Distinguer une norme d’interfaces, une API et un appel système.",
      "keyPoints": [
        "L'API C peut proposer des fonctions implémentées entièrement en espace utilisateur, d'autres utilisent des services du noyau.",
        "Une interface standard ne spécifie pas chaque détail interne ni tous les outils GNU ; consulter la documentation de l'environnement utilisé."
      ],
      "observation": "Comparer le manuel d'une commande et celui d'une fonction C : les sections de manuel correspondent à des catégories d'interfaces différentes.",
      "additionalSources": [
        "Première exploration de votre environnement Linux"
      ]
    }
  ],
  [
    "C-P1-05",
    {
      "objective": "Reconstituer la chaîne de démarrage et identifier la frontière noyau/espace utilisateur.",
      "keyPoints": [
        "Le chargeur transmet au noyau les paramètres de démarrage et, selon la configuration, une image initiale d'environnement temporaire.",
        "Une fois le premier processus utilisateur lancé, les services et sessions se construisent selon leurs dépendances ; le démarrage graphique n'est pas une condition d'existence de Linux."
      ],
      "observation": "Identifier le noyau démarré et PID 1, puis comparer ces résultats au contenu consulté de /proc/cmdline.",
      "additionalSources": [
        "Le noyau Linux"
      ]
    }
  ],
  [
    "C-P1-06",
    {
      "objective": "Composer des outils simples et se repérer dans l'environnement Unix.",
      "keyPoints": [
        "Le FHS propose des conventions pour les répertoires, par exemple /etc pour la configuration et /var pour des données variables. Le répertoire courant détermine les chemins relatifs.",
        "Les outils spécialisés et leur documentation permettent de construire des traitements reproductibles ; une abstraction fichier n'implique pas que tous les objets se lisent comme du texte."
      ],
      "observation": "Comparer le chemin affiché par pwd, les entrées de ls et la sortie de sort. Identifier ce que fait chaque outil et comment le shell les compose.",
      "additionalSources": [
        "Première exploration de votre environnement Linux"
      ]
    }
  ],
  [
    "C-P2-01",
    {
      "objective": "Identifier l'origine, la destination et le rôle de chacun des trois flux standard.",
      "keyPoints": [
        "stdin transporte les données d'entrée, stdout les résultats normaux et stderr les diagnostics ; une commande peut produire les deux sorties simultanément.",
        "Le code de retour est distinct des flux : une commande silencieuse peut réussir, une commande bavarde peut échouer."
      ],
      "observation": "Comparer un résultat normal et un diagnostic. Suivre la destination de stdout et de stderr plutôt que seulement le texte visible au terminal.",
      "additionalSources": [
        "Les redirections"
      ]
    }
  ],
  [
    "C-P2-02",
    {
      "objective": "Expliquer la différence entre un argument de fichier et une entrée redirigée.",
      "keyPoints": [
        "Le shell ouvre le fichier d'entrée avant l'exécution ; la commande reçoit les octets via son descripteur 0.",
        "Un outil peut également lire un fichier indiqué en argument, si son interface le prévoit ; les deux formes peuvent donner le même texte mais pas le même comportement d'affichage."
      ],
      "observation": "Comparer sort noms.txt et sort < noms.txt : vérifier l'égalité des lignes produites, sans supposer que toutes les commandes acceptent les deux syntaxes.",
      "additionalSources": [
        "Les outils classiques de traitement de texte"
      ]
    }
  ],
  [
    "C-P2-03",
    {
      "objective": "Prédire la destination de stdout et stderr après plusieurs redirections.",
      "keyPoints": [
        "> ouvre normalement en tronquant ; >> ouvre en ajout. 2> concerne uniquement stderr.",
        "Une duplication 2>&1 copie la destination actuelle de stdout ; une redirection ultérieure de stdout ne change pas automatiquement celle de stderr."
      ],
      "observation": "Dessiner les descripteurs 1 et 2 après chaque opérateur pour comprendre pourquoi l'ordre change le résultat.",
      "additionalSources": [
        "Les flux standard"
      ]
    }
  ],
  [
    "C-P2-04",
    {
      "objective": "Construire un traitement et justifier chaque transformation.",
      "keyPoints": [
        "grep sélectionne des lignes, cut extrait des champs, sort ordonne et uniq traite les occurrences adjacentes ; wc mesure une sortie.",
        "tee conserve une étape intermédiaire. xargs construit des arguments à partir d'une entrée : le format et les séparateurs importent, surtout pour les noms avec espaces."
      ],
      "observation": "Vérifier le nombre de lignes après chaque étape d'un pipeline, puis comparer les résultats avec le flux final.",
      "additionalSources": [
        "Composer des traitements",
        "Les outils classiques de traitement de texte"
      ]
    }
  ],
  [
    "C-P2-05",
    {
      "objective": "Interpréter et tester un motif sans le confondre avec une expansion du shell.",
      "keyPoints": [
        "Les ancres ^ et $ limitent les positions ; une classe comme [0-9] décrit un caractère et un quantificateur sa répétition.",
        "Le choix du dialecte (grep -E par exemple) et des guillemets détermine la façon dont le motif est transmis et interprété. sed transforme le flux ; awk peut filtrer et calculer."
      ],
      "observation": "Sur un petit ensemble de lignes synthétiques, prévoir les correspondances avant la commande puis comparer la sortie au résultat attendu.",
      "additionalSources": [
        "awk : traiter des données structurées",
        "Les outils classiques de traitement de texte"
      ]
    }
  ],
  [
    "C-P2-06",
    {
      "objective": "Analyser des journaux structurés et séparer observation et diagnostic.",
      "keyPoints": [
        "Identifier précisément le format : la requête HTTP peut contenir des espaces, et les champs entre guillemets demandent une extraction adaptée.",
        "Un statut 5xx indique une erreur côté serveur au sens HTTP, pas la cause du problème. Une adresse peut représenter un intermédiaire partagé."
      ],
      "observation": "Produire un comptage par statut et rapprocher un éventuel pic d'une fenêtre temporelle ou du journal applicatif.",
      "additionalSources": [
        "awk : traiter des données structurées"
      ]
    }
  ],
  [
    "C-P3-01",
    {
      "objective": "Prédire la valeur et le nombre d'arguments transmis après expansion.",
      "keyPoints": [
        "Les guillemets simples préservent le texte littéral ; les doubles permettent l'expansion sans découpage ordinaire de la valeur.",
        "\"$@\" conserve les arguments séparés ; \"$*\" les rassemble dans une chaîne selon le contexte. Éviter les expansions non protégées pour les valeurs contenant des espaces."
      ],
      "observation": "Comparer printf '%s\\n' \"$nom\" à la même expression sans guillemets pour une valeur contenant un espace. Observer les lignes et arguments produits.",
      "additionalSources": [
        "Structure d'un script Bash"
      ]
    }
  ],
  [
    "C-P3-02",
    {
      "objective": "Comprendre la transmission de variables et le contexte d'exécution.",
      "keyPoints": [
        "Le shebang indique l'interpréteur lors de l'exécution directe ; le lancer explicitement avec Bash choisit cet interpréteur indépendamment du shebang.",
        "Une variable exportée peut être héritée par un enfant ; PATH et le répertoire courant peuvent changer selon le lanceur ou cron."
      ],
      "observation": "Comparer une variable ordinaire et une variable exportée dans un processus enfant, puis expliquer pourquoi une tâche planifiée peut différer d'une exécution manuelle.",
      "additionalSources": [
        "Structure d'un script Bash",
        "Automatiser avec cron"
      ]
    }
  ],
  [
    "C-P3-03",
    {
      "objective": "Sélectionner la structure de contrôle appropriée à une situation.",
      "keyPoints": [
        "if et test utilisent un statut ; comparaisons numériques et textuelles ont des opérateurs distincts. case compare une valeur à des motifs du shell.",
        "for parcourt une liste, while répète tant que la condition réussit, until jusqu'à sa réussite. Vérifier la condition de terminaison."
      ],
      "observation": "Construire un raisonnement : quel bloc s'exécute pour une valeur connue, une valeur inattendue et une entrée vide ?",
      "additionalSources": [
        "Contrôle du flux"
      ]
    }
  ],
  [
    "C-P3-04",
    {
      "objective": "Structurer un script en fonctions sans modifier involontairement son état externe.",
      "keyPoints": [
        "Une fonction reçoit ses propres arguments positionnels ; le retour numérique est un statut, les données peuvent être écrites sur stdout.",
        "local limite la portée d'une variable lors d'un appel de fonction ; Bash a une portée dynamique et un sous-shell possède son propre contexte."
      ],
      "observation": "Tracer une variable avant, pendant et après l'exécution d'une fonction, puis distinguer sa sortie texte de son statut.",
      "additionalSources": [
        "Variables et arguments"
      ]
    }
  ],
  [
    "C-P3-05",
    {
      "objective": "Interpréter les codes de retour d'un traitement composé.",
      "keyPoints": [
        "En l'absence de pipefail, le statut d'un pipeline correspond normalement au dernier élément du pipeline.",
        "Avec pipefail, le statut est le statut de la commande la plus à droite ayant échoué (statut non nul), ou zéro. set -e et set -u ont aussi des règles et des exceptions."
      ],
      "observation": "Comparer les statuts de false | true avec et sans pipefail. Observer immédiatement la valeur de $? avant d'exécuter une autre commande.",
      "additionalSources": [
        "Variables et arguments"
      ]
    }
  ],
  [
    "C-P3-06",
    {
      "objective": "Prévoir les erreurs, les nettoyer et rendre les exécutions planifiées reproductibles.",
      "keyPoints": [
        "Valider les entrées, contrôler explicitement les statuts, tracer les étapes et protéger les fichiers temporaires ; une trace bash -x peut révéler des valeurs sensibles.",
        "Cron utilise une configuration et un environnement propres : chemins, horodatage et journalisation doivent être vérifiés. trap peut gérer EXIT et certains signaux, pas SIGKILL."
      ],
      "observation": "Sur un scénario d'entrée invalide, vérifier le diagnostic, le statut non nul et le nettoyage attendu.",
      "additionalSources": [
        "Automatiser avec cron",
        "Structure d'un script Bash"
      ]
    }
  ],
  [
    "C-P4-01",
    {
      "objective": "Distinguer une image de programme, un processus et ses ressources.",
      "keyPoints": [
        "Un processus possède une identité, un contexte d'exécution et des ressources ouvertes ; le même programme peut être exécuté plusieurs fois.",
        "PID et PPID identifient le processus et sa parenté à un instant donné ; un PID peut être réutilisé après terminaison. Un job Shell peut regrouper plusieurs processus."
      ],
      "observation": "Comparer deux instances d'un programme et l'arbre de parenté ; le nom identique ne suffit pas pour choisir une cible.",
      "additionalSources": [
        "Observer les processus",
        "Contrôler les processus"
      ]
    }
  ],
  [
    "C-P4-02",
    {
      "objective": "Distinguer partage des ressources et contexte propre aux threads.",
      "keyPoints": [
        "Les threads d'un processus partagent notamment son espace virtuel et les descripteurs de fichiers. Chaque thread possède ses propres registres et sa pile.",
        "Plusieurs threads peuvent être exécutés concurremment ; les données partagées nécessitent une synchronisation appropriée."
      ],
      "observation": "Dans une vue détaillée des threads, distinguer l'identité du processus et les identifiants de ses threads. Une hausse du nombre de threads n'indique pas en soi une hausse de performance.",
      "additionalSources": [
        "Observer les processus"
      ]
    }
  ],
  [
    "C-P4-03",
    {
      "objective": "Relier un état de processus à une observation et à une action éventuelle.",
      "keyPoints": [
        "Exécutable (R), attente (S ou D), arrêté (T) et zombie (Z) ne correspondent pas au même mécanisme. Un zombie a déjà terminé.",
        "SIGTERM demande une terminaison, SIGSTOP suspend, SIGCONT reprend ; SIGKILL ne peut pas être intercepté. bg/fg agissent sur les jobs du shell."
      ],
      "observation": "Lire PID, état et parenté avant tout signal. Si Z persiste, observer le parent et son mécanisme de récupération du statut plutôt que tenter de relancer le zombie.",
      "additionalSources": [
        "Contrôler les processus",
        "Observer les processus"
      ]
    }
  ],
  [
    "C-P4-04",
    {
      "objective": "Lire une trace d'appel système et en extraire une preuve.",
      "keyPoints": [
        "openat peut fournir un descripteur, read/write retournent un nombre d'octets ou une erreur ; la fermeture libère la référence correspondante.",
        "Une trace dépend du scénario, des bibliothèques et du noyau. Une erreur peut être prévue par le programme, notamment lors d'une recherche de fichier."
      ],
      "observation": "Pour une lecture refusée, identifier l'appel, le chemin, le retour et le code d'erreur, puis distinguer cause observée et hypothèse.",
      "additionalSources": [
        "Observer les appels système avec strace"
      ]
    }
  ],
  [
    "C-P4-05",
    {
      "objective": "Expliquer ce qui est créé, hérité, remplacé ou récupéré pendant fork-exec-wait.",
      "keyPoints": [
        "fork crée un enfant avec un PID distinct ; le parent voit le PID enfant, l'enfant voit 0. Une erreur de fork ne crée pas d'enfant.",
        "exec réussi conserve le PID mais remplace le programme ; les descripteurs marqués close-on-exec sont fermés. wait récupère la terminaison d'un enfant."
      ],
      "observation": "Suivre une trace simplifiée de shell : création, redirections, exec, puis récupération du statut. Ne pas confondre ces opérations.",
      "additionalSources": [
        "Les descripteurs de fichiers"
      ]
    }
  ],
  [
    "C-P4-06",
    {
      "objective": "Expliquer le lien entre un descripteur de processus, une description ouverte et une ressource.",
      "keyPoints": [
        "Un descripteur est un entier local ; une description ouverte conserve notamment la position de lecture et les indicateurs d'ouverture.",
        "Des descripteurs dupliqués ou hérités peuvent référencer la même description ouverte, tandis que des ouvertures indépendantes peuvent avoir des positions distinctes."
      ],
      "observation": "Observer les descripteurs d'un processus dans /proc/PID/fd (si les droits le permettent), puis interpréter leurs cibles sans assimiler le numéro de descripteur à l'inode.",
      "additionalSources": [
        "Les appels système : interface avec le noyau"
      ]
    }
  ],
  [
    "C-P5-01",
    {
      "objective": "Distinguer nom de fichier, inode et données accessibles.",
      "keyPoints": [
        "Le répertoire fournit une association nom → inode ; un inode contient métadonnées et informations nécessaires à l'accès aux données.",
        "Un couple système de fichiers + inode identifie l'objet ; comparer des numéros provenant de systèmes de fichiers différents ne suffit pas."
      ],
      "observation": "Comparer les métadonnées de deux noms dans le même système de fichiers. Un numéro identique peut indiquer deux liens physiques, pas deux copies indépendantes.",
      "additionalSources": [
        "Les liens"
      ]
    }
  ],
  [
    "C-P5-02",
    {
      "objective": "Prédire un accès selon les identités, les permissions et la traversée.",
      "keyPoints": [
        "Les droits d'un fichier et ceux de ses répertoires parents jouent des rôles distincts ; les classes propriétaire/groupe/autres ne s'additionnent pas librement.",
        "chmod modifie les bits, chown/chgrp les identités ; umask retire des bits du mode demandé à la création (ce n'est pas une soustraction arithmétique)."
      ],
      "observation": "Pour un chemin inaccessible, examiner chaque répertoire traversé avant le mode du fichier final. Vérifier aussi la propriété et le groupe effectifs.",
      "additionalSources": [
        "Le fichier sous Linux"
      ]
    }
  ],
  [
    "C-P5-03",
    {
      "objective": "Prédire la validité des liens après renommage, déplacement ou suppression d'un nom.",
      "keyPoints": [
        "Un lien physique augmente le nombre de noms associés à l'inode ; un lien symbolique pointe vers un chemin et peut être pendant.",
        "Un fichier ouvert peut rester accessible via un descripteur après suppression de son dernier nom ; les données sont libérables quand il n'existe plus de références pertinentes."
      ],
      "observation": "Comparer les numéros d'inodes et les compteurs de liens ; suivre l'état du lien symbolique après disparition de la cible.",
      "additionalSources": [
        "Le fichier sous Linux"
      ]
    }
  ],
  [
    "C-P5-04",
    {
      "objective": "Associer un type de système de fichiers à sa fonction réelle.",
      "keyPoints": [
        "ext4 conserve normalement des données sur un stockage persistant ; tmpfs utilise la mémoire virtuelle et peut recourir au swap.",
        "procfs et sysfs exposent des vues du noyau. lsblk décrit des périphériques bloc, tandis que findmnt ou mount expose des montages."
      ],
      "observation": "Comparer type, source et cible dans une liste de montages. Un répertoire présent ne prouve pas qu'un volume prévu est monté.",
      "additionalSources": [
        "Monter un système de fichiers",
        "Explorer les pseudo-systèmes de fichiers"
      ]
    }
  ],
  [
    "C-P5-05",
    {
      "objective": "Expliquer les effets d'un montage sur la hiérarchie observée.",
      "keyPoints": [
        "Le montage rattache un autre système de fichiers à un répertoire ; son contenu peut masquer le contenu initial du répertoire.",
        "/etc/fstab décrit des montages prévus, mais ne prouve pas leur état réel. Un démontage peut être refusé si des ressources sont encore utilisées."
      ],
      "observation": "Comparer la configuration déclarée et les montages actifs : source, type, cible et options. Ne pas conclure à une perte de fichiers sur la seule apparence du chemin.",
      "additionalSources": [
        "Les systèmes de fichiers"
      ]
    }
  ],
  [
    "C-P5-06",
    {
      "objective": "Lire les interfaces d'observation du noyau sans les modifier.",
      "keyPoints": [
        "procfs est centré sur les informations processus/système ; sysfs représente les objets et relations du noyau ; /dev contient notamment des fichiers spéciaux de périphériques.",
        "Leur contenu dépend de l'état courant et des droits. Certaines interfaces exposent des paramètres modifiables ; consulter ne signifie pas écrire."
      ],
      "observation": "Comparer /proc/self/status avec une information d'interface dans /sys/class/net. Expliquer pourquoi ces contenus peuvent évoluer sans écriture sur un disque ordinaire.",
      "additionalSources": [
        "Les systèmes de fichiers"
      ]
    }
  ],
  [
    "C-P6-01",
    {
      "objective": "Distinguer les régions virtuelles du stockage physique effectivement utilisé.",
      "keyPoints": [
        "Une région virtuelle peut correspondre à du code, des données, une pile, une bibliothèque ou un fichier mappé. Les pages peuvent être présentes ou non.",
        "VSZ concerne la taille virtuelle ; RSS concerne des pages résidentes, dont certaines peuvent être partagées. Ces valeurs ne sont pas interchangeables."
      ],
      "observation": "Lire des régions et permissions dans /proc/PID/maps, puis expliquer pourquoi leur somme ne donne pas mécaniquement la quantité de RAM privée utilisée.",
      "additionalSources": [
        "Observer les ressources du système"
      ]
    }
  ],
  [
    "C-P6-02",
    {
      "objective": "Décomposer une adresse virtuelle en numéro de page et déplacement puis interpréter la traduction.",
      "keyPoints": [
        "Le numéro de page indexe les informations de traduction ; le déplacement à l'intérieur de la page est conservé. Pour 4 Kio, il occupe 12 bits.",
        "Les tables décrivent présence et protections ; la MMU utilise ces informations, et le TLB met en cache des traductions."
      ],
      "observation": "Avec une page virtuelle de 4 Kio et l'adresse 0x1234, identifier la page 1 et l'offset 0x234 ; si un cadre physique est donné, recomposer l'adresse physique.",
      "additionalSources": [
        "La mémoire sous Linux"
      ]
    }
  ],
  [
    "C-P6-03",
    {
      "objective": "Distinguer un défaut de page récupérable d'un accès interdit.",
      "keyPoints": [
        "Un premier accès à une page à la demande peut être traité sans lecture disque, par exemple allocation d'une page anonyme.",
        "Une page liée à un fichier peut devoir être chargée ; un accès violant les permissions peut entraîner un signal. Tous les défauts ne sont pas des erreurs fatales."
      ],
      "observation": "Interpréter une hausse de défauts avec les autres indicateurs, notamment activité disque et type de mémoire ; un compteur seul ne suffit pas au diagnostic.",
      "additionalSources": [
        "Swap et cache mémoire"
      ]
    }
  ],
  [
    "C-P6-04",
    {
      "objective": "Expliquer le partage initial des pages privées et le coût de leurs écritures.",
      "keyPoints": [
        "Après fork, des pages privées sont initialement partageables en lecture ; une écriture peut provoquer un défaut traité par création d'une copie.",
        "exec remplace les régions de l'image du processus. Les zones explicitement partagées ne suivent pas nécessairement le même principe que les pages privées."
      ],
      "observation": "Prédire ce que voit le parent lorsqu'un enfant modifie une variable privée après fork, puis distinguer ce cas d'une zone de mémoire partagée.",
      "additionalSources": [
        "Gestion des pages lors de la création d'un processus"
      ]
    }
  ],
  [
    "C-P6-05",
    {
      "objective": "Interpréter occupation, disponibilité et activité de swap sans fausse alerte.",
      "keyPoints": [
        "Le page cache accélère la lecture des fichiers ; une partie est récupérable. free et /proc/meminfo décrivent des estimations et des catégories distinctes.",
        "Le swap utilisé est un stock ; si/so dans vmstat décrivent une activité. Une pression persistante nécessite plusieurs observations concordantes."
      ],
      "observation": "Comparer MemAvailable et les flux si/so sur une série d'échantillons. Un cache élevé et une quantité de swap non nulle ne constituent pas à eux seuls un incident.",
      "additionalSources": [
        "Observer les ressources du système",
        "Observer les performances du système"
      ]
    }
  ],
  [
    "C-P6-06",
    {
      "objective": "Construire un diagnostic argumenté en confrontant mémoire, CPU et entrées-sorties.",
      "keyPoints": [
        "Comparer la charge moyenne aux CPU logiques et observer les tâches exécutables/attente, l'utilisation CPU et wa ; les moyennes couvrent plusieurs fenêtres temporelles.",
        "sysctl consulte ou modifie certains paramètres du noyau ; une modification temporaire n'est pas forcément persistante. Observer avant de modifier."
      ],
      "observation": "Établir une référence puis observer vmstat, uptime et les processus sur plusieurs instants ; formuler une hypothèse et une mesure qui pourrait la réfuter.",
      "additionalSources": [
        "Observer les performances du système",
        "Paramètres du noyau"
      ]
    }
  ],
  [
    "C-P7-01",
    {
      "objective": "Distinguer configuration locale, routage, résolution de noms et connectivité.",
      "keyPoints": [
        "ip addr expose les interfaces ; ip route décrit les destinations, interfaces et éventuelles passerelles. DNS fournit des informations de résolution indépendantes de la route.",
        "ping teste des réponses ICMP et traceroute montre certains sauts visibles ; filtrage et absence de réponse ne prouvent pas à eux seuls une panne."
      ],
      "observation": "Si une adresse IP répond mais pas un nom, examiner la résolution ; si un nom se résout mais une application ne répond pas, examiner la route et les sockets.",
      "additionalSources": [
        "Linux et les réseaux"
      ]
    }
  ],
  [
    "C-P7-02",
    {
      "objective": "Identifier un point de communication et les limites d'une observation locale.",
      "keyPoints": [
        "Un socket TCP en écoute peut être lié à une adresse précise ou à toutes les interfaces appropriées ; une connexion a des extrémités locales et distantes.",
        "Un service en écoute sur loopback n'est pas nécessairement joignable depuis l'extérieur. SSH dépend d'un service d'écoute, d'une connexion et d'une authentification."
      ],
      "observation": "Dans ss -ltn, repérer l'adresse locale et le port, puis expliquer pourquoi cela ne prouve pas encore une connexion distante réussie.",
      "additionalSources": [
        "Services et administration"
      ]
    }
  ],
  [
    "C-P7-03",
    {
      "objective": "Distinguer état actuel, configuration future et journalisation d'un service.",
      "keyPoints": [
        "systemd supervise des unités et dépendances ; start agit sur l'état courant, enable concerne généralement l'activation lors d'événements futurs.",
        "systemctl status et journalctl -u offrent des observations complémentaires. SSH utilise un service distant : une connexion refusée n'est pas une preuve d'identifiants incorrects."
      ],
      "observation": "Comparer unité active/inactive et configuration enabled/disabled, puis rapprocher l'état des messages de journal au même moment.",
      "additionalSources": [
        "Linux et les réseaux"
      ]
    }
  ],
  [
    "C-P7-04",
    {
      "objective": "Comparer les deux modèles d'isolation et le cycle image-instance.",
      "keyPoints": [
        "Une VM possède généralement un noyau invité ; des conteneurs Linux fonctionnent avec le noyau de l'environnement hôte et des mécanismes d'isolation.",
        "Une image regroupe les éléments nécessaires à l'instance ; un conteneur peut être créé, démarré, arrêté ou supprimé. L'image n'est pas le processus."
      ],
      "observation": "Comparer une liste d'images et une liste de conteneurs : plusieurs instances peuvent référencer la même image tout en ayant des états différents.",
      "additionalSources": [
        "Les invariants de Linux"
      ]
    }
  ],
  [
    "C-P7-05",
    {
      "objective": "Distinguer isolation des vues et contrôle des ressources.",
      "keyPoints": [
        "Les namespaces restreignent certaines vues (PID, réseau, montages) ; les cgroups organisent et peuvent limiter la mémoire ou le CPU d'un groupe.",
        "Ces mécanismes n'impliquent pas une isolation absolue : le noyau et la configuration de sécurité restent déterminants."
      ],
      "observation": "Comparer ce qu'un processus voit depuis deux environnements isolés, puis distinguer une limite de ressources d'une absence de visibilité.",
      "additionalSources": [
        "Les invariants de Linux"
      ]
    }
  ],
  [
    "C-P7-06",
    {
      "objective": "Relier les choix d'un Linux embarqué aux invariants des autres environnements Linux.",
      "keyPoints": [
        "Une cible impose des contraintes de mémoire, stockage, démarrage et maintenance. BusyBox fournit des applets compactes ; Buildroot construit un noyau et un système cible selon la configuration.",
        "Processus, droits, fichiers, mémoire et réseau restent des mécanismes fondamentaux, même lorsque les outils et interfaces visibles diffèrent."
      ],
      "observation": "Comparer par exemple une VM et un système minimal : quelles observations restent accessibles et quelles commandes peuvent manquer ? Justifier les choix à partir des besoins.",
      "additionalSources": [
        "Les invariants de Linux"
      ]
    }
  ]
]);
 window.ECE_CONCEPTS=rows.map(([part,title,source,explanation,example,caution,links],i)=>({id:'C-P'+part+'-'+String(i%6+1).padStart(2,'0'),part,title,source,explanation,example,caution,links,...details['C-P'+part+'-'+String(i%6+1).padStart(2,'0')]}));
})();
