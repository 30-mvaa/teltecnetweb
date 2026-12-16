#!/bin/sh
# Arma la carpeta public/ que publica Cloudflare.
# Copia lo que exista, así un archivo o carpeta que se borre no rompe el deploy.
set -e
rm -rf public && mkdir -p public
for f in index.html 3d.html robots.txt sitemap.xml css js img; do
  [ -e "$f" ] && cp -r "$f" public/
done
echo "public/ listo:" && ls public
