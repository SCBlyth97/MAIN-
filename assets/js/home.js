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

  /* =========================================================
     6. LAB SHOWS: self-running scenes
     ========================================================= */
  (function feedbackShow() {
    var show = document.querySelector('.show-fb');
    if (!show) return;
    var paras = show.querySelectorAll('.script-body p');
    var marks = Array.prototype.slice.call(show.querySelectorAll('[data-at]'));
    var steps = show.querySelectorAll('.steps li');
    var time = show.querySelector('.script-time');
    var body = show.querySelector('.script-body');
    var bar = show.querySelector('.show-progress');
    var bounds = [0, 0.14, 0.3, 0.5, 0.76];
    function fmtT(sec) { sec = Math.round(sec); return Math.floor(sec / 60) + ':' + ('0' + (sec % 60)).slice(-2); }
    var p = reduce ? 1 : 0, hold = 0, visible = false, last = 0;
    var RUN = 13, HOLD = 3;
    function tick(now) {
      requestAnimationFrame(tick);
      var dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
      if (!visible || reduce) return;
      if (p < 1) p = Math.min(1, p + dt / RUN);
      else if ((hold += dt) > HOLD) { hold = 0; p = 0; }
      update();
    }
    function update() {
      bar.style.setProperty('--p', p);
      var step = 0;
      for (var i = 0; i < bounds.length; i++) if (p >= bounds[i]) step = i;
      steps.forEach(function (li, i) { li.classList.toggle('now', i === step); li.classList.toggle('done', i < step); });
      paras.forEach(function (el, i) { el.classList.toggle('in', p > 0.02 + i * 0.04); });
      show.classList.toggle('live', p > 0.02);
      show.classList.toggle('combined', p >= 0.14);
      var listen = p >= 0.3 && p < 0.5;
      show.classList.toggle('listening', listen);
      if (listen) {
        var f = ((p - 0.3) / 0.2 * 3) % 1;
        show.style.setProperty('--scan', (body.offsetLeft + 20 + f * (body.offsetWidth - 40)) + 'px');
      }
      time.textContent = fmtT(clamp((p - 0.3) / 0.2, 0, 1) * 88) + ' / 1:30';
      var latest = null, best = -1;
      marks.forEach(function (m) {
        var at = parseFloat(m.getAttribute('data-at'));
        var on = p >= at;
        m.classList.toggle('on', on);
        if (on && m.tagName === 'MARK' && at > best) { best = at; latest = m; }
      });
      marks.forEach(function (m) { if (m.tagName === 'MARK') m.classList.toggle('tip', m === latest && p < 0.76); });
      show.classList.toggle('checked', p >= 0.8);
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }, { threshold: 0.35 }).observe(show);
    } else visible = true;
    addEventListener('resize', update);
    update();
    requestAnimationFrame(tick);
  })();

  (function piShow() {
    var show = document.querySelector('.show-pi');
    var canvas = show && show.querySelector('.pi-canvas');
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var W = 0, H = 0, dpr = 1, visible = false, last = 0, spawnT = 0, binned = 0, stopped = 0, binKick = 0;
    var good = ['github.com', 'stanleyblyth.com', 'wikipedia.org', 'youtube.com', 'bbc.co.uk', 'claude.ai'];
    var ads = ['ads.tracker.net', 'pixel.adserve.io', 'metrics.spyfeed.co', 'popup-ads.biz', 'track.clickfarm.ly', 'beacon.adnet.io'];
    var attacks = ['phish-bank-login.top', 'malware-drop.cc', 'cryptominer.js', 'fake-update.exe', 'c2-botnet.net'];
    var devices = [{ n: 'phone', y: 0.22 }, { n: 'laptop', y: 0.5 }, { n: 'tv', y: 0.78 }];
    var packets = [], sparks = [];
    var RED = '#ff5a4e', ORANGE = '#ffa42b';
    function X(f) { return W * f; }
    function geo() {
      var px = X(0.5), py = H * 0.42;
      return { ix: X(0.1), px: px, py: py, dx: X(0.88), bx: px, by: Math.min(py + 128, H - 34) };
    }

    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      var r = canvas.getBoundingClientRect();
      W = r.width; H = r.height;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function spawn() {
      var r = Math.random(), kind = r < 0.32 ? 'ad' : r < 0.47 ? 'attack' : 'ok';
      var list = kind === 'ad' ? ads : kind === 'attack' ? attacks : good;
      packets.push({ d: devices[(Math.random() * devices.length) | 0], kind: kind, label: list[(Math.random() * list.length) | 0],
        t: 0, speed: 0.26 + Math.random() * 0.1, drop: -1, iy: (Math.random() - 0.5) * 0.5 });
    }
    function pos(pk, g) {
      var y0 = g.py + pk.iy * H * 0.5;
      if (pk.drop >= 0) {
        // falling from the Pi into the bin, with a little hop
        var u = pk.drop, sx = pk.sx, sy = pk.sy;
        return { x: sx + (g.bx - sx) * u, y: sy + (g.by - 8 - sy) * u - Math.sin(u * Math.PI) * 34 };
      }
      if (pk.t <= 0.5) {
        var v = pk.t / 0.5, cx = (g.ix + g.px) / 2;
        return { x: (1 - v) * (1 - v) * g.ix + 2 * (1 - v) * v * cx + v * v * g.px, y: (1 - v) * (1 - v) * y0 + 2 * (1 - v) * v * y0 + v * v * g.py };
      }
      var w = (pk.t - 0.5) / 0.5, ty = H * pk.d.y, c2 = (g.px + g.dx) / 2;
      return { x: (1 - w) * (1 - w) * g.px + 2 * (1 - w) * w * c2 + w * w * g.dx, y: (1 - w) * (1 - w) * g.py + 2 * (1 - w) * w * ty + w * w * ty };
    }
    function puff(x, y, col) {
      for (var i = 0; i < 12; i++) {
        var a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2, s = 1 + Math.random() * 2.6;
        sparks.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, col: col });
      }
    }
    function node(x, y, label, glow) {
      ctx.save();
      if (glow) { ctx.shadowColor = 'rgba(200,255,61,0.8)'; ctx.shadowBlur = 30; }
      ctx.strokeStyle = glow ? '#c8ff3d' : 'rgba(242,239,232,0.35)';
      ctx.fillStyle = glow ? 'rgba(200,255,61,0.12)' : 'rgba(18,18,20,1)';
      ctx.lineWidth = glow ? 2 : 1;
      var w = glow ? 92 : 70, h = glow ? 92 : 34, r = glow ? 18 : 17;
      ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, r); ctx.fill(); ctx.stroke();
      ctx.restore();
      ctx.fillStyle = glow ? '#c8ff3d' : 'rgba(242,239,232,0.8)';
      ctx.font = (glow ? '600 12px' : '11px') + ' "JetBrains Mono", monospace';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(label, x, y);
    }
    function bin(g) {
      var k = binKick, x = g.bx, y = g.by + k * 2, w = 44, h = 40;
      ctx.save();
      ctx.strokeStyle = k > 0.05 ? RED : 'rgba(242,239,232,0.55)'; ctx.lineWidth = 1.5;
      ctx.fillStyle = 'rgba(18,18,20,1)';
      // body (tapered)
      ctx.beginPath();
      ctx.moveTo(x - w / 2, y - h / 2 + 6); ctx.lineTo(x + w / 2, y - h / 2 + 6);
      ctx.lineTo(x + w / 2 - 5, y + h / 2); ctx.lineTo(x - w / 2 + 5, y + h / 2); ctx.closePath();
      ctx.fill(); ctx.stroke();
      [-9, 0, 9].forEach(function (o) { ctx.beginPath(); ctx.moveTo(x + o, y - h / 2 + 12); ctx.lineTo(x + o * 0.85, y + h / 2 - 6); ctx.stroke(); });
      // lid, pops open when something lands
      ctx.translate(x - w / 2 - 3, y - h / 2 + 2); ctx.rotate(-k * 0.5);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w + 6, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo((w + 6) / 2 - 7, 0); ctx.lineTo((w + 6) / 2 - 7, -4); ctx.lineTo((w + 6) / 2 + 7, -4); ctx.lineTo((w + 6) / 2 + 7, 0); ctx.stroke();
      ctx.restore();
      ctx.font = '10.5px "JetBrains Mono", monospace'; ctx.textBaseline = 'middle';
      var narrow = W < 520, tx = narrow ? x - w / 2 - 12 : x + w / 2 + 12;
      ctx.textAlign = narrow ? 'right' : 'left'; ctx.fillStyle = RED; ctx.fillText('ads binned: ' + binned, tx, y - 7);
      ctx.fillStyle = ORANGE; ctx.fillText('attacks stopped: ' + stopped, tx, y + 9);
    }
    function frame(now) {
      requestAnimationFrame(frame);
      if (!visible || !W) { last = now; return; }
      var dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
      spawnT -= dt;
      if (spawnT <= 0) { spawn(); spawnT = 0.3 + Math.random() * 0.25; }
      binKick = Math.max(0, binKick - dt * 3);
      var g = geo();
      ctx.clearRect(0, 0, W, H);
      // wires
      ctx.strokeStyle = 'rgba(242,239,232,0.08)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(g.ix, g.py); ctx.lineTo(g.px, g.py); ctx.stroke();
      devices.forEach(function (d) {
        ctx.beginPath(); ctx.moveTo(g.px, g.py); ctx.quadraticCurveTo((g.px + g.dx) / 2, H * d.y, g.dx, H * d.y); ctx.stroke();
      });
      ctx.setLineDash([2, 5]); ctx.strokeStyle = 'rgba(255,90,78,0.25)';
      ctx.beginPath(); ctx.moveTo(g.px, g.py + 46); ctx.lineTo(g.bx, g.by - 22); ctx.stroke(); ctx.setLineDash([]);
      // shield ring
      var pulse = 0.5 + 0.5 * Math.sin(now / 400);
      ctx.strokeStyle = 'rgba(200,255,61,' + (0.12 + pulse * 0.15) + ')';
      ctx.setLineDash([3, 6]); ctx.beginPath(); ctx.arc(g.px, g.py, 70 + pulse * 4, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      // packets
      ctx.font = '10.5px "JetBrains Mono", monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      packets.forEach(function (pk) {
        if (pk.drop >= 0) pk.drop += dt * 1.9; else pk.t += pk.speed * dt;
        var p = pos(pk, g);
        if (pk.kind !== 'ok' && pk.drop < 0 && pk.t >= 0.45) { pk.drop = 0; pk.sx = p.x; pk.sy = p.y; }
        if (pk.drop >= 1) {
          pk.done = true; binKick = 1; puff(g.bx, g.by - 20, pk.kind === 'ad' ? RED : ORANGE);
          if (pk.kind === 'ad') binned++; else stopped++;
          return;
        }
        if (pk.t >= 1) { pk.done = true; return; }
        var col = pk.kind === 'ad' ? RED : pk.kind === 'attack' ? ORANGE : '#f2efe8';
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(p.x, p.y, pk.kind === 'attack' ? 4.5 : 4, 0, Math.PI * 2); ctx.fill();
        if (W > 520 && pk.drop < 0 && Math.abs(p.x - g.px) > 70) { ctx.globalAlpha = 0.75; ctx.fillText(pk.label, p.x + 9, p.y + (pk.iy > 0 ? 12 : -10)); ctx.globalAlpha = 1; }
      });
      packets = packets.filter(function (pk) { return !pk.done; });
      sparks.forEach(function (s) {
        s.x += s.vx; s.y += s.vy; s.vy += 0.08; s.vx *= 0.94; s.life -= dt * 1.8;
        ctx.globalAlpha = Math.max(0, s.life); ctx.fillStyle = s.col;
        ctx.fillRect(s.x - 1.5, s.y - 1.5, 3, 3); ctx.globalAlpha = 1;
      });
      sparks = sparks.filter(function (s) { return s.life > 0; });
      bin(g);
      devices.forEach(function (d) { node(g.dx, H * d.y, d.n, false); });
      node(g.ix, g.py, 'internet', false);
      node(g.px, g.py, 'pi-hole', true);
    }
    addEventListener('resize', size);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(canvas);
    } else visible = true;
    size();
    if (!ctx.roundRect) ctx.roundRect = function (x, y, w, h) { this.rect(x, y, w, h); };
    requestAnimationFrame(frame);
  })();

  /* =========================================================
     7. SUNSET SCROLL: the story goes from Pretoria dusk to Hong Kong night
     ========================================================= */
  (function sunset() {
    var story = document.querySelector('.story'), pin = story && story.querySelector('.sky-pin');
    if (!pin) return;
    var stars = pin.querySelector('.sky-stars'), city = pin.querySelector('.sky-city');
    var place = pin.querySelector('.sky-place'), clock = pin.querySelector('.sky-time');
    var html = '';
    for (var i = 0; i < 70; i++) html += '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;top:' + (Math.random() * 100).toFixed(1) + '%;animation-delay:' + (Math.random() * 3).toFixed(2) + 's;opacity:' + (0.3 + Math.random() * 0.7).toFixed(2) + '"></i>';
    stars.innerHTML = html;
    // Hong Kong skyline, generated once
    var x = 0, svg = '', ns = 'http://www.w3.org/2000/svg';
    while (x < 1440) {
      var w = 34 + Math.random() * 60, tall = Math.random() < 0.18, bh = tall ? 130 + Math.random() * 80 : 50 + Math.random() * 90;
      svg += '<rect class="b" x="' + x.toFixed(0) + '" y="' + (220 - bh).toFixed(0) + '" width="' + (w - 3).toFixed(0) + '" height="' + bh.toFixed(0) + '"/>';
      for (var wy = 220 - bh + 8; wy < 214; wy += 11) for (var wx = x + 6; wx < x + w - 9; wx += 9) {
        var r = Math.random();
        if (r < 0.22) svg += '<rect class="w' + (r < 0.015 ? ' a' : '') + (r > 0.19 ? ' t' : '') + '" x="' + wx.toFixed(0) + '" y="' + wy.toFixed(0) + '" width="3" height="4"/>';
      }
      x += w;
    }
    city.innerHTML = svg;
    function lerp(a, b, t) { return a + (b - a) * t; }
    function mix(c1, c2, t) { return 'rgba(' + [0, 1, 2, 3].map(function (k) { var v = lerp(c1[k], c2[k], t); return k < 3 ? Math.round(v) : v.toFixed(3); }).join(',') + ')'; }
    var H1 = [[255, 138, 60, 0.30], [255, 70, 90, 0.20], [70, 80, 170, 0.16], [40, 60, 120, 0.12]];
    var H2 = [[255, 92, 70, 0.10], [180, 60, 110, 0.08], [40, 50, 110, 0.07], [20, 30, 60, 0.05]];
    function band(arr, p) { var f = Math.min(arr.length - 1.001, p * (arr.length - 1)), i = Math.floor(f); return mix(arr[i], arr[i + 1], f - i); }
    var last = -1;
    function update() {
      var r = story.getBoundingClientRect();
      var p = clamp((innerHeight * 0.5 - r.top) / Math.max(1, r.height - innerHeight * 0.5), 0, 1);
      if (Math.abs(p - last) < 0.002) return; last = p;
      pin.style.setProperty('--p', p.toFixed(4));
      pin.style.setProperty('--h1', band(H1, p));
      pin.style.setProperty('--h2', band(H2, p));
      var mins = Math.round(lerp(17 * 60 + 30, 23 * 60 + 52, p));
      clock.textContent = ('0' + Math.floor(mins / 60)).slice(-2) + ':' + ('0' + (mins % 60)).slice(-2);
      place.textContent = p < 0.5 ? 'Pretoria' : 'Hong Kong';
    }
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', function () { last = -1; update(); });
    update();
  })();

  /* =========================================================
     8. FLASHLIGHT: contact is pitch black, the cursor finds the broken things
     ========================================================= */
  (function torch() {
    var sec = document.querySelector('.contact'), t = sec && sec.querySelector('.torch');
    if (!t) return;
    var items = [
      ['<s>12,000</s> <em>69</em> manual inputs', 5, 19, -4], ['a <s>1,300</s> <em>30</em> page manual', 60, 20, 3],
      ['a free trial nobody converts', 58, 52, -2], ['ads on the TV', 82, 60, 5], ['the spreadsheet from 2009', 33, 25, 0],
      ['a process nobody owns', 70, 68, 4], ['feedback nobody reads', 30, 92, -3], ['four people × one month', 60, 88, 2],
      ['a workshop people sleep through', 3, 92, 0], ['a printer that hates everyone', 78, 95, -5], ['phish-bank-login.top', 82, 27, -6],
      ['a meeting that should be an email', 70, 40, 2]
    ];
    if (innerWidth < 700) items = [
      ['<s>12,000</s> <em>69</em> inputs', 6, 19, -4], ['ads on the TV', 60, 25, 5],
      ['a process nobody owns', 4, 89, 2], ['a printer that hates you', 38, 96, -4]
    ];
    var out = items.map(function (it) {
      return '<span style="left:' + it[1] + '%;top:' + it[2] + '%;--r:' + it[3] + 'deg">' + it[0] + '</span>';
    }).join('');
    t.querySelectorAll('.torch-words').forEach(function (el) { el.innerHTML = out; });
    if (reduce) return;
    var tx = 0.5, ty = 0.5, gx = 0.5, gy = 0.5, mouse = false, visible = false, t0 = performance.now();
    if (fine) {
      sec.addEventListener('pointermove', function (e) { var r = sec.getBoundingClientRect(); gx = (e.clientX - r.left) / r.width; gy = (e.clientY - r.top) / r.height; mouse = true; });
      sec.addEventListener('pointerleave', function () { mouse = false; });
    }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(sec);
    (function loop(now) {
      requestAnimationFrame(loop);
      if (!visible) return;
      if (!mouse) { var s = (now - t0) / 1000; gx = 0.5 + 0.38 * Math.sin(s * 0.45); gy = 0.5 + 0.34 * Math.sin(s * 0.71 + 1); }
      tx += (gx - tx) * 0.16; ty += (gy - ty) * 0.16;
      t.style.setProperty('--tx', (tx * 100).toFixed(2) + '%'); t.style.setProperty('--ty', (ty * 100).toFixed(2) + '%');
    })(t0);
  })();

  /* copy email: expands to show the label, morphs the icon to a tick */
  document.querySelectorAll('[data-copy]').forEach(function (b) {
    var label = b.querySelector('.btn-copy-label > span'), timer;
    b.addEventListener('click', function () {
      var done = function () {
        b.classList.add('copied'); label.textContent = 'Copied'; clearTimeout(timer);
        timer = setTimeout(function () { b.classList.remove('copied'); label.textContent = 'Copy'; }, 1800);
      };
      if (navigator.clipboard) navigator.clipboard.writeText(b.getAttribute('data-copy')).then(done, done); else done();
    });
  });
})();
