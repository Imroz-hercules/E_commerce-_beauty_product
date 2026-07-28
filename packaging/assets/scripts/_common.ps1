# Shared path helpers for BeautyStore portable scripts.
# Dot-source from other scripts in this folder.

$ErrorActionPreference = "Stop"

function Get-InstallRoot {
    # scripts/ lives under {app}\scripts -> install root is parent
    return (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
}

function Get-PythonExe {
    param([string]$Root)
    $candidates = @(
        (Join-Path $Root "python\python.exe"),
        (Join-Path $Root "backend\.venv\Scripts\python.exe")
    )
    foreach ($path in $candidates) {
        if (Test-Path $path) { return $path }
    }
    throw "Portable Python not found under $Root\python\python.exe"
}

function Get-PgBin {
    param([string]$Root)
    $candidates = @(
        (Join-Path $Root "postgres\bin"),
        (Join-Path $Root "pgsql\bin")
    )
    foreach ($bin in $candidates) {
        if (Test-Path (Join-Path $bin "pg_ctl.exe")) {
            return $bin
        }
    }
    throw "Portable PostgreSQL not found under $Root\postgres\bin or $Root\pgsql\bin"
}

function Get-DataDir {
    param([string]$Root)
    return (Join-Path $Root "data\postgres")
}

function Get-LogsDir {
    param([string]$Root)
    return (Join-Path $Root "logs")
}

function Get-BackendDir {
    param([string]$Root)
    return (Join-Path $Root "backend")
}

function Get-PgPort {
    # Keep in sync with assets/env.portable.example
    # Use 55432 so we do not clash with a system Postgres on 5432/5435.
    return 55432
}

function Get-PgPassword {
    return "BeautyStore_Local_ChangeMe"
}

function Ensure-Directory {
    param([string]$Path)
    if (-not (Test-Path $Path)) {
        New-Item -ItemType Directory -Path $Path -Force | Out-Null
    }
}

function Wait-TcpPort {
    param(
        [string]$HostName = "127.0.0.1",
        [int]$Port,
        [int]$TimeoutSeconds = 60
    )
    $deadline = (Get-Date).AddSeconds($TimeoutSeconds)
    while ((Get-Date) -lt $deadline) {
        $client = $null
        try {
            $client = New-Object System.Net.Sockets.TcpClient
            $client.ReceiveTimeout = 1000
            $client.SendTimeout = 1000
            $client.Connect($HostName, $Port)
            if ($client.Connected) {
                return
            }
        } catch {
            # not ready yet
        } finally {
            if ($null -ne $client) {
                try { $client.Close() } catch { }
            }
        }
        Start-Sleep -Milliseconds 400
    }
    throw "Timed out waiting for ${HostName}:${Port}"
}
