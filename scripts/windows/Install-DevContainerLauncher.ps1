#requires -Version 7.0
# Instala o actualiza el lanzador central de Dev Container de AgentToolkit para Windows.
[CmdletBinding()]
param(
    [string]$InstallDir = $(if ($env:LOCALAPPDATA) { Join-Path $env:LOCALAPPDATA 'AgentToolkit\devcontainer' } else { '' }),
    [switch]$InstallCli,
    [switch]$Force
)

$ErrorActionPreference = 'Stop'

if ([string]::IsNullOrWhiteSpace($InstallDir)) {
    throw 'No se pudo determinar %LOCALAPPDATA%. Indica una ruta explicita mediante -InstallDir.'
}

$sourceLauncher = Join-Path $PSScriptRoot 'Open-DevContainer.ps1'
if (!(Test-Path -LiteralPath $sourceLauncher -PathType Leaf)) {
    throw "No se encontro Open-DevContainer.ps1 en $PSScriptRoot."
}

New-Item -ItemType Directory -Force -Path $InstallDir | Out-Null
$targetDir = (Get-Item -LiteralPath $InstallDir).FullName
$targetLauncher = Join-Path $targetDir 'Open-DevContainer.ps1'
Copy-Item -LiteralPath $sourceLauncher -Destination $targetLauncher -Force
Write-Host "Lanzador instalado en: $targetLauncher"

$cliVersion = '0.92.0'
$cliDir = Join-Path $targetDir "devcontainers-$cliVersion"
$cliEntry = Join-Path $cliDir (Join-Path 'package' 'devcontainer.js')

if ($InstallCli) {
    if ((Test-Path -LiteralPath $cliEntry -PathType Leaf) -and !$Force) {
        Write-Host "@devcontainers/cli $cliVersion ya esta instalada en: $cliEntry (usa -Force para reinstalar)."
    } else {
        foreach ($tool in @('npm', 'tar')) {
            if (!(Get-Command $tool -CommandType Application -ErrorAction SilentlyContinue)) {
                throw "No se encontro '$tool' en el PATH. Instalalo y volve a intentar con -InstallCli."
            }
        }
        $tmpDir = [IO.Path]::Combine([IO.Path]::GetTempPath(), "agenttoolkit-dc-$([guid]::NewGuid().ToString('N'))")
        New-Item -ItemType Directory -Force -Path $tmpDir | Out-Null
        try {
            Write-Host "Descargando @devcontainers/cli@$cliVersion..."
            & npm pack "@devcontainers/cli@$cliVersion" --pack-destination $tmpDir | Out-Null
            if ($LASTEXITCODE -ne 0) {
                throw "Fallo 'npm pack @devcontainers/cli@$cliVersion'."
            }
            $tgz = Get-ChildItem -LiteralPath $tmpDir -Filter "devcontainers-cli-$cliVersion.tgz" -File | Select-Object -First 1
            if (!$tgz) {
                throw "No se encontro el paquete devcontainers-cli-$cliVersion.tgz descargado en $tmpDir."
            }
            if ((Test-Path -LiteralPath $cliDir) -and $Force) {
                Remove-Item -LiteralPath $cliDir -Recurse -Force
            }
            New-Item -ItemType Directory -Force -Path $cliDir | Out-Null
            & tar -xzf $tgz.FullName -C $cliDir
            if ($LASTEXITCODE -ne 0) {
                throw "Fallo al extraer $($tgz.FullName) en $cliDir."
            }
            if (!(Test-Path -LiteralPath $cliEntry -PathType Leaf)) {
                throw "La extraccion termino sin encontrar $cliEntry."
            }
            Write-Host "@devcontainers/cli $cliVersion instalada en: $cliEntry"
        } finally {
            if (Test-Path -LiteralPath $tmpDir) {
                Remove-Item -LiteralPath $tmpDir -Recurse -Force
            }
        }
    }
}

Write-Host ''
Write-Host 'Listo. En cualquier repositorio compatible podes usar abrir-devcontainer.cmd sin duplicar Open-DevContainer.ps1 ni local/devcontainers-0.92.0.'
if (!$InstallCli -and !(Test-Path -LiteralPath $cliEntry -PathType Leaf)) {
    Write-Host "Nota: para compartir tambien @devcontainers/cli $cliVersion, ejecuta este script con -InstallCli."
}
