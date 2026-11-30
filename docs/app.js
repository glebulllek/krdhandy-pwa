(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ORDERS = [
    { id: 27, cat: 'уборка', city: 'Краснодар', date: '05.12', time: '12:00', pay: 700, status: 'OPEN' },
    { id: 25, cat: 'уборка', city: 'Краснодар', date: '05.12', time: '12:00', pay: 700, status: 'OPEN' },
    { id: 23, cat: 'сборка мебели', city: 'Краснодар', date: '06.12', time: '10:00', pay: 1200, status: 'OPEN' },
  ];
  const DEALS = [{ id: 12, order: 27, status: 'ACTIVE', note: 'Ожидает подтверждения сдачи работы.' }];
  const state = { tab: 'home', step: 0, draft: {}, mode: 'wizard' };

  function strip() {
    $('#strip').innerHTML = [
      [DEALS.length, 'СДЕЛКИ'], [ORDERS.length, 'ЗАКАЗЫ'], [0, 'ПЛАТЕЖИ'], [0, 'ЗАВЕРШЕНО'],
    ].map(([n, label]) => `<div><b>${n}</b><span>${label}</span></div>`).join('');
  }

  function priorityCard(o) {
    return `<div class="priority"><div class="no">#${o.id}<em>RUB</em></div>
      <div class="meta"><span class="tag open">${o.status}</span><span class="tag test">TEST</span></div>
      <div class="sum"><b>${o.pay} ₽</b><span>${esc(o.cat)} · ${esc(o.city)} · ${o.date} ${o.time}</span></div></div>`;
  }
  function rows(list) {
    return `<div class="rows">${list.map((o) => `<div class="row"><span class="n">#${o.id}</span>
      <span class="t"><b>${esc(o.cat)}</b><small>${esc(o.city)} · ${o.date} · ${o.time}</small></span>
      <span class="r"><b>${o.pay} ₽</b><small>${o.status}</small></span></div>`).join('')}</div>`;
  }
  function render() {
    $$('.panel').forEach((p) => { p.hidden = p.dataset.tab !== state.tab; });
    $$('#tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === state.tab));
    const head = (title, right) => `<div class="h"><h2>${title}</h2><span>${right}</span></div>`;
    $('#panel-home').innerHTML = head('ДОСТУПНЫЕ ЗАКАЗЫ', String(ORDERS.length).padStart(2, '0') + ' ОТКРЫТО') +
      priorityCard(ORDERS[0]) + rows(ORDERS.slice(1));
    $('#panel-list').innerHTML = head('ВСЕ ЗАКАЗЫ', 'ТЕСТОВЫЕ ДАННЫЕ') + rows(ORDERS);
    $('#panel-deals').innerHTML = head('СДЕЛКИ', 'РЕАЛЬНЫХ НЕТ') + (DEALS.length ? DEALS.map((d) =>
      `<div class="deal"><div class="top-row"><b>СДЕЛКА #${d.id}</b><span class="tag ok">${d.status}</span></div>
       <p>Заказ #${d.order}. ${esc(d.note)}</p></div>`).join('') : '<p>Активных сделок нет.</p>');
    $('#panel-profile').innerHTML = head('ПРОФИЛЬ', 'READ-ONLY') +
      `<div class="profile"><b>Мастер №42</b><p>Краснодар · тестовый профиль. Реальных сделок и платежей нет.
       Публикация бесплатна; комиссия 10% удерживается только после «Беру заказ».</p></div>`;
    $('#primaryCta').textContent = state.tab === 'deals' ? 'Открыть сделку' : 'Откликнуться';
    $('#ctaNote').textContent = state.tab === 'deals'
      ? 'СДЕЛКА #12 · ACTIVE · ПОДТВЕРЖДЕНИЕ ЗАКАЗЧИКА'
      : 'ПУБЛИКАЦИЯ БЕСПЛАТНА · КОМИССИЯ 10% ПОСЛЕ «БЕРУ ЗАКАЗ»';
    strip();
  }

  function toast(text) {
    const el = $('#toast');
    el.textContent = text;
    el.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => { el.hidden = true; }, 2600);
  }

  function openDeal() {
    state.mode = 'deal';
    $('#sheetTitle').textContent = 'СДЕЛКА #12';
    $('#sheetBody').innerHTML = `<div class="step">ACTIVE · TEST</div><h3>Работа в процессе</h3>
      <p>Заказ #27. Исполнитель отметил выполнение; заказчик подтверждает завершение в боте.
      Платежи и комиссия не меняются в этой демо-версии.</p>
      <div class="profile" style="margin-top:18px"><b>Следующее состояние</b><p>DONE → отзыв. Деньги движутся только после реального подтверждения в backend.</p></div>`;
    $('#sheetNext').textContent = 'ОТМЕТИТЬ СДАЧУ В ДЕМО →';
    $('#sheet').hidden = false;
  }

  const STEPS = [
    ['ШАГ 1 / 3', 'Что нужно сделать?', 'Коротко опишите работу. Это демо: данные никуда не отправляются.', 'category', 'Например: уборка квартиры'],
    ['ШАГ 2 / 3', 'Где и когда?', 'Укажите город и удобное время. Реальные заказы создаёт бот.', 'place', 'Краснодар, 05.12, 12:00'],
    ['ШАГ 3 / 3', 'Подтверждение', 'Проверьте черновик. Кнопка ниже только сохраняет его в этой сессии.', 'review', ''],
  ];
  function wizard() {
    state.mode = 'wizard';
    const [kicker, title, note, field, ph] = STEPS[state.step];
    let body = `<div class="step">${kicker}</div><h3>${title}</h3><p>${note}</p>`;
    if (field === 'review') {
      body += `<div class="profile" style="margin-top:18px"><b>${esc(state.draft.category || '—')}</b>
        <p>${esc(state.draft.place || '—')}</p></div>`;
    } else {
      body += `<div class="field"><label>${field === 'category' ? 'Работа' : 'Город и время'}</label>
        <input id="wInput" type="text" placeholder="${ph}" value="${esc(state.draft[field] || '')}"></div>`;
    }
    $('#sheetBody').innerHTML = body;
    $('#sheetTitle').textContent = 'НОВЫЙ ОТКЛИК';
    $('#sheetNext').textContent = state.step === 2 ? 'СОХРАНИТЬ ЧЕРНОВИК →' : 'ДАЛЬШЕ →';
    $('#sheet').hidden = false;
    const input = $('#wInput');
    if (input) input.focus();
  }
  function next() {
    const input = $('#wInput');
    if (input) state.draft[STEPS[state.step][3]] = input.value.trim();
    if (state.step < 2) { state.step += 1; wizard(); return; }
    $('#sheet').hidden = true;
    toast('ЧЕРНОВИК СОХРАНЁН В ДЕМО · ДЕНЬГИ НЕ ДВИГАЛИСЬ');
    state.step = 0;
  }

  function boot() {
    const tg = window.Telegram && window.Telegram.WebApp;
    $('#ctxChip').textContent = tg ? 'TELEGRAM' : 'DEMO';
    if (tg) { try { tg.ready(); tg.expand(); } catch (_) { /* older clients */ } }
    $$('#tabs button').forEach((b) => b.addEventListener('click', () => { state.tab = b.dataset.tab; render(); }));
    $('#primaryCta').addEventListener('click', () => { if (state.tab === 'deals') openDeal(); else wizard(); });
    $('#sheetNext').addEventListener('click', () => { if (state.mode === 'deal') { $('#sheet').hidden = true; toast('СДАЧА ОТМЕЧЕНА В ДЕМО · BACKEND НЕ ИЗМЕНЁН'); return; } next(); });
    $('#sheetBack').addEventListener('click', () => { if (state.mode === 'deal') { $('#sheet').hidden = true; return; } if (state.step > 0) { state.step -= 1; wizard(); } else $('#sheet').hidden = true; });
    $('#sheetClose').addEventListener('click', () => { $('#sheet').hidden = true; state.step = 0; });
    render();
    if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
