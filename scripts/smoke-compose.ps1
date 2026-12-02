param(
    [switch]$Development,
    [switch]$NoCache,
    [string]$RegistryImagePrefix,
    [string]$RegistryImageTag
)

$ErrorActionPreference = 'Stop'
$useRegistry = [bool]$RegistryImagePrefix
if ($useRegistry -ne [bool]$RegistryImageTag -or ($useRegistry -and $NoCache)) {
    throw 'Provide both registry parameters together and omit NoCache in registry mode.'
}
$root = Split-Path -Parent $PSScriptRoot
$project = 'qr-attendance-smoke-' + [Guid]::NewGuid().ToString('N').Substring(0, 8)
$temp = Join-Path $root 'tmp'
New-Item -ItemType Directory -Force -Path $temp | Out-Null
$override = Join-Path $temp "$project.yml"
@'
services:
  postgres:
    volumes: !reset []
    tmpfs:
      - /var/lib/postgresql/data
'@ | Set-Content -LiteralPath $override -Encoding ASCII

function New-SmokePort {
    $listener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, 0)
    $listener.Start()
    try { return $listener.LocalEndpoint.Port }
    finally { $listener.Stop() }
}

function Invoke-Compose {
    docker compose @composeOptions @args
    if ($LASTEXITCODE -ne 0) { throw "Compose $($args[0]) failed (exit $LASTEXITCODE)" }
}

function Invoke-AppRequest($method, $path, $expectedStatus, $token, $payload) {
    $options = @{
        Uri = "$origin/api$path"
        Method = $method
        UseBasicParsing = $true
        TimeoutSec = 15
    }
    if ($token) { $options.Headers = @{ Authorization = "Bearer $token" } }
    if ($null -ne $payload) {
        $options.ContentType = 'application/json'
        $options.Body = $payload | ConvertTo-Json -Compress
    }

    $result = $null
    try {
        $result = Invoke-WebRequest @options
        $status = [int]$result.StatusCode
    }
    catch {
        $status = [int]$_.Exception.Response.StatusCode
        if (!$status) { throw "Request failed: $method $path" }
    }
    if ($status -ne $expectedStatus) {
        throw "$method $path returned $status, expected $expectedStatus"
    }
    Write-Host "$method $path $status"
    if ($result) { return ($result.Content | ConvertFrom-Json).data }
}

$settings = @{
    POSTGRES_DB = 'qr_attendance_compose_smoke'
    POSTGRES_USER = 'attendance_smoke'
    POSTGRES_PASSWORD = [Guid]::NewGuid().ToString('N')
    JWT_SECRET = [Guid]::NewGuid().ToString('N')
    QR_TOKEN_SECRET = [Guid]::NewGuid().ToString('N')
    QR_INTERNAL_API_KEY = [Guid]::NewGuid().ToString('N')
    QR_EXPIRATION_SECONDS = '60'
    FRONTEND_BIND = '127.0.0.1'
    FRONTEND_PORT = [string](New-SmokePort)
    NODE_ENV = 'test'
    ALLOW_DEMO_SEED = 'true'
    DEMO_PASSWORD = [Guid]::NewGuid().ToString('N')
}
$origin = "http://127.0.0.1:$($settings.FRONTEND_PORT)"
$settings.APP_ORIGIN = $origin
$settings.DATABASE_URL = "postgresql://$($settings.POSTGRES_USER):$($settings.POSTGRES_PASSWORD)@postgres:5432/$($settings.POSTGRES_DB)?schema=public"
if ($Development) {
    $settings.DEV_POSTGRES_PORT = [string](New-SmokePort)
    $settings.DEV_BACKEND_PORT = [string](New-SmokePort)
    $settings.DEV_QR_PORT = [string](New-SmokePort)
}
$composeOptions = @('--project-name', $project, '--env-file', (Join-Path $root 'compose.env.example'),
    '-f', (Join-Path $root 'compose.app.yml'))
if ($Development) { $composeOptions += @('-f', (Join-Path $root 'compose.app.dev.yml')) }
if ($useRegistry) {
    $settings.REGISTRY_IMAGE_PREFIX = $RegistryImagePrefix
    $settings.REGISTRY_IMAGE_TAG = $RegistryImageTag
    $composeOptions += @('-f', (Join-Path $root 'compose.app.registry.yml'))
}
$composeOptions += @('-f', $override)
$previous = @{}
foreach ($name in $settings.Keys) {
    $previous[$name] = [Environment]::GetEnvironmentVariable($name)
    [Environment]::SetEnvironmentVariable($name, $settings[$name])
}

$smokePassed = $false
try {
    Invoke-Compose config --quiet
    try {
        $startupOptions = @('--build')
        if ($useRegistry) {
            Invoke-Compose pull --policy always
            $startupOptions = @('--no-build', '--pull', 'never')
        }
        elseif ($NoCache) {
            Invoke-Compose build --no-cache
            $startupOptions = @('--no-build')
        }
        Invoke-Compose up -d @startupOptions --wait --wait-timeout 150
    }
    catch {
        $startupError = $_
        $migrationLog = (docker compose @composeOptions logs --no-color --tail 30 migrate) -join [Environment]::NewLine
        foreach ($name in 'DATABASE_URL','POSTGRES_PASSWORD','JWT_SECRET','QR_TOKEN_SECRET','QR_INTERNAL_API_KEY','DEMO_PASSWORD') {
            $migrationLog = $migrationLog.Replace($settings[$name], '[redacted]')
        }
        if ($migrationLog) { Write-Host $migrationLog }
        throw $startupError
    }
    Invoke-Compose run --rm --no-deps -e NODE_ENV -e ALLOW_DEMO_SEED -e DEMO_PASSWORD migrate node prisma/seed.js

    $lecturer = Invoke-AppRequest POST '/auth/login' 200 $null @{ email = 'lecturer@example.com'; password = $env:DEMO_PASSWORD }
    $student = Invoke-AppRequest POST '/auth/login' 200 $null @{ email = 'student1@example.com'; password = $env:DEMO_PASSWORD }
    $classes = Invoke-AppRequest GET '/classes' 200 $lecturer.accessToken $null
    $class = $classes.items | Where-Object classCode -eq 'DEVOPS01' | Select-Object -First 1
    if (!$class.id) { throw 'The seeded class was not returned' }
    $session = Invoke-AppRequest POST '/attendance/sessions' 201 $lecturer.accessToken @{ classId = $class.id; title = 'Compose smoke test' }
    if (!$session.id) { throw 'No session ID returned' }
    $qr = Invoke-AppRequest POST "/attendance/sessions/$($session.id)/qr" 200 $lecturer.accessToken $null
    if (!$qr.token -or $qr.qrImage -notlike 'data:image/png;base64,*') { throw 'QR response has no token or PNG' }
    $checkIn = @{ token = $qr.token }
    $null = Invoke-AppRequest POST '/attendance/check-in' 201 $student.accessToken $checkIn
    $null = Invoke-AppRequest POST '/attendance/check-in' 409 $student.accessToken $checkIn
    $history = Invoke-AppRequest GET '/attendance/history' 200 $student.accessToken $null
    $record = @($history.items | Where-Object sessionId -eq $session.id)
    if ($record.Count -ne 1) { throw 'Expected one persisted attendance record' }
    $null = Invoke-AppRequest PATCH "/attendance/sessions/$($session.id)/close" 200 $lecturer.accessToken $null
    $smokePassed = $true
}
finally {
    try { Invoke-Compose down }
    catch {
        if ($smokePassed) { throw }
        Write-Warning "Cleanup also failed for $project. Inspect this project after Docker recovers."
    }
    finally {
        foreach ($name in $previous.Keys) {
            [Environment]::SetEnvironmentVariable($name, $previous[$name])
        }
        Remove-Item -LiteralPath $override
    }
}
Write-Host "PASS: Compose QR attendance smoke test ($project)"
