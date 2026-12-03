"""Verify release ZIP allowlist, current runtime bytes and SHA-256 files."""
import hashlib
import json
import pathlib
import zipfile

root=pathlib.Path(__file__).resolve().parents[1]
version=json.loads((root/'extension/manifest.json').read_text('utf-8'))['version']
files={'manifest.json','LICENSE','core.js','content.js','sync-core.js','juliet-client.js','background.js','sync.html','sync.css','sync.js'}
for browser in ('chrome','firefox'):
    archive=root/'output/installable'/f'HangarExportJson-{version}-{browser}.zip'
    with zipfile.ZipFile(archive) as z:
        assert len(z.namelist())==len(files) and set(z.namelist())==files,'Unexpected archive contents'
        manifest=json.loads(z.read('manifest.json').decode('utf-8-sig'))
        assert manifest['version']==version and manifest['manifest_version']==3
        assert manifest['permissions']==['storage','scripting']
        assert manifest['optional_host_permissions']==['https://juliet.sibylla.fr/*']
        assert ('service_worker' in manifest['background'])==(browser=='chrome')
        assert ('scripts' in manifest['background'])==(browser=='firefox')
        assert ('browser_specific_settings' in manifest)==(browser=='firefox')
        for name in files-{'manifest.json','LICENSE'}:
            assert z.read(name)==(root/'extension'/name).read_bytes(),name
        assert z.read('LICENSE')==(root/'LICENSE').read_bytes()
    digest=hashlib.sha256(archive.read_bytes()).hexdigest()
    assert archive.with_suffix('.zip.sha256').read_text().split()[0]==digest,'Checksum mismatch'
    print(f'PASS {browser}: Manifest V3, scoped permissions, background, allowlist, current bytes, SHA-256 {digest}')
