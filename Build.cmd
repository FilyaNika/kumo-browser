@echo off
cd /d "%~dp0"
call npm ci
if errorlevel 1 goto failed
call npm run dist
if errorlevel 1 goto failed
start "" "%CD%\dist"
exit /b 0
:failed
pause
exit /b 1
