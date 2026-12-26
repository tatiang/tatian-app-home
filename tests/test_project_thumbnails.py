"""Verify the current set of project-specific thumbnail assets."""
from pathlib import Path
import re
root = Path(__file__).resolve().parents[1]
html = (root / "index.html").read_text()
css = (root / "style_v3.07.css").read_text()
assert 'href="style_v3.07.css"' in html
pairs = re.findall(r'project-title-(\d+)"\]::before\s*\{\s*background-image:url\("([^"]+)"\)', css)
assert {i for i, _ in pairs} == {'11','12','13','14','15','16','17','18','20','24','25','26','27','28','29','30'}
assert len({p for _, p in pairs}) == 16
for i, p in pairs:
    assert f'id="project-title-{i}"' in html
    assert f'project-title-{i}"]::before' not in html
    asset = root / p
    assert asset.is_file() and 0 < asset.stat().st_size < 120000
assert sum((root / p).stat().st_size for _, p in pairs) < 300000
print("PASS: 16 unique locally hosted thumbnail assets; all references and image budgets valid.")
