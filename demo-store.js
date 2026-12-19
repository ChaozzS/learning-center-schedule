// =====================================================================
//  DEMO STORE: an in-browser stand-in for the Firebase Realtime Database
//  REST API. The app talks to DB_URL with fetch() exactly as it would to a
//  real database (GET / PUT / PATCH / POST / DELETE on "<path>.json"); this
//  file answers those requests from localStorage instead. Nothing leaves
//  the browser. First run is seeded from demo-data.js.
//  Reset: the "↺ Reset demo" button, or demoStore.reset() in the console.
// =====================================================================
(function(){
  'use strict';
  const DB_URL = 'https://demo-db.invalid';
  const KEY = 'schedule_demo_store_v1';
  window.DEMO_DB_URL = DB_URL;

  let tree = null;
  try{ tree = JSON.parse(localStorage.getItem(KEY)); }catch(e){}
  if(!tree || typeof tree !== 'object'){ tree = (window.DEMO_SEED ? window.DEMO_SEED() : {}); persist(); }
  function persist(){ try{ localStorage.setItem(KEY, JSON.stringify(tree)); }catch(e){ console.warn('[demo] could not save', e); } }

  const split = p => String(p || '').split('/').filter(Boolean);
  // like Firebase: null and empty objects are not stored
  function clean(v){
    if(v === undefined || v === null) return null;
    if(typeof v !== 'object') return v;
    if(Array.isArray(v)){ const a = v.map(clean); return a.every(x => x == null) ? null : a; }
    const o = {};
    for(const k of Object.keys(v)){ const c = clean(v[k]); if(c != null) o[k] = c; }
    return Object.keys(o).length ? o : null;
  }
  function getAt(parts){
    let t = tree;
    for(const k of parts){ if(t == null || typeof t !== 'object') return null; t = t[k]; }
    return t === undefined ? null : t;
  }
  function setAt(parts, val){
    val = clean(val);
    if(!parts.length){ tree = val || {}; return; }
    let t = tree; const stack = [];
    for(let i = 0; i < parts.length - 1; i++){
      const k = parts[i];
      if(t[k] == null || typeof t[k] !== 'object') t[k] = {};
      stack.push([t, k]); t = t[k];
    }
    const last = parts[parts.length - 1];
    if(val == null) delete t[last]; else t[last] = val;
    for(let i = stack.length - 1; i >= 0; i--){
      const [p, k] = stack[i];
      if(p[k] && typeof p[k] === 'object' && !Object.keys(p[k]).length) delete p[k]; else break;
    }
  }
  const json = (v, status) => new Response(JSON.stringify(v === undefined ? null : v), {status: status || 200, headers: {'Content-Type': 'application/json'}});
  const copy = v => v == null ? null : JSON.parse(JSON.stringify(v));

  const realFetch = window.fetch.bind(window);
  window.fetch = async function(input, init){
    const href = typeof input === 'string' ? input : (input && input.url) || '';
    if(!href.startsWith(DB_URL)) return realFetch(input, init);
    const url = new URL(href);
    const method = String((init && init.method) || 'GET').toUpperCase();
    const parts = split(decodeURIComponent(url.pathname).replace(/\.json$/, ''));
    const body = (init && init.body != null) ? JSON.parse(init.body) : null;
    await new Promise(r => setTimeout(r, 40)); // a hint of network latency
    if(method === 'GET') return json(copy(getAt(parts)));
    if(method === 'PUT'){ setAt(parts, body); persist(); return json(body); }
    if(method === 'DELETE'){ setAt(parts, null); persist(); return json(null); }
    if(method === 'PATCH'){ for(const [k, v] of Object.entries(body || {})) setAt(parts.concat(split(k)), v); persist(); return json(body); }
    if(method === 'POST'){ const id = '-demo' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); setAt(parts.concat(id), body); persist(); return json({name: id}); }
    return json({error: 'unsupported method'}, 400);
  };

  window.demoStore = {
    dump: () => copy(tree),
    reset(){
      // the store itself plus the app's own offline caches (demo_*), but keep the chosen theme
      Object.keys(localStorage).forEach(k => { if(k === KEY || (k.startsWith('demo_') && k !== 'demo_theme')) localStorage.removeItem(k); });
      location.reload();
    },
  };
})();
