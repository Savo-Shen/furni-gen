param(
  [Parameter(Position = 0)]
  [ValidateSet("start", "stop", "restart", "status", "logs", "logs-back", "logs-front")]
  [string]$Command = "status"
)

$ErrorActionPreference = "Stop"

$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$RunDir = Join-Path $RootDir ".run"
$BackendDir = Join-Path $RootDir "backend"
$FrontendDir = Join-Path $RootDir "frontend-mobile"

$BackendPidFile = Join-Path $RunDir "backend.pid"
$FrontendPidFile = Join-Path $RunDir "frontend.pid"
$BackendLogFile = Join-Path $RunDir "backend.log"
$FrontendLogFile = Join-Path $RunDir "frontend.log"
$BackendPort = 8000

New-Item -ItemType Directory -Path $RunDir -Force | Out-Null

function Get-ManagedProcess {
  param([string]$PidFile)
  if (-not (Test-Path $PidFile)) { return $null }

  $pidText = (Get-Content -Path $PidFile -ErrorAction SilentlyContinue | Select-Object -First 1).Trim()
  if (-not $pidText) { return $null }

  $pidValue = 0
  if (-not [int]::TryParse($pidText, [ref]$pidValue)) { return $null }

  try {
    return Get-Process -Id $pidValue -ErrorAction Stop
  } catch {
    return $null
  }
}

function Get-BackendLaunchCommand {
  $uv = Get-Command uv -ErrorAction SilentlyContinue
  if ($uv) {
    return "uv run uvicorn src.server:app --host 127.0.0.1 --port 8000 --reload"
  }

  $venvPython = Join-Path $BackendDir ".venv\Scripts\python.exe"
  if (Test-Path $venvPython) {
    return ".\.venv\Scripts\python.exe -m uvicorn src.server:app --host 127.0.0.1 --port 8000 --reload"
  }

  return "python -m uvicorn src.server:app --host 127.0.0.1 --port 8000 --reload"
}

function Get-FrontendLaunchCommand {
  $pnpm = Get-Command pnpm -ErrorAction SilentlyContinue
  $pnpmLock = Join-Path $FrontendDir "pnpm-lock.yaml"
  if ($pnpm -and (Test-Path $pnpmLock)) {
    return "pnpm run dev:h5"
  }

  return "npm run dev:h5"
}

function Start-One {
  param(
    [string]$Name,
    [string]$PidFile,
    [string]$LogFile,
    [string]$WorkDir,
    [string]$LaunchCommand
  )

  $existing = Get-ManagedProcess -PidFile $PidFile
  if ($existing) {
    Write-Output "$Name already running (pid=$($existing.Id))"
    return
  }

  $escapedDir = $WorkDir.Replace("'", "''")
  $escapedLog = $LogFile.Replace("'", "''")
  $full = "Set-Location -LiteralPath '$escapedDir'; $LaunchCommand *>> '$escapedLog'"

  $proc = Start-Process -FilePath "powershell.exe" -ArgumentList @("-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", $full) -PassThru -WindowStyle Hidden
  Set-Content -Path $PidFile -Value $proc.Id -Encoding ascii
  Write-Output "$Name started (pid=$($proc.Id), log=$LogFile)"
}

function Stop-One {
  param(
    [string]$Name,
    [string]$PidFile
  )

  $proc = Get-ManagedProcess -PidFile $PidFile
  if (-not $proc) {
    if (Test-Path $PidFile) { Remove-Item -Path $PidFile -Force -ErrorAction SilentlyContinue }
    Write-Output "$Name not running"
    return
  }

  Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
  if (Test-Path $PidFile) { Remove-Item -Path $PidFile -Force -ErrorAction SilentlyContinue }
  Write-Output "$Name stopped"
}

function Stop-ByPort {
  param([int]$Port)

  $lines = netstat -ano -p tcp | Select-String -Pattern "LISTENING"
  $pids = @()

  foreach ($line in $lines) {
    $parts = ($line.ToString() -split "\s+") | Where-Object { $_ -ne "" }
    if ($parts.Count -lt 5) { continue }
    $localAddr = $parts[1]
    $pidValue = $parts[4]
    if ($localAddr -match ":$Port$" -and $pidValue -match "^\d+$") {
      $pids += [int]$pidValue
    }
  }

  $pids = $pids | Select-Object -Unique
  foreach ($pidItem in $pids) {
    Stop-Process -Id $pidItem -Force -ErrorAction SilentlyContinue
  }
}

function Status-One {
  param(
    [string]$Name,
    [string]$PidFile,
    [string]$LogFile
  )

  $proc = Get-ManagedProcess -PidFile $PidFile
  if ($proc) {
    Write-Output "$Name: running (pid=$($proc.Id), log=$LogFile)"
  } else {
    Write-Output "$Name: stopped"
  }
}

switch ($Command) {
  "start" {
    Start-One -Name "backend" -PidFile $BackendPidFile -LogFile $BackendLogFile -WorkDir $BackendDir -LaunchCommand (Get-BackendLaunchCommand)
    Start-One -Name "frontend-mobile" -PidFile $FrontendPidFile -LogFile $FrontendLogFile -WorkDir $FrontendDir -LaunchCommand (Get-FrontendLaunchCommand)
  }
  "stop" {
    Stop-One -Name "frontend-mobile" -PidFile $FrontendPidFile
    Stop-One -Name "backend" -PidFile $BackendPidFile
    Stop-ByPort -Port $BackendPort
  }
  "restart" {
    & $PSCommandPath stop
    & $PSCommandPath start
  }
  "status" {
    Status-One -Name "backend" -PidFile $BackendPidFile -LogFile $BackendLogFile
    Status-One -Name "frontend-mobile" -PidFile $FrontendPidFile -LogFile $FrontendLogFile
  }
  "logs" {
    if (-not (Test-Path $BackendLogFile)) { New-Item -Path $BackendLogFile -ItemType File -Force | Out-Null }
    if (-not (Test-Path $FrontendLogFile)) { New-Item -Path $FrontendLogFile -ItemType File -Force | Out-Null }
    Get-Content -Path $BackendLogFile, $FrontendLogFile -Wait -Tail 120
  }
  "logs-back" {
    if (-not (Test-Path $BackendLogFile)) { New-Item -Path $BackendLogFile -ItemType File -Force | Out-Null }
    Get-Content -Path $BackendLogFile -Wait -Tail 120
  }
  "logs-front" {
    if (-not (Test-Path $FrontendLogFile)) { New-Item -Path $FrontendLogFile -ItemType File -Force | Out-Null }
    Get-Content -Path $FrontendLogFile -Wait -Tail 120
  }
}
