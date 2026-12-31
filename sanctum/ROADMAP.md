# Sanctum of the Fallen Crown — roadmap

Last updated: 2026-12-30 • Current release: v3.8.1

## Design direction

Build an original, replayable party-based dungeon RPG with the deliberate exploration and character development of classic dungeon crawlers. The world, characters, maps, encounters, writing, art, and audio must remain original. Prioritize interesting choices, exploration, and character growth over grinding. Keep existing saved games compatible and test changes before shipping.

## Release plan

| Release | Status | Scope |
| --- | --- | --- |
| 1.7 | Implemented (balance playtest pending) | Class-specific XP, slower advancement, spell tiers and spellbook, field spells, expanded level-gated skill trees, exploration XP |
| 1.8 | Implemented (balance playtest pending) | Tactical combat, distinct enemy behavior, elemental damage, status conditions, initiative, counterattacks, enemy morale, boss phases |
| 1.9 | Implemented (balance playtest pending) | Living dungeon, NPCs, traveling merchants, rival adventurers, ambushes, dynamic events and discoveries |
| 2.0 | Implemented (balance playtest pending) | Story and quests, branching decisions, NPC reputation and lasting consequences |
| 2.0.1 | Implemented | Seeded bonus chest loot, shop equipment comparisons and responsive character creation/readability |
| 2.0.2 | Implemented | Pinned inventory, progression and journal context; preserve pack scroll position |
| 2.0.3 | Implemented | Item category labels in inventory, merchant stock, selling and comparisons |
| 2.1 | Implemented (balance playtest pending) | Distinct floor mechanics, secrets, clues, traps, puzzles, shortcuts, map annotations |
| 2.1.1 | Implemented | Consecutive living-enemy combat targeting; document Level 3 balance feedback |
| 2.1.2 | Implemented (expedition playtest pending) | Fixed floor bands, mixed formations, elites, stronger guardians, XP/loot/spell/equipment rebalance |
| 2.2 | Implemented (expedition playtest pending) | Rare gear, identification, enchantments, curses, sets, companions, contracts and expanded Oakhaven services |
| 2.3 | Implemented (full expedition playtest pending) | Original creature artwork, spell effects, ambient sound, bestiary, presentation accessibility and expanded difficulty testing |
| 2.3.1 | Implemented | Named save suggestions and scene/map previews, optional party gear optimization, skill tree path guide, targeting icons |
| 2.3.2 | Implemented | Explicit item rarity labels throughout gear, shop, loot and item interfaces |
| 2.4 | Implemented (campaign playtest pending) | Expedition pacing, varied encounters, resource decisions and challenge calibration |
| 2.5 | Implemented | Distinct character builds, deeper spell progression, legendary gear and crafting |
| 2.6 | Implemented (campaign playtest pending) | Two optional 20×20 dungeon floors, new factions, NPC quests and guardians |
| 2.7 | Implemented (campaign playtest pending) | Post-victory expeditions, New Game+, challenges, statistics and replayability |
| 2.7.1 | Implemented | Full overkill numbers, door intersection correction, minimap halo and combat prompt suppression |
| 2.7.2 | Implemented | Detailed door art, Academy explanations and descriptions, companion roster, relic reveal and Epic/Legendary flair, reusable town gates |
| 2.7.3 | Implemented | Explicit consumable targeting, save list opening at top, stable battle camera, 3D stairs, masonry and flagstones, wall occlusion |
| 2.7.4 | Implemented | Cyan party halo, taller dungeon ceiling, unified Party & Gear navigation, pinned character stats and explicit upgrade bonuses |
| 2.8 | Implemented (visual campaign playtest pending) | Eight unique dungeon materials, architectural detail, grounded fixtures, original painted creature portraits and guardian appearances |
| 2.9 | Implemented (campaign playtest pending) | Cancellable basic/tactical auto-fight, turn-safe interruptions, current/last combat log, explored-only route guidance, per-floor waypoints and remote map notes (removed in 3.1) |
| 3.0 | Implemented (campaign playtest pending) | New title, consistent dungeon levels, four-chapter optional Fallen Crown storyline with two legendary outcomes |
| 3.1 | Implemented (campaign playtest pending) | Remove waypoints; casting and learning scrolls, Academy shop, exploration caches, teleport to upward stairs and Rogue recall |
| 3.1.1 | Implemented | Enemy spacing and keyboard item targets |
| 3.1.2 | Implemented | Compass rose and refined minimap party marker |
| 3.1.3 | Implemented (campaign playtest pending) | Manual special fights, greater mana potions, campaign bests, independent unlockable campaigns and archive town access |
| 3.2 | Implemented foundation (device and full-campaign audit pending) | Engineering foundation, save reliability, performance and playtest instrumentation |
| 3.3 | Implemented vertical slice (full playthrough pending) | One polished vertical slice: first-level spaces, lighting, animation and sound |
| 3.4 | Implemented (balance playtest pending) | Character progression: eight classes, 24 specializations, three-discipline visual trees, portraits, marks, ranged weapons, initiative and mana sharing; encounter keyboard guard |
| 3.4.1 | Implemented (balance playtest pending) | Build guidance, expanded non-repeating name pool, weapon-specific creation attribute scaling |
| 3.5 | Implemented (balance playtest pending) | Live enemy intentions, three-phase guardians, combinations, formations, parley, tactical gear and eight companion profiles |
| 3.5.1 | Implemented | Premium permanent forge charms, complete spell catalogue and trap guidance |
| 3.6 | Implemented (campaign playtest pending) | Reactive story, NPCs, faction consequences, companion quests |
| 3.7 | Implemented (campaign playtest pending) | Exploration depth, environmental storytelling, meaningful secrets and town services |
| 3.7.1 | Implemented | Record inscription button, making clue-dependent locks accessible through the normal UI |
| 3.7.2 | Implemented | Economy rebalance: ordinary coin rewards, resale, service prices and advanced study |
| 3.8 | Implemented (playtest pending) | Campaign-wide visual/audio rollout, original assets and content more varied by floor |
| 3.8.1 | Implemented | Fix offensive scroll targeting; retire dedicated companion tabs |
| 3.9 | Planned | Full-campaign balance, accessibility, UX, QA and performance optimization |
| 4.0 | Planned | Polished complete campaign release, contingent on quality gates |

## 1.7 — progression and spellcasting (implemented)

- Base XP to level 2: 140 Fighter, 126 Rogue, 161 Cleric, 182 Mage. Per-level base grows by 1.40; class weights are 100%, 90%, 115%, and 130%.
- Award one skill point per level and a separate spell choice to Cleric and Mage characters. Choices may be saved for later tiers.
- Spell tiers: Apprentice (1), Adept (3), Expert (5), Master (8), Grandmaster (11). Starter spellcasters know two spells; promotion spells remain distinct. Known legacy spells are never removed.
- Spellbook includes costs, targeting, descriptions, locked/known states, field casting, and level-up notifications. New spells include stun, ward, initiative delay, healing, resurrection, and Reveal Secrets.
- Progression gives XP for one-time exploration milestones, treasure and optional discoveries; weak enemies gradually yield reduced experience.
- Level-up adds resource capacity without fully restoring HP or MP or reviving fallen heroes.
- Skill trees have real level and class gates, new martial techniques and promoted-class mastery nodes.
- Migrate pre-1.7 saves by retaining level, gear, known spells, skill points and the percentage progress to the next level; award accrued spell choices. Maintain independent named saves and autosave.
- Follow-up: measure actual fights/level and time-to-floor in playtests. Aim for meaningful advancement without grinding; adjust thresholds, rewards, monster stats and recovery economy together.

## 1.8 — tactical combat (implemented)

- Enemy attack selection: protect healers, use front/back rows, reinforcements, surrender, escape, summoning.
- Elemental and weapon-type resistance/weakness; communicate the interaction and avoid opaque damage rules.
- Add meaningful effects (burning, freezing, bleeding, silence, blind, fear), duration, counters, resist chances.
- Tactical synergy, guard/protect an ally, interrupts, counterattacks, surprise rounds and ambushes.
- Distinct guardian phases with telegraphed attacks and counterplay. Avoid making bosses merely larger health pools.
- Keep turn order and damage/heal overlays accurate; test single and multi-target effects.

### Shipped in v1.8.0

- Nine damage affinities; visible enemy weaknesses/resistances, enemy rows, tactical profiles, affinity labels, weapon and spell damage typing.
- Distinct Moss Troll, Cinder Acolyte, Veilblade and Bone Weaver enemies. Regeneration (fire suppresses it), healing other enemies, rear targeting, guard interception, summoning, morale, flight and surrender. Summoned/escaped enemies grant no XP or gold; surrender grants partial rewards.
- Burn, bleed, frozen, silence, blindness and fear with defined turn durations. Frozen foes can be thawed or shattered for bonus damage. Opposing spellcasters can be silenced; ward and cleansing spells have practical effects.
- Protect [P], accept surrender [Y], tactics help [?], guarded martial counterattacks, accuracy/misses, contextual surprise or ambush rounds.
- Guardian mechanics: Warden fortification, Sentinel burns, Regent summons a reflection, Colossus defensive counter, Oracle ward and silence, Malakor summons undead and causes fear. All keep telegraphed attacks and interrupt counterplay.
- Regression coverage includes actual effects, guard redirection, enemy archetypes, morale, initiative and boss phases. New effects are battle-local, preserving v1.7 saves without destructive migration.
- Follow-up: evaluate damage affinity balance, boss phase intensity, and tactics readability in a full browser campaign. Later releases will extend equipment-specific effects and environmental encounters.


## 1.9 — living dungeon (implemented)

- Combine authored, fixed-room discoveries with weighted dynamic encounters based on floor, threat, party history and context.
- Friendly/neutral/hostile NPCs: lost adventurers, merchants, prisoners, rival parties, wandering spirits, suspicious strangers.
- Non-combat choices (investigate, talk, help, trade, withdraw) alongside combat.
- Monster patrols and camps, clues, abandoned supplies and magic anomalies.
- Persist resolution states; don't repeat unique rewards or produce nonsensical encounters.

### Shipped in v1.9.0

- Six unique authored contacts, one per floor: a wounded cartographer, a traveling merchant, a captive lantern keeper, a rival expedition, a wandering spirit and a suspicious pilgrim.
- Seven weighted dynamic encounter types, with floor eligibility, expedition history, encounter pressure and reputation; a minimum 18-step discovery cooldown and at most one unresolved roaming discovery per floor.
- Offer aid, trade, negotiate, investigate, scout, take hostile action or withdraw. Positive and negative reputation affect encounter weighting and merchant discounts. Merchants have finite inventory. A dynamic merchant can be dismissed permanently.
- Persistent patrols move through ordinary floor tiles every other step, avoiding special tiles. Encounter them directly, hide (Rogues improve success), distract with gold or fight. Patrols do not respawn after victory.
- Contacts and threats have map markers and original first-person sprites. The journal stores contact clues separately from the recent activity log; save snapshots retain choices, stock, reputation, dynamic encounters and patrol positions. Pre-1.9 saves migrate non-destructively.
- Verified all fixed contacts are reachable and regression-tested one-time rewards, finite stock, escape versus victory, patrol movement, dynamic gating and older-save migration. Full campaign pacing and economy require browser playtests.
- v2.0 builds on these contact IDs and clue records for quest chains, faction reputation and branching outcomes.

## 2.0 — narrative and quests (implemented)

- Gradually reveal the original mystery of Malakor and the ruined kingdom through journals, dialogue, murals and artifacts.
- Example questlines: The Missing Cartographer, A Debt to the Dead, The Merchant's Secret, The Forgotten Heir, The Broken Seal, The Lich's Betrayal.
- Quest journal with active/completed states, clues, varied rewards and optional objectives.
- Choices change access, NPC behavior, reputation, merchant stock, shortcuts, spells and boss assistance.
- Let consequences unfold without requiring one correct choice.

### Shipped in v2.0.0

- Six interconnected, original optional questlines: The Missing Cartographer (B1), The Merchant’s Secret (B2), A Debt to the Dead (B3), The Forgotten Heir (B4), The Broken Seal (B5) and The Lich’s Betrayal (B6). Each has a lead, a reachable physical discovery, an immutable outcome, lore and distinct rewards. The first four require returning to the relevant contact or Oakhaven’s quest board after recovering evidence.
- Learn leads from existing NPCs or Oakhaven’s new Quests tab. The J key opens the quest journal, featuring active, decision-ready and completed states, tracking, discovered clues, alternate outcomes and faction standings. Quest relics are rendered in the first-person dungeon and shown on explored maps; tracked objectives glow gold.
- Optional echo trials on B3 and B5 are resolved only on victory; fleeing leaves the evidence available. Reveal Secrets identifies nearby quest evidence.
- Branching outcomes alter general reputation and three derived factions. Guild standing reduces inn fees (pre-v2.7.2: recall fees), Lantern Trader standing discounts traveling merchants, and keeper-related choices grant magic assistance or other rewards. Returning Nim’s ledger adds finite reserve stock and changes the merchant’s dialogue; exposing it does not.
- Three quest-specific accessories, plus Oathlight (Cleric level 5) and Seal Ward (Mage level 8). Quest spells require the appropriate decision, level and a normal spell pick; no progression bypass.
- Sharing the heir’s evidence opens a save-specific northern Iron Vault shortcut. Mending the seal and speaking the city’s true history reduce Malakor’s opening HP by up to 14%; remembering the dead grants limited opening magic wards. The final truth branch requires two truth-bearing earlier outcomes. Three optional testament outcomes change the victory epilogue; ignoring the questline preserves the original campaign ending.
- All new choices, recovered evidence and tracking persist in named saves. Derived effects reapply on restore without repeated rewards. Earlier saves initialize known leads from prior NPC meetings but never fabricate artifacts or completed quests.
- Regression tests cover all six reachable sites, return-stage gating, one-time outcomes, factions, finite reserve stock, trial outcomes, actual learned-spell effects, shortcut and save isolation, final boss assistance, alternate endings, town tab restores and migration.
- Full campaign difficulty, quest economy and browser rendering remain playtest items. Future quest chains may deepen NPC relationships, recurring allies and environmental puzzles in v2.1–2.2.

### v2.0.1 — treasure and interface refinement

- Keep authored chest rewards (including the Crypt Key) guaranteed, with occasional floor-appropriate bonus gear or supplies generated deterministically from a saved expedition seed. Add six original gear pieces. Already-opened chests remain opened; older saves initialize the seed without reshuffling prior rewards.
- Show gold, XP and each recovered item in a treasure summary, including bonus finds and equipment stats; when a chest triggers a level-up, keep the treasure summary in the advancement dialog.
- Add an equipped-gear panel to Oakhaven and traveling merchants, selectable for all four heroes, with exact signed stat differences when comparing a shop or pack item against the equipped slot. Return directly to the merchant from equipment management.
- Enlarge character-creation controls and preview the actual starting HP, MP and combat stats; improve modal, inventory, merchant and party-strip typography on wider screens without compromising mobile layout.
- Extend tests for repeat-proof loot, deterministic seed and legacy migration, merchant comparisons and actual draft stats. Full playthrough and economy balancing remain pending.

### v2.0.2 — pinned list context

- Freeze hero tabs, equipped items and Shared Pack heading in inventory; preserve scroll during gear changes or hero switching. Bound the equipment panel on short screens to leave room for the pack.
- Pin progression tabs and hero-specific point/spell context, plus journal navigation. Add regression coverage.

### v2.0.3 — item categories

- Display actual equipment slots or inventory categories in the Shared Pack, both merchant interfaces, town selling and comparison panel. Retain rarity colors and all existing item details.

## 2.1 — exploration and unique floor identities (implemented)

- Added 29 authored sites and six discoverable inscriptions, with optional puzzles and NPC clues. Existing 20×20 base layouts, special tiles, encounters, quests and guardian gates remain intact.
- B1 Sunken Crypt: life-draining flooded channels, sluice control, submerged treasure and an optional shortcut.
- B2 Halls of Ash: mana-draining vents, furnace regulator, Frostbolt utility and a moveable side barrier with a cache.
- B3 Gallery of the Broken Mirror: paired teleporting mirrors, an anchor puzzle, an illusory wall, and the optional Silver Echo boss.
- B4 Iron Vault: hidden pressure plates, Rogue detection/disarm, a coin-wedge fallback, counterweight puzzle and secret alcove.
- B5 Eclipse Labyrinth: reduced view and automapping, a brazier puzzle, two alternately opened optional passages and a cache.
- B6 Sanctum: two ritual seals, an optional passage and the Oathbound Custodian trial, independent of Malakor.
- Exploration & Map Notes records inscriptions, discoveries and personal annotations; map symbols identify features only when explored/revealed. Reveal Secrets and Frostbolt have actual utility. Wrong puzzle choices may be retried; environmental hazards are difficulty-scaled, nonlethal single-use incidents.
- All new state is saved per expedition; original routes are never closed. Automated tests cover site uniqueness, reachable guardian routes, quest/contact nonoverlap, hazards, resource costs, secret caches, both shifting routes, optional boss rewards, notes and migration. Full campaign balance and browser playtesting still pending.

## 2.1.2 — combat and progression balance (implemented)

- Motivated by a level 9 Level 3 party reporting trivial encounters. Fixed floor strength, not automatic level matching; B1 remains easy for veterans.
- B3 regular foes have 2.35× their original base HP on Adventurer, 42% higher attack/magic, +5 DEF/RES and +6 speed. Most encounters contain mixed groups of two to four; deeper floors continue the ramp. Story difficulty softens the ramp and group size.
- Elites are distinctly labeled, stronger variants; chance rises slightly above the floor's level band (B3–B6 only) and is capped at 50%. Defenders cover rear ranks against area attacks and protect healers proactively.
- Tougher guardians, earlier telegraphed phases at 72% HP for B3+ guardians and optional bosses. Preserve counters and interruption. Review high-damage spells, mass healing and outlier gear; preserve every earned level, item and learned spell.
- Diminishing XP from trivial enemies, formation reward discounts, and reduced farming rewards; retain authored one-time rewards. XP thresholds and class curves are unchanged.
- Seeded heuristic combat scenarios (12 per case) compare the previous and current balance: level 9 Level 3 ordinary fights averaged 1.0→1.7 rounds; Mirror Regent 1.0→4.1 rounds; level 14 Malakor 3.3→8.0 rounds. All tested fully rested parties won; actual expedition resource attrition and difficulty for under-equipped parties remain to be playtested.
- New regression tests verify fixed bands, bounded elites, mixed formations, difficulty modes, actual cover damage, revised costs, guardian stats, XP reduction and save preservation.

## 2.2 — loot, town, companions (implemented)

- Seven distinctive rare gear pieces: Emberfang, Shield of Echoes, Echo Mail, Whisperstep Boots, Lantern of Truth, Ring of the Phoenix and Scribe’s Grimoire. Real combat/exploration effects are bounded per battle or one-use. Echo armor/shield set adds +3 DEF/+4 RES. Thornbound Ring trades offense for a curse and can be cleansed.
- Three sealed relic types with deterministic saved-expedition identities; blacksmith identification for 25G and one permanent rune per eligible gear item, costing 65G + Rune Dust. All variants are static stable IDs; no save-dependent item database.
- Oakhaven gains Blacksmith, Alchemist, Academy and Companion roster tabs, plus tavern rumors, six depth-gated one-time contracts, special limited merchant stock and Temple cleansing. Cinder Herb and Rune Dust drop in treasure/roaming combat and contract rewards.
- Four recruitable candidates (including one rescued keeper); depth/party-level bounded recruiting, four active party members, reserve retains gear, stats, wounds, spells and level progress. Swap only in town. Preserve all prior active party records, named saves and campaign gates. No free passive progression or reserve recovery.
- Verified deterministic identity, exact stat changes and enchantment stacking limits, actual trait effects, curse cleansing, recipe costs, contracts and nonrepeatable claims, recruited/reserve save round trips, spell retraining gates, merchant stock persistence and legacy restoration. Full expedition and mobile/desktop playtest remain pending.

## 2.3 — atmosphere and balancing (implemented)

- Twenty distinct original vector creature illustrations, unique introductions for every guardian and optional boss, elemental target effects and sound sweeps, floor-tinted torchlight, animated shrines and portals. Six non-musical ambient noise profiles, no external art/audio dependencies.
- Discovery-only bestiary with lore, floor sightings, encounters, defeats, actual affinities and counterplay. Separate named saves retain separate discoveries; old known guardian victories migrate without fabricating counts.
- Settings for ambient sound, master mute/volume, animation speed, reduced motion or device preference, and renderer quality. Skip rendering hidden dungeon views; cap raycast resolution and throttle default rendering. Accessible labels and visible keyboard focus.
- Existing 43 smoke groups pass; expanded seeded simulation exercises ordinary fights and guardians for all six floors in every difficulty (216 trials, 215 victories; lone defeat was a level 6 Veteran Level 3 encounter). Fully rested test parties are not an actual campaign. No blanket difficulty increase without resource-attrition evidence.
- Browser-tested settings, opening battle and discovery after retreat, with bestiary layout inspected at desktop and phone size. Full human campaign, late encounters and listening tests remain pending.

## 2.3.1 — save and progression usability (implemented)

- Prefill a unique editable suggested save name; reconstruct scene and explored map thumbnails for named saves and autosave, without changing active gameplay or increasing save storage.
- Optional class-weighted shared-stock party gear optimization (off by default), with one-time Gear control, reserved equipment untouched, curses excluded and combat changes deferred. Named restores keep exact loadouts.
- Explain SP, rank and level gates; separate shared training from the two promotion-specific paths with distinct labeled panels. Show explicit single/group/field targeting icons in skill and spell lists.
- 46 regression groups passed; verified named save previews, phone-size cards, shared/promotion tree layout, one-time gear assignment and auto-equip setting in a local browser.

## 2.3.2 — item rarity (implemented)

- Explicit Common, Uncommon, Rare and Epic labels use the authored item metadata, including enchanted variants. Keep the established colors as a secondary cue, not the sole identifier. No change to rarity, power, drop chances or saved item ownership.
- Show labels in equipment, shared inventory, merchants, comparison panels, treasure rewards, consumables and town services. All 47 automated regression groups pass.

## 2.4 — expedition tension and encounter variety (implemented)

- Expedition journal records per-floor steps, fights, rounds, wins, retreats, net HP/MP loss, consumed supplies and earned gold from v2.4 onward. Existing lifetime totals remain intact; old detailed metrics are not fabricated.
- 12% chance of a coordinated rare formation on Level 3+ in Adventurer/Veteran; fixed floor bands remain. Elite enemies may telegraph a charge after three ordinary turns; interrupt with stun/silence or use wards. Existing guardian phase attacks now identify their physical/magical counterplay.
- New Truce Lantern envoy gives a choice of paid passage, a fight or withdrawal. Patrol pressure grows modestly after repeated fights; the encounter window never drops below seven steps. Camps are available at up stairs or shrines once per floor, cost one Health Potion, restore 25% of max HP/MP to conscious heroes and do not revive anyone. Pathfinder/Camp Steward later enhance field utility. Inn price rises from 35G with depth and varies by difficulty.
- Balance simulation now covers four successive ordinary encounters with no free restoration, using real mixed/rare encounter selection. Fully rested scenarios are also retained for comparison.
- Final v2.7 run: 283/288 isolated fights won; 102/144 four-fight expeditions completed. Story completed 48/48, Adventurer 34/48, Veteran 20/48. These are heuristic trials starting with standard supplies and representative gear, not a complete campaign or an optimal player. Veteran is intentionally demanding, and late Adventurer expeditions need resupply.

## 2.5 — character builds and loot identity (implemented)

- Level 14 Ascendant spell tier (Rift Lance, Stormglass, Celestial Chain, Aegis of Dawn), eight promotion-specific level-14 nodes with displayed prerequisite ranks, and new Pathfinder and Camp Steward field passives. Existing XP curve and earned skill points/spells remain unchanged.
- Four Legendary equipment IDs: Dawnkeeper (first single-target physical strike heals 15% of damage), Codex of the Silver Echo (one damaging spell refunds 4 MP), Oathkeeper Cuirass and Seal (paired DEF/RES bonus). One-time claims at the Blacksmith unlock through the Silver Echo, Sanctum seals/trial, and Level 8 Memory Prism. Prior completed trials count; no random Legendary drops or repeat farming.
- Blacksmith can salvage ordinary non-unique Common–Rare shared-pack gear into Rune Dust and craft Tempered Guard for three Rune Dust and 90G. Epic/Legendary and special trait/set items cannot be salvaged. Training respec in town costs 90G, at most twice per hero; refund passive ranks and newly trained techniques only. Preserve learned legacy skills, spells and promotions.
- Gear pack filters by category/rarity, sorts by acquisition/name/rarity, and allows pinning slots against both automatic and one-time Equip Best. Manual changes remain allowed; shared-stock conservation and no healing through equip changes are preserved.

## 2.6 — deeper dungeon and evolving world (implemented)

- New Level 7 Archive of Lost Names and Level 8 Shattered Firmament, each a distinct original connected 20×20 layout. Malakor remains the Level 6 campaign finale. Continue from that victory to the archive, or use the throne again; legacy six-floor saves append two unexplored maps without rewriting the old ones.
- Six original enemy designs (Salt Husk, Tide Witch, Crystal Hound, Rift Scribe, Tide Archon, Heart of Glass) with affinities, tactical roles, bestiary art/lore, new boss charges, ward and reinforcement behavior. New floor colors and ambient noise profiles.
- Tide gate controls the flooded passage and activates a Level 8 prism puzzle; prism controls an arcane fracture and hidden shortcut. Correctly align the prism to unlock Dawnkeeper. Neither puzzle is required to reach the guardians. Both floors have treasure, shrines, stairs, living encounters and one-time expedition contracts.
- Copper Company returns on Level 7. Its earlier treatment changes supply prices; assistance in the archive grants a ward against the Heart of Glass and changes the epilogue. Level 8 Last Archivist offers a clue and assistance. Deep victory has an independent guardian flag and additional ending text based on recovered memories and the Copper Company.
- Regression checks cover migration, the original finale, both new guardian routes, actual puzzle state, post-finale descent, authored locations, map reachability and restored deep progress.

## 2.7 — replayability and endgame (implemented)

- Oakhaven Guild unlocks three repeatable challenge rooms after the relevant guardian: Last Watch (elite), Undertow (initial magic wards) and Prismatic Gauntlet (no combat consumables). First clear grants a bounded one-time prize; repeats give no XP, gold or loot. No free healing between trials. Campaign and challenge records remain separate.
- New Game+ from a victory screen creates two independent named saves atomically: completed campaign and new checkpoint. Carries names, base classes, rows and difficulty, resets progression, equipment, maps and quests to level 1, grants 180G and one additional Health Potion. A new seed changes chest bonuses/roaming encounter selection; combat rolls remain random. Original campaign is not overwritten.
- Campaign Review in journal or victory screen displays lifetime steps/wins/retreats/discoveries, guardian progress, post-v2.4 rounds, party ranks, quest decisions and ten achievements. The original finale and deeper ending remain independently accessible.
- 52 regression groups pass; seeded combat tests cover all eight floors in all three difficulty modes (288 isolated fights and 144 four-fight series). Desktop browser checks verified startup, equipment pin/filter controls, expedition journal and campaign review. Full manual campaign playthroughs and exhaustive device testing are still outstanding; use live feedback to tune costs, deep-floor attrition and build balance before a larger content release.

## Cross-release acceptance checklist

- Existing saves restore correctly, including location, fog, doors, loot, guardian states, party build, advancement choices and progression.
- New mechanics are fully implemented and described; never show a decorative control or spell that does nothing.
- Regression tests cover new state, costs, gating, consequences, and recovery from edge cases.
- Playtest the live build after every release; record balance issues and keep scope manageable.

## 2.8 — visual immersion (implemented)

- Eight floor-specific material palettes, tile patterns, reliefs, sconces and architectural motifs; distance-lit stone, iron, slate and crystal surfaces. Preserve taller ceilings, door projection, map geometry and existing save schema.
- Open passages have masonry arches where the original door was in a straight corridor. Discoveries are represented by physical objects: lecterns, caches, traps, portal arches, mechanisms and statues rather than floating letters.
- 26 original painted creatures and guardians appear in combat and the bestiary, including dungeon guardian portraits. SVG fallback if artwork cannot load.
- Art generation brief: original dark-fantasy full-body creature illustrations in a five-by-five transparent square atlas, each individually readable and distinct, and a separate full-body Arch-Lich Malakor portrait. Optimized to WebP.
- 69 automated regression groups pass; manual visual review and extended expedition playtesting remain appropriate.

## 2.9 — tactical convenience and expedition navigation (waypoints superseded by 3.1)

- Encounter-local Auto-Fight [F] with Basic (ordinary attacks, no MP spent) and Tactical (heuristic affinity/kill/area damage, affordable learned spells, healing and cures as useful). Neither mode uses inventory, flees, or accepts surrender automatically; all actions go through the ordinary turn resolver and costs.
- Stop immediately with button, F or Escape; already resolving actions still finish. Pause on the next hero turn when a hero newly drops to 30% HP or below or falls, a foe starts charging or offers surrender, or 12 rounds elapse. Explicitly restarting acknowledges current conditions; future new danger still pauses. Manual controls return upon stopping. Each new encounter begins manually.
- Current combat log retains the latest 40 messages, newest first; last completed encounter is saved with the expedition, accessible in the Expedition Journal, including outcome and round count. Old saves have no fabricated history.
- Click an explored walkable map square or use the destination selector to set a per-floor waypoint, including a quick Town gate destination after it is mapped. Pink route uses only explored walkable cells, never closed doors or a pending guardian as a through route; no movement, interaction, map reveal or safety guarantee. Route recalculates with position and layout. Distance and next compass direction appear beneath minimap. Waypoint notes can be edited remotely on the current floor.
- Fix map note validation to preserve Level 7 and Level 8 annotations. Waypoints and last encounter record migrate safely and stay isolated in named saves.
- 76 automated regression groups pass. Full human expedition and advanced auto-fight tuning remain pending.

## 3.0 — The Fallen Crown

- Rename game and site card; retain existing URL and localStorage keys. Full labels use Dungeon Level N, compact labels Level N.
- Optional narrative chain spanning Levels 5–8, with branching rewards, required echo trials and a final decision. Preserve at least two records to unlock the defensive legendary crown and a two-turn final guardian ward; offensive crown remains available regardless.

## 3.1 — Scrolls & Arcane Discoveries

- Remove waypoint routing, map destination controls and HUD route display. Keep ordinary map markers, current-square notes, and all previously saved notes; silently discard obsolete waypoint destinations.
- Seven casting scrolls and three permanent learning tomes; explicit character/enemy/group selection, rarity and target icons, fixed damage/healing, zero MP for casting scrolls, no auto-fight consumption.
- Scroll of Sanctuary (120G, all classes, exploration only) transports party to the current floor's upward stairs. Shadow Recall (12 MP), learned by Level 4+ Rogues using a Tome of Shadow Recall, performs the same return. No direct town entry, floor change, healing, step, combat escape, or resource cost if unavailable.
- Academy scroll market opens with basic stock, deeper items unlock by reached floor; sealed scrolls have deterministic identities at the forge. Additional 18% seeded chest scroll opportunity and guaranteed scrolls at four existing optional caches. Learning tomes add spells rather than swapping or spending picks.
- 80 automated regression groups pass. Live campaign and drop economy playtest pending.

## 3.1.1 — combat readability and item shortcuts

- Spread enemy cards apart, constrain outer creature art to the card, wrap on narrow screens.
- Field item target buttons show keys 1–4; keyboard selection follows active party order and normal eligibility/consumption guards. Combat uses the same numbered slots.
- 82 automated regression groups pass.

## 3.1.2 — orientation and map readability

- Prominent upper-right compass rose using fixed cardinal labels, highlighted current direction, rotating needle, and full direction name. Visible in exploration; full-screen menus and combat hide it.
- Larger gold party arrow, slightly larger circle and subdued cyan border/glow on both maps. No navigation guidance or waypoints.
- 83 regression groups pass.

## 3.1.3 — campaign variety and quality of life

- Manual control for all special encounters; ordinary auto-fight remains unchanged.
- Greater Mana Potion, 80 MP per selected ally, available from town, brewing and loot.
- Campaign bests persist with each expedition and start recording from this release.
- Original campaign, standalone Archive of Lost Names sequel with two story trials, and unlockable Iron Oath Veteran replay. Existing maps reused; campaign profiles retain earned unlocks, named checkpoints preserve independent progress.
- Archive of Lost Names replaces Drowned Archive, with direct unlocked town entry and free town travel on every Level 7 square.
- 89 automated regression groups pass. Full campaign difficulty and pacing still require manual playtesting.

## 3.2 and 3.3 — delivery notes

- v3.2: nine ordered runtime files, versioned snapshots, separate last-known-good autosave recovery, local renderer timing diagnostics, one-headed compass. Seeded audit of 768 formation draws (all levels/difficulties), actual-runtime regression and local browser checks; [PLAYTEST.md](PLAYTEST.md) records remaining full-campaign and multiplatform work.
- v3.3: six visual regions within the existing Level 1 layout; high-resolution masonry, sconces, architectural niches, wet flooring, moving doors, opened chest props, treasure glint, creature entrance and Crypt Warden intro. New Watch Bell and Sealed Ossuary choices, Ilyra’s protective assistance, town service headings, pressure-responsive environmental audio and Level 1 foley.
- 93 automated regression groups pass. No expansion of other floor layouts. Further full-playthrough, touch/device performance, and presentation tuning remain.

## Production-quality direction: v3.2–4.0 (proposed)

Aim for a premium, original indie or AA-quality party-based dungeon RPG with selected AAA-level polish. True AAA scope normally needs a substantial team, art/audio/QA budget and time; do not equate a version number with AAA quality. Keep manual exploration and no waypoints. Avoid expanding maps merely to add hours. Use one complete vertical slice as a quality benchmark, then expand only when it meets the gates below.

### 3.2 — foundations and full-campaign audit (foundation implemented)
- Incrementally separate the monolithic HTML/JS into data, game-state, combat, exploration, presentation and persistence modules. Preserve current URL and legacy save keys; use explicit versioned migrations and regression fixtures.
- Automated browser tests for keyboard/mouse/touch, save/load, items, progression and full encounter flows; stable seeded encounter simulations, performance profiles, and a reproducible playtest checklist.
- Run campaign progression and economy audits across representative parties and difficulties; document XP, encounter frequency, gear scaling, MP attrition and permanent quest choices. Establish desktop/mobile performance targets measured on representative hardware before increasing visual complexity.

### 3.3 — a premium vertical slice (first iteration implemented)
- Polish Level 1 from character creation and town to its guardian: distinct room silhouettes, structural lighting, believable stone/wood/metal, atmospheric depth, animated doors and treasure, original creature animation, readable impact and spell effects. Use existing renderer if feasible; evaluate WebGL only against measured limitations and save compatibility.
- Original adaptive ambient audio, footsteps, door and encounter cues, enemy attacks, spell impacts and cinematic guardian introduction. Preserve reduced motion and audio control.
- Design authored room-scale surprises, interactive environmental details, two or three memorable encounters and a consequential NPC choice; playtest the complete loop before asset rollout.

### 3.4 — character progression and tactical foundations (implemented)
- Eight base classes and 24 promotion choices. Three disciplines per class, inspectable nodes with explicit buy step, actual prerequisite connectors, selectable painted portraits, new mark and initiative effects and ranged bows. Legacy saves retain earned progression.
- The wider enemy and boss encounter foundations were implemented in v3.5.

### 3.5 — tactical combat and encounter design (implemented)
- Enemy roles and telegraphed counterplay; front/back interactions, meaningful positioning, status and elemental combinations, group formations and escalation. Multi-phase guardians with tells, vulnerabilities and mechanics rather than inflated HP.
- Varied encounters with fair retreat, negotiation or other noncombat resolution where appropriate. Combat animations should clarify outcomes, not slow repeat battles. Keep safe auto-fight for routine encounters.

### 3.5 — character depth follow-through (foundations implemented)
- Distinct class identities, viable alternate builds, meaningful promotions and hybrid skills, spell specialization and higher-tier discovery. Rebalance gear around strategic tradeoffs instead of linear upgrades.
- Individual character portraits and backgrounds, persistent personality and companion story opportunities; meaningful party composition and reserve management.

- Delivered: actionable intents, three guardian phases at 70% and 35% HP (overflow seal per hit), reinforcements and interruptible charge, frost/lightning and burn/frost combinations, goblin tribute, role-sensitive gear scoring, three situational items and four new recruits with signature abilities and biographies.
- Outstanding: full campaign and difficulty/class balance, deeper spell specialization, unique individual background selection and companion narrative branches.

### 3.6 — narrative and living world (implemented)
- Delivered three faction investigations, eight personal companion stories, two conditional cooperative outcomes, two field-testimony locations per arc per campaign, signed faction service-price effects, reactive NPCs, journal filters, story debriefs and campaign review outcomes. See NARRATIVE.md for the narrative bible and state invariants.
- No waypoints, automatic routes, mandatory quests or generic movement XP. Full expedition narrative pacing and economy playtest pending.

### 3.7 — exploration, secrets and town economy (implemented)
- Delivered eight hidden vaults (one on each level), 24 new authored locations, contextual environmental lore, three-symbol seals with a reversible mana-draining failure, seven two-cell chambers plus one recess, and three optional manual-only guardian formations. Preserve the eight original grids, mandatory doors and town gates.
- Delivered finite Heritage Fragments, six unique workshop designs competing for nine fragments (eight obtainable in the main campaign), depth-gated rare equipment and limited premium scroll supplies, optional inn research, known-vault journal progress, and batch alchemy. Campaign economy and art quality playtests remain pending. See EXPLORATION.md.

### 3.8 — campaign-wide audiovisual rollout (implemented; playtest pending)
- Delivered: eight original masonry materials, regional visual profiles, nine original contact illustrations, an Oakhaven town scene, guardian entrances and readable introductions on all floors, and distinct non-musical footsteps/ambient layers. Retained the existing original monster illustrations and procedural fallback graphics. Full-campaign art consistency, new creature artwork where needed, audio audition and performance checks remain for v3.9.
- Consider additional floors only if current eight feel distinctive and complete rather than repetitive.

### 3.9 — polish, testing and accessibility (implemented)
- Multiple start-to-finish campaign playtests, including different parties, difficulty modes, legacy saves and late-game branches. Tune XP and combat pace, reward rarity and economy based on measured data; check for trivial builds and unfair spikes.
- Responsive layouts, remappable controls, readable contrast, keyboard/focus navigation, tooltips, scalable text, reduced motion, audio levels and screen-reader improvements. Fix clipping, performance regressions and save failures before content additions.

- Delivered: two deterministic eight-floor completion runs and 16 named-save round trips, 126 regression groups, late-game ordinary gold calibration, remapping, scalable text, contrast, keyboard modal focus, and desktop/phone-width browser checks. Full human/Veteran, physical-device, audio and assistive-technology checks remain open.

### 4.0 — complete polished campaign (implemented; follow-up human/device QA open)
- Release only when the eight-floor campaign has been played through, saves round trip, core controls work across target devices, no known progression-blocking bugs remain, and the vertical-slice quality bar is applied consistently. Stabilize and document engine, world and asset pipeline for subsequent content expansions.
- Treat artistic consistency, encounter variety, narrative coherence, responsiveness, difficulty curves and player clarity as release criteria. Avoid declaring AAA scope or quality without evidence.
- Delivered: five-chapter player Field Guide, startup gating, campaign integration checks, release checklist and engine handoff. The automated eight-floor gate passed twice; desktop and emulated phone controls checked. Human play, Veteran/Iron Oath, physical devices, assistive tech and audio listening remain follow-up validation, not claims of completed work.


## Approved progression redesign — implemented in v3.4 (playtest pending)

- Expand initial party choice from four archetypes toward eight: Fighter, Rogue, Cleric, Mage, Ranger, Warden, Duelist, and Shaman. Equipment, XP progression and class selection are regression-tested; full campaign class balance remains pending.
- Replace binary class promotions with at least three viable specializations per archetype. Favor mechanically distinct styles (interrupts, threat management, positioning, marks, delayed actions, resource conservation, healing prevention, status combos), not bigger stat bonuses. Preserve existing promotion choices in legacy saves.
- Visual skill tree: three thematic disciplines, a fixed party/character stat panel, clearly labeled skill levels, icon nodes, true prerequisite connectors, available/mastered/locked state with text and icon cues, focused detail panel showing current and next benefit. New prerequisites are applied only to new nodes; balancing remains open. Existing character XP, skills and skill points must be retained.
- Class comparison: signature ability, distinctive gameplay loop, strengths/tradeoffs, projected perks, and deliberate confirmation. Keep existing data IDs stable; optional respecialization should be a separately considered mechanic.
- v3.3.2 removes generic map-square XP; special event, discovery, treasure and combat XP are kept. No existing XP is removed.

### Companion usefulness follow-up (proposed)
- v3.8.1 hides the dedicated Party and Town companion tabs. Existing reserve heroes can still be managed from the Guildhall when a reserve exists; saved characters and stories are preserved.
- Keep four controlled combat slots; consider one optional noncombat support companion with a bounded exploration or logistical ability and personal story access, rather than a fifth full attacker. Assess reserve catch-up and injury recovery without incentivizing constant roster churn.

## v4.1 — Two-path talent progression (implemented)

- Eight classes each have two connected paths and 20 displayed one-point talents, with 18 learnable due to two exclusive evolution choices.
- Level 1 foundations, Level 3 technique, Level 5 choice, later tactical passives and a Level 10 technique. Endgame nodes at Levels 12, 15 and 18; separate class promotion and spellbook progression.
- Free, explicit, per-character legacy conversion; refunded spent points, preserved independent spells and promotions, no named-save mutation.
- Validated in the seeded eight-floor classic/Story and expanded/Adventurer campaign runs and desktop UI. Next: human progression pacing, balance by class/path, underused talents, Veteran/Iron Oath and physical-device testing.
