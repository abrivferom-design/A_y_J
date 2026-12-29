@echo off
cd /d "%~dp0"
py -3 -V >nul 2>&1
if errorlevel 1 (
  python servidor.py
) else (
  py -3 servidor.py
)
if errorlevel 1 pause
