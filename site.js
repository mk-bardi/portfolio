/* Muhammad Mukhtar Bardi, portfolio. Plain JavaScript, no libraries.
   Addresses: #work, #experience ... are places on the home page. #sahelsense is a project page,
   #sahelsense/propulsion is a section of it. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function el(tag, cls, html) { var n = doc.createElement(tag); if (cls) n.className = cls; if (html) n.innerHTML = html; return n; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  var calm = matchMedia('(prefers-reduced-motion:reduce)');
  var thrifty = !!(navigator.connection && navigator.connection.saveData);
  var home = $('#index'), views = $$('[data-view]'), bar = $('.bar'), list = $('.bar__nav ul'), lane = $('.route'), hero = $('.hero');
  var homeNav = list.innerHTML, homeTitle = doc.title, owner = $('.bar__name').textContent;
  var current = null;                       // the project page on screen, or null for home
  var PLAY = '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1.5 0 9.5 5l-8 5z"/></svg>';

  /* ---------- header: a flight plan of the page ----------
     Sections are waypoints. The aircraft reaches a waypoint as its section reaches the reader. */
  var line = el('i', 'route__line'), plane = el('i', 'route__plane',
    '<svg viewBox="0 0 56 48" fill="currentColor">' +
    '<path d="M8 13.2h33v1.6H8zM8 33.2h33v1.6H8z"/><path d="M4.5 12.5h3.800l3.400 8.300v6.400l-3.400 8.300H4.5l2.700-8.300v-6.400z"/><path d="M27.5 2h4l1.300 17v10l-1.300 17h-4l-1.300-17V19z"/>' +
    '<path d="M20 24c3-2.700 8-3.400 14-3.300 7.5.2 13 1.5 15 3.300-2 1.800-7.5 3.100-15 3.300-6 .1-11-.6-14-3.300z"/>' +
    '<g fill-opacity=".38"><circle cx="41" cy="14" r="6"/><circle cx="41" cy="34" r="6"/><circle cx="17.5" cy="14" r="6"/><circle cx="17.5" cy="34" r="6"/></g></svg>');
  var stops = [], marks = [], links = [], xs = [], ys = [], width = 0, dock = 24, flown = 0, aim = 0, flying = false;

  function sectionsOf(view) {
    if (!view) return $$('a', list).map(function (a) { return doc.getElementById(a.getAttribute('href').slice(1)); });
    return $$('section.band.grid[id]', view);
  }
  function labelOf(sec) { var r = $('.rail span', sec); return r ? r.textContent : ''; }

  function plan(view) {                     // fill the header for the page on screen
    if (view) {
      list.textContent = '';
      sectionsOf(view).forEach(function (s) {
        var li = el('li'), a = el('a'); a.href = '#' + s.id; a.textContent = labelOf(s); li.appendChild(a); list.appendChild(li);
      });
    } else { list.innerHTML = homeNav; }
    links = $$('a', list); stops = sectionsOf(view);
    lane.textContent = ''; lane.appendChild(line);
    marks = stops.map(function () { var m = el('i', 'route__wp'); lane.appendChild(m); return m; });
    lane.appendChild(plane);
    measure(); flown = aim; place();
  }
  function measure() {
    if (!stops.length) return;
    width = lane.clientWidth; dock = $('.bar__name').getBoundingClientRect().left + 22;   // parked under the name
    var open = list.offsetParent !== null, top = window.scrollY;
    xs = stops.map(function (s, i) {
      if (!open) return dock + (width - 24 - dock) * (i + 1) / (stops.length + 1);
      var r = links[i].getBoundingClientRect(); return r.left + r.width / 2;
    });
    ys = stops.map(function (s) { return s.getBoundingClientRect().top + top; });
    marks.forEach(function (m, i) { m.style.left = xs[i] + 'px'; });
    tick();
  }
  function tick() {
    var y = window.scrollY, h = root.scrollHeight, view = window.innerHeight, max = h - view, b = bar.offsetHeight;
    var ramp = Math.min(view, Math.max(max, 1)), end = clamp((y - max + ramp) / ramp, 0, 1);
    var read = y + b + 26 + (max > 0 ? end * end : 0) * (view - b - 26);   // reading line: under the header, sinking to the bottom of the window over the last screen
    var px = [dock].concat(xs, [width - 24]), py = [b + 26].concat(ys, [h]), i = 0;
    while (i < py.length - 2 && read >= py[i + 1]) i++;
    aim = px[i] + (px[i + 1] - px[i]) * clamp((read - py[i]) / Math.max(1, py[i + 1] - py[i]), 0, 1);
    links.forEach(function (a, n) { if (n === i - 1) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    sky(!current && !!hero && y < hero.offsetHeight - b * 1.4);
    if (calm.matches) { flown = aim; place(); } else if (!flying) { flying = true; requestAnimationFrame(fly); }
  }
  var skins = $$('meta[name="theme-color"]').map(function (m) { return [m, m.content]; }), wasSky;
  function sky(on) {                        // header over the footage: clear, and the browser bar takes the sky's colour
    if (on === wasSky) return;
    wasSky = on; bar.classList.toggle('is-over', on);
    skins.forEach(function (s) { s[0].content = on ? '#30425f' : s[1]; });
  }
  function fly() {
    flown += (aim - flown) * 0.16;
    if (Math.abs(aim - flown) < 0.3) { flown = aim; flying = false; }
    place(); if (flying) requestAnimationFrame(fly);
  }
  function place() {
    line.style.transform = 'scaleX(' + (width ? flown / width : 0) + ')';
    plane.style.transform = 'translateX(' + flown + 'px)';
    marks.forEach(function (m, i) { m.classList.toggle('is-passed', xs[i] <= flown + 1); });
  }

  /* ---------- pages ---------- */
  function parse() {
    var h = location.hash.slice(1), v = null; try { h = decodeURIComponent(h); } catch (e) {}
    views.forEach(function (x) { if (x.dataset.view === h.split('/')[0]) v = x; });
    return { hash: h, view: v };
  }
  function posters(view) { $$('video[data-poster]', view).forEach(function (v) { v.poster = v.dataset.poster; v.removeAttribute('data-poster'); }); }
  function paint(to, y) {
    home.hidden = !!to.view;
    views.forEach(function (v) { v.hidden = v !== to.view; });
    current = to.view;
    if (current) posters(current);
    doc.title = current ? $('.view-title', current).textContent + ' | ' + owner : homeTitle;
    $$('.vid video').forEach(function (v) { v.pause(); });
    if (current && clip && !clip.paused) { clip.pause(); rest('Replay the launch'); }
    plan(current);
    var spot = !y && to.hash ? doc.getElementById(to.hash) : null;
    if (spot && spot !== home) spot.scrollIntoView({ behavior: 'instant', block: 'start' });
    else window.scrollTo({ top: y || 0, behavior: 'instant' });
    tick(); flown = aim; place();
  }
  function shotOf(view, slug) { return view ? $('.band.first .hero-fig img, .band.first .v, .band.first video', view) : $('[data-slug="' + slug + '"] .shot', home); }
  function seen(n) { if (!n) return false; var r = n.getBoundingClientRect(); return r.width > 0 && r.bottom > 80 && r.top < window.innerHeight - 40; }
  function change(to, y) {
    var from = current, done = function () {
      var t = to.view ? $('.view-title', to.view) : from ? $('[data-slug="' + from.dataset.view + '"] h3 a', home) : null;
      if (t) { if (to.view) t.tabIndex = -1; t.focus({ preventScroll: true }); }
      if (!to.view) opening();
    };
    if (calm.matches || !doc.startViewTransition || doc.hidden) { paint(to, y); done(); return; }
    var a = shotOf(from, to.view && to.view.dataset.view), b = null;
    if (seen(a)) a.style.viewTransitionName = 'shot';
    doc.startViewTransition(function () {
      paint(to, y); if (a) a.style.viewTransitionName = '';
      b = shotOf(to.view, from && from.dataset.view); if (seen(b)) b.style.viewTransitionName = 'shot';
      done();
    }).finished.then(function () { if (b) b.style.viewTransitionName = ''; }, function () { if (b) b.style.viewTransitionName = ''; });
  }

  /* Back and forward return to the exact place that was left. */
  var back = null, saver = 0;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  function mark() { clearTimeout(saver); try { history.replaceState({ y: Math.round(window.scrollY) }, ''); } catch (e) {} }
  addEventListener('popstate', function (e) { back = e.state && typeof e.state.y === 'number' ? e.state.y : null; clearTimeout(saver); });
  addEventListener('hashchange', function () {
    var to = parse(), y = back; back = null;
    if (to.view !== current) change(to, y);
    else if (y !== null) window.scrollTo({ top: y, behavior: 'instant' });
  });
  doc.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
    mark();
    if (a.getAttribute('href') === '#') {   // the name: top of the home page
      e.preventDefault();
      if (current) { history.pushState(null, '', location.pathname + location.search); change({ hash: '', view: null }, 0); }
      else { if (location.hash) history.pushState(null, '', location.pathname + location.search); window.scrollTo({ top: 0 }); }
    } else if (a.getAttribute('href') === location.hash) {   // same address again: go back to it
      var t = doc.getElementById(location.hash.slice(1)); if (t) { e.preventDefault(); t.scrollIntoView(); } else if (current) { e.preventDefault(); window.scrollTo({ top: 0 }); }
    }
  }, true);
  addEventListener('scroll', function () { tick(); clearTimeout(saver); saver = setTimeout(mark, 160); }, { passive: true });
  addEventListener('resize', measure);
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(doc.body);
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(measure);

  /* have the next page's first picture ready before the click lands */
  ['pointerenter', 'pointerdown', 'focusin'].forEach(function (type) {
    doc.addEventListener(type, function (e) {
      var c = e.target.closest && e.target.closest('[data-slug], .onward__next'); if (!c || c.dataset.warm) return; c.dataset.warm = '1';
      var slug = c.dataset.slug || c.getAttribute('href').slice(1), v = $('[data-view="' + slug + '"]'); if (!v) return;
      var img = $('.band.first .hero-fig img', v); if (img) img.loading = 'eager'; posters($('.band.first', v));
    }, true);
  });

  /* ---------- opening clip: plays once, then holds on a sharp still ---------- */
  var clip = $('.hero video'), media = $('.hero__media'), ctl = $('.hero__ctl'), opened = false;
  function rest(label) { media.classList.add('is-rest'); ctl.textContent = label; }
  function roll() { var p = clip.play(); if (p) p.catch(function () { if (clip.paused && !clip.ended) { rest('Play the launch'); ctl.hidden = false; } }); }
  function opening() {
    if (opened || !clip || !root.classList.contains('has-clip')) return;
    opened = true; clip.muted = true;
    clip.addEventListener('playing', function () { media.classList.remove('is-rest'); ctl.hidden = false; ctl.textContent = 'Pause'; });
    clip.addEventListener('pause', function () { if (!clip.ended) ctl.textContent = 'Play'; });
    clip.addEventListener('ended', function () { rest('Replay the launch'); });
    clip.addEventListener('error', function () { rest(''); ctl.hidden = true; });
    ctl.addEventListener('click', function () { if (clip.paused || clip.ended) roll(); else clip.pause(); });
    clip.src = (matchMedia('(max-width:47.5rem)').matches ? clip.dataset.tall : clip.dataset.wide) + (clip.canPlayType('video/webm; codecs="vp9"') ? '.webm' : '.mp4');
    if (seen(hero)) roll(); else rest('Replay the launch'), ctl.hidden = false;
  }

  /* ---------- card previews: on hover with a mouse, when in view on a touch screen ---------- */
  if (!calm.matches && !thrifty) {
    var touch = matchMedia('(hover:none)').matches;
    var start = function (box) {
      var v = $('video', box);
      if (!v) { v = el('video'); v.muted = v.loop = v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1;
        v.addEventListener('playing', function () { v.classList.add('is-on'); }); v.src = box.dataset.preview; box.appendChild(v); }
      var p = v.play(); if (p) p.catch(function () {});
    };
    var stop = function (box) { var v = $('video', box); if (v) { v.pause(); v.classList.remove('is-on'); } };
    var io = touch && 'IntersectionObserver' in window ? new IntersectionObserver(function (all) { all.forEach(function (e) { (e.isIntersecting ? start : stop)(e.target); }); }, { threshold: 0.8 }) : null;
    $$('[data-preview]').forEach(function (box) {
      if (io) { io.observe(box); return; }
      var card = box.closest('.card') || box;
      card.addEventListener('pointerenter', function () { start(box); }); card.addEventListener('pointerleave', function () { stop(box); });
      card.addEventListener('focusin', function () { start(box); }); card.addEventListener('focusout', function () { stop(box); });
    });
  }

  /* ---------- video players ---------- */
  $$('.vid video').forEach(function (v) {
    var box = el('div', 'v'), b = el('button', 'v__play', '<span>' + PLAY + 'Play' + (v.dataset.len ? ' <i>' + v.dataset.len + '</i>' : '') + '</span>');
    v.parentNode.insertBefore(box, v); box.appendChild(v); box.appendChild(b); v.removeAttribute('controls');
    b.type = 'button'; b.setAttribute('aria-label', 'Play video, ' + (v.dataset.len || '') + '. ' + (v.getAttribute('aria-label') || ''));
    b.addEventListener('click', function () { v.controls = true; b.remove(); v.focus(); v.play(); });
    v.addEventListener('play', function () { $$('.vid video').forEach(function (o) { if (o !== v) o.pause(); }); });
  });

  /* ---------- photo and film viewer ---------- */
  var box = el('dialog', 'box', '<div class="box__in"><div class="box__top"><span class="box__count"></span><button type="button" data-do="close">Close</button></div>' +
    '<div class="box__stage"></div><div class="box__foot"><figcaption></figcaption><div class="box__nav"><button type="button" data-do="prev">Previous</button><button type="button" data-do="next">Next</button></div></div></div>');
  box.setAttribute('aria-label', 'Viewer'); doc.body.appendChild(box);
  var set = [], at = 0;
  function show(i) {
    at = (i + set.length) % set.length; var src = set[at], stage = $('.box__stage', box), img = el('img'), fig = src.closest('figure'), cap = fig && $('figcaption', fig);
    img.src = src.getAttribute('src'); img.alt = src.alt; stage.textContent = ''; stage.appendChild(img);
    $('figcaption', box).innerHTML = cap ? cap.innerHTML : ''; $('.box__count', box).textContent = set.length > 1 ? (at + 1) + ' of ' + set.length : '';
    $('.box__nav', box).hidden = set.length < 2;
  }
  function film(b) {
    var v = el('video'); v.controls = v.autoplay = v.playsInline = true; v.poster = b.dataset.poster; v.src = b.dataset.watch; v.style.cssText = 'height:100%;aspect-ratio:' + b.dataset.ar;
    var stage = $('.box__stage', box); stage.textContent = ''; stage.appendChild(v);
    $('figcaption', box).textContent = b.dataset.note; $('.box__count', box).textContent = ''; $('.box__nav', box).hidden = true;
    if (clip && !clip.paused) clip.pause();
    box.showModal();
  }
  if (box.showModal) {
    $$('.gallery img, .fig-doc img, [data-view] .hero-fig img').forEach(function (img) {
      var b = el('button', 'zoom'); b.type = 'button'; b.setAttribute('aria-label', 'Enlarge: ' + img.alt);
      img.parentNode.insertBefore(b, img); b.appendChild(img);
      b.addEventListener('click', function () { set = $$('.zoom img', b.closest('[data-view]')); show(set.indexOf(img)); box.showModal(); });
    });
    $$('[data-watch]').forEach(function (b) { b.hidden = false; b.addEventListener('click', function () { film(b); }); });
    box.addEventListener('click', function (e) {
      var d = e.target.dataset.do;
      if (d === 'close' || e.target.classList.contains('box__stage')) box.close(); else if (d === 'prev') show(at - 1); else if (d === 'next') show(at + 1);
    });
    box.addEventListener('keydown', function (e) { if (set.length < 2 || $('.box__nav', box).hidden) return; if (e.key === 'ArrowRight') show(at + 1); if (e.key === 'ArrowLeft') show(at - 1); });
    box.addEventListener('close', function () { $('.box__stage', box).textContent = ''; });
  }

  /* ---------- menu on small screens ---------- */
  var menu = el('dialog', 'menu'), opener = $('.bar__menu');
  menu.setAttribute('aria-label', 'Menu'); doc.body.appendChild(menu);
  opener.addEventListener('click', function () {
    var items = links.map(function (a) { return '<li><a href="' + a.getAttribute('href') + '">' + a.innerHTML + '</a></li>'; }).join('');
    menu.innerHTML = '<div class="menu__in"><div class="menu__top"><span class="bar__name">' + owner + '</span><button type="button">Close</button></div><ul class="menu__main">' + items + '</ul>' +
      '<ul class="menu__more">' + (current ? '<li><a href="#work">All projects</a></li>' : '') + '<li><a href="cv.pdf">CV</a></li>' +
      $$('.contact .pairs a, .contact__mail').filter(function (a) { return /mailto|github|linkedin/.test(a.href); }).map(function (a) { return '<li><a href="' + a.href + '">' + (/mailto/.test(a.href) ? 'Email' : /github/.test(a.href) ? 'GitHub' : 'LinkedIn') + '</a></li>'; }).join('') + '</ul></div>';
    menu.showModal();
  });
  menu.addEventListener('click', function (e) { if (e.target.closest('a, button')) menu.close(); });
  matchMedia('(min-width:64rem)').addEventListener('change', function () { if (menu.open) menu.close(); });

  /* ---------- go ---------- */
  var first = parse(), kept = history.state && typeof history.state.y === 'number' ? history.state.y : null;
  paint(first, kept);
  if (!first.view) opening();
  setTimeout(function () { bar.classList.add('is-live'); }, 300);
})();
