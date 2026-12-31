/* PLYMR - section cards. The store, light box, lithophanes, memorial busts and Boaty sit
   folded under one row of cards; tapping a card opens its section below.
   Links to #buy, #gallery, #lithophanes, #custom, #boaty or #stl-... open the right card. */
(function () {
  var hub = document.getElementById('explore');
  if (!hub) return;
  var cards = [].slice.call(hub.querySelectorAll('.hub-card'));
  var byHash = { buy: 'store', gallery: 'lightbox', lithophanes: 'litho', custom: 'busts', boaty: 'boaty' };
  var first = { store: 'buy', lightbox: 'gallery', litho: 'lithophanes', busts: 'custom', boaty: 'boaty' };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var panel = function (k) { return document.getElementById('p-' + k); };
  var current = null;

  function set(k) {
    current = k;
    cards.forEach(function (c) {
      var on = c.getAttribute('data-p') === k, p = panel(c.getAttribute('data-p'));
      c.setAttribute('aria-expanded', on ? 'true' : 'false');
      if (on && p.hidden) { p.hidden = false; p.classList.remove('in'); void p.offsetWidth; p.classList.add('in'); }
      if (!on) p.hidden = true;
    });
    hub.classList.toggle('is-open', !!k);
  }
  function go(el) { if (el) el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); }
  function keyFor(hash) {
    var h = (hash || '').replace(/^#/, '');
    if (/^stl-/.test(h)) return 'store';
    if (byHash[h]) return byHash[h];
    // any other element inside a panel
    var el = h && document.getElementById(h);
    var p = el && el.closest && el.closest('.hub-panel');
    return p ? p.id.slice(2) : null;
  }
  function clean() { history.replaceState(null, '', location.pathname + location.search); }

  cards.forEach(function (c) {
    c.addEventListener('click', function () {
      var k = c.getAttribute('data-p');
      if (current === k) { set(null); clean(); return; }
      set(k);
      history.replaceState(null, '', '#' + first[k]);
      go(panel(k));
    });
  });
  hub.addEventListener('click', function (e) {
    if (!e.target.closest('[data-hub-close]')) return;
    var k = current;
    set(null); clean();
    var c = k && hub.querySelector('.hub-card[data-p="' + k + '"]');
    go(hub.querySelector('.hub-cards'));
    if (c) c.focus({ preventScroll: true });
  });

  // In-page links (nav, hero buttons, other pages) open the right card first.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="#"]');
    if (!a || a.origin !== location.origin || a.pathname !== location.pathname) return;
    var k = keyFor(a.hash);
    if (k && k !== current) set(k);
  }, true);
  addEventListener('hashchange', function () {
    var k = keyFor(location.hash);
    if (k && k !== current) { set(k); go(document.getElementById(location.hash.slice(1)) || panel(k)); }
  });

  // Arriving with a deep link: open its card and land on it.
  var start = keyFor(location.hash);
  if (start) {
    set(start);
    var land = function () {
      if (/^#stl-/.test(location.hash)) return;           // the STL pop-up opens on its own
      var t = document.getElementById(location.hash.slice(1));
      if (t) t.scrollIntoView({ block: 'start' });
    };
    requestAnimationFrame(land);
    addEventListener('load', land);
  }
})();
