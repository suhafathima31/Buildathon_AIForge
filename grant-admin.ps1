# grant-admin.ps1
# Grants admin access on BOTH localhost and Sepolia in one command.
#
# Usage:
#   .\grant-admin.ps1 -Address 0xYourMetaMaskAddress

param(
    [string]$Address
)

if (-not $Address) {
    $Address = Read-Host "Enter your MetaMask wallet address (0x...)"
}

if (-not $Address -or $Address.Length -ne 42 -or -not $Address.StartsWith("0x")) {
    Write-Host ""
    Write-Host "[ERROR] Invalid address. Must be a 42-character hex string starting with 0x" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "===============================================================" -ForegroundColor Cyan
Write-Host "  Grant Admin Access to MetaMask Account" -ForegroundColor Cyan
Write-Host "===============================================================" -ForegroundColor Cyan
Write-Host "  Address: $Address" -ForegroundColor White
Write-Host ""

$env:ADMIN_ADDRESS = $Address
$web3Dir = Join-Path $PSScriptRoot "web3"

# Run for Localhost
Write-Host "---------------------------------------------------------------" -ForegroundColor Yellow
Write-Host "  Running for LOCALHOST..." -ForegroundColor Yellow
Write-Host "---------------------------------------------------------------" -ForegroundColor Yellow

Push-Location $web3Dir
npx hardhat run scripts/grant-admin-all.js --network localhost 2>&1
$localhostResult = $LASTEXITCODE
Pop-Location

if ($localhostResult -ne 0) {
    Write-Host "  [WARN] Localhost skipped or failed (is Hardhat node running?)" -ForegroundColor Yellow
    Write-Host ""
}

# Run for Sepolia
Write-Host "---------------------------------------------------------------" -ForegroundColor Blue
Write-Host "  Running for SEPOLIA..." -ForegroundColor Blue
Write-Host "---------------------------------------------------------------" -ForegroundColor Blue

Push-Location $web3Dir
npx hardhat run scripts/grant-admin-all.js --network sepolia 2>&1
$sepoliaResult = $LASTEXITCODE
Pop-Location

if ($sepoliaResult -ne 0) {
    Write-Host "  [WARN] Sepolia skipped or failed (check web3/.env for PRIVATE_KEY)" -ForegroundColor Yellow
    Write-Host ""
}

# Done
Write-Host ""
Write-Host "===============================================================" -ForegroundColor Green
Write-Host "  DONE! Summary:" -ForegroundColor Green
Write-Host "===============================================================" -ForegroundColor Green
Write-Host ""
Write-Host "  Your MetaMask ($Address) should now be admin on"
Write-Host "  all deployed networks." -ForegroundColor White
Write-Host ""
Write-Host "  Localhost: Connect MetaMask to http://127.0.0.1:8545 (Chain ID 1337)"
Write-Host "  Sepolia:   Make sure you have Sepolia ETH for gas"
Write-Host ""
