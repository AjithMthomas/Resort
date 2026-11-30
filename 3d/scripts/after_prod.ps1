# Waits for the production Blender render to finish, then interpolates + encodes for the web.
param([int]$BlenderPid)
$log = 'D:\MyFuture\Resort\3d\renders\after_prod.log'
"waiting for PID $BlenderPid  $(Get-Date -Format 'HH:mm')" | Out-File $log -Encoding utf8
while (Get-Process -Id $BlenderPid -ErrorAction SilentlyContinue) { Start-Sleep -Seconds 30 }
"render finished $(Get-Date -Format 'HH:mm'); frames: $((Get-ChildItem 'D:\MyFuture\Resort\3d\renders\walk01\prod_1920\*.png').Count)" | Out-File $log -Append -Encoding utf8
& python -I 'D:\MyFuture\Resort\3d\scripts\produce_walk.py' 'D:\MyFuture\Resort\3d\renders\walk01\prod_1920' 'D:\MyFuture\Resort\web\public\journey\cottage01' --factor 3 --quality 86 --widths 1920,1280,480 *>> $log
"done $(Get-Date -Format 'HH:mm')" | Out-File $log -Append -Encoding utf8
