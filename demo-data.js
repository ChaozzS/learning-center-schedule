// =====================================================================
//  DEMO DATA. Everything here is fictional: names, phone numbers and
//  payments are generated. Dates are built relative to "today", so the
//  attendance journal is never empty, whenever the demo is opened.
//  The schedule itself (lessons, rooms, subjects) is DEFAULT_DATA in index.html.
// =====================================================================
window.DEMO_SEED = function(){
  'use strict';
  // small deterministic PRNG, so the same day always gives the same demo
  let seed = 20261219;
  const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const pick = arr => arr[Math.floor(rnd() * arr.length)];
  const pad = n => String(n).padStart(2, '0');
  const fmt = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const shift = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const iso = (ds, hh) => ds + 'T' + (hh || '10:00') + ':00.000Z';
  const DAY = ['Нд', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
  const BY = 'demo@example.com';

  // cohort → lesson days (must match DEFAULT_DATA in index.html)
  const COHORTS = [
    {key:'Дослідник|А',   days:['Пн','Ср','Пт'], age:[9,11],  kids:6},
    {key:'Дослідник|Б',   days:['Пн','Ср','Пт'], age:[10,12], kids:5},
    {key:'Комунікатор|А', days:['Вт','Чт','Сб'], age:[9,11],  kids:5},
    {key:'Комунікатор|Б', days:['Вт','Чт','Сб'], age:[11,13], kids:4},
    {key:'Митець|А',      days:['Пн','Чт','Сб'], age:[7,9],   kids:6},
    {key:'Митець|Б',      days:['Пн','Чт','Сб'], age:[9,11],  kids:4},
    {key:'Малята|А',      days:['Вт','Пт'],      age:[4,5],   kids:5},
    {key:'Малята|Б',      days:['Ср','Сб'],      age:[5,6],   kids:4},
  ];
  const GIRLS = ['Агата','Злата','Орися','Мирослава','Ева','Поліна','Дарина','Соломія','Уляна','Ангеліна','Яна','Мілана','Василина','Ярослава','Олеся','Лілія','Емілія','Аліса'];
  const BOYS  = ['Тимофій','Матвій','Назар','Остап','Ярема','Святослав','Захар','Давид','Артем','Михайло','Гліб','Нестор','Устим','Мирон','Ілля','Віктор','Платон','Северин'];
  const SURN  = ['Мельничук','Гнатюк','Петренко','Шевчук','Лисенко','Кравець','Романюк','Яковенко','Олійник','Дорошенко','Мартинюк','Карпенко','Зайченко','Литвин','Гуменюк','Павленко','Остапчук','Савчин','Шаповал','Рудь','Білик','Головко','Даниленко','Стасюк','Вербицький','Тимошенко','Чумак','Гордієнко','Приходько','Онищук'];
  const MOMS  = ['Лариса','Олена','Валентина','Інна','Жанна','Людмила','Галина','Алла','Оксана','Ніла'];
  const DADS  = ['Сергій','Олег','Василь','Дмитро','Юрій','Павло','Ігор','Володимир'];
  const REASONS = ['Хвороба','Сімейні обставини','Поїздка / відпустка','Не повідомили'];
  const usedNames = new Set();
  let kidNo = 0, phoneNo = 0;
  function person(age){
    let name, sn;
    const femOf = s => s.replace(/ький$/, 'ька');
    do{
      const girl = rnd() < .5; sn = pick(SURN);
      name = (girl ? femOf(sn) : sn) + ' ' + pick(girl ? GIRLS : BOYS);
    }while(usedNames.has(name));
    usedNames.add(name);
    const mom = rnd() < .75;
    const parent = {n: mom ? femOf(sn) + ' ' + pick(MOMS) : sn + ' ' + pick(DADS), rel: mom ? 'Мама' : 'Тато',
      p: '+380 00 ' + pad(10 + (phoneNo % 90)) + ' ' + pad(++phoneNo % 100) + ' ' + pad((phoneNo * 7) % 100), e: '', tg: rnd() < .6 ? '@demo_parent_' + phoneNo : ''};
    return {id: 'demo-k' + pad(++kidNo), name, age, parents:[parent]};
  }
  const lessonDates = (days, from, to) => { const out = []; for(let d = new Date(from); d <= to; d = shift(d, 1)) if(days.includes(DAY[d.getDay()])) out.push(fmt(d)); return out; };

  const crm = {groups:{}, children:{}, attendance:{}, subs:{}, lessons:{}};
  const schedGroups = {};
  const start = shift(today, -63);          // ~9 weeks of history
  const horizon = shift(today, 28);         // subscriptions run into the future

  COHORTS.forEach((co, ci) => {
    const [t, g] = co.key.split('|');
    const gid = 'demo-g' + (ci + 1);
    crm.groups[gid] = {name: t + ' · група ' + g, direction: t, when: '', note: '', scheduleKey: co.key, archived: false, created: iso(fmt(start)), dropPrice: '500'};
    schedGroups[co.key] = {mode: 'count', count: co.kids, children: []};
    const past = lessonDates(co.days, start, today).filter(d => d <= fmt(today));
    const all = lessonDates(co.days, start, horizon);
    const perSub = co.days.length * 4, price = co.days.length === 3 ? '3600' : '2600';
    const att = crm.attendance[gid] = {};

    // permanent members
    for(let i = 0; i < co.kids; i++){
      const k = person(co.age[0] + Math.floor(rnd() * (co.age[1] - co.age[0] + 1)));
      crm.children[k.id] = {name: k.name, age: k.age, status: 'active', groups: {[gid]: true}, parents: k.parents, note: '', archived: false, created: iso(fmt(start))};
      // joined a bit later for some kids
      const joinAt = i === co.kids - 1 ? Math.min(past.length - 1, 9) : 0;
      const mine = all.slice(joinAt);
      // subscriptions: one kid per group forgot to renew (shows a small debt), the rest are paid ahead
      const nSubs = i === 1 ? 2 : 3;
      crm.subs[k.id] = {};
      for(let s = 0; s < nSubs && s * perSub < mine.length; s++){
        const from = mine[s * perSub];
        crm.subs[k.id]['demo-s' + k.id.slice(-2) + s] = {gid, n: perSub, from, amount: price, note: pick(['Оплата карткою','Готівка','Переказ на рахунок']), by: BY, at: iso(from, '09:30')};
      }
      past.slice(joinAt).forEach(d => {
        const absent = rnd() < .12;
        (att[d] = att[d] || {})[k.id] = absent ? {s: 'absent', r: pick(REASONS), by: BY, at: iso(d, '17:50')} : {s: 'present', by: BY, at: iso(d, '17:50')};
      });
    }

    // one drop-in visitor (pays per lesson) and one trial lesson in most groups
    if(ci % 2 === 0){
      const k = person(co.age[0]);
      crm.children[k.id] = {name: k.name, age: k.age, status: 'active', groups: {}, visits: {[gid]: true}, parents: k.parents, note: 'Разові відвідування', archived: false, created: iso(past[2])};
      [past.length - 8, past.length - 5, past.length - 2].filter(x => x >= 0).forEach((x, j) => {
        const d = past[x]; const paid = j < 2;
        (att[d] = att[d] || {})[k.id] = Object.assign({s: 'present', guest: true, by: BY, at: iso(d, '17:50')}, paid ? {paid: true, amount: '500', paidAt: iso(d, '18:00'), paidBy: BY} : {});
      });
    }
    if(ci !== 3){
      const k = person(co.age[0] + 1);
      const future = ci % 3 === 0;
      const d = future ? all.find(x => x > fmt(today)) : past[past.length - 3];
      if(d){
        crm.children[k.id] = {name: k.name, age: k.age, status: 'trial', groups: {}, trials: {[gid]: {[d]: {by: BY, at: iso(d, '09:00'), note: future ? 'Прийдуть уперше' : ''}}}, parents: k.parents, note: 'Пробний урок', archived: false, created: iso(d, '09:00')};
        if(!future) (att[d] = att[d] || {})[k.id] = {s: 'present', guest: true, by: BY, at: iso(d, '17:50')};
      }
    }
    // a couple of lesson topics
    past.slice(-2).forEach((d, j) => { (crm.lessons[gid] = crm.lessons[gid] || {})[d] = {topic: j ? 'Повторення і міні-проєкт' : 'Нова тема', comment: '', by: BY, at: iso(d, '18:00')}; });
  });

  // events: a past paid master class and an upcoming free open lesson
  const kids = Object.keys(crm.children);
  const mcDate = fmt(shift(today, -9)), olDate = fmt(shift(today, 6));
  const mc = {kind: 'event', etype: 'master', name: 'Майстер-клас «Роботи з картону»', date: mcDate, time: '12:00', price: '400', note: 'Вік 7–11', archived: false, created: iso(fmt(shift(today, -20))), by: BY, direction: 'Подія', people: {}};
  const evAtt = crm.attendance['demo-ev1'] = {[mcDate]: {}};
  kids.filter((_, i) => i % 6 === 1).slice(0, 6).forEach((cid, i) => {
    mc.people[cid] = Object.assign({by: BY, at: iso(fmt(shift(today, -15)))}, i < 5 ? {paid: true, amount: '400', paidAt: iso(mcDate, '11:45'), paidBy: BY} : {});
    evAtt[mcDate][cid] = {s: 'present', by: BY, at: iso(mcDate, '13:00')};
  });
  crm.groups['demo-ev1'] = mc;
  const ol = {kind: 'event', etype: 'open', name: 'Відкритий урок з програмування', date: olDate, time: '11:00', price: '', note: 'Безкоштовно, за записом', archived: false, created: iso(fmt(shift(today, -3))), by: BY, direction: 'Подія', people: {}};
  kids.filter((_, i) => i % 7 === 3).slice(0, 4).forEach(cid => { ol.people[cid] = {by: BY, at: iso(fmt(shift(today, -2)))}; });
  crm.groups['demo-ev2'] = ol;

  return {crm, groups: schedGroups};
};
