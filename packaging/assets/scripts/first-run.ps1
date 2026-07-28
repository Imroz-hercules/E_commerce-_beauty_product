# First-run: ensure DB + migrations + RBAC + admin via backend/scripts/setup_database.py
# Safe to re-run; skips when data\.initialized exists unless -Force.

param(
    [switch]$Force
)

. (Join-Path $PSScriptRoot "_common.ps1")

$Root = Get-InstallRoot
$Backend = Get-BackendDir -Root $Root
$Marker = Join-Path $Root "data\.initialized"
$Python = Get-PythonExe -Root $Root

Ensure-Directory (Join-Path $Root "data")
Ensure-Directory (Join-Path $Backend "uploads")

if ((Test-Path $Marker) -and -not $Force) {
    Write-Host "Already initialized ($Marker). Use -Force to re-run setup."
    exit 0
}

# Ensure DB is up
& (Join-Path $PSScriptRoot "start-db.ps1")
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

$SetupScript = Join-Path $Backend "scripts\setup_database.py"
if (-not (Test-Path $SetupScript)) {
    throw "Missing setup script: $SetupScript"
}

Write-Host "Running database bootstrap (Alembic + RBAC + admin) ..."
Push-Location $Backend
try {
    & $Python $SetupScript
    if ($LASTEXITCODE -ne 0) {
        throw "setup_database.py failed with exit code $LASTEXITCODE"
    }
} finally {
    Pop-Location
}

$stamp = Get-Date -Format "o"
Set-Content -Path $Marker -Value "initialized_at=$stamp" -Encoding utf8
Write-Host "First-run complete. Marker written: $Marker"
