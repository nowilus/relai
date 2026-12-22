param(
  [string]$Anchor = 'Odmiana A',
  [string]$Label = '',
  [int]$Limit = 0,          # content width in physical pixels; 0 = the pane itself
  [switch]$Tall,            # name every text drawn in two or more lines
  [switch]$List           # print every box
)
# Reads where the app really drew the pane (UI Automation boxes) and reports three layout faults:
# a box past the content edge, two texts or buttons on top of each other, a word broken in two lines.
# Read only: presses nothing.
Add-Type -AssemblyName UIAutomationClient, UIAutomationTypes
Add-Type @'
using System; using System.Runtime.InteropServices;
public static class D { [DllImport("user32.dll")] public static extern bool SetProcessDPIAware(); }
'@
[void][D]::SetProcessDPIAware()
$AE = [System.Windows.Automation.AutomationElement]; $TS = [System.Windows.Automation.TreeScope]; $CT = [System.Windows.Automation.ControlType]
$TP = [System.Windows.Automation.TextPattern]; $U = [System.Windows.Automation.Text.TextUnit]
$walk = [System.Windows.Automation.TreeWalker]::ControlViewWalker
$proc = Get-Process claude | Where-Object { $_.MainWindowTitle -like '*Claude' } | Select-Object -First 1
$root = $AE::FromHandle($proc.MainWindowHandle)
$n = $root.FindFirst($TS::Descendants, (New-Object System.Windows.Automation.PropertyCondition($AE::NameProperty, $Anchor)))
$pane = $null; $doc = $null
while ($n) {
  if (-not $pane -and $n.Current.Name -eq 'Plugin') { $pane = $n }
  $p = $null
  if ($pane -and -not $doc -and $n.TryGetCurrentPattern($TP::Pattern, [ref]$p)) { $doc = $p }
  $n = $walk.GetParent($n)
}
if (-not $pane) { 'BRAK PANELU'; exit 2 }
$pr = $pane.Current.BoundingRectangle
$items = @()
foreach ($e in $pane.FindAll($TS::Descendants, [System.Windows.Automation.Condition]::TrueCondition)) {
  $c = $e.Current; $r = $c.BoundingRectangle
  if ($r.IsEmpty -or $r.Width -lt 2 -or $r.Height -lt 2) { continue }
  $kind = $c.ControlType.ProgrammaticName -replace '^ControlType\.', ''
  if ($kind -notin 'Text', 'Button', 'Image', 'Edit') { continue }
  $parent = $walk.GetParent($e); $inButton = $false
  while ($parent -and $parent -ne $pane) { if ($parent.Current.ControlType -eq $CT::Button) { $inButton = $true; break }; $parent = $walk.GetParent($parent) }
  $items += [pscustomobject]@{ Kind = $kind; Name = $c.Name; X = $r.X; Y = $r.Y; R = $r.Right; B = $r.Bottom; El = $e; InButton = $inButton }
}
$left = ($items | Measure-Object X -Minimum).Minimum
$edge = if ($Limit) { $left + $Limit } else { $pr.Right }
$bad = 0
# the switches above the pattern are not part of it: with a limit, check only what stands below them
$top = if ($Limit) { ($items | Where-Object { $_.Name -like '*Pokazuj*' } | Measure-Object B -Maximum).Maximum } else { 0 }
$own = $items | Where-Object { $_.Y -ge $top }
foreach ($i in $own) {
  if ($i.R -gt $edge + 1.5 -or $i.X -lt $pr.X - 1.5) { $bad++; "WYSTAJE $($i.Kind) '$($i.Name)' o $([int]($i.R - $edge)) px" }
}
# a tile's text or icon past the tile's own edge
foreach ($i in ($own | Where-Object { $_.InButton -and $_.Kind -ne 'Button' })) {
  $holder = $walk.GetParent($i.El); while ($holder.Current.ControlType -ne $CT::Button) { $holder = $walk.GetParent($holder) }
  $h = $holder.Current.BoundingRectangle
  if ($i.R -gt $h.Right + 1.5 -or $i.B -gt $h.Bottom + 1.5 -or $i.X -lt $h.X - 1.5 -or $i.Y -lt $h.Y - 1.5) { $bad++; "POZA KAFLEM '$($i.Name)' w '$($holder.Current.Name)'" }
}
$leaves = @($own | Where-Object { $_.Kind -in 'Text', 'Image' -or ($_.Kind -eq 'Button' -and -not $_.InButton) })
for ($a = 0; $a -lt $leaves.Count; $a++) {
  for ($b = $a + 1; $b -lt $leaves.Count; $b++) {
    $p = $leaves[$a]; $q = $leaves[$b]
    if (($p.Kind -eq 'Button') -xor ($q.Kind -eq 'Button')) { if ($p.InButton -or $q.InButton) { continue }; $isLabel = ($p.Name -eq $q.Name); if ($isLabel) { continue } }
    $w = [Math]::Min($p.R, $q.R) - [Math]::Max($p.X, $q.X); $h = [Math]::Min($p.B, $q.B) - [Math]::Max($p.Y, $q.Y)
    if ($w -gt 2 -and $h -gt 3) { $bad++; "NACHODZI '$($p.Name)' na '$($q.Name)' ($([int]$w)x$([int]$h) px)" }
  }
}
$words = 0
if ($doc) {
  foreach ($t in ($own | Where-Object { $_.Kind -eq 'Text' })) {
    try { $all = $doc.RangeFromChild($t.El) } catch { continue }
    $text = $all.GetText(400); $at = 0
    foreach ($m in [regex]::Matches($text, '\S+')) {
      $words++
      $w = $all.Clone()
      [void]$w.MoveEndpointByRange([System.Windows.Automation.Text.TextPatternRangeEndpoint]::End, $all, [System.Windows.Automation.Text.TextPatternRangeEndpoint]::Start)
      [void]$w.MoveEndpointByUnit([System.Windows.Automation.Text.TextPatternRangeEndpoint]::End, $U::Character, $m.Index + $m.Length)
      [void]$w.MoveEndpointByUnit([System.Windows.Automation.Text.TextPatternRangeEndpoint]::Start, $U::Character, $m.Index)
      $ys = @($w.GetBoundingRectangles() | Where-Object { $_.Width -gt 1 } | ForEach-Object { [int]$_.Y } | Sort-Object -Unique)
      if ($ys.Count -gt 1) { $bad++; "ZLAMANE SLOWO '$($m.Value)' w '$($t.Name)' ($($ys.Count) wiersze)" }
    }
  }
} else { 'BRAK WZORCA TEKSTU: zlamanych slow nie sprawdzono' }
if ($Tall) { $own | Where-Object { $_.Kind -eq 'Text' -and ($_.B - $_.Y) -gt 40 } | ForEach-Object { "  wiersze $([int](($_.B - $_.Y) / 23)): '$($_.Name)'" } }
if ($List) { $own | ForEach-Object { "{0,-7} x{1,5} y{2,5} {3,4}x{4,-4} {5}" -f $_.Kind, [int]($_.X - $left), [int]($_.Y - $pr.Y), [int]($_.R - $_.X), [int]($_.B - $_.Y), $_.Name } }
"${Label}: elementow $(@($own).Count), slow $words, szerokosc $([int]($edge - $left)) px, usterek $bad"
