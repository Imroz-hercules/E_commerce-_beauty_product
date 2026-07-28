# Start portable PostgreSQL (initdb on first use).
# Dot-sourced helpers live in _common.ps1

. (Join-Path $PSScriptRoot "_common.ps1")

$Root = Get-InstallRoot
$PgBin = Get-PgBin -Root $Root
$DataDir = Get-DataDir -Root $Root
$LogsDir = Get-LogsDir -Root $Root
$Port = Get-PgPort
$Password = Get-PgPassword

Ensure-Directory $LogsDir
Ensure-Directory (Split-Path $DataDir -Parent)

$env:PGPASSWORD = $Password
$env:PGPORT = "$Port"
$env:Path = "$PgBin;" + $env:Path
$PgCtl = Join-Path $PgBin "pg_ctl.exe"
$InitDb = Join-Path $PgBin "initdb.exe"
$PostgresExe = Join-Path $PgBin "postgres.exe"

function Show-PgLogTail {
    param([string]$LogFile, [int]$Lines = 40)
    if (-not (Test-Path $LogFile)) {
        Write-Host "No postgres log yet at $LogFile"
        return
    }
    Write-Host "----- postgres.log (last $Lines lines) -----"
    Get-Content $LogFile -Tail $Lines -ErrorAction SilentlyContinue | ForEach-Object { Write-Host $_ }
    Write-Host "-------------------------------------------"
}

function Clear-StalePostmaster {
    param([string]$DataDir)
    $pidFile = Join-Path $DataDir "postmaster.pid"
    if (-not (Test-Path $pidFile)) { return }
    $lines = Get-Content $pidFile -ErrorAction SilentlyContinue
    $oldPid = 0
    if ($lines -and $lines.Count -ge 1) {
        [void][int]::TryParse(($lines[0] + "").Trim(), [ref]$oldPid)
    }
    if ($oldPid -gt 0) {
        $alive = Get-Process -Id $oldPid -ErrorAction SilentlyContinue
        if ($alive) { return }
    }
    Write-Host "Removing stale postmaster.pid ..."
    Remove-Item $pidFile -Force -ErrorAction SilentlyContinue
}

# Native pg_* tools write to stderr; do not treat that as a terminating PowerShell error.
$prevEap = $ErrorActionPreference
$ErrorActionPreference = "Continue"

try {
    $pgVersion = Join-Path $DataDir "PG_VERSION"

    # First launch: create cluster
    if (-not (Test-Path $pgVersion)) {
        Write-Host "Initializing PostgreSQL data directory: $DataDir"

        if (Test-Path $DataDir) {
            $leftover = Get-ChildItem -Path $DataDir -Force -ErrorAction SilentlyContinue
            if ($leftover) {
                throw "Data directory exists but is not a Postgres cluster: $DataDir"
            }
        } else {
            New-Item -ItemType Directory -Path $DataDir -Force | Out-Null
        }

        $pwFile = Join-Path $env:TEMP "beautystore-pg-pw.txt"
        Set-Content -Path $pwFile -Value $Password -NoNewline -Encoding ascii

        & $InitDb `
            -D $DataDir `
            -U postgres `
            -A password `
            -E UTF8 `
            --locale=C `
            --pwfile=$pwFile
        $initCode = $LASTEXITCODE
        Remove-Item $pwFile -Force -ErrorAction SilentlyContinue
        if ($initCode -ne 0) {
            throw "initdb failed with exit code $initCode"
        }

        # Localhost-only, password auth (bind 127.0.0.1 to avoid IPv6 localhost hangs)
        $hba = Join-Path $DataDir "pg_hba.conf"
        @(
            "# BeautyStore portable - localhost only"
            "host    all             all             127.0.0.1/32            scram-sha-256"
            "host    all             all             ::1/128                 scram-sha-256"
            "local   all             all                                     scram-sha-256"
        ) | Set-Content -Path $hba -Encoding ascii

        $conf = Join-Path $DataDir "postgresql.conf"
        $confText = Get-Content $conf -Raw
        $confText = $confText -replace "(?m)^#?listen_addresses\s*=\s*.*$", "listen_addresses = '127.0.0.1'"
        $confText = $confText -replace "(?m)^#?port\s*=\s*.*$", "port = $Port"
        $confText = $confText -replace "(?m)^#?password_encryption\s*=\s*.*$", "password_encryption = scram-sha-256"
        $confText = $confText -replace "(?m)^#?logging_collector\s*=\s*.*$", "logging_collector = off"
        Set-Content -Path $conf -Value $confText -Encoding ascii
    } else {
        # Existing cluster: force IPv4 bind (fixes some Windows hang / firewall cases)
        $conf = Join-Path $DataDir "postgresql.conf"
        if (Test-Path $conf) {
            $confText = Get-Content $conf -Raw
            $confText = $confText -replace "(?m)^#?listen_addresses\s*=\s*.*$", "listen_addresses = '127.0.0.1'"
            $confText = $confText -replace "(?m)^#?port\s*=\s*.*$", "port = $Port"
            Set-Content -Path $conf -Value $confText -Encoding ascii
        }
    }

    Clear-StalePostmaster -DataDir $DataDir

    # Already running?
    & $PgCtl -D $DataDir status 2>&1 | Out-Null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "PostgreSQL already running (data: $DataDir)"
        exit 0
    }

    $LogFile = Join-Path $LogsDir "postgres.log"
    Write-Host "Starting PostgreSQL on port $Port ..."
    Write-Host "  data: $DataDir"
    Write-Host "  log:  $LogFile"
    Write-Host "  If Windows Firewall asks, allow postgres.exe / pg_ctl.exe for private networks."

    if (Test-Path $LogFile) {
        Remove-Item $LogFile -Force -ErrorAction SilentlyContinue
    }

    # IMPORTANT: do not use "& pg_ctl ... 2>&1" in PowerShell.
    # Redirecting pg_ctl output makes PowerShell wait on child postgres.exe handles forever.
    $pgArgs = @(
        "-D", $DataDir,
        "-l", $LogFile,
        "-o", "-p $Port -h 127.0.0.1",
        "-W",
        "start"
    )
    $startProc = Start-Process -FilePath $PgCtl `
        -ArgumentList $pgArgs `
        -WorkingDirectory $PgBin `
        -WindowStyle Hidden `
        -PassThru `
        -Wait
    if ($null -eq $startProc -or $startProc.ExitCode -ne 0) {
        $code = if ($startProc) { $startProc.ExitCode } else { "unknown" }
        Show-PgLogTail -LogFile $LogFile
        throw "pg_ctl start failed with exit code $code - see $LogFile"
    }

    Write-Host "pg_ctl returned OK. Waiting for 127.0.0.1:$Port (up to 45s) ..."
    $deadline = (Get-Date).AddSeconds(45)
    $ready = $false
    while ((Get-Date) -lt $deadline) {
        # Prefer pg_isready when available
        $isReady = Join-Path $PgBin "pg_isready.exe"
        if (Test-Path $isReady) {
            & $isReady -h 127.0.0.1 -p $Port -U postgres -d postgres -t 1 2>&1 | Out-Null
            if ($LASTEXITCODE -eq 0) {
                $ready = $true
                break
            }
        } else {
            try {
                Wait-TcpPort -HostName "127.0.0.1" -Port $Port -TimeoutSeconds 2
                $ready = $true
                break
            } catch {
                # keep trying
            }
        }

        # Detect early crash
        $pgProc = Get-Process -Name "postgres" -ErrorAction SilentlyContinue |
            Where-Object { $_.Path -and $_.Path -like "$Root\postgres\*" }
        if (-not $pgProc) {
            Start-Sleep -Milliseconds 500
            $pgProc = Get-Process -Name "postgres" -ErrorAction SilentlyContinue |
                Where-Object { $_.Path -and $_.Path -like "$Root\postgres\*" }
            if (-not $pgProc -and (Test-Path $LogFile)) {
                $logTail = Get-Content $LogFile -Raw -ErrorAction SilentlyContinue
                if ($logTail -and $logTail.Length -gt 0) {
                    Show-PgLogTail -LogFile $LogFile
                    throw "postgres.exe exited during startup - see $LogFile (often missing VC++ Redistributable or port in use)"
                }
            }
        }

        Write-Host "  still waiting ..."
        Start-Sleep -Seconds 2
    }

    if (-not $ready) {
        Show-PgLogTail -LogFile $LogFile
        throw @"
Timed out waiting for PostgreSQL on 127.0.0.1:$Port

Check:
  1) logs\postgres.log
  2) Windows Firewall / antivirus popup (allow the app)
  3) Install 'Microsoft Visual C++ Redistributable (x64)' if postgres.exe fails to start
  4) Another program using port $Port
"@
    }
} finally {
    $ErrorActionPreference = $prevEap
}

Write-Host "PostgreSQL is ready on 127.0.0.1:$Port"
