#!/bin/bash
# Publica o Eco Pontos no Vercel (na primeira vez pede para entrar na conta Vercel no browser)
cd "$(dirname "$0")/frontend" || exit 1
echo "A instalar dependências..."
npm install || { echo "Erro no npm install"; read -p "Enter para fechar"; exit 1; }
echo "A publicar no Vercel..."
npx --yes vercel@latest --prod
echo
echo "Pronto! O link do site aparece acima (Production: https://...vercel.app)"
read -p "Carrega Enter para fechar"
