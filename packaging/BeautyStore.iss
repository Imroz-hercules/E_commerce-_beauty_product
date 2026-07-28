; BeautyStore — Inno Setup installer
; Builds a Windows Setup.exe that ships portable Python + PostgreSQL + API.
;
; Prerequisites:
;   1. Run packaging\prepare-payload.ps1 so packaging\payload is complete
;      (must contain: python\, postgres\, backend\, and preferably launch.bat)
;   2. Install Inno Setup 6: https://jrsoftware.org/isinfo.php
;   3. Open this file in Inno Setup Compiler → Build
;
; Output: packaging\output\BeautyStore-Setup.exe

#define MyAppName "BeautyStore"
#define MyAppVersion "0.1.0"
#define MyAppPublisher "BeautyStore"
#define MyAppURL "http://127.0.0.1:8000/"
#define MyAppExeName "launch.bat"

; Fail at compile time if payload was not prepared (avoids shipping a broken Setup.exe)
#ifexist "payload\python\python.exe"
#else
  #error "Missing payload\python\python.exe - run prepare-payload.ps1 before compiling"
#endif
#ifexist "payload\backend\app\main.py"
#else
  #error "Missing payload\backend - run prepare-payload.ps1 before compiling"
#endif
#ifexist "payload\backend\frontend_dist\index.html"
#else
  #error "Missing payload\backend\frontend_dist - run prepare-payload.ps1 (without -SkipFrontend)"
#endif
#ifexist "payload\postgres\bin\pg_ctl.exe"
#else
  #ifexist "payload\pgsql\bin\pg_ctl.exe"
  #else
    #error "Missing payload\postgres or payload\pgsql - run prepare-payload.ps1"
  #endif
#endif
#ifexist "assets\launch.bat"
#else
  #error "Missing assets\launch.bat"
#endif

[Setup]
AppId={{A7C3E9B1-4F2D-4C8A-9E1B-6D5F8A2C3B10}
AppName={#MyAppName}
AppVersion={#MyAppVersion}
AppPublisher={#MyAppPublisher}
AppPublisherURL={#MyAppURL}
DefaultDirName={localappdata}\{#MyAppName}
DefaultGroupName={#MyAppName}
DisableProgramGroupPage=yes
; Per-user install — no admin elevation required
PrivilegesRequired=lowest
OutputDir=output
OutputBaseFilename=BeautyStore-Setup
Compression=lzma2
SolidCompression=yes
WizardStyle=modern
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
UninstallDisplayIcon={app}\launch.bat
SetupLogging=yes

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"

[Tasks]
Name: "desktopicon"; Description: "Create a &desktop shortcut"; GroupDescription: "Additional icons:"; Flags: unchecked

[Files]
; Core runtime from prepared payload (python, postgres, backend+UI, launchers)
; Exclude local runtime DB/logs so Setup.exe does not ship a locked developer cluster
Source: "payload\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs; \
  Excludes: "README.md,data\postgres\*,data\postgres,data\.initialized,logs\*,logs\*.log,pgsql\*,pgsql"

; ALWAYS ship launchers from assets (never rely only on payload copy)
Source: "assets\launch.bat"; DestDir: "{app}"; Flags: ignoreversion
Source: "assets\stop.bat"; DestDir: "{app}"; Flags: ignoreversion
Source: "assets\scripts\*"; DestDir: "{app}\scripts"; Flags: ignoreversion recursesubdirs createallsubdirs
; Ensure empty runtime folders exist after install
Source: "payload\data\.gitkeep"; DestDir: "{app}\data"; Flags: ignoreversion
Source: "payload\logs\.gitkeep"; DestDir: "{app}\logs"; Flags: ignoreversion

[Icons]
Name: "{group}\{#MyAppName}"; Filename: "{cmd}"; Parameters: "/c ""{app}\{#MyAppExeName}"""; WorkingDir: "{app}"; IconFilename: "{sys}\shell32.dll"; IconIndex: 25
Name: "{group}\Stop {#MyAppName} Database"; Filename: "{cmd}"; Parameters: "/c ""{app}\stop.bat"""; WorkingDir: "{app}"
Name: "{group}\Uninstall {#MyAppName}"; Filename: "{uninstallexe}"
Name: "{autodesktop}\{#MyAppName}"; Filename: "{cmd}"; Parameters: "/c ""{app}\{#MyAppExeName}"""; WorkingDir: "{app}"; Tasks: desktopicon; IconFilename: "{sys}\shell32.dll"; IconIndex: 25

[Run]
; Use cmd.exe so .bat always resolves (shellexec alone fails if file was missing / association odd)
Filename: "{cmd}"; Parameters: "/c ""{app}\{#MyAppExeName}"""; WorkingDir: "{app}"; Description: "Launch {#MyAppName}"; Flags: nowait postinstall skipifsilent

[UninstallRun]
Filename: "powershell.exe"; \
  Parameters: "-NoProfile -ExecutionPolicy Bypass -File ""{app}\scripts\stop.ps1"""; \
  Flags: runhidden waituntilterminated; RunOnceId: "StopBeautyStoreDb"

[UninstallDelete]
Type: filesandordirs; Name: "{app}\logs"

