"""Decode each actual bundled arrangement, measuring levels and duration."""
from pathlib import Path
import hashlib
import subprocess
import numpy as np

files = sorted(Path('assets/music').glob('*.m4a'))
catalog = Path('src/services/playlist.ts').read_text(encoding='utf8')
credits = Path('assets/MUSIC.md').read_text(encoding='utf8')
seen = set()
assert len(files) == catalog.count('assets/music/') == 20
for f in files:
    assert f.name in catalog and f.name in credits
    codec = subprocess.check_output(['ffprobe','-v','error','-show_entries','stream=codec_name','-of','csv=p=0',str(f)])
    assert codec.strip() == b'aac'
    pcm = subprocess.check_output(['ffmpeg','-v','error','-xerror','-threads','1','-i',str(f),'-ar','32000','-ac','1','-f','f32le','-'])
    x = np.frombuffer(pcm,'<f4')
    seconds = len(x)/32000
    peak = np.max(abs(x))
    rms = 10*np.log10(np.mean(x*x))
    key = hashlib.sha256(pcm).digest()
    assert key not in seen and seconds>50 and 0.2<peak<1 and -27<rms<-12, (f,seconds,peak,rms)
    seen.add(key)
    print(f.name, round(seconds,2), round(float(peak),3), round(float(rms),2))
print(len(seen),'decoded AAC tracks, bytes',sum(f.stat().st_size for f in files))
