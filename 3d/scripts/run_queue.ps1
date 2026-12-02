# Render queue: runs the jobs one after another through render_guard.ps1 (background, laptop-safe).
# Resume-safe: re-running skips every frame that already exists.
# one queue only: a second copy (scheduled task, watchdog) exits at once
$mutex = New-Object System.Threading.Mutex($false, 'Local\ResortRenderQueue')
if (-not $mutex.WaitOne(0)) { exit 0 }
$g   = 'D:\MyFuture\Resort\3d\scripts\render_guard.ps1'
$r   = 'D:\MyFuture\Resort\3d\renders\walk01'
$web = 'D:\MyFuture\Resort\web\public\journey'
$pw  = 'python -I D:\MyFuture\Resort\3d\scripts\produce_walk.py'
$log = 'D:\MyFuture\Resort\3d\renders\guard.log'
$safe = @('-MinFreeGBToStart', '2.3', '-AbortFreeGB', '0.5', '-MaxStartTemp', '70', '-AbortTemp', '87', '-Threads', '4')

function Job($name, [string[]]$jobArgs) {
  "$(Get-Date -Format 'dd HH:mm:ss')  ===== JOB $name =====" | Out-File $log -Append -Encoding utf8
  $s = $safe.Clone()
  if ($name -like '*depth*') { $s[1] = '1.8' }   # half-size depth frames need far less memory than the beauty frames
  & powershell -NoProfile -ExecutionPolicy Bypass -File $g @jobArgs @s
}

# 0. Night look check: five frames at half size, so the night sky and lights can be reviewed before the full run
Job 'night-spot' @('-OutDir', "$r\night_spot", '-Frames', '40,160,361,481,562', '-Res', '960x540', '-Samples', '64',
                   '-Batch', '5', '-Extra', '--night')

# 1. Tour A (pool: cottages 01 + 03) - rest of the production frames, then interpolate + encode
Job 'tourA' @('-OutDir', "$r\prod_v2", '-Start', '1', '-End', '777', '-Step', '3', '-Samples', '128', '-Batch', '16',
              '-After', "$pw $r\prod_v2 $web\cottage01 --factor 3 --quality 86 --widths 1920,1280,480 --cuts $r\cuts.txt")

# 1b. The fast moves (gaps where the view changes a lot between two renders) get their two in-between
#     frames rendered for real, because interpolation smears there. Then the video is rebuilt with them.
$hot = (Get-Content "$r\hot_extra.txt" -Raw).Trim()
Job 'tourA-extra' @('-OutDir', "$r\extra_A", '-Frames', $hot, '-Samples', '128', '-Batch', '16',
                    '-After', "$pw $r\prod_v2 $web\cottage01 --factor 3 --quality 86 --widths 1920,1280,480 --cuts $r\cuts.txt --extra $r\extra_A")

# 2. Tour A distance pass (web mist / rain), half resolution, a few seconds per frame
Job 'tourA-depth' @('-OutDir', "$r\depth_A", '-Start', '1', '-End', '777', '-Step', '3', '-Res', '960x540',
                    '-Batch', '40', '-Extra', '--depth',
                    '-After', "python -I D:\MyFuture\Resort\3d\scripts\encode_depth.py $r\depth_A $web\cottage01")

# 2b. Tour A at night (stars, moon, every light on) - a different light on every frame, so all of it renders
Job 'tourA-night' @('-OutDir', "$r\night_A", '-Start', '1', '-End', '777', '-Step', '3', '-Samples', '128', '-Batch', '16',
                    '-Extra', '--night')
Job 'tourA-night-extra' @('-OutDir', "$r\extra_night_A", '-Frames', $hot, '-Samples', '128', '-Batch', '16',
                    '-Extra', '--night',
                    '-After', "$pw $r\night_A $web\cottage01_night --factor 3 --quality 86 --widths 1920,1280,480 --cuts $r\cuts.txt --extra $r\extra_night_A")

# 3. Tour B (garden: cottages 02, 04, 05) differs from Tour A only in the rear yard: frames that cannot see
#    the yard (reuse_frames.py -> reuse_tourB.txt) are copied from Tour A instead of rendered
$reuseB = @(Get-Content "$r\reuse_tourB.txt" -ErrorAction SilentlyContinue | Where-Object { $_ } | ForEach-Object { [int]$_ })
function CopyReuse($from, $to) {
  New-Item -ItemType Directory -Force $to | Out-Null
  foreach ($f in $reuseB) {
    $src = "$from\{0:D4}.png" -f $f; $dst = "$to\{0:D4}.png" -f $f
    if ((Test-Path $src) -and -not (Test-Path $dst)) { Copy-Item $src $dst }
  }
}
CopyReuse "$r\prod_v2" "$r\tourB"
Job 'tourB' @('-OutDir', "$r\tourB", '-Start', '1', '-End', '777', '-Step', '3', '-Samples', '128', '-Batch', '16',
              '-Extra', '--pool 0')
Job 'tourB-extra' @('-OutDir', "$r\extra_B", '-Frames', $hot, '-Samples', '128', '-Batch', '16',
                    '-Extra', '--pool 0',
                    '-After', "$pw $r\tourB $web\cottage_garden --factor 3 --quality 86 --widths 1920,1280,480 --cuts $r\cuts.txt --extra $r\extra_B")

# 4. Tour B distance pass
Job 'tourB-depth' @('-OutDir', "$r\depth_B", '-Start', '1', '-End', '777', '-Step', '3', '-Res', '960x540',
                    '-Batch', '40', '-Extra', '--depth --pool 0',
                    '-After', "python -I D:\MyFuture\Resort\3d\scripts\encode_depth.py $r\depth_B $web\cottage_garden")

# 5. Tour B at night
CopyReuse "$r\night_A" "$r\night_B"   # the same yard-free frames, at night
Job 'tourB-night' @('-OutDir', "$r\night_B", '-Start', '1', '-End', '777', '-Step', '3', '-Samples', '128', '-Batch', '16',
                    '-Extra', '--night --pool 0')
Job 'tourB-night-extra' @('-OutDir', "$r\extra_night_B", '-Frames', $hot, '-Samples', '128', '-Batch', '16',
                    '-Extra', '--night --pool 0',
                    '-After', "$pw $r\night_B $web\cottage_garden_night --factor 3 --quality 86 --widths 1920,1280,480 --cuts $r\cuts.txt --extra $r\extra_night_B")

"$(Get-Date -Format 'dd HH:mm:ss')  ===== QUEUE FINISHED =====" | Out-File $log -Append -Encoding utf8
