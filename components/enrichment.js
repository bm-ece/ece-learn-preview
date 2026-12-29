// Concept library and formative practice (no network, no official assessment).
const CONCEPTS=window.ECE_CONCEPTS, PRACTICE=window.ECE_PRACTICE;
const conceptById=id=>CONCEPTS.find(c=>c.id===id);
// Les associations sont bidirectionnelles ; les liens historiques inter-domaines sont conservés.
function alignmentFor(id){return window.ECE_LINUX_DATA.alignment[id-1]}
function linkedLessons(c){return [...new Set([...c.links,...window.ECE_LINUX_DATA.alignment.filter(a=>a.concepts.includes(c.id)).map(a=>a.id)])].sort((a,b)=>a-b)}
function linkedConcepts(id){const a=alignmentFor(id);return CONCEPTS.filter(c=>c.links.includes(id)||a.concepts.includes(c.id))}
function conceptProgress(part){const concepts=CONCEPTS.filter(c=>c.part===part);return {total:concepts.length,done:concepts.filter(c=>state.conceptDone.has(c.id)).length}}
const typeLabels={QCU:'Choix unique',QCM:'Choix multiples',VF:'Vrai / Faux',RC:'Réponse courte'};
const practiceLabels={guided:'Apprentissage guidé',targeted:'Entraînement ciblé',exam:'Examen blanc',review:'Révision espacée'};
const practiceState={mode:'guided',part:1,concept:'',level:'all',difficulty:'all',type:'all',count:10,session:null};
function practiceScore(q,response){
 if(q.type==='RC')return q.correct.includes(String(response??'').trim())?1:0;
 const selected=new Set(Array.isArray(response)?response:[]);
 if(q.type!=='QCM')return selected.size===1&&selected.has(q.correct[0])?1:0;
 return Math.max(0,Math.min(1,[...selected].reduce((n,i)=>n+(q.correct.includes(i)?0.5:-0.5),0)));
}
function shuffle(items,random=Math.random){
 const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a;
}
const examTypes={QCU:11,QCM:5,VF:2,RC:2};
const cognitiveLevels=['Comprendre','Appliquer','Analyser'];
const examLevels=[6,8,6];
function practicePool(options=practiceState){
 if(options.mode==='exam')return PRACTICE.filter(q=>q.part===options.part);
 return PRACTICE.filter(q=>(options.part===0||q.part===options.part)&&(!options.concept||q.concept===options.concept)&&(options.mode==='guided'||((options.level==='all'||q.level===options.level)&&(options.difficulty==='all'||q.difficulty===options.difficulty)&&(options.type==='all'||q.type===options.type))));
}
// Tirage sans remise, contraintes croisées type / cognitif.
// Les V/F sont répartis 1 vrai et 1 faux. Les quotas ne sont pas un étalonnage psychométrique.
function drawExam(pool,random=Math.random){
 const groups=[
   {count:11,filter:q=>q.type==='QCU'},
   {count:5,filter:q=>q.type==='QCM'},
   {count:1,filter:q=>q.type==='VF'&&q.correct[0]===0},
   {count:1,filter:q=>q.type==='VF'&&q.correct[0]===1},
   {count:2,filter:q=>q.type==='RC'}
 ].map(g=>({...g,buckets:cognitiveLevels.map(level=>shuffle(pool.filter(q=>g.filter(q)&&q.level===level),random))}));
 const failed=new Set();
 function find(index,remaining){
   if(index===groups.length)return remaining.every(n=>n===0)?[]:null;
   const key=index+':'+remaining.join(',');if(failed.has(key))return null;
   const {count,buckets}=groups[index],allocations=[];
   for(let c=0;c<=Math.min(count,remaining[0],buckets[0].length);c++){
    for(let a=0;a<=Math.min(count-c,remaining[1],buckets[1].length);a++){
      const n=count-c-a;
      if(n<=remaining[2]&&n<=buckets[2].length)allocations.push([c,a,n]);
    }
   }
   for(const allocation of shuffle(allocations,random)){
     const next=find(index+1,remaining.map((n,i)=>n-allocation[i]));
     if(next)return [...buckets.flatMap((bucket,i)=>bucket.slice(0,allocation[i])),...next];
   }
   failed.add(key);return null;
 }
 const result=find(0,examLevels);
 return result?shuffle(result,random):[];
}
function chooseQuestions(options=practiceState,random=Math.random){
 const pool=practicePool(options);
 if(options.mode==='exam'){
   // Le dernier examen terminé du même domaine est écarté si un nouveau tirage complet est possible.
   const avoid=new Set(options.avoidIds||[]);
   const fresh=avoid.size?drawExam(pool.filter(q=>!avoid.has(q.id)),random):[];
   return fresh.length?fresh:drawExam(pool,random);
 }
 const count=Math.max(0,Math.min(pool.length,Math.floor(Number(options.count)||0)));
 if(options.mode==='guided'){
   // Repartir les questions entre les niveaux disponibles, sans doublon, puis progresser par niveau.
   const buckets=cognitiveLevels.map(level=>shuffle(pool.filter(q=>q.level===level),random));
   const chosen=buckets.map(()=>[]);
   let remaining=count;
   while(remaining>0){
     for(let i=0;i<buckets.length&&remaining>0;i++){
       if(buckets[i].length){chosen[i].push(buckets[i].pop());remaining--;}
     }
   }
   return chosen.flat();
 }
 return shuffle(pool,random).slice(0,count);
}
// Le même composant de liste et le même référentiel de domaines pour les deux parcours.
function domainChoices(allValue=-1, firstValue=0, includeAll=true){
 return [...(includeAll?[[allValue,'Tous les domaines']]:[]),...PARTS.map((p,i)=>[i+firstValue,'P'+(i+1)+' · '+p.title])];
}
function collectionView(kind){
 const concept=kind==='concepts';
 const name=concept?'fiches conceptuelles':'fiches pratiques';
 const description=concept?'Comprendre les principes fondamentaux et les mécanismes de fonctionnement de Linux.':'Mettre en pratique les concepts étudiés à travers des commandes, des outils et des exercices guidés.';
 const placeholder=concept?'Rechercher : noyau, pagination, inode…':'Rechercher : grep, chmod, ps…';
 const tabs=[['concepts','Fiches conceptuelles',CONCEPTS.length],['catalog','Fiches pratiques',COMMANDS.length]];
 return `<div class="hero collection-hero"><h1>Bibliothèque Linux</h1><p class="muted library-summary">${COMMANDS.length+CONCEPTS.length} fiches pédagogiques · ${PARTS.length} domaines</p>
 <div class="library-tabs" role="group" aria-label="Type de fiche">${tabs.map(([id,label,total])=>`<button data-nav="${id}" data-collection-tab="${id}" aria-pressed="${kind===id}" aria-controls="cards" class="${kind===id?'selected':''}"><span>${label}</span> <span class="library-tab-count">${total}</span></button>`).join('')}</div>
 <p class="muted library-description">${description}</p>
 <div class="grid collection-filters"><input type="search" id="search" placeholder="${placeholder}" value="${esc(state.search)}" aria-label="Rechercher dans les ${name}"><select id="domainselect" aria-label="Filtrer par domaine">${domainChoices().map(([value,label])=>`<option value="${value}" ${state.domain===value?'selected':''}>${esc(label)}</option>`).join('')}</select></div></div>
 <div class="collection-toolbar"><button data-nav="practice">S’entraîner →</button><p id="count" class="muted small" role="status" aria-live="polite"></p></div>
 <div class="grid collection-grid" id="cards" role="region" aria-label="${name}"></div>`;
}
function conceptCatalog(){return collectionView('concepts')}
function conceptCard(c){
 return `<article class="card"><span class="tag">P${c.part} · ${state.conceptDone.has(c.id)?'✓ ÉTUDIÉE':'À DÉCOUVRIR'}</span><h3>${esc(c.title)}</h3><p class="muted">${esc(c.explanation)}</p><div class="actions"><button class="primary" data-concept="${c.id}">Étudier la fiche →</button></div></article>`;
}
function collectionSearchText(value){return String(value??'').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLocaleLowerCase().trim()}
function filterCollection(kind,domain,search){
 const concept=kind==='concepts',query=collectionSearchText(search);
 const list=concept?CONCEPTS:COMMANDS.map((c,i)=>({...c,i}));
 return list.filter(c=>{
   const part=concept?c.part-1:c.part;
   const content=concept?[c.title,c.explanation,c.example,c.caution,c.source]:[c.name,c.desc,c.tip,c.example];
   const haystack=collectionSearchText(content.join(' '));
   const found=query.length>0&&query.length<=3&&/^[a-z0-9]+$/.test(query)
     ?haystack.split(/[^a-z0-9]+/).some(word=>word.startsWith(query))
     :haystack.includes(query);
   return (domain===-1||part===domain)&&found;
 });
}
function conceptView(){
 const c=conceptById(state.conceptId);if(!c)return conceptCatalog();
 const idx=CONCEPTS.indexOf(c);
 return `<div class="hero"><div class="eyebrow">P${c.part} · ${esc(PARTS[c.part-1].title)}</div><h1>${esc(c.title)}</h1><div class="actions"><button data-nav="concepts">← Bibliothèque · Fiches conceptuelles</button>${idx? `<button data-concept="${CONCEPTS[idx-1].id}">Précédent</button>`:''}${idx<CONCEPTS.length-1?`<button data-concept="${CONCEPTS[idx+1].id}">Suivant →</button>`:''}</div></div>
 <div class="split"><section><div class="card"><h2>Comprendre</h2><p class="hint"><strong>Objectif d’apprentissage :</strong> ${esc(c.objective)}</p><p>${esc(c.explanation)}</p><h3>Points clés</h3><ul>${c.keyPoints.map(point=>`<li>${esc(point)}</li>`).join('')}</ul></div><div class="card concept-section"><h2>Observer</h2><div class="concept-example">${esc(c.example)}</div><p><strong>Ce qu’il faut observer :</strong> ${esc(c.observation)}</p><p class="muted small">Exemple à interpréter ; certaines commandes nécessitent une vraie machine Linux.</p></div><div class="card concept-section"><h2>Point de vigilance</h2><div class="hint">${esc(c.caution)}</div></div></section>
 <section><div class="card"><h2>Mettre en pratique</h2>${[true,false].map(same=>{const ids=linkedLessons(c).filter(id=>(COMMANDS[id-1].part===c.part-1)===same);return ids.length?`<h3>${same?'Fiches pratiques du domaine':'Liens avec d’autres domaines'}</h3><div class="actions">${ids.map(id=>`<button data-learn="${id-1}">${same?'':'P'+(COMMANDS[id-1].part+1)+' · '}${esc(COMMANDS[id-1].name)}</button>`).join('')}</div>`:''}).join('')}${simulatorRefs(c.id).length?`<h3>Expérimenter</h3><div class="actions">${simulatorRefs(c.id).map(s=>`<button data-sim="${s.id}">${esc(s.title)} →</button>`).join('')}</div>`:''}<h3>Références au cours</h3><ul class="muted small course-references">${[...new Set([c.source,...c.additionalSources])].map(source=>`<li>P${c.part} · ${esc(source)}</li>`).join('')}</ul><div class="actions"><button data-concept-done="${c.id}" ${state.conceptDone.has(c.id)?'disabled':''}>${state.conceptDone.has(c.id)?'✓ Fiche étudiée':'Marquer comme étudiée'}</button><button class="primary" data-practice-concept="${c.id}">Vérifier ma compréhension →</button></div></div></section></div>`;
}
const pill=(v)=>`<span class="tag">${esc(v)}</span>`;
function practiceView(){
 const s=practiceState.session;
 if(!s)return practiceSetup();
 if(s.finished)return practiceResults(s);
 const q=s.questions[s.index],answered=Object.hasOwn(s.responses,q.id),response=answered?s.responses[q.id]:s.draft;
 const order=s.orders[q.id],mode=s.mode;
 const correction=answered&&(mode==='guided'||mode==='review');
 const c=conceptById(q.concept);
 const hint=mode==='guided'&&!answered&&c?`<details class="practice-review practice-hint"><summary>Indice · Rappel du cours</summary><p><strong>${esc(c.title)}</strong></p><ul>${c.keyPoints.map(point=>`<li>${esc(point)}</li>`).join('')}</ul></details>`:'';
 const acknowledgement=answered&&!correction?'Réponse enregistrée. La correction sera disponible à la fin de la session.':'';
 const control=q.type==='RC'?`<label for="practice-answer">Réponse courte</label><input id="practice-answer" maxlength="2000" autocomplete="off" spellcheck="false" value="${esc(response??'')}" ${answered?'disabled':''}>`:
 `<div class="practice-options" role="group" aria-label="Propositions">${order.map(i=>`<label class="practice-option"><input name="practice-choice" type="${q.type==='QCM'?'checkbox':'radio'}" value="${i}" ${Array.isArray(response)&&response.includes(i)?'checked':''} ${answered?'disabled':''}><span>${esc(q.options[i])}</span></label>`).join('')}</div>`;
 return `<div class="hero"><h1>${practiceLabels[mode]}</h1><p class="muted small"><span id="practice-save-status">${state.storageAvailable?'Session sauvegardée dans ce navigateur.':'Stockage indisponible : la reprise après fermeture n’est pas garantie.'}</span> ${s.deadline?'Le chronomètre continue même si tu quittes la page.':'Tu peux quitter cette page et reprendre ensuite.'}</p><p class="muted">Question ${s.index+1} / ${s.questions.length}</p><div class="progress" role="progressbar" aria-label="Questions répondues" aria-valuemin="0" aria-valuemax="${s.questions.length}" aria-valuenow="${Object.keys(s.responses).length}"><div style="width:${Object.keys(s.responses).length/s.questions.length*100}%"></div></div>${s.deadline?`<p id="practice-clock" aria-live="off">Temps restant : ${clockText(s.deadline)}</p>`:''}</div>
 <div class="card practice-card"><div class="actions">${pill('P'+q.part)}${pill(typeLabels[q.type])}${pill(q.level)}${pill(q.difficulty)}</div><h2>${esc(q.prompt)}</h2><p class="muted small">${q.type==='QCM'?'Sélectionne les propositions correctes.':q.type==='RC'?'Saisis une réponse courte en respectant la casse.':'Sélectionne une proposition.'}</p>${hint}${control}<p id="practice-message" role="status">${acknowledgement}</p>
 ${correction?practiceCorrection(q,response,order):''}
 <div class="actions">${!answered?'<button class="primary" data-practice-submit="1">Valider la réponse</button>':`<button class="primary" data-practice-next="1">${s.index===s.questions.length-1?'Voir le bilan':'Question suivante →'}</button>`}<button data-practice-stop="1">Terminer la session</button><button data-nav="progress">Reprendre plus tard</button><button data-practice-discard="1">Abandonner sans bilan</button></div></div>`;
}
function practiceSetup(){
 const p=practiceState,exam=p.mode==='exam',targeted=p.mode==='targeted';
 const select=(id,label,values,selected)=>`<label for="${id}">${label}</label><select id="${id}">${values.map(([value,name])=>`<option value="${esc(value)}" ${String(value)===String(selected)?'selected':''}>${esc(name)}</option>`).join('')}</select>`;
 const available=practicePool(p).length;
 const sessionCount=exam?drawExam(practicePool(p),()=>0.5).length:Math.min(available,p.count);
 const topicChoices=[['','Toutes les fiches conceptuelles'],...CONCEPTS.filter(c=>p.part===0||c.part===p.part).map(c=>[c.id,(p.part===0?'P'+c.part+' · ':'')+c.title])];
 return `<div class="hero"><h1>Entraînement Linux</h1><p class="muted">Vérifie ta compréhension des concepts Linux, applique tes connaissances à des situations concrètes et identifie les notions à retravailler.</p><p class="muted">${PRACTICE.length} questions originales · ${PARTS.length} domaines d’apprentissage · 3 modes d’entraînement</p><p class="muted small">Les résultats sont formatifs et ne constituent pas une note officielle.</p></div>${reviewInvitation()}<div class="grid practice-modes">${[['guided',practiceLabels.guided,'Progresse du plus simple au plus complexe, avec des rappels du cours et une correction immédiate.'],['targeted',practiceLabels.targeted,'Choisis les compétences à travailler et réponds sans aide. Correction en fin de session.'],['exam',practiceLabels.exam,'20 questions équilibrées par domaine, chronomètre facultatif et correction à la fin.']].map(([id,title,desc])=>`<button class="practice-mode ${id===p.mode?'selected':''}" data-practice-mode="${id}" aria-pressed="${id===p.mode}"><strong>${title}</strong><span>${desc}</span></button>`).join('')}</div>
 <div class="card practice-section"><h2>Configurer la session</h2>
 <div class="practice-fields">${select('practice-part','Domaine',domainChoices(0,1,!exam),p.part)}
 ${exam?select('practice-duration','Chronomètre',[[0,'Sans limite'],[15,'15 minutes'],[20,'20 minutes'],[30,'30 minutes']],p.duration||0):select('practice-concept','Fiche conceptuelle',topicChoices,p.concept)+(targeted?select('practice-level','Niveau cognitif',[['all','Tous'],...cognitiveLevels.map(x=>[x,x])],p.level)+select('practice-difficulty','Difficulté',[['all','Toutes'],['Standard','Standard'],['Approfondi','Approfondi']],p.difficulty)+select('practice-type','Type',[['all','Tous'],...Object.entries(typeLabels)],p.type):'')+select('practice-count','Nombre de questions',[[5,'5'],[10,'10'],[20,'20'],[40,'40'],[70,'70']],p.count)}</div>
 <p class="muted">${available} question${available===1?' disponible':'s disponibles'} · ${sessionCount} question${sessionCount===1?'':'s'} dans la session.${exam?' Tirage équilibré : 11 QCU, 5 QCM, 2 V/F, 2 RC ; 6 Comprendre, 8 Appliquer, 6 Analyser.':''}</p>
 <button class="primary" data-practice-start="1" ${sessionCount?'':'disabled'}>Commencer →</button>
 <p class="small muted">Barème : 1 point par question ; QCM +0,5 par choix correct, −0,5 par choix incorrect, minimum zéro. Réponses courtes sensibles à la casse. Les scores sont formatifs et enregistrés sur cet appareil.</p></div>`;
}
function practiceCorrection(q,response,order=q.options.map((_,i)=>i)){
 const score=practiceScore(q,response),answer=q.type==='RC'?q.correct.join(' / '):q.correct.map(i=>q.options[i]).join(' · ');
 const c=conceptById(q.concept);
 const selected=new Set(Array.isArray(response)?response:[]);
 const options=q.type==='RC'?'':`<ul class="practice-feedback-options">${order.map(i=>{
   const correct=q.correct.includes(i),chosen=selected.has(i);
   const label=correct?(chosen?'Choix correct':'Réponse attendue non sélectionnée'):(chosen?'Choix incorrect':'Non sélectionnée');
   return `<li><strong>${label} :</strong> ${esc(q.options[i])}</li>`;
 }).join('')}</ul>`;
 return `<div class="${score===1?'ok':score>0?'warn':'bad'} practice-section"><strong>${score===1?'Réponse correcte':score>0?'Réponse partiellement correcte':'À revoir'} · ${score.toLocaleString('fr-FR')}/1</strong><p>Réponse attendue : ${esc(answer)}</p>${options}<p><strong>Explication :</strong> ${esc(q.feedback)}</p><p class="small">P${q.part} · ${esc(q.source||c.source)} — <button data-concept="${c.id}">Revoir la fiche conceptuelle</button></p></div>`;
}
function practiceResults(s){
 const points=s.questions.reduce((n,q)=>n+practiceScore(q,s.responses[q.id]),0),total=s.questions.length;
 const fmt=n=>n.toLocaleString('fr-FR',{maximumFractionDigits:2});
 const correctCount=s.questions.filter(q=>practiceScore(q,s.responses[q.id])===1).length;
 const stats=cognitiveLevels.map(level=>{
   const questions=s.questions.filter(q=>q.level===level),max=questions.length;
   const score=questions.reduce((n,q)=>n+practiceScore(q,s.responses[q.id]),0);
   return {level,max,score};
 }).filter(x=>x.max);
 return `<div class="hero"><h1>Bilan d’entraînement</h1><p class="muted">${Object.keys(s.responses).length} / ${total} réponses enregistrées · ${practiceLabels[s.mode]}</p><div class="grid"><div class="card"><div class="big">${fmt(points)}/${total}</div><p>Points obtenus</p></div><div class="card"><div class="big">${fmt(points/total*20)}/20</div><p>Score ramené sur 20</p></div><div class="card"><div class="big">${correctCount}/${total}</div><p>Questions entièrement réussies</p></div></div><div class="actions"><button class="primary" data-practice-new="1">Nouvelle session</button><button data-nav="progress">Voir ma progression →</button>${s.mode==='exam'?'<button data-practice-repeat="1">Nouveau tirage du même domaine →</button>':''}</div></div>
 <div class="card practice-section"><h2>Bilan par niveau cognitif</h2>${stats.map(x=>`<p><strong>${x.level}</strong> · ${fmt(x.score)}/${x.max}</p><div class="progress" role="progressbar" aria-label="${x.level}" aria-valuemin="0" aria-valuemax="${x.max}" aria-valuenow="${x.score}"><div style="width:${100*x.score/x.max}%"></div></div>`).join('')}</div>
 <div class="card practice-section"><h2>Correction détaillée</h2>${s.questions.map((q,i)=>{const a=s.responses[q.id];return `<details class="practice-review" ${practiceScore(q,a)!==1?'open':''}><summary>Question ${i+1} · ${fmt(practiceScore(q,a))}/1 · ${esc(q.prompt)}</summary><p>Ta réponse : ${esc(a===undefined?'Non répondue':q.type==='RC'?a:a.map(j=>q.options[j]).join(' · '))}</p>${practiceCorrection(q,a,s.orders[q.id])}</details>`}).join('')}</div>`;
}
function clockText(deadline){const seconds=Math.max(0,Math.ceil((deadline-Date.now())/1000));return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')}
let practiceTimer=null;
function reviewInvitation(){
 const due=window.ECE_REVISION.dueQuestions(state.revisionRecords,PRACTICE,state.revisionPrefs.part).length;
 return `<section class="card revision-invitation"><div><h2>Révision espacée</h2><p class="muted small">${due?`${due} question${due>1?'s':''} à réviser selon ton historique.`:'Aucune question à échéance pour ce périmètre. Termine des entraînements pour constituer ton programme.'}</p></div><div class="actions"><button data-review-start="1" ${due?'':'disabled'}>Réviser →</button><button data-progress-tab="revisions">Mon planning</button></div></section>`;
}
function finishPractice(){
 const s=practiceState.session;if(!s||s.finished)return;
 s.finished=true;clearInterval(practiceTimer);practiceTimer=null;
 const points=s.questions.reduce((n,q)=>n+practiceScore(q,s.responses[q.id]),0);
 const entry={date:new Date().toISOString(),mode:s.mode,part:s.part,points,total:s.questions.length,questionIds:s.questions.map(q=>q.id),evidence:s.questions.filter(q=>Object.hasOwn(s.responses,q.id)).map(q=>({id:q.id,score:practiceScore(q,s.responses[q.id])}))};
 state.practiceHistory.push(entry);
 state.practiceHistory=state.practiceHistory.slice(-100);
 window.ECE_REVISION.ingest(state.revisionRecords,entry,PRACTICE,new Date(entry.date));
 if(['practice','home','progress'].includes(state.view))render();else save();
}
function armPracticeTimer(){
 clearInterval(practiceTimer);practiceTimer=null;
 const s=practiceState.session;if(!s||s.finished||!s.deadline)return;
 if(Date.now()>=s.deadline){finishPractice();return}
 practiceTimer=setInterval(()=>{const active=practiceState.session;if(!active||active.finished)return;if(Date.now()>=active.deadline)finishPractice();else if($('practice-clock'))$('practice-clock').textContent='Temps restant : '+clockText(active.deadline)},250);
}
function resumePractice(raw){
 const s=window.ECE_REVISION.restoreSession(raw,PRACTICE);if(!s)return;
 practiceState.session=s;practiceState.mode=s.mode==='review'?'guided':s.mode;practiceState.part=s.mode==='exam'?s.part:(s.part||0);practiceState.duration=s.duration;
 armPracticeTimer();
}
function newPracticeSession(qs,mode,part,deadline=null,duration=0){
 practiceState.session={mode,part,index:0,questions:qs,responses:{},orders:Object.fromEntries(qs.map(q=>[q.id,q.type==='VF'?[0,1]:shuffle(q.options.map((_,i)=>i))])),finished:false,deadline,duration,draft:null};
 armPracticeTimer();
}
function startPractice(){
 const p=practiceState;
 if(p.session&&!p.session.finished)return;
 const previous=state.practiceHistory.slice().reverse().find(x=>x.mode==='exam'&&x.part===p.part&&Array.isArray(x.questionIds));
 const qs=chooseQuestions({...p,avoidIds:p.mode==='exam'?previous?.questionIds:[]});if(!qs.length)return;
 newPracticeSession(qs,p.mode,p.part,p.mode==='exam'&&p.duration?Date.now()+p.duration*60000:null,p.mode==='exam'?(p.duration||0):0);render();
}
function startReview(){
 if(practiceState.session&&!practiceState.session.finished){goto('practice');return}
 const prefs=state.revisionPrefs;const qs=window.ECE_REVISION.dueQuestions(state.revisionRecords,PRACTICE,prefs.part).slice(0,prefs.capacity);
 if(!qs.length){render();return}
 newPracticeSession(qs,'review',prefs.part);goto('practice');
}
function capturePracticeDraft(e){
 const s=practiceState.session;if(state.view!=='practice'||!s||s.finished)return;
 const q=s.questions[s.index];if(Object.hasOwn(s.responses,q.id))return;
 if(e.target.id==='practice-answer')s.draft=e.target.value.slice(0,2000);
 else if(e.target.name==='practice-choice')s.draft=[...document.querySelectorAll('input[name="practice-choice"]:checked')].map(input=>Number(input.value));
 else return;
 save();
}
function handleEnrichmentClick(d){
 if(d.reviewStart){startReview();return true}
 if(d.practiceResume){goto('practice');return true}
 if(d.practiceDiscard){if(confirm('Abandonner cette session sans enregistrer de bilan ni modifier les révisions ?')){clearInterval(practiceTimer);practiceTimer=null;practiceState.session=null;render()}return true}
 if(d.competenceDomain!==undefined){state.competenceDomain=Number(d.competenceDomain);render();return true}
 if(d.progressReview||d.progressPractice){
  // Ne jamais écraser une session en cours via une recommandation.
  if(practiceState.session&&!practiceState.session.finished){goto('practice');return true}
  const c=d.progressReview?conceptById(d.progressReview):null;
  const part=c?.part||Number(d.progressPractice);
  if(!Number.isInteger(part)||part<1||part>PARTS.length)return true;
  Object.assign(practiceState,{mode:'guided',part,concept:c?.id||'',level:'all',difficulty:'all',type:'all',count:10,session:null});
  clearInterval(practiceTimer);practiceTimer=null;goto('practice');return true;
 }
 if(d.concept){state.conceptId=d.concept;goto('concept');return true}
 if(d.conceptDone){state.conceptDone.add(d.conceptDone);render();return true}
 if(d.practiceConcept){if(practiceState.session&&!practiceState.session.finished){goto('practice');return true}const c=conceptById(d.practiceConcept);if(!c)return true;Object.assign(practiceState,{mode:'guided',part:c.part,concept:c.id,level:'all',difficulty:'all',type:'all',count:10,session:null});clearInterval(practiceTimer);goto('practice');return true}
 if(d.practiceMode){const p=practiceState;p.mode=d.practiceMode;p.concept='';if(p.mode==='exam'&&!p.part)p.part=1;render();return true}
 if(d.clearTopic){practiceState.concept='';render();return true}
 if(d.practiceStart||d.practiceRepeat){startPractice();return true}
 if(d.practiceSubmit){
  const s=practiceState.session;if(!s||s.finished)return true;if(s.deadline&&Date.now()>=s.deadline){finishPractice();return true}const q=s.questions[s.index];if(Object.hasOwn(s.responses,q.id))return true;
  const response=q.type==='RC'?$('practice-answer').value.trim():[...document.querySelectorAll('input[name="practice-choice"]:checked')].map(input=>Number(input.value));
  if(!response.length){$('practice-message').textContent='Saisis ou sélectionne une réponse avant de valider.';return true}
  s.responses[q.id]=response;s.draft=null;render();return true;
 }
 if(d.practiceNext){const s=practiceState.session;if(!s||s.finished||!Object.hasOwn(s.responses,s.questions[s.index].id))return true;if((s.deadline&&Date.now()>=s.deadline)||s.index+1===s.questions.length)finishPractice();else{s.index++;s.draft=null;render()}return true}
 if(d.practiceStop){if(confirm('Terminer la session ? Les questions sans réponse compteront zéro.'))finishPractice();return true}
 if(d.practiceNew){if(practiceState.session&&!practiceState.session.finished)return true;clearInterval(practiceTimer);practiceState.session=null;render();return true}
 return false;
}
function handleEnrichmentChange(e){
 const id=e.target.id,v=e.target.value;
 if(id==='revision-domain'||id==='revision-capacity'){state.revisionPrefs=window.ECE_REVISION.options({...state.revisionPrefs,[id==='revision-domain'?'part':'capacity']:Number(v)});render();$(id)?.focus({preventScroll:true});return}
 if(id==='progress-domain'){const part=Number(v);if(Number.isInteger(part)&&part>=0&&part<=PARTS.length)state.progressDomain=part;render();$(id)?.focus({preventScroll:true});return}
 if(id==='competence-domain'){state.competenceDomain=Number(v);render();$(id)?.focus({preventScroll:true});return}
 const match=/^practice-(part|concept|level|difficulty|type|count|duration)$/.exec(id);
 if(match){const k=match[1];practiceState[k]=['part','count','duration'].includes(k)?Number(v):v;if(k==='part')practiceState.concept='';render()}
}
