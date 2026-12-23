/* about.js: accessible tabs for the About story card (arrow keys, Home/End). Without JS every panel shows. */
(function () {
  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('[data-tabs]').forEach(function (box) {
      var tabs = Array.prototype.slice.call(box.querySelectorAll('[role="tab"]'));
      var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
      function select(i, focus) {
        tabs.forEach(function (t, k) {
          var on = k === i;
          t.setAttribute('aria-selected', String(on));
          t.tabIndex = on ? 0 : -1;
          panels[k].hidden = !on;
        });
        if (focus) tabs[i].focus();
      }
      box.classList.add('tabs-ready');
      var start = tabs.findIndex(function (t) { return t.getAttribute('aria-selected') === 'true'; });
      select(start < 0 ? 0 : start, false);
      box.querySelectorAll('.ab-next').forEach(function (b) {
        b.addEventListener('click', function () { select(parseInt(b.getAttribute('data-next'), 10) || 0, true); });
      });
      tabs.forEach(function (t, i) {
        t.addEventListener('click', function () { select(i, false); });
        t.addEventListener('keydown', function (e) {
          var n = tabs.length, k = null;
          if (e.key === 'ArrowRight') k = (i + 1) % n;
          else if (e.key === 'ArrowLeft') k = (i - 1 + n) % n;
          else if (e.key === 'Home') k = 0;
          else if (e.key === 'End') k = n - 1;
          if (k !== null) { e.preventDefault(); select(k, true); }
        });
      });
    });
  });
})();
