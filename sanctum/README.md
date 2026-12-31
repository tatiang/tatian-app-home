# Sanctum of the Fallen Crown

Original browser-based party dungeon RPG hosted at [tatian.app/sanctum/](https://tatian.app/sanctum/).

## Source of truth

This directory in the `tatiang/tatian-app-home` repository is the canonical game source. The root site also contains unrelated projects; modify only the files needed for Sanctum.

- `index.html` — HTML, CSS and ordered script entry points. External resources: Tailwind CDN and Google Fonts.
- `js/` — seventeen ordered, cache-versioned classic scripts: audio, data, progression, skill-tree-v41, tactics, state-core, state-systems, story, expedition-v37, renderer, exploration, party-ui, combat, town, accessibility, field-guide, persistence. Do not change their order without testing the global runtime dependencies.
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

v3.7.1 (2026-12-30): explicit Record inscription action for every clue, checked in the browser.

Previous: v3.7.0 (2026-12-30): eight hidden vaults with sequential symbol seals, three manual-only special encounters, finite Heritage Fragments, six one-time workshop recipes, depth-sensitive limited premium stock and batch alchemy. Visit the Inn’s Hidden chambers section and the Forge’s Heritage workshop; inspect matching inscriptions in each dungeon level. Read [EXPLORATION.md](EXPLORATION.md).

Previous: v3.6.0 (2026-12-30): eleven two-stage living stories, three faction investigations and eight companion arcs, conditional cooperative resolutions, lasting faction consequences, reactive conversations, journal filters and Archive-specific testimonies. Open Oakhaven → Quests → Living stories. See [NARRATIVE.md](NARRATIVE.md).

Previous: v3.5.1 (2026-12-29): permanent premium weapon and body armor charms at the forge, a full class spell catalogue with dimmed unlearned spells and unlock requirements, and clearer Rogue/Ranger trap guidance. Existing runes and saves remain intact.

Previous: v3.5.0 (2026-12-29): enemy intentions, tactical formations, three-phase guardians, elemental combos, goblin parley, three tactical gear pieces and eight companion profiles. Use the intent cards to plan protection, interruption and damage types; intents update when the battlefield changes. See PLAYTEST.md for the seeded comparison and limitations.

Previous: v3.4.1 (2026-12-29): class build guidance, one-click suggestions, expanded shuffle-bag names, weapon-specific creation attributes and a new rapier. Existing saves without recorded creation modifiers retain their original attack stats. v3.4.0: eight starting classes, 24 specializations, visual skill trees, eight selectable painted portraits and combat keyboard guard. Prior v3.3.2: a Level 1 vertical slice, new authored choices, room-scale art and local sound, readable single-headed compass. Includes v3.2.0 runtime separation, save recovery and diagnostic audit.

Previous: v3.1.3 (2026-12-29): multiple campaigns, manual special encounters, Greater Mana Potion, campaign bests, and the renamed Archive of Lost Names with free town travel.

Previous: v3.1.2 (2026-12-29): prominent compass rose in exploration, larger map party arrow and dimmer ring.

Previous: v3.1.1 (2026-12-29): wider combat enemy spacing, portrait containment, and numbered keyboard shortcuts for item recipients in and out of combat.

Previous: v3.1.0 (2026-12-29): casting and learning scrolls, same-floor Sanctuary return, learnable Rogue Shadow Recall, Arcane scrolls in the Academy, deterministic chest and cache discoveries, and no waypoints. Existing map notes and saves remain intact.

Previous: v3.0.0: renamed game, standardized dungeon headings and four-chapter optional Fallen Crown arc on Levels 5–8.

Previous: v2.9.0 (2026-12-29): optional Basic and Tactical Auto-Fight [F], stop and automatic danger pauses, reviewable combat log, per-floor map waypoints and route guidance, editable notes on previously mapped squares. Existing saved games migrate safely.

Previous: v2.8.0 (2026-12-29): eight floor-specific dungeon materials and architecture, grounded environmental fixtures and open-door arches, 26 original painted creature portraits in battle and bestiary, and painted guardians in exploration. Existing saves and gameplay remain compatible.

Previous: v2.7.4 (2026-12-29): unified Party & Gear window (C for overview, I for equipment), shared hero selection and pinned current stats during progression, cyan party ring with faint glow, higher ceiling with no overhead flagstone grid. Existing saves remain compatible.

v2.7.1 (2026-12-27): full calculated damage on killing blows, consistent recessed-door raycasting, glowing party marker on maps and no exploration prompts during combat. Save compatibility unchanged.

v2.7.0 (2026-12-27): eight original 20×20 floors (six main + two optional post-finale), finite camps, expedition reports, deeper training, Legendary loot, gear pins and filters, challenge rooms, New Game+, and campaign review. Existing named saves and original Level 6 ending remain compatible.

### v2.0 story and quests

Six optional interconnected questlines turn the living dungeon into a mystery about the fall of the city and Malakor’s oath. New content includes physical relic discoveries, optional trials, a quest journal and Oakhaven quest board, permanent branching outcomes, three factions, quest gear and spells, an unlockable passage, final-boss assistance and different epilogues. Earlier saved games migrate automatically.

- Press **J** or use Quests to open the journal; the Expedition log remains available there.
- Get leads from dungeon contacts or Oakhaven’s Quests tab. Explore the hinted area, stand on the relic and interact with SPACE. For early quests, return the evidence to the contact or town board; for deeper quests, decide at the site or contact.
- Indigo diamonds indicate quest locations on explored maps; tracked objectives appear pale gold. Teal/amber/rose markers identify contacts, merchants and threats.
- Quest spells require their narrative unlock, the usual character-level gate and a spell choice. Quests are optional; no guardian or mandatory passage requires a quest.
- Named saves preserve story choices, contact stock, shortcut, tracking, faction standing and spell unlocks.

### v2.0.1 usability update

- Treasure chests retain their guaranteed authored content and may include bonus equipment or supplies. The treasure summary lists all rewards even when the party levels up. The saved treasure seed prevents rerolling the same unopened chest within a named expedition.
- Merchants display the selected hero’s equipped gear. Use **Compare** on shop items or pack equipment to see exact signed stat changes, and **Manage gear & pack** to equip items and return to the merchant.
- Character creation shows live starting combat statistics and larger attributes and controls on larger screens. Inventory and party menus use more available space.

### v2.0.2 list navigation

- Inventory pins character tabs, equipped gear and the Shared Pack heading while the pack scrolls underneath; switching heroes, equipping or using items preserves the pack scroll position. On very short screens, the equipment grid can scroll separately to preserve space for the pack.
- Party progression tabs, selected hero and available points or spell choices remain visible in long progression views. Quest and expedition journal navigation also stays pinned.

### v2.0.3 item categories

- Shared Pack, town buy/sell lists, traveling merchants and merchant comparisons display each item’s actual equipment slot or inventory category beside its name: Weapon, Armor, Offhand, Accessory, Consumable or Key.

### v2.1 exploration

- The six floors now contain 29 authored exploration sites. Look for **i** inscriptions, **?** puzzles, **!** hazards, **↔** mirrors, **S** secrets, **◆** caches, **X** optional trials, and **↕** shifting passages on explored maps. Use SPACE/ACT when standing on a feature or facing a revealed trap or false wall.
- In B1, drain flooded passages and recover submerged loot. In B2, close the furnace vents or use Frostbolt to cool individual vents. In B3, mirrors teleport the party until anchored; search for a false wall and an optional reflection boss. In B4, Rogues detect/disarm hidden traps, and a counterweight opens a secret alcove. In B5, darkness restricts automatic mapping until the brazier is lit; a mechanism shifts between two optional routes. In B6, two seals unlock an optional ritual boss.
- Inscriptions and NPC conversations provide puzzle clues. Incorrect answers can be retried without a resource penalty. Environmental hazards are nonlethal, difficulty-scaled, and resolve after a single crossing or disarm; no puzzle is mandatory for campaign progression. Optional bosses have their own rewards and do not unlock guardian stairs.
- Press **M** then **Exploration & Map Notes**, or find the same section in the quest journal (**J**). Save a personal note at the current square, review discoveries and clues, and remove notes. Reveal Secrets discovers nearby traps and hidden walls.
- Exploration flags, the current shifting passage and notes persist independently in named saves. Existing encounters, treasures, guardians, party progress and explored tiles are unchanged.
- Full campaign difficulty balance, visual rendering and mobile/desktop playtesting remain pending.

### v2.1.1 combat target numbering

- Surviving enemies are always numbered from 1 in their current left-to-right order. Clicks and number keys select the same enemy; turn order and combat effects retain stable internal enemy IDs. Single-survivor attacks still auto-target.


### v2.1.2 difficulty and progression

- Floor-local strength bands: B1 stays approachable; B2 increases modestly; B3–B6 feature substantially stronger enemies and mixed groups of two to four on Adventurer/Veteran. Story retains smaller, weaker groups. Ordinary enemy stats never track the party's level.
- Some roaming formations contain one visibly labeled Elite with extra health, damage, resistance and initiative. Overleveled parties increase the chance slightly on B3+, with a hard 50% cap. Front-line defenders cover rear allies against area attacks (25% reduction), and protect healers proactively.
- Guardians are tougher, with earlier telegraphed phase transitions deeper in the dungeon. Adventurer Mirror Regent: 1,036 HP; Malakor: 2,414 HP. Guarding, stunning, interrupting, weaknesses and defensive spells remain important.
- Area damage and large party heals reduced; Fireball, Firestorm, Arcane Tempest and Meteor cost more MP. A few exceptionally strong gear bonuses adjusted globally. All earned character levels, spells, skills, current XP, items and map progress remain intact; gear statistics are updated automatically.
- Trivial battles award sharply diminishing XP, larger groups have modest XP/gold discounts, and overleveled roaming fights drop fewer supplies. Authored quest, puzzle and guardian rewards remain available.
- Run `node tests/sanctum-balance-sim.cjs` for reproducible seeded, fully rested combat scenarios using the real command handlers. It is not a full expedition or human playtest; further tuning should respond to actual floor progression and resource management.


### v2.2 relics, town, companions

- **Rare equipment:** Emberfang ignites a surviving enemy once per battle; Shield of Echoes reflects a bounded hit; Whisperstep Boots occupy the accessory slot and reduce ambushes; Lantern of Truth reveals nearby concealed sites; Ring of the Phoenix shatters to save its wearer from a lethal combat blow; Scribe’s Grimoire refunds mana on the first damaging spell. Echo Mail plus Shield of Echoes provides +3 DEF/+4 RES; the Thornbound Ring has a nonlethal HP-draining curse and −6 RES in exchange for offense.
- **Blacksmith:** identify sealed ash, mirror and eclipse relics for 25G. The identity is deterministic per expedition and seal type; multiple copies of the same type reveal the same item. Apply one permanent Keen (+3 ATK), Focus (+3 MAG), Ward (+3 RES) or Fortify (+3 DEF) rune to eligible equipped or packed gear for 65G and Rune Dust. Each variant is a normal item ID. Gear details and merchant comparisons show abilities and actual stat changes, including set effects.
- **Temple/Alchemist/Academy:** cleanse a Thornbound Ring into an Unbound Ring for 45G; brew supplies using Cinder Herb/Rune Dust and gold; exchange an already-learned non-starter spell for an eligible spell for 70G, preserving spell picks and tier/quest restrictions.
- **Inn & Tavern:** floor-specific rumors and six one-time contracts for ordinary encounters after acceptance. Claim named rare gear, sealed relics, gold and crafting supplies; merchant special stock unlocks with depth and sells once per expedition. Rare relics and materials can also appear in seeded bonus treasure and materials occasionally on roaming victories.
- **Companions:** recruit four distinct candidates as available, including a rescued lantern keeper. Recruitment is one-time and costs gold; recruits are level-capped against active party strength and reached floors. Swap a reserve member for one of four active heroes in town; the outgoing hero retains all gear, learned spells, progression, HP and MP. Reserve heroes do not gain XP or recover automatically. Recruit progression, reserve, contracts, stock and item ownership persist independently per named save.
- All changes are optional. No existing game progress is reset. Full human playthrough/late-floor economy and mobile layout testing remain pending.

### v2.3 atmosphere, bestiary and presentation

- **Bestiary (B)** or Quests → Bestiary records species encountered, floors, encounter counts and actual non-summoned kills, including partial fights before retreat. Unknown creatures remain undisclosed. It includes lore, damage affinities and counterplay; prior saved guardian victories are known without inventing encounter counts.
- Twenty distinct original vector creature illustrations (including every guardian), unique guardian encounter text, color-coded elemental damage overlays and short elemental sound effects. Torchlight tint varies by floor; shrine light and portal rings animate. No external asset dependencies were added.
- Six generated, non-musical ambient noise profiles reflect the floor; ambience fades away in town, combat, and background tabs. Settings (gear icon) persist separately from games: all-sound mute/volume, ambience, motion (system/reduced/full), combat animation speed and rendering quality. Reduced motion removes camera interpolation, bob, dust and shake; static target feedback remains.
- Renderer skips obscured dungeon views and caps resolution; automatic and performance modes render at about 30fps, detailed up to 60fps. Existing game rules, skills, treasure and encounter scaling are unchanged.
- **Verification:** 43 smoke-test groups; `node tests/sanctum-balance-sim.cjs --all` runs 216 seeded fully rested encounters across all six floors and three modes (215 wins; one Veteran Level 3 loss at level 6). Browser-tested settings, first-floor encounter art, retreat discovery, and bestiary at desktop and 390×844. Full expedition attrition, late-game human play and listening tests remain pending.

### v2.3.1 save, equipment and progression usability

- Named save field starts with a unique editable location/date/time suggestion. Both named saves and autosave show the actual saved dungeon viewpoint and explored minimap, reconstructed on demand from each snapshot (town saves show their dungeon return point). No thumbnail blobs are added to browser storage; older valid saves are supported.
- **Gear → Equip Best for Party** runs an optional one-time class/row-weighted equipment assignment with confirmation and a change summary. **Settings → Auto-equip best gear** (off by default) also runs on acquisition and active roster changes, including loot acquired in combat after it ends. All four active heroes share finite equipment stock; reserve ownership is untouched. Cursed gear is excluded, relic and Echo-set effects influence scoring, and HP/MP are only clamped, never restored. The algorithm is a heuristic, not a guarantee of perfect combat loadout. Manual equipment choices remain until an optimization is triggered; restoring a named game preserves its exact equipment.
- **Party → Skill Trees** has a collapsible guide, shared tiers 1–3 and 5, distinct purple/teal promotion branches (level 3 class choice, level 8 exclusive nodes), and explicit rank/level requirements. No added prerequisite chains.
- Skills and spells carry single-target, group-target or field icons plus explicit target labels in combat, spellbook, known skills, Academy and promotion previews. Actual spell targeting and costs are unchanged.

### v2.3.2 item rarity

- Common (gray), Uncommon (green), Rare (blue) and Epic (purple) are explicitly labeled in item and equipment interfaces, using existing catalog metadata. Values, drop chances and item ownership are unchanged. See the roadmap for planned v2.4–2.7.


### v2.4–2.7: expedition and endgame guide

- **Quests → Expedition log**: per-floor net resource use, camp availability, campaign review and achievements. Camp once per floor while standing on an up stair or shrine; costs one Health Potion and recovers conscious heroes' HP/MP. The inn remains full recovery at a depth-dependent price.
- **Gear**: pin individual equipment slots to keep auto-equip from replacing them. Filter the pack by type and rarity; sort by name, rarity or acquisition.
- **Party → Skill Trees / Spellbook**: advanced paths at level 8, Ascendant nodes and spell tier at 14, explicit prerequisite ranks. Up to two 90G training resets per hero in town; promotion and legacy skills/spells stay.
- **Oakhaven → Blacksmith**: salvage eligible ordinary gear, craft Tempered Guard, claim finite Legendary rewards from solved trials and puzzles. Claims persist in the save.
- **Level 6 victory**: choose Continue to the Archive of Lost Names to access optional Level 7 and Level 8. Older victory saves can resume. Defeat the Tide Archon and Heart of Glass; find clues to the optional Memory Prism. Returning to the previous floor uses the up stairs. After unlocking the archive, enter from Oakhaven or Malakor’s throne; press T anywhere on Level 7 for free town access and return to the same square. Other floors still require their town gate.
- **Oakhaven → Guild**: challenge rooms after guardian unlocks. First-clear rewards only. Repeating a challenge consumes resources without generating more loot or XP.
- **Victory → New Game+**: a separate completed-campaign checkpoint and new named game are created. Keep hero names/classes/rows/difficulty, reset level, gear, quest and map progress, gain 180G and an extra Health Potion. Original named saves are not changed.
- **Balance tests:** `node tests/sanctum-balance-sim.cjs --all` for 288 isolated scenarios, and `node tests/sanctum-balance-sim.cjs --all --expedition` for 144 four-fight series. These are heuristic simulations, not a substitute for a full manual playthrough.


### v3.1.3 — campaigns and highlights

- **Saved Games → Campaigns**: select The Fallen Crown (original), Archive of Lost Names (unlocks after defeating Malakor), or The Iron Oath (unlocks after defeating the Heart of Glass). Quick Start and Create Party both work. Starting a campaign archives the prior autosave as a named checkpoint; existing named saves remain. Unlocks persist in the browser and can also be recovered from completed game snapshots.
- The standalone Archive campaign starts four equipped level-12 heroes on Dungeon Level 7 with separate progress, two new story trials and their choices. It reuses Levels 7–8. Iron Oath reuses the original maps at forced Veteran difficulty and requires manual combat throughout.
- **Auto-Fight**: ordinary encounters only. Guardians, boss species, event/NPC fights, quest and exploration trials, and guild challenges are manual, including the F shortcut.
- **Greater Mana Potion**: restores up to 80 MP to one chosen living ally; 70G in town, also available by brewing (2 Rune Dust + 30G), certain traveling merchants and loot.
- **Campaign review → Campaign bests**: highest-ranked found item (rarity then base price), learned spell (unlock level then MP), strongest full hit, largest effective HP/MP recovery to one target. These records are per-save and begin in v3.1.3; old unrecorded achievements are not fabricated.
- The alternate campaign difficulty and equipment economy still require full end-to-end playtesting.


### v3.2 — engineering foundation

- Saved Games shows a separately stored **Previous autosave · recovery** when one exists. Restore explicitly; no silent rollback. Named saves remain independent. Unversioned and schema 0 snapshots are accepted, current schema 1 is recorded, and unsupported future formats are rejected. Storage limits may prevent a new recovery copy.
- Settings → Renderer diagnostics reports rolling draw-time mean and p95 for up to 120 frames. Timings stay in the current session. Dialogs pause exploration rendering.
- Run `SANCTUM_AUDIT=1 node tests/sanctum-smoke.test.cjs` to print the 24-category seeded economy audit. See [PLAYTEST.md](PLAYTEST.md) for scope, findings and remaining checks.

### v3.3 — Sunken Crypt showcase

- Existing Level 1 geography is unchanged, but six named visual regions have distinct structural masonry, wall niches, pilasters, ceremonial fabric, sconces, subdued lighting, wet floor detail and a readable one-headed compass.
- Opened doors animate briefly; recovered chests remain physically open. Normal exploration, equipment, map and save behavior is retained. New treasure glint, elemental combat feedback and guardian entrance honor reduced motion.
- The Watch Bell and Sealed Ossuary are optional authored encounters; safe and combat branches are one-time, and challenge battles are manual. Helping Ilyra gives each living hero 25% mitigation on the first incoming hit in the Crypt Warden encounter.
- Oakhaven services have distinct service headers and descriptions; procedural Level 1 footsteps, creaks and impacts use filtered noise, while ambience responds to encounter pressure. No new soundtrack.
- Full manual start-to-finish expedition playtests, cross-device performance, and asset rollout to Levels 2–8 remain future work.

Latest v3.7.2: depth-scaled ordinary gold, 30% resale, level-scaled Inn and revival, premium gear/charm pricing, shared limited scroll stock and one paid advanced lesson per eligible caster. Existing saved gold is unchanged.

Latest v3.8.0: eight material atlas tiles and regional visual profiles, nine painted NPC/contact illustrations, Oakhaven background, campaign-wide battle entrances and guardian introductions, floor-specific environmental sound. Existing terrain, encounters and save schema are preserved. See [ART-DIRECTION.md](ART-DIRECTION.md) for asset provenance and maintenance.

Latest v3.8.1: damaging single-target scrolls automatically cast on a sole enemy and support clicking enemy cards or numbered controls for multiple enemies. Dedicated companion tabs are hidden; existing reserve heroes remain accessible through the Guildhall.

Latest v3.9.0: browser-local remappable exploration keys, readable text/contrast settings, modal keyboard focus, responsive layouts, accessible targeting and an eight-floor integration playtest. Forward movement selects a door when a contextual clue overlaps it. Late ordinary-gold rates reduced; existing balances are retained. See [PLAYTEST.md](PLAYTEST.md).

Latest v4.0.0: Expedition Field Guide on the title screen and in Settings, safer startup controls, release checklist and campaign verification. See [RELEASE-CHECKLIST.md](RELEASE-CHECKLIST.md) for remaining human and device QA. Existing save schema remains unchanged.


**v4.1.0**: eight original two-path talent trees, one purchase per talent, exclusive technique evolutions, visible prerequisites and free per-hero legacy conversion. See [SKILL-TREES.md](SKILL-TREES.md) for player and maintenance guidance.

Latest **v4.1.1**: dungeon Space/Enter interaction no longer activates a stale focused toolbar button after dismissing a dialog. Deliberate Tab navigation and native form controls remain accessible.
