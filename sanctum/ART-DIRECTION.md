# Sanctum v3.8 — art direction
Original generated art for Sanctum of the Fallen Crown. No existing game art was used as reference or reproduced. Files are browser-ready WebP assets; preserve the atlas grid and transparency when replacing them.

| Asset | Creative brief | Integration |
|---|---|---|
| `assets/oakhaven-v38.webp` | Wide cinematic dark-fantasy Oakhaven town square at dusk, warm lantern-lit medieval stone and timber architecture, atmospheric mist, no text or UI. | Title and town backdrops with dark overlays for readable UI. |
| `assets/contacts-v38.webp` | 3×3 transparent atlas of nine isolated painted dark-fantasy NPCs: merchant, guard, spirit, injured traveler, stranger, envoy, prisoner, scout, veteran. No labels, no shared background, each cell contains one figure. | Row-major fixed contact atlas; first-person scene and contact dialogue. |
| `assets/dungeon-materials-v38.webp` | 4×2 grid of front-on dark fantasy masonry material swatches: weathered limestone, rust brick, veined marble, riveted iron, basalt, gothic red stone, wet slate, amethyst crystal; no text or grid borders. | One 512px extracted tile per dungeon floor. Procedural accents and fallback retained. |

Existing original creature illustrations are retained. These compressed assets total approximately 600 KB; images load asynchronously. Presentation changes must not mutate the save or encounter RNG. Environmental audio is synthesized non-musical ambience and foley, and respects audio controls. Full-campaign visual and listening QA is still pending.
