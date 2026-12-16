Unicode true
!include "MUI2.nsh"
Name "Kumo Flow Chromium 1.5 Preview"
OutFile "Kumo-Chromium-Setup-x64.exe"
InstallDir "$LOCALAPPDATA\Programs\Kumo Flow Chromium"
InstallDirRegKey HKCU "Software\KumoFlowChromium" "InstallDir"
RequestExecutionLevel user
SetCompressor /SOLID zlib
!define MUI_ICON "icon.ico"
!define MUI_UNICON "icon.ico"
!define MUI_WELCOMEPAGE_TEXT "Kumo Flow 1.5 Preview для Windows x64 включает Chromium 159, новую вкладку Kumo и единую тёмную тему для поиска.$\r$\n$\r$\nЗакройте Kumo перед обновлением. В профиле Kumo появятся тёмная панель и кнопки загрузок и закладок. Автоматического обновления нет.$\r$\n$\r$\nДля запуска используйте ярлык Kumo Flow Chromium."
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN
!define MUI_FINISHPAGE_RUN_FUNCTION Launch
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Russian"
!define ARGS '--user-data-dir="$LOCALAPPDATA\KumoFlowChromium\Profile" --load-extension="$INSTDIR\extension,$INSTDIR\amoled" --no-first-run --no-default-browser-check --force-dark-mode'
Function Launch
  ExecShell "open" "$DESKTOP\Kumo Flow Chromium.lnk"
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
  MessageBox MB_OK|MB_ICONEXCLAMATION "Закройте все окна Kumo Flow Chromium и запустите установщик снова." /SD IDOK
  Abort
  copyFiles:
  SetOutPath "$INSTDIR"
  File "icon.ico"
  File "LICENSE.chromium"
  File "NOTICE.txt"
  File /r "Chrome-bin"
  File /r "extension"
  File /r "amoled"
  InitPluginsDir
  File /oname=$PLUGINSDIR\kumo-window.exe "kumo-window.exe"
  nsExec::ExecToLog '"$PLUGINSDIR\kumo-window.exe"'
  Pop $0
  StrCmp $0 0 +2
  MessageBox MB_OK "Оформление окна не применилось. Настройки профиля остались без изменения." /SD IDOK
  WriteUninstaller "$INSTDIR\Uninstall-Kumo.exe"
  CreateShortCut "$DESKTOP\Kumo Flow Chromium.lnk" "$INSTDIR\Chrome-bin\chrome.exe" '${ARGS}' "$INSTDIR\icon.ico"
  CreateShortCut "$SMPROGRAMS\Kumo Flow Chromium.lnk" "$INSTDIR\Chrome-bin\chrome.exe" '${ARGS}' "$INSTDIR\icon.ico"
  WriteRegStr HKCU "Software\KumoFlowChromium" "InstallDir" "$INSTDIR"
  !define REGKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\KumoFlowChromium"
  WriteRegStr HKCU "${REGKEY}" "DisplayName" "Kumo Flow Chromium (Preview)"
  WriteRegStr HKCU "${REGKEY}" "DisplayVersion" "1.5.0"
  WriteRegStr HKCU "${REGKEY}" "DisplayIcon" "$INSTDIR\icon.ico"
  WriteRegStr HKCU "${REGKEY}" "UninstallString" '"$INSTDIR\Uninstall-Kumo.exe"'
SectionEnd
Section "Uninstall"
  SetShellVarContext current
  !include "remove.nsh"
  Delete "$DESKTOP\Kumo Flow Chromium.lnk"
  Delete "$SMPROGRAMS\Kumo Flow Chromium.lnk"
  Delete "$INSTDIR\icon.ico"
  Delete "$INSTDIR\NOTICE.txt"
  Delete "$INSTDIR\LICENSE.chromium"
  Delete "$INSTDIR\Uninstall-Kumo.exe"
  DeleteRegKey HKCU "${REGKEY}"
  DeleteRegKey HKCU "Software\KumoFlowChromium"
  RMDir "$INSTDIR"
SectionEnd
