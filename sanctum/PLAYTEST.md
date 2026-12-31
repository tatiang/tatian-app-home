# Sanctum v3.2–3.3 — verification and balance audit

Date: 2026-12-29. Use `node tests/sanctum-smoke.test.cjs` for regression checks. Set `SANCTUM_AUDIT=1` to emit the seeded formation audit below. The deterministic sample uses 32 draws per floor/difficulty, after the first victory and at a representative character level. Enemy HP and gold are gross pre-combat values without elite bonuses, no rare formation roll, surrender, consumables, or actual victory/defeat. XP is computed using actual combat XP formulas for the fighter. No full combat outcome is implied.

| Difficulty | Dungeon level | Character level | Mean foes | Total enemy HP | Gross gold | Fighter XP | Guardian HP | Encounter step window | Inn cost |
|---|---:|---:|---:|---:|---:|---:|---:|---|---:|
| Story | 1 | 1 | 1.47 | 54 | 37 | 43 | 234 | 19–33 | 28 |
| Story | 2 | 4 | 1.50 | 113 | 81 | 85 | 395 | 17–31 | 28 |
| Story | 3 | 6 | 1.78 | 206 | 117 | 99 | 660 | 16–30 | 34 |
| Story | 4 | 9 | 1.75 | 289 | 169 | 153 | 806 | 14–28 | 39 |
| Story | 5 | 11 | 1.78 | 364 | 196 | 186 | 1018 | 13–27 | 45 |
| Story | 6 | 13 | 1.69 | 379 | 201 | 187 | 1573 | 13–27 | 50 |
| Story | 7 | 15 | 1.69 | 493 | 245 | 256 | 1843 | 13–27 | 56 |
| Story | 8 | 17 | 1.69 | 554 | 280 | 310 | 2545 | 13–27 | 62 |
| Adventurer | 1 | 1 | 1.53 | 75 | 40 | 47 | 341 | 13–23 | 35 |
| Adventurer | 2 | 4 | 2.00 | 220 | 114 | 118 | 585 | 12–22 | 35 |
| Adventurer | 3 | 6 | 3.47 | 659 | 210 | 154 | 1036 | 11–21 | 42 |
| Adventurer | 4 | 9 | 3.28 | 913 | 319 | 229 | 1216 | 10–20 | 49 |
| Adventurer | 5 | 11 | 3.09 | 1022 | 323 | 259 | 1536 | 9–19 | 56 |
| Adventurer | 6 | 13 | 3.13 | 1193 | 360 | 277 | 2414 | 9–19 | 63 |
| Adventurer | 7 | 15 | 2.75 | 1383 | 409 | 372 | 2805 | 9–19 | 70 |
| Adventurer | 8 | 17 | 3.19 | 1781 | 513 | 460 | 3938 | 9–19 | 77 |
| Veteran | 1 | 1 | 1.34 | 81 | 42 | 50 | 419 | 11–19 | 40 |
| Veteran | 2 | 4 | 2.06 | 261 | 133 | 136 | 720 | 10–18 | 40 |
| Veteran | 3 | 6 | 3.25 | 771 | 247 | 180 | 1274 | 9–17 | 48 |
| Veteran | 4 | 9 | 3.06 | 1038 | 362 | 262 | 1496 | 8–16 | 56 |
| Veteran | 5 | 11 | 3.09 | 1273 | 395 | 315 | 1889 | 8–16 | 64 |
| Veteran | 6 | 13 | 3.06 | 1394 | 411 | 323 | 2969 | 8–16 | 72 |
| Veteran | 7 | 15 | 3.03 | 1880 | 548 | 478 | 3450 | 8–16 | 81 |
| Veteran | 8 | 17 | 2.91 | 1986 | 568 | 529 | 4843 | 8–16 | 89 |

## Findings and decisions

- Story has materially lighter foes and longer breathing room. Veteran guardians have approximately 23% more HP than Adventurer and shorter step windows.
- Adventurer sees a marked formation pressure jump from Level 2 to Level 3 (mean total HP 220 → 659), consistent with intentionally tougher mixed formations. Inspect this breakpoint during complete playthroughs.
- Gross gold rises faster than inn prices at deeper levels; this is not proof of runaway economy because damage, mana usage, gear, costly supplies and time to reach gates are excluded. Track net gold/MP during full expeditions before making more global balance changes.
- No universal difficulty or XP changes were made merely because the static formula audit revealed these trends. The archive starter party and Veteran campaign require separate testing. Existing combat simulation remains available through `node tests/sanctum-balance-sim.cjs --all` (isolated fights) and `--all --expedition` (four-fight series).

## Manual playtest checklist

Use an isolated browser profile or localhost and export a save before trying a migration. Do not test using a player's only copy of progress.

- Title: choose campaign/difficulty, Quick Start and Create Party; check unlocks and checkpoint behavior. Complete a fresh standard party and a nonstandard party.
- Keyboard, mouse and touch: turn all four directions; verify compass and map agree; advance, strafe, doors, item targets 1–4, Escape, and mobile button layout. Save then restore at a door, town, combat victory and later campaign. Test previous-autosave recovery using an intentionally damaged primary in an isolated profile.
- Level 1: visit all six named regions, observe wall art, doors, opened chests, both new authored events, Ilyra aid/refusal, both cartographer quest outcomes, drain the sluice, collect key, defeat Warden.
- Combat: use single and group spells; inspect damage and heal effects; disable auto-fight for special encounters, enable for an ordinary fight; test missing art fallback. Test reduced motion, mute and ambience toggles.
- Full campaign: play eight levels on Story, Adventurer and Veteran with representative gear, standard and alternate compositions. Record XP at guardians, encounters per 100 steps, deaths, potions used, net gold, MP remaining, gear and spell unlocks. Confirm gate and Archive travel, quests and alternate campaigns. Compare median and worst-case attrition.
- Performance: Settings → Renderer diagnostics after 30 seconds of exploration. Target p95 ≤ 30 ms at Auto/Low and ≤ 15 ms at High; these are draw-time targets, not claims of measured FPS across devices. Test desktop Chrome/Safari, one recent iPhone, one tablet, and a lower-end device. Inspect responsive clipping at 390×844, 768×1024 and 1280×720.
- Actual checks: local desktop browser title, launch, compass East/South, Oakhaven and recovery list were inspected; 93 automated regression groups, including save corruption/recovery, authored outcomes and the 768 formation draws, pass. Full manual campaign completion, mobile testing, subjective sound checking and representative hardware profiling are outstanding.

## v3.4 validation
- 98 regression groups: creation, 24 promotions, finite XP growth, archive starts, graph requirements and portrait saves, marks/initiative/mana, combat input burst guard.
- Desktop local preview: all eight classes selectable; Ranger creation and graph node inspection verified. Full campaign playthrough, mobile sizing and relative class effectiveness are not yet established.

## v3.4.1 validation

Test class guidance and allocation, 100+ non-repeating generated names, weapon and enchanted-weapon scaling, real combat damage, merchant deltas and persisted creation modifiers. Full campaign balance for DEX builds and magical staff attacks remains a playtest priority. Older saves without creation modifiers keep original stats.

## v3.5.0 validation — tactical combat

108 regression groups pass, including pure live intentions, execution matching healer/protector plans, all ten guardians, phase seal overflow, charge interruption, elemental delays, tribute costs and reward exclusion, tactical gear traits and companion migration/retention.

Run `node tests/sanctum-balance-sim.cjs --compare` for the same six seeds in each of five isolated scenarios, with each party on Adventurer difficulty. Both parties use a tactical action heuristic in the test harness, including against bosses (not exposed as gameplay auto-fight). Each starts with selected level-appropriate gear and full resources.

| Encounter (party level) | Classic mean rounds | Expanded mean rounds | Classic mean HP/MP left | Expanded mean HP/MP left |
|---|---:|---:|---|---|
| Level 1 ordinary (1) | 1.2 | 1.2 | 99% / 91% | 99.2% / 97.5% |
| Level 1 guardian (3) | 3.7 | 3.7 | 88.7% / 77.3% | 93.8% / 63.7% |
| Level 3 ordinary (9) | 1.2 | 2.3 | 100% / 81% | 98.3% / 73% |
| Level 3 guardian (9) | 3.7 | 5.7 | 89.2% / 57% | 96.2% / 57% |
| Level 6 Malakor (14) | 5.0 | 7.8 | 97.2% / 43.3% | 96.3% / 48% |

Classic: Fighter, Rogue, Cleric, Mage; expanded: Warden, Duelist, Ranger, Shaman. All 60 fights won. The three-phase guardian changes lengthen encounters without changing the global XP curve or floor HP table. The classic group still clears ordinary Level 3 fights very quickly at level 9; isolated fights with full resources do not establish expedition attrition, balance across all 24 specializations or viable weaker builds. Test cumulative resource pressure, other difficulties, gear acquisition and manually controlled boss counterplay next. Companion quest branches and unique character backgrounds remain future work.

## v3.5.1 validation

111 regression groups pass. Added confirmation/cost, one-copy charm, upgrade and save round-trip, dimmed class spell catalogue and learned-only casting, and alternate trap detection tests. Charm prices and long-term economy are not yet calibrated by full campaign playtests.

## v3.6.0 validation — living stories

115 regression groups pass. Four new groups verify all 44 unique and reachable story locations and valid loot IDs; actual two-stage investigations, cancellation, ordinary-movement XP exclusion, once-only outcomes, conditional cooperative branches, faction costs, NPC reactions and independent saved branches; all eight companion arcs, conscious active-party restrictions and malformed/legacy migration; standalone Archive Levels 7–8. Existing 111 regression groups continue passing. Full human narrative playthrough, dialogue pacing and economy calibration remain pending. New testimonies reuse the existing dungeon pedestal artwork.

## v3.7.0 validation — exploration and economy

119 regression groups pass. Four added groups exercise all eight vaults, reachable distinct inscriptions and seals, wrong-order ward penalties, generic puzzle bypass rejection, optional cache guard battles, once-only rewards, original map invariants and isolated named-save openings; five workshop designs in one budget and an alternative branch crafting the sixth; exact gold and material spending, cancellations, protected salvage, limited merchant stock and depth expansion, paid research without fog reveal, batch alchemy and legacy migration. The automated harness tests actual game functions with mocked DOM/canvas; full human expedition pacing, balance, map visual quality and economics remain untested.

## v3.7.1 browser verification

In an isolated local browser game, paid inn research, workshop catalogue, recording an inscription, selecting a three-symbol sequence, opening the seal and recovering the cache were verified through the actual visible controls. This revealed and fixed the missing inscription recording control. All 119 regression groups still pass. Full campaign playthrough and economy calibration remain pending.

## v3.7.2 economy validation
120 regression groups pass. Tests cover actual roaming payouts, guardian and reinforcement rewards, sale and premium price validation, scaled Inn fees, shared scroll stock, and one-time permanent advanced training including saved-game restoration. Existing gold balances are not migrated or reduced. Full-campaign economy calibration remains pending.

## v3.8.0 audiovisual rollout
121 regression groups pass, including all eight regional fallback renderers, nine NPC mappings, audio scene policies and guardian introductions. Isolated browser Quick Start verified Level 1 rendering, town art and 35G starting Inn fee, Academy advanced-study section, and no captured console errors. Full eight-floor visual review, device performance and actual audio audition are still pending; do not treat this as a complete campaign playtest.

## v3.8.1 targeted bug fixes
123 regression groups pass, including invoking generated enemy-card click handler, compact indices after a kill, keyboard selection, cancellation, sole enemy/guardian automatic scroll casting, group-scroll confirmation, ally prompts, duplicate consumption prevention, hidden companion tabs and saved reserve access.

Browser check: the local test scenario rendered two selectable enemy cards; clicking Goblin Raider applied 57 fire damage and left Acid Slime unharmed. Both dedicated companion tabs were absent in the local browser.

## v3.9.0 — automated campaign and accessibility audit (Dec 30, 2026)

Reproduce with `node tests/sanctum-smoke.test.cjs`, `node tests/sanctum-campaign-sim.cjs story classic 391`, and `node tests/sanctum-campaign-sim.cjs adventurer expanded 392` from the repository root. The integration controller uses actual path movement, door interactions, real combat action resolution (including guardian phases), loot, XP, promotions, training, healing, purchased supplies, and named-save restore after each guardian. It knows the map and puzzle answer and explicitly initiates additional ordinary encounters when below its target level; this is **not** an unassisted human playtest or in-game boss auto-fight. No gold or XP is granted artificially.

| Scenario | Floors | Final character levels | Gold before calibration | Gold after calibration |
|---|---:|---|---:|---:|
| Story · Fighter/Rogue/Cleric/Mage · seed 391 | 8/8 | 15/15/14/14 | 13,855 | 9,632 |
| Adventurer · Warden/Duelist/Ranger/Shaman · seed 392 | 8/8 | 16/16/16/15 | 19,631 | 12,488 |

Both completed Malakor and the optional Archive finale and passed 8 named-save round trips each. Ordinary payout rates changed only on Levels 4–8 (60/58/60/57/57% → 50/47/46/44/44% of unscaled gold before formation modifiers); boss/quest payouts and saved gold unchanged. Further gold accumulation is possible, especially for players who deliberately grind. Do not use these two controller runs alone to calibrate player XP or global damage. Prior 288 seeded individual encounter trials and 144 four-fight attrition trials offered evidence of substantial build/difficulty variation, including poor Veteran late-floor survival using a weak legacy party; complete Veteran playthrough remains unverified.

126 smoke-test groups pass. Isolated desktop browser: quick start, settings dialog, larger type and higher contrast, remapped key and compass direction. 390×844 emulated browser: readable settings and save manager, keypad visible and party status. Physical mobile devices, assistive technology and full audio listening review still pending. No AAA-quality claim.

## v4.0.0
127 regression groups pass, including five guide chapters, noncombat guard, unchanged game snapshot, and startup control gating. Isolated browser verified title and in-game guide, desktop Quick Start, dynamically remapped key labels and mobile-width chapter tabs with extra-large text. Release checklist records remaining manual/device QA.

## v4.1.0
127 historical smoke groups and four new v4.1 regression groups pass. New regressions cover all 160 displayed nodes, progression and exclusive alternatives, actual evolved group spell execution and MP charge, free conversion, named save restoration, retraining, and malformed tree normalization. The field-guide regression now ignores the generated snapshot timestamp rather than comparing it across milliseconds. Desktop localhost verified the graphic tree, spend control, learned parent, locked Level 3 successor, actual portrait and detail panel; no browser errors observed.

| Seeded full campaign | Final character levels | Gold remaining | Outcome |
| --- | --- | ---: | --- |
| Story / Classic / 391 | 15 / 15 / 14 / 14 | 9,169 | All eight floors complete |
| Adventurer / Expanded / 392 | 16 / 16 / 16 / 15 | 10,309 | All eight floors complete |

The automated controller spends naturally earned points through production rules and uses test-only map knowledge. These runs establish reachability, not fine-grained encounter or talent balance. Human play, Veteran, Iron Oath, mobile-specific tree QA and assistive technology remain pending.

## v4.1.1
128 historical regression groups and four v4.1 groups pass. New regression exercises the Level 1 chest at (2,18), inscription interaction, stale focus, deliberate Tab activation, resumed gameplay, input guard and save form. Isolated browser verified actual focus restoration to the save button with :focus-visible after Escape, then Space opened Oakhaven rather than the saved-game dialog; no browser errors. Playwright browser test updated; local Playwright package unavailable.
