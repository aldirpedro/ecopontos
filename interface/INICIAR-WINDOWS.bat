@echo off
title Eco Pontos - localhost
cd /d "%~dp0frontend"
where node >nul 2>nul
if errorlevel 1 (
  echo O Node.js nao esta instalado. Instale em https://nodejs.org e reinicie o computador.
  pause
  exit /b
)
if not exist node_modules (
  echo A instalar dependencias pela primeira vez. Aguarde 1-2 minutos...
  call npm install
)
echo.
echo A iniciar o Eco Pontos em http://localhost:5173
echo Nao feche esta janela enquanto estiver a usar o site.
echo.
call npm run dev -- --open
pause
