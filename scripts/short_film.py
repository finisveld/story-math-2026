"""Mix the existing score and private speech for the narrated reader cuts."""
from argparse import ArgumentParser
import math
import json
import subprocess

import numpy as np
import soundfile as sf
from short_voice import ROOT, OUT, WORK, INTRO, RATE, read_clip, schedule
from film_profile import FilmProfile, JPEG_TO_VIDEO, optional_subtitles

FPS = 30
ASSETS = ROOT / 'src/assets'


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
        dip(37430, 38900, 13, 730, 1900)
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
    mix += voice[:,None]
    peak = max(abs(float(mix.min())), float(mix.max()))
    mix *= min(1,.87/peak)
    sf.write(folder/'mix.wav',mix,RATE,subtype='PCM_24')
    print(lang, 'mix', total, 'ms, peak',round(min(.87,peak),3),flush=True)


def frames(folder, lang, clock, full=False, preview=False):
    profile = FilmProfile(preview)
    cut = 'full' if full else 'short'
    schedule_json = json.loads((ROOT/f'.checks/projection-{cut}.json').read_bytes())
    edition = 'reader' if full else 'short'
    reader = OUT/('math-2026-'+edition+('-en' if lang=='en' else '')+'.html')
    rev = profile.revision(reader, 'full-frames.cjs')
    start = 0 if full else next(c['ms'] for c in schedule_json['cues'] if c['id']=='first-pages')
    first = math.ceil(start*FPS/1000)
    intro = 0 if full else INTRO*FPS//1000
    if intro:
        opening = folder/profile.cache('intro')
        index = profile.check_index(opening, profile.revision(reader, 'short-opening.cjs'))
        if index['frames'] != intro:
            raise ValueError('Incomplete opening capture')
        for n in range(intro):
            yield opening/f'{n}.jpg', 1
    current = first
    for row in schedule_json['cues']:
        if row['ms'] < start:
            continue
        path = folder/profile.cache('frames')/row['id']
        data = profile.check_index(path, rev)
        assert data['id']==row['id'], path
        assert data['a']==current==math.ceil(row['ms']*FPS/1000)
        for n, end in zip(data['frames'], data['frames'][1:]+[data['b']]):
            assert n==current and end>n
            yield path/f'{n}.jpg', end-n
            current=end
    assert current-first+intro==math.ceil(clock['duration']*FPS/1000)


def chapter_file(folder, clock, lang, full=False):
    ids = ['first-pages','exam','unit-distance','philadelphia','critical','current','papers',
           'kakeya','inbox-return','riemann','tensor','december','cohomology','seven','tensor-curve','shtuka','triple','unity','last-line']
    zh = {row['id']:row for row in json.loads((ROOT/'src/lib/scenes.json').read_bytes())}
    en = json.loads((ROOT/'src/lib/scenes.en.json').read_bytes())
    at = clock['at']
    if full:
        extra = ['words','silver','spheres','library','shelves','curve','perfect','kinetic',
                 'withdrawn','penalty','unforced','abc','rank','reciprocity','everything']
        ids = sorted(ids+extra, key=at.__getitem__)
    lines = [';FFMETADATA1']
    for i, scene in enumerate(['answer-line']+ids):
        label = (en[scene]['display'] or en[scene]['title']) if lang=='en' else (zh[scene]['name'] or zh[scene]['q'])
        title = ''.join(('\\' if c in '\\;=#' else '')+c for c in label.replace('\n',' '))
        lines.extend(['[CHAPTER]','TIMEBASE=1/1000',f'START={at.get(scene,0)}',
                      'END='+str(at[ids[i]] if i<len(ids) else clock['duration']),'title='+title])
    output = folder/'chapters.txt'
    output.write_text('\n'.join(lines)+'\n',encoding='utf-8')
    return output


def encode(folder, lang, clock, intro_only, software, full=False, preview=False, *,
           staging=None, picture=None, audio=None, captions=None):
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
    if picture:
        args.extend(['-i',str(picture)])
    else:
        args.extend(['-f','image2pipe','-framerate',str(FPS),'-vcodec','mjpeg','-i','pipe:0'])
    args.extend(['-i',str((audio or folder)/'mix.wav'),'-i',str(captions)])
    if not intro_only:
        chapters = chapter_file(staging if staging and audio else folder, clock, lang, full)
        args.extend(['-i',str(chapters),'-map_metadata','3','-map_chapters','3'])
    args.extend(['-map','0:v:0','-map','1:a:0','-map','2:s:0','-t',str(end/1000)])
    if picture:
        args.extend(['-c:v','copy'])
    else:
        args.extend(['-filter_threads','4','-vf',JPEG_TO_VIDEO,'-g','60',
                     '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709'])
        if software:
            args.extend(['-c:v','libx264','-preset','fast','-threads','9','-crf','15'])
        else:
            args.extend(['-c:v','h264_nvenc','-preset','p6','-tune','hq','-rc','vbr','-cq','16',
                         '-b:v','0','-spatial-aq','1','-aq-strength','7','-temporal-aq','1'])
    temp = (staging or folder)/(profile.cache('recap' if intro_only else 'review')+'.mp4')
    args.extend(['-c:a','aac','-b:a','224k','-c:s','mov_text','-disposition:s:0','0',
                 '-metadata:s:a:0','language='+iso,'-metadata:s:s:0','language='+iso,
                 '-movie_timescale','1000','-movflags','+faststart',str(temp)])
    if picture:
        print('Reusing verified video from', picture, flush=True)
        subprocess.run(args, check=True, stdin=subprocess.DEVNULL)
    else:
        count = 0
        with subprocess.Popen(args,stdin=subprocess.PIPE) as p:
            for file,repeats in frames(folder,lang,clock,full,preview):
                encoded=profile.frame(file)
                for _ in range(repeats):
                    p.stdin.write(encoded)
                count+=repeats
                if count%3000 < repeats:
                    print(count,'frames',flush=True)
                if intro_only and count==INTRO*FPS//1000:
                    break
            p.stdin.close()
            if p.wait()!=0 or count!=math.ceil(end*FPS/1000):
                raise ValueError('Check encoded duration')
    optional_subtitles(temp)
    profile.check_movie(temp, round(end*FPS/1000), FPS, language=iso)
    temp.replace(output)
    print(output, round(end*FPS/1000), 'frames', flush=True)
    return output


if __name__=='__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('lang',choices=['zh','en'])
    parser.add_argument('--intro',action='store_true')
    parser.add_argument('--software',action='store_true')
    parser.add_argument('--reuse-mix',action='store_true')
    parser.add_argument('--preview',action='store_true',help='Use 1080p rehearsal frames and keep the result in the cache')
    args = parser.parse_args()
    folder = WORK/args.lang
    clock = json.loads((folder/'timing.json').read_bytes())
    assert schedule()==(clock['at'],clock['duration'])
    if not args.reuse_mix:
        mixdown(folder,args.lang,clock)
    encode(folder,args.lang,clock,args.intro,args.software,preview=args.preview)
