// Persistance Linux : conserver les clés historiques et l'isolation Preview.
// Script classique chargé avant app.js ; aucune modification du format des données.
(function () {
  'use strict';
  const isPreview = location.pathname.startsWith('/ece-learn-preview/');
  const key = isPreview ? 'ece_learn_preview_linux_progress_2026' : 'ece_learn_linux_progress_2026';
// Validation de la structure historique avant toute utilisation par l’interface.
  const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  function indices(values, limit) { return Array.isArray(values) ? values.filter(v => Number.isInteger(v) && v >= 0 && v < limit) : []; }
  function attempts(values, limit) {
    return Object.fromEntries(Object.entries(object(values) ? values : {}).filter(([k,v]) => /^(0|[1-9]\d*)$/.test(k) && Number(k)<limit && Number.isSafeInteger(v) && v>=0));
  }
  function restoreFS(value, initial) {
    if (!object(value)) return JSON.parse(JSON.stringify(initial));
    const fs = Object.create(null);
    for(const [oldPath,node] of Object.entries(value)){
      if(!oldPath.startsWith('/') || oldPath.includes('\0') || /\/\/?\.\.?($|\/)/.test(oldPath) || oldPath.includes('//') || (oldPath!=='/' && oldPath.endsWith('/')))continue;
      if(!object(node) || (node.dir!==true && typeof node.text!=='string'))continue;
      const path=oldPath.replace(/^\/home\/alex(?=\/|$)/,'/home/student');
      if(!Object.hasOwn(fs,path) || path===oldPath) fs[path]=node.dir===true?{dir:true}:{text:node.text};
    }
    if(!fs['/']?.dir)fs['/']={dir:true};
    // Le répertoire de connexion doit être utilisable ; ne pas écraser les autres fichiers sauvegardés.
    for(const p of ['/home','/home/student'])if(!Object.hasOwn(fs,p))fs[p]={dir:true};
    return fs;
  }
  window.ECE_STORAGE = {
    indices, attempts, restoreFS,
    load() {
      try { const data=JSON.parse(localStorage.getItem(key) || '{}'); return object(data) ? data : {}; }
      catch { return {}; }
    },
    save(data) {
      try { localStorage.setItem(key, JSON.stringify(data)); return true; }
      catch { return false; }
    }
  };
})();
