#!/bin/bash
cd "$(dirname "$0")"
command -v node >/dev/null || { echo "Installez Node.js depuis https://nodejs.org"; read; exit 1; }
[ -d node_modules ] || npm install --omit=dev
echo "Laissez cette fenetre ouverte tant que l'equipe travaille."
node server.js
