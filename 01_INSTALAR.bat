@echo off
cd /d "%~dp0"
echo Instalando dependencias generales...
call npm install
if errorlevel 1 goto error

echo Instalando frontend y backend...
call npm run install:all
if errorlevel 1 goto error

echo.
echo Instalacion completada correctamente.
pause
exit /b 0

:error
echo.
echo Ocurrio un error durante la instalacion.
pause
exit /b 1
