import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {spawnSync} from 'node:child_process';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const ctx={window:{ECE_LINUX_LABS:Array(7).fill({})},TextEncoder};
runInNewContext(read('courses/linux/terminal/fs.js'),ctx);
runInNewContext('const state={fs:JSON.parse(JSON.stringify(window.ECE_LINUX_INITIAL_FS)),cwd:"/home/student",history:[]};'+read('courses/linux/terminal/engine.js'),ctx);
const api=runInNewContext('({execute,state})',ctx);
let n=0;
for(const command of [
 "printf 'a\\na\\nb\\n' | sort -u",
 "printf 'a.b\\nab\\n' | grep -F 'a.b'",
 "printf 'a.b\\nab\\n' | grep 'a.b'",
 "printf 'a+b\\nab\\n' | grep 'a+b'",
 "printf 'ab\\nabb\\n' | grep -E 'ab+'",
 "printf 'é\\n' | wc -m",
 "printf 'é\\n' | wc -c",
 "printf 'abc\\n' | wc -lwm",
 "printf 'aa aa\\naa aa\\n' | sed 's/aa/bb/'",
 "printf 'aa aa\\naa aa\\n' | sed 's/aa/bb/g'",
 "printf 'abc\\na:b\\n' | cut -d: -f2",
 "printf 'b\\na\\nb\\n' | sort | uniq",
 "printf 'a\\na\\nb\\n' | uniq -d",
 "printf 'a\\nb\\n' | head -n 0",
 "printf 'a\\nb\\n' | tail -n 0",
 "printf 'a\\n\\nb  \\n' | sort",
 "printf '%s:%s\\n' a b c d"
]){
 const native=spawnSync('bash',['-c',command],{encoding:'utf8',env:{...process.env,LC_ALL:'C.UTF-8'}});
 const sim=api.execute(command);
 assert.equal(sim.status,native.status,command);assert.equal(command.includes("| wc ")?sim.out.trim().replace(/\s+/g," "):sim.out,command.includes("| wc ")?native.stdout.trim().replace(/\s+/g," "):native.stdout,command);assert.equal(sim.error,native.stderr,command);n++;
}
const exec=c=>api.execute(c),good=c=>assert.equal(exec(c).status,0,c),bad=c=>assert.notEqual(exec(c).status,0,c);
good("printf 'bonjour\\n' > '/tmp/avec espace'");good("cat < '/tmp/avec espace' > /tmp/lecture");
assert.equal(exec('cat /tmp/lecture').out,'bonjour\n');good('echo suite >> /tmp/lecture');assert.equal(exec('cat /tmp/lecture').out,'bonjour\nsuite\n');
bad('ls /absent > /tmp/sortie 2>&1');assert.match(exec('cat /tmp/sortie').out,/absent/);
bad('ls /absent 2>&1 > /tmp/autre');assert.equal(exec('cat /tmp/autre').out,'');assert.equal(api.state.fs['/home/student/&1'],undefined);
good('mkdir /tmp/dossier');good('cp /tmp/lecture /tmp/dossier');assert.equal(exec('cat /tmp/dossier/lecture').out,'bonjour\nsuite\n');
good('mv /tmp/dossier/lecture /tmp');assert.equal(api.state.fs['/tmp/dossier/lecture'],undefined);
bad('touch /missing/file');assert.equal(api.state.fs['/missing/file'],undefined);bad('mkdir /tmp/dossier');bad('rm /tmp/manquant');good('rm -f /tmp/manquant');bad('echo a > /tmp/dossier');assert.equal(api.state.fs['/tmp/dossier'].dir,true);
bad("sed 's/[/x/' /tmp/lecture");bad("grep '[' /tmp/lecture");bad('sort -Z /tmp/lecture');bad('echo a && echo b');bad('echo "$HOME"');bad('echo a |');bad('echo a >');bad('cp /tmp/lecture /missing/file');
assert.match(exec('grep --help').out,/-F/);
assert.match(exec('ps -eo pid,stat,comm').out,/PID STAT COMMAND/);
const storageContext={window:{},location:{pathname:'/ece-learn-preview/linux/'},localStorage:{getItem(){return 'null'}}};
runInNewContext(read('js/storage.js'),storageContext);const storage=storageContext.window.ECE_STORAGE;
for(const raw of ['null','[]','"texte"','42','{bad']){storageContext.localStorage.getItem=()=>raw;assert.equal(JSON.stringify(storage.load()),'{}')}
assert.equal(JSON.stringify(storage.indices([0,2,79,'3',null,-1],79)),'[0,2]');
assert.equal(JSON.stringify(storage.attempts({0:3,2:'2',79:4,3:-1},79)),'{"0":3}');
const restored=storage.restoreFS({'/':null,'/home/student':{dir:true},'/home/alex/notes.txt':{text:'alex /home/alex'},'/invalid':42,'/missing/file':{text:'historique'}},api.state.fs);
assert.equal(restored['/'].dir,true);assert.equal(restored['/home/student/notes.txt'].text,'alex /home/alex');assert.equal(restored['/missing/file'].text,'historique');assert.equal(restored['/invalid'],undefined);
for(const name of ['FunnelDisplay.ttf','FunnelSans.ttf','FunnelSans-Italic.ttf','OFL.txt'])assert.ok(readFileSync(new URL('../assets/fonts/'+name,import.meta.url)).length>4000);
console.log('PASS '+n+' comparaisons natives terminal, redirections, fichiers, stockage corrompu et polices locales');
