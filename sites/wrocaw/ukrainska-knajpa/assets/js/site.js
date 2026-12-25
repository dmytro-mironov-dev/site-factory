(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* opening hours: index = getDay() (0 = Sunday) */
  var H = { 0: [12, 23], 1: [12, 22], 2: [12, 22], 3: [12, 22], 4: [12, 22], 5: [12, 23], 6: [12, 23] };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };

  /* mobile nav */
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

  /* open state + today's row */
  var now = new Date(), d = now.getDay(), h = H[d], mins = now.getHours() * 60 + now.getMinutes();
  $$('[data-state]').forEach(function (el) {
    var t;
    if (mins >= h[0] * 60 && mins < h[1] * 60) { t = 'Otwarte do ' + h[1] + ':00'; el.classList.add('is-open'); }
    else if (mins < h[0] * 60) { t = 'Dziś otwieramy o ' + h[0] + ':00'; el.classList.add('is-closed'); }
    else { t = 'Zamknięte'; el.classList.add('is-closed'); }
    el.textContent = t;
  });
  $$('[data-today]').forEach(function (el) {
    el.textContent = 'Dziś ' + h[0] + ':00–' + h[1] + ':00';
  });
  $$('tr[data-days]').forEach(function (tr) {
    if (tr.getAttribute('data-days').split(',').indexOf(String(d)) > -1) tr.classList.add('today');
  });

  /* home: plate follows the pierogi line */
  var plate = $('#plate-img');
  if (plate) {
    var items = $$('.pier-list li');
    var show = function (li) {
      var src = li.getAttribute('data-img');
      if (!src || plate.getAttribute('src') === src) return;
      items.forEach(function (i) { i.classList.toggle('on', i === li); });
      plate.classList.add('fade');
      setTimeout(function () {
        plate.src = src; plate.alt = li.getAttribute('data-alt');
        plate.width = li.getAttribute('data-w'); plate.height = li.getAttribute('data-h');
        plate.classList.remove('fade');
      }, 150);
    };
    items.forEach(function (li) {
      li.addEventListener('mouseenter', function () { show(li); });
      li.addEventListener('focus', function () { show(li); });
      li.addEventListener('click', function () { show(li); });
    });
  }

  /* menu: scroll-spy */
  var tabs = $$('.tabs a');
  if (tabs.length && 'IntersectionObserver' in window) {
    var map = {};
    tabs.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          tabs.forEach(function (a) { a.removeAttribute('aria-current'); });
          var a = map[e.target.id];
          if (a) { a.setAttribute('aria-current', 'true'); a.scrollIntoView({ block: 'nearest', inline: 'center' }); }
        }
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
  }

  /* demo forms */
  var cf = $('#contact-form');
  if (cf) cf.addEventListener('submit', function (e) {
    e.preventDefault();
    $('#contact-done').classList.add('show');
    $('#contact-done').focus();
  });

  /* booking widget (demo, nothing is sent) */
  var bw = $('#booking');
  if (bw) {
    var days = ['niedz.', 'pon.', 'wt.', 'śr.', 'czw.', 'pt.', 'sob.'];
    var daysFull = ['niedziela', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota'];
    var months = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
    var st = { date: null, size: 2, time: null };
    var dl = $('#dates'), tl = $('#times'), sz = $('#size'), sum = $('#sum'), wk = $('#weekend-hint'), err = $('#err');
    var fmt = function (dt) { return daysFull[dt.getDay()] + ', ' + dt.getDate() + ' ' + months[dt.getMonth()]; };

    for (var i = 0; i < 14; i++) {
      var dt = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
      var lb = document.createElement('label');
      if (i === 0) lb.className = 'is-today';
      lb.innerHTML = '<input type="radio" name="date" value="' + i + '"' + (i === 0 ? ' checked' : '') + '><span><small>' + (i === 0 ? 'dziś' : days[dt.getDay()]) + '</small><b>' + dt.getDate() + '</b><small>' + months[dt.getMonth()].slice(0, 3) + '</small></span>';
      dl.appendChild(lb);
      if (i === 0) st.date = dt;
      (function (dt) {
        lb.querySelector('input').addEventListener('change', function () { st.date = dt; st.time = null; times(); render(); });
      })(dt);
    }

    function times() {
      var hh = H[st.date.getDay()], out = '', n = 0;
      var last = (hh[1] - 1) * 60; /* indicative: up to one hour before closing */
      var isToday = st.date.toDateString() === now.toDateString();
      var groups = [['Obiad', 12 * 60, 16 * 60], ['Wieczór', 16 * 60, 24 * 60]];
      groups.forEach(function (g) {
        var s = '';
        for (var m = Math.max(g[1], hh[0] * 60); m < g[2] && m <= last; m += 15) {
          if (isToday && m <= mins) continue;
          var v = pad(Math.floor(m / 60)) + ':' + pad(m % 60);
          s += '<label><input type="radio" name="time" value="' + v + '"><span>' + v + '</span></label>'; n++;
        }
        if (s) out += '<p class="tgroup">' + g[0] + '</p><div class="chips">' + s + '</div>';
      });
      tl.innerHTML = out || '<p class="hint">Na dziś nie ma już wolnych godzin w podglądzie, wybierz inny dzień lub zadzwoń.</p>';
      $$('input', tl).forEach(function (r) { r.addEventListener('change', function () { st.time = r.value; render(); }); });
    }

    function render() {
      var wd = st.date.getDay();
      wk.hidden = !(wd === 6 || wd === 0);
      $('#size-hint').className = 'hint' + (st.size >= 9 ? ' warn' : '');
      $('#size-hint').textContent = st.size >= 9 ? 'Większa grupa? Zadzwoń: +48 660 003 265.' : 'Większa grupa? Zadzwoń do nas.';
      sz.textContent = st.size;
      sum.innerHTML = '<dt>Dzień</dt><dd>' + fmt(st.date) + '</dd><dt>Osoby</dt><dd>' + st.size + '</dd><dt>Godzina</dt><dd>' + (st.time || 'wybierz godzinę') + '</dd>';
    }
    $('#minus').addEventListener('click', function () { if (st.size > 1) { st.size--; render(); } });
    $('#plus').addEventListener('click', function () { if (st.size < 12) { st.size++; render(); } });
    $$('[data-note]').forEach(function (b) {
      b.addEventListener('click', function () {
        var ta = $('#note'), on = b.getAttribute('aria-pressed') === 'true';
        b.setAttribute('aria-pressed', !on);
        var t = b.getAttribute('data-note');
        if (!on) ta.value = (ta.value ? ta.value + ', ' : '') + t;
        else ta.value = ta.value.replace(new RegExp(',? ?' + t), '').replace(/^, /, '');
      });
    });
    bw.addEventListener('submit', function (e) {
      e.preventDefault();
      err.textContent = '';
      if (!st.time) { err.textContent = 'Wybierz godzinę.'; return; }
      var nm = $('#nm'), ph = $('#ph');
      if (!nm.value.trim() || !ph.value.trim()) { err.textContent = 'Podaj imię i numer telefonu.'; (nm.value.trim() ? ph : nm).focus(); return; }
      var dn = $('#done');
      $('#done-text').textContent = nm.value.trim() + ', ' + fmt(st.date) + ', godz. ' + st.time + ', ' + st.size + ' os.';
      dn.classList.add('show'); dn.focus();
      dn.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    times(); render();
  }
})();
