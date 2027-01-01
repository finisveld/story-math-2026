"""Prepare the Mandarin feature mix and verify the edited narration."""
import hashlib
import subprocess
import json
import re
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly
from film_picture import ROOT, WORK, TIMING, TOTAL, FPS, EDITION, READER

RATE = 48000
SAMPLES = TOTAL * RATE // FPS
OUT = ROOT / '.renders'
NARRATION = OUT / 'narration'
MANIFEST = json.loads((NARRATION/'manifest.json').read_bytes())['cuts'][EDITION]
CUES = {row['id']:row['ms'] for row in TIMING['cues']}


def conform():
    """Retain local recording offsets when holds change on the screening clock."""
    clock = json.loads((ROOT/f'.checks/{READER}-timing.json').read_bytes())
    original = {row['id']:row['ms'] for row in clock['cues']}
    if list(original) != list(CUES):
        raise ValueError('Refresh the reader and projection schedules for the same edition.')
    ends = dict(zip(CUES, list(CUES.values())[1:] + [TIMING['duration']]))
    split = json.loads((ROOT/'scripts/film.zh.json').read_bytes())['detail']
    # A legacy recording can have the same scene IDs but a shorter edit.
    # Never place its absolute timestamps against a freshly measured reader.
    recorded_ends = dict(zip(original, list(original.values())[1:] + [clock['duration']]))
    for take in MANIFEST:
        scene = take['scene']
        if re.fullmatch('last-[d-h]', scene):
            continue
        if take['scene_end_ms'] != recorded_ends.get(scene):
            raise ValueError(f'Narration and reader clocks differ at {scene}. Use takes timed to this cut.')
        offset = take['in_ms'] - original[scene]
        limit = ends[scene] if take['limit_ms'] == take['scene_end_ms'] else (
            CUES[scene] + take['limit_ms'] - original[scene])
        start = CUES[scene] + offset
        text, length = take['text'], take['duration_ms']
        skip = 0
        if scene == 'unit-reveal':
            # The first phrase belongs to the close-up. Split in the recorded
            # pause and leave room to look before the explanation comes in.
            skip = split['ms']
            detail = 'unit-distance-detail'
            at = CUES[detail] + split['offset']
            assert text.startswith(split['phrase'])
            yield dict(take, scene=detail, text=split['phrase'], in_ms=at,
                       out_ms=at+skip, limit_ms=ends[detail], duration_ms=skip, skip_ms=0)
            start = CUES[detail]+split['resume']
            scene = detail
            limit = ends[detail]
            text = text[len(split['phrase']):]
            length -= skip
        yield dict(take, scene=scene, in_ms=start, out_ms=start+length, text=text,
                   limit_ms=limit, duration_ms=length, skip_ms=skip)


TAKES = list(conform())


def excerpt(take):
    path = NARRATION/take['file']
    audio, rate = sf.read(path, dtype='float32')
    a = round(take['skip_ms']*rate/1000)
    b = round((take['skip_ms']+take['duration_ms'])*rate/1000)
    return audio[a:b], rate


def source(path):
    samples, rate = sf.read(path, dtype='float32', always_2d=True)
    if rate != RATE:
        samples = resample_poly(samples, RATE, rate, axis=0)
    return samples


def put(mix, start, clip, db=0):
    mix[start:start+len(clip)] += clip * 10**(db/20)


def accent_offset(scene):
    html = (OUT/f'math-2026-{READER}.html').read_text(encoding='utf8')
    heading = html.split(f'id="title-{scene}"',1)[1].split('</h2>',1)[0]
    title, question = re.findall(r'<span[^>]+>([^<]+)</span>', heading)
    pauses = 2420 + 1040 if scene=='riemann' else 400
    return pauses + len(title)*105 + len(question)*80 + 400 + min(870,max(470,(len(title)+len(question))*30))


def program():
    # Land edits on scene entrances. The three movements of The Fifth Line
    # start around 0, 147 and 309 seconds in the continuous master.
    short = EDITION == 'short'
    yield 'opening', 'score', 0, 1.1
    yield 'gold', 'score', 149, 2.1
    yield 'first-pages', 'score', 313, 2.6
    if not short:
        yield 'exam', 'score', 32, 2.5
    yield 'unit-distance', 'piano', 0, 1.6
    yield 'product' if short else 'other-desk', 'score', 201, 2.7
    yield 'philadelphia', 'score', 39 if short else 314, 2.1
    if not short:
        yield 'critical', 'score', 22, 2.0
    else:
        yield 'current', 'score', 362, 1.8
    yield 'papers', 'score', 151, 3.0
    if not short:
        yield 'title-roll', 'score', 313, 1.7
    yield 'kakeya' if short else 'closed', 'score', 67 if short else 16, 1.8
    yield 'inbox-return', 'score', 317, 1.5
    yield 'riemann', 'score', 358, 2.2
    yield 'why', 'score', 158, 2.8
    yield 'december', 'score', 17 if short else 0, 3.0
    yield 'rank', 'score', 211, 2.5
    yield 'cohomology', 'score', 329, 2.6
    if not short:
        yield 'last-d', 'score', 205, 1.6
    yield 'shtuka', 'score', 158, 2.6
    # Back-time the second movement to let the final note ring out over the credits.
    yield 'unity', 'piano', None, 2.8


def underscore(mix, ticks, bed):
    master = next((ROOT/'private/workbooks').glob('music-132s-*.wav'),
                  ROOT/'src/assets/workbooks.mp3')
    tracks = {'score':source(OUT/'fifth-line.wav'), 'piano':source(master)}
    sheet = []
    for scene, name, offset, fade in program():
        pos = (5360 if scene == 'opening' else CUES[scene]) * 48
        a = round(offset*RATE) if offset is not None else len(tracks[name]) - (SAMPLES-pos)
        sheet.append(dict(scene=scene, track=name, start=pos, source=a, fade=round(fade*RATE)))
    for i, entry in enumerate(sheet):
        following = sheet[i+1] if i+1<len(sheet) else dict(start=SAMPLES, fade=0)
        start, a, fade = entry['start'], entry['source'], entry['fade']
        edge, out = following['start'], following['fade']
        track = tracks[entry['track']]
        assert start + fade < edge and 0 <= a < a+edge+out-start <= len(track), entry
        for n in range(start, edge+out, RATE*5):
            end = min(edge+out, n+RATE*5)
            t = np.arange(n, end)
            gain = 10**(np.interp(t/48, ticks, bed)/20)
            if n < start+fade:
                gain *= np.sin(.5*np.pi*np.clip((t-start)/fade, 0, 1))
            if end > edge:
                gain *= np.cos(.5*np.pi*np.clip((t-edge)/out, 0, 1))
            mix[n:end] += track[a+n-start:a+end-start] * gain[:,None]
    (WORK/'music-edits.json').write_text(json.dumps(
        dict(sample_rate=RATE, edits=sheet), indent=2)+'\n', encoding='utf8')
    print('Music edits',len(sheet),'piano', [x['start']/RATE for x in sheet if x['track']=='piano'])


def mixdown():
    mix = np.zeros((SAMPLES,2), dtype='float32')
    ticks = np.arange(0,SAMPLES/48+10,10)
    bed = np.full(len(ticks),-1.2)
    def duck(start,end,depth,attack,release):
        lo,hi = np.searchsorted(ticks,[start-attack,end+release])
        x = np.interp(ticks[lo:hi],[start-attack,start,end,end+release],[0,1,1,0])
        bed[lo:hi] = np.minimum(bed[lo:hi],-1.2-depth*(.5-.5*np.cos(x*np.pi)))
    prior = 0
    for t in TAKES:
        wav = NARRATION/t['file']
        assert hashlib.sha256(wav.read_bytes()).hexdigest()==t['sha256'], wav
        start,end = t['in_ms'], t['out_ms']
        assert CUES[t['scene']] <= start and prior <= start < end <= t['limit_ms']
        mono, rate = excerpt(t)
        clip = resample_poly(mono, RATE, rate, axis=0).reshape(-1,1)
        assert abs(len(clip)-48*(end-start))<=48
        put(mix,start*48,clip)
        duck(start,end,6.2,550,1250)
        prior = end
    for scene, sound, gain in [('unit-reveal','press',-1),('current','pressure',-6),('riemann','converge',4)]:
        delay = 0 if scene=='unit-reveal' else accent_offset(scene)
        ms = CUES[scene]+delay
        print(sound,ms)
        put(mix,ms*48,source(ROOT/f'src/assets/{sound}.mp3'),gain)
    silver = CUES['silver']
    duck(silver-2410,silver-120,42,940,650)
    strike = CUES['unit-reveal']
    duck(strike-2150,strike+210,30,950,920)
    sign = CUES['withdrawn']
    duck(sign+3650,sign+6950,34,530,1750)
    check = CUES['avalanche']
    duck(check-130,check+2350,22,1150,2600)
    if any(t['scene'] in {'last-line','year-2027'} for t in TAKES):
        raise ValueError('Refresh the narration manifest. Both exchanges are silent.')
    underscore(mix, ticks, bed)
    keys = np.frombuffer(subprocess.check_output(['node', ROOT/'scripts/ending-sound.mjs', 'zh']), '<f4')
    start = CUES['last-line']*48
    end = TIMING['duration']*48
    assert len(keys) == end-start
    # Leave the continuation of No and the signature in silence.
    fade = (CUES['year-2027']+3980)*48
    mix[fade:fade+2150*48] *= np.linspace(1,0,2150*48)[:,None]
    mix[fade+2150*48:end] = 0
    mix[end:end+1800*48] *= np.linspace(0,1,1800*48)[:,None]
    put(mix,start,keys[:,None])
    mix[-RATE*2:] *= np.linspace(1,0,RATE*2)[:,None]
    print('Takes',len(TAKES),'peak',np.max(np.abs(mix)),'over threshold',np.sum(np.abs(mix)>.84))
    sf.write(WORK/'mix.wav',mix,RATE,subtype='FLOAT')


if __name__=='__main__':
    mixdown()
