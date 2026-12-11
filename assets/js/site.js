/* stanleyblyth.com · shared behaviour: nav rule on scroll, copy buttons, year */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.SB = { reduce: reduce };

  var nav = document.querySelector('.nav');
  if (nav) {
    var onScroll = function () { nav.classList.toggle('is-scrolled', window.scrollY > 8); };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    var status = document.querySelector('.copy-status'), t;
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      var done = function () {
        btn.classList.add('copied');
        if (status) status.textContent = 'Email address copied';
        clearTimeout(t); t = setTimeout(function () { btn.classList.remove('copied'); if (status) status.textContent = ''; }, 1800);
      };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () { location.href = 'mailto:' + text; });
      else location.href = 'mailto:' + text;
    });
  });

  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
