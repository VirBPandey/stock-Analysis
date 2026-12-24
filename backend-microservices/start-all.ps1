$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $MyInvocation.MyCommand.Path

$projects = @(
    "AuthService",
    "StockService",
    "PortfolioService",
    "Gateway"
)

foreach ($project in $projects) {
    Start-Process `
        -FilePath "dotnet" `
        -ArgumentList "run --project `"$root\$project`"" `
        -WorkingDirectory $root `
        -WindowStyle Normal
}

Write-Host "Started AuthService (5101), StockService (5102), PortfolioService (5103), and Gateway (5120)."
