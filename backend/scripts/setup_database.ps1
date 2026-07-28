# BeautyStore - one-command database setup (Windows PowerShell)
#
# Prerequisites:
#   1. PostgreSQL is installed and running
#   2. backend/.env exists (copy from .env.example and set DATABASE_URL)
#
# Usage (from repo root OR backend/):
#   .\backend\scripts\setup_database.ps1
#   cd backend; .\scripts\setup_database.ps1

$ErrorActionPreference = "Stop"

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$BackendRoot = Resolve-Path (Join-Path $ScriptDir "..")
Set-Location $BackendRoot

Write-Host "Backend root: $BackendRoot" -ForegroundColor Cyan

# Prefer project venv if present
$Python = "python"
$VenvPython = Join-Path $BackendRoot ".venv\Scripts\python.exe"
if (Test-Path $VenvPython) {
    $Python = $VenvPython
    Write-Host "Using venv: $VenvPython"
}
else {
    Write-Host "No .venv found - using system python. Create one with:" -ForegroundColor Yellow
    Write-Host "  python -m venv .venv"
    Write-Host "  .\.venv\Scripts\Activate.ps1"
    Write-Host "  pip install -r requirements.txt"
}

$EnvFile = Join-Path $BackendRoot ".env"
$EnvExample = Join-Path $BackendRoot ".env.example"
if (-not (Test-Path $EnvFile)) {
    if (Test-Path $EnvExample) {
        Copy-Item $EnvExample $EnvFile
        Write-Host "Created .env from .env.example - edit DATABASE_URL before relying on defaults." -ForegroundColor Yellow
    }
    else {
        throw "Missing .env and .env.example in $BackendRoot"
    }
}

$Requirements = Join-Path $BackendRoot "requirements.txt"
& $Python -m pip install -q -r $Requirements
if ($LASTEXITCODE -ne 0) {
    throw "pip install failed"
}

$SetupPy = Join-Path $BackendRoot "scripts\setup_database.py"
& $Python $SetupPy @args
exit $LASTEXITCODE
