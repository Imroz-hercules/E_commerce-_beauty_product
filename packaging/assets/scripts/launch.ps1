# Launch BeautyStore portable stack: Postgres -> first-run -> API

param(
    [switch]$NoBrowser,
    [int]$ApiPort = 8000
)

. (Join-Path $PSScriptRoot "_common.ps1")

$Root = Get-InstallRoot
$Backend = Get-BackendDir -Root $Root
$Python = Get-PythonExe -Root $Root
$LogsDir = Get-LogsDir -Root $Root

# Never import packages from the customer's %APPDATA%\Python
$env:PYTHONNOUSERSITE = "1"

Ensure-Directory $LogsDir
Ensure-Directory (Join-Path $Backend "uploads")

# Start database
& (Join-Path $PSScriptRoot "start-db.ps1")
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

# Bootstrap schema / admin on first launch
& (Join-Path $PSScriptRoot "first-run.ps1")
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

$ApiLog = Join-Path $LogsDir "api.log"

function Stop-ListenersOnPort {
    param([int]$Port)
    try {
        $pids = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue |
            Select-Object -ExpandProperty OwningProcess -Unique
        foreach ($procId in $pids) {
            if (-not $procId -or $procId -eq 0) { continue }
            $proc = Get-Process -Id $procId -ErrorAction SilentlyContinue
            if ($null -eq $proc) { continue }
            Write-Host "Port $Port is in use by PID $procId ($($proc.ProcessName)) - stopping it ..."
            Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue
        }
        Start-Sleep -Milliseconds 800
    } catch {
        # Get-NetTCPConnection may be unavailable; ignore and let uvicorn report bind errors
    }
}

Stop-ListenersOnPort -Port $ApiPort

Write-Host "Starting API on http://127.0.0.1:$ApiPort ..."
Write-Host "Docs: http://127.0.0.1:$ApiPort/api/docs"
Write-Host "Health: http://127.0.0.1:$ApiPort/health"
Write-Host "Logs: $ApiLog"
Write-Host "Press Ctrl+C to stop the API (then run stop.bat to stop Postgres)."
Write-Host "Note: open http://127.0.0.1:$ApiPort/ for the store UI (or /api/docs for Swagger)"

Push-Location $Backend
try {
    $uiIndex = Join-Path $Backend "frontend_dist\index.html"
    $openUrl = if (Test-Path $uiIndex) {
        "http://127.0.0.1:$ApiPort/"
    } else {
        "http://127.0.0.1:$ApiPort/api/docs"
    }
    if (-not $NoBrowser) {
        Start-Process $openUrl
    }

    # uvicorn logs INFO to stderr; with $ErrorActionPreference=Stop that becomes a
    # terminating NativeCommandError. Keep Continue while the server runs.
    $prevEap = $ErrorActionPreference
    $ErrorActionPreference = "Continue"
    try {
        if (Test-Path $ApiLog) {
            Remove-Item $ApiLog -Force -ErrorAction SilentlyContinue
        }

        & $Python -m uvicorn app.main:app --host 127.0.0.1 --port $ApiPort *>&1 |
            ForEach-Object {
                $line = "$_"
                Write-Host $line
                Add-Content -Path $ApiLog -Value $line -Encoding utf8
            }

        if ($LASTEXITCODE -ne 0 -and $null -ne $LASTEXITCODE) {
            throw "uvicorn exited with code $LASTEXITCODE - see $ApiLog"
        }
    } finally {
        $ErrorActionPreference = $prevEap
    }
} finally {
    Pop-Location
}
