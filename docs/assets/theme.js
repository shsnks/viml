/* Light and dark mode. Follows the device until the visitor uses the switch, then remembers their choice.
   Loaded in <head> so the page never flashes the wrong colours. */
(function () {
  var root = document.documentElement, device = matchMedia('(prefers-color-scheme: dark)'), choice = null;
  function saved() { try { return localStorage.getItem('theme'); } catch (e) { return choice; } }
  function apply() {
    var dark = (saved() || (device.matches ? 'dark' : 'light')) === 'dark', button = document.querySelector('.theme');
    root.dataset.theme = dark ? 'dark' : 'light';
    if (button) { button.hidden = false; button.setAttribute('aria-checked', dark); }
  }
  apply();
  document.addEventListener('DOMContentLoaded', apply);
  addEventListener('pageshow', apply); // the Back button can bring back a page with the old colours
  device.addEventListener('change', apply);
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.theme')) return;
    choice = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', choice); } catch (e) {}
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(apply);
    else apply();
  });
})();
