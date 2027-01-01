"""Extract only dated questions and links from the credited CC BY 4.0 index."""
import csv, hashlib, json
from pathlib import Path

root=Path(__file__).resolve().parents[2]
source=root/'research/archive/december31/catalogue.csv'
assert hashlib.sha256(source.read_bytes()).hexdigest()=='af80552285e479880deaa1e1f144e463f0c7d7bc1579b06ed08d747ddbc5aef1'
with source.open(encoding='utf-8-sig',newline='') as f:
    rows=[[row['date'],row['problem'],row['postcutoff']] for row in csv.DictReader(f) if row['date'].startswith('2026-')]
assert len(set(r[2] for r in rows))==len(rows)==574
assert all(r[2].startswith('https://postcutoff.com/') for r in rows)
(root/'src/catalog/annual.json').write_text(json.dumps(rows, ensure_ascii=False, separators=(',',':'))+'\n',encoding='utf8')
