"""Place the short-film narration on the 48-second opening and reader body clocks."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
INTRO = 48000
OPEN_END = (7400, 11500, 14600, 19600, 25500, 34000, 38000, 42000, 45500)

# The film opens with the reader's 2020–2025 shots recut in short-opening.cjs.
# The first nine takes use absolute milliseconds. From January on, each mark
# is local to the reader shot. Each language has its own marks.
OPEN = [('arithmetic', 3180), ('words', 7860), ('steps', 11950), ('steps', 14640),
        ('silver', 21980), ('gold', 29330), ('library', 34300), ('library', 38300),
        ('beyond', 42100)]
# Local milliseconds and recording stems. Paragraph numbers can change
# without invalidating the existing readings of names or the shared pickups.
CENSORSHIP = [
    (200, 'censorship-1'),
    (7300, 'censorship-2'),
    (15000, 'censorship-3'),
    (24800, 'censorship-4'),
    (33400, 'censorship-5'),
]
MANDARIN = {
    'first-pages': [(100, 'cut-first-pages')],
    'footnote': [(420, '11-footnote')],
    'exam': [(470, '12-exam'), (7150, '13-exam')],
    'curve': [(210, 'cut-curve-short')],
    'unit-distance': [(520, '15-unit-distance'), (12500, '16-unit-distance'), (19500, '17-unit-distance')],
    'unit-reveal': [(410, '18-unit-reveal')],
    'product': [(200, 'cut-product-short')],
    'philadelphia': [(510, '20-philadelphia'), (7500, '21-philadelphia')],
    'kinetic': [(440, '22-kinetic')],
    'critical': [(330, '23-critical'), (7030, '24-critical')],
    'current': [(510, '25-current')],
    'papers': [(430, '26-papers'), (14220, '27-papers')],
    'unit-again': [(730, 'cut-unit-again-short')],
    'names': [(520, '29-names')],
    'withdrawn': [(750, '30-withdrawn'), (6400, '31-withdrawn')],
    'kakeya': [(340, 'cut-kakeya')],
    'unforced': [(210, 'cut-unforced')],
    'riemann': [(120, '36-riemann'), (6830, '37-riemann'), (10900, '38-riemann')],
    'why': [(250, 'cut-why')],
    'december': [(640, '40-december')],
    'sphere-four': [(340, '41-sphere-four')],
    'abc': [(620, '42-abc')],
    'beal': [(530, '43-beal')],
    'rank': [(240, '44-rank'), (7670, '45-rank')],
    'avalanche': [(1640, '46-avalanche')],
    'cohomology': [(6020, 'curve-remainders'), (12470, 'curve-compare')],
    'coefficient': [(120, 'cut-coefficient')],
    'seven': [(160, 'dec31-seven-1')],
    'stability': [(240, 'dec31-stability-1')],
    'censorship': CENSORSHIP,
    'tensor-curve': [(300, 'dec31-tensor-curve-1'), (7540, 'dec31-tensor-curve-2-volume')],
    'reciprocity': [(200, 'cut-reciprocity-short')],
    'shtuka': [(550, '50-shtuka'), (7950, '51-shtuka')],
    'triple': [(2130, '52-triple'), (11690, '53-triple')],
    'unity': [(360, '54-unity-grader'), (6690, '55-unity-workbooks'), (11400, 'unity-problems')],
}

ENGLISH_CUES = {
    'first-pages': [(100, 'cut-first-pages')],
    'footnote': [(420, '11-footnote')],
    'exam': [(260, 'cut-exam')],
    'curve': [(210, 'cut-curve-short')],
    'unit-distance': [(520, '14-unit-distance'), (11700, '15-unit-distance-reading'), (19200, '16-unit-distance-reading')],
    'unit-reveal': [(410, '17-unit-reveal')],
    'product': [(200, 'cut-product-short')],
    'philadelphia': [(510, '19-philadelphia'), (7500, '20-philadelphia')],
    'kinetic': [(440, '21-kinetic-reading')],
    'critical': [(360, '22-critical')],
    'current': [(320, 'cut-current-short')],
    'papers': [(430, '24-papers'), (14220, '25-papers')],
    'unit-again': [(730, 'cut-unit-again-short')],
    'names': [(520, '27-names')],
    'withdrawn': [(510, '28-withdrawn')],
    'kakeya': [(340, 'cut-kakeya')],
    'unforced': [(210, 'cut-unforced')],
    'riemann': [(120, '32-riemann-reading-name'), (6530, '33-riemann'), (11600, '34-riemann')],
    'why': [(250, 'cut-why')],
    'december': [(460, 'cut-december-short')],
    'sphere-four': [(340, '37-sphere-four')],
    'abc': [(620, '38-abc')],
    'beal': [(530, '39-beal')],
    'rank': [(770, 'cut-rank-short')],
    'avalanche': [(1640, '41-avalanche')],
    'cohomology': [(6020, 'curve-remainders'), (12470, 'curve-compare')],
    'coefficient': [(120, 'cut-coefficient')],
    'seven': [(160, 'dec31-seven-1')],
    'stability': [(240, 'dec31-stability-1')],
    # The English reflection runs 9.68 seconds. Let it enter on the night fade.
    'censorship': CENSORSHIP[:3] + [(24100, 'censorship-4'), (34200, 'censorship-5')],
    'tensor-curve': [(300, 'dec31-tensor-curve-1-line'), (6650, 'dec31-tensor-curve-2-volume')],
    'reciprocity': [(200, 'cut-reciprocity-short')],
    'shtuka': [(500, '45-shtuka')],
    'triple': [(2130, '46-triple'), (11690, '47-triple')],
    'unity': [(360, '48-unity-grader'), (6690, '49-unity-workbooks'), (11400, 'unity-problems')],
}


def clock():
    raw = json.loads((ROOT / '.checks/projection-short.json').read_bytes())
    start = {c['id']: c['ms'] for c in raw['cues']}
    trim = start['first-pages'] - INTRO
    at = {k: v - trim for k, v in start.items() if v >= start['first-pages']}
    return at, raw['duration'] - trim


def schedule(lang):
    at, duration = clock()
    cues = [(scene, ms, f'{n:02}-{scene}') for n, (scene, ms) in enumerate(OPEN, 1)]
    sheet = {'zh': MANDARIN, 'en': ENGLISH_CUES}[lang]
    cues.extend((scene, at[scene]+ms, stem) for scene, pairs in sheet.items() for ms, stem in pairs)
    return cues, at, duration
