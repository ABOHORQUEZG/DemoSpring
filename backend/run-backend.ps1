$envFile = Join-Path $PSScriptRoot ".env"

if (-not (Test-Path $envFile)) {
  Write-Host "Falta backend/.env. Copia backend/.env.example a backend/.env y completa las variables."
  exit 1
}

Get-Content $envFile | ForEach-Object {
  $line = $_.Trim()
  if ($line -eq "" -or $line.StartsWith("#")) { return }

  $parts = $line.Split("=", 2)
  if ($parts.Length -ne 2) { return }

  $name = $parts[0].Trim()
  $value = $parts[1].Trim()
  [System.Environment]::SetEnvironmentVariable($name, $value, "Process")
}

Set-Location $PSScriptRoot
mvn spring-boot:run