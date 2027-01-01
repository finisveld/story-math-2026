"""Check the illustrated examples and edit timings. This does not verify papers."""

from fractions import Fraction
from itertools import combinations
from math import isqrt
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[2]
FPS = 60


def check(value, expected, label):
    if value != expected:
        raise ValueError(f"{label}: {value!r}, expected {expected!r}")


def diagrams():
    for a, b, c, area in [(3, 4, 5, 6), (Fraction(3, 2), Fraction(20, 3), Fraction(41, 6), 5)]:
        check(a * a + b * b, c * c, f"right triangle {area}")
        check(a * b, 2 * area, "double area")
    square = [(0, 0), (1, 0), (1, 1), (0, 1)]
    # The second diagram uses coordinates (x/2, sqrt(3)*y/2).
    slanted = [(0, 0), (2, 0), (1, 1), (3, 1)]
    for points, weight, scale, count in [(square, 1, 1, 4), (slanted, 3, 4, 5)]:
        pairs = sum((a-c)**2 + weight * (b-d)**2 == scale
                    for (a, b), (c, d) in combinations(points, 2))
        check(pairs, count, "unit distances")
    print("Napkin areas 6 and 5. Buttons 4 and 5 unit distances.")

    def prime(n):
        return n > 1 and all(n % i for i in range(2, isqrt(n) + 1))

    for start, want in [(1, [2, 3, 5, 7]), (91, [97])]:
        check([n for n in range(start, start + 10) if prime(n)], want, "prime strip")
    for n, sides in [(5, [(1, 2)]), (7, []), (13, [(2, 3)])]:
        check(prime(n), True, "odd prime")
        choices = [(a, b) for b in range(1, isqrt(n) + 1)
                   for a in range(1, b + 1) if a*a + b*b == n]
        check(choices, sides, f"tile squares {n}")
        check(bool(choices), n % 4 == 1, "remainder")
    check(8 % 7, 1, "wraparound")
    for p in (7, 11):
        check(prime(p) and 64 * 5**6 % p != 0, True, "good prime")
        affine = sum((y*y - x**3 + 25*x) % p == 0 for x in range(p) for y in range(p))
        check(affine, p, f"affine solutions for p={p}")
        print(f"Clock {p} has {affine} affine solutions and {affine+1} projective points.")
    print("Prime strips 2,3,5,7 and 97. Tile counts 5 yes, 7 no, 13 yes.")


def party():
    def edge_masks(n):
        return {e: 1 << i for i, e in enumerate(combinations(range(n), 2))}

    def triangles(n, edges):
        return [sum(edges[e] for e in combinations(t, 2)) for t in combinations(range(n), 3)]

    def either(graph, triples):
        return any((graph & t) in (0, t) for t in triples)

    edges = edge_masks(5)
    cycle = sum(mask for (a, b), mask in edges.items() if b - a in (1, 4))
    check(either(cycle, triangles(5, edges)), False, "five-person cycle")
    edges = edge_masks(6)
    triples = triangles(6, edges)
    graphs = 1 << len(edges)
    check(sum(either(graph, triples) for graph in range(graphs)), graphs, "six-person party")
    print(f"Five-person exception confirmed. All {graphs} six-person graphs checked.")


def frame(stamp):
    minutes, seconds = stamp.split(":")
    t = Fraction(seconds)
    f = (int(minutes)*60 + t) * FPS
    if not (0 <= t < 60 and f.denominator == 1):
        raise ValueError(f"Invalid timecode at {FPS} fps: {stamp}")
    return int(f)


def edit():
    design = (ROOT / "DESIGN.md").read_text(encoding="utf-8")
    year = (ROOT / "research" / "YEAR.md").read_text(encoding="utf-8")
    stamp = r"(\d{2}:\d{2}(?:\.\d+)?)"
    rows = re.findall(r"^\| " + stamp + "–" + stamp + r" \| ([^|\n]+) \|", design, re.M)
    cuts = []
    for start, stop, scene in rows:
        if start == "00:00":
            cuts.append([])
        cuts[-1].append((frame(start), frame(stop), re.findall(r"`([a-z-]+)`", scene)))
    check(len(cuts), 3, "timelines")
    for cut, seconds in zip(cuts, [52, 720, 1560]):
        cursor = 0
        for start, stop, ids in cut:
            check(start, cursor, "continuity")
            if stop <= start or (seconds != 52 and not ids):
                raise ValueError(f"Invalid shot at frame {start}")
            cursor = stop
        check(cursor, FPS * seconds, "duration")
    opener, short, full = cuts
    check(opener[-1][:2], (3024, 3120), "96-frame title, exclusive end")
    for cut in [short, full]:
        check(cut[0], (0, 3120, ["sealed"]), "common opening")
    short_ids, full_ids = [[key for _, _, ids in cut for key in ids] for cut in (short, full)]
    check([key for key in full_ids if key in short_ids], short_ids, "shared shot order")
    check(set(full_ids) - {"credits"}, set(re.findall(r"`([a-z-]+)`", year)), "source index")
    print(f"Timings at {FPS} fps: opening 52 s including 96-frame title. Cuts 12 and 26 min.")
    print(f"Shared order verified for {len(short_ids)} of {len(full_ids)} shot IDs.")


if __name__ == "__main__":
    diagrams()
    party()
    edit()
