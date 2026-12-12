# Original Paskulitan instruments. Mono, with shaped edges and no sample inputs.
from pathlib import Path
import wave
import numpy as np

rate = 24000
# pitches, spacing, tail, gain, voice
scores = {
    'touch': ([58],0,.068,.24,'wood'),
    'tick': ([64],0,.075,.29,'wood'),
    'clock': ([72],0,.213,.29,'wood'),
    'pop': ([62,69],.058,.15,.22,'bell'),
    'ready': ([55,62],.095,.21,.24,'wood'),
    'start': ([55,59,62,67],.085,.33,.26,'bell'),
    'urgent': ([69,64,69],.257,.295,.32,'pulse'),
    'rush': ([71,66,71,74],.182,.262,.33,'pulse'),
    'right': ([62,66,69],.082,.29,.29,'bell'),
    'miss': ([57,52],.125,.245,.26,'felt'),
    'pass': ([62,59],.068,.155,.21,'wood'),
    'score': ([55,59,62,71],.095,.32,.28,'wood'),
    'strike': ([55,50,47],.092,.245,.25,'felt'),
    'freeze': ([67,60],.049,.113,.25,'wood'),
    'envelope': ([52,59,64],.18,.3,.23,'pulse'),
    'ball': ([50,57,62],.062,.175,.23,'wood'),
    'end': ([62,57,55],.16,.41,.30,'felt'),
    'show': ([48,55,60,64,67,72],.106,.35,.28,'bell'),
    'podium': ([55,62,67,71,69,74,71,79],.129,.49,.28,'bell'),
    'fanfare': ([48,55,60,64,67,74,76],.109,.54,.29,'bell'),
}
for name,(notes,gap,duration,level,voice) in scores.items():
    audio = np.zeros(round(rate*(duration+gap*(len(notes)-1)+.04)))
    t = np.arange(round(duration*rate))/rate
    env = (1-np.exp(-t/.004))*np.exp(-3.4*t/duration)*np.minimum(1,(duration-t)/.028)
    for index,note in enumerate(notes):
        f = 440*2**((note-69)/12)
        angle = 2*np.pi*f*t
        signal = np.sin(angle)+.16*np.sin(2*angle)*np.exp(-14*t)
        if voice=='bell':
            signal += .115*np.sin(3.01*angle)*np.exp(-18*t)+.25*np.sin(.5*angle)
        if voice=='wood':
            signal += .24*np.sin(2.68*angle)*np.exp(-65*t)
        if voice=='pulse':
            signal += .5*np.sin(.5*angle)+.25*np.sin(2*angle)+.16*np.sin(1.5*angle)*np.exp(-7*t)
        start = round(index*gap*rate)
        audio[start:start+len(t)] += level*env*signal
    if name in ['podium','show','fanfare','right']:
        for interval in [0,4,7]:
            audio[start:start+len(t)] += .105*env*np.sin(t*2*np.pi*196*2**(interval/12))
    # Maintain the bass voice but reinforce phone-speaker mids on the first beat.
    if voice=='pulse':
        audio[:len(t)] += .12*env*np.sin(t*2*np.pi*(659 if name=='urgent' else 740))
    target={'touch':-22,'tick':-20,'clock':-17,'urgent':-14,'rush':-13,'freeze':-17}.get(name,-15.5)
    audio = .86*np.tanh(audio*10**(target/20)/np.sqrt(np.mean(audio**2))/.86)
    print(name, round(max(abs(audio)),3),round(10*np.log10(np.mean(audio**2)),1))
    assert abs(audio).max()<.86
    with wave.open(str(Path('assets/sounds')/(name+'.wav')), 'wb') as file:
        file.setparams((1,2,rate,0,'NONE',''))
        file.writeframes((audio*32767).astype('<i2').tobytes())
