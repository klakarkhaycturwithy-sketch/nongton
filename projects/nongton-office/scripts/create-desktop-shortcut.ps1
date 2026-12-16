$ErrorActionPreference = "Stop"
$projectDir = Split-Path -Parent $PSScriptRoot
$portableExe = Get-ChildItem -Path (Join-Path $projectDir "dist") -Filter "Nongton-Office-Portable-*.exe" -ErrorAction SilentlyContinue | Select-Object -First 1
$electronExe = Join-Path $projectDir "node_modules\electron\dist\electron.exe"
$iconPath = Join-Path $projectDir "assets\app-icon.ico"
$desktopDir = [Environment]::GetFolderPath("Desktop")
$shortcutPath = Join-Path $desktopDir "Nongton Office.lnk"

$wshShell = New-Object -ComObject WScript.Shell
$shortcut = $wshShell.CreateShortcut($shortcutPath)

if ($portableExe) {
    $shortcut.TargetPath = $portableExe.FullName
    $shortcut.Arguments = ""
    $shortcut.WorkingDirectory = $portableExe.DirectoryName
} elseif (Test-Path $electronExe) {
    $shortcut.TargetPath = $electronExe
    $shortcut.Arguments = "`"$projectDir`""
    $shortcut.WorkingDirectory = $projectDir
} else {
    throw "Neither Portable .exe nor Electron binary found. Run npm run build:win or npm install first."
}

$shortcut.IconLocation = "$iconPath,0"
$shortcut.Description = "Nongton Office - Live Pixel AI Team Studio"
$shortcut.Save()

Write-Output "Created Desktop shortcut: $shortcutPath -> $($shortcut.TargetPath)"
