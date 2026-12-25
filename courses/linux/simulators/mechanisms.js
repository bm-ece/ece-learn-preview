// Phase 3.5 — modèles pédagogiques isolés. Aucune commande réelle, aucune entrée libre exécutable.
// Le registre associe objectif, liens, état, contrôles et rendu au même identifiant stable.
const MEC_MODELS={};
function defineMec(id,part,title,desc,goal,refs,initial,fields,render,change=null,action=null){
 MEC_MODELS[id]={meta:{id,part,title,desc,goal,refs},initial,fields,render,change,action};
}
const mCode=x=>`<pre class="code">${esc(x)}</pre>`;
const mStats=(...pairs)=>`<div class="sim-stats">${pairs.map(([label,val])=>simStat(label,val)).join('')}</div>`;
const mCards=(...pairs)=>`<div class="sim-mini-grid">${pairs.map(([label,value])=>advCard(label,mCode(value))).join('')}</div>`;
const mEnd=(q,a,limit)=>simObserve(q,a)+simNote(limit);
const mAct=(id,...items)=>advActions(...items.map(([a,...rest])=>['mec-'+id+'--'+a,...rest]));
const mOut=(msg,ok=true)=>advOutput(msg,ok?'sim-good':'sim-error');
const mChoices=(...items)=>items;
function mechanismView(id){
 const m=MEC_MODELS[id],s=advancedState[id],fields=typeof m.fields==='function'?m.fields(s):m.fields;
 return (fields.length?`<div class="sim-controls">${fields.map(([key,label,options])=>simSelect('adv-mec-'+id+'--'+key,label,options,s[key])).join('')}</div>`:'')+m.render(s);
}
function mechanismChange(k,v){
 const [id,key]=k.split('--'),m=MEC_MODELS[id],s=advancedState[id];
 if(!m||!key)return false;
 const fields=typeof m.fields==='function'?m.fields(s):m.fields;
 if(!fields.some(([name,,options])=>name===key&&options.some(([value])=>String(value)===v)))return false;
 s[key]=v;m.change?.(s,key,v);return true;
}
function mechanismAction(k){
 const [id,a]=k.split('--'),m=MEC_MODELS[id];if(!m?.action)return false;
 m.action(advancedState[id],a);return true;
}

// P1 — philosophie Unix : contrats de flux, composition et ordre.
function unixComposition(s){
 const delimiter=s.format==='csv'?';':' ',source=['web','api','web','db','api','web'].map((x,i)=>String(i+1)+delimiter+x);
 const input=s.delimiter==='correct'?delimiter:delimiter===';'?' ':';';
 const extracted=source.map(row=>row.includes(input)?row.split(input)[1]:row);
 const sorted=s.order==='sort'?[...extracted].sort():extracted;
 const groups=[];for(const value of sorted){if(groups.at(-1)?.name===value)groups.at(-1).count++;else groups.push({name:value,count:1})}
 return {source,extracted,sorted,groups,input,delimiter};
}
defineMec('unix-composition',1,'Philosophie Unix et composition','Outils spécialisés, format des flux et ordre','Construire une chaîne de petits outils et comprendre pourquoi le format et l’ordre des transformations comptent.',['C-P1-06','C-P1-01'],()=>({format:'csv',delimiter:'correct',order:'sort'}),[
 ['format','Format produit',[['csv','ID;service'],['space','ID service']]],
 ['delimiter','Séparateur lu par cut',[['correct','Compatible'],['wrong','Incompatible']]],
 ['order','Ordre du traitement',[['sort','sort puis uniq -c'],['raw','uniq -c sans tri']]]
],s=>{const r=unixComposition(s);return mCode("cut -d '"+r.input+"' -f2 services.txt"+(s.order==='sort'?' | sort':'')+' | uniq -c')+mCards(['Source',r.source.join('\n')],['Après cut',r.extracted.join('\n')],['Avant uniq',r.sorted.join('\n')],['Sortie',r.groups.map(g=>g.count+' '+g.name).join('\n')])+mOut(s.delimiter==='wrong'?'Le séparateur est incorrect : cut transmet les lignes sans séparateur telles quelles.':s.order==='raw'?'uniq ne regroupe que les répétitions adjacentes.':'Chaque outil remplit une fonction ; les six entrées sont regroupées par service.',s.delimiter==='correct'&&s.order==='sort')+mEnd('Un tube adapte-t-il automatiquement le format des données ?','Non : il transmet des octets. Les outils doivent convenir du format.','Fichier ASCII fictif, LC_ALL=C supposé ; aucun shell exécuté.');});

// P2 — cut et wc : champs, lignes, mots, caractères, octets.
function cutCount(s){
 const source=['alpha;12;OK','beta;5;WARN','gamma;18;OK','café;8;OK','note sans séparateur'];
 const delim=s.delim==='semi'?';':',';
 const rows=source.filter(x=>s.only==='no'||x.includes(delim)).map(x=>x.includes(delim)?(x.split(delim)[Number(s.field)-1]??''):x);
 const text=rows.length?rows.join('\n')+'\n':'';
 return {source,rows,text,lines:rows.length,words:text.trim()?text.trim().split(/\s+/).length:0,chars:[...text].length,bytes:[...text].reduce((n,c)=>{const cp=c.codePointAt(0);return n+(cp<128?1:cp<2048?2:cp<65536?3:4)},0)};
}
defineMec('cut-wc',2,'Extraction et comptage','cut, wc, champs et fin de ligne','Prédire les champs extraits et distinguer le comptage des lignes, des mots, des caractères et des octets.',['C-P2-04','C-P2-01'],()=>({delim:'semi',field:'3',only:'no',metric:'l'}),[
 ['delim','Séparateur',[['semi','Point-virgule ;'],['comma','Virgule ,']]],
 ['field','Champ extrait',[['1','1 — nom'],['2','2 — valeur'],['3','3 — statut']]],
 ['only','Lignes sans séparateur',[['no','Conserver (par défaut)'],['yes','Exclure avec -s']]],
 ['metric','Compteur wc',[['l','-l : fins de ligne'],['w','-w : mots'],['m','-m : caractères'],['c','-c : octets']]]
],s=>{const r=cutCount(s),v={l:r.lines,w:r.words,m:r.chars,c:r.bytes}[s.metric];return mCode("cut -d '"+(s.delim==='semi'?';':',')+"' -f"+s.field+(s.only==='yes'?' -s':'')+' mesures.txt | wc -'+s.metric)+mCards(['Source',r.source.join('\n')],['Flux après cut',r.text||'(vide)'])+mStats(['Résultat de wc -'+s.metric,v],['Lignes produites',r.lines])+simTable(['Mesure','Valeur'],[['wc -l',r.lines],['wc -w',r.words],['wc -m',r.chars],['wc -c',r.bytes]])+mEnd('Pourquoi la ligne sans séparateur peut-elle fausser un comptage ?','cut la transmet par défaut ; -s permet de l’exclure lorsque le format l’exige.','Jeu de données UTF-8 terminé par des nouvelles lignes, locale UTF-8 supposée. Le caractère é occupe deux octets.');});

// P3 — boucles while/until, arrêt, compteur.
function loopTrace(s){
 const limit=Number(s.limit),increment=s.increment==='yes',rows=[];let i=1;
 for(let n=0;n<10;n++){const test=s.kind==='while'?i<=limit:i>limit,run=s.kind==='while'?test:!test;
 rows.push([n+1,i,test?'0 (vrai)':'1 (faux)',run?'Exécuter le corps':'Sortir de la boucle',run&&increment?i+1:i]);
 if(!run)return {rows,stopped:true};
 if(increment)i++;
 }
 return {rows,stopped:false};
}
defineMec('bash-loops',3,'Boucles while et until','Test, compteur, terminaison et boucle infinie','Suivre les conditions de répétition et identifier pourquoi une boucle se termine ou reste bloquée.',['C-P3-03','C-P3-06'],()=>({kind:'while',limit:'3',increment:'yes',step:0}),[
 ['kind','Boucle',[['while','while'],['until','until']]],
 ['limit','Limite',[['2','2'],['3','3'],['5','5']]],
 ['increment','Incrémenter le compteur',[['yes','Oui'],['no','Non']]]
],s=>{const r=loopTrace(s),rows=r.rows.slice(0,s.step),done=s.step>=r.rows.length;return mCode('i=1\n'+s.kind+' [ "$i" '+(s.kind==='while'?'-le':'-gt')+' '+s.limit+' ]; do\n  echo "$i"\n'+(s.increment==='yes'?'  i=$((i+1))\n':'')+'done')+mAct('bash-loops',['next','Évaluer le test suivant',done,true],['all','Voir la trace complète',done])+simTable(['Test','i avant','Statut du test','Décision','i après'],rows)+mOut(!done?'Avance pas à pas pour observer la condition.':r.stopped?'Condition de sortie atteinte.':'Simulation plafonnée : le compteur ne change pas, boucle sans fin.',!done||r.stopped)+mEnd('Pourquoi until peut-il produire les mêmes valeurs que while ?','until poursuit tant que le test échoue ; il faut donc inverser la condition.','Dix tests au maximum ; aucune boucle réelle infinie.');},s=>s.step=0,(s,a)=>{if(a==='next')s.step=Math.min(s.step+1,loopTrace(s).rows.length);if(a==='all')s.step=loopTrace(s).rows.length});

// P3 — trace et nettoyage, échec explicite et signal.
function debugTrace(s){
 const log=['tmp=$(mktemp) → fichier virtuel créé'];if(s.trap==='yes')log.push("trap nettoyage EXIT → enregistré");
 if(s.trace==='yes')log.push('+ traiter données.txt');
 if(s.event==='success')log.push('traiter → statut 0');
 if(s.event==='error')log.push('traiter → statut 1 ; arrêt explicite');
 if(s.event==='int')log.push('SIGINT simulé ; gestionnaire INT → exit 130');
 const status={success:0,error:1,int:130}[s.event],cleaned=s.trap==='yes';
 if(cleaned)log.push('EXIT → nettoyage du fichier temporaire');
 log.push('Statut de sortie : '+status);return {log,status,cleaned};
}
defineMec('bash-debug',3,'Débogage et trap','set -x, statut de sortie, INT et EXIT','Observer une trace Bash et vérifier le nettoyage des ressources temporaires en cas de succès, échec ou interruption.',['C-P3-06','C-P3-05'],()=>({event:'error',trace:'yes',trap:'yes',ran:false}),[
 ['event','Événement',[['success','Traitement réussi'],['error','Erreur de traitement'],['int','Interruption Ctrl+C simulée']]],
 ['trace','Trace des commandes',[['yes','set -x activé'],['no','Trace désactivée']]],
 ['trap','Nettoyage à la sortie',[['yes','trap EXIT'],['no','Sans trap EXIT']]]
],s=>{const r=debugTrace(s);return mCode((s.trace==='yes'?'set -x\n':'')+'tmp=$(mktemp)\n'+(s.trap==='yes'?'trap \'rm -f -- "$tmp"\' EXIT\n':'')+"trap 'exit 130' INT\ntraiter donnees.txt || exit 1\nexit 0")+mAct('bash-debug',['run','Exécuter le scénario',false,true])+(s.ran?advLog(r.log)+mStats(['Statut final',r.status],['Fichier temporaire',r.cleaned?'Nettoyé':'Encore présent']):mOut('Choisis un événement, puis lance la simulation.'))+mEnd('La trace set -x corrige-t-elle les erreurs ?','Non, elle montre les commandes exécutées. Le gestionnaire EXIT sert au nettoyage.','Script fictif ; traiter est une fonction abstraite, aucun fichier réel. SIGKILL ne peut pas être intercepté et EXIT ne garantit pas tout nettoyage.');},s=>s.ran=false,(s,a)=>{if(a==='run')s.ran=true});

// P3 — calendrier cron en UTC, fenêtre bornée ; contexte PATH et répertoire.
function cronSchedule(s){
 const minutes=s.minute==='every15'?[0,15,30,45]:[Number(s.minute)];
 const hours=s.hour==='all'?Array.from({length:24},(_,i)=>i):[Number(s.hour)];
 const days=s.day==='weekday'?[1,2,3,4,5]:[0,1,2,3,4,5,6];
 const rows=[];for(let day=0;day<7;day++)for(const hour of hours)for(const minute of minutes)if(days.includes(day))rows.push([day,hour,minute]);
 return rows.sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2]);
}
defineMec('cron-planner',3,'Planification avec cron','Crontab, calendrier, contexte et journal','Lire les cinq champs temporels, anticiper les déclenchements et distinguer planification et réussite de la commande.',['C-P3-02','C-P3-06'],()=>({minute:'every15',hour:'9',day:'weekday',path:'absolute',step:0}),[
 ['minute','Minute',[['every15','*/15'],['0','0'],['30','30']]],
 ['hour','Heure',[['all','*'],['9','9'],['18','18']]],
 ['day','Jour de semaine',[['weekday','1-5 (lun–ven)'],['all','*']]],
 ['path','Chemin du script',[['absolute','/home/student/scripts/controle.sh'],['relative','./controle.sh (depuis HOME)']]]
],s=>{const r=cronSchedule(s),days=['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];return mCode((s.minute==='every15'?'*/15':s.minute)+' '+(s.hour==='all'?'*':s.hour)+' * * '+(s.day==='weekday'?'1-5':'*')+' '+(s.path==='absolute'?'/home/student/scripts/controle.sh':'./controle.sh')+' >> /home/student/controle.log 2>&1')+mStats(['Déclenchements / semaine',r.length],['Exécutions observées',s.step])+simTable(['Jour','Heure UTC'],r.slice(0,8).map(([d,h,m])=>[days[d],String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')]))+mAct('cron-planner',['next','Simuler le prochain déclenchement',s.step>=r.length,true])+(s.step?mOut('Dernier déclenchement : '+days[r[s.step-1][0]]+' '+String(r[s.step-1][1]).padStart(2,'0')+':'+String(r[s.step-1][2]).padStart(2,'0')+' · '+(s.path==='absolute'?'statut 0, journal écrit':'statut 127, script introuvable'),s.path==='absolute'):'')+mEnd('Une tâche planifiée est-elle forcément exécutée avec succès ?','Non : l’environnement et les chemins importent ; le journal permet de vérifier le résultat.','Semaine fictive UTC sans changement d’heure, jours du mois et mois * ; démon actif, répertoire courant /home/student, script exécutable uniquement dans /home/student/scripts. Seuls huit premiers créneaux sont affichés.');},s=>s.step=0,(s,a)=>{if(a==='next')s.step=Math.min(s.step+1,cronSchedule(s).length)});

// P4 — lecture de strace par scénario et filtre.
function traceCalls(s){
 let rows=[['execve','execve("/usr/bin/cat", ["cat","note.txt"], …) = 0','Chargement du programme']];
 if(s.result==='missing')rows.push(['openat','openat(AT_FDCWD, "note.txt", O_RDONLY) = -1 ENOENT','Fichier absent'],['write','write(2, "fichier absent\\n", 15) = 15','Message sur stderr']);
 else if(s.result==='denied')rows.push(['openat','openat(AT_FDCWD, "note.txt", O_RDONLY) = -1 EACCES','Accès refusé'],['write','write(2, "acces refuse\\n", 13) = 13','Message sur stderr']);
 else rows.push(['openat','openat(AT_FDCWD, "note.txt", O_RDONLY) = 3','Descripteur 3'],['read','read(3, "ECE\\n", 4096) = 4','4 octets lus'],['write','write(1, "ECE\\n", 4) = 4','Sortie standard'],['read','read(3, "", 4096) = 0','Fin de fichier'],['close','close(3) = 0','Descripteur fermé']);
 rows.push(['exit_group','exit_group('+(s.result==='ok'?0:1)+') = ?','Fin du processus']);
 return rows.filter(r=>s.filter==='all'||(s.filter==='file'?['openat','close'].includes(r[0]):['read','write'].includes(r[0])));
}
defineMec('strace-reading',4,'Lecture de traces strace','Appels système, descripteurs, errno et filtres','Relier les appels système à une opération observée et interpréter leurs valeurs de retour et causes d’échec.',['C-P4-04','C-P4-06'],()=>({result:'ok',filter:'all',step:0}),[
 ['result','Scénario',[['ok','Lecture réussie'],['missing','Fichier absent'],['denied','Accès refusé']]],
 ['filter','Filtre des appels',[['all','Tous les appels montrés'],['file','openat, close'],['io','read, write']]]
],s=>{const r=traceCalls(s),shown=r.slice(0,s.step);return mCode('strace '+(s.filter==='all'?'':s.filter==='file'?'-e trace=openat,close ':'-e trace=read,write ')+'cat note.txt')+mAct('strace-reading',['next','Appel suivant',s.step>=r.length,true],['all','Afficher la trace',s.step>=r.length])+mCards(['Trace synthétique',shown.map(x=>x[1]).join('\n')||'(en attente)'],['Interprétation',shown.map(x=>x[2]).join('\n')||'(en attente)'])+mEnd('Que signifie read(3, "", 4096) = 0 ici ?','Fin de fichier : aucun octet supplémentaire à lire, pas une erreur.','Trace fictive raccourcie, pas une capture de strace ; initialisation des bibliothèques et autres appels omis.');},s=>s.step=0,(s,a)=>{const n=traceCalls(s).length;if(a==='next')s.step=Math.min(s.step+1,n);if(a==='all')s.step=n});

// P4 — contrôle des jobs, signaux et shell interactif.
function jobAction(s,a){
 if(a==='fg-start'&&s.status==='none'){s.status='running';s.place='fg';s.log.push('sleep 60 → premier plan');}
 else if(a==='bg-start'&&s.status==='none'){s.status='running';s.place='bg';s.log.push('sleep 60 & → arrière-plan, job %1');}
 else if(a==='stop'&&s.status==='running'){s.status='stopped';s.place='bg';s.log.push('SIGTSTP (Ctrl+Z au premier plan) → suspendu');}
 else if(a==='bg'&&s.status==='stopped'){s.status='running';s.place='bg';s.log.push('bg %1 → SIGCONT, arrière-plan');}
 else if(a==='fg'&&['running','stopped'].includes(s.status)){s.status='running';s.place='fg';s.log.push('fg %1 → premier plan (SIGCONT si suspendu)');}
 else if(a==='term'&&['running','stopped'].includes(s.status)){if(s.status==='stopped'){s.pending=true;s.log.push('SIGTERM en attente tant que le job est arrêté.');}else{s.status='done';s.log.push('SIGTERM → terminaison dans ce scénario.');}}
 else if(a==='kill'&&['running','stopped'].includes(s.status)){s.status='done';s.pending=false;s.log.push('SIGKILL → terminaison, signal non interceptable.');}
 if(s.pending&&s.status==='running'){s.pending=false;s.status='done';s.log.push('SIGTERM en attente délivré lors de la reprise → terminé.');}
}
defineMec('job-control',4,'Jobs et signaux','Premier plan, arrière-plan, fg, bg et signaux','Distinguer état du processus et contrôle du terminal, puis observer la suspension, reprise et terminaison.',['C-P4-03','C-P4-05'],()=>({status:'none',place:'bg',pending:false,log:[]}),[],s=>{const alive=['running','stopped'].includes(s.status);return mStats(['État',{none:'Absent',running:'Exécutable',stopped:'Suspendu',done:'Terminé'}[s.status]],['Terminal',alive&&s.status==='running'&&s.place==='fg'?'Occupé au premier plan':'Shell disponible'])+mCode(s.status==='none'?'$ ':alive?'[1] '+(s.status==='stopped'?'Stopped':'Running')+' sleep 60'+(s.place==='bg'?' &':''):'[1] Terminated sleep 60')+mAct('job-control',['fg-start','sleep 60',s.status!=='none',true],['bg-start','sleep 60 &',s.status!=='none'],['stop','Suspendre (SIGTSTP)',s.status!=='running'],['bg','bg %1',s.status!=='stopped'],['fg','fg %1',!alive],['term','SIGTERM',!alive||s.pending],['kill','SIGKILL',!alive])+advLog(s.log)+mEnd('Pourquoi un job en arrière-plan n’est-il pas forcément suspendu ?','Il peut continuer à s’exécuter sans monopoliser le premier plan du terminal.','Un seul job sleep fictif, shell avec contrôle des jobs ; les actions SIGTERM et SIGKILL sont des boutons de simulation d’un terminal de contrôle distinct, aucun PID réel.');},null,jobAction);

// P5 — interfaces virtuelles : données noyau et changements de contexte.
function pseudoRead(s){
 const files={
 'proc-status': ['cat /proc/321/status',s.alive?'Name:\tworker\nState:\t'+(s.activity==='busy'?'R (running)':'S (sleeping)')+'\nPid:\t321\nVmRSS:\t'+(s.activity==='busy'?'16384':'8192')+' kB':'cat: /proc/321/status: No such file or directory'],
 'proc-mem': ['cat /proc/meminfo','MemTotal:       4194304 kB\nMemAvailable:   '+(s.activity==='busy'?'1048576':'2621440')+' kB\nSwapTotal:      2097152 kB'],
 'proc-fd': ['ls -l /proc/321/fd',s.alive?'0 -> /dev/pts/0\n1 -> /dev/pts/0\n2 -> /dev/pts/0'+(s.activity==='busy'?'\n3 -> /tmp/mesures.log':''):'ls: cannot access /proc/321/fd: No such file or directory'],
 'sys-net': ['cat /sys/class/net/eth0/operstate',s.link==='up'?'up':'down'],
 'sys-block': ['cat /sys/block/vda/size','8388608']
 };
 return files[s.file];
}
defineMec('pseudo-filesystems',5,'Explorer procfs et sysfs','Processus, descripteurs et attributs de périphériques','Relier les fichiers virtuels à l’état du noyau et distinguer les informations sur les processus des attributs des périphériques.',['C-P5-06','C-P5-04'],()=>({file:'proc-status',activity:'idle',link:'up',alive:true}),[
 ['file','Interface à consulter',[['proc-status','/proc/321/status'],['proc-mem','/proc/meminfo'],['proc-fd','/proc/321/fd'],['sys-net','/sys/class/net/eth0/operstate'],['sys-block','/sys/block/vda/size']]],
 ['activity','Activité du système',[['idle','Repos'],['busy','Traitement de données']]],
 ['link','Interface réseau',[['up','Lien actif'],['down','Lien inactif']]]
],s=>{const [cmd,out]=pseudoRead(s);return mAct('pseudo-filesystems',['exit','Terminer le processus 321',!s.alive],['start','Relancer le scénario',s.alive])+mCards(['Commande d’observation',cmd],['Lecture fictive',out])+mOut(s.file==='sys-block'?'La taille exposée est exprimée en secteurs de 512 octets : ici 4 Gio.':s.file.startsWith('proc-')?'Le noyau fournit une vue dynamique ; le processus peut disparaître entre deux lectures.':'sysfs expose des attributs d’objets et de périphériques du noyau.')+mEnd('Pourquoi /proc/321/status peut-il disparaître ?','Le processus a terminé ; procfs génère sa vue sans créer un fichier de données persistant.','PID, réseau et valeurs synthétiques ; accès à /proc/<pid>/fd soumis aux droits. Relancer rétablit le même scénario fictif, pas un PID réel garanti.');},null,(s,a)=>{if(a==='exit')s.alive=false;if(a==='start')s.alive=true});

// P5 — erreurs de montage et références ouvertes.
function mountTroubleAction(s,a){
 if(a==='mount'){
 const errors={missing:'ENOENT : périphérique introuvable',target:'ENOENT : point de montage absent',type:'EINVAL : type de système de fichiers incompatible',ok:''};
 s.msg=errors[s.setup];s.error=!!s.msg;if(!s.error){s.mounted=true;s.msg='Montage réussi : /mnt/demo donne accès au volume.'}
 }else if(a==='open'&&s.mounted){s.busy=true;s.error=false;s.msg='Un processus détient un fichier ouvert dans le volume.'}
 else if(a==='close'){s.busy=false;s.error=false;s.msg='Descripteur fermé.'}
 else if(a==='unmount'&&s.mounted){s.error=s.busy;s.msg=s.busy?'EBUSY : target is busy (fichier ouvert).':'Démontage réussi.';if(!s.busy)s.mounted=false;}
}
defineMec('mount-errors',5,'Diagnostic des montages','Source, point de montage, type et EBUSY','Identifier les préconditions d’un montage et comprendre pourquoi une référence ouverte empêche un démontage normal.',['C-P5-05','C-P5-01'],()=>({setup:'ok',mounted:false,busy:false,msg:'',error:false}),[
 ['setup','État initial du montage (réinitialise le scénario)',[['ok','Source et point valides'],['missing','Source absente'],['target','Point de montage absent'],['type','Type incompatible']]]
],s=>mCode('mount -t ext4 /dev/vdb1 /mnt/demo\numount /mnt/demo')+mStats(['Montage',s.mounted?'Actif':'Absent'],['Référence ouverte',s.busy?'Oui':'Non'])+mAct('mount-errors',['mount','Monter',s.mounted,true],['open','Ouvrir un fichier',!s.mounted||s.busy],['close','Fermer le fichier',!s.busy],['unmount','Démonter',!s.mounted])+(s.msg?mOut(s.msg,!s.error):mOut('Choisis la situation initiale.'))+mEnd('Un volume peut-il être démonté normalement si un fichier y est ouvert ?','Non dans ce modèle : il faut libérer la référence, puis recommencer le démontage.','Montage ordinaire fictif, aucune commande privilégiée ; codes d’erreur illustratifs, libellés réels variables. Pas de démontage forcé.'),s=>{s.mounted=false;s.busy=false;s.msg='';s.error=false},mountTroubleAction);

// P6 — mémoire anonyme, cache propre et swap, conservation des pages.
function cacheAction(s,a){
 s.si=0;s.so=0;s.io=0;s.msg='';
 if(a==='file'){
 if(s.cache>0){s.hits++;s.msg='Lecture du fichier : page déjà en cache.'}
 else if(s.free>0){s.cache++;s.free--;s.io++;s.msg='Lecture du fichier : chargement depuis le stockage.'}
 else{s.msg='Aucun cadre libre : libérer ou récupérer une page avant cette lecture.'}
 }else if(a==='alloc'){
 if(s.free>0){s.free--;s.anon++;s.msg='Allocation anonyme : cadre libre utilisé.'}
 else if(s.cache>0){s.cache--;s.anon++;s.msg='Page propre du cache récupérée sans écriture swap.'}
 else if(s.swapOn==='yes'&&s.swap<4&&s.anon>0){s.swap++;s.so++;s.msg='Une page anonyme est déplacée vers le swap ; son cadre est réutilisé.'}
 else{s.msg='Allocation impossible dans ce modèle borné.'}
 }else if(a==='swapin'){
 if(!s.swap){s.msg='Aucune page anonyme échangée.'}
 else if(s.free>0){s.free--;s.anon++;s.swap--;s.si++;s.msg='Défaut : page rechargée du swap dans un cadre libre.'}
 else if(s.cache>0){s.cache--;s.anon++;s.swap--;s.si++;s.msg='Défaut : cache propre récupéré puis page rechargée du swap.'}
 else{s.msg='Pas de cadre récupérable dans ce modèle simplifié.'}
 }else if(a==='free'&&s.anon>0){s.anon--;s.free++;s.msg='Une page anonyme résidente est libérée.'}
 else if(a==='observe')s.msg='Aucun transfert sur cet intervalle : swap occupé ne signifie pas activité du swap.';
}
defineMec('page-cache-swap',6,'Page cache et swap','Pages propres, mémoire disponible, si et so','Observer la récupération du cache, les échanges de pages anonymes et distinguer occupation du swap et activité des transferts.',['C-P6-05','C-P6-03','C-P6-06'],()=>({free:1,cache:2,anon:5,swap:0,swapOn:'yes',si:0,so:0,io:0,hits:0,msg:''}),[
 ['swapOn','Espace de swap (réinitialise le scénario)',[['yes','4 pages disponibles'],['no','Aucun swap configuré']]]
],s=>{const frames=[...Array(s.anon).fill('Anonyme'),...Array(s.cache).fill('Cache propre'),...Array(s.free).fill('Libre')];return '<h3>RAM · 8 cadres</h3><div class="sim-frame-grid">'+frames.map((t,i)=>advCard('Cadre '+i,esc(t),t==='Libre'?'sim-pending':'')).join('')+'</div>'+mStats(['Libre',s.free],['Disponible (modèle)',s.free+s.cache],['Swap occupé',s.swap+' / '+(s.swapOn==='yes'?4:0)])+mStats(['si · pages entrantes',s.si],['so · pages sortantes',s.so],['Lecture stockage',s.io],['Lectures servies par le cache',s.hits])+mAct('page-cache-swap',['file','Lire un fichier'],['alloc','Allouer une page',false,true],['free','Libérer une page anonyme',s.anon===0],['swapin','Accéder à une page échangée',s.swap===0],['observe','Mesurer sans activité'])+(s.msg?advOutput(s.msg):'')+mEnd('Une page propre du cache doit-elle être écrite vers le swap ?','Non : la copie existe déjà dans le fichier, on peut récupérer le cadre sans swap.','8 cadres abstraits, 4 emplacements swap, lecture illustrée par une page du cache si disponible, pas de pages sales ni de politique réelle de récupération ; disponible est libre + cache propre uniquement. si/so comptés en pages par opération, pas les unités réelles de vmstat.');},s=>{const swapOn=s.swapOn;Object.assign(s,MEC_MODELS['page-cache-swap'].initial(),{swapOn})},cacheAction);

// P6 — moyenne exponentielle pédagogique, tâches R et D.
function loadTick(s){
 const r=Number(s.ready),d=Number(s.blocked),n=r+d;
 s.t++;s.avg=s.avg.map((v,i)=>n+(v-n)*Math.exp(-1/[1,5,15][i]));
 s.log.push([s.t,r,d,Math.min(100,Math.round(r/Number(s.cpus)*100)),...s.avg.map(x=>x.toFixed(2))]);
 if(s.log.length>20)s.log.shift();
}
defineMec('load-average',6,'Charge moyenne et activité CPU','Tâches R/D, fenêtres 1/5/15 min et vmstat','Observer la mémoire temporelle de la charge moyenne et montrer qu’une charge élevée ne prouve pas une saturation du CPU.',['C-P6-06','C-P6-05'],()=>({ready:'1',blocked:'0',cpus:'4',avg:[0,0,0],t:0,log:[]}),[
 ['cpus','CPU logiques',[['2','2'],['4','4'],['8','8']]],
 ['ready','Tâches exécutables R',[['0','0'],['1','1'],['4','4'],['8','8']]],
 ['blocked','Tâches en attente non interruptible D',[['0','0'],['2','2'],['6','6']]]
],s=>mStats(['Charge 1 min',s.avg[0].toFixed(2)],['Charge 5 min',s.avg[1].toFixed(2)],['Charge 15 min',s.avg[2].toFixed(2)])+mStats(['Tâches R + D',Number(s.ready)+Number(s.blocked)],['CPU occupés (modèle)',Math.min(100,Math.round(Number(s.ready)/Number(s.cpus)*100))+' %'])+mAct('load-average',['tick','Avancer d’une minute',false,true],['five','Avancer de 5 minutes'])+simTable(['Minute','R','D','CPU %','1 min','5 min','15 min'],s.log)+mEnd('Comment une machine à 4 CPU peut-elle avoir une charge > 4 avec un CPU peu occupé ?','Les tâches en attente non interruptible contribuent à la charge ; croiser r, b et les métriques CPU aide au diagnostic.','Approximation exponentielle par pas d’une minute, constante de temps 1/5/15 min ; Linux échantillonne autrement et utilise des calculs internes différents. CPU % purement illustratif. Vingt dernières lignes conservées.'),null,(s,a)=>{if(a==='tick')loadTick(s);if(a==='five')for(let i=0;i<5;i++)loadTick(s)});

// P6 — paramètres du noyau, valeur active et configuration persistante.
function sysctlAction(s,a){
 if(a==='write'){if(s.auth==='yes'){s.active=Number(s.value);s.msg='sysctl -w vm.swappiness='+s.value+' : paramètre actif modifié temporairement.';s.error=false}else{s.msg='Permission denied : écriture refusée.';s.error=true}}
 else if(a==='save'){if(s.auth==='yes'){s.saved=Number(s.value);s.msg='Configuration persistante enregistrée ; valeur active inchangée.';s.error=false}else{s.msg='Permission denied : configuration inchangée.';s.error=true}}
 else if(a==='apply'){if(s.auth==='yes'&&s.saved!==null){s.active=s.saved;s.msg='sysctl -p /etc/sysctl.d/90-memoire.conf : configuration appliquée au noyau fictif.';s.error=false}else{s.msg='Configuration absente ou autorisation insuffisante.';s.error=true}}
 else if(a==='boot'){s.active=s.saved??60;s.msg='Redémarrage : valeur issue de la configuration, sinon défaut du modèle.';s.error=false}
}
defineMec('sysctl-parameters',6,'Paramètres du noyau avec sysctl','Valeur active, permissions, sysctl.d et redémarrage','Distinguer lecture, modification temporaire, configuration persistante et application d’un paramètre du noyau.',['C-P6-05','C-P6-06'],()=>({active:60,saved:null,value:'20',auth:'no',msg:'',error:false}),[
 ['value','Valeur de swappiness dans le scénario',[['20','20'],['60','60'],['100','100']]],
 ['auth','Autorisation fictive',[['no','Utilisateur ordinaire'],['yes','Administrateur autorisé']]]
],s=>mCards(['sysctl vm.swappiness','vm.swappiness = '+s.active],['/etc/sysctl.d/90-memoire.conf',s.saved===null?'(absent)':'vm.swappiness = '+s.saved])+mAct('sysctl-parameters',['write','Modifier la valeur active',false,true],['save','Enregistrer la configuration'],['apply','Appliquer la configuration'],['boot','Redémarrer (fictif)'])+(s.msg?mOut(s.msg,!s.error):'')+mEnd('Changer swappiness garantit-il une meilleure performance ?','Non : c’est un paramètre de préférence de récupération, pas un pourcentage de RAM à partir duquel le swap est utilisé.','Simulation sans modification du noyau. Défaut 60 choisi pour l’exemple ; distributions, droits et ordre de chargement des fichiers de configuration variables.'),null,sysctlAction);

// P7 — SSH : connexion, confiance hôte et authentification du client.
function sshStages(s){
 const rows=[['Réseau TCP',s.reach==='yes'?'Connexion TCP établie sur le port configuré':'Connexion impossible : vérifier réseau et écoute du serveur',s.reach==='yes']];
 if(s.reach==='yes'){rows.push(['Identité du serveur',s.host==='match'?'Empreinte connue et vérifiée':s.host==='new'?'Empreinte vérifiée hors bande avant acceptation':'Empreinte différente : arrêter et vérifier auprès de l’administrateur',s.host!=='changed']);if(s.host!=='changed'){rows.push(['Identité de l’utilisateur',s.key==='yes'?'Signature vérifiée avec la clé publique autorisée':'Clé publique non autorisée : Permission denied',s.key==='yes']);if(s.key==='yes')rows.push(['Session distante','Canal chiffré authentifié ; les commandes s’exécutent sur le serveur',true])}}
 return rows;
}
defineMec('ssh-session',7,'Connexion SSH et confiance','TCP, clé d’hôte, clé utilisateur et session distante','Distinguer accessibilité réseau, vérification de l’identité du serveur et authentification de l’utilisateur.',['C-P7-01','C-P7-02','C-P7-03'],()=>({reach:'yes',host:'match',key:'yes',step:0}),[
 ['reach','Connexion TCP',[['yes','Serveur joignable'],['no','Serveur inaccessible']]],
 ['host','Empreinte d’hôte',[['match','Conforme à la clé connue'],['new','Première connexion, vérifiée hors bande'],['changed','Empreinte inattendue']]],
 ['key','Clé utilisateur',[['yes','Clé publique autorisée'],['no','Clé non autorisée']]]
],s=>{const r=sshStages(s),shown=r.slice(0,s.step),last=shown.at(-1),done=s.step>=r.length,connected=done&&r.at(-1)[0]==='Session distante';return mCode('ssh student@serveur.example')+mAct('ssh-session',['next','Étape suivante',done,true],['all','Simuler la connexion',done])+simTable(['Étape','Observation','Résultat'],shown.map(([a,b,c])=>[a,b,c?'Validé':'Arrêt']))+(last?mOut(last[1],last[2]):'')+(connected?mCards(['Terminal local','student@poste:~$'],['Terminal distant','student@serveur:~$\nhostname → serveur']):'')+mEnd('Pourquoi refuser une empreinte d’hôte inattendue ?','Pour éviter de faire confiance à un autre serveur ; vérifier le changement par un canal indépendant.','Hôte fictif, aucune clé ni réseau réel. Le scénario suppose authentification par clé publique et aucune autre méthode de secours.');},s=>s.step=0,(s,a)=>{const n=sshStages(s).length;if(a==='next')s.step=Math.min(s.step+1,n);if(a==='all')s.step=n});

// P7 — conteneur, image et couche inscriptible.
function dockerAction(s,a){
 if(a==='pull'&&!s.image){s.image=true;s.log.push('docker pull demo:1 → image disponible localement');}
 else if(a==='create'&&s.image&&s.status==='absent'){s.status='created';s.data=false;s.log.push('docker create → conteneur créé, couche inscriptible distincte');}
 else if(a==='start'&&['created','exited'].includes(s.status)){s.status='running';s.log.push('docker start → processus principal lancé');if(s.program==='short'){s.status='exited';s.log.push('Processus principal terminé → conteneur arrêté, couche conservée');}}
 else if(a==='write'&&s.status==='running'){s.data=true;s.log.push('Fichier créé dans la couche inscriptible du conteneur');}
 else if(a==='stop'&&s.status==='running'){s.status='exited';s.log.push('docker stop → processus principal terminé');}
 else if(a==='rm'&&['created','exited'].includes(s.status)){s.status='absent';s.data=false;s.log.push('docker rm → conteneur et couche inscriptible supprimés ; image conservée');}
 else if(a==='rmi'&&s.status==='absent'&&s.image){s.image=false;s.log.push('docker rmi → image locale supprimée');}
}
defineMec('docker-lifecycle',7,'Cycle de vie des conteneurs','Image, create, start, stop, rm et couche inscriptible','Comprendre la relation entre image et conteneur, la fin du processus principal et la durée de vie des données.',['C-P7-04','C-P7-05'],()=>({image:false,status:'absent',data:false,program:'long',log:[]}),[
 ['program','Processus principal (réinitialise le scénario)',[['long','Service durable'],['short','Programme court, termine immédiatement']]]
],s=>mCards(['Image demo:1 (lecture seule)',s.image?'Couches disponibles':'Non téléchargée'],['Conteneur',s.status==='absent'?'Absent':s.status+'\nCouche : '+(s.data?'mesure.txt':'vide')])+mAct('docker-lifecycle',['pull','pull',s.image,true],['create','create',!s.image||s.status!=='absent'],['start','start',!['created','exited'].includes(s.status)],['write','Écrire un fichier',s.status!=='running'],['stop','stop',s.status!=='running'],['rm','rm',!['created','exited'].includes(s.status)],['rmi','rmi',!s.image||s.status!=='absent'])+advLog(s.log)+mEnd('Le fichier écrit dans la couche du conteneur survit-il à stop puis start ?','Oui dans le même conteneur, mais pas à sa suppression. Un volume externe a une autre durée de vie.','Objets et commandes Docker fictifs, un seul conteneur, aucune image ou volume réel ; la fin du PID principal arrête le conteneur.'),s=>{const program=s.program;Object.assign(s,MEC_MODELS['docker-lifecycle'].initial(),{program})},dockerAction);

// P7 — configuration embarquée, compromis et chaîne Buildroot.
function embeddedResult(s){
 const budget=Number(s.budget),kernel=8,utils=s.utils==='busybox'?2:14,network=s.net==='yes'?4:0,apps=s.app==='sensor'?3:7,rootfs=utils+network+apps,total=kernel+rootfs;
 return {budget,kernel,utils,network,apps,rootfs,total,ok:total<=budget};
}
defineMec('embedded-linux',7,'Construire un Linux embarqué','Buildroot, BusyBox, architecture cible et budget mémoire flash','Choisir les composants essentiels, distinguer noyau et espace utilisateur et comprendre la construction d’une image adaptée à une cible.',['C-P7-06','C-P7-04'],()=>({budget:'16',arch:'arm',utils:'busybox',net:'no',app:'sensor',built:false}),[
 ['arch','Architecture cible',[['arm','ARM'],['riscv','RISC-V'],['x86','x86-64']]],
 ['budget','Budget flash (Mio fictifs)',[['16','16'],['32','32'],['64','64']]],
 ['utils','Utilitaires utilisateur',[['busybox','BusyBox (applet multicall)'],['full','Utilitaires séparés']]],
 ['net','Outils réseau',[['no','Non requis'],['yes','Inclus']]],
 ['app','Application',[['sensor','Capteur'],['gateway','Passerelle']]]
],s=>{const r=embeddedResult(s);return mStats(['Image calculée',r.total+' Mio'],['Budget',r.budget+' Mio'],['Marge',(r.budget-r.total)+' Mio'])+simTable(['Composant','Rôle','Mio fictifs'],[['Noyau','Gestion matériel et ressources',r.kernel],[s.utils==='busybox'?'BusyBox':'Utilitaires séparés','Outils utilisateur',r.utils],['Réseau','Outils optionnels',r.network],['Application','Fonction du produit',r.apps]])+advMeter('Occupation du budget flash',Math.min(100,Math.round(r.total/r.budget*100)))+mAct('embedded-linux',['build','Construire l’image fictive',false,true])+(s.built?mOut('Buildroot : toolchain '+s.arch+' → noyau → rootfs ('+r.rootfs+' Mio) → image '+r.total+' Mio. '+(r.ok?'Budget respecté.':'Budget dépassé.'),r.ok):'')+mEnd('BusyBox remplace-t-il le noyau Linux ?','Non : il regroupe des utilitaires d’espace utilisateur. Buildroot automatise la construction du système complet pour la cible.','Tailles inventées pour comparer les choix ; ni compilation réelle ni estimation de tailles de distributions. Chargeur, partitions, compression et RAM non modélisés.');},s=>s.built=false,(s,a)=>{if(a==='build')s.built=true});

const MEC_SIMULATORS=Object.values(MEC_MODELS).map(m=>m.meta);
const MEC_FACTORIES=Object.fromEntries(Object.entries(MEC_MODELS).map(([id,m])=>[id,m.initial]));
const MEC_VIEWS=Object.fromEntries(Object.keys(MEC_MODELS).map(id=>[id,()=>mechanismView(id)]));
