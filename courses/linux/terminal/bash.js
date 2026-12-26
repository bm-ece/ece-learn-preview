// Atelier Bash : activités de tous les domaines et interpréteur borné, sans exécution native.
const BASH_ACTIVITIES=[
 {id:'p1-environment',part:1,kind:'example',title:'Identifier son environnement',topic:'Commandes fondamentales',goal:'Afficher l’utilisateur et le répertoire de travail.',source:'#!/bin/bash\necho "Utilisateur :"\nwhoami\necho "Répertoire :"\npwd'},
 {id:'p1-inventory',part:1,kind:'exercise',title:'Compléter un inventaire',topic:'Navigation et lecture',goal:'Afficher le répertoire courant puis le contenu de /etc.',source:'#!/bin/bash\npwd\n# À compléter : lister /etc',solution:'#!/bin/bash\npwd\nls /etc',hint:'Utilise ls avec le chemin absolu /etc.',expected:['/home/student','hosts','passwd','fstab']},
 {id:'p2-logs',part:2,kind:'example',title:'Compter les erreurs du journal',topic:'Pipelines et traitement de texte',goal:'Combiner grep et wc pour compter les erreurs.',source:'#!/bin/bash\necho "Nombre d’erreurs :"\ngrep ERROR /var/log/app.log | wc -l'},
 {id:'p2-filter',part:2,kind:'exercise',title:'Corriger un filtre',topic:'grep et flux',goal:'Afficher les trois lignes ERROR du journal, sans les autres.',source:'#!/bin/bash\ngrep INFO /var/log/app.log',solution:'#!/bin/bash\ngrep ERROR /var/log/app.log',hint:'Change le motif de recherche de grep.',expected:['ERROR connexion refusée','ERROR espace disque insuffisant'],exactLines:3,forbidden:[' INFO ',' WARN ']},
 {id:'p3-variables',part:3,kind:'example',title:'Variables et boucle for',topic:'Scripting et expansions',goal:'Réutiliser une variable dans une boucle simple.',source:'#!/usr/bin/env bash\nNOM=Linux\necho "Bonjour $NOM"\nfor x in 1 2 3; do\n  echo "Étape $x"\ndone'},
 {id:'p3-condition',part:3,kind:'example',title:'Déclencher une alerte',topic:'Condition et test numérique',goal:'Comparer une valeur à un seuil avec if et test.',source:'#!/bin/bash\nCHARGE=85\nif test "$CHARGE" -gt 80; then\n  echo "Alerte"\nelse\n  echo "OK"\nfi'},
 {id:'p3-shebang',part:3,kind:'exercise',title:'Réparer le shebang',topic:'Interpréteur et permission',goal:'Écrire un shebang Bash valide, sélectionner l’exécution directe et autoriser l’exécution du fichier.',source:'#/bin/bashdfdf\necho "Script prêt"',solution:'#!/bin/bash\necho "Script prêt"',hint:'Le premier caractère doit être #, immédiatement suivi de !. Active aussi la permission d’exécution.',expected:['Script prêt'],requiresDirect:true},
 {id:'p3-loop',part:3,kind:'exercise',title:'Compléter une boucle',topic:'Boucle for',goal:'Afficher les trois étapes dans l’ordre.',source:'#!/bin/bash\nfor x in 1 2 3; do\n  echo "Étape $x"\n# À compléter',solution:'#!/bin/bash\nfor x in 1 2 3; do\n  echo "Étape $x"\ndone',hint:'La boucle for est fermée par done.',expected:['Étape 1','Étape 2','Étape 3'],exactLines:3},
 {id:'p4-processes',part:4,kind:'example',title:'Observer les processus',topic:'Processus et observation',goal:'Afficher un instantané fictif des processus.',source:'#!/bin/bash\necho "Processus observés :"\nps'},
 {id:'p4-filter',part:4,kind:'exercise',title:'Repérer un service',topic:'Filtrer une liste de processus',goal:'Filtrer l’instantané ps pour ne garder que sshd.',source:'#!/bin/bash\nps | grep bash',solution:'#!/bin/bash\nps | grep sshd',hint:'Le processus recherché se nomme sshd.',expected:['sshd'],exactLines:1,forbidden:['systemd',' bash']},
 {id:'p5-backup',part:5,kind:'example',title:'Sauvegarder un fichier',topic:'Copie et arborescence',goal:'Créer un dossier et copier un fichier dans l’espace virtuel isolé.',source:'#!/bin/bash\nmkdir -p /tmp/sauvegarde\ncp /etc/hosts /tmp/sauvegarde/hosts\ncat /tmp/sauvegarde/hosts'},
 {id:'p5-copy',part:5,kind:'exercise',title:'Compléter une sauvegarde',topic:'Système de fichiers',goal:'Copier /etc/passwd vers /tmp/sauvegarde/passwd puis afficher la copie.',source:'#!/bin/bash\nmkdir -p /tmp/sauvegarde\n# À compléter : copie puis affichage',solution:'#!/bin/bash\nmkdir -p /tmp/sauvegarde\ncp /etc/passwd /tmp/sauvegarde/passwd\ncat /tmp/sauvegarde/passwd',hint:'Utilise cp avec le chemin de destination complet puis cat.',expected:['student:x:1000:1000'],file:['/tmp/sauvegarde/passwd','/etc/passwd']},
 {id:'p6-monitor',part:6,kind:'example',title:'Produire un rapport système',topic:'Observation des ressources',goal:'Regrouper mémoire, temps de fonctionnement et espace disque.',source:'#!/bin/bash\necho "Mémoire :"\nfree -h\necho "Activité :"\nuptime\necho "Disque :"\ndf -h'},
 {id:'p6-memory',part:6,kind:'exercise',title:'Isoler la mémoire disponible',topic:'Lecture de /proc/meminfo',goal:'Afficher uniquement la ligne MemAvailable du fichier fictif.',source:'#!/bin/bash\n# À compléter : filtrer /proc/meminfo',solution:'#!/bin/bash\ngrep MemAvailable /proc/meminfo',hint:'Utilise grep avec MemAvailable et le fichier /proc/meminfo.',expected:['MemAvailable:','3240000 kB'],exactLines:1},
 {id:'p7-network',part:7,kind:'example',title:'Observer le réseau et les conteneurs',topic:'Réseau et conteneurs',goal:'Consulter les observations fictives des interfaces et conteneurs.',source:'#!/bin/bash\necho "Interfaces :"\nip addr\necho "Conteneurs :"\ndocker ps'},
 {id:'p7-route',part:7,kind:'exercise',title:'Afficher la route par défaut',topic:'Routage Linux',goal:'Afficher uniquement la route par défaut de la machine fictive.',source:'#!/bin/bash\n# À compléter : filtrer la sortie de ip route',solution:'#!/bin/bash\nip route | grep default',hint:'Associe ip route et grep default à l’aide du pipe.',expected:['default via 192.168.56.1'],exactLines:1}
];
const bashActivity=id=>BASH_ACTIVITIES.find(a=>a.id===id);
const BASH_COMMANDS=new Set(['pwd','ls','cd','cat','head','tail','grep','sort','uniq','wc','touch','mkdir','cp','mv','rm','file','stat','whoami','id','free','uptime','df','ps','ip','docker','true','false','echo']);
function bashShebang(source){
 const first=String(source).split('\n')[0];
 if(first.startsWith('#!')){
  const spec=first.slice(2).replace(/^[ \t]+|[ \t]+$/g,'');
  if(!spec)return {kind:'empty',level:'warning',label:'Shebang vide',text:'Aucun interpréteur indiqué après #!. Le shell Bash appelant peut se replier sur son interpréteur.'};
  if(spec.includes('\r'))return {kind:'missing-interpreter',level:'error',label:'Fin de ligne CRLF',text:'Le caractère CR fait partie du chemin ou de l’argument. Utilise des fins de ligne LF.'};
  if(/^\/(?:usr\/)?bin\/bash$/.test(spec)||/^\/usr\/bin\/env[ \t]+bash$/.test(spec))return {kind:'valid',level:'success',label:'Shebang Bash valide',text:'Interpréteur Bash reconnu dans la machine virtuelle.'};
  if(/^\/(?:usr\/)?bin\/bash[ \t]/.test(spec)||/^\/usr\/bin\/env[ \t]+(?:-S|bash[ \t])/.test(spec)||/^\/(?:usr\/)?bin\/(?:sh|dash|python3|zsh)(?:[ \t]|$)/.test(spec)||spec==='/usr/bin/env')return {kind:'unsupported',level:'warning',label:'Interpréteur ou option hors périmètre',text:'Cette combinaison n’est pas simulée. Elle n’est pas nécessairement invalide sur un vrai Linux.'};
  return {kind:'missing-interpreter',level:'error',label:'Interpréteur introuvable dans la simulation',text:'Le chemin ou programme demandé n’est pas disponible dans cette machine virtuelle.'};
 }
 if(/^\s*#\//.test(first))return {kind:'malformed',level:'warning',label:'Caractère ! manquant',text:'Cette ligne commence par # mais pas par #!. C’est un commentaire, pas un shebang.'};
 if(/^\s+#!/.test(first)||first.startsWith('\ufeff#!'))return {kind:'malformed',level:'warning',label:'Shebang mal positionné',text:'Le shebang doit commencer aux deux premiers octets du fichier.'};
 return {kind:'absent',level:'info',label:'Shebang absent',text:'Bash peut lire ce fichier explicitement. En lancement direct depuis Bash, un script texte sans shebang peut bénéficier du mécanisme de repli du shell.'};
}
function bashLaunch(source,mode,executable){
 const diagnostic=bashShebang(source);
 if(mode!=='direct'&&source.startsWith('\ufeff'))return {allowed:false,diagnostic,status:null,reason:'Le BOM initial n’est pas pris en charge dans cet atelier.'};
 if(mode!=='direct')return {allowed:true,diagnostic,reason:'Bash choisi explicitement : le shebang est ignoré comme commentaire, permission x non requise pour un fichier lisible.'};
 if(!executable)return {allowed:false,diagnostic,status:126,reason:'Permission refusée : active la permission d’exécution du fichier (chmod +x).'};
 if(diagnostic.kind==='missing-interpreter')return {allowed:false,diagnostic,status:127,reason:'Exécution directe impossible : interpréteur introuvable dans la simulation.'};
 if(diagnostic.kind==='unsupported')return {allowed:false,diagnostic,status:null,reason:'Exécution directe non simulée pour cet interpréteur ou ces options.'};
 if(source.startsWith('\ufeff'))return {allowed:false,diagnostic,status:null,reason:'Le BOM initial n’est pas pris en charge dans cet atelier.'};
 return {allowed:true,diagnostic,reason:diagnostic.kind==='valid'?'Le système sélectionne Bash grâce au shebang.':'Pas de shebang utilisable : le shell appelant Bash se replie sur son interpréteur pour ce fichier texte.'};
}
// Lexeur du sous-ensemble : mots, guillemets, expansions simples ; pas de glob ni d’évaluation dynamique.
function bashWords(line,vars={},last=0){
 let words=[],word='',active=false,quote='';
 const value=k=>k==='?'?String(last):String(vars[k]??'');
 for(let i=0;i<line.length;i++){
  const c=line[i];
  if(c==='\\'&&quote!=="'"){if(i+1===line.length)throw Error('Continuation de ligne non simulée');if(quote=== '"'&&!/[$`\\"]/.test(line[i+1])){word+='\\';active=true;continue}word+=line[++i];active=true;continue}
  if(quote&&c===quote){quote='';active=true;continue}
  if(!quote&&(c==="'"||c==='"')){quote=c;active=true;continue}
  if(!quote&&/\s/.test(c)){if(active){words.push(word);word='';active=false}continue}
  if(!quote&&c==='#'&&!active)break;
  if(c==='$'&&quote!=="'"){
   const m=line.slice(i).match(/^\$\{([A-Za-z_]\w*|\?)\}|^\$([A-Za-z_]\w*|\?)/);
   if(m){const expanded=value(m[1]||m[2]);if(!quote&&/\s/.test(expanded))throw Error('Découpage implicite non simulé : place la variable entre guillemets');word+=expanded;i+=m[0].length-1;active=active||!!quote||!!expanded;continue}
   if(/[({0-9@#*!$-]/.test(line[i+1]||''))throw Error('Expansion non simulée');
  }
  if(!quote&&/[*?\[\]<>|&]/.test(c)&&!(c==='['||c===']'))throw Error('Opérateur ou glob non simulé dans ce contexte');
  if(c==='\x60'&&quote!=="'")throw Error('Substitution de commandes non simulée');
  word+=c;active=true;
 }
 if(quote)throw Error('Guillemet non fermé');
 if(active)words.push(word);
 return words;
}
function bashStatements(source){
 const out=[];
 for(const raw of source.split('\n')){
  if(!raw.trim()||raw.trimStart().startsWith('#'))continue;
  if(raw.includes('\r'))throw Error('Les fins de ligne CRLF du corps du script ne sont pas simulées ; utilise LF.');
  // Retirer un commentaire hors guillemets, avant de découper les points-virgules.
  let quote='',escNext=false,end=raw.length;
  for(let i=0;i<raw.length;i++){
   const c=raw[i];if(escNext){escNext=false;continue}
   if(c==='\\'&&quote!=="'"){escNext=true;continue}
   if(quote){if(c===quote)quote='';continue}
   if(c==="'"||c==='"'){quote=c;continue}
   if(c==='#'&&(i===0||/[\s;]/.test(raw[i-1]))){end=i;break}
  }
  if(quote)throw Error('Guillemet non fermé');
  for(const piece of splitOutside(raw.slice(0,end),';').map(x=>x.trim()).filter(Boolean)){
   const prefix=piece.match(/^(do|then|else)\s+(.+)$/);
   if(prefix)out.push(prefix[1],prefix[2]);else out.push(piece);
  }
 }
 return out;
}
function bashParse(source){
 const tokens=bashStatements(source);let i=0;
 function sequence(stops=[],depth=0){
  if(depth>6)throw Error('Imbrication trop profonde pour cette simulation');
  const nodes=[];
  while(i<tokens.length&&!stops.includes(tokens[i])){
   const line=tokens[i++];const loop=line.match(/^for\s+([A-Za-z_]\w*)\s+in\s+(.+)$/),cond=line.match(/^if\s+(.+)$/);
   if(loop){
    if(tokens[i++]!=='do')throw Error('do manquant');
    const body=sequence(['done'],depth+1);
    if(tokens[i++]!=='done')throw Error('done manquant');
    nodes.push({kind:'for',variable:loop[1],values:loop[2],body});
   }else if(cond){
    if(tokens[i++]!=='then')throw Error('then manquant');
    const yes=sequence(['else','fi'],depth+1);let no=[];
    if(tokens[i]==='else'){i++;no=sequence(['fi'],depth+1)}
    if(tokens[i++]!=='fi')throw Error('fi manquant');
    nodes.push({kind:'if',condition:cond[1],yes,no});
   }else if(/^(?:done|do|then|else|fi)$/.test(line))throw Error('Mot réservé inattendu : '+line);
   else if(/^(while|until|case|elif|function|set|trap|exit|read|export)\b/.test(line)||/\(\)\s*\{/.test(line))nodes.push({kind:'unsupported',line});
   else nodes.push({kind:'line',line});
  }
  return nodes;
 }
 return sequence();
}
function bashSimulate(source,mode='explicit',executable=false){
 source=String(source);
 const launch=bashLaunch(source,mode,executable);
 const result={launch,status:launch.status??null,output:'',complete:false,files:{},changes:[]};
 if(!launch.allowed){result.output=launch.reason;return result}
 if(source.length>16000){result.output='Simulation interrompue : script trop long (16 000 caractères maximum).';return result}
 let program;
 try{program=bashParse(source)}catch(e){result.status=2;result.output='Erreur : '+e.message;return result}
 // Un nouveau bac à sable pour chaque script ; aucun effet sur le Terminal ni les laboratoires.
 const previousFs=state.fs,previousCwd=state.cwd;
 const base=window.ECE_LINUX_INITIAL_FS,vars=Object.create(null),output=[];
 state.fs=JSON.parse(JSON.stringify(base));state.cwd='/home/student';
 let last=0,steps=0,stopped=false,unsupported=false;
 function emit(text){if(text)output.push(String(text))}
 function test(condition){
  let w=bashWords(condition,vars,last);
  if(w.length===1&&['true','false'].includes(w[0]))return w[0]==='true';
  if(w[0]==='['&&w.at(-1)===']')w=['test',...w.slice(1,-1)];
  if(w[0]!=='test'||w.length!==4||!/^[-+]?\d+$/.test(w[1])||!/^[-+]?\d+$/.test(w[3]))throw Error('Seuls les tests numériques simples sont simulés');
  const a=Number(w[1]),b=Number(w[3]),op=w[2];
  if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b))throw Error('Entier hors de la plage de simulation');
  if(!['-eq','-ne','-gt','-ge','-lt','-le'].includes(op))throw Error('Opérateur de test non simulé');
  return {'-eq':a===b,'-ne':a!==b,'-gt':a>b,'-ge':a>=b,'-lt':a<b,'-le':a<=b}[op];
 }
 function command(line){
  const assign=line.match(/^([A-Za-z_]\w*)=(.*)$/);
  if(assign){
   const words=bashWords(assign[2],vars,last);
   if(words.length>1)throw Error('Affectation simple attendue (utilise des guillemets pour les espaces)');
   vars[assign[1]]=words[0]??'';last=0;return;
  }
  // Découpage des pipelines hors guillemets. Redirections complexes et listes logiques non simulées.
  const stages=splitOutside(line,'|'),prior=last;
  if(stages.length>10||stages.some(x=>!x.trim()))throw Error('Pipeline non simulé ou incomplet');
  let stdin='';
  for(const stage of stages){
   const w=bashWords(stage,vars,prior);const name=w[0];
   if(!name)continue;
   if(!BASH_COMMANDS.has(name))throw Error('Instruction non simulée : '+name);
   if(name==='echo'){if(w.slice(1).some(x=>/^-[neE]+$/.test(x)))throw Error('Options de echo non simulées');stdin=w.slice(1).join(' ')+'\n';last=0;continue}
   // Les arguments sont reconstruits uniquement pour le moteur virtuel, sans shell réel.
   if(w.some(x=>/["'\\;|<>\x60\n\r]/.test(x)))throw Error('Argument hors périmètre du moteur de commandes virtuelles');
   if(name==='docker'&&!['ps','images'].includes(w[1]))throw Error('Seules les observations docker ps et docker images sont simulées dans l’atelier');
   if(name==='ip'&&!['addr','route'].includes(w[1]))throw Error('Seules les observations ip addr et ip route sont simulées');
   const encoded=w.map(x=>/\s/.test(x)||!x?'"'+x+'"':x).join(' ');
   const r=runSingle(encoded,stdin);stdin=r.out;last=r.status;emit(r.error);
  }
  emit(stdin);
 }
 function run(nodes){
  for(const n of nodes){
   if(stopped)return;
   if(++steps>250||output.join('').length>30000){stopped=true;unsupported=true;emit('Simulation interrompue : limite pédagogique atteinte.\n');return}
   if(n.kind==='unsupported'){stopped=true;unsupported=true;emit('Instruction non simulée : '+n.line+'\n');return}
   if(n.kind==='line')command(n.line);
   if(n.kind==='if'){const yes=test(n.condition);last=yes?0:1;const branch=yes?n.yes:n.no;if(branch.length)run(branch);else last=0}
   if(n.kind==='for'){
    const values=bashWords(n.values,vars,last);
    if(values.length>50)throw Error('Boucle limitée à 50 itérations');
    last=0;for(const value of values){vars[n.variable]=value;run(n.body);if(stopped)break}
   }
  }
 }
 try{run(program)}catch(e){unsupported=true;emit('Simulation : '+e.message+'\n')}
 finally{
  result.files=state.fs;
  result.changes=[...new Set([...Object.keys(base),...Object.keys(state.fs)])].filter(p=>JSON.stringify(base[p])!==JSON.stringify(state.fs[p])).sort().map(p=>({path:p,kind:!base[p]?'Créé':!state.fs[p]?'Supprimé':'Modifié'}));
  state.fs=previousFs;state.cwd=previousCwd;
 }
 result.output=output.join('').trimEnd()||'(aucune sortie)';
 result.status=unsupported?null:last;result.complete=!unsupported;
 return result;
}
function bashExerciseCheck(activity,result){
 if(!activity||activity.kind!=='exercise'||!result)return null;
 const output=result.output,lines=output.split('\n');
 return result.complete&&result.status===0&&activity.expected.every(s=>output.includes(s))&&(!activity.exactLines||lines.length===activity.exactLines)&&(!activity.forbidden||activity.forbidden.every(s=>!output.includes(s)))&&(!activity.requiresDirect||(state.bashMode==='direct'&&state.bashExecutable&&result.launch.diagnostic.kind==='valid'))&&(!activity.file||result.files[activity.file[0]]?.text===window.ECE_LINUX_INITIAL_FS[activity.file[1]]?.text);
}
function bashDiagnosticView(){
 const d=bashLaunch(state.scriptSource,state.bashMode,state.bashExecutable),diag=d.diagnostic;
 return '<div class="bash-diagnostic is-'+diag.level+'"><strong>'+esc(diag.label)+'</strong><span>'+esc(diag.text)+'</span></div><p class="bash-launch-note small muted">'+esc(d.reason)+'</p>';
}
function bashResultView(){
 const result=state.bashResult,activity=bashActivity(state.bashActivity),check=bashExerciseCheck(activity,result);
 return (result?'<p class="bash-result-status '+(result.complete&&result.status===0?'is-success':result.status!==null?'is-error':'is-warning')+'">'+esc(result.complete?'Code de retour : '+result.status:result.status===null?'Exécution non simulée ou incomplète':'Code de retour : '+result.status)+'</p>':'')+
 '<div class="code" id="scriptout" aria-live="polite">'+esc(result?.output||'Clique sur Exécuter le script pour lancer la simulation.')+'</div>'+
 (check===null?'': '<p class="bash-exercise-result '+(check?'is-success':'is-warning')+'" role="status">'+(check?'Résultat attendu observé ✓':'Résultat attendu non observé : relis la consigne et utilise l’indice.')+'</p><p class="muted small">Vérification formative du résultat ; elle ne certifie pas la qualité ou la maîtrise du code.</p>')+
 (result?.changes.length?'<div class="bash-changes"><h4>Effets dans le système de fichiers du script</h4><ul>'+result.changes.map(c=>'<li><span>'+esc(c.kind)+'</span> <code>'+esc(c.path)+'</code></li>').join('')+'</ul></div>':'');
}
function bashView(){
 const tab=state.bashTab,activity=bashActivity(state.bashActivity);
 const shown=BASH_ACTIVITIES.filter(a=>a.kind===tab&&(!state.bashDomain||a.part===state.bashDomain));
 const tabs=[['free','Éditeur libre'],['example','Exemples'],['exercise','Exercices']];
 const bar='<div class="library-tabs bash-tabs" role="group" aria-label="Mode pédagogique">'+tabs.map(([id,text])=>'<button data-bash-tab="'+id+'" aria-pressed="'+(tab===id)+'" class="'+(tab===id?'selected':'')+'">'+text+'</button>').join('')+'</div>';
 const catalogue=tab==='free'?'':'<section class="card bash-catalog"><div class="bash-catalog-header"><div><h2>'+ (tab==='example'?'Exemples de scripts':'Exercices à compléter ou à corriger')+'</h2><p class="small muted" role="status">'+shown.length+' activité'+(shown.length===1?'':'s')+'</p></div><label class="revision-field" for="bash-domain">Domaine<select id="bash-domain"><option value="0">Tous les domaines</option>'+PARTS.map((p,i)=>'<option value="'+(i+1)+'"'+(state.bashDomain===i+1?' selected':'')+'>P'+(i+1)+' · '+esc(p.title)+'</option>').join('')+'</select></label></div><div class="bash-catalog-grid">'+shown.map(a=>'<button class="bash-activity" data-bash-activity="'+a.id+'" aria-pressed="'+(state.bashActivity===a.id)+'"><span class="tag">P'+a.part+'</span><strong>'+esc(a.title)+'</strong><span class="small muted">'+esc(a.topic)+'</span></button>').join('')+'</div></section>';
 const task=activity?'<div class="bash-task"><span class="tag">P'+activity.part+' · '+esc(activity.topic)+'</span><h2>'+esc(activity.title)+'</h2><p>'+esc(activity.goal)+'</p>'+(activity.kind==='exercise'?'<details class="lab-assistance"><summary>Afficher un indice</summary><p>'+esc(activity.hint)+'</p></details><details class="lab-assistance"><summary>Voir la correction</summary><pre class="code">'+esc(activity.solution)+'</pre><button data-bash-solution="1">Charger la correction</button></details>':'')+'</div>':'';
 const editor=(tab==='free'||activity)?'<div class="split bash-workspace"><section class="card"><h3>Éditeur Bash</h3>'+task+'<div class="bash-launch"><fieldset><legend>Mode d’exécution</legend><label><input type="radio" name="bash-mode" value="explicit"'+(state.bashMode==='explicit'?' checked':'')+'> <span>Via Bash <code>bash script.sh</code></span></label><label><input type="radio" name="bash-mode" value="direct"'+(state.bashMode==='direct'?' checked':'')+'> <span>Directe depuis Bash <code>./script.sh</code></span></label></fieldset><label class="bash-executable"><input id="bash-executable" type="checkbox"'+(state.bashExecutable?' checked':'')+'> Permission d’exécution (+x) du fichier virtuel</label></div><label class="small muted" for="script">script.sh</label><textarea id="script" rows="14" maxlength="16000" spellcheck="false">\n'+esc(state.scriptSource)+'</textarea><div id="bash-diagnostic">'+bashDiagnosticView()+'</div><div class="actions"><button class="primary" data-script="1">▶ Exécuter le script</button><button data-bash-reset="1">Réinitialiser le script</button><button data-export="1">Exporter .sh</button></div></section><section class="card"><h3>Sortie du script</h3><div id="bash-result">'+bashResultView()+'</div><p class="muted small">Chaque exécution repart d’une copie du système de fichiers initial. Les fichiers du Terminal, les données de progression et ton ordinateur ne sont pas modifiés.</p><details class="lab-assistance"><summary>Instructions prises en charge</summary><p>Variables simples et $?, guillemets, <code>echo</code>, boucles <code>for</code>, conditions numériques <code>if / test</code>, pipelines simples et commandes virtuelles suivantes :</p><p class="code">'+esc([...BASH_COMMANDS].join(' · '))+'</p><p class="small muted">Ni Bash complet, ni shell réel : expansions complexes et découpage implicite des valeurs non guillemetées, fonctions, while/until, arguments positionnels, redirections, substitutions de commandes, options avancées et syntaxe complexe ne sont pas simulés. Les commandes d’observation utilisent des résultats fictifs.</p></details></section></div>':'<p class="muted bash-select-note">Choisis une activité pour ouvrir son script dans l’éditeur.</p>';
 return '<div class="hero"><div class="eyebrow">ATELIER DE SCRIPTING</div><h1>Écris. Exécute. Observe.</h1><p class="muted">Apprends à automatiser des opérations Linux dans les sept domaines. Pratique la structure des scripts, le choix de l’interpréteur et les permissions, sans exécuter de programme réel.</p>'+bar+'</div>'+catalogue+editor;
}
function bashClearResult(){state.bashResult=null;state.scriptOutput=''}
function bashRemember(){state.bashDrafts[state.bashActivity||'free']={source:state.scriptSource,mode:state.bashMode,executable:state.bashExecutable}}
function bashLoad(id){
 bashRemember();state.bashActivity=id;const a=bashActivity(id),draft=state.bashDrafts[id||'free'];
 state.scriptSource=draft?.source??a?.source??BASH_ACTIVITIES.find(x=>x.id==='p3-variables').source;
 state.bashMode=draft?.mode??'explicit';state.bashExecutable=draft?.executable??false;bashClearResult();
}
function bashClick(d){
 if(state.view!=='bash')return false;
 if(d.bashTab&&['free','example','exercise'].includes(d.bashTab)){
  if(state.bashTab!==d.bashTab){bashLoad('');state.bashTab=d.bashTab;render()}return true;
 }
 if(d.bashActivity){const a=bashActivity(d.bashActivity);if(a&&a.kind===state.bashTab&&(!state.bashDomain||a.part===state.bashDomain)){bashLoad(a.id);render();$('script')?.focus();}return true}
 if(d.bashReset){const a=bashActivity(state.bashActivity);state.scriptSource=a?.source??BASH_ACTIVITIES.find(x=>x.id==='p3-variables').source;state.bashMode='explicit';state.bashExecutable=false;bashClearResult();render();return true}
 if(d.bashSolution){const a=bashActivity(state.bashActivity);if(a?.solution){state.scriptSource=a.solution;bashClearResult();render()}return true}
 return false;
}
function bashChange(target){
 if(state.view!=='bash')return false;
 if(target.id==='bash-domain'){const domain=Number(target.value);if(Number.isInteger(domain)&&domain>=0&&domain<=7){state.bashDomain=domain;if(state.bashActivity&&domain&&bashActivity(state.bashActivity).part!==domain)bashLoad('');render();$('bash-domain')?.focus({preventScroll:true})}return true}
 if(target.name==='bash-mode'&&['explicit','direct'].includes(target.value)){state.bashMode=target.value;bashClearResult();$('bash-diagnostic').innerHTML=bashDiagnosticView();$('bash-result').innerHTML=bashResultView();return true}
 if(target.id==='bash-executable'){state.bashExecutable=target.checked;bashClearResult();$('bash-diagnostic').innerHTML=bashDiagnosticView();$('bash-result').innerHTML=bashResultView();return true}
 return false;
}
function bashInput(value){
 state.scriptSource=value;bashClearResult();$('bash-diagnostic').innerHTML=bashDiagnosticView();$('bash-result').innerHTML=bashResultView();
}
function runScript(){
 state.scriptSource=$('script').value;
 state.bashResult=bashSimulate(state.scriptSource,state.bashMode,state.bashExecutable);
 state.scriptOutput=state.bashResult.output;
 $('bash-diagnostic').innerHTML=bashDiagnosticView();$('bash-result').innerHTML=bashResultView();
}
