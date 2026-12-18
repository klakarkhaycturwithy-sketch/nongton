$ErrorActionPreference = "Stop"
$projectDir = Split-Path -Parent $PSScriptRoot
$pkgVersion = (Get-Content (Join-Path $projectDir "package.json") -Raw | ConvertFrom-Json).version
$fastUnpackedExe = Join-Path $projectDir "dist\win-unpacked\Nongton Office.exe"
$matchingPortable = Join-Path $projectDir "dist\Nongton-Office-Portable-$pkgVersion.exe"
$electronExe = Join-Path $projectDir "node_modules\electron\dist\electron.exe"
$iconPath = Join-Path $projectDir "assets\app-icon.ico"
$desktopDir = [Environment]::GetFolderPath("Desktop")
$startupDir = [Environment]::GetFolderPath("Startup")

if (Test-Path $fastUnpackedExe) {
    $targetPath = $fastUnpackedExe
    $targetArgs = ""
    $workDir = Split-Path -Parent $fastUnpackedExe
} elseif (Test-Path $matchingPortable) {
    $targetPath = $matchingPortable
    $targetArgs = ""
    $workDir = Split-Path -Parent $matchingPortable
} elseif (Test-Path $electronExe) {
    $targetPath = $electronExe
    $targetArgs = "`"$projectDir`""
    $workDir = $projectDir
} else {
    throw "Neither unpacked Nongton Office.exe, Portable .exe ($pkgVersion), nor Electron binary found."
}

$wshShell = New-Object -ComObject WScript.Shell
foreach ($destDir in @($desktopDir, $startupDir)) {
    if (-not $destDir -or -not (Test-Path $destDir)) {
        continue
    }
    $lnkPath = Join-Path $destDir "Nongton Office.lnk"
    $shortcut = $wshShell.CreateShortcut($lnkPath)
    $shortcut.TargetPath = $targetPath
    $shortcut.Arguments = $targetArgs
    $shortcut.WorkingDirectory = $workDir
    $shortcut.IconLocation = "$iconPath,0"
    $shortcut.Description = "Nongton Office - Private Offline AI Team Village"
    $shortcut.Save()
    Write-Output "Updated shortcut: $lnkPath -> $targetPath"
}
