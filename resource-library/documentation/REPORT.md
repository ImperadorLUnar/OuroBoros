# Report - first run (2026-12-01)

## Numbers
| | |
|---|---|
| Posts analysed | **6 of 6** accessible (text, media, metadata) |
| Resources identified in the posts | 2 palettes (10 + 9 named color ramps), 16 typefaces (+4 free stand-ins named by the author), 4 tools/skills (transitions.dev + its skill, unslop-anything, rust-anything mention), 48+ transitions (as one collection) |
| Catalog entries | **57** (`registry.json`) |
| Implemented by this library | 12 motion recipes, 2 UI components, 1 design system (tokens, light/dark, Tailwind preset), 6 font pairings, catalog app, tooling |
| Ready for immediate use (`status: ready`) | **46** |
| Need extra setup (`needs-setup`) | 2 - transitions.dev library/skill (npm CLI; Pro is paid) |
| Reference-only (not usable directly) | 9 - 8 proprietary brand fonts + rust-anything (not investigated) |
| Free / paid | 46 free · 8 proprietary fonts · 1 freemium (transitions.dev: free tier + Pro $12/mo or $149 lifetime, as printed on the pricing page) · 1 unknown |
| License restrictions | ITF FFL fonts (General Sans, Satoshi): link only, no redistribution · transitions.dev: no redistribution as a competing library, Business plan for company use of Pro · palettes: no license stated (colors are facts; keep attribution; Arklink brand not to be imitated) |
| Could not be accessed | Replies/comments under each post (mirror gives counts only) · transitions.dev demo video frames (not decoded) · transitions.dev Pro recipes (paid) · rust-anything (not investigated) |

## Tests run (all passing at the time of writing)
- `tools/test.mjs` - **992 checks**: 10 Volkan ramps strictly monotonic in lightness; base OKLCH and contrast-on-white match the numbers **printed in the images** (this independently validates the transcription); Arklink named colors equal their ramp steps; semantic role pairs meet WCAG (ink 7:1 on bg/surface, muted 4.5:1, accent text 4.5:1, status colors 3:1, both themes); registry unique ids, files exist, dependencies resolve, proprietary fonts are `reference-only`, no third-party file vendored, every recipe has `prefers-reduced-motion`; build is idempotent.
- Pixel cross-check of every Volkan swatch vs. the image (max deviation 2/255, JPEG noise).
- `tools/browser-test.cjs` - **35 Chromium checks**: all 57 cards render; search, facets, reset, favorites (persisted across reload), theme; all 57 detail drawers open; each of the 12 recipes exercised (tab indicator moves, toast shows, dropdown opens/closes with Escape, native dialog opens/closes, toggle, accordion height, shimmer animates, shake sets aria-invalid, SVG check draws, digits roll, text swaps, tilt follows pointer); both components render; font tester; reduced-motion disables shimmer; 360px mobile with no horizontal scroll; no page errors.
- `examples/landing.html` run end-to-end in Chromium (tabs → price change, accordion, dark switch, toast, fonts resolved to Instrument Serif/Inter, no errors).
- `unslop-anything` detector (MIT; source reviewed first - uses only fs/path/url) run on the library's web code: it found one real accessibility problem (input without label in a demo) - fixed. Remaining: 1 minor (`glass-everywhere`, a deliberate backdrop blur in the modal) and 5 minor style notes (tracked-caps labels) accepted.

## Limits and honesty notes
- Colors/fonts come from **images**: hex values were transcribed and cross-validated (above). Font *brand attributions* (e.g. "Cursor uses Cursor Gothic") are the post author's claims and were not independently verified.
- Card backgrounds in @athrix_codes' font cards match the Volkan palette bases - this is an **estimate** that they share a design system.
- Not run on purpose: `npx unslop-anything` / `npx skills add …` installers (they write into agent config folders); detector was run directly from a read-only clone.
- Performance: all recipes are `light` except `anim.card-tilt` (`moderate`, compositor-only; disabled on touch and reduced motion). Blur-based recipes (modal, text-swap, number-roll) can be dropped on very weak GPUs - the CSS has simple fallbacks via `prefers-reduced-motion`.
