"""Check or refresh bilingual cue groups from the projection or four measured mixes."""
import argparse
from itertools import groupby
import json
from pathlib import Path

from voice_plan import check_timing, plan

ROOT = Path(__file__).resolve().parents[1]
SCRIPT = ROOT / 'SCREENPLAY.md'
HEADING = '## Voice cues\n'


def track(cut, lang, planned, audition):
    expected, at, duration = plan(cut, lang)
    if planned:
        return expected
    folder = f'moss-full-{lang}' if cut == 'full' else f'moss-short-48/{lang}'
    directory = ROOT/'.cache'/folder
    if audition:
        directory /= 'audio'
    clock = json.loads((directory/'timing.json').read_bytes())
    takes = clock['takes']
    if clock['duration'] != duration or clock['at'] != at:
        raise ValueError(f'Refresh the {lang} {cut} mix against this reader clock')

    def identity(take):
        return take['scene'], take['start'], take['text']

    if list(map(identity, takes)) != list(map(identity, expected)):
        raise ValueError(f'Refresh the {lang} {cut} mix before timing the cue sheet')
    for i, take in enumerate(takes):
        check_timing(takes, at, cut == 'short', i, take['end'])
    return takes


def stamp(ms):
    minutes, tenths = divmod((ms+50)//100, 600)
    return f'{minutes:02}:{tenths//10:02}.{tenths%10}'


# Keep these reveals on separate lines, even when the shot does not change.
REVEALS = {'inbox', 'unit-distance', 'philadelphia', 'papers', 'riemann',
           'avalanche', 'censorship', 'tensor-curve', 'triple', 'unity'}
# Each number assigns a paragraph to its corresponding reveal in the full cut.
REVEAL_ORDER = {
    ('full', 'tensor-curve'): (1, 1, 2, 3),
    ('short', 'triple'): (1, 3),
    ('short', 'censorship'): (1, 2, 4, 8, 10),
}


def groups(cut, takes):
    rows = {}
    for scene, group in groupby(enumerate(takes, 1), key=lambda pair: pair[1]['scene']):
        entries = list(group)
        separate = range(1, len(entries)+1) if scene in REVEALS else [1]*len(entries)
        keys = REVEAL_ORDER.get((cut, scene), separate)
        if cut == 'full' and scene == 'exam':
            # The languages use different numbers of paragraphs before the final reveal.
            keys = [1]*(len(entries)-1)+[2]
        for key, entry in zip(keys, entries, strict=True):
            rows.setdefault((scene, key), []).append(entry)
    return rows


def refresh(sheet, audition=False, planned=False):
    tracks = {(cut, lang): groups(cut, track(cut, lang, planned, audition))
              for cut in ('full', 'short') for lang in ('zh', 'en')}
    rows = tracks['full', 'zh']
    for cut in ('full', 'short'):
        if list(tracks[cut, 'zh']) != list(tracks[cut, 'en']):
            raise ValueError(f'Check the bilingual {cut} recording cues')
    short_rows = tracks['short', 'zh']
    if list(short_rows) != [row for row in rows if row in short_rows]:
        raise ValueError('Check the order of the short recording cues')

    def cell(row, cut):
        group, numbers = [], []
        for lang in ('zh', 'en'):
            entries = tracks[cut, lang].get(row)
            if not entries:
                return '—'
            start, stop = entries[0][0], entries[-1][0]
            numbers.append(str(start) if start == stop else f'{start}–{stop}')
            group.extend(take for _, take in entries)
        time = stamp(min(t['start'] for t in group))
        if not planned:
            time += '–' + stamp(max(t['end'] for t in group))
        return time + ' · ' + ' / '.join(numbers)

    prefix, table = sheet.split('| Camera cue |')
    _, separator, suffix = table.partition('\n\n')
    label = 'planned start' if planned else 'recorded window'
    lines = [f'| Camera cue | Full · {label} · ZH / EN | Short · {label} · ZH / EN |', '| --- | --- | --- |']
    for row in rows:
        lines.append(f"| `{row[0]}` | {cell(row, 'full')} | {cell(row, 'short')} |")
    return prefix+'\n'.join(lines)+(separator+suffix if separator else '\n')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--write', action='store_true', help='Update the screenplay and local recording sheet')
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--planned', action='store_true',
                      help='Use planned starts without private recordings. Only update the screenplay.')
    mode.add_argument('--audition', action='store_true',
                      help='Read listen-only clocks and keep any edits in the screenplay')
    args = parser.parse_args()
    prefix, sheet = SCRIPT.read_text(encoding='utf-8').split(HEADING)
    updated = refresh(sheet, args.audition, args.planned)
    if updated != sheet:
        if not args.write:
            parser.error('The cue sheet changed. Run with --write to refresh it.')
        SCRIPT.write_text(prefix+HEADING+updated, encoding='utf-8')
    if args.write and not (args.audition or args.planned):
        copy = ROOT/'.renders/math-2026-voice-cues.md'
        copy.parent.mkdir(exist_ok=True)
        copy.write_text('# Mathematics in 2026 · Recording windows\n\n'+HEADING+
                        updated.replace('](README.md#', '](../README.md#'), encoding='utf-8')
    label = 'planned starts' if args.planned else 'measured recording windows'
    print(f'Verified all four scripts and their {label}.')
