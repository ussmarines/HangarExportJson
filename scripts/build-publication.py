"""Build a local, allowlisted submission dossier. Does not publish or sign."""
import hashlib
import json
import pathlib
import struct
import subprocess
import zipfile

ROOT = pathlib.Path(__file__).resolve().parents[1]
VERSION = json.loads((ROOT / 'extension/manifest.json').read_text('utf-8'))['version']
OUT = ROOT / 'output/publication' / VERSION
OUT.mkdir(parents=True, exist_ok=True)

def sha(data):
    return hashlib.sha256(data).hexdigest()

def write_zip(target, entries):
    with zipfile.ZipFile(target, 'w', compression=zipfile.ZIP_DEFLATED) as archive:
        for name, data in sorted(entries.items()):
            info = zipfile.ZipInfo(name)  # Fixed metadata; source bytes determine the ZIP.
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o644 << 16
            archive.writestr(info, data)
    with zipfile.ZipFile(target) as archive:
        assert set(archive.namelist()) == set(entries)
        assert all(archive.read(name) == data for name, data in entries.items())

# Only tracked files, never local output or profiles.
names = subprocess.check_output(['git', 'ls-files', '-z'], cwd=ROOT).decode().split('\0')
root_files = {'README.md', 'README.fr.md', 'LICENSE', 'THIRD_PARTY_NOTICES.md', 'CHANGELOG.md', 'PRIVACY.md', 'TESTING.md', 'package.json', 'package-lock.json'}
source_roots = {'extension', 'scripts', 'tests', 'contracts', 'docs', 'assets', 'deliverables'}
suffixes = {'.md', '.html', '.css', '.js', '.cjs', '.mjs', '.py', '.ps1', '.json', '.svg', '.png', '.txt'}
sources = {}
for name in sorted(set(filter(None, names))):
    relative = pathlib.PurePosixPath(name)
    if name not in root_files and not (relative.parts[0] in source_roots and relative.suffix in suffixes):
        continue
    assert not any(part.startswith('.') or part in ('node_modules', '__pycache__') for part in relative.parts), name
    assert not any(word in relative.name.lower() for word in ('.env', 'credentials', 'secrets')), name
    source = ROOT / name
    assert source.is_file() and not source.is_symlink() and source.resolve().is_relative_to(ROOT.resolve()), name
    sources[name] = source.read_bytes()
assert root_files.issubset(sources)
source_tree = [{'path': name, 'sha256': sha(data)} for name, data in sorted(sources.items())]
source_digest = sha(json.dumps(source_tree, separators=(',', ':'), ensure_ascii=False).encode())
source_zip = OUT / f'HangarExportJson-{VERSION}-source.zip'
write_zip(source_zip, sources)

files = {}
for browser in ('chrome', 'firefox'):
    name = f'HangarExportJson-{VERSION}-{browser}.zip'
    archive = ROOT / 'output/installable' / name
    digest = sha(archive.read_bytes())
    assert archive.with_suffix('.zip.sha256').read_text().split()[0] == digest
    with zipfile.ZipFile(archive) as package:
        for entry in package.namelist():
            relative = pathlib.PurePosixPath(entry)
            assert not relative.is_absolute() and '..' not in relative.parts and '\\' not in entry
            expected = ROOT / ('LICENSE' if entry == 'LICENSE' else 'extension/' + entry)
            assert 'extension/' + entry in sources or entry == 'LICENSE', entry
            if entry != 'manifest.json':
                assert package.read(entry) == expected.read_bytes(), entry
    files[name] = archive.read_bytes()
    files[name + '.sha256'] = archive.with_suffix('.zip.sha256').read_bytes()
files[source_zip.name] = source_zip.read_bytes()
files['PRIVACY.md'] = (ROOT / 'PRIVACY.md').read_bytes()
for source in sorted((ROOT / 'docs/publication').glob('*.md')):
    assert source.relative_to(ROOT).as_posix() in sources, source
    files['submission/' + source.name] = source.read_bytes()
screens = json.loads((ROOT / 'assets/store/screenshots.json').read_text('utf-8'))
assert screens['version'] == VERSION and screens['synthetic'] and not screens['realAccounts']
assert set(screens['screenshots']) == {k+'-1280x800.png' for k in ('export','comparison','access-denied')}
for source in sorted((ROOT / 'assets/store').iterdir()):
    assert source.relative_to(ROOT).as_posix() in sources, source
    if source.suffix not in ('.png', '.json'):
        continue
    data = source.read_bytes()
    if source.suffix == '.png':
        assert data[:8] == b'\x89PNG\r\n\x1a\n'
        size = struct.unpack('>II', data[16:24])
        expected = (440, 280) if source.name == 'promo-small.png' else (1400, 560) if source.name == 'promo-marquee.png' else (1280, 800)
        assert size == expected, source.name
    files['store/' + source.name] = data
files['store/icon-128.png'] = (ROOT / 'extension/icons/icon-128.png').read_bytes()
for name, data in files.items():
    destination = OUT / name
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_bytes(data)

checks = ROOT / f'docs/evidence/publication-{VERSION}.json'
validation = json.loads(checks.read_text('utf-8')) if checks.exists() else {'status': 'NOT_RECORDED'}
dirty = bool(subprocess.check_output(['git', 'status', '--porcelain'], cwd=ROOT))
receipt = {
    'version': VERSION,
    'status': 'PREPARED_LOCAL_UNSIGNED',
    'published': False,
    'gitHead': subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=ROOT, text=True).strip(),
    'workingTreeDirty': dirty,
    'sourceTreeSha256': source_digest,
    'sourceFiles': source_tree,
    'artifacts': [{'path': name, 'sha256': sha(data), 'bytes': len(data)} for name, data in sorted(files.items())],
    'validation': validation,
    'externalSteps': (['Commit selected candidate and rebuild provenance'] if dirty else []) + ['Owner manual test acceptance', 'Verify public privacy/support URLs', 'Publisher sign-in and private reviewer access if required', 'Mozilla signing and store reviews', 'Store-installed production acceptance'],
}
receipt_bytes = (json.dumps(receipt, ensure_ascii=False, indent=2) + '\n').encode()
(OUT / 'publication.json').write_bytes(receipt_bytes)
files['publication.json'] = receipt_bytes
files['SHA256SUMS.txt'] = ''.join(f'{sha(data)}  {name}\n' for name, data in sorted(files.items())).encode()
(OUT / 'SHA256SUMS.txt').write_bytes(files['SHA256SUMS.txt'])
bundle = ROOT / 'output/publication' / f'HangarExportJson-{VERSION}-publication.zip'
write_zip(bundle, files)
bundle.with_suffix('.zip.sha256').write_text(f'{sha(bundle.read_bytes())}  {bundle.name}\n', encoding='ascii')
print(f'PASS local submission dossier: {len(sources)} source files, {len(files)} artifacts, source tree {source_digest}')
print(bundle)
