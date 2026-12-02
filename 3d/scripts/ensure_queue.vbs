' Runs ensure_queue.ps1 with no window at all (a plain powershell task would flash a console every 10 minutes).
CreateObject("WScript.Shell").Run "powershell.exe -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File ""D:\MyFuture\Resort\3d\scripts\ensure_queue.ps1""", 0, False
