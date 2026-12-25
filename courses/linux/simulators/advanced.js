// Approfondissements interactifs : modèles déterministes, aucune exécution sur l'hôte.
const ADVANCED_SIMULATORS=[
 ...MEC_SIMULATORS,
 {id:'resources',part:1,title:'Partage des ressources',desc:'CPU, périphériques et demandes concurrentes',goal:'Observer comment le noyau coordonne des applications qui se disputent le CPU et les entrées-sorties.',refs:['C-P1-01','C-P1-02']},
 {id:'awk-aggregate',part:2,title:'Calculs et regroupements awk',desc:'Validation, filtres temporels et moyennes',goal:'Valider les champs, filtrer des mesures et calculer des agrégats par groupe sans fausser les résultats.',refs:['C-P2-04','C-P2-06']},
 {id:'script-flow',part:3,title:'Contrôle du flux Bash',desc:'case, conditions, boucles, fonctions et erreurs',goal:'Suivre un script pas à pas et choisir une stratégie de traitement des erreurs qui préserve le statut de sortie.',refs:['C-P3-03','C-P3-04','C-P3-06']},
 {id:'fd-inheritance',part:4,title:'Héritage des descripteurs',desc:'fork, offset partagé, close et exec',goal:'Observer la différence entre un descripteur et une description de fichier ouverte, héritée après fork.',refs:['C-P4-04','C-P4-05','C-P4-06']},
 {id:'mount-persistence',part:5,title:'Systèmes de fichiers et montages',desc:'ext4, tmpfs, procfs, sysfs et fstab',goal:'Comparer les systèmes de fichiers et distinguer la persistance des données de celle de la configuration de montage.',refs:['C-P5-04','C-P5-05','C-P5-06']},
 {id:'cow',part:6,title:'Copy-on-write',desc:'Pages privées après fork et copie à l’écriture',goal:'Visualiser le partage initial des cadres physiques et la copie déclenchée par une écriture dans une page privée.',refs:['C-P6-01','C-P6-02','C-P6-04']},
 {id:'services',part:7,title:'Services systemd et journaux',desc:'État actif, activation, démarrage et diagnostic',goal:'Distinguer démarrage immédiat, activation au boot et diagnostic d’un échec via les journaux.',refs:['C-P7-03']},
 {id:'privileges',part:1,title:'Privilèges et protection',desc:'Mode CPU, identité et opérations protégées',goal:'Distinguer le niveau de privilège du processeur, l’identité Unix et le contrôle des accès.',refs:['C-P1-03','C-P1-04']},
 {id:'regex',part:2,title:'Expressions régulières',desc:'Motifs ERE, classes, ancres et correspondances',goal:'Construire un motif, prévoir les lignes retenues et expliquer la différence entre motif et texte littéral.',refs:['C-P2-05']},
 {id:'log-analysis',part:2,title:'Analyse de journaux Apache',desc:'Filtrage, champs, tri, agrégation et tee',goal:'Construire un traitement reproductible de journaux Apache, sans confondre nombre de requêtes et nombre de valeurs distinctes.',refs:['C-P2-04','C-P2-06']},
 {id:'find-files',part:2,title:'Recherche avancée de fichiers',desc:'find, critères combinés et motifs de nom',goal:'Combiner les critères de recherche et transmettre des noms de fichiers sans ambiguïté.',refs:['C-P2-04','C-P2-05']},
 {id:'text-tools',part:2,title:'Transformations et arguments',desc:'sed, uniq et xargs : trois mécanismes',goal:'Différencier transformation de lignes, regroupement des répétitions et transmission d’arguments.',refs:['C-P2-04','C-P2-05']},
 {id:'shell-expansion',part:3,title:'Expansion des commandes Bash',desc:'Guillemets, découpage et motifs de fichiers',goal:'Prédire les arguments reçus par un programme après les expansions du shell.',refs:['C-P3-01','C-P3-04']},
 {id:'synchronization',part:4,title:'Concurrence et synchronisation',desc:'Entrelacement, section critique et mutex',goal:'Observer une mise à jour perdue et le rôle du mutex dans une section critique.',extension:true,refs:['C-P4-02']},
 {id:'deadlock',part:4,title:'Interblocage',desc:'Attente circulaire et ordre des verrous',goal:'Provoquer une attente circulaire et vérifier comment un ordre global des verrous la prévient.',extension:true,refs:['C-P4-02']},
 {id:'paths',part:5,title:'Résolution des chemins',desc:'Traversée, liens symboliques et montages',goal:'Suivre la résolution d’un chemin et identifier l’effet des liens, des droits et du montage.',refs:['C-P5-02','C-P5-03','C-P5-05']},
 {id:'address-space',part:6,title:'Mémoire d’un processus',desc:'Code, données, tas, pile et allocations',goal:'Distinguer les régions de mémoire d’un processus et la durée de vie des allocations.',refs:['C-P6-01','C-P6-04']},
 {id:'observatory',part:6,title:'Observatoire système',desc:'Mesures CPU, RAM, swap et entrées-sorties',goal:'Croiser plusieurs métriques pour établir une hypothèse de diagnostic.',refs:['C-P6-05','C-P6-06']},
 {id:'virtualization',part:7,title:'Machines virtuelles et conteneurs',desc:'Noyaux, isolation et domaine de panne',goal:'Comparer noyaux, isolation et conséquences d’une panne dans deux modèles de virtualisation.',refs:['C-P7-04','C-P7-05']}
];
const advancedFactories={
 ...MEC_FACTORIES,
 resources:()=>resourceFactory(),
 'awk-aggregate':()=>({hour:'all',service:'all',group:'service'}),
 'script-flow':()=>({mode:'all',missing:'none',policy:'continue',step:0}),
 'fd-inheritance':()=>({parentOpen:true,child:false,childOpen:false,executed:false,cloexec:false,offset:0,log:['Parent : open("demo.txt", O_RDONLY) = 3']}),
 'mount-persistence':()=>({kind:'ext4',mounted:false,saved:false,content:false,log:[]}),
 cow:()=>({child:false,parentPage:1,childPage:null,serial:1,pages:{1:'A'},copies:0,faults:0,log:[]}),
 services:()=>({config:'ok',enabled:false,status:'inactive',boot:0,log:[]}),
 privileges:()=>({identity:'student',operation:'protected',done:false}),
 regex:()=>({dataset:'status',pattern:'^[45][0-9]{2}$'}),
 'log-analysis':()=>({filter:'all',group:'status',step:0}),
 'find-files':()=>({type:'all',pattern:'all',large:false}),
 'text-tools':()=>({tool:'sed',mode:'first',done:false}),
 'shell-expansion':()=>({example:'variable',quote:'none',done:false}),
 synchronization:()=>({mutex:false,value:0,owner:null,threads:[{phase:0,temp:null},{phase:0,temp:null}],log:[]}),
 deadlock:()=>({order:'opposite',owners:[null,null],threads:[{held:[],waiting:null,done:false},{held:[],waiting:null,done:false}],log:[]}),
 paths:()=>({path:'link',traverse:true,mounted:true,step:0}),
 'address-space':()=>({frames:[],allocations:[],serial:0,log:[]}),
 observatory:()=>({scenario:'cpu',diagnosis:'',checked:false}),
 virtualization:()=>({kind:'container',failure:'none',count:2})
};
const advancedState=Object.fromEntries(Object.entries(advancedFactories).map(([id,f])=>[id,f()]));
const advActions=(...items)=>`<div class="actions">${items.map(([id,label,disabled=false,primary=false])=>simButton('adv-'+id,label,disabled,primary)).join('')}</div>`;
const advLog=log=>`<div class="sim-log" aria-label="Journal de simulation">${log.length?log.slice(-12).map(x=>`<div>${esc(x)}</div>`).join(''):'Aucune opération effectuée.'}</div>`;
const advOutput=(text,kind='')=>`<p class="sim-output ${kind}" role="status">${esc(text)}</p>`;
const advCard=(title,body,kind='')=>`<article class="sim-tile ${kind}"><h3>${esc(title)}</h3>${body}</article>`;
const advMeter=(name,n)=>`<div class="sim-resource"><div><strong>${esc(name)}</strong><span>${n} %</span></div><div class="meter" role="progressbar" aria-label="${esc(name)}" aria-valuenow="${n}" aria-valuemin="0" aria-valuemax="100"><div style="width:${n}%"></div></div></div>`;

// P1 – Le mode CPU n'est pas l'identité Unix.
function privilegeResult(identity,operation){
 if(operation==='instruction')return {kernel:false,ok:false,steps:['Instruction privilégiée en mode utilisateur','Exception matérielle','Instruction non exécutée'],message:'Instruction refusée : même un programme root s’exécute normalement en mode utilisateur.'};
 if(operation==='protected'&&identity!=='root')return {kernel:true,ok:false,steps:['open() en mode utilisateur','Entrée contrôlée dans le noyau','Vérification des droits','Retour : EACCES'],message:'Accès refusé par le contrôle des droits Unix simplifié.'};
 return {kernel:true,ok:true,steps:[operation==='pid'?'getpid() en mode utilisateur':'open() en mode utilisateur','Entrée contrôlée dans le noyau','Service autorisé','Retour en mode utilisateur'],message:operation==='pid'?'PID renvoyé : 2042.':'Descripteur renvoyé : 3. Accès autorisé dans le modèle.'};
}
function privilegesView(){
 const s=advancedState.privileges,r=privilegeResult(s.identity,s.operation);
 return `<div class="sim-controls">${simSelect('adv-identity','Identité',[['student','Étudiant (UID 1000)'],['root','root (UID 0)']],s.identity)}${simSelect('adv-operation','Opération',[['protected','Ouvrir un fichier privé de root'],['public','Ouvrir un fichier public'],['pid','Obtenir son PID'],['instruction','Exécuter une instruction privilégiée directement']],s.operation)}</div>`+
 `<div class="sim-mini-grid">${advCard('Espace utilisateur','<p>Application · '+esc(s.identity)+'</p><p>Mode CPU utilisateur</p>')}${advCard('Noyau Linux','<p>Mode CPU privilégié</p><p>Contrôles des opérations protégées</p>',s.done&&r.kernel?'selected':'')}</div>`+
 advActions(['priv-run','Tester l’opération',false,true])+
 (s.done?`<ol class="sim-path-list">${r.steps.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`+advOutput(r.message,r.ok?'sim-good':'sim-error'):advOutput('Prédit le résultat avant de tester : l’identité root suffit-elle à exécuter une instruction privilégiée ?'))+
 simObserve('Pourquoi sudo ne transforme-t-il pas une application en code noyau ?','sudo peut changer l’identité et les capacités du programme, pas son mode matériel d’exécution.')+
 simNote('Modèle de permissions classiques ; root est supposé disposer de CAP_DAC_OVERRIDE dans ce scénario. L’exception matérielle et son traitement sont simplifiés.');
}

// P3 – Expansions bornées et liste d'arguments calculée, pas un shell général.
const expansionFixtures={
 variable:{token:'$nom',value:'rapport final.txt',expanded:['rapport','final.txt'],quoted:['rapport final.txt']},
 glob:{token:'*.txt',value:'*.txt',expanded:['notes.txt','rapport final.txt'],quoted:['*.txt']},
 unset:{token:'$absente',value:'',expanded:[],quoted:['']}
};
function expansionResult(example,quote){
 const f=expansionFixtures[example];
 const token=quote==='single'?"'"+f.token+"'":quote==='double'?'"'+f.token+'"':f.token;
 const args=quote==='single'?[f.token]:quote==='double'?f.quoted:f.expanded;
 return {command:'printf "<%s>\\n" '+token,args,token,
 explanation:quote==='single'?'Les apostrophes protègent le texte littéral.':quote==='double'?'Les guillemets doubles préservent un argument ; les variables sont développées.':example==='glob'?'Le motif non protégé est remplacé par les noms correspondants.':'L’expansion non protégée est soumise au découpage en mots.'};
}
function expansionView(){
 const s=advancedState['shell-expansion'],r=expansionResult(s.example,s.quote);
 return `<div class="sim-controls">${simSelect('adv-example','Expression',[['variable','Variable contenant un espace'],['glob','Motif *.txt'],['unset','Variable non définie']],s.example)}${simSelect('adv-quote','Protection',[['none','Sans guillemets'],['double','Guillemets doubles'],['single','Apostrophes']],s.quote)}</div><p class="muted small">Répertoire : notes.txt · rapport final.txt · image.png. Variable nom="rapport final.txt".</p><div class="code">${esc(r.command)}</div>`+
 advActions(['exp-run','Développer les arguments',false,true])+
 (s.done?`<div class="sim-stats">${simStat('Arguments après le format',r.args.length)}${simStat('Expression initiale',r.token)}</div><div class="sim-mini-grid">${r.args.map((x,i)=>advCard('Argument '+(i+1),`<div class="code">${esc(x||'(chaîne vide)')}</div>`)).join('')}</div>`+advOutput(r.explanation):advOutput('Combien d’arguments seront transmis ? Compare les trois protections.'))+
 simObserve('Pourquoi un nom contenant un espace doit-il souvent être écrit "$nom" ?','Les guillemets doubles évitent le découpage en mots et l’expansion des motifs issus de la variable.')+
 simNote('Bash, IFS par défaut, fichiers fixes, options usuelles et nounset désactivé. Seuls les arguments après le format printf sont comptés.');
}

// P4 – Incrément non atomique, l'élève choisit l'entrelacement.
const syncNames=['Lire','Calculer +1','Écrire','Terminé'];
function syncStep(s,i){
 const t=s.threads[i],name='T'+(i+1);
 if(t.phase===3)return false;
 if(s.mutex&&s.owner!==null&&s.owner!==i){s.log.push(name+' attend le mutex.');return false}
 if(t.phase===0){if(s.mutex)s.owner=i;t.temp=s.value;s.log.push(name+' lit '+s.value+(s.mutex?' (mutex acquis)':''));}
 else if(t.phase===1){t.temp++;s.log.push(name+' calcule '+t.temp);}
 else {s.value=t.temp;s.log.push(name+' écrit '+s.value+(s.mutex?' (mutex libéré)':''));if(s.mutex)s.owner=null;}
 t.phase++;return true;
}
function synchronizationView(){
 const s=advancedState.synchronization,done=s.threads.every(t=>t.phase===3);
 return `<div class="sim-controls">${simSelect('adv-mutex','Protection',[['no','Sans mutex'],['yes','Avec mutex']],s.mutex?'yes':'no')}</div><div class="sim-stats">${simStat('Compteur partagé',s.value)}${simStat('Mutex',s.mutex?(s.owner===null?'Libre':'T'+(s.owner+1)):'Non utilisé')}${simStat('Résultat attendu','2')}</div><div class="sim-mini-grid">${s.threads.map((t,i)=>advCard('Thread T'+(i+1),`<p>Copie locale : ${t.temp??'—'}</p><p>Prochaine opération : ${syncNames[t.phase]}</p>`+advActions(['sync-'+i,syncNames[t.phase],t.phase===3,true]),s.mutex&&s.owner===i?'selected':'')).join('')}</div>`+
 advActions(['sync-demo','Jouer un entrelacement',done],['sync-reset','Recommencer'])+
 advOutput(done?s.value===2?'Résultat correct : deux incréments ont été comptés.':'Mise à jour perdue : les deux threads ont lu la même valeur.':'Choisis le prochain thread. Essaie de faire lire les deux threads avant une écriture.',done?(s.value===2?'sim-good':'sim-error'):'')+advLog(s.log)+
 simObserve('Le mutex garantit-il que T1 passe toujours avant T2 ?','Non. Il garantit l’exclusion mutuelle dans la section protégée, pas l’ordre d’acquisition.')+
 simNote('Extension du cours sur les threads. Chaque lecture, calcul et écriture est un événement atomique dans ce modèle séquentiellement cohérent ; un mutex protège les trois opérations.');
}

// P4 – Deux verrous exclusifs, deux ressources, attente circulaire vérifiable.
function deadlockStep(s,i){
 const t=s.threads[i],name='T'+(i+1);
 if(t.done)return false;
 if(t.held.length===2){
  for(const r of t.held)s.owners[r]=null;
  t.held=[];t.done=true;t.waiting=null;s.log.push(name+' termine et libère R1 et R2.');return true;
 }
 const order=i===1&&s.order==='opposite'?[1,0]:[0,1];
 const r=order[t.held.length];
 if(s.owners[r]!==null){t.waiting=r;s.log.push(name+' attend R'+(r+1)+'.');return false;}
 t.waiting=null;t.held.push(r);s.owners[r]=i;s.log.push(name+' acquiert R'+(r+1)+'.');return true;
}
function circularWait(s){return s.threads.every((t,i)=>t.waiting!==null&&s.owners[t.waiting]===1-i)}
function deadlockView(){
 const s=advancedState.deadlock,locked=circularWait(s),done=s.threads.every(t=>t.done);
 const next=(t,i)=>t.done?'Terminé':t.held.length===2?'Libérer les ressources':'Demander R'+((i===1&&s.order==='opposite'?[1,0]:[0,1])[t.held.length]+1);
 return `<div class="sim-controls">${simSelect('adv-lock-order','Ordre d’acquisition',[['opposite','T1 : R1 → R2 ; T2 : R2 → R1'],['same','T1 et T2 : R1 → R2']],s.order)}</div><div class="sim-mini-grid">${s.owners.map((owner,i)=>advCard('Ressource R'+(i+1),`<p>${owner===null?'Libre':'Détenue par T'+(owner+1)}</p>`,owner===null?'':'selected')).join('')}</div><div class="sim-mini-grid">${s.threads.map((t,i)=>advCard('Thread T'+(i+1),`<p>Détenues : ${t.held.map(r=>'R'+(r+1)).join(', ')||'—'}</p><p>Attente : ${t.waiting===null?'—':'R'+(t.waiting+1)}</p>`+advActions(['lock-'+i,next(t,i),t.done||locked,true]),locked?'sim-error':'')).join('')}</div>`+
 advActions(['lock-demo','Jouer le scénario',locked||done],['lock-reset','Recommencer'])+
 advOutput(locked?'Interblocage détecté : T1 attend T2 et T2 attend T1.':done?'Les deux threads ont terminé.':'Teste les acquisitions et observe les ressources détenues et attendues.',locked?'sim-error':done?'sim-good':'')+advLog(s.log)+
 simObserve('Pourquoi un ordre global réduit-il le risque d’interblocage ?','Les threads ne peuvent pas former de cycle d’attente lorsqu’ils acquièrent tous les verrous dans un ordre strict commun.')+
 simNote('Extension du cours. Modèle limité à deux threads et deux mutex exclusifs, sans préemption des verrous ni temporisation. Une attente seule n’est pas un interblocage.');
}

// P5 – Résolution locale, choix du montage et droit de traversée.
const pathOptions={file:'/home/student/docs/rapport.txt',link:'/home/student/raccourci',mount:'/mnt/data/notes.txt'};
function resolvePath(s){
 const path=pathOptions[s.path],steps=[['/','Racine du système de fichiers']];
 if(s.path==='mount'){
  steps.push(['/mnt','Traversée du répertoire'],['/mnt/data',s.mounted?'Franchissement du point de montage : volume de données':'Aucun volume monté : répertoire sous-jacent']);
  if(!s.mounted)return {steps:[...steps,['notes.txt','Nom absent']],ok:false,result:'ENOENT · le fichier est absent du répertoire sous-jacent.'};
  return {steps:[...steps,['notes.txt','Inode du volume monté : 301']],ok:true,result:'Chemin résolu → inode 301 du volume de données.'};
 }
 steps.push(['/home','Traversée du répertoire'],['/home/student','Traversée du répertoire']);
 if(s.path==='link')steps.push(['raccourci','Lien relatif → docs/rapport.txt']);
 steps.push(['docs',s.traverse?'Droit x : traversée autorisée':'Droit x absent : traversée interdite']);
 if(!s.traverse)return {steps,ok:false,result:'EACCES · impossible de traverser docs, même si rapport.txt est lisible.'};
 return {steps:[...steps,['rapport.txt','Inode 41']],ok:true,result:'Chemin résolu → inode 41.'};
}
function pathsView(){
 const s=advancedState.paths,r=resolvePath(s),done=s.step>=r.steps.length;
 return `<div class="sim-controls">${simSelect('adv-path','Chemin',Object.entries(pathOptions),s.path)}${simSelect('adv-traverse','Droit x de docs',[['yes','Autorisé'],['no','Refusé']],s.traverse?'yes':'no')}${simSelect('adv-mounted','Volume /mnt/data',[['yes','Monté'],['no','Non monté']],s.mounted?'yes':'no')}</div><div class="code">${esc(pathOptions[s.path])}</div><ol class="sim-path-list">${r.steps.map(([name,detail],i)=>`<li class="${i<s.step?'':'sim-pending'}"><strong>${esc(name)}</strong><span>${i<s.step?esc(detail):'À résoudre'}</span></li>`).join('')}</ol>`+
 advActions(['path-next','Résoudre l’étape suivante',done,true],['path-all','Résoudre le chemin',done])+
 advOutput(done?r.result:'Étapes résolues : '+s.step+' / '+r.steps.length,done?(r.ok?'sim-good':'sim-error'):'')+
 simObserve('Pourquoi un fichier lisible peut-il être inaccessible ?','La résolution nécessite notamment le droit de recherche x sur tous les répertoires traversés.')+
 simNote('Arbre de fichiers fixe, lien relatif unique, pas de boucles de liens, de .., d’ACL ni de résolution réelle sur l’ordinateur.');
}

// P6 – Modèle d'espace virtuel, allocations logiques (pas RSS).
function addressAction(s,a){
 if(a==='call'&&s.frames.length<8){s.frames.push(1);s.log.push('Appel : nouvelle frame illustrative (1 Kio).');}
 if(a==='return'&&s.frames.length){s.frames.pop();s.log.push('Retour : frame retirée.');}
 if(a==='malloc'&&s.allocations.length<8){s.serial++;s.allocations.push({id:s.serial,size:4});s.log.push('malloc(4096) : bloc '+s.serial+' alloué.');}
 if(a==='free'&&s.allocations.length){const b=s.allocations.pop();s.log.push('free() : bloc '+b.id+' libéré pour réutilisation.');}
}
function addressView(){
 const s=advancedState['address-space'],stack=s.frames.length,heap=s.allocations.reduce((n,a)=>n+a.size,0);
 return `<div class="sim-memory-layout"><div class="sim-memory-region"><span>Adresses hautes</span><strong>Pile (stack) · ${stack} Kio de frames simulées</strong><div class="sim-blocks">${s.frames.map((_,i)=>`<span>F${i+1}</span>`).join('')||'<span>Aucune frame ajoutée</span>'}</div></div><div class="sim-memory-gap">↓ Pile · espace virtuel · Tas ↑</div><div class="sim-memory-region"><strong>Tas (heap) · ${heap} Kio alloués</strong><div class="sim-blocks">${s.allocations.map(a=>`<span>Bloc ${a.id} · 4 Kio</span>`).join('')||'<span>Aucun bloc ajouté</span>'}</div></div><div class="sim-memory-region"><strong>BSS · données statiques initialisées à zéro</strong></div><div class="sim-memory-region"><strong>Data · données statiques initialisées</strong></div><div class="sim-memory-region"><strong>Text · instructions exécutables</strong><span>Adresses basses</span></div></div>`+
 advActions(['address-call','Appeler une fonction',stack>=8,true],['address-return','Retour de fonction',!stack],['address-malloc','malloc(4096)',s.allocations.length>=8,true],['address-free','free(dernier bloc)',!s.allocations.length])+
 advOutput('Pile ajoutée : '+stack+' Kio · allocations vivantes : '+heap+' Kio. Les deux compteurs sont indépendants.')+advLog(s.log)+
 simObserve('free() garantit-il une baisse immédiate de la RAM physique utilisée ?','Non. L’allocateur peut conserver la mémoire pour la réutiliser ; la mémoire virtuelle, les allocations et les pages résidentes sont des mesures différentes.')+
 simNote('Disposition illustrative, non à l’échelle. Frames de 1 Kio et blocs de 4 Kio en exemples fixes ; pas d’ASLR, mmap, fragmentation ni mesure RSS. free cible uniquement le dernier bloc pour cette démonstration.');
}

// P6 – Scénarios de diagnostic, mesures cohérentes mais fictives.
const observationScenarios={
 cpu:{label:'Calcul intensif',metrics:[95,45,0,8],available:68,runq:9,swap:'0 / 0',wait:1,command:'top / ps',answer:'cpu',detail:'CPU presque saturé et file d’exécution longue ; la pression mémoire et l’attente E/S sont faibles.'},
 memory:{label:'Pression mémoire',metrics:[38,97,30,62],available:4,runq:1,swap:'320 / 460',wait:19,command:'free -h / vmstat 1',answer:'memory',detail:'Mémoire disponible faible et activité de swap soutenue ; observer si/so, pas seulement la mémoire utilisée.'},
 io:{label:'En attente d’entrées-sorties',metrics:[20,55,0,96],available:58,runq:1,swap:'0 / 0',wait:34,command:'vmstat 1 / top',answer:'io',detail:'Attente E/S importante et disque très occupé ; le CPU n’est pas saturé.'},
 normal:{label:'Charge normale',metrics:[25,48,0,10],available:64,runq:1,swap:'0 / 0',wait:1,command:'top / vmstat 1',answer:'normal',detail:'Aucun des indicateurs de ce scénario ne suggère un goulot d’étranglement manifeste.'}
};
const diagnosisChoices=[['','Choisir une hypothèse'],['cpu','Saturation CPU'],['memory','Pression mémoire'],['io','Attente d’entrées-sorties'],['normal','Pas de saturation manifeste']];
function observatoryView(){
 const s=advancedState.observatory,r=observationScenarios[s.scenario];
 return `<div class="sim-controls">${simSelect('adv-observe-scenario','Situation',Object.entries(observationScenarios).map(([id,o],i)=>[id,'Scénario '+(i+1)]),s.scenario)}</div><div class="sim-mini-grid">${['CPU occupé (hors iowait)','RAM occupée (illustration)','Swap occupé','Activité disque'].map((m,i)=>`<article class="sim-tile">${advMeter(m,r.metrics[i])}</article>`).join('')}</div><div class="sim-stats">${simStat('MemAvailable (estimée)',r.available+' %')}${simStat('File exécutable r',r.runq)}${simStat('Swap si / so (Kio/s)',r.swap)}${simStat('I/O wait',r.wait+' %')}</div><div class="sim-controls">${simSelect('adv-diagnosis','Hypothèse',diagnosisChoices,s.diagnosis)}</div>`+
 advActions(['diagnose','Vérifier mon diagnostic',!s.diagnosis,true])+
 advOutput(s.checked?(s.diagnosis===r.answer?'Diagnostic cohérent. ':'Diagnostic à revoir. ')+r.detail+' Commandes utiles : '+r.command:'Observe les indicateurs, sélectionne le problème principal, puis vérifie ton hypothèse.',s.checked?(s.diagnosis===r.answer?'sim-good':'sim-error'):'')+
 simObserve('Une RAM très occupée signifie-t-elle toujours une pénurie de mémoire ?','Non. Le cache réutilisable est normal ; il faut considérer la mémoire disponible, la pression et l’activité de swap.')+
 simNote('MemAvailable estime la RAM utilisable sans swap, en tenant compte notamment du cache récupérable ; ce n’est pas simplement la RAM non occupée. Mesures synthétiques, pas celles du navigateur. Les seuils ne sont pas universels ; un diagnostic réel exige des séries temporelles et du contexte.');
}

// P7 – Comparaison d'architecture et portée d'une panne de noyau.
function virtualizationImpact(kind,count,failure){
 return Array.from({length:count},(_,i)=>failure==='host'||(failure==='kernel'&&(kind==='container'||i===0))||(failure==='app'&&i===0));
}
function virtualizationView(){
 const s=advancedState.virtualization,affected=virtualizationImpact(s.kind,s.count,s.failure);
 return `<div class="sim-controls">${simSelect('adv-virt-kind','Architecture',[['container','Conteneurs Linux'],['vm','Machines virtuelles']],s.kind)}${simSelect('adv-virt-count','Charges de travail',[[2,'2'],[3,'3'],[4,'4']],s.count)}${simSelect('adv-virt-failure','Événement',[['none','Aucune panne'],['app','Arrêt de l’application A'],['kernel',s.kind==='vm'?'Panne du noyau invité A':'Panne du noyau Linux partagé'],['host','Panne matérielle de l’hôte']],s.failure)}</div><div class="sim-mini-grid">${affected.map((down,i)=>advCard((s.kind==='container'?'Conteneur ':'VM ')+String.fromCharCode(65+i),`<p>Application ${String.fromCharCode(65+i)} · ${down?'Indisponible':'Disponible'}</p><div class="sim-virt-layer">${s.kind==='vm'?'Noyau invité '+String.fromCharCode(65+i):'Espace isolé (namespaces / cgroups)'}</div>`,down?'sim-error':'sim-good')).join('')}</div><div class="sim-kernel"><strong>${s.kind==='container'?'Noyau Linux partagé':'Hyperviseur'}</strong><span>Couche commune</span><strong>Matériel hôte</strong></div><div class="sim-stats">${simStat('Noyaux invités distincts',s.kind==='vm'?s.count:0)}${simStat('Applications indisponibles',affected.filter(Boolean).length+' / '+s.count)}</div>`+
 advOutput(s.failure==='none'?'Compare les couches, puis simule une panne.':affected.filter(Boolean).length+' application(s) affectée(s) dans ce scénario. La portée de la panne dépend de la couche concernée.')+
 simObserve('Une VM est-elle protégée contre une panne de l’hôte physique ?','Non. Les VMs peuvent isoler les noyaux invités, mais partagent encore le matériel et une couche de virtualisation.')+
 simNote('Modèle simplifié de VMs classiques et de conteneurs Linux sur un seul hôte, sans redondance ni redémarrage automatique. Il ne garantit pas une isolation parfaite.');
}

// P2 — données fictives et expressions régulières bornées. Pas de shell réel.
const regexCases={
 status:{label:'Codes HTTP',rows:['200','301','403','404','500','503','abc','204'],pattern:'^[45][0-9]{2}$'},
 files:{label:'Noms de fichiers',rows:['notes.txt','rapport.log','rapport final.log','archive.tar.gz','access.log.1','error.log','README','rapport.csv'],pattern:'[.]log$'},
 messages:{label:'Messages du journal',rows:['INFO Service prêt','WARN Cache plein','ERROR Accès refusé','INFO Test ERROR simulé','ERROR Disque plein','WARN Latence élevée'],pattern:'^ERROR|^WARN'}
};
const regexPresets=['^[45][0-9]{2}$','^2[0-9]{2}$','^404$','[.]log$','^ERROR|^WARN'];
function boundedRegex(pattern){
 // Sous-ensemble ERE sans groupes, échappements, extensions JS ni quantificateurs imbriqués.
 // Maximum 4 répétitions sur des lignes courtes et un corpus fixe.
 if(!pattern||pattern.length>48||!/^[a-zA-Z0-9 .^$|[\]{}+*?,_-]+$/.test(pattern))return null;
 if((pattern.match(/[+*?{]/g)||[]).length>4||/[+*?}][+*?{]/.test(pattern))return null;
 if((pattern.match(/\{/g)||[]).length!==(pattern.match(/\{[0-9]{1,2}(?:,[0-9]{1,2})?\}/g)||[]).length)return null;
 for(const m of pattern.matchAll(/\{(\d+)(?:,(\d+))?\}/g))if(+m[1]>12||(m[2]!==undefined&&(+m[2]>12||+m[2]<+m[1])))return null;
 try{return new RegExp(pattern)}catch{return null}
}
function regexResult(s){
 const rows=regexCases[s.dataset].rows,re=boundedRegex(s.pattern);
 if(!re)return {valid:false,rows:[]};
 return {valid:true,rows:rows.map(line=>({line,match:line.match(re)}))};
}
function regexResults(s){
 const r=regexResult(s);
 if(!r.valid)return advOutput('Motif vide, invalide ou hors du sous-ensemble pris en charge. Utilise des caractères, classes, ancres, alternatives simples et répétitions bornées.','sim-error');
 const count=r.rows.filter(x=>x.match).length;
 return `<div class="code">${esc("grep -E '"+s.pattern+"' exemple.txt")}</div><div class="sim-stats">${simStat('Lignes retenues',count+' / '+r.rows.length)}${simStat('Statut grep',count?'0 (correspondance)':'1 (aucune correspondance)')}</div><div class="sim-regex-list" aria-label="Lignes et correspondances">${r.rows.map(({line,match})=>`<div class="sim-regex-row"><code>${match?esc(line.slice(0,match.index))+'<mark>'+esc(match[0]||'∅')+'</mark>'+esc(line.slice(match.index+match[0].length)):esc(line)}</code><span class="${match?'sim-match':''}">${match?'Retenue':'Écartée'}</span></div>`).join('')}</div>`+advOutput(count+'/'+r.rows.length+' lignes correspondent. Le premier segment correspondant est mis en évidence.');
}
function regexView(){
 const s=advancedState.regex;
 return `<div class="sim-controls">${simSelect('adv-regex-data','Corpus',Object.entries(regexCases).map(([k,x])=>[k,x.label]),s.dataset)}<label class="sim-field"><span>Expression régulière (ERE simplifiée)</span><input id="sim-regex-pattern" maxlength="48" type="text" value="${esc(s.pattern)}" spellcheck="false" aria-label="Expression régulière"></label></div><div class="actions">${regexPresets.map((p,i)=>simButton('adv-regex-preset-'+i,esc(p))).join('')}</div><div id="sim-regex-result">${regexResults(s)}</div>`+
 simObserve('Quelle est la différence entre [.]log$ et .log ?','[.] correspond au point littéral, $ à la fin de ligne ; sans classe, le point correspond à n’importe quel caractère du modèle.')+
 simNote('Corpus fixe. Sous-ensemble d’ERE compatible avec les exemples présentés : pas de groupes, backreferences ni classes POSIX nommées ; comparaison sensible à la casse. Le moteur du navigateur ne reproduit pas toutes les règles POSIX (notamment le plus long segment). Le statut affiché concerne la sélection des lignes.');
}

const apacheRows=[
 ['192.0.2.10','GET','/index.html',200,1240],['192.0.2.11','GET','/login',200,820],
 ['192.0.2.10','GET','/admin',403,168],['192.0.2.12','GET','/logo.png',404,190],
 ['192.0.2.11','POST','/api/data',500,230],['192.0.2.10','GET','/index.html',200,1240],
 ['192.0.2.12','GET','/logo.png',404,190],['192.0.2.13','GET','/api/status',503,220],
 ['192.0.2.10','GET','/contact',200,600],['192.0.2.11','GET','/login',302,0]
];
const apacheLine=(r,i)=>`${r[0]} - - [25/Dec/2026:10:00:${String(i).padStart(2,'0')} +0000] "${r[1]} ${r[2]} HTTP/1.1" ${r[3]} ${r[4]}`;
const apacheSource=[...apacheRows.map(apacheLine),'ligne incomplète à contrôler'];
const logKinds={status:{field:9,index:3,label:'Codes HTTP'},client:{field:1,index:0,label:'Clients'},path:{field:7,index:2,label:'Ressources demandées'}};
function logPipeline(s){
 const kind=logKinds[s.group],cond=s.filter==='all'?'':s.filter==='errors'?' && $9 ~ /^[45]/':' && $9 ~ /^'+s.filter+'/';
 const filterCmd="awk 'NF == 10 && $9 ~ /^[1-5][0-9][0-9]$/"+cond+"' access.log";
 const selected=apacheRows.map((row,i)=>({row,line:apacheLine(row,i)})).filter(({row})=>s.filter==='all'||(s.filter==='errors'?row[3]>=400:String(row[3]).startsWith(s.filter)));
 const values=selected.map(({row})=>String(row[kind.index]));
 const sorted=values.slice().sort(),groups=[];
 for(const x of sorted){if(groups.length&&groups.at(-1).value===x)groups.at(-1).n++;else groups.push({value:x,n:1})}
 const aggregate=groups.map(g=>String(g.n).padStart(7,' ')+' '+g.value);
 const commands=[filterCmd,"awk '{print $"+kind.field+"}'",'LC_ALL=C sort','uniq -c','tee bilan.txt'];
 const stages=[{name:'Source',lines:apacheSource,command:'cat access.log',hint:'Vérifier la structure : une ligne est volontairement incomplète.'},{name:'Filtrage',lines:selected.map(x=>x.line),command:filterCmd,hint:'La condition contrôle le format simplifié et sélectionne les codes demandés.'},{name:'Extraction',lines:values,command:commands.slice(0,2).join(' | '),hint:'awk sélectionne un champ par ligne.'},{name:'Tri',lines:sorted,command:commands.slice(0,3).join(' | '),hint:'Le tri rapproche les valeurs identiques.'},{name:'Agrégation',lines:aggregate,command:commands.slice(0,4).join(' | '),hint:'uniq -c compte les occurrences consécutives après le tri.'},{name:'Conservation',lines:aggregate,command:commands.join(' | '),hint:'tee conserve le rapport dans un fichier virtuel tout en le transmettant sur stdout.'}];
 return {stages,groups,selected:selected.length,rejected:apacheSource.length-apacheRows.length,aggregate};
}
function logsView(){
 const s=advancedState['log-analysis'],r=logPipeline(s),stage=r.stages[s.step],done=s.step===r.stages.length-1;
 return `<div class="sim-controls">${simSelect('adv-log-filter','Filtre HTTP',[['all','Toutes les réponses valides'],['2','Succès 2xx'],['3','Redirections 3xx'],['4','Erreurs client 4xx'],['5','Erreurs serveur 5xx'],['errors','Erreurs 4xx et 5xx']],s.filter)}${simSelect('adv-log-group','Regrouper par',Object.entries(logKinds).map(([k,v])=>[k,v.label]),s.group)}</div><div class="sim-log-stages">${r.stages.map((x,i)=>`<button data-sim-action="adv-log-step-${i}" class="${i===s.step?'selected':''}" aria-pressed="${i===s.step}">${esc(x.name)}</button>`).join('')}</div><div class="code">${esc(stage.command)}</div><p>${esc(stage.hint)}</p><pre class="code sim-text-output" aria-label="Résultat de l’étape">${esc(stage.lines.join('\n')||'(aucune ligne)')}</pre><div class="sim-stats">${simStat('Lignes à cette étape',stage.lines.length)}${s.step>0?simStat('Requêtes retenues',r.selected)+simStat('Lignes mal formées',r.rejected):''}</div>`+
 advActions(['log-back','← Étape précédente',s.step===0],['log-next','Étape suivante →',done,true])+
 (s.step>=4?`<div class="sim-stats">${simStat('Valeurs distinctes',r.groups.length)}${simStat('Total des occurrences',r.groups.reduce((n,g)=>n+g.n,0))}</div>`:'')+
 (done?advOutput('Rapport fictif bilan.txt enregistré ; '+r.selected+' requêtes agrégées. Aucun fichier réel modifié.','sim-good'):'')+
 simObserve('Pourquoi sort | uniq -c plutôt que uniq -c seul ?','uniq compte uniquement les répétitions adjacentes ; trier avant de compter rassemble les valeurs identiques.')+
 simNote('Journal Apache synthétique de format commun simplifié, adresses de documentation et horodatages fictifs. Le contrôle de format ne remplace pas un parseur de journaux réel ; aucune donnée de serveur n’est consultée.');
}

// P2 — find : le motif shell -name est différent d'une ERE.
const findEntries=[
 {path:'.',type:'d',size:4}, {path:'./logs',type:'d',size:4},{path:'./logs/access.log',type:'f',size:12},{path:'./logs/error.log',type:'f',size:7},{path:'./logs/rapport final.log',type:'f',size:2},
 {path:'./archives',type:'d',size:4},{path:'./archives/access.log',type:'f',size:45},{path:'./archives/notes.txt',type:'f',size:1},{path:'./notes.txt',type:'f',size:3},{path:'./raccourci.log',type:'l',size:1}
];
function findResult(s){
 const clauses=['find .'];
 if(s.type!=='all')clauses.push('-type '+s.type);
 if(s.pattern!=='all')clauses.push("-name '"+s.pattern+"'");
 if(s.large)clauses.push('-size +10k');
 const rows=findEntries.map(e=>{const base=e.path.split('/').at(-1),checks=[s.type==='all'||e.type===s.type,s.pattern==='all'||base.endsWith(s.pattern.slice(1)),!s.large||e.size>10];return {...e,match:checks.every(Boolean),checks}});
 return {command:clauses.join(' '),rows,matches:rows.filter(r=>r.match)};
}
function findView(){
 const s=advancedState['find-files'],r=findResult(s);
 return `<div class="sim-controls">${simSelect('adv-find-type','Type',[['all','Tous'],['f','Fichier ordinaire (-type f)'],['d','Répertoire (-type d)'],['l','Lien symbolique (-type l)']],s.type)}${simSelect('adv-find-pattern','Nom',[['all','Tous'],['*.log','*.log'],['*.txt','*.txt']],s.pattern)}${simSelect('adv-find-size','Taille',[['no','Toutes'],['yes','Plus de 10 Kio (-size +10k)']],s.large?'yes':'no')}</div><div class="code">${esc(r.command)}</div>`+
 simTable(['Chemin','Type','Taille (Kio)','Résultat'],r.rows.map(e=>[e.path,e.type,e.size,e.match?'Retenu':'Écarté']))+
 `<div class="sim-stats">${simStat('Entrées retenues',r.matches.length)}${simStat('Critères','ET logique')}</div>`+
 simObserve('Pourquoi protéger "*.log" avec des guillemets ?','Pour éviter que le shell développe le motif avant find. -name applique un motif de nom de fichier, pas une expression régulière grep -E.')+
 simNote('Arbre virtuel fixe. Tailles en multiples entiers de Kio, incluant la taille illustrative des entrées de répertoire ; find sans -L ne suit pas les liens symboliques. Aucun fichier réel recherché.');
}

// P2 — sed, uniq et xargs : trois mécanismes différents, résultats reproductibles.
const textRows=['ERROR disque ERROR','INFO démarrage','WARN délai','ERROR réseau','INFO démarrage'];
const fileArgs=['./logs/access.log','./logs/rapport final.log','./logs/error.log'];
function textTransform(s){
 if(s.tool==='sed'){
  const commands={first:"sed 's/ERROR/ALERTE/'",all:"sed 's/ERROR/ALERTE/g'",delete:"sed '/^INFO/d'"};
  return {source:textRows,command:commands[s.mode],lines:s.mode==='delete'?textRows.filter(x=>!x.startsWith('INFO')):textRows.map(x=>s.mode==='first'?x.replace('ERROR','ALERTE'):x.replaceAll('ERROR','ALERTE')),detail:'sed transforme le flux de sortie sans modifier le fichier source (pas de -i).'};
 }
 if(s.tool==='uniq'){
  const input=['alpha','beta','alpha','alpha','beta'],rows=s.mode==='sort'?input.slice().sort():input;
  const groups=[];
  for(const x of rows){if(groups.length&&groups.at(-1).x===x)groups.at(-1).n++;else groups.push({x,n:1})}
  return {source:input,command:s.mode==='sort'?'LC_ALL=C sort | uniq -c':'uniq -c',lines:groups.map(g=>g.n+' '+g.x),detail:s.mode==='sort'?'Le tri rend les répétitions adjacentes.':'Les occurrences non adjacentes restent séparées.'};
 }
 const args=s.mode==='nul'?fileArgs:fileArgs.join('\n').split(/\s+/);
 return {source:fileArgs,command:s.mode==='nul'?"find ./logs -type f -name '*.log' -print0 | xargs -0 -r wc -l":"find ./logs -type f -name '*.log' | xargs -r wc -l",lines:args.map((x,i)=>'argv['+(i+1)+'] = '+JSON.stringify(x)),detail:s.mode==='nul'?'Les trois noms sont transmis intacts, y compris le nom avec un espace.':'Le nom contenant un espace est découpé en deux arguments : wc reçoit des chemins incorrects.'};
}
function textToolsView(){
 const s=advancedState['text-tools'],r=textTransform(s);
 const modes={sed:[['first','Remplacer la première occurrence par ligne'],['all','Remplacer toutes les occurrences'],['delete','Supprimer les lignes INFO']],uniq:[['raw','uniq -c directement'],['sort','Trier avant de compter']],xargs:[['split','Séparation par espaces / retours à la ligne'],['nul','Séparation par octet NUL (-print0 / -0)']]};
 return `<div class="sim-controls">${simSelect('adv-text-tool','Outil',[['sed','sed · transformer'],['uniq','uniq · compter'],['xargs','xargs · transmettre des arguments']],s.tool)}${simSelect('adv-text-mode','Expérience',modes[s.tool],s.mode)}</div><div class="code">${esc(r.command)}</div><div class="sim-mini-grid">${advCard('Entrée',`<pre class="code sim-text-output">${esc(r.source.join('\n'))}</pre>`)}${advCard(s.tool==='xargs'?'Arguments construits':'Sortie',s.done?`<pre class="code sim-text-output">${esc(r.lines.join('\n')||'(vide)')}</pre>`:'<p class="muted">Prédit le résultat avant de lancer.</p>')}</div>`+
 advActions(['text-run','Observer la transformation',false,true])+
 (s.done?advOutput(r.detail,s.tool==='xargs'&&s.mode==='split'?'sim-error':'sim-good'):'')+
 simObserve('Pourquoi utiliser -print0 et xargs -0 ensemble ?','Un nom de fichier Linux peut contenir des espaces ou des retours à la ligne, mais pas un octet NUL. Ce séparateur préserve les frontières des noms.')+
 simNote('Scénarios limités et entièrement fictifs. Les commandes affichées sont illustratives ; aucune commande ni opération d’écriture n’est exécutée.');
}

// P1 : partage CPU / périphérique avec demandes concurrentes et file d'attente.
function resourceTick(s){
 if(s.jobs.every(j=>j.cpu===0&&j.io===0))return false;
 const ready=s.jobs.filter(j=>j.cpu>0&&j.io===0), disk=s.jobs.find(j=>j.io>0);
 const selected=ready.length?ready[s.turn%ready.length]:null;
 if(selected){selected.cpu--;s.turn++}
 if(disk)disk.io--;
 s.time++;s.log.push([s.time,selected?.name||'Inactif',disk?.name||'Inactif',s.jobs.filter(j=>j.io>0&&j!==disk).map(j=>j.name).join(', ')||'—']);
 return true;
}
function resourcesView(){
 const s=advancedState.resources,done=s.jobs.every(j=>!j.cpu&&!j.io);
 return `<div class="sim-controls">${simSelect('adv-resource-cpu','Charge de calcul',[['light','2 ticks par application'],['heavy','5 ticks par application']],s.load)}${simSelect('adv-resource-io','Demandes d’entrée-sortie',[['one','Aucune pour A, 3 pour B'],['two','2 pour A, 3 pour B']],s.io)}</div>
 <div class="sim-mini-grid">${s.jobs.map(j=>advCard(j.name,`<p>CPU restant : ${j.cpu} · E/S restantes : ${j.io}</p><p>${j.io?'En attente ou en service E/S':j.cpu?'Prêt à calculer':'Terminé'}</p>`)).join('')}</div>
 <div class="sim-mini-grid">${advCard('Ordonnanceur CPU','<p>Choisit une tâche prête. Une tâche bloquée sur E/S ne consomme pas le CPU.</p>')}${advCard('Sous-système E/S','<p>Le périphérique traite une demande à la fois, indépendamment du CPU.</p>')}</div>
 ${advActions(['resource-tick','Avancer d’un tick',done,true],['resource-all','Terminer',done])}${simStat('Temps simulé',s.time+' ticks')}${simTable(['Tick','CPU','Périphérique','Demande en file après le tick'],s.log)}
 ${simObserve('Pourquoi une application peut-elle calculer pendant qu’une autre attend le disque ?','Le noyau coordonne des ressources distinctes et ordonnance les tâches prêtes.')}${simNote('Modèle à un CPU et un périphérique séquentiel ; toutes les demandes initiales sont présentes au tick 0, E/S avant calcul. Politique de sélection illustrative, sans prétendre reproduire Linux.')}`;
}
function resourceFactory(load='light',io='one'){return {load,io,time:0,turn:0,log:[],jobs:[{name:'Application A',cpu:load==='heavy'?5:2,io:io==='two'?2:0},{name:'Application B',cpu:load==='heavy'?5:2,io:3}]};}

// P2 : agrégation de données structurées, filtrage temporel et validation numérique.
const awkRows=['09:00;web;120','09:05;api;300','09:10;web;80','09:15;api;inconnu','10:00;web;200','10:05;api;100','10:15;api;500','10:20;web;90','heure;web;50','10:30;api;'];
function awkResult(s){
 const rows=awkRows.map(line=>{const [time,service,ms]=line.split(';'),valid=/^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/.test(time)&&/^(web|api)$/.test(service)&&/^[0-9]+$/.test(ms);return {line,time,service,ms:Number(ms),valid,selected:valid&&(s.hour==='all'||time.startsWith(s.hour+':'))&&(s.service==='all'||service===s.service)}});
 const groups={};for(const r of rows.filter(r=>r.selected)){const key=s.group==='hour'?r.time.slice(0,2)+':00':r.service;const g=groups[key]??={n:0,sum:0};g.n++;g.sum+=r.ms}
 return {rows,groups};
}
function awkView(){
 const s=advancedState['awk-aggregate'],r=awkResult(s);
 const condition="NF==3 && $1 ~ /^([01][0-9]|2[0-3]):[0-5][0-9]$/ && $2 ~ /^(web|api)$/ && $3 ~ /^[0-9]+$/"+(s.hour==='all'?'':' && substr($1,1,2)=="'+s.hour+'"')+(s.service==='all'?'':' && $2=="'+s.service+'"');
 const key=s.group==='hour'?'substr($1,1,2) ":00"':'$2';
 return `<p class="muted small">Fichier fictif latences.csv : heure ; service ; latence (ms), sans en-tête.</p><div class="sim-controls">${simSelect('adv-awk-hour','Créneau',[['all','Toute la période'],['09','09 h'],['10','10 h']],s.hour)}${simSelect('adv-awk-service','Service',[['all','Tous'],['web','web'],['api','api']],s.service)}${simSelect('adv-awk-group','Regrouper par',[['service','Service'],['hour','Heure']],s.group)}</div>
 <pre class="code">${esc("awk -F';' '"+condition+" { k="+key+"; n[k]++; somme[k]+=$3 } END { for (k in n) printf \"%s %d %d %.1f\\n\", k,n[k],somme[k],somme[k]/n[k] }' latences.csv | LC_ALL=C sort")}</pre>
 ${simTable(['Ligne source','Contrôle'],r.rows.map(x=>[x.line,!x.valid?'Invalide':x.selected?'Retenue':'Hors filtre']))}
 <div class="sim-stats">${simStat('Lignes retenues',r.rows.filter(x=>x.selected).length)}${simStat('Lignes invalides',r.rows.filter(x=>!x.valid).length)}</div>
 ${simTable(['Groupe','Nombre','Somme (ms)','Moyenne (ms)'],Object.entries(r.groups).sort().map(([k,g])=>[k,g.n,g.sum,(g.sum/g.n).toFixed(1)]))}
 ${simObserve('Pourquoi vérifier que le troisième champ est numérique avant de calculer la moyenne ?','Sinon une conversion implicite peut intégrer une valeur erronée au calcul. Chaque moyenne est calculée sur le nombre de lignes valides du groupe.')}${simNote('CSV simplifié sans décorations ni champs échappés ; horaires d’une même journée. Calcul dans le navigateur, pas un interpréteur awk.')}`;
}

// P3 : exécution pas à pas d’un script de contrôle, conditions, boucle, fonction et statut.
function scriptTrace(s){
 const tasks=s.mode==='all'?['a.txt','b.txt','c.txt']:s.mode==='first'?['a.txt']:[],rows=[['case "$1"','Mode '+s.mode]];
 if(!tasks.length)return [...rows,['exit 2','Argument invalide · statut 2']];
 let errors=0;
 for(const f of tasks){rows.push(['for fichier in …',f],['traiter "$fichier"','Appel de la fonction ; variable locale fichier = '+f]);
 const ok=f!==s.missing;rows.push(['if [ -r "$fichier" ]',ok?'Vrai · traitement réussi':'Faux · fichier inaccessible']);
 if(!ok){errors++;rows.push(['return 1','Erreur signalée au script appelant']);if(s.policy==='stop'){rows.push(['exit 1','Arrêt immédiat · statut 1']);return rows}}
 else rows.push(['return 0','Succès ; boucle poursuivie']);
 }
 rows.push(['exit '+(errors?1:0),errors?'Échec partiel · statut 1':'Tous les fichiers traités · statut 0']);
 return rows;
}
function scriptFlowView(){
 const s=advancedState['script-flow'],rows=scriptTrace(s),finished=s.step>=rows.length-1;
 const script='traiter() {\n  local fichier="$1"\n  if [ -r "$fichier" ]; then\n    echo "Traité : $fichier"\n    return 0\n  else\n    return 1\n  fi\n}\ncase "$1" in\n  all) fichiers=(a.txt b.txt c.txt) ;;\n  first) fichiers=(a.txt) ;;\n  *) exit 2 ;;\nesac\nerreurs=0\nfor fichier in "${fichiers[@]}"; do\n  if ! traiter "$fichier"; then\n    '+(s.policy==='stop'?'exit 1':'erreurs=$((erreurs+1))')+'\n  fi\ndone\nif (( erreurs > 0 )); then exit 1; fi\nexit 0';
 return `<div class="sim-controls">${simSelect('adv-flow-mode','Argument $1',[['all','all (tous)'],['first','first (premier)'],['bad','inconnu']],s.mode)}${simSelect('adv-flow-missing','Fichier inaccessible',[['none','Aucun'],['a.txt','a.txt'],['b.txt','b.txt']],s.missing)}${simSelect('adv-flow-policy','Sur erreur',[['continue','Compter puis continuer'],['stop','Arrêter immédiatement']],s.policy)}</div><pre class="code">${esc(script)}</pre>
 <p class="sim-output" role="status">Étape ${s.step+1}/${rows.length} · <strong>${esc(rows[s.step][0])}</strong> — ${esc(rows[s.step][1])}</p>
 ${advActions(['flow-back','← Étape précédente',s.step===0],['flow-next','Étape suivante →',finished,true],['flow-all','Aller au résultat',finished])}${simTable(['Instruction','Trace pédagogique'],rows.slice(0,s.step+1))}
 ${simObserve('Le succès du dernier fichier suffit-il à prouver que le script a réussi ?','Non : il faut conserver les erreurs précédentes et choisir explicitement un statut final.')}${simNote('Trace calculée d’un seul script Bash, pas un interpréteur. La lisibilité des fichiers est fictive, aucune commande ne s’exécute.')}`;
}

// P4 : descripteurs dupliqués par fork, même description ouverte, offset commun.
function fdAction(s,a){
 if(a==='fork'&&!s.child){s.child=true;s.childOpen=true;s.log.push('fork() → le fils hérite de fd 3, qui pointe vers la même description ouverte.');}
 else if(a==='parent-read'&&s.parentOpen||a==='child-read'&&s.childOpen){const who=a==='parent-read'?'Parent':'Fils',c='ABCDEF'[s.offset];if(c){s.offset++;s.log.push(who+' : read(3, …, 1) = 1 → '+c+' ; offset = '+s.offset)}else s.log.push(who+' : read(3, …, 1) = 0 (fin de fichier)');}
 else if(a==='parent-close'&&s.parentOpen){s.parentOpen=false;s.log.push('Parent : close(3) = 0');}
 else if(a==='child-close'&&s.childOpen){s.childOpen=false;s.log.push('Fils : close(3) = 0');}
 else if(a==='exec'&&s.child&&!s.executed){s.executed=true;s.log.push('execve(…) = 0 dans cette trace illustrative'+(s.cloexec?' ; fd 3 fermé (FD_CLOEXEC).':' ; fd 3 conservé.'));if(s.cloexec)s.childOpen=false;}
}
function fdView(){
 const s=advancedState['fd-inheritance'],refs=Number(s.parentOpen)+Number(s.childOpen);
 return `<div class="sim-controls">${simSelect('adv-fd-cloexec','Drapeau à l’ouverture (réinitialise le scénario)',[['no','FD_CLOEXEC désactivé'],['yes','FD_CLOEXEC activé']],s.cloexec?'yes':'no')}</div>
 <div class="sim-mini-grid">${advCard('Parent · PID 200','<p>fd 3 : '+(s.parentOpen?'ouvert → description D1':'fermé')+'</p>')}${advCard(s.child?'Fils · PID 201':'Fils non créé','<p>'+(!s.child?'Appelle fork()':(s.executed?'Nouveau programme · ':'')+'fd 3 : '+(s.childOpen?'ouvert → description D1':'fermé'))+'</p>')}</div>
 <div class="sim-tile"><h3>Description de fichier ouverte D1</h3><p>${refs?'Références : '+refs+' · offset partagé : '+s.offset:'Libérée (plus de références)'}</p><div class="sim-timeline">${[...'ABCDEF'].map((c,i)=>`<div class="sim-slot ${refs&&i===s.offset?'pid-101':''}"><span>${i}</span><strong>${c}</strong></div>`).join('')}</div><p>Le fichier reste nommé sur le disque.</p></div>
 ${advActions(['fd-fork','fork()',s.child||!s.parentOpen,true],['fd-parent-read','Lire (parent)',!s.parentOpen],['fd-child-read','Lire (fils)',!s.childOpen],['fd-exec','execve() (fils)',!s.child||s.executed],['fd-parent-close','Fermer (parent)',!s.parentOpen],['fd-child-close','Fermer (fils)',!s.childOpen])}${advLog(s.log)}
 ${simObserve('Le fils lit-il A après que le parent a lu A ?','Non, l’offset appartient à la description de fichier ouverte partagée. Un deuxième open() indépendant créerait une autre description.')}${simNote('Fichier ordinaire de six octets, un seul descripteur représenté ; pas de concurrence réelle. Trace inspirée de strace, non une capture réelle.')}`;
}

// P5 : type de système de fichiers, points de montage et persistance de la configuration.
const fsKinds={ext4:{source:'UUID=ece-demo',path:'/mnt/data',info:'Fichiers persistants sur un support bloc.',entry:'notes.txt',content:'rapport enregistré'},tmpfs:{source:'tmpfs',path:'/mnt/cache',info:'Stockage temporaire en mémoire virtuelle, éventuellement swap.',entry:'cache.txt',content:'cache temporaire'},proc:{source:'proc',path:'/proc',info:'Informations exposées par le noyau sur processus et système.',entry:'uptime',content:'3600.00 1800.00 (fictif)'},sysfs:{source:'sysfs',path:'/sys',info:'Objets, attributs et périphériques du noyau.',entry:'class/net/eth0/operstate',content:'up (fictif)'}};
function mountAction(s,a){
 if(a==='mount'){s.mounted=true;if(s.kind==='tmpfs')s.content=false;s.log.push('Montage actif : '+fsKinds[s.kind].path);}
 if(a==='unmount'){s.mounted=false;if(s.kind==='tmpfs')s.content=false;s.log.push('Démontage : le point de montage reste un répertoire.');}
 if(a==='save'){s.saved=true;s.log.push('Configuration de montage au démarrage enregistrée dans /etc/fstab (fictif).');}
 if(a==='remove'){s.saved=false;s.log.push('Entrée fstab supprimée ; aucun démontage immédiat.');}
 if(a==='write'&&s.mounted&&['tmpfs','ext4'].includes(s.kind)){s.content=true;s.log.push('Fichier créé dans '+fsKinds[s.kind].path);}
 if(a==='reboot'){s.mounted=s.saved;if(s.kind==='tmpfs')s.content=false;s.log.push('Redémarrage : '+(s.mounted?'montage restauré via fstab':'volume non monté dans ce scénario')+'.');}
}
function mountsView(){
 const s=advancedState['mount-persistence'],f=fsKinds[s.kind],pseudo=['proc','sysfs'].includes(s.kind);
 return `<div class="sim-controls">${simSelect('adv-mount-kind','Système de fichiers (réinitialise le scénario)',[['ext4','ext4'],['tmpfs','tmpfs'],['proc','procfs'],['sysfs','sysfs']],s.kind)}</div><p>${f.info}</p>
 <div class="sim-mini-grid">${advCard('Montage courant',`<p>${f.path} · ${s.mounted?'Monté':'Non monté'}</p><pre class="code">${esc(s.mounted?(pseudo||s.content?f.entry+' → '+f.content:'(vide)'):'(répertoire du point de montage)')}</pre>`)}${advCard('/etc/fstab',`<pre class="code">${esc(s.saved?f.source+' '+f.path+' '+s.kind+' defaults 0 0':'(aucune entrée pour ce montage)')}</pre><p>Configuration du prochain démarrage, distincte du montage courant.</p>`)}</div>${advActions(['mount-mount','Monter',s.mounted,true],['mount-unmount','Démonter',!s.mounted],['mount-save','Ajouter à fstab',s.saved],['mount-remove','Retirer de fstab',!s.saved],['mount-write','Créer le fichier',pseudo||!s.mounted],['mount-reboot','Redémarrer (fictif)'])}${advLog(s.log)}
 ${simObserve('Si tmpfs est remonté au démarrage grâce à fstab, retrouve-t-on son contenu ?','Non : la configuration de montage est persistante, pas le contenu d’un tmpfs détruit au démontage ou au redémarrage.')}${simNote('Système isolé fictif : /proc et /sys sont normalement montés automatiquement sur les distributions usuelles ; leurs attributs peuvent évoluer. UUID de démonstration non utilisable. Aucune modification du système réel.')}`;
}

// P6 : page privée anonyme partagée en lecture jusqu’à la première écriture.
function cowAction(s,a){
 if(a==='fork'&&!s.child){s.child=true;s.childPage=s.parentPage;s.log.push('fork() → les deux pages virtuelles pointent vers le même cadre physique.');}
 else if(a==='parent-write'||a==='child-write'){
 const key=a==='parent-write'?'parentPage':'childPage',other=key==='parentPage'?'childPage':'parentPage',who=key==='parentPage'?'Parent':'Fils';if(key==='childPage'&&!s.child)return;
 if(s.child&&s[key]===s[other]){s[key]=++s.serial;s.pages[s[key]]=s.pages[s[other]];s.faults++;s.copies++;s.log.push(who+' : écriture → défaut de protection COW, copie vers cadre '+s[key]);}
 else s.log.push(who+' : écriture dans son cadre privé.');
 s.pages[s[key]]=who==='Parent'?'P':'F';}
 else if(a==='exit'&&s.child){if(s.childPage!==s.parentPage)delete s.pages[s.childPage];s.child=false;s.childPage=null;s.log.push('Le fils termine ; sa référence est retirée.');}
}
function cowView(){
 const s=advancedState.cow,shared=s.child&&s.childPage===s.parentPage;
 return `<div class="sim-mini-grid">${advCard('Parent · page virtuelle 0x1000',`<p>→ Cadre ${s.parentPage}</p><p>${shared?'Lecture seule (COW)':'Privée'} · valeur ${s.pages[s.parentPage]}</p>`)}${advCard('Fils · page virtuelle 0x1000',s.child?`<p>→ Cadre ${s.childPage}</p><p>${shared?'Lecture seule (COW)':'Privée'} · valeur ${s.pages[s.childPage]}</p>`:'<p>Pas de fils actif</p>')}</div>
 <h3>Cadres physiques</h3><div class="sim-mini-grid">${Object.entries(s.pages).map(([id,value])=>advCard('Cadre '+id,`<p>Contenu : ${value}</p><p>${Number(String(s.parentPage)===id)+Number(s.child&&String(s.childPage)===id)} référence(s)</p>`)).join('')}</div>
 <div class="sim-stats">${simStat('Cadres alloués',Object.keys(s.pages).length)}${simStat('Copies COW',s.copies)}${simStat('Défauts COW avec copie',s.faults)}</div>
 ${advActions(['cow-fork','fork()',s.child,true],['cow-parent-write','Écrire P (parent)'],['cow-child-write','Écrire F (fils)',!s.child],['cow-exit','Terminer le fils',!s.child])}${advLog(s.log)}${simObserve('Pourquoi fork() ne recopie-t-il pas immédiatement toutes les pages privées ?','Le partage en lecture diffère la copie jusqu’à une écriture qui nécessite l’isolation.')}${simNote('Une page anonyme privée ; pas de mémoire partagée MAP_SHARED. Le noyau peut rétablir les droits sans copie lorsque la dernière référence disparaît ; ce modèle ne compte que les défauts COW nécessitant une copie.')}`;
}

// P7 : états d'un service simple, activation au boot et journaux.
function serviceAction(s,a){
 if(a==='start'||a==='restart'||a==='boot'&&s.enabled){s.status=s.config==='bad'?'failed':'active';s.log.push('demo.service : '+(s.status==='active'?'Started demo HTTP service.':'Failed to start: configuration invalide.'));}
 else if(a==='stop'||a==='boot'){s.status='inactive';s.log.push(a==='boot'?'Démarrage : service non activé.':'Stopped demo.service.');}
 else if(a==='enable'){s.enabled=true;s.log.push('Created symlink (activation au démarrage).');}
 else if(a==='disable'){s.enabled=false;s.log.push('Removed symlink (désactivation au démarrage).');}
 if(a==='boot')s.boot++;
}
function servicesView(){
 const s=advancedState.services;
 return `<div class="sim-controls">${simSelect('adv-service-config','Configuration sur disque',[['ok','Valide'],['bad','Syntaxe invalide']],s.config)}</div>
 <div class="sim-mini-grid">${advCard('systemctl status demo.service',`<p><strong>${s.status}</strong></p><p>${s.status==='active'?'Processus fictif actif':s.status==='failed'?'Échec du lancement':'Aucun processus de service'}</p>`)}${advCard('systemctl is-enabled demo.service',`<p><strong>${s.enabled?'enabled':'disabled'}</strong></p><p>Activation au démarrage distincte de l’état courant.</p>`)}</div>
 ${advActions(['service-start','start',s.status==='active',true],['service-stop','stop',s.status==='inactive'],['service-restart','restart'],['service-enable','enable',s.enabled],['service-disable','disable',!s.enabled],['service-boot','Redémarrer (fictif)'])}<h3>journalctl -u demo.service</h3>${advLog(s.log)}${simObserve('Un service enabled est-il nécessairement active ?','Non. enable configure l’activation lors du démarrage ; start lance le service maintenant. Un service peut échouer même s’il est activé.')}${simNote('Service simple sans dépendances, socket activation ni politique Restart. Le journal synthétique conserve les messages sur plusieurs démarrages à titre pédagogique ; modifier la configuration ne redémarre pas le service.')}`;
}

const ADVANCED_VIEWS={...MEC_VIEWS,resources:resourcesView,"awk-aggregate":awkView,"script-flow":scriptFlowView,"fd-inheritance":fdView,"mount-persistence":mountsView,cow:cowView,services:servicesView,privileges:privilegesView,regex:regexView,'log-analysis':logsView,'find-files':findView,'text-tools':textToolsView,'shell-expansion':expansionView,synchronization:synchronizationView,deadlock:deadlockView,paths:pathsView,'address-space':addressView,observatory:observatoryView,virtualization:virtualizationView};
function advancedReset(id){if(!advancedFactories[id])return false;advancedState[id]=advancedFactories[id]();return true}
function advancedAction(a){
 if(a.startsWith("mec-"))return mechanismAction(a.slice(4));
 const s=advancedState;
 if(a==='resource-tick')resourceTick(s.resources);
 else if(a==='resource-all'){while(resourceTick(s.resources)){}}
 else if(a==='flow-back')s['script-flow'].step=Math.max(0,s['script-flow'].step-1);
 else if(a==='flow-next')s['script-flow'].step=Math.min(scriptTrace(s['script-flow']).length-1,s['script-flow'].step+1);
 else if(a==='flow-all')s['script-flow'].step=scriptTrace(s['script-flow']).length-1;
 else if(a.startsWith('fd-'))fdAction(s['fd-inheritance'],a.slice(3));
 else if(a.startsWith('mount-'))mountAction(s['mount-persistence'],a.slice(6));
 else if(a.startsWith('cow-'))cowAction(s.cow,a.slice(4));
 else if(a.startsWith('service-'))serviceAction(s.services,a.slice(8));
 else if(/^regex-preset-[0-4]$/.test(a))s.regex.pattern=regexPresets[+a.at(-1)];
 else if(/^log-step-[0-5]$/.test(a))s['log-analysis'].step=+a.at(-1);
 else if(a==='log-back')s['log-analysis'].step=Math.max(0,s['log-analysis'].step-1);
 else if(a==='log-next')s['log-analysis'].step=Math.min(5,s['log-analysis'].step+1);
 else if(a==='text-run')s['text-tools'].done=true;
 else if(a==='priv-run')s.privileges.done=true;
 else if(a==='exp-run')s['shell-expansion'].done=true;
 else if(/^sync-[01]$/.test(a))syncStep(s.synchronization,+a.at(-1));
 else if(a==='sync-reset')s.synchronization={...advancedFactories.synchronization(),mutex:s.synchronization.mutex};
 else if(a==='sync-demo'){const x=s.synchronization;for(let i=0;i<6;i++)for(const j of [0,1])if(x.threads[j].phase<3)syncStep(x,j);}
 else if(/^lock-[01]$/.test(a))deadlockStep(s.deadlock,+a.at(-1));
 else if(a==='lock-reset')s.deadlock={...advancedFactories.deadlock(),order:s.deadlock.order};
 else if(a==='lock-demo'){const x=s.deadlock;for(let i=0;i<6&&!circularWait(x);i++)for(const j of [0,1])if(!x.threads[j].done)deadlockStep(x,j);}
 else if(a==='path-next')s.paths.step=Math.min(s.paths.step+1,resolvePath(s.paths).steps.length);
 else if(a==='path-all')s.paths.step=resolvePath(s.paths).steps.length;
 else if(a.startsWith('address-'))addressAction(s['address-space'],a.slice(8));
 else if(a==='diagnose')s.observatory.checked=!!s.observatory.diagnosis;
 else return false;
 return true;
}
function advancedChange(k,v){
 if(k.startsWith("mec-"))return mechanismChange(k.slice(4),v);
 const s=advancedState;
 if(k==='resource-cpu'||k==='resource-io')s.resources=resourceFactory(k==='resource-cpu'?v:s.resources.load,k==='resource-io'?v:s.resources.io);
 else if(k.startsWith('awk-'))s['awk-aggregate'][k.slice(4)]=v;
 else if(k.startsWith('flow-')){s['script-flow'][k.slice(5)]=v;s['script-flow'].step=0;}
 else if(k==='fd-cloexec')s['fd-inheritance']={...advancedFactories['fd-inheritance'](),cloexec:v==='yes'};
 else if(k==='mount-kind')s['mount-persistence']={...advancedFactories['mount-persistence'](),kind:v};
 else if(k==='service-config')s.services.config=v;
 else if(k==='regex-data'){s.regex.dataset=v;s.regex.pattern=regexCases[v].pattern;}
 else if(k==='log-filter'||k==='log-group'){s['log-analysis'][k.slice(4)]=v;s['log-analysis'].step=0;}
 else if(k==='find-type'||k==='find-pattern'||k==='find-size'){s['find-files'][k==='find-size'?'large':k.slice(5)]=k==='find-size'?v==='yes':v;}
 else if(k==='text-tool'){s['text-tools']={tool:v,mode:{sed:'first',uniq:'raw',xargs:'split'}[v],done:false};}
 else if(k==='text-mode'){s['text-tools'].mode=v;s['text-tools'].done=false;}
 else if(k==='identity'||k==='operation'){s.privileges[k]=v;s.privileges.done=false;}
 else if(k==='example'||k==='quote'){s['shell-expansion'][k]=v;s['shell-expansion'].done=false;}
 else if(k==='mutex')s.synchronization={...advancedFactories.synchronization(),mutex:v==='yes'};
 else if(k==='lock-order')s.deadlock={...advancedFactories.deadlock(),order:v};
 else if(['path','traverse','mounted'].includes(k)){s.paths[k]=k==='path'?v:v==='yes';s.paths.step=0;}
 else if(k==='observe-scenario'){s.observatory={scenario:v,diagnosis:'',checked:false};}
 else if(k==='diagnosis'){s.observatory.diagnosis=v;s.observatory.checked=false;}
 else if(k==='virt-kind'){s.virtualization.kind=v;s.virtualization.failure='none';}
 else if(k==='virt-count')s.virtualization.count=+v;
 else if(k==='virt-failure')s.virtualization.failure=v;
 else return false;
 return true;
}

function advancedInput(t){
 if(t.id!=='sim-regex-pattern')return false;
 advancedState.regex.pattern=t.value;
 document.getElementById('sim-regex-result').innerHTML=regexResults(advancedState.regex);
 return true;
}
