/* theme.js — load in <head> (no defer) so the saved theme applies before first paint.
   Order of preference: saved manual choice > system preference. */
(function () {
  var root = document.documentElement;
  root.classList.remove('no-js');
  root.classList.add('js');
  var saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) {}
  if (saved === 'light' || saved === 'dark') root.setAttribute('data-theme', saved);
  // Motion: on by default; the visitor can switch it off with the header button (remembered).
  var motion = null;
  try { motion = localStorage.getItem('motion'); } catch (e) {}
  root.setAttribute('data-motion', motion === 'reduced' ? 'reduced' : 'full');
  window.__toggleMotion = function () {
    var next = root.getAttribute('data-motion') === 'reduced' ? 'full' : 'reduced';
    try { localStorage.setItem('motion', next); } catch (e) {}
    location.reload();
  };

  function current() {
    var t = root.getAttribute('data-theme');
    if (t) return t;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  window.__toggleTheme = function () {
    var next = current() === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
    document.querySelectorAll('.theme-toggle').forEach(function (b) {
      b.setAttribute('aria-pressed', String(next === 'dark'));
      b.setAttribute('aria-label', next === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    });
  };
  document.addEventListener('DOMContentLoaded', function () {
    // Ensure the sun/moon icon reflects the effective theme even when it comes from the system.
    if (!root.getAttribute('data-theme')) root.setAttribute('data-theme', current());
    document.querySelectorAll('.theme-toggle').forEach(function (b) {
      b.setAttribute('aria-pressed', String(current() === 'dark'));
      b.addEventListener('click', window.__toggleTheme);
    });
    document.querySelectorAll('.motion-toggle').forEach(function (b) {
      var off = root.getAttribute('data-motion') === 'reduced';
      b.setAttribute('aria-pressed', String(off));
      b.setAttribute('aria-label', off ? 'Turn animations on' : 'Pause animations');
      b.title = off ? 'Turn animations on' : 'Pause animations';
      b.addEventListener('click', window.__toggleMotion);
    });
  });
})();
