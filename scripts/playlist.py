"""Render original instrumental dance charts using numpy and FFmpeg, one track at a time."""
import json
import subprocess
from pathlib import Path
import numpy as np

# Key, tempo, rhythm, chord roots and two eight-bar phrases in scale degrees.
# 8 and 9 are upper do and re. Dots hold, hyphens rest.
charts = [
("Jingle Bells sa Plaza",60,124,0,"11144151","3.3.3...3.3.3...35823...4.4.44333.32232.5...5...","3.3.3...3.3.3...35823...4.4.44335.542...1......."),
("Parol Parade",62,118,1,"14516151","135.653.4.68.64.257.975.3.5.1...6.83.21.468.654.2.4.757.8...5...","8.5.3.5.648.64..579.752.1.35.58.656.321.4.68.64.2.57.97.8......."),
("Noche Buena Groove",57,106,2,"16452511","3.-5531.6.3.6.8.6.-4486.752.-5..264.642.5.7975..1.3.-5.31...3...","8.35.31.638.-6..84.6464.75.9.75.62.46.2.7-5-2-5.3.58.53.1......."),
("Pamaskong Sayawan",59,132,3,"15146521","5.3.1.35.79.7.5.3.5.81..6.4.84..6.8.63..7.5.29..642.46..8...3...","135.8.5.257.9.7.135.8.3.468.6.4.683.6.3.579.7.5.2.46.64.1......."),
("Capiz Carousel",65,112,4,"14256351","8.538.534.684...24642.4.57.975..6.383...7.53.57.2.757...1...3...","3.58.35.4.86.46.6.42.64.7.529.5.838.63..757.35..5.7.979.8......."),
("Simbang Gabi Sunrise",60,102,5,"16451451","1...3.5.6..38.6.4..68.6.5...2...3..58.3.4...6.8.7..52.7.8.......","8...535.6...386.4.6.8.6.9...7...8..53.1.6..48.6.5...2.7.1......."),
("Kanto Brass",58,128,2,"11445151","1-3-5..35-3-8...4-6-8..64-8-6...5-7-9..75-3-1...2-5-7.9.8.......","53.13.5.8-8-53..64.46.8.6-6-48..75.25.9.3.5.8.5.257.9.7.8......."),
("Tansan Tambourine",62,121,1,"15416251","3.135.1.7.257.5.6.468.4.5.315...6.368.3.4.246.4.5.757.9.8...1...","8.35.35.9.75.75.8.64.64.3...1...6.38.38.6.42.42.7.52.52.1......."),
("Fiesta sa Looban",55,136,0,"14543651","5.5853..684.648.797.52..684.64..3.7573..8.6386..2.5752..1...1...","3.1.5.8.6.4.8.6.7.5.9.7.6.4.8.6.7.3.5.7.8.3.6.8.9.7.5.2.1......."),
("Mango Float Mambo",60,114,3,"16251451","-3.5.83.-6.8.63.-4.6.42.-5.7.92.-8.5.31.-6.4.86.-7.5.29.8.......","1..3535.6..3838.4..2626.5..7979.8..5353.6..4848.7..5252.1......."),
("Puto Bumbong Hop",64,126,4,"14625151","5.1.335.6.4.668.6.3.886.4.2.446.7.5.997.5.3.885.2.5.779.8.......","8.53-35.8.64-46.6.83-38.4.62-24.7.95-59.3.51-13.5.72-25.1......."),
("Aguinaldo Express",57,142,1,"15143651","1358135.2579257.8531853.8644864.3575357.3863386.5797579.8.......","3..5.1..2..5.7..8..5.3..4..6.8..7..3.5..6..3.8..9..7.5..1......."),
("Pasko sa Barangay",61,116,5,"14515641","1.35.83.4.68.64.2.57.97.8..53...7.25.75.6.38.63.4.68.64.3..51...","5...1.3.6...4.8.7...5.9.8.3.535.2...5.7.3...6.8.4...6.8.5.3.1..."),
("Bibingka Boogie",58,130,0,"11441551","1.35-5313.58-8534.68-8646.84-6485.31-1352.57-7527.95-5798.......","8-53-53.5-31-31.8-64-64.6-48-48.5-13-13.7-25-25.9-57-57.8......."),
("Barkada Bells",63,120,4,"16342551","858.5.3.638.3.6.757.5.3.648.4.6.426.6.4.529.9.7.752.2.5.1.......","1.3.585.6.8.363.7.5.373.4.6.848.2.4.626.5.7.959.7.2.575.8......."),
("Salu-salo Swing",60,108,3,"13642511","3..13..57..35..76..38..64..68..42..46..25..79..78..53..51.......","8.5-8.3-7.3-7.5-6.3-6.8-4.8-4.6-2.4-2.6-5.9-5.7-3.8-3.5-1......."),
("Tala sa Bubong",56,112,5,"64156451","6...8.3.6...8.4.5...8.3.7..52...6...386.4...684.5...797.8.......","3.6.8.6.4.6.8.4.3.5.8.3.2.5.9.7.8..63.6.8..64.8.9..75.7.1......."),
("Karaoke Break",59,122,2,"41564151","6-6.4.8.5-5.3.8.7-7.5.9.8-8.3.6.4-4.6.8.3-3.5.8.2-2.5.7.1.......","846.8..6351.5..3257.9..7386.8..6648.6..4531.3..1257.5..21......."),
("Jeepney of Joy",61,138,1,"12516451","1.5.3-5-2.6.4-6-5.9.7-9-8.5.3...3.8.6-8-4.8.6-8-5.9.7-9-8.......","3.531.5.4.642.6.7.975.9.8.531.5.6.386.8.4.684.8.2.579.7.1......."),
("Medya Noche Finale",60,134,0,"15641451","8.858.3.9.795.2.8.686.3.8.486.4.5.351.3.6.468.6.7.579.7.8.......","135.135.257.257.368.368.468.468.853.853.864.864.975.975.8......."),
]
rate = 32000
dest = Path('assets/music')
dest.mkdir(exist_ok=True)
catalog = []
from carols import scores
credits = ['# Paskulitan • instrumental library','','Arrangements and recordings made for Paskulitan by scripts/playlist.py and scripts/carols.py. No external samples. Distributed with the app. No additional recording attribution required. Historical melodies only, public domain for this Philippine test release. Original titles and local source links below. AAC-LC 32 kHz mono 96 kb/s. Durations before encoder padding.', '', '|File|Title|Music source|Arrangement|BPM|Seconds|','|---|---|---|---|---|---|']
for index,(title,key,bpm,style,roots,A,B) in enumerate(charts):
    rng = np.random.default_rng(index)
    previous=title
    composer,link,styleName='Paskulitan','../scripts/playlist.py','Fiesta'
    if index==0: composer,link,styleName='James Pierpont, 1857','https://blogs.loc.gov/music/2010/12/jingle-bells/','Plaza'
    carol=0<index<=len(scores)
    if carol:
        title,composer,styleName,link,key,bpm,style,chart=scores[index-1]
    beat = 60/bpm
    buf = np.zeros(round(32*4*beat*rate))
    def add(time, signal):
        i = round(time*rate)
        buf[i:i+len(signal)] += signal[:max(0,len(buf)-i)]
    def tone(time,degree,octave,duration,gain,voice):
        midi = key + [0,2,4,5,7,9,11][(degree-1)%7]+12*((degree-1)//7+octave)
        t = np.arange(round(duration*rate))/rate
        x = 2*np.pi*t*440*2**((midi-69)/12)
        attack,decay,h2,h3 = [(0.004,5,.36,.14),(.012,2,.18,.08),(.006,3,.12,.04),(.026,1.4,.42,.17),(.009,3,.45,.15)][voice]
        y = np.sin(x)+h2*np.sin(2*x)*np.exp(-4*t)+h3*np.sin((3.015 if voice==2 else 3)*x)
        if voice==0: y += .35*np.sin(1.003*x)
        if voice==2: y += .12*np.sin(4.01*x)*np.exp(-10*t)
        add(time,gain*y*(1-np.exp(-t/attack))*np.exp(-decay*t/duration)*np.clip((duration-t)/.042,0,1))
    if carol:
        degrees={**{str(d):d for d in range(10)},'v':-2,'b':-1,'a':10}
        # Lower-case b in the upper register follows high mi.
        cells=chart.split()
        span=sum(len(cell)-1 for cell in cells)
        passes=max(2,int(np.ceil(53/(span*beat/2))))
        buf=np.zeros(round((passes*span/2+2)*beat*rate))
        t=np.arange(int(rate*.21))/rate
        kick=.36*np.sin(2*np.pi*(71*t+2*(1-np.exp(-32*t))))*np.exp(-21*t)*np.minimum(t/.003,1)
        for verse in range(passes):
            pos=0
            for cell in cells:
                root=int(cell[0])
                for j,ch in enumerate(cell[1:]):
                    when=(verse*span+pos)*beat/2
                    if ch!='.':
                        length=1
                        while length+j+1<len(cell) and cell[j+length+1]=='.': length+=1
                        d=11 if ch=='b' and 'a' in cell else degrees[ch]
                        lead=([2,1,0,3,1,2][style]+verse)%4
                        tone(when,d,0,beat*(length*.48+.18),.4,lead)
                        if verse%2==1 or length>=4:
                            tone(when+.017,d,-1,beat*(length*.45+.04),.16,0)
                        if length>=3 and style!=5: tone(when,d+4,-1,.4,.082,2)
                    if j==0 or pos%4==0:
                        tone(when,root,-2,beat*.94,.26 if style==5 else .34,4)
                    if j==0 or pos%4==2:
                        for m in range(3):
                            tone(when+.018*m,root+2*m,-1,beat*(1.65 if style==5 else .81),.094 if style==5 else .12,1 if style==5 else 0)
                    if pos%2 and (verse or style in [3,4,5]):
                        tone(when,root+[0,2,4,2][(pos//2)%4],0,beat*.58,.075,0)
                    if style!=5:
                        if pos%(6 if style in (3,4) else 4)==0 or (style==0 and pos%2==0):add(when,kick)
                        noise=np.convolve(rng.normal(size=len(t)),[.2,.3,.3,.2],mode='same')
                        back=pos%(6 if style in (3,4) else 4)==2
                        if back or pos%2:
                            add(when,(.13 if back else .044)*(noise+.27*np.sin(2*np.pi*(218 if back else 1640)*t))*np.exp(-30*t)*np.minimum(t/.003,1))
                    pos+=1
        for m in [1,3,5,8]: tone(when+beat*.5,m,-1,beat*1.9,.17,1)
    else:
        for bar in range(32):
            section,b = divmod(bar,8)
            root = int(roots[b])
            start = bar*4*beat
            phrase = (A if section in [0,3] else B).ljust(64,'.')
            for j in range(8):
                pos = b*8+j
                when = start+(j/2+(.13 if style in [3,4] and j%2 else 0))*beat
                if phrase[pos].isdigit():
                    length=1
                    while pos+length<64 and phrase[pos+length]=='.': length+=1
                    d=int(phrase[pos])
                    tone(when,d,0,min(1.25,beat*(length*.47+.18)),.32,(index+section)%4)
                    if section==3 or (section==1 and j==0):
                        tone(when,d,-1,.47,.16,0)
                        if j%2==0: tone(when,d+2,0,.46,.09,2)
                if j in [[0,4,6],[0,3,5],[0,3,6],[0,4],[0,2,4,6],[0,5]][style]:
                    tone(when,root+(4 if j in [3,4,5] else 0),-2,.84*beat,.36,4)
                if j in [[2,6],[1,4,7],[1,3,6],[2,5,7],[1,3,5,7],[0,3,6]][style]:
                    for m in range(3):
                        tone(when+.013*m,root+2*m,-1,.54 if style!=5 else 1,.145,0 if section!=2 else 3)
                if section in [2,3] and j in [1,3,5,7]:
                    tone(when,root+[0,2,4,2][j//2],0,.22,.082,0)
                if section==2 and b<2: continue
                t = np.arange(int(rate*.23))/rate
                if j in [[0,2,4,6],[0,3,4],[0,3,5],[0,4],[0,4,6],[0,4]][style]:
                    add(when,.38*np.sin(2*np.pi*(65*t+2*(1-np.exp(-29*t))))*np.exp(-22*t)*np.minimum(t/.003,1))
                noise = np.convolve(rng.normal(size=len(t)),[.18,.32,.32,.18],mode='same')
                if j in [2,6] or (b==7 and j==7):
                    add(when,.153*(noise+.45*np.sin(2*np.pi*202*t))*np.exp(-25*t)*np.minimum(t/.002,1))
                if j%2 or section==3:
                    add(when,.039*(noise+.4*np.sin(2*np.pi*1740*t))*np.exp(-39*t)*np.minimum(t/.005,1))
    buf[round(.17*rate):] += .105*buf[:-round(.17*rate)]
    buf[-3200:] *= np.linspace(1,0,3200)
    buf *= min(.75/max(abs(buf.max()),abs(buf.min())),.125/np.sqrt(np.mean(buf**2)))
    file = f'{index+1:02d}.m4a'
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(rate),'-ac','1','-i','-','-threads','1','-c:a','aac','-b:a','96k',str(dest/file)],input=buf.astype('<f4').tobytes(),check=True)
    duration=len(buf)/rate
    credits.append(f"|{file}|{title}|[{composer}]({link})|{styleName}|{bpm}|{duration:.2f}|")
    print(index,title,round(duration),flush=True)
    catalog.append("{title:"+json.dumps(title)+", previous:"+json.dumps(previous)+", mix:"+json.dumps(styleName)+", seconds:"+str(round(duration))+", bpm:"+str(bpm)+", source:require('../../assets/music/"+file+"') as number}")
Path('assets/MUSIC.md').write_text('\n'.join(credits)+'\n',encoding='utf8')
Path('src/services/playlist.ts').write_text('export const playlist = [\n'+',\n'.join(catalog)+'\n];\n',encoding='utf8')
