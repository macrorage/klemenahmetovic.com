(function () {
  var el = document.getElementById('clock');
  if (!el) return;
  var fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Ljubljana', hour: '2-digit', minute: '2-digit' });
  function tick() { el.textContent = fmt.format(new Date()); }
  tick(); setInterval(tick, 15000);
})();
