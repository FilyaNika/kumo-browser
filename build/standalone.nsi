Unicode True
Name "Kumo Flow"
OutFile "../dist/KumoFlow-x64.exe"
Icon "icon.ico"
RequestExecutionLevel user
SetCompressor zlib
SilentInstall silent
AutoCloseWindow true
Section
  InitPluginsDir
  SetOutPath "$PLUGINSDIR\app"
  File /r "..\dist\win-unpacked\*.*"
  ExecWait '"$PLUGINSDIR\app\Kumo Flow.exe"' $0
  SetErrorLevel $0
SectionEnd
