"""Build the three uninterrupted sequences and a one-minute viewing sample."""
import json
import subprocess as sp
from pathlib import Path
from film_profile import FilmProfile, REC709

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / '.renders'
SOURCE = OUT / 'math-2026-zh-full-shared.mp4'
SHEET = json.loads((ROOT / '.checks/projection-full.json').read_bytes())
FPS = 30
MS = {cue['id']: cue['ms'] for cue in SHEET['cues']}


def frame(scene):
    return (MS[scene] * FPS + 999) // 1000


def review(name, clips):
    out = OUT / ('math-2026-zh-' + name + '.mp4')
    pending = ROOT / '.cache' / out.name
    pending.parent.mkdir(exist_ok=True)
    args = ['ffmpeg', '-y', '-loglevel', 'error']
    chains = []
    total = sum(length for _, length in clips)
    for i, (start, length) in enumerate(clips):
        # Start exactly on the first frame at or after the requested cue.
        position = frame(start)
        args += ['-ss', f'{position/FPS:.6f}', '-t', str((length+2)/FPS),
                 '-threads', '4', '-i', SOURCE]
        chains.append(f'[{i}:v]trim=end_frame={length},setpts=PTS-STARTPTS[v{i}]')
        chains.append(f'[{i}:a]atrim=end_sample={length*1600},asetpts=PTS-STARTPTS,'
                      f'afade=t=in:d=0.08,afade=t=out:st={length/FPS-.28}:d=0.28[a{i}]')
    links = ''.join(f'[v{i}][a{i}]' for i in range(len(clips)))
    chains.append(links+f'concat=n={len(clips)}:v=1:a=1[picture][a]')
    chains.append(f'[picture]{REC709}[v]')
    args += ['-filter_complex',';'.join(chains),'-map','[v]','-map','[a]',
             '-map_metadata','-1','-map_chapters','-1','-c:v','h264_nvenc',
             '-preset','p5','-rc','vbr','-b:v','0','-cq','16','-r','30','-g','60',
             '-pix_fmt','yuv420p','-profile:v','high','-colorspace','bt709',
             '-color_trc','bt709','-color_primaries','bt709','-c:a','aac','-b:a','224k',
             '-ar','48000','-metadata:s:a:0','language=zho','-movflags','+faststart',pending]
    sp.run(args,check=True)
    FilmProfile().check_movie(pending, total, FPS)
    data = json.loads(sp.check_output(['ffprobe','-v','error','-of','json','-show_streams',pending]))
    _, audio = data['streams']
    assert abs(float(audio['duration']) - total/FPS) < .004
    pending.replace(out)
    print(out.name, total, 'frames', round(total/FPS, 3), 's')


if __name__ == '__main__':
    review('review-60s', [('answer-line',462), ('unit-distance',978), ('withdrawn',360)])
    scenes = [('answer-line','silver'), ('unit-distance','other-desk'), ('papers','closed')]
    review('long-takes', [(a,frame(b)-frame(a)) for a,b in scenes])
