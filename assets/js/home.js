/* stanleyblyth.com · home page effects
   1. particle portrait (hero)
   2. the squiggle: a line that draws itself through the story as you scroll
   3. number crunches, scramble text
   4. lab card glow + tilt
   5. the line straightens out at the end
*/
(function () {
  'use strict';

  var reduce = window.SB && window.SB.reduce;
  var fine = window.SB && window.SB.fine;
  var ACID = '#c8ff3d';

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function fmt(n) { return Math.round(n).toLocaleString('en-US'); }

  /* =========================================================
     1. PARTICLE PORTRAIT
     ========================================================= */
  (function portrait() {
    var canvas = document.getElementById('portrait');
    var hero = document.querySelector('.hero');
    if (!canvas || !canvas.getContext) { document.documentElement.classList.add('no-canvas'); return; }
    var ctx = canvas.getContext('2d');
    var img = new Image();
    var parts = [], W = 0, H = 0, dpr = 1, visible = true, start = 0;
    var mouse = { x: -9999, y: -9999 };
    var scrollP = 0;

    img.onload = build;
    img.onerror = function () { document.documentElement.classList.add('no-canvas'); };
    img.src = 'assets/img/portrait-dots.png';

    function build() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      var r = hero.getBoundingClientRect();
      W = r.width; H = r.height;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var mobile = W < 760;
      // display box for the portrait
      var boxH = mobile ? H * 0.62 : H * 0.92;
      var boxW = boxH * (img.width / img.height);
      if (mobile && boxW > W * 1.05) { boxW = W * 1.05; boxH = boxW * (img.height / img.width); }
      var ox = mobile ? (W - boxW) / 2 + W * 0.08 : W - boxW - W * 0.04;
      var oy = mobile ? H * 0.04 : H - boxH;

      var target = mobile ? 1700 : 3600;
      var step = Math.max(3, Math.sqrt((boxW * boxH * 0.55) / target));
      var cols = Math.floor(boxW / step), rows = Math.floor(boxH / step);

      var off = document.createElement('canvas');
      off.width = cols; off.height = rows;
      var octx = off.getContext('2d');
      octx.drawImage(img, 0, 0, cols, rows);
      var data;
      try { data = octx.getImageData(0, 0, cols, rows).data; }
      catch (e) { document.documentElement.classList.add('no-canvas'); return; }

      parts = [];
      for (var y = 0; y < rows; y++) {
        for (var x = 0; x < cols; x++) {
          var i = (y * cols + x) * 4;
          var a = data[i + 3];
          if (a < 120) continue;
          var lum = (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;
          var size = 0.35 + Math.pow(lum, 1.35) * (step * 0.62);
          var hx = ox + x * step + (Math.random() - 0.5) * step * 0.3;
          var hy = oy + y * step + (Math.random() - 0.5) * step * 0.3;
          // intro: start along a squiggle running across the hero
          var t = Math.random();
          var sx = -40 + t * (W + 80);
          var sy = H * 0.55 + Math.sin(t * Math.PI * 5) * H * 0.12 + Math.sin(t * 23) * 18;
          parts.push({
            hx: hx, hy: hy, x: reduce ? hx : sx, y: reduce ? hy : sy, vx: 0, vy: 0,
            s: size, l: lum, acid: Math.random() < 0.05,
            d: (hx - ox) / boxW * 0.5 + Math.random() * 0.5,
            dx: (Math.random() - 0.5) * 2, dy: -0.4 - Math.random()
          });
        }
      }
      start = performance.now();
      if (reduce) draw(0); else requestAnimationFrame(tick);
    }

    function tick(now) {
      if (visible) draw(now);
      requestAnimationFrame(tick);
    }

    function draw(now) {
      ctx.clearRect(0, 0, W, H);
      var t = (now - start) / 1000;
      var fade = 1 - clamp(scrollP * 1.3, 0, 1);
      if (fade <= 0) return;
      var R = 120, R2 = R * R;
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        if (!reduce) {
          var go = clamp((t - p.d * 1.1) / 1.2, 0, 1);
          var k = go > 0 ? 0.045 + go * 0.03 : 0;
          p.vx += (p.hx - p.x) * k;
          p.vy += (p.hy - p.y) * k;
          var mdx = p.x - mouse.x, mdy = p.y - mouse.y, md2 = mdx * mdx + mdy * mdy;
          if (md2 < R2) {
            var f = (1 - md2 / R2) * 7;
            var md = Math.sqrt(md2) || 1;
            p.vx += (mdx / md) * f; p.vy += (mdy / md) * f;
          }
          p.vx *= 0.8; p.vy *= 0.8;
          p.x += p.vx; p.y += p.vy;
        }
        var ex = p.x + p.dx * scrollP * 260, ey = p.y + p.dy * scrollP * 420;
        var alpha = (0.25 + p.l * 0.75) * fade;
        ctx.fillStyle = p.acid ? 'rgba(200,255,61,' + alpha + ')' : 'rgba(242,239,232,' + alpha + ')';
        ctx.fillRect(ex - p.s / 2, ey - p.s / 2, p.s, p.s);
      }
    }

    if (fine && !reduce) {
      hero.addEventListener('pointermove', function (e) {
        var r = canvas.getBoundingClientRect();
        mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
      });
      hero.addEventListener('pointerleave', function () { mouse.x = mouse.y = -9999; });
    }
    if (!reduce) {
      addEventListener('touchmove', function (e) {
        var r = canvas.getBoundingClientRect(), tch = e.touches[0];
        mouse.x = tch.clientX - r.left; mouse.y = tch.clientY - r.top;
      }, { passive: true });
      addEventListener('touchend', function () { mouse.x = mouse.y = -9999; });
    }

    addEventListener('scroll', function () {
      scrollP = clamp(window.scrollY / (hero.offsetHeight || 1), 0, 1);
      if (reduce) draw(0);
    }, { passive: true });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(hero);
    }

    var rt;
    var lastW = innerWidth;
    addEventListener('resize', function () {
      if (Math.abs(innerWidth - lastW) < 40 && innerWidth < 760) return; // ignore mobile URL-bar jitter
      lastW = innerWidth;
      clearTimeout(rt); rt = setTimeout(function () { if (img.complete) build(); }, 200);
    });
  })();

  /* =========================================================
     2. THE SQUIGGLE
     ========================================================= */
  (function squiggle() {
    var story = document.querySelector('.story');
    if (!story) return;
    var svg = story.querySelector('.squiggle');
    var path = svg.querySelector('.squiggle-path');
    var ghost = svg.querySelector('.squiggle-ghost');
    var head = svg.querySelector('.squiggle-head');
    var stops = Array.prototype.slice.call(story.querySelectorAll('.stop'));
    var len = 0, samples = [], stopLens = [], drawn = 0, target = 0, lastH = 0;

    function build() {
      var sr = story.getBoundingClientRect();
      var W = sr.width, H = story.offsetHeight;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      svg.setAttribute('preserveAspectRatio', 'none');
      svg.style.height = H + 'px';
      lastH = H;
      var mobile = W < 860;

      var pts = stops.map(function (s) {
        var d = s.querySelector('.stop-dot').getBoundingClientRect();
        var b = s.getBoundingClientRect();
        return { x: d.left + d.width / 2 - sr.left, y: d.top + d.height / 2 - sr.top, bottom: b.bottom - sr.top };
      });
      if (!pts.length) return;

      var d = 'M' + pts[0].x + ' 0 L' + pts[0].x + ' ' + pts[0].y;
      for (var i = 0; i < pts.length - 1; i++) {
        var A = pts[i], B = pts[i + 1];
        var Ly = A.bottom + (B.y - A.bottom) * 0.5;
        var dir, Lx, h, r;
        if (mobile) {
          dir = i % 2 ? -1 : 1; Lx = A.x + dir * 4; h = 26; r = 13;
        } else {
          dir = B.x > A.x ? 1 : -1; Lx = (A.x + B.x) / 2; h = Math.abs(B.x - A.x) * 0.32; r = clamp(W * 0.035, 30, 54);
        }
        var sweep = dir > 0 ? 0 : 1;
        var drop = A.bottom + Math.min(40, (B.y - A.bottom) * 0.1);
        d += ' L' + A.x + ' ' + drop;
        d += ' C' + A.x + ' ' + (drop + (Ly - drop) * 0.8) + ' ' + (Lx - dir * h) + ' ' + Ly + ' ' + Lx + ' ' + Ly;
        d += ' A' + r + ' ' + r + ' 0 0 ' + sweep + ' ' + Lx + ' ' + (Ly - 2 * r);
        d += ' A' + r + ' ' + r + ' 0 0 ' + sweep + ' ' + Lx + ' ' + Ly;
        d += ' C' + (Lx + dir * h) + ' ' + Ly + ' ' + B.x + ' ' + (B.y - (B.y - Ly) * 0.7) + ' ' + B.x + ' ' + B.y;
      }
      var Z = pts[pts.length - 1];
      d += ' L' + Z.x + ' ' + (Z.bottom + 30);
      d += ' C' + Z.x + ' ' + (Z.bottom + 220) + ' ' + (W / 2) + ' ' + (H - 220) + ' ' + (W / 2) + ' ' + (H + 40);

      path.setAttribute('d', d);
      ghost.setAttribute('d', d);
      len = path.getTotalLength();
      path.style.strokeDasharray = len + ' ' + len;

      // monotonic lookup: path length -> furthest y reached so far
      samples = [];
      var maxY = -Infinity, stepL = 6;
      for (var l = 0; l <= len; l += stepL) {
        var p = path.getPointAtLength(l);
        if (p.y > maxY) maxY = p.y;
        samples.push(maxY);
      }
      stopLens = pts.map(function (pt) { return lenForY(pt.y); });
      update(true);
    }

    function lenForY(y) {
      var lo = 0, hi = samples.length - 1;
      if (y <= samples[0]) return 0;
      if (y >= samples[hi]) return len;
      while (lo < hi) { var mid = (lo + hi) >> 1; if (samples[mid] < y) lo = mid + 1; else hi = mid; }
      return lo * 6;
    }

    function update(snap) {
      var sr = story.getBoundingClientRect();
      var y = innerHeight * 0.62 - sr.top;
      target = reduce ? len : lenForY(y);
      if (snap) drawn = target;
    }

    var fired = [];
    function render() {
      drawn += (target - drawn) * 0.12;
      if (Math.abs(target - drawn) < 0.5) drawn = target;
      path.style.strokeDashoffset = (len - drawn);
      if (len) {
        var p = path.getPointAtLength(clamp(drawn, 0, len));
        head.setAttribute('cx', p.x); head.setAttribute('cy', p.y);
        head.style.opacity = drawn > 2 && drawn < len - 2 ? 1 : 0;
      }
      for (var i = 0; i < stops.length; i++) {
        var on = drawn >= stopLens[i] - 4;
        if (on && !fired[i]) { fired[i] = true; stops[i].classList.add('on'); activate(stops[i]); }
      }
      requestAnimationFrame(render);
    }

    addEventListener('scroll', function () { update(false); }, { passive: true });
    var rt;
    addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(build, 150); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(build);
    addEventListener('load', build);
    if ('ResizeObserver' in window) {
      new ResizeObserver(function () {
        if (Math.abs(story.offsetHeight - lastH) > 1) { clearTimeout(rt); rt = setTimeout(build, 60); }
      }).observe(story);
    }
    build();
    requestAnimationFrame(render);
  })();

  /* =========================================================
     3. CRUNCH + SCRAMBLE
     ========================================================= */
  function activate(stop) {
    stop.querySelectorAll('.crunch').forEach(crunch);
    stop.querySelectorAll('.scramble').forEach(scramble);
  }

  function crunch(el) {
    var from = parseFloat(el.getAttribute('data-from'));
    var to = parseFloat(el.getAttribute('data-to'));
    var suffix = el.getAttribute('data-suffix') || '';
    if (reduce) { el.textContent = fmt(to) + suffix; return; }
    var dur = 2200, t0 = performance.now();
    (function step(now) {
      var t = clamp((now - t0) / dur, 0, 1);
      var e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      el.textContent = fmt(from + (to - from) * e) + suffix;
      if (t < 1) requestAnimationFrame(step);
    })(t0);
  }

  function scramble(el) {
    var final = el.getAttribute('data-scramble');
    if (reduce) { el.textContent = final; return; }
    var chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&*+=?';
    var startText = el.textContent;
    var len = Math.max(startText.length, final.length);
    var frame = 0, total = 46;
    setTimeout(function () {
      (function step() {
        var out = '';
        for (var i = 0; i < len; i++) {
          var reveal = (frame / total) * len * 1.25 - i * 0.6;
          if (reveal >= 1) out += final[i] || '';
          else if (reveal > 0) out += final[i] === ' ' ? ' ' : chars[(Math.random() * chars.length) | 0];
          else out += startText[i] || '';
        }
        el.textContent = out;
        frame++;
        if (frame <= total + len) requestAnimationFrame(step); else el.textContent = final;
      })();
    }, 500);
  }

  /* =========================================================
     4. LAB CARDS: cursor glow + gentle tilt
     ========================================================= */
  if (fine && !reduce) {
    document.querySelectorAll('[data-tilt]').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        card.style.setProperty('--mx', px * 100 + '%');
        card.style.setProperty('--my', py * 100 + '%');
        card.style.transform = 'perspective(1000px) rotateX(' + ((0.5 - py) * 5) + 'deg) rotateY(' + ((px - 0.5) * 6) + 'deg)';
      });
      card.addEventListener('pointerleave', function () {
        card.style.transition = 'transform 0.7s cubic-bezier(0.22,1,0.36,1), border-color 0.4s';
        card.style.transform = '';
        setTimeout(function () { card.style.transition = ''; }, 700);
      });
    });
  }

  /* =========================================================
     5. THE LINE STRAIGHTENS
     ========================================================= */
  (function straighten() {
    var sec = document.querySelector('.contact');
    var path = document.querySelector('.straighten-path');
    if (!sec || !path) return;
    function draw() {
      var r = sec.getBoundingClientRect();
      var p = reduce ? 1 : clamp((innerHeight - r.top) / (innerHeight * 0.8), 0, 1);
      var amp = 46 * Math.pow(1 - p, 1.4);
      var phase = p * 6;
      var d = 'M0 60';
      for (var x = 10; x <= 1000; x += 10) {
        var env = Math.sin((x / 1000) * Math.PI);
        var y = 60 + Math.sin((x / 1000) * Math.PI * 7 + phase) * amp * env;
        d += ' L' + x + ' ' + y.toFixed(2);
      }
      path.setAttribute('d', d);
    }
    addEventListener('scroll', draw, { passive: true });
    addEventListener('resize', draw);
    draw();
  })();
})();
