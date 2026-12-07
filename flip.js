// Decides which way the page flips: deeper pages turn forward, going back home turns back.
(function () {
  var order = { '/': 0, '/work-with-me/': 1, '/projects/': 2 };
  function idx(u) {
    try { var p = new URL(u, location.href).pathname; return p in order ? order[p] : 1; }
    catch (e) { return 1; }
  }
  window.addEventListener('pagereveal', function (e) {
    if (!e.viewTransition) return;
    document.documentElement.classList.add('vt');
    var from = window.navigation && navigation.activation && navigation.activation.from;
    var dir = from && idx(from.url) > idx(location.href) ? 'back' : 'forward';
    try { e.viewTransition.types.add(dir); } catch (err) {}
  });
})();
