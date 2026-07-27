; =====================================================================
; INNO SETUP SCRIPT - MERCADOPRO ERP SERVIDOR LOCAL & NUVEM
; =====================================================================
#define MyAppName "MercadoPro ERP Servidor"
#define MyAppVersion "2.0.0"
#define MyAppPublisher "MercadoPro Tecnologia Ltda"
#define MyAppURL "https://mercadopro.com.br"
#define MyAppExeName "MercadoPro_Servidor.exe"

[Setup]
AppId={{8A1945B2-3904-4F91-B789-9A0192B45100}}
AppName={#MyAppName}
AppVersion={#MyAppVersion}
AppPublisher={#MyAppPublisher}
AppPublisherURL={#MyAppURL}
AppSupportURL={#MyAppURL}
AppUpdatesURL={#MyAppURL}
DefaultDirName={autopf}\MercadoProServidor
DefaultGroupName={#MyAppName}
AllowNoIcons=yes
LicenseFile=..\LICENSE.txt
OutputDir=..\dist_installer
OutputBaseFilename=Setup_MercadoPro_Servidor_v2.0.0
Compression=lzma2/ultra64
SolidCompression=yes
WizardStyle=modern
PrivilegesRequired=admin

[Languages]
Name: "brazilianportuguese"; MessagesFile: "compiler:Languages\BrazilianPortuguese.isl"

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"; Flags: unchecked
Name: "winservice"; Description: "Instalar Servidor NestJS Backend como Serviço do Windows"; GroupDescription: "Configurações do Servidor"

[Files]
Source: "..\backend\*"; DestDir: "{app}\backend"; Flags: ignoreversion recursesubdirs createallsubdirs
Source: "..\frontend\dist\*"; DestDir: "{app}\www"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{group}\{#MyAppName}"; Filename: "{app}\www\index.html"
Name: "{autodesktop}\{#MyAppName}"; Filename: "http://localhost:5173/erp"; Tasks: desktopicon

[Run]
Filename: "http://localhost:5173/erp"; Description: "Abrir Painel de Gestão ERP no Navegador"; Flags: postinstall shellexec
