param(
    [Parameter(Mandatory)]
    [ValidatePattern('^[a-z0-9][a-z0-9.-]*(?::[0-9]+)?/[a-z0-9]+(?:[._-][a-z0-9]+)*(?:/[a-z0-9]+(?:[._-][a-z0-9]+)*)*$')]
    [string]$ImagePrefix,

    [Parameter(Mandatory)]
    [ValidatePattern('^v(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$')]
    [ValidateLength(1, 128)]
    [string]$Version,

    [switch]$Push
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$registryHost = ($ImagePrefix -split '/', 2)[0]
if ($registryHost -ne 'localhost' -and $registryHost -notmatch '[.:]') {
    throw 'Specify a registry hostname in ImagePrefix.'
}
$commit = git -C $root rev-parse --verify HEAD
if ($LASTEXITCODE -ne 0) { throw 'Cannot resolve Git HEAD' }
$dirty = git -C $root status --porcelain --untracked-files=all -- backend qr-service frontend
if ($LASTEXITCODE -ne 0 -or $dirty) {
    throw 'Commit all changes in the three build contexts before labeling images with a Git SHA.'
}

$images = [ordered]@{
    backend = @{ Context = 'backend'; Target = 'runtime' }
    'qr-service' = @{ Context = 'qr-service'; Target = 'runtime' }
    frontend = @{ Context = 'frontend'; Target = 'runtime' }
    migrate = @{ Context = 'backend'; Target = 'migrations' }
}

foreach ($name in $images.Keys) {
    $image = "$ImagePrefix/$name"
    $definition = $images[$name]
    $buildOptions = @('--target', $definition.Target,
        '--label', "org.opencontainers.image.revision=$commit",
        '--label', "org.opencontainers.image.version=$Version",
        '-t', "${image}:sha-$commit", '-t', "${image}:$Version",
        (Join-Path $root $definition.Context))
    docker build @buildOptions
    if ($LASTEXITCODE -ne 0) { throw "Build failed for $name" }
}

if ($Push) {
    foreach ($name in $images.Keys) {
        foreach ($tag in "sha-$commit", $Version) {
            docker push "$ImagePrefix/${name}:$tag"
            if ($LASTEXITCODE -ne 0) { throw "Push failed for ${name}:$tag" }
        }
    }
}
