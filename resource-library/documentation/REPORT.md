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


---

# Run 2 - 2026-12-01 (3 new posts + 1 duplicate)

## Input
| Link | Result |
|---|---|
| @neropursue `2127675648852291600` | Analysed - 8 sites (7 new + transitions.dev, already catalogued; the post is now also cited there) |
| @e1genqq `2127528652258820434` | Analysed - 21 GitHub repos |
| @viktoroddy `2127568531659330044` | Analysed - 7 sites (Fontshare already referenced; now has its own entry) |
| @0xKaveh `2127621414236692902` | **Duplicate** of a run-1 post (same status id, different tracking query) - skipped, recorded in `sources/publications.json → duplicates` |

## Numbers (cumulative)
- Posts analysed: **9** (3 new). Registry: **94 entries** (was 57): +21 libraries, +7 UI kits, +4 websites, +3 design tools, +2 original recipes.
- Status: 49 ready · 36 needs-setup (install in a target project) · 9 reference-only.
- Pricing: 71 free · 10 freemium · 2 paid · 8 proprietary fonts · 1 free+paid skill · 2 unknown.
- New in this run (35): 23 free (MIT/Apache/BSD npm libs and free kits) · 9 freemium (open-core kits with paid Pro) · 2 paid (MotionSites, MotionSites Studio) · 1 unknown (Retouche pricing).
- License restrictions: Pro tiers of BoardUI/Arc UI/beUI/affectUI/Bencho/Kobra are **not** covered by their repos' MIT; MotionSites/60fps/Curated are proprietary reference only; Spline is a closed editor.

## Implemented and tested in this run
- **Style Dictionary integration** (`integrations/style-dictionary`): installed with `--ignore-scripts` in a scratch folder (no install scripts, checked on npm), built `tokens.dtcg.json` into CSS/SCSS/JS. **140 color tokens + 28 semantic roles: 0 mismatches** against `tokens.json`. Outputs committed under `design-tokens/dist/sd/`.
- **Lighthouse** (v13.6, Apache-2.0) executed against the catalog served locally. First pass (mobile): perf 96 · a11y 98 · best-practices 96 · SEO 100; desktop 100/98/96/100. Findings fixed: favorite control was nested inside the card button (restructured as sibling buttons), heading order, missing favicon, font `@import` waterfall (now `<link>` + preconnect, guarded by a drift test). Final mobile: **perf 96 · a11y 100 · best-practices 100 · SEO 100** (FCP/LCP 2.3 s on Lighthouse's simulated slow 4G, TBT 0 ms, CLS 0.009; 295 KiB transferred).
- **Two original lightweight alternatives** to libraries cited in the posts: `anim.bottom-sheet` (vs Vaul; native `<dialog>`, ~1 KB JS, drag-to-dismiss) and `anim.scroll-snap-carousel` (vs Swiper; CSS scroll-snap + dots). Both honor `prefers-reduced-motion`.
- Catalog: new types (library, ui-kit, website, design-tool), pricing badge on cards, accessibility fixes.

## Tests (all passing)
`tools/test.mjs` **1,819 checks** (new: Style Dictionary output vs source, alternative_to references, third-party entries must record license/pricing/verification and `free+paid` may not say `free`, catalog font URL = `fonts.css`). `tools/browser-test.cjs` **39 checks** (new: bottom sheet opens and is dismissed by a real mouse drag; carousel dots sync after click). unslop detector on the new code: 4 minor notes (tracked-caps labels; carousel pagination dots are functional, not decorative).

## Not done / limits
- The 21 libraries and 13 sites were **catalogued from registry/site data, not installed and exercised** (except Style Dictionary and Lighthouse). GitHub API is blocked by the proxy: stars/issues/last-commit not read; npm metadata used instead.
- Library sizes in the registry are **estimates** from npm `unpackedSize`; real bundle cost depends on tree-shaking - measure in the target project.
- Base UI: npm name checked was `@base-ui-components/react` (1.0.0-rc.0, 2025-12); a newer package name may exist - verify when installing.
- Vendor claims on pricing were read from public pages on 2026-12-01 and may change. Prices for BoardUI Pro, Kobra Pro, beUI Pro, Bencho Pro, MotionSites Studio were not extracted.
- Videos in the 3 posts were not decoded; the X article quoted by @e1genqq is not readable via the mirror.
- No effects, shaders or 3D models were produced: the new posts only point to Spline (closed, paid-tier tool) - referenced, not reimplemented.


---

# Run 3 - 2026-12-01 (7 new posts + EN/PT language switch)

## Input (7 links, all new)
| Post | Content | Result |
|---|---|---|
| @UxDamini_ | 9 of 10 font + color cards | 9 ramps + 4 new fonts (Manrope, Space Grotesk, Plus Jakarta Sans, Sora) |
| @YassineZaanouni | 11 gradient palettes (mesh backgrounds) | 11 ramps + original `fx.mesh-gradient` |
| @abu_uiuxdesign | 10 gradients with HEX | 10 gradients (5 stops each) |
| @alimdesigner_ | 20 halftone California images | NOT downloaded (no license); original `fx.halftone`; reference entry `asset.halftone-california` |
| @maxinspo | 14 sites for design engineers | 13 new + affectUI (already known): libs (Anime.js, drei), kits (dithercn, React Bits, Aceternity, Magic UI), sites, tools |
| @Y0urDumble | 17 GitHub repos (motion/3D/AI/video) | 17 entries (5 libraries, 7 AI models, 5 tools) |
| @monokern | scenario-labs Blender plugin | 1 entry (GPL, paid service) |

## Numbers (cumulative)
- Posts analysed: **16**. Registry: **164 entries** (was 94): +70.
- Status: 91 ready · 63 needs-setup · 10 reference-only. Cost: 133 light · 14 moderate · 17 heavy (library costs are estimates).
- Pricing: 133 free · 16 freemium · 4 paid · 8 proprietary fonts · 2 unknown · 1 free+paid skill.
- Licenses worth a warning: GSAP (free only if end users are not charged), Remotion (company license above 3 employees), Hunyuan3D-2 (not valid in EU/UK/South Korea; >1M MAU), FLUX weights (dev = non-commercial), React Bits (Commons Clause), GPL/AGPL tools (ComfyUI, Blender MCP, Scenario plugin, Upscayl). Two tools are risky by nature and flagged in their entries: **Blender MCP** (runs arbitrary Python in Blender) and **yt-dlp** (downloading others' content). The post calling the 17 repos "free Claude skills" is inaccurate: they are ordinary repositories.

## Verification of the new colors
- `tools/verify-swatches.py` against the original images: **250 swatch values, 0 mismatches** (gradients: every stop found along the gradient incl. top/bottom; ramps: center of each of the 10 bands).
- OKLCH of the base step of all 20 Yassine/Damini ramps equals the value printed on the card (tolerance 0.4% L, 0.004 C, 3° H); lightness monotonic except 7 ramps that are multi-hue by design (flagged).
- Duplicates found: Damini **Glacier Sky / Sea Glass / Blue Hour / Obsidian Slate = Tailwind CSS default sky / teal / indigo / slate** (10/10 steps each, checked against tailwindcss 3.4.19); Damini **Cobalt Indigo = Volkan Indigo**. Registered with `equivalent_to`/notes instead of being treated as new palettes. Damini card 08 is missing from the post; the specimen text in the images is rendered in fallback fonts.
- Gradient stop positions are not printed in the posts: even spacing is an **estimate**.

## New original code
`fx.halftone` (canvas converter: any image/gradient → size-modulated dots; plus CSS-only fading dot screen) and `fx.mesh-gradient` (4-variable mesh via layered radial gradients, optional compositor-only drift, static mode, reduced-motion fallback). Both tested in Chromium (pixels change with dot size; mood switch; animation stops in static mode).

## Language: EN / PT-BR
- Catalog: EN | PT switch (header), persisted, `?lang=pt` override, `<html lang>` updated, search matches both languages. 100% of the 164 entries have PT description; applications count equals EN; notes and license notes translated; every filter value (type, status, license, cost, pricing, origin) has an EN and PT label.
- Docs: `README.pt-BR.md`, `AGENTS.pt-BR.md`, `documentation/ADDING-SOURCES.pt-BR.md`. CLI: `lookup --lang pt`.
- Tests enforce it: missing PT description, untranslated notes, identical EN/PT strings, key parity between EN and PT UI dictionaries, and missing docs all fail the suite.

## Tests (all passing)
`tools/test.mjs` **5,600+ checks**; `tools/browser-test.cjs` **63+ checks**, now including all 164 drawers opened in Portuguese, language persistence, PT search ('rampa coral'), PT security caveat text, new palettes and effects.

## Not done / limits
- Of the 18 repos and 13 sites only licenses/pricing/metadata were read; none installed or run (GPU models and Blender tools need hardware/accounts not available here).
- Only image 1 of the 20 halftone images was viewed; the claim in a reply that some show the US east coast is unverified.
- Videos in the posts were not decoded; replies/comments not readable via the mirror; Y0urDumble's quoted post was not analysed.
- The 8 role folders of the Scenario plugin shown in the post were not individually verified.
- Prices (Aceternity, 21st.dev, HorizonX, MotionSites…) were read from pages on 2026-12-01 and can change; some were not extractable.

## Performance note (run 3)
Adding 70 entries + Portuguese texts made the single `catalog/data.js` grow to 322 KB and the first Lighthouse pass dropped to **performance 87** (mobile). Fix: the payload is now split - `data.js` (135 KB: list fields, palettes, fonts), `data-detail.js` (212 KB: full entries + demo sources, loaded when the first detail drawer opens) and `data-pt.js` (51 KB, loaded only when Portuguese is active). Final mobile Lighthouse: **EN 97 / PT 96 performance, 100 accessibility, 100 best-practices, 100 SEO** (FCP 2.2-2.3 s on simulated slow 4G, TBT 0 ms, CLS ≤ 0.001). A test keeps `data.js` under 200 KB and verifies the three chunks stay consistent with `registry.json` (5,600+ static checks in total).


---

# Run 4 - 2026-12-02 (7 links: 6 new + 1 duplicate)

## Input
| Post | Content | Result |
|---|---|---|
| @BenjaminUIX | 10 Claude design skills (GitHub) | 10 `ai-skill.*` entries (8 MIT, 2 Apache-2.0); not installed |
| @GaoShanZkk | 5 sites (Refero Styles, Scrolltide, Scroll Shaders, CTA Gallery, Footer Design) | 5 `site.*` entries + original `shader.fluid-gradient` |
| @MONABLIZUIUX | "24 palettes" thread, 16 images | **13 unique ramps** registered; 1 image is a copy of @UxDamini_'s Sea Glass card and 2 are repeats (flagged, not counted) |
| @aecyydesign | "metal_gradient_library_2", 10 images | 10 metal gradients (4 stops each) |
| @double_burger_2 | 10 scientific colormaps | 10 gradients, verified against matplotlib/seaborn |
| @ftosol | 6 fonts of crypto brands | 8 font entries (4 paid/proprietary reference-only + 4 free OFL) |
| @RealMarvelX | same 7 sites as @viktoroddy | **duplicate**, skipped |

## Numbers (cumulative)
- Posts analysed: **22**. Registry: **225 entries** (was 164): +61.
- Status: 136 ready · 75 needs-setup · 14 reference-only. Cost: 189 light · 16 moderate · 20 heavy.
- New original code: **`shader.fluid-gradient`** (WebGL, ~3 KB, no dependencies). The `shaders/` folder is no longer empty.

## Verification
- **Pixel check:** `tools/verify-swatches.py` over all image sets: **420 swatch values, 0 mismatches** (new: metal gradients and MONABLIZUIUX bands).
- **Colormaps vs. official libraries:** 59 of 60 stops identical to matplotlib 3.11.2 / seaborn 0.13.2; the single difference was a misread of a low-resolution image (Crest 0%: read `A5CD98`, library `A5CD90`), fixed to the library value. 9 of 10 maps are drawn light→dark in the images, i.e. reversed relative to the libraries. OKLCH lightness of the end stops matches the printed values (tolerance 2.5).
- **Tailwind:** the base color of 10 of the 13 MONABLIZUIUX ramps equals a Tailwind CSS default shade (checked against tailwindcss 3.4.19); Ruby, Coral and Peach are custom; none of the complete ramps equals Tailwind's.
- **Printed RGB vs HEX** of every metal-gradient stop is asserted by `tools/test.mjs`.
- Licenses: seaborn BSD-3 confirmed from its LICENSE; **CC0 (matplotlib maps) and Apache-2.0 (Turbo) are only the labels printed in the post** - the CC0 text found in the matplotlib wheel belongs to a JS polyfill, not to the colormaps.

## Claims in the posts that did not hold up
- @MONABLIZUIUX promises 24 palettes: 13 unique were visible; a card is identical to another author's.
- @BenjaminUIX "ranked by GitHub stars": not verifiable (GitHub API blocked); @cathrynlavery's diagram-design says "45 editorial styles" in the post but the README now says 54 diagram types.
- @GaoShanZkk "2000+ styles" (Refero) was not found on the page; Scroll Shaders shows both 117 and 164 shader counts.

## Tests (all passing)
`tools/test.mjs` **7533 checks** (new: colormap OKLCH ends, metal RGB/HEX, MONABLIZUIUX ramps and Tailwind claims, paid fonts reference-only, SECURITY/LEGAL notes on skills, shader pauses offscreen and honours reduced motion); `tools/browser-test.cjs` **75 checks** (new: shader renders non-black pixels, changes with colors and quality, pauses; new palettes; `shader` filter). Lighthouse (mobile, simulated): **EN 95 / PT 94 performance, 100/100/100** after moving the computed rgb/hsl/oklch values out of the first-paint chunk (`data.js` 159 KB, `data-detail.js` 340 KB, `data-pt.js` 71 KB); performance is a little lower than in run 3 (97/96) because the grid now has 225 cards.

## Not done / limits
- The 10 skills and 5 sites were catalogued from LICENSE/README/homepage text only; SKILL.md files and scripts were **not read** and nothing was installed.
- Brand-font attributions (crypto brands) are the author's claims; brand palettes were read from small labels.
- Crest's low-resolution text and the Chinese captions on the colormap images were read approximately; only the short use hints are paraphrased.
- Tailwind equality checks were made with tailwindcss 3.4.19 in a scratch folder, not inside the library.
- The WebGL shader was tested in headless Chromium with software rendering (SwiftShader); real-GPU and mobile-browser behaviour was not tested.
- The other 11 of MONABLIZUIUX's 24 palettes are in thread replies that the public mirror does not return.


---

# Run 5 - 2026-12-02 (5 X links + 1 GitHub repository; 1 duplicate)

## Input
| Link | Result |
|---|---|
| @GaoShanZkk `2127793230221807797` | **Duplicate** (already analysed in run 4), skipped and recorded |
| @0xPromptz | 17 repos: 11 new (Sakuga VFX, line-art-animation, huashu-motion, cinetic, onetake, Lemo-Opuscar, mg-styles-15, Manim, Motion Canvas, HyperFrames, Remotion Skills); 6 already known (Lottie, GSAP, Motion, anime.js, Remotion, FFmpeg) only got an "also cited in" note |
| @RachidSettas | Find Skills (Vercel) + the `skills` CLI + skills.sh |
| @bilalgursen777 | Liquid Glass UI (React, WebGL2) |
| @mongarde_ + `github.com/matheusmongarde/garimpo` | the repository named in the user's list was cloned and inspected read-only (never executed): a prospecting + WhatsApp CRM system |

## Numbers (cumulative)
- Posts analysed: **26** (the garimpo repository is attached to @mongarde_'s post). Registry: **243 entries** (was 225): +18.
- Status: 139 ready · 90 needs-setup · 14 reference-only. Cost: 194 light · 19 moderate · 30 heavy.
- New original code: **`fx.glass-surface`** (CSS "liquid glass", opaque fallbacks for no `backdrop-filter`, `prefers-reduced-transparency` and more contrast) and **`anim.squash-press`** (squash & stretch with an impact ring).

## What needs your attention
- **onetake is NOT free for commercial use** (PolyForm Noncommercial 1.0.0; paid Pro for clients/businesses).
- **Lemo-Opuscar** has per-path licenses (code MIT, films CC BY, docs/prompts CC BY-NC) and excludes the "Clawd" character (Anthropic's), six voice tracks and third-party logos.
- **Garimpo** is MIT software, but it is built for cold outreach: it scrapes Google Maps with a browser (README mentions a captcha "warm-up"), can send WhatsApp through an unofficial client (Baileys), and one bundled skill tells the agent to write "like a real person typing on a phone". Spam rules, Google/WhatsApp terms and LGPD consent can apply. The library catalogs it as a reference and **does not run or recommend it for mass cold outreach**. No telemetry endpoint was seen; keys are stored AES-256-GCM encrypted; it ships blacklist/opt-out, pause, test mode and send limits. **CORRECTION (run 6):** this run-5 note wrongly said the @mongarde_ post called Garimpo "ZapFlow OS". The post is about **ZapFlow OS**, a different repository (see run 6); Garimpo v0.2.0 is a separate product by the same author. Its "toll" (follow on X etc.) is not a license term.
- **Find Skills**: the post's numbers match skills.sh (4.6M installs, 41.8K stars), but the page also shows a **Snyk "Warn"** the post does not mention, and a skill that installs other skills widens the supply-chain / prompt-injection surface.

## Verification
- Licenses read from each LICENSE file (13 repositories + garimpo); skills.sh page parsed for the Find Skills numbers and audits; garimpo grep for outbound hosts, `child_process`/`eval` and encryption (read-only).
- **Tests:** `tools/test.mjs` **8,154 checks** (new: onetake must stay restricted/non-commercial, Lemo's exclusions, garimpo warning keywords, Find Skills' Snyk warning, "also cited in" notes, duplicate recorded, glass/squash accessibility fallbacks); `tools/browser-test.cjs` **82 checks** (new: glass blur, refraction toggle, pointer highlight, squash press lifecycle, drawers show the garimpo and onetake warnings). Lighthouse mobile: **EN 94 / PT 94 performance, 100/100/100**; `data.js` is **171 KB**, close to the 200 KB limit enforced by a test - the next growth step needs paging or virtualised cards.

## Not done / limits
- Garimpo, the skills and the libraries were **not installed or run**; no scraping or messaging was performed.
- The post's link for garimpo (first comment) was not readable; the repository link came from your list.
- Skills' SKILL.md and scripts were not reviewed; stars/forks could not be read (GitHub API blocked); videos not decoded.
- The legal notes are general warnings, not legal advice; Brazilian (LGPD) and platform rules should be checked by someone qualified before any use.
- The WebGL and glass effects were tested only in headless Chromium.


---

# Run 6 - 2026-12-02 (1 GitHub repository: ZapFlow OS)

## Input
| Link | Result |
|---|---|
| `github.com/matheusmongarde/zapflow` | cloned shallowly into a scratch folder and inspected **read-only** (never installed or run): README, package.json, TERMOS-DE-USO.md, DESIGN.md, server code for auth / MCP / skills fetching, greps for secrets, outbound hosts, `exec`/`eval` and encryption. MIT, 143 files, 6.5 MB. |

## Correction of my earlier statement
In run 5 I said the post image "ZapFlow OS" was the Garimpo repository. That was wrong: **ZapFlow OS is the repository you just sent; Garimpo is a different product** (its ZapFlow code only contains a connector, `server/garimpo-system.mjs`). `app.garimpo`, its Portuguese text, the publication record, LICENSES.md and the guide were fixed, and a test now fails if the old wording comes back.

## Added
- **`app.zapflow-os`**: open-source local-first WhatsApp CRM (React 19, Vite, Express 5, SQLite, React Flow, BYOK AI, MCP endpoint). Status `needs-setup`, cost `moderate` (estimate), MIT, not vendored.
- **`palette.zapflow-os`**: the 11 light and 2 dark colors of its DESIGN.md as `--zf-light-*` / `--zf-dark-*` tokens, with fonts, radii and the design rules paraphrased. The DESIGN.md gives no dark ink colors, so none were invented.
- **Fonts** Fraunces and IBM Plex Mono (OFL 1.1) and the pairing `pair.linen-notebook`.
- Sources `src.github.garimpo` and `src.github.zapflow`.
- Catalog: the color grid now takes a column count (`--cols`), so 11 named colors are readable.

## Numbers (cumulative)
Registry: **248 entries** (was 243): +5. Sources: 28. Status: 143 ready / 91 needs-setup / 14 reference-only. Cost: 198 light / 20 moderate / 30 heavy.

## What needs your attention before running ZapFlow
- **Bind address:** it listens on `0.0.0.0:4180` by default. Use `HOST=127.0.0.1` unless it is behind HTTPS and a firewall.
- **WhatsApp:** the QR-code mode (Baileys) is unofficial and the number can be banned; the official Meta Cloud API needs customer opt-in. Its own TERMOS-DE-USO.md forbids spam and bought lists and makes you the LGPD controller.
- **AI:** with an AI key set, conversation text goes to that provider.
- **Consulta / DataJud:** looking up people in court records is personal-data processing.
- **Back up and never publish `data/`** (database, WhatsApp session, local encryption key).
- Positives seen in the code: scrypt password hashing, hashed session tokens, login rate limiter, constant-time MCP token check, AES-256-GCM for stored credentials, GitHub-only skill downloads with a 64 KB cap; no database or secret committed.

## Verification
- Contrast computed from the DESIGN.md colors (tested): ink-1 on paper 15.50, ink-2 6.76, ink-3 5.10, action-text on action 8.88, action on surface 8.88 - all above WCAG AA 4.5, so its text claims hold for the light theme. The dark theme cannot be checked (no dark inks given).
- `tools/test.mjs`: **8,328 checks passing** (new: contrast, MIT/not-vendored, warning keywords, the correction, both sources recorded).

## Not done / limits
- ZapFlow was **not installed or run**; no WhatsApp, AI or public-API calls were made.
- "116 integrations" (README) and "9 MCP tools" (DESIGN.md) are the project's claims; I did not count them.
- The post's own link was not readable; the repository link came from you. Stars/forks unreadable (GitHub API blocked).
- Legal notes are general warnings, not legal advice.


---

# Run 7 - 2026-12-02 (1 X post, 1 GitHub repository, 2 websites)

## Input
| Link | Result |
|---|---|
| @HeyDetya `2127799634290741540` | 7-tool list ("make Claude-built UI not look AI-made"). 4 were **already in the library** (Arc UI, Refero Styles, transitions.dev, Evil Charts): only an "also cited in" note was added. 3 are new: **Details MCP**, **Emil Kowalski's skills**, **animos**. The 40 s video was not decoded. |
| `github.com/Nyxera0x/anatomy` | cloned shallowly, read-only; MIT; `ai-skill.anatomy` |
| `aicanvas.me/icons` | page read; `kit.aicanvas-icons` (license of the free style NOT verified) |
| `reforma.genesisinnovation.io` | site + its repository `thiagopatzdorf/nota-aberta` read; `app.nota-aberta` |

## Numbers (cumulative)
Registry **254 entries** (was 248): +6. Sources: 32. Status: 143 ready / 97 needs-setup / 14 reference-only. Cost: 201 light / 21 moderate / 32 heavy. No new original code this run.

## What needs your attention
- **Nota Aberta changed license on 2026-11-27**: now **AGPL-3.0-only** or a paid commercial license (R$150/month or R$750 once, reference proposal); versions up to that date stay MIT. Offering it as a service requires publishing your source. It asks for your **A1 digital certificate** and issues **real tax documents**: have an accountant review; it is not tax advice. The site claims it is stored encrypted; not audited.
- **AI Canvas Icons**: only the "Line" style is free ("with a one-line credit in the code"); I found no terms page for it, so **commercial use of the free style is unverified**. Premium is $8.99/month or $125 lifetime.
- **anatomy** needs image + video generation (README estimate: about $3 per movement) and installs Chromium through Playwright; optional ElevenLabs key sends a prompt to their API. The output is AI-generated dissected tissue: an illustration, and it can be flagged as sensitive media.
- **animos**: free 720p; HD is Pro ($9/month or $90/year) and commercial rights are listed only under Pro. The site's own copy says 25 templates in one place and 50+ in another.
- **Details MCP** is a paid-tier service ($9 Pro, $19 Vault); I did not verify what the free tier returns.

## Verification
- Licenses read from LICENSE/LICENCA files (anatomy, Emil Kowalski, Nota Aberta); animos pricing and privacy answers read from its public JS bundle; AI Canvas pricing page read; Details.so sign-up flow text read.
- `tools/test.mjs`: new checks for the six entries (not vendored, AGPL date + certificate warning, unverified icon license, paid API note, free+paid, "also cited" notes, 7 tools). `data.js` stays under its 200 KB limit.

## Not done / limits
- Nothing was installed, connected or run (no skill, no MCP, no invoices, no icon download).
- Emil Kowalski's SKILL.md files and the anatomy scripts were only skimmed (README/SKILL.md and make.py read; no full code review).
- GitHub stars/forks unreadable (API blocked). Videos and GIFs were not viewed.
