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

### Added in run 2 (2026-12-01) - all referenced, none vendored
| Resource group | License / terms | Notes |
|---|---|---|
| 21 npm libraries from @e1genqq's list (`lib.*`) | MIT for 17; Apache-2.0: Style Dictionary, React Aria, Lighthouse; BSD-3-Clause: GrapesJS | Checked in the npm registry and each repo's LICENSE file; commercial use allowed (keep notices) |
| Open-core UI kits: BoardUI, Arc UI, Evil Charts, beUI, affectUI, Bencho | Repos MIT; **Pro tiers are paid** (Arc UI $249 once; affectUI Individual $249 / Team $699 one-time; others: price not extracted) | Free MIT parts usable commercially; Pro content is NOT covered by the repo license |
| Kobra | no public repo found; license not reviewed | free + Pro |
| MotionSites, MotionSites Studio, 60fps.design, Curated.design | proprietary, paid/subscription (prices printed in the entries) | Inspiration/reference; do not copy their prompts, recordings or templates |
| Retouche | MIT repo | pricing on homepage was a UI mock-up, not real pricing |
| Spline | proprietary editor; free + paid plans | exported scenes are heavy on low-end devices |
| Fontshare | ITF FFL (see above) | link only |

### Added in run 3 (2026-12-01) - all referenced, none vendored
| Resource group | License / terms | Notes |
|---|---|---|
| Gradient/palette posts (abu, Yassine, Damini) | none stated | colors are facts; 4 Damini ramps equal Tailwind CSS defaults (MIT) |
| 20 California halftone images (@alimdesigner_) | none stated; files not obtained | NOT included; `fx.halftone` is original code |
| GSAP | Standard 'no charge' license (custom) | free unless end users are charged; Business membership otherwise; no use in tools competing with Webflow's visual animation builder |
| Remotion | custom two-tier | free for individuals / <=3-employee companies / non-profits; company license above that |
| Motion, Lottie, three.js, drei, Anime.js, Whisper, TRELLIS (repo), dithercn, Magic UI | MIT | |
| Wan 2.1, FramePack, SAM 2, FLUX (code) | Apache-2.0 | FLUX model weights vary: schnell Apache-2.0; dev is non-commercial |
| Hunyuan3D-2 | Tencent Hunyuan 3D 2.0 Community License | not open source; does not apply in EU/UK/South Korea; >1M MAU needs a license |
| ComfyUI, Blender MCP, Scenario Blender plugin | GPL-3.0 (plugin: GPL-3.0-or-later) | copyleft; Blender MCP can run arbitrary Python; Scenario generations cost credits |
| Upscayl | AGPL-3.0 | strong copyleft incl. network use |
| FFmpeg | LGPL-2.1+ (some parts GPL) | codec patents may matter for distribution |
| yt-dlp | Unlicense | downloading others' content may violate terms/copyright - not recommended for third-party reference footage |
| React Bits | MIT + Commons Clause | free to use in products; you may not sell the software itself |
| Aceternity UI, 21st.dev, HorizonX, animations.dev, Codrops | proprietary / per-item / paid | check per item |

Rule of thumb for agents: if `license.commercial_use` is not `true`, ask the user before using a resource in a commercial project.
