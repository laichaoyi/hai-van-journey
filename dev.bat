@echo off
setlocal
cd /d "%~dp0"
if not exist "node_modules\.bin\vite.cmd" (
  call "%~dp0install.bat" --no-pause
  if errorlevel 1 goto :failed
)
echo Starting Hai Van Journey development server...
echo http://127.0.0.1:5173/ - browser opens automatically. Press Ctrl+C to stop.
rem Explicitly open the Windows default browser once the server responds.
where powershell.exe >nul 2>&1
if errorlevel 1 goto :viteOpen
start "Hai Van browser" /min powershell.exe -NoProfile -Command "$u='http://127.0.0.1:5173/'; for($i=0;$i -lt 90;$i++){try{$null=Invoke-WebRequest -UseBasicParsing -Uri $u -TimeoutSec 1 -ErrorAction Stop; Start-Process $u; exit 0}catch{Start-Sleep -Milliseconds 500}}; exit 1"
call npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
goto :afterVite
:viteOpen
call npm run dev -- --host 127.0.0.1 --port 5173 --strictPort --open /
:afterVite
if errorlevel 1 goto :failed
exit /b 0
:failed
echo Could not start the development server. Check the error above.
pause
exit /b 1
