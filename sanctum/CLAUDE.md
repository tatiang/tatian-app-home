# Sanctum project instructions

Use this file when working on Sanctum of the Mad Overlord with Claude Code or another coding assistant.

- Canonical project: `tatiang/tatian-app-home`, `sanctum/index.html`. Work from the latest branch state; the repo also hosts unrelated projects.
- Read `ROADMAP.md` and `README.md` first. Keep changes within the requested scope. Do not recreate proprietary game assets, maps, characters, or music.
- Preserve the existing game flow and named-save system. Add backward-compatible state migration for new fields and map changes. Don't change or delete user saves.
- Data definitions and mechanics are grouped in the single HTML file. Prefer clear, reusable functions, consistent data schemas, and useful comments. Keep keyboard and mouse/touch actions equivalent.
- Run `node tests/sanctum-smoke.test.cjs` from the root; add regression tests for new mechanics, save migrations and progression. Mocked canvas/DOM checks are not a replacement for browser playtesting.
- Update the game version, root changelog and roadmap status on each release. Commit only intended files and retain unrelated site changes. Verify the published build when possible.
- Next planned release: v2.4, expedition depth and replayability. v2.1 exploration uses EXPLORATION_SITES, saved exploration.seen/done/shift/notes, and applyExplorationLayout to derive optional map changes. Never overwrite original map tiles or block required progression. Reuse stable quest/contact keys, keep quest outcomes immutable and derive effects on restore. Preserve finite merchant stock, shortcut ownership, quest spell gates and optional quest progression. Review the roadmap for scope; avoid implementing every future system at once.

- v2.1.2 balance: FLOOR_BALANCE, FLOOR_FORMATIONS and BOSS_BALANCE define authored floor difficulty. Do not globally scale monster stats to party level. Elite probability alone has bounded level-band adjustment. Re-run node tests/sanctum-balance-sim.cjs for seeded combat scenarios; these do not replace expedition playtesting. Existing saves retain levels, learned spells and item ownership.

- v2.2: stable item IDs (base or base__rune), immutable global catalog, state.town contracts/reserve/recruited/purchased, deterministic sealed identities from saved treasure seed, four active party members. Never regenerate already-identified gear or alter reserve equipment/HP/XP when swapping. All town mutations validate town context and exact costs; combat relic limits are battle-local.

- v2.3: bestiary sightings use a battle-local Set to count one per species per encounter; only actual non-summoned defeats qualify, including partial retreats. Known legacy guardian wins are marked without inventing counts. Presentation options use separate localStorage key, not saved expeditions. Art uses original inline vector geometry with unique gradient IDs. Ambient sound is non-musical procedural noise via Web Audio and master gain; preserve mute/volume. Run the extended balance grid with node tests/sanctum-balance-sim.cjs --all.

- v2.3.1: renderSavedPreview temporarily uses a cloned snapshot and restores live state, grid references, camera and z-buffer in finally; never autosave or update HUD while rendering previews. Auto-equip is a separate browser preference, default off; deferred state reference prevents cross-save leakage. Shared-stock optimizer must conserve every item, never touch reserves, never equip curses, never heal through gear changes, and preserve named restore gear. Tree branches and targeting badges are presentation only.

- v2.3.2: itemRarityHTML and itemLabelsHTML derive visible labels from ITEMS metadata, including static enchant variants. Preserve the authored rarity and existing gameplay; do not infer rarity from price or item name.
