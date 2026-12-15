/* Shira Eshel — site behaviour (no dependencies)
   - Smooth "scroll to section" for the nav (Figma: 0.3s ease-out cubic)
   - Mobile menu open / close
   - Make sure background videos play (and pause them when the user prefers reduced motion)
*/
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.menu-toggle');

  /* ---------- Smooth scroll ---------- */
  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }

  function scrollToY(y) {
    var start = window.scrollY;
    var dist = y - start;
    if (reduceMotion || Math.abs(dist) < 2) { window.scrollTo(0, y); return; }
    var duration = 300;
    var t0 = null;
    function step(ts) {
      if (t0 === null) t0 = ts;
      var p = Math.min(1, (ts - t0) / duration);
      window.scrollTo(0, start + dist * easeOutCubic(p));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function targetY(name) {
    if (name === 'top') return 0;
    var el = document.getElementById(name);
    if (!el) return null;
    return Math.round(el.getBoundingClientRect().top + window.scrollY);
  }

  document.addEventListener('click', function (e) {
    var link = e.target.closest('[data-scroll]');
    if (!link) return;
    var y = targetY(link.getAttribute('data-scroll'));
    if (y === null) return;               // section not on this page: follow the normal link
    e.preventDefault();
    closeMenu();
    scrollToY(y);
    if (link.getAttribute('data-scroll') !== 'top') {
      history.replaceState(null, '', '#' + link.getAttribute('data-scroll'));
    } else {
      history.replaceState(null, '', location.pathname);
    }
  });

  // Arriving with a hash (e.g. /#contact from another page): land on the section top
  if (location.hash && location.hash.length > 1) {
    window.addEventListener('load', function () {
      var y = targetY(location.hash.slice(1));
      if (y !== null) window.scrollTo(0, y);
    });
  }

  /* ---------- Mobile menu ---------- */
  function openMenu() {
    if (!header) return;
    header.classList.add('is-open');
    if (toggle) { toggle.setAttribute('aria-expanded', 'true'); toggle.setAttribute('aria-label', 'Close menu'); }
  }
  function closeMenu() {
    if (!header || !header.classList.contains('is-open')) return;
    header.classList.remove('is-open');
    if (toggle) { toggle.setAttribute('aria-expanded', 'false'); toggle.setAttribute('aria-label', 'Open menu'); }
  }
  if (toggle) {
    toggle.addEventListener('click', function (e) {
      e.stopPropagation();
      header.classList.contains('is-open') ? closeMenu() : openMenu();
    });
  }
  // Like the original, tapping the bar itself (not the logo) also toggles the menu
  var bar = header && header.querySelector('.bar');
  if (bar) {
    bar.addEventListener('click', function (e) {
      if (window.innerWidth >= 800 || e.target.closest('a, button')) return;
      header.classList.contains('is-open') ? closeMenu() : openMenu();
    });
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  window.addEventListener('resize', function () { if (window.innerWidth >= 800) closeMenu(); });

  /* ---------- Background videos ---------- */
  var videos = document.querySelectorAll('video[autoplay]');
  videos.forEach(function (v) {
    v.muted = true;
    if (reduceMotion) { v.removeAttribute('autoplay'); v.pause(); return; }
    var p = v.play();
    if (p && p.catch) p.catch(function () { /* autoplay blocked: poster stays visible */ });
  });
})();
