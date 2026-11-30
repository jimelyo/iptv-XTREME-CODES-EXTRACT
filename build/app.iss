; Instalador EXE (Inno Setup) de IPTV XTREME CODES EXTRACT.
; Se compila con build/build.sh, que pasa ArchTag (x64 | arm64) y AppArch.
; Instala por usuario en %LOCALAPPDATA%\Programs, sin pedir administrador.

#ifndef ArchTag
  #define ArchTag "x64"
#endif
#ifndef AppArch
  #define AppArch "x64compatible"
#endif

#define RepoDir AddBackslash(SourcePath) + "out"
#define PayloadDir RepoDir + "\payload-" + ArchTag

[Setup]
AppId={{8F1B7A62-2C4E-4E1B-9E0B-9A2C3D5E7F10}
AppName=IPTV XTREME CODES EXTRACT
AppVersion=1.0.2
AppVerName=IPTV XTREME CODES EXTRACT 1.0.2
AppPublisher=jimelyo
AppPublisherURL=https://github.com/jimelyo/iptv-XTREME-CODES-EXTRACT
AppSupportURL=https://github.com/jimelyo/iptv-XTREME-CODES-EXTRACT/issues
DefaultDirName={localappdata}\Programs\IPTV XTREME CODES EXTRACT
DefaultGroupName=IPTV XTREME CODES EXTRACT
DisableProgramGroupPage=yes
PrivilegesRequired=lowest
ArchitecturesAllowed={#AppArch}
OutputDir={#RepoDir}
OutputBaseFilename=IPTV-XTREME-CODES-EXTRACT-1.0.2-{#ArchTag}-setup
SetupIconFile={#SourcePath}\work\icon.ico
UninstallDisplayIcon={app}\node.exe
Compression=lzma2/max
SolidCompression=yes
WizardStyle=modern
VersionInfoVersion=1.0.2.0
VersionInfoCompany=jimelyo
VersionInfoDescription=Instalador de IPTV XTREME CODES EXTRACT

[Languages]
Name: "spanish"; MessagesFile: "compiler:Languages\Spanish.isl"
Name: "english"; MessagesFile: "compiler:Default.isl"

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"

[Files]
Source: "{#PayloadDir}\node.exe"; DestDir: "{app}"; Flags: ignoreversion
Source: "{#PayloadDir}\app\*"; DestDir: "{app}\app"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{group}\IPTV XTREME CODES EXTRACT"; Filename: "{app}\node.exe"; Parameters: """app\server.mjs"" --open"; WorkingDir: "{app}"
Name: "{group}\Desinstalar IPTV XTREME CODES EXTRACT"; Filename: "{uninstallexe}"
Name: "{userdesktop}\IPTV XTREME CODES EXTRACT"; Filename: "{app}\node.exe"; Parameters: """app\server.mjs"" --open"; WorkingDir: "{app}"; Tasks: desktopicon

[Run]
Filename: "{app}\node.exe"; Parameters: """app\server.mjs"" --open"; WorkingDir: "{app}"; Description: "Abrir IPTV XTREME CODES EXTRACT"; Flags: nowait postinstall skipifsilent
