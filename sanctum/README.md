# Sanctum of the Mad Overlord

Original browser-based party dungeon RPG hosted at [tatian.app/sanctum/](https://tatian.app/sanctum/).

## Source of truth

This directory in the `tatiang/tatian-app-home` repository is the canonical game source. The root site also contains unrelated projects; modify only the files needed for Sanctum.

- `index.html` — complete game (HTML, CSS, JavaScript, game data, canvas dungeon renderer, combat, save manager). External resources: Tailwind CDN and Google Fonts.
- [ROADMAP.md](ROADMAP.md) — prioritized release plan and design goals.
- [CLAUDE.md](CLAUDE.md) — maintenance and handoff guidance.
- `../tests/sanctum-smoke.test.cjs` — dependency-free Node regression test.
- `../CHANGELOG.md` — site-wide release notes.

## Local development

From the repository root:

```sh
python3 -m http.server 8080
```

Open `http://localhost:8080/sanctum/` in Chrome. Local browser saves are separate from the published domain's localStorage. Use the game's save-code export/import to move a snapshot intentionally.

Run the complete Sanctum regression suite:

```sh
node tests/sanctum-smoke.test.cjs
```

This tests logic via a mocked DOM/canvas, not browser rendering or full campaign balance; also perform actual browser playtesting.

## Current version

v1.8.0 (2026-12-26): tactical combat with weapon and elemental damage affinities, enemy roles and morale, status effects, tactical protection/counterattacks, contextual initiative, and unique guardian phases. The class progression and spellbook from v1.7 remain compatible. See roadmap for future work.
