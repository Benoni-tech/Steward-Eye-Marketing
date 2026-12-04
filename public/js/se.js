/* Steward Eye: shared browser helpers. Loaded before every public page script.
   - SE.post(): sends JSON with the CSRF token header the server expects
   - SE.track(): privacy-friendly analytics (no names, no phone numbers, no IP stored)
   - SE.loadTaken(): which call times are already booked
   The server validates everything again; nothing here is trusted. */
(function () {
  'use strict';
  var cookie = function (name) {
    var m = document.cookie.match('(?:^|; )' + name.replace(/[.$?*|{}()[\]\\/+^]/g, '\\$&') + '=([^;]*)');
    return m ? decodeURIComponent(m[1]) : '';
  };

  async function post(url, data) {
    try {
      var r = await fetch(url, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'content-type': 'application/json', 'x-se-csrf': cookie('se_csrf') },
        body: JSON.stringify(data),
      });
      var j = {};
      try { j = await r.json(); } catch (e) { /* empty body */ }
      return { ok: r.ok, status: r.status, error: j.error, data: j };
    } catch (e) {
      return { ok: false, status: 0, error: 'Network problem. Check your connection and try again.' };
    }
  }

  // ---- booked times for a day (YYYY-MM-DD) ----
  var taken = new Set();
  async function loadTaken(day) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return;
    try {
      var r = await fetch('/api/slots?date=' + encodeURIComponent(day), { credentials: 'same-origin' });
      if (!r.ok) return;
      var j = await r.json();
      (Array.isArray(j.taken) ? j.taken : []).forEach(function (t) { var n = Date.parse(t); if (!isNaN(n)) taken.add(n); });
    } catch (e) { /* calendar still works, server re-checks */ }
  }

  // ---- anonymous visitor id (random, first-party, no personal data) ----
  var vid = '';
  try {
    vid = localStorage.getItem('se_vid') || '';
    if (!/^[a-f0-9]{32}$/.test(vid)) {
      var a = new Uint8Array(16); crypto.getRandomValues(a);
      vid = Array.from(a, function (b) { return b.toString(16).padStart(2, '0'); }).join('');
      localStorage.setItem('se_vid', vid);
    }
  } catch (e) { vid = ''; }

  var params = new URLSearchParams(location.search);
  var utm = {
    source: (params.get('utm_source') || '').slice(0, 40),
    campaign: (params.get('utm_campaign') || '').slice(0, 60),
  };
  var pagePath = function () {
    var h = location.hash && /^#[a-z]{2,12}$/.test(location.hash) ? location.hash : '';
    return (location.pathname + h).slice(0, 120);
  };

  var tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { /* old browser */ }
  function track(type, extra) {
    var body = Object.assign({ t: type, path: pagePath(), ref: document.referrer.slice(0, 200), vid: vid, utm: utm }, type === 'pv' && tz ? { tz: tz.slice(0, 40) } : {}, extra || {});
    try {
      fetch('/api/track', {
        method: 'POST', keepalive: true, credentials: 'same-origin',
        headers: { 'content-type': 'application/json', 'x-se-csrf': cookie('se_csrf') },
        body: JSON.stringify(body),
      }).catch(function () {});
    } catch (e) { /* never break the page for analytics */ }
  }

  // page views, including the service routes that change with the #hash
  var started = Date.now(), maxScroll = 0;
  addEventListener('scroll', function () {
    var h = document.documentElement.scrollHeight - innerHeight;
    if (h > 0) maxScroll = Math.max(maxScroll, Math.min(1, scrollY / h));
  }, { passive: true });
  var sendLeave = function () {
    track('leave', { ms: Math.min(Date.now() - started, 3600000), scroll: Math.round(maxScroll * 100) / 100 });
    started = Date.now(); maxScroll = 0;
  };
  addEventListener('pagehide', sendLeave);
  addEventListener('hashchange', function () { if (/^#[a-z]{2,12}$/.test(location.hash)) { sendLeave(); track('pv'); } });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { track('pv'); });
  else track('pv');

  // Next.js links (the blog) change the page without reloading, so this script does not run again.
  // Count those moves too: time on the page being left, then a view of the new one, referred by this site.
  var lastPath = location.pathname, lastHref = location.href;
  var onNav = function () {
    if (location.pathname === lastPath) return; // same page (hash or scroll state only)
    track('leave', { path: lastPath.slice(0, 120), ms: Math.min(Date.now() - started, 3600000), scroll: Math.round(maxScroll * 100) / 100 });
    started = Date.now(); maxScroll = 0;
    track('pv', { ref: lastHref.slice(0, 200) });
    lastPath = location.pathname; lastHref = location.href;
  };
  var push = history.pushState;
  history.pushState = function () { var r = push.apply(this, arguments); onNav(); return r; };
  addEventListener('popstate', onNav);

  // button clicks (only the visible label, never form values)
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('a.cta-w, button.cta-w, [data-track]');
    if (!el) return;
    var label = (el.getAttribute('data-track') || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60);
    if (label) track('cta', { label: label });
  }, true);

  // Links to a home section that isn't on this page go to that section's own page (e.g. #book -> /book)
  var PAGES = { book: '/book-a-call', check: '/health-check', plans: '/pricing', faq: '/faq', process: '/how-we-work', waiting: '/meet-them', meet: '/meet-them', stories: '/blog', work: '/work', services: '/services' };
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented) return;
    var id = a.getAttribute('href').slice(1);
    if (!id || document.getElementById(id) || !PAGES[id]) return;
    e.preventDefault();
    var topic = a.getAttribute('data-topic');
    location.href = PAGES[id] + (topic ? '?topic=' + encodeURIComponent(topic) : '');
  });
  // the menu link for this page is marked as current
  function markCurrent() {
    var here = location.pathname.replace(/\/$/, '') || '/';
    document.querySelectorAll('header a[href], #mm a[href], footer a[href]').forEach(function (a) {
      if (a.getAttribute('href') === here) a.setAttribute('aria-current', 'page');
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', markCurrent); else markCurrent();

  // health check result, kept for this visit so a booking can include it
  function saveHealth(score, firstLeak) {
    try { sessionStorage.setItem('se_health', JSON.stringify({ score: score, firstLeak: firstLeak })); } catch (e) { /* ignore */ }
    track('health', { score: score, label: firstLeak || 'none' });
  }
  function lastHealth() {
    try {
      var h = JSON.parse(sessionStorage.getItem('se_health') || 'null');
      if (h && typeof h.score === 'number') return { score: h.score, firstLeak: String(h.firstLeak || '') };
    } catch (e) { /* ignore */ }
    return null;
  }

  // "Get started" on a plan opens a WhatsApp chat with the plan already written in.
  // Mark the link with data-wa="the plan" (and data-ref="a short code" to tell chats apart).
  // The click is counted by the cta tracker above, using data-track.
  var WA = '233533806791';
  function waLink(plan, ref) {
    var h = lastHealth();
    var msg = 'Hi Steward Eye, I\'d like to get started with ' + plan + '.\nMy business: ' +
      (h ? '\nMy health check score: ' + h.score + '/100' : '') + (ref ? '\nRef: ' + ref : '');
    return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-wa]');
    if (a) a.href = waLink(a.getAttribute('data-wa'), a.getAttribute('data-ref'));
  }, true);

  // hero videos: with reduced motion, no playback; the home film holds its last frame (the king) instead
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('video.hero-vid').forEach(function (v) {
      v.removeAttribute('autoplay'); v.pause();
      if (v.hasAttribute('data-hold')) {
        var end = function () { v.currentTime = Math.max(0, v.duration - 0.05); };
        if (v.readyState >= 1) end(); else v.addEventListener('loadedmetadata', end, { once: true });
      }
    });
  }

  // moving dial on the main buttons: work out how far it travels to land on the words
  window.fitCta = function () {
    document.querySelectorAll('.cta-w.anim').forEach(function (b) {
      var s = b.querySelector('span'), i = b.querySelector('i');
      if (!s || !i || !b.offsetWidth) return;
      var d = i.offsetLeft - (s.offsetLeft + s.offsetWidth * 0.42);
      b.style.setProperty('--tr', -Math.max(40, d) + 'px');
    });
  };
  window.fitCta(); addEventListener('resize', window.fitCta);
  if (document.fonts) document.fonts.ready.then(window.fitCta);
  // the sticky phone bar is hidden (display:none) until the page is narrow; measure again once it shows
  var mbar = document.getElementById('mbar');
  if (mbar && 'MutationObserver' in window) new MutationObserver(window.fitCta).observe(mbar, { attributes: true, attributeFilter: ['class'] });

  // phone menu: Services opens a short list of the services
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.mm-tg');
    if (!b) return;
    var on = b.getAttribute('aria-expanded') !== 'true', list = document.getElementById(b.getAttribute('aria-controls'));
    b.setAttribute('aria-expanded', String(on));
    if (list) list.hidden = !on;
  });

  window.SE = { post: post, track: track, waLink: waLink, taken: taken, loadTaken: loadTaken, saveHealth: saveHealth, lastHealth: lastHealth, formStart: Date.now() };
})();
