<#
.SYNOPSIS
    Actualiza el bundle de Antigravity (skills-personales) desde el último GitHub Release.
.DESCRIPTION
    Uso exclusivo para instalaciones de Antigravity en Windows (~/.gemini/config/plugins/skills-personales).
    Extrae primero en un directorio temporal, valida la integridad del paquete (plugin.json)
    y limpia los directorios gestionados (skills, agents, rules) antes de copiar la nueva versión
    para eliminar skills o reglas deprecadas de versiones anteriores.
    Para Claude Code, Codex, GitHub Copilot o instalaciones vía npx skills, utilizar el gestor nativo de cada cliente.
#>
$ErrorActionPreference = 'Stop'
$Destination = Join-Path $HOME ".gemini\config\plugins\skills-personales"
$Repo = "augustohassel/AgentToolkit"

try {
    # 0. Guarda de seguridad: no sobrescribir si es un Junction o Symlink al repositorio local
    if (Test-Path $Destination) {
        $item = Get-Item $Destination -Force
        if (-not [string]::IsNullOrEmpty($item.LinkType)) {
            Write-Warning "La ruta '$Destination' es un enlace ($($item.LinkType)) al repositorio local. Actualizá con 'git pull' y 'node scripts/build-antigravity-plugin.mjs'."
            exit 0
        }
    }

    # 1. Obtener información del último release en GitHub
    $releaseUrl = "https://api.github.com/repos/$Repo/releases/latest"
    $headers = @{ "User-Agent" = "PowerShell-AgentToolkit" }

    # Si existe token de GitHub en el entorno, usarlo para evitar límites de tasa
    if ($env:GITHUB_TOKEN) {
        $headers["Authorization"] = "Bearer $env:GITHUB_TOKEN"
    } elseif ($env:GH_TOKEN) {
        $headers["Authorization"] = "Bearer $env:GH_TOKEN"
    } elseif ($env:GITHUB_PERSONAL_ACCESS_TOKEN) {
        $headers["Authorization"] = "Bearer $env:GITHUB_PERSONAL_ACCESS_TOKEN"
    }

    $release = Invoke-RestMethod -Uri $releaseUrl -Headers $headers
    $latestTag = $release.tag_name -replace '^v',''
    $asset = $release.assets | Where-Object { $_.name -eq 'skills-personales.zip' }

    if (-not $asset) {
        Write-Host "No se encontró skills-personales.zip en el último release ($($release.tag_name))." -ForegroundColor Yellow
        exit 0
    }

    # 2. Verificar versión instalada localmente
    $currentVersion = ""
    $versionFile = Join-Path $Destination "installed_version.json"
    if (Test-Path $versionFile) {
        try {
            $currentVersion = (Get-Content $versionFile -Raw | ConvertFrom-Json).version
        } catch { }
    }

    # 3. Si ya está actualizada, no hacer nada
    if ($currentVersion -eq $latestTag) {
        Write-Host "El plugin ya está actualizado en su última versión ($currentVersion)." -ForegroundColor Gray
        exit 0
    }

    Write-Host "Nueva versión disponible: $latestTag (instalada: $currentVersion). Actualizando..." -ForegroundColor Cyan

    # 4. Descargar y extraer en staging temporal para validar integridad antes de limpiar destino
    $tempZip = Join-Path $env:TEMP "skills-personales-$latestTag.zip"
    $tempExtract = Join-Path $env:TEMP "skills-personales-staging-$latestTag"

    if (Test-Path $tempExtract) {
        Remove-Item -Path $tempExtract -Recurse -Force
    }

    try {
        Invoke-WebRequest -Uri $asset.browser_download_url -OutFile $tempZip -Headers @{ "User-Agent" = "PowerShell-AgentToolkit" }
        Expand-Archive -Path $tempZip -DestinationPath $tempExtract -Force

        # Verificar que el paquete descargado contiene plugin.json antes de tocar la instalación actual
        if (-not (Test-Path (Join-Path $tempExtract "plugin.json"))) {
            throw "El archivo skills-personales.zip descargado no contiene plugin.json; se aborta la actualización sin modificar la instalación actual."
        }

        if (-not (Test-Path $Destination)) {
            New-Item -ItemType Directory -Path $Destination -Force | Out-Null
        }

        # Limpiar subdirectorios gestionados previos para evitar restos obsoletos (ej. skills deprecadas)
        foreach ($managedDir in @("skills", "agents", "rules")) {
            $targetSubDir = Join-Path $Destination $managedDir
            if (Test-Path $targetSubDir) {
                Remove-Item -Path $targetSubDir -Recurse -Force
            }
        }

        Copy-Item -Path (Join-Path $tempExtract "*") -Destination $Destination -Recurse -Force

        # Guardar versión actualizada
        @{ version = $latestTag } | ConvertTo-Json | Set-Content $versionFile -Encoding UTF8
        Write-Host "Plugin skills-personales actualizado con éxito a v$latestTag." -ForegroundColor Green
    }
    finally {
        if (Test-Path $tempZip) { Remove-Item $tempZip -Force -ErrorAction SilentlyContinue }
        if (Test-Path $tempExtract) { Remove-Item $tempExtract -Recurse -Force -ErrorAction SilentlyContinue }
    }
}
catch {
    Write-Warning "No se pudo verificar la actualización desde GitHub: $_"
}
