// Navigation et synchronisation des routes avec l'historique du navigateur.
// Script classique chargé avant app.js ; state et render sont utilisés après l'initialisation.
const routeViews=new Set(['home','catalog','learn','terminal','labs','lab','labproject','labcases','labcase','bash','sim','missions','progress','concepts','concept','practice']);
const progressTabs=['overview','domaines','competences','revisions'];
function isCollectionView(view){return view==='catalog'||view==='concepts'}
function routeSnapshot(){return {view:state.view,active:state.active,domain:state.domain,lab:state.lab,labCase:state.labCase,labCaseDomain:state.labCaseDomain,sim:state.sim,simOpen:state.simOpen,simDomain:state.simDomain,simMode:state.simMode,mission:state.mission,conceptId:state.conceptId,progressTab:state.progressTab}}
function routeURL(route){
 const url=new URL(window.location.href);
 ['view','notion','domaine','lab','simulateur','concept','mode','mission','case','onglet'].forEach(k=>url.searchParams.delete(k));
 if(route.view!=='home')url.searchParams.set('view',route.view);
 if(route.view==='progress'&&progressTabs.includes(route.progressTab)&&route.progressTab!=='overview')url.searchParams.set('onglet',route.progressTab);
 if(route.view==='concept')url.searchParams.set('concept',route.conceptId);
 if(route.view==='learn')url.searchParams.set('notion',String(route.active+1));
 if(isCollectionView(route.view)&&route.domain>=0)url.searchParams.set('domaine',String(route.domain+1));
 if(route.view==='lab'||route.view==='labproject')url.searchParams.set('lab',String(route.lab+1));
 if(route.view==='labcase')url.searchParams.set('case',route.labCase);
 if(['labs','labcases'].includes(route.view)&&route.labCaseDomain>0)url.searchParams.set('domaine',String(route.labCaseDomain));
 if(route.view==='missions')url.searchParams.set('mission',route.mission);
 if(route.view==='sim'){if(route.simOpen){url.searchParams.set('simulateur',route.sim);if(route.simMode&&route.simMode!=='experiment')url.searchParams.set('mode',route.simMode);}if(route.simDomain>0)url.searchParams.set('domaine',String(route.simDomain));}
 return url.pathname+url.search+url.hash;
}
function routeFromURL(){
 const p=new URLSearchParams(window.location.search),view=p.get('view')||'home';
 if(!routeViews.has(view))return null;
 const route={view,active:state.active,domain:-1,lab:state.lab,labCase:state.labCase,labCaseDomain:0,sim:state.sim,simOpen:false,simDomain:0,simMode:'experiment',mission:state.mission,conceptId:state.conceptId,progressTab:'overview'};
 if(view==='progress'&&progressTabs.includes(p.get('onglet')))route.progressTab=p.get('onglet');
 if(view==='concept'){const id=p.get('concept');if(!conceptById(id))return null;route.conceptId=id}
 if(view==='learn'){const n=Number(p.get('notion'));if(!Number.isInteger(n)||n<1||n>COMMANDS.length)return null;route.active=n-1}
 if(isCollectionView(view)&&p.has('domaine')){const n=Number(p.get('domaine'));if(!Number.isInteger(n)||n<1||n>PARTS.length)return null;route.domain=n-1}
 if(view==='lab'||view==='labproject'){const n=Number(p.get('lab'));if(!Number.isInteger(n)||n<1||n>LABS.length)return null;route.lab=n-1;route.labCaseDomain=n}
 if(view==='labcase'){const c=labCaseById(p.get('case'));if(!c)return null;route.labCase=c.id;route.labCaseDomain=c.part;}
 if(['labs','labcases'].includes(view)&&p.has('domaine')){const n=Number(p.get('domaine'));if(!Number.isInteger(n)||n<1||n>PARTS.length)return null;route.labCaseDomain=n;}
 if(view==='labcases'&&!route.labCaseDomain)route.view='labs';
 if(view==='missions'&&p.has('mission')){const id=p.get('mission');if(!missionById(id))return null;route.mission=id;}
 if(view==='sim'){
   route.simOpen=p.has('simulateur')||p.has('mode');
   if(p.has('mode')){const m=p.get('mode');if(!SIM_MODES.includes(m))return null;route.simMode=m;}
   if(p.has('simulateur')){const id=p.get('simulateur');if(!simulatorExists(id))return null;route.sim=id}
   if(p.has('domaine')){
     const part=Number(p.get('domaine')),visible=simulatorsForDomain(part);
     if(!Number.isInteger(part)||part<1||part>PARTS.length||!visible.length)return null;
     route.simDomain=part;
     if(route.simOpen&&!visible.some(s=>s.id===route.sim))route.sim=visible[0].id;
   }
 }
 return route;
}
// Le panneau principal défile indépendamment sur ordinateur ; sur mobile, c'est la fenêtre.
function scrollRouteTop(){
 const pane=document.querySelector('.main');
 if(pane) pane.scrollTo({top:0,behavior:'instant'});
 window.scrollTo({top:0,behavior:'instant'});
}
function applyRoute(route,meta){
 state.view=route.view;state.active=route.active;state.domain=route.domain;state.lab=route.lab;state.labCase=route.labCase??state.labCase;state.labCaseDomain=route.labCaseDomain??0;state.sim=route.sim;state.simOpen=!!route.simOpen;state.simDomain=route.simDomain??0;state.simMode=route.simMode??'experiment';state.mission=route.mission??state.mission;state.conceptId=route.conceptId;state.progressTab=progressTabs.includes(route.progressTab)?route.progressTab:'overview';
 if(isCollectionView(route.view))state.search='';
 render();scrollRouteTop();
 if(route.view==='sim'){if(route.simOpen)focusSimulatorHeading();else restoreSimulatorCatalog(meta);}
 else if(!['terminal','lab','labproject'].includes(route.view))focusRouteContent();
}
function focusRouteContent(){
 const heading=document.querySelector('#app h1');
 if(heading){heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true});}
}
function goto(v,tab='overview'){
 state.view=v;state.simOpen=false;if(v==='progress')state.progressTab=progressTabs.includes(tab)?tab:'overview';
 const route=routeSnapshot(),url=routeURL(route);
 if(url!==window.location.pathname+window.location.search+window.location.hash)window.history.pushState(route,'',url);
 render();scrollRouteTop();
 if(!['terminal','lab','labproject'].includes(v))focusRouteContent();
}
window.addEventListener('popstate',event=>{
  const route=routeFromURL()||event.state;
  if(route&&routeViews.has(route.view))applyRoute(route,event.state);
});
