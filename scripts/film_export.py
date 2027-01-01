"""Index the Mandarin feature, time captions to phrase breaks and mux the export."""
import json
import re
import subprocess
from functools import lru_cache
import numpy as np
from film_picture import WORK, ROOT, FPS, BODY, TOTAL, EDITION, PROFILE
from film_profile import optional_subtitles
from film_sound import TAKES, OUT, CUES, excerpt

NAME = OUT/f'math-2026-zh-{EDITION}-shared'
LABELS = json.loads((ROOT/'scripts/film.zh.json').read_bytes())


def weight(text):
    return sum(.45 if c.isascii() else .55 if c in '。？！，、' else 1 for c in text)


def phrases(text):
    parts = re.findall(r'[^，。？！]+[，。？！]?', text)
    @lru_cache(None)
    def best(i):
        if i == len(parts):
            return 0,[]
        choices = []
        for j in range(i+1,len(parts)+1):
            line = ''.join(parts[i:j])
            length = weight(line)
            if length>22 and j>i+1:
                break
            score, tail = best(j)
            cost = 1+((length-15)/8)**2 + 1.4*line.endswith('，') + max(0,6-length)**2
            cost += 2.2 * bool(re.search(r'[。？！].+，$',line))
            choices.append((score+cost,[line]+tail))
        return min(choices)
    return best(0)[1]


def stamp(t):
    s,ms = divmod(t,1000)
    m,s = divmod(s,60)
    return f'{m//60:02}:{m%60:02}:{s:02},{ms:03}'


def captions():
    items = []
    for take in TAKES:
        text = take['text']
        override = LABELS['breaks'].get(take['id'])
        if override:
            lines = [text[i:j] for i,j in zip([0]+override['chars'],override['chars']+[len(text)])]
        else:
            lines = phrases(text)
        assert ''.join(lines)==text
        audio,sr = excerpt(take)
        block = sr//100
        energy = np.mean(audio[:len(audio)//block*block].reshape(-1,block)**2,axis=1)
        level = 10*np.log10(np.convolve(energy,np.ones(8)/8,mode='same')+1e-10)
        ms = np.arange(len(level))*10
        start = take['in_ms']
        length = take['duration_ms']
        bounds = [-65]
        mass = 0
        for i,line in enumerate(lines[:-1]):
            if override and 'ms' in override:
                bounds.append(override['ms'][i])
                continue
            mass += weight(line)
            expected = mass/weight(text)*length
            # Prefer a quiet break within half a second of the predicted phrase boundary.
            score = ((ms-expected)/370)**2 + np.clip((level+62)/14,0,3)
            score[(ms<bounds[-1]+900)|(ms>length-(len(lines)-1-i)*900)] = np.inf
            assert np.isfinite(score.min())
            bounds.append(int(ms[np.argmin(score)]))
        bounds.append(length+210)
        for a,b,line in zip(bounds,bounds[1:],lines):
            if items:
                items[-1][1] = min(items[-1][1],start+a)
            items.append([start+a,start+b,line])
    assert all(0<=a<b for a,b,_ in items)
    for a,b,line in items:
        if (not re.search(r'[，。！？]$',line) or re.match(r'[，。！？、”」）]',line)
            or len(re.sub(r'[^\w]','',line))<2):
            raise ValueError(f'Caption break at {stamp(a)}: {line}')
    print('Subtitles',len(items),'shortest',min(b-a for a,b,_ in items),'longest',max(b-a for a,b,_ in items))
    NAME.with_suffix('.srt').write_text(''.join(f'{i}\n{stamp(a)} --> {stamp(b)}\n{line}\n\n'
        for i,(a,b,line) in enumerate(items,1)),encoding='utf8')


def chapters():
    info = [';FFMETADATA1','title='+LABELS['title'],'artist=Finisveld Story']
    chapters = {k:v for k,v in LABELS['chapters'].items() if k in CUES or k=='credits'}
    starts = [round(BODY*1000/FPS) if k=='credits' else CUES[k]
              for k in chapters] + [round(TOTAL*1000/FPS)]
    for a,b,label in zip(starts,starts[1:],chapters.values()):
        assert a < b
        info.extend(['[CHAPTER]','TIMEBASE=1/1000',f'START={a}',f'END={b}','title='+label])
    (WORK/'chapters.txt').write_text('\n'.join(info)+'\n',encoding='utf8')


def main():
    captions()
    chapters()
    subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',WORK/'picture.mp4',
        '-i',WORK/'mix.wav','-i',NAME.with_suffix('.srt'),'-f','ffmetadata','-i',WORK/'chapters.txt',
        '-map','0:v','-map','1:a','-map','2:s','-map_metadata','3','-map_chapters','3',
        '-c:v','copy','-c:a','aac','-b:a','224k','-ar','48000','-c:s','mov_text',
        '-metadata:s:a:0','language=zho','-metadata:s:s:0','language=zho','-disposition:s:0','0',
        '-movflags','+faststart',WORK/'feature.mp4'],check=True)
    optional_subtitles(WORK/'feature.mp4')
    PROFILE.check_movie(WORK/'feature.mp4', TOTAL, FPS, language='zho')
    (WORK/'feature.mp4').replace(NAME.with_suffix('.mp4'))


if __name__=='__main__':
    main()
