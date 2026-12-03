# Builds the short looping videos for the "Our Workspaces" cards and the "Our Features" background.
# Every clip is cropped clear of the generator's black bars and watermarks, has no audio,
# and loops seamlessly: the first 1.5s is moved to the end behind a 1s crossfade, so the loop
# point joins two consecutive frames of the same shot.
# Card clips: 640x480 (4:3, matches the card image box). Features background: 960x540.
# Requires ffmpeg (winget install Gyan.FFmpeg). Run build-hero-video.ps1 first (clips\ folder).

$ErrorActionPreference = "Stop"
$ROOT  = "C:\Users\USER\OneDrive\Desktop\lp one"
$DL    = "C:\Users\USER\Downloads"
$VID   = "$ROOT\rebuild\assets\video"
$CARDS = "$VID\cards"
New-Item -ItemType Directory -Force $CARDS | Out-Null

$ffmpeg = (Get-Command ffmpeg -ErrorAction SilentlyContinue).Source
if (-not $ffmpeg) {
    $ffmpeg = Get-ChildItem "$env:LOCALAPPDATA\Microsoft\WinGet\Packages\Gyan.FFmpeg*\ffmpeg-*\bin\ffmpeg.exe" | Select-Object -First 1 -ExpandProperty FullName
}
if (-not $ffmpeg) { throw "ffmpeg not found - run: winget install Gyan.FFmpeg" }

$norm = "setsar=1,fps=24,format=yuv420p,setpts=PTS-STARTPTS"
$enc  = @("-c:v","libx264","-preset","slow","-profile:v","high","-pix_fmt","yuv420p","-g","48","-movflags","+faststart","-an")

# Seamless loop of $frames frames starting at $start: body = [start+36 .. start+frames), tail = first 36 frames
function Build-Loop {
    param([string]$Src, [string]$Prep, [int]$Start, [int]$Frames, [string]$Size, [int]$Crf, [string]$Out)
    $head = 36                                   # 1.5s
    $bodyLen = ($Frames - $head) / 24
    $off = [math]::Round($bodyLen - 1, 4).ToString([Globalization.CultureInfo]::InvariantCulture)
    $g = "[0:v]trim=start_frame=$($Start + $head):end_frame=$($Start + $Frames),$Prep,scale=$Size`:flags=lanczos,$norm[b];" +
         "[0:v]trim=start_frame=$Start`:end_frame=$($Start + $head),$Prep,scale=$Size`:flags=lanczos,$norm[h];" +
         "[b][h]xfade=transition=fade:duration=1:offset=$off,format=yuv420p[v]"
    & $ffmpeg -hide_banner -loglevel error -y -i $Src -filter_complex $g -map "[v]" -crf $Crf @enc $Out
    "  {0,-26} {1,5} KB" -f (Split-Path $Out -Leaf), [math]::Round((Get-Item $Out).Length / 1KB)
}

Write-Output "== Workspace cards (640x480, ~5s loops)"
# crops are in each source's own pixels and keep 4:3; comments give what they avoid
Build-Loop "$DL\front view.mp4"                                  "crop=640:480:367:120"   0  144 "640:480" 27 "$CARDS\virtual-offices.mp4"   # letterbox strip, logo centred, sparkle at x~1260
Build-Loop "$DL\cinematic_video_shot-clip-1_e04e5152.mp4"       "crop=906:680:187:0"     20 144 "640:480" 27 "$CARDS\private-offices.mp4"  # private cabin; opening side bars; watermark y>692
Build-Loop "$ROOT\Create_website_hero_video_banner_189fd1c0.mp4" "crop=800:600:240:60"    0  144 "640:480" 27 "$CARDS\dedicated-desk.mp4"    # top/bottom bars y<56 / y>664
Build-Loop "$ROOT\Convert_images_to_banner_video_5560b8f0.mp4"  "crop=960:720:160:0"     0  144 "640:480" 27 "$CARDS\flexi-desk.mp4"        # shared window desk; side bars x<100 / x>1180 (watermark in bar)
Build-Loop "$DL\Website_hero_video_move-clip-1_02a307f7.mp4"     "crop=480:360:80:0"      0  144 "640:480" 27 "$CARDS\remote-desk.mp4"       # 640x360 source; sparkle at x>562 cut off
Build-Loop "$DL\cinematic_video_shot-clip-1_00689499.mp4"        "crop=880:660:100:40"    40 144 "640:480" 27 "$CARDS\conference-rooms.mp4"  # real conference room (later stretch than the day-pass tile); inside side bars, left of the person (x>1000)

# day passes
Build-Loop "$DL\cinematic_video_shot-clip-1_ad554af9.mp4"        "crop=906:680:187:0"     9  144 "640:480" 27 "$CARDS\day-pass.mp4"               # pantry; opening side bars; watermark y>692
Build-Loop "$DL\cinematic_video_shot-clip-1_00689499.mp4"        "crop=880:660:100:40"    0  144 "640:480" 27 "$CARDS\conference-day-pass.mp4"    # real conference room; inside side bars, left of the person on the sofa (x>1000)

Write-Output "== Card posters (first frame, replaces nothing - used while the clip loads)"
Get-ChildItem "$CARDS\*.mp4" | ForEach-Object {
    & $ffmpeg -hide_banner -loglevel error -y -i $_.FullName -frames:v 1 -q:v 4 ($_.FullName -replace '\.mp4$', '.jpg')
}

Write-Output "== Features background (960x540): coffee machine -> pantry -> private cabin, seamless"
$p = "$VID\clips\coffee-machine.mp4"; $l = "$VID\clips\pantry.mp4"; $m = "$VID\clips\private-cabin.mp4"
# coffee machine from 1.5s, pantry, private cabin, then coffee machine's first 1.5s (loop point = consecutive frames)
$segs = @(140, 168, 160, 36)
$o = @(); $len = $segs[0] / 24
for ($i = 1; $i -lt $segs.Count; $i++) { $o += [math]::Round($len - 1, 4).ToString([Globalization.CultureInfo]::InvariantCulture); $len += $segs[$i] / 24 - 1 }
$sc = "scale=960:540:flags=lanczos,$norm"
$g = "[0:v]trim=start_frame=36:end_frame=176,$sc[p2];[1:v]trim=end_frame=168,$sc[l];[2:v]trim=end_frame=160,$sc[m];[0:v]trim=end_frame=36,$sc[p1];" +
     "[p2][l]xfade=transition=fade:duration=1:offset=$($o[0])[x1];[x1][m]xfade=transition=fade:duration=1:offset=$($o[1])[x2];" +
     "[x2][p1]xfade=transition=fade:duration=1:offset=$($o[2]),format=yuv420p[v]"
& $ffmpeg -hide_banner -loglevel error -y -i $p -i $l -i $m -filter_complex $g -map "[v]" -crf 28 @enc "$VID\features-bg.mp4"
& $ffmpeg -hide_banner -loglevel error -y -i "$VID\features-bg.mp4" -frames:v 1 -q:v 5 "$VID\features-bg.jpg"
"  {0,-26} {1,5} KB  ({2}s)" -f "features-bg.mp4", [math]::Round((Get-Item "$VID\features-bg.mp4").Length / 1KB), [math]::Round($len, 2)

Write-Output "== Conference band background (960x540)"
# real conference room: 16:9 window inside the side bars, left of the person on the sofa (x>1000)
Build-Loop "$DL\cinematic_video_shot-clip-1_00689499.mp4" "crop=890:500:100:200,cas=strength=0.4" 0 168 "960:540" 28 "$VID\conference-bg.mp4"
& $ffmpeg -hide_banner -loglevel error -y -i "$VID\conference-bg.mp4" -frames:v 1 -q:v 5 "$VID\conference-bg.jpg"

Write-Output "== Welcome section (portrait 480x600): pantry"
# 4:5 window from the pantry clip, left of the watermark (x>1250) and above it (y>692)
Build-Loop "$DL\cinematic_video_shot-clip-1_ad554af9.mp4" "crop=552:690:364:0" 9 168 "480:600" 27 "$VID\welcome.mp4"
& $ffmpeg -hide_banner -loglevel error -y -i "$VID\welcome.mp4" -frames:v 1 -q:v 4 "$VID\welcome.jpg"

Write-Output "== Join band background (960x540): logo wall"
Build-Loop "$DL\front view.mp4" "crop=854:480:213:120" 0 168 "960:540" 28 "$VID\join-bg.mp4"
& $ffmpeg -hide_banner -loglevel error -y -i "$VID\join-bg.mp4" -frames:v 1 -q:v 5 "$VID\join-bg.jpg"

Write-Output "== Inner page heroes (1280x720 seamless loops)"
$PAGES = "$VID\pages"
New-Item -ItemType Directory -Force $PAGES | Out-Null
$up = "delogo=x=562:y=283:w=36:h=34,unsharp=5:5:0.6:5:5:0.0"
Build-Loop "$DL\front view.mp4"                                  "crop=854:480:106:120"   0  168 "1280:720" 26 "$PAGES\virtual-offices.mp4"   # logo on the right half
Build-Loop "$DL\cinematic_video_shot-clip-1_e04e5152.mp4"        "crop=1216:684:0:0"      20 168 "1280:720" 26 "$PAGES\private-offices.mp4"   # private cabin
Build-Loop "$ROOT\Create_website_hero_video_banner_189fd1c0.mp4" "crop=1080:608:100:56"   0  168 "1280:720" 26 "$PAGES\dedicated-desk.mp4"    # inside the top/bottom bars
Build-Loop "$ROOT\Convert_images_to_banner_video_5560b8f0.mp4"   "crop=1080:608:100:56"   0  168 "1280:720" 26 "$PAGES\flexi-desk.mp4"        # inside the side bars
Build-Loop "$DL\Website_hero_video_move-clip-1_02a307f7.mp4"     $up                      0  168 "1280:720" 26 "$PAGES\remote-desk.mp4"       # corridor, sparkle painted out
Build-Loop "$DL\cinematic_video_shot-clip-1_00689499.mp4"        "crop=890:500:100:200,cas=strength=0.4" 22 168 "1280:720" 26 "$PAGES\conference-rooms.mp4"  # real conference room (slightly later start than the day-pass page)
Build-Loop "$DL\cinematic_video_shot-clip-1_ad554af9.mp4"        "crop=1216:684:0:0"      9  168 "1280:720" 26 "$PAGES\day-pass.mp4"          # pantry
Build-Loop "$DL\cinematic_video_shot-clip-1_00689499.mp4"        "crop=890:500:100:200,cas=strength=0.4" 0 168 "1280:720" 26 "$PAGES\conference-day-pass.mp4"  # real conference room, person framed out
Get-ChildItem "$PAGES\*.mp4" | ForEach-Object {
    & $ffmpeg -hide_banner -loglevel error -y -i $_.FullName -frames:v 1 -q:v 4 ($_.FullName -replace '\.mp4$', '.jpg')
}
Write-Output "Done."
