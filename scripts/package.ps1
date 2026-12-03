$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path $PSScriptRoot -Parent
$manifestPath = Join-Path $projectRoot 'extension/manifest.json'
$sourceManifest = Get-Content -LiteralPath $manifestPath -Raw | ConvertFrom-Json
$releaseRoot = Join-Path $projectRoot 'output/installable'
# Explicit allowlist: never ship profiles, exports, dependencies or old build files.
$extensionFiles = @('core.js', 'content.js', 'sync-core.js', 'juliet-client.js', 'background.js', 'sync.html', 'sync.css', 'sync.js')
foreach ($browserTarget in @('chrome', 'firefox')) {
    $manifest = Get-Content -LiteralPath $manifestPath -Raw | ConvertFrom-Json
    if ($browserTarget -eq 'chrome') {
        $manifest.PSObject.Properties.Remove('browser_specific_settings')
        $manifest.background.PSObject.Properties.Remove('scripts')
    } else {
        $manifest.PSObject.Properties.Remove('minimum_chrome_version')
        $manifest.background.PSObject.Properties.Remove('service_worker')
    }
    $packageRoot = Join-Path $releaseRoot "HangarExportJson-$($sourceManifest.version)-$browserTarget"
    New-Item -ItemType Directory -Force -Path $packageRoot | Out-Null
    $manifest | ConvertTo-Json -Depth 20 | Set-Content -LiteralPath (Join-Path $packageRoot 'manifest.json') -Encoding utf8
    foreach ($name in $extensionFiles) {
        Copy-Item -LiteralPath (Join-Path $projectRoot "extension/$name") -Destination $packageRoot
    }
    Copy-Item -LiteralPath (Join-Path $projectRoot 'LICENSE') -Destination $packageRoot
    $archive = "$packageRoot.zip"
    $packageFiles = @('manifest.json', 'LICENSE') + $extensionFiles | ForEach-Object { Join-Path $packageRoot $_ }
    Compress-Archive -LiteralPath $packageFiles -DestinationPath $archive -Force
    Get-FileHash -LiteralPath $archive -Algorithm SHA256 | ForEach-Object {
        "$($_.Hash.ToLowerInvariant())  $(Split-Path $archive -Leaf)" | Set-Content -LiteralPath "$archive.sha256" -Encoding ascii
    }
    Write-Output $archive
}
