// Smooth scrolling and scroll-linked motion. Without this script, or when the visitor
// asks for reduced motion, the site is a normal still page with everything visible.
(function () {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var root = document.documentElement;

  // 1. Mouse wheel scrolling glides. Touch screens keep their own scrolling.
  if (window.Lenis) window.lenis = new Lenis({ autoRaf: true, lerp: 0.1, anchors: { offset: -96 } });

  // 2. Sections that follow the scroll position.
  document.querySelectorAll('.words').forEach(function (box) {
    var words = box.textContent.trim().split(/\s+/);
    box.textContent = '';
    words.forEach(function (w, i) {
      var s = document.createElement('span');
      s.textContent = w;
      s.style.setProperty('--i', i);
      box.append(s, ' ');
    });
    box.style.setProperty('--n', words.length);
    box.classList.add('split-up');
  });

  var scenes = Array.from(document.querySelectorAll('[data-scrub]')), head = 0;
  function clamp(n) { return Math.max(0, Math.min(1, n)); }

  function measure() {
    var top = document.querySelector('.top');
    head = getComputedStyle(top).position === 'sticky' ? top.offsetHeight : 0;
    root.style.setProperty('--head', head + 'px');
    scenes.forEach(function (el) {
      if (!el.offsetParent) return; // on a hidden page
      if (el.dataset.scrub !== 'pin') { el.classList.add('live'); return; }
      var stage = el.firstElementChild, room = innerHeight - head;
      el.classList.add('pinned');
      if (stage.scrollHeight > room + 1) el.classList.remove('pinned');
    });
    update();
  }

  function light(items, n) {
    items.forEach(function (li, i) { li.classList.toggle('on', i === n); });
  }
  // Pointing at an area, or reaching it with the Tab key, shows its description.
  document.querySelectorAll('.stage .areas').forEach(function (list) {
    var items = Array.from(list.children);
    ['pointermove', 'focusin'].forEach(function (n) {
      list.addEventListener(n, function (e) {
        var a = e.target.closest('a');
        if (a && a.parentNode.parentNode === list && !a.parentNode.classList.contains('on')) light(items, items.indexOf(a.parentNode));
      });
    });
  });

  function update() {
    scenes.forEach(function (el) {
      if (!el.offsetParent) return;
      var r = el.getBoundingClientRect(), kind = el.dataset.scrub, p;
      if (kind === 'pin') p = (head - r.top) / (r.height - innerHeight + head);
      else if (kind === 'read') p = (innerHeight * 0.65 - r.top) / (r.height * 0.75);
      else p = (head - r.top) / r.height;
      p = clamp(p);
      el.style.setProperty('--p', p.toFixed(4));
      if (kind !== 'pin') return;
      var items = el.querySelectorAll('.areas li'), step = Math.min(items.length - 1, Math.floor(p * items.length));
      if (step !== el.step) { el.step = step; light(items, step); } // otherwise keep the one being pointed at
    });
  }

  var queued = false;
  addEventListener('scroll', function () {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; update(); });
  }, { passive: true });
  addEventListener('resize', measure);
  addEventListener('load', measure);
  if (document.fonts) document.fonts.ready.then(measure);
  measure();

  // 3. Everything else fades in once, as it comes into view.
  var seen = new IntersectionObserver(function (entries) {
    entries.filter(function (e) { return e.isIntersecting; }).forEach(function (e, i) {
      var el = e.target;
      seen.unobserve(el);
      el.style.transitionDelay = Math.min(i * 55, 440) + 'ms';
      el.classList.add('in');
      el.addEventListener('transitionend', function done(ev) {
        if (ev.target !== el) return;
        el.removeEventListener('transitionend', done);
        el.classList.remove('reveal', 'in');
        el.style.transitionDelay = '';
      });
    });
  }, { rootMargin: '0px 0px -6% 0px' });
  document.querySelectorAll(
    '.pagehead h1, .lead > *, .split > h2, .body, .more, .filter, .news li, .pub, .rows li, .related li, .members li, .interns div'
  ).forEach(function (el) { el.classList.add('reveal'); seen.observe(el); });

  // 4. Circle the pointer around the logo and its sun spins the same way, at the same speed or faster.
  // On touch screens, drag the sun itself.
  var sun = document.querySelector('.seal .sun');
  if (sun) (function () {
    var TOP = 1300;      // degrees per second; any faster and a 60 Hz screen shows it turning backwards
    var ESCAPE = 10;     // seconds of spinning, without a pause, after which the sun breaks out and runs around
    var FREE = 15;       // seconds it stays out once the spinning stops
    var PRIZE = 30;      // seconds of spinning, without a pause, that open the hidden message
    var COAST = 0.9;     // seconds it takes to lose about two thirds of its speed
    var seal = sun.closest('.seal'), core = sun.querySelector('.core'), rays = sun.querySelector('.rays'),
        angle = 0, speed = 0, last = null, moved = 0, frame = 0, before = 0, trails = [], heat = 0, spun = 0, runaway = null;
    [1, 2, 3].forEach(function () {
      var t = rays.cloneNode(true);
      t.setAttribute('class', 'trail');
      sun.insertBefore(t, sun.firstChild);
      trails.push(t);
    });
    var grab = core.cloneNode();
    grab.setAttribute('class', 'grab');
    grab.setAttribute('r', 212);
    sun.append(grab);
    sun.style.transformOrigin = '628px 629px';

    // sunlight, behind the letters and on the disc itself
    sun.insertAdjacentHTML('beforebegin', '<defs>' +
      '<radialGradient id="sun-halo"><stop offset=".12" stop-color="#ffc21a"/><stop offset=".38" stop-color="#ffb52e" stop-opacity=".75"/><stop offset=".68" stop-color="#ffc65c" stop-opacity=".28"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="sun-disc"><stop offset="0" stop-color="#fffbe0"/><stop offset=".5" stop-color="#ffe169"/><stop offset="1" stop-color="#ffab0f"/></radialGradient></defs>');
    var halo = core.cloneNode(), disc = core.cloneNode();
    halo.setAttribute('class', 'halo');
    halo.setAttribute('r', 440);
    halo.setAttribute('fill', 'url(#sun-halo)');
    seal.insertBefore(halo, seal.querySelector('.mono'));
    disc.setAttribute('class', 'disc');
    disc.setAttribute('fill', 'url(#sun-disc)');
    sun.insertBefore(disc, grab);

    function draw() {
      seal.style.setProperty('--heat', heat.toFixed(3));
      var fast = Math.min(1, Math.abs(speed) / TOP), turn = 'rotate(' + angle.toFixed(2) + 'deg)';
      sun.style.transform = turn;
      trails.forEach(function (t, i) {
        t.style.transform = 'rotate(' + (-Math.sign(speed) * (i + 1) * 9 * fast).toFixed(2) + 'deg)';
        t.style.opacity = (fast * (0.6 - i * 0.16)).toFixed(3);
      });
    }
    function tick(now) {
      var dt = Math.min(0.05, (now - before) / 1000);
      before = now;
      // only turning it by hand counts, not coasting; a pause of two seconds starts the count again
      if (now - moved > 2000) spun = 0;
      else if (now - moved < 250 && Math.abs(speed) > 90) {
        spun += dt;
        if (spun >= PRIZE) { spun = 0; if (runaway) runaway.home(); celebrate(); }
        else if (spun >= ESCAPE && !runaway) escape();
      }
      speed *= Math.exp(-dt / COAST);
      // glows from half speed, in full light from 80% of top speed
      var glow = Math.max(0, Math.min(1, (Math.abs(speed) / TOP - 0.5) / 0.3));
      heat += (glow - heat) * (1 - Math.exp(-dt * (glow > heat ? 7 : 3)));
      if (Math.abs(speed) > 40) angle += speed * dt;
      else { // settle with a ray pointing straight up, as in the logo
        var rest = Math.round((angle + speed * 0.2) / 45) * 45;
        angle += (rest - angle) * (1 - Math.exp(-dt * 6));
        if (Math.abs(rest - angle) < 0.05 && heat < 0.004 && now - moved > 200) { angle = rest % 360; speed = heat = 0; draw(); frame = 0; return; }
      }
      draw();
      frame = requestAnimationFrame(tick);
    }
    function centre() { var c = core.getBoundingClientRect(); return { x: c.left + c.width / 2, y: c.top + c.height / 2 }; }
    // The sun leaves the logo and runs around the window. Catch it, or wait, and it goes back.
    function escape() {
      var box = document.createElement('button'), art = core.cloneNode(), face = disc.cloneNode(), p = centre(),
          size = Math.max(52, core.getBoundingClientRect().width * 2.05), half = size / 2,
          way = Math.random() * 6.283, want = way, turnAt = 0, pace = 0, goal = 500, spin = angle, was = performance.now(), back = null;
      box.type = 'button';
      box.className = 'runaway';
      box.setAttribute('aria-label', 'Catch the sun');
      box.style.width = box.style.height = size + 'px';
      box.innerHTML = '<svg viewBox="503 504 250 250" aria-hidden="true"></svg>';
      box.firstChild.append(rays.cloneNode(true), art, face);
      document.body.append(box);
      seal.classList.add('empty');
      function home() { if (!back) back = { x: p.x, y: p.y, t: 0 }; }
      function run(now) {
        var dt = Math.min(0.05, (now - was) / 1000);
        was = now;
        if (!back && now - moved > FREE * 1000) home();
        if (back) {
          back.t += dt / 0.9;
          var k = Math.min(1, back.t), to = centre();
          k = k * k * (3 - 2 * k);
          p.x = back.x + (to.x - back.x) * k;
          p.y = back.y + (to.y - back.y) * k;
          spin += 700 * dt * (1 - k);
          if (back.t >= 1) { box.remove(); seal.classList.remove('empty'); runaway = null; spun = 0; return; }
        } else {
          if (now > turnAt) { // a new direction and pace every little while
            want = way + (Math.random() - 0.5) * 4;
            goal = 260 + Math.random() * 560;
            turnAt = now + 350 + Math.random() * 900;
          }
          way += (want - way) * (1 - Math.exp(-dt * 5));
          pace += (goal - pace) * (1 - Math.exp(-dt * 4));
          var vx = Math.cos(way), vy = Math.sin(way), x = p.x + vx * pace * dt, y = p.y + vy * pace * dt, w = root.clientWidth, h = innerHeight;
          if (x < half || x > w - half) { vx = x < half ? Math.abs(vx) : -Math.abs(vx); want = way = Math.atan2(vy, vx); }
          if (y < half || y > h - half) { vy = y < half ? Math.abs(vy) : -Math.abs(vy); want = way = Math.atan2(vy, vx); }
          p.x = Math.max(half, Math.min(w - half, x));
          p.y = Math.max(half, Math.min(h - half, y));
          spin += (vx < 0 ? -1 : 1) * pace * 1.2 * dt; // rolls the way it runs
        }
        box.style.transform = 'translate(' + (p.x - half).toFixed(1) + 'px,' + (p.y - half).toFixed(1) + 'px)';
        box.firstChild.style.transform = 'rotate(' + spin.toFixed(1) + 'deg)';
        requestAnimationFrame(run);
      }
      box.addEventListener('pointerdown', function (e) { e.preventDefault(); home(); });
      box.addEventListener('click', home);
      runaway = { home: home };
      requestAnimationFrame(run);
    }
    function celebrate() {
      var box = document.querySelector('.prize');
      if (!box) {
        box = document.createElement('dialog');
        box.className = 'prize';
        box.setAttribute('aria-labelledby', 'prize-title');
        box.innerHTML = '<h2 id="prize-title">Congratulations!</h2><p>You have published a CVPR.</p><button type="button">Back to the lab</button>';
        box.addEventListener('click', function (e) { if (e.target === box || e.target.closest('button')) box.close(); });
        document.body.append(box);
      }
      if (box.open || !box.showModal) return;
      box.showModal();
      var colours = ['#399aea', '#ffb52e', '#f07a72', '#ffffff', '#1f6fc4'];
      for (var i = 0; i < 90; i++) {
        var bit = document.createElement('i'), side = (Math.random() - 0.5) * innerWidth * 0.9, up = -innerHeight * (0.15 + Math.random() * 0.4);
        bit.style.background = colours[i % colours.length];
        box.append(bit);
        bit.animate([
          { transform: 'translate(0,0) rotate(0)', opacity: 1, easing: 'cubic-bezier(.1,.7,.4,1)' },
          { transform: 'translate(' + side * 0.8 + 'px,' + up + 'px) rotate(' + side + 'deg)', opacity: 1, offset: 0.3, easing: 'cubic-bezier(.5,0,.8,.6)' },
          { transform: 'translate(' + side + 'px,' + innerHeight * 0.65 + 'px) rotate(' + side * 4 + 'deg)', opacity: 0.9 }
        ], { duration: 2400 + Math.random() * 1600, fill: 'forwards' }).onfinish = function () { this.effect.target.remove(); };
      }
    }
    function follow(e) {
      if (e.pointerType === 'touch' && !grab.hasPointerCapture(e.pointerId)) return;
      var c = core.getBoundingClientRect(),
          x = e.clientX - c.left - c.width / 2, y = e.clientY - c.top - c.height / 2,
          here = { a: Math.atan2(y, x) * 180 / Math.PI, t: e.timeStamp };
      if (Math.hypot(x, y) < 6) { last = null; return; } // the angle means nothing at the very centre
      if (last && here.t > last.t && here.t - last.t < 120) {
        var step = ((here.a - last.a + 540) % 360) - 180,
            wanted = step / (here.t - last.t) * 1000;
        wanted *= 1 + Math.min(1, Math.abs(wanted) / 700); // quick circles get an extra push
        speed += (Math.max(-TOP, Math.min(TOP, wanted)) - speed) * 0.35;
        if (performance.now() - moved > 2000) spun = 0;
        moved = performance.now();
        if (!frame) { before = moved; frame = requestAnimationFrame(tick); }
      } else if (last && here.t === last.t) return;
      last = here;
    }
    seal.addEventListener('pointermove', follow);
    // keep the page still while a finger turns the sun
    ['touchstart', 'touchmove'].forEach(function (n) {
      grab.addEventListener(n, function (e) { e.preventDefault(); e.stopPropagation(); }, { passive: false });
    });
    seal.addEventListener('pointerleave', function () { last = null; });
    grab.addEventListener('pointerdown', function (e) { last = null; grab.setPointerCapture(e.pointerId); e.preventDefault(); });
  })();

  // 5. A faint neural network behind the white areas of every page. Nodes near a moving pointer light up;
  // they never move towards it, and the light fades when it rests, so text there stays easy to read.
  (function () {
    // link length, pointer reach, how far nodes drift past the edge, how much they follow scrolling
    var LINK = 185, REACH = 220, EDGE = 120, DEPTH = 0.25;
    var NAVY, SKY = '57,154,234', LINE = 0.17, NODE = 0.15; // colours, and how visible lines and nodes are
    // the network colour comes from --net in style.css, which changes with dark mode
    function tint() { NAVY = getComputedStyle(root).getPropertyValue('--net').trim(); }
    tint();
    new MutationObserver(tint).observe(root, { attributeFilter: ['data-theme'] });
    var canvas = document.createElement('canvas'), pen = canvas.getContext('2d'),
        w = 0, h = 0, nodes = [], links = [], signals = [], mouse = null, moved = 0, glow = 0, before = 0, next = 0, lastY = scrollY;
    canvas.className = 'net';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);

    function size() {
      var nw = canvas.clientWidth, nh = canvas.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
      if (!nw || !nh || (nw === w && nh === h)) return;
      var W = nw + 2 * EDGE, H = nh + 2 * EDGE, sx = w ? W / (w + 2 * EDGE) : 1, sy = h ? H / (h + 2 * EDGE) : 1;
      w = nw; h = nh;
      canvas.width = w * dpr; canvas.height = h * dpr;
      pen.setTransform(dpr, 0, 0, dpr, 0, 0);
      nodes.forEach(function (n) { n.x = (n.x + EDGE) * sx - EDGE; n.y = (n.y + EDGE) * sy - EDGE; });
      var want = Math.max(24, Math.min(130, Math.round(W * H / 12500))),
          cols = Math.ceil(Math.sqrt(want * W / H)), rows = Math.ceil(want / cols);
      while (nodes.length < want) { // spread over a loose grid, so no corner starts empty
        var k = nodes.length, a = Math.random() * 6.283, v = 7 + Math.random() * 9;
        nodes.push({
          x: (k % cols + Math.random()) * W / cols - EDGE, y: (Math.floor(k / cols) + Math.random()) * H / rows - EDGE,
          vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 1.6 + Math.random() * 1.8, near: 0
        });
      }
      nodes.length = want;
      signals = [];
    }
    function wrap(v, size) { var all = size + 2 * EDGE; return ((v + EDGE) % all + all) % all - EDGE; }

    function move(now, dt) {
      var shift = (scrollY - lastY) * DEPTH;
      lastY = scrollY;
      if (Math.abs(shift) > h / 2) shift = 0; // a jump to another page, not a scroll
      var active = mouse && now - moved < 350;
      glow += ((active ? 1 : 0) - glow) * (1 - Math.exp(-dt * (active ? 6 : 3)));
      nodes.forEach(function (n) {
        n.near = 0;
        if (mouse) {
          var d = Math.hypot(mouse.x - n.x, mouse.y - n.y);
          if (d < REACH) n.near = (1 - d / REACH) * glow;
        }
        n.x = wrap(n.x + n.vx * dt, w);
        n.y = wrap(n.y + n.vy * dt - shift, h);
      });
      links = [];
      for (var i = 0; i < nodes.length; i++) for (var j = i + 1; j < nodes.length; j++) {
        var a = nodes[i], b = nodes[j], gap = Math.hypot(a.x - b.x, a.y - b.y);
        if (gap < LINK) links.push({ a: a, b: b, s: 1 - gap / LINK });
      }
      // now and then a signal runs along a link, more often near the pointer
      if (now > next && links.length && signals.length < 8) {
        var close = links.filter(function (l) { return l.a.near > 0.05 || l.b.near > 0.05; }), pool = close.length ? close : links,
            l = pool[Math.floor(Math.random() * pool.length)];
        signals.push({ a: l.a, b: l.b, t: 0 });
        next = now + (active ? 220 : 700);
      }
      signals = signals.filter(function (s) {
        s.t += dt / 0.9;
        return s.t < 1 && Math.hypot(s.a.x - s.b.x, s.a.y - s.b.y) < LINK;
      });
    }

    function line(a, b, alpha, colour) {
      pen.strokeStyle = 'rgba(' + colour + ',' + alpha.toFixed(3) + ')';
      pen.beginPath(); pen.moveTo(a.x, a.y); pen.lineTo(b.x, b.y); pen.stroke();
    }
    function dot(x, y, r, alpha, colour) {
      pen.fillStyle = 'rgba(' + colour + ',' + alpha.toFixed(3) + ')';
      pen.beginPath(); pen.arc(x, y, r, 0, 6.283); pen.fill();
    }
    function tick(now) {
      var dt = Math.min(0.05, (now - before) / 1000);
      before = now;
      move(now, dt);
      pen.clearRect(0, 0, w, h);
      pen.lineWidth = 1;
      links.forEach(function (l) { line(l.a, l.b, l.s * (LINE + 0.18 * Math.max(l.a.near, l.b.near)), NAVY); });
      nodes.forEach(function (n) {
        if (mouse && n.near) line(n, mouse, n.near * 0.25, SKY);
        dot(n.x, n.y, n.r + n.near * 1.4, NODE + n.near * 0.4, n.near > 0.05 ? SKY : NAVY);
      });
      signals.forEach(function (s) {
        dot(s.a.x + (s.b.x - s.a.x) * s.t, s.a.y + (s.b.y - s.a.y) * s.t, 2.2, 0.55 * Math.sin(s.t * Math.PI), SKY);
      });
      requestAnimationFrame(tick); // browsers pause this while the tab is hidden
    }
    function point(e) { mouse = e.target.closest && e.target.closest('.hero, .statement, footer') ? null : { x: e.clientX, y: e.clientY }; moved = performance.now(); }
    function away() { mouse = null; }
    addEventListener('pointermove', point, { passive: true });
    addEventListener('pointerdown', point, { passive: true });
    addEventListener('pointercancel', away);
    addEventListener('pointerup', function (e) { if (e.pointerType === 'touch') away(); });
    root.addEventListener('pointerleave', away);
    addEventListener('resize', size);
    size();
    requestAnimationFrame(function (now) { before = now; canvas.classList.add('awake'); tick(now); });
  })();
})();
