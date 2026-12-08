# Builds the header logo (mark + name side by side) and favicon from logo-source.png
Add-Type -AssemblyName System.Drawing
$dir = $PSScriptRoot
$src = [System.Drawing.Image]::FromFile("$dir\logo-source.png")
function New-Logo($name, $w, $h, $white, $draw) {
  $bmp = New-Object System.Drawing.Bitmap $w, $h
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = 'HighQualityBicubic'
  $attr = New-Object System.Drawing.Imaging.ImageAttributes
  if ($white) {
    $m = New-Object System.Drawing.Imaging.ColorMatrix
    $m.Matrix00 = 0; $m.Matrix11 = 0; $m.Matrix22 = 0; $m.Matrix40 = 1; $m.Matrix41 = 1; $m.Matrix42 = 1
    $attr.SetColorMatrix($m)
  }
  & $draw $g $attr
  $bmp.Save("$dir\$name", [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
}
function Copy-Part($g, $attr, $dx, $dy, $dw, $dh, $sy, $sh) {
  $g.DrawImage($src, (New-Object System.Drawing.Rectangle $dx, $dy, $dw, $dh), 0, $sy, 1600, $sh, 'Pixel', $attr)
}
$lockup = { param($g, $a) Copy-Part $g $a 0 0 370 400 0 1730; Copy-Part $g $a 420 60 1000 312 1805 500 }
New-Logo 'logo.png' 1420 400 $false $lockup
New-Logo 'logo-white.png' 1420 400 $true $lockup
New-Logo 'icon.png' 192 192 $false { param($g, $a) Copy-Part $g $a 7 0 178 192 0 1730 }
$src.Dispose()
