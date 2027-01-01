"""Record missing narration on request, mix and finish the corresponding local film."""
from argparse import ArgumentParser, SUPPRESS
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile

import full_voice
import short_voice
from film_profile import FilmProfile
from short_film import FPS, encode, mixdown
from short_voice import ROOT, OUT, INTRO, assemble, stamp


def digest(path):
    with path.open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def record(lang, missing):
    # A timeout may still have consumed credits. Check the entire batch before spending more.
    for wav in missing:
        if wav.with_suffix('.request').exists():
            raise RuntimeError(f'Check MOSS usage and the previous request before retrying {wav}')
    for wav in missing:
        mark = wav.with_suffix('.request')
        mark.touch(exist_ok=False)
        subprocess.run(['pwsh', '-NoProfile', '-File', ROOT.parent.parent/'tools/moss/speak.ps1',
                        '-Language', lang, '-InputFile', wav.with_suffix('.txt'),
                        '-OutputFile', wav], check=True)
        short_voice.speech(wav)
        mark.unlink()


def visual_inputs(profile, cut, lang, software):
    edition = 'reader' if cut == 'full' else 'short'
    reader = 'math-2026-' + edition + ('-en' if lang == 'en' else '') + '.html'
    paths = [ROOT/'.web-film/editions'/reader, ROOT/'web-film.config.mjs', ROOT/'yarn.lock',
             ROOT/'scripts/web-film.browser.js', ROOT/'scripts/web-film-picture.mjs',
             ROOT/'scripts/film-profile.cjs', ROOT/'scripts/film-profile.json',
             ROOT/'scripts/short-opening.cjs', ROOT/f'.checks/projection-{cut}.json']
    if not all(path.is_file() for path in paths):
        raise ValueError('Run yarn film:prepare to build and check the reader clocks.')
    return dict(provider='web-film', cut=cut, lang=lang, fps=FPS, software=software,
                width=profile.width, height=profile.height,
                workers=int(os.environ.get('FILM_WORKERS', 2)), raster=os.environ.get('SEEK2MP4_GPU_RASTER', '0'),
                sources={str(p.relative_to(ROOT)): digest(p) for p in paths})


def reusable_picture(profile, inputs, movie, receipt, duration):
    try:
        saved = json.loads(receipt.read_bytes())
        if saved['inputs'] != inputs or saved['movies'][movie.name] != digest(movie):
            return None
        iso = 'zho' if inputs['lang'] == 'zh' else 'eng'
        profile.check_movie(movie, round(duration*FPS/1000), FPS, language=iso)
        return movie
    except (OSError, ValueError, KeyError, TypeError, subprocess.CalledProcessError):
        return None


def capture(lang, cut, preview, software, output, duration):
    subprocess.run(['node', 'scripts/web-film-picture.mjs', lang, cut,
                    'preview' if preview else 'master', 'x264' if software else 'nvenc',
                    output, str(duration)], cwd=ROOT, check=True)


def verify_export(movie, captions, opening, duration):
    expected = captions.read_text(encoding='utf-8').strip().split('\n\n')
    if opening:
        expected = [c for c in expected if c.splitlines()[1][:12] < stamp(INTRO)]
    else:
        chapters = json.loads(subprocess.check_output([
            'ffprobe', '-v', 'error', '-show_chapters', '-of', 'json', movie]))['chapters']
        starts = [int(line[6:]) for line in (movie.parent/'chapters.txt').read_text(
            encoding='utf-8').splitlines() if line.startswith('START=')]
        if [round(float(c['start_time'])*1000) for c in chapters] != starts:
            raise ValueError(f'Chapter timing changed in {movie}')
    actual = subprocess.check_output(['ffmpeg', '-v', 'error', '-xerror', '-i', movie,
                                      '-map', '0:s:0', '-f', 'srt', '-'], encoding='utf-8')
    if actual.strip().split('\n\n') != expected:
        raise ValueError(f'Embedded captions differ from {captions}')
    for second in (0, (INTRO if opening else duration)/1000 - 1):
        subprocess.run(['ffmpeg', '-v', 'error', '-xerror', '-ss', str(second), '-i', movie,
                        '-t', '1', '-map', '0:v:0', '-map', '0:a:0', '-abort_on', 'empty_output_stream',
                        '-f', 'null', '-'], check=True)


def install(pairs, stage):
    """Keep the previous screening set available if any file is locked or a move fails."""
    replaced = []
    try:
        for source, dest in pairs:
            backup = None
            if dest.exists():
                backup = stage/f'previous-{len(replaced)}'
                try:
                    os.link(dest, backup)
                except OSError:
                    shutil.copy2(dest, backup)
            source.replace(dest)
            replaced.append((source, dest, backup))
    except BaseException:
        for source, dest, backup in reversed(replaced):
            dest.replace(source)
            if backup:
                backup.replace(dest)
        raise


def sound_inputs(folder, takes, at, duration):
    # A voice-only revision can reuse the picture. A changed score must invalidate the mix.
    dependencies = ['src/assets/daybreak.flac', 'scripts/mix-dialogue.mjs', 'yarn.lock', 'scripts/short_film.py', 'scripts/short_voice.py', 'scripts/ending-sound.mjs',
                    'src/lib/keystrokes.mjs', 'src/lib/epilogue.mjs', 'narration/zh-Hans.json', 'narration/en.json']
    dependencies.extend(f'src/assets/{name}.mp3' for name in
                        ('fifth-line', 'workbooks', 'press', 'pressure', 'converge'))
    return dict(at=at, duration=duration, sources={p: digest(ROOT/p) for p in dependencies}, takes=[
        dict(t, wav=digest(folder/t['file']), text_input=digest((folder/t['file']).with_suffix('.txt')))
        for t in takes])


def soundtrack(folder, stem, lang, plan, full, reuse):
    audio = folder/'audio'
    audio.mkdir(exist_ok=True)
    takes, at, duration = plan
    inputs = sound_inputs(folder, takes, at, duration)
    ready = audio/'ready.json'
    files = ['mix.wav', 'voice.wav', 'timing.json', stem+'.srt', stem+'.mp3', stem+'.wav']
    if reuse:
        for base in (audio, folder):
            paths = [(OUT if base == folder and n.startswith(stem) else base)/n for n in files]
            try:
                saved = json.loads((base/'ready.json').read_bytes())
                if saved['inputs'] != inputs or saved['files'] != {p.name: digest(p) for p in paths}:
                    continue
            except (OSError, ValueError, KeyError, TypeError):
                continue
            print('Reusing verified mix', base/'mix.wav', flush=True)
            return base, json.loads((base/'timing.json').read_bytes()), files

    ready.unlink(missing_ok=True)
    assemble(lang, audio, audio/stem, [t.copy() for t in takes], at, duration,
             opening=not full, sources=folder)
    clock = json.loads((audio/'timing.json').read_bytes())
    mixdown(audio, lang, clock, full=full)
    if inputs != sound_inputs(folder, takes, at, duration):
        raise ValueError('Recordings changed while mixing. Run the voice command again.')
    ready.write_text(json.dumps(dict(inputs=inputs, files={n: digest(audio/n) for n in files})),
                     encoding='utf-8')
    return audio, clock, files


def finish(args, cut, folder, plan):
    lang = args.lang
    full = cut == 'full'
    stem = f'math-2026-{cut}-{lang}-moss'
    audio, clock, files = soundtrack(folder, stem, lang, plan, full, reuse=True)
    if args.audio_only:
        print('Audition ready', audio/(stem+'.mp3'), flush=True)
        return

    profile = FilmProfile(args.preview)
    inputs = visual_inputs(profile, cut, lang, args.software)
    receipt = folder/(profile.cache('picture')+'.json')
    destination = folder if args.preview else OUT
    if args.candidate:
        destination = ROOT/'.web-film/screenings'/f'{lang}-{cut}'
        receipt = destination/'picture.json'
    destination.mkdir(parents=True, exist_ok=True)
    movies = {}
    for opening in ([False] if full else [True, False]):
        name = (('opening-preview' if opening else 'preview') if args.preview else
                stem+('-opening' if opening else ''))+'.mp4'
        movies[opening] = reusable_picture(profile, inputs, destination/name, receipt,
                                           INTRO if opening else clock['duration'])
    captions = (OUT if audio == folder else audio)/(stem+'.srt')
    with tempfile.TemporaryDirectory(dir=folder, prefix='screening-') as temp:
        stage = Path(temp)
        results = []
        web_picture = stage/'web-film.mp4'
        if not all(movies.values()):
            capture(lang, cut, args.preview, args.software, web_picture, clock['duration'])
        for opening, previous in movies.items():
            result = encode(folder, lang, clock, opening, full=full,
                            preview=args.preview, staging=stage, picture=previous or web_picture, audio=audio,
                            captions=captions)
            verify_export(result, captions, opening, clock['duration'])
            results.append(result)
        if inputs != visual_inputs(profile, cut, lang, args.software):
            raise ValueError('Picture inputs changed during rendering. Run the voice command again.')
        current = (full_voice if full else short_voice).prepare(lang)
        if sound_inputs(folder, *current) != json.loads((audio/'ready.json').read_bytes())['inputs']:
            raise ValueError('Recordings changed during rendering. Run the voice command again.')
        pairs = []
        if args.candidate:
            shutil.copy2(captions, stage/(stem+'.srt'))
            pairs.extend([(stage/'chapters.txt', destination/'chapters.txt'),
                          (stage/(stem+'.srt'), destination/(stem+'.srt'))])
            if web_picture.exists():
                pairs.append((stage/'web-film.mp4.json', destination/'web-film.json'))
        elif not args.preview:
            if audio != folder:
                pairs.extend((audio/n, (OUT if n.startswith(stem) else folder)/n) for n in files+['ready.json'])
            pairs.append((stage/'chapters.txt', folder/'chapters.txt'))
        manifest = dict(inputs=inputs, movies={p.name: digest(p) for p in results})
        (stage/receipt.name).write_text(json.dumps(manifest, indent=2), encoding='utf-8')
        pairs.extend((p, destination/p.name) for p in results)
        pairs.append((stage/receipt.name, receipt))
        install(pairs, stage)
        print('Local film ready', destination/results[-1].name, flush=True)


def main(cut, argv=None):
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('lang', choices=['zh', 'en'], **({'nargs': '?', 'default': 'zh'} if cut == 'full' else {}))
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--prepare', action='store_true', help='Only list missing take inputs, offline')
    mode.add_argument('--record', action='store_true', help='Use MOSS credits for missing WAVs, then finish the film')
    mode.add_argument('--film', action='store_true', help=SUPPRESS)
    target = parser.add_mutually_exclusive_group()
    target.add_argument('--audio-only', action='store_true', help='Stop after the audition and mix')
    target.add_argument('--preview', action='store_true', help='Render a 1080p rehearsal in the cache')
    parser.add_argument('--software', action='store_true', help='Use libx264 instead of NVENC')
    parser.add_argument('--web-film', action='store_true', help=SUPPRESS)
    target.add_argument('--candidate', action='store_true', help='Keep the 4K screening outside reviewed exports')
    args = parser.parse_args(argv)
    if args.audio_only and args.film:
        parser.error('Choose either --audio-only or --film')
    lang = args.lang
    folder = full_voice.work(lang) if cut == 'full' else short_voice.WORK/lang
    plan = (full_voice if cut == 'full' else short_voice).prepare(lang)
    takes, at, _ = plan
    missing = [folder/t['file'] for t in takes if not (folder/t['file']).is_file()]
    if args.prepare or (args.record and missing):
        short_voice.check_recordings(folder, takes, at, cut == 'short')
    if args.prepare:
        print(f'{lang} {cut}: {len(takes)} takes, {len(missing)} missing recordings')
        for n, take in enumerate(takes, 1):
            wav = folder/take['file']
            if wav in missing:
                print(f"{n:03} {take['scene']} {stamp(take['start'])} {wav.with_suffix('.txt')}")
        return
    if missing and not args.record:
        parser.error(f'{len(missing)} missing recordings. Use --prepare to list them or --record to use MOSS.')
    # Lock only this edition. The OS releases the lock on exit, even after a crash.
    with (folder/'production.lock').open('a+b') as lock:
        if os.name == 'nt':
            import msvcrt
            msvcrt.locking(lock.fileno(), msvcrt.LK_NBLCK, 1)
        else:
            import fcntl
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        if missing:
            record(lang, [p for p in missing if not p.is_file()])
        finish(args, cut, folder, plan)
