Unicode true
!include "MUI2.nsh"
Name "Kumo Flow Chromium 1.4 Preview"
OutFile "Kumo-Chromium-Setup-x64.exe"
InstallDir "$LOCALAPPDATA\Programs\Kumo Flow Chromium"
InstallDirRegKey HKCU "Software\KumoFlowChromium" "InstallDir"
RequestExecutionLevel user
SetCompressor /SOLID lzma
SetCompressorDictSize 32
!define MUI_ICON "icon.ico"
!define MUI_UNICON "icon.ico"
!define MUI_WELCOMEPAGE_TEXT "Kumo Flow 1.4 Preview для Windows x64 включает Chromium 159, новую вкладку Kumo и единую тёмную тему для поиска.$\r$\n$\r$\nУ приложения собственный профиль. Данные прежней версии останутся на месте. Автоматического обновления нет.$\r$\n$\r$\nДля запуска используйте ярлык Kumo Flow Chromium."
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN
!define MUI_FINISHPAGE_RUN_FUNCTION Launch
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Russian"
!define ARGS '--user-data-dir="$LOCALAPPDATA\KumoFlowChromium\Profile" --load-extension="$INSTDIR\extension" --no-first-run --no-default-browser-check --force-dark-mode'
Function Launch
  ExecShell "open" "$DESKTOP\Kumo Flow Chromium.lnk"
FunctionEnd
Section
  SetShellVarContext current
  SetOutPath "$INSTDIR"
  File "icon.ico"
  File "LICENSE.chromium"
  File "NOTICE.txt"
  File /r "Chrome-bin"
  File /r "extension"
  WriteUninstaller "$INSTDIR\Uninstall-Kumo.exe"
  CreateShortCut "$DESKTOP\Kumo Flow Chromium.lnk" "$INSTDIR\Chrome-bin\chrome.exe" '${ARGS}' "$INSTDIR\icon.ico"
  CreateShortCut "$SMPROGRAMS\Kumo Flow Chromium.lnk" "$INSTDIR\Chrome-bin\chrome.exe" '${ARGS}' "$INSTDIR\icon.ico"
  WriteRegStr HKCU "Software\KumoFlowChromium" "InstallDir" "$INSTDIR"
  !define REGKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\KumoFlowChromium"
  WriteRegStr HKCU "${REGKEY}" "DisplayName" "Kumo Flow Chromium (Preview)"
  WriteRegStr HKCU "${REGKEY}" "DisplayVersion" "1.4.0"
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
