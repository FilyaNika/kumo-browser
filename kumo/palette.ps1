# Windows CI only. Measure colors in the Kumo test window without saving images.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
public class FrameCheck {
 [DllImport("user32.dll")] public static extern bool PrintWindow(IntPtr hwnd,IntPtr hdc,uint flags);
 [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr hwnd,out Rect r);
 public struct Rect { public int left,top,right,bottom; }
}
'@
$window = Get-Process chrome | Where-Object { $_.MainWindowHandle -ne 0 -and $_.MainWindowTitle -like '*Kumo*' } | Select-Object -First 1
if (!$window) {throw 'Kumo test window missing'}
$r=New-Object FrameCheck+Rect
if (![FrameCheck]::GetWindowRect($window.MainWindowHandle,[ref]$r)) {throw 'Missing window bounds'}
$bitmap=New-Object Drawing.Bitmap ($r.right-$r.left),($r.bottom-$r.top)
$graphics=[Drawing.Graphics]::FromImage($bitmap)
$dc=$graphics.GetHdc()
try {if (![FrameCheck]::PrintWindow($window.MainWindowHandle,$dc,2)){throw 'Window capture failed'}} finally {$graphics.ReleaseHdc($dc);$graphics.Dispose()}
foreach ($y in 20,30,55,64,75,90) {
  $line=for($x=20; $x -lt $bitmap.Width-20; $x+=3){$bitmap.GetPixel($x,$y).Name}
  $top=$line | Group-Object | Sort-Object Count -Descending | Select-Object -First 3
  Write-Host "Palette row $y" ($top | ForEach-Object {"$($_.Name)=$($_.Count)"})
}
if ($env:GITHUB_ACTIONS -eq "true" -and $env:RUNNER_TEMP) { $bitmap.Save((Join-Path $env:RUNNER_TEMP "Kumo-Window.png"),[System.Drawing.Imaging.ImageFormat]::Png) }
$bitmap.Dispose()
