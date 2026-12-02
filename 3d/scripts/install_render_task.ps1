# One-time setup: keeps the Blender render queue running in the background, even after Claude closes or the
# laptop restarts. Runs only for you, without admin rights, at logon and every 10 minutes it checks that the
# queue is alive (ensure_queue.ps1 starts it only if it is not already running).
# The queue itself protects the laptop: it waits for 2.3 GB free RAM, a GPU at 62 C or cooler and the charger
# plugged in; it stops Blender at once below 0.5 GB free RAM, at 87 C, or when the charger is unplugged.
#
# Install:   right-click this file > Run with PowerShell
# Remove:    Unregister-ScheduledTask -TaskName 'Resort render queue' -Confirm:$false
$me = "$env:USERDOMAIN\$env:USERNAME"
$a  = New-ScheduledTaskAction -Execute 'wscript.exe' -Argument '"D:\MyFuture\Resort\3d\scripts\ensure_queue.vbs"' -WorkingDirectory 'D:\MyFuture\Resort\3d'
$t1 = New-ScheduledTaskTrigger -AtLogOn -User $me
$t2 = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(1) -RepetitionInterval (New-TimeSpan -Minutes 10)
$s  = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable -MultipleInstances IgnoreNew -ExecutionTimeLimit (New-TimeSpan -Minutes 5)
$p  = New-ScheduledTaskPrincipal -UserId $me -LogonType Interactive -RunLevel Limited
Register-ScheduledTask -TaskName 'Resort render queue' -Force -Action $a -Trigger $t1, $t2 -Settings $s -Principal $p `
  -Description 'Keeps the Tropical Retreat Blender render queue running (pauses on low RAM, heat or battery).' | Out-Null
Write-Host "Installed: 'Resort render queue' checks every 10 minutes. You can close this window." -ForegroundColor Green
Start-Sleep -Seconds 6
