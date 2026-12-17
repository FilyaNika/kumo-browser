@echo off
setlocal
set "ROOT=%LOCALAPPDATA%\Programs\Kumo Flow Chromium"
for /f "tokens=2,*" %%a in ('reg query HKCU\Software\KumoFlowChromium /v InstallDir 2^>nul') do set "ROOT=%%b"
if not exist "%ROOT%\Kumo Browser.exe" (
  echo Install Kumo Browser first. Run Build.cmd to build the installer.
  pause
  exit /b 1
)
start "" "%ROOT%\Kumo Browser.exe"
