/* Ukraińska Knajpa: nav, open-today, menu scroll-spy, request widget (demo, nothing is sent) */
(function () {
  'use strict';
  var HOURS = { 0: [12, 23], 1: [12, 22], 2: [12, 22], 3: [12, 22], 4: [12, 22], 5: [12, 23], 6: [12, 23] };
  var DAYS = ['niedziela', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota'];
  var DAYS_S = ['niedz.', 'pon.', 'wt.', 'śr.', 'czw.', 'pt.', 'sob.'];
  var MONTHS = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };

  /* nav */
  var tg = $('.nav-toggle'), nav = $('#nav');
  if (tg && nav) {
    tg.addEventListener('click', function () {
      var o = nav.classList.toggle('open');
      tg.setAttribute('aria-expanded', o);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { nav.classList.remove('open'); tg.setAttribute('aria-expanded', 'false'); tg.focus(); }
    });
  }
  var here = location.pathname.split('/').pop() || 'index.html';
  $$('#nav a').forEach(function (a) { if (a.getAttribute('href') === here) a.setAttribute('aria-current', 'page'); });

  /* open today */
  var now = new Date(), d = now.getDay(), h = HOURS[d];
  var open = now.getHours() + now.getMinutes() / 60;
  var txt;
  if (open >= h[0] && open < h[1]) txt = 'Dziś otwarte ' + h[0] + ':00–' + h[1] + ':00';
  else if (open < h[0]) txt = 'Dziś otwieramy o ' + h[0] + ':00 (' + h[0] + ':00–' + h[1] + ':00)';
  else txt = 'Dziś zamknięte, jutro od 12:00';
  $$('.js-today').forEach(function (el) { el.innerHTML = '<span class="dot" aria-hidden="true"></span>' + txt; });
  $$('table.hours tr[data-day]').forEach(function (tr) { if (+tr.dataset.day === d) { tr.classList.add('today'); tr.setAttribute('aria-current', 'date'); } });

  /* menu scroll-spy */
  var tabs = $$('.tabs a');
  if (tabs.length && 'IntersectionObserver' in window) {
    var map = {};
    tabs.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          tabs.forEach(function (a) { a.classList.remove('on'); a.removeAttribute('aria-current'); });
          var a = map[e.target.id];
          if (a) {
            a.classList.add('on'); a.setAttribute('aria-current', 'true');
            var box = a.parentNode.parentNode;
            box.scrollTo({ left: a.offsetLeft - box.clientWidth / 2 + a.clientWidth / 2, behavior: 'auto' });
          }
        }
      });
    }, { rootMargin: '-140px 0px -65% 0px' });
    $$('.msec').forEach(function (s) { io.observe(s); });
  }

  /* request widget */
  var f = $('#req');
  if (!f) return;
  var st = { date: null, n: 2, time: '' };
  var dates = $('#dates'), times = $('#times'), out = $('#n'), sum = $('#sum'), wk = $('#wk');
  var days = [];
  for (var i = 0; i < 14; i++) { var x = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i); days.push(x); }
  days.forEach(function (x, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-pressed', 'false');
    b.setAttribute('aria-label', DAYS[x.getDay()] + ' ' + x.getDate() + ' ' + MONTHS[x.getMonth()] + (i === 0 ? ' (dziś)' : ''));
    if (i === 0) b.className = 'today';
    b.innerHTML = '<small>' + (i === 0 ? 'dziś' : DAYS_S[x.getDay()]) + '</small>' + x.getDate() + '<small>' + (x.getMonth() + 1) + '.</small>';
    b.addEventListener('click', function () { pickDate(i); });
    dates.appendChild(b);
  });
  function pickDate(i) {
    st.date = days[i]; st.time = '';
    $$('button', dates).forEach(function (b, j) { b.setAttribute('aria-pressed', j === i); });
    var dd = st.date.getDay();
    wk.hidden = !(dd === 5 || dd === 6 || dd === 0);
    slots(); render();
  }
  function slots() {
    times.innerHTML = '';
    var hr = HOURS[st.date.getDay()], isToday = st.date.toDateString() === now.toDateString(), c = 0;
    for (var m = hr[0] * 60; m <= (hr[1] - 1) * 60; m += 15) {
      if (isToday && m <= now.getHours() * 60 + now.getMinutes() + 30) continue;
      var t = pad(Math.floor(m / 60)) + ':' + pad(m % 60), b = document.createElement('button');
      b.type = 'button'; b.textContent = t; b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () {
        st.time = this.textContent;
        $$('button', times).forEach(function (o) { o.setAttribute('aria-pressed', o === b2(this)); }, this);
        render();
      });
      times.appendChild(b); c++;
    }
    if (!c) times.innerHTML = '<p class="hint">Na dziś nie ma już wolnych godzin do zgłoszenia. Wybierz inny dzień albo zadzwoń.</p>';
  }
  function b2(x) { return x; }
  $('#minus').addEventListener('click', function () { st.n = Math.max(1, st.n - 1); render(); });
  $('#plus').addEventListener('click', function () { st.n = Math.min(12, st.n + 1); render(); });
  $$('#occ button').forEach(function (b) {
    b.addEventListener('click', function () {
      var on = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', on);
      var ta = $('#note'), w = b.textContent.trim();
      if (on) ta.value = (ta.value ? ta.value + ', ' : '') + w;
      else ta.value = ta.value.replace(new RegExp(',? ?' + w), '').replace(/^, /, '');
    });
  });
  function render() {
    out.textContent = st.n;
    $('#minus').disabled = st.n <= 1; $('#plus').disabled = st.n >= 12;
    var s = st.date ? DAYS[st.date.getDay()] + ', ' + st.date.getDate() + ' ' + MONTHS[st.date.getMonth()] : 'wybierz dzień';
    sum.innerHTML = '<strong>' + s + '</strong>, ' + (st.time ? 'godz. ' + st.time : 'wybierz godzinę') + ', ' + st.n + ' ' + (st.n === 1 ? 'osoba' : st.n < 5 ? 'osoby' : 'osób');
  }
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!st.date || !st.time) { sum.innerHTML += '<br><strong>Najpierw wybierz dzień i godzinę.</strong>'; $('#dates button').focus(); return; }
    if (!f.reportValidity()) return;
    $('#done').classList.add('show');
    $('#done').focus();
    $('#done-sum').innerHTML = sum.innerHTML;
    $('#send').disabled = true;
  });
  pickDate(0); render();
})();
