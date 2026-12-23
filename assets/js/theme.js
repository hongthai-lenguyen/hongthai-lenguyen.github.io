/* theme.js — load in <head> (no defer) so the saved theme applies before first paint.
   Light is the default; a saved manual choice (light or dark) wins. */
(function () {
  var root = document.documentElement;
  root.classList.remove('no-js');
  root.classList.add('js');
  var saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) {}
  root.setAttribute('data-theme', saved === 'dark' ? 'dark' : 'light');
  // Motion: on by default; the visitor can switch it off with the header button (remembered).
  var motion = null;
  try { motion = localStorage.getItem('motion'); } catch (e) {}
  // With no saved choice, respect the visitor's system setting for reduced motion.
  if (motion !== 'reduced' && motion !== 'full') {
    try { if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) motion = 'reduced'; } catch (e) {}
  }
  root.setAttribute('data-motion', motion === 'reduced' ? 'reduced' : 'full');
  window.__toggleMotion = function () {
    var next = root.getAttribute('data-motion') === 'reduced' ? 'full' : 'reduced';
    try { localStorage.setItem('motion', next); } catch (e) {}
    location.reload();
  };

  function current() {
    var t = root.getAttribute('data-theme');
    return t === 'dark' ? 'dark' : 'light';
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
