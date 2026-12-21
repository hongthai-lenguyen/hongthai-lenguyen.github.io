/* backgrounds.js — themed animated section backgrounds (code, AI, data, wet lab, DNA)
   Usage: <canvas class="sec-bg" data-bg="code|ai|data|lab|dna" aria-hidden="true"></canvas>
   as the first child of a positioned section. Canvases pause off screen and
   draw a single still frame when the visitor prefers reduced motion. */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function css(v) { return getComputedStyle(document.documentElement).getPropertyValue(v).trim(); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pal() { return { teal: css('--teal'), blue: css('--blue'), green: css('--green'), rose: css('--rose'), amber: css('--amber'), muted: css('--muted'), line: css('--line-strong') }; }

  var TOKENS = ['ATCG', 'def fit()', 'p < 0.05', 'RunUMAP()', '>>> adata', 'GEX', 'nn.Linear', 'log2FC', 'for cell in', '0101', 'SCTransform', 'FindMarkers', 'np.dot', 'kNN', 'PCA', 'Leiden', 'CD8A', 'TCR', '|>', 'git commit', 'nextflow run', 'softmax', '∑ x', 'ρ = 0.82'];

  var KINDS = {
    /* Code: columns of tokens drifting upward */
    code: {
      init: function (s) {
        s.cols = []; var n = Math.max(6, Math.floor(s.W / 120));
        for (var i = 0; i < n; i++) s.cols.push({ x: (i + .5) * s.W / n + rnd(-20, 20), y: rnd(0, s.H), v: rnd(.15, .45), items: Array.from({ length: 8 }, function () { return TOKENS[Math.floor(Math.random() * TOKENS.length)]; }) });
      },
      draw: function (s, ctx, p) {
        ctx.font = '12px "JetBrains Mono", ui-monospace, monospace';
        s.cols.forEach(function (c, ci) {
          c.y -= c.v; if (c.y < -200) { c.y = s.H + 40; c.items.unshift(TOKENS[Math.floor(Math.random() * TOKENS.length)]); c.items.pop(); }
          c.items.forEach(function (t, k) {
            var y = c.y + k * 26; if (y < -20 || y > s.H + 20) return;
            ctx.globalAlpha = (k === 0 ? .55 : .28 - k * .025);
            ctx.fillStyle = k === 0 ? p.teal : (ci % 3 === 0 ? p.blue : p.muted);
            ctx.fillText(t, c.x, y);
          });
        });
      }
    },
    /* AI: layered neural network with travelling pulses */
    ai: {
      init: function (s) {
        var layers = [4, 7, 7, 5, 3]; s.nodes = []; s.edges = []; s.pulses = [];
        layers.forEach(function (n, li) {
          for (var i = 0; i < n; i++) s.nodes.push({ l: li, x: s.W * (.08 + .84 * li / (layers.length - 1)), y: s.H * ((i + 1) / (n + 1)), ph: rnd(0, 6.28) });
        });
        s.nodes.forEach(function (a, i) { s.nodes.forEach(function (b, j) { if (b.l === a.l + 1 && Math.random() < .55) s.edges.push([i, j]); }); });
      },
      draw: function (s, ctx, p, t) {
        ctx.lineWidth = 1;
        s.edges.forEach(function (e) { var a = s.nodes[e[0]], b = s.nodes[e[1]]; ctx.globalAlpha = .14; ctx.strokeStyle = p.line; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); });
        if (Math.random() < .25 && s.edges.length) s.pulses.push({ e: s.edges[Math.floor(Math.random() * s.edges.length)], k: 0 });
        s.pulses = s.pulses.filter(function (q) {
          q.k += .012; var a = s.nodes[q.e[0]], b = s.nodes[q.e[1]];
          var x = a.x + (b.x - a.x) * q.k, y = a.y + (b.y - a.y) * q.k;
          ctx.globalAlpha = .7 * Math.sin(Math.PI * q.k); ctx.fillStyle = p.teal; ctx.beginPath(); ctx.arc(x, y, 2.6, 0, 6.29); ctx.fill();
          return q.k < 1;
        });
        s.nodes.forEach(function (n) {
          var g = .5 + .5 * Math.sin(t * .002 + n.ph);
          ctx.globalAlpha = .18 + .25 * g; ctx.fillStyle = n.l % 2 ? p.blue : p.teal; ctx.beginPath(); ctx.arc(n.x, n.y, 5 + 2 * g, 0, 6.29); ctx.fill();
          ctx.globalAlpha = .35; ctx.strokeStyle = n.l % 2 ? p.blue : p.teal; ctx.beginPath(); ctx.arc(n.x, n.y, 9 + 3 * g, 0, 6.29); ctx.stroke();
        });
      }
    },
    /* Data analysis: scrolling line series, bars and a moving cursor */
    data: {
      init: function (s) { s.off = 0; s.series = [p0(), p0(), p0()]; function p0() { return { a: rnd(.6, 1.4), f: rnd(.004, .012), ph: rnd(0, 6), y: rnd(.3, .7) }; } },
      draw: function (s, ctx, p) {
        s.off += .6;
        ctx.globalAlpha = .12; ctx.strokeStyle = p.line; ctx.lineWidth = 1;
        for (var gx = -(s.off % 60); gx < s.W; gx += 60) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, s.H); ctx.stroke(); }
        for (var gy = 0; gy < s.H; gy += 60) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(s.W, gy); ctx.stroke(); }
        var cols = [p.teal, p.blue, p.rose];
        s.series.forEach(function (sr, i) {
          ctx.globalAlpha = .32; ctx.strokeStyle = cols[i]; ctx.lineWidth = 1.6; ctx.beginPath();
          for (var x = 0; x <= s.W; x += 6) {
            var u = x + s.off;
            var y = s.H * sr.y + Math.sin(u * sr.f + sr.ph) * 40 * sr.a + Math.sin(u * sr.f * 2.7) * 14;
            if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
        });
        var bw = 10, n = Math.floor(s.W / 26);
        for (var b = 0; b < n; b++) {
          var h = (Math.sin((b * 26 + s.off) * .02) * .5 + .5) * s.H * .16 + 6;
          ctx.globalAlpha = .1; ctx.fillStyle = p.green; ctx.fillRect(b * 26, s.H - h, bw, h);
        }
        var cx = (s.off * 1.6) % s.W; ctx.globalAlpha = .25; ctx.strokeStyle = p.amber; ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, s.H); ctx.stroke(); ctx.setLineDash([]);
      }
    },
    /* Wet lab: rising bubbles, rotating molecules, falling droplets */
    lab: {
      init: function (s) {
        s.b = Array.from({ length: Math.max(14, Math.floor(s.W / 60)) }, function () { return { x: rnd(0, s.W), y: rnd(0, s.H), r: rnd(3, 11), v: rnd(.2, .6), w: rnd(0, 6) }; });
        s.m = Array.from({ length: 4 }, function () { return { x: rnd(.1, .9) * s.W, y: rnd(.15, .85) * s.H, r: rnd(18, 30), a: rnd(0, 6), va: rnd(-.004, .004) }; });
        s.d = Array.from({ length: 5 }, function (_, i) { return { x: (i + .5) * s.W / 5, y: rnd(-200, 0), v: rnd(1.2, 2) }; });
      },
      draw: function (s, ctx, p, t) {
        s.b.forEach(function (o) {
          o.y -= o.v; o.x += Math.sin(t * .001 + o.w) * .3; if (o.y < -20) { o.y = s.H + 20; o.x = rnd(0, s.W); }
          ctx.globalAlpha = .28; ctx.strokeStyle = p.teal; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, 6.29); ctx.stroke();
          ctx.globalAlpha = .18; ctx.fillStyle = p.teal; ctx.beginPath(); ctx.arc(o.x - o.r * .35, o.y - o.r * .35, o.r * .25, 0, 6.29); ctx.fill();
        });
        s.m.forEach(function (m) {
          m.a += m.va; ctx.globalAlpha = .22; ctx.strokeStyle = p.blue; ctx.lineWidth = 1.3; ctx.beginPath();
          for (var k = 0; k <= 6; k++) { var th = m.a + k * Math.PI / 3, x = m.x + m.r * Math.cos(th), y = m.y + m.r * Math.sin(th); if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
          ctx.stroke();
          for (var j = 0; j < 6; j += 2) { var th2 = m.a + j * Math.PI / 3; ctx.beginPath(); ctx.moveTo(m.x + m.r * Math.cos(th2), m.y + m.r * Math.sin(th2)); ctx.lineTo(m.x + m.r * 1.6 * Math.cos(th2), m.y + m.r * 1.6 * Math.sin(th2)); ctx.stroke(); }
        });
        s.d.forEach(function (d) {
          d.y += d.v; if (d.y > s.H + 20) d.y = rnd(-300, -40);
          ctx.globalAlpha = .3; ctx.fillStyle = p.amber; ctx.beginPath(); ctx.moveTo(d.x, d.y - 8); ctx.quadraticCurveTo(d.x + 6, d.y + 2, d.x, d.y + 6); ctx.quadraticCurveTo(d.x - 6, d.y + 2, d.x, d.y - 8); ctx.fill();
        });
      }
    },
    /* DNA: double helix flowing across the section */
    dna: {
      init: function (s) { s.ph = 0; },
      draw: function (s, ctx, p) {
        s.ph += .015; var mid = s.H * .5, amp = Math.min(60, s.H * .18), step = 22;
        for (var x = -20; x < s.W + 20; x += step) {
          var th = x * .025 + s.ph, y1 = mid + Math.sin(th) * amp, y2 = mid + Math.sin(th + Math.PI) * amp, depth = (Math.cos(th) + 1) / 2;
          ctx.globalAlpha = .08 + .12 * depth; ctx.strokeStyle = p.line; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x, y2); ctx.stroke();
          ctx.globalAlpha = .2 + .3 * depth; ctx.fillStyle = p.teal; ctx.beginPath(); ctx.arc(x, y1, 2.5 + 2 * depth, 0, 6.29); ctx.fill();
          ctx.globalAlpha = .2 + .3 * (1 - depth); ctx.fillStyle = p.rose; ctx.beginPath(); ctx.arc(x, y2, 2.5 + 2 * (1 - depth), 0, 6.29); ctx.fill();
        }
      }
    }
  };

  function start(c) {
    var kind = KINDS[c.getAttribute('data-bg')]; if (!kind || !c.getContext) return;
    var ctx = c.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1), s = {}, raf = null, vis = false, colors = pal();
    function size() { var r = c.getBoundingClientRect(); s.W = r.width; s.H = r.height; c.width = s.W * dpr; c.height = s.H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); kind.init(s); }
    function frame(t) { ctx.clearRect(0, 0, s.W, s.H); kind.draw(s, ctx, colors, t || 0); ctx.globalAlpha = 1; if (vis && !reduce) raf = requestAnimationFrame(frame); }
    size(); frame(0);
    window.addEventListener('resize', function () { size(); frame(performance.now()); });
    new MutationObserver(function () { colors = pal(); if (reduce || !vis) frame(performance.now()); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if (reduce) return;
    new IntersectionObserver(function (es) { vis = es[0].isIntersecting; cancelAnimationFrame(raf); if (vis) raf = requestAnimationFrame(frame); }).observe(c);
    document.addEventListener('visibilitychange', function () { if (document.hidden) { cancelAnimationFrame(raf); } else if (vis) raf = requestAnimationFrame(frame); });
  }

  /* Section rail: dots for every section, active state and progress line */
  function rail() {
    var r = document.querySelector('.rail'); if (!r) return;
    var links = Array.prototype.slice.call(r.querySelectorAll('a'));
    var secs = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
    function upd() {
      var y = window.innerHeight * .4, cur = 0;
      secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < y) cur = i; });
      links.forEach(function (a, i) { a.classList.toggle('is-active', i === cur); a.classList.toggle('is-past', i < cur); if (i === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      r.style.setProperty('--rail', (cur / Math.max(1, links.length - 1) * 100) + '%');
      r.classList.toggle('is-visible', window.scrollY > window.innerHeight * .6);
    }
    window.addEventListener('scroll', function () { requestAnimationFrame(upd); }, { passive: true }); upd();
  }

  document.addEventListener('DOMContentLoaded', function () { document.querySelectorAll('canvas.sec-bg').forEach(start); rail(); });
})();
