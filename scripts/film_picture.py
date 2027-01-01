"""Render the archival Mandarin cut with the original three closing cards."""
import json
import os
from pathlib import Path
import subprocess
import tempfile
from film_profile import FilmProfile

ROOT = Path(__file__).resolve().parents[1]
EDITION = os.getenv("FILM_CUT", "full")
if EDITION not in {"full", "short"}:
    raise ValueError("FILM_CUT must be full or short")
READER = "short" if EDITION == "short" else "reader"
PROFILE = FilmProfile()
WORK = ROOT / ".cache" / PROFILE.cache(f"takes-{EDITION}")
CUT = ROOT / f".checks/projection-{EDITION}.json"
FPS = 30
CREDITS = 3 * 180
TIMING = json.loads(CUT.read_bytes())
BODY = (TIMING["duration"] * FPS + 999) // 1000
TOTAL = BODY + CREDITS


def main():
    WORK.mkdir(exist_ok=True, parents=True)
    with tempfile.TemporaryDirectory(dir=WORK, prefix='archive-') as temp:
        stage = Path(temp)
        subprocess.run(['node', 'scripts/reader-extras.mjs', 'archive', EDITION, stage], cwd=ROOT, check=True)
        PROFILE.check_movie(stage/'body.mp4', BODY, FPS)
        PROFILE.check_movie(stage/'credits.mp4', CREDITS, FPS)
        (stage/'picture.txt').write_text("file 'body.mp4'\nfile 'credits.mp4'\n", encoding='ascii')
        subprocess.run(['ffmpeg', '-v', 'error', '-xerror', '-f', 'concat', '-i', 'picture.txt',
                        '-map', '0:v', '-c:v', 'copy', 'picture.mp4'], cwd=stage, check=True)
        PROFILE.check_movie(stage/'picture.mp4', TOTAL, FPS)
        (stage/'picture.mp4').replace(WORK/'picture.mp4')
    print("Picture complete", TOTAL)


if __name__ == "__main__":
    main()
