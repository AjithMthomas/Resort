# Keeps the render queue alive (run by the "Resort render queue" scheduled task at logon and every 10 minutes).
#  - one queue only: does nothing when run_queue.ps1 is already running
#  - a Blender left behind by a stopped guard renders with nobody watching RAM or heat: it is stopped first
#    (frames are resume-safe, so nothing finished is lost)
#  - stops for good once the queue has logged QUEUE FINISHED (delete renders\queue.finished to allow a rerun)
$root  = 'D:\MyFuture\Resort\3d'
$log   = "$root\renders\guard.log"
$done  = "$root\renders\queue.finished"
if (Test-Path $done) { exit 0 }
if ((Test-Path $log) -and (Select-String -Path $log -Pattern 'QUEUE FINISHED' -SimpleMatch -Quiet)) {
  New-Item -ItemType File -Force $done | Out-Null; exit 0
}

$ps = @(Get-CimInstance Win32_Process -Filter "Name='powershell.exe'")
if ($ps | Where-Object { $_.CommandLine -match 'run_queue\.ps1' }) { exit 0 }

$guards = @($ps | Where-Object { $_.CommandLine -match 'render_guard\.ps1' })
foreach ($g in $guards) { Stop-Process -Id $g.ProcessId -Force -ErrorAction SilentlyContinue }
Get-Process blender -ErrorAction SilentlyContinue | Where-Object { $_.Path -like 'D:\Tools\blender-*' } |
  Stop-Process -Force -ErrorAction SilentlyContinue

"$(Get-Date -Format 'dd HH:mm:ss')  ensure_queue: queue was not running -> starting it" | Out-File $log -Append -Encoding utf8
Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{
  CommandLine = "powershell.exe -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File $root\scripts\run_queue.ps1"
  CurrentDirectory = $root
} | Out-Null
