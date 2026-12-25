// Exécute uniquement les commandes de référence écrites par l’équipe, sur des fichiers
// temporaires synthétiques. Ne jamais utiliser un texte de l'étudiant avec ce test.
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { runInNewContext } from 'node:vm';
const source=readFileSync(new URL('../courses/linux/labs/cases-data.js',import.meta.url),'utf8');
const cases=runInNewContext(source+'\nLAB_CASES');
const root=mkdtempSync(join(process.cwd(),'.lab-audit-'));
const norm=x=>String(x).trim().replace(/\s+/g,' ');
let commands=0,scripts=0;
try{
 for(const c of cases){
  for(const [name,content] of Object.entries(c.files))writeFileSync(join(root,name),content);
  for(const g of c.goals){
   if(g.script)continue;
   for(const cmd of g.commands){
    // Le chemin est produit localement, jamais par un utilisateur.
    const real=cmd.replaceAll('/data/diagnostic/',root+'/');
    const r=spawnSync('bash',['-o','pipefail','-c',real],{encoding:'utf8',timeout:3000,env:{...process.env,LC_ALL:'C'}});
    assert.equal(r.status,0,c.id+' '+cmd+' '+r.stderr);
    if(g.exact!==undefined)assert.equal(norm(r.stdout),g.exact,c.id+' '+cmd);
    else for(const v of g.expected)assert.ok(norm(r.stdout).includes(norm(v)),c.id+' '+cmd+' '+v+' '+r.stdout);
    commands++;
   }
  }
  if(c.script)for(const [input,expected,status] of c.script.tests){
   const r=spawnSync('bash',['-c',c.script.reference,'diagnostic',String(input)],{encoding:'utf8',timeout:3000});
   assert.equal(r.status,status,c.id+' argument '+input);
   assert.equal(r.stdout.trim(),expected,c.id+' argument '+input);scripts++;
  }
 }
 assert.equal(commands,80);
 assert.equal(scripts,12);
 console.log('PASS '+commands+' commandes de référence avec les utilitaires natifs et '+scripts+' cas limites Bash');
}finally{rmSync(root,{recursive:true,force:true})}
