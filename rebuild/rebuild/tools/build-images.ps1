# Rebuilds the LP One image set from watermark-free sources
Add-Type -AssemblyName System.Drawing

$SRC = "C:\Users\USER\OneDrive\Desktop\lp one\lpone.in\wp-content\themes\twentytwenty\img"
$OUT = "C:\Users\USER\OneDrive\Desktop\lp one\rebuild\assets\img"
$REBUILD = "C:\Users\USER\OneDrive\Desktop\lp one\rebuild"

function Convert-Image {
    param([string]$Source, [string]$Target, [int]$Width, [int]$Height, [int]$Quality = 82)
    $img = [System.Drawing.Image]::FromFile($Source)
    $srcRatio = $img.Width / $img.Height
    $dstRatio = $Width / $Height
    if ($srcRatio -gt $dstRatio) { $ch = $img.Height; $cw = [int][math]::Round($ch * $dstRatio) }
    else { $cw = $img.Width; $ch = [int][math]::Round($cw / $dstRatio) }
    $sx = [int](($img.Width - $cw) / 2)
    $sy = [int](($img.Height - $ch) / 2)

    $bmp = [System.Drawing.Bitmap]::new($Width, $Height)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $dest = [System.Drawing.Rectangle]::new(0, 0, $Width, $Height)
    $srcRect = [System.Drawing.Rectangle]::new($sx, $sy, $cw, $ch)
    $g.DrawImage($img, $dest, $srcRect, [System.Drawing.GraphicsUnit]::Pixel)

    $enc = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
    $ep = [System.Drawing.Imaging.EncoderParameters]::new(1)
    $ep.Param[0] = [System.Drawing.Imaging.EncoderParameter]::new([System.Drawing.Imaging.Encoder]::Quality, [int64]$Quality)
    $bmp.Save($Target, $enc, $ep)
    $g.Dispose(); $bmp.Dispose(); $img.Dispose()
    Write-Output ("  {0,-24} {1}x{2}  {3} KB" -f (Split-Path $Target -Leaf), $Width, $Height, [math]::Round((Get-Item $Target).Length / 1KB))
}

Write-Output "== Hero (1920x1080) =="
Convert-Image "$SRC\landing-page\jpg\office-2.jpg"        "$OUT\hero-1.jpg" 1920 1080 78
Convert-Image "$SRC\banners\lp-office.jpg"                "$OUT\hero-2.jpg" 1920 1080 78
Convert-Image "$SRC\workspace\jpg\pvt-office-banner.jpg"   "$OUT\hero-3.jpg" 1920 1080 78

Write-Output "== Workspace cards (800x600) =="
Convert-Image "$SRC\banners\lp-office.jpg"                "$OUT\cards\virtual-offices.jpg"   800 600 82
Convert-Image "$SRC\workspace\jpg\pvt-office-banner.jpg"  "$OUT\cards\private-offices.jpg"   800 600 82
Convert-Image "$SRC\landing-page\jpg\office-2.jpg"        "$OUT\cards\dedicated-desk.jpg"    800 600 82
Convert-Image "$SRC\workspace\flexi-desk-banner.jpg"      "$OUT\cards\flexi-desk.jpg"        800 600 82
Convert-Image "$SRC\workspace\jpg\business_address.jpg"   "$OUT\cards\remote-desk.jpg"       800 600 82
Convert-Image "$SRC\workspace\jpg\meeting-rooms-baner.jpg" "$OUT\cards\conference-rooms.jpg" 800 600 82

Write-Output "== Sections =="
Convert-Image "$SRC\workspace\jpg\business_address.jpg"   "$OUT\about.jpg" 1400 900 82
Convert-Image "$SRC\workspace\flexi-desk-banner.jpg"      "$OUT\visit.jpg" 1400 800 82

Write-Output "== Logo variants =="
# white logo already ships as lpone-logo.png (for dark backgrounds)
# dark variant: any near-white / neutral pixel becomes deep navy, brand colours kept
$logo = [System.Drawing.Bitmap]::new("$SRC\common\svg\lpone-logoe67d.png")
for ($y = 0; $y -lt $logo.Height; $y++) {
    for ($x = 0; $x -lt $logo.Width; $x++) {
        $c = $logo.GetPixel($x, $y)
        if ($c.A -eq 0) { continue }
        $mx = [Math]::Max($c.R, [Math]::Max($c.G, $c.B))
        $mn = [Math]::Min($c.R, [Math]::Min($c.G, $c.B))
        if ($mn -ge 110 -and ($mx - $mn) -le 32) {
            $logo.SetPixel($x, $y, [System.Drawing.Color]::FromArgb($c.A, 11, 26, 58))
        }
    }
}
$logo.Save("$OUT\lpone-logo-dark.png", [System.Drawing.Imaging.ImageFormat]::Png)
$logo.Dispose()
Write-Output ("  lpone-logo-dark.png     {0} KB" -f [math]::Round((Get-Item "$OUT\lpone-logo-dark.png").Length / 1KB))

Copy-Item "$SRC\favicon7839.ico" "$REBUILD\favicon.ico" -Force

# remove anything no longer used
@("reception.jpg", "location.jpg", "enquire.jpg", "community.jpg") | ForEach-Object {
    $p = Join-Path $OUT $_
    if (Test-Path $p) { Remove-Item $p -Force; Write-Output "  removed $_" }
}

Write-Output "Done."
