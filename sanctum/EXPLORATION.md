# Hidden chambers and the heritage economy
v3.7.0 · December 30, 2026

## Exploring
Every dungeon level contains a hidden chamber, a matching inscription and a concealed seal. Read the inscription, identify the three correct symbols, press them in sequence and release the seal. An incorrect sequence drains a little mana and resets; it cannot permanently lock the party out. No waypoint, auto-navigation or movement XP is added. The northern recess in Level 1 is a single opened wall cell; the other seven chambers occupy two wall cells. All entrances connect to an existing accessible corridor and are optional. Level 4, Level 6 and Level 8 caches require special manual battles; the other caches can be opened without combat. None change guardian progress.

| Level | Vault | Reward beyond fragment and gold |
|---|---|---|
| 1 | Tidekeeper’s Niche | Scroll of Sanctuary |
| 2 | Kilnwright’s Refuge | Sealed Ash Relic |
| 3 | Glassmaker’s Studio | Sealed Mirror Relic |
| 4 | Quartermaster’s Strongroom | Greater Health Tonic |
| 5 | Lanternless Sanctuary | Sealed Eclipse Relic |
| 6 | Refusal Chamber | Scroll of Rebirth |
| 7 | Saltbound Depository | Sealed Arcane Scroll |
| 8 | Fractured Observatory | Scroll of Falling Stars |

Scout detection, Reveal Secrets and Lantern of Truth continue to reveal concealed features. Approach a seal to discover it with any party. Optional paid research in the Inn gives its broad location and the inscription region, not an automatic route or revealed fog. Recorded clues and known-vault progress appear in Exploration & Map Notes.

## Crafting and merchants
One Heritage Fragment per cache. Six designs cost nine fragments combined; the main campaign can recover eight, and the standalone Archive can recover two. Choose which equipment suits the party. Rune Dust and gold are also required.

- Pilgrim’s Aegis: balanced offhand defense.
- Cinderweave Robe: magical resistance and spell power.
- Glassmaker’s Lens: nearby concealed-feature detection and agility.
- Warden’s Medallion: HP and resistance in exchange for speed.
- Windrunner Band: speed and evasion.
- Memory Focus: spell power and mana capacity.

The Forge allows each design to be made once per expedition. Finite fragments and gear require confirmation to sell; workshop equipment cannot be salvaged. Standard runes or premium charms remain available where supported by the item slot.

Oakhaven’s existing wares remain available. The merchant gains additional rare one-copy equipment as campaign depth increases, and premium single-use scrolls have cumulative allowances that expand at deeper levels. Returning to town or resting does not replenish those allowances. Alchemy supports one or three potions per craft.

## Maintenance
- Stable vault IDs are prefixed with vault37_. The existing exploration.seen and exploration.done maps hold discovery and completion; applyExplorationLayout derives openings from resolved seals.
- A symbol selection is transient, bound to the current snapshot and active modal. Validate the exact location, clue and order before completing the seal. Wrong attempts reset only the selection and drain a small amount of MP.
- Use existing special exploration trial pipeline. Do not set guardianFloor or enable auto-fight. Credit loot once on victory.
- Heritage gear is defined before rune/charms generation. Unique recipes use build claims and validate the pack, floor, cost and confirmation before mutation.
- Store bounded optional research and supply purchases within town; no change to save schema. Never mutate immutable base maps or replace existing quest, contact, treasure, guardian or stair cells.
- The small chambers reuse the existing renderer with new carved fixtures and masonry frames. Larger bespoke spaces and audiovisual environments remain future work (v3.8). Full campaign economy calibration remains pending.
