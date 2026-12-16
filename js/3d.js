/* =========================================================
   TelTec Net — Experiencia 3D (3d.html)
   Escenario con inclinación, carrusel de planes, tarjetas
   que giran y mapa de cobertura 3D. Solo CSS 3D + JS, sin librerías.
   ========================================================= */
(function () {
  'use strict';
  var cfg = window.TELTEC_CONFIG || {};
  var WA = 'https://wa.me/' + (cfg.whatsapp || '593984517703');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Logo que se inclina con el cursor ---------- */
  var hero = document.getElementById('top');
  var stage = document.getElementById('stage');
  if (hero && stage && !reduce) {
    var raf = null, rx = 0, ry = 0;
    var apply = function () { stage.style.transform = 'rotateX(' + rx + 'deg) rotateY(' + ry + 'deg)'; raf = null; };
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      ry = (((e.clientX - r.left) / r.width) - 0.5) * 30;
      rx = -(((e.clientY - r.top) / r.height) - 0.5) * 22;
      if (!raf) raf = requestAnimationFrame(apply);
    });
    hero.addEventListener('pointerleave', function () { rx = 0; ry = 0; apply(); });
  }

  /* ---------- 2. Carrusel 3D de planes ---------- */
  var carousel = document.getElementById('carousel');
  if (carousel) {
    var cards = carousel.querySelectorAll('.pcard');
    var tabs = document.querySelectorAll('.tab[data-plan]');
    var pos = document.getElementById('planPos');
    var n = cards.length, step = 360 / n, current = n - 1, R = 300;

    var layout = function () {
      // radio según el ancho disponible, para que quepa en celulares
      var w = document.getElementById('carouselView').clientWidth;
      R = Math.max(180, Math.min(300, w * 0.42));
      cards.forEach(function (c, k) { c.style.transform = 'rotateY(' + (k * step) + 'deg) translateZ(' + R + 'px)'; });
      go(current);
    };
    var go = function (i) {
      current = (i + n) % n;
      carousel.style.transform = 'translateZ(-' + R + 'px) rotateY(' + (-current * step) + 'deg)';
      cards.forEach(function (c, k) {
        var front = k === current;
        c.classList.toggle('is-front', front);
        c.setAttribute('aria-hidden', front ? 'false' : 'true');
        c.querySelectorAll('a').forEach(function (a) { a.tabIndex = front ? 0 : -1; });
      });
      tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === current ? 'true' : 'false'); });
      if (pos) pos.textContent = (current + 1) + ' de ' + n;
    };
    tabs.forEach(function (t) { t.addEventListener('click', function () { go(+t.dataset.plan); }); });
    document.getElementById('prevPlan').addEventListener('click', function () { go(current - 1); });
    document.getElementById('nextPlan').addEventListener('click', function () { go(current + 1); });
    document.querySelector('.tabs').addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); go(current + 1); tabs[current].focus(); }
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); go(current - 1); tabs[current].focus(); }
    });
    // deslizar con el dedo en celulares
    var sx = null;
    var view = document.getElementById('carouselView');
    view.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    view.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 40) go(current + (dx < 0 ? 1 : -1));
      sx = null;
    });
    window.addEventListener('resize', layout);
    layout();
  }

  /* ---------- 3. Tarjetas de servicios que giran ---------- */
  document.querySelectorAll('.flip').forEach(function (btn) {
    var name = btn.getAttribute('aria-label').split(':')[0];
    btn.addEventListener('click', function () {
      var on = btn.getAttribute('aria-pressed') !== 'true';
      document.querySelectorAll('.flip[aria-pressed="true"]').forEach(function (o) {
        if (o !== btn) { o.setAttribute('aria-pressed', 'false'); o.setAttribute('aria-label', o.getAttribute('aria-label').split(':')[0] + ': ver detalles'); }
      });
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.setAttribute('aria-label', name + (on ? ': ocultar detalles' : ': ver detalles'));
    });
  });

  /* ---------- 4. Mapa 3D de cobertura ---------- */
  var zonesData = window.TELTEC_ZONES || [];
  var pins = document.querySelectorAll('.pin[data-z]');
  var lines = document.querySelectorAll('.plane line[data-z]');
  var zchips = document.querySelectorAll('.zchip[data-z]');
  var zName = document.getElementById('zName');
  var zType = document.getElementById('zType');
  var zWa = document.getElementById('zWa');
  var selectZone = function (k) {
    var z = zonesData[k]; if (!z) return;
    pins.forEach(function (p) { p.classList.toggle('on', +p.dataset.z === k); });
    lines.forEach(function (l) { l.classList.toggle('on', +l.dataset.z === k); });
    zchips.forEach(function (c) { c.setAttribute('aria-pressed', +c.dataset.z === k ? 'true' : 'false'); });
    zName.textContent = z.n;
    zType.textContent = z.t;
    zWa.href = WA + '?text=' + encodeURIComponent('Hola TelTec Net, quiero contratar internet en ' + z.n + '.');
  };
  pins.forEach(function (p) { p.addEventListener('click', function () { selectZone(+p.dataset.z); }); });
  zchips.forEach(function (c) { c.addEventListener('click', function () { selectZone(+c.dataset.z); }); });
  if (zonesData.length) selectZone(16); // Tambo, nodo central

  // leve inclinación del mapa con el cursor
  var mapView = document.getElementById('mapView');
  var plane = document.getElementById('plane');
  if (mapView && plane && !reduce) {
    mapView.addEventListener('pointermove', function (e) {
      var r = mapView.getBoundingClientRect();
      var x = ((e.clientX - r.left) / r.width) - 0.5, y = ((e.clientY - r.top) / r.height) - 0.5;
      plane.style.transform = 'rotateX(' + (56 - y * 10) + 'deg) rotateZ(' + (-18 + x * 14) + 'deg)';
    });
    mapView.addEventListener('pointerleave', function () { plane.style.transform = ''; });
  }
})();
