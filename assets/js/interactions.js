/* interactions.js — filters, workflow diagram, copy-to-clipboard, blog search, hero network.
   Every component degrades gracefully: without JS, all content stays visible. */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Generic filter groups ----------
     <div class="filters" data-filter-for="#list" data-filter-key="domain">
       <button class="filter-btn" data-filter="all" aria-pressed="true">All</button> ...
     Items: elements inside #list with [data-domain="a b"] (space-separated). */
  function setupFilters() {
    document.querySelectorAll('.filters[data-filter-for]').forEach(function (bar) {
      var list = document.querySelector(bar.getAttribute('data-filter-for'));
      if (!list) return;
      var key = bar.getAttribute('data-filter-key') || 'domain';
      var btns = bar.querySelectorAll('.filter-btn');
      btns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          btns.forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
          btn.setAttribute('aria-pressed', 'true');
          list.setAttribute('data-active-' + key, btn.getAttribute('data-filter'));
          applyAll(list);
        });
      });
    });
  }
  function applyAll(list) {
    var items = list.querySelectorAll('[data-item]');
    var q = (list.getAttribute('data-query') || '').toLowerCase().trim();
    var shown = 0;
    items.forEach(function (it) {
      var ok = true;
      Array.prototype.forEach.call(list.attributes, function (attr) {
        if (attr.name.indexOf('data-active-') !== 0) return;
        var k = attr.name.slice(12), v = attr.value;
        if (v && v !== 'all') {
          var vals = (it.getAttribute('data-' + k) || '').split(/\s+/);
          if (vals.indexOf(v) === -1) ok = false;
        }
      });
      if (ok && q) ok = it.textContent.toLowerCase().indexOf(q) !== -1;
      it.classList.toggle('is-hidden', !ok);
      if (ok) shown++;
    });
    // Hide empty domain groups
    list.querySelectorAll('[data-group]').forEach(function (g) {
      g.classList.toggle('is-hidden', !g.querySelector('[data-item]:not(.is-hidden)'));
    });
    var empty = list.querySelector('.empty-state');
    if (empty) empty.classList.toggle('is-hidden', shown !== 0);
    var live = document.getElementById(list.getAttribute('data-live') || '');
    if (live) live.textContent = shown + (shown === 1 ? ' item shown' : ' items shown');
  }

  /* ---------- Search inputs ---------- */
  function setupSearch() {
    document.querySelectorAll('input[data-search-for]').forEach(function (input) {
      var list = document.querySelector(input.getAttribute('data-search-for'));
      if (!list) return;
      input.addEventListener('input', function () { list.setAttribute('data-query', input.value); applyAll(list); });
    });
  }

  /* ---------- Workflow diagram (tabs pattern) ---------- */
  function setupWorkflow() {
    document.querySelectorAll('[data-workflow]').forEach(function (wf) {
      var tabs = Array.prototype.slice.call(wf.querySelectorAll('[role="tab"]'));
      var panels = wf.querySelectorAll('[role="tabpanel"]');
      function select(i, focus) {
        tabs.forEach(function (t, j) {
          var on = i === j;
          t.setAttribute('aria-selected', String(on));
          t.tabIndex = on ? 0 : -1;
          panels[j].hidden = !on;
        });
        if (focus) tabs[i].focus();
      }
      tabs.forEach(function (t, i) {
        t.addEventListener('click', function () { select(i); });
        t.addEventListener('keydown', function (e) {
          if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); select((i + 1) % tabs.length, true); }
          if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); select((i - 1 + tabs.length) % tabs.length, true); }
          if (e.key === 'Home') { e.preventDefault(); select(0, true); }
          if (e.key === 'End') { e.preventDefault(); select(tabs.length - 1, true); }
        });
      });
      select(0);
    });
  }

  /* ---------- Copy to clipboard ---------- */
  function setupCopy() {
    document.querySelectorAll('[data-copy]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var text = btn.getAttribute('data-copy');
        var label = btn.querySelector('.copy-label');
        var done = function () {
          btn.classList.add('is-copied');
          if (label) { var old = label.textContent; label.textContent = 'Copied'; setTimeout(function () { label.textContent = old; btn.classList.remove('is-copied'); }, 1600); }
        };
        if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done);
        else { var ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e) {} document.body.removeChild(ta); }
      });
    });
    // Code blocks in blog articles
    document.querySelectorAll('pre[data-lang]').forEach(function (pre) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'copy-btn code-copy'; b.innerHTML = '<span class="copy-label">Copy</span>';
      b.setAttribute('aria-label', 'Copy code to clipboard');
      b.addEventListener('click', function () {
        var code = pre.querySelector('code');
        var txt = code ? code.innerText : pre.innerText;
        var lab = b.querySelector('.copy-label');
        var ok = function () { b.classList.add('is-copied'); lab.textContent = 'Copied'; setTimeout(function () { lab.textContent = 'Copy'; b.classList.remove('is-copied'); }, 1600); };
        if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(ok);
      });
      pre.appendChild(b);
    });
  }

  /* ---------- Hero: drifting cells (immune cells, bacteria, tumour cells) ---------- */
  function setupNetwork() {
    var c = document.querySelector('.hero-canvas');
    if (!c || !c.getContext) return;
    var ctx = c.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1);
    var cells = [], W = 0, H = 0, raf = null, visible = true, t0 = performance.now();
    function css(v) { return getComputedStyle(document.documentElement).getPropertyValue(v).trim(); }
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function resize() {
      var r = c.getBoundingClientRect(); W = r.width; H = r.height;
      c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(34, Math.max(12, W * H / 38000)));
      cells = [];
      for (var i = 0; i < n; i++) {
        var kind = ['immune', 'immune', 'bacterium', 'tumour'][i % 4];
        cells.push({ kind: kind, x: rnd(0, W), y: rnd(0, H), vx: rnd(-.16, .16), vy: rnd(-.12, .12),
          r: kind === 'tumour' ? rnd(14, 22) : kind === 'immune' ? rnd(8, 13) : rnd(5, 7), a: rnd(0, 6.28), va: rnd(-.004, .004), ph: rnd(0, 6.28) });
      }
    }
    function blobPath(x, y, r, ph, t) {
      ctx.beginPath();
      for (var k = 0; k <= 24; k++) {
        var th = k / 24 * Math.PI * 2;
        var rr = r * (1 + .12 * Math.sin(3 * th + ph + t * .0006) + .06 * Math.sin(5 * th - ph));
        var px = x + rr * Math.cos(th), py = y + rr * Math.sin(th);
        if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
    }
    function draw(t) {
      var col = { immune: css('--teal'), bacterium: css('--green'), tumour: css('--rose'), link: css('--line-strong') };
      ctx.clearRect(0, 0, W, H);
      // faint contacts between immune cells and targets
      for (var i = 0; i < cells.length; i++) for (var j = i + 1; j < cells.length; j++) {
        var a = cells[i], b = cells[j]; if (a.kind !== 'immune' && b.kind !== 'immune') continue;
        var d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 150) { ctx.globalAlpha = (1 - d / 150) * .7; ctx.strokeStyle = col.link; ctx.setLineDash([3, 5]); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      }
      ctx.setLineDash([]);
      cells.forEach(function (n) {
        var cc = col[n.kind];
        ctx.lineWidth = 1.4; ctx.strokeStyle = cc;
        if (n.kind === 'bacterium') {
          ctx.save(); ctx.translate(n.x, n.y); ctx.rotate(n.a);
          var L = n.r * 4, R = n.r;
          ctx.beginPath(); ctx.moveTo(-L / 2 + R, -R); ctx.lineTo(L / 2 - R, -R); ctx.arc(L / 2 - R, 0, R, -Math.PI / 2, Math.PI / 2); ctx.lineTo(-L / 2 + R, R); ctx.arc(-L / 2 + R, 0, R, Math.PI / 2, Math.PI * 1.5); ctx.closePath();
          ctx.globalAlpha = .22; ctx.fillStyle = cc; ctx.fill(); ctx.globalAlpha = .8; ctx.stroke(); ctx.restore();
        } else if (n.kind === 'immune') {
          ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
          ctx.globalAlpha = .18; ctx.fillStyle = cc; ctx.fill(); ctx.globalAlpha = .85; ctx.stroke();
          for (var k = 0; k < 10; k++) { var th = k / 10 * Math.PI * 2 + n.a; ctx.beginPath(); ctx.moveTo(n.x + n.r * Math.cos(th), n.y + n.r * Math.sin(th)); ctx.lineTo(n.x + (n.r + 4) * Math.cos(th), n.y + (n.r + 4) * Math.sin(th)); ctx.stroke(); }
          ctx.globalAlpha = .45; ctx.beginPath(); ctx.arc(n.x - n.r * .15, n.y, n.r * .5, 0, Math.PI * 2); ctx.fillStyle = cc; ctx.fill();
        } else {
          blobPath(n.x, n.y, n.r, n.ph, t);
          ctx.globalAlpha = .16; ctx.fillStyle = cc; ctx.fill(); ctx.globalAlpha = .75; ctx.stroke();
          ctx.globalAlpha = .4; blobPath(n.x + 2, n.y - 1, n.r * .42, n.ph + 1, t); ctx.fillStyle = cc; ctx.fill();
        }
        ctx.globalAlpha = 1;
      });
    }
    var px = -999, py = -999;
    var host = c.parentElement;
    host.addEventListener('pointermove', function (e) { var r = c.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; });
    host.addEventListener('pointerleave', function () { px = py = -999; });
    function step(t) {
      cells.forEach(function (n) {
        var dx = n.x - px, dy = n.y - py, dd = dx * dx + dy * dy;
        if (dd < 14400) { var f = (1 - Math.sqrt(dd) / 120) * .9; n.x += dx / (Math.sqrt(dd) + .1) * f; n.y += dy / (Math.sqrt(dd) + .1) * f; }
        n.x += n.vx; n.y += n.vy; n.a += n.va; if (n.x < -30) n.x = W + 30; if (n.x > W + 30) n.x = -30; if (n.y < -30) n.y = H + 30; if (n.y > H + 30) n.y = -30; });
      draw(t);
      if (visible) raf = requestAnimationFrame(step);
    }
    resize(); draw(t0);
    window.addEventListener('resize', function () { resize(); draw(performance.now()); });
    new MutationObserver(function () { draw(performance.now()); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if (reduce) return;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible) { cancelAnimationFrame(raf); raf = requestAnimationFrame(step); } }).observe(c);
    } else raf = requestAnimationFrame(step);
    document.addEventListener('visibilitychange', function () { if (document.hidden) { visible = false; cancelAnimationFrame(raf); } else { visible = true; raf = requestAnimationFrame(step); } });
  }

  /* ---------- Animated scenes: pause off screen and for reduced motion ---------- */
  function setupScenes() {
    var scenes = document.querySelectorAll('svg.scene');
    function pause(s, p) { s.classList.toggle('is-paused', p); try { p ? s.pauseAnimations() : s.unpauseAnimations(); } catch (e) {} }
    if (reduce) { scenes.forEach(function (s) { pause(s, true); try { s.setCurrentTime(4); } catch (e) {} }); return; }
    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { pause(e.target, !e.isIntersecting); }); }, { threshold: 0.05 });
    scenes.forEach(function (s) { io.observe(s); });
  }

  /* ---------- Showcase slider (ARIA tabs + autoplay) ---------- */
  function setupSlider() {
    document.querySelectorAll('[data-slider]').forEach(function (sl) {
      var track = sl.querySelector('.slider-track');
      var slides = Array.prototype.slice.call(sl.querySelectorAll('.slide'));
      var tabs = Array.prototype.slice.call(sl.querySelectorAll('.slider-tab'));
      var playBtn = sl.querySelector('[data-play]');
      var dur = parseInt(sl.getAttribute('data-interval') || '8000', 10);
      sl.style.setProperty('--dur', dur + 'ms');
      var cur = 0, timer = null, playing = !reduce, hover = false;
      function go(i, focus) {
        cur = (i + slides.length) % slides.length;
        track.style.transform = 'translateX(' + (-100 * cur) + '%)';
        slides.forEach(function (s, j) { var on = j === cur; s.classList.toggle('is-current', on); s.setAttribute('aria-hidden', String(!on)); s.querySelectorAll('a,button').forEach(function (el) { el.tabIndex = on ? 0 : -1; }); });
        tabs.forEach(function (t, j) { var on = j === cur; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
        // restart the progress bar
        var bar = tabs[cur] && tabs[cur].querySelector('.bar'); if (bar) { bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = ''; }
        if (focus) tabs[cur].focus();
        schedule();
      }
      function schedule() { clearTimeout(timer); if (playing && !hover) timer = setTimeout(function () { go(cur + 1); }, dur); }
      function setPlaying(p) {
        playing = p; sl.classList.toggle('is-playing', p);
        if (playBtn) { playBtn.setAttribute('aria-pressed', String(!p)); playBtn.setAttribute('aria-label', p ? 'Pause slideshow' : 'Play slideshow'); playBtn.querySelector('.i-pause').style.display = p ? '' : 'none'; playBtn.querySelector('.i-play').style.display = p ? 'none' : ''; }
        schedule();
      }
      tabs.forEach(function (t, i) {
        t.addEventListener('click', function () { go(i); });
        t.addEventListener('keydown', function (e) {
          if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1, true); }
          if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1, true); }
        });
      });
      var prev = sl.querySelector('[data-prev]'), next = sl.querySelector('[data-next]');
      if (prev) prev.addEventListener('click', function () { go(cur - 1); });
      if (next) next.addEventListener('click', function () { go(cur + 1); });
      if (playBtn) playBtn.addEventListener('click', function () { setPlaying(!playing); });
      sl.addEventListener('mouseenter', function () { hover = true; sl.classList.remove('is-playing'); clearTimeout(timer); });
      sl.addEventListener('mouseleave', function () { hover = false; if (playing) sl.classList.add('is-playing'); schedule(); });
      sl.addEventListener('focusin', function () { hover = true; clearTimeout(timer); });
      sl.addEventListener('focusout', function () { hover = false; schedule(); });
      // swipe
      var x0 = null;
      track.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
      track.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1)); x0 = null; });
      setPlaying(playing); go(0);
    });
  }


  /* ---------- Kinetic type: hero lines, command typer, scrambled labels ---------- */
  function setupKinetic() {
    var hero = document.querySelector('.hero');
    if (hero) requestAnimationFrame(function () { hero.classList.add('is-ready'); });
    var GL = '01<>/{}[]#$%&*+=ACGT';
    function scramble(el) {
      if (el.dataset.done) return; el.dataset.done = '1';
      var nodes = [];
      (function walk(n) { n.childNodes.forEach(function (c) { if (c.nodeType === 3 && c.textContent.trim()) nodes.push(c); else if (c.nodeType === 1) walk(c); }); })(el);
      nodes.forEach(function (node) {
        var final = node.textContent, frame = 0, total = 18 + final.length;
        var span = document.createElement('span'); node.parentNode.replaceChild(span, node);
        (function tick() {
          var out = '';
          for (var i = 0; i < final.length; i++) {
            if (final[i] === ' ' || i < (frame - 8) * 1.2) out += final[i];
            else out += '<span class="gl">' + GL[Math.floor(Math.random() * GL.length)] + '</span>';
          }
          span.innerHTML = out;
          if (++frame < total) requestAnimationFrame(tick); else span.replaceWith(document.createTextNode(final));
        })();
      });
    }
    var sc = document.querySelectorAll('[data-scramble]');
    if (!reduce && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { scramble(e.target); io.unobserve(e.target); } }); }, { threshold: .6 });
      sc.forEach(function (el) { el.classList.add('scramble'); io.observe(el); });
    }
    document.querySelectorAll('[data-typer]').forEach(function (t) {
      var words; try { words = JSON.parse(t.getAttribute('data-typer')); } catch (e) { return; }
      var out = t.querySelector('.out'); if (!out || reduce) return;
      var wi = 0, ci = words[0].length, del = true;
      (function loop() {
        var w = words[wi];
        if (del) { ci--; out.textContent = w.slice(0, ci); if (ci <= 0) { del = false; wi = (wi + 1) % words.length; } setTimeout(loop, ci <= 0 ? 350 : 22); }
        else { w = words[wi]; ci++; out.textContent = w.slice(0, ci); if (ci >= w.length) { del = true; setTimeout(loop, 2600); } else setTimeout(loop, 45 + Math.random() * 50); }
      })();
    });
  }

  /* ---------- Spotlight cards and magnetic buttons ---------- */
  function setupPointerFx() {
    if (reduce || !window.matchMedia('(hover: hover)').matches) return;
    document.querySelectorAll('.card, .case, .lab, .slider-viewport, .pager a').forEach(function (el) {
      el.classList.add('spot');
      el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(); el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
    });
    document.querySelectorAll('.btn-primary, .btn-ghost').forEach(function (b) {
      b.classList.add('magnetic');
      b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); var x = (e.clientX - r.left - r.width / 2) * .18, y = (e.clientY - r.top - r.height / 2) * .28; b.style.transform = 'translate(' + x + 'px,' + y + 'px)'; });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
  }

  /* ---------- Omics lab: tabs, colour-by, legend, threshold, tooltips ---------- */
  function setupLab() {
    var lab = document.querySelector('[data-lab]'); if (!lab) return;
    var tabs = Array.prototype.slice.call(lab.querySelectorAll('[role="tab"]'));
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
    function sel(i, focus) {
      tabs.forEach(function (t, j) { var on = i === j; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; panels[j].hidden = !on; panels[j].classList.toggle('is-shown', on); });
      if (focus) tabs[i].focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { sel(i); });
      t.addEventListener('keydown', function (e) {
        var k = e.key; if (k === 'ArrowDown' || k === 'ArrowRight') { e.preventDefault(); sel((i + 1) % tabs.length, true); }
        if (k === 'ArrowUp' || k === 'ArrowLeft') { e.preventDefault(); sel((i - 1 + tabs.length) % tabs.length, true); }
      });
    });
    sel(0);
    // tooltips
    lab.querySelectorAll('.lab-figure').forEach(function (fig) {
      var tip = fig.querySelector('.tip');
      fig.addEventListener('pointermove', function (e) {
        var t = e.target.closest('[data-tip]');
        if (!t || t.classList.contains('is-dim')) { tip.classList.remove('is-on'); return; }
        var parts = t.getAttribute('data-tip').split('|'); var r = fig.getBoundingClientRect();
        tip.innerHTML = '<b></b><span></span>'; tip.firstChild.textContent = parts[0]; tip.lastChild.textContent = parts[1] || '';
        tip.style.left = (e.clientX - r.left) + 'px'; tip.style.top = (e.clientY - r.top) + 'px'; tip.classList.add('is-on');
      });
      fig.addEventListener('pointerleave', function () { tip.classList.remove('is-on'); });
    });
    // UMAP colour-by and legend
    var up = document.getElementById('lp-1');
    if (up) {
      up.querySelectorAll('[data-colorby]').forEach(function (b) {
        b.addEventListener('click', function () { up.setAttribute('data-color', b.getAttribute('data-colorby')); up.querySelectorAll('[data-colorby]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); });
      });
      var leg = up.querySelector('[data-legend]'); var seen = {};
      up.querySelectorAll('.um-label').forEach(function (l) {
        var ti = l.getAttribute('data-type'); if (seen[ti]) return; seen[ti] = 1;
        var dot = up.querySelector('.um-dot[data-type="' + ti + '"]');
        var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', 'true');
        b.style.setProperty('--c', getComputedStyle(dot).getPropertyValue('--c1'));
        b.innerHTML = '<span class="sw"></span>'; b.appendChild(document.createTextNode(l.textContent));
        b.addEventListener('click', function () {
          var on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on));
          up.querySelectorAll('[data-type="' + ti + '"]').forEach(function (d) { if (d.classList.contains('um-dot')) d.classList.toggle('is-dim', !on); else d.style.opacity = on ? '' : '.15'; });
        });
        leg.appendChild(b);
      });
    }
    // volcano threshold
    var rng = lab.querySelector('[data-fc-range]');
    if (rng) {
      var vp = document.getElementById('lp-2'); var outp = vp.querySelector('[data-fc-out]'); var cnt = vp.querySelector('[data-fc-count]');
      var dots = vp.querySelectorAll('.vo-dot');
      var neg = vp.querySelector('[data-thr="neg"]'), pos = vp.querySelector('[data-thr="pos"]');
      function sx(v) { return 50 + (v + 4) / 8 * 520; }
      function apply() {
        var t = parseFloat(rng.value), u = 0, d = 0;
        dots.forEach(function (el) { var fc = parseFloat(el.getAttribute('data-fc')), p = parseFloat(el.getAttribute('data-p'));
          var isU = fc >= t && p >= 2, isD = fc <= -t && p >= 2; el.classList.toggle('up', isU); el.classList.toggle('down', isD); if (isU) u++; if (isD) d++; });
        outp.textContent = '|log2FC| ≥ ' + t.toFixed(1); cnt.textContent = u + ' up · ' + d + ' down';
        neg.setAttribute('d', 'M' + sx(-t).toFixed(1) + ' 20V360'); pos.setAttribute('d', 'M' + sx(t).toFixed(1) + ' 20V360');
      }
      rng.addEventListener('input', apply); apply();
    }
  }

  /* ---------- Article table of contents: highlight current heading ---------- */
  function setupToc() {
    var toc = document.querySelector('.toc');
    if (!toc || !('IntersectionObserver' in window)) return;
    var links = toc.querySelectorAll('a[href^="#"]');
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && map[en.target.id]) {
          links.forEach(function (a) { a.classList.remove('is-active'); });
          map[en.target.id].classList.add('is-active');
        }
      });
    }, { rootMargin: '-20% 0px -70% 0px' });
    Object.keys(map).forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
  }

  document.addEventListener('DOMContentLoaded', function () {
    setupFilters(); setupSearch(); setupWorkflow(); setupCopy(); setupNetwork(); setupScenes(); setupSlider(); setupToc(); setupKinetic(); setupPointerFx(); setupLab();
  });
})();

/* ---------- v6: toolkit matrix, spatial layers, TCR compartments, longitudinal model ---------- */
(function () {
  'use strict';
  function segGroup(root, attr, target, targetAttr) {
    root.querySelectorAll('[' + attr + ']').forEach(function (b) {
      b.addEventListener('click', function () {
        target.setAttribute(targetAttr, b.getAttribute(attr));
        root.querySelectorAll('[' + attr + ']').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      });
    });
  }
  function init() {
    // matrix column highlight
    var mx = document.querySelector('[data-matrix]');
    if (mx) {
      mx.addEventListener('pointerover', function (e) {
        var c = e.target.closest('[data-p]');
        mx.querySelectorAll('.col-hl').forEach(function (x) { x.classList.remove('col-hl'); });
        if (c) mx.querySelectorAll('[data-p="' + c.getAttribute('data-p') + '"]').forEach(function (x) { x.classList.add('col-hl'); });
      });
      mx.addEventListener('pointerleave', function () { mx.querySelectorAll('.col-hl').forEach(function (x) { x.classList.remove('col-hl'); }); });
    }
    var sp = document.getElementById('lp-4'); if (sp) segGroup(sp, 'data-sp', sp.querySelector('[data-spatial]'), 'data-mode');
    var tc = document.getElementById('lp-5'); if (tc) segGroup(tc, 'data-tcr', tc.querySelector('[data-tcrfig]'), 'data-comp');
    // longitudinal: window + ROC whose AUC rises with more sampling days (simulated)
    var lp = document.getElementById('lp-7');
    if (lp) {
      var rng = lp.querySelector('[data-day-range]'), out = lp.querySelector('[data-day-out]'), aucEl = lp.querySelector('[data-day-auc]');
      var win = lp.querySelector('.lg-window'), roc = lp.querySelector('[data-roc]');
      var days = [0, 1, 7, 14, 21], aucs = [0.58, 0.66, 0.79, 0.87, 0.91];
      var box = roc.getAttribute('data-box').split(',').map(Number); // x0,x1,y0(bottom),y1(top)
      var x0 = +win.getAttribute('data-x0'), w = +win.getAttribute('data-w');
      function rocPath(auc) {
        // binormal-like curve y = x^k with AUC = 1/(k+1)
        var k = 1 / auc - 1, d = 'M' + box[0] + ' ' + box[2];
        for (var i = 1; i <= 24; i++) { var fx = i / 24, fy = Math.pow(fx, k);
          d += ' L' + (box[0] + fx * (box[1] - box[0])).toFixed(1) + ' ' + (box[2] - fy * (box[2] - box[3])).toFixed(1); }
        return d + ' L' + box[1] + ' ' + box[2] + ' Z';
      }
      function apply() {
        var i = +rng.value, d = days[i];
        out.textContent = 'day ' + d;
        win.setAttribute('width', Math.max(6, (d / 21) * w).toFixed(1));
        roc.setAttribute('d', rocPath(aucs[i]));
        aucEl.textContent = 'Simulated AUROC ' + aucs[i].toFixed(2);
      }
      rng.addEventListener('input', apply); apply();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
