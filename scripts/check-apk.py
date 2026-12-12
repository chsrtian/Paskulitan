"""Check local release payload, including byte identity of offline audio."""
from collections import Counter
from hashlib import sha256
from pathlib import Path
from zipfile import ZipFile

for path in [Path('releases/Paskulitan-v0.3.apk'), Path('android/app/build/outputs/apk/release/app-release.apk')]:
    print(path.name, path.stat().st_size, sha256(path.read_bytes()).hexdigest())
    with ZipFile(path) as apk:
        assert apk.testzip() is None
        assert apk.read('assets/index.android.bundle')[:8].hex() == 'c61fbc03c103191f'
        assert {p.split('/')[1] for p in apk.namelist() if p.endswith('.so')} == {'arm64-v8a'}
        for ext in ['.bundle','.m4a','.wav','.dex','.so','.png']:
            entries = [p for p in apk.infolist() if p.filename.endswith(ext)]
            print(ext,len(entries),sum(p.file_size for p in entries),sum(p.compress_size for p in entries))
        if path.name == 'app-release.apk':
            expected = Counter(sha256(p.read_bytes()).digest() for p in Path('assets').rglob('*') if p.suffix in {'.wav','.m4a'})
            actual = Counter(sha256(apk.read(p)).digest() for p in apk.namelist() if p.endswith(('.wav','.m4a')))
            assert sum(expected.values())==41 and expected==actual
            bundle=apk.read("assets/index.android.bundle")
            for label in [b'ExpoDocumentPicker', b'Pamasko o Bayong', b'Trip to Jerusalem', b'Medya Noche Finale']:
                assert label in bundle
            print('All 41 local audio files match. ARM64 and Hermes checked.')
