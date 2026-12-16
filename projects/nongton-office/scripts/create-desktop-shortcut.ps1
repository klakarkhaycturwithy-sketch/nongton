$ErrorActionPreference = "Stop"
$projectDir = Split-Path -Parent $PSScriptRoot
$electronExe = Join-Path $projectDir "node_modules\electron\dist\electron.exe"
$iconPath = Join-Path $projectDir "assets\app-icon.ico"
$desktopDir = [Environment]::GetFolderPath("Desktop")
$shortcutPath = Join-Path $desktopDir "Nongton Office.lnk"

if (-not (Test-Path $electronExe)) {
    throw "Electron binary not found at $electronExe. Run npm install first."
}

$wshShell = New-Object -ComObject WScript.Shell
$shortcut = $wshShell.CreateShortcut($shortcutPath)
$shortcut.TargetPath = $electronExe
$shortcut.Arguments = "`"$projectDir`""
$shortcut.WorkingDirectory = $projectDir
$shortcut.IconLocation = "$iconPath,0"
$shortcut.Description = "Nongton Office - Live Pixel AI Team Studio"
$shortcut.Save()

Write-Output "Created Desktop shortcut: $shortcutPath"
