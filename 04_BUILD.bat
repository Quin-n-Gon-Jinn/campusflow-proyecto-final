@echo off
cd /d "%~dp0"
echo Generando build de produccion del frontend...
call npm run build
pause
