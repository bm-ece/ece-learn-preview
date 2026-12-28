// Compatibilité des anciens points d’entrée de tests (architecture monolithique retirée).
// La suite modulaire couvre les données, parcours, moteur, simulations et laboratoires.
const {spawnSync}=require('node:child_process');
const path=require('node:path');
const result=spawnSync(process.execPath,[path.join(__dirname,'smoke-static.mjs')],{cwd:path.join(__dirname,'..'),stdio:'inherit'});
process.exitCode=result.status??1;
