@echo off
setlocal
cd /d "%~dp0"
if not exist "node_modules\.bin\vite.cmd" (
  call "%~dp0install.bat" --no-pause
  if errorlevel 1 goto :failed
)
call npm run build
if errorlevel 1 goto :failed
echo Build complete: index.html and dist\index.html
pause
exit /b 0
:failed
echo Build failed. Check the error above.
pause
exit /b 1
