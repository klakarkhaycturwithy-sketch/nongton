$ErrorActionPreference = "Stop"
$projectDir = Split-Path -Parent $PSScriptRoot
$pkgVersion = (Get-Content (Join-Path $projectDir "package.json") -Raw | ConvertFrom-Json).version
$matchingPortable = Join-Path $projectDir "dist\Nongton-Office-Portable-$pkgVersion.exe"
$electronExe = Join-Path $projectDir "node_modules\electron\dist\electron.exe"
$iconPath = Join-Path $projectDir "assets\app-icon.ico"
$desktopDir = [Environment]::GetFolderPath("Desktop")
$shortcutPath = Join-Path $desktopDir "Nongton Office.lnk"

$wshShell = New-Object -ComObject WScript.Shell
$shortcut = $wshShell.CreateShortcut($shortcutPath)

if (Test-Path $matchingPortable) {
    $shortcut.TargetPath = $matchingPortable
    $shortcut.Arguments = ""
    $shortcut.WorkingDirectory = Split-Path -Parent $matchingPortable
} elseif (Test-Path $electronExe) {
    $shortcut.TargetPath = $electronExe
    $shortcut.Arguments = "`"$projectDir`""
    $shortcut.WorkingDirectory = $projectDir
} else {
    throw "Neither matching Portable .exe ($pkgVersion) nor Electron binary found."
}

$shortcut.IconLocation = "$iconPath,0"
$shortcut.Description = "Nongton Office - Live Pixel AI Team Studio"
$shortcut.Save()

Write-Output "Created Desktop shortcut: $shortcutPath -> $($shortcut.TargetPath)"
