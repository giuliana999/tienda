@echo off
chcp 65001 >nul
setlocal
title Alto Mueble - Tienda Online

cd /d "%~dp0"

echo ========================================================
echo   Alto Mueble - Inicio del proyecto completo
echo ========================================================
echo.

where node >nul 2>&1
if errorlevel 1 (
    echo [ERROR] No se encontro Node.js instalado en el sistema.
    echo Por favor, instala Node.js v24 o superior desde https://nodejs.org/
    pause
    exit /b 1
)

where npm >nul 2>&1
if errorlevel 1 (
    echo [ERROR] No se encontro npm en el sistema.
    pause
    exit /b 1
)

echo [1/3] Verificando dependencias...

if not exist "node_modules" (
    echo       Instalando dependencias de la raiz...
    call npm install
    if errorlevel 1 (
        echo [ERROR] Fallo la instalacion de dependencias de la raiz.
        pause
        exit /b 1
    )
) else (
    echo       Dependencias de la raiz: OK
)

if not exist "server\node_modules" (
    echo       Instalando dependencias del servidor...
    call npm install --prefix server
    if errorlevel 1 (
        echo [ERROR] Fallo la instalacion de dependencias del servidor.
        pause
        exit /b 1
    )
) else (
    echo       Dependencias del servidor: OK
)

if not exist "client\node_modules" (
    echo       Instalando dependencias del cliente...
    call npm install --prefix client
    if errorlevel 1 (
        echo [ERROR] Fallo la instalacion de dependencias del cliente.
        pause
        exit /b 1
    )
) else (
    echo       Dependencias del cliente: OK
)

echo.
echo [2/3] Verificando datos iniciales en server\tienda.db...
call npm run seed
if errorlevel 1 (
    echo [ERROR] Fallo la carga inicial de la base de datos.
    pause
    exit /b 1
)

echo.
echo [3/3] Iniciando servidor (backend) y cliente (frontend)...
echo       - Tienda (Cliente): http://localhost:5173
echo       - API (Servidor):   http://localhost:3001/api/productos
echo       Presiona Ctrl+C para detener ambos servicios.
echo.

call npm run dev
if errorlevel 1 (
    echo.
    echo [ERROR] El proyecto se detuvo con un error.
    pause
    exit /b 1
)

endlocal
