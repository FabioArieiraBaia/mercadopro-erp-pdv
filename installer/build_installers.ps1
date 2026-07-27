# =====================================================================
# SCRIPT DE AUTOMAÇÃO DE EMPACOTAMENTO DOS INSTALADORES DO MERCADOPRO
# =====================================================================
Write-Host "=========================================================" -ForegroundColor Cyan
Write-Host " MERCADOPRO ERP & PDV - GERADOR DE INSTALADORES WINDOWS " -ForegroundColor Yellow
Write-Host "=========================================================" -ForegroundColor Cyan

$InstallerDir = Get-Location
$RootDir = Split-Path -Path $InstallerDir -Parent
$FrontendDir = Join-Path -Path $RootDir -ChildPath "frontend"
$OutputDir = Join-Path -Path $RootDir -ChildPath "dist_installer"

# 1. Compilação do Frontend
Write-Host "`n[1/3] Compilando React 19 + Vite Frontend..." -ForegroundColor Green
Set-Location $FrontendDir
npm run build

if ($LASTEXITCODE -ne 0) {
    Write-Host "Erro na compilação do Frontend!" -ForegroundColor Red
    Exit 1
}

# 2. Criação do diretório de saída
if (!(Test-Path -Path $OutputDir)) {
    New-Item -ItemType Directory -Path $OutputDir | Out-Null
}

Write-Host "`n[2/3] Verificando compilador Inno Setup (ISCC.exe)..." -ForegroundColor Green
$InnoCompiler = "C:\Program Files (x86)\Inno Setup 6\ISCC.exe"

if (Test-Path -Path $InnoCompiler) {
    Write-Host "[3/3] Compilando Setup_MercadoPro_Servidor.exe..." -ForegroundColor Yellow
    & $InnoCompiler "$InstallerDir\InnoSetup_Servidor.iss"

    Write-Host "[3/3] Compilando Setup_MercadoPro_PDV_Caixa.exe..." -ForegroundColor Yellow
    & $InnoCompiler "$InstallerDir\InnoSetup_Caixa_PDV.iss"

    Write-Host "`n=========================================================" -ForegroundColor Cyan
    Write-Host " INSTALADORES GERADOS COM SUCESSO EM: $OutputDir " -ForegroundColor Green
    Write-Host "=========================================================" -ForegroundColor Cyan
} else {
    Write-Host "`n[AVISO] O compilador Inno Setup 6 não foi encontrado no caminho padrão ($InnoCompiler)." -ForegroundColor Yellow
    Write-Host "Os scripts de compilação InnoSetup_Servidor.iss e InnoSetup_Caixa_PDV.iss foram gerados e estão prontos na pasta 'installer'." -ForegroundColor Cyan
    Write-Host "Basta baixar o Inno Setup gratuito em https://jrsoftware.org/isinfo.php e compilar os scripts com 1 clique!" -ForegroundColor Green
}
