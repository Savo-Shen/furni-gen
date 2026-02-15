@echo off
setlocal EnableExtensions EnableDelayedExpansion

set "ROOT_DIR=%~dp0"
if "%ROOT_DIR:~-1%"=="\" set "ROOT_DIR=%ROOT_DIR:~0,-1%"
set "NETWORK_ENV_FILE=%ROOT_DIR%\.network.env"

set "RUN_DIR=%ROOT_DIR%\.run"
set "BACKEND_DIR=%ROOT_DIR%\backend"
set "FRONTEND_DIR=%ROOT_DIR%\frontend-mobile"

set "BACKEND_PID_FILE=%RUN_DIR%\backend.pid"
set "FRONTEND_PID_FILE=%RUN_DIR%\frontend.pid"
set "BACKEND_LOG_FILE=%RUN_DIR%\backend.log"
set "FRONTEND_LOG_FILE=%RUN_DIR%\frontend.log"
set "LAN_HOST=127.0.0.1"
set "BACKEND_PORT=8000"
set "BACKEND_HOST=0.0.0.0"
set "HIDE_200_ACCESS_LOG=true"
if exist "%NETWORK_ENV_FILE%" (
  for /f "usebackq tokens=1,* delims==" %%A in (`findstr /R /V "^[ ]*# ^[ ]*$" "%NETWORK_ENV_FILE%"`) do (
    set "K=%%~A"
    set "V=%%~B"
    if /I "!K!"=="LAN_HOST" set "LAN_HOST=!V!"
    if /I "!K!"=="BACKEND_PORT" set "BACKEND_PORT=!V!"
    if /I "!K!"=="BACKEND_HOST" set "BACKEND_HOST=!V!"
    if /I "!K!"=="HIDE_200_ACCESS_LOG" set "HIDE_200_ACCESS_LOG=!V!"
    if /I "!K!"=="APP_BASE_URL" set "APP_BASE_URL=!V!"
    if /I "!K!"=="TARO_APP_API_BASE_URL" set "TARO_APP_API_BASE_URL=!V!"
  )
)
if "%APP_BASE_URL%"=="" set "APP_BASE_URL=http://%LAN_HOST%:%BACKEND_PORT%/"
if "%TARO_APP_API_BASE_URL%"=="" set "TARO_APP_API_BASE_URL=http://%LAN_HOST%:%BACKEND_PORT%"
set "FRONTEND_PORT_1=10086"
set "FRONTEND_PORT_2=10087"
set "FRONTEND_PORT_3=10088"
set "FRONTEND_PORT_4=10089"

if not exist "%RUN_DIR%" mkdir "%RUN_DIR%"

set "CMD=%~1"
if "%CMD%"=="" set "CMD=status"

if /I "%CMD%"=="start" goto :do_start
if /I "%CMD%"=="stop" goto :do_stop
if /I "%CMD%"=="restart" goto :do_restart
if /I "%CMD%"=="status" goto :do_status
if /I "%CMD%"=="logs" goto :do_logs
if /I "%CMD%"=="logs-back" goto :do_logs_back
if /I "%CMD%"=="logs-front" goto :do_logs_front
goto :usage

:usage
echo Usage: start.cmd ^<command^>
echo.
echo Commands:
echo   start      Start backend + frontend-mobile
echo   stop       Stop backend + frontend-mobile
echo   restart    Restart backend + frontend-mobile
echo   status     Show process status
echo   logs       Tail both logs
echo   logs-back  Tail backend log
echo   logs-front Tail frontend log
exit /b 1

:get_backend_launch
where uv >nul 2>nul
if not errorlevel 1 (
  set "BACKEND_LAUNCH=set APP_BASE_URL=%APP_BASE_URL% ^&^& set HIDE_200_ACCESS_LOG=%HIDE_200_ACCESS_LOG% ^&^& uv run uvicorn src.server:app --host %BACKEND_HOST% --port %BACKEND_PORT% --reload"
  goto :eof
)
if exist "%BACKEND_DIR%\.venv\Scripts\python.exe" (
  set "BACKEND_LAUNCH=set APP_BASE_URL=%APP_BASE_URL% ^&^& set HIDE_200_ACCESS_LOG=%HIDE_200_ACCESS_LOG% ^&^& .venv\Scripts\python.exe -m uvicorn src.server:app --host %BACKEND_HOST% --port %BACKEND_PORT% --reload"
  goto :eof
)
set "BACKEND_LAUNCH=set APP_BASE_URL=%APP_BASE_URL% ^&^& set HIDE_200_ACCESS_LOG=%HIDE_200_ACCESS_LOG% ^&^& python -m uvicorn src.server:app --host %BACKEND_HOST% --port %BACKEND_PORT% --reload"
goto :eof

:get_frontend_launch
where pnpm >nul 2>nul
if errorlevel 1 goto :fallback_npm
if exist "%FRONTEND_DIR%\pnpm-lock.yaml" (
  set "FRONTEND_LAUNCH=set TARO_APP_API_BASE_URL=%TARO_APP_API_BASE_URL% ^&^& pnpm run dev:h5 -- --host 0.0.0.0"
  goto :eof
)
:fallback_npm
set "FRONTEND_LAUNCH=set TARO_APP_API_BASE_URL=%TARO_APP_API_BASE_URL% ^&^& npm run dev:h5 -- --host 0.0.0.0"
goto :eof

:is_running
set "RUNNING=0"
set "PID_VALUE="
if not exist "%~1" goto :eof
set /p PID_VALUE=<"%~1"
if "%PID_VALUE%"=="" goto :eof
for /f "usebackq delims=" %%R in (`powershell -NoProfile -Command "$p='%PID_VALUE%'; if (-not [int]::TryParse($p,[ref]0)) { 'False' } else { [bool](Get-Process -Id [int]$p -ErrorAction SilentlyContinue) }"`) do set "PS_RESULT=%%R"
if /I "%PS_RESULT%"=="True" set "RUNNING=1"
goto :eof

:start_one
call :is_running "%~2"
if "%RUNNING%"=="1" (
  set /p PID_VALUE=<"%~2"
  echo %~1 already running ^(pid=%PID_VALUE%^)
  goto :eof
)

set "NAME=%~1"
set "PID_FILE=%~2"
set "LOG_FILE=%~3"
set "WORK_DIR=%~4"
set "LAUNCH_CMD=%~5"

set "PS_CMD=$wd='%WORK_DIR%'; $log='%LOG_FILE%'; $cmd='%LAUNCH_CMD%'; $args='/d /c cd /d ""' + $wd + '"" ^&^& ' + $cmd + ' >> ""' + $log + '"" 2^>^&1'; $p=Start-Process -FilePath 'cmd.exe' -ArgumentList $args -WindowStyle Hidden -PassThru; $p.Id"
for /f "usebackq delims=" %%P in (`powershell -NoProfile -Command "%PS_CMD%"`) do set "NEW_PID=%%P"

if "%NEW_PID%"=="" (
  echo %NAME% start failed
  goto :eof
)

> "%PID_FILE%" echo %NEW_PID%
echo %NAME% started ^(pid=%NEW_PID%, log=%LOG_FILE%^)
goto :eof

:stop_one
call :is_running "%~2"
if "%RUNNING%"=="0" (
  if exist "%~2" del /f /q "%~2" >nul 2>nul
  echo %~1 not running
  goto :eof
)

set /p PID_VALUE=<"%~2"
taskkill /PID %PID_VALUE% /T /F >nul 2>nul
if exist "%~2" del /f /q "%~2" >nul 2>nul
echo %~1 stopped
goto :eof

:stop_by_port
for /f "tokens=5" %%P in ('netstat -ano -p tcp ^| findstr /R /C:":%~1 .*LISTENING"') do (
  taskkill /PID %%P /T /F >nul 2>nul
)
goto :eof

:status_one
call :is_running "%~2"
if "%RUNNING%"=="1" (
  set /p PID_VALUE=<"%~2"
  echo %~1: running ^(pid=%PID_VALUE%, log=%~3^)
) else (
  echo %~1: stopped
)
goto :eof

:do_start
call :get_backend_launch
call :get_frontend_launch
call :start_one backend "%BACKEND_PID_FILE%" "%BACKEND_LOG_FILE%" "%BACKEND_DIR%" "%BACKEND_LAUNCH%"
call :start_one frontend-mobile "%FRONTEND_PID_FILE%" "%FRONTEND_LOG_FILE%" "%FRONTEND_DIR%" "%FRONTEND_LAUNCH%"
exit /b 0

:do_stop
call :stop_one frontend-mobile "%FRONTEND_PID_FILE%"
call :stop_by_port %FRONTEND_PORT_1%
call :stop_by_port %FRONTEND_PORT_2%
call :stop_by_port %FRONTEND_PORT_3%
call :stop_by_port %FRONTEND_PORT_4%
call :stop_one backend "%BACKEND_PID_FILE%"
call :stop_by_port %BACKEND_PORT%
exit /b 0

:do_restart
call "%~f0" stop
call "%~f0" start
exit /b 0

:do_status
call :status_one backend "%BACKEND_PID_FILE%" "%BACKEND_LOG_FILE%"
call :status_one frontend-mobile "%FRONTEND_PID_FILE%" "%FRONTEND_LOG_FILE%"
exit /b 0

:do_logs
if not exist "%BACKEND_LOG_FILE%" type nul > "%BACKEND_LOG_FILE%"
if not exist "%FRONTEND_LOG_FILE%" type nul > "%FRONTEND_LOG_FILE%"
powershell -NoProfile -Command "Get-Content -Path '%BACKEND_LOG_FILE%','%FRONTEND_LOG_FILE%' -Wait -Tail 120"
exit /b 0

:do_logs_back
if not exist "%BACKEND_LOG_FILE%" type nul > "%BACKEND_LOG_FILE%"
powershell -NoProfile -Command "Get-Content -Path '%BACKEND_LOG_FILE%' -Wait -Tail 120"
exit /b 0

:do_logs_front
if not exist "%FRONTEND_LOG_FILE%" type nul > "%FRONTEND_LOG_FILE%"
powershell -NoProfile -Command "Get-Content -Path '%FRONTEND_LOG_FILE%' -Wait -Tail 120"
exit /b 0
