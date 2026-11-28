# Tatian.app — Curiosity Cabinet v3.01

A static personal portfolio with a sculptural cobalt hero, ivory editorial typography, an asymmetric project gallery, and a searchable collection. No framework, package installation, build step, analytics, remote fonts, or new service dependencies.

## Run and verify

```sh
python3 -m http.server 8765 --bind 127.0.0.1
node --check app_v3.00.js
node --test tests/behavior.test.cjs
python3 tests/verify_site.py
python3 tests/test_portable_verification.py
git diff --check
```

Open http://127.0.0.1:8765. Inspect at 1440px, 768px, 390px and 320px. Click “Follow the curiosity” to reach selected work. In “The collection,” search `robot` to see mBot VR and Mission Control. Choose Reading with that query to see the empty state. Clear the query to see Saturday Nature Reads. Choose All to restore 18 projects. Open Nature Sounds TY and press Escape; focus returns to its link. Tab/Enter can operate all filters and links.

## Source

- `index.html`: homepage; all 18 original project records and destinations retained.
- `style_v3.01.css`: illustrated collection cards and integrated search/filter panel, extending the v3.00 homepage design.
- `style_v3.00.css`: responsive homepage design over the unchanged `style_v2.02.css` foundation.
- `app_v3.00.js`: category + text filtering, count, existing project dialogs, year and optional pointer motion.
- `nature-reads.html`, `reading_v2.00.css`: unchanged 10-entry reading archive and filters.
- `assets/`: self-hosted fonts, existing app/game assets and optimized generated editorial art. Prompts and provenance are in `assets/README.md`.
- `tests/verify_site.py`: compares project records and reading archive with the checked-in `tests/preservation-baseline.json`; validates anchors, IDs, assets, link safety and image budgets. Works in source archives and checkouts without remotes or Git history. Update the snapshot intentionally when project content changes.
- `tests/behavior.test.cjs`: dependency-free tests of the shipped search/filter and motion enhancement.

## Accessibility and performance

Content and links are usable before JavaScript runs. Search and filters are revealed only when ready. Project details fall back to native hash-linked notes. The hero entrance and pointer movement respect reduced-motion preferences; touch/coarse pointers receive no pointer animation. Dialog keyboard handling and focus return are preserved. Images declare dimensions; the hero uses a responsive 800px/1440px source, and secondary art is lazy loaded. The three new WebP files total approximately 310 KB; a phone normally requests the smaller hero instead of both hero variants.

## Preservation and privacy

The three existing private project links and their privacy/sign-in labels remain as they were in v2.02. No access settings, authentication, secrets, Firestore collections/fields, service workers, or hosting configuration changed. Project index descriptions and detail notes are preserved byte-for-byte. Public app/game destinations are unchanged. The reading archive's content and article links are unchanged.

The One Step phone is a labeled illustrative view of the existing “Put the grey jacket on the back seat” action, not an app screenshot. Existing game character artwork is reused. Generated hero and fern art are decorative and are not presented as Tatian's photography.

## Validation and release

Local checks passed: JavaScript syntax, three behavior tests, preservation/static checks, desktop/tablet/phone browser inspection, eight category filters, combined search/empty results, keyboard dialog behavior, no-JS fallback and clean browser console. Reduced-motion logic is covered by behavior tests and CSS source review; OS preference switching was not browser-emulated.

Changes are prepared on a feature branch for pull-request review. Production deployment is not implied by a successful local preview or push. No deployment workflow is added by this redesign.

The collection uses lightweight decorative category SVGs and existing project imagery. It displays three columns on desktop, two on tablets and one below 541px; filtering removes hidden cards from the grid. Every card remains one native link with its original accessible name and destination.

## Hope’s Meal Planner

The collection includes 20 projects. The new Apps entry links to the private Sites planner and displays only a neutral description. Its complete native anchor is clickable and uses the existing search and category filtering. Authentication, private meal data and shared storage live in the separate Sites project; this public repository contains none of those details.

## Wyrdmoor

The collection includes 21 projects. The Games entry opens `wyrdmoor/index.html`, a first-person 3D fantasy RPG served from this site. The page is a single unminified file with its styles and game code inline; it loads `wyrdmoor/three-0.147.0.min.js` and the fonts in `wyrdmoor/fonts/` and nothing from other origins. Licenses for three.js (MIT), Alegreya Sans and Grenze Gotisch (OFL) are in `wyrdmoor/licenses/`. `style_v3.04.css` gives the card its in-game capture. Saves are kept in the visitor’s `localStorage`; the game has no accounts, analytics or network calls. `tests/verify_site.py` checks that the game page references only local files that exist.

The game's source lives in the private repository [tatiang/wyrdmoor](https://github.com/tatiang/wyrdmoor). To update the page here, run `python3 tools/build-site.py <path to this repo>/wyrdmoor` from that repository; it rewrites only `wyrdmoor/index.html`.

## Emberblade

The collection includes 22 projects. The Games entry opens `emberblade/index.html`, a 2.5D sword-and-magic platformer designed for iPhone in landscape. It is one built file with its styles, game code, three.js (MIT) and the Cinzel and Nunito typefaces (OFL) inline, plus a web manifest and icons so it can be added to the Home Screen. It makes no network requests; saves are kept in the visitor's `localStorage`. Licenses are in `emberblade/licenses/`. `style_v3.05.css` gives the card its in-game capture. `tests/verify_site.py` checks that the page references nothing remote.

The game's source lives in the private repository [tatiang/swordfight](https://github.com/tatiang/swordfight). To update the page here, run `npm run build` there and copy `dist/index.html`, `dist/manifest.webmanifest` and the icons into `emberblade/`.

## The Pickle King’s Revenge

The collection includes 23 projects. The Games entry opens `pickle-king/index.html`, a 2D temple platformer for iPhone in landscape (it also plays with a keyboard). The page loads its own scripts from `pickle-king/js/`, the Fredoka typeface (OFL) from `pickle-king/fonts/`, and a web manifest and icons so it can be added to the Home Screen. It makes no network requests. Saves are kept in the visitor’s `localStorage`. The font license is in `pickle-king/licenses/`. `style_v3.06.css` gives the card its in-game capture. `tests/verify_site.py` checks that the page and scripts reference nothing remote.

The game’s source lives in [tatiang/pickle-kings-revenge](https://github.com/tatiang/pickle-kings-revenge). To update the page here, run `python3 tools/build-site.py <path to this repo>/pickle-king` from that repository; it replaces only the `pickle-king/` folder.
