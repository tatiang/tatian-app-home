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

v1.9.0 (2026-12-26): living dungeon with six authored contacts, weighted dynamic encounters, roaming patrols, finite traveling-merchant stock, noncombat decisions, persistent reputation and journal clues. Existing v1.7 progression and v1.8 tactical combat remain compatible; older saves initialize the new living-dungeon state automatically.

Use SPACE or the contextual action to speak, trade or investigate a contact. Teal map dots mark contacts, amber dots merchants and rose dots threats. Patrols and dynamic discoveries may open an encounter automatically. Named saves preserve all expedition decisions and inventories.
