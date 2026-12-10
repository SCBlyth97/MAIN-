/* stanleyblyth.com · shared behaviour (smooth scroll, cursor, reveals, magnetic buttons) */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  window.SB = { reduce: reduce, fine: fine };

  /* ---- smooth scroll (Lenis), driven by GSAP's ticker when present ---- */
  if (!reduce && window.Lenis) {
    var lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    window.SB.lenis = lenis;
    if (window.gsap && window.ScrollTrigger) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
    }
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href');
        if (id.length > 1 && document.querySelector(id)) { e.preventDefault(); lenis.scrollTo(id, { offset: -40 }); }
      });
    });
  }

  /* ---- reveals ---- */
  var targets = document.querySelectorAll('.reveal, .split');
  if (reduce || !('IntersectionObserver' in window)) {
    targets.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -5% 0px' });
    targets.forEach(function (el) { io.observe(el); });
  }

  /* ---- custom cursor ---- */
  if (fine && !reduce) {
    document.documentElement.classList.add('has-cursor');
    var dot = document.createElement('div'); dot.className = 'cursor';
    var ring = document.createElement('div'); ring.className = 'cursor-ring';
    document.body.appendChild(dot); document.body.appendChild(ring);
    var mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    addEventListener('pointermove', function (e) {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = 'translate(' + mx + 'px,' + my + 'px) translate(-50%,-50%)';
    }, { passive: true });
    (function loop() {
      rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
      ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px) translate(-50%,-50%)';
      requestAnimationFrame(loop);
    })();
    document.addEventListener('pointerover', function (e) {
      if (e.target.closest('a, button, [data-hover]')) ring.classList.add('is-hover');
    });
    document.addEventListener('pointerout', function (e) {
      if (e.target.closest('a, button, [data-hover]')) ring.classList.remove('is-hover');
    });
  }

  /* ---- magnetic elements ---- */
  if (fine && !reduce) {
    document.querySelectorAll('[data-magnetic]').forEach(function (el) {
      var strength = parseFloat(el.getAttribute('data-magnetic')) || 0.35;
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        // lean toward the cursor, max 10px
        var x = Math.max(-10, Math.min(10, (e.clientX - r.left - r.width / 2) * strength));
        var y = Math.max(-10, Math.min(10, (e.clientY - r.top - r.height / 2) * strength));
        el.style.transform = 'translate(' + x + 'px,' + y + 'px)';
      });
      el.addEventListener('pointerleave', function () {
        el.style.transition = 'transform 0.6s cubic-bezier(0.22,1,0.36,1)';
        el.style.transform = '';
        setTimeout(function () { el.style.transition = ''; }, 600);
      });
    });
  }

  /* ---- liquid glass nav ---- */
  var nav = document.querySelector('.nav');
  if (nav) {
    // Chromium can refract the backdrop through an SVG filter; others keep the frosted glass
    if (/Chrome\//.test(navigator.userAgent) && !/Edg\/|OPR\//.test(navigator.userAgent) && CSS.supports('backdrop-filter', 'url(#lg)')) {
      var ns = 'http://www.w3.org/2000/svg';
      var svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.setAttribute('aria-hidden', 'true');
      svg.style.position = 'absolute';
      svg.innerHTML = '<filter id="lg" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.01 0.035" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="16" xChannelSelector="R" yChannelSelector="G"/></filter>';
      document.body.appendChild(svg);
      document.documentElement.classList.add('lg-refract');
    }
    var glass = function () { nav.classList.toggle('is-glass', window.scrollY > 60); };
    addEventListener('scroll', glass, { passive: true }); glass();
  }

  /* ---- back navigation slides the other way ---- */
  addEventListener('pagereveal', function (e) {
    try {
      var a = window.navigation && navigation.activation;
      if (e.viewTransition && a && a.navigationType === 'traverse' && a.from && a.entry && a.entry.index < a.from.index) e.viewTransition.types.add('back');
    } catch (err) {}
  });

  /* ---- year ---- */
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
