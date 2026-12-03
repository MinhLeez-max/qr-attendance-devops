param([switch]$SeedDemo)

$ErrorActionPreference = 'Stop'
$secret = Read-Host 'Neon direct connection string' -AsSecureString
$previous = @{}
$roles = @{
    DEMO_ADMIN_PASSWORD = 'admin'
    DEMO_LECTURER_PASSWORD = 'lecturer'
    DEMO_PASSWORD = 'student'
}
foreach ($name in (@('DATABASE_URL', 'NODE_ENV', 'ALLOW_DEMO_SEED') + @($roles.Keys))) {
    $previous[$name] = [Environment]::GetEnvironmentVariable($name, 'Process')
}

Push-Location (Join-Path $PSScriptRoot '../backend')
try {
    $url = [Net.NetworkCredential]::new('', $secret).Password
    $uri = $null
    if (![Uri]::TryCreate($url, [UriKind]::Absolute, [ref]$uri) -or
        $uri.Scheme -notin 'postgresql', 'postgres' -or
        $uri.Host -notlike '*.neon.tech' -or $uri.Host -match '-pooler\.' -or
        $uri.Query -notmatch '(?:^\?|&)sslmode=(?:require|verify-full)(?:&|$)') {
        throw 'Use a direct Neon PostgreSQL connection with TLS enabled.'
    }
    if ($SeedDemo -and $uri.AbsolutePath -cne '/qr_attendance_demo') {
        throw 'Demo seed requires a separate database named qr_attendance_demo.'
    }

    $env:DATABASE_URL = $url
    & npm.cmd run db:deploy
    if ($LASTEXITCODE -ne 0) { throw 'Prisma migration failed.' }

    if ($SeedDemo) {
        $chosen = @()
        foreach ($name in $roles.Keys) {
            $password = Read-Host "New demo password for $($roles[$name])" -AsSecureString
            try {
                $value = [Net.NetworkCredential]::new('', $password).Password
                if ($value.Length -lt 16 -or [Text.Encoding]::UTF8.GetByteCount($value) -gt 72 -or
                    $chosen -ccontains $value) {
                    throw 'Choose separate passwords with at least 16 characters and at most 72 UTF-8 bytes.'
                }
                $chosen += $value
                [Environment]::SetEnvironmentVariable($name, $value, 'Process')
            } finally {
                $password.Dispose()
            }
        }
        $env:ALLOW_DEMO_SEED = 'true'
        $env:NODE_ENV = 'development'
        & node.exe prisma/seed.js
        if ($LASTEXITCODE -ne 0) { throw 'Demo seed failed.' }
    }
} finally {
    foreach ($name in $previous.Keys) {
        [Environment]::SetEnvironmentVariable($name, $previous[$name], 'Process')
    }
    $secret.Dispose()
    Pop-Location
}
