"""Check the small examples in the Finisveld Story proposal. Python 3.10+, offline.

Run from the project root with: python research/tools/check_examples.py
The calculations below check scene data only. They do not check any research proof.
"""

from fractions import Fraction
from itertools import product
from math import comb, log


def check(actual, expected, label):
    if actual != expected:
        raise ValueError(f"{label}: got {actual!r}, expected {expected!r}")


def sections(d0, dinf):
    """Coordinates (b,a,c) of b/t + a + ct on P^1/F_3, for the small divisors here."""
    return {
        coeffs
        for coeffs in product(range(3), repeat=3)
        if all(v == 0 or -d0 <= exponent <= dinf for exponent, v in zip((-1, 0, 1), coeffs))
    }


def curve():
    # Polynomials on the affine line, before the two bundle modifications.
    # Evaluate on F_3 and read the first nonzero coefficient at each root.
    for coeffs, expected in [((0, 0, -1, 1), (2, 1)), ((0, 1, -2, 1), (1, 2))]:
        def order(t):
            for k in range(len(coeffs)):
                c = sum(comb(i, k) * a * t ** (i - k)
                        for i, a in enumerate(coeffs) if i >= k)
                if c % 3:
                    return k
            raise ValueError("zero polynomial")
        check(tuple(order(t) for t in range(3)), (*expected, 0), "affine zeros")
    print("prime-map    | multiplicities on the line: (2, 1), (1, 2)")

    rows = [(0, 0), (1, 0), (1, -1), (1, 1), (-1, 0), (-1, -1)]
    spaces = [sections(*r) for r in rows]
    counts = [len(s) for s in spaces]
    check(counts, [3, 9, 3, 27, 1, 1], "sections")
    check({v for v in spaces[1] if v[1] == 0}, spaces[2], "vanishing at infinity")
    check({(0, b, 0) for b, _, _ in spaces[2]}, spaces[0], "multiply by t")
    print("two-legs     | #sections:", counts)

    # Here the two coordinates are prescribed values, not coefficients.
    pairs = list(product(range(3), repeat=2))
    classes = [[(x, y) for x, y in pairs if (y - x) % 3 == d] for d in range(3)]
    check(classes[0], [(0, 0), (1, 1), (2, 2)], "image of evaluation")
    check([len(c) for c in classes], [3, 3, 3], "cosets")
    print("nine-pairs   | classes of y - x:", classes)

    # For f(t) = a + b*t, how many distinct evaluation pairs can be prescribed?
    for y, target in [(1, set(pairs)), (0, set(classes[0]))]:
        values = {(a, (a + b * y) % 3) for a, b in pairs}
        check(values, target, "independent evaluations")
    print("two-axes     | distinct pairs before and after collision: 9, 3")

    # Elements of F_9 are pairs a+b*u with u^2=-1 over F_3.
    def mul(v, w):
        a, b = v
        c, d = w
        return ((a*c - b*d) % 3, (a*d + b*c) % 3)

    def cube(v):
        return mul(mul(v, v), v)

    for v in pairs:
        check(cube(v), (v[0], -v[1] % 3), "Frobenius on coefficients")
        check(cube(cube(v)), v, "two turns")
    print("base-change  | u^3 = -u, u^9 = u")


def map_and_counts():
    # Each row fixes M, the chosen prime l, the full l-part d of M,
    # and the counts for the three drawn layers N=1,2,3.
    data = [
        (12, 3, 3, [9, 33, 129]),
        (18, 3, 9, [5, 9, 17]),
        (36, 3, 9, [9, 33, 129]),
        (9, 3, 9, [3, 3, 3]),
        (12, 2, 4, [7, 19, 55]),
        (18, 2, 2, [19, 163, 1459]),
        (36, 2, 4, [19, 163, 1459]),
    ]
    for m, a, b in [(12, 2, 1), (18, 1, 2), (36, 2, 2)]:
        check(m, 2**a * 3**b, "multiplicity")
        check([p for p in (2, 3, 5, 7, 11) if m % p == 0], [2, 3], "visible primes")
    observations = {}
    for m, prime, d, expected in data:
        check(d in (prime, prime**2) and m % d == 0 and (m//d) % prime != 0, True, "prime part")
        counts = []
        for n in (1, 2, 3):
            limit, step = m**n, d**n
            xs = [x for x in range(-limit, limit + 1) if x % step == 0]
            if n == 1:
                first = xs
            check(len(xs), 2 * (m//d)**n + 1, "one-axis count")
            counts.append(len(xs))
        check(counts, expected, "displayed layers")
        observations[m, prime] = counts[0]
        print(f"count-scale  | M={m:2} l={prime} first={first} counts={counts} limit=log({m//d})")
    results = [(observations[m, 3], observations[m, 2]) for m in (12, 18, 36)]
    check(results, [(9, 7), (5, 19), (9, 19)], "closing frame")
    print("third-card   | first counts at 3 and 2:", results)


def return_at_five():
    # In F_5 the cyclotomic polynomial Phi_3 has no roots. With a root w
    # adjoined, w^5 = w^2. At this level inverse Frobenius equals Frobenius.
    check([(x*x+x+1) % 5 for x in range(5)], [1, 3, 2, 3, 1], "Phi_3 mod 5")
    labels = [1]
    for _ in range(2):
        labels.append((labels[-1] * 5) % 3)
    check(labels, [1, 2, 1], "third-root labels after two turns")
    print(f"prime-return | log(5)={log(5):.6f}, powers of a third root: {labels}")


def five():
    # N_5 in Wiles counts affine solutions. The smooth projective curve adds one.
    rows = [[y for y in range(5) if (y*y - x**3 + x) % 5 == 0] for x in range(5)]
    check(rows, [[0], [0], [1, 4], [2, 3], [0]], "affine fibers")
    affine = sum(map(len, rows))
    check((affine, affine + 1, 5 - affine), (7, 8, -2), "a_5")
    # The reciprocal of the good Euler factor evaluated at s=1.
    factor = 1 - Fraction(5 - affine, 5) + Fraction(1, 5)
    check(factor, Fraction(affine + 1, 5), "change of leading coefficient")
    check(factor, Fraction(8, 5), "displayed multiplier")
    print(f"local-five   | y by x: {rows}, affine=7, projective=8, a_5=-2, c' / c={factor}")


if __name__ == "__main__":
    map_and_counts()
    curve()
    return_at_five()
    five()
