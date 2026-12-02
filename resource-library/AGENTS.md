# AGENTS.md - how an AI agent must use this library

You are working with `resource-library/`, a persistent, tool-agnostic catalog of design/UI/UX/web-dev resources. **Do not rely on chat memory - the files are the source of truth.** Start at `registry.json`.

## 0. Hard rules
1. **Never modify the user's existing projects unless they ask for it explicitly.** Copy library files *into* a project only when requested; never edit files inside this library while working on a project.
2. **Check `license`, `status`, `origin`, `verification` before using any entry** (see §3). Report what you used and under which license.
3. **Never use a font with `status: "reference-only"`** (proprietary brand fonts). Use its `free_alternative` instead.
4. **Do not vendor third-party code/assets** whose `origin` is `third-party-reference` (e.g. transitions.dev). Install via the entry's `install` command *in the target project*, after reading the source/license. Use the `anim.*` entries (original code) instead when no network/install is wanted.
5. **Security:** before running any `install` command, `npx`, script or installer from a resource, read its source first; never run installers that write to home/global config without the user's approval.
6. **Conditional licenses are not plain 'free'.** Read `license.notes` for classes `restricted`, `source-available`, `free-with-conditions`, `free+paid`, `mixed` and tell the user the condition (e.g. GSAP is free only if end users are not charged; Remotion needs a company license above 3 employees; Hunyuan3D does not apply in the EU/UK/South Korea; FLUX.1-dev weights are non-commercial; GPL/AGPL tools are copyleft). Tools that execute arbitrary code (e.g. `tool.blender-mcp`) need an explicit warning to the user.
7. Values with `verification: "transcribed-from-image"` are **transcribed**, not authoritative; they were pixel/OKLCH/contrast cross-checked (`tools/test.mjs`). Anything visual-only that a human estimated is labelled `estimate` in the entry notes.

## 1. Find resources
```bash
node tools/lookup.mjs --q "tabs"                              # text search
node tools/lookup.mjs --type animation --cost light           # only low-cost motion
node tools/lookup.mjs --type font --commercial --status ready # fonts safe for commercial use
node tools/lookup.mjs --id system.clean-product --deps        # entry + dependency tree
node tools/lookup.mjs --type animation --json                 # machine-readable
```
Or open `catalog/index.html` (static, works from `file://`) to preview live.

## 2. Map user requests to entries
| User says | Do |
|---|---|
| "use the palette from resource X / the 6th post" | `sources/publications.json` maps posts → resource ids. Palette ids: `palette.volkan-clean`, `palette.arklink`, `palette.abu-gradients`, `palette.yassine-gradients`, `palette.damini-font-color`. Link `design-tokens/tokens.css`, use `var(--v-<ramp>-<step>)` or semantic `var(--bg/--ink/--accent…)`. |
| "implement animation Y" | `anim.*`: copy `animations/<folder>/recipe.css` (+`recipe.js`), markup from `demo.html`. All honor `prefers-reduced-motion`. |
| "use typography combination Z" | `pair.*` entries → `dependencies` are font ids → `install` snippets. Link `design-tokens/fonts.css` or import only needed families. |
| "a live gradient on a weak phone" | `shader.fluid-gradient`: set `quality` 0.3-0.5, `fps` 24-30; it pauses offscreen, draws 1 frame with reduced motion and falls back to CSS without WebGL. Prefer `fx.mesh-gradient` with `data-static` when WebGL is not wanted. |
| "data-viz / accessible gradients" | `palette.scientific-colormaps` (`--cm-*`): CVD-safe maps; avoid Turbo (rainbow) for accessibility. |
| "a gradient / halftone / mesh background" | `gradient.abu.*`, `fx.mesh-gradient`, `fx.halftone` (original code; the 20 third-party halftone images are NOT in the library). |
| "professional landing page" | `system.clean-product` (+ `examples/landing.html` as reference implementation). |
| "only low-end-device-friendly animations" | `--cost light` and `mobile_ok: true`; avoid `moderate`/`heavy` (e.g. `anim.card-tilt` is `moderate`; it disables itself on touch). Skip blur-heavy recipes on weak GPUs (`modal-scale`, `text-swap`, `number-roll` use blur). |
| "need a table/form/editor/carousel/drawer/charts…" | `node tools/lookup.mjs --type library --q table` etc. Third-party `lib.*` entries: install in the target project with the entry's `install` (read the package first); check `status`, license and `alternative_to`. |
| "audit my UI for generic AI look" | `tool.unslop-anything` (MIT). Detector is read-only: `npx unslop-anything detect <path> --platform web`. |
| "redesign my project with the library" | Ask for scope, read project first, then propose tokens + fonts + recipes; apply only after confirmation. |

## 3. Per-entry checklist (do before implementing)
- `status`: `ready` (use now) · `needs-setup` (extra install/account) · `reference-only` (do not use directly).
- `license.commercial_use`: `true` / `false` / `null` (unknown → ask the user). `license.class`: `open-source`, `free-commercial` (e.g. ITF FFL - link, don't redistribute files), `free+paid`, `proprietary`, `unspecified`.
- `dependencies`: resolve recursively (`lookup --deps`) and make sure every one is usable.
- `cost_class`: `light` / `moderate` / `heavy`. `reduced_motion: true` means the recipe has a media-query fallback - keep it.
- `files`: paths relative to this folder. Third-party entries have none on purpose.

## 4. Verify what you build
- Run `node tools/test.mjs` (static) and `node tools/browser-test.cjs` (Chromium, if Playwright available) after changing the library.
- In target projects: open the page, exercise the interaction, check console errors, check mobile width and `prefers-reduced-motion`.
- Never report a feature as done without running it.

## 5. Add new resources / links
Follow `documentation/ADDING-SOURCES.md`: investigate → extract → verify → implement (original code if source is not permissively licensed) → add data files → `node tools/build.mjs` → `node tools/test.mjs` → update `sources/publications.json`. **Avoid duplicates:** run `lookup --q <name>` and compare `source.post`, repo and hex values before adding. Never delete existing entries; deprecate with `status: "deprecated"` + `notes`.

## 6. Conventions
- `registry.json`, `design-tokens/{tokens.css,tokens.json,palettes.generated.json,fonts.css,tailwind.preset.cjs}` and `catalog/data.js` are **generated** - edit the sources (`colors/`, `typography/`, `animations/`, `ui-components/`, `integrations/external.json`, `design-tokens/semantic.json`) and rebuild.
- IDs: `palette.*`, `color.<palette>.<ramp>`, `gradient.*`, `font.*`, `pair.*`, `anim.*`, `fx.*`, `shader.*`, `app.*`, `prompt-pack.*`, `ui.*`, `system.*`, `tool.*`, `ai-skill.*`, `lib.*` (npm libraries), `kit.*` (UI kits), `site.*`, `model.*` (AI models), `asset.*`.
- **Language:** every entry has `i18n.pt` (description, applications, notes, license_notes). New entries MUST add a PT translation in `i18n/pt.json` (generated entries use templates in `tools/build.mjs`); tests fail otherwise. Portuguese guide: `AGENTS.pt-BR.md`.
- **Agent skills (`ai-skill.*` from third parties) are instructions that run with the agent's permissions:** read the skill's SKILL.md and scripts before installing, never install without the user's go-ahead, and warn about the LEGAL note of `ai-skill.website-cloner` (cloning others' sites).
- **Tools that scrape, message or profile people (e.g. `app.garimpo`: Google Maps scraping + cold WhatsApp outreach + AI replies) must never be installed or run unless the user explicitly asks, and only after you have shown them the legal/ToS risks in `license.notes` (platform terms, anti-spam rules, LGPD/GDPR consent, unofficial WhatsApp clients).** Do not use them to contact people who have not opted in.
- **`restricted` / noncommercial licenses are blockers for commercial work** (e.g. `ai-skill.onetake` = PolyForm Noncommercial): stop and ask before using them for a client or a business.
- **Tools that handle credentials or tax/financial documents (e.g. `app.nota-aberta`: A1 digital certificate, real invoices) must never be run against real data without the user's explicit request; copyleft licenses such as AGPL-3.0 (`app.nota-aberta`) oblige you to publish source if you offer the program as a service - tell the user before reusing it.**
- Auto-installing skills (`ai-skill.find-skills`, `tool.skills-cli`) is a supply-chain risk: never let an agent install a skill without the user approving that specific skill.
- Before adding a ramp, check duplicates: several ramps in the posts are identical to Tailwind CSS defaults (sky/teal/indigo/slate) or to an existing library ramp - reference those instead.
- `alternative_to`: an original recipe that can replace a heavy library (e.g. `anim.bottom-sheet` → `lib.vaul`, `anim.scroll-snap-carousel` → `lib.swiper`). **Prefer the original alternative for low-end devices or when the user wants zero dependencies.**
- `cost_basis: estimate` on libraries: sizes come from npm metadata, not a real bundle measurement - measure in the target project before promising performance.
- Paid tiers: entries with `pricing: freemium|paid` list prices as printed on the vendor page at `verified` date; re-check before quoting.
- No runtime dependencies. Node ≥ 18.
