import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { chromium } from 'playwright';

const root = resolve('.');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.ttf': 'font/ttf' };
const server = createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
      .replace(/^\/(?:ece-learn-preview|ece-learn)\//, '/');
    const file = resolve(root, '.' + (path.endsWith('/') ? path + 'index.html' : path));
    if (file !== root && !file.startsWith(root + sep)) throw Error('Invalid path');
    const ext = file.slice(file.lastIndexOf('.'));
    const bytes = await readFile(file);
    res.writeHead(200, { 'Content-Type': mime[ext] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(bytes);
  } catch {
    res.writeHead(404);
    res.end('Not found');
  }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const address = server.address();
const base = `http://127.0.0.1:${address.port}/ece-learn-preview/`;
let browser;
try {
  browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_EXECUTABLE ? {executablePath: process.env.CHROMIUM_EXECUTABLE} : {}) });
  // Recette graphique : les mêmes composants sont mesurés à six largeurs.
  const layoutRoutes=[
    ['home',"Linux s'apprend"],['concepts','Bibliothèque Linux'],['catalog','Bibliothèque Linux'],
    ['sim','Simulateurs Linux'],['terminal','Expérimente sans risque'],['bash','Écris. Exécute. Observe'],
    ['labs','Laboratoires Linux'],['practice','Entraînement Linux'],['progress','Ma progression Linux']
  ];
  const detailRoutes=[
    ['concept&concept=C-P1-01','Rôle du système'],['learn&notion=12',''],
    ['sim&simulateur=architecture','Architecture Linux'],['lab&lab=1','Enquête'],
    ['labproject&lab=1',''],['labcases&domaine=1',''],['labcase&case=p2-http','Pic d’erreurs'],
    ['missions&mission=boot-service','Missions de diagnostic'],['progress&onglet=domaines','Ma progression Linux'],
    ['progress&onglet=competences','Ma progression Linux'],['progress&onglet=revisions','Ma progression Linux']
  ];
  const layoutPage=await browser.newPage();
  for(const width of [320,390,768,1024,1366,1920]){
    await layoutPage.setViewportSize({width,height:900});
    const routes=width===390||width===1366?[...layoutRoutes,...detailRoutes]:layoutRoutes;
    for(const [route,title] of routes){
      await layoutPage.goto(base+'linux/?view='+route,{waitUntil:'load'});
      await layoutPage.locator('#app .hero h1').first().waitFor();
      await layoutPage.evaluate(()=>document.fonts.ready);
      const measured=await layoutPage.evaluate(()=>{
        const hero=document.querySelector('#app .hero'),h=hero.querySelector('h1'),a=getComputedStyle(hero),b=getComputedStyle(h);
        const box=hero.getBoundingClientRect(),hr=h.getBoundingClientRect(),app=document.querySelector('#app').getBoundingClientRect();
        const inside=el=>{const r=el.getBoundingClientRect();return r.width>0&&r.left>=box.left-1&&r.right<=box.right+1&&r.top>=box.top-1&&r.bottom<=box.bottom+1};
        const controls=[...hero.querySelectorAll('button,select,input')].filter(e=>e.getBoundingClientRect().height>0);
        const selects=[...document.querySelectorAll('.collection-filters :is(input,select),.sim-catalog-filter select,.case-filter select,.practice-fields select,.revision-field select')].filter(e=>e.getBoundingClientRect().height>0);
        const firstHeadings=[...document.querySelectorAll('#app .card>:is(h2,h3):first-child')].filter(e=>e.getBoundingClientRect().height>0);
        return {title:h.textContent.trim(),padding:[a.paddingTop,a.paddingRight,a.paddingBottom,a.paddingLeft],marginBottom:a.marginBottom,
          titleMargin:[b.marginTop,b.marginBottom],hasSurtitre:h.previousElementSibling?.classList.contains('eyebrow')??false,
          heroHeight:Math.round(box.height),titleY:Math.round(hr.top-box.top),
          controls:controls.every(inside),aligned:box.left>=app.left-1&&box.right<=app.right+1,
          documentFits:document.documentElement.scrollWidth<=innerWidth+2,
          minControl:selects.length?Math.min(...selects.map(e=>e.getBoundingClientRect().height)):null,
          firstHeadings:firstHeadings.map(e=>({label:e.textContent.trim().slice(0,40),margin:getComputedStyle(e).marginTop})),
          titleFits:hr.width<=box.width};
      });
      const name=width+'px '+route;
      if(title)assert.ok(measured.title.startsWith(title),name+': correct view '+measured.title);
      if(route==='practice'){
        const banner=layoutPage.locator('#app .hero').first();
        const paragraphs=await banner.locator('p').allTextContents();
        assert.deepEqual(paragraphs,[
          'Vérifie ta compréhension des concepts Linux, applique tes connaissances à des situations concrètes et identifie les notions à retravailler.',
          '490 questions originales · 7 domaines d’apprentissage · 3 modes d’entraînement',
          'Les résultats sont formatifs et ne constituent pas une note officielle.'
        ],name+': formative banner content');
        assert.equal(await layoutPage.locator('[data-practice-mode]').count(),3,name+': consistent mode count');
        assert.ok(await banner.locator('p').evaluateAll(ps=>ps.every(p=>{
          const b=p.closest('.hero').getBoundingClientRect(),r=p.getBoundingClientRect();
          return r.top>=b.top&&r.bottom<=b.bottom&&r.left>=b.left&&r.right<=b.right;
        })),name+': all banner paragraphs fit');
      }
      assert.deepEqual(measured.padding,width<=480?['20px','16px','20px','16px']:width<=900?['24px','20px','24px','20px']:['36px','36px','36px','36px'],name+': hero padding');
      assert.equal(measured.marginBottom,width<=900?'20px':'24px',name+': section spacing');
      assert.deepEqual(measured.titleMargin,[measured.hasSurtitre?'10px':'0px','16px'],name+': title margins');
      assert.ok(measured.controls&&measured.aligned&&measured.documentFits&&measured.titleFits,name+': hero and controls fit '+JSON.stringify(measured));
      if(measured.minControl!==null)assert.ok(measured.minControl>=(width<=480?44:48)-.5,name+': catalogue/form controls size');
      if(['practice','terminal','bash'].includes(route))assert.ok(measured.firstHeadings.every(x=>x.margin==='0px'),name+': no redundant heading margin');
      if(width===1366&&layoutRoutes.some(r=>r[0]===route)){
        // Anciennes seules règles du bandeau (comparaison isolée, pas un ancien site complet).
        const old=await layoutPage.addStyleTag({content:'#app .hero{padding:46px;margin-bottom:22px}#app .sim-hero,#app .lab-hero{padding-bottom:24px}#app .hero>h1{margin:10px 0 18px}#app .hero>p:last-child{margin-bottom:14px}'});
        const oldHeight=await layoutPage.locator('#app .hero').first().evaluate(e=>Math.round(e.getBoundingClientRect().height));
        await old.evaluate(e=>e.remove());
        assert.ok(measured.heroHeight<=oldHeight,name+': compact banner ('+oldHeight+' → '+measured.heroHeight+')');
        console.log('VISUAL '+name+': bandeau '+oldHeight+' → '+measured.heroHeight+' px (comparaison isolée des marges), titre à '+measured.titleY+' px');
      }
    }
    console.log('PASS visual layout: '+width+'px ('+routes.length+' routes)');
  }
  await layoutPage.close();
  for (const [label, viewport] of [
    ['desktop', { width: 1366, height: 768 }],
    ['mobile', { width: 390, height: 844 }]
  ]) {
    const page = await browser.newPage({ viewport });
    const errors = [];
    const failedAssets = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => {
      if (response.status() >= 400 && new URL(response.url()).origin === new URL(base).origin) {
        failedAssets.push(`${response.status()} ${response.url()}`);
      }
    });
    await page.goto(base, { waitUntil: 'load' });
    assert.equal(await page.evaluate(async () => {await document.fonts.ready;return [...document.fonts].some(f=>f.family==='Funnel Display'&&f.status==='loaded')&&[...document.fonts].some(f=>f.family==='Funnel Sans'&&f.status==='loaded')}),true,label+': authentic ECE fonts loaded');
    assert.equal(await page.locator('#courses .course').count(), 0, `${label}: no courses before level selection`);
    for (const level of ['ING1', 'ING2']) {
      await page.locator('#level').selectOption(level);
      assert.equal(await page.locator('#courses .course').count(), 0, `${label}: no unassigned courses for ${level}`);
      assert.match(await page.locator('#course-message').innerText(), /Aucun cours/, `${label}: empty state for ${level}`);
    }
    await page.locator('#level').selectOption('ING3');
    assert.equal(await page.locator('#courses .course').count(), 1, `${label}: only ING3 Linux course`);
    assert.equal(await page.locator('#courses a').count(), 1, `${label}: Linux is linked`);
    await page.reload({ waitUntil: 'load' });
    assert.equal(await page.locator('#level').inputValue(), 'ING3', `${label}: selected level persists`);
    assert.equal(await page.locator('#courses a').count(), 1, `${label}: Linux remains visible after reload`);
    await page.locator('#courses a').click();
    assert.ok(page.url().includes('/linux/'), `${label}: Linux course URL`);
    assert.equal(await page.locator('a.back-to-portal').count(), 1, `${label}: back-to-portal link exists`);
    assert.equal(await page.locator('a.back-to-portal').getAttribute('href'), '../', `${label}: relative portal path`);
    await page.locator('a.back-to-portal').click();
    assert.equal(new URL(page.url()).pathname, '/ece-learn-preview/', `${label}: return to portal`);
    // Wait for the portal's script to restore the saved level, not just for navigation commit.
    await page.waitForFunction(() => document.querySelector('#level')?.value === 'ING3');
    assert.equal(await page.locator('#level').inputValue(), 'ING3', `${label}: level preserved on return`);
    await page.locator('#courses a').click();

    await page.waitForFunction(() => document.querySelector('#app')?.textContent?.trim().length > 100, null, { timeout: 10000 });
    assert.ok((await page.locator('#nav').innerText()).trim().length > 0, `${label}: navigation empty`);
    assert.ok((await page.locator('#domains').innerText()).trim().length > 0, `${label}: domains empty`);
    assert.ok((await page.locator('#app').innerText()).trim().length > 100, `${label}: content empty`);
    // Tableau de bord : quatre cartes, compteurs homogènes et destinations distinctes.
    const dashboard = page.locator('.home-dashboard');
    assert.equal(await dashboard.locator('.dashboard-card').count(),4);
    assert.deepEqual(await dashboard.locator('.dashboard-value').allTextContents(),['0/42','0/79','0/7','490']);
    assert.deepEqual(await dashboard.locator('h3').allTextContents(),['Fiches conceptuelles étudiées','Fiches pratiques validées','Laboratoires réussis','Questions disponibles']);
    assert.equal(await dashboard.locator('[role="progressbar"]').count(),3);
    assert.match(await dashboard.locator('[data-dashboard="practice"]').innerText(),/0 session terminée/);
    const positions=await dashboard.locator('.dashboard-card').evaluateAll(cards=>cards.map(c=>({top:c.offsetTop,height:c.offsetHeight})));
    if(label==='desktop'){
      assert.equal(new Set(positions.map(c=>c.top)).size,1,`${label}: four cards in one row`);
      assert.equal(new Set(positions.map(c=>c.height)).size,1,`${label}: equal card heights`);
    }else assert.equal(new Set(positions.map(c=>c.top)).size,4,`${label}: four stacked cards`);
    assert.ok(await dashboard.evaluate(el=>el.scrollWidth<=el.clientWidth+1),`${label}: dashboard fits viewport`);
    assert.match((await page.locator('#status').innerText()).replace(/\s+/g,' '),/0\/42 fiches conceptuelles.*0\/79 fiches pratiques.*0\/7 laboratoires réussis.*0 XP/);
    for(const id of ['concepts','catalog','labs','practice']){
      await dashboard.locator('[data-dashboard="'+id+'"] button').click();
      assert.equal(await page.evaluate(()=>state.view),id,`${label}: dashboard ${id} destination`);
      await page.waitForFunction(()=>window.scrollY===0&&document.querySelector('.main').scrollTop===0);
      await page.goBack();
      assert.equal(await page.evaluate(()=>state.view),'home');
    }
    assert.deepEqual(errors, [], `${label}: JavaScript errors`);
    assert.deepEqual(failedAssets, [], `${label}: missing files`);
    const key = await page.evaluate(() => {
      localStorage.setItem('ece_learn_preview_linux_progress_2026', JSON.stringify({ done: [] }));
      return localStorage.getItem('ece_learn_preview_linux_progress_2026');
    });
    assert.ok(key, `${label}: preview storage unavailable`);
    await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => document.querySelector('#app')?.textContent?.trim().length > 100, null, { timeout: 10000 });
    assert.deepEqual(errors, [], `${label}: errors after reload`);
    // A direct lesson link must survive refresh and preserve the Preview storage key.
    await page.goto(base + 'linux/?view=learn&notion=12', { waitUntil: 'load' });
    await page.waitForFunction(() => document.querySelector('#app')?.textContent?.trim().length > 100);
    assert.equal(await page.evaluate(() => state.view), 'learn', `${label}: direct lesson view`);
    assert.equal(await page.evaluate(() => state.active), 11, `${label}: direct lesson index`);
    await page.evaluate(() => window.ECE_STORAGE.save({ done: [11], labDone: [0], labStarted: [], attempts: {}, fs: {} }));
    await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => document.querySelector('#app')?.textContent?.trim().length > 100);
    assert.equal(await page.evaluate(() => state.view), 'learn', `${label}: lesson after refresh`);
    assert.equal(await page.evaluate(() => state.active), 11, `${label}: lesson index after refresh`);
    assert.equal(await page.evaluate(() => state.done.has(11)), true, `${label}: completed notion persists`);
    assert.equal(await page.evaluate(() => state.labDone.has(0)), true, `${label}: completed lab persists`);
    assert.deepEqual(errors, [], `${label}: errors after deep link refresh`);
    await page.goto(base + 'linux/?view=lab&lab=1', { waitUntil: 'load' });
    await page.waitForFunction(() => document.querySelector('#app')?.textContent?.trim().length > 100);
    assert.equal(await page.evaluate(() => state.view), 'lab', `${label}: direct lab view`);
    assert.equal(await page.evaluate(() => state.lab), 0, `${label}: direct lab index`);
    assert.deepEqual(failedAssets, [], `${label}: missing assets on direct links`);
    // Vérifier les liens générés par la navigation et l'historique navigateur.
    await page.evaluate(() => goto('catalog'));
    assert.equal(new URL(page.url()).searchParams.get('view'), 'catalog', `${label}: catalog URL`);
    await page.evaluate(() => goto('progress'));
    assert.equal(new URL(page.url()).searchParams.get('view'), 'progress', `${label}: progress URL`);
    await page.goBack({ waitUntil: 'load' });
    assert.equal(await page.evaluate(() => state.view), 'catalog', `${label}: back restores catalog`);
    await page.goForward({ waitUntil: 'load' });
    assert.equal(await page.evaluate(() => state.view), 'progress', `${label}: forward restores progress`);
    assert.equal(await page.evaluate(() => state.done.has(11)), true, `${label}: navigation keeps notion progress`);
    assert.equal(await page.evaluate(() => state.labDone.has(0)), true, `${label}: navigation keeps lab progress`);
    assert.deepEqual(errors, [], `${label}: history navigation JavaScript errors`);
    // Bibliothèque unique : l'entrée de navigation ouvre les concepts, les anciennes URLs sont conservées.
    await page.goto(base+'linux/',{waitUntil:'load'});
    assert.deepEqual(await page.locator('.home-dashboard .dashboard-value').allTextContents(),['0/42','1/79','1/7','490']);
    assert.equal(await page.locator('#nav [data-nav="library"]').count(),1);
    assert.deepEqual(await page.locator('#nav [data-nav]').evaluateAll(nodes=>nodes.map(n=>n.dataset.nav)),['home','library','sim','terminal','bash','labs','practice','progress'],label+': pedagogical menu order');
    assert.equal(await page.locator('#nav [data-nav="concepts"],#nav [data-nav="catalog"]').count(),0);
    await page.locator('#nav [data-nav="library"]').click();
    assert.equal(await page.locator('#app h1').innerText(),'Bibliothèque Linux');
    assert.deepEqual(await page.locator('#app h1').evaluate(el=>{const s=getComputedStyle(el);return [s.marginTop,s.marginBottom];}),['0px','16px'],label+': library title uses shared hero margins');
    assert.equal(await page.locator('.library-description').innerText(),'Comprendre les principes fondamentaux et les mécanismes de fonctionnement de Linux.');
    assert.match(await page.locator('.library-summary').innerText(),/121 fiches pédagogiques/);
    assert.equal(await page.locator('[data-collection-tab="concepts"]').getAttribute('aria-pressed'),'true');
    assert.equal(await page.locator('#cards > article').count(),42);
    assert.deepEqual(await page.locator('.library-tabs button > span:first-child').allTextContents(),['Fiches conceptuelles','Fiches pratiques']);
    assert.equal(await page.locator('#nav [data-nav="library"]').getAttribute('aria-current'),'page');
    assert.ok(await page.locator('.library-tabs').evaluate(el=>el.scrollWidth<=el.clientWidth+1), `${label}: library tabs fit the viewport`);
    await page.locator('[data-collection-tab="catalog"]').click();
    assert.equal(await page.locator('#app h1').innerText(),'Bibliothèque Linux');
    assert.deepEqual(await page.locator('#app h1').evaluate(el=>{const s=getComputedStyle(el);return [s.marginTop,s.marginBottom];}),['0px','16px'],label+': library title uses shared hero margins');
    assert.equal(await page.locator('.library-description').innerText(),'Mettre en pratique les concepts étudiés à travers des commandes, des outils et des exercices guidés.');
    assert.equal(await page.locator('[data-collection-tab="catalog"]').getAttribute('aria-pressed'),'true');
    assert.equal(await page.locator('#cards > article').count(),79);
    // Les lignes de code et les actions partagent la géométrie de chaque rangée.
    // Les commandes longues restent entières, sans troncature ni débordement.
    const verifyPracticalAlignment = async () => {
      const cards = await page.locator('#cards > article').evaluateAll(elements=>elements.map(card=>{
        const code=card.querySelector('.code'), action=card.querySelector('.actions'),button=action.querySelector('button');
        const c=card.getBoundingClientRect(), r=code.getBoundingClientRect(), b=button.getBoundingClientRect();
        return {top:c.top, bottom:c.bottom, codeTop:r.top,codeBottom:r.bottom,buttonTop:b.top,buttonBottom:b.bottom,
          gap:b.top-r.bottom,overflow:code.scrollWidth>code.clientWidth+1,clipped:code.scrollHeight>code.clientHeight+1};
      }));
      assert.ok(cards.length>0, `${label}: practical cards visible`);
      const rows=new Map();
      for(const c of cards){
        const row=[...rows.keys()].find(top=>Math.abs(top-c.top)<1)??c.top;
        if(!rows.has(row))rows.set(row,[]);
        rows.get(row).push(c);
        assert.ok(c.gap>=11,`${label}: visible gap after example (${c.gap})`);
        assert.ok(!c.overflow&&!c.clipped,`${label}: complete command text`);
        assert.ok(c.buttonBottom<c.bottom,`${label}: action stays inside card`);
      }
      for(const row of rows.values()){
        for(const c of row)for(const position of ['bottom','codeTop','codeBottom','buttonTop','buttonBottom']){
          assert.ok(Math.abs(c[position]-row[0][position])<=1,`${label}: aligned ${position}`);
        }
      }
      return Math.max(...[...rows.values()].map(row=>row.length));
    };
    assert.ok(await verifyPracticalAlignment()>=(label==='desktop'?2:1));
    if(label==='desktop'){
      // Plusieurs colonnes (comme dans la capture enseignant) et commandes multilignes.
      await page.setViewportSize({width:1920,height:1080});
      assert.ok(await verifyPracticalAlignment()>=4);
      await page.setViewportSize(viewport);
    }

    await page.goBack();
    assert.equal(await page.locator('[data-collection-tab="concepts"]').getAttribute('aria-pressed'),'true');
    // Cohérence des filtres, recherches et navigation des deux collections.
    await page.goto(base + 'linux/?view=catalog&domaine=5', { waitUntil: 'load' });
    assert.equal(await page.locator('#domainselect').inputValue(), '4');
    assert.equal(await page.locator('#domainselect option').first().innerText(),'Tous les domaines');
    assert.match(await page.locator('#count').innerText(), /fiches pratiques/);
    assert.match(await page.locator('#search').getAttribute('placeholder'),/grep, chmod, ps/);
    assert.equal(await page.locator('[data-collection-tab="catalog"]').getAttribute('aria-pressed'),'true');
    await page.locator('#search').fill('chmod');
    assert.match(await page.locator('#cards').innerText(), /chmod/);
    await page.locator('[data-collection-tab="concepts"]').click();
    assert.equal(await page.locator('#search').inputValue(),'');
    assert.match(await page.locator('#search').getAttribute('placeholder'),/noyau, pagination, inode/);
    assert.equal(await page.locator('[data-collection-tab="concepts"]').getAttribute('aria-pressed'),'true');
    assert.equal(await page.locator('#nav [data-nav="library"]').getAttribute('aria-current'),'page');
    assert.equal(await page.locator('#domainselect').inputValue(),'4');
    assert.equal(await page.locator('#cards > article').count(),6);
    assert.equal(new URL(page.url()).searchParams.get('domaine'),'5');
    assert.equal(await page.locator('#domains [aria-current="true"]').getAttribute('data-domain'),'4');
    await page.locator('#domainselect').selectOption('5');
    await page.reload();
    assert.equal(await page.locator('#domainselect').inputValue(),'5');
    await page.locator('#search').fill('MEMOIRE');
    assert.ok(await page.locator('#cards > article').count()>0);
    await page.locator('#search').fill('inexistant-zzzz');
    assert.match(await page.locator('#cards').innerText(),/Aucune fiche/);
    if(label==='desktop')await page.locator('#domains [data-domain="6"]').click();
    else{await page.locator('#search').fill('');await page.locator('#domainselect').selectOption('6');}
    assert.equal(new URL(page.url()).searchParams.get('view'),'concepts');
    assert.equal(await page.locator('#domainselect').inputValue(),'6');
    assert.equal(await page.locator('#cards > article').count(),6);
    await page.locator('[data-collection-tab="catalog"]').click();
    assert.equal(await page.locator('#domainselect').inputValue(),'6');
    assert.deepEqual(errors, [], label+': cohérence des collections');
    // Phase 1 : navigation directe et réciproque, objectifs et sources du cours.
    await page.goto(base + 'linux/?view=learn&notion=3', {waitUntil:'load'});
    assert.match(await page.locator('#app').innerText(), /Objectif d’apprentissage/);
    assert.match(await page.locator('#app').innerText(), /Référence au cours/);
    await page.locator('[data-concept="C-P1-02"]').click();
    assert.match(await page.locator('#app').innerText(), /Points clés/);
    assert.match(await page.locator('#app').innerText(), /Ce qu’il faut observer/);
    assert.match(await page.locator('#app').innerText(), /Références au cours/);
    await page.locator('[data-learn="2"]').click();
    assert.equal(await page.evaluate(()=>state.active),2);
    assert.equal(await page.locator('#nav [data-nav="library"]').getAttribute('aria-current'),'page');
    await page.locator('#nav [data-nav="library"]').click();
    assert.equal(await page.locator('[data-collection-tab="catalog"]').getAttribute('aria-pressed'),'true');
    assert.equal(await page.locator('#domainselect').inputValue(),'0');
    await page.locator('[data-collection-tab="concepts"]').click();
    await page.locator('#cards [data-concept="C-P1-02"]').click();
    assert.equal(await page.locator('#nav [data-nav="library"]').getAttribute('aria-current'),'page');
    await page.locator('#app [data-nav="concepts"]').click();
    assert.equal(await page.locator('[data-collection-tab="concepts"]').getAttribute('aria-pressed'),'true');
    assert.equal(await page.locator('#domainselect').inputValue(),'0');
    await page.locator('#nav [data-nav="home"]').click();
    await page.locator('#app [data-concept-domain="0"]').click();
    assert.equal(await page.evaluate(()=>state.view), 'concepts');
    assert.equal(await page.locator('#domainselect').inputValue(), '0');
    assert.equal(await page.locator('#cards article').count(),6);
    // Enrichissement : concepts, persistance, quiz guidé et examen blanc.
    await page.goto(base + 'linux/?view=concept&concept=C-P6-02', { waitUntil: 'load' });
    assert.match(await page.locator('#app h1').innerText(), /Pagination et MMU/);
    await page.locator('[data-concept-done]').click();
    await page.reload();
    assert.equal(await page.evaluate(() => state.conceptDone.has('C-P6-02')), true);
    assert.match(await page.locator('#status').innerText(), /1\/42\s+fiches conceptuelles/);
    await page.locator('#nav [data-nav="progress"]').click();
    assert.match((await page.locator('.progress-overview').innerText()).replace(/\s+/g,' '),/1\/42 fiches conceptuelles étudiées/);
    await page.locator('[data-progress-tab="domaines"]').click();
    assert.equal(await page.locator('[aria-label="P6 fiches conceptuelles étudiées"]').getAttribute('aria-valuenow'),'1');
    await page.locator('#app [data-practical-domain="5"]').click();
    assert.equal(await page.locator('[data-collection-tab="catalog"]').getAttribute('aria-pressed'),'true');
    assert.equal(await page.locator('#domainselect').inputValue(),'5');
    await page.goBack(); // retour à Par domaine
    assert.equal(await page.locator('[data-progress-tab="domaines"]').getAttribute('aria-pressed'),'true');
    await page.goBack(); // retour à Vue d'ensemble
    assert.equal(await page.locator('[data-progress-tab="overview"]').getAttribute('aria-pressed'),'true');
    await page.goBack(); // retour à la fiche conceptuelle

    assert.equal(await page.evaluate(() => state.done.has(11)), true);
    await page.locator('[data-practice-concept]').click();
    assert.equal(await page.locator('#practice-concept').inputValue(),'C-P6-02');
    assert.match(await page.locator('#app').innerText(), /490 questions originales/);
    for(const filter of ['level','difficulty','type','duration']) assert.equal(await page.locator('#practice-'+filter).count(),0);
    await page.locator('[data-practice-start]').click();
    assert.ok(await page.locator('.practice-hint summary').isVisible());
    assert.ok(await page.evaluate(()=>practiceState.session.questions.every((q,i,a)=>i===0||cognitiveLevels.indexOf(a[i-1].level)<=cognitiveLevels.indexOf(q.level))));
    const question = await page.evaluate(() => practiceState.session.questions[0]);
    if(question.type==='RC') await page.locator('#practice-answer').fill(question.correct[0]);
    else for(const i of question.correct) await page.locator('input[name="practice-choice"][value="'+i+'"]').check();
    await page.locator('.practice-hint summary').click();
    assert.equal(await page.locator('.practice-hint').getAttribute('open'),'');
    if(question.type==='RC') assert.equal(await page.locator('#practice-answer').inputValue(),question.correct[0]);
    else assert.equal(await page.locator('input[name="practice-choice"]:checked').count(),question.correct.length);
    await page.locator('[data-practice-submit]').click();
    assert.match(await page.locator('#app').innerText(), /Réponse correcte/);
    assert.equal(await page.locator('.practice-hint').count(),0);
    page.once('dialog', d=>d.accept());
    await page.locator('[data-practice-stop]').click();
    assert.match(await page.locator('#app h1').innerText(), /Bilan/);
    await page.locator('[data-practice-new]').click();
    await page.locator('[data-practice-mode="targeted"]').click();
    for(const filter of ['level','difficulty','type','count']) assert.ok(await page.locator('#practice-'+filter).isVisible());
    assert.equal(await page.locator('#practice-duration').count(),0);
    await page.locator('#practice-part').selectOption('1');
    await page.locator('#practice-level').selectOption('Appliquer');
    await page.locator('#practice-type').selectOption('QCU');
    await page.locator('#practice-count').selectOption('5');
    await page.locator('[data-practice-start]').click();
    assert.equal(await page.locator('.practice-hint').count(),0);
    assert.ok(await page.evaluate(()=>practiceState.session.questions.every(q=>q.part===1&&q.level==='Appliquer'&&q.type==='QCU')));
    const targetedQ=await page.evaluate(()=>practiceState.session.questions[0]);
    await page.locator('input[name="practice-choice"][value="'+targetedQ.correct[0]+'"]').check();
    await page.locator('[data-practice-submit]').click();
    assert.match(await page.locator('#practice-message').innerText(),/Réponse enregistrée/);
    assert.equal(await page.locator('.practice-card .ok,.practice-card .warn,.practice-card .bad').count(),0);
    assert.doesNotMatch(await page.locator('.practice-card').innerText(),/Réponse attendue|Explication :/);
    page.once('dialog', d=>d.accept());
    await page.locator('[data-practice-stop]').click();
    assert.match(await page.locator('#app').innerText(),/Entraînement ciblé/);
    assert.match(await page.locator('#app').innerText(),/Correction détaillée/);
    assert.ok(await page.locator('.practice-review .ok').count()>0);
    await page.locator('[data-practice-new]').click();
    await page.locator('[data-practice-mode="exam"]').click();
    for(const filter of ['concept','level','difficulty','type','count']) assert.equal(await page.locator('#practice-'+filter).count(),0);
    await page.locator('#practice-part').selectOption('1');
    assert.match(await page.locator('#app').innerText(),/70 questions disponibles · 20 questions dans la session/);
    await page.locator('#practice-duration').selectOption('15');
    await page.locator('[data-practice-start]').click();
    assert.equal(await page.evaluate(() => practiceState.session.questions.length),20);
    const examIds=await page.evaluate(()=>practiceState.session.questions.map(q=>q.id));
    assert.equal(new Set(examIds).size,20);
    assert.deepEqual(await page.evaluate(()=>['QCU','QCM','VF','RC'].map(t=>practiceState.session.questions.filter(q=>q.type===t).length)),[11,5,2,2]);
    assert.deepEqual(await page.evaluate(()=>['Comprendre','Appliquer','Analyser'].map(t=>practiceState.session.questions.filter(q=>q.level===t).length)),[6,8,6]);
    assert.equal(await page.locator('.practice-hint').count(),0);
    const examQ = await page.evaluate(() => practiceState.session.questions[0]);
    if(examQ.type==='RC') await page.locator('#practice-answer').fill(examQ.correct[0]);
    else for(const i of examQ.correct) await page.locator('input[name="practice-choice"][value="'+i+'"]').check();
    await page.locator('[data-practice-submit]').click();
    assert.equal(await page.locator('.practice-card .ok,.practice-card .warn,.practice-card .bad').count(),0);
    assert.match(await page.locator('#practice-message').innerText(),/Réponse enregistrée/);
    page.once('dialog', d=>d.accept());
    await page.locator('[data-practice-stop]').click();
    assert.match(await page.locator('#app').innerText(), /Correction détaillée/);
    assert.match(await page.locator('#app').innerText(), /Bilan par niveau cognitif/);
    assert.equal(await page.locator('.practice-review').count(),20);
    await page.locator('[data-practice-repeat]').click();
    const nextExamIds=await page.evaluate(()=>practiceState.session.questions.map(q=>q.id));
    assert.equal(nextExamIds.length,20);
    assert.ok(nextExamIds.every(id=>!examIds.includes(id)),label+': fresh exam draw');
    assert.ok(await page.locator('#practice-clock').isVisible());
    await page.evaluate(()=>practiceState.session.deadline=Date.now()-1);
    await page.locator('#app h1').filter({hasText:'Bilan d’entraînement'}).waitFor();
    await page.reload();
    assert.equal(await page.evaluate(() => state.practiceHistory.length),4);
    assert.equal(await page.evaluate(() => state.practiceHistory.at(-1).questionIds.length),20);
    assert.deepEqual(errors, [], label+': enrichissement JavaScript errors');
    // Audit exhaustif des 79 fiches : cinq cartes, navigation, QCM et mission de commande.
    await page.evaluate(() => window.ECE_STORAGE.save({ done: [], labDone: [], labStarted: [], attempts: {}, fs: window.ECE_LINUX_INITIAL_FS }));
    for (let notion = 1; notion <= 79; notion++) {
      await page.goto(base + `linux/?view=learn&notion=${notion}`, { waitUntil: 'load' });
      assert.equal(await page.evaluate(() => state.active), notion - 1, `${label}: notion ${notion} URL`);
      const lesson = await page.evaluate(() => {
        const c = COMMANDS[state.active];
        return { title: c.name, expected: c.task || c.example, correct: (4 - (state.active * 3) % 4) % 4 };
      });
      assert.equal(await page.locator('#app h1').innerText(), lesson.title, `${label}: notion ${notion} title`);
      for (const section of ['COMPRENDRE', 'OBSERVER', 'VÉRIFIER LA COMPRÉHENSION', 'S’ENTRAÎNER', 'RETENIR']) {
        assert.ok((await page.locator('#app').innerText()).includes(section), `${label}: notion ${notion} section ${section}`);
      }
      assert.ok(await page.locator('.further-learning [data-concept]').count()>0, `${label}: notion ${notion} linked concepts`);
      assert.match(await page.locator('#app').innerText(), /Objectif d’apprentissage/, `${label}: notion ${notion} objective`);
      assert.equal(await page.locator('[data-choice]').count(), 4, `${label}: notion ${notion} quiz choices`);
      await page.locator(`[data-choice="${(lesson.correct + 1) % 4}"]`).click();
      assert.match(await page.locator('#quizfeedback').innerText(), /pas la bonne fonction/, `${label}: notion ${notion} wrong quiz answer`);
      await page.locator(`[data-choice="${lesson.correct}"]`).click();
      assert.match(await page.locator('#quizfeedback').innerText(), /Exact/, `${label}: notion ${notion} correct quiz answer`);
      await page.locator('[data-check="1"]').click();
      assert.match(await page.locator('#answerfeedback').innerText(), /Écris d’abord/, `${label}: notion ${notion} empty mission`);
      await page.locator('#answer').fill('commande volontairement incorrecte');
      await page.locator('[data-check="1"]').click();
      assert.match(await page.locator('#answerfeedback').innerText(), /Pas encore reconnu/, `${label}: notion ${notion} wrong mission feedback`);
      assert.equal(await page.evaluate(() => state.done.has(state.active)), false, `${label}: notion ${notion} not completed by error`);
      await page.locator('#answer').fill(lesson.expected);
      await page.locator('[data-check="1"]').click();
      assert.match(await page.locator('#answerfeedback').innerText(), /Compétence enregistrée/, `${label}: notion ${notion} correct mission`);
      assert.equal(await page.evaluate(() => state.done.has(state.active)), true, `${label}: notion ${notion} completed`);
      assert.equal(await page.evaluate(() => state.attempts[state.active]), 2, `${label}: notion ${notion} attempts counted`);
      if (notion === 1) assert.equal(await page.locator('[data-next="-1"]').isDisabled(), true, `${label}: first lesson boundary`);
      if (notion === 79) assert.equal(await page.locator('[data-next="79"]').count(), 0, `${label}: last lesson boundary`);
      else assert.equal(await page.locator(`[data-next="${notion}"]`).count(), 1, `${label}: notion ${notion} next navigation`);
    }
    await page.reload({ waitUntil: 'load' });
    assert.equal(await page.evaluate(() => state.done.size), 79, `${label}: all 79 notions persist`);
    assert.equal(await page.evaluate(() => Object.keys(state.attempts).length), 79, `${label}: all notion attempts persist`);
    assert.equal(await page.evaluate(() => state.attempts[78]), 2, `${label}: last notion attempts persist`);
    assert.deepEqual(errors, [], `${label}: all notions JavaScript errors`);
    assert.deepEqual(failedAssets, [], `${label}: all notions missing assets`);
    // Les URLs pédagogiques invalides doivent revenir à l'accueil Linux sans planter.
    for (const invalid of ['?view=learn&notion=0', '?view=learn&notion=80', '?view=learn&notion=abc', '?view=lab&lab=8', '?view=unknown']) {
      await page.goto(base + 'linux/' + invalid, { waitUntil: 'load' });
      assert.equal(await page.evaluate(() => state.view), 'home', `${label}: invalid URL ${invalid} fallback`);
      assert.equal(new URL(page.url()).search, '', `${label}: invalid URL ${invalid} normalized`);
    }
    await page.goto(base + 'linux/?view=learn&notion=79', { waitUntil: 'load' });
    assert.equal(await page.evaluate(() => state.done.size), 79, `${label}: invalid URLs preserve progress`);
    // Chaque laboratoire doit rester accessible par son URL directe, y compris après rechargement.
    for (let labNumber = 1; labNumber <= 7; labNumber++) {
      await page.goto(base + `linux/?view=lab&lab=${labNumber}`, { waitUntil: 'load' });
      await page.waitForFunction(() => document.querySelector('#app')?.textContent?.trim().length > 100);
      assert.equal(await page.evaluate(() => state.view), 'lab', `${label}: lab ${labNumber} view`);
      assert.equal(await page.evaluate(() => state.lab), labNumber - 1, `${label}: lab ${labNumber} index`);
      assert.ok((await page.locator('#app').innerText()).includes(await page.evaluate(n => window.ECE_LINUX_LABS[n - 1].title, labNumber)), `${label}: lab ${labNumber} title`);
    }
    // Exécuter toutes les étapes des 7 laboratoires avec le terminal pédagogique.
    for (let labNumber = 1; labNumber <= 7; labNumber++) {
      await page.goto(base + `linux/?view=lab&lab=${labNumber}`, { waitUntil: 'load' });
      await page.evaluate(() => {
        state.fs = JSON.parse(JSON.stringify(window.ECE_LINUX_INITIAL_FS));
        state.cwd = '/home/student';
        state.labDone.delete(state.lab);
        save();
      });
      await page.locator('[data-labreset="1"]').click();
      const commands = await page.evaluate(n => window.ECE_LINUX_LABS[n - 1].steps.map(step => step[1]), labNumber);
      for (const [stepIndex, command] of commands.entries()) {
        await page.locator('#labcmd').fill(command);
        await page.locator('#labcmd').press('Enter');
        assert.equal(await page.evaluate(n => labSteps[n - 1], labNumber), stepIndex + 1,
          `${label}: lab ${labNumber} command ${stepIndex + 1} (${command}) validated`);
      }
      assert.match(await page.locator('#app').innerText(), /Mission accomplie/,
        `${label}: lab ${labNumber} completion displayed`);
      assert.equal(await page.evaluate(n => state.labDone.has(n - 1), labNumber), true,
        `${label}: lab ${labNumber} completed`);
      await page.reload({ waitUntil: 'load' });
      assert.equal(await page.evaluate(n => state.labDone.has(n - 1), labNumber), true,
        `${label}: lab ${labNumber} completion persists after refresh`);
    }
    // Erreur de commande : pas de progression, puis réinitialisation de la mission.
    await page.goto(base + 'linux/?view=lab&lab=2', { waitUntil: 'load' });
    await page.locator('[data-labreset="1"]').click();
    await page.locator('#labcmd').fill('echo resultat incorrect');
    await page.locator('#labcmd').press('Enter');
    assert.equal(await page.evaluate(() => labSteps[1]), 0, `${label}: invalid lab command does not advance`);
    assert.match(await page.locator('#labout').innerText(), /ne répond pas encore/, `${label}: invalid lab feedback`);
    await page.locator('#labcmd').fill('grep ERROR /var/log/app.log');
    await page.locator('#labcmd').press('Enter');
    assert.equal(await page.evaluate(() => labSteps[1]), 1, `${label}: valid command advances after error`);
    await page.locator('[data-labreset="1"]').click();
    assert.equal(await page.evaluate(() => labSteps[1]), 0, `${label}: lab reset restores first step`);
    assert.match(await page.locator('#app').innerText(), /Étape 1 sur 4/, `${label}: lab reset visible`);
    // Phase 4 : les sept ateliers sont indépendants du terminal libre et des missions guidées.
    const freeBefore=await page.evaluate(()=>JSON.stringify(state.fs));
    const xpBefore=await page.evaluate(()=>window.ECE_PROGRESS.summary(state,COMMANDS.length).xp);
    await page.goto(base+'linux/?view=labs');
    assert.equal(await page.locator('[data-labproject]').count(),7);
    // Pistes partagées : mêmes séparateurs, titres de section et boutons par rangée.
    const verifyLabAlignment=async()=>{
      const cards=await page.locator('.lab-cards > article').evaluateAll(elements=>elements.map(card=>{
        const r=card.getBoundingClientRect(),pos=el=>el.getBoundingClientRect();
        const sections=[...card.querySelectorAll('.lab-card-actions > div')];
        return {top:r.top,bottom:r.bottom,tag:pos(card.querySelector('.tag')).top,
          title:pos(card.querySelector('h3')).top,
          positions:sections.flatMap(section=>{
            const button=pos(section.querySelector('button'));
            return [pos(section).top,pos(section.querySelector('strong')).top,pos(section.querySelector('h4')).top,pos(section.querySelector('p')).top,button.top,button.bottom];
          }),
          contained:sections.every(section=>{const b=pos(section.querySelector('button'));return b.left>=r.left&&b.right<=r.right+1&&b.bottom<r.bottom}),
          overflow:card.scrollWidth>card.clientWidth+1};
      }));
      assert.equal(cards.length,7);
      const rows=new Map();
      for(const c of cards){
        const row=[...rows.keys()].find(top=>Math.abs(top-c.top)<1)??c.top;
        if(!rows.has(row))rows.set(row,[]);
        rows.get(row).push(c);
        assert.ok(c.contained&&!c.overflow,label+': lab card content stays inside');
      }
      for(const row of rows.values())for(const c of row){
        for(const key of ['bottom','tag','title'])assert.ok(Math.abs(c[key]-row[0][key])<=1,label+': lab aligned '+key);
        for(const [i,y] of c.positions.entries())assert.ok(Math.abs(y-row[0].positions[i])<=1,label+': lab aligned section/button '+i);
      }
      return Math.max(...[...rows.values()].map(row=>row.length));
    };
    assert.equal(await page.locator('.lab-level-summary [role=progressbar]').count(),3);
    assert.deepEqual(await page.locator('.lab-level-summary [role=progressbar]').evaluateAll(els=>els.map(e=>Number(e.getAttribute('aria-valuemax')))),[7,7,14]);
    assert.deepEqual(await page.locator('.lab-level-summary [role=progressbar]').evaluateAll(els=>els.map(e=>Number(e.getAttribute('aria-valuenow')))),await page.evaluate(()=>[state.labDone.size,state.labProjectDone.size,state.labCaseDone.size]));
    assert.equal(await page.locator('.lab-cards [data-case-domain]').count(),7);
    await page.locator('#lab-domain').selectOption('3');
    assert.equal(await page.locator('.lab-cards > article').count(),1);
    assert.equal(new URL(page.url()).searchParams.get('domaine'),'3');
    await page.reload();
    assert.equal(await page.locator('#lab-domain').inputValue(),'3');
    const focused=await page.locator('.lab-cards-focused').evaluate(el=>{
      const card=el.querySelector('article'),r=card.getBoundingClientRect(),grid=el.getBoundingClientRect();
      const rects=[...card.querySelectorAll('.lab-card-actions > div')].map(e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,bottom:r.bottom,width:r.width}});
      return {width:r.width,available:grid.width,rects,overflow:el.scrollWidth>el.clientWidth+1};
    });
    assert.ok(Math.abs(focused.width-focused.available)<=1&&!focused.overflow,label+': single domain fills available width');
    if(label==='desktop'){
      assert.ok(focused.rects.every(r=>Math.abs(r.y-focused.rects[0].y)<=1&&Math.abs(r.bottom-focused.rects[0].bottom)<=1));
      assert.ok(focused.rects[1].x>focused.rects[0].x);
    }else assert.ok(focused.rects[1].y>focused.rects[0].y&&Math.abs(focused.rects[1].x-focused.rects[0].x)<=1);
    await page.locator('.lab-cards [data-case-domain="3"]').click();
    assert.equal(await page.locator('[data-labcase]').count(),2);
    assert.equal(await page.locator('#case-domain').count(),0);
    assert.equal(await page.locator('#lab-domain').count(),0);
    assert.match(await page.locator('.lab-activity-hero .eyebrow').innerText(),/P3 · DIAGNOSTICS AUTONOMES/);
    await page.locator('.lab-navigation [data-lab="2"]').click();
    assert.match(await page.locator('.lab-activity-hero .eyebrow').innerText(),/P3 · LABORATOIRE GUIDÉ/);
    // Les sept missions ont déjà été réussies par la recette : rouvrir une étape pour tester l’indice.
    await page.locator('[data-labreset]').click();
    assert.equal(await page.locator('.lab-assistance > summary').count(),1);
    await page.locator('.lab-assistance > summary').click();
    assert.equal(await page.locator('.lab-assistance[open]').count(),1);
    await page.locator('.lab-navigation [data-labproject="2"]').click();
    assert.match(await page.locator('.lab-activity-hero .eyebrow').innerText(),/P3 · ATELIER D’APPLICATION/);
    assert.equal(await page.locator('.lab-assistance > summary').count(),1);
    await page.locator('.lab-navigation [data-case-domain="3"]').click();
    assert.equal(await page.locator('[data-labcase]').count(),2);
    await page.getByRole('button',{name:'← Laboratoires Linux'}).click();
    assert.equal(await page.locator('#lab-domain').inputValue(),'3');
    await page.locator('#lab-domain').selectOption('0');
    assert.equal(await page.locator('.lab-cards > article').count(),7);
    assert.ok(await verifyLabAlignment()>=(label==='desktop'?2:1));
    if(label==='desktop'){
      await page.setViewportSize({width:1920,height:1080});
      assert.ok(await verifyLabAlignment()>=4);
      await page.setViewportSize({width:1652,height:872});
      assert.ok(await verifyLabAlignment()>=4);
      await page.setViewportSize(viewport);
    }

    for(let i=0;i<7;i++){
      await page.goto(base+'linux/?view=labproject&lab='+(i+1));
      assert.equal(await page.evaluate(()=>state.view),'labproject');
      await page.locator('[data-project-reset]').click();
      await page.locator('#labprojectcmd').fill('echo "fabricated proof"');
      await page.locator('#labprojectcmd').press('Enter');
      assert.equal(await page.evaluate(i=>projectRun(i).step,i),0);
      assert.ok(await page.locator('.lab-workshop').evaluate(el=>el.scrollWidth<=el.clientWidth+1),label+': atelier fits viewport');
      const p=await page.evaluate(i=>({commands:LAB_PROJECTS[i].steps.map(s=>s[3]),correct:LAB_PROJECTS[i].correct}),i);
      for(const [j,c] of p.commands.entries()){
        await page.locator('#labprojectcmd').fill(c);
        await page.locator('#labprojectform button').click();
        assert.equal(await page.evaluate(i=>projectRun(i).step,i),j+1,label+': P'+(i+1)+' '+c);
        if(j===0){
          await page.reload();
          assert.equal(await page.evaluate(i=>projectRun(i).step,i),1);
        }
      }
      await page.locator('[data-project-answer="'+((p.correct+1)%3)+'"]').click();
      assert.equal(await page.evaluate(i=>state.labProjectDone.has(i),i),false);
      await page.locator('[data-project-answer="'+p.correct+'"]').click();
      assert.match(await page.locator('#app').innerText(),/Atelier réussi/);
      await page.reload();
      assert.equal(await page.evaluate(i=>state.labProjectDone.has(i),i),true);
      assert.equal(await page.evaluate(()=>JSON.stringify(state.fs)),freeBefore);
    }
    assert.equal(await page.evaluate(()=>window.ECE_PROGRESS.summary(state,COMMANDS.length).xp),xpBefore);
    await page.goto(base+'linux/?view=progress');
    assert.match(await page.locator('#app').innerText(),/7\/7 ateliers réussis/);
    await page.goto(base+'linux/?view=labproject&lab=8');
    assert.equal(await page.evaluate(()=>state.view),'home');
    // Phase 4.2 : catalogue, 14 diagnostics autonomes, restitution et isolation.
    await page.goto(base+'linux/?view=labcases');
    // L’ancien catalogue global renvoie aux sept domaines ; chacun possède sa page sans filtre.
    assert.equal(await page.locator('.lab-cards > article').count(),7);
    for(let part=1;part<=7;part++){
      await page.goto(base+'linux/?view=labcases&domaine='+part);
      assert.equal(await page.locator('[data-labcase]').count(),2);
      assert.equal(await page.locator('select').count(),0);
      assert.match(await page.locator('.lab-activity-hero .eyebrow').innerText(),new RegExp('P'+part+' · DIAGNOSTICS AUTONOMES'));
      assert.match(await page.locator('.lab-activity-hero').innerText(),/Objectif :/);
      assert.equal(await page.locator('.lab-navigation [data-lab="'+(part-1)+'"]').count(),1);
      assert.equal(await page.locator('.lab-navigation [data-labproject="'+(part-1)+'"]').count(),1);
    }
    await page.reload();assert.equal(await page.locator('[data-labcase]').count(),2);
    const cases=await page.evaluate(()=>LAB_CASES.map(c=>({id:c.id,goals:c.goals,script:c.script,answers:c.conclusions.map(q=>q.correct)})));
    for(const c of cases){
      await page.goto(base+'linux/?view=labcase&case='+c.id);
      assert.equal(await page.evaluate(()=>state.view),'labcase');
      assert.ok(await page.locator('.lab-workshop').evaluate(el=>el.scrollWidth<=el.clientWidth+1),label+': case fits viewport');
      assert.equal(await page.locator('[data-case-answer]').first().isDisabled(),true);
      await page.locator('[data-case-hint="0"] > summary').click();
      await page.waitForFunction(()=>caseRun(state.labCase).hints.includes(0));
      assert.equal(await page.locator('#case-hint-count').innerText(),'1');
      await page.locator('[data-case-hint="0"] > summary').click();
      await page.locator('[data-case-hint="0"] > summary').click();
      assert.equal(await page.evaluate(()=>caseRun(state.labCase).hints.length),1);
      await page.reload();
      assert.equal(await page.locator('#case-hint-count').innerText(),'1');
      await page.locator('#case-cmd').fill('echo preuve inventée');await page.locator('#case-cmd').press('Enter');
      assert.equal(await page.evaluate(()=>Object.keys(caseRun(state.labCase).evidence).length),0);
      // L'ordre inverse vérifie l'autonomie réelle et la deuxième commande vérifie une variante.
      for(const [i,g] of [...c.goals.entries()].reverse()){
        if(g.script){
          await page.locator('#case-script').fill('echo OK');
          await page.locator('[data-case-script]').click();
          assert.equal(await page.evaluate(()=>caseRun(state.labCase).scriptResult.passed),false);
          await page.locator('#case-script').fill(c.script.reference);
          await page.locator('[data-case-script]').click();
          assert.equal(await page.evaluate(()=>caseRun(state.labCase).scriptResult.passed),true);
        }else{
          await page.locator('#case-cmd').fill(g.commands[1]);
          await page.locator('#case-cmd').press('Enter');
          assert.ok(await page.evaluate(i=>!!caseRun(state.labCase).evidence[i],i),label+': '+c.id+' proof '+i);
        }
      }
      await page.locator('#case-note').fill('Hypothèse à vérifier sur un système réel.');
      await page.reload();assert.equal(await page.locator('#case-note').inputValue(),'Hypothèse à vérifier sur un système réel.');
      assert.equal(await page.evaluate(()=>Object.keys(caseRun(state.labCase).evidence).length),3);
      for(const [j,answer] of c.answers.entries()){
        await page.locator('[data-case-question="'+j+'"][data-case-answer="'+((answer+1)%3)+'"]').click();
        assert.equal(await page.evaluate(()=>state.labCaseDone.has(state.labCase)),false);
        await page.locator('[data-case-question="'+j+'"][data-case-answer="'+answer+'"]').click();
      }
      assert.match(await page.locator('#app').innerText(),/Diagnostic réussi/);
      assert.equal(await page.evaluate(()=>JSON.stringify(state.fs)),freeBefore);
    }
    await page.goto(base+'linux/?view=progress');
    assert.equal(await page.locator('[aria-label="Diagnostics autonomes réussis"]').getAttribute('aria-valuenow'),'14');
    assert.equal(await page.evaluate(()=>window.ECE_PROGRESS.summary(state,COMMANDS.length).xp),xpBefore);
    await page.goto(base+'linux/?view=labcase&case=invalid');
    assert.equal(await page.evaluate(()=>state.view),'home');
    assert.deepEqual(errors, [], label+': diagnostics JavaScript errors');
    // Terminal : exécution, erreur, historique et conservation des fichiers fictifs.
    await page.evaluate(() => goto('terminal'));
    const tree=page.locator('#fs-tree');
    const folder=path=>tree.locator('[data-fs-toggle="'+path+'"]');
    const treeFile=path=>tree.locator('[data-fs-path="'+path+'"]');
    const cmd=async text=>{await page.locator('#cmd').fill(text);await page.locator('#cmd').press('Enter')};
    assert.equal(await folder('/').getAttribute('aria-expanded'),'true');
    assert.equal(await folder('/home/student').getAttribute('aria-current'),'location');
    assert.equal(await treeFile('/etc/passwd').isVisible(),true);
    const treeBefore=await page.evaluate(()=>JSON.stringify({fs:state.fs,cwd:state.cwd,history:state.history}));
    await folder('/etc').click();
    assert.equal(await folder('/etc').getAttribute('aria-expanded'),'false');
    assert.equal(await treeFile('/etc/passwd').isVisible(),false);
    assert.equal(await page.evaluate(()=>JSON.stringify({fs:state.fs,cwd:state.cwd,history:state.history})),treeBefore);
    await cmd('pwd');
    assert.equal(await folder('/etc').getAttribute('aria-expanded'),'false');
    await folder('/etc').press('Enter');
    assert.equal(await treeFile('/etc/passwd').isVisible(),true);
    await cmd('cd /var/log');
    assert.equal(await folder('/var/log').getAttribute('aria-current'),'location');
    assert.equal(await folder('/var').getAttribute('aria-expanded'),'true');
    assert.equal(await treeFile('/var/log/app.log').isVisible(),true);
    assert.match(await page.locator('.fs-current-line').innerText(),/\/var\/log/);
    await cmd('mkdir -p /tmp/audit-tree/deep');
    await cmd('touch /tmp/audit-tree/deep/note.txt');
    assert.equal(await treeFile('/tmp/audit-tree/deep/note.txt').isVisible(),true);
    await cmd('cp /tmp/audit-tree/deep/note.txt /tmp/audit-tree/copy.txt');
    assert.equal(await treeFile('/tmp/audit-tree/copy.txt').isVisible(),true);
    await cmd('mv /tmp/audit-tree/copy.txt /tmp/audit-tree/renamed.txt');
    assert.equal(await treeFile('/tmp/audit-tree/copy.txt').count(),0);
    assert.equal(await treeFile('/tmp/audit-tree/renamed.txt').isVisible(),true);
    await cmd('rm -r /tmp/audit-tree');
    assert.equal(await folder('/tmp/audit-tree').count(),0);
    await cmd("touch '/tmp/<audit>'");
    assert.equal(await treeFile('/tmp/<audit>').innerText(),'<audit>');
    await cmd("rm '/tmp/<audit>'");
    await cmd('cd /home/student');
    assert.equal(await folder('/home/student').getAttribute('aria-current'),'location');
    assert.equal(await tree.evaluate(el=>el.scrollWidth<=el.clientWidth+1),true,label+': tree no horizontal overflow');
    await page.locator('#cmd').fill('pwd');
    await page.locator('#cmd').press('Enter');
    assert.match(await page.locator('#termout').innerText(), /home\/student/, `${label}: terminal pwd output`);
    await page.locator('#cmd').fill('cat /chemin/inexistant');
    await page.locator('#cmd').press('Enter');
    assert.match(await page.locator('#termout').innerText(), /fichier absent/, `${label}: terminal missing file error`);
    await page.locator('#cmd').press('ArrowUp');
    assert.equal(await page.locator('#cmd').inputValue(), 'cat /chemin/inexistant', `${label}: terminal history up`);
    await page.locator('#cmd').fill('echo verification > /tmp/audit-ece.txt');
    await page.locator('#cmd').press('Enter');
    await page.reload({ waitUntil: 'load' });
    assert.equal(await page.evaluate(() => state.fs['/tmp/audit-ece.txt']?.text?.trim()), 'verification',
      `${label}: virtual terminal file persists`);
    // Atelier Bash : script valide et erreur de syntaxe explicitement signalée.
    await page.evaluate(() => goto('bash'));
    await page.locator('#script').fill('NOM=ECE\necho Bonjour $NOM\nfor x in un deux; do echo $x; done');
    await page.locator('[data-script="1"]').click();
    assert.match(await page.locator('#scriptout').innerText(), /Bonjour ECE/, `${label}: Bash variable expansion`);
    assert.match(await page.locator('#scriptout').innerText(), /un[\s\S]*deux/, `${label}: Bash loop`);
    await page.locator('#script').fill('for x in un deux; do\necho $x');
    await page.locator('[data-script="1"]').click();
    assert.match(await page.locator('#scriptout').innerText(), /done manquant/, `${label}: Bash missing done error`);
    const freeDraft='echo brouillon libre';
    await page.locator('#script').fill('#/bin/bashdfdf\necho ECE');
    assert.match(await page.locator('#bash-diagnostic').innerText(),/Caractère ! manquant/);
    await page.locator('[data-script="1"]').click();
    assert.equal(await page.locator('#scriptout').innerText(),'ECE');
    await page.locator('input[name="bash-mode"][value="direct"]').check();
    await page.locator('[data-script="1"]').click();
    assert.match(await page.locator('#bash-result').innerText(),/126[\s\S]*Permission refusée/);
    await page.locator('#bash-executable').check();
    await page.locator('[data-script="1"]').click();
    assert.match(await page.locator('#bash-diagnostic').innerText(),/replie/);
    assert.equal(await page.locator('#scriptout').innerText(),'ECE');
    await page.locator('#script').fill('#!/bin/bashdfdf\necho ECE');
    await page.locator('[data-script="1"]').click();
    assert.match(await page.locator('#bash-result').innerText(),/127[\s\S]*introuvable/);
    await page.locator('#script').fill('#!/bin/bash\necho ECE');
    await page.locator('[data-script="1"]').click();
    assert.equal(await page.locator('#scriptout').innerText(),'ECE');
    await page.locator('#script').fill(freeDraft);
    await page.locator('[data-bash-tab="example"]').click();
    assert.equal(await page.locator('[data-bash-activity]').count(),8);
    await page.locator('#bash-domain').selectOption('5');
    assert.equal(await page.locator('[data-bash-activity]').count(),1);
    await page.locator('[data-bash-activity="p5-backup"]').click();
    const beforeBash=await page.evaluate(()=>JSON.stringify({fs:state.fs,cwd:state.cwd}));
    await page.locator('[data-script="1"]').click();
    assert.match(await page.locator('#bash-result').innerText(),/\/tmp\/sauvegarde\/hosts/);
    assert.equal(await page.evaluate(()=>JSON.stringify({fs:state.fs,cwd:state.cwd})),beforeBash);
    await page.locator('[data-bash-tab="exercise"]').click();
    await page.locator('#bash-domain').selectOption('3');
    assert.equal(await page.locator('[data-bash-activity]').count(),2);
    await page.locator('[data-bash-activity="p3-shebang"]').click();
    await page.locator('[data-script="1"]').click();
    assert.match(await page.locator('#bash-result').innerText(),/Résultat attendu non observé/);
    await page.locator('#script').fill('#!/bin/bash\necho "Script prêt"');
    await page.locator('input[name="bash-mode"][value="direct"]').check();
    await page.locator('#bash-executable').check();
    await page.locator('[data-script="1"]').click();
    assert.match(await page.locator('#bash-result').innerText(),/Résultat attendu observé/);
    await page.locator('[data-bash-tab="free"]').click();
    assert.equal(await page.locator('#script').inputValue(),freeDraft);
    assert.equal(await page.locator('input[name="bash-mode"][value="direct"]').isChecked(),true);
    assert.equal(await page.locator('#bash-executable').isChecked(),true);
    assert.deepEqual(errors, [], `${label}: laboratory JavaScript errors`);
    assert.deepEqual(failedAssets, [], `${label}: laboratory assets`);
    await page.evaluate(() => goto('sim'));
    const opened=page.locator('.sim-detail-hero');
    const catalogCards=page.locator('.sim-nav [data-sim]');
    assert.equal(await opened.count(),0);
    assert.equal(await page.locator('#simcontent').count(),0);
    assert.equal(await catalogCards.count(),44,`${label}: forty-four simulator choices`);
    // Le bandeau ne contient plus le catalogue ; les cartes utilisent le composant visuel commun.
    const checkCatalogLayout=async expectedCols=>{
      const layout=await page.evaluate(()=>{
        const hero=document.querySelector('.sim-hero'),grid=document.querySelector('.sim-nav'),cards=[...grid.querySelectorAll('button[data-sim]')],app=document.getElementById('app');
        const hb=hero.getBoundingClientRect(),gb=grid.getBoundingClientRect(),ab=app.getBoundingClientRect();
        const first=cards[0].getBoundingClientRect();
        return {
          separated:!hero.contains(grid)&&gb.top>=hb.bottom+12,
          aligned:Math.abs(gb.left-ab.left)<=2&&Math.abs(gb.right-ab.right)<=2,
          fits:document.documentElement.scrollWidth<=innerWidth+2&&cards.every(card=>{
            const box=card.getBoundingClientRect(),cta=card.querySelector('.sim-card-action').getBoundingClientRect();
            return box.left>=gb.left-1&&box.right<=gb.right+1&&cta.left>=box.left&&cta.right<=box.right&&cta.height>=44;
          }),
          columns:cards.filter(card=>Math.abs(card.getBoundingClientRect().top-first.top)<2).length,
          styled:cards.every(card=>card.classList.contains('card')&&getComputedStyle(card.querySelector('.sim-card-action')).backgroundImage.includes('linear-gradient'))
        };
      });
      assert.ok(layout.separated&&layout.aligned&&layout.fits&&layout.styled,label+': unified catalogue layout '+JSON.stringify(layout));
      assert.equal(layout.columns,expectedCols,label+': responsive simulator columns');
    };
    if(label==='desktop'){
      await checkCatalogLayout(4);
      await page.setViewportSize({width:1920,height:1080});
      await checkCatalogLayout(5);
      await page.setViewportSize({width:1652,height:872});
      await checkCatalogLayout(5);
      await page.setViewportSize(viewport);
    }else{
      await checkCatalogLayout(2);
      await page.setViewportSize({width:320,height:844});
      await checkCatalogLayout(1);
      await page.setViewportSize(viewport);
    }
    assert.equal(await page.locator('.sim-card-action').count(),44);
    assert.ok((await page.locator('.sim-card-action').allTextContents()).every(x=>x==='Découvrir →'));
    assert.equal(await page.locator('.sim-nav [data-sim-card-status]').count(),44);
    // Les badges doivent rester en face du domaine, sans recouvrement, y compris sur mobile.
    assert.equal(await catalogCards.locator('.sim-card-heading').count(),44);
    const cardLayout=await catalogCards.evaluateAll(cards=>cards.map(card=>{
      const head=card.querySelector('.sim-card-heading').getBoundingClientRect();
      const p=card.querySelector('.sim-domain').getBoundingClientRect();
      const badge=card.querySelector('.sim-card-status').getBoundingClientRect();
      const title=card.querySelector('strong').getBoundingClientRect();
      const action=card.querySelector('.sim-card-action').getBoundingClientRect();
      const desc=card.querySelector('.sim-nav-desc').getBoundingClientRect();
      const c=card.getBoundingClientRect();
      return Math.abs((p.top+p.bottom)/2-(badge.top+badge.bottom)/2)<2
        && p.right<=badge.left&&Math.abs(head.right-badge.right)<2
        && badge.right<=c.right&&head.bottom<=title.top&&desc.bottom<=action.top&&action.bottom<=c.bottom;
    }));
    assert.ok(cardLayout.every(Boolean),label+': badge beside domain and action below description');

    assert.ok((await page.locator('.sim-nav [data-sim-card-status]').allTextContents()).every(x=>['Non exploré','Exploré','Validé'].includes(x)));
    assert.equal(await page.locator('[data-sim-card-status="permissions"]').innerText(),'Non exploré');
    assert.equal(await page.locator('[data-sim-card-status="permissions"]').getAttribute('data-sim-status'),'unexplored');

    assert.match(await page.locator('.sim-intro').innerText(),/expérimentation et la visualisation interactive/);
    const domainFilter=page.locator('#sim-domain-filter');
    const assertSimDomain=async part=>{
      assert.equal(await page.locator('.nav[data-nav=sim]').getAttribute('aria-current'),'page');
      assert.deepEqual(await page.locator('#domains .domain-card.on').evaluateAll(cards=>cards.map(c=>Number(c.dataset.domain)+1)),part?[part]:[],label+': selected simulator domain');
      assert.deepEqual(await page.locator('#domains .domain-card[aria-current="true"]').evaluateAll(cards=>cards.map(c=>Number(c.dataset.domain)+1)),part?[part]:[],label+': accessible simulator domain selection');
    };
    await assertSimDomain(0);
    const returnSim=async()=>{if(await opened.count()){await page.locator('[data-sim-back]').click();await opened.waitFor({state:'detached'});}};
    const openSim=async id=>{await returnSim();await page.locator('.sim-nav [data-sim="'+id+'"]').click();await opened.waitFor({state:'visible'});};
    assert.equal(await domainFilter.locator('option').count(),8);
    for(const [part,expected] of [[1,4],[2,7],[3,6],[4,7],[5,6],[6,7],[7,7]]){
      await domainFilter.selectOption(String(part));
      await assertSimDomain(part);
      assert.equal(await catalogCards.count(),expected);
      assert.ok((await page.locator('.sim-nav .sim-domain').allTextContents()).every(x=>x==='P'+part));
      assert.equal(await page.locator('.sim-nav [aria-haspopup]').count(),0);
      assert.match(await page.locator('.sim-catalog-filter [role="status"]').innerText(),new RegExp('^'+expected+' simulateur'));
      assert.equal(new URL(page.url()).searchParams.get('domaine'),String(part));
      assert.equal(await opened.count(),0);
    }
    await openSim('containers');
    assert.equal(await domainFilter.count(),0);
    assert.equal(await page.locator('#sim-detail-title').innerText(),'Conteneurs Linux');
    await assertSimDomain(7);
    assert.equal(new URL(page.url()).searchParams.get('domaine'),'7');
    await page.reload({waitUntil:'load'});
    assert.equal(await opened.isVisible(),true);
    assert.equal(await catalogCards.count(),0);
    assert.equal(await page.locator('#sim-detail-title').innerText(),'Conteneurs Linux');
    await assertSimDomain(7);
    await returnSim();
    assert.equal(await domainFilter.inputValue(),'7');
    await assertSimDomain(7);
    assert.equal(await catalogCards.count(),7);
    await openSim('containers');
    await page.locator('.nav[data-nav=sim]').click();
    await opened.waitFor({state:'detached'});
    assert.equal(await domainFilter.inputValue(),'7');
    await assertSimDomain(7);
    assert.equal(await page.evaluate(()=>document.activeElement?.dataset.sim),'containers');
    await domainFilter.selectOption('0');
    await assertSimDomain(0);
    assert.equal(await catalogCards.count(),44);
    assert.equal(new URL(page.url()).searchParams.has('domaine'),false);
    const lateCard=page.locator('.sim-nav [data-sim="embedded-linux"]');
    await lateCard.scrollIntoViewIfNeeded();
    const lateTitle=await lateCard.locator('strong').innerText();
    const before=await page.evaluate(()=>catalogPosition());
    assert.ok(before.main>0||before.window>0,`${label}: catalogue has scrolled`);
    await lateCard.click();
    assert.equal(await opened.isVisible(),true);
    assert.equal(await page.locator('#sim-detail-title').innerText(),lateTitle);
    await assertSimDomain(7);
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'sim-detail-title');
    assert.equal(await page.locator('dialog[open]').count(),0);
    assert.equal(await catalogCards.count(),0);
    assert.equal(await page.locator('.nav[data-nav=sim]').getAttribute('aria-current'),'page');
    assert.ok(await page.evaluate(()=>{
      const hero=document.querySelector('.sim-detail-hero').getBoundingClientRect(),app=document.getElementById('app').getBoundingClientRect();
      return Math.abs(hero.left-app.left)<=2&&Math.abs(hero.right-app.right)<=2&&document.documentElement.scrollWidth<=innerWidth+2;
    }),label+': dedicated page occupies the main workspace');
    assert.deepEqual(await page.evaluate(()=>catalogPosition()),{main:0,window:0});
    await returnSim();
    assert.equal(await page.evaluate(()=>document.activeElement?.dataset.sim),'embedded-linux');
    assert.equal(await domainFilter.inputValue(),'0');
    await assertSimDomain(0);
    const after=await page.evaluate(()=>catalogPosition());
    assert.ok(Math.abs(after.main-before.main)<3&&Math.abs(after.window-before.window)<3,`${label}: catalogue position restored: ${JSON.stringify({before,after})}`);
    await page.goForward();
    assert.equal(await opened.isVisible(),true);
    assert.equal(await page.locator('#sim-detail-title').innerText(),lateTitle);
    await assertSimDomain(7);
    assert.deepEqual(await page.evaluate(()=>catalogPosition()),{main:0,window:0});
    await page.goBack();
    assert.equal(await opened.count(),0);
    assert.equal(await page.evaluate(()=>document.activeElement?.dataset.sim),'embedded-linux');
    assert.equal(await page.locator('#simcontent').count(),0);
    assert.equal(await domainFilter.inputValue(),'0');
    await assertSimDomain(0);
    await page.goto(base+'linux/?view=sim&simulateur=containers&domaine=7');
    await returnSim();
    assert.equal(await domainFilter.inputValue(),'7');
    await assertSimDomain(7);
    assert.equal(await catalogCards.count(),7);
    await domainFilter.selectOption('0');
    await assertSimDomain(0);
    for (const kind of ['architecture','pipes','shell','permissions','filesystem','memory','network','containers','lifecycle','process']) {
      await openSim(kind);
      assert.ok((await page.locator('#simcontent').innerText()).trim().length > 100, `${label}: ${kind} simulator empty`);
    }
    // Interactions réelles : permissions octales, curseur mémoire et ordonnanceur.
    await openSim('permissions');
    await page.locator('[data-perm="0"]').selectOption('7');
    await page.locator('[data-perm="1"]').selectOption('0');
    await page.locator('[data-perm="2"]').selectOption('0');
    assert.equal(await page.evaluate(() => state.perm), '700', `${label}: permissions selection updates state`);
    assert.equal(await page.locator('[data-sim-panel-status]').innerText(),'Exploré');
    assert.equal(await page.locator('[data-sim-panel-status]').getAttribute('data-sim-status'),'explored');

    assert.ok((await page.locator('#simcontent').innerText()).includes('chmod 700 fichier.txt'), `${label}: octal permissions rendered`);
    await returnSim();
    assert.equal(await page.locator('[data-sim-card-status="permissions"]').innerText(),'Exploré');
    assert.equal(await page.locator('[data-sim-card-status="permissions"]').getAttribute('data-sim-status'),'explored');
    await openSim('memory');
    await page.locator('#ram').fill('92');
    assert.equal(await page.evaluate(() => state.ram), 92, `${label}: memory slider updates state`);
    assert.match(await page.locator('#simcontent').innerText(), /ÉLEVÉE/, `${label}: high memory pressure displayed`);
    await openSim('process');
    const initialTick = await page.evaluate(() => state.simTick);
    await page.locator('[data-tick="1"]').click();
    assert.equal(await page.evaluate(() => state.simTick), initialTick + 1, `${label}: scheduler advances`);
    await page.locator('[data-tickreset="1"]').click();
    assert.equal(await page.evaluate(() => state.simTick), 0, `${label}: scheduler resets`);
    await openSim('network');
    for (const stage of ['DNS', 'ROUTAGE', 'INTERFACE', 'SOCKET']) {
      assert.ok((await page.locator('#simcontent').innerText()).includes(stage), `${label}: network stage ${stage}`);
    }
    // Phase 3: vérifier de vraies transitions, les routes et chaque nouveau modèle.
    const action = key => page.locator('[data-sim-action="'+key+'"]').click();
    const field = (key,value) => page.locator('[data-sim-field="'+key+'"]').selectOption(value);
    await openSim('architecture');
    for(const mode of ['boot','call']){
      await field('archMode',mode);
      assert.equal(await page.locator('.sim-transition').count(),0);
      assert.equal(await page.locator('.sim-flow .sim-step-button').count(),5);
      const short=await page.locator('.sim-flow [aria-current="step"] span').innerText();
      const long=await page.locator('.sim-arch-detail p').innerText();
      assert.notEqual(short,long);
      await action('archNext');
      assert.equal(await page.locator('.sim-transition').count(),1);
      assert.match(await page.locator('.sim-arch-counter').innerText(),/2 \/ 5/);
      assert.match(await page.locator('.sim-flow [aria-current="step"]').innerText(),mode==='boot'?/Chargeur/:/API/);
      await action('arch-step-4');
      assert.equal(await page.locator('.sim-transition').count(),4);
      assert.equal(await page.locator('[data-sim-action="archNext"]').isDisabled(),true);
      await action('archBack');
      assert.equal(await page.locator('.sim-transition').count(),3);
      await action('reset');
      assert.equal(await page.locator('.sim-transition').count(),0);
    }
    await field('archOp','write');
    await action('arch-step-3');
    assert.match(await page.locator('.sim-arch-detail p').innerText(),/écriture/);
    await field('archOp','pid');
    assert.equal(await page.locator('.sim-transition').count(),0);
    assert.match(await page.locator('.sim-arch-counter').innerText(),/1 \/ 5/);
    await openSim('process'); await field('policy','fcfs'); await action('scheduleAll');
    assert.equal(await page.evaluate(()=>simState.scheduler.time),12);
    assert.equal(await page.locator('.sim-slot').count(),12);
    await field('policy','rr'); await action('scheduleAll');
    assert.equal(await page.evaluate(()=>simState.scheduler.jobs.every(j=>j.left===0)),true);
    await openSim('lifecycle'); await action('life-fork'); await action('life-exec'); await action('life-exit');
    assert.match(await page.locator('#simcontent').innerText(),/ZOMBIE/);
    await action('life-wait'); assert.equal(await page.evaluate(()=>simState.lifecycle.child),null);
    await action('reset'); await action('life-fork'); await action('life-wait');
    assert.match(await page.locator('#simcontent').innerText(),/WAITING/);
    await action('life-exit'); assert.equal(await page.evaluate(()=>simState.lifecycle.waited),true);
    await openSim('filesystem'); await action('fs-hard'); await action('fs-sym'); await action('fs-open'); await action('fs-unlink');
    assert.match(await page.locator('#simcontent').innerText(),/Lien pendant/);
    await action('fs-unlinkhard'); assert.equal(await page.evaluate(()=>!!simState.filesystem.nodes[41]),true);
    await action('fs-close'); assert.equal(await page.evaluate(()=>!!simState.filesystem.nodes[41]),false);
    await openSim('permissions'); await field('mask','077');
    assert.match(await page.locator('#simcontent').innerText(),/600 · rw-------/);
    await field('permSubject','others'); assert.match(await page.locator('.sim-output').innerText(),/Accès refusé/);
    await openSim('memory'); await field('memFrames','3'); await field('memPolicy','fifo'); await action('mem-demo');
    assert.equal(await page.evaluate(()=>simState.memory.faults),5);
    await field('memPolicy','lru'); await action('mem-demo');
    assert.equal(await page.evaluate(()=>simState.memory.faults),4);
    await page.locator('#sim-address').fill('769'); await action('mem-address');
    assert.equal(await page.evaluate(()=>simState.memory.last.offset),1);
    await openSim('pipes'); await field('pipeMode','reverse'); await action('pipe-run');
    assert.match(await page.locator('.sim-output, .sim-tile').allTextContents().then(x=>x.join(' ')),/introuvable/);
    assert.equal(await page.evaluate(()=>simState.pipes.last.fd2),'terminal');
    await field('pipeMode','redirect'); await action('pipe-run');
    assert.equal(await page.evaluate(()=>simState.pipes.last.fd2),'rapport.txt');
    await openSim('shell'); await field('shellExport','yes'); await field('shellQuote','no'); await field('shellFail','yes'); await action('shell-run');
    assert.match(await page.locator('#simcontent').innerText(),/1 \(échec\)/);
    await openSim('network'); await field('networkFault','ROUTAGE'); await action('network-next'); await action('network-next');
    assert.match(await page.locator('.sim-output').innerText(),/Échec détecté : ROUTAGE/);
    await action('network-repair'); for(let i=0;i<4;i++)await action('network-next');
    assert.match(await page.locator('.sim-output').innerText(),/Toutes les étapes/);
    await openSim('containers'); await field('containerNS','no'); await field('containerLimit','no');
    assert.match(await page.locator('#simcontent').innerText(),/PID 4201/);
    assert.match(await page.locator('#simcontent').innerText(),/100%/);
    // Nouveaux modèles : interactions et résultats, sur chaque taille d’écran.
    await openSim('privileges');await action('adv-priv-run');
    assert.match(await page.locator('.sim-output').innerText(),/refusé/i);
    await field('adv-identity','root');await action('adv-priv-run');
    assert.match(await page.locator('.sim-output').innerText(),/autorisé/i);
    await field('adv-operation','instruction');await action('adv-priv-run');
    assert.match(await page.locator('.sim-output').innerText(),/refusée/i);
    await openSim('shell-expansion');await action('adv-exp-run');
    assert.equal(await page.locator('.sim-mini-grid .sim-tile').count(),2);
    await field('adv-quote','double');await action('adv-exp-run');
    assert.equal(await page.locator('.sim-mini-grid .sim-tile').count(),1);
    await openSim('synchronization');await action('adv-sync-demo');
    assert.match(await page.locator('.sim-output').innerText(),/Mise à jour perdue/);
    await field('adv-mutex','yes');await action('adv-sync-demo');
    assert.match(await page.locator('.sim-output').innerText(),/Résultat correct/);
    await openSim('deadlock');await action('adv-lock-demo');
    assert.match(await page.locator('.sim-output').innerText(),/Interblocage détecté/);
    await field('adv-lock-order','same');await action('adv-lock-demo');
    assert.match(await page.locator('.sim-output').innerText(),/terminé/);
    await openSim('paths');await field('adv-traverse','no');await action('adv-path-all');
    assert.match(await page.locator('.sim-output').innerText(),/EACCES/);
    await field('adv-path','mount');await field('adv-mounted','no');await action('adv-path-all');
    assert.match(await page.locator('.sim-output').innerText(),/ENOENT/);
    await field('adv-mounted','yes');await action('adv-path-all');
    assert.match(await page.locator('.sim-output').innerText(),/inode 301/);
    await openSim('address-space');await action('adv-address-call');await action('adv-address-malloc');
    assert.match(await page.locator('.sim-output').innerText(),/1 Kio.*4 Kio/);
    await action('adv-address-free');await action('adv-address-return');
    assert.match(await page.locator('.sim-output').innerText(),/0 Kio.*0 Kio/);
    await openSim('observatory');await field('adv-diagnosis','io');await action('adv-diagnose');
    assert.match(await page.locator('.sim-output').innerText(),/à revoir/);
    await field('adv-diagnosis','cpu');await action('adv-diagnose');
    assert.match(await page.locator('.sim-output').innerText(),/cohérent/);
    await openSim('virtualization');await field('adv-virt-failure','kernel');
    assert.match(await page.locator('.sim-output').innerText(),/^2 application/);
    await field('adv-virt-kind','vm');await field('adv-virt-failure','kernel');
    assert.match(await page.locator('.sim-output').innerText(),/^1 application/);
    await action('reset');assert.match(await page.locator('.sim-output').innerText(),/simule une panne/);
    await openSim('pipes');await field('pipeMode','input');await action('pipe-run');assert.match(await page.locator('#simcontent').innerText(),/4 lignes/);
    await field('pipeMode','error-only');await action('pipe-run');assert.match(await page.locator('#simcontent').innerText(),/introuvable/);
    await openSim('regex');assert.equal(await page.locator('.sim-regex-row mark').count(),4);
    await page.locator('#sim-regex-pattern').fill('^2[0-9]{2}$');
    assert.equal(await page.locator('.sim-regex-row mark').count(),2);
    await page.locator('#sim-regex-pattern').fill('[');assert.match(await page.locator('.sim-output').innerText(),/invalide/);
    await openSim('log-analysis');await field('adv-log-filter','errors');
    await action('adv-log-step-4');assert.match(await page.locator('.sim-stats').last().innerText(),/5/);
    await action('adv-log-next');assert.match(await page.locator('.sim-output').innerText(),/5 requêtes/);
    await openSim('find-files');await field('adv-find-type','f');await field('adv-find-pattern','*.log');await field('adv-find-size','yes');
    assert.equal(await page.locator('.sim-table tbody tr').filter({hasText:'Retenu'}).count(),2);
    await openSim('text-tools');await action('adv-text-run');assert.match(await page.locator('.sim-text-output').last().innerText(),/ALERTE disque ERROR/);
    await field('adv-text-mode','all');await action('adv-text-run');assert.match(await page.locator('.sim-text-output').last().innerText(),/ALERTE disque ALERTE/);
    await field('adv-text-tool','xargs');await action('adv-text-run');assert.match(await page.locator('.sim-output').innerText(),/découpé/);
    await field('adv-text-mode','nul');await action('adv-text-run');assert.match(await page.locator('.sim-output').innerText(),/trois noms/);
    await openSim('resources');await field('adv-resource-io','two');await action('adv-resource-tick');await action('adv-resource-all');
    assert.ok(await page.evaluate(()=>advancedState.resources.jobs.every(j=>!j.cpu&&!j.io)));
    await openSim('awk-aggregate');await field('adv-awk-hour','09');await field('adv-awk-group','service');
    assert.match(await page.locator('.sim-table').last().innerText(),/web\s+2\s+200\s+100\.0/);
    await openSim('script-flow');await field('adv-flow-missing','b.txt');await action('adv-flow-all');
    assert.match(await page.locator('.sim-output').innerText(),/Échec partiel/);
    await field('adv-flow-policy','stop');await action('adv-flow-all');assert.match(await page.locator('.sim-output').innerText(),/Arrêt immédiat/);
    await openSim('fd-inheritance');await action('adv-fd-fork');await action('adv-fd-parent-read');await action('adv-fd-child-read');assert.match(await page.locator('.sim-log').innerText(),/Fils.*offset = 2/);
    await field('adv-fd-cloexec','yes');await action('adv-fd-fork');await action('adv-fd-exec');assert.equal(await page.evaluate(()=>advancedState['fd-inheritance'].childOpen),false);
    await openSim('mount-persistence');await field('adv-mount-kind','tmpfs');await action('adv-mount-mount');await action('adv-mount-write');await action('adv-mount-save');await action('adv-mount-reboot');
    assert.equal(await page.evaluate(()=>advancedState['mount-persistence'].content),false);assert.equal(await page.evaluate(()=>advancedState['mount-persistence'].mounted),true);
    await openSim('cow');await action('adv-cow-fork');await action('adv-cow-child-write');assert.equal(await page.evaluate(()=>advancedState.cow.copies),1);await action('adv-cow-parent-write');assert.equal(await page.evaluate(()=>advancedState.cow.copies),1);
    await openSim('services');await action('adv-service-enable');assert.equal(await page.evaluate(()=>advancedState.services.status),'inactive');await action('adv-service-boot');assert.equal(await page.evaluate(()=>advancedState.services.status),'active');await field('adv-service-config','bad');await action('adv-service-restart');assert.equal(await page.evaluate(()=>advancedState.services.status),'failed');
    // Remaining mechanisms: validate the actual interaction wiring, not just model functions.
    await openSim('unix-composition');await field('adv-mec-unix-composition--delimiter','wrong');assert.match(await page.locator('.sim-output').innerText(),/séparateur est incorrect/);
    await openSim('cut-wc');await field('adv-mec-cut-wc--field','1');await field('adv-mec-cut-wc--only','yes');assert.match(await page.locator('.sim-table').innerText(),/wc -m/);
    await openSim('bash-loops');await field('adv-mec-bash-loops--increment','no');await action('adv-mec-bash-loops--all');assert.match(await page.locator('.sim-output').innerText(),/boucle sans fin/);
    await openSim('bash-debug');await field('adv-mec-bash-debug--event','int');await action('adv-mec-bash-debug--run');assert.match(await page.locator('.sim-log').innerText(),/130/);
    await openSim('cron-planner');await field('adv-mec-cron-planner--path','relative');await action('adv-mec-cron-planner--next');assert.match(await page.locator('.sim-output').innerText(),/127/);
    await openSim('strace-reading');await field('adv-mec-strace-reading--result','missing');await action('adv-mec-strace-reading--all');assert.match(await page.locator('#simcontent').innerText(),/ENOENT/);
    await openSim('job-control');await action('adv-mec-job-control--fg-start');await action('adv-mec-job-control--stop');await action('adv-mec-job-control--bg');assert.match(await page.locator('.sim-log').innerText(),/SIGCONT/);
    await openSim('pseudo-filesystems');await action('adv-mec-pseudo-filesystems--exit');assert.match(await page.locator('#simcontent').innerText(),/No such file/);
    await openSim('mount-errors');await action('adv-mec-mount-errors--mount');await action('adv-mec-mount-errors--open');await action('adv-mec-mount-errors--unmount');assert.match(await page.locator('.sim-output').innerText(),/EBUSY/);
    await openSim('page-cache-swap');for(let i=0;i<4;i++)await action('adv-mec-page-cache-swap--alloc');assert.equal(await page.evaluate(()=>advancedState['page-cache-swap'].swap),1);await action('adv-mec-page-cache-swap--observe');assert.equal(await page.evaluate(()=>advancedState['page-cache-swap'].so),0);
    await openSim('load-average');await field('adv-mec-load-average--blocked','6');await action('adv-mec-load-average--five');assert.ok(await page.evaluate(()=>advancedState['load-average'].avg[0]>4));
    await openSim('sysctl-parameters');await field('adv-mec-sysctl-parameters--auth','yes');await action('adv-mec-sysctl-parameters--save');await action('adv-mec-sysctl-parameters--boot');assert.equal(await page.evaluate(()=>advancedState['sysctl-parameters'].active),20);
    await openSim('ssh-session');await field('adv-mec-ssh-session--host','changed');await action('adv-mec-ssh-session--all');assert.match(await page.locator('.sim-output').innerText(),/Empreinte différente/);
    await openSim('docker-lifecycle');for(const a of ['pull','create','start','write','stop','start'])await action('adv-mec-docker-lifecycle--'+a);assert.ok(await page.evaluate(()=>advancedState['docker-lifecycle'].data));await action('adv-mec-docker-lifecycle--stop');await action('adv-mec-docker-lifecycle--rm');assert.ok(await page.evaluate(()=>!advancedState['docker-lifecycle'].data&&advancedState['docker-lifecycle'].image));
    await openSim('embedded-linux');await field('adv-mec-embedded-linux--utils','full');await action('adv-mec-embedded-linux--build');assert.match(await page.locator('.sim-output').innerText(),/Budget dépassé/);
    for(const id of ['architecture','pipes','shell','process','lifecycle','filesystem','permissions','memory','network','containers','privileges','shell-expansion','synchronization','deadlock','paths','address-space','observatory','virtualization','regex','log-analysis','find-files','text-tools','resources','awk-aggregate','script-flow','fd-inheritance','mount-persistence','cow','services','unix-composition','cut-wc','bash-loops','bash-debug','cron-planner','strace-reading','job-control','pseudo-filesystems','mount-errors','page-cache-swap','load-average','sysctl-parameters','ssh-session','docker-lifecycle','embedded-linux']){
      await page.goto(base+'linux/?view=sim&simulateur='+id);
      assert.equal(await page.evaluate(()=>state.sim),id);
      await assertSimDomain(await page.evaluate(()=>SIMULATORS.find(s=>s.id===state.sim).part));
      assert.equal(await page.evaluate(()=>state.simDomain),0);
      assert.equal(await page.locator('.sim-detail-hero .sim-detail-goal').count(),1,label+': single objective '+id);
      assert.equal(await page.locator('#sim-detail-title').count(),1);
      assert.equal(await page.locator('[data-sim-back]').count(),1);
      assert.equal(await catalogCards.count(),0);
      assert.equal(await page.locator('dialog[open]').count(),0);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),label+': no horizontal overflow '+id);
    }
    // Les trois modes sont distincts et les 44 défis sont réellement validables.
    const allGuides=await page.evaluate(()=>Object.entries(SIM_GUIDES).map(([id,g])=>[id,g[4],SIM_TRANSFER[id][2]]));
    const assertSimHeader=async(id,resetExpected)=>{
      const layout=await page.locator('#app').evaluate(app=>{
        const rect=sel=>app.querySelector(sel)?.getBoundingClientRect();
        const header=rect('.sim-panel-heading'),domain=rect('.sim-panel-heading .eyebrow'),badge=rect('[data-sim-panel-status]'),title=rect('#sim-detail-title'),modes=rect('.sim-mode-bar'),reset=rect('.sim-reset-actions button'),hero=rect('.sim-detail-hero');
        return {
          aligned:Math.abs((domain.top+domain.bottom)-(badge.top+badge.bottom))<=2,
          edges:Math.abs(domain.left-header.left)<=2&&Math.abs(badge.right-header.right)<=2,
          noOverlap:domain.right<=badge.left&&Math.max(domain.bottom,badge.bottom)<=title.top+2,
          reset:!!reset,resetPosition:!reset||(reset.top>=modes.bottom&&Math.abs(reset.right-modes.right)<=2),
          noOverflow:header.right<=hero.right&&domain.left>=hero.left&&app.querySelector('.sim-panel-heading').scrollWidth<=app.querySelector('.sim-panel-heading').clientWidth+2
        };
      });
      assert.deepEqual(layout,{aligned:true,edges:true,noOverlap:true,reset:resetExpected,resetPosition:true,noOverflow:true},label+': simulator header '+id);
    };
    for(const [id,correct,second] of allGuides){
      await page.goto(base+'linux/?view=sim&simulateur='+id+'&mode=discovery');
      assert.equal(await page.locator('.sim-mode-bar [aria-pressed=true]').innerText(),'Découverte');
      assert.equal(await page.locator('.sim-learning h3').first().innerText(),'Comprendre le mécanisme');
      assert.equal(await page.locator('[data-sim-action]').count(),0);
      await assertSimHeader(id,false);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),label+': discovery overflow '+id);
      await page.locator('.sim-mode-bar [data-sim-mode=experiment]').click();
      assert.equal(await page.locator('.sim-mode-bar [aria-pressed=true]').innerText(),'Expérimentation');
      await assertSimHeader(id,true);
      assert.equal(await page.locator('.sim-observe').count(),1);
      await page.locator('.sim-mode-bar [data-sim-mode=challenge]').click();
      assert.equal(await page.locator('.sim-observe').count(),0);
      await assertSimHeader(id,true);
      assert.equal(await page.locator('[data-sim-answer]').count(),3);
      await page.locator('[data-sim-answer="'+((correct+1)%3)+'"]').click();
      assert.match(await page.locator('.sim-feedback').innerText(),/à revoir/);
      assert.equal(await page.evaluate(id=>state.simValidated.has(id),id),false);
      await page.locator('[data-sim-answer="'+correct+'"]').click();
      assert.match(await page.locator('.sim-feedback').innerText(),/Première réponse validée/);
      assert.equal(await page.evaluate(id=>state.simValidated.has(id),id),false);
      if(id==='architecture'){await page.reload();assert.match(await page.locator('.sim-feedback').innerText(),/Première réponse validée/);}
      await page.locator('[data-sim-challenge-next]').click();
      assert.match(await page.locator('.sim-learning h3').innerText(),/2 \/ 2/);
      await page.locator('[data-sim-answer="'+((second+1)%3)+'"]').click();
      assert.match(await page.locator('.sim-feedback').innerText(),/à revoir/);
      assert.equal(await page.evaluate(id=>state.simValidated.has(id),id),false);
      if(id==='architecture'){await page.reload();assert.match(await page.locator('.sim-feedback').innerText(),/à revoir/);}
      await page.locator('[data-sim-answer="'+second+'"]').click();
      assert.match(await page.locator('.sim-feedback').innerText(),/Défi réussi/);
      assert.equal(await page.locator('[data-sim-panel-status]').innerText(),'Validé');
      assert.equal(await page.locator('[data-sim-panel-status]').getAttribute('data-sim-status'),'validated');
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),label+': challenge overflow '+id);
      await returnSim();
      assert.equal(await page.locator('[data-sim-card-status="'+id+'"]').innerText(),'Validé');
      assert.equal(await page.locator('[data-sim-card-status="'+id+'"]').getAttribute('data-sim-status'),'validated');
    }
    await page.reload();
    assert.equal(await page.evaluate(()=>state.simValidated.size),44);
    assert.equal(await page.evaluate(()=>state.simExplored.size),44);
    assert.equal(await page.locator('[data-sim-validated-count]').innerText(),'44/44');
    await openSim('architecture');
    await page.locator('.sim-mode-bar [data-sim-mode=challenge]').click();
    assert.match(await page.locator('.sim-feedback').innerText(),/Défi réussi/);
    const missions=await page.evaluate(()=>DIAGNOSTIC_MISSIONS.map(m=>[m.id,m.steps.map(s=>s[5])]));
    for(const [id,answers] of missions){
      await page.goto(base+'linux/?view=missions&mission='+id);
      assert.equal(await page.locator('.nav[data-nav=sim]').getAttribute('aria-current'),'page');
      assert.equal(await page.locator('.mission-steps [aria-current=step]').count(),1);
      // Un aller-retour vers le simulateur de révision conserve l'étape.
      await page.locator('[data-mission-sim]').click();
      assert.equal(await page.evaluate(()=>state.view),'sim');
      await page.goBack();
      assert.equal(await page.evaluate(()=>state.mission),id);
      for(const [i,correct] of answers.entries()){
        assert.equal(await page.evaluate(id=>missionRun(id).step,id),i);
        await page.locator('[data-mission-answer="'+((correct+1)%3)+'"]').click();
        assert.match(await page.locator('.mission-panel .sim-feedback').innerText(),/À revoir/);
        assert.equal(await page.locator('[data-mission-advance]').count(),0);
        await page.locator('[data-mission-answer="'+correct+'"]').click();
        assert.match(await page.locator('.mission-panel .sim-feedback').innerText(),/Décision cohérente/);
        if(i===0){await page.reload();assert.match(await page.locator('.mission-panel .sim-feedback').innerText(),/Décision cohérente/);}
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),label+': mission overflow '+id);
        await page.locator('[data-mission-advance]').click();
      }
      assert.match(await page.locator('.mission-panel').innerText(),/Mission réussie/);
    }
    await page.reload();
    assert.equal(await page.evaluate(()=>state.missionDone.size),7);
    await page.locator('.nav[data-nav=progress]').click();
    assert.match(await page.locator('#app').innerText(),/44\/44 simulateurs explorés · 44\/44 défis validés · 7\/7 missions réussies/);
    await page.locator('[data-progress-tab="domaines"]').click();
    assert.equal(await page.locator('[aria-label^=P][aria-label$="défis validés"]').count(),7);
    await page.goto(base+'linux/?view=missions&mission=invalid');assert.equal(await page.evaluate(()=>state.view),'home');
    await page.goto(base+'linux/?view=sim&simulateur=invalid');assert.equal(await page.evaluate(()=>state.view),'home');
    await page.goto(base+'linux/?view=concept&concept=C-P6-02');await page.locator('[data-sim="memory"]').click();
    assert.equal(await page.evaluate(()=>state.sim),'memory');
    await page.locator('.sim-related [data-concept="C-P6-02"]').click();
    assert.equal(await page.evaluate(()=>state.conceptId),'C-P6-02');
    assert.deepEqual(errors, [], `${label}: simulator JavaScript errors`);
    // Phase 5 : suivi indépendant, preuve réelle, reprise et ancienne sauvegarde.
    const progressPage=await browser.newPage({viewport});
    const progressErrors=[];
    progressPage.on('pageerror',e=>progressErrors.push(e.message));
    await progressPage.goto(base+'linux/');
    assert.equal(await progressPage.locator('.progress-next [data-concept]').count(),1);
    await progressPage.locator('.progress-next [data-nav=progress]').click();
    assert.equal(await progressPage.locator('[data-progress-tab]').count(),4);
    assert.deepEqual(await progressPage.locator('.progress-tabs button').allTextContents(),['Vue d’ensemble','Par domaine','Compétences','Révisions']);
    assert.equal(await progressPage.locator('[data-progress-tab=overview]').getAttribute('aria-pressed'),'true');
    assert.equal(await progressPage.locator('[data-progress-domain], [data-competence], [data-plan-day]').count(),0);
    await progressPage.locator('[data-progress-tab=domaines]').click();
    assert.equal(new URL(progressPage.url()).searchParams.get('onglet'),'domaines');
    assert.equal(await progressPage.locator('[data-progress-domain]').count(),7);
    assert.equal(await progressPage.locator('[data-competence], [data-plan-day], .progress-summary-grid').count(),0);
    await progressPage.reload();
    assert.equal(await progressPage.locator('[data-progress-tab=domaines]').getAttribute('aria-pressed'),'true');
    assert.match(await progressPage.locator('.progress-hero').innerText(),/organise tes révisions à l’aide de ton planning personnalisé et découvre la prochaine activité conseillée/);
    const globalCount=await progressPage.locator('#progress-domain-total').innerText();
    for(const part of ['1','7']){
      await progressPage.locator('#progress-domain').selectOption(part);
      assert.equal(await progressPage.locator('[data-progress-domain]').count(),1);
      assert.equal(await progressPage.locator('[data-progress-domain]').getAttribute('data-progress-domain'),part);
      assert.equal(await progressPage.locator('#progress-domain-total').innerText(),globalCount);
      assert.equal(await progressPage.evaluate(()=>state.revisionPrefs.part),0);
      assert.equal(await progressPage.evaluate(()=>state.competenceDomain||1),1);
      assert.ok(await progressPage.locator('.progress-domain-grid').evaluate(el=>Math.abs(el.getBoundingClientRect().width-el.firstElementChild.getBoundingClientRect().width)<2),label+': single domain occupies full width');
    }
    await progressPage.locator('[data-progress-tab=competences]').click();
    assert.equal(await progressPage.locator('[data-competence]').count(),6);
    assert.equal(await progressPage.locator('#competence-domain').inputValue(),'1');
    assert.equal(await progressPage.locator('[data-progress-domain], [data-plan-day]').count(),0);
    await progressPage.locator('[data-progress-tab=revisions]').click();
    assert.equal(await progressPage.locator('#revision-domain').inputValue(),'0');
    assert.equal(await progressPage.locator('[data-plan-day]').count(),7);
    assert.equal(await progressPage.locator('[data-progress-domain], [data-competence]').count(),0);
    await progressPage.goBack();
    assert.equal(await progressPage.locator('[data-progress-tab=competences]').getAttribute('aria-pressed'),'true');
    await progressPage.goForward();
    assert.equal(await progressPage.locator('[data-progress-tab=revisions]').getAttribute('aria-pressed'),'true');
    await progressPage.locator('[data-progress-tab=domaines]').click();
    assert.equal(await progressPage.locator('#progress-domain').inputValue(),'7');
    await progressPage.locator('#progress-domain').selectOption('0');
    assert.equal(await progressPage.locator('[data-progress-domain]').count(),7);
    assert.ok(await progressPage.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),label+': progress fits viewport');
    const fixture=await progressPage.evaluate(()=>{
      const q=PRACTICE.find(q=>q.part===1&&q.type==='QCU');
      const all=CONCEPTS.filter(c=>c.part===1).map(c=>c.id);
      localStorage.setItem('ece_learn_preview_linux_progress_2026',JSON.stringify({conceptDone:all,done:[0],practiceHistory:[{part:1,points:0,total:1,questionIds:[q.id]}]}));
      return {id:q.id,concept:q.concept,wrong:q.correct[0]===0?1:0};
    });
    await progressPage.reload();
    const card=progressPage.locator('[data-progress-domain="1"]');
    assert.match(await card.innerText(),/Pas encore de détail par question disponible/);
    assert.equal(await card.locator('.progress-review').count(),0);
    // Session de test à une question, évaluée via le vrai moteur d'entraînement.
    await progressPage.evaluate(({id})=>{
      const q=PRACTICE.find(q=>q.id===id);
      practiceState.session={mode:'guided',part:1,index:0,questions:[q],responses:{},orders:{[id]:q.options.map((_,i)=>i)},finished:false,deadline:null};
      goto('practice');
    },fixture);
    await progressPage.locator('input[name="practice-choice"][value="'+fixture.wrong+'"]').check();
    await progressPage.locator('[data-practice-submit]').click();
    await progressPage.locator('[data-practice-next]').click();
    assert.equal(await progressPage.evaluate(()=>state.practiceHistory.at(-1).evidence[0].score),0);
    await progressPage.locator('#nav [data-nav=progress]').click();
    await progressPage.locator('[data-progress-tab=domaines]').click();
    assert.match(await card.innerText(),/1 question distincte avec réponse enregistrée · 1 à retravailler/);
    await card.locator('.progress-review summary').click();
    await card.locator('.progress-review [data-progress-review]').click();
    assert.equal(await progressPage.locator('#practice-concept').inputValue(),fixture.concept);
    await progressPage.locator('[data-practice-start]').click();
    const ids=await progressPage.evaluate(()=>practiceState.session.questions.map(q=>q.id));
    await progressPage.locator('#nav [data-nav=progress]').click();
    await progressPage.locator('[data-progress-tab=domaines]').click();
    await card.locator('.progress-domain-next [data-progress-review]').click();
    assert.deepEqual(await progressPage.evaluate(()=>practiceState.session.questions.map(q=>q.id)),ids,'recommendation must not overwrite running session');
    await progressPage.goto(base+'linux/?view=progress&onglet=domaines');
    assert.match(await card.innerText(),/1 à retravailler/);
    assert.equal(await progressPage.evaluate(()=>window.ECE_PROGRESS.summary(state,COMMANDS.length).xp),25);
    // Cartographie, calendrier et reprise exacte de la session en cours.
    await progressPage.locator('[data-progress-tab=competences]').click();
    assert.equal(await progressPage.locator('[data-competence]').count(),6);
    await progressPage.locator('#competence-domain').selectOption('7');
    assert.ok(await progressPage.locator('[data-competence]').evaluateAll(cards=>cards.every(c=>c.dataset.competence.startsWith('C-P7-'))));
    await progressPage.locator('[data-progress-tab=revisions]').click();
    assert.equal(await progressPage.locator('[data-plan-day]').count(),7);
    await progressPage.locator('#revision-capacity').selectOption('5');
    await progressPage.locator('#revision-domain').selectOption('1');
    await progressPage.reload();
    assert.equal(await progressPage.locator('#revision-capacity').inputValue(),'5');
    assert.equal(await progressPage.locator('#revision-domain').inputValue(),'1');
    await progressPage.locator('[data-progress-tab=overview]').click();
    await progressPage.locator('[data-practice-resume]').click();
    assert.deepEqual(await progressPage.evaluate(()=>practiceState.session.questions.map(q=>q.id)),ids);
    const first=await progressPage.evaluate(()=>({q:practiceState.session.questions[0],order:practiceState.session.orders[practiceState.session.questions[0].id]}));
    if(first.q.type==='RC')await progressPage.locator('#practice-answer').fill('brouillon');else await progressPage.locator('input[name="practice-choice"]').first().check();
    const draft=await progressPage.evaluate(()=>practiceState.session.draft);
    await progressPage.reload();
    assert.deepEqual(await progressPage.evaluate(()=>practiceState.session.draft),draft);
    assert.deepEqual(await progressPage.evaluate(()=>practiceState.session.orders[practiceState.session.questions[0].id]),first.order);
    assert.equal(await progressPage.evaluate(()=>Object.keys(practiceState.session.responses).length),0);
    if(first.q.type==='RC')assert.equal(await progressPage.locator('#practice-answer').inputValue(),'brouillon');else assert.equal(await progressPage.locator('input[name="practice-choice"]:checked').count(),1);
    await progressPage.locator('[data-practice-submit]').click();
    await progressPage.reload();
    assert.equal(await progressPage.evaluate(()=>Object.keys(practiceState.session.responses).length),1);
    await progressPage.locator('[data-practice-next]').click();
    await progressPage.reload();
    assert.equal(await progressPage.evaluate(()=>practiceState.session.index),1);
    progressPage.once('dialog',d=>d.accept());await progressPage.locator('[data-practice-discard]').click();
    assert.equal(await progressPage.evaluate(()=>practiceState.session),null);
    await progressPage.evaluate(({id})=>{const r=state.revisionRecords[id];r.last=window.ECE_REVISION.addDays(window.ECE_REVISION.day(new Date()),-1);r.due=window.ECE_REVISION.day(new Date());goto('progress','revisions')},fixture);
    await progressPage.locator('[data-review-start]').click();
    assert.equal(await progressPage.evaluate(()=>practiceState.session.mode),'review');
    assert.deepEqual(await progressPage.evaluate(()=>practiceState.session.questions.map(q=>q.id)),[fixture.id]);
    assert.equal(await progressPage.locator('.practice-hint').count(),0);
    await progressPage.locator('input[name="practice-choice"][value="'+fixture.wrong+'"]').check();
    await progressPage.locator('[data-practice-submit]').click();
    assert.match(await progressPage.locator('.practice-card').innerText(),/À revoir/);
    await progressPage.locator('[data-practice-next]').click();
    assert.equal(await progressPage.evaluate(id=>state.revisionRecords[id].due,fixture.id),await progressPage.evaluate(()=>window.ECE_REVISION.addDays(window.ECE_REVISION.day(new Date()),1)));
    await progressPage.locator('[data-practice-new]').click();
    await progressPage.locator('[data-progress-tab=revisions]').click();
    assert.equal(await progressPage.locator('[data-plan-day]').count(),7);
    await progressPage.locator('#nav [data-nav=practice]').click();
    await progressPage.locator('[data-practice-mode="exam"]').click();
    await progressPage.locator('#practice-part').selectOption('1');await progressPage.locator('#practice-duration').selectOption('15');await progressPage.locator('[data-practice-start]').click();
    const deadline=await progressPage.evaluate(()=>practiceState.session.deadline);
    await progressPage.reload();assert.equal(await progressPage.evaluate(()=>practiceState.session.deadline),deadline);assert.equal(await progressPage.evaluate(()=>practiceState.duration),15);
    const countBefore=await progressPage.evaluate(()=>{practiceState.session.deadline=Date.now()-1;save();return state.practiceHistory.length});
    await progressPage.reload();assert.equal(await progressPage.evaluate(()=>state.practiceHistory.length),countBefore+1);
    await progressPage.reload();assert.equal(await progressPage.evaluate(()=>state.practiceHistory.length),countBefore+1,'expired exam counted once');
    await progressPage.goto(base+'linux/?view=progress');
    assert.ok(await progressPage.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),label+': revision and competence cards fit viewport');
    progressPage.once('dialog',d=>d.accept());
    await progressPage.locator('[data-resetprogress]').click();
    assert.equal(await progressPage.evaluate(()=>state.practiceHistory.length),0);
    assert.equal(await progressPage.evaluate(()=>Object.keys(state.revisionRecords).length),0);
    assert.equal(await progressPage.evaluate(()=>practiceState.session),null);
    await progressPage.locator('[data-progress-tab=domaines]').click();
    assert.equal(await progressPage.locator('.progress-review').count(),0);
    await progressPage.goto(base+'linux/?view=progress&onglet=invalide');
    assert.equal(await progressPage.locator('[data-progress-tab=overview]').getAttribute('aria-pressed'),'true');
    assert.deepEqual(progressErrors,[]);
    await progressPage.close();
    // Préparer une seconde matière sans publier de cours fictif ni modifier le catalogue réel.
    const futurePage = await browser.newPage({ viewport });
    const futureErrors = [];
    futurePage.on('pageerror', error => futureErrors.push(error.message));
    await futurePage.route('**/js/catalog.js', async route => {
      const response = await route.fetch();
      const original = await response.text();
      const fixture = original.replace("levels: [], available: false, path: null }),",
        "levels: ['ING1', 'ING3'], available: false, path: null }),");
      assert.notEqual(fixture, original, `${label}: future catalog fixture injected`);
      await route.fulfill({ response, body: fixture });
    });
    await futurePage.goto(base, { waitUntil: 'load' });
    await futurePage.locator('#level').selectOption('ING1');
    assert.equal(await futurePage.locator('#courses .course').count(), 1,
      `${label}: future course visible at ING1`);
    assert.match(await futurePage.locator('#courses .course').innerText(), /Réseaux/,
      `${label}: future course label`);
    assert.equal(await futurePage.locator('#courses a').count(), 0,
      `${label}: unpublished course has no link`);
    await futurePage.locator('#level').selectOption('ING3');
    assert.equal(await futurePage.locator('#courses .course').count(), 2,
      `${label}: future multi-level course visible alongside Linux`);
    assert.equal(await futurePage.locator('#courses a').count(), 1,
      `${label}: only published Linux course is linked`);
    assert.deepEqual(futureErrors, [], `${label}: future catalog JavaScript errors`);
    await futurePage.close();
    console.log(`PASS browser startup, navigation, assets and reload: ${label}`);
    await page.close();
  }
  // Recette de validation: servir les memes fichiers sous le futur chemin GitHub Pages.
  // Verifier surtout la cle historique et l'absence de contamination Preview.
  for (const [label, viewport] of [
    ['desktop', { width: 1366, height: 768 }],
    ['mobile', { width: 390, height: 844 }]
  ]) {
    const page = await browser.newPage({ viewport });
    const errors = [], missing = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => {
      if (response.status() >= 400 && response.url().startsWith('http://127.0.0.1:')) missing.push(response.url());
    });
    const target = `http://127.0.0.1:${address.port}/ece-learn/`;
    await page.goto(target, { waitUntil: 'load' });
    await page.locator('#level').selectOption('ING3');
    assert.equal(await page.locator('#courses a').count(), 1, `${label}: ece-learn Linux available`);
    await page.locator('#courses a').click();
    assert.equal(new URL(page.url()).pathname, '/ece-learn/linux/', `${label}: production Linux URL`);
    await page.goto(target + 'linux/?view=learn&notion=12', { waitUntil: 'load' });
    await page.waitForFunction(() => document.querySelector('#app')?.textContent?.trim().length > 100);
    assert.equal(await page.evaluate(() => state.active), 11, `${label}: production deep link notion 12`);
    await page.evaluate(() => {
      localStorage.setItem('ece_learn_preview_linux_progress_2026', JSON.stringify({ done: [55] }));
      window.ECE_STORAGE.save({ done: [11], labDone: [0], labStarted: [], attempts: {}, fs: window.ECE_LINUX_INITIAL_FS });
    });
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('ece_learn_linux_progress_2026')).done[0]), 11,
      `${label}: production site writes historical Linux progress key`);
    await page.reload({ waitUntil: 'load' });
    assert.equal(await page.evaluate(() => state.done.has(11)), true, `${label}: historical progress survives reload`);
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('ece_learn_preview_linux_progress_2026')).done[0]), 55,
      `${label}: preview data stays untouched`);
    await page.locator('a.back-to-portal').click();
    assert.equal(new URL(page.url()).pathname, '/ece-learn/', `${label}: return to production portal`);
    assert.deepEqual(errors, [], `${label}: production path JS errors`);
    assert.deepEqual(missing, [], `${label}: production path missing assets`);
    await page.close();
    console.log(`PASS production /ece-learn/ path, historical storage and assets: ${label}`);
  }
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
