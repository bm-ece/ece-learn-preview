// Calculs de progression Linux, sans effet sur les données sauvegardées.
// Chargé comme script classique avant app.js.
(function () {
  'use strict';
  function count(items, predicate) {
    return { total: items.length, done: items.filter(predicate).length };
  }
  // Une observation par question : conserver la dernière réponse effectivement donnée.
  // Une session ancienne sans détail ou une question non répondue ne constitue pas une preuve.
  function latestEvidence(history, questions) {
    const known = new Map(questions.map(q => [q.id, q]));
    const observations = new Map();
    for (const session of history) {
      if (!Array.isArray(session.evidence) || !Array.isArray(session.questionIds)) continue;
      const drawn = new Set(session.questionIds);
      for (const entry of session.evidence) {
        if (!entry || !drawn.has(entry.id) || !known.has(entry.id) ||
            typeof entry.score !== 'number' || !Number.isFinite(entry.score) ||
            entry.score < 0 || entry.score > 1) continue;
        observations.set(entry.id, { question: known.get(entry.id), score: entry.score });
      }
    }
    return [...observations.values()];
  }
  function report(state, data) {
    const latest = new Map(latestEvidence(state.practiceHistory, data.questions).map(o=>[o.question.id,o]));
    for(const q of data.questions){const record=state.revisionRecords?.[q.id];if(record)latest.set(q.id,{question:q,score:record.score});}
    const observations = [...latest.values()];
    return data.parts.map((part, index) => {
      const n = index + 1;
      const concepts = data.concepts.filter(c => c.part === n);
      const commands = data.commands.map((command, i) => ({...command, i})).filter(c => c.part === index);
      const simulators = data.simulators.filter(s => s.part === n);
      const cases = data.cases.filter(c => c.part === n);
      const evidence = observations.filter(o => o.question.part === n);
      const sessions = state.practiceHistory.filter(s => s.part === n);
      const latest = sessions.at(-1) || null;
      const topics = concepts.map(c => {
        const sample = evidence.filter(o => o.question.concept === c.id);
        return {id:c.id,title:c.title,answered:sample.length,review:sample.filter(o=>o.score<1).length};
      });
      const revise = topics.filter(t=>t.review).sort((a,b)=>b.review-a.review || b.review/b.answered-a.review/a.answered);
      const metrics = {
        concepts:count(concepts,c=>state.conceptDone.has(c.id)),
        practical:count(commands,c=>state.done.has(c.i)),
        explored:count(simulators,s=>state.simExplored.has(s.id)||state.simValidated.has(s.id)),
        challenges:count(simulators,s=>state.simValidated.has(s.id)),
        labs:{total:data.labs[index]?1:0,done:data.labs[index]&&state.labDone.has(index)?1:0},
        projects:{total:data.projects[index]?1:0,done:data.projects[index]&&state.labProjectDone.has(index)?1:0},
        cases:count(cases,c=>state.labCaseDone.has(c.id))
      };
      const nextConcept=concepts.find(c=>!state.conceptDone.has(c.id));
      const nextCommand=commands.find(c=>!state.done.has(c.i));
      const nextSim=simulators.find(s=>!state.simValidated.has(s.id));
      const nextCase=cases.find(c=>!state.labCaseDone.has(c.id));
      const practiceObserved=evidence.length>0 || sessions.length>0;
      const complete=Object.values(metrics).every(m=>m.done===m.total)&&practiceObserved;
      let next;
      if(nextConcept) next={kind:'concept',id:nextConcept.id,title:nextConcept.title,reason:'Poursuis la découverte des fiches conceptuelles.'};
      else if(revise.length) next={kind:'review',id:revise[0].id,title:revise[0].title,reason:'Au moins une de tes dernières réponses sur ce thème reste à retravailler.'};
      else if(nextCommand) next={kind:'learn',id:nextCommand.i,title:nextCommand.name,reason:'Mets les notions étudiées en pratique.'};
      else if(!practiceObserved) next={kind:'practice',id:n,title:'Vérifier ta compréhension',reason:'Aucune session ni réponse détaillée n’est encore enregistrée pour ce domaine.'};
      else if(nextSim) next={kind:'sim',id:nextSim.id,title:nextSim.title,reason:'Expérimente le mécanisme et réalise son défi.'};
      else if(metrics.labs.done<metrics.labs.total) next={kind:'lab',id:index,title:data.labs[index].title,reason:'Poursuis le laboratoire guidé de ce domaine.'};
      else if(metrics.projects.done<metrics.projects.total) next={kind:'labproject',id:index,title:data.projects[index].title,reason:'Mobilise tes acquis dans l’atelier d’application.'};
      else if(nextCase) next={kind:'labcase',id:nextCase.id,title:nextCase.title,reason:'Entraîne-toi à analyser des preuves et prendre des décisions.'};
      else next={kind:'practice',id:n,title:'Entretenir tes acquis',reason:'Les activités de ce domaine sont parcourues ; un nouvel entraînement reste utile.'};
      const started=Object.values(metrics).some(m=>m.done>0)||practiceObserved||state.labStarted.has(index);
      return {part:n,title:part.title,metrics,latest,sessionCount:sessions.length,
        answered:evidence.length,review:evidence.filter(o=>o.score<1).length,revise,started,complete,next};
    });
  }
  window.ECE_PROGRESS = {
    summary(state, totalNotions) {
      const notions = state.done.size;
      const labs = state.labDone.size;
      return { notions, labs, totalNotions, xp: notions * 25 + labs * 150 };
    },
    byDomain(parts, commands, done) {
      return parts.map((part, index) => [
        part,
        commands.filter(command => command.part === index).length,
        commands.filter((command, commandIndex) => command.part === index && done.has(commandIndex)).length
      ]);
    },
    latestEvidence, report,
    nextDomain(rows) {
      return rows.find(r=>r.started&&!r.complete)||rows.find(r=>!r.complete)||rows.find(r=>r.revise.length)||rows[0];
    }
  };
})();
