import assert from 'node:assert/strict';
import { readFileSync, existsSync, mkdtempSync, writeFileSync, chmodSync, rmSync } from 'node:fs';
import { Script, runInNewContext } from 'node:vm';
import { spawnSync } from 'node:child_process';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const html = read('linux/index.html');
const portal = read('index.html');
const css = read('css/styles.css');
const app = read('js/app.js');
const storage = read('js/storage.js');
const progress = read('js/progress.js');
const practiceFiles=['courses/linux/practice/data.js',...Array.from({length:7},(_,i)=>'courses/linux/practice/p'+(i+1)+'.js')];

function check(name, fn) {
  try { fn(); console.log('PASS', name); }
  catch (error) { console.error('FAIL', name, error.message); process.exitCode = 1; }
}

check('All referenced local JavaScript files exist and parse', () => {
  const scripts = [...html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>\s*<\/script>/g)].map(match => match[1].replace(/^\.\.\//, '').split('?')[0]);
  assert.deepEqual(scripts, ['courses/linux/lessons/data.js', 'courses/linux/concepts/data.js', ...practiceFiles, 'courses/linux/labs/data.js', 'courses/linux/terminal/fs.js', 'courses/linux/simulators/mechanisms.js', 'courses/linux/simulators/advanced.js', 'courses/linux/simulators/index.js', 'courses/linux/simulators/pedagogy.js', 'courses/linux/simulators/missions.js', 'js/routing.js', 'js/storage.js', 'js/progress.js', 'js/revision.js', 'components/navigation.js', 'components/lesson.js', 'components/quiz.js', 'courses/linux/terminal/engine.js', 'courses/linux/labs/projects.js', 'courses/linux/labs/engine.js', 'courses/linux/labs/cases-data.js', 'courses/linux/labs/cases.js', 'courses/linux/terminal/bash.js', 'components/enrichment.js', 'js/app.js'], 'Unexpected script loading sequence');
  for (const path of scripts) {
    assert.ok(!path.startsWith('/') && !path.includes('..'), 'Unsafe script path');
    assert.ok(existsSync(new URL('../' + path, import.meta.url)), 'Missing script: ' + path);
    new Script(read(path), { filename: path });
  }
});
check('HTML loads the stylesheet and application exactly once', () => {
  assert.equal((html.match(/href="\.\.\/css\/styles\.css(?:\?[^"]+)?"/g) || []).length, 1);
  assert.equal(html.includes('src="../js/app.js?v=audit-20261228"'), true);
  assert.equal((html.match(/<script\b/g) || []).length, 32);
  assert.equal((html.match(/<style\b/g) || []).length, 0);
  assert.equal((html.match(/<\/script>/g) || []).length, 32);
});
check('Stylesheet and branding assets exist', () => {
  assert.match(css, /@import url\('\.\/tokens\.css(?:\?[^']+)?'\)/);
  assert.match(css, /@import url\('\.\/layout\.css'\)/);
  assert.match(css, /@import url\('\.\/components\.css(?:\?[^']+)?'\)/);
  assert.equal(css.split('@import url(').length - 1, 3, 'Linux must import only three stylesheets');
  assert.ok(!css.includes('linux-ece-2026.css'), 'Temporary Linux theme import must be removed');
  const linuxTokens = read('css/tokens.css');
  const linuxLayout = read('css/layout.css');
  const linuxComponents = read('css/components.css');
  for (const color of ['#005157', '#40B7BF', '#FFA64D']) {
    assert.ok(linuxTokens.includes(color), 'Missing ECE 2026 color ' + color);
  }
  assert.ok(linuxLayout.includes('ECE 2026'), 'Linux layout theme must be integrated');
  assert.ok(linuxComponents.includes('ECE 2026'), 'Linux component theme must be integrated');
  assert.ok(!existsSync(new URL('../css/linux-ece-2026.css', import.meta.url)), 'Temporary theme must be deleted');
  assert.ok(['css/tokens.css','css/layout.css','css/components.css'].reduce((n,p)=>n+read(p).length,0) > 10000);
  assert.ok(existsSync(new URL('../assets/favicon.svg', import.meta.url)));
  assert.ok(existsSync(new URL('../assets/ece-logo.jpg', import.meta.url)));
});
check('Linux teaching dataset remains intact', () => {
  const source = read('courses/linux/lessons/data.js').trim();
  const prefix = 'window.ECE_LINUX_DATA=';
  assert.ok(source.startsWith(prefix) && source.endsWith(';'), 'Linux dataset must be assigned before application startup');
  assert.ok(app.includes('const DATA=window.ECE_LINUX_DATA;'));
  const data = JSON.parse(source.slice(prefix.length, -1));
  assert.ok(Array.isArray(data.commands) && data.commands.length === 79, '79 Linux commands must remain');
  assert.ok(Array.isArray(data.parts) && data.parts.length === 7);
  assert.ok(data.parts.every(part => part && typeof part === 'object'));
});
check('Preview progress key is distinct from production', () => {
  assert.ok(storage.includes("location.pathname.startsWith('/ece-learn-preview/')"));
  assert.ok(storage.includes("'ece_learn_preview_linux_progress_2026'"));
  assert.ok(storage.includes("'ece_learn_linux_progress_2026'"));
  assert.ok(app.includes('window.ECE_STORAGE.load()'));
  assert.ok(app.includes('window.ECE_STORAGE.save('));
  const memory = new Map();
  const makeContext = pathname => {
    const context = {
      window: {}, location: { pathname },
      localStorage: {
        getItem: key => memory.get(key) ?? null,
        setItem: (key, value) => memory.set(key, value)
      }
    };
    runInNewContext(storage, context);
    return context.window.ECE_STORAGE;
  };
  const prod = makeContext('/ece-learn/linux/');
  const preview = makeContext('/ece-learn-preview/linux/');
  prod.save({ done: [1], labDone: [], labStarted: [], attempts: {}, fs: {} });
  preview.save({ done: [2], labDone: [], labStarted: [], attempts: {}, fs: {} });
  assert.deepEqual(Array.from(prod.load().done), [1]);
  assert.deepEqual(Array.from(preview.load().done), [2]);
  assert.ok(memory.has('ece_learn_linux_progress_2026'));
  assert.ok(memory.has('ece_learn_preview_linux_progress_2026'));
  memory.set('ece_learn_preview_linux_progress_2026', '{invalid');
  assert.equal(Object.keys(preview.load()).length, 0, 'Malformed data should not crash startup');
});
check('Interactive entry points remain present', () => {
  for (const [name, path] of [['render','js/app.js'],['terminalView','courses/linux/terminal/engine.js'],['submitCommand','courses/linux/terminal/engine.js'],['labView','courses/linux/labs/engine.js'],['submitLab','courses/linux/labs/engine.js'],['progressView','js/app.js']]) {
    assert.match(read(path), new RegExp(String.raw`function\s+${name}\s*\(`), name);
  }
  assert.match(app, /\brender\(\);/);
});

check('Terminal tree is hierarchical, escaped and read-only; command mutations are reflected', () => {
  const context={window:{},LABS:undefined,esc:s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),TextEncoder};
  runInNewContext(read('courses/linux/terminal/fs.js'),context);
  context.window.ECE_LINUX_LABS=Array.from({length:7},()=>({}));
  runInNewContext('const state={fs:window.ECE_LINUX_INITIAL_FS,cwd:"/home/student"};'+read('courses/linux/terminal/engine.js'),context);
  const original=runInNewContext('JSON.stringify(state)',context);
  const initial=runInNewContext('terminalTreeView()',context);
  assert.match(initial,/data-fs-toggle="\/home\/student"[^>]+aria-current="location"/);
  assert.match(initial,/title="\/etc\/passwd"/);
  assert.equal(runInNewContext('JSON.stringify(state)',context),original);
  runInNewContext('terminalTreeOpen.delete("/etc");execute("pwd")',context);
  assert.match(runInNewContext('terminalTreeView()',context),/data-fs-toggle="\/etc" aria-expanded="false"/);
  runInNewContext('execute("cd /var/log");execute("mkdir -p /tmp/audit");execute("touch \'/tmp/audit/<test>\'")',context);
  const changed=runInNewContext('terminalTreeView()',context);
  assert.match(changed,/data-fs-toggle="\/var\/log"[^>]+aria-current="location"/);
  assert.match(changed,/data-fs-toggle="\/tmp\/audit" aria-expanded="true"/);
  assert.match(changed,/data-fs-path="\/tmp\/audit\/&lt;test&gt;"/);
  assert.ok(!changed.includes('<test>'));
  runInNewContext('execute("rm -r /tmp/audit")',context);
  assert.notEqual(runInNewContext('execute("touch /missing/file").status',context),0);
  runInNewContext('state.fs["/missing/file"]={text:"historical"}',context);
  const removed=runInNewContext('terminalTreeView()',context);
  assert.ok(!removed.includes('/tmp/audit'));
  assert.match(removed,/Entrées sans répertoire parent/);
  assert.match(removed,/data-fs-path="\/missing\/file"/);
});

check('Atelier Bash: modes, shebang, activités des sept domaines et isolation', () => {
  const context={window:{ECE_LINUX_LABS:Array(7).fill({})},TextEncoder,esc:s=>String(s),console};
  runInNewContext(read('courses/linux/terminal/fs.js'),context);
  runInNewContext('const state={fs:{"/unique":{text:"persisté"}},cwd:"/unique",bashMode:"direct",bashExecutable:true};'+read('courses/linux/terminal/engine.js')+read('courses/linux/terminal/bash.js'),context);
  const api=runInNewContext('({bashSimulate,bashShebang,bashExerciseCheck,BASH_ACTIVITIES,state})',context);
  const domains=new Set(api.BASH_ACTIVITIES.map(a=>a.part));assert.equal(domains.size,7);
  for(const p of domains)for(const kind of ['example','exercise'])assert.ok(api.BASH_ACTIVITIES.some(a=>a.part===p&&a.kind===kind));
  for(const a of api.BASH_ACTIVITIES){
    const r=api.bashSimulate(a.solution||a.source,a.requiresDirect?'direct':'explicit',!!a.requiresDirect);
    assert.equal(r.status,0,a.id);assert.equal(r.complete,true,a.id);
    if(a.kind==='exercise'){assert.equal(api.bashExerciseCheck(a,r),true,a.id);const start=api.bashSimulate(a.source,'explicit',false);assert.equal(api.bashExerciseCheck(a,start),false,a.id+' initial');}
  }
  assert.equal(api.state.cwd,'/unique');assert.equal(JSON.stringify(api.state.fs),'{"/unique":{"text":"persisté"}}');
  const root=mkdtempSync(process.cwd()+'/.bash-audit-');
  try{
    // Exécution de scripts de test fixes uniquement, avec Bash réel appelant ./script.sh.
    const fixtures=[['#!/bin/bash','valid'],['#!/usr/bin/env bash','valid'],['#/bin/bash','malformed'],['#/bin/bashdfdf','malformed'],['#/b/bash','malformed'],['#!/bin/bashdfdf','missing-interpreter'],['#!/b/bash','missing-interpreter'],['','absent'],['#!','empty']];
    for(const [header,kind] of fixtures){
      const source=(header?header+'\n':'')+'echo ECE\n';assert.equal(api.bashShebang(source).kind,kind);
      const path=root+'/script.sh';writeFileSync(path,source);
      for(const executable of [false,true]){
        chmodSync(path,executable?0o700:0o600);
        for(const mode of ['explicit','direct']){
          const real=spawnSync('bash',['-c',mode==='direct'?'./script.sh':'bash script.sh'],{cwd:root,encoding:'utf8',timeout:3000,env:{...process.env,LC_ALL:'C'}});
          const simulated=api.bashSimulate(source,mode,executable);
          const label=header+' '+mode+' '+executable;
          assert.equal(real.error,undefined,label);assert.equal(real.signal,null,label);
          if(mode==='direct'&&executable&&kind==='missing-interpreter'){
            // Native Bash environments may report 126 or 127 for a missing shebang interpreter.
            // Keep the educational model's status precise and verify the actual failure.
            assert.equal(simulated.status,127,label);
            assert.ok([126,127].includes(real.status),label+' native status '+real.status);
            assert.equal(real.stdout,'',label);
            assert.match(real.stderr,/required file not found|bad interpreter|no such file|cannot execute/i,label);
            assert.match(simulated.output,/interpréteur introuvable/i,label);
            assert.equal(simulated.complete,false,label);
          }else assert.equal(simulated.status,real.status,label);
          if(real.status===0)assert.equal(simulated.output,real.stdout.trimEnd());
          else assert.equal(simulated.output.includes('ECE'),false);
        }
      }
    }
  }finally{rmSync(root,{recursive:true,force:true})}
  const parsed=api.bashSimulate('NOM=ECE\necho Bonjour $NOM\nfor x in un deux; do echo $x; done');assert.equal(parsed.output,'Bonjour ECE\nun\ndeux');
  assert.match(api.bashSimulate('for x in un deux; do\necho $x').output,/done manquant/);
  assert.equal(api.bashSimulate('false\necho $?').output,'1');
  assert.equal(api.bashSimulate('if test 85 -gt 80; then echo Alerte; else echo OK; fi').output,'Alerte');
  assert.equal(api.bashSimulate('mkdir -p /tmp/a\ncp /etc/hosts /tmp/a/hosts').changes.length,2);
  assert.equal(api.bashSimulate('echo $(whoami)').status,null);
  assert.equal(api.bashSimulate('while true; do echo x; done').complete,false);
  assert.equal(api.bashSimulate('#!/bin/sh\necho ok','direct',true).status,null);
});

check('No missing local stylesheet or image references', () => {
  const references = [...html.matchAll(/(?:href|src)=["']([^"']+)["']/g)].map(match => match[1].replace(/^\.\.\//, '').split('?')[0]);
  for (const path of references) {
    if (/^(https?:|mailto:|#|data:)/.test(path)) continue;
    assert.ok(!path.startsWith('/') && !path.includes('..'), 'Invalid relative path: ' + path);
    assert.ok(existsSync(new URL('../' + path, import.meta.url)), 'Missing local file: ' + path);
  }
});
check('Interactive lessons, labs and simulators remain defined', () => {
  const context = { window: {} };
  runInNewContext(read('courses/linux/labs/data.js'), context);
  assert.equal(context.window.ECE_LINUX_LABS.length, 7, 'Seven labs must remain');
  assert.ok(context.window.ECE_LINUX_LABS.every(lab => lab.title && lab.story && Array.isArray(lab.steps) && lab.steps.length > 0));
  assert.ok(read('courses/linux/terminal/engine.js').includes('const LABS=window.ECE_LINUX_LABS;'));
  const terminalContext = { window: {} };
  runInNewContext(read('courses/linux/terminal/fs.js'), terminalContext);
  assert.ok(terminalContext.window.ECE_LINUX_INITIAL_FS['/home/student']);
  assert.ok(terminalContext.window.ECE_LINUX_INITIAL_FS['/etc/passwd']);
  assert.ok(app.includes('const initialFS=window.ECE_LINUX_INITIAL_FS;'));
  assert.match(read('components/lesson.js'), /\bfunction lesson\s*\(/);
  assert.match(read('components/quiz.js'), /\bfunction checkQuiz\s*\(/);
  assert.match(read('courses/linux/terminal/bash.js'), /\bfunction runScript\s*\(/);
  assert.match(read('courses/linux/simulators/index.js'), /\bfunction simContent\s*\(/);
  assert.match(read('courses/linux/simulators/index.js'), /\bfunction simView\s*\(/);
  for (const name of ['process', 'permissions', 'memory', 'network']) assert.ok(read('courses/linux/simulators/index.js').includes(name));
});

check('Progress calculations preserve XP and domain counts', () => {
  const context = { window: {} };
  runInNewContext(progress, context);
  const api = context.window.ECE_PROGRESS;
  const state = { done: new Set([0, 2]), labDone: new Set([0]) };
  const summary = api.summary(state, 79);
  assert.equal(summary.notions, 2);
  assert.equal(summary.labs, 1);
  assert.equal(summary.xp, 200);
  assert.equal(api.summary({ done: new Set(), labDone: new Set() }, 79).xp, 0);
  const domains = api.byDomain([{ title: 'A' }, { title: 'B' }], [{ part: 0 }, { part: 1 }, { part: 0 }], state.done);
  assert.deepEqual(Array.from(domains, item => Array.from(item).slice(1)), [[2, 2], [1, 0]]);
  assert.ok(app.includes('window.ECE_PROGRESS.summary('));
  assert.ok(app.includes('window.ECE_PROGRESS.byDomain('));
});

check('Phase 5: formative evidence, domain recommendations and legacy compatibility', () => {
  const context={window:{}};
  runInNewContext(progress,context);
  const api=context.window.ECE_PROGRESS;
  const data={parts:[{title:'A'},{title:'B'}],commands:[{name:'pwd',part:0},{name:'grep',part:1}],
    concepts:[{id:'a',title:'A1',part:1},{id:'b',title:'B1',part:2}],
    questions:[{id:'q1',part:1,concept:'a'},{id:'q2',part:1,concept:'a'},{id:'q3',part:2,concept:'b'}],
    simulators:[{id:'s1',part:1,title:'S1'},{id:'s2',part:2,title:'S2'}],
    labs:[{title:'L1'},{title:'L2'}],projects:[{title:'W1'},{title:'W2'}],
    cases:[{id:'c1',part:1,title:'C1'},{id:'c2',part:2,title:'C2'}]};
  const st={conceptDone:new Set(),done:new Set(),labStarted:new Set(),labDone:new Set(),labProjectDone:new Set(),labCaseDone:new Set(),simExplored:new Set(),simValidated:new Set(),practiceHistory:[]};
  let rows=api.report(st,data);
  assert.equal(rows[0].next.kind,'concept');
  assert.equal(rows[0].answered,0);
  assert.equal(api.nextDomain(rows).part,1);
  st.conceptDone.add('b');
  assert.equal(api.nextDomain(api.report(st,data)).part,2,'continue a started domain');
  st.conceptDone.add('a');
  st.practiceHistory.push({part:1,points:0,total:2,questionIds:['q1','q2']});
  rows=api.report(st,data);
  assert.equal(rows[0].sessionCount,1);
  assert.equal(rows[0].answered,0,'legacy score cannot reveal individual results');
  assert.equal(rows[0].next.kind,'learn');
  st.practiceHistory.push({part:0,points:0.5,total:3,questionIds:['q1','q2','q3'],evidence:[{id:'q1',score:0.5},{id:'q3',score:0},{id:'bad',score:0}]});
  rows=api.report(st,data);
  assert.equal(rows[0].answered,1,'unanswered question not diagnosed');
  assert.equal(rows[0].review,1,'partial credit remains to review');
  assert.equal(rows[0].next.kind,'review');
  assert.equal(rows[1].answered,1,'mixed domain evidence attributed to question metadata');
  st.practiceHistory.push({part:1,points:1,total:2,questionIds:['q1','q2'],evidence:[{id:'q1',score:1},{id:'q2',score:2},{id:'q3',score:1}]});
  rows=api.report(st,data);
  assert.equal(rows[0].review,0,'latest actual response supersedes old evidence');
  assert.equal(rows[0].answered,1,'invalid score rejected');
  assert.equal(rows[1].review,1,'undrawn question cannot overwrite evidence');
  st.done.add(0);
  assert.equal(api.report(st,data)[0].next.kind,'sim');
  st.simValidated.add('s1');
  assert.equal(api.report(st,data)[0].metrics.explored.done,1);
  assert.equal(api.report(st,data)[0].next.kind,'lab');
  st.labDone.add(0);
  assert.equal(api.report(st,data)[0].next.kind,'labproject');
  st.labProjectDone.add(0);
  assert.equal(api.report(st,data)[0].next.kind,'labcase');
  st.labCaseDone.add('c1');
  assert.equal(api.report(st,data)[0].complete,true);
  assert.equal(api.summary(st,2).xp,175);
  assert.equal(api.nextDomain(api.report(st,data)).part,2);
  assert.match(read('components/enrichment.js'),/evidence:s.questions.filter/);
  assert.match(app,/entrainements:state.practiceHistory/);
});

check('ECE Learn catalog lists four subjects without premature links', () => {
  const context = { window: {} };
  new Script(read('js/catalog.js'), { filename: 'js/catalog.js' }).runInNewContext(context);
  const courses = context.window.ECE_CATALOG;
  assert.equal(courses.length, 4);
  assert.deepEqual(Array.from(courses, course => course.id), ['linux', 'networks', 'programming', 'cybersecurity']);
  assert.equal(courses.filter(course => course.available).length, 1);
  assert.equal(courses[0].title, 'Linux');
  assert.ok(courses.every(course => typeof course.description === 'string' && course.description.length > 0));
  assert.deepEqual(Array.from(courses[0].levels), ['ING3']);
  assert.equal(courses[0].path, 'linux/');
  assert.ok(courses.slice(1).every(course => course.path === null && course.levels.length === 0), 'Unassigned courses must not be advertised');
});

check('ECE Learn portal and Linux entry point exist', () => {
  assert.ok(portal.includes('ECE Learn'));
  assert.ok(portal.includes('Votre espace d\'apprentissage interactif'));
  assert.ok(portal.includes('js/catalog.js') && portal.includes('js/portal.js'));
  assert.ok(existsSync(new URL('../linux/index.html', import.meta.url)));
  assert.ok(existsSync(new URL('../css/portal.css', import.meta.url)));
  new Script(read('js/portal.js'));
  const linux = read('linux/index.html');
  assert.ok(linux.includes('../js/app.js'));
  assert.ok(linux.includes('../css/styles.css'));
});

check('Portal follows ECE 2026 identity and keeps the footer at page bottom', () => {
  const portalCss = read('css/portal.css');
  for (const color of ['#005157', '#F9F9F4', '#40B7BF', '#FFA64D']) {
    assert.ok(portalCss.includes(color), 'Missing ECE 2026 brand color ' + color);
  }
  assert.ok(portal.includes('name="theme-color" content="#005157"'));
  assert.ok(portalCss.includes('min-height:100dvh'));
  assert.ok(portalCss.includes('display:flex;flex-direction:column'));
  assert.ok(portalCss.includes('margin-top:auto'));
  assert.ok(portalCss.includes('@media(max-width:600px)'));
  assert.ok(portalCss.includes(':focus-visible'));
});

check('Linux syllabus matches all 79 existing notions and 7 domains', () => {
  const syllabus = JSON.parse(read('courses/linux/syllabus/syllabus.json'));
  const course = JSON.parse(read('courses/linux/course.json'));
  const dataText = read('courses/linux/lessons/data.js');
  const data = JSON.parse(dataText.slice(dataText.indexOf('=') + 1).trim().replace(/;$/, ''));
  assert.equal(course.syllabus, 'courses/linux/syllabus/syllabus.json');
  assert.equal(course.notionCount, 79);
  assert.equal(course.labCount, 7);
  assert.equal(syllabus.domains.length, 7);
  assert.equal(syllabus.domains.reduce((n, domain) => n + domain.notions.length, 0), 79);
  assert.equal(syllabus.domains.reduce((n, domain) => n + domain.sessions.length, 0), 14);
  const notions = syllabus.domains.flatMap(domain => domain.notions);
  assert.deepEqual(notions.map(n => n.id), Array.from({length: 79}, (_, i) => i + 1));
  assert.deepEqual(notions.map(n => n.title), data.commands.map(c => c.name));
  assert.deepEqual(syllabus.domains.map(d => d.title), data.parts.map(p => p.title));
});

check('Exact target architecture paths exist', () => {
  for (const path of [
    'index.html','linux/index.html','assets/favicon.svg',
    'css/tokens.css','css/layout.css','css/components.css',
    'js/app.js','js/routing.js','js/catalog.js','js/storage.js','js/progress.js',
    'components/lesson.js','components/quiz.js','components/navigation.js',
    'courses/linux/course.json','courses/linux/syllabus/syllabus.json',
    'courses/linux/lessons/data.js','courses/linux/labs/data.js',
    'courses/linux/simulators/index.js','courses/linux/terminal/engine.js',
    'tests/smoke-browser.mjs','docs/ARCHITECTURE.md',
    'docs/ARCHITECTURE.md','docs/DEPLOIEMENT-PREVIEW.md',
    '.github/workflows/verify-development.yml','README.md'
  ]) assert.ok(read(path).length > 0, path);
});

check('42 concepts and 490 independent formative questions, source links and stable IDs', () => {
 const ctx={window:{}};
 for(const f of ['courses/linux/concepts/data.js',...practiceFiles,'components/enrichment.js'])runInNewContext(read(f),ctx);
 const {ECE_CONCEPTS:concepts,ECE_PRACTICE:bank}=ctx.window;
 const meta=JSON.parse(read('courses/linux/course.json'));
 assert.equal(meta.totalLearningCards,121);assert.equal(concepts.length,42);assert.equal(bank.length,490);assert.equal(meta.practiceQuestionCount,bank.length);
 assert.equal(new Set(concepts.map(c=>c.id)).size,42);assert.equal(new Set(bank.map(q=>q.id)).size,490);assert.equal(new Set(bank.map(q=>q.prompt)).size,490);
 for(let part=1;part<=7;part++){
  assert.equal(concepts.filter(c=>c.part===part).length,6);
  const qs=bank.filter(q=>q.part===part);
  for(const [type,n] of Object.entries({QCU:37,QCM:18,VF:8,RC:7}))assert.equal(qs.filter(q=>q.type===type).length,n);
  assert.deepEqual(Array.from(qs.map(q=>q.id)).sort(),Array.from({length:70},(_,i)=>'EP-P'+part+'-'+String(i+1).padStart(2,'0')));
  assert.equal(qs.filter(q=>q.type==='VF'&&q.correct[0]===0).length,4);
  assert.equal(qs.filter(q=>q.type==='VF'&&q.correct[0]===1).length,4);
  for(const level of ['Comprendre','Appliquer','Analyser']) assert.ok(qs.some(q=>q.level===level));
  for(const c of concepts.filter(c=>c.part===part))assert.ok(qs.filter(q=>q.concept===c.id).length>=6);
  for(const q of qs)assert.ok(['Standard','Approfondi'].includes(q.difficulty));
  for(const q of qs){
   assert.ok(concepts.some(c=>c.id===q.concept&&c.part===part));
   assert.ok(q.prompt&&q.feedback&&q.correct.length);
   if(q.type!=='RC'){assert.equal(new Set(q.options).size,q.options.length);assert.equal(q.options.length,q.type==='VF'?2:4);assert.ok(q.correct.every(i=>Number.isInteger(i)&&i>=0&&i<q.options.length));}
   else assert.equal(q.options.length,0);
   if(q.type==='QCM')assert.equal(new Set(q.correct).size,2);
   if(q.type==='QCU'||q.type==='VF')assert.equal(q.correct.length,1);
   if(q.source!==undefined)assert.ok(typeof q.source==='string' && q.source.trim());
   ctx.testQ=q;
   assert.equal(runInNewContext('practiceScore(testQ,testQ.type==="RC"?testQ.correct[0]:testQ.correct)',ctx),1);
   if(q.type==='RC')for(const accepted of q.correct){ctx.accepted=accepted;assert.equal(runInNewContext('practiceScore(testQ,accepted)',ctx),1);}
   else {
    ctx.testWrong=q.options.map((_,i)=>i).filter(i=>!q.correct.includes(i));
    assert.equal(runInNewContext('practiceScore(testQ,testWrong)',ctx),0);
    if(q.type==='QCM'){
      for(let bits=0;bits<16;bits++){
        ctx.testSelection=q.options.map((_,i)=>i).filter(i=>bits & (1<<i));
        const expected=Math.max(0,Math.min(1,ctx.testSelection.reduce((n,i)=>n+(q.correct.includes(i)?.5:-.5),0)));
        assert.equal(runInNewContext('practiceScore(testQ,testSelection)',ctx),expected);
      }
    }
   }
  }
  assert.ok(concepts.filter(c=>c.part===part).every(c=>c.source&&c.explanation&&c.example&&c.caution&&c.links.every(id=>id>=1&&id<=79)));
 }
 const qcm=bank.find(q=>q.type==='QCM'),rc=bank.find(q=>q.type==='RC'),qcu=bank.find(q=>q.type==='QCU');
 ctx.qcm=qcm;ctx.rc=rc;ctx.qcu=qcu;
 ctx.wrongQcm=qcm.options.map((_,i)=>i).filter(i=>!qcm.correct.includes(i));
 ctx.wrongQcu=qcu.options.map((_,i)=>i).find(i=>!qcu.correct.includes(i));
 assert.equal(runInNewContext('practiceScore(qcm,qcm.correct)',ctx),1);
 assert.equal(runInNewContext('practiceScore(qcm,[qcm.correct[0]])',ctx),.5);
 assert.equal(runInNewContext('practiceScore(qcm,[qcm.correct[0],wrongQcm[0]])',ctx),0);
 assert.equal(runInNewContext('practiceScore(qcm,wrongQcm)',ctx),0);
 assert.equal(runInNewContext('practiceScore(qcu,qcu.correct)',ctx),1);
 assert.equal(runInNewContext('practiceScore(qcu,[wrongQcu])',ctx),0);
 assert.equal(runInNewContext('practiceScore(rc,rc.correct[0])',ctx),1);
 assert.equal(runInNewContext('practiceScore(rc,"incorrect")',ctx),0);
 const draw=(options,random)=>{ctx.options=options;ctx.random=random;return Array.from(runInNewContext('chooseQuestions(options,random)',ctx))};
 let seed=12345678;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 for(let part=1;part<=7;part++){
  const seen=new Set(),variants=new Set();
  let previous=[];
  for(let trial=0;trial<120;trial++){
   const qs=draw({mode:'exam',part,concept:'C-P1-01',level:'Comprendre',difficulty:'Standard',type:'RC',avoidIds:previous},random);
   assert.equal(qs.length,20);
   assert.equal(new Set(qs.map(q=>q.id)).size,20);
   assert.ok(qs.every(q=>q.part===part));
   for(const [type,n] of Object.entries({QCU:11,QCM:5,VF:2,RC:2}))assert.equal(qs.filter(q=>q.type===type).length,n);
   for(const [level,n] of Object.entries({Comprendre:6,Appliquer:8,Analyser:6}))assert.equal(qs.filter(q=>q.level===level).length,n);
   assert.equal(qs.filter(q=>q.type==='VF'&&q.correct[0]===0).length,1);
   assert.equal(qs.filter(q=>q.type==='VF'&&q.correct[0]===1).length,1);
   assert.ok(qs.every(q=>!previous.includes(q.id)),'Tirage indépendant du précédent P'+part);
   previous=qs.map(q=>q.id);
   for(const id of previous)seen.add(id);
   variants.add(previous.slice().sort().join(','));
  }
  assert.equal(seen.size,70,'Couverture des 70 questions P'+part);
  assert.equal(variants.size,120,'Tirages variés P'+part);
 }
 const options={mode:'targeted',part:1,concept:'C-P1-02',level:'Analyser',difficulty:'all',type:'all',count:70};
 const targeted=draw(options,random);
 assert.equal(targeted.length,bank.filter(q=>q.part===1&&q.concept===options.concept&&q.level===options.level).length);
 assert.ok(targeted.length>0&&targeted.every(q=>q.part===1&&q.concept===options.concept&&q.level===options.level));
 assert.equal(draw({...options,concept:'C-P7-06'},random).length,0);
 for(let part=1;part<=7;part++){
  for(const count of [5,10,20,40,70]){
   const guided=draw({...options,mode:'guided',part,concept:'',level:'Analyser',difficulty:'Approfondi',type:'RC',count},random);
   const levels=['Comprendre','Appliquer','Analyser'];
   assert.equal(guided.length,count);
   assert.equal(new Set(guided.map(q=>q.id)).size,count);
   assert.ok(guided.every(q=>q.part===part));
   assert.equal(new Set(guided.map(q=>q.level)).size,3);
   assert.ok(guided.every((q,i)=>i===0||levels.indexOf(guided[i-1].level)<=levels.indexOf(q.level)));
  }
 }
 const guidedTopic=draw({...options,mode:'guided'},random);
 assert.equal(guidedTopic.length,bank.filter(q=>q.part===1&&q.concept===options.concept).length);
 assert.ok(guidedTopic.every(q=>q.concept===options.concept));

});

check('Unified library shares domains, filtering, title and two collection tabs', () => {
 const ctx={window:{}};
 for(const f of ['courses/linux/lessons/data.js','courses/linux/concepts/data.js',...practiceFiles,'components/enrichment.js'])runInNewContext(read(f),ctx);
 ctx.COMMANDS=ctx.window.ECE_LINUX_DATA.commands;
 ctx.PARTS=ctx.window.ECE_LINUX_DATA.parts;
 ctx.state={domain:4,search:"mémoire"};
 ctx.esc=x=>String(x);
 for(let d=0;d<7;d++){
  ctx.d=d;
  assert.equal(runInNewContext('filterCollection("concepts",d,"").length',ctx),6);
  assert.ok(runInNewContext('filterCollection("catalog",d,"").length',ctx)>0);
 }
 assert.equal(runInNewContext('filterCollection("concepts",-1,"MEMOIRE").length',ctx),runInNewContext('filterCollection("concepts",-1,"mémoire").length',ctx));
 assert.equal(runInNewContext('filterCollection("concepts",-1,"mmu").length',ctx),1);
 assert.equal(runInNewContext('domainChoices()[0][1]',ctx),'Tous les domaines');
 for(const view of ["catalog","concepts"]){
  ctx.view=view;
  const html=runInNewContext('collectionView(view)',ctx);
  for(const id of ['id="search"','id="domainselect"','id="count"','id="cards"'])assert.ok(html.includes(id));
  assert.match(html,/value="4" selected/);
  assert.ok(html.includes('Tous les domaines'));
  assert.ok(html.includes('<h1>Bibliothèque Linux</h1>'));
  assert.ok(html.includes('121 fiches pédagogiques · 7 domaines'));
  assert.match(html, /<span>Fiches conceptuelles<\/span> <span class="library-tab-count">42<\/span>/);
  assert.match(html, /<span>Fiches pratiques<\/span> <span class="library-tab-count">79<\/span>/);
  assert.equal((html.match(/data-collection-tab="/g)||[]).length,2);
  assert.match(html,new RegExp('data-collection-tab="'+view+'" aria-pressed="true"'));
  assert.match(html, /data-collection-tab="(?:catalog|concepts)" aria-pressed="false"/);
  assert.ok(html.includes(view==='concepts'?'noyau, pagination, inode':'grep, chmod, ps'));
  assert.ok(html.includes(view==='concepts'?'Comprendre les principes fondamentaux et les mécanismes de fonctionnement de Linux.':'Mettre en pratique les concepts étudiés à travers des commandes, des outils et des exercices guidés.'));
  assert.ok(!html.includes('Voir les fiches'));
 }
 assert.ok(app.includes("['library','▦','Bibliothèque']"));
 assert.ok(!app.includes("['concepts','◇','Concepts']"));
});

check('Four dashboard cards distinguish completed learning from available training questions', () => {
 const ctx={window:{},COMMANDS:Array(79),CONCEPTS:Array(42),LABS:Array(7),PRACTICE:Array(490),state:{conceptDone:new Set(['C-P1-01']),done:new Set([0,2]),labDone:new Set([0]),practiceHistory:[{},{}]}};
 runInNewContext(progress,ctx);
 runInNewContext(app.slice(app.indexOf('function homeDashboard(){'),app.indexOf('function home(){')),ctx);
 const html=runInNewContext('homeDashboard()',ctx);
 assert.deepEqual([...html.matchAll(/data-dashboard="([^"]+)"/g)].map(m=>m[1]),['concepts','catalog','labs','practice']);
 assert.deepEqual([...html.matchAll(/dashboard-value">([^<]+)</g)].map(m=>m[1]),['1/42','2/79','1/7','490']);
 assert.equal((html.match(/role="progressbar"/g)||[]).length,3);
 assert.deepEqual([...html.matchAll(/<h3>([^<]+)<\/h3>/g)].map(m=>m[1]),['Fiches conceptuelles étudiées','Fiches pratiques validées','Laboratoires réussis','Questions disponibles']);
 assert.ok(html.includes('2 sessions terminées'));
});

check('Phase 1: complete source references, objectives and reciprocal navigation for 121 cards', () => {
 const ctx={window:{}};
 for(const f of ['courses/linux/lessons/data.js','courses/linux/concepts/data.js',...practiceFiles,'components/enrichment.js'])runInNewContext(read(f),ctx);
 const {commands,alignment}=ctx.window.ECE_LINUX_DATA,concepts=ctx.window.ECE_CONCEPTS;
 const syllabus=JSON.parse(read('courses/linux/syllabus/syllabus.json')),meta=JSON.parse(read('courses/linux/course.json'));
 assert.equal(meta.alignmentCount,79);assert.equal(meta.conceptDetailsCount,42);
 assert.equal(alignment.length,79);assert.equal(syllabus.conceptCount,42);assert.equal(syllabus.totalLearningCards,121);
 for(const [i,a] of alignment.entries()){
   assert.equal(a.id,i+1);assert.equal(a.part,commands[i].part+1);
   assert.ok(a.section&&a.subsection&&a.objective&&a.concepts.length);
   for(const id of a.concepts)assert.ok(concepts.some(c=>c.id===id&&c.part===a.part));
   ctx.lessonId=a.id;
   const linked=runInNewContext('linkedConcepts(lessonId)',ctx);
   assert.ok(linked.length>0);
   for(const c of linked){ctx.conceptId=c.id;assert.ok(runInNewContext('linkedLessons(conceptById(conceptId)).includes(lessonId)',ctx))}
 }
 for(const c of concepts){
   assert.ok(c.objective&&c.observation&&c.keyPoints.length===2&&c.keyPoints.every(Boolean)&&c.additionalSources.length>0&&c.additionalSources.every(Boolean));
   assert.ok(syllabus.domains[c.part-1].concepts.some(s=>s.id===c.id&&s.title===c.title));
   ctx.conceptId=c.id;
   const linked=runInNewContext('linkedLessons(conceptById(conceptId))',ctx);
   assert.ok(linked.length&&linked.every(id=>id>=1&&id<=commands.length));
   for(const id of linked){ctx.lessonId=id;assert.ok(runInNewContext('linkedConcepts(lessonId).some(c=>c.id===conceptId)',ctx))}
 }
});

check('Phase 3: 44 simulator models cover all 7 domains and preserve existing route IDs',()=>{
 assert.equal(JSON.parse(read('courses/linux/course.json')).simulatorCount,44);
 const ctx={window:{}};
 runInNewContext(read('courses/linux/concepts/data.js'),ctx);
 runInNewContext(read('courses/linux/simulators/mechanisms.js'),ctx);
 runInNewContext(read('courses/linux/simulators/advanced.js'),ctx);
 runInNewContext(read('courses/linux/simulators/index.js'),ctx);
 ctx.assert=assert;
 runInNewContext(`
 const ids=SIMULATORS.map(s=>s.id);
 assert.equal(ids.length,44);
 assert.equal(new Set(ids).size,44);
 assert.equal(new Set(SIMULATORS.map(s=>s.part)).size,7);
 for(const s of SIMULATORS)assert.ok(s.goal.length>30);
 for(const s of SIMULATORS)for(const id of s.refs)assert.ok(window.ECE_CONCEPTS.some(c=>c.id===id&&c.part===s.part));
 for(const id of ['process','memory','permissions','network'])assert.ok(simulatorExists(id));
 assert.equal(simulatorExists('not-a-simulator'),false);
 assert.equal(simulatorsForDomain(0).length,44);
 for(let part=1;part<=7;part++){
   const visible=simulatorsForDomain(part);
   assert.ok(visible.length>0);
   assert.ok(visible.every(s=>s.part===part));
 }
 assert.equal(simulatorsForDomain(99).length,0);
 assert.equal(ADVANCED_SIMULATORS.length,34);
 assert.equal(MEC_SIMULATORS.length,15);
 assert.equal(JSON.stringify([1,2,3,4,5,6,7].map(p=>simulatorsForDomain(p).length)),JSON.stringify([4,7,6,7,6,7,7]));
 const u=MEC_FACTORIES['unix-composition']();assert.equal(unixComposition(u).groups.length,3);u.order='raw';assert.equal(unixComposition(u).groups.length,6);u.delimiter='wrong';assert.equal(unixComposition(u).groups.length,6);
 const ct=MEC_FACTORIES['cut-wc']();ct.field='1';ct.only='yes';const cv=cutCount(ct);assert.equal(cv.lines,4);assert.equal(cv.bytes,cv.chars+1);ct.delim='comma';assert.equal(cutCount(ct).lines,0);
 const loop=MEC_FACTORIES['bash-loops']();assert.ok(loopTrace(loop).stopped);assert.equal(loopTrace(loop).rows.length,4);loop.kind='until';assert.equal(loopTrace(loop).rows.length,4);loop.increment='no';assert.ok(!loopTrace(loop).stopped);
 const dbg=MEC_FACTORIES['bash-debug']();dbg.event='int';assert.equal(debugTrace(dbg).status,130);assert.ok(debugTrace(dbg).cleaned);dbg.trap='no';assert.ok(!debugTrace(dbg).cleaned);
 const cron=MEC_FACTORIES['cron-planner']();assert.equal(cronSchedule(cron).length,20);cron.hour='all';cron.day='all';assert.equal(cronSchedule(cron).length,672);
 const tr=MEC_FACTORIES['strace-reading']();assert.equal(traceCalls(tr).filter(x=>x[0]==='read').length,2);tr.result='missing';tr.filter='file';assert.match(traceCalls(tr)[0][1],/ENOENT/);
 const j=MEC_FACTORIES['job-control']();jobAction(j,'fg-start');jobAction(j,'stop');jobAction(j,'term');assert.equal(j.status,'stopped');assert.ok(j.pending);jobAction(j,'bg');assert.equal(j.status,'done');
 const ps=MEC_FACTORIES['pseudo-filesystems']();assert.match(pseudoRead(ps)[1],/Pid:/);ps.alive=false;assert.match(pseudoRead(ps)[1],/No such file/);ps.file='sys-net';ps.link='down';assert.equal(pseudoRead(ps)[1],'down');
 const mt=MEC_FACTORIES['mount-errors']();mt.setup='missing';mountTroubleAction(mt,'mount');assert.ok(mt.error&&!mt.mounted);mt.setup='ok';mountTroubleAction(mt,'mount');mountTroubleAction(mt,'open');mountTroubleAction(mt,'unmount');assert.ok(mt.error&&mt.mounted);mountTroubleAction(mt,'close');mountTroubleAction(mt,'unmount');assert.ok(!mt.mounted);
 const ca=MEC_FACTORIES['page-cache-swap']();for(let i=0;i<4;i++){cacheAction(ca,'alloc');assert.equal(ca.anon+ca.cache+ca.free,8);}assert.equal(ca.swap,1);assert.equal(ca.so,1);cacheAction(ca,'observe');assert.equal(ca.so,0);assert.equal(ca.swap,1);cacheAction(ca,'free');cacheAction(ca,'swapin');assert.equal(ca.si,1);assert.equal(ca.swap,0);assert.equal(ca.anon+ca.cache+ca.free,8);
 const la=MEC_FACTORIES['load-average']();la.ready='1';la.blocked='6';for(let i=0;i<5;i++)loadTick(la);assert.ok(la.avg[0]>la.avg[1]&&la.avg[1]>la.avg[2]);la.ready='0';la.blocked='0';const before=la.avg[0];loadTick(la);assert.ok(la.avg[0]>0&&la.avg[0]<before);
 const sc=MEC_FACTORIES['sysctl-parameters']();sysctlAction(sc,'write');assert.equal(sc.active,60);sc.auth='yes';sysctlAction(sc,'write');assert.equal(sc.active,20);sysctlAction(sc,'boot');assert.equal(sc.active,60);sysctlAction(sc,'save');assert.equal(sc.active,60);sysctlAction(sc,'boot');assert.equal(sc.active,20);
 const sh=MEC_FACTORIES['ssh-session']();assert.equal(sshStages(sh).length,4);sh.host='changed';assert.equal(sshStages(sh).length,2);assert.equal(sshStages(sh).at(-1)[2],false);sh.reach='no';assert.equal(sshStages(sh).length,1);
 const dc=MEC_FACTORIES['docker-lifecycle']();for(const a of ['pull','create','start','write','stop','start'])dockerAction(dc,a);assert.ok(dc.data&&dc.image);dockerAction(dc,'stop');dockerAction(dc,'rm');assert.ok(!dc.data&&dc.image);dockerAction(dc,'rmi');assert.ok(!dc.image);
 const em=MEC_FACTORIES['embedded-linux']();assert.ok(embeddedResult(em).ok);em.utils='full';assert.ok(!embeddedResult(em).ok);em.budget='64';assert.ok(embeddedResult(em).ok);
 
 for(const load of ['light','heavy'])for(const io of ['one','two']){
   const r=resourceFactory(load,io);while(resourceTick(r))assert.ok(r.time<=15);
   assert.ok(r.jobs.every(j=>j.cpu===0&&j.io===0));assert.equal(r.log.filter(x=>x[1]!=='Inactif').length,load==='light'?4:10);
   assert.equal(r.log.filter(x=>x[2]!=='Inactif').length,io==='one'?3:5);
 }
 const aw=awkResult({hour:'09',service:'all',group:'service'});
 assert.equal(aw.rows.filter(x=>!x.valid).length,3);assert.equal(aw.groups.web.sum,200);assert.equal(aw.groups.web.n,2);assert.equal(aw.groups.api.sum,300);
 assert.equal(awkResult({hour:'10',service:'api',group:'hour'}).groups['10:00'].sum,600);
 assert.match(scriptTrace({mode:'all',missing:'b.txt',policy:'continue'}).at(-1)[1],/statut 1/);
 assert.ok(scriptTrace({mode:'all',missing:'b.txt',policy:'continue'}).some(x=>x[1]==='c.txt'));
 assert.ok(!scriptTrace({mode:'all',missing:'b.txt',policy:'stop'}).some(x=>x[1]==='c.txt'));
 assert.match(scriptTrace({mode:'bad',missing:'none',policy:'continue'}).at(-1)[1],/statut 2/);
 const fd=advancedFactories['fd-inheritance']();fdAction(fd,'fork');fdAction(fd,'parent-read');fdAction(fd,'child-read');assert.equal(fd.offset,2);fdAction(fd,'parent-close');assert.ok(fd.childOpen);fdAction(fd,'exec');assert.ok(fd.childOpen);
 const clo=advancedFactories['fd-inheritance']();clo.cloexec=true;fdAction(clo,'fork');fdAction(clo,'exec');assert.equal(clo.childOpen,false);assert.ok(clo.parentOpen);
 for(const kind of ['ext4','tmpfs']){const m=advancedFactories['mount-persistence']();m.kind=kind;for(const a of ['mount','write','save','reboot'])mountAction(m,a);assert.ok(m.mounted);assert.equal(m.content,kind==='ext4');mountAction(m,'remove');assert.ok(m.mounted);mountAction(m,'reboot');assert.ok(!m.mounted);}
 const cow=advancedFactories.cow();cowAction(cow,'fork');assert.equal(cow.childPage,cow.parentPage);cowAction(cow,'child-write');assert.equal(cow.pages[cow.parentPage],'A');assert.equal(cow.pages[cow.childPage],'F');assert.equal(cow.copies,1);cowAction(cow,'parent-write');assert.equal(cow.copies,1);cowAction(cow,'exit');assert.equal(Object.keys(cow.pages).length,1);
 const svc=advancedFactories.services();serviceAction(svc,'enable');assert.equal(svc.status,'inactive');serviceAction(svc,'boot');assert.equal(svc.status,'active');svc.config='bad';serviceAction(svc,'restart');assert.equal(svc.status,'failed');serviceAction(svc,'disable');assert.equal(svc.status,'failed');serviceAction(svc,'boot');assert.equal(svc.status,'inactive');

 assert.equal(privilegeResult('root','instruction').ok,false);
 assert.equal(privilegeResult('student','protected').ok,false);
 assert.equal(privilegeResult('root','protected').ok,true);
 assert.equal(privilegeResult('student','pid').ok,true);
 assert.equal(expansionResult('variable','none').args.length,2);
 assert.equal(expansionResult('variable','double').args.length,1);
 assert.equal(expansionResult('glob','single').args[0],'*.txt');
 assert.equal(expansionResult('unset','none').args.length,0);
 assert.equal(expansionResult('unset','double').args.length,1);
 const race=advancedFactories.synchronization();for(const n of [0,1,0,1,0,1])syncStep(race,n);assert.equal(race.value,1);
 const safe=advancedFactories.synchronization();safe.mutex=true;for(const n of [0,1,0,1,0,1,1,1])syncStep(safe,n);assert.equal(safe.value,2);
 const dl=advancedFactories.deadlock();for(const n of [0,1,0,1])deadlockStep(dl,n);assert.ok(circularWait(dl));
 const ordered=advancedFactories.deadlock();ordered.order='same';for(let i=0;i<6;i++)for(const n of [0,1])deadlockStep(ordered,n);assert.ok(!circularWait(ordered));assert.ok(ordered.threads.every(t=>t.done));
 assert.ok(resolvePath({path:'link',traverse:true,mounted:true}).ok);
 assert.match(resolvePath({path:'link',traverse:false,mounted:true}).result,/EACCES/);
 assert.match(resolvePath({path:'mount',traverse:true,mounted:false}).result,/ENOENT/);
 assert.ok(resolvePath({path:'mount',traverse:true,mounted:true}).ok);
 const as=advancedFactories['address-space']();for(const a of ['call','malloc','malloc','free','return'])addressAction(as,a);assert.equal(as.frames.length,0);assert.equal(as.allocations.length,1);
 assert.equal(virtualizationImpact('container',3,'kernel').filter(Boolean).length,3);
 assert.equal(virtualizationImpact('vm',3,'kernel').filter(Boolean).length,1);
 assert.equal(virtualizationImpact('vm',3,'host').filter(Boolean).length,3);
 assert.equal(Object.keys(observationScenarios).length,4);
 assert.equal(regexResult({dataset:'status',pattern:'^[45][0-9]{2}$'}).rows.filter(r=>r.match).length,4);
 assert.equal(regexResult({dataset:'status',pattern:'^2[0-9]{2}$'}).rows.filter(r=>r.match).length,2);
 assert.equal(regexResult({dataset:'files',pattern:'[.]log$'}).rows.filter(r=>r.match).length,3);
 assert.equal(regexResult({dataset:'messages',pattern:'^ERROR|^WARN'}).rows.filter(r=>r.match).length,4);
 assert.equal(boundedRegex('(a+)+'),null);
 assert.equal(boundedRegex('a{99}'),null);
 assert.equal(boundedRegex('['),null);
 assert.equal(boundedRegex(''),null);
 const logs=logPipeline({filter:'errors',group:'status'});assert.equal(logs.selected,5);assert.equal(logs.rejected,1);assert.equal(logs.groups.reduce((n,g)=>n+g.n,0),5);assert.equal(logs.groups.length,4);
 assert.equal(logPipeline({filter:'5',group:'client'}).selected,2);
 const found=findResult({type:'f',pattern:'*.log',large:true});assert.equal(found.matches.length,2);assert.ok(found.matches.every(x=>x.type==='f'&&x.size>10&&x.path.endsWith('.log')));
 assert.equal(findResult({type:'all',pattern:'all',large:false}).matches.length,10);
 assert.equal(textTransform({tool:'sed',mode:'first'}).lines[0],'ALERTE disque ERROR');
 assert.equal(textTransform({tool:'sed',mode:'all'}).lines[0],'ALERTE disque ALERTE');
 assert.equal(textTransform({tool:'uniq',mode:'raw'}).lines.length,4);
 assert.equal(textTransform({tool:'uniq',mode:'sort'}).lines.length,2);
 assert.equal(textTransform({tool:'xargs',mode:'split'}).lines.length,4);
 assert.equal(textTransform({tool:'xargs',mode:'nul'}).lines.length,3);
 for(const policy of ['rr','fcfs','sjf'])for(const q of [1,2,3,4]){
   const s=newScheduler(policy,q);
   while(scheduleTick(s))assert.ok(s.time<=12);
   assert.equal(s.time,12);
   assert.equal(s.history.length,12);
   for(const j of s.jobs){
     assert.equal(j.left,0);assert.equal(s.history.filter(pid=>pid===j.pid).length,j.burst);
     assert.ok(j.start>=j.arrival&&j.end-j.arrival-j.burst>=0);
   }
   if(policy==='fcfs')assert.equal(s.history.join(','),'101,101,101,101,102,102,103,103,103,103,103,103');
 }
 const rr=newScheduler('rr',2);while(scheduleTick(rr)){};assert.equal(rr.history.join(','),'101,101,102,102,103,103,101,101,103,103,103,103');
 const life=newLifecycle();assert.ok(lifecycleAction(life,'fork'));assert.equal(life.child.pid,201);
 lifecycleAction(life,'exec');assert.equal(life.child.pid,201);assert.equal(life.child.program,'grep');
 lifecycleAction(life,'stop');assert.equal(life.child.status,'STOPPED');lifecycleAction(life,'continue');assert.equal(life.child.status,'READY');
 lifecycleAction(life,'exit');assert.equal(life.child.status,'ZOMBIE');lifecycleAction(life,'wait');assert.equal(life.child,null);assert.ok(life.waited);
 const wait=newLifecycle();lifecycleAction(wait,'fork');lifecycleAction(wait,'wait');assert.equal(wait.parent,'WAITING');lifecycleAction(wait,'exit');assert.equal(wait.parent,'RUNNING');assert.ok(wait.waited);
 const f=newFilesystem();for(const a of ['hard','sym','open','write','unlink'])fsAction(f,a);
 assert.equal(f.entries['rapport.txt'],undefined);assert.equal(f.entries['copie.txt'].inode,41);assert.equal(f.entries.raccourci.target,'rapport.txt');assert.equal(f.nodes[41].text,'rapport modifié via copie.txt');
 fsAction(f,'unlinkhard');assert.ok(f.nodes[41]);fsAction(f,'close');assert.equal(f.nodes[41],undefined);
 assert.equal(maskedMode('666','022'),'644');assert.equal(maskedMode('777','022'),'755');assert.equal(maskedMode('666','137'),'640');
 assert.equal(permissionAllowed('754','group','dir','write'),false);assert.equal(permissionAllowed('730','group','dir','write'),true);
 assert.equal(permissionAllowed('740','owner','file','write'),true);assert.equal(permissionAllowed('740','group','file','execute'),false);
 for(const policy of ['fifo','lru']){
   const m=newMemory(policy,3);for(const p of [0,1,2,0,3,0])assert.ok(accessPage(m,p*256+42));
   assert.equal(m.faults,policy==='fifo'?5:4);assert.equal(m.hits,policy==='fifo'?1:2);
   assert.equal(m.last.physical,m.last.frame*256+42);assert.equal(m.last.offset,42);
   assert.equal(accessPage(m,2048),false);assert.equal(m.time,6);
 }
 assert.equal(pipeScenario('pipeline').terminal,'2');
 assert.equal(pipeScenario('input').fd0,'journal.txt');assert.equal(pipeScenario('input').terminal,'4');
 assert.equal(pipeScenario('error-only').fd2,'rapport.txt');assert.match(pipeScenario('error-only').file,/introuvable/);assert.doesNotMatch(pipeScenario('error-only').terminal,/introuvable/);
 assert.equal(pipeScenario('redirect').fd2,'rapport.txt');assert.equal(pipeScenario('reverse').fd2,'terminal');
 assert.match(pipeScenario('reverse').terminal,/introuvable/);assert.doesNotMatch(pipeScenario('reverse').file,/introuvable/);
 assert.ok(pipeScenario('append','ancien').file.startsWith('ancien'));
 assert.ok(!pipeScenario('redirect','ancien').file.includes('ancien'));
 assert.equal(architectureSteps({mode:'boot'}).length,5);
 assert.equal(architectureSteps({mode:'call',operation:'pid'})[1][1],'getpid()');
 for(const a of [{mode:'boot'},{mode:'call',operation:'read'},{mode:'call',operation:'write'},{mode:'call',operation:'pid'}]){
  const steps=architectureSteps(a);
  assert.equal(steps.length,5);
  for(const [name,summary,detail] of steps){assert.ok(name&&summary&&detail.length>summary.length);assert.notEqual(summary,detail);}
 }
 `,ctx);
});

check('Phase 3: 44 discovery guides and challenges, 7 cross-domain missions and progress invariants',()=>{
 const ctx={window:{},assert,save:()=>{},state:{simExplored:new Set(),simValidated:new Set(),missionDone:new Set()}};
 for(const file of ['mechanisms','advanced','index','pedagogy','missions'])runInNewContext(read('courses/linux/simulators/'+file+'.js'),ctx);
 runInNewContext(`
 assert.deepEqual(JSON.stringify(Object.keys(SIM_GUIDES).sort()),JSON.stringify(SIMULATORS.map(x=>x.id).sort()));
 const prompts=new Set();
 for(const [id,g] of Object.entries(SIM_GUIDES)){
   assert.equal(g.length,6);assert.ok(g[0].length>40&&g[1].length>30&&g[2].length>20&&g[5].length>20);
   assert.equal(new Set(g[3]).size,3);assert.ok(g[4]>=0&&g[4]<3);
   assert.ok(!prompts.has(g[2]));prompts.add(g[2]);
   assert.equal(simulatorStatus(id),'unexplored');assert.equal(simulatorProgress(id),'Non exploré');
   recordSimulationExploration(id);assert.equal(simulatorStatus(id),'explored');assert.equal(simulatorProgress(id),'Exploré');
   assert.equal(challengeAnswer(id,-1),false);
   assert.equal(challengeAnswer(id,(g[4]+1)%3),false);assert.equal(state.simValidated.has(id),false);
   assert.equal(challengeAnswer(id,g[4]),true);assert.equal(state.simValidated.has(id),false);
   assert.equal(challengeAnswer(id,g[4]),false);assert.equal(challengeNext(id),true);
   assert.equal(challengeNext(id),false);
   const t=SIM_TRANSFER[id];assert.equal(t.length,4);assert.equal(t[1].length,3);assert.ok(t[1][t[2]]&&t[3].length>20);
   assert.equal(challengeAnswer(id,(t[2]+1)%3),false);assert.equal(state.simValidated.has(id),false);
   assert.equal(challengeAnswer(id,t[2]),true);assert.ok(state.simValidated.has(id)&&state.simExplored.has(id));
   assert.equal(simulatorStatus(id),'validated');assert.equal(simulatorProgress(id),'Validé');
   const badge={dataset:{}};updateSimStatus(badge,id);assert.equal(badge.dataset.simStatus,'validated');assert.equal(badge.textContent,'Validé');
 }
 assert.equal(state.simValidated.size,44);
 assert.equal(Object.keys(SIM_TRANSFER).length,44);
 for(let part=1;part<=7;part++){const p=simDomainProgress(part);assert.equal(p.total,p.validated);assert.equal(p.total,p.explored);}
 delete challengeRuns.architecture;restoreChallengeRuns({architecture:{stage:1,choice:SIM_TRANSFER.architecture[2],ok:false},bogus:{stage:1}});
 assert.equal(challengeRuns.architecture.ok,true);assert.equal(challengeRuns.bogus,undefined);
 restoreChallengeRuns({architecture:{stage:9}});assert.equal(challengeRuns.architecture.stage,1);
 assert.equal(DIAGNOSTIC_MISSIONS.length,7);
 assert.equal(new Set(DIAGNOSTIC_MISSIONS.map(m=>m.id)).size,7);
 const parts=new Set();
 for(const m of DIAGNOSTIC_MISSIONS){
   assert.equal(m.steps.length,3);assert.ok(m.result.length>60);
   const domain=new Set(m.steps.map(s=>SIMULATORS.find(x=>x.id===s[0]).part));assert.ok(domain.size>=2);for(const d of domain)parts.add(d);
   for(const [i,s] of m.steps.entries()){
     assert.ok(s[2].length>20&&s[3].length>20);
     assert.equal(s[4].length,3);assert.ok(s[4].every(a=>a.length===2&&a[1].length>20));
     assert.equal(missionRun(m.id).step,i);
     assert.equal(missionNext(m.id),false);
     assert.equal(missionAnswer(m.id,-1),false);
     assert.equal(missionAnswer(m.id,(s[5]+1)%3),false);
     assert.equal(missionNext(m.id),false);
     assert.equal(missionAnswer(m.id,s[5]),true);
     assert.equal(missionAnswer(m.id,(s[5]+1)%3),false); // verrouille la décision confirmée
     assert.equal(missionNext(m.id),true);
   }
   assert.equal(missionRun(m.id).finished,true);assert.ok(state.missionDone.has(m.id));assert.equal(missionNext(m.id),false);
 }
 assert.equal(parts.size,7);assert.equal(state.missionDone.size,7);
 `,ctx);
 const meta=JSON.parse(read('courses/linux/course.json'));
 assert.equal(meta.diagnosticMissionCount,7);assert.equal(meta.simulatorChallengeCount,44);assert.equal(meta.simulatorChallengeQuestionCount,88);
});

check('Phase 3: verify the expected outcome of each challenge against independent model states',()=>{
 const ctx={window:{},assert,state:{simMode:'experiment',simExplored:new Set(),simValidated:new Set()},esc:s=>String(s??'')};
 for(const file of ['mechanisms','advanced','index','pedagogy'])runInNewContext(read('courses/linux/simulators/'+file+'.js'),ctx);
 runInNewContext(`
 const verified=new Set();
 const answer=(id,actual,expected)=>{assert.equal(actual,expected,id);const g=SIM_GUIDES[id];assert.ok(g[3][g[4]].includes(String(expected)),id+' expected answer text: '+g[3][g[4]]);verified.add(id);};
 const outcome=(id,actual,expected)=>{assert.deepEqual(actual,expected,id);verified.add(id);};
 answer('architecture',architectureSteps({mode:'call',operation:'read'})[2][0],'Entrée noyau');
 const rs=resourceFactory('light','one');resourceTick(rs);outcome('resources',rs.log[0].slice(1,3),['Application A','Application B']);
 outcome('privileges',privilegeResult('root','instruction').ok,false);
 answer('unix-composition',unixComposition(MEC_FACTORIES['unix-composition']()).groups.length,3);
 answer('pipes',pipeScenario('reverse').fd2,'terminal');
 answer('regex',regexResult({dataset:'status',pattern:'^2[0-9]{2}$'}).rows.filter(r=>r.match).length,2);
 answer('log-analysis',logPipeline({filter:'errors',group:'status'}).selected,5);
 answer('find-files',findResult({type:'f',pattern:'*.log',large:true}).matches.length,2);
 answer('text-tools',textTransform({tool:'xargs',mode:'nul'}).lines.length,3);
 const aw=awkResult({hour:'09',service:'all',group:'service'}).groups.web;answer('awk-aggregate',aw.sum/aw.n,100);
 const c=cutCount({delim:'semi',field:'1',only:'yes'});answer('cut-wc',c.bytes-c.chars,1);
 // shell pipeline : false returns 1, true returns 0, pipefail picks last nonzero; view must match.
 simState.shell={exported:true,quoted:true,pipefail:true,ran:true};outcome('shell',shellView().includes('1 (échec)'),true);
 answer('shell-expansion',expansionResult('variable','double').args.length,1);
 const sf=scriptTrace({mode:'all',missing:'b.txt',policy:'continue'});outcome('script-flow',[sf.some(x=>x[1]==='c.txt'),sf.at(-1)[0]],[true,'exit 1']);
 answer('bash-loops',loopTrace({kind:'until',limit:'3',increment:'yes'}).rows.at(-1)[1],4);
 const dbg=debugTrace({event:'int',trace:'yes',trap:'yes'});outcome('bash-debug',[dbg.status,dbg.cleaned],[130,true]);
 answer('cron-planner',cronSchedule(MEC_FACTORIES['cron-planner']()).length,20);
 const sc=newScheduler('rr',1);while(scheduleTick(sc)){}answer('process',sc.jobs[1].start-sc.jobs[1].arrival,0);
 const lc=newLifecycle();for(const a of ['fork','exec','exit'])lifecycleAction(lc,a);answer('lifecycle',lc.child.status,'ZOMBIE');
 const sy=advancedFactories.synchronization();for(const i of [0,1,0,1,0,1])syncStep(sy,i);answer('synchronization',sy.value,1);
 const dl=advancedFactories.deadlock();dl.order='same';for(let i=0;i<6;i++)for(const t of [0,1])deadlockStep(dl,t);outcome('deadlock',dl.threads.every(t=>t.done),true);
 const fd=advancedFactories['fd-inheritance']();for(const a of ['fork','parent-read','child-read'])fdAction(fd,a);outcome('fd-inheritance',[fd.offset,fd.log.at(-1).includes('→ B')],[2,true]);
 outcome('strace-reading',traceCalls({result:'denied',filter:'all'}).some(row=>row[1].includes('-1 EACCES')),true);
 const job=MEC_FACTORIES['job-control']();for(const a of ['fg-start','stop','bg'])jobAction(job,a);outcome('job-control',[job.status,job.place],['running','bg']);
 const fs=newFilesystem();for(const a of ['hard','sym','unlink'])fsAction(fs,a);outcome('filesystem',[fs.entries['copie.txt'].inode,Boolean(fs.entries[fs.entries.raccourci.target])],[41,false]);
 outcome('permissions',[maskedMode('666','027'),maskedMode('777','027')],['640','750']);
 outcome('paths',resolvePath({path:'link',traverse:false,mounted:true}).result.startsWith('EACCES'),true);
 const mp=advancedFactories['mount-persistence']();mp.kind='tmpfs';for(const a of ['mount','write','save','reboot'])mountAction(mp,a);outcome('mount-persistence',[mp.mounted,mp.content],[true,false]);
 outcome('pseudo-filesystems',pseudoRead({file:'proc-fd',alive:false,activity:'idle'})[1].includes('No such file'),true);
 const mt=MEC_FACTORIES['mount-errors']();for(const a of ['mount','open','unmount'])mountTroubleAction(mt,a);outcome('mount-errors',mt.msg.startsWith('EBUSY'),true);
 const mm=newMemory('lru',3);for(const n of [0,1,2,0,3,0])accessPage(mm,n*256);answer('memory',mm.faults,4);
 const as=advancedFactories['address-space']();for(const a of ['call','malloc','malloc','free','return'])addressAction(as,a);outcome('address-space',[as.frames.length,as.allocations.length*4],[0,4]);
 outcome('observatory',Object.values(observationScenarios)[2].answer,'io');
 const cow=advancedFactories.cow();for(const a of ['fork','child-write','parent-write'])cowAction(cow,a);answer('cow',cow.copies,1);
 const ca=MEC_FACTORIES['page-cache-swap']();for(let i=0;i<4;i++)cacheAction(ca,'alloc');cacheAction(ca,'observe');outcome('page-cache-swap',[ca.swap,ca.so],[1,0]);
 const la=MEC_FACTORIES['load-average']();la.ready='1';la.blocked='6';for(let i=0;i<5;i++)loadTick(la);outcome('load-average',[Math.round(la.avg[0]),la.log.at(-1)[3]],[7,25]);
 const sys=MEC_FACTORIES['sysctl-parameters']();sys.auth='yes';sysctlAction(sys,'write');sysctlAction(sys,'boot');answer('sysctl-parameters',sys.active,60);
 outcome('network',networkStages[networkStages.findIndex(x=>x[0]==='ROUTAGE')+1][0],'INTERFACE');
 simState.containers={namespace:false,limited:true,selected:'A'};outcome('containers',containerView().includes('PID 4201')&&containerView().includes('50%'),true);
 answer('virtualization',virtualizationImpact('vm',3,'kernel').filter(Boolean).length,1);
 const svc=advancedFactories.services();serviceAction(svc,'enable');svc.config='bad';serviceAction(svc,'boot');outcome('services',[svc.status,svc.enabled],['failed',true]);
 const ssh=MEC_FACTORIES['ssh-session']();ssh.host='changed';outcome('ssh-session',sshStages(ssh).at(-1)[0],'Identité du serveur');
 const dc=MEC_FACTORIES['docker-lifecycle']();for(const a of ['pull','create','start','write','stop','rm'])dockerAction(dc,a);outcome('docker-lifecycle',[dc.image,dc.data,dc.status],[true,false,'absent']);
 const em=MEC_FACTORIES['embedded-linux']();const small=embeddedResult(em).ok;em.utils='full';outcome('embedded-linux',[small,embeddedResult(em).ok],[true,false]);
 assert.equal(verified.size,44);
 `,ctx);
});

check('Phase 4: guided missions and seven application workshops validate simulated evidence independently',()=>{
 const ctx={window:{},assert,TextEncoder,save:()=>{},render:()=>{}};
 const sources=['courses/linux/terminal/fs.js','courses/linux/labs/data.js','courses/linux/terminal/engine.js','courses/linux/labs/projects.js','courses/linux/labs/engine.js'].map(read).join('\n');
 runInNewContext(sources+`
 const initialFS=window.ECE_LINUX_INITIAL_FS;
 const state={fs:JSON.parse(JSON.stringify(initialFS)),cwd:'/home/student',history:[],lab:0,labDone:new Set(),labStarted:new Set(),labProjectDone:new Set()};
 const before=JSON.stringify(state.fs);
 assert.equal(LAB_PROJECTS.length,7);
 for(let i=0;i<LABS.length;i++){
  state.lab=i;
  submitLab('echo "synthetic output"');
  assert.equal(guidedRun(i).step,0);
  for(const [j,s] of LABS[i].steps.entries()){
   submitLab(s[1]);assert.equal(guidedRun(i).step,j+1,'guided P'+(i+1)+' '+s[1]+' '+guidedRun(i).log);
  }
  assert.equal(state.labDone.has(i),true);
  assert.equal(projectRun(i).step,0);
  const p=LAB_PROJECTS[i];
  for(const [j,s] of p.steps.entries()){
   submitLabProject(s[3]);assert.equal(projectRun(i).step,j+1,'atelier P'+(i+1)+' '+s[3]+' '+projectRun(i).log);
  }
  assert.equal(state.labProjectDone.has(i),false);
  assert.equal(answerLabProject(i,(p.correct+1)%3),false);
  assert.equal(answerLabProject(i,p.correct),true);
  assert.equal(state.labProjectDone.has(i),true);
  assert.equal(JSON.stringify(state.fs),before);
  assert.equal(state.cwd,'/home/student');
  assert.equal(state.history.length,0);
 }
 const snapshots=JSON.parse(JSON.stringify({guidedRuns,projectRuns}));
 for(const runs of [guidedRuns,projectRuns])for(const id of Object.keys(runs))delete runs[id];
 restoreGuidedRuns(snapshots.guidedRuns);restoreProjectRuns(snapshots.projectRuns);
 assert.equal(guidedRun(0).step,LABS[0].steps.length);
 assert.equal(projectRun(6).choice,LAB_PROJECTS[6].correct);
 resetLabProject(6);assert.equal(projectRun(6).step,0);assert.equal(state.labProjectDone.has(6),true);
 `,ctx);
});

check('Phase 4.2: 14 independent diagnostics, all proof variants, scripts, decisions and persistence',()=>{
 const ctx={window:{},assert,TextEncoder,save:()=>{},render:()=>{}};
 const sources=['courses/linux/concepts/data.js','courses/linux/terminal/fs.js','courses/linux/labs/data.js','courses/linux/terminal/engine.js','courses/linux/labs/projects.js','courses/linux/labs/engine.js','courses/linux/labs/cases-data.js','courses/linux/labs/cases.js'].map(read).join('\n');
 runInNewContext(sources+`
 const initialFS=window.ECE_LINUX_INITIAL_FS;
 const state={fs:JSON.parse(JSON.stringify(initialFS)),cwd:'/home/student',history:[],labCase:LAB_CASES[0].id,labCaseDone:new Set()};
 const before=JSON.stringify(state.fs);
 assert.equal(LAB_CASES.length,14);
 assert.equal(new Set(LAB_CASES.map(c=>c.id)).size,14);
 assert.equal(LAB_CASES.reduce((n,c)=>n+c.goals.length,0),42);
 assert.equal(LAB_CASES.reduce((n,c)=>n+c.conclusions.length,0),28);
 assert.equal(LAB_CASES.reduce((n,c)=>n+(c.script?.tests.length||0),0),12);
 for(let part=1;part<=7;part++)assert.equal(LAB_CASES.filter(c=>c.part===part).length,2);
 for(const c of LAB_CASES){
  assert.ok(c.refs.every(id=>window.ECE_CONCEPTS.some(x=>x.id===id)),c.id+' references');
  state.labCase=c.id;let r=caseRun(c.id);
  answerLabCase(0,c.conclusions[0].correct);assert.equal(r.answers[0],null);
  for(const cmd of ['echo fabricated proof','cat /data/diagnostic/missing.txt','rm -r /data/diagnostic','echo fake > /data/diagnostic/'+Object.keys(c.files)[0],'cat /data/diagnostic/'+Object.keys(c.files)[0]+'; echo fake'])submitLabCase(cmd);
  assert.equal(Object.keys(r.evidence).length,0,c.id+' fabricated evidence');
  assert.equal(JSON.stringify(r.fs[caseFilePath(Object.keys(c.files)[0])].text),JSON.stringify(Object.values(c.files)[0]));
  for(const [i,g] of [...c.goals.entries()].reverse()){
   if(g.script){
    runCaseScript('echo OK');assert.equal(r.evidence[i],undefined);
    assert.ok(!checkCaseScript(c.script,c.script.reference.replace('exit 1','exit 0')).passed,c.id+' wrong exit');
    runCaseScript(c.script.reference);assert.ok(r.scriptResult.passed,c.id+' script '+JSON.stringify(r.scriptResult));
   }else{
    for(const cmd of g.commands){
     delete r.evidence[i];submitLabCase(cmd);
     assert.ok(r.evidence[i],c.id+' '+cmd+' : '+r.log);
    }
   }
   assert.ok(r.evidence[i],c.id+' proof '+i);
  }
  revealCaseHint(0);revealCaseHint(0);assert.equal(r.hints.length,1);
  assert.equal(caseAllEvidence(c,r),true);
  assert.equal(state.labCaseDone.has(c.id),false);
  c.conclusions.forEach((q,i)=>{answerLabCase(i,(q.correct+1)%3);assert.equal(state.labCaseDone.has(c.id),false);answerLabCase(i,q.correct)});
  assert.equal(caseCompleted(c,r),true);assert.equal(state.labCaseDone.has(c.id),true);
  assert.equal(JSON.stringify(state.fs),before);
  r.note='Notes d’essai'; 
 }
 const snapshot=JSON.parse(JSON.stringify(caseRuns));for(const id of Object.keys(caseRuns))delete caseRuns[id];
 restoreCaseRuns(snapshot);
 for(const c of LAB_CASES){assert.equal(caseCompleted(c,caseRun(c.id)),true,c.id+' resume');assert.equal(caseRun(c.id).note,'Notes d’essai');}
 assert.equal(state.labCaseDone.size,14);
 state.labCase=LAB_CASES[0].id;resetLabCase();assert.equal(Object.keys(caseRun(state.labCase).evidence).length,0);assert.equal(state.labCaseDone.size,14);
 const mem=labCaseById('p3-seuil').script;
 assert.equal(checkCaseScript(mem,mem.reference.replace('-lt','-le')).passed,false);
 assert.equal(checkCaseScript(mem,mem.reference.replace('then','then;')).passed,false);
 assert.equal(checkCaseScript(mem,mem.reference.replace(/then\\s+echo/,'thenecho')).passed,false);
 assert.equal(checkCaseScript(mem,'if test 512 -gt "$1"; then echo ALERTE; exit 1; else echo OK; exit 0; fi').passed,true);
 assert.equal(execute('grep NOM_ABSENT /var/log/app.log').status,1);
 assert.equal(execute('grep -c NOM_ABSENT /var/log/app.log').out.trim(),'0');
 `,ctx);
});

check('Phase 4.3: reference commands and Bash cases agree with Linux utilities',()=>{
 const r=spawnSync(process.execPath,['tests/lab-scientific.test.mjs'],{encoding:'utf8',timeout:30000});
 assert.equal(r.status,0,r.stderr||r.stdout);console.log(r.stdout.trim());
});

check('Phase 5.5–5.8: dated evidence, intervals, calendar capacity, resume and invalid records',()=>{
 const ctx={window:{}};runInNewContext(read('js/revision.js'),ctx);const r=ctx.window.ECE_REVISION;
 const qs=Array.from({length:12},(_,i)=>({id:'q'+i,part:i<10?1:2,concept:i<10?'a':'b',level:i%2?'Appliquer':'Comprendre',type:'QCU',options:['a','b'],correct:[0]}));
 const date=s=>new Date(s+'T12:00:00');
 const session=(id,score,mode='targeted')=>({mode,questionIds:[id],evidence:[{id,score}]});
 const rec={};r.ingest(rec,session('q0',0.5),qs,date('2026-03-28'));assert.equal(rec.q0.due,'2026-03-29');
 r.ingest(rec,session('q0',1,'review'),qs,date('2026-03-29'));assert.equal(rec.q0.due,'2026-03-30');
 r.ingest(rec,session('q0',1,'review'),qs,date('2026-03-30'));assert.equal(rec.q0.due,'2026-04-02');
 r.ingest(rec,session('q0',1),qs,date('2026-03-31'));assert.equal(rec.q0.due,'2026-04-02','early success does not postpone');
 r.ingest(rec,session('q0',1,'review'),qs,date('2026-04-02'));assert.equal(rec.q0.due,'2026-04-09');
 r.ingest(rec,session('q0',1,'review'),qs,date('2026-04-09'));assert.equal(rec.q0.due,'2026-04-23');
 r.ingest(rec,session('q0',1,'review'),qs,date('2026-04-23'));assert.equal(rec.q0.due,'2026-05-23');
 r.ingest(rec,session('q0',1,'review'),qs,date('2026-05-23'));assert.equal(rec.q0.due,'2026-06-22');
 r.ingest(rec,session('q0',1,'guided'),qs,date('2026-06-01'));assert.equal(rec.q0.stage,0);assert.equal(rec.q0.due,'2026-06-02');assert.equal(rec.q0.independent,false);
 r.ingest(rec,session('q0',0,'review'),qs,date('2026-06-02'));assert.equal(rec.q0.stage,0);assert.equal(rec.q0.score,0);
 const old=[{...session('q0',0),date:'2026-06-01T12:00:00'},{...session('q1',1),date:'invalid'},{mode:'exam',questionIds:['q2'],points:0,total:1,date:'2026-06-01T12:00:00'}];
 const migrated=r.restoreRecords(null,old,qs,date('2026-06-02'));assert.deepEqual(Object.keys(migrated),['q0']);
 const restored=r.restoreRecords({version:1,records:{...migrated,q1:{score:4},unknown:migrated.q0}},old,qs,date('2026-06-02'));assert.deepEqual(Object.keys(restored),['q0']);
 for(let i=0;i<qs.length;i++)r.ingest(rec,session(qs[i].id,i%2===0?0:1),qs,date('2026-06-02'));
 r.ingest(rec,{mode:'targeted',questionIds:['q1'],evidence:[{id:'q3',score:0},{id:'q1',score:5}]},qs,date('2026-06-03'));assert.equal(rec.q3.score,1);
 const plan=r.plan(rec,qs,{part:1,capacity:5},'2026-06-03');assert.equal(plan.due,10);assert.equal(plan.days.length,7);assert.equal(plan.days[0].ids.length,5);assert.equal(plan.days[1].ids.length,5);assert.equal(plan.scheduled,10);assert.equal(new Set(plan.days.flatMap(d=>d.ids)).size,10);assert.ok(plan.days[0].ids.every(id=>rec[id].score===0));
 assert.equal(r.plan(rec,qs,{part:2,capacity:5},'2026-06-03').due,2);
 const concepts=[{id:'a',part:1,title:'A'},{id:'b',part:2,title:'B'}];const map=r.map(concepts,qs,rec,new Set(['a']));assert.equal(map[0].answered,10);assert.equal(map[0].review,5);assert.equal(map[0].full,5);assert.equal(map[0].levels[0].answered,5);assert.equal(map[1].studied,false);
 const s={mode:'targeted',part:1,index:1,questions:qs.slice(0,3),orders:{q0:[1,0],q1:[0,1],q2:[1,0]},responses:{q0:[0]},deadline:null,draft:[1],finished:false};
 const snap=r.snapshot(s);const back=r.restoreSession(snap,qs);assert.equal(back.index,1);assert.deepEqual(Array.from(back.orders.q0),[1,0]);assert.deepEqual(Array.from(back.responses.q0),[0]);assert.deepEqual(Array.from(back.draft),[1]);
 assert.equal(r.restoreSession({...snap,questionIds:['q0','q0']},qs),null);assert.equal(r.restoreSession({...snap,orders:{...snap.orders,q1:[0,0]}},qs),null);assert.equal(r.restoreSession({...snap,responses:{q0:[99]}},qs),null);assert.equal(r.restoreSession({...snap,responses:{}},qs),null);assert.equal(r.snapshot({...s,finished:true}),null);
 const rc={id:'rc',part:1,concept:'a',type:'RC',options:[],correct:['pwd']};const short=r.restoreSession({version:1,mode:'guided',part:1,index:0,questionIds:['rc'],orders:{rc:[]},responses:{},deadline:null,draft:'pwd'},[rc]);assert.equal(short.draft,'pwd');
});

check('Consolidation finale : terminal Linux comparatif, fichiers, stockage et polices ECE',()=>{
 const r=spawnSync(process.execPath,['tests/consolidation.test.mjs'],{encoding:'utf8',timeout:30000});
 assert.equal(r.status,0,r.stderr||r.stdout);console.log(r.stdout.trim());
});

check('Entraînement : présentation exclusivement formative, sans référence externe aux examens',()=>{
 const ui=read('components/enrichment.js');
 assert.match(ui,/Vérifie ta compréhension des concepts Linux, applique tes connaissances à des situations concrètes et identifie les notions à retravailler/);
 assert.ok(ui.includes('${PRACTICE.length} questions originales · ${PARTS.length} domaines d’apprentissage · 3 modes d’entraînement'));
 assert.match(ui,/ne constituent pas une note officielle/);
 assert.doesNotMatch(ui,/moodle|question[-_ ]bank/i);
});
