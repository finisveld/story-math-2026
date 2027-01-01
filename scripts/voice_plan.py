"""Plan speech without private assets and preserve recorded inputs across script edits."""
import hashlib
import json

import full_cues
import short_cues


def check_timing(takes, at, opening, index, end):
    """Apply the same shot and breath limits before recording and during the mix."""
    take = takes[index]
    scene = take['scene']
    if opening and index < len(short_cues.OPEN_END):
        limit = short_cues.OPEN_END[index]
    else:
        limit = next(ms for key, ms in at.items() if ms > at[scene] and key != scene+'-detail')
    if index+1 < len(takes):
        limit = min(limit, takes[index+1]['start']-150)
    if end - take['start'] < 500:
        raise ValueError(f"Check the duration of {scene} take {take['id']}")
    if take['start'] < 150 or end > limit or end >= at['letter']:
        raise ValueError(f"Review {scene} take {take['id']}: ends at {end} ms, limit {limit} ms")


def plan(cut, lang):
    source = {'full': full_cues, 'short': short_cues}[cut]
    try:
        cues, at, duration = source.schedule(lang)
    except (KeyError, FileNotFoundError) as error:
        raise ValueError(f'Incomplete {cut} projection. Refresh with node checks/projection.cjs') from error
    directory = source.ROOT / 'narration'
    script = directory / ('zh-Hans.json' if lang == 'zh' else 'en.json')
    pages = json.loads(script.read_bytes())
    paragraphs = []
    for card in json.loads((directory / 'scenes.json').read_bytes()):
        if cut == 'short' and not card['shared']:
            continue
        scene = card['id']
        page = pages[scene]
        voice = page['voice'] if cut == 'full' else page.get('shortVoice', page['voice'])
        if not isinstance(voice, list) or not all(isinstance(s, str) and s.strip() for s in voice):
            raise ValueError(f'Invalid narration in {script.name} at {scene}')
        paragraphs.extend((scene, text) for text in voice)
    if [scene for scene, _ in paragraphs] != [scene for scene, _, _ in cues]:
        raise ValueError(f'{script.name}: {cut} scene contributions differ from the recording cues')
    if len({stem for _, _, stem in cues}) != len(cues):
        raise ValueError(f'Duplicate recording stem in {lang} {cut}')
    takes = []
    for n, ((scene, start, stem), (_, words)) in enumerate(zip(cues, paragraphs, strict=True), 1):
        key = f'{n:03}' if cut == 'full' else f'{n:02}-{scene}'
        takes.append(dict(id=key, scene=scene, start=start, text=words, file=stem+'.wav'))
    for i, take in enumerate(takes):
        # A usable speech recording has at least half a second of audio.
        check_timing(takes, at, cut == 'short', i, take['start']+500)
    return takes, at, duration


def recording(folder, stem, spoken):
    """Keep legacy takes by their stable stems. Give each changed reading its own file."""
    original = folder / (stem + '.txt')
    source = original
    if original.exists() and original.read_text(encoding='utf-8-sig').strip() != spoken:
        revision = hashlib.sha256(spoken.encode('utf-8')).hexdigest()[:16]
        source = folder / f'{stem}-{revision}.txt'
    wav = source.with_suffix('.wav')
    # Earlier completed takes retain nonempty request receipts. The current
    # recorder leaves an empty marker until it has checked the new audio.
    request = source.with_suffix('.request')
    if request.exists() and (not source.exists() or (wav.exists() and not request.stat().st_size)):
        raise RuntimeError(f'Check MOSS usage and the previous request before using {wav}')
    if source.exists():
        if source.read_text(encoding='utf-8-sig').strip() != spoken:
            raise ValueError(f'Check the existing recording input {source}')
    elif wav.exists():
        raise ValueError(f'Missing recording input for {wav}. Recover the original text before reusing it.')
    else:
        with source.open('x', encoding='utf-8') as stream:
            stream.write(spoken)
    return wav.name
