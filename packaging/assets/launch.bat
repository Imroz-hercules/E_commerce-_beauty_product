@echo off
setlocal
cd /d "%~dp0"

REM BeautyStore portable launcher
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\launch.ps1" %*
set EXITCODE=%ERRORLEVEL%
if not "%EXITCODE%"=="0" (
  echo.
  echo API exited with code %EXITCODE%. If it failed at startup, see logs\api.log
  pause
  exit /b %EXITCODE%
)
