"""Encode the director frames and closing credits on the reader clock."""
import json
import os
from pathlib import Path
import subprocess
import time
from film_profile import FilmProfile, JPEG_TO_VIDEO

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


def wait_for(path):
    for _ in range(900):
        if path.exists():
            return
        time.sleep(1)
    raise TimeoutError(path)


def images():
    rev = PROFILE.revision(ROOT / f".renders/math-2026-{READER}.html", "film-frames.cjs")
    pos = 0
    for cue in TIMING["cues"]:
        folder = WORK / cue["id"]
        index = folder / "index.json"
        wait_for(index)
        data = PROFILE.check_index(folder, rev)
        if data["id"] != cue["id"] or data["a"] != pos or data["frames"][0] != pos:
            raise ValueError(f"Stale or discontinuous capture at {folder}")
        for a,b in zip(data["frames"], data["frames"][1:] + [data["b"]]):
            frame = PROFILE.frame(folder / f"{a}.jpg")
            for n in range(a,b):
                yield frame
        pos = data["b"]
        print(cue["id"], pos, flush=True)
    if pos != BODY:
        raise ValueError("Wrong body length")
    for card in range(1,4):
        source = WORK / f"credit-{card}.jpg"
        wait_for(source)
        frame = PROFILE.frame(source)
        for _ in range(180):
            yield frame


def main():
    os.chdir(ROOT)
    WORK.mkdir(exist_ok=True,parents=True)
    cmd = ["ffmpeg","-y","-hide_banner","-loglevel","error","-threads","6","-f","image2pipe",
           "-framerate",str(FPS),"-vcodec","mjpeg","-i","pipe:0","-an","-filter_threads","4",
           "-vf",f"{JPEG_TO_VIDEO},fade=t=out:s={TOTAL-30}:n=30",
           "-c:v","h264_nvenc","-preset","p5","-rc","vbr","-b:v","0","-cq","16","-maxrate","36M",
           "-bufsize","54M","-g","60","-bf","3","-profile:v","high","-colorspace","bt709",
           "-color_primaries","bt709","-color_trc","bt709","-video_track_timescale","30000",
           str(WORK/"picture-pending.mp4")]
    with subprocess.Popen(cmd,stdin=subprocess.PIPE) as encoder:
        count = 0
        for frame in images():
            encoder.stdin.write(frame)
            count += 1
        encoder.stdin.close()
        if encoder.wait() or count != TOTAL:
            raise RuntimeError(f"Encoded {count} of {TOTAL}")
    PROFILE.check_movie(WORK/"picture-pending.mp4", count, FPS)
    (WORK/"picture-pending.mp4").replace(WORK/"picture.mp4")
    print("Picture complete", count)


if __name__ == "__main__":
    main()
