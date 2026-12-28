# panel-foto.ps1 -Dir katalog -Tag nazwa [-Open]: zrzuty zakladek dzisiejszego panelu (kopia probna), po -Open najpierw go otwiera.
param([string]$Dir, [string]$Tag = 'p', [switch]$Open, [string[]]$Tabs = @('Komendy', 'Koszty', 'Mapa', 'Pomoc'))
Add-Type -AssemblyName UIAutomationClient, UIAutomationTypes, System.Drawing
Add-Type @'
using System; using System.Runtime.InteropServices;
public class F3 { [StructLayout(LayoutKind.Sequential)] public struct RECT { public int L, T, R, B; }
[DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r);
[DllImport("user32.dll")] public static extern bool PrintWindow(IntPtr h, IntPtr dc, uint f);
[DllImport("user32.dll")] public static extern bool SetProcessDPIAware(); }
'@
[void][F3]::SetProcessDPIAware()
$AE = [System.Windows.Automation.AutomationElement]; $TS = [System.Windows.Automation.TreeScope]; $PC = [System.Windows.Automation.PropertyCondition]
$h = (Get-Process claude | Where-Object { $_.MainWindowTitle } | Select-Object -First 1).MainWindowHandle
$root = $AE::FromHandle($h)
$button = New-Object $PC($AE::ControlTypeProperty, [System.Windows.Automation.ControlType]::Button)
function Find-With([string]$like) { foreach ($p in $root.FindAll($TS::Descendants, (New-Object $PC($AE::NameProperty, 'Plugin')))) { foreach ($b in $p.FindAll($TS::Descendants, $button)) { if ($b.Current.Name -like $like) { return @{ Pane = $p; Button = $b } } } } }
function Invoke-It([string]$like) { $f = Find-With $like; if (-not $f) { "nie ma: $like"; return }; $f.Button.GetCurrentPattern([System.Windows.Automation.InvokePattern]::Pattern).Invoke(); Start-Sleep -Milliseconds 1200 }
if ($Open) { Invoke-It 'Dzisiejszy panel*' }
foreach ($t in $Tabs) {
  Invoke-It $t
  $f = Find-With $t; if (-not $f) { continue }
  $o = $f.Pane.Current.BoundingRectangle; $wr = New-Object F3+RECT; [void][F3]::GetWindowRect($h, [ref]$wr)
  $bmp = New-Object System.Drawing.Bitmap ($wr.R - $wr.L), ($wr.B - $wr.T); $g = [System.Drawing.Graphics]::FromImage($bmp); $dc = $g.GetHdc()
  [void][F3]::PrintWindow($h, $dc, 2); $g.ReleaseHdc($dc); $g.Dispose()
  $bmp.Clone((New-Object System.Drawing.Rectangle ([int]$o.X - $wr.L), ([int]$o.Y - $wr.T), ([int]$o.Width), ([int]$o.Height)), $bmp.PixelFormat).Save("$Dir/$Tag-$t.png", [System.Drawing.Imaging.ImageFormat]::Png); $bmp.Dispose()
  "$t $([int]$o.Width)x$([int]$o.Height)"
}
