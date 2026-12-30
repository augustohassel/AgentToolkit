@echo off
setlocal

for %%I in ("%~dp0.") do set "REPO_DIR=%%~fI"
set "LOCAL_SCRIPT=%REPO_DIR%\scripts\windows\Open-DevContainer.ps1"
set "CENTRAL_SCRIPT=%LOCALAPPDATA%\AgentToolkit\devcontainer\Open-DevContainer.ps1"
set "SCRIPT_PATH="

where pwsh.exe >nul 2>&1
if errorlevel 1 (
    echo No se encontro PowerShell 7 ^(pwsh.exe^) en el PATH.
    echo Instala PowerShell 7 y vuelve a intentarlo.
    set "EXIT_CODE=1"
    goto :finish
)

if exist "%LOCAL_SCRIPT%" (
    set "SCRIPT_PATH=%LOCAL_SCRIPT%"
) else if defined LOCALAPPDATA (
    if exist "%CENTRAL_SCRIPT%" set "SCRIPT_PATH=%CENTRAL_SCRIPT%"
)

if not defined SCRIPT_PATH (
    echo No se encontro el lanzador Open-DevContainer.ps1 en:
    echo   - "%LOCAL_SCRIPT%"
    if defined LOCALAPPDATA echo   - "%CENTRAL_SCRIPT%"
    echo Instalalo una vez desde AgentToolkit con:
    echo   pwsh -NoProfile -File scripts\windows\Install-DevContainerLauncher.ps1 -InstallCli
    set "EXIT_CODE=1"
    goto :finish
)

pwsh.exe -NoProfile -File "%SCRIPT_PATH%" -Project "%REPO_DIR%" -InstallExtensions -ApplyEditorSettings %*
set "EXIT_CODE=%ERRORLEVEL%"

:finish
if not "%EXIT_CODE%"=="0" (
    echo.
    echo Error al abrir el Dev Container ^(codigo %EXIT_CODE%^). Revisa los mensajes anteriores.
    set "LAUNCH_CMD=%CMDCMDLINE:"=%"
    if /i not "%LAUNCH_CMD:/c=%"=="%LAUNCH_CMD%" pause
)

endlocal & exit /b %EXIT_CODE%
