/* =========================================================
   TelTec Net — Interacciones del sitio futurista
   Módulos independientes: si uno falla, los demás siguen.
   ========================================================= */
(function () {
  'use strict';
  var cfg = window.TELTEC_CONFIG || {};
  var WA = 'https://wa.me/' + (cfg.whatsapp || '593984517703');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(pointer: fine)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (x, a, b) { return Math.max(a, Math.min(b, x)); };
  var safe = function (name, fn) { try { fn(); } catch (e) { console.error('[TelTec] ' + name, e); } };
  var waLink = function (msg) { return WA + '?text=' + encodeURIComponent(msg); };

  /* ---------- Básicos: año, redes, login, menú, cabecera ---------- */
  safe('basics', function () {
    $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
    $$('[data-social]').forEach(function (a) {
      var url = cfg.social && cfg.social[a.dataset.social];
      if (url && url !== '#') { a.href = url; a.target = '_blank'; a.rel = 'noopener'; }
    });
    $$('[data-login]').forEach(function (a) { if (cfg.loginUrl && cfg.loginUrl !== '#') a.href = cfg.loginUrl; });
    var nav = $('#nav'), btn = $('#menuBtn');
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    $$('#navLinks a').forEach(function (a) { a.addEventListener('click', function () { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }); });
    var onScroll = function () { nav.classList.toggle('scrolled', window.scrollY > 40); };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  });

  /* ---------- Brillo que sigue al cursor + botones magnéticos ---------- */
  safe('cursor', function () {
    if (!finePointer || reduce) return;
    var root = document.documentElement, raf = 0, mx = 0, my = 0;
    window.addEventListener('pointermove', function (e) {
      mx = e.clientX; my = e.clientY;
      if (!raf) raf = requestAnimationFrame(function () { root.style.setProperty('--mx', mx + 'px'); root.style.setProperty('--my', my + 'px'); raf = 0; });
    }, { passive: true });
    $$('.magnetic').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.setProperty('--bx', ((e.clientX - r.left - r.width / 2) * 0.25) + 'px');
        b.style.setProperty('--by', ((e.clientY - r.top - r.height / 2) * 0.35) + 'px');
      });
      b.addEventListener('pointerleave', function () { b.style.setProperty('--bx', '0px'); b.style.setProperty('--by', '0px'); });
    });
  });

  /* ---------- Texto que se escribe solo ---------- */
  safe('typed', function () {
    var el = $('#typed'); if (!el || reduce) return;
    var words = ['comunidad', 'negocio', 'hogar', 'familia'], wi = 0, ci = words[0].length, del = true;
    setTimeout(function tick() {
      var w = words[wi];
      if (del) { ci--; if (ci <= 0) { del = false; wi = (wi + 1) % words.length; } }
      else { ci++; if (ci >= words[wi].length) { del = true; el.textContent = words[wi]; return setTimeout(tick, 1800); } }
      el.textContent = words[wi].slice(0, Math.max(ci, 0)) || ' ';
      setTimeout(tick, del ? 55 : 95);
    }, 2400);
  });

  /* ---------- Red de fibra animada en el hero (canvas) ---------- */
  safe('net', function () {
    var cv = $('#net'); if (!cv) return;
    var ctx = cv.getContext('2d'), dpr = Math.min(window.devicePixelRatio || 1, 2), W, H, nodes = [], mouse = { x: -999, y: -999 }, visible = true;
    var resize = function () {
      W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(clamp(W * H / 22000, 28, 80)); nodes = [];
      for (var i = 0; i < n; i++) nodes.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35 });
    };
    resize(); window.addEventListener('resize', resize);
    cv.parentElement.addEventListener('pointermove', function (e) { var r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    cv.parentElement.addEventListener('pointerleave', function () { mouse.x = mouse.y = -999; });
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(cv);
    var draw = function () {
      if (visible) {
        ctx.clearRect(0, 0, W, H);
        for (var i = 0; i < nodes.length; i++) {
          var a = nodes[i];
          if (!reduce) { a.x += a.vx; a.y += a.vy; if (a.x < 0 || a.x > W) a.vx *= -1; if (a.y < 0 || a.y > H) a.vy *= -1; }
          for (var j = i + 1; j < nodes.length; j++) {
            var b = nodes[j], dx = a.x - b.x, dy = a.y - b.y, d = dx * dx + dy * dy;
            if (d < 16000) { ctx.strokeStyle = 'rgba(43,168,240,' + (0.22 * (1 - d / 16000)) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
          }
          var md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
          if (md < 170) { ctx.strokeStyle = 'rgba(155,226,74,' + (0.5 * (1 - md / 170)) + ')'; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
          ctx.fillStyle = md < 170 ? '#9BE24A' : 'rgba(150,200,255,.7)';
          ctx.beginPath(); ctx.arc(a.x, a.y, md < 170 ? 2.4 : 1.6, 0, 6.283); ctx.fill();
        }
      }
      if (!reduce) requestAnimationFrame(draw);
    };
    draw();
  });

  /* ---------- SECUENCIA DE IMÁGENES (el truco de Apple) ----------
     1. Se precargan N cuadros (f000…f119).
     2. La sección mide 480vh y su contenido es sticky: queda fijo mientras haces scroll.
     3. El avance del scroll dentro de la sección (0→1) elige el cuadro: 0° → 360°.
     4. Se dibuja en <canvas> con interpolación suave en requestAnimationFrame. */
  safe('sequence', function () {
    var section = $('#mascota'), canvas = $('#seqCanvas'); if (!section || !canvas) return;
    var ctx = canvas.getContext('2d');
    var F = cfg.frames || { path: 'frames/mascota/f', count: 120, ext: '.webp' };
    var N = F.count, imgs = new Array(N), loaded = 0, current = 0, target = 0, lastDrawn = -1;
    var loader = $('#seqLoader'), bar = $('#seqBar'), deg = $('#seqDeg'), big = $('#seqText');
    var cards = $$('.seq-card', section);
    var src = function (i) { return F.path + String(i).padStart(3, '0') + F.ext; };

    var sizeCanvas = function () {
      var dpr = Math.min(window.devicePixelRatio || 1, 2), r = canvas.getBoundingClientRect();
      canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr); lastDrawn = -1; draw(true);
    };
    var nearestLoaded = function (i) {
      for (var d = 0; d < N; d++) { var a = (i + d) % N, b = (i - d + N) % N; if (imgs[a] && imgs[a].ok) return a; if (imgs[b] && imgs[b].ok) return b; }
      return -1;
    };
    var draw = function (force) {
      var i = nearestLoaded(Math.round(current) % N);
      if (i < 0 || (i === lastDrawn && !force)) return;
      var img = imgs[i], cw = canvas.width, ch = canvas.height, s = Math.min(cw / img.naturalWidth, ch / img.naturalHeight);
      var w = img.naturalWidth * s, h = img.naturalHeight * s;
      ctx.clearRect(0, 0, cw, ch); ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h); lastDrawn = i;
    };
    // Carga: primero cada 8º cuadro (giro "grueso" disponible enseguida), luego el resto.
    var order = [];
    for (var k = 0; k < N; k += 8) order.push(k);
    for (k = 0; k < N; k++) if (k % 8) order.push(k);
    order.forEach(function (i) {
      var im = new Image(); im.decoding = 'async';
      im.onload = function () { im.ok = true; loaded++; if (loader) { loader.textContent = 'Cargando ' + Math.round(loaded / N * 100) + '%'; if (loaded === N) loader.style.opacity = 0; } if (i === 0 || lastDrawn < 0) draw(true); };
      im.onerror = function () { loaded++; };
      im.src = src(i); imgs[i] = im;
    });

    var progress = function () {
      var r = section.getBoundingClientRect(), total = section.offsetHeight - window.innerHeight;
      return clamp(-r.top / total, 0, 1);
    };
    var update = function () {
      var p = progress();
      target = p * (N - 1);
      if (bar) bar.style.height = (p * 100) + '%';
      if (deg) deg.textContent = Math.round(p * 360) + '°';
      if (big) big.style.transform = 'translateX(' + ((0.5 - p) * 30) + 'vw)';
      cards.forEach(function (c) { var on = p >= +c.dataset.from && p < +c.dataset.to; c.classList.toggle('on', on); });
    };
    var loop = function () {
      current += (target - current) * (reduce ? 1 : 0.18);
      if (Math.abs(target - current) < 0.01) current = target;
      draw(false);
      requestAnimationFrame(loop);
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', function () { sizeCanvas(); update(); });
    sizeCanvas(); update(); loop();
  });

  /* ---------- Aparición al hacer scroll + contadores ---------- */
  safe('reveal', function () {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('in'); io.unobserve(en.target);
        $$('[data-count]', en.target).forEach(function (el) {
          var to = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), suf = el.dataset.suffix || '', t0 = performance.now(), dur = reduce ? 1 : 1600;
          (function step(t) {
            var k = clamp((t - t0) / dur, 0, 1), e = 1 - Math.pow(1 - k, 3);
            el.textContent = (to * e).toFixed(dec) + suf;
            if (k < 1) requestAnimationFrame(step);
          })(t0);
        });
      });
    }, { threshold: 0.18 });
    $$('.reveal').forEach(function (el) { io.observe(el); });
  });

  /* ---------- Recomendador de plan ---------- */
  safe('recommender', function () {
    var people = $('#people'), devices = $('#devices'), uses = $$('.use[data-use]'), senior = $('#senior');
    var PLANS = {
      personalizado: { name: 'Plan Personalizado', price: 10, why: 'Para uso ligero: mensajes, redes y navegación de una o dos personas.' },
      basico: { name: 'Plan Básico', price: 15, why: 'Ideal para navegar, redes sociales, clases y tareas sin interrupciones.' },
      tercera: { name: 'Plan Tercera Edad', price: 18, why: 'Conexión garantizada y soporte paciente para que tus mayores estén siempre en contacto.' },
      familiar: { name: 'Plan Familiar', price: 20, why: 'Varias personas en streaming, juegos y videollamadas al mismo tiempo, sin que se ponga lento.' }
    };
    var fill = function (r) { r.style.setProperty('--fill', ((r.value - r.min) / (r.max - r.min) * 100) + '%'); };
    var calc = function () {
      fill(people); fill(devices);
      $('#peopleOut').textContent = people.value; $('#devicesOut').textContent = devices.value;
      var chosen = uses.filter(function (u) { return u.getAttribute('aria-pressed') === 'true'; });
      var w = chosen.reduce(function (s, u) { return s + (+u.dataset.w); }, 0);
      var score = (+people.value) * 1.4 + (+devices.value) * 0.6 + w * 1.5;
      var key = score < 7 ? 'personalizado' : score < 14 ? 'basico' : 'familiar';
      if (senior.getAttribute('aria-pressed') === 'true' && key !== 'familiar') key = 'tercera';
      var p = PLANS[key];
      $('#recoName').textContent = p.name; $('#recoPrice').textContent = '$' + p.price; $('#recoWhy').textContent = p.why;
      $('#recoMeter').style.width = clamp(score / 26 * 100, 12, 100) + '%';
      var resumen = 'Hola TelTec Net, me interesa el ' + p.name + ' ($' + p.price + '/mes). Somos ' + people.value + ' personas con ' + devices.value + ' dispositivos' + (chosen.length ? ' y lo usamos para: ' + chosen.map(function (u) { return u.textContent.toLowerCase(); }).join(', ') : '') + '.';
      $('#recoCta').href = waLink(resumen);
      $$('.plan').forEach(function (c) { c.classList.toggle('best', c.dataset.plan === key); });
    };
    [people, devices].forEach(function (r) { r.addEventListener('input', calc); });
    uses.concat([senior]).forEach(function (b) { b.addEventListener('click', function () { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); calc(); }); });
    calc();
  });

  /* ---------- Tarjetas de planes: inclinación 3D + foco de luz ---------- */
  safe('tilt', function () {
    if (!finePointer || reduce) return;
    $$('.plan').forEach(function (c) {
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.setProperty('--ry', ((x - .5) * 10) + 'deg'); c.style.setProperty('--rx', (-(y - .5) * 10) + 'deg');
        c.style.setProperty('--px', (x * 100) + '%'); c.style.setProperty('--py', (y * 100) + '%');
      });
      c.addEventListener('pointerleave', function () { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
    });
  });

  /* ---------- Verificador de cobertura + radar ---------- */
  var ZONES = [
    ['Ana María', 'Comunidad rural', .18, .22], ['Caguanapamba Centro', 'Centro poblado', .34, .70], ['Cajón Tambo', 'Comunidad rural', .62, .30],
    ['Cashaloma', 'Comunidad rural', .12, .56], ['Centro de acopio Sisid', 'Negocios y locales', .80, .24], ['Centro de acopio Vende Leche', 'Negocios y locales', .70, .80],
    ['Churuguayco', 'Comunidad rural', .28, .40], ['Cullcaloma', 'Comunidad rural', .44, .86], ['Galuay', 'Comunidad rural', .58, .66], ['Ingapirca', 'Centro poblado', .36, .18],
    ['Lirio Loma', 'Comunidad rural', .88, .46], ['Marco Pamba', 'Comunidad rural', .20, .84], ['Naug Nag', 'Comunidad rural', .86, .70], ['Rumiloma', 'Comunidad rural', .50, .10],
    ['Sisid Anejo', 'Comunidad rural', .74, .12], ['Sisid Centro', 'Comunidad rural', .68, .42], ['Tambo', 'Centro poblado', .52, .50], ['Tambo Reservorio', 'Centro poblado', .42, .58],
    ['Zarapamba', 'Comunidad rural', .92, .88], ['Zharo', 'Comunidad rural', .08, .36]
  ];
  var radarFocus = 16;
  safe('coverage', function () {
    var input = $('#zoneInput'), list = $('#suggest'), box = $('#searchBox'), out = $('#covResult'), active = -1, matches = [];
    var norm = function (s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
    var close = function () { list.hidden = true; box.setAttribute('aria-expanded', 'false'); active = -1; };
    var choose = function (z) {
      input.value = z[0]; close();
      radarFocus = ZONES.indexOf(z); $('#radarZone').textContent = z[0];
      out.className = 'cov-result ok';
      out.innerHTML = '<h3>¡Sí llegamos a ' + z[0] + '!</h3><p>' + z[1] + ' · fibra óptica disponible · instalación en 24–48 h.</p>';
      var a = document.createElement('a'); a.className = 'btn btn-lime'; a.target = '_blank'; a.rel = 'noopener';
      a.href = waLink('Hola TelTec Net, quiero contratar internet en ' + z[0] + '.'); a.textContent = 'Quiero instalarlo';
      out.appendChild(a);
    };
    var notFound = function (text) {
      out.className = 'cov-result maybe';
      out.innerHTML = '<h3>Aún no está en nuestra lista</h3><p>Podemos hacer una inspección técnica en tu punto exacto. Escríbenos y lo revisamos.</p>';
      var a = document.createElement('a'); a.className = 'btn btn-ghost'; a.target = '_blank'; a.rel = 'noopener';
      a.href = waLink('Hola TelTec Net, ¿tienen cobertura en ' + text + '?'); a.textContent = 'Consultar mi sector';
      out.appendChild(a);
    };
    var render = function () {
      var q = norm(input.value.trim());
      if (!q) { close(); return; }
      matches = ZONES.filter(function (z) { return norm(z[0]).indexOf(q) > -1; });
      list.innerHTML = '';
      matches.forEach(function (z, i) {
        var li = document.createElement('li'); li.setAttribute('role', 'option'); li.id = 'opt' + i;
        li.innerHTML = '<span></span><small></small>'; li.firstChild.textContent = z[0]; li.lastChild.textContent = z[1];
        li.addEventListener('mousedown', function (e) { e.preventDefault(); choose(z); });
        list.appendChild(li);
      });
      list.hidden = !matches.length; box.setAttribute('aria-expanded', matches.length ? 'true' : 'false'); active = -1;
    };
    input.addEventListener('input', render);
    input.addEventListener('keydown', function (e) {
      var items = $$('li', list);
      if (e.key === 'ArrowDown' && items.length) { e.preventDefault(); active = (active + 1) % items.length; }
      else if (e.key === 'ArrowUp' && items.length) { e.preventDefault(); active = (active - 1 + items.length) % items.length; }
      else if (e.key === 'Enter') { e.preventDefault(); if (matches.length) choose(matches[Math.max(active, 0)]); else if (input.value.trim()) notFound(input.value.trim()); return; }
      else if (e.key === 'Escape') { close(); return; }
      else return;
      items.forEach(function (li, i) { li.setAttribute('aria-selected', i === active ? 'true' : 'false'); });
      input.setAttribute('aria-activedescendant', active >= 0 ? 'opt' + active : '');
    });
    input.addEventListener('blur', function () { setTimeout(close, 120); });
  });

  safe('radar', function () {
    var cv = $('#radar'); if (!cv) return;
    var ctx = cv.getContext('2d'), dpr = Math.min(window.devicePixelRatio || 1, 2), W, H, visible = false, t0 = performance.now();
    var resize = function () { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    resize(); window.addEventListener('resize', resize);
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(cv);
    (function frame(t) {
      if (visible) {
        var pad = 40, sx = function (x) { return pad + x * (W - pad * 2); }, sy = function (y) { return pad + 20 + y * (H - pad * 2 - 20); };
        var hub = ZONES[16], hx = sx(hub[2]), hy = sy(hub[3]), time = (t - t0) / 1000;
        ctx.clearRect(0, 0, W, H);
        // anillos del radar
        ctx.strokeStyle = 'rgba(43,168,240,.12)'; ctx.lineWidth = 1;
        for (var r = 60; r < Math.max(W, H); r += 60) { ctx.beginPath(); ctx.arc(hx, hy, r, 0, 6.283); ctx.stroke(); }
        // barrido
        if (!reduce) {
          var ang = time * 1.2;
          var g = ctx.createConicGradient ? ctx.createConicGradient(ang, hx, hy) : null;
          if (g) { g.addColorStop(0, 'rgba(155,226,74,.18)'); g.addColorStop(.08, 'rgba(155,226,74,0)'); g.addColorStop(1, 'rgba(155,226,74,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
        }
        ZONES.forEach(function (z, i) {
          var x = sx(z[2]), y = sy(z[3]), on = i === radarFocus;
          ctx.strokeStyle = on ? 'rgba(155,226,74,.9)' : 'rgba(43,168,240,.28)'; ctx.lineWidth = on ? 2 : 1;
          ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(x, y); ctx.stroke();
          // paquete de datos viajando por la fibra
          if (!reduce) { var k = (time * 0.5 + i * 0.13) % 1; ctx.fillStyle = on ? '#9BE24A' : 'rgba(150,210,255,.8)'; ctx.beginPath(); ctx.arc(hx + (x - hx) * k, hy + (y - hy) * k, on ? 3 : 1.8, 0, 6.283); ctx.fill(); }
        });
        ZONES.forEach(function (z, i) {
          var x = sx(z[2]), y = sy(z[3]), on = i === radarFocus;
          if (on && !reduce) { var pr = 8 + ((time * 20) % 22); ctx.strokeStyle = 'rgba(155,226,74,' + (1 - (pr - 8) / 22) + ')'; ctx.beginPath(); ctx.arc(x, y, pr, 0, 6.283); ctx.stroke(); }
          ctx.fillStyle = on ? '#9BE24A' : (i === 16 ? '#fff' : '#2BA8F0');
          ctx.beginPath(); ctx.arc(x, y, on ? 7 : (i === 16 ? 6 : 4), 0, 6.283); ctx.fill();
          if (on || i === 16) { ctx.font = '600 13px Inter, sans-serif'; ctx.fillStyle = '#fff'; ctx.fillText(z[0], x + 12, y + 4); }
        });
      }
      requestAnimationFrame(frame);
    })(t0);
  });

  /* ---------- Testimonios infinitos (duplica la pista) ---------- */
  safe('marquee', function () {
    var track = $('#track'); if (!track) return;
    $$('.quote', track).forEach(function (q) { var c = q.cloneNode(true); c.setAttribute('aria-hidden', 'true'); track.appendChild(c); });
  });

  /* ---------- Asistente T&T (respuestas guiadas → WhatsApp) ---------- */
  safe('assistant', function () {
    var fab = $('#botFab'), chat = $('#chat'), log = $('#chatLog'), quick = $('#quick'), form = $('#chatForm'), input = $('#chatInput'), hello = $('#botHello'), started = false;
    var KB = [
      { k: ['plan', 'precio', 'cuesta', 'costo', 'valor', 'tarifa'], a: 'Tenemos 4 planes con instalación incluida:\n• Personalizado — $10\n• Básico — $15\n• Tercera Edad — $18\n• Familiar — $20 (el más popular)\n¿Quieres que te recomiende uno? Usa el recomendador de la página o cuéntame cuántos son en casa.', q: ['Recomiéndame un plan', 'Cobertura', 'Hablar con un asesor'] },
      { k: ['recomien', 'cual', 'cuál', 'personas', 'somos'], a: 'Te llevo al recomendador: mueve los controles y en 10 segundos ves tu plan ideal.', go: '#recomendador', q: ['Ver planes', 'Cobertura'] },
      { k: ['cobertura', 'llega', 'sector', 'zona', 'comunidad', 'tambo', 'ingapirca', 'sisid'], a: 'Llegamos a 20 sectores del Cañar: Tambo, Ingapirca, Sisid, Zharo, Galuay, Cashaloma y más. Escribe tu sector en el buscador de cobertura y te digo al instante.', go: '#cobertura', q: ['Instalación', 'Ver planes'] },
      { k: ['instal', 'cuando', 'cuándo', 'tiempo', 'demora'], a: 'Instalamos en 24 a 48 horas hábiles una vez confirmada la cobertura en tu sector. ¡La instalación está incluida!', q: ['Contratar ahora', 'Cobertura'] },
      { k: ['soporte', 'falla', 'problema', 'lento', 'no tengo', 'cayó', 'caido', 'caído'], a: 'Nuestro soporte técnico local atiende 24/7. Escríbenos por WhatsApp con tu nombre y sector y lo resolvemos.', wa: 'Hola TelTec Net, necesito soporte técnico.', q: ['Hablar con un asesor'] },
      { k: ['camara', 'cámara', 'alarma', 'seguridad', 'cierre', 'porton', 'portón', 'domot', 'software'], a: 'También instalamos cámaras HD y 2K+, alarmas con monitoreo, cierres eléctricos, domótica y desarrollamos software a medida. ¿Te preparo una cotización?', wa: 'Hola TelTec Net, quiero cotizar un servicio de seguridad/tecnología.', q: ['Hablar con un asesor', 'Ver planes'] },
      { k: ['pago', 'pagar', 'transferencia', 'deposito', 'depósito'], a: 'Para métodos de pago escríbenos por WhatsApp y te indicamos las opciones disponibles.', wa: 'Hola TelTec Net, ¿cuáles son los métodos de pago?', q: ['Hablar con un asesor'] },
      { k: ['contrat', 'quiero', 'asesor', 'whatsapp', 'humano', 'llamar'], a: '¡Genial! Te paso con un asesor por WhatsApp. También puedes llamar al 098 451 7703.', wa: 'Hola TelTec Net, quiero contratar el servicio.', q: ['Ver planes'] },
      { k: ['hola', 'buenas', 'buenos'], a: '¡Hola! Soy el asistente de TelTec Net. Puedo ayudarte con planes, cobertura, instalación, soporte o seguridad.', q: ['Ver planes', 'Cobertura', 'Instalación'] }
    ];
    var map = { 'Ver planes': 'planes', 'Recomiéndame un plan': 'recomienda', 'Cobertura': 'cobertura', 'Instalación': 'instalación', 'Hablar con un asesor': 'asesor', 'Contratar ahora': 'contratar', 'Soporte': 'soporte', 'Cámaras y seguridad': 'cámaras' };
    var add = function (who, text, link) {
      var m = document.createElement('div'); m.className = 'msg ' + who; m.textContent = text;
      if (link) { m.appendChild(document.createElement('br')); var a = document.createElement('a'); a.href = link.href; a.textContent = link.text; if (link.href.indexOf('http') === 0) { a.target = '_blank'; a.rel = 'noopener'; } m.appendChild(a); }
      log.appendChild(m); log.scrollTop = log.scrollHeight;
    };
    var setQuick = function (arr) {
      quick.innerHTML = '';
      arr.forEach(function (t) { var b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.addEventListener('click', function () { ask(t); }); quick.appendChild(b); });
    };
    var reply = function (text) {
      var t = text.toLowerCase(), hit = null;
      for (var i = 0; i < KB.length && !hit; i++) if (KB[i].k.some(function (w) { return t.indexOf(w) > -1; })) hit = KB[i];
      var typing = document.createElement('div'); typing.className = 'msg bot'; typing.innerHTML = '<span class="typing"><i></i><i></i><i></i></span>'; log.appendChild(typing); log.scrollTop = log.scrollHeight;
      setTimeout(function () {
        typing.remove();
        if (!hit) { add('bot', 'No estoy seguro de eso, pero un asesor te responde enseguida.', { href: waLink('Hola TelTec Net, tengo una consulta: ' + text), text: 'Preguntar por WhatsApp →' }); setQuick(['Ver planes', 'Cobertura', 'Soporte']); return; }
        add('bot', hit.a, hit.wa ? { href: waLink(hit.wa), text: 'Abrir WhatsApp →' } : (hit.go ? { href: hit.go, text: 'Ir ahí →' } : null));
        if (hit.go) setTimeout(function () { var el = $(hit.go); if (el) el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }, 600);
        setQuick(hit.q || []);
      }, reduce ? 0 : 650);
    };
    var ask = function (text) { add('me', text); reply(map[text] || text); };
    var open = function (o) {
      chat.hidden = !o; fab.setAttribute('aria-expanded', o ? 'true' : 'false'); hello.classList.remove('show');
      if (o && !started) { started = true; add('bot', '¡Hola! Soy el asistente de TelTec Net. ¿En qué te ayudo?'); setQuick(['Ver planes', 'Cobertura', 'Instalación', 'Cámaras y seguridad', 'Hablar con un asesor']); }
      if (o) setTimeout(function () { input.focus(); }, 200);
    };
    fab.addEventListener('click', function () { open(chat.hidden); });
    $('#chatClose').addEventListener('click', function () { open(false); fab.focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !chat.hidden) { open(false); fab.focus(); } });
    form.addEventListener('submit', function (e) { e.preventDefault(); var v = input.value.trim(); if (!v) return; input.value = ''; ask(v); });
    setTimeout(function () { if (chat.hidden && !started) { hello.classList.add('show'); setTimeout(function () { hello.classList.remove('show'); }, 6000); } }, 9000);
  });
})();
