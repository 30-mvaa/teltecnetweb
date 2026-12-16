/* =========================================================
   TelTec Net — Comportamiento común (index.html y 3d.html)
   ========================================================= */
(function () {
  'use strict';
  var cfg = window.TELTEC_CONFIG || {};
  var WA = 'https://wa.me/' + (cfg.whatsapp || '593984517703');

  // Año actual en el pie de página
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  // Enlaces de redes sociales y botón "Ingresar" desde config.js
  document.querySelectorAll('[data-social]').forEach(function (a) {
    var url = cfg.social && cfg.social[a.dataset.social];
    if (url && url !== '#') { a.href = url; a.target = '_blank'; a.rel = 'noopener'; }
  });
  document.querySelectorAll('[data-login]').forEach(function (a) {
    if (cfg.loginUrl && cfg.loginUrl !== '#') a.href = cfg.loginUrl;
  });

  // Filtro de zonas de cobertura (index.html)
  var chips = document.querySelectorAll('.chip[data-filter]');
  var zones = document.querySelectorAll('#zones .zone');
  var count = document.getElementById('zoneCount');
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.dataset.filter, shown = 0;
      chips.forEach(function (c) { c.setAttribute('aria-pressed', c === chip ? 'true' : 'false'); });
      zones.forEach(function (z) {
        var ok = f === 'all' || z.dataset.type === f;
        z.hidden = !ok;
        if (ok) shown++;
      });
      if (count) count.textContent = shown;
    });
  });

  // Formulario de contacto → abre WhatsApp con el mensaje armado
  var form = document.getElementById('contactForm');
  if (form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var d = new FormData(form);
      var nombre = (d.get('nombre') || '').trim();
      var tel = (d.get('telefono') || '').trim();
      var sector = (d.get('sector') || '').trim();
      var err = document.getElementById('formError');
      if (!nombre || !tel || !sector) {
        err.textContent = 'Por favor completa tu nombre, teléfono y sector.';
        return;
      }
      err.textContent = '';
      var msg = 'Hola TelTec Net, soy ' + nombre + '.\n' +
        'Teléfono: ' + tel + '\n' +
        'Sector: ' + sector + '\n' +
        'Me interesa: ' + d.get('plan');
      window.open(WA + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    });
  }
})();
