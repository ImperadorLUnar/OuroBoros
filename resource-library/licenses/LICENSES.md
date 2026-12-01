# Licenses

## This library's own code
MIT (see `../LICENSE`): `animations/*`, `ui-components/*`, `catalog/*`, `tools/*`, `examples/*`, generated tokens. These are **original implementations**; they are inspired by concepts shown in the analysed posts but contain no copied third-party code or assets.

## Third-party material (summary - verify at source before shipping)
| Resource | License / terms | Commercial | In this repo |
|---|---|---|---|
| Volkan palette hex values | none stated by the author | colors are facts; keep attribution | transcribed values only |
| Arklink palette | none stated; Arklink brand belongs to its owners | inspiration only, don't imitate the brand | transcribed values only |
| OFL 1.1 fonts (Instrument Serif, Geist, Cal Sans, Inter, JetBrains Mono, Source Sans 3, Source Serif 4, Inter Tight, Outfit, Albert Sans) | SIL OFL 1.1 | yes | **not vendored**; loaded from Google Fonts |
| General Sans, Satoshi (Fontshare) | ITF Free Font License | yes, but no standalone redistribution | **not vendored**; link only |
| Cursor Gothic, OpenAI Sans, Anthropic Serif, Google Sans Flex, Universal Sans, PPLX Sans, ALT Mistral, Waldenburg | proprietary / commercial (per the post) | **not licensed** | listed as `reference-only` with free alternatives |
| transitions.dev (library, skills) | custom: free commercial use of free transitions; may not redistribute the collection as a competing library; Pro/Business paid; tooling (`cli/`, `agent/`, …) MIT. https://transitions.dev/terms.html | yes (free tier) | **not vendored** |
| unslop-anything | MIT © 2026 Erkam Yaman | yes | **not vendored**; `npx unslop-anything` |

Rule of thumb for agents: if `license.commercial_use` is not `true`, ask the user before using a resource in a commercial project.
