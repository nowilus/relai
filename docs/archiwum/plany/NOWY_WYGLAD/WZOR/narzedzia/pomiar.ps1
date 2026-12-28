# pomiar.ps1 -Dir katalog [-Widths 6]: probny panel przy kolejnych szerokosciach, cztery zakladki: prostokaty i zrzuty.
# Usterka: obraz wychodzi poza szerokosc albo dwa obrazy nachodza na siebie czesciowo.
param([string]$Dir, [string]$Tag = 'w', [int]$Widths = 7, [string[]]$Tabs = @('Teraz', 'Koszty', 'Dokumenty', 'Komendy'))
Add-Type -AssemblyName UIAutomationClient, UIAutomationTypes, System.Drawing
Add-Type @'
using System; using System.Runtime.InteropServices;
public class F2 { [StructLayout(LayoutKind.Sequential)] public struct RECT { public int L, T, R, B; }
[DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r);
[DllImport("user32.dll")] public static extern bool PrintWindow(IntPtr h, IntPtr dc, uint f);
[DllImport("user32.dll")] public static extern bool SetProcessDPIAware(); }
'@
[void][F2]::SetProcessDPIAware()
$AE = [System.Windows.Automation.AutomationElement]; $TS = [System.Windows.Automation.TreeScope]; $PC = [System.Windows.Automation.PropertyCondition]
$h = (Get-Process claude | Where-Object { $_.MainWindowTitle } | Select-Object -First 1).MainWindowHandle
$root = $AE::FromHandle($h)
function Find-Pane { foreach ($p in $root.FindAll($TS::Descendants, (New-Object $PC($AE::NameProperty, 'Plugin')))) { if ($p.FindFirst($TS::Descendants, (New-Object $PC($AE::NameProperty, 'Teraz')))) { return $p } } }
$button = New-Object $PC($AE::ControlTypeProperty, [System.Windows.Automation.ControlType]::Button)
$image = New-Object $PC($AE::ControlTypeProperty, [System.Windows.Automation.ControlType]::Image)
function Invoke-Named([string]$like) {
  $b = (Find-Pane).FindAll($TS::Descendants, $button) | Where-Object { $_.Current.Name -like $like } | Select-Object -First 1
  if (-not $b) { "nie ma przycisku: $like"; return }
  $b.GetCurrentPattern([System.Windows.Automation.InvokePattern]::Pattern).Invoke(); Start-Sleep -Milliseconds 700
}
function Save-Pane([string]$file) {
  $o = (Find-Pane).Current.BoundingRectangle; $wr = New-Object F2+RECT; [void][F2]::GetWindowRect($h, [ref]$wr)
  $bmp = New-Object System.Drawing.Bitmap ($wr.R - $wr.L), ($wr.B - $wr.T); $g = [System.Drawing.Graphics]::FromImage($bmp); $dc = $g.GetHdc()
  [void][F2]::PrintWindow($h, $dc, 2); $g.ReleaseHdc($dc); $g.Dispose()
  $bmp.Clone((New-Object System.Drawing.Rectangle ([int]$o.X - $wr.L), ([int]$o.Y - $wr.T), ([int]$o.Width), ([int]$o.Height)), $bmp.PixelFormat).Save($file, [System.Drawing.Imaging.ImageFormat]::Png); $bmp.Dispose()
}
function Test-Layout([int]$columns) {
  $p = Find-Pane; $o = $p.Current.BoundingRectangle
  $list = @($p.FindAll($TS::Descendants, $image) | Where-Object { $_.Current.Name } | ForEach-Object { $r = $_.Current.BoundingRectangle; [pscustomobject]@{ L = $r.Left - $o.Left; T = $r.Top - $o.Top; R = $r.Right - $o.Left; B = $r.Bottom - $o.Top; N = $_.Current.Name } } | Where-Object { $_.R -gt $_.L })
  $edge = if ($columns) { 20 + $columns * 7.5 * 1.25 + 3 } else { $o.Width }
  $bad = @($list | Where-Object { $_.R -gt $edge } | ForEach-Object { "poza krawedzia $([int]$_.R) > $([int]$edge): $($_.N)" })
  for ($i = 0; $i -lt $list.Count; $i++) { for ($j = $i + 1; $j -lt $list.Count; $j++) {
    $a = $list[$i]; $b = $list[$j]
    $w = [Math]::Min($a.R, $b.R) - [Math]::Max($a.L, $b.L); $t = [Math]::Min($a.B, $b.B) - [Math]::Max($a.T, $b.T)
    if ($w -le 2 -or $t -le 2) { continue }
    $in = { param($x, $y) $x.L -ge $y.L - 2 -and $x.R -le $y.R + 2 -and $x.T -ge $y.T - 2 -and $x.B -le $y.B + 2 }
    if ((& $in $a $b) -or (& $in $b $a)) { continue }
    $bad += "nachodza: $($a.N) / $($b.N)" } }
  "$($list.Count) obrazow, usterek $($bad.Count)"; $bad | Select-Object -First 5 | ForEach-Object { "   $_" }
}
for ($k = 0; $k -lt $Widths; $k++) {
  $name = ((Find-Pane).FindAll($TS::Descendants, $button) | Where-Object { $_.Current.Name -like 'Szeroko*' } | Select-Object -First 1).Current.Name
  $columns = if ($name -match '(\d+)') { [int]$Matches[1] } else { 0 }
  foreach ($tab in $Tabs) { Invoke-Named $tab; "$columns kol. $tab : $((Test-Layout $columns) -join '; ')"; Save-Pane "$Dir/$Tag-$columns-$tab.png" }
  if ($Widths -gt 1) { Invoke-Named 'Szeroko*' }
}
