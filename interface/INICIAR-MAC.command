#!/bin/bash
cd "$(dirname "$0")/frontend" || exit 1
if ! command -v node >/dev/null; then echo "Instale o Node.js em https://nodejs.org"; read -r; exit 1; fi
[ -d node_modules ] || { echo "A instalar dependencias..."; npm install; }
echo "Eco Pontos em http://localhost:5173 (nao feche esta janela)"
npm run dev -- --open
