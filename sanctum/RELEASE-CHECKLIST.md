# Sanctum v4.0 release checklist

The campaign scope is six primary levels and a two-level optional Archive. The release is an original indie browser RPG, not a claim of AAA production quality.

## Verified automated gates
- [x] Two distinct four-character parties completed Levels 1–8 with actual game combat and progression (see PLAYTEST.md).
- [x] 16 named-save round trips at guardian boundaries; legacy save migration, backup and independent saves covered by regression suite.
- [x] Optional clue/door interaction no longer blocks mandatory movement.
- [x] Manual-only guardian restrictions and exclusive ally/enemy targeting.
- [x] Existing map topology and optional secret reachability.
- [x] Desktop browser settings and keyboard navigation; 390×844 responsive browser check for navigation, settings and saved games.

- [x] Field Guide opens at title and in game, responsive chapters and remapped key labels verified in browser.
- [x] 127 regression groups passed after guide/startup changes.

## Follow-up verification
- [ ] Human, unassisted start-to-finish playthrough with narrative choices, alternate builds, scroll and gear use.
- [ ] Complete Veteran and standalone Iron Oath campaign, without test-only controller.
- [ ] Physical mobile/tablet, Safari, VoiceOver and other assistive-technology checks.
- [ ] Listen to environmental sound, verify relative cue volumes.
- [ ] Capture representative hardware render times and compare p95 thresholds.

Development and handoff: README.md, CLAUDE.md, ART-DIRECTION.md, NARRATIVE.md, EXPLORATION.md, ROADMAP.md, PLAYTEST.md. Run `node tests/sanctum-smoke.test.cjs`, then `node tests/sanctum-campaign-sim.cjs story classic 391` and `node tests/sanctum-campaign-sim.cjs adventurer expanded 392`. Keep the existing localStorage keys and save schema stable. Original assets can be replaced only with matching visual/size conventions and valid fallbacks.
