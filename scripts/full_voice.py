"""Prepare feature narration against the full reader projection."""
from pathlib import Path

from full_cues import ROOT
from voice_plan import plan, recording

# Pronunciation variants affect the recording input alone. Retain the author's
# spelling in the listening script, captions and film metadata.
ENGLISH_READINGS = {
    '2020': 'twenty twenty', 'GPT-3': 'G P T three', '2024': 'twenty twenty-four',
    '2016': 'twenty sixteen', 'Erdős': 'Erdish', 'Hong Wang': 'Hong Wong',
    'Alpöge': 'Alpuhgeh', 'Navier–Stokes': 'Nav-ee-ay Stokes',
}

# These two pickups have distinct filenames so an earlier take can be retained.
PICKUPS = {
    'honors': ('Tsimerman', "T'simmerman"),
    'riemann': ('Alpöge', 'Alp-uh-gay'),
}


def work(lang):
    return ROOT / f'.cache/moss-full-{lang}'


def reading(lang, words):
    changes = ENGLISH_READINGS if lang == 'en' else {'什图卡': '石图卡'}
    for text, pronunciation in changes.items():
        words = words.replace(text, pronunciation)
    return words


def prepare(lang='zh'):
    takes, at, duration = plan('full', lang)
    folder = work(lang)
    folder.mkdir(parents=True, exist_ok=True)
    for take in takes:
        words = take['text']
        spoken = reading(lang, words)
        pickup = PICKUPS.get(take['scene']) if lang == 'en' else None
        if pickup and pickup[0] in words:
            spoken = words.replace(*pickup)
        take['file'] = recording(folder, Path(take['file']).stem, spoken)
    return takes, at, duration


if __name__ == '__main__':
    from narrated_film import main
    main('full')
