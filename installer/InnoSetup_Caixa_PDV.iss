; =====================================================================
; INNO SETUP SCRIPT - MERCADOPRO PDV FRENTE DE CAIXA
; =====================================================================
#define MyAppName "MercadoPro PDV Caixa"
#define MyAppVersion "2.0.0"
#define MyAppPublisher "MercadoPro Tecnologia Ltda"
#define MyAppURL "https://mercadopro.com.br"
#define MyAppExeName "MercadoPro_PDV_Caixa.exe"

[Setup]
AppId={{9C2814A1-1205-4B90-C890-8A1945B23904}}
AppName={#MyAppName}
AppVersion={#MyAppVersion}
AppPublisher={#MyAppPublisher}
AppPublisherURL={#MyAppURL}
AppSupportURL={#MyAppURL}
AppUpdatesURL={#MyAppURL}
DefaultDirName={autopf}\MercadoProPDV
DefaultGroupName={#MyAppName}
AllowNoIcons=yes
OutputDir=..\dist_installer
OutputBaseFilename=Setup_MercadoPro_PDV_Caixa_v2.0.0
Compression=lzma2/ultra64
SolidCompression=yes
WizardStyle=modern
PrivilegesRequired=admin

[Languages]
Name: "brazilianportuguese"; MessagesFile: "compiler:Languages\BrazilianPortuguese.isl"

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"
Name: "autostart"; Description: "Iniciar o PDV Caixa automaticamente com o Windows (Modo Kiosk)"; GroupDescription: "Configurações do Caixa"

[Files]
Source: "..\frontend\dist\*"; DestDir: "{app}\www"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{group}\{#MyAppName}"; Filename: "{app}\www\index.html"
Name: "{autodesktop}\{#MyAppName}"; Filename: "http://localhost:5173/pdv"; Tasks: desktopicon
Name: "{userstartup}\{#MyAppName}"; Filename: "http://localhost:5173/pdv"; Tasks: autostart

[Run]
Filename: "http://localhost:5173/pdv"; Description: "Iniciar Caixa PDV Agora (Tela de Vinculação)"; Flags: postinstall shellexec
