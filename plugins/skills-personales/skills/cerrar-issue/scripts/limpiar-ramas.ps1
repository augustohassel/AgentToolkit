<#
.SYNOPSIS
    Lista y opcionalmente borra (en local y en origin) las ramas de trabajo ya integradas en origin/dev.
.DESCRIPTION
    Detecta ramas con el formato 'issue/<n>' (o el indicado en -Formato) que ya entraron a origin/dev
    por merge o por squash con '(#<n>)' posterior o igual a su último commit.
    Conserva master, main, dev, las ramas no integradas, las que tienen commits locales sin pushear
    y la rama actual si tiene cambios sin commitear.
.PARAMETER Formato
    Patrón de rama con '<n>'. Por defecto: 'issue/<n>'.
.PARAMETER Aplicar
    Si se especifica (-Aplicar o --aplicar), ejecuta el borrado tras validar todas las guardas.
    Sin este modificador solo muestra la tabla en modo dry-run.
#>
[CmdletBinding()]
param(
    [Parameter(Position = 0)]
    [string]$Formato = "issue/<n>",

    [switch]$Aplicar,

    [Parameter(ValueFromRemainingArguments = $true)]
    [string[]]$ExtraArgs
)

$ErrorActionPreference = 'Stop'

if ($ExtraArgs) {
    foreach ($arg in $ExtraArgs) {
        if ($arg -eq '--aplicar' -or $arg -eq '-Aplicar') {
            $Aplicar = [switch]::Present
        } elseif ($arg -match '<n>') {
            $Formato = $arg
        }
    }
}

if ($Formato -notmatch '<n>') {
    Write-Error "Falta el formato de rama con <n> (ej. 'issue/<n>')."
    exit 1
}

$escaped = [regex]::Escape($Formato) -replace '\\<n\\>', '([0-9]+)'
$patron = "^$escaped$"

git fetch --prune origin 2>$null

git show-ref --verify --quiet refs/remotes/origin/dev
if ($LASTEXITCODE -ne 0) {
    Write-Error "No existe origin/dev."
    exit 1
}

$actual = (git branch --show-current).Trim()
$statusOut = git status --porcelain
$sucio = -not [string]::IsNullOrWhiteSpace(($statusOut -join ""))

$enLocal = @{}
foreach ($r in (git for-each-ref --format='%(refname:lstrip=2)' refs/heads)) {
    $r = $r.Trim()
    if ($r) { $enLocal[$r] = $true }
}

$enOrigin = @{}
foreach ($r in (git for-each-ref --format='%(refname:lstrip=3)' refs/remotes/origin)) {
    $r = $r.Trim()
    if ($r -and $r -ne 'HEAD') { $enOrigin[$r] = $true }
}

$primerPadre = @{}
foreach ($sha in (git rev-list --first-parent origin/dev)) {
    $sha = $sha.Trim()
    if ($sha) { $primerPadre[$sha] = $true }
}

function Test-RamaIntegrada {
    param([string]$Rama)

    foreach ($ref in @("refs/heads/$Rama", "refs/remotes/origin/$Rama")) {
        git show-ref --verify --quiet $ref
        if ($LASTEXITCODE -ne 0) { continue }
        $punta = (git rev-parse $ref).Trim()
        git merge-base --is-ancestor $punta origin/dev
        if ($LASTEXITCODE -eq 0 -and -not $primerPadre.ContainsKey($punta)) {
            return $true
        }
    }

    if ($Rama -notmatch $patron) {
        return $false
    }
    $issueNum = $Matches[1]
    $fechaDevStr = (git log origin/dev -1 --format=%ct --fixed-strings --grep="(#$issueNum)") -join ""
    if ([string]::IsNullOrWhiteSpace($fechaDevStr)) {
        return $false
    }
    $fechaDev = [long]$fechaDevStr.Trim()

    foreach ($ref in @("refs/heads/$Rama", "refs/remotes/origin/$Rama")) {
        git show-ref --verify --quiet $ref
        if ($LASTEXITCODE -ne 0) { continue }
        $fechaRamaStr = (git log -1 --format=%ct $ref) -join ""
        $fechaRama = [long]$fechaRamaStr.Trim()
        if ($fechaRama -gt $fechaDev) {
            return $false
        }
    }
    return $true
}

$todasRamas = ($enLocal.Keys + $enOrigin.Keys) | Select-Object -Unique | Sort-Object
$borrar = @()

Write-Output ("{0,-35} {1,-6} {2,-6} {3}" -f "RAMA", "LOCAL", "ORIGIN", "ESTADO")

foreach ($rama in $todasRamas) {
    if ($rama -in @('master', 'main', 'dev')) { continue }
    $tieneLocal = $enLocal.ContainsKey($rama)
    $tieneOrigin = $enOrigin.ContainsKey($rama)
    $lStr = if ($tieneLocal) { "sí" } else { "no" }
    $oStr = if ($tieneOrigin) { "sí" } else { "no" }

    $integrada = Test-RamaIntegrada -Rama $rama
    $sinPushear = $false
    if ($tieneLocal -and $tieneOrigin) {
        $unpushed = git rev-list "origin/$rama..$rama"
        if (-not [string]::IsNullOrWhiteSpace(($unpushed -join ""))) {
            $sinPushear = $true
        }
    } elseif ($tieneLocal -and -not $tieneOrigin) {
        git merge-base --is-ancestor "refs/heads/$rama" origin/dev
        if ($LASTEXITCODE -ne 0) {
            $sinPushear = $true
        }
    }

    if (-not $integrada) {
        $estado = "no integrada en dev: se conserva"
    } elseif ($sinPushear) {
        $estado = "tiene commits locales sin pushear: se conserva"
    } elseif ($rama -eq $actual -and $sucio) {
        $estado = "rama actual con cambios sin commitear: se conserva"
    } else {
        $estado = "integrada: se borra"
        $borrar += $rama
    }

    Write-Output ("{0,-35} {1,-6} {2,-6} {3}" -f $rama, $lStr, $oStr, $estado)
}

if ($borrar.Count -eq 0) {
    Write-Output "No hay ramas obsoletas para borrar."
    exit 0
}

if (-not $Aplicar) {
    Write-Output "Dry-run completado (nada borrado). Para aplicar: .\limpiar-ramas.ps1 '$Formato' -Aplicar"
    exit 0
}

if ($borrar -contains $actual) {
    git checkout dev
    git merge --ff-only origin/dev
}

foreach ($rama in $borrar) {
    if ($enLocal.ContainsKey($rama)) {
        git branch -D $rama
    }
    if ($enOrigin.ContainsKey($rama)) {
        git push origin --delete $rama
    }
}

$ramaFinal = (git branch --show-current).Trim()
Write-Output "Listo: $($borrar.Count) rama(s) borrada(s). Rama actual: $ramaFinal."
