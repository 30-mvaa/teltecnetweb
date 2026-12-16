# TelTec Net — Sitio web

- **Ver en tu computadora:** doble clic en `index.html` (página principal) o `3d.html` (experiencia 3D).
- **Publicar:** cada `git push` a `main` publica en Cloudflare automáticamente (GitHub Actions → `.github/workflows/deploy.yml`).
  URL: https://teltecnet.tatstudio.workers.dev

## Estructura
```
index.html, css/futuro.css, js/futuro.js   página principal futurista
js/config.js                               WhatsApp, enlace "Ingresar", redes sociales
frames/mascota/f000…f119.webp              120 cuadros de la mascota T&T girando 360° con el scroll
3d.html, css/styles.css, js/main.js, js/3d.js   experiencia 3D
img/                                       logo, favicon, avatar del asistente
herramientas/mascota-3d/                   código que generó los cuadros (no se publica)
```

## Configuración única del deploy
GitHub → Settings → Secrets and variables → Actions → New repository secret:
- `CLOUDFLARE_API_TOKEN`: Cloudflare → My Profile → API Tokens → plantilla "Edit Cloudflare Workers"
- `CLOUDFLARE_ACCOUNT_ID`: `c93f3c84e4015389cf0a72e54bbcb127`

## Secuencia de imágenes
La sección `#mascota` mide 480vh y su contenido es `position: sticky`. El avance del scroll elige uno de los 120
cuadros y se dibuja en un `<canvas>`. Para usar otro render, reemplaza los archivos de `frames/mascota/`
(mismos nombres) y ajusta `frames.count` en `js/config.js`.

Regenerar los cuadros: `cd herramientas/mascota-3d && gcc -O3 -fopenmp mascot.c -o mascot -lm && mkdir -p raw && ./mascot 720 120 -1 raw && python3 post.py raw ../../frames/mascota 720`
