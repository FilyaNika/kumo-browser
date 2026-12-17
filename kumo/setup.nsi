Unicode true
!include "MUI2.nsh"
Name "Kumo Browser 1.10.0"
OutFile "Kumo-Chromium-Setup-x64.exe"
InstallDir "$LOCALAPPDATA\Programs\Kumo Flow Chromium"
InstallDirRegKey HKCU "Software\KumoFlowChromium" "InstallDir"
RequestExecutionLevel user
SetCompressor /SOLID zlib
!define MUI_ICON "icon.ico"
!define MUI_UNICON "icon.ico"
!define MUI_WELCOMEPAGE_TEXT "Kumo Browser 1.10.0 для Windows x64 включает Chromium 159, новую вкладку Kumo и единую тёмную тему для поиска.$\r$\n$\r$\nЗакройте Kumo перед обновлением. В профиле Kumo появятся тёмная панель и кнопки загрузок и закладок. Автоматического обновления нет.$\r$\n$\r$\nДля запуска используйте ярлык Kumo Browser."
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN
!define MUI_FINISHPAGE_RUN_FUNCTION Launch
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Russian"
Function Launch
  ExecShell "open" "$DESKTOP\Kumo Browser.lnk"
FunctionEnd
Section
  SetShellVarContext current
  IfFileExists "$INSTDIR\Chrome-bin\chrome.exe" 0 copyFiles
  ClearErrors
  FileOpen $0 "$INSTDIR\Chrome-bin\chrome.exe" a
  IfErrors locked
  FileClose $0
  Goto copyFiles
  locked:
  MessageBox MB_OK|MB_ICONEXCLAMATION "Закройте все окна Kumo Browser и запустите установщик снова." /SD IDOK
  Abort
  copyFiles:
  SetOutPath "$INSTDIR"
  File "icon.ico"
  File "LICENSE.chromium"
  File "NOTICE.txt"
  File /r "Chrome-bin"
  File /r "extension"
  File "Kumo Browser.exe"
  Delete "$INSTDIR\Kumo-Start.html"
  Delete "$INSTDIR\amoled\manifest.json"
  SetOutPath "$INSTDIR\amoled"
  File "amoled\Cached Theme.pak"
  File "amoled\theme.id"
  SetOutPath "$INSTDIR"
  InitPluginsDir
  File /oname=$PLUGINSDIR\kumo-window.exe "kumo-window.exe"
  nsExec::ExecToLog '"$PLUGINSDIR\kumo-window.exe" "$INSTDIR"'
  Pop $0
  StrCmp $0 0 +2
  MessageBox MB_OK "Оформление окна не применилось. Настройки профиля остались без изменения." /SD IDOK
  Delete "$DESKTOP\Kumo Flow Chromium.lnk"
  Delete "$SMPROGRAMS\Kumo Flow Chromium.lnk"
  WriteUninstaller "$INSTDIR\Uninstall-Kumo.exe"
  CreateShortCut "$DESKTOP\Kumo Browser.lnk" "$INSTDIR\Kumo Browser.exe" '' "$INSTDIR\icon.ico"
  CreateShortCut "$SMPROGRAMS\Kumo Browser.lnk" "$INSTDIR\Kumo Browser.exe" '' "$INSTDIR\icon.ico"
  WriteRegStr HKCU "Software\KumoFlowChromium" "InstallDir" "$INSTDIR"
  !define REGKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\KumoFlowChromium"
  WriteRegStr HKCU "${REGKEY}" "Publisher" "FilyaNika"
  WriteRegStr HKCU "${REGKEY}" "DisplayName" "Kumo Browser"
  WriteRegStr HKCU "${REGKEY}" "DisplayVersion" "1.10.0"
  WriteRegStr HKCU "${REGKEY}" "DisplayIcon" "$INSTDIR\icon.ico"
  WriteRegStr HKCU "${REGKEY}" "UninstallString" '"$INSTDIR\Uninstall-Kumo.exe"'
SectionEnd
Section "Uninstall"
  SetShellVarContext current
  !include "remove.nsh"
  Delete "$INSTDIR\Kumo-Start.html"
  Delete "$INSTDIR\Kumo Browser.exe"
  Delete "$DESKTOP\Kumo Browser.lnk"
  Delete "$SMPROGRAMS\Kumo Browser.lnk"
  Delete "$INSTDIR\icon.ico"
  Delete "$INSTDIR\NOTICE.txt"
  Delete "$INSTDIR\LICENSE.chromium"
  Delete "$INSTDIR\Uninstall-Kumo.exe"
  DeleteRegKey HKCU "${REGKEY}"
  DeleteRegKey HKCU "Software\KumoFlowChromium"
  RMDir "$INSTDIR"
SectionEnd
