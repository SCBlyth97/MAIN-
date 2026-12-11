/* stanleyblyth.com · home: hero edit, work edits scrubbed to scroll, lab scenes */
(function () {
  'use strict';
  var reduce = window.SB ? window.SB.reduce : false;
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* 1. HERO: strike the draft, ink the line. Once, on load. */
  var hero = document.querySelector('.hero');
  if (hero) requestAnimationFrame(function () { requestAnimationFrame(function () { hero.classList.add('go'); }); });

  /* 2. WORK: each edit is struck as it rises through the screen (scrubbed, reversible) */
  (function edits() {
    var marks = Array.prototype.slice.call(document.querySelectorAll('[data-edit]'));
    if (!marks.length || reduce) return;
    var ticking = false;
    function update() {
      ticking = false;
      var vh = innerHeight;
      marks.forEach(function (m) {
        var r = m.getBoundingClientRect();
        // 0 when its top is at 88% of the screen, 1 when it reaches 52%
        var k = clamp((vh * 0.88 - r.top) / (vh * 0.36), 0, 1);
        m.style.setProperty('--k', k.toFixed(3));
      });
    }
    function req() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
    addEventListener('scroll', req, { passive: true });
    addEventListener('resize', req);
    update();
  })();

  /* 3. LAB scenes: run by themselves while on screen */
  (function feedbackShow() {
    var show = document.querySelector('.show-fb');
    if (!show) return;
    var paras = show.querySelectorAll('.script-body p');
    var marks = Array.prototype.slice.call(show.querySelectorAll('[data-at]'));
    var steps = show.querySelectorAll('.steps li');
    var time = show.querySelector('.script-time');
    var body = show.querySelector('.script-body');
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
      var step = 0;
      for (var i = 0; i < bounds.length; i++) if (p >= bounds[i]) step = i;
      steps.forEach(function (li, i) { li.classList.toggle('now', i === step); li.classList.toggle('done', i < step); });
      time.textContent = fmtT(clamp((p - 0.3) / 0.2, 0, 1) * 88) + ' / 1:30';
      var latest = null, best = -1;
      marks.forEach(function (m) {
        var at = parseFloat(m.getAttribute('data-at'));
        var on = p >= at;
        m.classList.toggle('on', on);
        if (on && m.tagName === 'MARK' && at > best) { best = at; latest = m; }
      });
      marks.forEach(function (m) { if (m.tagName === 'MARK') m.classList.toggle('tip', m === latest && p < 0.76); });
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
    var RED = '#d2371c', ORANGE = '#e08a12', INK = '#121417', BLUE = '#1f6db3', LINE = '#9ccbec';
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
      
      ctx.strokeStyle = glow ? INK : LINE;
      ctx.fillStyle = glow ? INK : '#fff';
      ctx.lineWidth = 1.5;
      var w = glow ? 92 : 72, h = glow ? 92 : 34, r = glow ? 6 : 4;
      ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, r); ctx.fill(); ctx.stroke();
      ctx.restore();
      ctx.fillStyle = glow ? '#fff' : INK;
      ctx.font = (glow ? '700 13px' : '500 12px') + ' "Schibsted Grotesk", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(label, x, y);
    }
    function bin(g) {
      var k = binKick, x = g.bx, y = g.by + k * 2, w = 44, h = 40;
      ctx.save();
      ctx.strokeStyle = k > 0.05 ? RED : INK; ctx.lineWidth = 1.5;
      ctx.fillStyle = '#fff';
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
      ctx.font = '600 12px "Schibsted Grotesk", sans-serif'; ctx.textBaseline = 'middle';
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
      ctx.strokeStyle = LINE; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(g.ix, g.py); ctx.lineTo(g.px, g.py); ctx.stroke();
      devices.forEach(function (d) {
        ctx.beginPath(); ctx.moveTo(g.px, g.py); ctx.quadraticCurveTo((g.px + g.dx) / 2, H * d.y, g.dx, H * d.y); ctx.stroke();
      });
      ctx.setLineDash([2, 5]); ctx.strokeStyle = 'rgba(210,55,28,0.4)';
      ctx.beginPath(); ctx.moveTo(g.px, g.py + 46); ctx.lineTo(g.bx, g.by - 22); ctx.stroke(); ctx.setLineDash([]);
      // shield ring
      var pulse = 0.5 + 0.5 * Math.sin(now / 400);
      ctx.strokeStyle = 'rgba(31,109,179,' + (0.2 + pulse * 0.2) + ')';
      ctx.setLineDash([3, 6]); ctx.beginPath(); ctx.arc(g.px, g.py, 70 + pulse * 4, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      // packets
      ctx.font = '12px "Schibsted Grotesk", sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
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
        var col = pk.kind === 'ad' ? RED : pk.kind === 'attack' ? ORANGE : INK;
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(p.x, p.y, pk.kind === 'attack' ? 4.5 : 4, 0, Math.PI * 2); ctx.fill();
        if (W > 520 && pk.drop < 0 && Math.abs(p.x - g.px) > 70) { ctx.globalAlpha = 0.8; ctx.fillText(pk.label, p.x + 9, p.y + (pk.iy > 0 ? 12 : -10)); ctx.globalAlpha = 1; }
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

})();
