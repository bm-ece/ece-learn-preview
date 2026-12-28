// Modèles déterministes isolés du terminal ; seules les validations pédagogiques sont sauvegardées.
// Toutes les opérations restent dans le navigateur ; aucune commande système n'est exécutée.
const SIMULATORS=[
 {id:'architecture',part:1,title:'Architecture Linux',desc:'Démarrage, espace utilisateur, appels système',goal:'Suivre le démarrage de Linux et le passage contrôlé d’une application vers le noyau lors d’un appel système.',refs:['C-P1-02','C-P1-03','C-P1-04','C-P1-05']},
 {id:'pipes',part:2,title:'Tubes et redirections',desc:'Descripteurs 0, 1, 2 et pipelines',goal:'Prévoir la destination des flux standard et expliquer comment les commandes échangent des données.',refs:['C-P2-01','C-P2-02','C-P2-03','C-P2-04']},
 {id:'shell',part:3,title:'Environnement Bash',desc:'Variables, export et statut de pipeline',goal:'Comprendre la transmission des variables, la protection des arguments et les statuts de retour des pipelines.',refs:['C-P3-01','C-P3-02','C-P3-05']},
 {id:'process',part:4,title:'Ordonnancement CPU',desc:'FCFS, SJF et Round Robin',goal:'Comparer les politiques d’ordonnancement et mesurer leurs effets sur les temps de réponse, d’attente et de séjour.',refs:['C-P4-01','C-P4-02','C-P4-03']},
 {id:'lifecycle',part:4,title:'Cycle des processus',desc:'fork(), exec(), wait(), arrêt et zombie',goal:'Suivre la création, le remplacement du programme et la terminaison d’un processus, puis expliquer le rôle de wait().',refs:['C-P4-03','C-P4-04','C-P4-05']},
 {id:'filesystem',part:5,title:'Inodes et fichiers',desc:'Liens physiques, symboliques et suppression',goal:'Distinguer noms, inodes et descripteurs ouverts, et prévoir les conséquences de la suppression d’un lien.',refs:['C-P5-01','C-P5-03']},
 {id:'permissions',part:5,title:'Permissions et umask',desc:'Modes octaux et contrôle d’accès',goal:'Calculer les droits à la création et vérifier les accès selon le propriétaire, le groupe et le type de fichier.',refs:['C-P5-02']},
 {id:'memory',part:6,title:'Mémoire virtuelle',desc:'MMU, pagination, FIFO, LRU et pression',goal:'Traduire une adresse virtuelle et observer les défauts de page et le remplacement des pages en mémoire.',refs:['C-P6-01','C-P6-02','C-P6-03','C-P6-05']},
 {id:'network',part:7,title:'Diagnostic réseau',desc:'DNS, routage, interface et socket',goal:'Diagnostiquer une panne en distinguant résolution DNS, connectivité, routage et disponibilité du service.',refs:['C-P7-01','C-P7-02']},
 {id:'containers',part:7,title:'Conteneurs Linux',desc:'Namespaces, cgroups et noyau partagé',goal:'Distinguer isolation des processus et limitation des ressources dans des conteneurs partageant un noyau.',refs:['C-P7-04','C-P7-05']},
 ...ADVANCED_SIMULATORS
].sort((a,b)=>a.part-b.part);
const simulatorExists=id=>SIMULATORS.some(s=>s.id===id);
const simulatorsForDomain=part=>SIMULATORS.filter(s=>part===0||s.part===part);
const simulatorRefs=id=>SIMULATORS.filter(s=>s.refs.includes(id));
const simState={architecture:{mode:'call',operation:'read',step:0},scheduler:null,lifecycle:null,filesystem:null,
 permissions:{mask:'022',subject:'group',kind:'file',op:'read'},memory:null,pipes:{mode:'pipeline',file:'',runs:0},shell:{exported:false,quoted:true,pipefail:false,ran:false},network:{fault:'none',step:0},containers:{namespace:true,limited:true,selected:'A'}};
const simButton=(action,label,disabled=false,primary=false)=>`<button data-sim-action="${action}" ${disabled?'disabled':''} class="${primary?'primary':''}">${label}</button>`;
const simSelect=(key,label,options,value)=>`<label class="sim-field"><span>${label}</span><select data-sim-field="${key}" aria-label="${label}">${options.map(([id,n])=>`<option value="${id}" ${String(id)===String(value)?'selected':''}>${esc(n)}</option>`).join('')}</select></label>`;
const simStat=(label,value)=>`<div class="sim-stat"><strong>${esc(value)}</strong><span>${esc(label)}</span></div>`;
const simSteps=(items,step)=>`<div class="sim-flow-region"><ol class="sim-flow" aria-label="Étapes du parcours">${items.map(([name,summary],i)=>`<li class="${i===step?'current':i<step?'completed':''}"><button type="button" class="sim-step-button" data-sim-action="arch-step-${i}" ${i===step?'aria-current="step"':''}><strong>${esc(name)}</strong><span>${esc(summary)}</span></button>${i<step?'<span class="sim-transition" aria-hidden="true"></span>':''}</li>`).join('')}</ol></div>`;
const simObserve=(prompt,answer)=>state.simMode==='challenge'?'':`<details class="sim-observe"><summary>Défi d’observation</summary><p>${esc(prompt)}</p><p><strong>À retenir :</strong> ${esc(answer)}</p></details>`;
const simTable=(heads,rows)=>`<div class="sim-table"><table><thead><tr>${heads.map(x=>`<th scope="col">${esc(x)}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(x=>`<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const simNote=text=>`<p class="sim-note muted small">${esc(text)}</p>`;
function simView(){
 const visible=simulatorsForDomain(state.simDomain);
 const count=visible.length;
 return `<div class="hero sim-hero"><h1>Simulateurs Linux</h1><p class="muted sim-intro">Comprendre le fonctionnement interne de Linux par l’expérimentation et la visualisation interactive.</p><p class="muted small">${SIMULATORS.length} expériences interactives · ${PARTS.length} domaines d’apprentissage</p><div class="sim-catalog-actions"><div class="sim-progress-summary" aria-live="polite"><strong data-sim-validated-count>${state.simValidated.size}/${SIMULATORS.length}</strong> simulateurs validés <span>·</span> <strong data-sim-explored-count>${state.simExplored.size}/${SIMULATORS.length}</strong> explorés</div><button data-nav="missions">Missions de diagnostic · ${state.missionDone.size}/${DIAGNOSTIC_MISSIONS.length} →</button></div><div class="sim-catalog-filter"><label class="sim-field"><span>Domaine d’apprentissage</span><select id="sim-domain-filter" aria-label="Filtrer les simulateurs par domaine">${domainChoices(0,1).map(([id,label])=>`<option value="${id}" ${state.simDomain===id?'selected':''}>${esc(label)}</option>`).join('')}</select></label><p class="muted small" role="status" aria-live="polite">${count} simulateur${count===1?'':'s'} affiché${count===1?'':'s'} sur ${SIMULATORS.length}</p></div><div class="sim-nav" role="group" aria-label="Choisir un simulateur">${visible.map(s=>`<button data-sim="${s.id}" aria-haspopup="dialog" aria-expanded="false" aria-label="Découvrir : ${esc(s.title)}" aria-describedby="sim-desc-${s.id} sim-status-${s.id}" class="sim-nav-item"><span class="sim-card-heading"><span class="sim-domain">P${s.part}</span><span class="sim-card-status" id="sim-status-${s.id}" data-sim-card-status="${s.id}" data-sim-status="${simulatorStatus(s.id)}">${simulatorProgress(s.id)}</span></span><strong>${s.title}</strong><span class="sim-nav-desc" id="sim-desc-${s.id}">${s.desc}</span><span class="sim-card-action">Découvrir →</span></button>`).join('')}</div><p class="sim-catalog-note muted small">Modèles pédagogiques, sans exécution sur ta machine.</p></div><dialog id="sim-dialog" class="sim-dialog" aria-labelledby="sim-dialog-title"></dialog>`;
}
function simContent(){
 const s=SIMULATORS.find(x=>x.id===state.sim)||SIMULATORS[0];
 const views={architecture:architectureView,process:schedulerView,lifecycle:lifecycleView,filesystem:filesystemView,permissions:permissionView,memory:memoryView,pipes:pipesView,shell:shellView,network:networkView,containers:containerView,...ADVANCED_VIEWS};
 return `<section class="card sim-panel" aria-label="${s.title}"><div class="sim-panel-head sim-panel-identity"><div class="sim-panel-heading"><span class="tag">P${s.part} · ${esc(PARTS[s.part-1].title)}</span><span class="sim-status-badge" data-sim-panel-status data-sim-status="${simulatorStatus(s.id)}">${simulatorProgress(s.id)}</span></div><p class="muted">${s.desc}</p></div><p class="sim-goal"><strong>Objectif :</strong> ${esc(s.goal)}${s.extension?' <span class="tag">Approfondissement</span>':''}</p><div class="sim-mode-controls">${simModeBar()}${state.simMode!=='discovery'?'<div class="sim-reset-actions"><button data-sim-action="reset">Réinitialiser</button></div>':''}</div>${state.simMode==='discovery'?simDiscovery(s):state.simMode==='challenge'?simChallenge(s)+'<h3 class="sim-mode-heading">Vérifier par l’expérience</h3>'+views[s.id]():views[s.id]()}</section><section class="card sim-related"><h3>Revoir les fiches conceptuelles</h3><div class="actions">${s.refs.map(id=>`<button data-concept="${id}">${esc(conceptById(id).title)} →</button>`).join('')}</div></section>`;
}
// P1 : chemin conceptuel d'une opération et chaîne de démarrage (exemples, non traces réelles).
function architectureSteps(a){
 if(a.mode==='boot')return [
 ['Firmware','Initialisation matérielle','Le firmware (BIOS ou UEFI) initialise le matériel et choisit un périphérique ou une entrée de démarrage avant de transférer le contrôle au programme d’amorçage.'],
 ['Chargeur','Chargement du noyau','Un chargeur d’amorçage, par exemple GRUB, place le noyau Linux en mémoire et, selon la configuration, charge une image initramfs. Il transmet ensuite les paramètres de démarrage au noyau.'],
 ['Noyau','Préparation du système','Le noyau initialise ses sous-systèmes, notamment la gestion de la mémoire, l’ordonnanceur et les pilotes nécessaires. Il prépare l’accès au système de fichiers racine, éventuellement avec l’aide de l’initramfs.'],
 ['PID 1','Premier processus utilisateur','Le noyau lance le premier processus en espace utilisateur, identifié par le PID 1. Sur de nombreuses distributions, il s’agit de systemd ; une autre implémentation d’init est possible.'],
 ['Services','Environnement opérationnel','Le processus d’initialisation organise le démarrage des services nécessaires, parfois en parallèle selon leurs dépendances, et prépare les sessions utilisateur.']
 ];
 const ops={
 read:['read(fd, buf, n)','Lecture des données','Nombre d’octets lus','L’application demande de lire jusqu’à n octets depuis un descripteur déjà ouvert vers son tampon buf.','Le noyau retrouve la ressource associée au descripteur et vérifie que la lecture est possible. Pour un fichier ordinaire, il peut utiliser le cache de pages ou déclencher une entrée-sortie.','Le retour indique le nombre d’octets effectivement lus ; 0 peut signaler une fin de fichier et -1 une erreur côté API, avec errno.'],
 write:['write(fd, buf, n)','Écriture des données','Nombre d’octets écrits','L’application transmet un descripteur ouvert, un tampon contenant les données et le nombre d’octets à écrire.','Le noyau vérifie que le descripteur permet l’écriture et transmet les données à la ressource. Pour un fichier ordinaire, elles peuvent être mises en cache avant leur écriture sur le support.','Le retour fournit le nombre d’octets écrits, qui peut être inférieur à n, ou -1 en cas d’erreur côté API. Une écriture réussie ne garantit pas à elle seule la persistance sur disque.'],
 pid:['getpid()','Identification du processus','PID retourné','L’application sollicite son identifiant de processus. Cet identifiant permet notamment de distinguer les processus dans un environnement Linux.','Le noyau détermine le PID du processus appelant dans son espace de noms PID. Aucun accès à un fichier ou à un périphérique n’est nécessaire.','La fonction retourne l’identifiant du processus appelant dans son espace de noms PID.']
 };
 const [call,kernel,ret,application,kernelDetail,retDetail]=ops[a.operation];
 return [
 ['Application','Espace utilisateur',application],
 ['API / bibliothèque',call,'Le programme utilise une interface de bibliothèque, couramment la bibliothèque C. Pour cette opération, elle prépare l’appel système selon la convention de l’architecture ; toutes les fonctions de bibliothèque ne font pas un appel système.'],
 ['Entrée noyau','Transition de privilège','Une instruction d’appel système transfère le contrôle au noyau par une entrée prévue à cet effet. Le processeur passe en mode privilégié pour exécuter le code du noyau, et non le code de l’application.'],
 ['Noyau',kernel,kernelDetail],
 ['Retour utilisateur',ret,retDetail+' Le contrôle revient au code en espace utilisateur.']
 ];
}
function architectureView(){
 const a=simState.architecture,steps=architectureSteps(a),[name,,detail]=steps[a.step];
 return `<div class="sim-controls">${simSelect('archMode','Parcours',[['call','Appel système'],['boot','Démarrage Linux']],a.mode)}${a.mode==='call'?simSelect('archOp','Opération',[['read','Lire un fichier'],['write','Écrire dans un fichier'],['pid','Obtenir le PID']],a.operation):''}</div>${simSteps(steps,a.step)}<div class="sim-output sim-arch-detail" role="status" aria-live="polite"><span class="sim-arch-counter">Étape ${a.step+1} / ${steps.length}</span><h3>${esc(name)}</h3><p>${esc(detail)}</p></div><div class="actions">${simButton('archBack','← Étape précédente',a.step===0)}${simButton('archNext','Étape suivante →',a.step===steps.length-1,true)}</div>${a.mode==='boot'?simObserve('Quel est le rôle du processus PID 1 après le démarrage du noyau ?','Il organise l’initialisation de l’espace utilisateur et le lancement des services.'):simObserve('Une application peut-elle directement exécuter une instruction privilégiée ?','Non. Le noyau fournit des interfaces contrôlées ; root reste en espace utilisateur pour son code applicatif.')}${simNote(a.mode==='boot'?'Le parcours est un modèle simplifié : les chaînes d’amorçage et l’ordre de démarrage des services peuvent varier.':'Le schéma représente un appel système typique ; il ne détaille pas les optimisations de bibliothèque, les interruptions ou les chemins de cache.')}`;
}
// P4 : ordonnanceur mono-CPU, arrivées, exécution réelle du quantum et mesures.
function newScheduler(policy='rr',quantum=2){
 return {policy,quantum,time:0,run:null,slice:0,queue:[],history:[],jobs:[{pid:101,name:'bash',arrival:0,burst:4},{pid:102,name:'grep',arrival:1,burst:2},{pid:103,name:'python',arrival:2,burst:6}].map(j=>({...j,left:j.burst,start:null,end:null}))};
}
function scheduleTick(s){
 if(s.jobs.every(j=>j.left===0))return false;
 for(const j of s.jobs)if(j.arrival===s.time&&j.left>0)s.queue.push(j.pid);
 // Arrivées au début de l'intervalle, puis remise en file de la tâche préemptée.
 if(s.run!==null&&s.policy==='rr'&&s.slice>=s.quantum){s.queue.push(s.run);s.run=null;s.slice=0;}
 if(s.run===null&&s.queue.length){
   if(s.policy==='sjf')s.queue.sort((a,b)=>s.jobs.find(j=>j.pid===a).left-s.jobs.find(j=>j.pid===b).left);
   s.run=s.queue.shift();s.slice=0;
 }
 const j=s.jobs.find(j=>j.pid===s.run);
 s.history.push(j?j.pid:null);
 if(j){if(j.start===null)j.start=s.time;j.left--;s.slice++;if(j.left===0){j.end=s.time+1;s.run=null;s.slice=0;}}
 s.time++;
 return true;
}
function schedulerView(){
 const s=simState.scheduler??=newScheduler(),done=s.jobs.every(j=>j.left===0);
 return `<h3>Ordonnancement CPU · ${{rr:'Round Robin',fcfs:'FCFS',sjf:'SJF non préemptif'}[s.policy]}</h3><div class="sim-controls">${simSelect('policy','Algorithme',[['rr','Round Robin'],['fcfs','FCFS – premier arrivé'],['sjf','SJF – durée la plus courte']],s.policy)}${s.policy==='rr'?simSelect('quantum','Quantum (ticks)',[[1,'1'],[2,'2'],[3,'3'],[4,'4']],s.quantum):''}</div><div class="sim-stats">${simStat('Temps simulé',s.time+' ticks')}${simStat('Processus terminés',s.jobs.filter(j=>j.left===0).length+'/3')}${simStat('File prête',s.queue.join(' → ')||'Vide')}</div><div class="sim-mini-grid">${s.jobs.map(j=>`<article class="sim-tile"><span class="tag">PID ${j.pid}</span><h3>${j.name}</h3><div class="meter" role="progressbar" aria-label="Travail effectué par ${j.name}" aria-valuenow="${j.burst-j.left}" aria-valuemin="0" aria-valuemax="${j.burst}"><div style="width:${100*(j.burst-j.left)/j.burst}%"></div></div><p>${j.left===0?'TERMINÉ':s.history.at(-1)===j.pid?'CPU au dernier tick':j.arrival>s.time?'À ARRIVER':j.arrival===s.time?'ARRIVÉE':'PRÊT'} · ${j.left}/${j.burst} ticks restants</p></article>`).join('')}</div><h3>Chronogramme CPU</h3><div class="sim-timeline" aria-label="Chronogramme, PID exécuté à chaque tick">${s.history.map((pid,i)=>`<div class="sim-slot pid-${pid||0}"><span>t${i}</span><strong>${pid||'Repos'}</strong></div>`).join('')||'<p class="muted">Lance le premier tick pour commencer.</p>'}</div><div class="actions"><button class="primary" data-tick="1" ${done?'disabled':''}>▶ Tick ordonnanceur</button>${simButton('scheduleAll','Exécuter jusqu’à la fin',done)}<button data-tickreset="1">Recommencer</button></div><p class="sim-output" role="status">${done?'Tous les processus sont terminés.':s.time?'Dernier tick : PID '+(s.history.at(-1)??'inactif')+'.':'Les processus arrivent aux ticks 0, 1 et 2.'}</p>${simTable(['PID','Arrivée','Durée','Réponse','Attente','Séjour'],s.jobs.map(j=>[j.pid,j.arrival,j.burst,j.start===null?'—':j.start-j.arrival,j.end===null?'—':j.end-j.arrival-j.burst,j.end===null?'—':j.end-j.arrival]))}${simObserve('Compare le temps de réponse sous FCFS et Round Robin avec un quantum de 1.','Un petit quantum répartit plus rapidement le CPU, mais un véritable système paie aussi un coût de commutation.')}${simNote('FCFS et SJF sont non préemptifs ; SJF connaît les durées à l’avance. Round Robin est préemptif. Un CPU, aucune E/S ni coût de commutation ; ce n’est pas l’algorithme normal actuel du noyau Linux.')}`;
}
// P4 : scénario parent/enfant ; le wait bloquant et la récupération du statut sont distingués.
function newLifecycle(){return {child:null,parent:'RUNNING',waited:false,program:'bash',log:['PID 200 : processus parent bash.']}}
function lifecycleAction(s,action){
 const c=s.child;let message='';
 if(action==='fork'&&!c&&!s.waited){s.child={pid:201,program:'bash',status:'READY',exit:null};message='fork() : parent reçoit 201, enfant reçoit 0. Le PID de l’enfant est nouveau.';}
 else if(action==='exec'&&c?.status==='READY'){c.program='grep';message='exec() remplace le programme de l’enfant, conserve le PID 201 ; ne retourne pas en cas de succès.';}
 else if(action==='stop'&&c?.status==='READY'){c.status='STOPPED';message='SIGSTOP : enfant arrêté.';}
 else if(action==='continue'&&c?.status==='STOPPED'){c.status='READY';message='SIGCONT : enfant à nouveau exécutable.';}
 else if(action==='exit'&&c?.status==='READY'){c.exit=0;if(s.parent==='WAITING'){s.child=null;s.parent='RUNNING';s.waited=true;message='exit(0) : le parent est réveillé ; wait() collecte le statut 0.';}else{c.status='ZOMBIE';message='exit(0) : enfant terminé, statut conservé jusqu’à wait().';}}
 else if(action==='wait'&&c&&s.parent==='RUNNING'){if(c.status==='ZOMBIE'){s.child=null;s.waited=true;message='wait() récupère le statut 0 et libère l’entrée du processus.';}else{s.parent='WAITING';message='wait() bloque le parent tant que l’enfant n’est pas terminé.';}}
 if(message)s.log.push(message);return !!message;
}
function lifecycleView(){
 const s=simState.lifecycle??=newLifecycle(),c=s.child;
 return `<p>Fais évoluer un parent et son enfant dans ce scénario. Observe les PID, les états et le programme en cours.</p><div class="sim-mini-grid"><article class="sim-tile"><span class="tag">PID 200 · PARENT</span><h3>bash</h3><p>${s.parent}</p></article><article class="sim-tile"><span class="tag">PID 201 · ENFANT</span><h3>${c?c.program:s.waited?'Récupéré':'Pas encore créé'}</h3><p>${c?c.status:s.waited?'Statut collecté':'—'}</p></article></div><div class="actions">${simButton('life-fork','fork()',!!c||s.waited,true)}${simButton('life-exec','exec(grep)',c?.status!=='READY'||c?.program==='grep')}${simButton('life-stop','SIGSTOP',c?.status!=='READY')}${simButton('life-continue','SIGCONT',c?.status!=='STOPPED')}${simButton('life-exit','exit(0)',c?.status!=='READY')}${simButton('life-wait','wait()',!c||s.parent==='WAITING')}</div><div class="sim-log" role="status">${s.log.map(esc).join('<br>')}</div>${simObserve('Que se passe-t-il si le parent appelle wait() avant la fin de son enfant ?','Le parent attend ; la fin de l’enfant le réveille et son statut est récupéré. Sans wait(), un enfant terminé devient temporairement zombie.')}${simNote('Scénario à un enfant, sans erreur ni options de wait. READY représente ici une tâche exécutable ; Linux expose notamment R, S, D, T et Z dans ps.')}`;
}
// P5 : les entrées de répertoire sont distinctes des inodes, un symlink possède son propre inode.
function newFilesystem(){return {entries:{'rapport.txt':{type:'file',inode:41}},nodes:{41:{text:'rapport initial'}},open:false,log:['rapport.txt → inode 41.']}}
function fsAction(s,action){
 const e=s.entries,exists=!!e['rapport.txt'];let msg='';
 if(action==='hard'&&exists&&!e['copie.txt']){e['copie.txt']={type:'file',inode:41};msg='ln rapport.txt copie.txt : deux noms, même inode.';}
 else if(action==='sym'&&!e['raccourci']){e.raccourci={type:'symlink',inode:42,target:'rapport.txt'};msg='ln -s rapport.txt raccourci : autre inode, chemin cible.';}
 else if(action==='unlink'&&exists){delete e['rapport.txt'];msg='rm rapport.txt : supprime le nom, pas nécessairement les données.';}
 else if(action==='unlinkhard'&&e['copie.txt']){delete e['copie.txt'];msg='rm copie.txt : supprime ce lien physique.';}
 else if(action==='open'&&exists&&!s.open){s.open=true;msg='open(rapport.txt) : le descripteur conserve une référence au fichier.';}
 else if(action==='close'&&s.open){s.open=false;msg='close(fd) : libère la référence ouverte.';}
 else if(action==='write'&&e['copie.txt']){s.nodes[41].text='rapport modifié via copie.txt';msg='Écriture via copie.txt : modifie le contenu commun.';}
 if(!Object.values(e).some(n=>n.inode===41)&&!s.open&&s.nodes[41]){delete s.nodes[41];msg+=' L’inode 41 n’a plus de référence : stockage libérable.'}
 if(msg)s.log.push(msg);return !!msg;
}
function filesystemView(){
 const s=simState.filesystem??=newFilesystem(),e=s.entries,n=s.nodes[41],links=Object.values(e).filter(x=>x.inode===41).length;
 return `<div class="sim-stats">${simStat('Liens physiques (inode 41)',links)}${simStat('Descripteur ouvert',s.open?'Oui':'Non')}${simStat('Inode 41',n?'Présent':'Libérable')}</div><div class="sim-mini-grid sim-inodes"><article class="sim-tile"><h3>Entrées de répertoire</h3>${Object.keys(e).length?Object.entries(e).map(([name,node])=>`<div class="sim-node"><strong>${name}</strong><span>→ inode ${node.inode}${node.type==='symlink'?' → '+node.target:''}</span></div>`).join(''):'<p>Aucun nom.</p>'}</article><article class="sim-tile"><h3>Inodes</h3>${n?`<div class="sim-node"><strong>41 · fichier</strong><span>nlink = ${links}</span><code>${esc(n.text)}</code></div>`:'<div class="sim-node">Inode 41 libéré</div>'}${e.raccourci?`<div class="sim-node"><strong>42 · lien symbolique</strong><span>${e['rapport.txt']?'Cible accessible':'Lien pendant : cible absente'}</span></div>`:''}</article></div><div class="actions">${simButton('fs-hard','Créer un lien physique',!e['rapport.txt']||!!e['copie.txt'],true)}${simButton('fs-sym','Créer un lien symbolique',!!e.raccourci)}${simButton('fs-write','Modifier via copie.txt',!e['copie.txt'])}${simButton('fs-open','Ouvrir rapport.txt',!e['rapport.txt']||s.open)}${simButton('fs-unlink','Supprimer rapport.txt',!e['rapport.txt'])}${simButton('fs-unlinkhard','Supprimer copie.txt',!e['copie.txt'])}${simButton('fs-close','Fermer le descripteur',!s.open)}</div><p class="sim-output" role="status">${esc(s.log.at(-1))}</p>${simObserve('Crée les deux types de lien puis supprime rapport.txt. Qu’observes-tu ?','copie.txt reste un nom du fichier ; le lien symbolique perd sa cible. Même sans nom, un descripteur ouvert peut conserver le fichier.')}${simNote('Modèle d’un répertoire sur un seul système de fichiers, sans concurrence, montage, ACL ou liens de répertoire.')}`;
}
// P5 : le masque retire les bits, il n'est pas une soustraction arithmétique.
function modeText(value){return String(value).split('').map(n=>`${n&4?'r':'-'}${n&2?'w':'-'}${n&1?'x':'-'}`).join('')}
function maskedMode(base,mask){return (parseInt(base,8)&~parseInt(mask,8)&0o777).toString(8).padStart(3,'0')}
function permissionAllowed(mode,subject,kind,op){
 const bits=Number(mode[['owner','group','others'].indexOf(subject)]);
 const needed=kind==='dir'?{read:4,write:3,execute:1}[op]:{read:4,write:2,execute:1}[op];
 return (bits&needed)===needed;
}
function permissionView(){
 const p=simState.permissions,val=state.perm||'754',allowed=permissionAllowed(val,p.subject,p.kind,p.op);
 return `<h3>Calculateur de permissions rwx</h3><div class="sim-controls">${['Propriétaire','Groupe','Autres'].map((label,i)=>`<label class="sim-field"><span>${label}</span><select data-perm="${i}" aria-label="${label}">${Array.from({length:8},(_,n)=>`<option value="${n}" ${Number(val[i])===n?'selected':''}>${n} · ${modeText(n)}</option>`).join('')}</select></label>`).join('')}</div><div class="code">chmod ${val} fichier.txt · ${modeText(val)}</div><h3>Tester un accès</h3><div class="sim-controls">${simSelect('permSubject','Identité',[['owner','Propriétaire'],['group','Membre du groupe'],['others','Autre utilisateur']],p.subject)}${simSelect('permKind','Type',[['file','Fichier'],['dir','Répertoire']],p.kind)}${simSelect('permOp','Opération',p.kind==='dir'?[['read','Énumérer les noms (r)'],['write','Créer/supprimer une entrée (w+x)'],['execute','Traverser (x)']]:[['read','Lire'],['write','Écrire'],['execute','Exécuter']],p.op)}</div><p class="sim-output ${allowed?'sim-good':'sim-error'}" role="status">${allowed?'Accès autorisé':'Accès refusé'} selon les bits de la classe sélectionnée.</p><h3>Création et umask</h3><div class="sim-controls">${simSelect('mask','Masque',[['000','000'],['002','002'],['022','022'],['027','027'],['077','077'],['137','137']],p.mask)}</div><div class="sim-stats">${simStat('Fichier demandé 666',maskedMode('666',p.mask)+' · '+modeText(maskedMode('666',p.mask)))}${simStat('Répertoire demandé 777',maskedMode('777',p.mask)+' · '+modeText(maskedMode('777',p.mask)))}</div>${simObserve('Pourquoi umask 022 ne produit-il pas automatiquement 755 pour un fichier ?','Le mode demandé est généralement 666 : umask retire les bits d’écriture, mais n’ajoute jamais l’exécution. Le résultat est 644.')}${simNote('Vérification simplifiée des droits Unix classiques ; pas de root, ACL, sticky bit, droits des répertoires parents ni autres politiques de sécurité.')}`;
}
// P6 : page de 256 octets, trois cadres, références demandées une par une.
function newMemory(policy='fifo',frames=3){return {policy,frames:Array(frames).fill(null),time:0,faults:0,hits:0,log:[],last:null}}
function accessPage(s,address){
 if(!Number.isInteger(address)||address<0||address>=2048)return false;
 const page=Math.floor(address/256),offset=address%256;
 s.time++;let index=s.frames.findIndex(f=>f?.page===page),evicted=null,hit=index!==-1;
 if(hit){s.hits++;s.frames[index].last=s.time;}
 else{s.faults++;index=s.frames.findIndex(f=>f===null);
 if(index===-1){const key=s.policy==='lru'?'last':'since';index=s.frames.reduce((best,f,i)=>f[key]<s.frames[best][key]?i:best,0);evicted=s.frames[index].page;}
 s.frames[index]={page,since:s.time,last:s.time};}
 s.last={address,page,offset,frame:index,physical:index*256+offset,hit,evicted};s.log.push(s.last);if(s.log.length>100)s.log.shift();return true;
}
function memoryView(){
 const s=simState.memory??=newMemory(),ram=state.ram??65,last=s.last;
 return `<div class="sim-controls">${simSelect('memPolicy','Remplacement',[['fifo','FIFO – premier entré'],['lru','LRU – moins récemment utilisée']],s.policy)}${simSelect('memFrames','Cadres physiques',[[2,'2'],[3,'3'],[4,'4']],s.frames.length)}</div><p>Adresses virtuelles 0–2047 · 8 pages de 256 octets. Choisis une page, puis observe la traduction par la MMU.</p><div class="sim-page-grid">${Array.from({length:8},(_,i)=>`<button class="sim-page ${s.frames.some(f=>f?.page===i)?'resident':''} ${last?.page===i?'selected':''}" data-sim-action="page-${i}"><strong>P${i}</strong><small>${i*256}–${i*256+255}</small><span>${s.frames.some(f=>f?.page===i)?'Résidente':'Non résidente'}</span></button>`).join('')}</div><div class="sim-controls"><label class="sim-field"><span>Adresse virtuelle (octets)</span><input id="sim-address" type="number" min="0" max="2047" step="1" value="${last?.address??42}"></label>${simButton('mem-address','Traduire l’adresse',false,true)}${simButton('mem-demo','Jouer la séquence 0, 1, 2, 0, 3, 0')}</div><div class="sim-stats">${simStat('Accès',s.time)}${simStat('Défauts de page',s.faults)}${simStat('Pages déjà résidentes',s.hits)}</div><h3>Cadres physiques</h3><div class="sim-frame-grid">${s.frames.map((f,i)=>`<div class="sim-tile ${last?.frame===i?'selected':''}"><span>Cadre ${i}</span><strong>${f?'Page '+f.page:'Libre'}</strong><small>${i*256}–${i*256+255}</small></div>`).join('')}</div><p class="sim-output" role="status">${last?`${last.hit?'Page résidente':'Défaut de page'}${last.evicted!==null?' · page '+last.evicted+' évincée':''} · adresse ${last.address} = page ${last.page} + déplacement ${last.offset} ; cadre ${last.frame} → adresse physique ${last.physical}.`:'Aucune traduction effectuée.'}</p>${s.log.length?simTable(['Virtuelle','Page','Cadre','Résultat'],s.log.slice(-8).reverse().map(l=>[l.address,l.page,l.frame,l.hit?'Résidente':'Défaut'])):''}<h3>Mémoire, cache et pression</h3><label for="ram" id="sim-ram-label">Occupation RAM théorique : ${ram}%</label><input id="ram" type="range" min="10" max="99" value="${ram}"><div class="meter" id="sim-ram-meter"><div style="width:${ram}%"></div></div><div class="sim-stats" id="sim-ram-stats">${simStat('RAM occupée (8 Gio)',(8*ram/100).toFixed(1)+' Gio')}${simStat('RAM libre', (8*(100-ram)/100).toFixed(1)+' Gio')}${simStat('Pression illustrative',ram>88?'ÉLEVÉE':'MODÉRÉE')}</div>${simObserve('Avec 3 cadres, compare la séquence de référence sous FIFO et LRU.','FIFO évince la page chargée depuis le plus longtemps ; LRU se fonde sur le dernier accès. Une page absente provoque un défaut, pas forcément une lecture disque.')}${simNote('Pages de 256 octets pour le calcul manuel, pas la taille réelle usuelle. FIFO/LRU exacts sont des modèles ; Linux utilise des mécanismes de récupération plus complexes. Le cache récupérable et MemAvailable ne se déduisent pas du seul pourcentage.')}`;
}
// P2 : destinations des descripteurs appliquées de gauche à droite.
function pipeScenario(mode,previous=''){
 const lines=['INFO démarrage','WARN disque','INFO service','WARN réseau'],diagnostic='grep: absent.txt : fichier introuvable';
 if(mode==='pipeline')return {command:"grep WARN journal.txt | wc -l",steps:[['journal.txt',lines.join('\n')],['grep WARN',lines.filter(l=>l.startsWith('WARN')).join('\n')],['tube → wc -l','2 lignes'],['stdout','2']],terminal:'2',file:previous,error:'',fd1:'terminal',fd2:'terminal'};
 if(mode==='input')return {command:"wc -l < journal.txt",steps:[['journal.txt',lines.join('\n')],['fd 0','journal.txt'],['wc -l','4 lignes'],['fd 1','terminal']],terminal:'4',file:previous,error:'',fd0:'journal.txt',fd1:'terminal',fd2:'terminal'};
 const order={redirect:['1>','2>&1'],reverse:['2>&1','1>'],append:['1>>','2>&1'],separate:['1>'],'error-only':['2>']}[mode];let fd1='terminal',fd2='terminal',file=previous;
 for(const op of order){if(op==='1>'){fd1='rapport.txt';file=''}if(op==='1>>')fd1='rapport.txt';if(op==='2>&1')fd2=fd1;if(op==='2>'){fd2='rapport.txt';file=''}}
 const normal='WARN disque\nWARN réseau',out=[];if(fd1==='rapport.txt')file+=(file?'\n':'')+normal;else out.push(normal);
 if(fd2==='rapport.txt')file+=(file?'\n':'')+diagnostic;else out.push(diagnostic);
 return {command:'grep WARN journal.txt absent.txt '+order.map(x=>x==='1>'?'> rapport.txt':x==='1>>'?'>> rapport.txt':x==='2>'?'2> rapport.txt':x).join(' '),steps:[['Fichiers en arguments','journal.txt et absent.txt'],['grep WARN','stdout + stderr'],['fd 1',fd1],['fd 2',fd2]],terminal:out.join('\n'),file,error:fd2==='terminal'?diagnostic:'',fd1,fd2};
}
function pipesView(){
 const s=simState.pipes,r=s.last??pipeScenario(s.mode,s.file);
 return `<div class="sim-controls">${simSelect('pipeMode','Scénario',[['pipeline','Filtrer puis compter (|)'],['input','Lire une entrée avec <'],['error-only','Rediriger seulement stderr (2>)'],['redirect','> rapport.txt 2>&1'],['reverse','2>&1 > rapport.txt'],['separate','> rapport.txt'],['append','>> rapport.txt 2>&1']],s.mode)}</div><div class="code">${esc(pipeScenario(s.mode).command)}</div><div class="actions">${simButton('pipe-run','Exécuter le scénario',false,true)}${simButton('pipe-clear','Vider le fichier virtuel',!s.file)}</div>${s.last?`<div class="sim-mini-grid">${r.steps.map(([name,value])=>`<article class="sim-tile"><h3>${esc(name)}</h3><div class="code">${esc(value)}</div></article>`).join('')}</div><div class="sim-mini-grid"><article class="sim-tile"><h3>Terminal</h3><pre class="code">${esc(r.terminal||'(aucune sortie)')}</pre></article><article class="sim-tile"><h3>rapport.txt</h3><pre class="code">${esc(s.file||'(vide ou non créé)')}</pre></article></div>`:'<p class="sim-output" role="status">Exécute le scénario pour observer les flux et les destinations.</p>'}${simObserve('Compare > rapport.txt 2>&1 à 2>&1 > rapport.txt.','Le shell traite les redirections de gauche à droite. 2>&1 copie la destination actuelle de stdout ; déplacer stdout ensuite ne déplace pas stderr.')}${simNote('Exemple déterministe de grep/wc, pas un interpréteur shell complet. Le tube transmet des octets entre processus, qui peuvent s’exécuter concurremment.')}`;
}
// P3 : expériences indépendantes et reproductibles sur arguments, environnement et code retour.
function shellView(){
 const s=simState.shell;
 return `<div class="sim-controls">${simSelect('shellExport','Variable NOM',[['no','Locale : NOM=ECE'],['yes','Exportée : export NOM=ECE']],s.exported?'yes':'no')}${simSelect('shellQuote','Expansion de fichier',[['yes','Avec guillemets : "$nom"'],['no','Sans guillemets : $nom']],s.quoted?'yes':'no')}${simSelect('shellFail','Option pipefail',[['no','Désactivée'],['yes','Activée']],s.pipefail?'yes':'no')}</div><div class="code">NOM=ECE\n${s.exported?'export NOM\n':''}bash -c 'printf "%s" "$NOM"'\nnom="rapport final.txt"\nprintf "&lt;%s&gt;\\n" ${s.quoted?'"$nom"':'$nom'}\n${s.pipefail?'set -o pipefail\n':''}false | true\necho $?</div><div class="actions">${simButton('shell-run','Observer les résultats',false,true)}</div>${s.ran?`<div class="sim-stats">${simStat('NOM dans le fils',s.exported?'ECE':'(non définie)')}${simStat('Arguments issus de $nom',s.quoted?'1 : rapport final.txt':'2 : rapport / final.txt')}${simStat('Statut du pipeline',s.pipefail?'1 (échec)':'0 (succès)')}</div>`:'<p class="sim-output">Choisis les paramètres puis observe les trois expériences.</p>'}${simObserve('Pourquoi un pipeline peut-il donner le statut 0 après l’échec de sa première commande ?','Sans pipefail, Bash renvoie le statut de la dernière commande. Avec pipefail, il rapporte le statut de la dernière commande en échec, ou 0 si toutes réussissent.')}${simNote('Expansion sans glob correspondant, IFS par défaut et environnement initial sans NOM ; scénarios isolés, sans exécuter Bash.')}`;
}
// P7 : parcours diagnostic séquentiel (une panne à la fois, aucune requête réseau réelle).
const networkStages=[['DNS','dig example.org'],['ROUTAGE','ip route'],['INTERFACE','ip addr / ip link'],['SOCKET','ss -tuln']];
function networkView(){
 const s=simState.network,fail=networkStages.findIndex(([id])=>id===s.fault),blocked=fail>=0&&s.step>fail,done=s.step>=networkStages.length;
 return `<div class="sim-controls">${simSelect('networkFault','Situation',[['none','Connexion fonctionnelle'],['DNS','Résolution DNS en échec'],['ROUTAGE','Route absente'],['INTERFACE','Interface inactive'],['SOCKET','Service indisponible']],s.fault)}</div><div class="sim-mini-grid">${networkStages.map(([name,cmd],i)=>`<article class="sim-tile ${s.step>i&&i===fail?'sim-error':''}"><span class="tag">${s.step>i?(i===fail?'ÉCHEC':'OK'):'À TESTER'}</span><h3>${name}</h3><div class="code">${cmd}</div></article>`).join('')}</div><div class="actions">${simButton('network-next','Tester l’étape suivante',blocked||done,true)}${simButton('network-repair','Corriger la panne et retester',!blocked)}</div><p class="sim-output" role="status">${blocked?'Échec détecté : '+networkStages[fail][0]+'. La suite du parcours n’est pas testée.':done?'Toutes les étapes du scénario sont franchies.':s.step?'Étape validée : '+networkStages[s.step-1][0]:'Commence le diagnostic.'}</p>${simObserve('Un ping qui échoue prouve-t-il que HTTP est indisponible ?','Non : ICMP peut être filtré. Vérifie la résolution de noms, l’acheminement et l’écoute du service ; ss examine les sockets de la machine où il est exécuté.')}${simNote('Dans ce scénario, le résolveur DNS reste accessible lorsque la route vers la destination étudiée manque. ss est exécuté sur la machine du service. L’ordre des contrôles est pédagogique, pas celui de tous les paquets.')}`;
}
// P7 : modèle comparatif d'isolation, mêmes ressources hôte, quota illustratif par conteneur.
function containerView(){
 const s=simState.containers,app=s.selected==='A'?'serveur HTTP':'worker',limit=s.limited?50:100;
 return `<p>Deux conteneurs sur un même hôte. Modifie séparément l’isolation des PID et une limite CPU pédagogique.</p><div class="sim-controls">${simSelect('containerNS','Namespace PID',[['yes','Isolé par conteneur'],['no','PID de l’hôte partagé']],s.namespace?'yes':'no')}${simSelect('containerLimit','Quota CPU de A',[['yes','50 % d’un cœur'],['no','Sans quota dans ce modèle']],s.limited?'yes':'no')}${simSelect('containerSelected','Point de vue',[['A','Conteneur A'],['B','Conteneur B']],s.selected)}</div><div class="sim-mini-grid">${['A','B'].map((name,i)=>`<article class="sim-tile ${s.selected===name?'selected':''}"><span class="tag">Conteneur ${name}</span><h3>${i?'worker':'serveur HTTP'}</h3><p>PID hôte : ${i?4202:4201} · PID visible : ${s.namespace?1:i?4202:4201}</p><p>${i?'Sans quota défini':s.limited?'Quota 50 % d’un cœur':'Sans quota défini'}</p></article>`).join('')}</div><div class="sim-kernel"><strong>Noyau Linux partagé</strong><span>Ordonnanceur, mémoire, pilotes</span><strong>Matériel hôte</strong></div><div class="sim-mini-grid"><article class="sim-tile"><h3>Vue ps · ${s.selected}</h3><pre class="code">${s.namespace?'PID 1  '+app:'PID 4201  serveur HTTP\nPID 4202  worker\n… processus hôte'}</pre></article><article class="sim-tile"><h3>Consommation CPU illustrative · A</h3><p>Demande : 100 % d’un cœur. Plafond dans le modèle : ${limit}%.</p><div class="meter" role="progressbar" aria-label="Plafond CPU" aria-valuenow="${limit}" aria-valuemin="0" aria-valuemax="100"><div style="width:${limit}%"></div></div></article></div>${simObserve('Un namespace PID limite-t-il l’usage du CPU ?','Non. Les namespaces modifient la visibilité des ressources ; les cgroups contrôlent ou mesurent leur consommation. Un conteneur partage le noyau hôte, contrairement à une VM classique.')}${simNote('Quota non garanti comme performance réelle : concurrence, période cgroup, autres limites et configuration influencent l’exécution. Le partage de PID ne représente pas les autres namespaces ni les permissions.')}`;
}
// Le catalogue reste en place pendant l'ouverture ; le dialogue natif isole le focus.
function presentSimDialog(){
 const dialog=document.getElementById('sim-dialog'),s=SIMULATORS.find(x=>x.id===state.sim);
 if(!dialog||!s||dialog.open)return;
 dialog.innerHTML=`<header class="sim-dialog-header"><h2 id="sim-dialog-title">${esc(s.title)}</h2><button type="button" class="sim-dialog-close" data-sim-close aria-label="Fermer le simulateur" autofocus>Fermer <span aria-hidden="true">×</span></button></header><div id="simcontent" class="sim-dialog-content">${simContent()}</div>`;
 const card=document.querySelector('.sim-nav [data-sim="'+s.id+'"]');
 card?.setAttribute('aria-expanded','true');card?.classList.add('selected');
 dialog.addEventListener('cancel',e=>{e.preventDefault();closeSimulator();});
 dialog.showModal();
}
function catalogPosition(){return {main:document.querySelector('.main')?.scrollTop||0,window:window.scrollY||0};}
function restoreSimulatorCatalog(meta){
 const position=meta?.simScroll;
 if(position){document.querySelector('.main')?.scrollTo({top:position.main,behavior:'instant'});window.scrollTo({top:position.window,behavior:'instant'});}
 if(meta?.simFocus)document.querySelector('.sim-nav [data-sim="'+meta.simFocus+'"]')?.focus({preventScroll:true});
}
function openSimulator(id,mode='experiment',domain=state.simDomain){
 if(!simulatorExists(id))return;
 if(!simulatorsForDomain(domain).some(s=>s.id===id))domain=0;
 const fromCatalog=state.view==='sim'&&!state.simOpen&&state.simDomain===domain;
 if(fromCatalog)window.history.replaceState({...routeSnapshot(),simScroll:catalogPosition(),simFocus:id},'',routeURL(routeSnapshot()));
 state.view='sim';state.sim=id;state.simDomain=domain;state.simMode=mode;state.simOpen=true;
 const route=routeSnapshot();
 window.history.pushState({...route,simFromCatalog:fromCatalog},'',routeURL(route));
 if(fromCatalog)presentSimDialog();else{render();scrollRouteTop();}
}
function closeSimulator(){
 if(state.view!=='sim'||!state.simOpen)return;
 if(window.history.state?.simFromCatalog){const dialog=document.getElementById('sim-dialog');if(dialog?.dataset.closing)return;if(dialog)dialog.dataset.closing='true';window.history.back();return;}
 state.simOpen=false;
 const route=routeSnapshot();window.history.replaceState(route,'',routeURL(route));
 render();scrollRouteTop();document.getElementById('sim-domain-filter')?.focus({preventScroll:true});
}
function refreshSim(target){
 const el=document.getElementById('simcontent');if(!el)return;el.innerHTML=simContent();
 updateSimProgressUI();
 if(target){const selector=target.dataset?.simAnswer!==undefined?'[data-sim-answer="'+target.dataset.simAnswer+'"]':target.id?'#'+target.id:target.dataset?.simField?'[data-sim-field="'+target.dataset.simField+'"]':target.dataset?.simAction?'[data-sim-action="'+target.dataset.simAction+'"]':target.dataset?.perm!==undefined?'[data-perm="'+target.dataset.perm+'"]':null;
 if(selector)el.querySelector(selector)?.focus({preventScroll:true});}
}
function simulatorReset(id){
 if(advancedReset(id))return;
 switch(id){
 case 'architecture':simState.architecture={mode:'call',operation:'read',step:0};break;
 case 'process':simState.scheduler=newScheduler();state.simTick=0;break;
 case 'lifecycle':simState.lifecycle=newLifecycle();break;
 case 'filesystem':simState.filesystem=newFilesystem();break;
 case 'permissions':simState.permissions={mask:'022',subject:'group',kind:'file',op:'read'};state.perm='754';break;
 case 'memory':simState.memory=newMemory();state.ram=65;break;
 case 'pipes':simState.pipes={mode:'pipeline',file:'',runs:0};break;
 case 'shell':simState.shell={exported:false,quoted:true,pipefail:false,ran:false};break;
 case 'network':simState.network={fault:'none',step:0};break;
 case 'containers':simState.containers={namespace:true,limited:true,selected:'A'};break;
 }
}
function handleSimClick(d,target){
 if(d.mission!==undefined){if(missionById(d.mission)){state.mission=d.mission;goto('missions')}return true}
 if(d.missionAnswer!==undefined||d.missionAdvance||d.missionRetry||d.missionNextList){
   if(state.view!=='missions')return true;
   if(d.missionAnswer!==undefined)missionAnswer(state.mission,Number(d.missionAnswer));
   else if(d.missionAdvance)missionNext(state.mission);
   else if(d.missionRetry)delete missionRuns[state.mission];
   if(d.missionNextList){scrollRouteTop();document.querySelector('[data-mission]')?.focus();return true}
   render();
   const panel=document.querySelector('.mission-panel');
   if(d.missionAnswer!==undefined){const b=panel?.querySelector('[data-mission-answer="'+d.missionAnswer+'"]');if(b&&!b.disabled)b.focus({preventScroll:true});else panel?.querySelector('[data-mission-advance]')?.focus({preventScroll:true});}
   else panel?.querySelector('[data-mission-answer], [data-mission-next-list]')?.focus({preventScroll:true});
   return true;
 }
 if(d.simClose!==undefined){closeSimulator();return true}
 if(d.missionSim){openSimulator(d.missionSim,'experiment',0);return true}
 if(d.simMode){if(SIM_MODES.includes(d.simMode)){state.simMode=d.simMode;window.history.replaceState({...window.history.state,...routeSnapshot()},'',routeURL(routeSnapshot()));refreshSim();document.querySelector('.sim-mode-bar [aria-pressed=true]')?.focus({preventScroll:true});}return true}
 if(d.simAnswer!==undefined||d.simChallengeRetry||d.simChallengeNext){if(state.view==='sim'&&state.simMode==='challenge'){
   if(d.simChallengeRetry){delete challengeRuns[state.sim];save();}else if(d.simChallengeNext)challengeNext(state.sim);else challengeAnswer(state.sim,Number(d.simAnswer));
   refreshSim(target);if(challengeRuns[state.sim]?.ok)document.querySelector('[data-sim-challenge-next], [data-sim-challenge-retry]')?.focus({preventScroll:true});else if(d.simChallengeNext||d.simChallengeRetry)document.querySelector('[data-sim-answer]')?.focus({preventScroll:true});
 }return true}
 if(d.sim){openSimulator(d.sim);return true}
 if(!d.simAction&&!d.tick&&!d.tickreset)return false;
 const a=d.simAction,s=simState;
 if(d.tick){if(scheduleTick(s.scheduler))state.simTick++;}
 else if(d.tickreset){const old=s.scheduler;s.scheduler=newScheduler(old.policy,old.quantum);state.simTick=0;}
 else if(a==='reset')simulatorReset(state.sim);
 else if(a?.startsWith('adv-'))advancedAction(a.slice(4));
 else if(a==='scheduleAll'){while(scheduleTick(s.scheduler))state.simTick++;}
 else if(a==='archNext')s.architecture.step=Math.min(architectureSteps(s.architecture).length-1,s.architecture.step+1);
 else if(a==='archBack')s.architecture.step=Math.max(0,s.architecture.step-1);
 else if(/^arch-step-[0-4]$/.test(a))s.architecture.step=Number(a.slice(10));
 else if(a.startsWith('life-'))lifecycleAction(s.lifecycle,a.slice(5));
 else if(a.startsWith('fs-'))fsAction(s.filesystem,a.slice(3));
 else if(a.startsWith('page-'))accessPage(s.memory,Number(a.slice(5))*256);
 else if(a==='mem-address'){const input=document.getElementById('sim-address');if(!input.value||!input.checkValidity()){input.reportValidity();return true}accessPage(s.memory,Number(input.value));}
 else if(a==='mem-demo'){s.memory=newMemory(s.memory.policy,s.memory.frames.length);[0,1,2,0,3,0].forEach(p=>accessPage(s.memory,p*256));}
 else if(a==='pipe-run'){s.pipes.last=pipeScenario(s.pipes.mode,s.pipes.file);s.pipes.file=s.pipes.last.file;s.pipes.runs++;}
 else if(a==='pipe-clear'){s.pipes.file='';s.pipes.last=null;}
 else if(a==='shell-run')s.shell.ran=true;
 else if(a==='network-next')s.network.step=Math.min(4,s.network.step+1);
 else if(a==='network-repair'){s.network.fault='none';s.network.step=0;}
 if(a!=='reset'&&!d.tickreset)recordSimulationExploration(state.sim);
 refreshSim(target);return true;
}
function handleSimChange(e){
 const t=e.target,k=t.dataset?.simField,v=t.value,s=simState;
 if(t.id==='sim-domain-filter'){
   const part=Number(v),visible=simulatorsForDomain(part);
   if(!visible.length)return true;
   state.simDomain=part;
   goto('sim');
   document.getElementById('sim-domain-filter')?.focus({preventScroll:true});
   return true;
 }
 if(t.dataset?.perm!==undefined){const a=(state.perm||'754').split('');a[+t.dataset.perm]=v;state.perm=a.join('');}
 else if(k?.startsWith('adv-'))advancedChange(k.slice(4),v);
 else if(k==='archMode'){s.architecture.mode=v;s.architecture.step=0;}
 else if(k==='archOp'){s.architecture.operation=v;s.architecture.step=0;}
 else if(k==='policy'){s.scheduler=newScheduler(v,s.scheduler.quantum);state.simTick=0;}
 else if(k==='quantum'){s.scheduler=newScheduler(s.scheduler.policy,+v);state.simTick=0;}
 else if(k==='memPolicy')s.memory=newMemory(v,s.memory.frames.length);
 else if(k==='memFrames')s.memory=newMemory(s.memory.policy,+v);
 else if(k==='permSubject')s.permissions.subject=v;
 else if(k==='permKind')s.permissions.kind=v;
 else if(k==='permOp')s.permissions.op=v;
 else if(k==='mask')s.permissions.mask=v;
 else if(k==='pipeMode'){s.pipes.mode=v;s.pipes.last=null;}
 else if(k==='shellExport'){s.shell.exported=v==='yes';s.shell.ran=false;}
 else if(k==='shellQuote'){s.shell.quoted=v==='yes';s.shell.ran=false;}
 else if(k==='shellFail'){s.shell.pipefail=v==='yes';s.shell.ran=false;}
 else if(k==='networkFault'){s.network.fault=v;s.network.step=0;}
 else if(k==='containerNS')s.containers.namespace=v==='yes';
 else if(k==='containerLimit')s.containers.limited=v==='yes';
 else if(k==='containerSelected')s.containers.selected=v;
 else return false;
 recordSimulationExploration(state.sim);refreshSim(t);return true;
}
function handleSimInput(e){
 if(advancedInput(e.target)){recordSimulationExploration(state.sim);updateSimProgressUI();return true;}
 if(e.target.id!=='ram')return false;
 const ram=state.ram=Number(e.target.value);recordSimulationExploration(state.sim);updateSimProgressUI();
 document.getElementById('sim-ram-label').textContent='Occupation RAM théorique : '+ram+'%';
 document.querySelector('#sim-ram-meter div').style.width=ram+'%';
 document.getElementById('sim-ram-stats').innerHTML=simStat('RAM occupée (8 Gio)',(8*ram/100).toFixed(1)+' Gio')+simStat('RAM libre',(8*(100-ram)/100).toFixed(1)+' Gio')+simStat('Pression illustrative',ram>88?'ÉLEVÉE':'MODÉRÉE');
 return true;
}
