[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [ValidatePattern('^https://')]
    [string]$BaseUrl,

    [string]$PrivateKeyPath,

    [string]$ChromePath = 'C:\Program Files\Google\Chrome\Application\chrome.exe',

    [switch]$SkipBuild
)

$ErrorActionPreference = 'Stop'
$scriptRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$repoRoot = Split-Path -Parent $scriptRoot
$distRoot = Join-Path $repoRoot 'dist'
$secretsRoot = Join-Path $repoRoot '.enterprise-secrets'
$releaseRoot = Join-Path $repoRoot 'enterprise-release'

if (-not $PrivateKeyPath) {
    $PrivateKeyPath = Join-Path $secretsRoot 'jira-assistant-enterprise.pem'
}
$PrivateKeyPath = [System.IO.Path]::GetFullPath($PrivateKeyPath)
$BaseUrl = $BaseUrl.TrimEnd('/')

if (-not (Test-Path -LiteralPath $ChromePath -PathType Leaf)) {
    throw "Chrome executable was not found at $ChromePath"
}

if (-not $SkipBuild) {
    Push-Location $repoRoot
    try {
        & npm.cmd run build
        if ($LASTEXITCODE -ne 0) { throw 'Extension build failed.' }
    } finally {
        Pop-Location
    }
}

$package = Get-Content -LiteralPath (Join-Path $repoRoot 'package.json') -Raw | ConvertFrom-Json
$version = $package.version
$versionReleaseRoot = Join-Path $releaseRoot $version
$browsers = @('chrome', 'edge', 'opera')

New-Item -ItemType Directory -Path $secretsRoot -Force | Out-Null
New-Item -ItemType Directory -Path $versionReleaseRoot -Force | Out-Null

foreach ($browser in $browsers) {
    $browserRoot = Join-Path $distRoot $browser
    $manifestPath = Join-Path $browserRoot 'manifest.json'
    if (-not (Test-Path -LiteralPath $manifestPath -PathType Leaf)) {
        throw "Missing build manifest: $manifestPath"
    }

    $manifest = Get-Content -LiteralPath $manifestPath -Raw | ConvertFrom-Json
    $manifest | Add-Member -NotePropertyName update_url -NotePropertyValue "$BaseUrl/$browser/update.xml" -Force
    $manifest | ConvertTo-Json -Depth 20 | Set-Content -LiteralPath $manifestPath -Encoding UTF8
}

function Invoke-PackExtension {
    param(
        [Parameter(Mandatory = $true)][string]$Browser,
        [string]$KeyPath
    )

    $extensionRoot = Join-Path $distRoot $Browser
    $crxPath = "$extensionRoot.crx"
    $generatedKeyPath = "$extensionRoot.pem"

    if (Test-Path -LiteralPath $crxPath) { Remove-Item -LiteralPath $crxPath -Force }
    if (Test-Path -LiteralPath $generatedKeyPath) { Remove-Item -LiteralPath $generatedKeyPath -Force }

    $arguments = @("--pack-extension=$extensionRoot")
    if ($KeyPath) { $arguments += "--pack-extension-key=$KeyPath" }

    $process = Start-Process -FilePath $ChromePath -ArgumentList $arguments -Wait -PassThru -WindowStyle Hidden
    if ($process.ExitCode -ne 0 -or -not (Test-Path -LiteralPath $crxPath -PathType Leaf)) {
        throw "Chrome could not package the $Browser extension. Exit code: $($process.ExitCode)"
    }

    return @{ CrxPath = $crxPath; GeneratedKeyPath = $generatedKeyPath }
}

if (-not (Test-Path -LiteralPath $PrivateKeyPath -PathType Leaf)) {
    $firstPackage = Invoke-PackExtension -Browser 'chrome'
    Move-Item -LiteralPath $firstPackage.GeneratedKeyPath -Destination $PrivateKeyPath
} else {
    $firstPackage = Invoke-PackExtension -Browser 'chrome' -KeyPath $PrivateKeyPath
}

$packageResults = @{ chrome = $firstPackage }
foreach ($browser in @('edge', 'opera')) {
    $packageResults[$browser] = Invoke-PackExtension -Browser $browser -KeyPath $PrivateKeyPath
}

$extensionId = & node (Join-Path $scriptRoot 'extension-id.mjs') $PrivateKeyPath
if ($LASTEXITCODE -ne 0 -or $extensionId -notmatch '^[a-p]{32}$') {
    throw 'Could not calculate the corporate extension ID.'
}

foreach ($browser in $browsers) {
    $browserReleaseRoot = Join-Path $versionReleaseRoot $browser
    New-Item -ItemType Directory -Path $browserReleaseRoot -Force | Out-Null

    $releaseCrxPath = Join-Path $browserReleaseRoot 'jira-assistant.crx'
    Copy-Item -LiteralPath $packageResults[$browser].CrxPath -Destination $releaseCrxPath -Force

    $updateXml = @"
<?xml version="1.0" encoding="UTF-8"?>
<gupdate xmlns="http://www.google.com/update2/response" protocol="2.0">
  <app appid="$extensionId">
    <updatecheck codebase="$BaseUrl/$browser/jira-assistant.crx" version="$version" />
  </app>
</gupdate>
"@
    Set-Content -LiteralPath (Join-Path $browserReleaseRoot 'update.xml') -Value $updateXml -Encoding UTF8

    $zipPath = Join-Path $browserReleaseRoot "jira-assistant-$browser-$version.zip"
    if (Test-Path -LiteralPath $zipPath) { Remove-Item -LiteralPath $zipPath -Force }
    Compress-Archive -Path (Join-Path $distRoot "$browser\*") -DestinationPath $zipPath -CompressionLevel Optimal
}

$stalePolicyFiles = @('install-chrome.reg', 'install-edge.reg')
foreach ($file in $stalePolicyFiles) {
    $path = Join-Path $versionReleaseRoot $file
    if (Test-Path -LiteralPath $path) { Remove-Item -LiteralPath $path -Force }
}

$chromePolicy = @"
Policy: ExtensionInstallForcelist
Registry path: HKEY_LOCAL_MACHINE\SOFTWARE\Policies\Google\Chrome\ExtensionInstallForcelist
Value name: Choose an unused numeric value; do not overwrite an existing entry.
Value data: $extensionId;$BaseUrl/chrome/update.xml
"@
Set-Content -LiteralPath (Join-Path $versionReleaseRoot 'chrome-policy.txt') -Value $chromePolicy -Encoding UTF8

$edgePolicy = @"
Policy: ExtensionInstallForcelist
Registry path: HKEY_LOCAL_MACHINE\SOFTWARE\Policies\Microsoft\Edge\ExtensionInstallForcelist
Value name: Choose an unused numeric value; do not overwrite an existing entry.
Value data: $extensionId;$BaseUrl/edge/update.xml
"@
Set-Content -LiteralPath (Join-Path $versionReleaseRoot 'edge-policy.txt') -Value $edgePolicy -Encoding UTF8

$checksums = Get-ChildItem -LiteralPath $versionReleaseRoot -Recurse -File |
    Where-Object { $_.Name -ne 'SHA256SUMS.txt' } |
    ForEach-Object {
        $relativePath = $_.FullName.Substring($versionReleaseRoot.Length + 1).Replace('\', '/')
        $hash = (Get-FileHash -LiteralPath $_.FullName -Algorithm SHA256).Hash.ToLowerInvariant()
        "$hash  $relativePath"
    }
Set-Content -LiteralPath (Join-Path $versionReleaseRoot 'SHA256SUMS.txt') -Value $checksums -Encoding ASCII

Write-Host "Enterprise extension version: $version"
Write-Host "Extension ID: $extensionId"
Write-Host "Private key: $PrivateKeyPath"
Write-Host "Release files: $versionReleaseRoot"
