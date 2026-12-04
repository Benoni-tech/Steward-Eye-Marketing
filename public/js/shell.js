/* Header, mega menu and phone menu for pages that only use the site shell (blog). */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var head = $('head');
  var setHead = function () { if (head) head.classList.toggle('clear', scrollY < 40); };
  setHead(); addEventListener('scroll', setHead, { passive: true });

  var btn = $('svcBtn'), mega = $('mega');
  var setMega = function (on) { if (!btn || !mega) return; btn.setAttribute('aria-expanded', String(on)); mega.classList.toggle('on', on); };
  if (btn) btn.addEventListener('click', function () { setMega(btn.getAttribute('aria-expanded') !== 'true'); });
  document.addEventListener('click', function (e) { if (mega && btn && !mega.contains(e.target) && !btn.contains(e.target)) setMega(false); });

  var mm = $('mm'), burger = $('burger'), close = $('mmClose');
  var openMM = function () { if (!mm) return; mm.classList.add('on'); mm.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden'; if (close) close.focus(); };
  var closeMM = function () { if (!mm) return; mm.classList.remove('on'); mm.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; };
  if (burger) burger.addEventListener('click', openMM);
  if (close) close.addEventListener('click', function () { closeMM(); if (burger) burger.focus(); });
  if (mm) mm.querySelectorAll('[data-close]').forEach(function (a) { a.addEventListener('click', closeMM); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeMM(); setMega(false); } });

  var mbar = $('mbar');
  if (mbar) addEventListener('scroll', function () { mbar.classList.toggle('on', scrollY > 400); }, { passive: true });
})();
