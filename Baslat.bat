@echo off
setlocal
cd /d "%~dp0"

if not exist "node_modules\vite\bin\vite.js" (
  echo Gerekli paketler kuruluyor...
  call npm install
  if errorlevel 1 goto install_failed
)

call npm run dev -- --host 127.0.0.1 --open
if errorlevel 1 goto start_failed
exit /b 0

:install_failed
echo Paketler kurulamadi. Node.js ve npm kurulumunu kontrol edin.
pause
exit /b 1

:start_failed
echo Uygulama baslatilamadi. Yukaridaki hata mesajini kontrol edin.
pause
exit /b 1
