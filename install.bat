@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 goto :nodeMissing
node -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit(a>22||(a===22&&b>=12)?0:1)"
if errorlevel 1 goto :nodeMissing
where npm >nul 2>&1
if errorlevel 1 goto :nodeMissing
where pnpm >nul 2>&1
if errorlevel 1 (
  echo Installing project dependencies with pnpm 10 via npx...
  call npx --yes pnpm@10 install --frozen-lockfile
) else (
  call pnpm install --frozen-lockfile
)
if errorlevel 1 goto :failed
if not exist "node_modules\.bin\vite.cmd" goto :failed
echo.
echo Installation complete. Run dev.bat to test.
if /i not "%~1"=="--no-pause" pause
exit /b 0
:nodeMissing
echo Node.js 22.12 or newer with npm is required.
echo Install Node.js LTS from https://nodejs.org/ and reopen this window.
if /i not "%~1"=="--no-pause" pause
exit /b 1
:failed
echo Installation failed. Check the npm registry connection and the error above.
if /i not "%~1"=="--no-pause" pause
exit /b 1
