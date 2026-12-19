"""Dependency-free checks for portfolio preservation and static delivery."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
import json
import re
from hashlib import sha256

ROOT = Path(__file__).resolve().parents[1]
class Page(HTMLParser):
    def __init__(self, text):
        super().__init__(convert_charrefs=True)
        self.ids=[]; self.links=[]; self.assets=[]; self.projects=[]; self.categories=[]
        self.feed(text)
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if 'id' in a: self.ids.append(a['id'])
        if tag=='a':
            self.links.append(a)
            if 'project-line' in a.get('class','').split(): self.projects.append(a)
        if 'data-category' in a: self.categories.append(a['data-category'])
        if tag in ('img','script') and a.get('src'): self.assets.append(a['src'])
        if tag=='link' and a.get('href'): self.assets.append(a['href'])

baseline = json.loads((ROOT/'tests/preservation-baseline.json').read_text())
source = (ROOT/'index.html').read_text()
story_cards = re.findall(r'<article class="project " data-category="Storytelling">.*?</article>\n', source)
assert len(story_cards) == 1
assert Page(story_cards[0]).projects[0]["href"] == "storytelling.html"
preserved_source = source.replace(story_cards[0], "")
meal_cards = re.findall(r'<article class="project is-private" data-category="Apps">(?:(?!</article>).)*project-title-20(?:(?!</article>).)*</article>\n', preserved_source)
assert len(meal_cards) == 1
meal = Page(meal_cards[0])
assert meal.projects[0]['href'] == 'https://hope-meal-planner.tgleaf.chatgpt.site'
assert meal.categories == ['Apps']
assert 'Private · Family only' in meal_cards[0]
assert 'recovery' not in meal_cards[0].lower()
preserved_source = preserved_source.replace(meal_cards[0], '')
game_cards = re.findall(r'<article class="project " data-category="Games">(?:(?!</article>).)*project-title-21(?:(?!</article>).)*</article>\n', preserved_source)
assert len(game_cards) == 1
game = Page(game_cards[0])
assert game.projects[0]['href'] == 'wyrdmoor/'
assert game.categories == ['Games']
assert 'target' not in game.projects[0]
preserved_source = preserved_source.replace(game_cards[0], '')
ember_cards = re.findall(r'<article class="project " data-category="Games">(?:(?!</article>).)*project-title-22(?:(?!</article>).)*</article>\n', preserved_source)
assert len(ember_cards) == 1
ember = Page(ember_cards[0])
assert ember.projects[0]['href'] == 'emberblade/'
assert ember.categories == ['Games']
assert 'target' not in ember.projects[0]
preserved_source = preserved_source.replace(ember_cards[0], '')
pickle_cards = re.findall(r'<article class="project " data-category="Games">(?:(?!</article>).)*project-title-23(?:(?!</article>).)*</article>\n', preserved_source)
assert len(pickle_cards) == 1
pickle = Page(pickle_cards[0])
assert pickle.projects[0]['href'] == 'pickle-king/'
assert pickle.categories == ['Games']
assert 'target' not in pickle.projects[0]
preserved_source = preserved_source.replace(pickle_cards[0], '')
whatchu_cards = re.findall(r'<article class="project " data-category="Apps">(?:(?!</article>).)*project-title-24(?:(?!</article>).)*</article>\n', preserved_source)
assert len(whatchu_cards) == 1
whatchu = Page(whatchu_cards[0])
assert whatchu.projects[0]['href'] == 'https://whatchumaking.tatian.app'
assert whatchu.categories == ['Apps']
preserved_source = preserved_source.replace(whatchu_cards[0], '')
drive_cards = re.findall(r'<article class="project " data-category="Games">(?:(?!</article>).)*project-title-25(?:(?!</article>).)*</article>\n', preserved_source)
assert len(drive_cards) == 1
drive = Page(drive_cards[0])
assert drive.projects[0]['href'] == 'pocket-drive/'
assert drive.categories == ['Games']
assert (ROOT/'pocket-drive/index.html').is_file()
preserved_source = preserved_source.replace(drive_cards[0], '')
oddities_cards = re.findall(r'<article class="project " data-category="Games">(?:(?!</article>).)*project-title-26(?:(?!</article>).)*</article>\n', preserved_source)
assert len(oddities_cards) == 1
oddities = Page(oddities_cards[0])
assert oddities.projects[0]['href'] == 'https://orbital-oddities.tatian.app/'
assert oddities.categories == ['Games']
preserved_source = preserved_source.replace(oddities_cards[0], '')
dashboard = re.findall(r'<article class="project is-private" data-category="Apps">(?:(?!</article>).)*project-title-27(?:(?!</article>).)*</article>\n', preserved_source)
assert len(dashboard) == 1
assert Page(dashboard[0]).projects[0]['href'] == 'https://project-picker.tgleaf.chatgpt.site'
assert 'Private · Sign-in required' in dashboard[0]
preserved_source = preserved_source.replace(dashboard[0], '')
twins = re.findall(r'<article class="project " data-category="Games">(?:(?!</article>).)*project-title-28(?:(?!</article>).)*</article>\n', preserved_source)
assert len(twins) == 1 and Page(twins[0]).projects[0]['href'] == 'animal-twins/'
assert (ROOT/'animal-twins/index.html').is_file()
preserved_source = preserved_source.replace(twins[0], '')
assert len(Page(source).projects) == 28
assert '>28 projects</span>' in source
new = Page(preserved_source)
assert len(new.projects) == baseline['project_count']
assert [link['href'] for link in new.projects] == baseline['project_links'], 'Project destinations changed'
assert new.categories == baseline['categories']
# Freeze descriptions and details as well as URLs, without requiring Git history.
for section in baseline['sections']:
    start, end = section['start'], section['end']
    content = preserved_source[preserved_source.index(start):preserved_source.index(end, preserved_source.index(start))]
    content = content.replace('    <p class="empty-state" hidden>No projects match. Try another search or category.</p>\n', '')
    assert sha256(content.encode()).hexdigest() == section['sha256'], 'Preserved project content changed'
for name in ['index.html','nature-reads.html','storytelling.html']:
    page=Page((ROOT/name).read_text())
    assert len(page.ids)==len(set(page.ids)), f'Duplicate IDs in {name}'
    for link in page.links:
        href=link.get('href','')
        if href.startswith('#'): assert href[1:] in page.ids, href
        if link.get('target')=='_blank': assert {'noopener','noreferrer'} <= set(link.get('rel','').split())
    for asset in page.assets:
        if not urlsplit(asset).scheme: assert (ROOT/asset).is_file(), asset
assert sha256((ROOT/'nature-reads.html').read_bytes()).hexdigest() == baseline['reading_sha256']
for asset in ['curiosity-cabinet.webp','curiosity-cabinet-small.webp','fern-study.webp']:
    assert (ROOT/'assets'/asset).stat().st_size < 300_000, asset
# Wyrdmoor is served from this site with nothing fetched from elsewhere.
game_dir = ROOT/'wyrdmoor'
game_text = (game_dir/'index.html').read_text()
game_page = Page(game_text)
assert len(game_page.ids) == len(set(game_page.ids)), 'Duplicate IDs in wyrdmoor/index.html'
assert game_page.assets, 'Wyrdmoor must reference its local engine and fonts'
for asset in game_page.assets:
    assert not urlsplit(asset).scheme and not asset.startswith('//'), asset
    assert (game_dir/asset).resolve().is_file(), asset
for remote in re.findall(r'''(?:src|href)=["'](https?:)?//''', game_text):
    raise AssertionError('Wyrdmoor must not load remote resources')
for font in re.findall(r"url\('([^')]+)'\)", (game_dir/'fonts.css').read_text()):
    assert (game_dir/font).is_file(), font
assert (game_dir/'index.html').stat().st_size < 400_000
assert (ROOT/'assets/project-wyrdmoor-v3.04.webp').stat().st_size < 120_000
# Emberblade is one self-contained page: script, styles and fonts are inline.
ember_dir = ROOT/'emberblade'
ember_text = (ember_dir/'index.html').read_text()
ember_page = Page(ember_text)
assert len(ember_page.ids) == len(set(ember_page.ids)), 'Duplicate IDs in emberblade/index.html'
for asset in ember_page.assets:
    assert not urlsplit(asset).scheme and not asset.startswith('//'), asset
    if not asset.startswith('data:'): assert (ember_dir/asset).resolve().is_file(), asset
for remote in re.findall(r'''(?:src|href)=["'](https?:)?//''', ember_text):
    raise AssertionError('Emberblade must not load remote resources')
for name in ['manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','licenses/three-MIT.txt','licenses/FONTS.txt']:
    assert (ember_dir/name).is_file(), name
assert (ember_dir/'index.html').stat().st_size < 1_200_000
assert (ROOT/'assets/project-emberblade-v3.05.webp').stat().st_size < 120_000
# The Pickle King's Revenge is served from this site: page, scripts, fonts and icons are local.
pk_dir = ROOT/'pickle-king'
pk_text = (pk_dir/'index.html').read_text()
pk_page = Page(pk_text)
assert len(pk_page.ids) == len(set(pk_page.ids)), 'Duplicate IDs in pickle-king/index.html'
assert pk_page.assets, 'The Pickle King page must reference its local scripts'
for asset in pk_page.assets:
    assert not urlsplit(asset).scheme and not asset.startswith('//'), asset
    assert (pk_dir/asset).resolve().is_file(), asset
for remote in re.findall(r'''(?:src|href)=["'](https?:)?//''', pk_text):
    raise AssertionError('The Pickle King page must not load remote resources')
for font in re.findall(r"url\('([^')]+)'\)", (pk_dir/'fonts.css').read_text()):
    assert (pk_dir/font).is_file(), font
for script in (pk_dir/'js').glob('*.js'):
    assert not re.search(r'''(?:fetch\(|XMLHttpRequest|https?://)''', script.read_text()), f'{script.name} must not make network requests'
for name in ['manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','licenses/Fredoka-OFL.txt']:
    assert (pk_dir/name).is_file(), name
assert sum(f.stat().st_size for f in pk_dir.rglob('*') if f.is_file()) < 900_000
assert (ROOT/'assets/project-pickle-king-v3.06.webp').stat().st_size < 120_000
story = (ROOT/'storytelling.html').read_text()
assert 'https://www.youtube-nocookie.com/embed/i_mtjWgvwnU' in story
assert 'https://youtu.be/i_mtjWgvwnU' in story
print('PASS: 28 projects; Orbital Oddities verified; Fourth & Ten card verified; WhatchuMaking card verified; Wyrdmoor, Emberblade and The Pickle King’s Revenge game pages self-hosted; private meal planner entry and Storytelling page verified; 18 project records/links/details preserved; reading archive unchanged; local assets, anchors, IDs, external-link safety and image budgets valid.')
