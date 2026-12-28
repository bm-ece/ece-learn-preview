// Une seule entrée Bibliothèque pour les collections et leurs fiches détaillées.
function navRender() {
  const selectedDomain=state.view==='learn'&&COMMANDS[state.active]
    ?COMMANDS[state.active].part
    :state.view==='concept'&&conceptById(state.conceptId)?conceptById(state.conceptId).part-1
    :state.view==='sim'?(state.simOpen?(SIMULATORS.find(s=>s.id===state.sim)?.part??0)-1:state.simDomain-1)
    :isCollectionView(state.view)?state.domain:-1;
  $('nav').innerHTML=NAV.map(([id,ico,label])=>{
    const current=state.view===id||(id==='library'&&(isCollectionView(state.view)||state.view==='learn'||state.view==='concept'))||(id==='labs'&&['lab','labproject','labcases','labcase'].includes(state.view))||(id==='sim'&&state.view==='missions');
    return `<button class="nav ${current?'on':''}" data-nav="${id}" ${current?'aria-current="page"':''}><span>${ico}</span>${label}</button>`;
  }).join('');
  $('domains').innerHTML=PARTS.map((p,i)=>
    `<button class="domain-card ${selectedDomain===i?'on':''}" data-domain="${i}" aria-label="Domaine ${i+1} : ${esc(p.title)}" ${selectedDomain===i?'aria-current="true"':''}><span class="domain-number">0${i+1}</span><span class="domain-title">${esc(p.title)}</span><span class="domain-symbol" aria-hidden="true">${['⌘','≡','{ }','⚙','▣','◉','◇'][i]}</span></button>`
  ).join('');
}
