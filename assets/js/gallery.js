/* gallery.js: lightbox with keyboard, swipe, prev/next and focus return; sticky group nav highlight. */
(function () {
  var cards = Array.prototype.slice.call(document.querySelectorAll('[data-lb]'));
  if (!cards.length) return;
  var items = cards.map(function (b) {
    return { src: b.getAttribute('data-full'), alt: b.querySelector('img') ? b.querySelector('img').alt : '',
      title: b.getAttribute('data-title') || '', meta: b.getAttribute('data-meta') || '',
      desc: b.getAttribute('data-desc') || '', group: b.getAttribute('data-group') || '' };
  });
  var svg = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var lb = document.createElement('div');
  lb.className = 'lb';
  lb.setAttribute('role', 'dialog');
  lb.setAttribute('aria-modal', 'true');
  lb.setAttribute('aria-label', 'Activity photo viewer');
  lb.innerHTML =
    '<button class="lb-btn lb-close" type="button" aria-label="Close">' + svg('<path d="M6 6l12 12M18 6 6 18"/>') + '</button>' +
    '<div class="lb-stage"><div class="lb-media">' +
    '<button class="lb-btn lb-prev" type="button" aria-label="Previous photo">' + svg('<path d="m15 6-6 6 6 6"/>') + '</button>' +
    '<img alt="">' +
    '<button class="lb-btn lb-next" type="button" aria-label="Next photo">' + svg('<path d="m9 6 6 6-6 6"/>') + '</button>' +
    '</div><div class="lb-info"><p class="lb-group"></p><h2 tabindex="-1"></h2><p class="lb-meta"></p><p class="lb-desc"></p><p class="lb-pos" aria-live="polite"></p></div></div>';
  document.body.appendChild(lb);
  var img = lb.querySelector('.lb-media img'), h = lb.querySelector('h2'), grp = lb.querySelector('.lb-group'),
      meta = lb.querySelector('.lb-meta'), desc = lb.querySelector('.lb-desc'), pos = lb.querySelector('.lb-pos');
  var idx = 0, opener = null;

  function show(i) {
    idx = (i + items.length) % items.length;
    var it = items[idx];
    img.src = it.src; img.alt = it.alt;
    img.style.animation = 'none'; void img.offsetWidth; img.style.animation = '';
    grp.textContent = it.group; h.textContent = it.title; meta.textContent = it.meta;
    meta.hidden = !it.meta; desc.textContent = it.desc;
    pos.textContent = (idx + 1) + ' / ' + items.length;
    var nxt = new Image(); nxt.src = items[(idx + 1) % items.length].src;
  }
  function open(i, el) {
    opener = el; show(i); lb.classList.add('open'); document.body.classList.add('lb-lock');
    lb.querySelector('.lb-close').focus();
  }
  function close() {
    lb.classList.remove('open'); document.body.classList.remove('lb-lock');
    if (opener) opener.focus();
  }
  cards.forEach(function (b, i) { b.addEventListener('click', function () { open(i, b); }); });
  lb.querySelector('.lb-close').addEventListener('click', close);
  lb.querySelector('.lb-prev').addEventListener('click', function () { show(idx - 1); });
  lb.querySelector('.lb-next').addEventListener('click', function () { show(idx + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
  document.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') show(idx - 1);
    else if (e.key === 'ArrowRight') show(idx + 1);
    else if (e.key === 'Tab') {
      var f = lb.querySelectorAll('button, [tabindex="-1"]');
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  var x0 = null;
  lb.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
  });
  // Deep link: #photo-<id> opens that photo.
  var m = location.hash.match(/^#photo-(.+)$/);
  if (m) { var t = document.getElementById('photo-' + m[1]); if (t) { var k = cards.indexOf(t); if (k > -1) open(k, t); } }

  // Highlight the group in view in the sticky nav.
  var links = document.querySelectorAll('.gal-nav a');
  if ('IntersectionObserver' in window && links.length) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) { a.setAttribute('aria-current', String(a.getAttribute('href') === '#' + en.target.id)); });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    document.querySelectorAll('.gal-group').forEach(function (s) { io.observe(s); });
  }
})();
