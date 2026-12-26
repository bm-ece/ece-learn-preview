// Phase 5 : suivi formatif local, calendrier civil et sauvegarde des sessions.
// Aucune donnée Moodle, note officielle ou estimation psychométrique.
(function(){
 'use strict';
 const intervals=[1,3,7,14,30];
 const modes=['guided','targeted','exam','review'];
 const day=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
 function validDay(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const d=new Date(s+'T12:00:00');return !isNaN(d)&&day(d)===s;}
 function addDays(s,n){const d=new Date(s+'T12:00:00');d.setDate(d.getDate()+n);return day(d)}
 function validScore(x){return typeof x==='number'&&Number.isFinite(x)&&x>=0&&x<=1}
 function options(value){return {part:Number.isInteger(value?.part)&&value.part>=0&&value.part<=7?value.part:0,capacity:[5,10,20].includes(value?.capacity)?value.capacity:10}}
 function ingest(records,session,questions,date=new Date()){
  const known=new Set(questions.map(q=>q.id));const drawn=new Set(Array.isArray(session.questionIds)?session.questionIds:[]);
  if(!modes.includes(session.mode)||!Array.isArray(session.evidence)||isNaN(date))return records;
  const currentDay=day(date),seen=new Set();
  for(const entry of session.evidence){
   if(!entry||!known.has(entry.id)||!drawn.has(entry.id)||!validScore(entry.score)||seen.has(entry.id))continue;
   seen.add(entry.id);const prev=records[entry.id];
   const today=prev&&prev.last>currentDay?prev.last:currentDay;
   const independent=session.mode!=='guided';
   // Un succès guidé ne fait pas progresser l'intervalle. Une erreur/partiel repart à J+1.
   const stage=entry.score===1&&independent?(prev&&prev.score===1&&prev.independent?Math.min(intervals.length-1,prev.stage+((today>=prev.due)?1:0)):0):0;
   const early=entry.score===1&&independent&&prev?.score===1&&prev.independent&&today<prev.due;
   const due=early?prev.due:addDays(today,intervals[stage]);
   records[entry.id]={score:entry.score,independent,stage,last:today,due,attempts:Math.min(99999,(prev?.attempts||0)+1)};
  }
  return records;
 }
 function restoreRecords(raw,history,questions,now=new Date()){
  const result={},known=new Set(questions.map(q=>q.id));
  if(raw&&raw.version===1&&raw.records&&typeof raw.records==='object'&&!Array.isArray(raw.records)){
   for(const [id,r] of Object.entries(raw.records))if(known.has(id)&&r&&validScore(r.score)&&typeof r.independent==='boolean'&&Number.isInteger(r.stage)&&r.stage>=0&&r.stage<intervals.length&&validDay(r.last)&&validDay(r.due)&&r.due>=r.last&&r.due<=addDays(r.last,intervals[r.stage])&&Number.isInteger(r.attempts)&&r.attempts>0&&r.attempts<=99999&&((r.score===1&&r.independent)||r.stage===0))result[id]={score:r.score,independent:r.independent,stage:r.stage,last:r.last,due:r.due,attempts:r.attempts};
   return result;
  }
  // Migration unique : seulement les sessions historiques datées et détaillées.
  for(const s of history){if(typeof s.date!=='string')continue;const d=new Date(s.date);if(!isNaN(d)&&d<=now)ingest(result,s,questions,d)}
  return result;
 }
 function dueQuestions(records,questions,part=0,today=day(new Date())){
  return questions.filter(q=>(!part||q.part===part)&&records[q.id]&&records[q.id].due<=today).sort((a,b)=>{const x=records[a.id],y=records[b.id];return x.score-y.score||x.due.localeCompare(y.due)||a.id.localeCompare(b.id)});
 }
 function plan(records,questions,prefs,today=day(new Date())){
  const {part,capacity}=options(prefs),pool=questions.filter(q=>(!part||q.part===part)&&records[q.id]);
  const pending=new Set(pool.map(q=>q.id)),days=[];
  for(let i=0;i<7;i++){
   const date=addDays(today,i);const available=dueQuestions(records,pool,part,date).filter(q=>pending.has(q.id));const chosen=available.slice(0,capacity);
   for(const q of chosen)pending.delete(q.id);
   days.push({date,ids:chosen.map(q=>q.id),backlog:available.length-chosen.length});
  }
  const due=dueQuestions(records,pool,part,today);
  return {days,due:due.length,scheduled:days.reduce((n,d)=>n+d.ids.length,0),beyond:[...pending].filter(id=>records[id].due<=days.at(-1).date).length,observed:pool.length};
 }
 function map(concepts,questions,records,studied,historyEvidence=[]){
  // Les anciennes preuves non datées restent visibles, sans inventer d'échéance.
  const byId=new Map(historyEvidence.map(o=>[o.question.id,{score:o.score,independent:null}]));
  for(const [id,r] of Object.entries(records))byId.set(id,r);
  const counts=qs=>{const obs=qs.map(q=>byId.get(q.id)).filter(Boolean);return {total:qs.length,answered:obs.length,full:obs.filter(x=>x.score===1).length,review:obs.filter(x=>x.score<1).length,independent:obs.filter(x=>x.independent===true).length}};
  return concepts.map(c=>{const qs=questions.filter(q=>q.concept===c.id);return {id:c.id,part:c.part,title:c.title,studied:studied.has(c.id),...counts(qs),levels:['Comprendre','Appliquer','Analyser'].map(level=>({level,...counts(qs.filter(q=>q.level===level))}))}});
 }
 function validResponse(q,value){
  if(q.type==='RC')return typeof value==='string'&&value.length<=2000;
  return Array.isArray(value)&&value.length<=q.options.length&&new Set(value).size===value.length&&value.every(i=>Number.isInteger(i)&&i>=0&&i<q.options.length)&&(q.type==='QCM'||value.length<=1);
 }
 function snapshot(session){
  if(!session||session.finished)return null;
  return {version:1,mode:session.mode,part:session.part,index:session.index,questionIds:session.questions.map(q=>q.id),orders:session.orders,responses:session.responses,deadline:session.deadline,duration:session.duration||0,draft:session.draft??null};
 }
 function restoreSession(raw,questions){
  if(!raw||raw.version!==1||!modes.includes(raw.mode)||!Number.isInteger(raw.part)||raw.part<0||raw.part>7||!Array.isArray(raw.questionIds)||raw.questionIds.length<1||raw.questionIds.length>70||new Set(raw.questionIds).size!==raw.questionIds.length||!Number.isInteger(raw.index)||raw.index<0||raw.index>=raw.questionIds.length)return null;
  const known=new Map(questions.map(q=>[q.id,q]));const qs=raw.questionIds.map(id=>known.get(id));if(qs.some(q=>!q||(raw.part&&q.part!==raw.part)))return null;
  if(raw.mode==='exam'&&(raw.part===0||qs.length!==20))return null;
  if(raw.deadline!==null&&(!(raw.mode==='exam')||typeof raw.deadline!=='number'||!Number.isFinite(raw.deadline)||raw.deadline<=0))return null;
  const duration=raw.duration??0;
  if(![0,15,20,30].includes(duration)||(raw.mode!=='exam'&&duration!==0))return null;
  const orders={},responses={};
  for(const [i,q] of qs.entries()){
   const order=raw.orders?.[q.id];if(!Array.isArray(order)||order.length!==q.options.length||new Set(order).size!==order.length||order.some(j=>!Number.isInteger(j)||j<0||j>=q.options.length))return null;
   orders[q.id]=[...order];
   if(Object.hasOwn(raw.responses||{},q.id)){const a=raw.responses[q.id];if(i>raw.index||!validResponse(q,a)||!a.length||(q.type==='RC'&&!a.trim()))return null;responses[q.id]=Array.isArray(a)?[...a]:a;}
   else if(i<raw.index)return null;
  }
  const current=qs[raw.index],draft=!Object.hasOwn(responses,current.id)&&validResponse(current,raw.draft)?raw.draft:null;
  return {mode:raw.mode,part:raw.part,index:raw.index,questions:qs,responses,orders,deadline:raw.deadline,duration,finished:false,draft};
 }
 window.ECE_REVISION={day,addDays,options,ingest,restoreRecords,dueQuestions,plan,map,snapshot,restoreSession,validResponse};
})();
