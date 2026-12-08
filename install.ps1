param(
  [Parameter(ValueFromRemainingArguments = $true)]
  [string[]]$CliArgs
)

$currentPolicy = Get-ExecutionPolicy -Scope CurrentUser
if ($currentPolicy -eq "Undefined" -or $currentPolicy -eq "Restricted") {
  Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned -Force
  Write-Host "[nongton] Updated PowerShell CurrentUser ExecutionPolicy to RemoteSigned."
}

$initArgs = if ($CliArgs -and $CliArgs.Count -gt 0) { $CliArgs } else { @("init") }
& npx.cmd --yes github:klakarkhaycturwithy-sketch/nongton @initArgs
exit $LASTEXITCODE
