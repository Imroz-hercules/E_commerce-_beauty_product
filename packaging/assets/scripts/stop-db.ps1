# Stop portable PostgreSQL.

. (Join-Path $PSScriptRoot "_common.ps1")

$Root = Get-InstallRoot
$PgBin = Get-PgBin -Root $Root
$DataDir = Get-DataDir -Root $Root
$PgCtl = Join-Path $PgBin "pg_ctl.exe"

if (-not (Test-Path (Join-Path $DataDir "PG_VERSION"))) {
    Write-Host "No PostgreSQL data directory - nothing to stop."
    exit 0
}

Write-Host "Stopping PostgreSQL ..."
& $PgCtl -D $DataDir stop -m fast
if ($LASTEXITCODE -ne 0) {
    Write-Host "pg_ctl stop returned $LASTEXITCODE (may already be stopped)"
} else {
    Write-Host "PostgreSQL stopped."
}
