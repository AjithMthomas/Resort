# Safe background renderer for an 8 GB / GTX 1650 laptop.
#  - renders in small batches (each Blender run exits and frees its memory)
#  - low process priority + limited CPU threads, so the laptop stays responsive
#  - waits for free RAM / a cool GPU before each batch; aborts a batch if RAM or GPU temperature
#    crosses a danger line (prevents the freezes that forced power-button restarts)
#  - resume-safe: frames whose PNG already exists are skipped
param(
  [string]$Script = 'D:\MyFuture\Resort\3d\scripts\walk_cottage01.py',
  [string]$OutDir,
  [int]$Start = 1, [int]$End, [int]$Step = 3,
  [string]$Frames = '',                 # optional explicit list "240,300,400" (overrides Start/End/Step)
  [int]$Samples = 128, [string]$Res = '1920x1080', [int]$Pct = 100,
  [int]$Batch = 10, [int]$Threads = 4,
  [double]$MinFreeGBToStart = 2.5, [double]$AbortFreeGB = 0.8,
  [int]$MaxStartTemp = 72, [int]$AbortTemp = 85,
  [string]$Log = 'D:\MyFuture\Resort\3d\renders\guard.log',
  [string]$After = '',                  # optional command run when every frame exists
  [string]$Extra = ''                   # extra args for the Blender script, e.g. '--pool 0 --depth'
)
$blender = 'D:\Tools\blender-5.3.0-windows-x64\blender.exe'
function Log($m) { "$(Get-Date -Format 'dd HH:mm:ss')  $m" | Out-File $Log -Append -Encoding utf8 }
function FreeGB { [math]::Round((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory / 1MB, 2) }
function OnAC { try { $b = @(Get-CimInstance Win32_Battery -ErrorAction Stop); if (-not $b.Count) { return $true }; return ($b[0].BatteryStatus -ne 1) } catch { return $true } }   # 1 = running on battery
function GpuTemp { try { [int](& nvidia-smi --query-gpu=temperature.gpu --format=csv,noheader,nounits) } catch { 0 } }

New-Item -ItemType Directory -Force -Path $OutDir | Out-Null
# "-File" can deliver "240,300" as "240 300"; accept any separator (use ';' when launching)
if ($Frames) { $all = @($Frames -split '[^0-9]+' | Where-Object { $_ } | ForEach-Object { [int]$_ }) }
else { $all = for ($f = $Start; $f -le $End; $f += $Step) { $f } }
$rendered = $false
Log "guard start: $($all.Count) target frames ($($all[0])..$($all[-1])) -> $OutDir"

while ($true) {
  $pending = @($all | Where-Object { -not (Test-Path (Join-Path $OutDir ('{0:D4}.png' -f $_))) })
  if ($pending.Count -eq 0) { Log 'all frames done'; break }

  # wait for safe conditions
  $ramWait = 0
  while ((FreeGB) -lt $MinFreeGBToStart -or (GpuTemp) -gt $MaxStartTemp -or -not (OnAC)) {
    Log "waiting: free RAM $(FreeGB) GB, GPU $(GpuTemp) C, on charger: $(OnAC)"
    # short only of memory for 3 minutes: close Chrome / Edge if nothing important is open in them (every 15 min at most)
    if ((FreeGB) -lt $MinFreeGBToStart -and (GpuTemp) -le $MaxStartTemp -and (OnAC)) { $ramWait++ } else { $ramWait = 0 }
    if ($ramWait -eq 3 -or ($ramWait -gt 3 -and ($ramWait - 3) % 15 -eq 0)) {
      & powershell -NoProfile -ExecutionPolicy Bypass -File (Join-Path $PSScriptRoot 'free_browsers.ps1') -Log $Log
    }
    Start-Sleep -Seconds 60
  }

  $rendered = $true
  $todo = $pending | Select-Object -First $Batch
  Log "batch: $($todo -join ',')  (remaining $($pending.Count))  free $(FreeGB) GB, GPU $(GpuTemp) C"
  $bargs = @('-b', '--factory-startup', '-t', "$Threads", '-P', $Script, '--', '--engine', 'cycles',
            '--samples', "$Samples", '--res', $Res, '--pct', "$Pct", '--frames', ($todo -join ','), '--out', $OutDir) + @($Extra -split ' ' | Where-Object { $_ })
  $p = Start-Process -FilePath $blender -ArgumentList $bargs -WindowStyle Hidden -PassThru `
        -RedirectStandardOutput "$OutDir\..\guard_blender.log" -RedirectStandardError "$OutDir\..\guard_blender.err"
  try { $p.PriorityClass = 'BelowNormal' } catch {}

  $aborted = $false
  while (-not $p.HasExited) {
    Start-Sleep -Seconds 5
    $free = FreeGB; $t = GpuTemp
    if ($free -lt $AbortFreeGB -or $t -ge $AbortTemp -or -not (OnAC)) {
      Log "ABORT batch: free RAM $free GB, GPU $t C, on charger: $(OnAC) -> stopping Blender, cooling down"
      Stop-Process -Id $p.Id -Force -ErrorAction SilentlyContinue
      $aborted = $true
      break
    }
  }
  if ($aborted) { Start-Sleep -Seconds 180 } else { Start-Sleep -Seconds 20 }   # cool-down between batches
}

# the after-step (interpolate + encode) runs once per finished job; a restarted queue does not repeat it
$marker = Join-Path $OutDir '.after_done'
if ($After) {
  if (-not $rendered -and (Test-Path $marker)) { Log 'after-step already done' }
  else {
    Log "running after-step: $After"; Invoke-Expression $After *>> $Log
    if ($LASTEXITCODE -eq 0) { New-Item -ItemType File -Force $marker | Out-Null; Log 'after-step finished' }
    else { Log "after-step FAILED (exit $LASTEXITCODE)" }
  }
}

