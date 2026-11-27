"""Write data/offline-files.json: every file the "Download offline version" button saves, with sizes.

Run after changing anything in data/ (python3 build/offline_list.py).
It includes the World English Bible (data/web-*.json), Matthew Henry (data/mhc-*.json), the classic commentaries
(data/cl-*.json) and the Enduring Word section index; the app's own files are added by the page itself.
"""
import json
from pathlib import Path
root = Path(__file__).resolve().parent.parent
files = sorted(p for pat in ('web-*.json', 'mhc-*.json', 'cl-*.json', 'ew-sections.json') for p in (root / 'data').glob(pat))
out = [[f'data/{p.name}', p.stat().st_size] for p in files]
(root / 'data' / 'offline-files.json').write_text(json.dumps(out, separators=(',', ':')))
print(len(out), 'files', round(sum(s for _, s in out) / 1e6, 1), 'MB')
