// Concept library and formative practice (no network, no official assessment).
const CONCEPTS=window.ECE_CONCEPTS, PRACTICE=window.ECE_PRACTICE;
const conceptById=id=>CONCEPTS.find(c=>c.id===id);
// Les associations sont bidirectionnelles ; les liens historiques inter-domaines sont conservés.
function alignmentFor(id){return window.ECE_LINUX_DATA.alignment[id-1]}
function linkedLessons(c){return [...new Set([...c.links,...window.ECE_LINUX_DATA.alignment.filter(a=>a.concepts.includes(c.id)).map(a=>a.id)])].sort((a,b)=>a-b)}
function linkedConcepts(id){const a=alignmentFor(id);return CONCEPTS.filter(c=>c.links.includes(id)||a.concepts.includes(c.id))}
function conceptProgress(part){const concepts=CONCEPTS.filter(c=>c.part===part);return {total:concepts.length,done:concepts.filter(c=>state.conceptDone.has(c.id)).length}}
const typeLabels={QCU:'Choix unique',QCM:'Choix multiples',VF:'Vrai / Faux',RC:'Réponse courte'};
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
function chooseQuestions(options=practiceState,random=Math.random){
 let pool=PRACTICE.filter(q=>(options.part===0||q.part===options.part)&&(!options.concept||q.concept===options.concept));
 if(options.mode==='exam'){
   // Le lot 1 contient exactement les quotas d'un examen blanc par chapitre.
   pool=pool.filter(q=>q.part===options.part);
   return shuffle(pool,random);
 }
 pool=pool.filter(q=>(options.level==='all'||q.level===options.level)&&(options.difficulty==='all'||q.difficulty===options.difficulty)&&(options.type==='all'||q.type===options.type));
 return shuffle(pool,random).slice(0,options.count);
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
 <section><div class="card"><h2>Mettre en pratique</h2>${[true,false].map(same=>{const ids=linkedLessons(c).filter(id=>(COMMANDS[id-1].part===c.part-1)===same);return ids.length?`<h3>${same?'Fiches pratiques du domaine':'Liens avec d’autres domaines'}</h3><div class="actions">${ids.map(id=>`<button data-learn="${id-1}">${same?'':'P'+(COMMANDS[id-1].part+1)+' · '}${esc(COMMANDS[id-1].name)}</button>`).join('')}</div>`:''}).join('')}<h3>Références au cours</h3><ul class="muted small course-references">${[...new Set([c.source,...c.additionalSources])].map(source=>`<li>P${c.part} · ${esc(source)}</li>`).join('')}</ul><div class="actions"><button data-concept-done="${c.id}" ${state.conceptDone.has(c.id)?'disabled':''}>${state.conceptDone.has(c.id)?'✓ Fiche étudiée':'Marquer comme étudiée'}</button><button class="primary" data-practice-concept="${c.id}">Vérifier ma compréhension →</button></div></div></section></div>`;
}
const pill=(v)=>`<span class="tag">${esc(v)}</span>`;
function practiceView(){
 const s=practiceState.session;
 if(!s)return practiceSetup();
 if(s.finished)return practiceResults(s);
 const q=s.questions[s.index],answered=Object.hasOwn(s.responses,q.id),response=s.responses[q.id];
 const order=s.orders[q.id],mode=s.mode;
 const correction=answered&&mode!=='exam';
 const control=q.type==='RC'?`<label for="practice-answer">Réponse courte</label><input id="practice-answer" autocomplete="off" spellcheck="false" value="${esc(response??'')}" ${answered?'disabled':''}>`:
 `<div class="practice-options" role="group" aria-label="Propositions">${order.map(i=>`<label class="practice-option"><input name="practice-choice" type="${q.type==='QCM'?'checkbox':'radio'}" value="${i}" ${Array.isArray(response)&&response.includes(i)?'checked':''} ${answered?'disabled':''}><span>${esc(q.options[i])}</span></label>`).join('')}</div>`;
 return `<div class="hero"><h1>${mode==='exam'?'Examen blanc':mode==='guided'?'Apprentissage guidé':'Entraînement ciblé'}</h1><p class="muted">Question ${s.index+1} / ${s.questions.length}</p><div class="progress" role="progressbar" aria-label="Questions répondues" aria-valuemin="0" aria-valuemax="${s.questions.length}" aria-valuenow="${Object.keys(s.responses).length}"><div style="width:${Object.keys(s.responses).length/s.questions.length*100}%"></div></div>${s.deadline?`<p id="practice-clock" aria-live="off">Temps restant : ${clockText(s.deadline)}</p>`:''}</div>
 <div class="card practice-card"><div class="actions">${pill('P'+q.part)}${pill(typeLabels[q.type])}${pill(q.level)}${pill(q.difficulty)}</div><h2>${esc(q.prompt)}</h2><p class="muted small">${q.type==='QCM'?'Sélectionne les propositions correctes.':q.type==='RC'?'Saisis une réponse courte en respectant la casse.':'Sélectionne une proposition.'}</p>${control}<p id="practice-message" role="status"></p>
 ${correction?practiceCorrection(q,response):''}
 <div class="actions">${!answered?'<button class="primary" data-practice-submit="1">Valider la réponse</button>':`<button class="primary" data-practice-next="1">${s.index===s.questions.length-1?'Voir le bilan':'Question suivante →'}</button>`}<button data-practice-stop="1">Terminer la session</button></div></div>`;
}
function practiceSetup(){
 const p=practiceState,exam=p.mode==='exam';
 const topic=conceptById(p.concept);
 const select=(id,label,values,selected)=>`<label for="${id}">${label}</label><select id="${id}">${values.map(([value,name])=>`<option value="${esc(value)}" ${String(value)===String(selected)?'selected':''}>${esc(name)}</option>`).join('')}</select>`;
 const available=chooseQuestions({...p,count:999},()=>0.5).length;
 return `<div class="hero"><h1>Entraînement Linux</h1><p class="muted">${PRACTICE.length} questions originales de formation. Les évaluations Moodle restent séparées.</p></div><div class="grid practice-modes">${[['guided','Apprentissage guidé','Correction après chaque réponse.'],['targeted','Entraînement ciblé','Choisis les compétences à travailler.'],['exam','Examen blanc','20 questions par domaine, bilan à la fin.']].map(([id,title,desc])=>`<button class="practice-mode ${id===p.mode?'selected':''}" data-practice-mode="${id}" aria-pressed="${id===p.mode}"><strong>${title}</strong><span>${desc}</span></button>`).join('')}</div>
 <div class="card practice-section"><h2>Configurer la session</h2>${topic?`<p>Concept : <strong>${esc(topic.title)}</strong> <button data-clear-topic="1">Retirer le filtre</button></p>`:''}
 <div class="practice-fields">${select('practice-part','Domaine',domainChoices(0,1,!exam),p.part)}
 ${exam?select('practice-duration','Chronomètre',[[0,'Sans limite'],[15,'15 minutes'],[20,'20 minutes'],[30,'30 minutes']],p.duration||0):select('practice-level','Niveau cognitif',[['all','Tous'],...['Comprendre','Appliquer','Analyser'].map(x=>[x,x])],p.level)+select('practice-difficulty','Difficulté',[['all','Toutes'],['Standard','Standard'],['Approfondi','Approfondi']],p.difficulty)+select('practice-type','Type',[['all','Tous'],...Object.entries(typeLabels)],p.type)+select('practice-count','Nombre de questions',[[5,'5'],[10,'10'],[20,'20'],[70,'Toutes (jusqu’à 70)']],p.count)}</div>
 <p class="muted">${available} questions disponibles${exam?' · 11 QCU, 5 QCM, 2 V/F, 2 RC · note sur 20':''}. ${exam?'Le lot initial n’offre pas encore de tirages alternatifs par domaine.':''}</p>
 <button class="primary" data-practice-start="1" ${available?'':'disabled'}>Commencer →</button>
 <p class="small muted">Barème : 1 point par question ; QCM +0,5 par choix correct, −0,5 par choix incorrect, minimum zéro. Réponses courtes sensibles à la casse. Les scores sont formatifs et enregistrés sur cet appareil.</p></div>`;
}
function practiceCorrection(q,response){
 const score=practiceScore(q,response),answer=q.type==='RC'?q.correct.join(' / '):q.correct.map(i=>q.options[i]).join(' · ');
 const c=conceptById(q.concept);
 return `<div class="${score===1?'ok':score>0?'warn':'bad'} practice-section"><strong>${score===1?'Réponse correcte':score>0?'Réponse partiellement correcte':'À revoir'} · ${score}/1</strong><p>Réponse attendue : ${esc(answer)}</p><p>${esc(q.feedback)}</p><p class="small">P${q.part} · ${esc(c.source)} — <button data-concept="${c.id}">Revoir le concept</button></p></div>`;
}
function practiceResults(s){
 const points=s.questions.reduce((n,q)=>n+practiceScore(q,s.responses[q.id]),0),total=s.questions.length;
 const fmt=n=>n.toLocaleString('fr-FR',{maximumFractionDigits:2});
 return `<div class="hero"><h1>Bilan d’entraînement</h1><p class="muted">${Object.keys(s.responses).length} / ${total} réponses enregistrées · ${s.mode==='exam'?'Examen blanc':'Session formative'}</p><div class="grid"><div class="card"><div class="big">${fmt(points)}/${total}</div><p>Points obtenus</p></div><div class="card"><div class="big">${fmt(points/total*20)}/20</div><p>Score ramené sur 20</p></div></div><div class="actions"><button class="primary" data-practice-new="1">Nouvelle session</button></div></div>
 <div class="card"><h2>Correction détaillée</h2>${s.questions.map((q,i)=>{const a=s.responses[q.id];return `<details class="practice-review" ${practiceScore(q,a)!==1?'open':''}><summary>Question ${i+1} · ${practiceScore(q,a)}/1 · ${esc(q.prompt)}</summary><p>Ta réponse : ${esc(a===undefined?'Non répondue':q.type==='RC'?a:a.map(j=>q.options[j]).join(' · '))}</p>${practiceCorrection(q,a)}</details>`}).join('')}</div>`;
}
function clockText(deadline){const seconds=Math.max(0,Math.ceil((deadline-Date.now())/1000));return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')}
let practiceTimer=null;
function finishPractice(){
 const s=practiceState.session;if(!s||s.finished)return;
 s.finished=true;clearInterval(practiceTimer);practiceTimer=null;
 const points=s.questions.reduce((n,q)=>n+practiceScore(q,s.responses[q.id]),0);
 state.practiceHistory.push({date:new Date().toISOString(),mode:s.mode,part:s.part,points,total:s.questions.length});
 state.practiceHistory=state.practiceHistory.slice(-100);
 render();
}
function startPractice(){
 const p=practiceState,qs=chooseQuestions(p);if(!qs.length)return;
 p.session={mode:p.mode,part:p.part,index:0,questions:qs,responses:{},orders:Object.fromEntries(qs.map(q=>[q.id,shuffle(q.options.map((_,i)=>i))])),finished:false,deadline:p.mode==='exam'&&p.duration?Date.now()+p.duration*60000:null};
 clearInterval(practiceTimer);
 if(p.session.deadline)practiceTimer=setInterval(()=>{const s=p.session;if(!s||s.finished)return;if(Date.now()>=s.deadline){if(state.view==='practice')finishPractice();else {s.finished=true;clearInterval(practiceTimer);practiceTimer=null;state.practiceHistory.push({date:new Date().toISOString(),mode:s.mode,part:s.part,points:s.questions.reduce((n,q)=>n+practiceScore(q,s.responses[q.id]),0),total:s.questions.length});state.practiceHistory=state.practiceHistory.slice(-100);save();}}else if($('practice-clock'))$('practice-clock').textContent='Temps restant : '+clockText(s.deadline)},250);
 render();
}
function handleEnrichmentClick(d){
 if(d.concept){state.conceptId=d.concept;goto('concept');return true}
 if(d.conceptDone){state.conceptDone.add(d.conceptDone);render();return true}
 if(d.practiceConcept){const c=conceptById(d.practiceConcept);Object.assign(practiceState,{mode:'guided',part:c.part,concept:c.id,level:'all',difficulty:'all',type:'all',count:10,session:null});clearInterval(practiceTimer);goto('practice');return true}
 if(d.practiceMode){const p=practiceState;p.mode=d.practiceMode;p.concept='';if(p.mode==='exam'&&!p.part)p.part=1;render();return true}
 if(d.clearTopic){practiceState.concept='';render();return true}
 if(d.practiceStart){startPractice();return true}
 if(d.practiceSubmit){
  const s=practiceState.session,q=s.questions[s.index];if(Object.hasOwn(s.responses,q.id))return true;
  const response=q.type==='RC'?$('practice-answer').value.trim():[...document.querySelectorAll('input[name="practice-choice"]:checked')].map(input=>Number(input.value));
  if(!response.length){$('practice-message').textContent='Saisis ou sélectionne une réponse avant de valider.';return true}
  s.responses[q.id]=response;render();return true;
 }
 if(d.practiceNext){const s=practiceState.session;if(s.index+1===s.questions.length)finishPractice();else{s.index++;render()}return true}
 if(d.practiceStop){if(confirm('Terminer la session ? Les questions sans réponse compteront zéro.'))finishPractice();return true}
 if(d.practiceNew){clearInterval(practiceTimer);practiceState.session=null;render();return true}
 return false;
}
function handleEnrichmentChange(e){
 const id=e.target.id,v=e.target.value;
 const match=/^practice-(part|level|difficulty|type|count|duration)$/.exec(id);
 if(match){const k=match[1];practiceState[k]=['part','count','duration'].includes(k)?Number(v):v;if(k==='part')practiceState.concept='';render()}
}
