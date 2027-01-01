"""Compile the sourced question table and fixed public catalog metadata for both editions."""
import argparse
import hashlib
import html
import json
import re
import urllib.request
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
NOTES = ROOT / 'research/notes'
ARCHIVE = ROOT / 'research/archive'
SNAPS = [
    ('adc7f1241b42e322a6451854ab7e4b4c146bf78a', 'october/adc7f1241-CONTENTS.md',
     'c492802b53fb4c4161e45fc678bb67bd526add72ca2635493a367ff7fb860bf9', 372, 722),
    ('fd4aeeb2ee4fc729c18d98444fed42fd0529eeeb', 'october/fd4aeeb2e-CONTENTS.md',
     'cc7c0b8a1cdedd845a777e77cf682657308503daf8346c1349e06e9259d063c2', 372, 719),
    ('0364b3e06d1c3b91010358658966a9ae79491f15', 'synthetic/files/CONTENTS.md',
     '331a1f4e5a0c06d7cac2cc796b1f9ff95c9f1876ba3459ce0645b7eb99de4813', 382, 764),
    ('a2bbc6fd79ca59f967fa6599169d1e688ca75185', 'december31/CONTENTS.md',
     '900a968e8e09cd6bef71bdae44190feecf2ac8370d6d7e25c1267cc5d67527fe', 386, 821)
]


def read(path):
    return path.read_text(encoding='utf-8')


def table(doc, first):
    for line in doc.splitlines():
        if re.match(r'^\| (?:' + first + r') \|', line):
            yield [v.strip() for v in line.strip('|').split('|')]


def clean(title):
    # Keep inequalities literal. Do not interpret source markup in HTML.
    s = html.unescape(re.sub(r'</?i>', '', title).strip())
    for a, b in [('<sup>3</sup>', '³'), ('<sub>1</sub>', '₁'),
                 ('<sup>', '^('), ('</sup>', ')'), (r'\Re s\gt', 'Re s >'),
                 (r'\alpha', 'α'), ('^{', '^('), ('}', ')'), ('$', ''), (chr(96), '')]:
        s = s.replace(a, b)
    return s


def catalog(spec, fetch):
    sha, path, digest, groups, count = spec
    target = ARCHIVE / path
    if fetch and not target.exists():
        url = f'https://raw.githubusercontent.com/openai/math/{sha}/CONTENTS.md'
        with urllib.request.urlopen(url, timeout=45) as r:
            raw = r.read()
        if hashlib.sha256(raw).hexdigest() != digest:
            raise ValueError(f'Unexpected copy of {sha}')
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(raw)
    if hashlib.sha256(target.read_bytes().replace(b'\r\n', b'\n')).hexdigest() != digest:
        raise ValueError(f'Check local archive {path}')
    headings, papers, paths = {}, [], set()
    for line, s in enumerate(read(target).splitlines(), 1):
        family = re.search(r'\*\*(\d{3})\. ', s)
        if family:
            group = family[1]
            assert group not in headings
            headings[group] = line
        m = re.fullmatch(r'&emsp;\[(.*?)\]\((preprints/.*?\.pdf)\)(?: — secondary writeup)?\s*', s)
        if m:
            assert m[2] not in paths
            paths.add(m[2])
            papers.append([group, line, clean(m[1])])
    assert len(paths) == len(papers) == count and len(headings) == groups
    assert {p[0] for p in papers} == set(headings)
    return dict(url=f'https://github.com/openai/math/blob/{sha}/CONTENTS.md?plain=1#L',
                papers=papers, headings=headings, paths=paths)


def contents(fetch):
    day, revision, december, end = [catalog(s, fetch) for s in SNAPS]
    titles = lambda x: Counter((p[0], p[2]) for p in x['papers'])
    lost = titles(day) - titles(revision)
    assert sorted(lost.elements()) == sorted(('032', t) for t in [
        'Algebraicity of Weil classes on split abelian eightfolds',
        'Algebraicity of Kuga–Satake Correspondences for K3 Surfaces',
        'The rational Hodge conjecture for products of K3 surfaces'])
    assert not (titles(revision) - titles(day))
    assert len(set(t for _, _, t in day['papers'])) == 721
    for p in day['papers']:
        if (p[0], p[2]) in lost:
            p.append('10.07 撤回')
    sizes = lambda x: Counter(p[0] for p in x['papers'])
    assert december['paths'] < end['paths']
    assert sizes(end) - sizes(december) == {'158': 2, '388': 5, '389': 39, '390': 6, '391': 5}
    delta = sizes(december) - sizes(revision)
    assert sum(delta.values()) == 45 and {g:n for g,n in delta.items()
                                          if g in day['headings']} == {'079': 1}
    labels = {}
    for g, name, n, line in table(read(NOTES / '2026-openai-index.md'), r'\d{3}'):
        assert sizes(end)[g] == int(n) and end['headings'][g] == int(line)
        labels[g] = name
    assert set(labels) == set(end['headings'])
    longlist = read(NOTES / '2026-longlist.md')
    draft = read(NOTES / '2026-questions.md')
    sources = dict(re.findall(r'^\[([\w.-]+)\]: (https://\S+)', longlist+'\n'+draft, re.M))
    late = []
    for k, date, author, title, link in table(read(NOTES / '2026-last-week.md'), '[a-j]'):
        url = re.search(r'\((https://\S+)\)', link)[1]
        late.append([k, date, author, title, url])
    assert len({x[-1] for x in late}) == len(late) == 38
    cards, covered, pages = [], [], []
    for mode, sid, when, name, question, reply, refs, annual in table(draft, '共|长'):
        links = []
        for key in refs.split():
            if key.startswith('+'):
                pages.append(key[1:])
                links += [[x[2],x[-1]] for x in late if x[0] == key[1:]]
            elif key.isdecimal():
                links.append([key, day['url']+str(day['headings'][key])])
            else:
                url = sources[key]
                label = url.split('/')[2].removeprefix('www.')
                if key.startswith('lmfdb-'):
                    label = 'LMFDB · ' + key.removeprefix('lmfdb-')
                links.append([label, url])
        assert question and (links or sid in ['answer-line','last-line','year-2026','year-2027','everything'])
        nums = [int(v) for v in annual.split()]
        covered += nums
        cards.append(dict(shared=mode=='共', id=sid, when=when, name=name,
                          q=question, reply=reply.replace('<br>', '\n'), links=links, annual=nums))
    assert sorted(pages) == list('abcdefghij')
    assert len({x['id'] for x in cards}) == len(cards)
    year = [r[2] for r in table(longlist, '[^|]+') if r[1] in ('接力','掠过','回看')
            or r[1].startswith('**主场')]
    assert len(year) == 81 and sorted(covered) == list(range(1,82))
    print(f"{len(cards)} full / {sum(c['shared'] for c in cards)} short, 81 annual entries, "
          f"{len(late)} additions, {len(lost)} withdrawals, 722 / 719 / 764 / 821 titles")
    return dict(cards=cards, labels=labels, late=late, editions=[day,revision,december,end])



def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--fetch',action='store_true',help='Fetch missing pinned research copies')
    parser.add_argument('--check',action='store_true',help='Verify the committed metadata matches the evidence')
    args=parser.parse_args()
    data=contents(args.fetch)
    # Once a shot is timed, the reader owns the performed question, reply
    # and duration. The source table still owns order, editions and evidence.
    reader=ROOT/'src/lib/scenes.json'
    if reader.exists():
        timed={r['id']:r for r in json.loads(read(reader)) if 'hold' in r}
        for card in data['cards']:
            take=timed.get(card['id'])
            if take is None:
                continue
            assert take['q'] and isinstance(take['hold'],int) and take['hold']>0, card['id']
            card.update(q=take['q'],reply=take['reply'],hold=take['hold'])
            if 'shortHold' in take:
                assert card['shared'] and take['shortHold'] > 0, card['id']
                card['shortHold'] = take['shortHold']
    def save(name,value):
        path=ROOT/'src'/name
        text='[\n'+',\n'.join(json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in value)+'\n]\n'
        if args.check:
            assert read(path)==text, f'Recompile {path.name}'
        else:
            path.write_text(text,encoding='utf-8')
    save('lib/scenes.json',data['cards'])
    save('catalog/manuscripts.json',[dict(url=e['url'],papers=e['papers']) for e in data['editions']])

if __name__=='__main__':
    main()
