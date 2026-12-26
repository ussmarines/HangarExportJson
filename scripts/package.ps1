$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path $PSScriptRoot -Parent
$manifestPath = Join-Path $projectRoot 'extension/manifest.json'
$sourceManifest = Get-Content -LiteralPath $manifestPath -Raw | ConvertFrom-Json
$releaseRoot = Join-Path $projectRoot 'output/installable'
# Explicit allowlist: never ship profiles, exports, dependencies or old build files.
$commonFiles = @('errors.js', 'core.js', 'rsi-html.js', 'content.js', 'journal.js', 'sync-core.js', 'juliet-client.js', 'background.js', 'sync.html', 'sync.css', 'sync.js')
$iconFiles = @('16', '32', '48', '64', '96', '128') | ForEach-Object { "icons/icon-$_.png" }
foreach ($browserTarget in @('chrome', 'firefox')) {
    $extensionFiles = $commonFiles
    $manifest = Get-Content -LiteralPath $manifestPath -Raw | ConvertFrom-Json
    if ($browserTarget -eq 'chrome') {
        $manifest.PSObject.Properties.Remove('browser_specific_settings')
        $manifest.background.PSObject.Properties.Remove('scripts')
        $extensionFiles += @('vendor/purify.js', 'vendor/DOMPurify-LICENSE.txt')
    } else {
        $manifest.PSObject.Properties.Remove('minimum_chrome_version')
        $manifest.background.PSObject.Properties.Remove('service_worker')
        $manifest.content_scripts[0].js = @($manifest.content_scripts[0].js | Where-Object { $_ -ne 'vendor/purify.js' })
    }
    $packageRoot = Join-Path $releaseRoot "HangarExportJson-$($sourceManifest.version)-$browserTarget"
    New-Item -ItemType Directory -Force -Path $packageRoot | Out-Null
    $manifest | ConvertTo-Json -Depth 20 | Set-Content -LiteralPath (Join-Path $packageRoot 'manifest.json') -Encoding utf8
    foreach ($name in $extensionFiles) {
        $destination = Join-Path $packageRoot $name
        New-Item -ItemType Directory -Force -Path (Split-Path $destination -Parent) | Out-Null
        Copy-Item -LiteralPath (Join-Path $projectRoot "extension/$name") -Destination $destination
    }
    New-Item -ItemType Directory -Force -Path (Join-Path $packageRoot 'icons') | Out-Null
    foreach ($name in $iconFiles) {
        Copy-Item -LiteralPath (Join-Path $projectRoot "extension/$name") -Destination (Join-Path $packageRoot $name)
    }
    Copy-Item -LiteralPath (Join-Path $projectRoot 'LICENSE') -Destination $packageRoot
    $archive = "$packageRoot.zip"
    # Preserve allowlisted relative paths and fix metadata before opening each entry.
    Add-Type -AssemblyName System.IO.Compression
    $stream = [System.IO.File]::Open($archive, [System.IO.FileMode]::Create)
    $zip = [System.IO.Compression.ZipArchive]::new($stream, [System.IO.Compression.ZipArchiveMode]::Create)
    try {
        foreach ($name in (@('manifest.json', 'LICENSE') + $extensionFiles + $iconFiles)) {
            $entry = $zip.CreateEntry($name, [System.IO.Compression.CompressionLevel]::Optimal)
            $entry.LastWriteTime = [DateTimeOffset]::new(1980, 1, 1, 0, 0, 0, [TimeSpan]::Zero)
            $sourceStream = [System.IO.File]::OpenRead((Join-Path $packageRoot $name))
            try {
                $entryStream = $entry.Open()
                try { $sourceStream.CopyTo($entryStream) } finally { $entryStream.Dispose() }
            } finally { $sourceStream.Dispose() }
        }
    } finally { $zip.Dispose(); $stream.Dispose() }
    Get-FileHash -LiteralPath $archive -Algorithm SHA256 | ForEach-Object {
        "$($_.Hash.ToLowerInvariant())  $(Split-Path $archive -Leaf)" | Set-Content -LiteralPath "$archive.sha256" -Encoding ascii
    }
    Write-Output $archive
}
