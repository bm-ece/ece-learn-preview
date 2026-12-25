// Phase 4 : les espaces de mission sont distincts du terminal libre et des autres laboratoires.
const guidedRuns={};
const guidedRun=i=>{const run=guidedRuns[i]??=newLabRun();labSteps[i]=run.step;return run;};
function newLabRun(fixture={}){
 return {fs:JSON.parse(JSON.stringify({...initialFS,...fixture})),cwd:'/home/student',history:[],log:'',step:0,choice:null};
}
function restoreLabRuns(data,target,maxStep){
 for(const [key,run] of Object.entries(data&&typeof data==='object'?data:{})){
  const i=Number(key);
  if(!Number.isInteger(i)||i<0||i>=LABS.length||!run||!Number.isInteger(run.step)||run.step<0||run.step>maxStep(i))continue;
  const files=run.fs;
  if(!files||typeof files!=='object'||Array.isArray(files)||Object.keys(files).length>1000)continue;
  const fs={};
  for(const [path,node] of Object.entries(files)){
   if(!path.startsWith('/')||path.length>500||!node||typeof node!=='object')continue;
   if(node.dir===true)fs[path]={dir:true};
   else if(typeof node.text==='string'&&node.text.length<=200000)fs[path]={text:node.text};
  }
  if(!fs['/']?.dir||!fs['/home/student']?.dir)continue;
  target[i]={fs,cwd:typeof run.cwd==='string'&&fs[run.cwd]?.dir?run.cwd:'/home/student',history:Array.isArray(run.history)?run.history.filter(x=>typeof x==='string').slice(-30).map(s=>s.slice(0,1000)):[],log:typeof run.log==='string'?run.log.slice(-10000):'',step:run.step,choice:[0,1,2].includes(run.choice)?run.choice:null};
 }
}
function restoreGuidedRuns(data){
 restoreLabRuns(data,guidedRuns,i=>LABS[i].steps.length);
 for(const [i,r] of Object.entries(guidedRuns))labSteps[i]=r.step;
}
function appendLabLog(run,text){run.log=(run.log+text).slice(-10000)}
// Comparaison de tokens, pas de simple recherche d'une chaîne de sortie.
// Tolère guillemets, blancs autour des tubes/redirections et chemins équivalents.
function labTokens(command){
 const tokens=[];let word='',quote='',started=false;
 const flush=()=>{if(started){tokens.push(word);word='';started=false;}};
 for(let i=0;i<command.length;i++){
  const c=command[i];
  if(quote){if(c===quote)quote='';else word+=c;continue;}
  if(c==='"'||c==="'"){quote=c;started=true;continue;}
  if(/\s/.test(c)){flush();continue;}
  if('|>;'.includes(c)){flush();if(c==='>'&&command[i+1]==='>'){tokens.push('>>');i++;}else tokens.push(c);continue;}
  word+=c;started=true;
 }
 flush();return quote?[]:tokens;
}
function labCommandMatches(command,reference){
 const a=labTokens(command),b=labTokens(reference);
 return a.length===b.length&&a.every((t,i)=>t===b[i]||(b[i].startsWith('/')&&!t.startsWith('-')&&normPath(t)===b[i]));
}
function executeInLab(run,command,reference){
 const cmd=String(command).trim(),previous={fs:state.fs,cwd:state.cwd,history:state.history};
 if(!cmd)return {out:'',error:'',status:1,relevant:false};
 if(cmd.length>1000){appendLabLog(run,'Commande trop longue pour ce simulateur.\n');return {out:'',error:'Commande trop longue',status:1,relevant:false};}
 let result;
 try{
  state.fs=run.fs;state.cwd=run.cwd;state.history=run.history;
  const before=state.cwd,relevant=labCommandMatches(cmd,reference);
  // Ne pas exécuter les substitutions ; execute utilise exclusivement des fichiers virtuels.
  result={...execute(cmd),relevant};
  run.fs=state.fs;run.cwd=state.cwd;run.history.push(cmd);run.history=run.history.slice(-30);
  if(result.out==='__CLEAR__')run.log='';
  else appendLabLog(run,'student@ece-os:'+before+'$ '+cmd+'\n'+result.out+result.error+((result.out||result.error)&&!(result.out+result.error).endsWith('\n')?'\n':''));
 }catch(e){result={out:'',error:'Commande non prise en charge dans ce scénario.\n',status:1,relevant:false};appendLabLog(run,result.error)}
 finally{state.fs=previous.fs;state.cwd=previous.cwd;state.history=previous.history;}
 return result;
}
function resetGuidedLab(i){
 guidedRuns[i]=newLabRun();labSteps[i]=0;save();render();
}
function labView(){
 let l=LABS[state.lab],run=guidedRun(state.lab),step=run.step;
 const objectives=['Repérer son répertoire courant, les comptes, les fichiers de configuration et l’espace disque.','Filtrer et compter des erreurs, puis trier et regrouper des données textuelles.','Préparer des commandes de collecte de supervision avant leur automatisation.','Observer les processus, la charge et les jobs, puis comprendre un signal de terminaison.','Observer les métadonnées et les montages, puis comprendre les changements de droits simulés.','Interpréter les mesures de mémoire et de charge du système.','Observer la configuration réseau, les ports, les services et les conteneurs.'];
 return labHeader({part:state.lab+1,kind:'LABORATOIRE GUIDÉ',title:l.title,description:l.story,detail:`<p><strong>Objectif :</strong> ${esc(objectives[state.lab])}</p>`,progress:{done:step,total:l.steps.length,label:'Progression du laboratoire',text:`${step}/${l.steps.length} étapes validées`},nav:labNavigation(state.lab+1,'lab','<button data-labreset="1">Recommencer ce laboratoire</button>')})+
 `<div class="split"><div class="card">${step>=l.steps.length?`<h2>Mission accomplie ✓</h2><div class="ok">Toutes les observations ont été validées. Le laboratoire compte pour 150 XP dans le bilan (une seule fois).</div><button data-labproject="${state.lab}">Poursuivre avec l’atelier →</button>`:
 `<h2>Étape ${step+1} sur ${l.steps.length}</h2><h3>${esc(l.steps[step][0])}</h3><p>Utilise le terminal de mission pour produire le résultat demandé. Tu peux consulter l’indice si nécessaire.</p>${labHint('<p>Exemple possible : <code>'+esc(l.steps[step][1])+'</code></p>')}`}<h3>Plan de mission</h3>${l.steps.map((x,i)=>`<div class="labstep"><b>${i<step?'✓':i+1}</b><div>${esc(x[0])}${i===step?' · en cours':''}</div></div>`).join('')}</div><div><div class="terminal"><div class="termbar"><span class="dot"></span><span class="dot"></span><span class="dot"></span> Terminal de mission · espace indépendant</div>`+
 `<div class="termout" id="labout">${esc(run.log||'Exécute une commande pour commencer.\n')}</div><form class="termline" id="labform"><label for="labcmd">student@ece-os:${esc(run.cwd)}$</label><input id="labcmd" aria-label="Commande du laboratoire" spellcheck="false" autocomplete="off" placeholder="Commande à exécuter"><button type="submit">Exécuter</button></form></div><div id="labfeedback"></div><p class="muted small">Les commandes prises en charge et leurs sorties simulées sont vérifiées. L’espace de travail est sauvegardé indépendamment du terminal libre ; aucun processus ni droit réel n’est modifié.</p></div></div>`;
}
function submitLab(cmd){
 const i=state.lab,run=guidedRun(i),l=LABS[i],step=run.step;
 if(!String(cmd).trim())return;
 const result=executeInLab(run,cmd,l.steps[step]?.[1]||'');
 state.labStarted.add(i);
 if(step<l.steps.length){
   const good=result.relevant&&result.status===0&&!result.error&&l.steps[step][2].test(result.out);
   if(good){
    run.step++;labSteps[i]=run.step;appendLabLog(run,'✓ Observation attendue identifiée.\n');
    if(run.step===l.steps.length){state.labDone.add(i);appendLabLog(run,'★ Laboratoire terminé.\n');}
   }else appendLabLog(run,'↳ La commande ou la sortie ne répond pas encore à l’objectif. Analyse le résultat et réessaie.\n');
 }
 save();render();
}
