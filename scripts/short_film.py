"""Mix the existing score and private speech for the narrated reader cuts."""
import json
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt
from short_voice import ROOT, OUT, INTRO, RATE, read_clip
from film_profile import FilmProfile, optional_subtitles

FPS = 30
ASSETS = ROOT / 'src/assets'


# The iris opens on the zero. The numerals settle a moment before the hold.
YEAR_LAND = INTRO - 4550


def year_impact():
    """A brief paper sweep into a single damped printing-press impact."""
    lead = 900
    t = np.arange(-lead*48, 1950*48) / RATE
    noise = np.random.default_rng(2026).standard_normal((len(t), 2))
    air = sosfilt(butter(2, [240, 2900], fs=RATE, btype='bandpass', output='sos'), noise, axis=0)
    sweep = np.interp(t, [-.90, -.43, -.08, .05, .46], [0, .15, 1, .32, 0])
    result = .064 * air * sweep[:, None]
    elapsed = np.maximum(t, 0)
    body = np.sin(2*np.pi*(54*elapsed + 4.6*(1-np.exp(-22*elapsed))))
    body *= .29 * (1-np.exp(-600*elapsed)) * np.exp(-5.4*elapsed)
    result += body[:, None]
    tap = read_clip(ASSETS/'press.mp3')
    result[lead*48:lead*48+len(tap)] += tap * .64
    result[-1440:] *= np.linspace(1, 0, 1440)[:, None]
    return YEAR_LAND-lead, result.astype(np.float32)


def mixdown(folder, lang, clock, full=False):
    at, total = clock['at'], clock['duration']
    voice, rate = sf.read(folder/'voice.wav', dtype='float32')
    assert rate == RATE and len(voice) == total*48
    # Design the gain against the exact consonants and rests on this language's stem.
    ticks = np.arange(total+1)
    envelope = np.zeros(total+1, dtype=np.float32)

    def dip(a, b, gain, attack=530, release=1150):
        start, end = max(0,a-attack), min(b+release,total)
        ramp = np.interp(ticks[start:end], [a-attack,a,b,b+release], [0,1,1,0])
        envelope[start:end] = np.maximum(envelope[start:end], gain*(.5-.5*np.cos(np.pi*ramp)))

    for take in clock['takes']:
        dip(take['start'], take['end'], 8.3)
    if full:
        dip(at['silver']-2410, at['silver']-120, 32, 940, 650)
        dip(at['library']+5220, at['library']+6700, 13, 730, 1900)
    else:
        dip(41430, 42900, 13, 730, 1900)
        dip(YEAR_LAND-770, YEAR_LAND+130, 10, 640, 1320)
    dip(at['unit-reveal']-1550, at['unit-reveal']+210, 22, 650, 1040)
    dip(at['withdrawn']+3650, at['withdrawn']+6950, 23, 530, 1750)
    dip(at['avalanche']-130, at['avalanche']+2350, 19, 1150, 2600)
    dip(at['everything'], at['last-j' if full else 'triple']-160, 21, 530, 1180)
    gain = 10**((-1.4-envelope)/20)
    bed = read_clip(ASSETS/'fifth-line.mp3')
    piano = read_clip(ASSETS/'workbooks.mp3')
    # Keep the feature's longer passages from the original score edit.
    edits = [
        (1360, bed, 0, 1220), (at['gold'], bed, 149, 2100),
        (at['first-pages'], bed, 313, 2600), (at['exam'], bed, 32, 2500),
        (at['unit-distance'], piano, 0, 1600), (at['other-desk'], bed, 201, 2700),
        (at['philadelphia'], bed, 314, 2100), (at['critical'], bed, 22, 2000),
        (at['papers'], bed, 151, 3000), (at['title-roll'], bed, 313, 1700),
        (at['closed'], bed, 16, 1800), (at['inbox-return'], bed, 317, 1500),
        (at['riemann'], bed, 358, 2200), (at['why'], bed, 158, 2800),
        (at['december'], bed, 0, 3000), (at['rank'], bed, 211, 2500),
        (at['cohomology'], bed, 329, 2600), (at['last-d'], bed, 205, 1600),
        (at['shtuka'], bed, 158, 2600), (at['unity'], piano, 49, 2800),
        (total, None, 0, 0),
    ] if full else [
        (1360, bed, 0, 1220), (at['first-pages'], bed, 313, 2600),
        (at['unit-distance'], piano, 0, 1600), (at['product'], bed, 201, 2700),
        (at['philadelphia'], bed, 39, 2100), (at['current'], bed, 362, 1800),
        (at['papers'], bed, 151, 3000), (at['kakeya'], bed, 67, 1800),
        (at['inbox-return'], bed, 317, 1500), (at['riemann'], bed, 358, 2200),
        (at['why'], bed, 158, 2800), (at['december'], bed, 17, 3000),
        (at['rank'], bed, 211, 2500), (at['cohomology'], bed, 329, 2600),
        (at['shtuka'], bed, 158, 2600), (at['unity'], piano, 49, 2800),
        (total, None, 0, 0),
    ]
    mix = np.zeros((len(voice),2),dtype=np.float32)
    for (a,src,offset,fade),(b,_,_,tail) in zip(edits,edits[1:]):
        n = (b+tail-a)*48
        pcm = src[offset*RATE:offset*RATE+n].copy()
        assert len(pcm)==n
        pcm *= np.repeat(gain[a:b+tail],48)[:,None]
        pcm[:fade*48] *= np.sin(np.linspace(0,np.pi/2,fade*48))[:,None]
        if tail:
            pcm[-tail*48:] *= np.cos(np.linspace(0,np.pi/2,tail*48))[:,None]
        mix[a*48:a*48+n] += pcm
    if not full:
        start, effect = year_impact()
        mix[start*48:start*48+len(effect)] += effect
    for id, sound, delta, db in [
        ('unit-reveal','press',0,-2), ('current','pressure',2830 if lang=='zh' else 2770,-8),
        ('riemann','converge',6320 if lang=='zh' else 6010,1),
    ]:
        pos = (at[id]+delta)*48
        effect = read_clip(ASSETS/(sound+'.mp3'))
        mix[pos:pos+len(effect)] += effect*10**(db/20)
    fade = (at['year-2027']+3980)*48
    mix[fade:fade+2150*48] *= np.linspace(1,0,2150*48)[:,None]
    mix[fade+2150*48:] = 0
    struck = subprocess.check_output(['node',str(ROOT/'scripts/ending-sound.mjs'),lang])
    mix[at['last-line']*48:] += np.frombuffer(struck,'<f4')[:,None]
    with TemporaryDirectory(prefix='.dialogue-', dir=folder) as work:
        stage = Path(work)
        mix.astype('<f4', copy=False).tofile(stage/'music.f32')
        voice.astype('<f4', copy=False).tofile(stage/'voice.f32')
        del mix, voice
        peak = float(subprocess.check_output([
            'node', str(ROOT/'scripts/mix-dialogue.mjs'), str(stage)
        ], stdin=subprocess.DEVNULL))
        result = np.fromfile(stage/'mix.f32', dtype='<f4').reshape(total*48, 2)
        sf.write(stage/'mix.wav',result,RATE,subtype='PCM_24')
        (stage/'mix.wav').replace(folder/'mix.wav')
    print(lang, 'mix', total, 'ms, peak',round(peak,3),flush=True)


def chapter_file(folder, clock, lang, full=False):
    ids = ['first-pages','exam','unit-distance','philadelphia','critical','current','papers',
           'kakeya','inbox-return','riemann','tensor','december','cohomology','seven','tensor-curve','shtuka','triple','unity','last-line']
    source = 'en.json' if lang == 'en' else 'zh-Hans.json'
    text = json.loads((ROOT/'narration'/source).read_bytes())
    at = clock['at']
    if full:
        extra = ['words','silver','spheres','library','shelves','curve','perfect','kinetic',
                 'withdrawn','penalty','unforced','abc','rank','reciprocity','everything']
        ids = sorted(ids+extra, key=at.__getitem__)
    lines = [';FFMETADATA1']
    for i, scene in enumerate(['answer-line']+ids):
        label = text[scene]['display'] or text[scene]['title']
        title = ''.join(('\\' if c in '\\;=#' else '')+c for c in label.replace('\n',' '))
        lines.extend(['[CHAPTER]','TIMEBASE=1/1000',f'START={at.get(scene,0)}',
                      'END='+str(at[ids[i]] if i<len(ids) else clock['duration']),'title='+title])
    output = folder/'chapters.txt'
    output.write_text('\n'.join(lines)+'\n',encoding='utf-8')
    return output


def encode(folder, lang, clock, intro_only, full=False, preview=False, *,
           picture, staging=None, audio=None, captions=None):
    profile = FilmProfile(preview)
    cut = 'full' if full else 'short'
    # A staged replacement keeps the new captions beside the new film until review.
    stem = f'math-2026-{cut}-{lang}-moss'
    captions = captions or (staging or OUT)/(stem+'.srt')
    output = (staging or OUT)/(stem+('-opening' if intro_only else '')+'.mp4')
    if preview:
        output = (staging or folder)/('opening-preview.mp4' if intro_only else 'preview.mp4')
    end = INTRO if intro_only else clock['duration']
    iso = 'zho' if lang=='zh' else 'eng'
    args = ['ffmpeg','-hide_banner','-loglevel','error','-y','-threads','4']
    args.extend(['-i',str(picture)])
    args.extend(['-i',str((audio or folder)/'mix.wav'),'-i',str(captions)])
    if not intro_only:
        chapters = chapter_file(staging if staging and audio else folder, clock, lang, full)
        args.extend(['-i',str(chapters),'-map_metadata','3','-map_chapters','3'])
    args.extend(['-map','0:v:0','-map','1:a:0','-map','2:s:0','-t',str(end/1000)])
    args.extend(['-c:v','copy'])
    temp = (staging or folder)/(profile.cache('recap' if intro_only else 'review')+'.mp4')
    args.extend(['-c:a','aac','-b:a','224k','-c:s','mov_text','-disposition:s:0','0',
                 '-metadata:s:a:0','language='+iso,'-metadata:s:s:0','language='+iso,
                 '-movie_timescale','1000','-movflags','+faststart',str(temp)])
    print('Copying verified video from', picture, flush=True)
    subprocess.run(args, check=True, stdin=subprocess.DEVNULL)
    optional_subtitles(temp)
    profile.check_movie(temp, round(end*FPS/1000), FPS, language=iso)
    temp.replace(output)
    print(output, round(end*FPS/1000), 'frames', flush=True)
    return output
