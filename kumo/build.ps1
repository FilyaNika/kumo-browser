$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
function Invoke-Checked([string]$tool,[string[]]$params) {
  & $tool @params
  if ($LASTEXITCODE) {throw "$tool failed"}
}
if (!(Test-Path chrome.7z)) {
  Invoke-Checked curl.exe @('-fsSL','-o','chrome.7z','https://github.com/Hibbiki/chromium-win64/releases/download/v159.0.8154.59-r1739869/chrome.7z')
}
if ((Get-FileHash chrome.7z).Hash -ne '3727dc7b3a9f2829264d7ef4c6e312140ee9503027e7696f13d1d3cf2b00be97') {throw 'Checksum mismatch'}
if (Test-Path Chrome-bin) {throw 'Use a clean source folder without Chrome-bin'}
Invoke-Checked 7z @('x','chrome.7z','-bso0')
Copy-Item ../build/icon.ico icon.ico
Invoke-Checked go @('build','-trimpath','-o','kumo-window.exe','profile.go')
Invoke-Checked go @('build','-trimpath','-ldflags','-H=windowsgui','-o','Kumo Browser.exe','launcher.go')
Invoke-Checked python @('embed_home.py')
Invoke-Checked python @('icons.py')
Invoke-Checked npm.cmd @('install','--prefix','.','--no-save','--ignore-scripts','playwright-core@1.56.1')
Invoke-Checked node @('theme.cjs')
Invoke-Checked node @('prepare.cjs')
Invoke-Checked "${env:ProgramFiles(x86)}\NSIS\makensis.exe" @('-INPUTCHARSET','UTF8','-V2','setup.nsi')
