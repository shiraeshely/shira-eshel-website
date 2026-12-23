/* shira-eshel.com – site behaviour (no framework) */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  var root = $('.root');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var lastFocus = null;

  /* ---------- accessibility menu ---------- */
  var A = { fs: 0, hc: false, hl: false, still: false, rf: false };
  try { var saved = JSON.parse(store.get('se-a11y') || 'null'); if (saved) for (var k in A) if (k in saved) A[k] = saved[k]; } catch (e) {}
  var KEYS = ['hc', 'hl', 'still', 'rf'];
  var panel = $('#a11y-panel');
  var a11yBtn = $('[data-act="toggleA11y"]');
  function applyA11y() {
    if (!root) return;
    root.classList.toggle('a11y-hc', !!A.hc);
    root.classList.toggle('a11y-hl', !!A.hl);
    root.classList.toggle('a11y-still', !!A.still);
    root.classList.toggle('a11y-rf', !!A.rf);
    root.style.zoom = [1, 1.12, 1.25][A.fs] || 1;
    var lab = panel && panel.querySelector('[aria-live]');
    if (lab) lab.textContent = ['100%', '112%', '125%'][A.fs];
    $$('[data-act="a11yToggles.pick"]').forEach(function (b) {
      var on = !!A[KEYS[+b.getAttribute('data-i')]];
      b.setAttribute('aria-checked', String(on));
      b.style.background = on ? 'rgba(127,162,255,0.16)' : '#1C1E25';
      b.style.borderColor = on ? '#7FA2FF' : '#2A2D35';
      var st = b.children[1]; if (st) st.textContent = on ? 'On' : 'Off';
    });
    $$('video[data-bg]').forEach(function (v) { if (A.still) v.pause(); });
  }
  function saveA11y() { store.set('se-a11y', JSON.stringify(A)); applyA11y(); }
  function setPanel(open) {
    if (!panel) return;
    panel.style.display = open ? 'block' : 'none';
    if (a11yBtn) a11yBtn.setAttribute('aria-expanded', String(open));
    if (open) { var x = panel.querySelector('.a11y-x'); if (x) x.focus(); }
  }

  /* ---------- cookie banner ---------- */
  var ck = $('.ck');
  var ckAn = false;
  function ckPanes(custom) {
    if (!ck) return;
    ck.children[0].style.display = custom ? 'none' : 'flex';
    ck.children[1].style.display = custom ? 'block' : 'none';
  }
  function ckSwitch() {
    var sw = ck && ck.querySelector('.ck-sw'); if (!sw) return;
    sw.setAttribute('aria-checked', String(ckAn));
    sw.style.background = ckAn ? '#7FA2FF' : '#3A3E48';
    var i = sw.querySelector('i'); if (i) i.style.left = ckAn ? '23px' : '3px';
  }
  function ckSet(v) { store.set('se-cookies', v); if (ck) ck.style.display = 'none'; }
  if (ck) {
    var c = store.get('se-cookies');
    ckAn = c === 'all';
    if (!c) { ck.style.display = 'block'; ckPanes(false); }
    ckSwitch();
  }

  /* ---------- mobile menu ---------- */
  var menuBtn = $('.hdr-menu'), mnav = $('#m-nav');
  function setMenu(open) {
    if (!menuBtn || !mnav) return;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'סגירת התפריט' : 'פתיחת התפריט');
    mnav.classList.toggle('open', open);
  }
  if (mnav) $$('a', mnav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });

  /* ---------- work filter ---------- */
  var FILTERS = ['all', 'web', 'graphic'];
  function filterWork(i) {
    var f = FILTERS[i];
    $$('[data-act="chips.pick"]').forEach(function (b, j) {
      var on = j === i;
      b.setAttribute('aria-selected', String(on));
      b.style.background = on ? '#7FA2FF' : 'transparent';
      b.style.color = on ? '#0E0F12' : '#C9CCD3';
    });
    $$('[data-cat]').forEach(function (c) { c.hidden = !(f === 'all' || c.getAttribute('data-cat') === f); });
  }

  /* ---------- project sheets: video + image viewer ---------- */
  var DATA = [];
  try { var dj = $('#pj-data'); if (dj) DATA = JSON.parse(dj.textContent); } catch (e) {}
  var vm = $('.vm'), lb = $('.lb'), lbItem = -1, lbIdx = 0;
  function openVideo(i) {
    var p = DATA[i]; if (!p || !p.vid || !vm) return;
    lastFocus = document.activeElement;
    var v = vm.querySelector('video');
    v.src = p.vid;
    var cap = vm.querySelector('.vm-cap');
    cap.children[0].textContent = p.name;
    var a = cap.children[1];
    if (p.url) { a.href = p.url; a.style.display = 'inline'; } else a.style.display = 'none';
    vm.style.display = 'flex';
    document.documentElement.style.overflow = 'hidden';
    var pr = v.play(); if (pr && pr.catch) pr.catch(function () {});
    vm.querySelector('.vm-x').focus();
  }
  function closeVideo() {
    if (!vm || vm.style.display === 'none') return;
    var v = vm.querySelector('video'); v.pause(); v.removeAttribute('src'); v.load();
    vm.style.display = 'none';
    document.documentElement.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  function showImg() {
    var p = DATA[lbItem], n = p.imgs.length, img = lb.querySelector('img');
    img.src = p.imgs[lbIdx];
    img.alt = p.name + ', image ' + (lbIdx + 1) + ' of ' + n;
    var cnt = lb.querySelector('span'); if (cnt) cnt.textContent = p.name + ' · ' + (lbIdx + 1) + ' / ' + n;
    $$('[aria-label="Previous image"],[aria-label="Next image"]', lb).forEach(function (b) { b.style.display = n > 1 ? 'grid' : 'none'; });
  }
  function openImages(i) {
    var p = DATA[i]; if (!p || !p.imgs || !p.imgs.length || !lb) return;
    lastFocus = document.activeElement;
    lbItem = i; lbIdx = 0; showImg();
    lb.style.display = 'flex';
    document.documentElement.style.overflow = 'hidden';
    lb.querySelector('[aria-label="Close image viewer"]').focus();
  }
  function closeImages() {
    if (!lb || lb.style.display === 'none') return;
    lb.style.display = 'none'; lbItem = -1;
    document.documentElement.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  function stepImg(d) { if (lbItem < 0) return; var n = DATA[lbItem].imgs.length; lbIdx = (lbIdx + d + n) % n; showImg(); }

  /* ---------- one click handler for everything ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-act]');
    if (!t) {
      if (panel && panel.style.display === 'block' && !e.target.closest('#a11y-panel')) setPanel(false);
      if (mnav && mnav.classList.contains('open') && !e.target.closest('.hdr-wrap')) setMenu(false);
      if (vm && e.target === vm) closeVideo();
      if (lb && e.target === lb) closeImages();
      return;
    }
    var act = t.getAttribute('data-act'), i = +t.getAttribute('data-i');
    switch (act) {
      case 'toggleA11y': setPanel(panel.style.display !== 'block'); break;
      case 'closeA11y': setPanel(false); if (a11yBtn) a11yBtn.focus(); break;
      case 'fsDown': A.fs = Math.max(0, A.fs - 1); saveA11y(); break;
      case 'fsUp': A.fs = Math.min(2, A.fs + 1); saveA11y(); break;
      case 'a11yToggles.pick': A[KEYS[i]] = !A[KEYS[i]]; saveA11y(); break;
      case 'resetA11y': A = { fs: 0, hc: false, hl: false, still: false, rf: false }; saveA11y(); break;
      case 'ckAccept': ckSet('all'); break;
      case 'ckReject': ckSet('necessary'); break;
      case 'ckCustomize': ckPanes(true); break;
      case 'ckToggleAn': ckAn = !ckAn; ckSwitch(); break;
      case 'ckSave': ckSet(ckAn ? 'all' : 'necessary'); break;
      case 'openCookies': if (ck) { ck.style.display = 'block'; ckPanes(true); ckSwitch(); } break;
      case 'menu': setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'); break;
      case 'chips.pick': filterWork(i); break;
      case 'cards.open': if (DATA[i] && DATA[i].vid) openVideo(i); else openImages(i); break;
      case 'cards.playVid': openVideo(i); break;
      case 'vClose': closeVideo(); break;
      case 'lbClose': closeImages(); break;
      case 'lbPrev': stepImg(-1); break;
      case 'lbNext': stepImg(1); break;
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeVideo(); closeImages(); setMenu(false); if (panel && panel.style.display === 'block') { setPanel(false); if (a11yBtn) a11yBtn.focus(); } }
    if (lb && lb.style.display === 'flex') { if (e.key === 'ArrowLeft') stepImg(-1); if (e.key === 'ArrowRight') stepImg(1); }
  });

  /* ---------- home hero light + tilt ---------- */
  var hero = $('[data-hero]');
  if (hero && !reduce && window.matchMedia('(hover: hover)').matches) {
    var raf = 0, mx = 0, my = 0;
    hero.addEventListener('mousemove', function (e) {
      var r = hero.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top;
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0;
        hero.style.setProperty('--sx', mx + 'px'); hero.style.setProperty('--sy', my + 'px');
        if (!A.still) {
          hero.style.setProperty('--tx', ((-(my / r.height - 0.5)) * 6).toFixed(2) + 'deg');
          hero.style.setProperty('--ty', (((mx / r.width) - 0.5) * 8).toFixed(2) + 'deg');
        }
      });
    });
    hero.addEventListener('mouseleave', function () { hero.style.setProperty('--tx', '0deg'); hero.style.setProperty('--ty', '0deg'); });
  }

  /* ---------- count-up numbers ---------- */
  var nums = $$('.stat-n');
  if (nums.length && !reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        var el = en.target, to = +el.getAttribute('data-to'), suf = el.getAttribute('data-suf'), t0 = performance.now();
        (function step(now) {
          var k = Math.min(1, (now - t0) / 1600), v = Math.round(to * (1 - Math.pow(1 - k, 3)));
          el.textContent = v + suf;
          if (k < 1) requestAnimationFrame(step);
        })(t0);
      });
    }, { threshold: 0.4 });
    nums.forEach(function (n) { n.textContent = '0' + n.getAttribute('data-suf'); io.observe(n); });
  }

  applyA11y();
})();
