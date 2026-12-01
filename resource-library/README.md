# resource-library

A persistent, reusable, agent-readable library of design, UI/UX and web-development resources collected from public posts, plus original implementations and a live visual catalog. It lives **outside your projects** and never touches them.

> Current content: 9 analysed X posts → **94 catalog entries** (2 palettes / 10 color ramps, 20 fonts, 6 pairings, 14 original motion/interaction recipes, 2 UI components, 1 design system, 21 open-source libraries, 7 UI kits, 4 websites, 3 design tools, 4 tools/skills). See `documentation/REPORT.md` for the full report.

## Quick start
```bash
node tools/build.mjs          # regenerate registry.json, design tokens, catalog data
node tools/test.mjs           # 1,800+ static checks (palette integrity, WCAG contrast, licenses, registry, Style Dictionary output)
node tools/browser-test.cjs   # 39 Chromium checks of the catalog + every live demo (needs Playwright)
node tools/lookup.mjs --q tabs
open catalog/index.html       # or serve statically: python3 -m http.server -d . 8080
```

## Layout
| Path | What |
|---|---|
| `registry.json` | **Catalog of everything** (id, type, category, tags, deps, files, license, usage, status…). Generated. |
| `AGENTS.md` | Instructions for AI agents - read first. |
| `colors/` | Palette sources (`volkan-clean-palette.json`, `arklink-palette.json`). |
| `typography/` | `fonts.json` (20 fonts + pairings). |
| `design-tokens/` | Generated `tokens.css` (light/dark), `fonts.css`, `tokens.json`, `tokens.dtcg.json` (strict DTCG), `tailwind.preset.cjs`, computed `palettes.generated.json`, `dist/sd/` (Style Dictionary CSS/SCSS/JS); hand-written `semantic.json`. |
| `animations/` | 14 **original** motion/interaction recipes (`recipe.css`, `recipe.js`, `demo.html`) + `recipes.json`. |
| `ui-components/` | `color-ramp-card`, `font-specimen-card`. |
| `systems/` | Design-system notes (the system itself = `design-tokens/`). |
| `integrations/` | `external.json` - third-party libraries, UI kits, sites, tools (referenced, not vendored); `style-dictionary/` - tested config that builds the tokens into CSS/SCSS/JS. |
| `ai-skills/` | Agent skill for this library + references to external skills. |
| `sources/` | `publications.json` (what was analysed, access status, limits), `inbox.json` (queue for new links). |
| `catalog/` | Static web app: search, filters, live demos, palettes, font tester, favorites, light/dark, exports. |
| `examples/` | `landing.html` - a page built only from library resources. |
| `tools/` | `build.mjs`, `test.mjs`, `browser-test.cjs`, `lookup.mjs`, `color.mjs`. |
| `licenses/` | License summary per resource class. |
| `effects/ shaders/ 3d-models/ icons/ assets/ templates/` | Reserved - none of the 6 posts contained such resources (each has a README). |

## Use in another project (without copying everything)
```html
<link rel="stylesheet" href="/path/to/resource-library/design-tokens/tokens.css">
<link rel="stylesheet" href="/path/to/resource-library/design-tokens/fonts.css">   <!-- Google Fonts, display=swap -->
<html data-theme="light">  <!-- or "dark"; default follows prefers-color-scheme -->
```
Tailwind: `presets: [require('/path/to/resource-library/design-tokens/tailwind.preset.cjs')]`.
Motion: copy `animations/<name>/recipe.css` (+ `.js`) and the markup from `demo.html`.
Or ask your agent: *"use resource-library; apply `anim.tabs-sliding` to my pricing page"* (it reads `AGENTS.md`).

## Trust levels
`origin`: `original-implementation` (written here, MIT) · `transcribed-from-image` (facts read from a post's image and cross-checked) · `image-claim` (the post's author says so; not independently verified) · `third-party-reference` (linked, never vendored).
`status`: `ready` · `needs-setup` · `reference-only`.

## Adding links later (X, GitHub, YouTube, Instagram, Dribbble, Behance, CodePen, Figma, sites…)
Append a line to `sources/inbox.json` (or use **+ Add source** in the catalog) and ask your agent to "process the library inbox" - see `documentation/ADDING-SOURCES.md`.
