# December 31 sources and picture checks

The [repository merge](https://github.com/openai/math/pull/12) landed at 22:34:17 UTC. That is the date of this scene. The imprints on individual papers are earlier. These are claims in manuscripts. The edit checks scope and attribution, without independently verifying the proofs.

## What changed

The [December 27 list](https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/CONTENTS.md) contains 764 unique manuscript PDF paths in 382 groups. The [December 31 list](https://github.com/openai/math/blob/a2bbc6fd79ca59f967fa6599169d1e688ca75185/CONTENTS.md) contains all those paths and 57 more in 386 groups altogether. [The change log](https://github.com/openai/math/blob/a2bbc6fd79ca59f967fa6599169d1e688ca75185/history.md#december-31-2026) gives the four new groups. Two further papers appeared under an old number.

| Group | Added | Reading |
| --- | ---: | --- |
| [158](https://github.com/openai/math/blob/a2bbc6fd79ca59f967fa6599169d1e688ca75185/lean/docs/158.md) | 2 | In October the manuscript ruled out five colours. The December 9 papers claim that any six-colouring forces a monochromatic unit pair. The seven-colour upper bound predates the claim. |
| [388](https://github.com/openai/math/blob/a2bbc6fd79ca59f967fa6599169d1e688ca75185/lean/docs/388.md) | 5 | For any positive viscosity the unforced three-dimensional Navier–Stokes construction describes an open ball of divergence-free initial velocities in H³ on ℝ³ with finite-time blowup. The schematic permits different times and locations. |
| [390](https://github.com/openai/math/blob/a2bbc6fd79ca59f967fa6599169d1e688ca75185/lean/docs/390.md) | 6 | The authors report failure of weak and strong cosmic censorship on the same open set of smooth, asymptotically flat four-dimensional vacuum initial data. The ray poses the question. Their conditions involve finite Bondi time and inequivalent extensions. |
| [391](https://github.com/openai/math/blob/a2bbc6fd79ca59f967fa6599169d1e688ca75185/lean/docs/391.md) | 5 | For positive Newtonian masses in two or three dimensions and at least six bodies, the authors claim positive phase volume for initial states leading to finite-time escape. The diagram counts bodies and indicates distance. It gives no probability or simulated trajectory. |
| [389](https://github.com/openai/math/blob/a2bbc6fd79ca59f967fa6599169d1e688ca75185/lean/docs/389.md) | 39 | The [guide](https://github.com/openai/math/blob/a2bbc6fd79ca59f967fa6599169d1e688ca75185/preprints/The-arithmetic-tensor-curve-December-30-2026/guide/README.md) lists 29 numbered and ten lettered papers. VII treats the critical line for completed standard L-functions of unitary cuspidal representations of GLₙ over number fields. VIII treats Langlands reciprocity. The plotted ordinates are schematic. |

[Paper I in the guide](https://github.com/openai/math/blob/a2bbc6fd79ca59f967fa6599169d1e688ca75185/preprints/The-arithmetic-tensor-curve-December-30-2026/guide/guide.tex#L464-L469) uses degree formulas from Synthetic Arithmetic Cohomology I, Theorem 27.1. The solid rule follows that citation. [A different paragraph](https://github.com/openai/math/blob/a2bbc6fd79ca59f967fa6599169d1e688ca75185/preprints/The-arithmetic-tensor-curve-December-30-2026/guide/guide.tex#L254-L260) leaves a local comparison with Scholze’s proposed analytic stack open. Keep the dotted rule separate from [Scholze’s response](https://mathoverflow.net/a/519575) about the anonymous library and his lectures.

The [BSD log](https://math.mit.edu/~drew/full-bsd/) covers eleven statements with eight checks apiece and patches to nine of the statements. The [anonymous project log](https://math.mit.edu/~drew/gln/) records six passes and two checks without verdicts at 23:42 UTC on December 31. Neither log supplies a count of verified claims in the last release.

## A worked comparison at 5

The two notebooks use a known example, independent of the anonymous submission. On [curve 32.a3](https://www.lmfdb.org/EllipticCurve/Q/32/a/3), reduce y² = x³ − x modulo 5. For x = 0, 1, 2, 3, 4 the numbers of solutions in y are 1, 1, 2, 2, 1. Include the point at infinity to get 8. The trace 5 + 1 − 8 = −2 matches the coefficient of q⁵ in [newform 32.2.a.a](https://www.lmfdb.org/ModularForm/GL2/Q/holomorphic/32/2/a/a/). This one prime illustrates what matching data means. It does not verify the definitions or proof in the separate GLₙ project.

## Reproduction

- Run `python -X utf8 research/tools/question_cut.py --fetch --check` for four SHA-256 checked catalogues. The compiler verifies the new paths, family delta, withdrawals and line anchors. Raw copies stay under ignored `research/archive/`.
- [Post-Cutoff at 13:08 UTC](https://github.com/icyklop/ai-math-catalogue/blob/589685e0232041a86eeb84c009888274ed3abc81/catalogue.csv) predates the final merge. Save that file to `research/archive/december31/catalogue.csv` and run `python -X utf8 research/tools/annual_titles.py`. It selects 574 distinct 2026 URLs through December 30. The 57 additions are absent from that count as a separate release. See [credits](../../NOTICE.md).
- Run `node --test tests/year-end.test.mjs` to check both edits and the return of the ruler. For hexagons of side 0.45, the diameter is 0.9. Centres of distinct cells of one colour are at least √21 sides apart, leaving more than a unit between them. Giving each boundary point to any one incident cell preserves both bounds. This checks the illustration of the known upper bound only.
