@echo off
chcp 65001 >nul
title Leghzala Bijoux
cd /d "%~dp0"
where node >nul 2>nul || (echo Installez Node.js depuis https://nodejs.org puis relancez. & pause & exit /b)
if not exist node_modules (echo Installation... & call npm install --omit=dev)
echo.
echo Laissez cette fenetre ouverte tant que l'equipe travaille.
node server.js
pause
