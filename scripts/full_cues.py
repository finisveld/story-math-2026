"""Language-specific narration marks on the full reader's projection clock."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

# Milliseconds from the start of each shot. Tuple order follows zh-full.txt.
# The two interactive detail holds run on their parent shot's clock.
MARKS = {
    # Leave the sum unanswered. The two pie problems share their question,
    # answer and reversal with the actions in src/lib/lesson.mjs.
    'arithmetic': (320, 7070), 'words': (180, 9190), 'steps': (720, 6070, 11400),
    'cap': (580, 11120), 'cap-limit': (560, 4100),
    'silver': (310, 8990), 'aime': (440, 10560), 'variants': (610,),
    'inbox': (940, 6610), 'spheres': (630, 10300),
    'gold': (340, 6360), 'gold-review': (550,), 'library': (110, 6120),
    'beyond': (1000, 7290),

    # Leave the trial silent. The fifth edge answers the question before
    # the voice turns to the 1946 bound.
    'first-pages': (540, 10770), 'footnote': (610, 8660),
    'shelves': (560,), 'coefficients': (600,), 'fel': (820, 7840),
    'decline': (590,), 'exam': (360, 6340, 13240), 'runners': (510,),
    'curve': (720, 10170), 'party': (570, 11140),
    'unit-distance': (520, 16800, 23880), 'unit-reveal': (960,),
    'other-desk': (690,), 'product': (800, 10090), 'test-two': (620,),
    'jacobian': (530,), 'perfect': (700, 6440),

    # Follow the magazine to the hall, with a pause for the four names.
    'philadelphia': (390, 7200), 'honors': (4220, 10300),
    'more-awards': (1020,), 'kinetic': (750, 7100),
    'volume': (600,), 'volume-two': (690, 8410), 'volume-three': (560,),
    'critical': (440, 11430), 'lattice': (660,), 'pressure': (560, 7020),
    'current': (210, 8990, 13420), 'century': (630,), 'routes': (650,),

    # The number of papers lands after the pullback. Keep the title roll
    # and the return of the February headline free of commentary.
    'papers': (430, 14220), 'unit-again': (340, 9380),
    'names': (4230, 9910), 'numbers': (420,), 'needle-again': (640,),
    'dots': (710,), 'board': (420,), 'gas': (430, 5920), 'half-plane': (6190,),
    'withdrawn': (330, 8810), 'closed': (510, 6220), 'penalty': (520, 6550),
    'collatz': (520,), 'kakeya': (730, 7980), 'october': (680,),
    'shorter': (490,), 'denominator': (590, 5900), 'unforced': (510, 6550),
    # Start on the incoming declaration so that 167 lands on the wave.
    'riemann': (-1340, 7020, 13600), 'why': (860, 6570, 14120),
    'small-rh': (540,), 'tensor': (6340,), 'polytope': (610,), 'fourth': (580,),

    # The three worked steps on the abc manuscript change at 5, 8 and 11 s.
    'december': (640, 7370), 'sphere-four': (520,), 'resolution': (740,),
    'abc': (4780, 14330), 'adams': (710,), 'powers': (1080,),
    'periods': (730,), 'beal': (750, 7460), 'powers-two': (570,),
    'rank': (400, 7870, 15670), 'tate': (740,), 'avalanche': (2230,),
    'last-a': (470,), 'last-b': (570,), 'last-c': (510,),

    # Wait for the three titles to settle. Compare the last two plots only
    # after p = 7 is visible. Hold the five inserts after the checks in silence.
    'cohomology': (8480, 18000, 22380), 'coefficient': (540,),
    'bsd-check': (400,),
    'seven': (180, 5420), 'stability': (830,), 'censorship': (480,), 'escape': (270,),
    'tensor-curve': (380, 6900, 14500, 20050),
    'reciprocity': (530, 5260, 12580), 'check-gln': (650,), 'shtuka': (330, 7150), 'last-j': (1330,),
    'triple': (1140, 7150, 11690), 'unity': (360, 6690),
}


# English uses longer paragraphs. Keep separate marks for the reveal of
# 722, the 167-year wait, the field counts and both sides of Nelson's desk.
ENGLISH = {
    'arithmetic': (320,), 'words': (190,), 'steps': (370, 6900, 12680), 'cap': (480,),
    'cap-limit': (580, 4240), 'silver': (310,), 'aime': (440,), 'variants': (590,),
    'inbox': (530, 9100), 'spheres': (630,), 'gold': (460,), 'gold-review': (550,),
    'library': (180,), 'beyond': (720, 7280),

    'first-pages': (510,), 'footnote': (610,), 'shelves': (540,), 'coefficients': (570,),
    'fel': (640, 10080), 'decline': (560,), 'exam': (360, 9890), 'runners': (510,),
    'curve': (630, 11240), 'party': (570, 10680), 'unit-distance': (520, 16700, 24200),
    'unit-reveal': (960,), 'other-desk': (690,), 'product': (520,), 'test-two': (690,),
    'jacobian': (530,), 'perfect': (580,),

    'philadelphia': (430, 13500), 'honors': (4210,), 'more-awards': (1020,),
    'kinetic': (690,), 'volume': (600,), 'volume-two': (690,), 'volume-three': (560,),
    'critical': (410,), 'lattice': (660,), 'pressure': (610,), 'current': (180, 15220),
    'century': (630,), 'routes': (650,),

    'papers': (430, 14220), 'unit-again': (440,), 'names': (2480,), 'numbers': (520,),
    'needle-again': (660,), 'dots': (710,), 'board': (640,), 'gas': (460,),
    'half-plane': (4530,), 'withdrawn': (340,), 'closed': (520,), 'penalty': (520,),
    'collatz': (560,), 'kakeya': (670,), 'october': (680,), 'shorter': (590,),
    'denominator': (640,), 'unforced': (460,),

    'riemann': (-1910, 7570, 13600), 'why': (460,), 'small-rh': (560,), 'tensor': (5640,),
    'polytope': (610,), 'fourth': (590,),

    'december': (510,), 'sphere-four': (620,), 'resolution': (770,), 'abc': (4420, 15030),
    'adams': (710,), 'powers': (1020,), 'periods': (720,), 'beal': (470,),
    'powers-two': (550,), 'rank': (420, 10590), 'tate': (700,), 'avalanche': (1740,),
    'last-a': (470,), 'last-b': (570,), 'last-c': (510,),

    'cohomology': (8340, 17820, 22920), 'coefficient': (530,), 'bsd-check': (540,),
    'seven': (180, 5420), 'stability': (830,), 'censorship': (480,), 'escape': (270,),
    'tensor-curve': (380, 7580, 14120, 19940),
    'reciprocity': (380, 13200), 'check-gln': (650,), 'shtuka': (340, 10820),
    'last-j': (1130,), 'triple': (490, 7430, 11690), 'unity': (360, 6690),
}


def schedule(lang='zh'):
    projection = json.loads((ROOT / '.checks/projection-full.json').read_bytes())
    at = {cue['id']: cue['ms'] for cue in projection['cues']}
    sheet = {'zh': MARKS, 'en': ENGLISH}[lang]
    cues = [(scene, at[scene] + mark) for scene, marks in sheet.items() for mark in marks]
    return cues, at, projection['duration']
