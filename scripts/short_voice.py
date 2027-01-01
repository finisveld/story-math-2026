"""Prepare and master the private Mandarin and English short-film narration."""
import json
from pathlib import Path
import re
import subprocess

import numpy as np
import pyloudnorm as pyln
import soundfile as sf
from scipy.signal import resample_poly

from short_cues import INTRO, ROOT, clock as schedule
from voice_plan import plan, recording, check_timing

WORK = ROOT / '.cache/moss-short-48'
OUT = ROOT / '.renders'
RATE = 48000
METER = pyln.Meter(RATE)
ENGLISH = json.loads((ROOT/'scripts/film.en.json').read_bytes())

# Preserve spelling in the recording book and subtitles.
READINGS = {
    '15-unit-distance-reading': ('Erdős', 'Erdish'),
    '16-unit-distance-reading': ('Erdős', 'Erdish'),
    '21-kinetic-reading': ('Wang and Zahl', 'Wong and Zahl'),
    '32-riemann-reading-name': ('Alpöge', 'Alp-uh-gay'),
}


def prepare(lang):
    takes, at, duration = plan('short', lang)
    folder = WORK / lang
    folder.mkdir(parents=True, exist_ok=True)
    for take in takes:
        stem = Path(take['file']).stem
        words = take['text']
        spoken = words.replace(*READINGS[stem]) if lang == 'en' and stem in READINGS else words
        take['file'] = recording(folder, stem, spoken)
    return takes, at, duration


def read_clip(file):
    x, sr = sf.read(file, dtype='float32', always_2d=True)
    if sr != RATE:
        x = resample_poly(x, RATE, sr, axis=0)
    return x


def check_recordings(folder, takes, at, opening):
    """Check every available clip against the new edit before requesting more."""
    for i, take in enumerate(takes):
        wav = folder / take['file']
        if wav.is_file():
            info = sf.info(wav)
            end = take['start'] + round(info.frames * 1000 / info.samplerate)
            check_timing(takes, at, opening, i, end)


def speech(file):
    x = read_clip(file).mean(axis=1)
    value = METER.integrated_loudness(x)
    if not np.isfinite(value) or len(x) < RATE * .5:
        raise ValueError(f'Check the recording at {file}')
    x *= min(10 ** ((-18.9-value)/20), .79/np.abs(x).max())
    x[:96] *= np.linspace(0, 1, 96)
    x[-288:] *= np.linspace(1, 0, 288)
    return x


def stamp(ms):
    seconds, unit = divmod(ms, 1000)
    minute, second = divmod(seconds, 60)
    return f'00:{minute:02}:{second:02},{unit:03}'


def english_lines(text):
    """Use phrase boundaries for long sentences and keep proper names intact."""
    if len(text) <= 42:
        return text
    protected = [match.span() for name in ENGLISH['keepTogether']
                 for match in re.finditer(re.escape(name), text, flags=re.IGNORECASE)]
    def cost(i):
        a, b = text[:i], text[i+1:]
        overflow = max(0, len(a)-42, len(b)-42)
        orphan = a.split()[-1].lower() in ('a','an','and','as','at','for','in','of','on','the','to','with')
        return (overflow, any(start < i < end for start,end in protected),
                abs(len(a)-len(b)) + 16*orphan - 14*(a[-1] in '.,?!'))
    split = min((m.start() for m in re.finditer(' ',text)), key=cost)
    return text[:split]+'\n'+text[split+1:]


def subtitles(x, lang, entry):
    # Keep complete sentences on screen. Land the next sentence in the actual
    # quiet gap closest to its expected position in this individual take.
    text = entry['text']
    clauses = re.split(r'(?<=[。！？])' if lang == 'zh' else r'(?<=[.!?])\s+|(?<=[.!?]”)\s+', text)
    lines = []
    for part in filter(None, clauses):
        if lang == 'en' and len(part) > 78:
            for anchor in ENGLISH['captionStarts']:
                part = part.replace(' '+anchor, '\n'+anchor)
            lines.extend(part.splitlines())
        elif lang == 'zh' and len(part) > 24 and '，' in part:
            breaks = [m.end() for m in re.finditer('，', part)]
            pivot = min(breaks, key=lambda n: abs(n - len(part)/2))
            lines.extend([part[:pivot], part[pivot:]])
        else:
            lines.append(part)
    groups = []
    limit = 22 if lang == 'zh' else 65
    for line in lines:
        reveal = lang == 'en' and line in ENGLISH['newCaption']
        if groups and not reveal and len(groups[-1])+len(line) < limit and len(groups[-1]) < limit*.62:
            groups[-1] += (' ' if lang == 'en' else '') + line
        else:
            groups.append(line)
    power = (x[:len(x)//480*480].reshape(-1,480)**2).mean(axis=1)
    level = 10*np.log10(np.convolve(power, np.ones(11)/11, 'same')+1e-10)
    duration = entry['end']-entry['start']
    total = sum(map(len,groups))
    marks, size = [0], 0
    for i, line in enumerate(groups[:-1]):
        size += len(line)
        pos = np.arange(len(level))*10
        guess = duration*size/total
        allowed = (pos > marks[-1]+740) & (pos < duration-720*(len(groups)-i-1))
        if allowed.any():
            cost = np.maximum(level, -57) + 25*((pos-guess)/720)**2
            marks.append(int(pos[allowed][cost[allowed].argmin()]))
        else:
            groups = [text]
            marks = [0]
            break
    marks.append(duration+100)
    for line,a,b in zip(groups, marks, marks[1:]):
        if lang == 'en':
            line = english_lines(line)
        yield entry['start']+a, entry['start']+b, line


def write_audio(out, x):
    sf.write(out, x, RATE, subtype='PCM_16')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(out), '-c:a', 'libmp3lame',
                    '-q:a', '2', str(out.with_suffix('.mp3'))], check=True)


def assemble(lang, folder, dest, takes, at, duration, opening=False, *, sources=None):
    """Keep both films on the reader clock and export a continuous audition."""
    dest.parent.mkdir(parents=True, exist_ok=True)
    voice = np.zeros(duration*48, dtype=np.float32)
    playlist, captions = [], []
    last = 0
    for i, take in enumerate(takes):
        x = speech((sources or folder)/take['file'])
        start = take['start']
        end = start + round(len(x)/48)
        check_timing(takes, at, opening, i, end)
        take['end'] = last = end
        voice[start*48:start*48+len(x)] = x
        captions.extend(subtitles(x,lang,take))
        if i:
            pause = 380 if takes[i-1]['scene']==take['scene'] else 660
            playlist.append(np.zeros(48*pause,dtype=np.float32))
        playlist.append(x)
    if last >= at['letter'] or any(current[1]>following[0] for current,following in zip(captions,captions[1:])):
        raise ValueError('Review the silent closing and caption intervals')
    srt = ''.join(f'{n}\n{stamp(a)} --> {stamp(b)}\n{line}\n\n'
                  for n,(a,b,line) in enumerate(captions,1))
    dest.with_suffix('.srt').write_text(srt, encoding='utf-8')
    (folder/'timing.json').write_text(json.dumps(dict(takes=takes, at=at, duration=duration),
                                         indent=2,ensure_ascii=False), encoding='utf-8')
    sf.write(folder/'voice.wav',voice,RATE,subtype='PCM_24')
    write_audio(dest.with_suffix('.wav'),np.concatenate(playlist))
    print(lang, len(takes), 'takes,', len(captions), 'captions. Last voice at', stamp(last),
          'film through',stamp(duration), flush=True)


if __name__ == '__main__':
    from narrated_film import main
    main('short')
