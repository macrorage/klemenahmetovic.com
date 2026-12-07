// Decides which way the page flips: pages further right in the nav turn
// forward, going back towards home turns back. A single note sits just
// after the Notes index.
(function () {
  var order = { '/': 0, '/consulting/': 1, '/notes/': 2, '/projects/': 3 };
  function idx(u) {
    try {
      var p = new URL(u, location.href).pathname;
      if (p in order) return order[p];
      if (p.indexOf('/notes/') === 0) return 2.5;
      return 1;
    } catch (e) { return 1; }
  }
  window.addEventListener('pagereveal', function (e) {
    if (!e.viewTransition) return;
    document.documentElement.classList.add('vt');
    var from = window.navigation && navigation.activation && navigation.activation.from;
    var dir = from && idx(from.url) > idx(location.href) ? 'back' : 'forward';
    try { e.viewTransition.types.add(dir); } catch (err) {}
  });
})();
