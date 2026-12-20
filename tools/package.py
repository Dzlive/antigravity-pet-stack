# SPDX-License-Identifier: GPL-3.0-only
"""Assemble only the declared files, then read and verify every archived byte."""
import hashlib
import json
from pathlib import Path
import re
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'out'
DOCS = {'LICENSE', 'CREDITS.md', 'DISCLAIMER.md', 'CHANGELOG.md', 'SECURITY.md'}
BASE = {'build.cjs', 'package.json', 'plugin/main.mjs', 'docs/INSTALL.md',
        'scripts/install.sh', 'scripts/launch.sh', 'src/intro.js', 'src/sound.js',
        'src/opening.css'} | DOCS
COMMON = {'预览.html', '使用说明.md', 'install.sh', 'launch.sh', 'dz-pet-stack/plugin.json',
          'dz-pet-stack/sidecars/pets/sidecar.json', 'dz-pet-stack/sidecars/pets/main.mjs',
          'dz-pet-stack/sidecars/pets/overlay.js', 'source/EDITION', 'source/README.md'} | DOCS
EDITIONS = {
    '开场版': ('Intro', {'src/intro-only.css', 'src/intro-only.js'}),
    '开场和宠物版': ('Intro-Pets', {'src/style.css', 'src/main.js', 'src/community-route.js', 'src/pets.js'})
}
PRIVATE = re.compile(
    r'[\\/](?:Users|home)[\\/][^\\/\s]+[\\/]|~[\\/]\.local[\\/]bin|sk-[\w-]{16,}|'
    r'(?:(?:github_pat|gh[pousr])_[\w-]{20,}|AIza[\w-]{34,}|AKIA[A-Z0-9]{16})|'
    r'-----BEGIN (?:[A-Z0-9 ]+ )?PRIVATE KEY|Bearer +[A-Za-z0-9_.-]{12,}|'
    r'[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:api[_-]?key|access_token)\s*[:=]\s*[\x22\x27]\S{10,}', re.I)


def check(name, data):
    text = data.decode('utf-8')
    if PRIVATE.search(text):
        raise ValueError('Potential private information in ' + name)
    if name.endswith('.md') or name.split('/')[-1] == 'LICENSE':
        return
    if name.endswith('main.mjs'):
        if "const address='127.0.0.1:'+port" not in text:
            raise ValueError('Review local address in ' + name)
        for prefix in ("http://'+address+'/json/", "ws://'+address", 'http://127.0.0.1:'):
            text = text.replace(prefix, '')
    if re.search(r'(?:https?|wss?)://', text, re.I):
        raise ValueError('Review URL in ' + name)


def collect(label, extra):
    base = ROOT / 'dist' / label
    expected = COMMON | {'source/' + f for f in BASE | extra}
    found = set()
    for f in base.rglob('*'):
        if f.resolve() != f or f.is_symlink() or not (f.is_file() or f.is_dir()):
            raise ValueError('Unexpected filesystem entry ' + str(f.relative_to(base)))
        if f.is_file() and f.name != '.DS_Store':
            found.add(f.relative_to(base).as_posix())
    if found != expected:
        raise ValueError('Unexpected or missing release files ' + str(sorted(found ^ expected)))
    files = {}
    for name in sorted(expected):
        data = (base / name).read_bytes()
        check(name, data)
        files[label + '/' + name] = data
    return files


def archive(dest, files):
    with ZipFile(dest, 'w', compression=ZIP_DEFLATED, compresslevel=9) as z:
        for name, data in files.items():
            entry = ZipInfo(name, (2026, 1, 1, 0, 0, 0))
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            z.writestr(entry, data, compress_type=ZIP_DEFLATED, compresslevel=9)
    with ZipFile(dest) as z:
        if z.testzip() or z.namelist() != list(files) or any(z.read(k) != v for k, v in files.items()):
            raise ValueError('Invalid archive ' + dest.name)
    return hashlib.sha256(dest.read_bytes()).hexdigest()


def main():
    version = json.loads((ROOT / 'package.json').read_text(encoding='utf-8'))['version']
    if not re.fullmatch(r'\d+\.\d+\.\d+', version):
        raise ValueError('Invalid version')
    artifacts = {}
    for label, (slug, extra) in EDITIONS.items():
        name = f'Antigravity-{slug}-macOS-v{version}.zip'
        for doc in ['README.md', f'docs/RELEASE-v{version}.md']:
            if name not in (ROOT / doc).read_text(encoding='utf-8'):
                raise ValueError('Missing asset name in ' + doc)
        artifacts[name] = collect(label, extra)
    OUT.mkdir(exist_ok=True)
    sums = []
    for name, files in artifacts.items():
        digest = archive(OUT / name, files)
        print(name, len(files), 'files verified')
        sums.append(digest + '  ' + name)
    (OUT / 'SHA256SUMS.txt').write_text('\n'.join(sums) + '\n', encoding='utf-8')


if __name__ == '__main__':
    main()
