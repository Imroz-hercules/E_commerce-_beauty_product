# Full stop: API note + stop Postgres
# (API is usually stopped with Ctrl+C in the launch window.)

. (Join-Path $PSScriptRoot "_common.ps1")

Write-Host "Stopping BeautyStore portable services ..."
& (Join-Path $PSScriptRoot "stop-db.ps1")
Write-Host "Done."
