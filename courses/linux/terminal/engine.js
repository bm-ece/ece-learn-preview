// Moteur Linux pédagogique : sous-ensemble interprété localement, pas un shell réel.
function isRunnable(x){return /^(pwd|ls|cd|cat|head|tail|grep|cut|sort|uniq|wc|awk|sed|tee|xargs|echo|printf|touch|mkdir|cp|mv|rm|file|stat|du|df|man|whoami|id|chmod|chown|chgrp|umask|ln|ps|top|htop|kill|jobs|free|vmstat|uptime|ip|ping|ss|dig|nslookup|systemctl|journalctl|docker|busybox|sysctl|mount|lsblk|traceroute|ssh|true|false)\b/.test(x)}
// Vue uniquement : l’exploration ne modifie ni le système de fichiers ni cwd.
const terminalTreeOpen=new Set(['/','/data','/etc','/home','/home/student']);
let terminalTreePreviousPaths=null,terminalTreePreviousCwd=null;
function terminalTreeParent(path){return path.slice(0,path.lastIndexOf('/'))||'/'}
function terminalTreeReveal(path){
  for(let parent=terminalTreeParent(path);;parent=terminalTreeParent(parent)){
    if(state.fs[parent]?.dir)terminalTreeOpen.add(parent);
    if(parent==='/')break;
  }
}
function terminalTreeReset(){
  terminalTreeOpen.clear();
  for(const path of ['/','/data','/etc','/home','/home/student'])terminalTreeOpen.add(path);
  terminalTreePreviousPaths=null;terminalTreePreviousCwd=null;
}
function terminalTreeView(){
  const paths=Object.keys(state.fs).sort((a,b)=>a.localeCompare(b,'fr'));
  const currentPaths=new Set(paths);
  for(const path of terminalTreeOpen)if(!state.fs[path]?.dir)terminalTreeOpen.delete(path);
  if(terminalTreePreviousCwd!==state.cwd){
    terminalTreeReveal(state.cwd);
    if(state.fs[state.cwd]?.dir)terminalTreeOpen.add(state.cwd);
  }
  if(terminalTreePreviousPaths)for(const path of paths)if(!terminalTreePreviousPaths.has(path))terminalTreeReveal(path);
  terminalTreePreviousPaths=currentPaths;terminalTreePreviousCwd=state.cwd;
  const children=new Map(),roots=[];
  for(const path of paths){
    const parent=terminalTreeParent(path);
    if(path==='/'||!state.fs[parent]?.dir){roots.push(path);continue}
    if(!children.has(parent))children.set(parent,[]);
    children.get(parent).push(path);
  }
  const sortNodes=list=>list.sort((a,b)=>Number(!!state.fs[b]?.dir)-Number(!!state.fs[a]?.dir)||a.localeCompare(b,'fr'));
  let nextId=0;
  function node(path,detached=false){
    const directory=!!state.fs[path]?.dir,current=path===state.cwd&&directory;
    const label=path==='/'||detached?path:path.slice(path.lastIndexOf('/')+1);
    const icon='<span aria-hidden="true" class="fs-icon '+(directory?'fs-icon-folder':'fs-icon-file')+'"></span>';
    const name='<span class="fs-name">'+esc(label)+'</span>';
    const pathAttr=' title="'+esc(path)+'"';
    if(!directory)return '<li><div class="fs-row fs-file" data-fs-path="'+esc(path)+'"'+pathAttr+'><span class="fs-caret-space" aria-hidden="true"></span>'+icon+name+'</div></li>';
    const id='fs-children-'+(++nextId),open=terminalTreeOpen.has(path);
    const badge=current?'<span class="fs-current-badge">Courant</span>':'';
    const list=sortNodes(children.get(path)||[]);
    return '<li><button type="button" class="fs-row fs-folder'+(current?' fs-current':'')+'" data-fs-toggle="'+esc(path)+'" aria-expanded="'+open+'" aria-controls="'+id+'"'+(current?' aria-current="location"':'')+pathAttr+'><span class="fs-caret" aria-hidden="true"></span>'+icon+name+badge+'</button><ul id="'+id+'" class="fs-children"'+(open?'':' hidden')+'>'+(list.length?list.map(child=>node(child)).join(''):'<li class="fs-empty">Dossier vide</li>')+'</ul></li>';
  }
  const root=roots.includes('/')?node('/'):'';
  const detached=roots.filter(p=>p!=='/');
  return '<div class="fs-current-line"><span>Répertoire courant</span><code>'+esc(state.cwd)+'</code>'+(state.fs[state.cwd]?.dir?'':'<span class="small muted">Répertoire absent du système de fichiers virtuel.</span>')+'</div><div class="fs-tree" id="fs-tree" role="region" aria-label="Arborescence du système de fichiers virtuel" tabindex="0"><ul class="fs-root">'+root+'</ul>'+(detached.length?'<p class="fs-detached-label">Entrées sans répertoire parent dans la simulation</p><ul class="fs-root">'+sortNodes(detached).map(path=>node(path,true)).join('')+'</ul>':'')+(!root&&!detached.length?'<p class="muted small">Aucune entrée.</p>':'')+'</div>';
}
function terminalTreeToggle(button){
  const path=button.dataset.fsToggle;
  const children=document.getElementById(button.getAttribute('aria-controls'));
  if(!children||!state.fs[path]?.dir)return;
  const open=button.getAttribute('aria-expanded')!=='true';
  if(open)terminalTreeOpen.add(path);else terminalTreeOpen.delete(path);
  button.setAttribute('aria-expanded',String(open));children.hidden=!open;
}
function terminalView(){
  return `<div class="hero"><div class="eyebrow">TERMINAL PÉDAGOGIQUE ISOLÉ</div><h1>Expérimente sans risque.</h1>` +
    `<p class="muted">Le système de fichiers est fictif, mais les commandes prises en charge agissent sur son état. Les pipelines, les redirections, la navigation et plusieurs outils de traitement de texte sont interprétés localement. Aucune commande ne touche à ton ordinateur.</p>` +
    `<div class="actions"><button data-resetfs="1">Réinitialiser les fichiers du laboratoire</button><button data-clear="1">Effacer l'écran</button><button data-nav="catalog">Consulter les explications</button></div></div>` +
    `<div class="split"><div><div class="terminal"><div class="termbar"><span class="dot"></span><span class="dot"></span><span class="dot"></span><span style="margin-left:8px">student@ece-learn — bash simulé</span></div>` +
    `<div class="termout" id="termout">${esc(state.termLog)}</div>` +
    `<div class="termline"><span id="prompt">student@ece-os:${esc(state.cwd)}$</span><input id="cmd" spellcheck="false" autocomplete="off" aria-label="Commande du terminal" placeholder="Tape une commande puis Entrée"></div></div>` +
    `<p class="muted small">Astuce : ↑ et ↓ parcourent l'historique. Tape <code>help</code> pour afficher les commandes reconnues.</p></div><div><div class="card"><h3>Système de fichiers virtuel</h3><p class="muted small">Ces fichiers existent dans le navigateur et sont conservés localement. Déplie les dossiers pour les explorer ; utilise <code>cd</code> dans le terminal pour changer de répertoire.</p>` +
    `${terminalTreeView()}</div>` +
    `<div class="card" style="margin-top:14px"><h3>Idées de manipulations</h3><div class="code">ls -la /etc\ncat /var/log/app.log\ngrep ERROR /var/log/app.log | wc -l\ncut -d: -f1 /etc/passwd\nsort /data/names.txt | uniq -c\necho bonjour > /tmp/message.txt\ncat /tmp/message.txt</div></div></div></div>`
}
function normPath(p){p=p||'.';if(p==='~')p='/home/student';if(p.startsWith('~/'))p='/home/student/'+p.slice(2);let arr=[];for(let part of (p.startsWith('/')?p:state.cwd+'/'+p).split('/')){if(!part||part==='.')continue;if(part==='..')arr.pop();else arr.push(part)}return '/'+arr.join('/')}
function entries(p){return Object.keys(state.fs).filter(x=>x!==p&&x.startsWith(p==='/'?'/':p+'/')&&!x.slice(p==='/'?1:p.length+1).includes('/'))}
function tokenize(s){return (s.match(/"(?:\\.|[^"])*"|'[^']*'|[^\s]+/g)||[]).map(x=>x.replace(/^(['"])([\s\S]*)\1$/,'$2'))}
// Analyse lexicale limitée et explicite : aucune évaluation de code.
function terminalLex(source){
 const tokens=[];let word='',active=false,plain=true,quote='';
 const flush=()=>{if(active)tokens.push({word});word='';active=false;plain=true};
 for(let i=0;i<source.length;i++){
  const c=source[i];
  if(c==='\\'&&quote!=="'"){
   if(i+1===source.length)throw Error('antislash final non pris en charge');
   const n=source[++i];word+=quote==='"'&&!['"','\\','$','`'].includes(n)?'\\'+n:n;active=true;plain=false;continue;
  }
  if(quote){if(c===quote)quote='';else {if(quote==='"'&&c==='$'&&/[A-Za-z0-9_?{(@#*!$-]/.test(source[i+1]||''))throw Error('expansion de variable non simulée dans le terminal');word+=c}active=true;continue}
  if(c==='"'||c==="'"){quote=c;active=true;plain=false;continue}
  if(/\s/.test(c)){flush();continue}
  if(c==='#'&&!active)break;
  if(c==='&'||c==='`'||(c==='$'&&/[A-Za-z0-9_?{(@#*!$-]/.test(source[i+1]||'')))throw Error('opérateur ou substitution non pris en charge');
  if(c==='|'||c===';'){flush();tokens.push({op:c});continue}
  if(c==='>'||c==='<'){
   let fd=c==='<'?0:1;
   if(active&&plain&&/^\d+$/.test(word)){fd=Number(word);word='';active=false}else flush();
   if(fd<0||fd>2||c==='<'&&fd!==0||c==='>'&&fd===0)throw Error('descripteur non pris en charge');
   let op=c;
   if(c==='>'&&source[i+1]==='>'){op='>>';i++}
   if(c==='>'&&source[i+1]==='&'){
    const dest=source[i+2];if(op!=='>'||!['1','2'].includes(dest)||/\d/.test(source[i+3]||''))throw Error('duplication de descripteur non prise en charge');
    tokens.push({op:'dup',fd,dest:Number(dest)});i+=2;continue;
   }
   if(c==='<'&&source[i+1]==='<')throw Error('here-document non pris en charge');
   tokens.push({op,fd});continue;
  }
  word+=c;active=true;
 }
 if(quote)throw Error('guillemet non fermé');
 flush();return tokens;
}
function terminalParse(source){
 const tokens=terminalLex(source),groups=[];let stages=[],words=[],redirs=[];
 const finish=()=>{if(!words.length&&!redirs.length)throw Error('commande manquante');stages.push({words,redirs});words=[];redirs=[]};
 for(let i=0;i<tokens.length;i++){
  const t=tokens[i];if('word'in t){words.push(t.word);continue}
  if(t.op==='|'||t.op===';'){finish();if(t.op===';'){groups.push(stages);stages=[]}continue}
  if(t.op==='dup'){redirs.push(t);continue}
  const next=tokens[++i];if(!next||!('word'in next))throw Error('nom de fichier attendu après '+t.op);
  redirs.push({...t,path:next.word});
 }
 if(words.length||redirs.length)finish();else if(stages.length)throw Error('commande manquante après le pipe');
 if(stages.length)groups.push(stages);return groups;
}
function terminalFileTarget(p){
 const fs=state.fs;
 if(!fs[terminalTreeParent(p)]?.dir)throw Error('répertoire parent absent : '+p);
 if(fs[p]?.dir)throw Error('est un répertoire : '+p);
 return p;
}
function execute(line){
 let out='',error='',status=0;const cmd=line.trim();
 if(!cmd)return {out,error,status};
 if(cmd==='clear')return {out:'__CLEAR__',error:'',status:0};
 if(cmd==='history')return {out:state.history.map((x,i)=>`${i+1}  ${x}`).join('\n')+'\n',error:'',status:0};
 if(cmd==='help')return {out:'Commandes interactives : pwd ls cd cat head tail grep cut sort uniq wc awk sed tee xargs echo printf touch mkdir cp mv rm file stat du df man whoami id chmod chown chgrp umask ln ps top htop kill jobs free vmstat uptime ip ping ss dig nslookup systemctl journalctl docker busybox sysctl mount lsblk traceroute ssh true false.\nPipes |, redirections < > >> 2> 2>> 2>&1 1>&2, ; (séquences simples). Options limitées ; ps sans option présente un instantané fictif enrichi (PID, PPID, STAT, COMMAND), différent du ps réel sans option. Certaines autres commandes retournent des observations fictives.\n',error:'',status:0};
 try{
  const groups=terminalParse(cmd);
  for(const stages of groups){const r=runPipeline(stages);out+=r.out;error+=r.error;status=r.status;}
 }catch(e){return {out,error:error+'Simulation : '+e.message+'\n',status:2}}
 return {out,error,status};
}
function splitOutside(str,sep){
  let result=[],start=0,q='',escNext=false;
  for(let i=0;i<str.length;i++){
    let c=str[i];if(escNext){escNext=false;continue}
    if(c==='\\'){escNext=true;continue}
    if(q){if(c===q)q='';continue}
    if(c==='"'||c==="'"){q=c;continue}
    if(c===sep){result.push(str.slice(start,i));start=i+1}
  }
  result.push(str.slice(start));
  return result;
}
function runPipeline(stages){
 let input='',err='',status=0;
 for(const {words,redirs} of stages){
  let pipe='',stdout=x=>{pipe+=x},stderr=x=>{err+=x},stdin=input;
  try{
   for(const r of redirs){
    if(r.op==='dup'){if(r.fd===1)stdout=stderr;else stderr=stdout;continue}
    const p=normPath(r.path);
    if(r.fd===0){if(!state.fs[p]||state.fs[p].dir)throw Error('fichier absent ou répertoire : '+p);stdin=state.fs[p].text;continue}
    terminalFileTarget(p);
    if(r.op==='>'||!state.fs[p])state.fs[p]={text:''};
    const write=x=>{state.fs[p].text+=x};
    if(r.fd===1)stdout=write;else stderr=write;
   }
   const result=runSingle('',stdin,words);stdout(result.out);stderr(result.error);status=result.status;
  }catch(e){stderr('Simulation : '+e.message+'\n');status=1}
  input=pipe;
 }
 return {out:input,error:err,status};
}
function runSingle(text,stdin,words){
  let a=words?[...words]:tokenize(text),c=a.shift()||'',
    opts=a.filter(x=>x.startsWith('-')),
    args=a.filter(x=>!x.startsWith('-')),
    first=args[0],
    path=normPath(first||'.'),
    fs=state.fs,
    err=(s)=>({out:'',error:`${c}: ${s}\n`,status:1}),
    ok=(s='')=>({out:String(s),error:'',status:0}),
    read=(p)=>{let f=fs[normPath(p)];return f&&!f.dir?f.text:null},
    content=first?read(first):stdin;
if(!c)return ok();
const lines=s=>s===''?[]:s.replace(/\n$/,'').split('\n');
const outputLines=l=>l.length?l.join('\n')+'\n':'';
const flags=(allowed,options=opts)=>options.every(o=>/^-[a-zA-Z]+$/.test(o)&&Array.from(o.slice(1)).every(ch=>allowed.includes(ch)));
const unsupported=()=>err('option ou syntaxe non simulée ; consulte help ou utilise Linux.');
const requireTarget=p=>{try{terminalFileTarget(p);return true}catch{return false}};
if(c==='true')return ok();if(c==='false')return {out:'',error:'',status:1};
if(c==='pwd')return ok(state.cwd+'\n');if(c==='whoami')return ok('student\n');if(c==='id')return ok('uid=1000(student) gid=1000(student) groupes=1000(student),27(sudo)\n');
if(c==='cd'){
  if(opts.length||args.length>1)return unsupported();
  if(!first)path=normPath('~');
  if(!fs[path]?.dir)return err('répertoire introuvable : '+path);
  state.cwd=path;
  return ok();
}
if(c==='ls'){if(!flags('al')||args.length>1)return unsupported();let p=first?path:state.cwd;if(!fs[p])return err('aucun fichier : '+p);let names=fs[p].dir?entries(p):[p];return ok(names.filter(x=>opts.some(o=>o.includes('a'))||!x.split('/').pop().startsWith('.')).map(x=>opts.some(o=>o.includes('l'))?`${fs[x].dir?'drwxr-xr-x':'-rw-r--r--'} 1 student student ${fs[x].dir?4096:new TextEncoder().encode(fs[x].text||'').length} Nov 17 ${x.split('/').pop()}`:x.split('/').pop()).join('\n')+'\n')}
if(c==='cat'){if(opts.length)return unsupported();const values=args.length?args.map(read):[stdin];if(values.some(v=>v==null))return err('fichier absent ou répertoire');return ok(values.join(''))}
if(c==='head'||c==='tail'){
 let n=10,file=null;
 for(let i=0;i<a.length;i++){if(a[i]==='-n'){n=Number(a[++i])}else if(/^-n\d+$/.test(a[i]))n=Number(a[i].slice(2));else if(/^-[0-9]+$/.test(a[i]))n=Number(a[i].slice(1));else if(a[i].startsWith('-')||file!==null)return unsupported();else file=a[i]}
 if(!Number.isSafeInteger(n)||n<0)return unsupported();
 const s=file?read(file):stdin;if(s==null)return err('fichier absent');
 const l=lines(s),selected=c==='head'?l.slice(0,n):n?l.slice(-n):[];
 return ok(selected.join('\n')+(selected.length&&(s.endsWith('\n')||c==='head'&&n<l.length)?'\n':''));
}
if(c==='mkdir'){
 if(!flags('p')||!args.length)return unsupported();
 for(const p of args){
  const full=normPath(p);
  if(opts.includes('-p')){
   let acc='';for(const seg of full.split('/').filter(Boolean)){acc+='/'+seg;if(fs[acc]&&!fs[acc].dir)return err('n’est pas un répertoire : '+acc);if(!fs[acc])fs[acc]={dir:true}}
  }else{
   if(fs[full])return err('existe déjà : '+full);
   if(!fs[terminalTreeParent(full)]?.dir)return err('répertoire parent absent : '+full);
   fs[full]={dir:true};
  }
 }
 return ok();
}
if(c==='touch'){
 if(opts.length||!args.length)return unsupported();
 for(const p of args){const full=normPath(p);if(!fs[terminalTreeParent(full)]?.dir)return err('répertoire parent absent : '+full);if(!fs[full])fs[full]={text:''}}
 return ok();
}
if(c==='cp'||c==='mv'){
 if(opts.length||args.length!==2)return unsupported();
 const src=normPath(args[0]);let dest=normPath(args[1]);
 if(!fs[src]||fs[src].dir)return err('source absente ou dossier (copie/déplacement de dossiers non simulé)');
 if(fs[dest]?.dir)dest=normPath(dest+'/'+src.split('/').pop());
 if(src===dest)return err('source et destination identiques');
 if(!requireTarget(dest))return err('destination invalide : '+dest);
 fs[dest]={...fs[src]};if(c==='mv')delete fs[src];return ok();
}
if(c==='rm'){
 if(!flags('rfR')||!args.length)return unsupported();
 const recursive=opts.some(o=>/[rR]/.test(o)),force=opts.some(o=>o.includes('f'));let errors=[];
 for(const p of args){
  const full=normPath(p);
  if(full==='/'||state.cwd===full||state.cwd.startsWith(full+'/')){errors.push('suppression du répertoire courant ou d’un ancêtre non simulée : '+full);continue}
  if(!fs[full]){if(!force)errors.push('fichier absent : '+full);continue}
  if(fs[full].dir&&!recursive){errors.push('utilise -r pour un dossier : '+full);continue}
  for(const key of Object.keys(fs))if(key===full||recursive&&key.startsWith(full+'/'))delete fs[key];
 }
 return errors.length?err(errors.join('\n')):ok();
}
if(c==='echo'){
 if(a[0]==='-n')return ok(a.slice(1).join(' '));
 if(a[0]==='-e'||a[0]==='-E')return unsupported();
 return ok(a.join(' ')+'\n');
}
if(c==='printf'){
 if(!a.length)return err('format requis');
 const format=a[0],values=a.slice(1);
 if(/%(?![%sd])/.test(format))return unsupported();
 let index=0,rendered='';
 do{
  rendered+=format.replace(/\\[nrt\\]|%[%sd]/g,m=>m[0]==='\\'?({'\\n':'\n','\\r':'\r','\\t':'\t','\\\\':'\\'}[m]):m==='%%'?'%':m==='%s'?(values[index++]??''):String(Number(values[index++]??0)));
  if(!/%[sd]/.test(format)||index===0)break;
 }while(index<values.length);
 return ok(rendered);
}
if(c==='grep'){
 if(a[0]==='--help')return ok('grep [options] MOTIF [FICHIER]\n-F : texte littéral ; -E : expression régulière étendue ; -i : ignorer la casse ; -v : inverser ; -n : numéroter ; -c : compter. Expressions régulières limitées.\n');
 if(!flags('FEivnc')||!args.length||args.length>2)return {...unsupported(),status:2};
 const pattern=args[0],source=args[1]?read(args[1]):stdin;
 if(source==null)return {...err('fichier absent'),status:2};
 const has=x=>opts.some(o=>o.includes(x));let match;
 try{
  if(has('F'))match=line=>has('i')?line.toLowerCase().includes(pattern.toLowerCase()):line.includes(pattern);
  else{
   // BRE : les opérateurs ERE non échappés sont littéraux.
   if(/\[\[:|\[\[\.|\[\[=/.test(pattern))return {...err('classes POSIX non simulées'),status:2};
   const p=has('E')?pattern:pattern.replace(/\\([+?|(){}])|([+?|(){}])/g,(_,escaped,literal)=>escaped||'\\'+literal);
   const re=new RegExp(p,has('i')?'i':'');match=line=>re.test(line);
  }
 }catch{return {...err('expression régulière invalide'),status:2}}
 const matches=lines(source).map((x,i)=>({x,i})).filter(x=>match(x.x)!==has('v'));
 return {...ok(has('c')?matches.length+'\n':outputLines(matches.map(o=>(has('n')?(o.i+1)+':':'')+o.x))),status:matches.length?0:1};
}
if(c==='wc'){
 if(!flags('lwmc')||opts.some(o=>o.includes('c'))&&opts.some(o=>o.includes('m')))return unsupported();
 const has=x=>!opts.length?'lwc'.includes(x):opts.some(o=>o.includes(x));
 const files=args.length?args:[null],counts=[];
 for(const file of files){
  const s=file?read(file):stdin;if(s==null)return err('fichier absent : '+file);
  const all=[(s.match(/\n/g)||[]).length,s.trim().split(/\s+/).filter(Boolean).length,Array.from(s).length,new TextEncoder().encode(s).length];
  counts.push(all.filter((_,i)=>has('lwmc'[i])));
 }
 let out=counts.map((ns,i)=>ns.join(' ')+(files[i]?' '+files[i]:'')+'\n').join('');
 if(files.length>1)out+=counts[0].map((_,i)=>counts.reduce((sum,row)=>sum+row[i],0)).join(' ')+' total\n';
 return ok(out);
}
if(c==='sort'||c==='uniq'){
 if(!flags(c==='sort'?'nru':'cdu')||args.length>1)return unsupported();
 const s=first?read(first):stdin;if(s==null)return err('fichier absent');
 const has=x=>opts.some(o=>o.includes(x));let l=lines(s);
 if(c==='sort'){
  const cmp=has('n')?(a,b)=>(parseFloat(a)||0)-(parseFloat(b)||0):(a,b)=>a<b?-1:a>b?1:0;
  l.sort((a,b)=>(has('r')?-1:1)*(cmp(a,b)||(has('u')?0:a<b?-1:a>b?1:0)));
  if(has('u'))l=l.filter((x,i)=>!i||cmp(x,l[i-1])!==0);
  return ok(outputLines(l));
 }
 const res=[];for(const v of l){if(res.length&&res.at(-1)[0]===v)res.at(-1)[1]++;else res.push([v,1])}
 return ok(outputLines(res.filter(([,n])=>(!has('d')||n>1)&&(!has('u')||n===1)).map(([v,n])=>(has('c')?String(n).padStart(7)+' ':'')+v)));
}
if(c==='cut'||c==='awk'){
 let sep=c==='cut'?'\t':null,field=null,file=null,expr=null;
 for(let i=0;i<a.length;i++){
  const arg=a[i];
  if(arg.startsWith(c==='cut'?'-d':'-F')){sep=arg.slice(2)||a[++i];continue}
  if(c==='cut'&&arg.startsWith('-f')){field=Number(arg.slice(2)||a[++i]);continue}
  if(arg.startsWith('-'))return unsupported();
  if(c==='awk'&&expr===null)expr=arg;else if(file===null)file=arg;else return unsupported();
 }
 if(c==='awk'){const m=expr?.match(/^\{\s*print\s+\$(\d+)\s*\}$/);if(!m)return unsupported();field=Number(m[1])}
 if(!Number.isInteger(field)||field<1||sep!==null&&Array.from(sep).length!==1)return unsupported();
 const s=file?read(file):stdin;if(s==null)return err('fichier absent');
 return ok(outputLines(lines(s).map(x=>c==='cut'&&!x.includes(sep)?x:(sep===null?x.trim().split(/\s+/):x.split(sep))[field-1]??'')));
}
if(c==='sed'){
 if(a.length<1||a.length>2)return unsupported();
 const f=a[1]?read(a[1]):stdin;if(f==null)return err('fichier absent');
 const m=a[0].match(/^s(.)(.*?)\1(.*?)\1([g]*)$/);
 if(!m)return unsupported();
 try{
  const pattern=m[2].replace(/\\([+?|(){}])|([+?|(){}])/g,(_,escaped,literal)=>escaped||'\\'+literal);
  const re=new RegExp(pattern,m[4]?'g':'');
  if(/\\|\[\[:/.test(m[3])||/\[\[:/.test(pattern))return unsupported();
  const replaced=lines(f).map(line=>line.replace(re,match=>m[3].replace(/&/g,match)));
  return ok(replaced.join('\n')+(f.endsWith('\n')?'\n':''));
 }catch{return err('expression régulière invalide')}
}
if(c==='tee'){
 if(!flags('a'))return unsupported();
 for(const target of args){const p=normPath(target);if(!requireTarget(p))return err('destination invalide : '+p);fs[p]={text:(opts.some(o=>o.includes('a'))?(fs[p]?.text||''):'')+stdin}}
 return ok(stdin);
}
if(c==='xargs'){
 if(a[0]?.startsWith('-')||/['"\\]/.test(stdin))return unsupported();
 return runSingle('','',[...(a.length?a:['echo']),...stdin.trim().split(/\s+/).filter(Boolean)]);
}
if(c==='file')return ok(`${path}: ${fs[path]?.dir?'directory':fs[path]?'UTF-8 text':'cannot open'}\n`);
if(c==='stat'){if(!fs[path])return err('fichier absent');return ok(`Fichier : ${path}\nTaille : ${fs[path].dir?4096:new TextEncoder().encode(fs[path].text||'').length} octets\nInode : ${10000+Array.from(path).reduce((n,c)=>(n*31+c.codePointAt(0))%1000000,0)} (simulé)\nAccès : ${fs[path].dir?'(0755/drwxr-xr-x)':'(0644/-rw-r--r--)'} (mode fictif)\n`)}
if(c==='du')return ok(`4.0K\t${first||'.'}\n`);if(c==='df')return ok('Filesystem Size Used Avail Use% Mounted on\n/dev/vda1 20G 8G 12G 40% /\n');
if(c==='man')return ok(`MANUEL SIMULÉ — ${first||'linux'}\nConsulte la fiche de la bibliothèque pour l’explication détaillée.\n`);
if(c==='chmod'||c==='chown'||c==='chgrp'||c==='umask'||c==='ln')return ok(`Commande ${c} prise en compte conceptuellement dans le laboratoire. Pour vérifier les effets Unix réels, utilise une VM Linux.\n`);
if(c==='ps'&&a.join(' ')==='-eo pid,stat,comm')return ok(' PID STAT COMMAND\n 1 Ss systemd\n210 Ss sshd\n412 S bash\n540 R ps\n');
if(c==='ps')return ok(' PID PPID STAT COMMAND\n  1    0 Ss   systemd\n210    1 Ss   sshd\n412  210 S    bash\n540  412 R    ps\n');
if(c==='top'||c==='htop')return ok('top - 08:10 up 3 days, load average: 1.24, 0.87, 0.65\nTasks: 78 total, 1 running, 77 sleeping\n%Cpu(s): 24.0 us, 6.0 sy, 70.0 id\nMiB Mem: 8000 total, 500 free, 2400 used, 5100 buff/cache\n');
if(c==='kill'||c==='jobs')return ok(c==='jobs'?'[1] Running sleep 120 &\n':'Signal simulé : aucune tâche réelle affectée.\n');
if(c==='free')return ok('               total        used        free      shared  buff/cache   available\n'+(opts.includes('-h')?'Mem:           7.8Gi       4.7Gi       500Mi          0B       2.2Gi       3.1Gi\nSwap:          2.0Gi          0B       2.0Gi\n':'Mem:         8192000     4952000      512000           0     2320000     3240000\nSwap:        2097152           0     2097152\n'));
if(c==='vmstat')return ok('procs -----------memory---------- ---swap-- -----io---- -system-- ------cpu-----\n r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st\n 1  0      0 512000 220000 2100000  0    0    12    15  120  210 20  5 73  2  0\n');
if(c==='uptime')return ok('08:10:00 up 3 days, 2:14, 2 users, load average: 1.24, 0.87, 0.65\n');
if(c==='ip')return ok(a[0]==='route'?'default via 192.168.56.1 dev eth0\n192.168.56.0/24 dev eth0 scope link\n':'1: lo: <LOOPBACK,UP> inet 127.0.0.1/8\n2: eth0: <BROADCAST,UP> inet 192.168.56.10/24\n');
if(c==='ping')return ok('PING (simulation)\n64 bytes from 192.0.2.1: icmp_seq=1 ttl=55 time=18.2 ms\n3 packets transmitted, 3 received, 0% packet loss\n');
if(c==='ss')return ok('Netid State  Local Address:Port  Peer Address:Port\ntcp   LISTEN 0.0.0.0:22          0.0.0.0:*\ntcp   LISTEN 127.0.0.1:8080      0.0.0.0:*\n');
if(c==='dig'||c==='nslookup')return ok('example.org. 300 IN A 192.0.2.1  ; résultat DNS fictif\n');
if(c==='traceroute')return ok('1  192.168.56.1  1.2 ms\n2  198.51.100.1  12.8 ms\n3  192.0.2.1  18.2 ms\n');
if(c==='ssh')return ok('SSH : démonstration locale uniquement. Aucune connexion réseau ouverte.\n');
if(c==='systemctl')return ok('● ssh.service - OpenBSD Secure Shell server\n     Loaded: loaded\n     Active: active (running) [SIMULÉ]\n');
if(c==='journalctl')return ok('Nov 17 08:00 sshd[210]: Started OpenBSD Secure Shell server\nNov 17 08:05 sshd[210]: Accepted publickey for student\n');
if(c==='docker')return ok(a[0]==='images'?'REPOSITORY TAG IMAGE ID SIZE\nalpine 3.20 demo123 8MB\n':'CONTAINER ID IMAGE COMMAND STATUS NAMES\nabc123 alpine "sh" Up 2 minutes lab-container\n');
if(c==='busybox')return ok('BusyBox v1.36 (simulation)\nash cat cp echo grep ls mount ps sed sh\n');
if(c==='sysctl')return ok('vm.swappiness = 60\n');
if(c==='mount')return ok('/dev/vda1 on / type ext4 (rw,relatime)\nproc on /proc type proc (rw)\n');
if(c==='lsblk')return ok('NAME MAJ:MIN RM SIZE RO TYPE MOUNTPOINT\nvda  252:0    0  20G  0 disk\n└─vda1 252:1  0  20G  0 part /\n');
return err(`commande non implémentée : ${c}. Utilise la bibliothèque pour son cours ou un Linux réel pour la pratiquer.`)}
function submitCommand(line){
  state.history.push(line);
  state.histCursor=state.history.length;
  let r=execute(line);
  if(r.out==='__CLEAR__')state.termLog='';
  else state.termLog+=`student@ece-os:${state.cwd}$ ${line}\n`+r.out+r.error+((r.out||r.error)&&!(r.out+r.error).endsWith('\n')?'\n':'');
  state.lastOutput=r.out;
  state.termLog=state.termLog.slice(-20000);
  save();
  if(state.view==='terminal')render();
  return r;
}
const LABS=window.ECE_LINUX_LABS;
if(!Array.isArray(LABS)||LABS.length!==7) throw new Error('Linux laboratories failed to load');
let labSteps={};
// Le filtre de domaine est réservé au catalogue général des laboratoires.
function labDomainFilter(id,count,total,noun){
 return `<div class="case-filter"><label for="${id}">Domaine d’apprentissage</label><select id="${id}"><option value="0">Tous les domaines</option>${PARTS.map((p,i)=>`<option value="${i+1}" ${state.labCaseDomain===i+1?'selected':''}>P${i+1} · ${esc(p.title)}</option>`).join('')}</select><span class="muted small" role="status">${count} ${noun[count===1?0:1]} sur ${total}</span></div>`;
}
function labLevelSummary(){
 const levels=[
  ['Laboratoires guidés','Apprendre pas à pas',state.labDone.size,LABS.length,'laboratoires réussis'],
  ['Ateliers d’application','Mobiliser ses acquis',state.labProjectDone.size,LAB_PROJECTS.length,'ateliers validés'],
  ['Diagnostics autonomes','Analyser et résoudre',state.labCaseDone.size,LAB_CASES.length,'diagnostics résolus']
 ];
 return `<div class="lab-level-summary">${levels.map(([title,desc,done,total,label],i)=>`<section class="lab-level-summary-card"><div class="lab-summary-heading"><span class="lab-level-number" aria-hidden="true">0${i+1}</span><h2>${title}</h2></div><p class="muted">${desc}</p><div class="lab-summary-progress"><strong>${done}/${total}</strong> <span class="small">${label}</span></div><div class="progress" role="progressbar" aria-label="${label}" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${done}"><div style="width:${done/total*100}%"></div></div></section>`).join('')}</div>`;
}
function labs(){
 const domains=LABS.map((l,i)=>({l,i})).filter(({i})=>!state.labCaseDomain||state.labCaseDomain===i+1);
 return `<div class="hero lab-hero"><h1>Laboratoires Linux</h1><p class="muted">Développer ses compétences pratiques en Linux à travers des situations professionnelles simulées : apprendre pas à pas, mobiliser ses acquis et résoudre des problèmes en autonomie.</p>${labLevelSummary()}${labDomainFilter('lab-domain',domains.length,LABS.length,['domaine affiché','domaines affichés'])}</div>
 <div class="grid lab-cards${domains.length===1?' lab-cards-focused':''}">${domains.map(({l,i})=>{
  const cases=LAB_CASES.filter(c=>c.part===i+1),done=cases.filter(c=>state.labCaseDone.has(c.id)).length,p=LAB_PROJECTS[i];
  return `<article class="card"><header class="lab-domain-heading"><span class="tag">P${i+1}</span><h3>${esc(PARTS[i].title)}</h3></header><div class="lab-card-actions">
  <div><strong>01 · Laboratoire guidé</strong><h4>${esc(l.title)}</h4><p class="small muted">${state.labDone.has(i)?'✓ Réussi':state.labStarted.has(i)?'En cours':'À commencer'} · ${l.steps.length} étapes</p><button class="primary" data-lab="${i}">Ouvrir le laboratoire →</button></div>
  <div><strong>02 · Atelier d’application</strong><h4>${esc(p.title)}</h4><p class="small muted">${state.labProjectDone.has(i)?'✓ Validé':projectRuns[i]?.step?'En cours':'À commencer'}</p><button data-labproject="${i}">Ouvrir l’atelier →</button></div>
  <div><strong>03 · Diagnostics autonomes</strong><h4>${cases.length} situations professionnelles</h4><p class="small muted">${done}/${cases.length} diagnostics résolus</p><button data-case-domain="${i+1}">Explorer les diagnostics →</button></div>
 </div></article>`;
 }).join('')}</div>`;
}

// En-tête et navigation partagés par les trois niveaux, à domaine constant.
function labNavigation(part,current,extra=''){
 const i=part-1;
 return '<div class="actions lab-navigation"><button data-labs-domain="'+part+'">← Laboratoires Linux</button>'+
 (current==='lab'?'':'<button data-lab="'+i+'">Laboratoire guidé</button>')+
 (current==='labproject'?'':'<button data-labproject="'+i+'">Atelier d’application</button>')+
 (current==='labcases'?'':'<button data-case-domain="'+part+'">'+(current==='labcase'?'← Diagnostics du domaine':'Diagnostics du domaine →')+'</button>')+
 extra+'</div>';
}
function labHeader({part,kind,title,description,detail='',progress,nav}){
 const {done,total,label,text}=progress;
 return '<div class="hero lab-activity-hero"><div class="eyebrow">P'+part+' · '+esc(kind)+'</div><h1>'+esc(title)+'</h1><p class="muted">'+esc(description)+'</p>'+detail+
 '<p class="lab-activity-progress">'+text+'</p><div class="progress" role="progressbar" aria-label="'+esc(label)+'" aria-valuenow="'+done+'" aria-valuemin="0" aria-valuemax="'+total+'"><div style="width:'+done/total*100+'%"></div></div>'+nav+'</div>';
}
// Même bouton déroulant, au clavier comme à la souris ; contenu propre à chaque activité.
function labHint(content,attributes=''){
 return '<details class="lab-assistance" '+attributes+'><summary><span class="hint-show">Afficher un indice</span><span class="hint-hide">Masquer l’indice</span></summary><div class="lab-hint-content">'+content+'</div></details>';
}
