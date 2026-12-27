# Sanctum of the Mad Overlord — roadmap

Last updated: 2026-12-27 • Current release: v2.3.2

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
| 2.1.1 | Implemented | Consecutive living-enemy combat targeting; document B3F balance feedback |
| 2.1.2 | Implemented (expedition playtest pending) | Fixed floor bands, mixed formations, elites, stronger guardians, XP/loot/spell/equipment rebalance |
| 2.2 | Implemented (expedition playtest pending) | Rare gear, identification, enchantments, curses, sets, companions, contracts and expanded Oakhaven services |
| 2.3 | Implemented (full expedition playtest pending) | Original creature artwork, spell effects, ambient sound, bestiary, presentation accessibility and expanded difficulty testing |
| 2.3.1 | Implemented | Named save suggestions and scene/map previews, optional party gear optimization, skill tree path guide, targeting icons |
| 2.3.2 | Implemented | Explicit item rarity labels throughout gear, shop, loot and item interfaces |
| 2.4 | Next | Expedition pacing, varied encounters, resource decisions and challenge calibration |
| 2.5 | Planned | Distinct character builds, deeper spell progression, legendary gear and crafting |
| 2.6 | Planned | Two optional 20×20 dungeon floors, new factions, NPC quests and guardians |
| 2.7 | Planned | Post-victory expeditions, New Game+, challenges, statistics and replayability |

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
- Branching outcomes alter general reputation and three derived factions. Guild standing reduces recall fees, Lantern Trader standing discounts traveling merchants, and keeper-related choices grant magic assistance or other rewards. Returning Nim’s ledger adds finite reserve stock and changes the merchant’s dialogue; exposing it does not.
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

- Motivated by a level 9 B3F party reporting trivial encounters. Fixed floor strength, not automatic level matching; B1 remains easy for veterans.
- B3 regular foes have 2.35× their original base HP on Adventurer, 42% higher attack/magic, +5 DEF/RES and +6 speed. Most encounters contain mixed groups of two to four; deeper floors continue the ramp. Story difficulty softens the ramp and group size.
- Elites are distinctly labeled, stronger variants; chance rises slightly above the floor's level band (B3–B6 only) and is capped at 50%. Defenders cover rear ranks against area attacks and protect healers proactively.
- Tougher guardians, earlier telegraphed phases at 72% HP for B3+ guardians and optional bosses. Preserve counters and interruption. Review high-damage spells, mass healing and outlier gear; preserve every earned level, item and learned spell.
- Diminishing XP from trivial enemies, formation reward discounts, and reduced farming rewards; retain authored one-time rewards. XP thresholds and class curves are unchanged.
- Seeded heuristic combat scenarios (12 per case) compare the previous and current balance: level 9 B3F ordinary fights averaged 1.0→1.7 rounds; Mirror Regent 1.0→4.1 rounds; level 14 Malakor 3.3→8.0 rounds. All tested fully rested parties won; actual expedition resource attrition and difficulty for under-equipped parties remain to be playtested.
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
- Existing 43 smoke groups pass; expanded seeded simulation exercises ordinary fights and guardians for all six floors in every difficulty (216 trials, 215 victories; lone defeat was a level 6 Veteran B3F encounter). Fully rested test parties are not an actual campaign. No blanket difficulty increase without resource-attrition evidence.
- Browser-tested settings, opening battle and discovery after retreat, with bestiary layout inspected at desktop and phone size. Full human campaign, late encounters and listening tests remain pending.

## 2.3.1 — save and progression usability (implemented)

- Prefill a unique editable suggested save name; reconstruct scene and explored map thumbnails for named saves and autosave, without changing active gameplay or increasing save storage.
- Optional class-weighted shared-stock party gear optimization (off by default), with one-time Gear control, reserved equipment untouched, curses excluded and combat changes deferred. Named restores keep exact loadouts.
- Explain SP, rank and level gates; separate shared training from the two promotion-specific paths with distinct labeled panels. Show explicit single/group/field targeting icons in skill and spell lists.
- 46 regression groups passed; verified named save previews, phone-size cards, shared/promotion tree layout, one-time gear assignment and auto-equip setting in a local browser.

## 2.3.2 — item rarity (implemented)

- Explicit Common, Uncommon, Rare and Epic labels use the authored item metadata, including enchanted variants. Keep the established colors as a secondary cue, not the sole identifier. No change to rarity, power, drop chances or saved item ownership.
- Show labels in equipment, shared inventory, merchants, comparison panels, treasure rewards, consumables and town services. All 47 automated regression groups pass.

## 2.4 — expedition tension and encounter variety (next)

- Measure consecutive fights without free recovery: time per floor, HP/MP and consumable attrition, retreats, XP and gold flow. Add a local expedition summary to help tune balance, rather than extrapolating from fully rested victories.
- Introduce rare enemy formations, ambushes, visible elite abilities and tactical combinations: enemy support, reinforcements, cover and interruptible attacks. Add occasional negotiations, surrender and other noncombat alternatives.
- Make rest and retreat meaningful through limited safe camps, resource tradeoffs, escalating patrol pressure and discoverable escape routes. Avoid unavoidable ambush loops or tedious repeat battles.
- Refine guardian tells and counterplay, including Malakor. Calibrate Story, Adventurer and Veteran across floors and party builds; retain fixed floor strength bands, not blanket level matching.
- Acceptance: multiple consecutive battles test resource pressure and recovery; overleveled parties retain their advantage but deeper expeditions offer meaningful tension. Preserve old saves and earned levels.

## 2.5 — character builds and loot identity (planned)

- Expand distinct promotion branches and shared training with useful passive combinations, higher-level spell choices and exploration utility. Add clearer prerequisite previews and a limited, paid skill respec without losing learned legacy spells.
- Add a small pool of named Legendary items as an additional rarity tier only when their distinctive effects and sources are authored. Tie the best equipment to optional guardians, quests and discoveries rather than repeatable farming.
- Add gear synergies, alternative set bonuses, salvage, crafting choices and rarity/type filters. Improve comparison of unique effects; allow player-pinned equipment to be excluded from auto-equip.
- Balance spellcaster progression and resource efficiency against martial roles; avoid making later gear strict upgrades across every stat or turning crafting into mandatory grinding.
- Acceptance: every class has viable alternative builds, new effects work in combat or exploration, and existing skill/gear ownership is preserved.

## 2.6 — deeper dungeon and evolving world (planned)

- Add two optional original 20×20 levels, B7F and B8F, accessible through a post-finale expedition route. The existing B6F ending remains a valid victory; won campaigns can enter the new content without resetting.
- Each level has its own environment, traversal rule, secrets, distinctive creatures, multi-phase guardian and shortcuts; connect optional multi-floor puzzles and stories to earlier discoveries.
- Expand faction relationships, recurring NPCs and rival adventuring parties with consequences that change available information, trade, encounters and quests. Add meaningful choices beyond kill-or-buy interactions.
- Create original dungeon visuals, bestiary entries and lore; avoid gate conditions that can permanently strand a party or invalidate prior quest outcomes.
- Acceptance: both levels are reachable, navigable and completable; altered world outcomes survive save/restore; older campaigns keep their original progress and epilogue.

## 2.7 — replayability and endgame (planned)

- Introduce optional post-victory expedition contracts, challenge rooms and modifiers with bounded rewards; an endgame challenge should test both resource strategy and tactical mastery.
- Offer New Game+ as a separate named save with explicit carry-over rules and seeded encounter/discovery variations. Never overwrite the completed campaign or force a reset.
- Add a victory and expedition review (turns, discoveries, guardian victories, party builds, difficulty and decisions), achievements tied to alternative quest outcomes and optional endings.
- Conduct full playthroughs across all difficulties; refine accessibility, desktop/phone layouts, keyboard controls, late-game economy and pacing based on actual campaign results.
- Acceptance: a campaign has a satisfying conclusion without excessive grinding; replay modes are optional and cannot corrupt original saved games.

## Cross-release acceptance checklist

- Existing saves restore correctly, including location, fog, doors, loot, guardian states, party build, advancement choices and progression.
- New mechanics are fully implemented and described; never show a decorative control or spell that does nothing.
- Regression tests cover new state, costs, gating, consequences, and recovery from edge cases.
- Playtest the live build after every release; record balance issues and keep scope manageable.
