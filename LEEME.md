# TelTec Net — Sitio web

Sitio estático (HTML + CSS + JavaScript, sin librerías ni compilación).

## Archivos
- `index.html` — página principal (planes, servicios, cobertura, testimonios, preguntas, contacto)
- `3d.html` — experiencia interactiva 3D (logo con inclinación, carrusel de planes, tarjetas que giran, mapa 3D)
- `css/styles.css` — todos los estilos
- `js/config.js` — **datos que puedes cambiar**: WhatsApp, enlace de "Ingresar" y redes sociales
- `js/main.js` — filtro de zonas y formulario que abre WhatsApp
- `js/3d.js` — interacciones 3D
- `img/` — logo y favicon

## Antes de publicar
1. Abre `js/config.js` y pon el enlace de tu sistema de gestión (`loginUrl`) y tus redes sociales.
2. En `index.html`, busca `[COMPLETAR` y escribe los métodos de pago.
3. Revisa que el correo y la dirección sean los correctos.

## Cómo publicarlo
Sube la carpeta completa (manteniendo la estructura) a tu hosting: cPanel / Hostinger (carpeta `public_html`), Netlify o Vercel (arrastrar la carpeta), o GitHub Pages.
Para verlo en tu computadora, abre `index.html` con doble clic.
