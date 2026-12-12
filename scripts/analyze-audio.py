from pathlib import Path
import wave
import numpy as np

print('file rate bits channels seconds peak rms_dB dominantHz energyAbove2k% first last')
for path in sorted(Path('assets/sounds').glob('*.wav')):
    with wave.open(str(path)) as f:
        rate = f.getframerate()
        x = np.frombuffer(f.readframes(f.getnframes()), '<i2').astype(float)/32768
        power = abs(np.fft.rfft(x))**2
        print(path.stem,rate,8*f.getsampwidth(),f.getnchannels(),round(len(x)/rate,3),
              round(max(abs(x)),3),round(10*np.log10(np.mean(x*x)),1),
              round(power.argmax()*rate/len(x)),round(100*power[int(2000*len(x)/rate):].sum()/power.sum(),2),
              round(x[0],4),round(x[-1],4))
