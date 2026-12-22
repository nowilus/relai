param(
  [string[]]$Press = @(),   # button names to press one after another, only inside the plugin pane
  [string]$Look = '',       # a name that must stand in the pane afterwards
  [int]$WaitMs = 1500,      # after each press
  [string]$Out = '',        # a picture of the pane
  [string]$WindowOut = '',  # a picture of the window's right part below the tab bar
  [string]$HoverOn = '',    # put the pointer over this element before the picture, then back
  [string]$ClickOn = '',    # a real mouse click inside this element, at -At (fractions of its box)
  [double]$AtX = 0.5, [double]$AtY = 0.5,
  [string]$Anchor = 'strona start'
)
# Presses the measuring mod's own buttons in the Claude window (USPRAWNIENIA_PANELU E3). It touches
# nothing outside the pane that holds $Anchor: no chat button, no permission prompt.
Add-Type -AssemblyName UIAutomationClient, UIAutomationTypes, System.Drawing
Add-Type @'
using System; using System.Runtime.InteropServices;
public static class P {
  [DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
  [DllImport("user32.dll")] public static extern bool PrintWindow(IntPtr h, IntPtr dc, uint f);
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r);
  [DllImport("user32.dll")] public static extern bool SetCursorPos(int x, int y);
  [DllImport("user32.dll")] public static extern bool GetCursorPos(out POINT p);
  [DllImport("user32.dll")] public static extern void mouse_event(uint f, uint x, uint y, int d, UIntPtr e);
  [StructLayout(LayoutKind.Sequential)] public struct RECT { public int L, T, R, B; }
  [StructLayout(LayoutKind.Sequential)] public struct POINT { public int X, Y; }
}
'@
[void][P]::SetProcessDPIAware()
$AE = [System.Windows.Automation.AutomationElement]; $TS = [System.Windows.Automation.TreeScope]
$proc = Get-Process claude | Where-Object { $_.MainWindowTitle -like '*Claude' } | Select-Object -First 1
$hwnd = $proc.MainWindowHandle; $root = $AE::FromHandle($hwnd)
function Named($scope, [string]$name) { $scope.FindFirst($TS::Descendants, (New-Object System.Windows.Automation.PropertyCondition($AE::NameProperty, $name))) }
function Pane {
  $n = Named $root $Anchor; $w = [System.Windows.Automation.TreeWalker]::ControlViewWalker
  while ($n) { if ($n.Current.Name -eq 'Plugin') { return $n }; $n = $w.GetParent($n) }
  return $null
}
function Shot([string]$path, $rect) {
  $wr = New-Object P+RECT; [void][P]::GetWindowRect($hwnd, [ref]$wr)
  $bmp = New-Object System.Drawing.Bitmap ($wr.R - $wr.L), ($wr.B - $wr.T)
  $g = [System.Drawing.Graphics]::FromImage($bmp); $dc = $g.GetHdc(); [void][P]::PrintWindow($hwnd, $dc, 2); $g.ReleaseHdc($dc); $g.Dispose()
  $c = New-Object System.Drawing.Rectangle ([int]$rect.X - $wr.L), ([int]$rect.Y - $wr.T), ([int]$rect.Width), ([int]$rect.Height)
  $c = [System.Drawing.Rectangle]::Intersect($c, (New-Object System.Drawing.Rectangle 0, 0, $bmp.Width, $bmp.Height))
  $bmp.Clone($c, $bmp.PixelFormat).Save($path, [System.Drawing.Imaging.ImageFormat]::Png); "zapisano $path ($($c.Width)x$($c.Height))"
}
$pane = Pane
if (-not $pane) { 'BRAK PANELU'; if (-not $WindowOut) { exit 2 } }
foreach ($name in $Press) {
  $b = Named $pane $name
  if (-not $b) { "BRAK PRZYCISKU '$name'"; exit 3 }
  $b.GetCurrentPattern([System.Windows.Automation.InvokePattern]::Pattern).Invoke(); "nacisniete '$name'"
  Start-Sleep -Milliseconds $WaitMs
}
$old = New-Object P+POINT; [void][P]::GetCursorPos([ref]$old)
if ($HoverOn -or $ClickOn) {
  $t = Named $pane $(if ($ClickOn) { $ClickOn } else { $HoverOn })
  if (-not $t) { 'BRAK CELU'; exit 4 }
  $r = $t.Current.BoundingRectangle; "cel $($t.Current.ControlType.ProgrammaticName) $([int]$r.Width)x$([int]$r.Height)"
  [void][P]::SetCursorPos([int]($r.X + $r.Width * $AtX), [int]($r.Y + $r.Height * $AtY)); Start-Sleep -Milliseconds 500
  if ($ClickOn) { [P]::mouse_event(2, 0, 0, 0, [UIntPtr]::Zero); [P]::mouse_event(4, 0, 0, 0, [UIntPtr]::Zero); Start-Sleep -Milliseconds $WaitMs }
}
if ($Look) { $sw = [Diagnostics.Stopwatch]::StartNew(); $p2 = Pane; $hit = if ($p2) { Named $p2 $Look } else { $null }; "szukam '$Look': $(if ($hit) { 'JEST' } else { 'NIE MA' }) ($($sw.ElapsedMilliseconds) ms)" }
if ($Out -and $pane) { Shot $Out $pane.Current.BoundingRectangle }
if ($WindowOut) { $wr = New-Object P+RECT; [void][P]::GetWindowRect($hwnd, [ref]$wr); Shot $WindowOut (New-Object System.Windows.Rect ($wr.L + 330), ($wr.T + 700), ($wr.R - $wr.L - 330), ($wr.B - $wr.T - 700)) }
if ($HoverOn -or $ClickOn) { [void][P]::SetCursorPos($old.X, $old.Y) }
