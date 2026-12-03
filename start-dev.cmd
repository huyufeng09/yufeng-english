@echo off
pushd "%~dp0"

where pnpm >nul 2>nul
if errorlevel 1 (
  echo pnpm was not found. Please install Node.js 22+ and pnpm 11 first.
  pause
  popd
  exit /b 1
)

call pnpm dev -- --host 127.0.0.1 --port 5173

popd
