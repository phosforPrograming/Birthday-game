/*  Статистика «Ледового».
ид разв AKfycby8OWz1usw8APhI1c99IawOErphwLDJo5CVpi24UH2B1cdRu8RlojcvV7XZkIZgyd2kpQ
    Собирает:
      • сколько людей зашло и с какого устройства;
      • на какой вопрос какой вариант выбрали и правильно ли;
      • сколько дошли до финала и сколько раз переигрывали.

    Куда уходит:
      • ENDPOINT — приёмник (Google Apps Script из папки telegram/),
        он присылает итоги и ответы в Телеграм и складывает всё в таблицу;
      • COUNTER_ID — необязательный счётчик Яндекс.Метрики, если захочется
        ещё и графики с воронкой.

    Пока ENDPOINT и COUNTER_ID пустые, скрипт ничего не отправляет.
    Проверка без приёмника: открыть сайт с ?stats=debug — события в консоли.
*/

(function () {
  'use strict';

  var ENDPOINT = 'https://script.google.com/macros/s/AKfycby8OWz1usw8APhI1c99IawOErphwLDJo5CVpi24UH2B1cdRu8RlojcvV7XZkIZgyd2kpQ/exec?k=svoyaIgra';    // ← адрес приёмника из telegram/README.md, вида https://script.google.com/macros/s/…/exec?k=…
  var COUNTER_ID = 0;   // ← необязательно: номер счётчика Яндекс.Метрики

  var DEBUG = /[?&]stats=debug\b/.test(location.search);
  var VERSION = /мобильная/i.test(document.title) ? 'mobile' : 'pc';

  var state = { q: '', step: 0, tries: 0, right: 0, wrong: 0, choice: null, history: [] };
  var queue = [];

  /* ---------- служебное ---------- */

  function clip(value, limit) {
    var s = String(value == null ? '' : value).replace(/\s+/g, ' ').replace(/^ | $/g, '');
    return s.length > limit ? s.slice(0, limit - 1) + '…' : s;
  }

  function sid() {
    try {
      var v = sessionStorage.getItem('led_sid');
      if (!v) {
        v = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
        sessionStorage.setItem('led_sid', v);
      }
      return v;
    } catch (e) {
      return 'anon';
    }
  }

  /* ---------- Метрика (необязательно) ---------- */

  if (COUNTER_ID) {
    (function (m, e, t, r, i, k, a) {
      m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); };
      m[i].l = 1 * new Date();
      for (var j = 0; j < document.scripts.length; j++) {
        if (document.scripts[j].src === r) return;
      }
      k = e.createElement(t); a = e.getElementsByTagName(t)[0];
      k.async = 1; k.src = r; a.parentNode.insertBefore(k, a);
    })(window, document, 'script', 'https://mc.yandex.ru/metrika/tag.js', 'ym');

    window.ym(COUNTER_ID, 'init', {
      clickmap: true,
      trackLinks: true,
      accurateTrackBounce: true
    });
  }

  /* ---------- отправка ---------- */

  function post(payload) {
    var body = JSON.stringify(payload);

    // sendBeacon не блокирует страницу и не требует CORS-ответа
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(ENDPOINT, body)) return true;
    } catch (e) { /* пробуем дальше */ }

    try {
      fetch(ENDPOINT, {
        method: 'POST',
        mode: 'no-cors',
        keepalive: true,
        headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
        body: body
      });
      return true;
    } catch (e) { /* остаётся только консоль */ }

    return false;
  }

  function track(goal, params, extra) {
    var p = params || {};
    p.v = VERSION;

    if (DEBUG) {
      (window.__ledStats = window.__ledStats || []).push({ goal: goal, params: p, extra: extra, ts: Date.now() });
      if (window.console && console.log) console.log('[stats]', goal, p, extra || '');
    }
    queue.push({ goal: goal, params: p });

    try {
      if (COUNTER_ID && typeof window.ym === 'function') {
        window.ym(COUNTER_ID, 'reachGoal', goal, p);
      }
    } catch (e) { /* Метрика не должна ломать игру */ }

    if (ENDPOINT) {
      var body = {
        sid: sid(),
        e: goal,
        p: p,
        t: new Date().toISOString(),
        v: VERSION,
        href: location.href,
        ua: navigator.userAgent
      };
      if (extra) body.h = extra;
      post(body);
    }
  }

  /* ---------- викторина ---------- */

  function readQuestion() {
    var el = document.getElementById('qtext');
    return el ? el.textContent.replace(/\s+/g, ' ').replace(/^ | $/g, '') : '';
  }

  function onScreen(id) {
    if (id === 'start') {
      track('quiz_start', {});
    } else if (id === 'quiz') {
      var text = readQuestion();
      if (text && text !== state.q) {
        state.q = text;
        state.step += 1;
        state.tries = 0;
        state.choice = null;
      }
    } else if (id === 'ok' || id === 'bad') {
      answer(id === 'ok');
    } else if (id === 'win') {
      track('quiz_finish', {
        right: state.right,
        wrong: state.wrong,
        tries: state.tries
      }, state.history.slice());
      state = { q: '', step: 0, tries: 0, right: 0, wrong: 0, choice: null, history: [] };
    }
  }

  function answer(ok) {
    if (!state.q) return;
    var chosen = state.choice ? state.choice.text : '';
    state.choice = null;
    if (ok) state.right += 1; else state.wrong += 1;

    state.history.push({ q: state.q, a: chosen, ok: ok ? 1 : 0, t: state.tries + 1 });

    track('quiz_answer', {
      q: clip(state.q, 90),
      a: clip(chosen, 40),
      ok: ok ? 1 : 0,
      t: state.tries + 1,
      n: state.step
    });
    state.tries += 1;
  }

  function watchScreen(el) {
    new MutationObserver(function () {
      if (el.classList && el.classList.contains('on')) onScreen(el.id);
    }).observe(el, { attributes: true, attributeFilter: ['class'] });
  }

  function onClick(e) {
    var t = e.target;
    var opt = t && t.closest ? t.closest('.opt') : null;
    if (opt) {
      state.choice = { k: opt.getAttribute('data-k'), text: (opt.textContent || '').trim() };
    }
  }

  function boot() {
    try {
      var screens = document.querySelectorAll('.screen');
      for (var i = 0; i < screens.length; i++) watchScreen(screens[i]);

      var cake = document.getElementById('cakeFrame');
      if (cake) {
        new MutationObserver(function () {
          if (!cake.hidden && cake.getAttribute('srcdoc')) track('quiz_cake', {});
        }).observe(cake, { attributes: true, attributeFilter: ['hidden', 'srcdoc'] });
      }

      document.addEventListener('click', onClick, true);

      track('open', {
        w: Math.round(window.innerWidth || 0),
        h: Math.round(window.innerHeight || 0),
        ref: document.referrer ? 1 : 0
      });
    } catch (e) {
      if (window.console && console.warn) console.warn('[stats] не инициализировалась:', e);
    }
  }

  window.ledStats = { track: track, version: VERSION, events: queue };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
