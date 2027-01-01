"""Match browser capture settings and verify pixels before publishing a local copy."""
import json
from pathlib import Path
import subprocess

HERE = Path(__file__).resolve().parent
SETTINGS = HERE / 'film-profile.json'
REC709 = 'setparams=range=limited:color_primaries=bt709:color_trc=bt709:colorspace=bt709'


def optional_subtitles(path):
    # MOV can mark the sole subtitle track enabled despite a zero disposition.
    # Clear only track_enabled on the sbtl track, retaining track_in_movie.
    def boxes(f, start, end):
        while start+8<=end:
            f.seek(start)
            size = int.from_bytes(f.read(4),'big')
            kind = f.read(4)
            if not 8<=size<=end-start:
                raise ValueError('Unexpected MP4 box size')
            yield kind, start+8, start+size
            start += size

    def child(f, span, name):
        return next((a,b) for tag,a,b in boxes(f,*span) if tag==name)

    with path.open('r+b') as f:
        movie = child(f,(0,path.stat().st_size),b'moov')
        for kind,a,b in boxes(f,*movie):
            if kind!=b'trak':
                continue
            media = child(f,(a,b),b'mdia')
            handler,_ = child(f,media,b'hdlr')
            f.seek(handler+8)
            if f.read(4)!=b'sbtl':
                continue
            track,_ = child(f,(a,b),b'tkhd')
            f.seek(track+3)
            flags = f.read(1)[0]
            f.seek(track+3)
            f.write(bytes([flags & ~1]))
            return
    raise ValueError('Missing subtitle track')


class FilmProfile:
    def __init__(self, preview=False):
        target = json.loads(SETTINGS.read_bytes())['preview' if preview else 'master']
        self.width, self.height = target['width'], target['height']

    def cache(self, label):
        return f'{label}-{self.height}p'

    def check_movie(self, file, count, fps, *, language=None):
        details = json.loads(subprocess.check_output([
            'ffprobe', '-v', 'error', '-show_entries',
            'stream=codec_type,codec_name,width,height,r_frame_rate,nb_frames,channels,sample_rate,duration,'
            'color_range,color_space,color_transfer,color_primaries:stream_tags=language:stream_disposition=default,forced',
            '-of', 'json', file]))

        def track(kind):
            stream, = [s for s in details['streams'] if s['codec_type'] == kind]
            return stream

        video = track('video')
        actual = video['width'], video['height'], video['r_frame_rate'], int(video['nb_frames'])
        if actual != (self.width, self.height, f'{fps}/1', count):
            raise ValueError(f'Unexpected video geometry or timing in {file}: {actual}')
        color = tuple(video.get(k) for k in ('color_range', 'color_space', 'color_transfer', 'color_primaries'))
        if color != ('tv', 'bt709', 'bt709', 'bt709'):
            raise ValueError(f'Check Rec. 709 signalling in {file}: {color}')
        if language is not None:
            audio, captions = track('audio'), track('subtitle')
            if (audio['codec_name'], audio['sample_rate'], audio['channels']) != ('aac', '48000', 2):
                raise ValueError(f'Check the stereo soundtrack in {file}')
            if abs(float(audio['duration']) - count/fps) > 1/fps:
                raise ValueError(f'Check the soundtrack duration in {file}')
            if captions['codec_name'] != 'mov_text' or any(
                    s.get('tags', {}).get('language') != language for s in (audio, captions)):
                raise ValueError(f'Check the {language} audio and caption tracks in {file}')
            if any(captions['disposition'][flag] for flag in ('default', 'forced')):
                raise ValueError(f'Captions should be optional in {file}')
