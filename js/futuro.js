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
    var real = function (u) { return u && u !== '#'; };
    // Redes y "Ingresar": si no hay enlace todavía, no se muestran (nada de botones que no llevan a ningún lado)
    $$('[data-social]').forEach(function (a) {
      var url = cfg.social && cfg.social[a.dataset.social];
      if (real(url)) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; } else a.remove();
    });
    $$('[data-login]').forEach(function (a) { if (real(cfg.loginUrl)) a.href = cfg.loginUrl; else a.remove(); });
    // Métodos de pago
    if (cfg.pagos && $('#faqPagos')) $('#faqPagos').textContent = cfg.pagos;
  });

  /* ---------- Franja de promoción (se cierra y no vuelve a salir en esta visita) ---------- */
  safe('promo', function () {
    var bar = $('#promo'), p = cfg.promo || {};
    if (!bar || !p.text) return;
    try { if (sessionStorage.getItem('promoClosed') === p.text) return; } catch (e) {}
    var t = $('#promoText'); t.textContent = p.text; t.href = p.link || '#planes';
    bar.hidden = false; document.body.classList.add('has-promo');
    $('#promoClose').addEventListener('click', function () {
      bar.hidden = true; document.body.classList.remove('has-promo');
      try { sessionStorage.setItem('promoClosed', p.text); } catch (e) {}
    });
  });

  /* ---------- Fotos reales y testimonios (desde config.js) ---------- */
  safe('content', function () {
    var fotos = (cfg.fotos || []).filter(function (f) { return f && f.src; });
    if (fotos.length && $('#gallery')) {
      fotos.forEach(function (f) {
        var fig = document.createElement('figure'), img = document.createElement('img');
        img.src = f.src; img.alt = f.texto || 'Instalación de TelTec Net'; img.loading = 'lazy';
        fig.appendChild(img);
        if (f.texto) { var c = document.createElement('figcaption'); c.textContent = f.texto; fig.appendChild(c); }
        $('#gallery').appendChild(fig);
      });
      $('#trabajo').hidden = false;
    }
    var tes = (cfg.testimonios || []).filter(function (t) { return t && t.nombre && t.texto; });
    if (tes.length && $('#track')) {
      tes.forEach(function (t) {
        var ini = t.nombre.split(/\s+/).map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase();
        var fig = document.createElement('figure'); fig.className = 'quote';
        fig.innerHTML = '<blockquote></blockquote><figcaption><span class="av"></span><span><strong></strong><span class="where"></span></span></figcaption>';
        $('blockquote', fig).textContent = '“' + t.texto + '”';
        $('.av', fig).textContent = ini; $('strong', fig).textContent = t.nombre; $('.where', fig).textContent = t.lugar || '';
        $('#track').appendChild(fig);
      });
      $('#testimonios').hidden = false;
    }
  });

  /* ---------- Menú y cabecera ---------- */
  safe('nav', function () {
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

  /* ---------- Red de antenas animada en el hero (canvas) ---------- */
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
    var people = $('#people'), devices = $('#devices'), uses = $$('.use[data-use]'), senior = $('#senior'), disab = $('#disability');
    var PLANS = {
      personalizado: { name: 'Plan Personalizado', price: 10, why: 'Nuestro plan de inclusión, exclusivo para personas con discapacidad. Un asesor te indica los requisitos.' },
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
      // El plan de $10 es solo para personas con discapacidad: nunca se recomienda por "uso ligero".
      var key = score < 14 ? 'basico' : 'familiar';
      var isOn = function (b) { return b && b.getAttribute('aria-pressed') === 'true'; };
      if (isOn(senior) && key !== 'familiar') key = 'tercera';
      if (isOn(disab) && key !== 'familiar') key = 'personalizado';
      var p = PLANS[key];
      $('#recoName').textContent = p.name; $('#recoPrice').textContent = '$' + p.price;
      $('#recoWhy').textContent = (key === 'familiar' && isOn(disab)) ? p.why + ' Si solo necesitan lo básico, pregunta por nuestro plan de $10 para personas con discapacidad.' : p.why;
      $('#recoMeter').style.width = clamp(score / 26 * 100, 12, 100) + '%';
      var resumen = 'Hola TelTec Net, me interesa el ' + p.name + ' ($' + p.price + '/mes)' + (key === 'personalizado' ? ' para una persona con discapacidad' : '') + '. Somos ' + people.value + ' personas con ' + devices.value + ' dispositivos' + (chosen.length ? ' y lo usamos para: ' + chosen.map(function (u) { return u.textContent.toLowerCase(); }).join(', ') : '') + '.';
      $('#recoCta').href = waLink(resumen);
      $$('.plan').forEach(function (c) { c.classList.toggle('best', c.dataset.plan === key); });
    };
    [people, devices].forEach(function (r) { r.addEventListener('input', calc); });
    uses.concat([senior, disab].filter(Boolean)).forEach(function (b) { b.addEventListener('click', function () { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); calc(); }); });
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
      out.innerHTML = '<h3>¡Sí llegamos a ' + z[0] + '!</h3><p>' + z[1] + ' · señal disponible · instalación en 24–48 h.</p>';
      var a = document.createElement('a'); a.className = 'btn btn-lime'; a.target = '_blank'; a.rel = 'noopener';
      a.href = waLink('Hola TelTec Net, quiero contratar internet en ' + z[0] + '.'); a.textContent = 'Quiero instalarlo';
      out.appendChild(a);
      var mo = $('#mapOpen'); if (mo) { mo.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(z[0] + ', Cañar, Ecuador'); mo.textContent = 'Ver ' + z[0] + ' en Google Maps ↗'; }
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

  /* ---------- Pestañas: esquema de la red / mapa real (el mapa se carga solo al abrirlo) ---------- */
  safe('mapTabs', function () {
    var tabs = [$('#tabRed'), $('#tabMapa')], panes = [$('#radarPane'), $('#mapPane')], frame = $('#mapFrame');
    if (!tabs[0] || !tabs[1]) return;
    var show = function (i) {
      tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === i ? 'true' : 'false'); t.tabIndex = k === i ? 0 : -1; panes[k].hidden = k !== i; });
      if (i === 1 && frame && !frame.src) frame.src = frame.dataset.src;
      window.dispatchEvent(new Event('resize'));
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { show(i); });
      t.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); var j = 1 - i; show(j); tabs[j].focus(); } });
    });
    show(0);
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
          // paquete de datos viajando por la red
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

  /* ---------- Asistente T&T ----------
     1. Con el sitio publicado, conversa con IA real (POST /api/chat → Workers AI), con memoria
        de la conversación e información oficial de TelTec.
     2. Si la IA no responde (sin internet, archivo abierto en local), contesta un asistente local
        que entiende sectores, número de personas, usos y problemas comunes. */
  safe('assistant', function () {
    var fab = $('#botFab'), chat = $('#chat'), log = $('#chatLog'), quick = $('#quick'), form = $('#chatForm'), input = $('#chatInput'), hello = $('#botHello');
    var started = false, busy = false, history = [], mem = { zone: null, people: null, plan: null };
    var API = '/api/chat', useAI = /^https?:$/.test(location.protocol);

    var strip = function (s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
    var has = function (t, words) { return words.some(function (w) { return t.indexOf(w) > -1; }); };
    var saludo = function () { var h = new Date().getHours(); return h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches'; };

    /* ---- Mensajes en pantalla (texto seguro + enlaces a WhatsApp/teléfono/web) ---- */
    var appendRich = function (el, text) {
      var re = /(https?:\/\/[^\s)]+|098\s?451\s?7703|teltecnet@outlook\.com)/g, last = 0, m;
      while ((m = re.exec(text))) {
        if (m.index > last) el.appendChild(document.createTextNode(text.slice(last, m.index)));
        var a = document.createElement('a'), v = m[0].replace(/[.,;:]+$/, '');
        a.textContent = v;
        a.href = /^http/.test(v) ? v : (v.indexOf('@') > -1 ? 'mailto:' + v : WA);
        if (/^http/.test(a.href) && a.href.indexOf(location.origin) !== 0) { a.target = '_blank'; a.rel = 'noopener'; }
        el.appendChild(a); last = m.index + v.length; re.lastIndex = last;
      }
      if (last < text.length) el.appendChild(document.createTextNode(text.slice(last)));
    };
    var add = function (who, text, link) {
      var m = document.createElement('div'); m.className = 'msg ' + who;
      text = text.replace(/\*\*(.+?)\*\*/g, '$1').replace(/^#+\s*/gm, '');
      if (who === 'bot') appendRich(m, text); else m.textContent = text;
      if (link) { m.appendChild(document.createElement('br')); var a = document.createElement('a'); a.href = link.href; a.textContent = link.text; if (/^http/.test(link.href)) { a.target = '_blank'; a.rel = 'noopener'; } m.appendChild(a); }
      log.appendChild(m); log.scrollTop = log.scrollHeight;
    };
    var typing = function () {
      var t = document.createElement('div'); t.className = 'msg bot'; t.setAttribute('aria-label', 'Escribiendo');
      t.innerHTML = '<span class="typing"><i></i><i></i><i></i></span>'; log.appendChild(t); log.scrollTop = log.scrollHeight; return t;
    };
    var setQuick = function (arr) {
      quick.innerHTML = '';
      arr.forEach(function (t) { var b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.addEventListener('click', function () { send(t); }); quick.appendChild(b); });
    };

    /* ---- Asistente local (respaldo sin IA) ---- */
    var findZone = function (t) {
      var best = null;
      ZONES.forEach(function (z) { var n = strip(z[0]); if (t.indexOf(n) > -1 && (!best || n.length > strip(best[0]).length)) best = z; });
      return best;
    };
    var recommend = function (n, t) {
      if (has(t, ['discapacidad', 'discapacitad', 'conadis', 'silla de ruedas', 'sordo', 'ciego', 'no vidente', 'autismo', 'sindrome de down'])) return 'Personalizado';
      if (has(t, ['abuel', 'adulto mayor', 'tercera edad', 'mis padres', 'mi papa', 'mi mama'])) return 'Tercera Edad';
      if (has(t, ['juega', 'gamer', 'gaming', 'free fire', 'fortnite', 'netflix', 'stream', 'teletrabajo', 'trabajo desde casa', 'zoom'])) return n && n <= 2 ? 'Básico' : 'Familiar';
      if (n >= 4) return 'Familiar';
      if (n && n <= 3) return 'Básico';
      return null;
    };
    var PRICE = { 'Personalizado': 10, 'Básico': 15, 'Tercera Edad': 18, 'Familiar': 20 };
    var WHY = {
      'Personalizado': 'es nuestro plan de inclusión, exclusivo para personas con discapacidad; un asesor te indica los requisitos.',
      'Básico': 'cubre bien clases, tareas, redes y videos sin interrupciones.',
      'Tercera Edad': 'tiene conexión garantizada y un soporte paciente y directo.',
      'Familiar': 'aguanta streaming, juegos y videollamadas al mismo tiempo en varios dispositivos.'
    };
    var localReply = function (raw) {
      var t = strip(raw), n = null, mm = t.match(/(\d+)\s*(personas|en casa|de familia|integrantes|miembros)|somos\s*(\d+)|vivimos\s*(\d+)/);
      if (mm) n = +(mm[1] || mm[3] || mm[4]);
      if (n) mem.people = n;
      var z = findZone(t); if (z) mem.zone = z[0];

      if (has(t, ['no tengo internet', 'sin internet', 'no funciona', 'no hay internet', 'lento', 'se cae', 'se va el internet', 'falla', 'no carga', 'no conecta']))
        return { text: 'Lamento mucho el inconveniente. Prueba desconectar el router unos 30 segundos y vuelve a conectarlo; revisa también que sus luces estén encendidas. Si sigue igual, escribe a soporte con tu nombre y sector y te ayudamos enseguida.', link: { href: waLink('Hola TelTec Net, necesito soporte: me quedé sin internet. Mi nombre es ... y mi sector es ' + (mem.zone || '...') + '.'), text: 'Escribir a soporte →' }, q: ['Hablar con un asesor'] };
      if (z && has(t, ['llega', 'cobertura', 'hay internet', 'tienen', 'vivo', 'sector', 'estoy en', 'soy de']) || (z && t.split(' ').length <= 4))
        {
          var known = mem.plan || recommend(mem.people, t);
          if (known) { mem.plan = known; return { text: '¡Sí! Tenemos cobertura de internet inalámbrico en ' + z[0] + '. Con el Plan ' + known + ' ($' + PRICE[known] + '/mes) te instalamos en 24 a 48 horas hábiles. ¿Te paso con un asesor para coordinarlo?', link: { href: waLink('Hola TelTec Net, quiero el Plan ' + known + ' ($' + PRICE[known] + '/mes) en ' + z[0] + '.'), text: 'Contratar por WhatsApp →' }, q: ['Instalación', 'Ver planes'] }; }
          return { text: '¡Sí! Tenemos cobertura de internet inalámbrico en ' + z[0] + ' (' + z[1].toLowerCase() + '). Instalamos en 24 a 48 horas hábiles. ¿Cuántas personas son en casa? Así te recomiendo el plan ideal.', q: ['Somos 2', 'Somos 4', 'Ver planes'] };
        }
      var rec = recommend(n || mem.people, t);
      if (rec && (n || rec === 'Personalizado' || has(t, ['recomien', 'cual me conviene', 'que plan', 'cual plan', 'necesito']))) {
        mem.plan = rec;
        return { text: 'Te recomiendo el Plan ' + rec + ' ($' + PRICE[rec] + '/mes): ' + WHY[rec] + (mem.zone ? ' Y en ' + mem.zone + ' sí tenemos cobertura.' : ' ¿En qué sector vives?'), link: mem.zone ? { href: waLink('Hola TelTec Net, quiero el Plan ' + rec + ' ($' + PRICE[rec] + '/mes) en ' + mem.zone + '.'), text: 'Contratar por WhatsApp →' } : null, q: mem.zone ? ['Instalación', 'Hablar con un asesor'] : ['Cobertura', 'Hablar con un asesor'] };
      }
      if (has(t, ['mega', 'velocidad', 'mbps', 'cuanto baja', 'cuanto sube']))
        return { text: 'La velocidad exacta depende de tu sector; un asesor te la confirma al momento por WhatsApp. Si me dices cuántos son en casa y para qué lo usan, te digo qué plan te conviene.', q: ['Somos 2', 'Somos 4', 'Hablar con un asesor'] };
      if (has(t, ['precio', 'cuesta', 'costo', 'valor', 'tarifa', 'plan', 'cuanto es', 'cuanto vale', 'mensual']))
        return { text: 'Estos son nuestros planes, todos con instalación incluida y sin contratos forzosos:\n• Básico — $15/mes\n• Personalizado — $10/mes (exclusivo para personas con discapacidad)\n• Tercera Edad — $18/mes\n• Familiar — $20/mes (el más popular)\n¿Cuántas personas son en casa?', q: ['Somos 2', 'Somos 4', 'Es para mis abuelos'] };
      if (has(t, ['fibra', 'cable', 'como funciona', 'como llega', 'antena', 'inalambric']))
        return { text: 'Nuestro servicio es internet inalámbrico por antenas, no fibra óptica: la señal llega por el aire desde nuestras torres hasta una antena que instalamos en tu techo, y un router la reparte por WiFi en tu casa. Así llegamos a comunidades donde el cable no llega. ¿En qué sector vives?', q: ['Tambo', 'Ingapirca', 'Otro sector'] };
      if (z || has(t, ['cobertura', 'llega', 'llegan', 'sector', 'zona', 'comunidad', 'donde estan']))
        return { text: 'Llegamos a 20 sectores del Cañar, entre ellos Tambo, Ingapirca, Sisid, Zharo, Galuay y Cashaloma. ¿En qué sector vives? Si no está en la lista, hacemos una inspección técnica de tu punto exacto.', q: ['Tambo', 'Ingapirca', 'Otro sector'] };
      if (has(t, ['otro sector', 'no esta', 'no aparece']))
        return { text: 'Sin problema: escríbenos tu sector o dirección por WhatsApp y coordinamos una inspección técnica para ver si podemos llegar.', link: { href: waLink('Hola TelTec Net, ¿tienen cobertura en mi sector? Estoy en: ...'), text: 'Consultar mi sector →' }, q: ['Ver planes'] };
      if (has(t, ['instal', 'cuando', 'demora', 'cuanto tarda', 'tiempo']))
        return { text: 'Instalamos en 24 a 48 horas hábiles una vez confirmada la cobertura, y la instalación está incluida en todos los planes. ¿En qué sector vives?', q: ['Cobertura', 'Contratar ahora'] };
      if (has(t, ['camara', 'alarma', 'seguridad', 'cierre', 'porton', 'domot', 'inteligente', 'software', 'sistema']))
        return { text: 'Además de internet instalamos cámaras HD y 2K+ que ves desde el celular, alarmas con monitoreo 24/7, cierres eléctricos para portones, domótica y desarrollamos software a medida. ¿Qué te interesa cotizar?', link: { href: waLink('Hola TelTec Net, quiero cotizar: ' + raw), text: 'Cotizar por WhatsApp →' }, q: ['Cámaras', 'Alarmas', 'Hablar con un asesor'] };
      if (has(t, ['pago', 'pagar', 'transferencia', 'deposito', 'factura']))
        return { text: 'Para los métodos de pago y tu factura, un asesor te atiende directo por WhatsApp.', link: { href: waLink('Hola TelTec Net, ¿cuáles son los métodos de pago?'), text: 'Preguntar por WhatsApp →' } };
      if (has(t, ['horario', 'oficina', 'direccion', 'donde quedan', 'ubicacion', 'atienden']))
        return { text: 'Nuestra oficina está en la Av. 24 de Mayo 123, centro de Azogues. Atendemos de lunes a viernes de 8:00 a 18:00 y sábados de 8:00 a 14:00. Soporte técnico por WhatsApp 24/7: 098 451 7703.' };
      if (has(t, ['contrat', 'quiero el', 'lo quiero', 'asesor', 'humano', 'persona', 'llamar', 'whatsapp']))
        return { text: '¡Perfecto! Te paso con un asesor por WhatsApp para coordinar todo. También puedes llamar al 098 451 7703.', link: { href: waLink('Hola TelTec Net, quiero contratar' + (mem.plan ? ' el Plan ' + mem.plan : ' internet') + (mem.zone ? ' en ' + mem.zone : '') + '.'), text: 'Abrir WhatsApp →' } };
      if (has(t, ['gracias', 'genial', 'excelente', 'ok', 'listo', 'perfecto']))
        return { text: '¡Con gusto! Si necesitas algo más, aquí estoy.', q: ['Ver planes', 'Hablar con un asesor'] };
      if (has(t, ['hola', 'buenas', 'buenos', 'saludos', 'que tal']))
        return { text: saludo() + ', soy T&T, el asistente de TelTec Net. Te ayudo con planes, cobertura, instalación, soporte o seguridad. ¿Qué necesitas?', q: ['Ver planes', 'Cobertura', 'Tengo una falla'] };
      return { text: 'No estoy seguro de haberte entendido. Puedo ayudarte con planes, cobertura en tu sector, instalación, soporte o seguridad; o si prefieres, te atiende un asesor.', link: { href: waLink('Hola TelTec Net, tengo una consulta: ' + raw), text: 'Preguntar por WhatsApp →' }, q: ['Ver planes', 'Cobertura', 'Hablar con un asesor'] };
    };

    /* ---- IA real ---- */
    var askAI = function () {
      var ctrl = 'AbortController' in window ? new AbortController() : null;
      var timer = ctrl && setTimeout(function () { ctrl.abort(); }, 20000);
      return fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages: history.slice(-12) }), signal: ctrl && ctrl.signal })
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then(function (d) { if (!d.reply) throw new Error('sin respuesta'); return d.reply; })
        .finally(function () { if (timer) clearTimeout(timer); });
    };
    var followUps = function (reply) {
      var t = strip(reply);
      if (has(t, ['wa.me', '098 451'])) return ['Ver planes', 'Cobertura'];
      if (has(t, ['sector'])) return ['Tambo', 'Ingapirca', 'Otro sector'];
      if (has(t, ['cuantas personas', 'cuantos son'])) return ['Somos 2', 'Somos 4', 'Es para mis abuelos'];
      return ['Hablar con un asesor'];
    };

    var send = function (text) {
      text = (text || '').trim(); if (!text || busy) return;
      busy = true; quick.innerHTML = '';
      add('me', text); history.push({ role: 'user', content: text });
      var t = typing(), t0 = Date.now();
      var finish = function (reply, link, q) {
        var wait = Math.max(0, 450 - (Date.now() - t0));
        setTimeout(function () {
          t.remove(); add('bot', reply, link); history.push({ role: 'assistant', content: reply });
          setQuick(q || []); busy = false; input.focus();
        }, reduce ? 0 : wait);
      };
      var local = function () { var r = localReply(text); finish(r.text, r.link, r.q); };
      if (!useAI) return local();
      askAI().then(function (reply) { finish(reply, null, followUps(reply)); }).catch(function () { useAI = false; local(); });
    };

    var open = function (o) {
      chat.hidden = !o; fab.setAttribute('aria-expanded', o ? 'true' : 'false'); hello.classList.remove('show');
      if (o && !started) {
        started = true;
        var hi = saludo() + ', soy T&T, el asistente de TelTec Net. ¿En qué te puedo ayudar? Puedo recomendarte un plan, revisar si llegamos a tu sector o ayudarte con una falla.';
        add('bot', hi); history.push({ role: 'assistant', content: hi });
        setQuick(['¿Cuánto cuesta?', '¿Llegan a mi sector?', 'Tengo una falla', 'Cámaras de seguridad']);
      }
      if (o) setTimeout(function () { input.focus(); }, 200);
    };
    fab.addEventListener('click', function () { open(chat.hidden); });
    $('#chatClose').addEventListener('click', function () { open(false); fab.focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !chat.hidden) { open(false); fab.focus(); } });
    form.addEventListener('submit', function (e) { e.preventDefault(); var v = input.value; input.value = ''; send(v); });
    setTimeout(function () { if (chat.hidden && !started) { hello.classList.add('show'); setTimeout(function () { hello.classList.remove('show'); }, 6000); } }, 9000);
  });
})();
