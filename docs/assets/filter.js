(function () {
  var box = document.getElementById('filter'), q = document.getElementById('q'),
      area = document.getElementById('area'), count = document.getElementById('count'),
      groups = Array.from(document.querySelectorAll('.pubgroup'));
  function run() {
    var words = q.value.toLowerCase().split(/\s+/).filter(Boolean), n = 0;
    groups.forEach(function (g) {
      var any = false;
      g.querySelectorAll('.pub').forEach(function (p) {
        var text = p.textContent.toLowerCase();
        var ok = words.every(function (w) { return text.includes(w); }) &&
          (!area.value || p.dataset.areas.split(' ').includes(area.value));
        p.hidden = !ok;
        if (ok) { any = true; n++; }
      });
      g.hidden = !any;
    });
    count.textContent = n ? n + (n === 1 ? ' paper' : ' papers') : 'No papers match. Try fewer words.';
  }
  var wanted = new URLSearchParams(location.search).get('area');
  if (wanted) area.value = wanted;
  if (area.selectedIndex < 0) area.value = '';
  box.hidden = false;
  q.addEventListener('input', run);
  area.addEventListener('change', run);
  run();
})();
