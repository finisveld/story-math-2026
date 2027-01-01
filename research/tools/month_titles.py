"""Build a bibliography of public December work titles, not a results count."""
import time, re, json, requests, argparse
from bs4 import BeautifulSoup
from pathlib import Path

root=Path(__file__).resolve().parents[2]
cache=root/'research/archive/hexagon-2612'
cache.mkdir(exist_ok=True)
parser=argparse.ArgumentParser()
parser.add_argument('--fetch',action='store_true')
args=parser.parse_args()
s=requests.Session()
rows={}
page=1
last=1
while page<=last:
    path=cache/f'{page:02d}.html'
    if not path.exists() and args.fetch:
        time.sleep(.75)
        url='https://hexagonmath.org/list/2612'+('' if page==1 else f'?page={page}')
        r=s.get(url,timeout=30)
        r.raise_for_status()
        if 'month-listing' not in r.text: raise ValueError(f'Index not available at {url}')
        path.write_bytes(r.content)
    d=BeautifulSoup(path.read_text(encoding='utf8'),'html.parser')
    if page==1:
        last=max([int(a['href'].split('=')[-1]) for a in d.select('a[href^="/list/2612?page="]')])
    entries=d.select('ol.month-listing li h2 a')
    assert entries
    for a in entries:
        key=a['href'].lstrip('/')
        assert re.fullmatch(r'2612\.\d{5}v\d+',key)
        for formula in a.select('.katex'):
            alt=formula.select_one('annotation')
            formula.replace_with(alt.get_text() if alt else formula.get_text())
        title=' '.join(a.get_text().split())
        if title: rows[key]=title
    print(page,len(rows),flush=True)
    page+=1
assert len({key.split('v')[0] for key in rows})==len(rows)
(root/'src/catalog/december.json').write_text(json.dumps(list(reversed(list(rows.items()))),ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf8')
