# resource-library

A persistent, reusable, agent-readable library of design, UI/UX and web-development resources collected from public posts, plus original implementations and a live visual catalog. It lives **outside your projects** and never touches them.

> Current content: 32 analysed sources: X posts and two GitHub repositories given by the user (inspected read-only) → **254 catalog entries** (9 palettes / 43 color ramps / 30 gradients, 34 fonts, 8 pairings, 15 animation recipes + 3 effects + 1 WebGL shader (all original), 2 UI components, 1 design system, plus third-party libraries, UI kits, agent skills, apps, sites, tools and AI models that are referenced, not copied). See `documentation/REPORT.md`. **Português:** [README.pt-BR.md](README.pt-BR.md).

## Language (EN / PT-BR)
The catalog has an **EN | PT** switch in the header (remembered in the browser; `catalog/index.html?lang=pt` forces Portuguese). The UI and **all 254 descriptions, applications and license notes** are translated. `registry.json` keeps English as the main text and Portuguese in each entry's `i18n.pt`; the source of manual translations is `i18n/pt.json` (tests fail if an entry lacks a translation). CLI: `node tools/lookup.mjs --q tabs --lang pt`. Docs in Portuguese: `README.pt-BR.md`, `AGENTS.pt-BR.md`, `documentation/ADDING-SOURCES.pt-BR.md`.

## Quick start
```bash
node tools/build.mjs          # regenerate registry.json, design tokens, catalog data
node tools/test.mjs           # 8,100+ static checks
node tools/browser-test.cjs   # 82 Chromium checks: catalog, every live demo (incl. the WebGL shader), EN/PT switch (needs Playwright)
node tools/lookup.mjs --q tabs
open catalog/index.html       # or serve statically: python3 -m http.server -d . 8080
```

## Layout
| Path | What |
|---|---|
| `registry.json` | **Catalog of everything** (id, type, category, tags, deps, files, license, usage, status…). Generated. |
| `AGENTS.md` | Instructions for AI agents - read first. |
| `colors/` | Palette sources: Volkan, Arklink, abu gradients, Yassine ramps, Damini font+color pairs, scientific colormaps, metal gradients, MONABLIZUIUX ramps. |
| `typography/` | `fonts.json` (32 fonts + pairings). |
| `design-tokens/` | Generated `tokens.css` (light/dark), `fonts.css`, `tokens.json`, `tokens.dtcg.json` (strict DTCG), `tailwind.preset.cjs`, computed `palettes.generated.json`, `dist/sd/` (Style Dictionary CSS/SCSS/JS); hand-written `semantic.json`. |
| `effects/` | 2 **original** effects: `halftone` (canvas + CSS), `mesh-gradient`. |
| `animations/` | 14 **original** motion/interaction recipes (`recipe.css`, `recipe.js`, `demo.html`) + `recipes.json`. |
| `ui-components/` | `color-ramp-card`, `font-specimen-card`. |
| `systems/` | Design-system notes (the system itself = `design-tokens/`). |
| `integrations/` | `external.json` - third-party libraries, UI kits, sites, tools, AI models (referenced, not vendored); `style-dictionary/` - tested config that builds the tokens into CSS/SCSS/JS. |
| `ai-skills/` | Agent skill for this library + references to external skills. |
| `sources/` | `publications.json` (what was analysed, access status, limits), `inbox.json` (queue for new links). |
| `catalog/` | Static web app: search, filters, live demos, palettes, font tester, favorites, light/dark, exports. |
| `examples/` | `landing.html` - a page built only from library resources. |
| `tools/` | `build.mjs`, `test.mjs`, `browser-test.cjs`, `lookup.mjs`, `verify-swatches.py`, `color.mjs`. |
| `licenses/` | License summary per resource class. |
| `i18n/` | `pt.json` - Portuguese translations of registry entries. |
| `shaders/` | 1 **original** WebGL shader: `fluid-gradient` (low-power friendly). |
| `3d-models/ icons/ assets/ templates/` | Reserved - no original resources of these kinds yet (third-party ones are only referenced in the registry). |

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
