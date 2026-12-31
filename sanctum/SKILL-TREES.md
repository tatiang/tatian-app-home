# Skill trees — v4.1

Each class has two independent, connected paths. Every node costs **one SP**. No repeatable ranks. Select a node to see its effect, the actual requirements, and what it opens next. Available talents glow; learned talents display a check, locked ones a lock, and an unavailable alternative a cross.

| Class | Path A | Path B |
| --- | --- | --- |
| Fighter | Warfare | Guardianship |
| Rogue | Shadowcraft | Sabotage |
| Cleric | Divine Grace | Divine Judgment |
| Mage | Elemental Magic | Arcane Manipulation |
| Ranger | Marksmanship | Survival & Hunting |
| Warden | Bulwark | Nature & Runes |
| Duelist | Blade Mastery | Evasion & Counterattack |
| Shaman | Stormcraft | Spirit Magic |

## Progression

Both paths share the same rhythm, with distinct techniques and perks. Level 1 foundation → Level 3 technique → Level 5 exclusive evolution → Level 6 support → Level 8 tactics → Level 10 second technique → Level 12 mastery → Level 15 signature → Level 18 apex. You can buy across paths, and either evolution satisfies the next talent's prerequisite. Twenty visible nodes per class, eighteen purchasable. Character levels and SP are separate requirements. The normal spellbook and class promotions remain separate.

Example: Mage learns Arcane Focus, then Flame Bolt. At Level 5, Searing Bolt makes it a single-target burn spell; Splintering Flame turns it into group damage with a higher MP cost. Combat and spellbook show the evolved technique, not two additional actions. 

## Existing characters

Open Party & Gear → Skill Trees, select a hero, then choose **Convert to new skill tree · Free**. The preview states the refund before confirmation. Existing unspent SP and refundable points are combined; class, promotion, XP, gear, spells learned outside the tree, and campaign progress are unchanged. Recorded tree-earned skills and original passive bonuses are removed. Old untracked techniques are retained and their spent points are not refunded to avoid granting the same reward twice. HP/MP are capped to the new maxima. Named saves remain unchanged until explicitly overwritten; the autosave reflects conversion. Conversion is per character, outside combat; it does not consume the normal Guild retraining allowance. A normal Guild retrain costs 90G and has the existing two-use limit.

## Source & verification

- `js/skill-tree-v41.js` declares the graph, technique clones, variants, perks, conversion and presentation.
- `treeVersion41=1` distinguishes new characters; old saves keep the original rules until opted in. Normalize imported new characters in dependency order; rebuild owned tree-only technique IDs, reject conflicting evolution choices.
- `heroSkill41(hero,id)` resolves an evolution without mutating a global skill or changing its ID. All casting and auto-fight paths must use this character-specific view.
- The passive perk hooks cover attack, incoming damage, healing, recovery, consumables, scouting, patrols and battle opening. Multiplier stacking is capped; camp recovery is not cumulative.
- New tests: `node tests/sanctum-talents41.test.cjs`. Campaign gate: `node tests/sanctum-campaign-sim.cjs story classic 391` and `node tests/sanctum-campaign-sim.cjs adventurer expanded 392`.
- The legacy smoke suite explicitly exercises the old progression. The v4.1 suite and campaign runner restore the actual new-character default.
