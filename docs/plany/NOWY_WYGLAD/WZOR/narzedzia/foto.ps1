# foto.ps1 -Press tab name(s) -Out file: presses buttons of the trial pane by name and shoots the pane alone.
param([string[]]$Press = @(), [string]$Out = '', [int]$Scroll = 0, [switch]$Names, [switch]$Whole)
Add-Type -AssemblyName UIAutomationClient, UIAutomationTypes, System.Drawing
Add-Type @'
using System; using System.Runtime.InteropServices;
public class F1 { [StructLayout(LayoutKind.Sequential)] public struct RECT { public int L, T, R, B; }
[DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r);
[DllImport("user32.dll")] public static extern bool PrintWindow(IntPtr h, IntPtr dc, uint f);
[DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
[DllImport("user32.dll")] public static extern bool SetCursorPos(int x, int y);
[DllImport("user32.dll")] public static extern bool GetCursorPos(out POINT p);
[StructLayout(LayoutKind.Sequential)] public struct POINT { public int X, Y; }
[DllImport("user32.dll")] public static extern void mouse_event(uint f, uint x, uint y, int d, UIntPtr e); }
'@
[void][F1]::SetProcessDPIAware()
$AE = [System.Windows.Automation.AutomationElement]; $TS = [System.Windows.Automation.TreeScope]
$proc = Get-Process claude | Where-Object { $_.MainWindowTitle } | Select-Object -First 1
$h = $proc.MainWindowHandle; $root = $AE::FromHandle($h)
$cond = New-Object System.Windows.Automation.PropertyCondition($AE::NameProperty, 'Plugin')
function Pane {
  # The trial pane is the plugin frame that holds a button "Teraz" and one "Dokumenty"
  foreach ($p in $root.FindAll($TS::Descendants, $cond)) {
    $t = $p.FindFirst($TS::Descendants, (New-Object System.Windows.Automation.PropertyCondition($AE::NameProperty, 'Teraz')))
    if ($t) { return $p }
  }
}
$pane = Pane
if (-not $pane -and -not $Whole) { "brak panelu; ramek Plugin: $($root.FindAll($TS::Descendants, $cond).Count)"; exit 2 }
foreach ($name in $Press) {
  $b = $pane.FindFirst($TS::Descendants, (New-Object System.Windows.Automation.PropertyCondition($AE::NameProperty, $name)))
  if (-not $b) { "nie ma: $name"; continue }
  $q = $null
  while ($b -and -not $b.TryGetCurrentPattern([System.Windows.Automation.InvokePattern]::Pattern, [ref]$q)) { $b = [System.Windows.Automation.TreeWalker]::ControlViewWalker.GetParent($b) }
  $q.Invoke(); Start-Sleep -Milliseconds 1100; $pane = Pane
}
if ($Names) { $pane.FindAll($TS::Descendants, [System.Windows.Automation.Condition]::TrueCondition) | ForEach-Object { "$($_.Current.ControlType.ProgrammaticName -replace 'ControlType.','') | $($_.Current.Name)" } | Select-Object -First 80 }
$wr = New-Object F1+RECT; [void][F1]::GetWindowRect($h, [ref]$wr)
if ($Out) {
  $r = if ($Whole) { New-Object System.Windows.Rect $wr.L, $wr.T, ($wr.R - $wr.L), ($wr.B - $wr.T) } else { $pane.Current.BoundingRectangle }
  if ($Scroll) {
    $was = New-Object F1+POINT; [void][F1]::GetCursorPos([ref]$was)
    [void][F1]::SetCursorPos([int]($r.X + $r.Width / 2), [int]($r.Y + $r.Height / 2)); [F1]::mouse_event(0x0800, 0, 0, -120 * $Scroll, [UIntPtr]::Zero); Start-Sleep -Milliseconds 700
    [void][F1]::SetCursorPos($was.X, $was.Y)
  }
  $bmp = New-Object System.Drawing.Bitmap ($wr.R - $wr.L), ($wr.B - $wr.T); $g = [System.Drawing.Graphics]::FromImage($bmp); $dc = $g.GetHdc()
  [void][F1]::PrintWindow($h, $dc, 2); $g.ReleaseHdc($dc); $g.Dispose()
  $crop = [System.Drawing.Rectangle]::Intersect((New-Object System.Drawing.Rectangle ([int]$r.X - $wr.L), ([int]$r.Y - $wr.T), ([int]$r.Width), ([int]$r.Height)), (New-Object System.Drawing.Rectangle 0, 0, $bmp.Width, $bmp.Height))
  $bmp.Clone($crop, $bmp.PixelFormat).Save($Out, [System.Drawing.Imaging.ImageFormat]::Png)
  "zapisano $Out $($crop.Width)x$($crop.Height)"
}
