"""Conform the existing Mandarin rehearsal takes to the shared reader frames."""
from argparse import ArgumentParser
import json
import os
from pathlib import Path
import re
import subprocess
import wave

import numpy as np
from film_profile import FilmProfile, JPEG_TO_VIDEO

ROOT = Path(__file__).resolve().parents[1]
PROFILE = FilmProfile(preview=True)
FPS = 30
RATE = 48000
# These are source in-points on the V3 voice stem. Output times always come
# from the selected reader. Preserve the pauses inside each recorded take.
SOURCE_MS = {'arithmetic': 7600, 'words': 25500, 'steps': 47000,
             'cap': 69100, 'cap-limit': 91200}
SOURCE = 'math-2026-opening-zh'


def stamps(ms):
    seconds, fraction = divmod(ms, 1000)
    minutes, seconds = divmod(seconds, 60)
    return f'00:{minutes:02}:{seconds:02},{fraction:03}'


def timecode(text):
    h, m, s, ms = map(int, re.split('[:,]', text))
    return ((h * 60 + m) * 60 + s) * 1000 + ms


def source_lines(base):
    text = (base/'subtitles'/f'{SOURCE}.srt').read_text(encoding='utf-8-sig')
    for line in re.split(r'\n\s*\n', text.strip()):
        _, window, caption = line.split('\n', 2)
        start, end = map(timecode, window.split(' --> '))
        yield start, end, caption


def frames(work, cut):
    timing = json.loads((ROOT/f'.checks/projection-{cut}.json').read_bytes())
    reader = 'reader' if cut == 'full' else 'short'
    digest = PROFILE.revision(ROOT/f'.renders/math-2026-{reader}.html', 'film-frames.cjs')
    images, clocks = [], {}
    for cue in timing['cues']:
        name, start = cue['id'], cue['ms']
        if name == 'silver':
            break
        folder = work/name
        index = PROFILE.check_index(folder, digest)
        if index['id'] != name or index['a'] != len(images) or len(images)*1000 != start*FPS:
            raise ValueError('Recapture the current opening at ' + name)
        for a, b in zip(index['frames'], index['frames'][1:] + [index['b']]):
            if a != len(images) or b <= a:
                raise ValueError('Discontinuous frames at ' + name)
            images.extend([folder/f'{a}.jpg'] * (b-a))
        clocks[name] = (start, len(images)*1000//FPS)
    return images, clocks


def decode(file, channels, ms):
    pcm = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(file), '-t', str(ms/1000),
                                   '-ac', str(channels), '-ar', str(RATE), '-f', 'f32le', '-'])
    return np.frombuffer(pcm, '<f4').reshape(-1, channels)


def conform(base, work, clocks, subs):
    source = decode(base/f'{SOURCE}-voice.wav', 1, 104200)
    if len(source) != 104200*48:
        raise ValueError('Use the original 104.2 s V3 voice stem')
    duration = list(clocks.values())[-1][1]
    speech = np.zeros((duration*48, 1), dtype=np.float32)
    envelope = np.zeros(duration)
    captions = []
    lines = list(source_lines(base))
    if len(lines) != 25:
        raise ValueError('Expected the matching V3 subtitle sheet')
    for name, old in SOURCE_MS.items():
        if name not in clocks:
            continue
        start, end = clocks[name]
        clips = [(a+start-old, b+start-old, line) for a,b,line in lines
                 if old <= a < next((s for s in SOURCE_MS.values() if s > old), 104200)]
        # Retain the complete recorded speech. Only remove silence between shots.
        if clips[-1][1] + 1300 > end:
            raise ValueError(f'No reading pause after {name}')
        length = (clips[-1][1]-start)*48
        speech[start*48:start*48+length] = source[old*48:old*48+length]
        captions.extend(clips)
        for a,b,_ in clips:
            ramp = np.interp(np.arange(duration), [a-620, a-20, b, b+1250], [0, 1, 1, 0])
            envelope = np.maximum(envelope, ramp)
        print(name, stamps(start), 'voice through', stamps(clips[-1][1]-225), flush=True)
    subs.write_text(''.join(f'{i}\n{stamps(a)} --> {stamps(b)}\n{line}\n\n'
                            for i,(a,b,line) in enumerate(captions, 1)), encoding='utf-8')
    # Use the reader's own score at its original speed. Keep it continuous
    # under the voice, including the shorter joins between takes.
    bed = decode(ROOT/'src/assets/fifth-line.mp3', 2, duration)
    t = np.arange(duration)
    level = 10 ** ((-1.2 - 7.4*(.5 - .5*np.cos(np.pi*envelope)))/20)
    level *= np.sin(.5*np.pi*np.clip((t-2460)/1100, 0, 1))
    level *= .5 + .5*np.cos(np.pi*np.clip((t-duration+4000)/3950, 0, 1))
    bed = bed * np.repeat(level.astype(np.float32), 48)[:, None]
    bed += speech
    peak = float(np.max(np.abs(bed)))
    if peak > .96:
        bed *= .96/peak
    with wave.open(str(work/'mix.wav'), 'wb') as audio:
        audio.setparams((2, 2, RATE, 0, 'NONE', 'not compressed'))
        audio.writeframes(np.rint(bed * 32767).astype('<i2').tobytes())


def encode(work, images, out, subs):
    style = ('FontName=Microsoft YaHei,FontSize=14,PrimaryColour=&H00361D11,'
             'OutlineColour=&H00FDF7F4,Outline=0.7,Shadow=0,MarginV=18,Alignment=2')
    video = f"{JPEG_TO_VIDEO},subtitles={subs.name}:force_style='{style}'"
    args = ['ffmpeg','-v','error','-y','-threads','4','-f','image2pipe','-framerate',str(FPS),
            '-vcodec','mjpeg','-i','pipe:0','-i','mix.wav','-filter_threads','4','-vf',video,
            '-c:v','libx264','-crf','15','-preset','fast','-threads','10','-g','60',
            '-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709',
            '-c:a','aac','-b:a','224k','-movflags','+faststart','review.mp4']
    with subprocess.Popen(args, cwd=work, stdin=subprocess.PIPE) as process:
        for frame in images:
            process.stdin.write(PROFILE.frame(frame))
        process.stdin.close()
        if process.wait():
            raise RuntimeError('Opening encode failed')
    PROFILE.check_movie(work/'review.mp4', len(images), FPS)
    (work/'review.mp4').replace(out)
    print(out, len(images), 'frames')


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--cut', choices=['full', 'short'], default='full')
    parser.add_argument('--source', type=Path, default=ROOT/'.renders/moss-opening-v3')
    args = parser.parse_args()
    if not (args.source/f'{SOURCE}-voice.wav').exists():
        parser.error('The private V3 recording and subtitles are required')
    work = ROOT/f'.cache/lesson-{args.cut}'
    subprocess.run(['node', 'scripts/film-frames.cjs', '--lesson'], check=True, cwd=ROOT,
                   env={**os.environ, 'FILM_CUT': args.cut})
    images, clocks = frames(work, args.cut)
    out = work/f'math-2026-lesson-zh-{args.cut}.mp4'
    subs = work/'captions.srt'
    conform(args.source, work, clocks, subs)
    encode(work, images, out, subs)
    out.with_suffix('.srt').write_bytes(subs.read_bytes())


if __name__ == '__main__':
    main()
