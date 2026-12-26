"""Verify release ZIP allowlist, current runtime bytes and SHA-256 files."""
import argparse
import hashlib
import json
import pathlib
import struct
import subprocess
import zipfile

root=pathlib.Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--git-ref', help='Also compare packaged sources to this committed Git ref')
args=parser.parse_args()
def git_bytes(name):
    return subprocess.check_output(['git','show',f'{args.git_ref}:{name}'],cwd=root)
version=json.loads((root/'extension/manifest.json').read_text('utf-8'))['version']
files={'manifest.json','LICENSE','errors.js','core.js','content.js','journal.js', 'sync-core.js','juliet-client.js','background.js','sync.html','sync.css','sync.js'}
files.add('rsi-html.js')
sizes=(16,32,48,64,96,128)
files.update(f'icons/icon-{size}.png' for size in sizes)
for browser in ('chrome','firefox'):
    expected_files=files | ({'vendor/purify.js','vendor/DOMPurify-LICENSE.txt'} if browser=='chrome' else set())
    archive=root/'output/installable'/f'HangarExportJson-{version}-{browser}.zip'
    unpacked=archive.with_suffix('')
    assert {p.relative_to(unpacked).as_posix() for p in unpacked.rglob('*') if p.is_file()}==expected_files,'Unexpected unpacked files'
    with zipfile.ZipFile(archive) as z:
        assert len(z.namelist())==len(expected_files) and set(z.namelist())==expected_files,'Unexpected archive contents'
        assert all(z.read(name)==(unpacked/name).read_bytes() for name in expected_files),'Unpacked files differ from ZIP'
        assert all(entry.date_time==(1980,1,1,0,0,0) for entry in z.infolist()),'Non-deterministic ZIP timestamps'
        manifest=json.loads(z.read('manifest.json').decode('utf-8-sig'))
        assert manifest['version']==version and manifest['manifest_version']==3
        assert manifest['permissions']==['storage','scripting']
        assert manifest['optional_host_permissions']==['https://juliet.sibylla.fr/*']
        assert manifest['icons']=={str(size):f'icons/icon-{size}.png' for size in sizes}
        assert ('service_worker' in manifest['background'])==(browser=='chrome')
        assert ('scripts' in manifest['background'])==(browser=='firefox')
        assert ('browser_specific_settings' in manifest)==(browser=='firefox')
        if browser=='firefox':
            assert manifest['browser_specific_settings']['gecko']['strict_min_version']=='148.0'
            assert 'vendor/purify.js' not in manifest['content_scripts'][0]['js']
        for raw in [(root/'extension/manifest.json').read_bytes()] + ([git_bytes('extension/manifest.json')] if args.git_ref else []):
            expected=json.loads(raw)
            if browser=='chrome':
                expected.pop('browser_specific_settings',None)
                expected['background'].pop('scripts',None)
            else:
                expected.pop('minimum_chrome_version',None)
                expected['background'].pop('service_worker',None)
                expected['content_scripts'][0]['js'].remove('vendor/purify.js')
            assert manifest==expected,'Manifest differs from source'
        for name in expected_files-{'manifest.json','LICENSE'}:
            assert z.read(name)==(root/'extension'/name).read_bytes(),name
        assert z.read('LICENSE')==(root/'LICENSE').read_bytes()
        if args.git_ref:
            for name in expected_files-{'manifest.json'}:
                source='LICENSE' if name=='LICENSE' else 'extension/'+name
                assert z.read(name)==git_bytes(source),'Not committed bytes: '+name
        for size in sizes:
            png=z.read(f'icons/icon-{size}.png')
            assert png[:8]==b'\x89PNG\r\n\x1a\n' and struct.unpack('>II',png[16:24])==(size,size),'Invalid icon'
    digest=hashlib.sha256(archive.read_bytes()).hexdigest()
    assert archive.with_suffix('.zip.sha256').read_text().split()[0]==digest,'Checksum mismatch'
    print(f'PASS {browser}: Manifest V3, scoped permissions, background, allowlist, current bytes, SHA-256 {digest}')
if args.git_ref:
    print(f'PASS packaged sources match Git {args.git_ref}')
