// Phase 4.2 : diagnostics autonomes. Aucun interpréteur natif, réseau, ou écriture sur un hôte.
const labCaseById=id=>LAB_CASES.find(c=>c.id===id);
const caseRuns={};
const CASE_ROOT='/data/diagnostic/';
const caseFilePath=file=>CASE_ROOT+file;
function newCaseRun(c){
 const fixture={'/data/diagnostic':{dir:true},...Object.fromEntries(Object.entries(c.files).map(([name,value])=>[caseFilePath(name),{text:value}]))};
 return {...newLabRun(fixture),fs:{'/':{dir:true},'/home':{dir:true},'/home/student':{dir:true},'/data':{dir:true},...fixture},evidence:{},answers:[null,null],hints:[],note:'',scriptSource:c.script?'#!/usr/bin/env bash\n# Écrire une condition et les deux branches.\n':'',scriptResult:null,testedSource:null};
}
const caseRun=id=>caseRuns[id]??=newCaseRun(labCaseById(id));
function restoreCaseRuns(input){
 for(const [id,snapshot] of Object.entries(input&&typeof input==='object'&&!Array.isArray(input)?input:{})){
  const c=labCaseById(id);if(!c||!snapshot||typeof snapshot!=='object')continue;
  const r=newCaseRun(c);
  if(typeof snapshot.cwd==='string'&&r.fs[snapshot.cwd]?.dir)r.cwd=snapshot.cwd;
  r.history=Array.isArray(snapshot.history)?snapshot.history.filter(v=>typeof v==='string').slice(-30).map(v=>v.slice(0,1000)):[];
  r.log=typeof snapshot.log==='string'?snapshot.log.slice(-10000):'';
  for(const [i,proof] of Object.entries(snapshot.evidence||{})){
   const n=Number(i),g=c.goals[n];
   if(!Number.isInteger(n)||!g||!proof||typeof proof!=='object'||g.script)continue;
   if(g.commands.includes(proof.reference)&&typeof proof.out==='string'&&caseOutputValid(g,proof.out))r.evidence[n]={reference:proof.reference,command:String(proof.command||proof.reference).slice(0,1000),out:proof.out.slice(0,5000)};
  }
  r.hints=Array.isArray(snapshot.hints)?[...new Set(snapshot.hints.filter(x=>Number.isInteger(x)&&c.goals[x]))]:[];
  r.note=typeof snapshot.note==='string'?snapshot.note.slice(0,2000):'';
  if(c.script&&typeof snapshot.scriptSource==='string'){
   r.scriptSource=snapshot.scriptSource.slice(0,2000);
   if(typeof snapshot.testedSource==='string'){r.testedSource=snapshot.testedSource.slice(0,2000);r.scriptResult=checkCaseScript(c.script,r.testedSource);if(r.scriptResult.passed)r.evidence[c.goals.findIndex(g=>g.script)]={reference:'script',command:'Script vérifié',out:r.scriptResult.rows.length+' tests réussis'};}
  }
  if(caseAllEvidence(c,r)&&Array.isArray(snapshot.answers))r.answers=c.conclusions.map((q,i)=>Number.isInteger(snapshot.answers[i])&&q.choices[snapshot.answers[i]]?snapshot.answers[i]:null);
  caseRuns[id]=r;
 }
}
function caseOutputValid(g,out){
 const norm=x=>String(x).trim().replace(/\s+/g,' ');
 return g.exact!==undefined?norm(out)===g.exact:g.expected.every(v=>norm(out).includes(norm(v)));
}
function caseAllEvidence(c,r){return c.goals.every((_,i)=>Object.prototype.hasOwnProperty.call(r.evidence,i))}
function caseCompleted(c,r){return caseAllEvidence(c,r)&&c.conclusions.every((q,i)=>r.answers[i]===q.correct)}
function caseMarkComplete(c,r){if(caseCompleted(c,r))state.labCaseDone.add(c.id)}
// Lecture seule : les relevés constituent des preuves immuables. Les pipelines classiques
// sont autorisés, mais les redirections, séquences et commandes d'écriture sont refusées.
function caseCommandAllowed(cmd,matched){
 if(cmd.length>1000||/[;><\x60]|\$\(/.test(cmd))return false;
 const stages=splitOutside(cmd,'|').map(x=>labTokens(x.trim()));
 if(stages.some(t=>!t.length))return false;
 const allowed=new Set(['cat','grep','head','tail','wc','sort','uniq','awk','cut','ls','pwd','cd','file','stat','help','history','clear']);
 if(stages.some(t=>!allowed.has(t[0])))return false;
 // Les expressions régulières du navigateur sont bornées aux filtres pédagogiques
 // ou à des motifs littéraux simples ; les motifs complexes non prévus ne sont pas interprétés.
 if(!matched.length&&stages.some(t=>t[0]==='grep'&&!t.filter(x=>!x.startsWith('-'))[1]?.match(/^[\p{L}\p{N} _.:/=-]{1,80}$/u)))return false;
 if(stages.length>5)return false;
 return true;
}
function submitLabCase(command){
 const c=labCaseById(state.labCase),r=caseRun(c.id),cmd=String(command).trim();if(!cmd)return;
 if(cmd==='help'){appendLabLog(r,'Enquête en lecture seule : cat, grep, head, tail, wc, sort, uniq, awk, cut, ls, cd, pwd, file, stat, history, clear. Les preuves attendent des commandes pertinentes sur les relevés ; plusieurs solutions sont possibles.\n');save();render();return;}
 const matches=[];
 const before=state.cwd;
 try{state.cwd=r.cwd;c.goals.forEach((g,i)=>{if(!g.script){const ref=g.commands.find(x=>labCommandMatches(cmd,x));if(ref)matches.push({i,ref});}});}
 finally{state.cwd=before;}
 if(!caseCommandAllowed(cmd,matches)){appendLabLog(r,'↳ Commande hors du mode d’enquête en lecture seule. Utilise help pour les commandes, ou consulte les indices.\n');save();render();return}
 const result=executeInLab(r,cmd,cmd);
 let newEvidence=0;
 if(result.status===0&&!result.error)for(const {i,ref} of matches){
  const g=c.goals[i],source=r.fs[caseFilePath(g.file)];
  if(source?.text===c.files[g.file]&&caseOutputValid(g,result.out)&&!r.evidence[i]){
   r.evidence[i]={reference:ref,command:cmd,out:result.out.slice(0,5000)};newEvidence++;
   appendLabLog(r,'✓ Preuve recueillie : '+g.title+'.\n');
  }
 }
 if(!newEvidence&&cmd!=='clear'&&cmd!=='help')appendLabLog(r,'↳ Observation enregistrée ; aucune nouvelle preuve validée.\n');

 save();render();
}
// Évaluation d'un fragment Bash borné : if test / if [ ], deux opérandes
// entières (dont "$1"), comparaison numérique, echo simple, exit 0..255.
// Analyse stricte ; aucun eval, subprocess, commande arbitraire ou réseau.
function checkCaseScript(spec,source){
 const src=String(source).slice(0,2000);
 const clean=src.split(/\r?\n/).map(x=>x.trim()).filter(x=>x&&!x.startsWith('#')).join('\n');
 const operand='(?:"\\$1"|\\$1|"\\$\\{1\\}"|\\$\\{1\\}|[0-9]{1,6})';
 const op='-(?:lt|le|gt|ge|eq|ne)';
 const cond='(?:test\\s+('+operand+')\\s+('+op+')\\s+('+operand+')|\\[\\s+('+operand+')\\s+('+op+')\\s+('+operand+')\\s+\\])';
 const word='(?:"([A-Z]+)"|\'([A-Z]+)\'|([A-Z]+))';
 const branch='echo\\s+'+word+'\\s*(?:;|\\n)\\s*exit\\s+([0-9]{1,3})';
 const format=new RegExp('^if\\s+'+cond+'\\s*(?:;|\\n)\\s*then\\s+'+branch+'\\s*(?:;|\\n)\\s*else\\s+'+branch+'\\s*(?:;|\\n)\\s*fi\\s*;?$');
 const m=clean.match(format);
 if(!m)return {passed:false,error:'Syntaxe hors du sous-ensemble testé. Utilise if test ou if [ ], deux branches echo puis exit, et fi. Les entrées de ces exercices sont des entiers valides.',rows:[]};
 const left=m[1]||m[4],operator=m[2]||m[5],right=m[3]||m[6],yes=m[7]||m[8]||m[9],ys=Number(m[10]),no=m[11]||m[12]||m[13],ns=Number(m[14]);
 if(![left,right].some(x=>x.includes('$'))||ys>255||ns>255)return {passed:false,error:'Utilise le premier argument et des statuts compris entre 0 et 255.',rows:[]};
 const value=(x,input)=>x.includes('$')?input:Number(x);
 const compare=(a,b)=>({'-lt':a<b,'-le':a<=b,'-gt':a>b,'-ge':a>=b,'-eq':a===b,'-ne':a!==b}[operator]);
 const rows=spec.tests.map(([input,expected,status])=>{const test=compare(value(left,input),value(right,input)),out=test?yes:no,code=test?ys:ns;return {input,expected,status,out,code,pass:out===expected&&code===status};});
 return {passed:rows.every(r=>r.pass),error:'',rows};
}
function runCaseScript(source){
 const c=labCaseById(state.labCase),r=caseRun(c.id);if(!c.script)return;
 r.scriptSource=String(source).slice(0,2000);r.testedSource=r.scriptSource;r.scriptResult=checkCaseScript(c.script,r.testedSource);
 const i=c.goals.findIndex(g=>g.script);
 if(r.scriptResult.passed)r.evidence[i]={reference:'script',command:'Script vérifié',out:r.scriptResult.rows.length+' tests réussis'};
 else{delete r.evidence[i];r.answers=[null,null]}
 caseMarkComplete(c,r);save();render();
}
function answerLabCase(question,choice){
 const c=labCaseById(state.labCase),r=caseRun(c.id),q=c.conclusions[question];
 if(!caseAllEvidence(c,r)||!q||!Number.isInteger(choice)||!q.choices[choice]||r.answers[question]===q.correct)return;
 r.answers[question]=choice;caseMarkComplete(c,r);save();render();
}
function revealCaseHint(i,refresh=true){const c=labCaseById(state.labCase),r=caseRun(c.id);if(Number.isInteger(i)&&c.goals[i]&&!r.hints.includes(i)){r.hints.push(i);save();if(refresh)render()}}
function resetLabCase(){caseRuns[state.labCase]=newCaseRun(labCaseById(state.labCase));save();render()}
function exportLabCase(){
 const c=labCaseById(state.labCase),r=caseRun(c.id);
 const report=['ECE Learn Linux — Diagnostic autonome P'+c.part,c.title,'Relevés fictifs • entraînement non noté',...c.goals.flatMap((g,i)=>[g.title,r.evidence[i]?'Preuve : '+r.evidence[i].command+'\n'+r.evidence[i].out:'Non recueillie']),...c.conclusions.flatMap((q,i)=>[q.question,q.choices[r.answers[i]]||'Sans réponse',r.answers[i]===q.correct?q.feedback:'À revoir']), 'Indices consultés : '+r.hints.length+'/'+c.goals.length,'Notes personnelles (non évaluées) :',r.note,...(c.script?['Dernier script testé :',r.testedSource||'(aucun)','Brouillon actuel :',r.scriptSource]:[])].join('\n\n');
 download('ece-linux-diagnostic-'+c.id+'.txt',report);
}
const LAB_CASE_THEMES=[
 ['Diagnostiquer le fonctionnement du système','Mobilise tes connaissances sur l’architecture Linux pour analyser des incidents de démarrage et d’accès.','Localiser l’origine d’un échec de démarrage et distinguer identité Unix, appel système et mode privilégié.'],
 ['Analyser la fiabilité des données et des journaux','Confronte des relevés et des journaux fictifs avant de produire un résultat exploitable.','Vérifier la source et le format des données, puis construire un décompte fiable.'],
 ['Diagnostiquer des automatisations Bash','Analyse des incidents de supervision et de planification de tâches.','Vérifier les seuils, les statuts de sortie et le contexte d’exécution d’un script.'],
 ['Diagnostiquer les processus et les flux','Observe des processus et leurs descripteurs pour expliquer des comportements inattendus.','Identifier les causes de processus zombies et de fins de flux retardées.'],
 ['Diagnostiquer les fichiers et les montages','Analyse les références aux fichiers et les relevés de montage pour expliquer des anomalies de stockage.','Expliquer pourquoi un espace reste occupé ou pourquoi des données montées deviennent indisponibles.'],
 ['Diagnostiquer la mémoire et les performances','Confronte les mesures de mémoire, de swap, de charge et d’activité du processeur.','Distinguer pression mémoire, attentes d’entrées-sorties et activité CPU.'],
 ['Diagnostiquer les services et les conteneurs','Analyse des services actifs mais inaccessibles depuis un autre environnement.','Distinguer écoute locale, accessibilité réseau et publication des ports des conteneurs.']
];
function labCaseCatalog(){
 const part=state.labCaseDomain;
 if(!LAB_CASE_THEMES[part-1])return labs();
 const cases=LAB_CASES.filter(c=>c.part===part),done=cases.filter(c=>state.labCaseDone.has(c.id)).length,[title,description,objective]=LAB_CASE_THEMES[part-1];
 return labHeader({part,kind:'DIAGNOSTICS AUTONOMES',title,description,detail:'<p><strong>Objectif :</strong> '+esc(objective)+'</p>',progress:{done,total:cases.length,label:'Diagnostics résolus dans le domaine',text:done+'/'+cases.length+' diagnostics résolus'},nav:labNavigation(part,'labcases')})+
 '<div class="grid concept-grid case-cards">'+cases.map(c=>'<article class="card"><span class="tag">P'+c.part+' · '+(state.labCaseDone.has(c.id)?'✓ RÉUSSI':caseRuns[c.id]&&Object.keys(caseRuns[c.id].evidence).length?'EN COURS':'À COMMENCER')+'</span><h3>'+esc(c.title)+'</h3><p class="muted">'+esc(c.brief)+'</p><p class="small">'+c.goals.length+' preuves · '+c.conclusions.length+' décisions</p><div class="actions"><button class="primary" data-labcase="'+c.id+'">Ouvrir le diagnostic →</button></div></article>').join('')+'</div>';
}
function labCaseView(){
 const c=labCaseById(state.labCase),r=caseRun(c.id),proven=Object.keys(r.evidence).length,solved=caseCompleted(c,r),correct=r.answers.filter((a,i)=>a===c.conclusions[i].correct).length,total=c.goals.length+c.conclusions.length;
 const goals=c.goals.map((g,i)=>'<div class="case-goal"><div class="labstep"><b>'+(r.evidence[i]?'✓':i+1)+'</b><div>'+esc(g.title)+'</div></div>'+(r.evidence[i]?'<details><summary>Voir la preuve recueillie</summary><pre class="code">'+esc(r.evidence[i].out)+'</pre></details>':labHint('<p class="muted small">'+esc(g.hint)+'</p><details><summary>Voir une solution de référence</summary><pre class="code">'+esc(g.script?c.script.reference:g.commands[0])+'</pre></details>','data-case-hint="'+i+'"'+(r.hints.includes(i)?' open':'')))+'</div>').join('');
 const script=c.script?'<section class="card concept-section"><h2>Script de contrôle</h2><p>'+esc(c.script.description)+'</p><p class="muted small">Le bilan correspond au dernier script exécuté. Sous-ensemble Bash : if test ou if [ ], comparaison numérique de "$1", echo simple, exit dans chaque branche. Pas d’exécution réelle ni de script arbitraire.</p><textarea id="case-script" rows="9" maxlength="2000" spellcheck="false" aria-label="Script du diagnostic">'+esc(r.scriptSource)+'</textarea><div class="actions"><button class="primary" data-case-script="1">Exécuter les tests</button></div>'+(r.scriptResult?'<p role="status" class="'+(r.scriptResult.passed?'ok':'bad')+'">'+esc(r.scriptResult.error|| (r.scriptResult.passed?'Tous les tests sont réussis.':'Certains cas échouent. Compare les sorties et les statuts.'))+'</p><div class="case-test-list">'+r.scriptResult.rows.map(t=>'<div class="case-test-row"><strong>'+ (t.pass?'✓':'✗')+' Argument '+t.input+'</strong><span>Attendu : '+t.expected+' / '+t.status+'</span><span>Obtenu : '+t.out+' / '+t.code+'</span></div>').join('')+'</div>':'')+'</section>':'';
 const decisions=c.conclusions.map((q,i)=>'<div class="case-decision"><h3>'+esc(q.question)+'</h3><div class="sim-answer-list" role="group" aria-label="Décision '+(i+1)+'">'+q.choices.map((choice,j)=>'<button data-case-question="'+i+'" data-case-answer="'+j+'" aria-pressed="'+(r.answers[i]===j)+'" '+(!caseAllEvidence(c,r)||r.answers[i]===q.correct?'disabled':'')+'>'+esc(choice)+'</button>').join('')+'</div>'+(r.answers[i]===q.correct?'<p class="ok" role="status">✓ '+esc(q.feedback)+'</p>':r.answers[i]!==null?'<p class="bad" role="status">Cette interprétation n’est pas suffisamment étayée. Reviens aux preuves.</p>':'')+'</div>').join('');
 return labHeader({part:c.part,kind:'DIAGNOSTIC AUTONOME',title:c.title,description:c.brief,progress:{done:proven+correct,total,label:'Progression du diagnostic autonome',text:proven+'/'+c.goals.length+' preuves recueillies · '+correct+'/'+c.conclusions.length+' décisions validées · <span id="case-hint-count">'+r.hints.length+'</span> indices consultés'},nav:labNavigation(c.part,'labcase','<button data-case-reset="1">Recommencer ce diagnostic</button>')})+
 '<div class="split lab-workshop"><div class="card"><h2>Preuves à recueillir</h2><p class="muted small">Choisis librement les commandes et l’ordre des observations. Les relevés sont en lecture seule.</p>'+goals+'</div><div class="lab-workspace"><div class="terminal"><div class="termbar"><span class="dot"></span><span class="dot"></span><span class="dot"></span> Terminal d’enquête · lecture seule</div><pre class="termout" id="case-out">'+esc(r.log||'Relevés disponibles sous /data/diagnostic/. Tape help pour les commandes.\n')+'</pre><form class="termline" id="case-form"><label for="case-cmd">student@ece-os:'+esc(r.cwd)+'$</label><input id="case-cmd" placeholder="Commande puis Entrée" aria-label="Commande du diagnostic" maxlength="1000" autocomplete="off" spellcheck="false"><button type="submit">Exécuter</button></form></div><div class="card"><h3>Relevés fictifs disponibles</h3><pre class="code lab-files">'+esc(Object.keys(c.files).map(caseFilePath).join('\n'))+'</pre></div></div></div>'+script+
 '<section class="card concept-section"><h2>'+(solved?'✓ Diagnostic réussi':'Restitution et décision')+'</h2>'+(!caseAllEvidence(c,r)?'<p class="muted">Recueille toutes les preuves avant de valider tes décisions.</p>':'')+decisions+'<label for="case-note">Notes personnelles (facultatives, non évaluées)</label><textarea id="case-note" rows="5" maxlength="2000" placeholder="Observations, hypothèse, limites et prochaine vérification…">'+esc(r.note)+'</textarea><div class="actions"><button data-case-export="1">Exporter mes observations</button></div><p class="muted small">Les réussites sont indépendantes des XP. Aucun hôte réel n’est interrogé.</p></section>'+
 '<div class="card concept-section"><h3>Fiches conceptuelles associées</h3><div class="actions">'+c.refs.map(id=>'<button data-concept="'+id+'">'+esc(conceptById(id).title)+' →</button>').join('')+'</div></div>';
}
