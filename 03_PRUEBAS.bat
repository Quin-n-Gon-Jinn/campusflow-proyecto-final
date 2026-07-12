@echo off
cd /d "%~dp0"
echo Ejecutando pruebas del backend y frontend...
call npm test
pause
