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
# is local to the reader shot. Each language has its own marks.
OPEN = [('arithmetic', 3180), ('words', 7860), ('steps', 11950), ('steps', 14640),
        ('silver', 21980), ('gold', 29330), ('library', 34300), ('library', 38300),
        ('beyond', 42100)]
# Local milliseconds and recording stems. Paragraph numbers can change
# without invalidating the existing readings of names or the shared pickups.
MANDARIN = {
    'first-pages': [(100, 'cut-first-pages')],
    'footnote': [(420, '11-footnote')],
    'exam': [(470, '12-exam'), (7150, '13-exam')],
    'curve': [(210, 'cut-curve-short')],
    'unit-distance': [(520, '15-unit-distance'), (17500, '16-unit-distance'), (24500, '17-unit-distance')],
    'unit-reveal': [(410, '18-unit-reveal')],
    'product': [(200, 'cut-product-short')],
    'philadelphia': [(510, '20-philadelphia'), (11500, '21-philadelphia')],
    'kinetic': [(440, '22-kinetic')],
    'critical': [(330, '23-critical'), (7030, '24-critical')],
    'current': [(510, '25-current')],
    'papers': [(430, '26-papers'), (14220, '27-papers')],
    'unit-again': [(730, 'cut-unit-again-short')],
    'names': [(520, '29-names')],
    'withdrawn': [(750, '30-withdrawn'), (6400, '31-withdrawn')],
    'kakeya': [(340, 'cut-kakeya')],
    'unforced': [(210, 'cut-unforced')],
    'riemann': [(120, '36-riemann'), (6830, '37-riemann'), (13720, '38-riemann')],
    'why': [(250, 'cut-why')],
    'december': [(640, '40-december')],
    'sphere-four': [(340, '41-sphere-four')],
    'abc': [(620, '42-abc')],
    'beal': [(530, '43-beal')],
    'rank': [(240, '44-rank'), (7670, '45-rank')],
    'avalanche': [(1640, '46-avalanche')],
    'cohomology': [(12470, 'cut-cohomology-short')],
    'coefficient': [(120, 'cut-coefficient')],
    'seven': [(160, 'dec31-seven-1')],
    'stability': [(240, 'dec31-stability-1')],
    'tensor-curve': [(300, 'dec31-tensor-curve-1'), (7540, 'dec31-tensor-curve-2-volume')],
    'reciprocity': [(200, 'cut-reciprocity-short')],
    'shtuka': [(550, '50-shtuka'), (7950, '51-shtuka')],
    'triple': [(2130, '52-triple'), (11690, '53-triple')],
    'unity': [(360, '54-unity-grader'), (6690, '55-unity-workbooks')],
}

ENGLISH_CUES = {
    'first-pages': [(100, 'cut-first-pages')],
    'footnote': [(420, '11-footnote')],
    'exam': [(260, 'cut-exam')],
    'curve': [(210, 'cut-curve-short')],
    'unit-distance': [(520, '14-unit-distance'), (16700, '15-unit-distance-reading'), (24200, '16-unit-distance-reading')],
    'unit-reveal': [(410, '17-unit-reveal')],
    'product': [(200, 'cut-product-short')],
    'philadelphia': [(510, '19-philadelphia'), (11500, '20-philadelphia')],
    'kinetic': [(440, '21-kinetic-reading')],
    'critical': [(360, '22-critical')],
    'current': [(320, 'cut-current-short')],
    'papers': [(430, '24-papers'), (14220, '25-papers')],
    'unit-again': [(730, 'cut-unit-again-short')],
    'names': [(520, '27-names')],
    'withdrawn': [(510, '28-withdrawn')],
    'kakeya': [(340, 'cut-kakeya')],
    'unforced': [(210, 'cut-unforced')],
    'riemann': [(120, '32-riemann-reading-name'), (6530, '33-riemann'), (13700, '34-riemann')],
    'why': [(250, 'cut-why')],
    'december': [(460, 'cut-december-short')],
    'sphere-four': [(340, '37-sphere-four')],
    'abc': [(620, '38-abc')],
    'beal': [(530, '39-beal')],
    'rank': [(770, 'cut-rank-short')],
    'avalanche': [(1640, '41-avalanche')],
    'cohomology': [(12470, 'cut-cohomology-short')],
    'coefficient': [(120, 'cut-coefficient')],
    'seven': [(160, 'dec31-seven-1')],
    'stability': [(240, 'dec31-stability-1')],
    'tensor-curve': [(300, 'dec31-tensor-curve-1-line'), (6650, 'dec31-tensor-curve-2-volume')],
    'reciprocity': [(200, 'cut-reciprocity-short')],
    'shtuka': [(500, '45-shtuka')],
    'triple': [(2130, '46-triple'), (11690, '47-triple')],
    'unity': [(360, '48-unity-grader'), (6690, '49-unity-workbooks')],
}

# Preserve spelling in the recording book and subtitles.
READINGS = {
    '15-unit-distance-reading': ('Erdős', 'Erdish'),
    '16-unit-distance-reading': ('Erdős', 'Erdish'),
    '21-kinetic-reading': ('Wang and Zahl', 'Wong and Zahl'),
    '32-riemann-reading-name': ('Alpöge', 'Alp-uh-gay'),
}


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
    cues = [(scene, ms, f'{n:02}-{scene}') for n, (scene, ms) in enumerate(OPEN, 1)]
    sheet = {'zh': MANDARIN, 'en': ENGLISH_CUES}[lang]
    cues.extend((scene, at[scene]+ms, stem) for scene, pairs in sheet.items() for ms, stem in pairs)
    if len(cues) != len(paragraphs):
        raise ValueError('Review short-script paragraph breaks')
    result = []
    for n, ((scene, start, stem), words) in enumerate(zip(cues, paragraphs, strict=True), 1):
        key = f'{n:02}-{scene}'
        reading = lang == 'en' and stem in READINGS
        spoken = words.replace(*READINGS[stem]) if reading else words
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
