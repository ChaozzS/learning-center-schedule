// Тема сайту: «Авто» (як у системі) / «Світла» / «Темна». Вибір запамʼятовується на цьому пристрої.
// Ставить <html data-theme="light|dark">; самі кольори — у macos-theme.css.
(function(){
  var KEY = 'demo_theme';
  var ORDER = ['auto', 'light', 'dark'];
  var LABEL = {auto:'🌓 Авто', light:'☀️ Світла', dark:'🌙 Темна'};
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function pref(){ try{ var v = localStorage.getItem(KEY); return ORDER.indexOf(v) >= 0 ? v : 'auto'; }catch(e){ return 'auto'; } }
  function apply(){
    var p = pref(), dark = p === 'dark' || (p === 'auto' && mq && mq.matches);
    var root = document.documentElement;
    root.setAttribute('data-theme', dark ? 'dark' : 'light');
    root.style.colorScheme = dark ? 'dark' : 'light';
    var b = document.getElementById('themeBtn');
    if(b){ b.textContent = LABEL[p]; b.title = 'Тема: ' + LABEL[p].slice(3) + (p === 'auto' ? ' (як у системі)' : '') + '. Натисніть, щоб змінити.'; }
  }
  function next(){
    var n = ORDER[(ORDER.indexOf(pref()) + 1) % ORDER.length];
    try{ localStorage.setItem(KEY, n); }catch(e){}
    apply();
  }
  function mount(){
    var h = document.querySelector('header.top');
    if(!h || document.getElementById('themeBtn')) return;
    var tabs = h.querySelector('.tabs');
    var box = document.createElement('div'); box.className = 'top-right';
    var b = document.createElement('button'); b.id = 'themeBtn'; b.type = 'button'; b.className = 'btn theme-btn';
    b.addEventListener('click', next);
    if(tabs){ h.insertBefore(box, tabs); box.appendChild(tabs); } else h.appendChild(box);
    box.appendChild(b);
    apply();
  }
  apply();
  if(mq){ if(mq.addEventListener) mq.addEventListener('change', apply); else if(mq.addListener) mq.addListener(apply); }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
