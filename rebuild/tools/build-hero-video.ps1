# Builds the homepage hero video from the generated clips in Downloads.
#   - logo-wall clip (front view) is letterboxed to a 1280x484 strip: takes an 854x480 window
#     (cuts the bars, the "Veo" mark in the bottom bar and a sparkle mark at the right edge)
#     and scales it to 1280x720 with light sharpening
#   - trims the black side-bars the generator puts on the first frames (b, c, d)
#   - crops 5% off the right + bottom edge to remove the "Veo" watermark (b, c, d), keeps 16:9
#   - paints out the small sparkle watermark on the corridor clip (a), then upscales it
#     from 640x360 to 1280x720 with light sharpening
#   - joins the hero clips with 1s crossfades into ONE seamless loop:
#       logo wall(rest) -> corridor -> pantry -> private cabin -> conference room -> logo wall(first 2s)
#     (the coffee-machine clip is deliberately NOT in the hero)
#     the loop point falls between logo wall(first 2s) and logo wall(rest), which are consecutive
#     frames of the same shot, so the browser's native loop shows no jump
#   - drops audio, encodes web-friendly H.264 (+faststart), writes a poster JPG
# Also exports each cleaned clip on its own to rebuild\assets\video\clips\ for reuse.
# Requires ffmpeg (winget install Gyan.FFmpeg).

$ErrorActionPreference = "Stop"
$DL  = "C:\Users\USER\Downloads"
$OUT = "C:\Users\USER\OneDrive\Desktop\lp one\rebuild\assets\video"
$CLIPS = Join-Path $OUT "clips"
New-Item -ItemType Directory -Force $CLIPS | Out-Null

$ffmpeg = (Get-Command ffmpeg -ErrorAction SilentlyContinue).Source
if (-not $ffmpeg) {
    $ffmpeg = Get-ChildItem "$env:LOCALAPPDATA\Microsoft\WinGet\Packages\Gyan.FFmpeg*\ffmpeg-*\bin\ffmpeg.exe" | Select-Object -First 1 -ExpandProperty FullName
}
if (-not $ffmpeg) { throw "ffmpeg not found - run: winget install Gyan.FFmpeg" }

$a = "$DL\Website_hero_video_move-clip-1_02a307f7.mp4"   # corridor walk-through (640x360)
$b = "$DL\cinematic_video_shot-clip-1_109525cc.mp4"      # coffee machine (not used in the hero)
$c = "$DL\cinematic_video_shot-clip-1_e04e5152.mp4"      # private cabin
$d = "$DL\cinematic_video_shot-clip-1_ad554af9.mp4"      # pantry (round tables)
$e = "$DL\front view.mp4"                                 # LP One logo wall (opens the loop)
$f = "$DL\cinematic_video_shot-clip-1_00689499.mp4"      # conference room (dolly-in down the table)

# shared tail: square pixels, 24 fps, 8-bit 4:2:0, reset timestamps
$norm = "setsar=1,fps=24,format=yuv420p,setpts=PTS-STARTPTS"
# watermark crop (top-left 95% x 95% keeps 16:9) + back to 1280x720
$clean = "crop=1216:684:0:0,scale=1280:720:flags=lanczos"
# logo wall: picture sits in rows 118-602; 16:9 window inside it, placed so the logo
# (source x ~503-871) lands on the right half, clear of the hero headline on the left.
# window x 106-960 also stays well left of the sparkle mark at x ~1260
$front = "crop=854:480:106:120,scale=1280:720:flags=lanczos,unsharp=5:5:0.5:5:5:0.0"
# clip a has a small sparkle watermark at ~(580,300) of its 640x360 frame: paint it out first
$upscale = "delogo=x=562:y=283:w=36:h=34,scale=1280:720:flags=lanczos,unsharp=5:5:0.6:5:5:0.0"

$enc = @("-c:v","libx264","-preset","slow","-crf","24","-profile:v","high","-pix_fmt","yuv420p","-g","48","-movflags","+faststart","-an")

# Conference room: AI video clip (cinematic_video_shot-clip-1_00689499) - a dolly-in down the table.
# The picture is pillarboxed to x 100-1180 (the "Veo" mark sits in the right bar). Window
# x 100-990 / y 200-700 is 16:9, keeps the table and the laptop to the last frame, and leaves
# out the person on the sofa at the right edge (x > ~1000, visible for the first ~3.5s).
# 1.44x enlargement -> lanczos + light contrast-adaptive sharpening.
$confv = "crop=890:500:100:200,scale=1280:720:flags=lanczos,cas=strength=0.4"
Write-Output "== clips\conference-room.mp4"
& $ffmpeg -hide_banner -loglevel error -y -i $f -vf "$confv,$norm" @enc "$CLIPS\conference-room.mp4"

# frame numbers where the side-bars are gone (24 fps): b 14, c 20, d 9
# segment lengths in frames -> crossfade offsets (each 1s crossfade overlaps two segments)
$XF = 1.0
$segFrames = @(142, 192, 181, 170, 190, 48)   # logo(rest) corridor pantry cabin conference logo(first 2s)
$offsets = @(); $len = $segFrames[0] / 24
for ($i = 1; $i -lt $segFrames.Count; $i++) {
    $offsets += [math]::Round($len - $XF, 4)
    $len = $len + $segFrames[$i] / 24 - $XF
}
$inv = [Globalization.CultureInfo]::InvariantCulture
$o = $offsets | ForEach-Object { $_.ToString($inv) }

# inputs: 0 = corridor (a), 1 = private cabin (c), 2 = pantry (d), 3 = logo wall (e), 4 = conference room
$graph = @(
  "[3:v]trim=start_frame=48,$front,$norm[e2]",                  # logo wall, 2.0s -> end
  "[0:v]$upscale,$norm[a0]",                                    # corridor
  "[2:v]trim=start_frame=9,$clean,$norm[d0]",                   # pantry
  "[1:v]trim=start_frame=20,$clean,$norm[c0]",                  # private cabin
  "[4:v]$norm[f0]",                                             # conference room (already 1280x720)
  "[3:v]trim=end_frame=48,$front,$norm[e1]",                    # logo wall, first 2.0s
  "[e2][a0]xfade=transition=fade:duration=1:offset=$($o[0])[x1]",
  "[x1][d0]xfade=transition=fade:duration=1:offset=$($o[1])[x2]",
  "[x2][c0]xfade=transition=fade:duration=1:offset=$($o[2])[x3]",
  "[x3][f0]xfade=transition=fade:duration=1:offset=$($o[3])[x4]",
  "[x4][e1]xfade=transition=fade:duration=1:offset=$($o[4]),format=yuv420p[v]"
) -join ";"
Write-Output ("loop length {0}s, crossfades at {1}" -f [math]::Round($len, 3), ($o -join ", "))

Write-Output "== hero-loop.mp4"
& $ffmpeg -hide_banner -loglevel error -y -i $a -i $c -i $d -i $e -i "$CLIPS\conference-room.mp4" -filter_complex $graph -map "[v]" @enc "$OUT\hero-loop.mp4"

Write-Output "== hero-poster.jpg"
& $ffmpeg -hide_banner -loglevel error -y -i "$OUT\hero-loop.mp4" -frames:v 1 -q:v 3 "$OUT\hero-poster.jpg"

Write-Output "== single clips"
& $ffmpeg -hide_banner -loglevel error -y -i $e -vf "$front,$norm" @enc "$CLIPS\logo-wall.mp4"
& $ffmpeg -hide_banner -loglevel error -y -i $a -vf "$upscale,$norm" @enc "$CLIPS\corridor.mp4"
& $ffmpeg -hide_banner -loglevel error -y -i $b -vf "trim=start_frame=14,$clean,$norm" @enc "$CLIPS\coffee-machine.mp4"
& $ffmpeg -hide_banner -loglevel error -y -i $c -vf "trim=start_frame=20,$clean,$norm" @enc "$CLIPS\private-cabin.mp4"
& $ffmpeg -hide_banner -loglevel error -y -i $d -vf "trim=start_frame=9,$clean,$norm" @enc "$CLIPS\pantry.mp4"

Get-ChildItem $OUT, $CLIPS -File | Where-Object { $_.Name -match '^(hero-loop|hero-poster|logo-wall|corridor|coffee-machine|private-cabin|pantry)\.' } |
  ForEach-Object { "{0,-18} {1,6} KB" -f $_.Name, [math]::Round($_.Length / 1KB) }
Write-Output "Done."
