// Phase 4 — ateliers d'application originaux, un par domaine. Les relevés et
// fichiers sont fictifs ; aucune commande ni connexion réelle n'est exécutée.
// [objectif, consigne, indice, commande de référence, type de contrôle, attendu]
const LAB_PROJECTS=[
 {title:'Établir un profil système',brief:'Un collègue reprend une machine de formation. Constitue un dossier d’observations reproductible, sans modifier la configuration.',deliverable:'Un dossier d’enquête avec une copie de la configuration et ses métadonnées.',refs:['C-P1-01','C-P1-02','C-P1-06'],
 steps:[
 ['Identifier le compte','Affiche l’identité du compte courant, avec son UID et ses groupes.','L’identité du compte est différente de celle de la machine.','id','out','uid=1000(student)'],
 ['Préparer le dossier','Crée le dossier /home/student/enquete, en conservant les répertoires existants.','Utilise mkdir et un chemin absolu.','mkdir -p /home/student/enquete','dir','/home/student/enquete'],
 ['Conserver une preuve','Copie /etc/passwd dans /home/student/enquete/comptes.txt sans modifier l’original.','Une copie n’est pas un déplacement.','cp /etc/passwd /home/student/enquete/comptes.txt','copy',['/etc/passwd','/home/student/enquete/comptes.txt']],
 ['Inspecter la copie','Affiche les métadonnées du fichier comptes.txt situé dans le dossier d’enquête.','La commande stat fournit notamment les métadonnées de l’objet.','stat /home/student/enquete/comptes.txt','out','Fichier : /home/student/enquete/comptes.txt']
 ],question:'Que démontre ce dossier d’enquête ?',choices:['Il prouve que tous les services sont opérationnels.','Il conserve des observations sur l’identité Unix et un fichier de configuration, sans prouver l’état complet du système.','Il permet de connaître précisément toutes les permissions effectives de la machine.'],correct:1,reason:'Les observations sont ciblées : identité Unix, copie et métadonnées. Un diagnostic complet exige d’autres relevés.'},
 {title:'Analyser les erreurs HTTP',brief:'Un rapport signale des échecs HTTP 500. Qualifie la source Apache, conserve les événements et détermine les clients concernés.',deliverable:'Un fichier contenant les lignes HTTP 500 et un décompte vérifiable.',refs:['C-P2-01','C-P2-04','C-P2-06'],
 steps:[
 ['Examiner la source','Affiche le contenu du journal Apache /var/log/access.log.','Commence par observer le format avant de construire ton filtre.','cat /var/log/access.log','out','GET /api HTTP/1.1'],
 ['Conserver les erreurs','Filtre les lignes portant le code 500 dans ce jeu de données et enregistre-les dans /home/student/erreurs-http.log.','Associe grep, un motif entouré d’espaces et une redirection de stdout.',"grep ' 500 ' /var/log/access.log > /home/student/erreurs-http.log",'lines',['/home/student/erreurs-http.log','/var/log/access.log',' 500 ']],
 ['Compter les erreurs','Compte les lignes du fichier filtré ; conserve bien le nom du fichier dans la commande.','wc -l compte les fins de ligne.','wc -l /home/student/erreurs-http.log','out','2 /home/student/erreurs-http.log'],
 ['Regrouper les clients','Extrais le premier champ de chaque ligne filtrée, trie puis compte les occurrences par adresse.','Compose awk, sort et uniq -c avec des tubes.',"awk '{print $1}' /home/student/erreurs-http.log | sort | uniq -c",'out','2 192.0.2.11']
 ],question:'Quelle interprétation est défendable ?',choices:['192.0.2.11 a nécessairement provoqué la panne.','Le serveur a rejeté toutes les requêtes.','Deux réponses 500 correspondent à cette adresse dans le journal ; la cause est encore inconnue.'],correct:2,reason:'Une association dans les journaux ne prouve pas une causalité. Il faut confronter d’autres sources et la chronologie.'},
 {title:'Construire une collecte de supervision',brief:'Prépare des mesures réutilisables avant l’automatisation d’un script de surveillance.',deliverable:'Un fichier de collecte combinant mémoire et charge.',refs:['C-P3-01','C-P3-02','C-P3-06'],
 steps:[
 ['Créer un relevé','Enregistre la sortie de free -h dans /home/student/mesures.txt.','La redirection > crée ou remplace le fichier.','free -h > /home/student/mesures.txt','contains',['/home/student/mesures.txt','available','Mem:']],
 ['Compléter le relevé','Ajoute la sortie de uptime au même fichier sans effacer la première mesure.','Utilise la redirection qui ajoute à la fin.','uptime >> /home/student/mesures.txt','contains',['/home/student/mesures.txt','Mem:','load average:']],
 ['Vérifier le livrable','Relis le fichier complet.','Le contenu doit montrer les deux observations.','cat /home/student/mesures.txt','outAll',['Mem:','load average:']],
 ['Préparer une archive','Copie le relevé dans /home/student/mesures-reference.txt.','Conserve le relevé initial avant de modifier le script.','cp /home/student/mesures.txt /home/student/mesures-reference.txt','copy',['/home/student/mesures.txt','/home/student/mesures-reference.txt']]
 ],question:'La collecte fonctionne dans le terminal. Que faut-il encore vérifier avant son automatisation ?',choices:['Les chemins, l’environnement, les erreurs, le seuil d’alerte et le contexte cron.','Uniquement la couleur du terminal.','Rien : un lancement manuel valide toutes les exécutions futures.'],correct:0,reason:'L’automatisation exige des chemins et statuts contrôlés, des seuils justifiés et des tests dans le contexte de planification. Ici, on prépare les données ; aucun script cron réel n’est installé.'},
 {title:'Enquêter sur un agent défaillant',brief:'Un agent d’exploitation a échoué. Utilise un relevé de processus et une trace système synthétique pour retrouver une cause plausible.',deliverable:'Un relevé des processus et deux indices de la trace.',refs:['C-P4-01','C-P4-03','C-P4-04'],
 fixture:{'/data/agent.trace':{text:'openat(AT_FDCWD, "/srv/agent.conf", O_RDONLY) = -1 EACCES (Permission denied)\nwrite(2, "configuration inaccessible", 26) = 26\nexit_group(1) = ?\n'}},
 steps:[
 ['Conserver la liste des processus','Enregistre le relevé pédagogique de ps dans /home/student/processus.txt.','Le relevé simulé contient PID et PPID ; sur Linux, ps -eo pid,ppid,stat,comm rend ces colonnes explicites.','ps > /home/student/processus.txt','contains',['/home/student/processus.txt','PPID','COMMAND']],
 ['Observer la trace','Affiche /data/agent.trace.','Il s’agit d’un relevé fictif déjà produit, pas d’une exécution de strace.','cat /data/agent.trace','out','openat'],
 ['Repérer le refus','Isole les lignes contenant EACCES dans ce relevé.','Cherche le nom symbolique de l’erreur Linux.','grep EACCES /data/agent.trace','out','EACCES'],
 ['Repérer la terminaison','Isole la ligne exit_group de la trace.','La trace contient le statut passé à la terminaison.','grep exit_group /data/agent.trace','out','exit_group(1)']
 ],question:'Quel diagnostic est le mieux étayé par la trace ?',choices:['Le programme a été nécessairement tué par SIGKILL.','L’ouverture du fichier de configuration est refusée et le programme se termine avec un statut non nul.','Le processus a obligatoirement subi un défaut de page.'],correct:1,reason:'EACCES et exit_group(1) sont deux observations cohérentes. Elles motivent la vérification des droits et du chemin, sans établir à elles seules la configuration complète.'},
 {title:'Vérifier un espace de publication',brief:'Un document est déclaré inaccessible. Étudie un relevé de droits, une configuration de montage et un fichier de référence avant de proposer une correction.',deliverable:'Des preuves sur le chemin, les droits et le montage.',refs:['C-P5-02','C-P5-04','C-P5-05'],
 fixture:{'/data/publication-droits.txt':{text:'drwxr-x--- root editeurs /srv/publication\n-rw-r--r-- root editeurs /srv/publication/document.txt\nCompte lecteur : student (hors groupe editeurs)\n'}},
 steps:[
 ['Lire les droits relevés','Affiche /data/publication-droits.txt.','Examine le répertoire parent autant que le fichier.','cat /data/publication-droits.txt','outAll',['drwxr-x---','-rw-r--r--']],
 ['Isoler la preuve du chemin','Sélectionne la ligne du répertoire qui bloque la traversée.','Les droits de répertoire commencent par d.','grep ^d /data/publication-droits.txt','out','drwxr-x---'],
 ['Observer les montages prévus','Affiche /etc/fstab.','Une configuration persistante ne prouve pas que le montage est actuellement actif.','cat /etc/fstab','out','tmpfs'],
 ['Comparer avec les montages actifs','Affiche les montages dans le terminal pédagogique.','Utilise mount sans argument ; le relevé est fictif.','mount','out','ext4']
 ],question:'Pourquoi un fichier lisible pour les autres peut-il rester inaccessible ?',choices:['Un droit r sur le fichier garantit toujours son accès.','Tout fichier est inaccessible tant que le disque est plein.','Le compte doit aussi pouvoir traverser tous les répertoires du chemin ; ici le parent n’accorde pas x aux autres.'],correct:2,reason:'Le droit de recherche x du répertoire parent est nécessaire. Le relevé n’autorise pas à modifier les droits réels : on propose une correction ciblée à vérifier sur la machine.'},
 {title:'Confronter les preuves de performance',brief:'Une station est lente. Compare les relevés de référence et d’incident pour distinguer l’occupation de la RAM d’une activité de swap.',deliverable:'Les indices MemAvailable et les mesures de transfert du scénario dégradé.',refs:['C-P6-03','C-P6-05','C-P6-06'],
 fixture:{'/data/memoire-reference.txt':{text:'MemTotal: 8192000 kB\nMemFree: 512000 kB\nMemAvailable: 5242880 kB\nSwapFree: 2097152 kB\n'},'/data/memoire-incident.txt':{text:'MemTotal: 8192000 kB\nMemFree: 98304 kB\nMemAvailable: 143360 kB\nSwapFree: 524288 kB\n'},'/data/vmstat-incident.txt':{text:'r b swpd free si so us sy id wa\n1 3 1572864 98304 320 460 12 8 50 30\n1 4 1573120 96000 280 520 11 9 48 32\n'}},
 steps:[
 ['Qualifier la référence','Affiche MemAvailable dans /data/memoire-reference.txt.','MemAvailable estime la mémoire disponible pour démarrer de nouvelles applications sans swap supplémentaire.','grep MemAvailable /data/memoire-reference.txt','out','5242880'],
 ['Qualifier l’incident','Extrais MemAvailable dans /data/memoire-incident.txt.','Compare la même grandeur dans les deux relevés.','grep MemAvailable /data/memoire-incident.txt','out','143360'],
 ['Observer les transferts','Affiche les deux mesures de /data/vmstat-incident.txt.','Les colonnes si et so renseignent les transferts de swap.','cat /data/vmstat-incident.txt','outAll',['320 460','280 520']],
 ['Conserver une preuve','Copie le relevé vmstat dans /home/student/preuve-performance.txt.','Conserve les valeurs d’origine pour la restitution.','cp /data/vmstat-incident.txt /home/student/preuve-performance.txt','copy',['/data/vmstat-incident.txt','/home/student/preuve-performance.txt']]
 ],question:'Quelle hypothèse les relevés soutiennent-ils le mieux ?',choices:['Une pression mémoire avec transferts de swap mérite une investigation complémentaire.','Le CPU est forcément saturé.','La seule présence de swap prouve un défaut matériel.'],correct:0,reason:'MemAvailable diminue fortement et si/so sont non nuls sur deux échantillons. Ce faisceau d’indices oriente vers une pression mémoire, sans exclure d’autres causes.'},
 {title:'Vérifier un service réseau',brief:'Un service SSH est annoncé inaccessible depuis un poste distant. Contrôle les interfaces, la route, les sockets et l’état du service sur l’hôte fictif.',deliverable:'Quatre observations locales et une conclusion prudente sur l’accès distant.',refs:['C-P7-01','C-P7-02','C-P7-03'],
 steps:[
 ['Examiner les interfaces','Affiche la configuration des interfaces IP.','Observe l’adresse et l’état de eth0.','ip addr','out','eth0'],
 ['Examiner la route','Affiche la table de routage.','Distingue route par défaut et réseau connecté.','ip route','out','default via'],
 ['Examiner l’écoute','Affiche les sockets TCP/UDP en écoute, sans résolution de noms.','Le contrôle ss porte sur cet hôte fictif.','ss -tuln','outAll',['LISTEN','0.0.0.0:22']],
 ['Vérifier le service','Examine l’état du service ssh dans le gestionnaire systemd.','Vérifie l’état actif dans le relevé.','systemctl status ssh','out','Active: active (running)']
 ],question:'Le service est actif et un socket écoute. Peut-on garantir une connexion depuis n’importe quel poste distant ?',choices:['Oui, l’état actif suffit.','Non, il reste notamment à vérifier le trajet, le filtrage et les conditions d’authentification.','Oui, la route par défaut autorise toutes les connexions entrantes.'],correct:1,reason:'Écoute locale, routage, filtrage et authentification sont des contrôles distincts. Aucune connexion réseau réelle n’a été effectuée.'}
];

const projectRuns={};
const projectRun=i=>projectRuns[i]??=(newLabRun(LAB_PROJECTS[i].fixture));
function restoreProjectRuns(data){
 restoreLabRuns(data,projectRuns,i=>LAB_PROJECTS[i].steps.length);
}
// Les étapes demandent une commande pertinente ET la preuve attendue.
// Les sorties de echo/printf, les séquences masquant un échec et les artefacts
// sans rapport ne valident pas une étape.
function projectEvidence(step,r,run){
 const kind=step[4],want=step[5],file=p=>run.fs[p]?.dir?undefined:run.fs[p]?.text;
 if(r.status!==0||r.error)return false;
 const matches=(value,expected)=>typeof value==='string'&&value.replace(/\s+/g,' ').includes(String(expected).replace(/\s+/g,' '));
 if(kind==='out')return matches(r.out,want);
 if(kind==='outAll')return want.every(v=>matches(r.out,v));
 if(kind==='dir')return run.fs[want]?.dir===true;
 if(kind==='contains')return want.slice(1).every(v=>matches(file(want[0]),v));
 if(kind==='copy'){
  const original=LAB_PROJECTS[state.lab]?.fixture?.[want[0]]?.text??initialFS[want[0]]?.text;
  return typeof file(want[0])==='string'&&file(want[0])===file(want[1])&&(original===undefined||file(want[0])===original);
 }
 if(kind==='lines'){
  const source=initialFS[want[1]]?.text||'';
  const lines=source.split('\n').filter(l=>l.includes(want[2])).join('\n')+'\n';
  return file(want[0])===lines&&lines.trim()!=='';
 }
 return false;
}
function submitLabProject(cmd){
 const i=state.lab,p=LAB_PROJECTS[i],run=projectRun(i);
 if(run.step>=p.steps.length||!String(cmd).trim())return;
 const step=p.steps[run.step],result=executeInLab(run,cmd,step[3]);
 if(result.relevant&&projectEvidence(step,result,run)){
  run.step++;
  appendLabLog(run,'✓ Preuve validée : '+step[0]+'.\n');
 }else appendLabLog(run,'↳ La commande ou la preuve ne correspond pas encore à cet objectif. Vérifie le chemin, le traitement et la sortie.\n');
 save();render();
}
function answerLabProject(i,choice){
 const p=LAB_PROJECTS[i],run=projectRun(i);
 if(run.step!==p.steps.length||run.choice===p.correct||!Number.isInteger(choice)||!p.choices[choice])return false;
 run.choice=choice;
 if(choice===p.correct)state.labProjectDone.add(i);
 save();render();return choice===p.correct;
}
function resetLabProject(i){
 projectRuns[i]=newLabRun(LAB_PROJECTS[i].fixture);save();render();
}
function exportLabProject(){
 const i=state.lab,p=LAB_PROJECTS[i],r=projectRun(i);
 const report=['ECE Learn Linux — atelier d’application P'+(i+1),p.title,p.deliverable,'Simulation locale, non notée.','Étapes validées : '+r.step+'/'+p.steps.length,...p.steps.map((s,n)=>(n<r.step?'✓ ':'– ')+s[0]),'Restitution : '+(r.choice===p.correct?p.reason:'Non validée'),'', 'Extrait du terminal (10 000 derniers caractères) :',r.log].join('\n');
 download('ece-linux-atelier-p'+(i+1)+'.txt',report);
}
function labProjectView(){
 const i=state.lab,p=LAB_PROJECTS[i],r=projectRun(i),step=p.steps[r.step],complete=r.step===p.steps.length&&r.choice===p.correct,total=p.steps.length+1,done=r.step+(complete?1:0);
 return '<div class="hero"><div class="eyebrow">P'+(i+1)+' · ATELIER D’APPLICATION</div><h1>'+esc(p.title)+'</h1><p class="muted">'+esc(p.brief)+'</p><p><strong>Livrable :</strong> '+esc(p.deliverable)+'</p><div class="progress" role="progressbar" aria-label="Progression de l’atelier" aria-valuenow="'+done+'" aria-valuemin="0" aria-valuemax="'+total+'"><div style="width:'+done/total*100+'%"></div></div><div class="actions"><button data-nav="labs">← Tous les laboratoires</button><button data-lab="'+i+'">Laboratoire guidé</button><button data-case-domain="'+(i+1)+'">Diagnostics du domaine →</button><button data-project-reset="1">Recommencer cet atelier</button></div></div>'+
 '<div class="split lab-workshop"><div class="card"><h2>'+(complete?'✓ Atelier réussi':step?'Étape '+(r.step+1)+' / '+total:'Restitution · '+total+' / '+total)+'</h2>'+
 (step?'<h3>'+esc(step[0])+'</h3><p>'+esc(step[1])+'</p><details class="lab-assistance"><summary>Afficher un indice</summary><p>'+esc(step[2])+'</p><details><summary>Commande de référence</summary><div class="code">'+esc(step[3])+'</div></details></details>':
 '<p><strong>'+esc(p.question)+'</strong></p><div class="sim-answer-list" role="group" aria-label="Conclusion de l’atelier">'+p.choices.map((c,j)=>'<button data-project-answer="'+j+'" aria-pressed="'+(r.choice===j)+'" '+(complete?'disabled':'')+'>'+esc(c)+'</button>').join('')+'</div><p class="sim-feedback '+(complete?'sim-good':r.choice!==null?'sim-error':'muted')+'" role="status">'+(complete?'✓ '+esc(p.reason):r.choice!==null?'À revoir : confronte les observations recueillies avant de conclure.':'Appuie-toi sur les preuves recueillies.')+'</p>')+
 '<h3>Plan de travail</h3>'+[...p.steps.map(s=>s[0]),'Restituer et justifier'].map((name,n)=>'<div class="labstep"><b>'+(n<done?'✓':n+1)+'</b><div>'+esc(name)+(n===done?' · en cours':'')+'</div></div>').join('')+
 '<div class="actions"><button data-project-export="1">Exporter mes observations</button></div><p class="muted small">Les réussites sont indépendantes des XP des laboratoires guidés.</p></div>'+
 '<div class="lab-workspace"><div class="terminal"><div class="termbar"><span class="dot"></span><span class="dot"></span><span class="dot"></span> Terminal d’application · espace indépendant</div><pre class="termout" id="labprojectout">'+esc(r.log||'Espace de travail prêt.\n')+'</pre>'+
 (step?'<form class="termline" id="labprojectform"><label for="labprojectcmd">student@ece-os:'+esc(r.cwd)+'$</label><input id="labprojectcmd" autocomplete="off" spellcheck="false" aria-label="Commande de l’atelier" placeholder="Commande puis Entrée"><button type="submit">Exécuter</button></form>':'')+'</div><p class="muted small">Système de fichiers et relevés simulés. Tes commandes ne touchent ni au terminal libre ni à ta machine. Les fichiers, les étapes et la restitution sont conservés dans le navigateur.</p>'+
 '<div class="card"><h3>Fichiers de travail et de données</h3><div class="code lab-files">'+esc(Object.keys(r.fs).filter(k=>k.startsWith('/home/student/')||k.startsWith('/data/')).sort().map(k=>(r.fs[k].dir?'[d] ':'')+k).join('\n')||'Aucun fichier.')+'</div></div></div></div>'+
 '<div class="card concept-section"><h3>Fiches conceptuelles associées</h3><div class="actions">'+p.refs.map(id=>'<button data-concept="'+id+'">'+esc(conceptById(id).title)+' →</button>').join('')+'</div></div>';
}
