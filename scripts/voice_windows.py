"""Check or refresh the bilingual recording windows from the four measured mixes."""
import argparse
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
SCRIPT = ROOT / 'SCREENPLAY.md'
HEADING = '## Voice cues\n'


def measured(cut, lang, audition=False):
    folder = f'moss-full-{lang}' if cut == 'full' else f'moss-short-48/{lang}'
    directory = ROOT/'.cache'/folder
    if audition:
        directory /= 'audio'
    clock = json.loads((directory/'timing.json').read_bytes())
    takes = clock['takes']
    projection = json.loads((ROOT/'.checks'/f'projection-{cut}.json').read_bytes())
    at = {r['id']:r['ms'] for r in projection['cues']}
    trim = at['first-pages'] - 48000 if cut == 'short' else 0
    expected = {k:v-trim for k,v in at.items() if cut == 'full' or v >= at['first-pages']}
    if clock['duration'] != projection['duration']-trim or clock['at'] != expected:
        raise ValueError(f'Refresh the {lang} {cut} mix against this reader clock')
    script = (ROOT/f'narration/{lang}-{cut}.txt').read_text(encoding='utf-8')
    if [t['text'] for t in takes] != re.split(r'\n\s*\n', script.strip()):
        raise ValueError(f'Refresh the {lang} {cut} mix before timing the cue sheet')
    return takes


def stamp(ms):
    minutes, tenths = divmod((ms+50)//100, 600)
    return f'{minutes:02}:{tenths//10:02}.{tenths%10}'


def refresh(sheet, audition=False):
    # Keep the director's paragraph groups, including individual reveals in one shot.
    tracks = {(cut, lang): measured(cut, lang, audition) for cut in ('full', 'short') for lang in ('zh', 'en')}
    position = dict.fromkeys(tracks, 0)

    def cell(scene, cut, value):
        if value == '—':
            return value
        _, numbers = value.split(' · ')
        group = []
        for lang, part in zip(('zh', 'en'), numbers.split(' / '), strict=True):
            key = (cut, lang)
            bounds = [int(n) for n in part.split('–')]
            start, stop = bounds[0]-1, bounds[-1]
            rows = tracks[key][start:stop]
            if (start != position[key] or stop <= start or stop > len(tracks[key])
                    or any(row['scene'] != scene for row in rows)):
                raise ValueError(f'Check {scene} in {lang} {cut} at paragraph {part}')
            group.extend(rows)
            position[key] = stop
        a = stamp(min(t['start'] for t in group))
        b = stamp(max(t['end'] for t in group))
        return f'{a}–{b} · {numbers}'

    lines = sheet.splitlines()
    for i, line in enumerate(lines):
        if line.startswith('| `'):
            name, full, short = line[2:-2].split(' | ')
            scene = name.strip('`')
            lines[i] = f"| {name} | {cell(scene, 'full', full)} | {cell(scene, 'short', short)} |"
    for key, track in tracks.items():
        if position[key] != len(track):
            raise ValueError(f'Incomplete voice cues for {key}')
    return '\n'.join(lines)+'\n'


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--write', action='store_true', help='Update the screenplay and local recording sheet')
    parser.add_argument('--audition', action='store_true',
                        help='Read listen-only clocks and keep any edits in the screenplay')
    args = parser.parse_args()
    prefix, sheet = SCRIPT.read_text(encoding='utf-8').split(HEADING)
    updated = refresh(sheet, args.audition)
    if updated != sheet:
        if not args.write:
            parser.error('The recording windows changed. Run with --write to refresh them.')
        SCRIPT.write_text(prefix+HEADING+updated, encoding='utf-8')
    if args.write and not args.audition:
        copy = ROOT/'.renders/math-2026-voice-cues.md'
        copy.parent.mkdir(exist_ok=True)
        copy.write_text('# Mathematics in 2026 · Recording windows\n\n'+HEADING+
                        updated.replace('](README.md#', '](../README.md#'), encoding='utf-8')
    print('Verified all four scripts and their measured recording windows.')
