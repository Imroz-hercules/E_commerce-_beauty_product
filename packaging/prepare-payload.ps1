<#
.SYNOPSIS
  Build packaging\payload for Inno Setup (portable Python + Postgres + backend).

.DESCRIPTION
  1. Downloads Python embeddable + get-pip, installs backend requirements
  2. Copies backend source (no .venv / caches)
  3. Copies launcher scripts + portable .env
  4. Expects OR downloads PostgreSQL Windows binaries zip

.EXAMPLE
  .\prepare-payload.ps1

.EXAMPLE
  .\prepare-payload.ps1 -PostgresZipPath "C:\Downloads\postgresql-17.4-1-windows-x64-binaries.zip"

.EXAMPLE
  .\prepare-payload.ps1 -PostgresSourceDir "..\pgsql"

.EXAMPLE
  .\prepare-payload.ps1 -SkipPython -SkipPostgres
#>

[CmdletBinding()]
param(
    [string]$PythonVersion = "3.13.5",
    [string]$PostgresZipPath = "",
    [string]$PostgresSourceDir = "",
    [string]$PostgresDownloadUrl = "",
    [switch]$SkipPython,
    [switch]$SkipPostgres,
    [switch]$SkipBackend,
    [switch]$SkipFrontend
)

$ErrorActionPreference = "Stop"

$PackagingRoot = $PSScriptRoot
$RepoRoot = Resolve-Path (Join-Path $PackagingRoot "..")
$Payload = Join-Path $PackagingRoot "payload"
$Assets = Join-Path $PackagingRoot "assets"
$Cache = Join-Path $PackagingRoot ".cache"
$BackendSrc = Join-Path $RepoRoot "backend"

function Ensure-Directory([string]$Path) {
    if (-not (Test-Path $Path)) {
        New-Item -ItemType Directory -Path $Path -Force | Out-Null
    }
}

function Download-File([string]$Url, [string]$OutFile) {
    Write-Host "Downloading $Url"
    Ensure-Directory (Split-Path $OutFile -Parent)
    Invoke-WebRequest -Uri $Url -OutFile $OutFile -UseBasicParsing
}

Ensure-Directory $Payload
Ensure-Directory $Cache

Write-Host "Repo:      $RepoRoot"
Write-Host "Payload:   $Payload"
Write-Host ""

# ---------------------------------------------------------------------------
# Python embeddable
# ---------------------------------------------------------------------------
$PythonDir = Join-Path $Payload "python"
if (-not $SkipPython) {
    Write-Host "=== Portable Python $PythonVersion ==="
    if (Test-Path $PythonDir) {
        Remove-Item $PythonDir -Recurse -Force
    }
    Ensure-Directory $PythonDir

    $pyZipName = "python-$PythonVersion-embed-amd64.zip"
    $pyZip = Join-Path $Cache $pyZipName
    $pyUrl = "https://www.python.org/ftp/python/$PythonVersion/$pyZipName"
    if (-not (Test-Path $pyZip)) {
        Download-File $pyUrl $pyZip
    } else {
        Write-Host "Using cached $pyZip"
    }

    Expand-Archive -Path $pyZip -DestinationPath $PythonDir -Force

    # Enable import site + Lib\site-packages in ._pth
    $pth = Get-ChildItem -Path $PythonDir -Filter "python*._pth" | Select-Object -First 1
    if (-not $pth) { throw "python*._pth not found in embeddable package" }
    $pthLines = @(
        "python313.zip"
        "."
        "Lib\\site-packages"
        "import site"
    )
    # Match zip name dynamically
    $zipInEmbed = Get-ChildItem -Path $PythonDir -Filter "python*.zip" |
        Where-Object { $_.Name -notlike "*embed*" } |
        Select-Object -First 1
    if ($zipInEmbed) {
        $pthLines[0] = $zipInEmbed.Name
    }
    Set-Content -Path $pth.FullName -Value ($pthLines -join "`r`n") -Encoding ascii

    $getPip = Join-Path $Cache "get-pip.py"
    if (-not (Test-Path $getPip)) {
        Download-File "https://bootstrap.pypa.io/get-pip.py" $getPip
    }
    $pythonExe = Join-Path $PythonDir "python.exe"
    $env:PYTHONNOUSERSITE = "1"
    & $pythonExe $getPip --no-warn-script-location
    if ($LASTEXITCODE -ne 0) { throw "get-pip failed" }

    $req = Join-Path $BackendSrc "requirements.txt"
    if (-not (Test-Path $req)) { throw "Missing $req" }

    # Keep all wheels inside the portable tree (not %APPDATA%\Python)
    & $pythonExe -m pip install --no-warn-script-location --no-user -r $req
    if ($LASTEXITCODE -ne 0) { throw "pip install requirements failed" }

    Write-Host "Python ready: $pythonExe"
} else {
    Write-Host "Skipping Python (-SkipPython)"
    if (-not (Test-Path (Join-Path $PythonDir "python.exe"))) {
        throw "payload\python\python.exe missing - run without -SkipPython first"
    }
}

# ---------------------------------------------------------------------------
# PostgreSQL binaries
# ---------------------------------------------------------------------------
$PgDir = Join-Path $Payload "postgres"
if (-not $SkipPostgres) {
    Write-Host ""
    Write-Host "=== Portable PostgreSQL ==="

    function Copy-PostgresFromRoot([string]$SourceRoot) {
        $ctl = Join-Path $SourceRoot "bin\pg_ctl.exe"
        if (-not (Test-Path $ctl)) {
            throw "pg_ctl.exe not found under $SourceRoot\bin"
        }
        if (Test-Path $PgDir) {
            Remove-Item $PgDir -Recurse -Force
        }
        Ensure-Directory $PgDir
        Write-Host "Copying PostgreSQL from $SourceRoot ..."
        # Skip GUI tools that bloat the installer (pgAdmin, StackBuilder)
        Get-ChildItem -Path $SourceRoot -Force | ForEach-Object {
            if ($_.Name -in @("pgAdmin 4", "StackBuilder", "doc")) { return }
            Copy-Item -Path $_.FullName -Destination (Join-Path $PgDir $_.Name) -Recurse -Force
        }
        Write-Host "PostgreSQL ready: $(Join-Path $PgDir 'bin\pg_ctl.exe')"
    }

    if ($PostgresSourceDir) {
        $src = Resolve-Path $PostgresSourceDir
        Copy-PostgresFromRoot $src.Path
    } else {
        $zipPath = $PostgresZipPath
        if (-not $zipPath) {
            if ($PostgresDownloadUrl) {
                $zipPath = Join-Path $Cache "postgresql-windows-x64-binaries.zip"
                if (-not (Test-Path $zipPath)) {
                    Download-File $PostgresDownloadUrl $zipPath
                }
            }
        }

        if (-not $zipPath -or -not (Test-Path $zipPath)) {
            # Auto-detect repo-level pgsql\ (your extracted folder)
            $defaultPgsql = Join-Path $RepoRoot "pgsql"
            if (Test-Path (Join-Path $defaultPgsql "bin\pg_ctl.exe")) {
                Write-Host "Found $defaultPgsql - using it."
                Copy-PostgresFromRoot $defaultPgsql
            } else {
                Write-Host ""
                Write-Host "PostgreSQL binaries not found." -ForegroundColor Yellow
                Write-Host "Use one of:"
                Write-Host '  .\prepare-payload.ps1 -PostgresSourceDir "..\pgsql"'
                Write-Host '  .\prepare-payload.ps1 -PostgresZipPath "C:\Downloads\postgresql-....zip"'
                Write-Host ""
                Write-Host "Creating empty postgres placeholder; Inno build will fail until binaries are present."
                Ensure-Directory $PgDir
                Set-Content -Path (Join-Path $PgDir "PLACE_BINARIES_HERE.txt") -Value @(
                    "Place PostgreSQL Windows binaries here (bin\pg_ctl.exe required)."
                    "Or re-run: .\prepare-payload.ps1 -PostgresSourceDir ..\pgsql"
                )
            }
        } else {
            $extract = Join-Path $Cache "pgsql-extract"
            if (Test-Path $extract) {
                Remove-Item $extract -Recurse -Force
            }
            Ensure-Directory $extract
            Write-Host "Extracting $zipPath ..."
            Expand-Archive -Path $zipPath -DestinationPath $extract -Force

            $pgCtl = Get-ChildItem -Path $extract -Recurse -Filter "pg_ctl.exe" | Select-Object -First 1
            if (-not $pgCtl) {
                throw "pg_ctl.exe not found inside PostgreSQL zip"
            }
            $pgsqlRoot = Resolve-Path (Join-Path $pgCtl.Directory.FullName "..")
            Copy-PostgresFromRoot $pgsqlRoot.Path
        }
    }
} else {
    Write-Host "Skipping PostgreSQL (-SkipPostgres)"
}

# ---------------------------------------------------------------------------
# Backend app copy
# ---------------------------------------------------------------------------
$BackendDst = Join-Path $Payload "backend"
if (-not $SkipBackend) {
    Write-Host ""
    Write-Host "=== Backend ==="
    if (Test-Path $BackendDst) {
        Remove-Item $BackendDst -Recurse -Force
    }
    Ensure-Directory $BackendDst

    $excludeDirs = @(".venv", "venv", "__pycache__", ".pytest_cache", ".ruff_cache", ".mypy_cache", "htmlcov", "uploads")
    Get-ChildItem -Path $BackendSrc -Force | ForEach-Object {
        if ($excludeDirs -contains $_.Name) { return }
        if ($_.Name -eq ".env") { return }
        Copy-Item -Path $_.FullName -Destination (Join-Path $BackendDst $_.Name) -Recurse -Force
    }

    # Strip leftover caches inside copied tree
    Get-ChildItem -Path $BackendDst -Recurse -Directory -Filter "__pycache__" -ErrorAction SilentlyContinue |
        Remove-Item -Recurse -Force -ErrorAction SilentlyContinue

    $envSrc = Join-Path $Assets "env.portable.example"
    Copy-Item $envSrc (Join-Path $BackendDst ".env") -Force
    Write-Host "Backend copied + portable .env written"
} else {
    Write-Host "Skipping backend (-SkipBackend)"
}

# ---------------------------------------------------------------------------
# Frontend (Vite production build -> backend/frontend_dist)
# ---------------------------------------------------------------------------
if (-not $SkipFrontend) {
    Write-Host ""
    Write-Host "=== Frontend (Vite build) ==="
    $npm = Get-Command npm -ErrorAction SilentlyContinue
    if (-not $npm) {
        throw "npm not found. Install Node.js, or re-run with -SkipFrontend (API-only)."
    }
    Push-Location $RepoRoot
    try {
        if (-not (Test-Path (Join-Path $RepoRoot "node_modules"))) {
            Write-Host "npm install ..."
            & npm install
            if ($LASTEXITCODE -ne 0) { throw "npm install failed" }
        }
        Write-Host "npm run build (VITE_API_BASE_URL=/api/v1) ..."
        $env:VITE_API_BASE_URL = "/api/v1"
        $env:VITE_APP_NAME = "BeautyStore"
        $env:VITE_ENV = "production"
        & npm run build
        if ($LASTEXITCODE -ne 0) { throw "npm run build failed" }
    } finally {
        Pop-Location
    }

    $dist = Join-Path $RepoRoot "dist"
    if (-not (Test-Path (Join-Path $dist "index.html"))) {
        throw "Frontend build missing dist\index.html"
    }
    $frontendDst = Join-Path $BackendDst "frontend_dist"
    if (Test-Path $frontendDst) {
        Remove-Item $frontendDst -Recurse -Force
    }
    Copy-Item -Path $dist -Destination $frontendDst -Recurse -Force
    Write-Host "Frontend copied to payload\backend\frontend_dist"
} else {
    Write-Host "Skipping frontend (-SkipFrontend)"
}

# ---------------------------------------------------------------------------
# Launcher scripts
# ---------------------------------------------------------------------------
Write-Host ""
Write-Host "=== Launcher scripts ==="
$ScriptsDst = Join-Path $Payload "scripts"
if (Test-Path $ScriptsDst) {
    Remove-Item $ScriptsDst -Recurse -Force
}
Copy-Item -Path (Join-Path $Assets "scripts") -Destination $ScriptsDst -Recurse -Force
Copy-Item -Path (Join-Path $Assets "launch.bat") -Destination (Join-Path $Payload "launch.bat") -Force
Copy-Item -Path (Join-Path $Assets "stop.bat") -Destination (Join-Path $Payload "stop.bat") -Force

# If user dropped binaries as payload\pgsql, normalize to payload\postgres
$PayloadPgsql = Join-Path $Payload "pgsql"
$PayloadPostgres = Join-Path $Payload "postgres"
if ((Test-Path (Join-Path $PayloadPgsql "bin\pg_ctl.exe")) -and -not (Test-Path (Join-Path $PayloadPostgres "bin\pg_ctl.exe"))) {
    Write-Host "Normalizing payload\pgsql -> payload\postgres"
    if (Test-Path $PayloadPostgres) {
        Remove-Item $PayloadPostgres -Recurse -Force
    }
    Rename-Item -Path $PayloadPgsql -NewName "postgres"
}

# Runtime dirs (empty placeholders; real data created on first run on target PC)
Ensure-Directory (Join-Path $Payload "data")
Ensure-Directory (Join-Path $Payload "logs")
Set-Content -Path (Join-Path $Payload "data\.gitkeep") -Value ""
Set-Content -Path (Join-Path $Payload "logs\.gitkeep") -Value ""

# Fail loud if payload is incomplete (prevents empty Inno builds)
$required = @(
    (Join-Path $Payload "launch.bat"),
    (Join-Path $Payload "python\python.exe"),
    (Join-Path $Payload "backend\app\main.py")
)
$pgOk = (Test-Path (Join-Path $Payload "postgres\bin\pg_ctl.exe")) -or
        (Test-Path (Join-Path $Payload "pgsql\bin\pg_ctl.exe"))
foreach ($path in $required) {
    if (-not (Test-Path $path)) {
        throw "Payload incomplete - missing $path. Re-run without -Skip* flags."
    }
}
if (-not $pgOk) {
    throw "Payload incomplete - missing postgres\bin\pg_ctl.exe (or pgsql\bin\pg_ctl.exe)"
}

Write-Host ""
Write-Host "Payload ready: $Payload"
Write-Host "Verified: python, postgres, backend, launch.bat"
$uiCheck = Join-Path $Payload "backend\frontend_dist\index.html"
if (Test-Path $uiCheck) {
    Write-Host "Verified: frontend_dist (UI will be at http://127.0.0.1:8000/)"
} else {
    Write-Host "WARNING: no frontend_dist - API-only until you rebuild without -SkipFrontend" -ForegroundColor Yellow
}
Write-Host "Next:"
Write-Host "  1. Open BeautyStore.iss in Inno Setup Compiler and Build"
Write-Host "  2. Test the generated Setup.exe on a clean Windows machine"
