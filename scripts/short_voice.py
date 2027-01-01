"""Prepare and master the private Mandarin and English short-film narration."""
import json
from pathlib import Path
import re
import subprocess

import numpy as np
import pyloudnorm as pyln
import soundfile as sf
from scipy.signal import resample_poly

ROOT = Path(__file__).resolve().parents[1]
WORK = ROOT / '.cache/moss-short-48'
OUT = ROOT / '.renders'
RATE = 48000
INTRO = 48000
METER = pyln.Meter(RATE)
ENGLISH = json.loads((ROOT/'scripts/film.en.json').read_bytes())

# The film opens with the reader's 2020–2025 shots recut in short-opening.cjs.
# The first nine takes use absolute milliseconds. From January on, each mark
# is local to the reader shot. Two arrays mean Mandarin and English differ.
OPEN = [('arithmetic', 3180), ('words', 7860), ('steps', 11950), ('steps', 14640),
        ('silver', 21980), ('gold', 29330), ('library', 34300), ('library', 38300),
        ('beyond', 42100)]
BODY = {
    'first-pages': 540, 'footnote': 610, 'exam': ([470, 7150], [460]), 'curve': 720,
    'unit-distance': ([520, 17500, 24500], [520, 16700, 24200]), 'unit-reveal': 960,
    'product': 800, 'philadelphia': [730, -6500], 'kinetic': 750,
    'critical': ([560, 7270], [600]), 'current': 510, 'papers': [430, 14220],
    'unit-again': 630, 'names': 520, 'withdrawn': ([750, 6400], [510]), 'closed': 510,
    'kakeya': 730, 'unforced': ([510, 7370], [460]),
    'riemann': ([120, 6830, 13720], [120, 6530, 13700]),
    'why': 860, 'december': 640, 'sphere-four': 720, 'abc': 620, 'beal': 530,
    'rank': ([400, 8350], [400]), 'avalanche': 1640, 'cohomology': 15950,
    'coefficient': 540, 'seven': 160, 'stability': 240, 'tensor-curve': ([300, 7540], [300, 6650]),
    'reciprocity': 630, 'shtuka': ([550, 7950], [500]),
    'triple': [2130, 11690], 'unity': [360, 6690],
}
# Preserve spelling in the recording book and subtitles.
READINGS = {
    '15-unit-distance': ('Erdős', 'Erdish'),
    '16-unit-distance': ('Erdős', 'Erdish'),
    '21-kinetic': ('Wang and Zahl', 'Wong and Zahl'),
    '32-riemann': ('Alpöge', 'Alp-uh-gay'),
}


# A recording is independent of its location in the edit. Keep the original
# take numbers on disk and give the December pickups descriptive names.
def recording_names(cues, lang, full=False):
    index = 0
    pickups = {}
    for scene, _ in cues:
        if scene in ('seven', 'stability', 'censorship', 'escape', 'tensor-curve'):
            pickups[scene] = pickups.get(scene, 0) + 1
            number = pickups[scene]
            stem = f'dec31-{scene}-{number}'
            if scene == 'tensor-curve':
                # Both cuts refer to a volume of the research series, distinct
                # from the exercise books on Nelson's desk.
                if number == (3 if full else 2):
                    stem += '-volume'
                elif lang == 'en' and number == (2 if full else 1):
                    stem += '-line'
            yield stem
            continue
        index += 1
        if not full:
            yield f'{index:02}-{scene}'
            continue
        # The original library check followed the two takes on shtukas.
        offset = {'check-gln': 2, 'shtuka': -1}.get(scene, 0)
        yield f'{index + offset:03}'


def schedule():
    raw = json.loads((ROOT / '.checks/projection-short.json').read_bytes())
    start = {c['id']: c['ms'] for c in raw['cues']}
    trim = start['first-pages'] - INTRO
    at = {k: v - trim for k, v in start.items() if v >= start['first-pages']}
    return at, raw['duration'] - trim


def prepare(lang):
    folder = WORK / lang
    folder.mkdir(parents=True, exist_ok=True)
    text = (ROOT / f'narration/{lang}-short.txt').read_text(encoding='utf-8').strip()
    paragraphs = re.split(r'\n\s*\n', text)
    at, duration = schedule()
    cues = list(OPEN)
    for scene, marks in BODY.items():
        if isinstance(marks, tuple):
            marks = marks[lang == 'en']
        for local in marks if isinstance(marks, list) else [marks]:
            # Back-time the venue to the page turn after the magazine.
            anchor = at[scene] if local >= 0 else next(t for t in at.values() if t > at[scene])
            cues.append((scene, anchor + local))
    if len(cues) != len(paragraphs):
        raise ValueError('Review short-script paragraph breaks')
    result = []
    recordings = recording_names(cues, lang)
    for n, ((scene, start), words) in enumerate(zip(cues, paragraphs), 1):
        key = f'{n:02}-{scene}'
        reading = lang == 'en' and key in READINGS
        spoken = words.replace(*READINGS[key]) if reading else words
        stem = next(recordings) + ('-reading' if reading else '')
        if reading and key == '32-riemann':
            stem += '-name'
        if scene == 'unity':
            stem += '-grader' if n < len(cues) else '-workbooks'
        source = folder / (stem + '.txt')
        if source.exists():
            if source.read_text(encoding='utf-8-sig').strip() != spoken:
                raise ValueError(f'Review the existing {lang} take before recording {key}')
        else:
            source.write_text(spoken, encoding='utf-8')
        result.append(dict(id=key, scene=scene, start=start, text=words, file=stem+'.wav'))
    return result, at, duration


def read_clip(file):
    x, sr = sf.read(file, dtype='float32', always_2d=True)
    if sr != RATE:
        x = resample_poly(x, RATE, sr, axis=0)
    return x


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
        if start < last + 150:
            raise ValueError(f'Review spacing before {take["id"]} at {start}, previous end {last}')
        if opening and i < len(OPEN):
            if end > [7400,11500,14600,19600,25500,34000,38000,42000,45500][i]:
                raise ValueError('Opening overrun at '+take['id'])
        else:
            scene = take['scene']
            following = next(ms for key,ms in at.items() if ms>at[scene] and key!=scene+'-detail')
            if end > following:
                raise ValueError('Shot overrun at '+take['id'])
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
