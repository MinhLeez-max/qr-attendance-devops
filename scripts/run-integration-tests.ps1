
$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot

$project = "qr-attendance-test"

$composeFile = Join-Path $root "docker-compose.test.yml"

$oldDatabaseUrl = $env:DATABASE_URL

$exitCode = 0

function Assert-Success {
    param([string]$Message)

    if ($LASTEXITCODE -ne 0) {
        throw $Message
    }
}

Push-Location $root

try {
    Write-Host "Starting PostgreSQL Test..." -ForegroundColor Cyan

    docker compose `
        -p $project `
        -f $composeFile `
        up -d --wait

    Assert-Success "Cannot start test database"

    Set-Location (Join-Path $root "backend")

    $env:DATABASE_URL = `
        "postgresql://attendance_test:attendance_test_password@127.0.0.1:5434/qr_attendance_test?schema=public"

    Write-Host "Applying Prisma migrations..." -ForegroundColor Cyan

    npx prisma migrate deploy

    Assert-Success "Migration failed"

    Write-Host "Generating Prisma Client..." -ForegroundColor Cyan

    npx prisma generate

    Assert-Success "Prisma generate failed"

    Write-Host "Running Integration Tests..." -ForegroundColor Cyan

    npm run test:integration

    Assert-Success "Integration tests failed"

    Write-Host "All Integration Tests passed" `
        -ForegroundColor Green
}
catch {
    $exitCode = 1

    Write-Host $_ -ForegroundColor Red
}
finally {
    if ($null -eq $oldDatabaseUrl) {
        Remove-Item Env:DATABASE_URL `
            -ErrorAction SilentlyContinue
    }
    else {
        $env:DATABASE_URL = $oldDatabaseUrl
    }

    Set-Location $root

    Write-Host "Cleaning test environment..." -ForegroundColor Yellow

    try {
        docker compose `
            -p $project `
            -f $composeFile `
            down --remove-orphans

        Assert-Success "Cleanup failed"
    }
    catch {
        $exitCode = 1
        Write-Host $_ -ForegroundColor Red
    }
    finally {
        Pop-Location
    }
}

exit $exitCode
