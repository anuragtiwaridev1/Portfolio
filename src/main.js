/* Portfolio behaviour. No external libraries. All text is set with textContent (never innerHTML). */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, ctx) { return (ctx || document).querySelector(s); };
  var $$ = function (s, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(s)); };

  /* ---------- Theme toggle ---------- */
  var themeBtn = $('#theme-toggle');
  function applyThemeLabel() {
    var dark = root.getAttribute('data-theme') === 'dark';
    themeBtn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    themeBtn.setAttribute('aria-pressed', dark ? 'false' : 'true');
    var meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#0B0A14' : '#F8FAFC');
  }
  if (themeBtn) {
    applyThemeLabel();
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { window.localStorage.setItem('theme', next); } catch (e) { /* ignore */ }
      applyThemeLabel();
    });
  }

  /* ---------- Mobile menu ---------- */
  var menuBtn = $('#menu-btn');
  var nav = $('#site-nav');
  function setMenu(open) {
    if (!menuBtn || !nav) return;
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
    $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
    });
    window.addEventListener('resize', function () { if (window.innerWidth > 900) setMenu(false); });
  }

  /* ---------- Header state + nav resume button ---------- */
  var header = $('#site-header');
  var navResume = $('#nav-resume');
  var hero = $('#home');
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle('scrolled', y > 8);
    if (navResume && hero) navResume.classList.toggle('show', y > hero.offsetHeight - 120);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Active section highlight ---------- */
  var links = $$('[data-nav]');
  var sections = links.map(function (a) { return document.getElementById(a.getAttribute('data-nav')); }).filter(Boolean);
  function setActive(id) {
    links.forEach(function (a) {
      var on = a.getAttribute('data-nav') === id;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  if ('IntersectionObserver' in window && sections.length) {
    var visible = {};
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { visible[en.target.id] = en.isIntersecting ? en.intersectionRatio : 0; });
      var best = null, bestRatio = 0;
      sections.forEach(function (s) { if ((visible[s.id] || 0) > bestRatio) { best = s.id; bestRatio = visible[s.id]; } });
      setActive(best);
    }, { rootMargin: '-35% 0px -45% 0px', threshold: [0, 0.1, 0.25, 0.5, 0.75, 1] });
    sections.forEach(function (s) { spy.observe(s); });
    if (hero) spy.observe(hero);
  }

  /* ---------- Typing headline (only the role line) ---------- */
  var typed = $('#typed');
  if (typed && !reduceMotion) {
    var roles = [];
    try { roles = JSON.parse(typed.getAttribute('data-roles') || '[]'); } catch (e) { roles = []; }
    if (roles.length > 1) {
      var ri = 0, ci = roles[0].length, deleting = true;
      var tick = function () {
        var word = roles[ri];
        if (deleting) {
          ci--;
          typed.textContent = word.slice(0, ci);
          if (ci <= 0) { deleting = false; ri = (ri + 1) % roles.length; }
          return setTimeout(tick, 35);
        }
        word = roles[ri];
        ci++;
        typed.textContent = word.slice(0, ci);
        if (ci >= word.length) { deleting = true; return setTimeout(tick, 1800); }
        return setTimeout(tick, 70);
      };
      setTimeout(tick, 2000);
    }
  }

  /* ---------- Scroll reveal ---------- */
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var targets = $$('.section .card, .section .timeline > li, .section-title, .about-photo, .callout, .carousel, .form');
    var io = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); obs.unobserve(en.target); } });
    }, { threshold: 0.12 });
    targets.forEach(function (t) { t.classList.add('reveal'); io.observe(t); });
  }

  /* ---------- Carousel ---------- */
  var track = $('#track');
  var prev = $('#prev');
  var next = $('#next');
  var dots = $$('.dot-btn');
  if (track) {
    var slides = $$('.slide', track);
    var step = function () {
      var s = slides[0];
      if (!s) return 300;
      return s.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 20);
    };
    var go = function (dir) {
      track.scrollBy({ left: dir * step(), behavior: reduceMotion ? 'auto' : 'smooth' });
    };
    var current = function () { return Math.min(slides.length - 1, Math.max(0, Math.round(track.scrollLeft / step()))); };
    var syncUi = function () {
      var idx = current();
      var atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
      if (atEnd) idx = slides.length - 1;
      dots.forEach(function (d, i) { d.setAttribute('aria-selected', i === idx ? 'true' : 'false'); });
      if (prev) prev.disabled = track.scrollLeft <= 4;
      if (next) next.disabled = atEnd;
    };
    if (prev) prev.addEventListener('click', function () { go(-1); });
    if (next) next.addEventListener('click', function () { go(1); });
    dots.forEach(function (d, i) {
      d.addEventListener('click', function () {
        track.scrollTo({ left: i * step(), behavior: reduceMotion ? 'auto' : 'smooth' });
      });
    });
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    });
    track.addEventListener('scroll', function () { window.requestAnimationFrame(syncUi); }, { passive: true });
    window.addEventListener('resize', syncUi);
    syncUi();
  }

  /* ---------- Case-study dialogs ---------- */
  $$('[data-open]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var dlg = document.getElementById('case-' + btn.getAttribute('data-open'));
      if (!dlg) return;
      if (typeof dlg.showModal === 'function') {
        dlg.showModal();
        document.body.style.overflow = 'hidden';
        dlg._opener = btn;
      } else {
        dlg.setAttribute('open', '');
      }
    });
  });
  $$('dialog.modal').forEach(function (dlg) {
    function restore() {
      document.body.style.overflow = '';
      if (dlg._opener) { dlg._opener.focus(); dlg._opener = null; }
    }
    dlg.addEventListener('close', restore);
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg) dlg.close(); /* click on the backdrop */
    });
    $$('[data-close]', dlg).forEach(function (b) {
      b.addEventListener('click', function () { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); });
    });
  });

  /* ---------- Contact form ---------- */
  var form = $('#contact-form');
  if (form) {
    var status = $('#form-status');
    var send = $('#send');
    var msg = $('#f-msg');
    var count = $('#count');
    var lastSent = 0;

    if (msg && count) {
      msg.addEventListener('input', function () { count.textContent = msg.value.length + ' / 2000'; });
    }
    var say = function (text, kind) {
      status.textContent = text;
      status.className = 'status' + (kind ? ' ' + kind : '');
    };
    var emailOk = function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); };

    form.addEventListener('submit', function (e) {
      var endpoint = form.getAttribute('data-endpoint') || '';
      if (!endpoint) { e.preventDefault(); say('The contact form is not set up yet.', 'err'); return; }
      e.preventDefault();

      var name = form.elements.name;
      var email = form.elements.email;
      var message = form.elements.message;
      var honey = form.elements._honey;
      [name, email, message].forEach(function (f) { f.removeAttribute('aria-invalid'); });

      if (honey && honey.value) { say('Thanks! Your message was sent.', 'ok'); return; } /* bot: pretend success */

      var bad = null;
      if (!name.value.trim()) bad = name;
      else if (!emailOk(email.value.trim())) bad = email;
      else if (message.value.trim().length < 10) bad = message;
      if (bad) {
        bad.setAttribute('aria-invalid', 'true');
        say(bad === name ? 'Please enter your name.' : bad === email ? 'Please enter a valid email address.' : 'Please write a message of at least 10 characters.', 'err');
        bad.focus();
        return;
      }
      if (Date.now() - lastSent < 30000) { say('Please wait a little before sending another message.', 'err'); return; }

      send.disabled = true;
      say('Sending…', '');
      var body = {
        name: name.value.trim().slice(0, 100),
        email: email.value.trim().slice(0, 200),
        message: message.value.trim().slice(0, 2000),
        _subject: 'New portfolio message',
        _template: 'table',
        _honey: ''
      };
      var ctrl = window.AbortController ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 15000);

      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(body),
        signal: ctrl ? ctrl.signal : undefined
      })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, data: d }; }); })
        .then(function (res) {
          var success = res.ok && (res.data.success === true || res.data.success === 'true');
          if (success) {
            lastSent = Date.now();
            form.reset();
            if (count) count.textContent = '0 / 2000';
            say('Thanks! Your message was sent.', 'ok');
          } else {
            say('Sorry, the message could not be sent. Please try again later.', 'err');
          }
        })
        .catch(function () { say('Network problem. Please check your connection and try again.', 'err'); })
        .then(function () { clearTimeout(timer); send.disabled = false; });
    });
  }

  /* ---------- Back to top (instant if reduced motion) ---------- */
  var yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
