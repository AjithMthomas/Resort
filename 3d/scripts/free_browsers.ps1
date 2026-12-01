# Frees memory for the render by closing Chrome / Edge, but only when nothing important is running in them.
# Called by render_guard.ps1 when a batch has waited for RAM for a while (the user asked for this on 1 Dec 2026).
#  - a browser with no window (left running in the background) is always closed
#  - a browser with windows is closed only when:
#      no window title looks important (a call or meeting, an upload or download, a payment, a form or document
#      being edited, WhatsApp), no download is in progress, and the user is not using it right now
#      (it is not the window in front, or the laptop has been idle for 5 minutes)
#  - windows are closed politely first (the browser saves its tabs and offers to restore them), then forced
# Prints one line per decision; returns nothing else.
param([string]$Log = 'D:\MyFuture\Resort\3d\renders\guard.log', [int]$IdleMinutes = 5)
function Log($m) { "$(Get-Date -Format 'dd HH:mm:ss')  free_browsers: $m" | Out-File $Log -Append -Encoding utf8 }

Add-Type @'
using System; using System.Text; using System.Collections.Generic; using System.Runtime.InteropServices;
public static class Win {
  delegate bool EnumProc(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] static extern bool EnumWindows(EnumProc f, IntPtr l);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [StructLayout(LayoutKind.Sequential)] struct LII { public uint cb; public uint t; }
  [DllImport("user32.dll")] static extern bool GetLastInputInfo(ref LII i);
  public static double IdleSeconds() { var i = new LII(); i.cb = 8; GetLastInputInfo(ref i); return ((uint)Environment.TickCount - i.t) / 1000.0; }
  public static uint PidOf(IntPtr h) { uint p; GetWindowThreadProcessId(h, out p); return p; }
  public static List<string> Titles(HashSet<uint> pids) {
    var r = new List<string>();
    EnumWindows((h, l) => { uint p; GetWindowThreadProcessId(h, out p);
      if (pids.Contains(p) && IsWindowVisible(h)) { var s = new StringBuilder(512); GetWindowText(h, s, 512); if (s.Length > 0) r.Add(s.ToString()); }
      return true; }, IntPtr.Zero);
    return r;
  }
}
'@

$important = 'meet\.google|Google Meet|Zoom|Teams|Webex|Skype|call|calling|meeting|upload|download|record|live|stream|' +
             'checkout|payment|pay |bank|UPI|Razorpay|PayPal|Google Docs|Google Sheets|Google Slides|Google Forms|' +
             'compose|draft|unsaved|editing|WhatsApp|Claude|claude\.ai|localhost'
$downloading = @(Get-ChildItem "$env:USERPROFILE\Downloads" -Include '*.crdownload', '*.partial' -Recurse -ErrorAction SilentlyContinue).Count -gt 0
$idle = [Win]::IdleSeconds()
$fgPid = [Win]::PidOf([Win]::GetForegroundWindow())

foreach ($name in 'chrome', 'msedge') {
  $procs = @(Get-Process $name -ErrorAction SilentlyContinue)
  if (-not $procs) { continue }
  $pids = New-Object 'System.Collections.Generic.HashSet[uint32]'
  foreach ($p in $procs) { [void]$pids.Add([uint32]$p.Id) }
  $titles = @([Win]::Titles($pids) | Where-Object { $_ -notmatch '^(Default IME|MSCTFIME UI)$' })
  $mb = [int](($procs | Measure-Object WorkingSet64 -Sum).Sum / 1MB)

  if ($titles.Count -gt 0) {
    $hit = $titles | Where-Object { $_ -match $important } | Select-Object -First 1
    if ($hit) { Log "keeping $name ($mb MB): '$hit' looks important"; continue }
    if ($downloading) { Log "keeping $name ($mb MB): a download is in progress"; continue }
    if ($pids.Contains([uint32]$fgPid) -and $idle -lt $IdleMinutes * 60) { Log "keeping $name ($mb MB): in use right now"; continue }
    foreach ($p in $procs) { if ($p.MainWindowHandle -ne 0) { [void]$p.CloseMainWindow() } }
    Start-Sleep -Seconds 8
  }
  $left = @(Get-Process $name -ErrorAction SilentlyContinue)
  if ($left) { $left | Stop-Process -Force -ErrorAction SilentlyContinue }
  Log "closed $name ($mb MB, windows: $($titles.Count)) to free memory for the render"
}
