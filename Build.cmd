@echo off
cd /d "%~dp0kumo"
powershell.exe -NoProfile -File ".\build.ps1"
if errorlevel 1 (pause & exit /b 1)
start "" "%CD%"
