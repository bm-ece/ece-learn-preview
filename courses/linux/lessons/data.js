window.ECE_LINUX_DATA={
  "commands": [
    {
      "part": 0,
      "name": "pwd",
      "desc": "Affiche le répertoire courant.",
      "example": "pwd",
      "tip": "Repère où tu te trouves avant toute opération.",
      "task": "pwd"
    },
    {
      "part": 0,
      "name": "ls",
      "desc": "Liste les fichiers et dossiers ; -l affiche les métadonnées, -a les fichiers cachés.",
      "example": "ls -la /etc",
      "tip": "Un fichier caché commence par un point.",
      "task": "ls -la /etc"
    },
    {
      "part": 0,
      "name": "cd",
      "desc": "Change de répertoire ; .. remonte d’un niveau, ~ désigne le domicile.",
      "example": "cd /var/log",
      "tip": "Le chemin absolu commence par / ; le chemin relatif part du dossier courant.",
      "task": "cd /var/log"
    },
    {
      "part": 0,
      "name": "cp",
      "desc": "Copie un fichier ; -r copie récursivement un répertoire.",
      "example": "cp /etc/hosts hosts.bak",
      "tip": "La copie conserve la source et crée une destination.",
      "task": "cp /etc/hosts hosts.bak"
    },
    {
      "part": 0,
      "name": "mv",
      "desc": "Déplace ou renomme un fichier.",
      "example": "mv hosts.bak sauvegarde.txt",
      "tip": "Attention : un fichier destination peut être remplacé.",
      "task": "mv hosts.bak sauvegarde.txt"
    },
    {
      "part": 0,
      "name": "rm",
      "desc": "Supprime un fichier ; -r supprime un dossier et son contenu.",
      "example": "rm sauvegarde.txt",
      "tip": "En Linux, rm ne passe généralement pas par une corbeille.",
      "task": "rm sauvegarde.txt"
    },
    {
      "part": 0,
      "name": "mkdir",
      "desc": "Crée un répertoire ; -p crée aussi les parents absents.",
      "example": "mkdir -p projets/linux",
      "tip": "Pratique pour préparer une arborescence de TP.",
      "task": "mkdir -p projets/linux"
    },
    {
      "part": 0,
      "name": "touch",
      "desc": "Crée un fichier vide ou met à jour son horodatage.",
      "example": "touch essai.txt",
      "tip": "La commande ne modifie pas le contenu d’un fichier existant.",
      "task": "touch essai.txt"
    },
    {
      "part": 0,
      "name": "cat",
      "desc": "Affiche ou concatène des fichiers texte.",
      "example": "cat /etc/hosts",
      "tip": "Pour de longs fichiers, utiliser plutôt less.",
      "task": "cat /etc/hosts"
    },
    {
      "part": 0,
      "name": "file",
      "desc": "Identifie le type probable d’un fichier en analysant son contenu.",
      "example": "file /etc/hosts",
      "tip": "L’extension seule ne suffit pas à déterminer un type.",
      "task": "file /etc/hosts"
    },
    {
      "part": 0,
      "name": "stat",
      "desc": "Présente les métadonnées : taille, inode, permissions et dates.",
      "example": "stat /etc/hosts",
      "tip": "Distinguer taille du fichier et espace disque occupé.",
      "task": "stat /etc/hosts"
    },
    {
      "part": 0,
      "name": "du",
      "desc": "Mesure l’espace occupé par des fichiers ou dossiers.",
      "example": "du -sh /var/log",
      "tip": "du mesure l’utilisation des fichiers, pas l’espace libre du volume.",
      "task": "du -sh /var/log"
    },
    {
      "part": 0,
      "name": "df",
      "desc": "Affiche l’espace total, utilisé et disponible des systèmes montés.",
      "example": "df -h",
      "tip": "df et du peuvent différer selon les fichiers ouverts ou les réservations.",
      "task": "df -h"
    },
    {
      "part": 0,
      "name": "man",
      "desc": "Ouvre la documentation de référence d’une commande.",
      "example": "man grep",
      "tip": "Les sections de man distinguent commandes, appels système, formats, etc.",
      "task": "man grep"
    },
    {
      "part": 0,
      "name": "--help",
      "desc": "Affiche l’aide rapide intégrée à de nombreuses commandes.",
      "example": "grep --help",
      "tip": "Le support de --help dépend du programme.",
      "task": "grep --help"
    },
    {
      "part": 1,
      "name": "grep",
      "desc": "Filtre les lignes correspondant à un motif ; -i ignore la casse, -n numérote.",
      "example": "grep -i error /var/log/app.log",
      "tip": "grep cherche des lignes, pas des colonnes.",
      "task": "grep -i error /var/log/app.log"
    },
    {
      "part": 1,
      "name": "cut",
      "desc": "Extrait des champs ; -d choisit le séparateur, -f les colonnes.",
      "example": "cut -d: -f1 /etc/passwd",
      "tip": "cut fonctionne bien avec un séparateur simple.",
      "task": "cut -d: -f1 /etc/passwd"
    },
    {
      "part": 1,
      "name": "sort",
      "desc": "Trie les lignes ; -n pour les nombres, -r pour l’ordre inverse.",
      "example": "sort /data/names.txt",
      "tip": "Un tri alphabétique n’est pas un tri numérique.",
      "task": "sort /data/names.txt"
    },
    {
      "part": 1,
      "name": "uniq",
      "desc": "Regroupe les lignes identiques consécutives ; -c compte.",
      "example": "uniq -c /data/names.txt",
      "tip": "Pour compter les occurrences globales, trier avant uniq.",
      "task": "sort /data/names.txt | uniq -c"
    },
    {
      "part": 1,
      "name": "wc",
      "desc": "Compte les lignes (-l), mots (-w) ou octets (-c).",
      "example": "wc -l /var/log/app.log",
      "tip": "wc -l compte les caractères de fin de ligne.",
      "task": "wc -l /var/log/app.log"
    },
    {
      "part": 1,
      "name": "awk",
      "desc": "Traite des enregistrements et colonnes ; $1 est le premier champ.",
      "example": "awk -F: '{print $1}' /etc/passwd",
      "tip": "awk sait aussi effectuer des calculs et des conditions.",
      "task": "awk -F: '{print $1}' /etc/passwd"
    },
    {
      "part": 1,
      "name": "sed",
      "desc": "Transforme un flux ; s/ancien/nouveau/g remplace du texte.",
      "example": "sed 's/ERROR/ALERTE/g' /var/log/app.log",
      "tip": "Sans -i, sed n’écrase pas le fichier source.",
      "task": "sed 's/ERROR/ALERTE/g' /var/log/app.log"
    },
    {
      "part": 1,
      "name": "tee",
      "desc": "Affiche la sortie tout en l’enregistrant dans un fichier.",
      "example": "grep ERROR /var/log/app.log | tee /tmp/errors.log",
      "tip": "tee conserve une copie du flux tout en le laissant continuer.",
      "task": "grep ERROR /var/log/app.log | tee /tmp/errors.log"
    },
    {
      "part": 1,
      "name": "xargs",
      "desc": "Transforme des lignes d’entrée en arguments de commandes.",
      "example": "printf \"alice\\nbob\\n\" | xargs echo",
      "tip": "xargs transforme des éléments reçus sur stdin en arguments.",
      "task": "printf \"alice\\nbob\\n\" | xargs echo"
    },
    {
      "part": 1,
      "name": "pipe |",
      "desc": "Connecte stdout de la commande de gauche à stdin de celle de droite.",
      "example": "grep ERROR /var/log/app.log | wc -l",
      "tip": "stderr ne traverse pas automatiquement un pipe.",
      "task": "grep ERROR /var/log/app.log | wc -l"
    },
    {
      "part": 1,
      "name": "redirection >",
      "desc": "Envoie stdout vers un fichier en le remplaçant.",
      "example": "echo bonjour > message.txt",
      "tip": "L’ancien contenu est écrasé.",
      "task": "echo bonjour > message.txt"
    },
    {
      "part": 1,
      "name": "redirection >>",
      "desc": "Ajoute stdout à la fin d’un fichier.",
      "example": "echo suite >> message.txt",
      "tip": "Utiliser >> pour préserver les lignes existantes.",
      "task": "echo suite >> message.txt"
    },
    {
      "part": 1,
      "name": "redirection 2>",
      "desc": "Redirige stderr (descripteur 2) vers un fichier.",
      "example": "ls /absent 2> erreurs.txt",
      "tip": "stdout (1) et stderr (2) sont deux flux distincts.",
      "task": "ls /absent 2> erreurs.txt"
    },
    {
      "part": 2,
      "name": "shebang #!",
      "desc": "Déclare l’interpréteur d’un script en première ligne.",
      "example": "#!/usr/bin/env bash",
      "tip": "Le shebang ne remplace pas la permission d’exécution.",
      "task": "#!/usr/bin/env bash"
    },
    {
      "part": 2,
      "name": "variables Bash",
      "desc": "Stocke une valeur sans espace autour du signe =.",
      "example": "NOM=Linux; echo \"$NOM\"",
      "tip": "Les guillemets protègent les espaces lors de l’expansion.",
      "task": "NOM=Linux; echo \"$NOM\""
    },
    {
      "part": 2,
      "name": "arguments $1 $@ $#",
      "desc": "Accède aux arguments d’un script : premier, tous, nombre.",
      "example": "echo \"$1\" \"$#\"",
      "tip": "Préférer \"$@\" pour transmettre les arguments sans les fusionner.",
      "task": "echo \"$1\" \"$#\""
    },
    {
      "part": 2,
      "name": "code de retour $?",
      "desc": "Contient le code de sortie de la dernière commande ; 0 signifie succès.",
      "example": "true; echo \"$?\"",
      "tip": "Lire $? immédiatement avant d’exécuter une autre commande.",
      "task": "true; echo \"$?\""
    },
    {
      "part": 2,
      "name": "if / else / test",
      "desc": "Exécute une branche selon le statut d’une condition.",
      "example": "if test -f /etc/hosts; then echo OK; else echo NON; fi",
      "tip": "Les espaces autour des crochets [ ] sont obligatoires.",
      "task": "if test -f /etc/hosts; then echo OK; else echo NON; fi"
    },
    {
      "part": 2,
      "name": "for",
      "desc": "Répète des instructions pour chaque valeur d’une liste.",
      "example": "for x in a b c; do echo \"$x\"; done",
      "tip": "Bien citer les variables pour les noms avec espaces.",
      "task": "for x in a b c; do echo \"$x\"; done"
    },
    {
      "part": 2,
      "name": "while / until",
      "desc": "Répète tant qu’une condition est vraie (while) ou fausse (until).",
      "example": "while false; do echo encore; done",
      "tip": "Éviter les boucles sans condition d’arrêt.",
      "task": "while false; do echo encore; done"
    },
    {
      "part": 2,
      "name": "fonctions",
      "desc": "Regroupe des instructions réutilisables dans un script.",
      "example": "salut(){ echo bonjour; }; salut",
      "tip": "Les variables sont globales sauf si local est utilisé.",
      "task": "salut(){ echo bonjour; }; salut"
    },
    {
      "part": 2,
      "name": "set -e / set -u",
      "desc": "Demande à Bash de sortir sur certaines erreurs et variables non définies.",
      "example": "set -eu",
      "tip": "set -e a des exceptions contextuelles ; tester ses scripts.",
      "task": "set -eu"
    },
    {
      "part": 2,
      "name": "trap",
      "desc": "Déclenche un nettoyage à la réception d’un signal ou à la sortie.",
      "example": "trap 'echo fin' EXIT",
      "tip": "Utile pour supprimer les fichiers temporaires.",
      "task": "trap 'echo fin' EXIT"
    },
    {
      "part": 2,
      "name": "bash -x / set -x",
      "desc": "Affiche les commandes au fur et à mesure de leur exécution.",
      "example": "bash -x script.sh",
      "tip": "Le traçage peut exposer des secrets dans les logs.",
      "task": "bash -x script.sh"
    },
    {
      "part": 2,
      "name": "cron",
      "desc": "Planifie l’exécution répétée d’une tâche via une crontab.",
      "example": "crontab -l",
      "tip": "Les cinq champs représentent minute, heure, jour, mois, jour semaine.",
      "task": "crontab -l"
    },
    {
      "part": 3,
      "name": "ps",
      "desc": "Affiche un instantané des processus et leurs PID.",
      "example": "ps aux",
      "tip": "PID identifie un processus ; PPID son parent.",
      "task": "ps aux"
    },
    {
      "part": 3,
      "name": "top",
      "desc": "Affiche périodiquement la charge CPU et les processus.",
      "example": "top",
      "tip": "La consommation CPU varie dans le temps.",
      "task": "top"
    },
    {
      "part": 3,
      "name": "htop",
      "desc": "Visualise interactivement les processus (si installé).",
      "example": "htop",
      "tip": "htop n’est pas toujours présent par défaut.",
      "task": "htop"
    },
    {
      "part": 3,
      "name": "kill",
      "desc": "Envoie un signal à un processus ; -TERM demande l’arrêt, -KILL le force.",
      "example": "kill -TERM 4242",
      "tip": "SIGKILL ne permet pas au processus de nettoyer ses ressources.",
      "task": "kill -TERM 4242"
    },
    {
      "part": 3,
      "name": "jobs",
      "desc": "Liste les tâches gérées par le shell courant.",
      "example": "jobs",
      "tip": "Un job du shell n’est pas la même chose qu’un service systemd.",
      "task": "jobs"
    },
    {
      "part": 3,
      "name": "bg / fg",
      "desc": "Reprend un job suspendu en arrière-plan ou au premier plan.",
      "example": "fg %1",
      "tip": "Ctrl+Z suspend une tâche interactive.",
      "task": "fg %1"
    },
    {
      "part": 3,
      "name": "fork / exec / wait",
      "desc": "fork crée un processus fils, exec remplace son image, wait attend sa fin.",
      "example": "strace -f -e trace=process /bin/true",
      "tip": "Ce sont des interfaces système, pas des commandes shell ordinaires.",
      "task": "strace -f -e trace=process /bin/true"
    },
    {
      "part": 3,
      "name": "strace",
      "desc": "Trace les appels système et leurs retours.",
      "example": "strace -e trace=file cat /etc/hosts",
      "tip": "Les appels openat, read, write et close expliquent les E/S.",
      "task": "strace -e trace=file cat /etc/hosts"
    },
    {
      "part": 3,
      "name": "signaux Linux",
      "desc": "SIGTERM demande l’arrêt, SIGSTOP suspend, SIGCONT reprend.",
      "example": "kill -STOP 4242",
      "tip": "SIGSTOP et SIGKILL ne sont pas interceptables.",
      "task": "kill -STOP 4242"
    },
    {
      "part": 4,
      "name": "chmod",
      "desc": "Modifie les permissions rwx ; 750 signifie rwx r-x --- .",
      "example": "chmod 750 script.sh",
      "tip": "La permission x sur un dossier permet de le traverser.",
      "task": "chmod 750 script.sh"
    },
    {
      "part": 4,
      "name": "chown",
      "desc": "Change le propriétaire d’un fichier (souvent réservé à root).",
      "example": "sudo chown alice rapport.txt",
      "tip": "Ne pas confondre propriétaire et groupe.",
      "task": "sudo chown alice rapport.txt"
    },
    {
      "part": 4,
      "name": "chgrp",
      "desc": "Change le groupe propriétaire d’un fichier.",
      "example": "chgrp dev rapport.txt",
      "tip": "L’appartenance au groupe conditionne les droits applicables.",
      "task": "chgrp dev rapport.txt"
    },
    {
      "part": 4,
      "name": "umask",
      "desc": "Définit les bits de permission retirés lors des créations.",
      "example": "umask 027",
      "tip": "Pour un fichier, la base habituelle est 666 ; pour un dossier 777.",
      "task": "umask 027"
    },
    {
      "part": 4,
      "name": "ln",
      "desc": "Crée un lien physique ; -s crée un lien symbolique.",
      "example": "ln -s /etc/hosts hosts-link",
      "tip": "Le lien physique partage l’inode ; le lien symbolique référence un chemin.",
      "task": "ln -s /etc/hosts hosts-link"
    },
    {
      "part": 4,
      "name": "mount",
      "desc": "Monte un système de fichiers dans l’arborescence.",
      "example": "mount",
      "tip": "Le montage relie un périphérique ou FS à un point de montage.",
      "task": "mount"
    },
    {
      "part": 4,
      "name": "umount",
      "desc": "Démonte un système de fichiers.",
      "example": "umount /mnt/test",
      "tip": "Le démontage peut échouer si le système est occupé.",
      "task": "umount /mnt/test"
    },
    {
      "part": 4,
      "name": "lsblk",
      "desc": "Affiche les périphériques bloc et leurs partitions.",
      "example": "lsblk -f",
      "tip": "Un disque n’est pas forcément monté.",
      "task": "lsblk -f"
    },
    {
      "part": 4,
      "name": "fstab",
      "desc": "Décrit les montages persistants dans /etc/fstab.",
      "example": "cat /etc/fstab",
      "tip": "Une erreur dans fstab peut gêner le démarrage.",
      "task": "cat /etc/fstab"
    },
    {
      "part": 4,
      "name": "/proc /sys /dev",
      "desc": "Pseudo-systèmes exposant processus, noyau et périphériques.",
      "example": "ls /proc",
      "tip": "Ces chemins ne sont pas des répertoires de données ordinaires.",
      "task": "ls /proc"
    },
    {
      "part": 5,
      "name": "free",
      "desc": "Résume l’utilisation de la RAM et du swap.",
      "example": "free -h",
      "tip": "La colonne available est souvent plus utile que free.",
      "task": "free -h"
    },
    {
      "part": 5,
      "name": "vmstat",
      "desc": "Présente processus, mémoire, swap, E/S et CPU.",
      "example": "vmstat 1 3",
      "tip": "Observer si et so (swap in/out) pour détecter l’activité swap.",
      "task": "vmstat 1 3"
    },
    {
      "part": 5,
      "name": "uptime",
      "desc": "Affiche durée de fonctionnement et charge moyenne.",
      "example": "uptime",
      "tip": "Le load average n’est pas un pourcentage de CPU.",
      "task": "uptime"
    },
    {
      "part": 5,
      "name": "/proc/meminfo",
      "desc": "Expose les statistiques détaillées de mémoire.",
      "example": "cat /proc/meminfo",
      "tip": "MemAvailable estime la RAM disponible pour de nouvelles tâches.",
      "task": "cat /proc/meminfo"
    },
    {
      "part": 5,
      "name": "/proc/cpuinfo",
      "desc": "Expose des informations sur les processeurs logiques.",
      "example": "cat /proc/cpuinfo",
      "tip": "Les champs peuvent varier selon l’architecture.",
      "task": "cat /proc/cpuinfo"
    },
    {
      "part": 5,
      "name": "/proc/PID/maps",
      "desc": "Décrit les régions mémoire virtuelles d’un processus.",
      "example": "cat /proc/self/maps",
      "tip": "Les adresses sont virtuelles, non directement physiques.",
      "task": "cat /proc/self/maps"
    },
    {
      "part": 5,
      "name": "sysctl",
      "desc": "Consulte ou règle des paramètres du noyau.",
      "example": "sysctl vm.swappiness",
      "tip": "Les changements de réglages système peuvent être sensibles.",
      "task": "sysctl vm.swappiness"
    },
    {
      "part": 6,
      "name": "ip addr",
      "desc": "Affiche les interfaces et leurs adresses IP.",
      "example": "ip addr",
      "tip": "Une interface peut être UP sans accès Internet.",
      "task": "ip addr"
    },
    {
      "part": 6,
      "name": "ip route",
      "desc": "Affiche les routes et la passerelle par défaut.",
      "example": "ip route",
      "tip": "Une route par défaut indique où envoyer les destinations inconnues.",
      "task": "ip route"
    },
    {
      "part": 6,
      "name": "ping",
      "desc": "Teste l’accessibilité ICMP et mesure des délais.",
      "example": "ping -c 3 1.1.1.1",
      "tip": "Un ping bloqué ne prouve pas forcément une panne réseau.",
      "task": "ping -c 3 1.1.1.1"
    },
    {
      "part": 6,
      "name": "ss",
      "desc": "Affiche les sockets et ports d’écoute.",
      "example": "ss -tuln",
      "tip": "Un port en écoute ne garantit pas l’accès depuis l’extérieur.",
      "task": "ss -tuln"
    },
    {
      "part": 6,
      "name": "traceroute",
      "desc": "Présente les sauts réseau vers une destination.",
      "example": "traceroute example.org",
      "tip": "Certains routeurs ne répondent pas aux sondes.",
      "task": "traceroute example.org"
    },
    {
      "part": 6,
      "name": "dig",
      "desc": "Interroge le DNS et présente les enregistrements.",
      "example": "dig example.org A",
      "tip": "Le DNS traduit un nom en données, pas seulement en IPv4.",
      "task": "dig example.org A"
    },
    {
      "part": 6,
      "name": "nslookup",
      "desc": "Effectue des requêtes DNS simples.",
      "example": "nslookup example.org",
      "tip": "dig fournit généralement davantage de détails.",
      "task": "nslookup example.org"
    },
    {
      "part": 6,
      "name": "ssh",
      "desc": "Ouvre une session distante chiffrée.",
      "example": "ssh alice@serveur.example",
      "tip": "Les clés SSH permettent une authentification sans mot de passe.",
      "task": "ssh alice@serveur.example"
    },
    {
      "part": 6,
      "name": "systemctl",
      "desc": "Contrôle les unités et services systemd.",
      "example": "systemctl status ssh",
      "tip": "Le nom exact du service varie selon la distribution.",
      "task": "systemctl status ssh"
    },
    {
      "part": 6,
      "name": "journalctl",
      "desc": "Lit les journaux de systemd.",
      "example": "journalctl -u ssh -n 20",
      "tip": "Utiliser -f pour suivre les nouvelles entrées.",
      "task": "journalctl -u ssh -n 20"
    },
    {
      "part": 6,
      "name": "docker",
      "desc": "Gère images et conteneurs lorsque Docker est installé.",
      "example": "docker ps -a",
      "tip": "Un conteneur partage le noyau de l’hôte.",
      "task": "docker ps -a"
    },
    {
      "part": 6,
      "name": "BusyBox",
      "desc": "Regroupe des utilitaires Unix compacts pour systèmes embarqués.",
      "example": "busybox --list",
      "tip": "BusyBox peut offrir moins d’options que les outils GNU.",
      "task": "busybox --list"
    },
    {
      "part": 6,
      "name": "Buildroot",
      "desc": "Génère des images Linux pour systèmes embarqués.",
      "example": "make menuconfig",
      "tip": "Buildroot est un outil de construction, pas un gestionnaire de paquets.",
      "task": "make menuconfig"
    }
  ],
  "parts": [
    {
      "title": "Fondamentaux et architecture Linux",
      "sessions": [
        {
          "title": "Fondamentaux et environnement système",
          "tp": "Activités: Activités guidées de compréhension de l'architecture Linux, d'observation du système et d'exploration de l'environnement utilisateur."
        },
        {
          "title": "Exploration et investigation système",
          "tp": "TP · 1 h 30: Enquête système : établir le profil d'une machine Linux à partir d'observations et d'informations système vérifiables."
        }
      ]
    },
    {
      "title": "Commandes avancées et traitement de données",
      "sessions": [
        {
          "title": "Flux, pipelines et outils Unix classiques",
          "tp": "Activités: Activités guidées de manipulation des flux, de composition de commandes, de traitement de données et de vérification de la fiabilité des résultats."
        },
        {
          "title": "Analyse de données et diagnostic système",
          "tp": "TP · 1 h 30: Analyse d'un journal d'accès web : extraire des informations pertinentes, produire des statistiques fiables et établir un diagnostic d'exploitation."
        }
      ]
    },
    {
      "title": "Scripts shell et automatisation",
      "sessions": [
        {
          "title": "Conception de scripts Bash et automatisation",
          "tp": "Activités: Activités guidées de conception, de paramétrage, de structuration et de sécurisation de scripts Bash, ainsi que d'automatisation de tâches."
        },
        {
          "title": "Automatisation et surveillance système",
          "tp": "TP · 1 h 30: Monitoring système automatisé : concevoir un script robuste de surveillance des ressources, de génération d'alertes et de journalisation des mesures."
        }
      ]
    },
    {
      "title": "Processus et exécution des programmes",
      "sessions": [
        {
          "title": "Processus, appels système et mécanismes d'exécution",
          "tp": "Activités: Activités guidées d'observation, de création et de contrôle des processus, d'analyse de leurs ressources et de traçage des appels système."
        },
        {
          "title": "Investigation et diagnostic des processus",
          "tp": "TP · 1 h 30: Incident d'exploitation : analyser le comportement d'un programme en exécution, identifier les causes d'un dysfonctionnement et établir un diagnostic système argumenté."
        }
      ]
    },
    {
      "title": "Systèmes de fichiers et sécurité des accès",
      "sessions": [
        {
          "title": "Systèmes de fichiers, permissions et contrôle des accès",
          "tp": "Activités: Activités guidées d'analyse des permissions, de manipulation des liens, de montage et de démontage des systèmes de fichiers et d'exploration des interfaces du noyau."
        },
        {
          "title": "Investigation et sécurisation des accès aux fichiers",
          "tp": "TP · 1 h 30: Enquête sur un espace de publication Linux : identifier les causes des dysfonctionnements d'accès aux fichiers, proposer des corrections adaptées et établir un diagnostic argumenté."
        }
      ]
    },
    {
      "title": "Mémoire et observation du système",
      "sessions": [
        {
          "title": "Gestion de la mémoire et observation des ressources",
          "tp": "Activités: Activités guidées d'observation de la mémoire, d'analyse des ressources système, de consultation des paramètres du noyau et d'interprétation des indicateurs de performance."
        },
        {
          "title": "Investigation et diagnostic des performances système",
          "tp": "TP · 1 h 30: Incident de performance : diagnostiquer un système Linux dégradé, identifier les ressources responsables de la dégradation et établir un diagnostic argumenté à partir de mesures vérifiables."
        }
      ]
    },
    {
      "title": "Ouvertures technologiques Linux",
      "sessions": [
        {
          "title": "Réseaux, services et environnements Linux",
          "tp": "Activités: Activités guidées d'exploration des communications réseau, d'administration des services, de manipulation des conteneurs et de découverte des environnements Linux minimalistes."
        },
        {
          "title": "Exploration et diagnostic d'environnements Linux hétérogènes",
          "tp": "TP · 1 h 30: Exploration comparative d'environnements Linux : diagnostiquer leur fonctionnement, identifier leurs mécanismes communs et leurs contraintes spécifiques, et formuler une recommandation technique argumentée."
        }
      ]
    }
  ],
  "alignment": [
    {
      "id": 1,
      "part": 1,
      "section": "Première exploration de votre environnement Linux",
      "subsection": "Se repérer dans l'arborescence",
      "concepts": [
        "C-P1-02",
        "C-P1-06"
      ],
      "objective": "Identifier le répertoire courant avant de résoudre un chemin relatif."
    },
    {
      "id": 2,
      "part": 1,
      "section": "Première exploration de votre environnement Linux",
      "subsection": "Observer les propriétés des fichiers",
      "concepts": [
        "C-P1-02",
        "C-P1-06"
      ],
      "objective": "Distinguer noms, fichiers cachés et métadonnées dans une liste détaillée."
    },
    {
      "id": 3,
      "part": 1,
      "section": "Première exploration de votre environnement Linux",
      "subsection": "Se repérer dans l'arborescence",
      "concepts": [
        "C-P1-02",
        "C-P1-06"
      ],
      "objective": "Naviguer avec des chemins absolus, relatifs et des répertoires parents."
    },
    {
      "id": 4,
      "part": 1,
      "section": "Première exploration de votre environnement Linux",
      "subsection": "Copier, renommer et supprimer",
      "concepts": [
        "C-P1-01",
        "C-P1-02"
      ],
      "objective": "Créer une copie indépendante et choisir sa destination sans écraser un autre fichier."
    },
    {
      "id": 5,
      "part": 1,
      "section": "Première exploration de votre environnement Linux",
      "subsection": "Copier, renommer et supprimer",
      "concepts": [
        "C-P1-01",
        "C-P1-02"
      ],
      "objective": "Distinguer changement de nom, déplacement et copie."
    },
    {
      "id": 6,
      "part": 1,
      "section": "Première exploration de votre environnement Linux",
      "subsection": "Copier, renommer et supprimer",
      "concepts": [
        "C-P1-01",
        "C-P1-03"
      ],
      "objective": "Identifier la cible d'une suppression et vérifier le chemin avant l'opération."
    },
    {
      "id": 7,
      "part": 1,
      "section": "Première exploration de votre environnement Linux",
      "subsection": "Créer un espace de travail contrôlé",
      "concepts": [
        "C-P1-01",
        "C-P1-02"
      ],
      "objective": "Construire une hiérarchie de travail et comprendre le rôle de -p."
    },
    {
      "id": 8,
      "part": 1,
      "section": "Première exploration de votre environnement Linux",
      "subsection": "Premières opérations sur des fichiers",
      "concepts": [
        "C-P1-01",
        "C-P1-02"
      ],
      "objective": "Distinguer création d'un fichier vide et mise à jour des horodatages."
    },
    {
      "id": 9,
      "part": 1,
      "section": "Architecture générale d'un système Linux",
      "subsection": "Exemple guidé : lire un fichier avec cat",
      "concepts": [
        "C-P1-02",
        "C-P1-06"
      ],
      "objective": "Relier la lecture d'un fichier à l'écriture sur la sortie standard et au noyau."
    },
    {
      "id": 10,
      "part": 1,
      "section": "Première exploration de votre environnement Linux",
      "subsection": "Nature et métadonnées",
      "concepts": [
        "C-P1-02",
        "C-P1-06"
      ],
      "objective": "Identifier le contenu réel d'un fichier sans se fier à son extension."
    },
    {
      "id": 11,
      "part": 1,
      "section": "Première exploration de votre environnement Linux",
      "subsection": "Nature et métadonnées",
      "concepts": [
        "C-P1-01",
        "C-P1-02"
      ],
      "objective": "Interpréter inode, taille, droits et horodatages observés."
    },
    {
      "id": 12,
      "part": 1,
      "section": "Première exploration de votre environnement Linux",
      "subsection": "Espace occupé et espace disponible",
      "concepts": [
        "C-P1-01"
      ],
      "objective": "Mesurer l'espace occupé par une arborescence, en distinguant taille apparente et blocs alloués."
    },
    {
      "id": 13,
      "part": 1,
      "section": "Première exploration de votre environnement Linux",
      "subsection": "Espace occupé et espace disponible",
      "concepts": [
        "C-P1-01"
      ],
      "objective": "Lire capacité et espace disponible d'un système de fichiers monté."
    },
    {
      "id": 14,
      "part": 1,
      "section": "Première exploration de votre environnement Linux",
      "subsection": "Savoir rechercher de l'aide",
      "concepts": [
        "C-P1-04",
        "C-P1-06"
      ],
      "objective": "Trouver la syntaxe, les options et les conventions d'une commande via son manuel."
    },
    {
      "id": 15,
      "part": 1,
      "section": "Première exploration de votre environnement Linux",
      "subsection": "Savoir rechercher de l'aide",
      "concepts": [
        "C-P1-04",
        "C-P1-06"
      ],
      "objective": "Utiliser une aide courte pour vérifier les arguments et les options."
    },
    {
      "id": 16,
      "part": 2,
      "section": "Les outils classiques de traitement de texte",
      "subsection": "grep : rechercher des lignes",
      "concepts": [
        "C-P2-04",
        "C-P2-05"
      ],
      "objective": "Filtrer des lignes à partir d'un motif et distinguer correspondance et sortie."
    },
    {
      "id": 17,
      "part": 2,
      "section": "Les outils classiques de traitement de texte",
      "subsection": "cut : extraire des colonnes",
      "concepts": [
        "C-P2-04",
        "C-P2-06"
      ],
      "objective": "Choisir le séparateur et extraire un champ sans supposer un format implicite."
    },
    {
      "id": 18,
      "part": 2,
      "section": "Les outils classiques de traitement de texte",
      "subsection": "sort : trier les données",
      "concepts": [
        "C-P2-02",
        "C-P2-04"
      ],
      "objective": "Différencier tri lexical et numérique avant d'agréger un flux."
    },
    {
      "id": 19,
      "part": 2,
      "section": "Les outils classiques de traitement de texte",
      "subsection": "uniq : supprimer les doublons",
      "concepts": [
        "C-P2-04"
      ],
      "objective": "Regrouper les occurrences adjacentes et comprendre pourquoi un tri est souvent préalable."
    },
    {
      "id": 20,
      "part": 2,
      "section": "Les outils classiques de traitement de texte",
      "subsection": "wc : compter",
      "concepts": [
        "C-P2-01",
        "C-P2-04"
      ],
      "objective": "Choisir la mesure appropriée : lignes, mots ou octets."
    },
    {
      "id": 21,
      "part": 2,
      "section": "awk : traiter des données structurées",
      "subsection": "Valider les champs et regrouper les données",
      "concepts": [
        "C-P2-04",
        "C-P2-05",
        "C-P2-06"
      ],
      "objective": "Filtrer des enregistrements et calculer un indicateur sur des champs structurés."
    },
    {
      "id": 22,
      "part": 2,
      "section": "sed : transformer des flux",
      "subsection": "Rechercher et remplacer",
      "concepts": [
        "C-P2-04",
        "C-P2-05"
      ],
      "objective": "Transformer un flux à l'aide d'un motif et distinguer sortie et modification du fichier."
    },
    {
      "id": 23,
      "part": 2,
      "section": "Composer des traitements",
      "subsection": "Conserver un résultat intermédiaire avec tee",
      "concepts": [
        "C-P2-01",
        "C-P2-04"
      ],
      "objective": "Conserver une preuve intermédiaire tout en poursuivant le traitement du flux."
    },
    {
      "id": 24,
      "part": 2,
      "section": "Composer des traitements",
      "subsection": "xargs : transformer un flux en arguments",
      "concepts": [
        "C-P2-04"
      ],
      "objective": "Distinguer une liste d'arguments d'un flux standard et vérifier les séparateurs."
    },
    {
      "id": 25,
      "part": 2,
      "section": "Les pipelines Unix",
      "subsection": "L'opérateur pipe (|)",
      "concepts": [
        "C-P2-01",
        "C-P2-04"
      ],
      "objective": "Relier stdout d'un processus à stdin du suivant et prévoir les résultats intermédiaires."
    },
    {
      "id": 26,
      "part": 2,
      "section": "Les redirections",
      "subsection": "Rediriger la sortie standard (> et >>)",
      "concepts": [
        "C-P2-01",
        "C-P2-03"
      ],
      "objective": "Rediriger une sortie dans un fichier en comprenant la troncature."
    },
    {
      "id": 27,
      "part": 2,
      "section": "Les redirections",
      "subsection": "Rediriger la sortie standard (> et >>)",
      "concepts": [
        "C-P2-01",
        "C-P2-03"
      ],
      "objective": "Ajouter une sortie à un fichier existant sans tronquer son contenu."
    },
    {
      "id": 28,
      "part": 2,
      "section": "Les redirections",
      "subsection": "Rediriger les erreurs (2>)",
      "concepts": [
        "C-P2-01",
        "C-P2-03"
      ],
      "objective": "Séparer les diagnostics des données et suivre la destination de chaque descripteur."
    },
    {
      "id": 29,
      "part": 3,
      "section": "Structure d'un script Bash",
      "subsection": "Le shebang et le choix de l'interpréteur",
      "concepts": [
        "C-P3-02",
        "C-P3-06"
      ],
      "objective": "Choisir l'interpréteur et distinguer exécution directe et lancement explicite par Bash."
    },
    {
      "id": 30,
      "part": 3,
      "section": "Variables et arguments",
      "subsection": "Expansions et guillemets",
      "concepts": [
        "C-P3-01",
        "C-P3-02",
        "C-P3-04"
      ],
      "objective": "Définir et développer une variable sans perdre les limites des arguments."
    },
    {
      "id": 31,
      "part": 3,
      "section": "Variables et arguments",
      "subsection": "Les arguments de la ligne de commande",
      "concepts": [
        "C-P3-01",
        "C-P3-02"
      ],
      "objective": "Exploiter les arguments positionnels et préserver les arguments contenant des espaces."
    },
    {
      "id": 32,
      "part": 3,
      "section": "Variables et arguments",
      "subsection": "Les codes de retour",
      "concepts": [
        "C-P3-05",
        "C-P3-06"
      ],
      "objective": "Utiliser le statut d'une commande pour décider de la suite d'un traitement."
    },
    {
      "id": 33,
      "part": 3,
      "section": "Contrôle du flux",
      "subsection": "Les conditions",
      "concepts": [
        "C-P3-03",
        "C-P3-06"
      ],
      "objective": "Choisir une branche selon un test et distinguer statut, texte et comparaison."
    },
    {
      "id": 34,
      "part": 3,
      "section": "Contrôle du flux",
      "subsection": "La boucle for",
      "concepts": [
        "C-P3-03",
        "C-P3-04"
      ],
      "objective": "Parcourir une liste explicite sans supposer que le découpage du shell préserve les espaces."
    },
    {
      "id": 35,
      "part": 3,
      "section": "Contrôle du flux",
      "subsection": "Les boucles",
      "concepts": [
        "C-P3-03",
        "C-P3-06"
      ],
      "objective": "Répéter une opération jusqu'à une condition vérifiable et prévoir sa terminaison."
    },
    {
      "id": 36,
      "part": 3,
      "section": "Les fonctions",
      "subsection": "La portée des variables",
      "concepts": [
        "C-P3-04"
      ],
      "objective": "Décomposer un script en fonctions, isoler les variables et distinguer retour et sortie."
    },
    {
      "id": 37,
      "part": 3,
      "section": "Écrire des scripts robustes",
      "subsection": "La configuration de robustesse : set -euo pipefail",
      "concepts": [
        "C-P3-05",
        "C-P3-06"
      ],
      "objective": "Interpréter les effets et limites des options de robustesse."
    },
    {
      "id": 38,
      "part": 3,
      "section": "Écrire des scripts robustes",
      "subsection": "trap",
      "concepts": [
        "C-P3-06"
      ],
      "objective": "Prévoir une action de nettoyage sans traiter tous les signaux comme interceptables."
    },
    {
      "id": 39,
      "part": 3,
      "section": "Écrire des scripts robustes",
      "subsection": "Déboguer un script",
      "concepts": [
        "C-P3-06"
      ],
      "objective": "Observer les expansions et le chemin d'exécution sans confondre trace et correction."
    },
    {
      "id": 40,
      "part": 3,
      "section": "Automatiser avec cron",
      "subsection": "La syntaxe d'une crontab",
      "concepts": [
        "C-P3-02",
        "C-P3-06"
      ],
      "objective": "Planifier une tâche en tenant compte du contexte, des chemins et des journaux."
    },
    {
      "id": 41,
      "part": 4,
      "section": "Observer les processus",
      "subsection": "Afficher les processus avec ps",
      "concepts": [
        "C-P4-01",
        "C-P4-02",
        "C-P4-03"
      ],
      "objective": "Identifier PID, PPID et état à partir d'un instantané de processus."
    },
    {
      "id": 42,
      "part": 4,
      "section": "Observer les processus",
      "subsection": "Suivre l'activité avec top et htop",
      "concepts": [
        "C-P4-02",
        "C-P4-03"
      ],
      "objective": "Observer l'activité de calcul et mémoire dans le temps sans tirer de diagnostic d'une seule mesure."
    },
    {
      "id": 43,
      "part": 4,
      "section": "Observer les processus",
      "subsection": "Suivre l'activité avec top et htop",
      "concepts": [
        "C-P4-02",
        "C-P4-03"
      ],
      "objective": "Repérer les processus et leurs indicateurs dans une vue interactive."
    },
    {
      "id": 44,
      "part": 4,
      "section": "Contrôler les processus",
      "subsection": "Envoyer un signal avec kill",
      "concepts": [
        "C-P4-03",
        "C-P4-05"
      ],
      "objective": "Identifier précisément le processus et choisir un signal approprié à son état."
    },
    {
      "id": 45,
      "part": 4,
      "section": "Contrôler les processus",
      "subsection": "Gérer les jobs du Shell",
      "concepts": [
        "C-P4-01",
        "C-P4-03"
      ],
      "objective": "Distinguer un job de son ou de ses processus et identifier son état."
    },
    {
      "id": 46,
      "part": 4,
      "section": "Contrôler les processus",
      "subsection": "Reprendre un job avec bg et fg",
      "concepts": [
        "C-P4-03"
      ],
      "objective": "Reprendre un job suspendu en arrière-plan ou au premier plan."
    },
    {
      "id": 47,
      "part": 4,
      "section": "Les appels système : interface avec le noyau",
      "subsection": "Le cycle d'exécution d'une commande externe",
      "concepts": [
        "C-P4-01",
        "C-P4-04",
        "C-P4-05"
      ],
      "objective": "Expliquer la création, le remplacement d'image et la récupération du statut d'un enfant."
    },
    {
      "id": 48,
      "part": 4,
      "section": "Observer les appels système avec strace",
      "subsection": "Interpréter une trace",
      "concepts": [
        "C-P4-04",
        "C-P4-06"
      ],
      "objective": "Identifier un appel, ses arguments et son résultat ou code d'erreur."
    },
    {
      "id": 49,
      "part": 4,
      "section": "Contrôler les processus",
      "subsection": "Les principaux signaux",
      "concepts": [
        "C-P4-03",
        "C-P4-05"
      ],
      "objective": "Distinguer terminaison demandée, arrêt et signaux non interceptables."
    },
    {
      "id": 50,
      "part": 5,
      "section": "Permissions et sécurité",
      "subsection": "Modifier les permissions avec chmod",
      "concepts": [
        "C-P5-02"
      ],
      "objective": "Lire et modifier les droits en notation symbolique ou octale selon le type d'objet."
    },
    {
      "id": 51,
      "part": 5,
      "section": "Permissions et sécurité",
      "subsection": "Propriétaire et groupe d'un fichier",
      "concepts": [
        "C-P5-02"
      ],
      "objective": "Distinguer droits et identité du propriétaire et comprendre les autorisations nécessaires."
    },
    {
      "id": 52,
      "part": 5,
      "section": "Permissions et sécurité",
      "subsection": "Propriétaire et groupe d'un fichier",
      "concepts": [
        "C-P5-02"
      ],
      "objective": "Choisir le groupe d'un fichier et en expliquer l'effet sur l'accès."
    },
    {
      "id": 53,
      "part": 5,
      "section": "Permissions et sécurité",
      "subsection": "Permissions à la création : umask",
      "concepts": [
        "C-P5-02"
      ],
      "objective": "Calculer les droits à la création en retirant les bits du masque."
    },
    {
      "id": 54,
      "part": 5,
      "section": "Les liens",
      "subsection": "Choisir entre les deux types de liens",
      "concepts": [
        "C-P5-01",
        "C-P5-03"
      ],
      "objective": "Prédire les effets d'un renommage ou d'une suppression sur chaque type de lien."
    },
    {
      "id": 55,
      "part": 5,
      "section": "Monter un système de fichiers",
      "subsection": "Le principe du montage et le point de montage",
      "concepts": [
        "C-P5-04",
        "C-P5-05"
      ],
      "objective": "Identifier le système de fichiers visible à un point de montage."
    },
    {
      "id": 56,
      "part": 5,
      "section": "Monter un système de fichiers",
      "subsection": "La commande umount",
      "concepts": [
        "C-P5-05"
      ],
      "objective": "Comprendre le retrait d'un montage et l'effet des ressources encore utilisées."
    },
    {
      "id": 57,
      "part": 5,
      "section": "Les systèmes de fichiers",
      "subsection": "Identifier les systèmes de fichiers présents",
      "concepts": [
        "C-P5-04",
        "C-P5-05"
      ],
      "objective": "Distinguer périphérique bloc, système de fichiers et point de montage."
    },
    {
      "id": 58,
      "part": 5,
      "section": "Monter un système de fichiers",
      "subsection": "Le fichier /etc/fstab",
      "concepts": [
        "C-P5-05"
      ],
      "objective": "Interpréter la configuration persistante d'un montage."
    },
    {
      "id": 59,
      "part": 5,
      "section": "Explorer les pseudo-systèmes de fichiers",
      "subsection": "Précautions d'utilisation",
      "concepts": [
        "C-P5-04",
        "C-P5-06"
      ],
      "objective": "Distinguer observations via procfs/sysfs et accès aux fichiers de périphériques."
    },
    {
      "id": 60,
      "part": 6,
      "section": "Observer les ressources du système",
      "subsection": "La commande free",
      "concepts": [
        "C-P6-01",
        "C-P6-05"
      ],
      "objective": "Distinguer total, utilisé, libre et disponible en tenant compte des caches."
    },
    {
      "id": 61,
      "part": 6,
      "section": "Observer les performances du système",
      "subsection": "La commande vmstat",
      "concepts": [
        "C-P6-05",
        "C-P6-06"
      ],
      "objective": "Interpréter les tâches, CPU, entrées-sorties et activité swap sur plusieurs mesures."
    },
    {
      "id": 62,
      "part": 6,
      "section": "Observer les performances du système",
      "subsection": "Comprendre la charge moyenne (load average)",
      "concepts": [
        "C-P6-06"
      ],
      "objective": "Rapporter les moyennes temporelles de charge à la capacité de calcul et aux attentes."
    },
    {
      "id": 63,
      "part": 6,
      "section": "Observer les ressources du système",
      "subsection": "Le fichier /proc/meminfo",
      "concepts": [
        "C-P6-01",
        "C-P6-05"
      ],
      "objective": "Sélectionner les indicateurs du noyau utiles à une question sur la mémoire."
    },
    {
      "id": 64,
      "part": 6,
      "section": "Observer les ressources du système",
      "subsection": "Le fichier /proc/cpuinfo",
      "concepts": [
        "C-P6-06"
      ],
      "objective": "Identifier les ressources CPU visibles sans confondre caractéristiques et utilisation."
    },
    {
      "id": 65,
      "part": 6,
      "section": "Observer les ressources du système",
      "subsection": "La cartographie de l'espace d'adressage",
      "concepts": [
        "C-P6-01",
        "C-P6-02",
        "C-P6-03",
        "C-P6-04"
      ],
      "objective": "Lire les régions virtuelles et leurs permissions sans en déduire la RAM résidente."
    },
    {
      "id": 66,
      "part": 6,
      "section": "Paramètres du noyau",
      "subsection": "Le rôle de sysctl",
      "concepts": [
        "C-P6-06"
      ],
      "objective": "Distinguer consultation, modification temporaire et configuration persistante."
    },
    {
      "id": 67,
      "part": 7,
      "section": "Linux et les réseaux",
      "subsection": "Observer les interfaces réseau (ip addr)",
      "concepts": [
        "C-P7-01"
      ],
      "objective": "Identifier interface, état et adresse IP dans la configuration locale."
    },
    {
      "id": 68,
      "part": 7,
      "section": "Linux et les réseaux",
      "subsection": "Comprendre le routage (ip route)",
      "concepts": [
        "C-P7-01"
      ],
      "objective": "Lire les routes et décider quelle interface ou passerelle est sélectionnée."
    },
    {
      "id": 69,
      "part": 7,
      "section": "Linux et les réseaux",
      "subsection": "Vérifier l'accessibilité d'une machine avec ping",
      "concepts": [
        "C-P7-01",
        "C-P7-02"
      ],
      "objective": "Interpréter une réponse ICMP sans en déduire l'état d'un service applicatif."
    },
    {
      "id": 70,
      "part": 7,
      "section": "Linux et les réseaux",
      "subsection": "Observer les sockets réseau avec ss",
      "concepts": [
        "C-P7-02"
      ],
      "objective": "Distinguer écoute, connexion et accessibilité distante d'un port."
    },
    {
      "id": 71,
      "part": 7,
      "section": "Linux et les réseaux",
      "subsection": "Observer le chemin réseau avec traceroute",
      "concepts": [
        "C-P7-01"
      ],
      "objective": "Observer les sauts visibles et distinguer absence de réponse et interruption réelle."
    },
    {
      "id": 72,
      "part": 7,
      "section": "Linux et les réseaux",
      "subsection": "Interroger un serveur DNS avec dig",
      "concepts": [
        "C-P7-01"
      ],
      "objective": "Interpréter une réponse DNS et distinguer résolution de noms et connectivité."
    },
    {
      "id": 73,
      "part": 7,
      "section": "Linux et les réseaux",
      "subsection": "Effectuer une recherche simple avec nslookup",
      "concepts": [
        "C-P7-01"
      ],
      "objective": "Interroger un nom et observer les adresses renvoyées."
    },
    {
      "id": 74,
      "part": 7,
      "section": "Services et administration",
      "subsection": "Administration distante avec SSH",
      "concepts": [
        "C-P7-02",
        "C-P7-03"
      ],
      "objective": "Distinguer établissement d'une session distante, authentification et service d'écoute."
    },
    {
      "id": 75,
      "part": 7,
      "section": "Services et administration",
      "subsection": "La commande systemctl",
      "concepts": [
        "C-P7-03"
      ],
      "objective": "Distinguer état actuel, démarrage immédiat et activation future d'une unité."
    },
    {
      "id": 76,
      "part": 7,
      "section": "Services et administration",
      "subsection": "Les journaux système (journalctl)",
      "concepts": [
        "C-P7-03"
      ],
      "objective": "Filtrer les événements d'un service et les corréler dans le temps."
    },
    {
      "id": 77,
      "part": 7,
      "section": "Conteneurs",
      "subsection": "Exécuter un conteneur avec Docker",
      "concepts": [
        "C-P7-04",
        "C-P7-05"
      ],
      "objective": "Distinguer image, instance, ressources et isolation du conteneur."
    },
    {
      "id": 78,
      "part": 7,
      "section": "Linux embarqué",
      "subsection": "BusyBox",
      "concepts": [
        "C-P7-06"
      ],
      "objective": "Expliquer le regroupement des utilitaires dans un exécutable compact."
    },
    {
      "id": 79,
      "part": 7,
      "section": "Linux embarqué",
      "subsection": "Buildroot",
      "concepts": [
        "C-P7-06"
      ],
      "objective": "Comprendre la construction ciblée d'un système Linux embarqué."
    }
  ]
};
