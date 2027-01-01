"""Prepare feature narration against the full reader projection."""
import re

from full_cues import schedule
from short_voice import ROOT, recording_names

# Pronunciation variants affect the recording input alone. Retain the author's
# spelling in the listening script, captions and film metadata.
ENGLISH_READINGS = {
    '2020': 'twenty twenty', 'GPT-3': 'G P T three', '2024': 'twenty twenty-four',
    '2016': 'twenty sixteen', 'Erdős': 'Erdish', 'Hong Wang': 'Hong Wong',
    'Alpöge': 'Alpuhgeh', 'Navier–Stokes': 'Nav-ee-ay Stokes',
}

# These two pickups have distinct filenames so an earlier take can be retained.
PICKUPS = {
    'honors': ('Tsimerman', "T'simmerman", '-pronounced'),
    'riemann': ('Alpöge', 'Alp-uh-gay', '-reading-name'),
}


def work(lang):
    return ROOT / f'.cache/moss-full-{lang}'


def reading(lang, words):
    changes = ENGLISH_READINGS if lang == 'en' else {'什图卡': '石图卡'}
    for text, pronunciation in changes.items():
        words = words.replace(text, pronunciation)
    return words


def prepare(lang='zh'):
    folder = work(lang)
    folder.mkdir(parents=True, exist_ok=True)
    script = (ROOT / f'narration/{lang}-full.txt').read_text(encoding='utf-8')
    paragraphs = re.split(r'\n\s*\n', script.strip())
    cues, at, duration = schedule(lang)
    if len(cues) != len(paragraphs):
        raise ValueError('Review full-script paragraph breaks against full_cues.py')
    takes = []
    recordings = recording_names(cues, lang, full=True)
    for n, ((scene, start), words) in enumerate(zip(cues, paragraphs), 1):
        stem = next(recordings)
        if scene == 'unity':
            stem += '-grader' if n < len(cues) else '-workbooks'
        spoken = reading(lang, words)
        pickup = PICKUPS.get(scene) if lang == 'en' else None
        if pickup and pickup[0] in words:
            spoken = words.replace(*pickup[:2])
            stem += pickup[2]
        elif spoken != words:
            stem += '-reading'
        source = folder / (stem + '.txt')
        if source.exists():
            if source.read_text(encoding='utf-8-sig').strip() != spoken:
                raise ValueError(f'Review the existing full recording before replacing take {stem}')
        else:
            source.write_text(spoken, encoding='utf-8')
        takes.append(dict(id=f'{n:03}', scene=scene, start=start, text=words, file=stem + '.wav'))
    return takes, at, duration


if __name__ == '__main__':
    from narrated_film import main
    main('full')
