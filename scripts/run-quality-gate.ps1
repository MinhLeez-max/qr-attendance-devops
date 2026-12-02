
$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$exitCode = 0

function Invoke-Step {
    param(
        [string]$Name,
        [scriptblock]$Action
    )

    Write-Host ""
    Write-Host "================================"
    Write-Host $Name -ForegroundColor Cyan
    Write-Host "================================"

    & $Action

    if ($LASTEXITCODE -ne 0) {
        throw "$Name failed (Exit Code: $LASTEXITCODE)"
    }

    Write-Host "PASS: $Name" -ForegroundColor Green
}

Push-Location $root

try {
    Write-Host ""
    Write-Host "QR ATTENDANCE QUALITY GATE" -ForegroundColor Cyan

    $junitReports = @(
        "backend/test-results/unit-api.xml",
        "backend/test-results/integration.xml",
        "qr-service/test-results/unit-api.xml",
        "frontend/test-results/unit-component.xml"
    )

    foreach ($report in $junitReports) {
        $reportPath = Join-Path $root $report
        if (Test-Path -LiteralPath $reportPath -PathType Leaf) {
            Remove-Item -LiteralPath $reportPath -Force
        }
    }

    # Check required tools
    Get-Command node -ErrorAction Stop | Out-Null
    Get-Command npm.cmd -ErrorAction Stop | Out-Null
    Get-Command docker -ErrorAction Stop | Out-Null

    Invoke-Step "Docker Availability" {
        docker info --format "{{.ServerVersion}}"
    }

    # Remove stale coverage reports
    $services = @(
        "backend",
        "qr-service",
        "frontend"
    )

    foreach ($service in $services) {
        $coverage = Join-Path $root "$service/coverage"

        if (Test-Path $coverage) {
            Remove-Item $coverage -Recurse -Force
        }
    }

    $reportDir = Join-Path $root "reports/quality"

    if (Test-Path $reportDir) {
        Remove-Item $reportDir -Recurse -Force
    }

    # 1. Backend Lint
    Invoke-Step "Backend Lint" {
        npm.cmd --prefix backend run lint
    }

    # 2. Backend Tests
    Invoke-Step "Backend Tests" {
        npm.cmd --prefix backend run test:ci
    }

    # 3. QR Service Lint
    Invoke-Step "QR Service Lint" {
        npm.cmd --prefix qr-service run lint
    }

    # 4. QR Service Tests
    Invoke-Step "QR Service Tests" {
        npm.cmd --prefix qr-service run test:ci
    }

    # 5. Frontend Lint
    Invoke-Step "Frontend Lint" {
        npm.cmd --prefix frontend run lint
    }

    # 6. Frontend Tests
    Invoke-Step "Frontend Tests" {
        npm.cmd --prefix frontend run test:ci
    }

    # 7. Frontend Build
    Invoke-Step "Frontend Build" {
        npm.cmd --prefix frontend run build
    }

    # 8. Coverage Quality Gate
    Invoke-Step "Coverage Quality Gate" {
        node scripts/quality/check-coverage.cjs
    }

    # 9. PostgreSQL Integration Tests
    Invoke-Step "PostgreSQL Integration Tests" {
        powershell.exe -NoProfile `
            -ExecutionPolicy Bypass `
            -File scripts/run-integration-tests.ps1
    }

    Write-Host ""
    Write-Host "================================"
    Write-Host "QUALITY GATE: PASS" -ForegroundColor Green
    Write-Host "================================"
}
catch {
    $exitCode = 1

    Write-Host ""
    Write-Host $_.Exception.Message -ForegroundColor Red

    Write-Host "================================"
    Write-Host "QUALITY GATE: FAIL" -ForegroundColor Red
    Write-Host "================================"
}
finally {
    Pop-Location
}

exit $exitCode
