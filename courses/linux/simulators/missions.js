// Phase 3.5 — incidents fictifs originaux. Une décision validée débloque
// le relevé suivant ; les expériences restent indépendantes de l'incident.
const DIAGNOSTIC_MISSIONS=[
 {id:'boot-service',title:'Un service absent après redémarrage',brief:'Une station d’analyse a redémarré. L’équipe ne retrouve plus son service de collecte.',goal:'Distinguer démarrage, montage et lancement du service.',steps:[
 ['architecture','Identifier la couche','uname -r : 6.x-demo\nps -p 1 : systemd\ncollecte.service : failed','Le noyau fonctionne et PID 1 existe. Quel contrôle approfondir ?',[
 ['Consulter le journal de collecte.service','Oui. L’espace utilisateur est lancé ; il faut expliquer l’échec du service.'],
 ['Reconfigurer immédiatement le chargeur','Les observations établissent déjà que le noyau et PID 1 ont démarré.'],
 ['Remplacer le noyau','Aucun indice de panne du noyau à ce stade.']],0],
 ['mount-persistence','Suivre la dépendance','journalctl -u collecte.service : /mnt/mesures/entree.csv introuvable\nmountpoint /mnt/mesures : not a mountpoint\nlsblk : volume disponible','Quel correctif correspond à ce contexte ?',[
 ['Autoriser tous les accès au répertoire','Un changement de droits ne rattache pas le volume.'],
 ['Vérifier la source, monter le volume et prévoir son montage au démarrage','Le service dépend d’un volume absent de l’arborescence. Vérifier également l’ordre des dépendances de démarrage.'],
 ['Supprimer le journal','Le journal est une preuve à conserver.']],1],
 ['services','Vérifier le retour','Après montage : /mnt/mesures/entree.csv présent\nsystemctl is-enabled collecte.service : enabled\nsystemctl status : failed (ancien échec)','Comment vérifier le rétablissement ?',[
 ['Considérer enabled comme une preuve de fonctionnement','enabled ne décrit pas l’état courant.'],
 ['Redémarrer toute la station sans contrôle','Un redémarrage global n’est pas nécessaire pour tester le service.'],
 ['Démarrer le service, vérifier active et contrôler une collecte','L’état courant et un essai fonctionnel démontrent le rétablissement dans cet incident.']],2]
 ],result:'La chaîne de démarrage était fonctionnelle. Le montage manquant empêchait le service de trouver son entrée. Le montage, les dépendances et la collecte ont été vérifiés.'},
 {id:'nightly-report',title:'Le rapport de nuit sous-estime les erreurs',brief:'Un traitement planifié doit compter les erreurs de chaque service. Son rapport ne concorde pas avec le journal.',goal:'Relier format, traitement des flux, statut et planification.',steps:[
 ['unix-composition','Qualifier la source','source.csv\n09:00;web;500\n09:01;api;404\n09:02;web;503\nligne incomplète','Quelle préparation permet une agrégation fiable ?',[
 ['Trier uniquement sur la ligne entière','Les heures différentes empêchent de regrouper les services de cette façon.'],
 ['Valider trois champs et un code numérique, puis extraire ou regrouper par service','Le séparateur et la validation excluent les lignes inexploitables.'],
 ['Compter toutes les lignes comme erreurs','La dernière ligne n’est pas un enregistrement valide.']],1],
 ['awk-aggregate','Confronter les comptes','web : 2 erreurs\napi : 1 erreur\nligne incomplète : rejetée','Quel contrôle du rapport confirme sa cohérence ?',[
 ['Somme des occurrences = 3 et un rejet signalé','La somme doit égaler le nombre d’enregistrements valides retenus.'],
 ['Nombre de services = nombre total de réponses','Deux groupes représentent trois occurrences.'],
 ['Somme = 4 en assimilant le rejet à une erreur','Un rejet de format ne prouve pas une réponse 4xx/5xx.']],0],
 ['cron-planner','Expliquer l’interruption','cron : déclenchement confirmé\n/bin/sh: ./bilan.sh: not found\nstatut 127','Comment fiabiliser la prochaine exécution ?',[
 ['Augmenter la fréquence sans changer le script','Le même chemin incorrect pourrait échouer plus souvent.'],
 ['Ignorer 127 et publier le dernier rapport','Un rapport périmé ne prouve pas la réussite.'],
 ['Employer le chemin absolu vérifié, fixer le contexte et journaliser le statut','Le calendrier fonctionne. Il faut corriger le contexte d’exécution et contrôler le résultat.']],2]
 ],result:'La source a été qualifiée, le total des occurrences vérifié et le contexte d’exécution corrigé. Les erreurs de format et d’exécution sont distinguées.'},
 {id:'disk-retained',title:'Espace non libéré après rotation des journaux',brief:'Le journal a été supprimé, mais le volume de données reste presque plein.',goal:'Relier les entrées de répertoire, les descripteurs ouverts et la durée de vie du fichier.',steps:[
 ['filesystem','Identifier l’objet','du /srv/logs : 120 Mio\ndf /srv : 98 % utilisé\nls /srv/logs : ancien.log absent','Quelle hypothèse examiner en priorité dans ce scénario ?',[
 ['Un inode sans nom peut rester référencé par un processus','Un fichier supprimé peut conserver ses blocs tant qu’un descripteur le référence.'],
 ['Tout fichier supprimé libère immédiatement les blocs','La durée de vie dépend aussi des références ouvertes.'],
 ['Le pourcentage disque est une mesure de RAM','df mesure l’espace du système de fichiers.']],0],
 ['pseudo-filesystems','Chercher une preuve','ls -l /proc/321/fd\n7 -> /srv/logs/ancien.log (deleted)\nPID 321 : collecteur','Que révèle le descripteur 7 ?',[
 ['Le fichier reste nommé dans le répertoire','La mention deleted indique que ce nom a été supprimé.'],
 ['Le processus conserve une référence ouverte vers le fichier supprimé','La référence explique pourquoi les données peuvent rester allouées.'],
 ['Le lien est automatiquement une copie de sauvegarde','Ce lien représente un descripteur, pas une sauvegarde ordinaire.']],1],
 ['fd-inheritance','Corriger sans perdre les nouvelles mesures','Le collecteur permet une réouverture documentée du journal. Un autre processus fils a hérité du descripteur.','Quelle stratégie permet de vérifier que l’ancien fichier est réellement libéré ?',[
 ['Ne fermer que le descripteur du parent','Le fils possède encore une référence.'],
 ['Supprimer une seconde fois le nom absent','Le problème concerne les références, pas le nom.'],
 ['Organiser la réouverture et la fermeture de toutes les références, puis recontrôler df','Toutes les références à l’objet doivent être libérées ; vérifier l’espace et la collecte après l’action.']],2]
 ],result:'La suppression du nom a été distinguée de la libération des blocs. Le collecteur et son fils ont relâché les références de manière contrôlée.'},
 {id:'slow-machine',title:'Une station très lente malgré un CPU disponible',brief:'Des traitements ralentissent, alors que le CPU paraît peu utilisé. Des mesures répétées sont disponibles.',goal:'Croiser charge moyenne, ressources, swap et attentes d’entrées-sorties.',steps:[
 ['load-average','Interpréter la charge','4 CPU logiques\nload average : 7.1, 6.2, 4.0\nvmstat : r=1, b=6, us+sy=24 %, wa=46 %','Quelle interprétation est la plus solide ?',[
 ['La charge peut inclure des tâches bloquées ; examiner les E/S','La présence de tâches bloquées et l’attente I/O orientent le diagnostic.'],
 ['Le CPU est forcément utilisé à 177,5 %','La charge moyenne n’est pas un pourcentage CPU.'],
 ['La machine est nécessairement inactive','Les temps d’attente et la charge élevée contredisent cette conclusion.']],0],
 ['page-cache-swap','Distinguer occupation et activité','free : MemAvailable 2,1 Gio\nSwap utilisé : 512 Mio\nvmstat sur 10 relevés : si=0, so=0','Que conclure sur l’activité de swap observée ?',[
 ['Un échange intensif est certain','La quantité occupée ne suffit pas pour l’affirmer.'],
 ['Le swap est occupé, sans transfert détecté pendant ces relevés','La mesure distingue l’occupation historique de l’activité instantanée.'],
 ['Il faut désactiver le swap immédiatement','Aucun diagnostic ne justifie une modification de ce type.']],1],
 ['resources','Cibler la vérification suivante','Activité disque soutenue ; les tâches du scanner sont en état D. CPU non saturé et pas de swap actif.','Quelle action d’investigation est la mieux justifiée ?',[
 ['Modifier le quantum CPU au hasard','Le CPU n’est pas le goulot indiqué par les mesures.'],
 ['Vider les caches pour libérer la RAM','La mémoire disponible et si/so ne montrent pas une pénurie actuelle.'],
 ['Identifier les E/S du scanner et comparer les mesures après réduction contrôlée de sa concurrence','La corrélation des tâches bloquées et du disque motive un test ciblé et réversible.']],2]
 ],result:'Le diagnostic retient une attente d’entrées-sorties comme piste principale, étayée par plusieurs mesures. Il ne déduit pas la saturation CPU de la charge ni la pression mémoire du seul swap occupé.'},
 {id:'access-denied',title:'Une collecte fonctionne à la main mais échoue en service',brief:'Le collecteur lit correctement un fichier depuis la session de l’administrateur, puis échoue sous son compte de service.',goal:'Relier appels système, droits de traversée et moindre privilège.',steps:[
 ['strace-reading','Localiser l’échec','openat(AT_FDCWD, "/srv/donnees/mesure.csv", O_RDONLY) = -1 EACCES\nwrite(2, "lecture refusee", 15) = 15','Quelle piste faut-il vérifier ?',[
 ['Une erreur de résolution DNS','La lecture concerne un chemin local.'],
 ['Les contrôles d’accès sur le chemin et le fichier','EACCES est un refus d’accès, pas la preuve que le fichier est absent.'],
 ['La fin du fichier','openat échoue avant toute lecture.']],1],
 ['paths','Interpréter le chemin','/srv : 755\n/srv/donnees : 700, root:root\nmesure.csv : 644\nservice : UID collecte (non root)','Qu’est-ce qui bloque le service ?',[
 ['Le droit x de traversée sur donnees manque pour collecte','Un fichier 644 peut rester inaccessible si un répertoire parent empêche la recherche.'],
 ['Le fichier doit être exécutable','La lecture d’un fichier ordinaire ne nécessite pas le droit x du fichier.'],
 ['Le nom mesure.csv doit devenir absolu','Le chemin est déjà absolu.']],0],
 ['permissions','Choisir une correction ciblée','Le fichier doit rester lisible uniquement par le groupe collecte et root. Le dossier contient les mesures du service.','Quelle politique de droits convient dans ce modèle ?',[
 ['chmod -R 777 /srv','Cette ouverture donne des droits sans rapport avec le besoin.'],
 ['Exécuter systématiquement le service en root','L’identité privilégiée est disproportionnée pour cette lecture.'],
 ['Attribuer le groupe collecte, donner la traversée au groupe (750) et la lecture du fichier (640), puis retester sous collecte','Les droits sont limités au propriétaire et au groupe autorisé ; le test sous le compte réel est essentiel.']],2]
 ],result:'Le chemin, et non le format du fichier, empêchait la lecture. Une correction ciblée des droits a été choisie et vérifiée avec l’identité du service.'},
 {id:'container-unavailable',title:'Un service conteneurisé indisponible',brief:'Une application de collecte est dans un conteneur arrêté. Son image est toujours disponible.',goal:'Distinguer cycle de vie, données, limites et état réseau.',steps:[
 ['lifecycle','Comprendre l’arrêt','docker ps -a : collecte Exited (0)\nImage : collecte:1 disponible\nDernier journal : programme principal terminé','Quel diagnostic est cohérent ?',[
 ['La fin du processus principal a arrêté le conteneur','Une image disponible ne suffit pas à maintenir une instance en cours d’exécution.'],
 ['L’image a été supprimée','Elle figure toujours dans la liste.'],
 ['Un namespace PID garantit que le conteneur continue indéfiniment','L’isolation n’empêche pas la fin du processus principal.']],0],
 ['containers','Vérifier les ressources','Hôte : 8 CPU\nquota A : 50 % d’un cœur\nPID namespace : isolé','Quelle modification cible directement la limite CPU si la mesure confirme un quota trop contraignant ?',[
 ['Partager le namespace PID de l’hôte','La visibilité des PID ne change pas le quota.'],
 ['Ajuster le quota cgroup de manière mesurée','Le quota régit le plafond de consommation CPU dans ce modèle.'],
 ['Supprimer l’image','Cela ne constitue pas un réglage CPU.']],1],
 ['network','Confirmer la disponibilité','Après relance : conteneur Running\nss dans le conteneur : LISTEN 0.0.0.0:8080\nPublication de port sur l’hôte : non configurée','Quel contrôle reste nécessaire pour un accès depuis l’extérieur ?',[
 ['Se fier uniquement à Running','L’état du conteneur ne prouve pas l’accès au service.'],
 ['Augmenter la mémoire de l’hôte sans indice','La mesure concerne l’exposition réseau.'],
 ['Vérifier la publication du port et le filtrage, puis tester depuis le client autorisé','Une écoute dans le conteneur ne garantit pas la joignabilité depuis le réseau externe.']],2]
 ],result:'La fin du processus principal, le quota CPU et la disponibilité du service sont des problèmes distincts. Pour les mesures à conserver, prévoir un stockage persistant extérieur à la couche du conteneur.'},
 {id:'embedded-transfer',title:'Déploiement d’un capteur Linux embarqué',brief:'Une équipe prépare une nouvelle image pour un capteur ARM doté d’un stockage limité. Le déploiement distant doit être vérifié.',goal:'Relier construction de l’image, scripts et confiance SSH.',steps:[
 ['embedded-linux','Respecter les contraintes','Budget flash : 16 Mio (modèle)\nNoyau : 8 ; capteur : 3 ; BusyBox : 2 ; utilitaires séparés : 14\nOutils réseau additionnels non requis dans l’image','Quelle composition respecte le budget ?',[
 ['Noyau + utilitaires complets + capteur (25 Mio)','La somme dépasse le budget de 9 Mio.'],
 ['Noyau + BusyBox + capteur (13 Mio), pour cible ARM','Le modèle donne une marge de 3 Mio et une architecture adaptée.'],
 ['BusyBox + capteur sans noyau','BusyBox n’est pas un noyau.']],1],
 ['bash-debug','Garantir un statut exploitable','Le script d’assemblage crée un répertoire temporaire. Une étape échoue ; le script doit nettoyer sa ressource sans masquer l’échec.','Quelle stratégie est appropriée ?',[
 ['Prévoir un nettoyage EXIT, conserver le statut d’échec et tracer au besoin','Le nettoyage et la gestion du statut ont des rôles indépendants.'],
 ['Forcer exit 0 quelle que soit l’erreur','Cela masque l’échec au système d’automatisation.'],
 ['Activer uniquement set -x, ce qui corrige les erreurs','La trace explique l’exécution mais ne répare pas les erreurs.']],0],
 ['ssh-session','Sécuriser la vérification distante','TCP accessible via la passerelle d’administration\nEmpreinte de la clé d’hôte : différente de la valeur connue','Quelle décision prendre avant la session ?',[
 ['Accepter toute nouvelle clé sans vérification','Une empreinte différente peut indiquer une autre machine ou une interception.'],
 ['Continuer avec la clé utilisateur et ignorer la clé d’hôte','L’authentification de l’utilisateur ne vérifie pas l’identité du serveur.'],
 ['Interrompre, vérifier l’empreinte par un canal indépendant auprès de l’administrateur, puis reprendre seulement si elle est authentique','Le contrôle indépendant de la clé d’hôte préserve la confiance avant la connexion.']],2]
 ],result:'Le budget et l’architecture ont été vérifiés dans le modèle. Le script signale correctement ses échecs et le déploiement distant reste conditionné à la vérification de l’identité de la passerelle.'}
];
const missionById=id=>DIAGNOSTIC_MISSIONS.find(m=>m.id===id);
const missionRuns={};
const missionRun=id=>missionRuns[id]??={step:0,choice:null,passed:false,finished:false};
function missionAnswer(id,choice){
 const m=missionById(id);if(!m)return false;
 const r=missionRun(id),step=m.steps[r.step];
 if(r.finished||r.passed||!Number.isInteger(choice)||!step[4][choice])return false;
 r.choice=choice;r.passed=choice===step[5];save();return r.passed;
}
function missionNext(id){
 const m=missionById(id),r=missionRun(id);if(!m||!r.passed||r.finished)return false;
 if(r.step===m.steps.length-1){r.finished=true;state.missionDone.add(id);}
 else{r.step++;r.choice=null;r.passed=false;}
 save();return true;
}
function restoreMissionRuns(data){
 for(const [id,r] of Object.entries(data&&typeof data==='object'?data:{})){
  const m=missionById(id);
  if(!m||!r||!Number.isInteger(r.step)||r.step<0||r.step>=m.steps.length)continue;
  const step=m.steps[r.step],choice=Number.isInteger(r.choice)&&r.choice>=0&&r.choice<step[4].length?r.choice:null,passed=choice===step[5];
  missionRuns[id]={step:r.step,choice,passed,finished:r.finished===true&&passed&&r.step===m.steps.length-1&&state.missionDone.has(id)};
 }
}
function missionView(){
 const m=missionById(state.mission)||DIAGNOSTIC_MISSIONS[0],r=missionRun(m.id),[sim,title,evidence,prompt,choices]=m.steps[r.step];
 const domainList=m=>[...new Set(m.steps.map(([id])=>SIMULATORS.find(s=>s.id===id).part))].sort().map(p=>'P'+p).join(' · ');
 return '<div class="hero sim-hero"><h1>Missions de diagnostic</h1><p class="muted">Résoudre des incidents fictifs en croisant plusieurs mécanismes Linux et en justifiant chaque décision.</p><div class="actions"><button data-nav="sim">← Simulateurs</button><span class="tag">'+state.missionDone.size+'/'+DIAGNOSTIC_MISSIONS.length+' missions réussies</span></div><div class="sim-nav" role="group" aria-label="Choisir une mission">'+DIAGNOSTIC_MISSIONS.map(x=>'<button data-mission="'+x.id+'" class="sim-nav-item '+(x.id===m.id?'selected':'')+'" aria-pressed="'+(x.id===m.id)+'"><span class="sim-domain">'+domainList(x)+(state.missionDone.has(x.id)?' · Réussie':'')+'</span><strong>'+esc(x.title)+'</strong><span class="sim-nav-desc">'+esc(x.brief)+'</span></button>').join('')+'</div></div><section class="card mission-panel" aria-label="'+esc(m.title)+'"><div class="sim-panel-head"><div><h2>'+esc(m.title)+'</h2><p class="muted">'+esc(m.brief)+'</p></div><button data-mission-retry="1">Recommencer</button></div><p class="sim-goal"><strong>Objectif :</strong> '+esc(m.goal)+'</p><ol class="mission-steps" aria-label="Étapes de la mission">'+m.steps.map((s,i)=>'<li class="'+(r.finished||i<r.step?'completed':i===r.step?'current':'')+'" '+(!r.finished&&i===r.step?'aria-current="step"':'')+'><span>'+ (i+1)+'</span>'+esc(s[1])+'</li>').join('')+'</ol>'+(r.finished?'<div class="sim-learning"><h3>✓ Mission réussie</h3><p>'+esc(m.result)+'</p><p class="muted">La réussite de cette mission est enregistrée localement.</p><div class="actions"><button data-nav="missions" data-mission-next-list="1">Choisir une autre mission</button></div></div>':'<div class="sim-learning"><h3>Étape '+(r.step+1)+' / '+m.steps.length+' · '+esc(title)+'</h3><p class="muted small">Relevé fictif</p><pre class="code mission-evidence">'+esc(evidence)+'</pre><p><strong>'+esc(prompt)+'</strong></p><div class="sim-answer-list" role="group" aria-label="Décisions possibles">'+choices.map(([choice],i)=>'<button data-mission-answer="'+i+'" aria-pressed="'+(r.choice===i)+'" class="'+(r.choice===i?'selected':'')+'" '+(r.passed?'disabled':'')+'>'+esc(choice)+'</button>').join('')+'</div><p role="status" class="sim-feedback '+(r.passed?'sim-good':r.choice!==null?'sim-error':'muted')+'">'+(r.choice===null?'Analyse les indices avant de choisir une décision.':(r.passed?'✓ Décision cohérente. ':'À revoir. ')+esc(choices[r.choice][1]))+'</p><div class="actions"><button data-mission-sim="'+sim+'">Expérimenter : '+esc(SIMULATORS.find(s=>s.id===sim).title)+' →</button>'+(r.passed?'<button class="primary" data-mission-advance="1">'+(r.step===m.steps.length-1?'Voir le bilan':'Relevé suivant →')+'</button>':'')+'</div></div>')+'<p class="sim-note muted small">Scénario à réponses raisonnées, sans action ni commande sur une machine réelle. Les relevés décrivent un incident indépendant des simulateurs de révision.</p></section>';
}
