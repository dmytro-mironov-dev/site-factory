(function () {
  'use strict';
  var TEL = '+48 660 003 265';
  var H = { 0: [12, 23], 1: [12, 22], 2: [12, 22], 3: [12, 22], 4: [12, 22], 5: [12, 23], 6: [12, 23] };
  var DN = ['niedz.', 'pon.', 'wt.', 'śr.', 'czw.', 'pt.', 'sob.'];
  var DF = ['niedziela', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota'];
  var MN = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
  function p2(n) { return n < 10 ? '0' + n : '' + n; }
  function range(d) { return p2(H[d][0]) + ':00–' + p2(H[d][1]) + ':00'; }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* nav */
  var burger = $('.burger'), nav = $('#nav');
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var o = nav.classList.toggle('open');
      burger.setAttribute('aria-expanded', o ? 'true' : 'false');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); burger.focus(); }
    });
  }
  var here = (location.pathname.split('/').pop() || 'index.html');
  $$('.nav a').forEach(function (a) { if (a.getAttribute('href') === here) a.setAttribute('aria-current', 'page'); });

  /* open today */
  var now = new Date(), d = now.getDay(), mins = now.getHours() * 60 + now.getMinutes();
  var txt, o = H[d][0] * 60, c = H[d][1] * 60;
  if (mins >= o && mins < c) txt = 'Dziś otwarte ' + range(d) + ', zapraszamy';
  else if (mins < o) txt = 'Dziś otwieramy o ' + p2(H[d][0]) + ':00 (' + range(d) + ')';
  else { var n = (d + 1) % 7; txt = 'Na dziś zamknięte, jutro ' + range(n); }
  $$('[data-open]').forEach(function (el) { el.textContent = txt; });
  $$('[data-days]').forEach(function (el) {
    if (el.getAttribute('data-days').split(',').indexOf('' + d) > -1) { el.classList.add('is-today'); el.setAttribute('aria-current', 'date'); }
  });

  /* menu tabs scroll-spy */
  var tabs = $$('.tabs a');
  if (tabs.length && 'IntersectionObserver' in window) {
    var map = {};
    tabs.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        tabs.forEach(function (a) { a.removeAttribute('aria-current'); });
        var a = map[e.target.id];
        if (a) {
          a.setAttribute('aria-current', 'true');
          var box = a.parentNode;
          box.scrollLeft = a.offsetLeft - box.clientWidth / 2 + a.offsetWidth / 2;
        }
      });
    }, { rootMargin: '-30% 0px -65% 0px' });
    $$('.msec').forEach(function (s) { io.observe(s); });
  }

  /* booking widget (demo, nothing is sent) */
  var form = $('#book');
  if (form) {
    var datesEl = $('#dates'), timesEl = $('#times'), sizeOut = $('#size'), minus = $('#minus'), plus = $('#plus');
    var wk = $('#weekend'), big = $('#bigparty'), sTime = $('#s-time'), sDate = $('#s-date'), sSize = $('#s-size');
    var st = { date: null, size: 2, time: null };
    var base = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var btns = [];
    for (var i = 0; i < 14; i++) {
      var dt = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'date' + (i === 0 ? ' today' : '');
      b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', 'false');
      b.setAttribute('aria-label', DF[dt.getDay()] + ', ' + dt.getDate() + ' ' + MN[dt.getMonth()] + (i === 0 ? ' (dziś)' : ''));
      b.innerHTML = '<small>' + DN[dt.getDay()] + '</small><b>' + dt.getDate() + '</b><small>' + (i === 0 ? 'dziś' : MN[dt.getMonth()].slice(0, 3)) + '</small>';
      b._d = dt; datesEl.appendChild(b); btns.push(b);
      b.addEventListener('click', (function (btn) { return function () { pickDate(btn); }; })(b));
    }
    datesEl.addEventListener('keydown', function (e) {
      var k = e.key, idx = btns.indexOf(document.activeElement);
      if (idx < 0) return;
      var nx = k === 'ArrowRight' || k === 'ArrowDown' ? idx + 1 : k === 'ArrowLeft' || k === 'ArrowUp' ? idx - 1 : -1;
      if (nx >= 0 && nx < btns.length) { e.preventDefault(); btns[nx].focus(); pickDate(btns[nx]); }
    });
    function pickDate(btn) {
      btns.forEach(function (x) { x.setAttribute('aria-checked', 'false'); x.tabIndex = -1; });
      btn.setAttribute('aria-checked', 'true'); btn.tabIndex = 0;
      st.date = btn._d; st.time = null;
      var wd = st.date.getDay();
      wk.hidden = !(wd === 0 || wd === 6);
      buildTimes(); update();
    }
    function buildTimes() {
      timesEl.innerHTML = '';
      var wd = st.date.getDay(), open = H[wd][0] * 60, last = H[wd][1] * 60 - 60;
      var isToday = st.date.getTime() === base.getTime(), nowM = now.getHours() * 60 + now.getMinutes(), any = false;
      for (var m = open; m <= last; m += 15) {
        if (isToday && m < nowM + 30) continue;
        any = true;
        var t = p2(Math.floor(m / 60)) + ':' + p2(m % 60);
        var c = document.createElement('button');
        c.type = 'button'; c.className = 'chip'; c.textContent = t; c.setAttribute('aria-pressed', 'false');
        c.addEventListener('click', (function (btn, tt) { return function () {
          $$('.chip', timesEl).forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
          btn.setAttribute('aria-pressed', 'true'); st.time = tt; update();
        }; })(c, t));
        timesEl.appendChild(c);
      }
      if (!any) timesEl.innerHTML = '<p class="hint">Na dziś nie ma już wolnych godzin do wyboru. Wybierz inny dzień albo zadzwoń: ' + TEL + '.</p>';
    }
    function update() {
      sSize.textContent = st.size + (st.size === 1 ? ' osoba' : st.size < 5 ? ' osoby' : ' osób');
      sDate.textContent = st.date ? DF[st.date.getDay()] + ', ' + st.date.getDate() + ' ' + MN[st.date.getMonth()] : 'wybierz dzień';
      sTime.textContent = st.time || 'wybierz godzinę';
      sizeOut.textContent = st.size; minus.disabled = st.size <= 1; plus.disabled = st.size >= 12;
      big.hidden = st.size < 8;
    }
    minus.addEventListener('click', function () { if (st.size > 1) { st.size--; update(); } });
    plus.addEventListener('click', function () { if (st.size < 12) { st.size++; update(); } });
    $$('[data-note]').forEach(function (c) {
      c.addEventListener('click', function () {
        var on = c.getAttribute('aria-pressed') !== 'true';
        c.setAttribute('aria-pressed', on ? 'true' : 'false');
        var ta = $('#note'), w = c.getAttribute('data-note'), v = ta.value;
        if (on && v.indexOf(w) < 0) ta.value = v ? v + ', ' + w : w;
        else if (!on) ta.value = v.replace(new RegExp('(, )?' + w), '').replace(/^, /, '');
      });
    });
    pickDate(btns[0]); update();
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nm = $('#name'), ph = $('#phone'), ok = true, msg = $('#err');
      [nm, ph].forEach(function (f) { f.removeAttribute('aria-invalid'); });
      var errs = [];
      if (!st.time) errs.push('wybierz godzinę');
      if (!nm.value.trim()) { nm.setAttribute('aria-invalid', 'true'); errs.push('wpisz imię i nazwisko'); }
      if (!/[0-9]{6,}/.test(ph.value.replace(/[\s+()-]/g, ''))) { ph.setAttribute('aria-invalid', 'true'); errs.push('wpisz numer telefonu'); }
      if (errs.length) { msg.textContent = 'Uzupełnij: ' + errs.join(', ') + '.'; ok = false; var f = $('[aria-invalid=true]'); if (f) f.focus(); return; }
      msg.textContent = '';
      $('#ok-name').textContent = nm.value.trim();
      $('#ok-sum').textContent = sDate.textContent + ', godz. ' + st.time + ', ' + sSize.textContent;
      $('#book-wrap').hidden = true;
      var s = $('#success'); s.hidden = false; s.setAttribute('tabindex', '-1'); s.focus();
      s.scrollIntoView({ block: 'start' });
    });
    var again = $('#again');
    if (again) again.addEventListener('click', function () {
      $('#success').hidden = true; $('#book-wrap').hidden = false; form.reset();
      $$('[data-note]').forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
      st.time = null; pickDate(btns[0]); update();
    });
  }

  /* contact form (demo) */
  var cf = $('#cform');
  if (cf) {
    cf.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = $('#cmsg'), m = $('#cerr');
      if (!f.value.trim()) { f.setAttribute('aria-invalid', 'true'); m.textContent = 'Napisz, w czym możemy pomóc.'; f.focus(); return; }
      f.removeAttribute('aria-invalid'); m.textContent = '';
      cf.hidden = true; var s = $('#cok'); s.hidden = false; s.setAttribute('tabindex', '-1'); s.focus();
    });
  }
})();
