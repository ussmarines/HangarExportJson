"""Assemble copy-ready Firefox submission files without uploading or signing."""
import hashlib
import json
from pathlib import Path
import zipfile

ROOT = Path(__file__).resolve().parents[1]
VERSION = json.loads((ROOT / 'extension/manifest.json').read_text('utf-8'))['version']
OUT = ROOT / 'output/firefox-submission' / VERSION
PUBLICATION = ROOT / 'output/publication' / VERSION
files = {}

def add(name, source):
    files[name] = source.read_bytes()

def section(source, heading):
    text = source.read_text('utf-8')
    return text.split('## ' + heading + '\n', 1)[1].split('\n## ', 1)[0].strip() + '\n'

addon = f'HangarExportJson-{VERSION}-firefox.zip'
add(addon, ROOT / 'output/installable' / addon)
add(addon + '.sha256', ROOT / 'output/installable' / (addon + '.sha256'))
assert hashlib.sha256(files[addon]).hexdigest() == files[addon + '.sha256'].decode().split()[0]
with zipfile.ZipFile(ROOT / 'output/installable' / addon) as archive:
    manifest = json.loads(archive.read('manifest.json').decode('utf-8-sig'))
    assert manifest['version'] == VERSION
    assert manifest['browser_specific_settings']['gecko']['id'] == 'hangarexportjson@ussmarines'
    assert not any(name.startswith('vendor/') for name in archive.namelist())
source = f'HangarExportJson-{VERSION}-source.zip'
add(source, PUBLICATION / source)
for name in ['PRIVACY.md', 'LICENSE']:
    add(name, ROOT / name)
add('LIRE-AVANT-ENVOI.md', ROOT / 'docs/publication/FIREFOX.md')
add('validation.json', ROOT / f'docs/evidence/publication-{VERSION}.json')
add('provenance.json', PUBLICATION / 'publication.json')
for locale, headings in [('fr', ['Résumé court', 'Description']), ('en', ['Short summary', 'Description'])]:
    listing = ROOT / f'docs/publication/listing-{locale}.md'
    for field, heading in zip(['resume', 'description'], headings):
        files[f'textes/{field}-{locale}.txt'] = section(listing, heading).encode('utf-8')
add('textes/notes-version-fr.txt', ROOT / 'docs/publication/release-notes.md')
add('textes/notes-version-en.txt', ROOT / 'docs/publication/release-notes-en.md')
english_notes = ROOT / 'docs/publication/reviewer-notes.md'
assert len(english_notes.read_bytes().decode('utf-8')) <= 3000, 'English reviewer notes exceed the AMO field limit'
add('textes/reviewer-notes-en.txt', english_notes)
add('textes/permissions-et-donnees.md', ROOT / 'docs/publication/permission-disclosures.md')
reviewer_notes = ROOT / 'docs/publication/reviewer-notes-fr.md'
assert len(reviewer_notes.read_text('utf-8')) <= 3000, 'French reviewer notes exceed the AMO field limit'
add('textes/reviewer-notes-fr.txt', reviewer_notes)
add('images/icon-128.png', ROOT / 'extension/icons/icon-128.png')
for name in ['export-1280x800.png', 'comparison-1280x800.png', 'access-denied-1280x800.png']:
    add('images/' + name, ROOT / 'assets/store' / name)
files['SHA256SUMS.txt'] = ''.join(
    f'{hashlib.sha256(data).hexdigest()}  {name}\n' for name, data in sorted(files.items())
).encode('utf-8')
OUT.mkdir(parents=True, exist_ok=True)
for name, data in files.items():
    target = OUT / name
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(data)
bundle = OUT.parent / f'HangarExportJson-{VERSION}-firefox-submission.zip'
with zipfile.ZipFile(bundle, 'w', compression=zipfile.ZIP_DEFLATED) as archive:
    for name, data in sorted(files.items()):
        info = zipfile.ZipInfo(name)
        info.compress_type = zipfile.ZIP_DEFLATED
        info.external_attr = 0o644 << 16
        archive.writestr(info, data)
with zipfile.ZipFile(bundle) as archive:
    assert len(archive.namelist()) == len(files)
    assert all(archive.read(name) == data for name, data in files.items())
digest = hashlib.sha256(bundle.read_bytes()).hexdigest()
bundle.with_suffix('.zip.sha256').write_text(f'{digest}  {bundle.name}\n', encoding='ascii')
print(f'PASS Firefox preparation: {len(files)} verified files, SHA-256 {digest}')
print(bundle)
