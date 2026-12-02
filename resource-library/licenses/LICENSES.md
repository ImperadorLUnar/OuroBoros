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

### Added in run 4 (2026-12-02) - all referenced, none vendored
| Resource group | License / terms | Notes |
|---|---|---|
| Scientific colormaps (Magma, Inferno, Plasma, Viridis, Cividis, Turbo, Rocket, Flare, Crest, Mako) | labels printed in the post: CC0 (matplotlib/PNNL), BSD-3 (seaborn), Apache-2.0 (Google Turbo) | seaborn's BSD-3 was confirmed in its LICENSE; CC0 and Apache-2.0 labels were NOT verified from license files in this run; only 6 sample stops per map are stored |
| Metal gradients (@aecyydesign), MONABLIZUIUX ramps | none stated | colors are facts; 10 MONABLIZUIUX bases equal Tailwind CSS default shades (Tailwind is MIT) |
| Crypto-brand fonts: Aeonik, Teodor, ABC Diatype, Phantom | commercial / proprietary | `reference-only`, free stand-ins provided (Outfit, Newsreader, Hanken Grotesk, Figtree - OFL) |
| Big Shoulders (Display) | OFL 1.1 | free, Google Fonts |
| 10 agent skills from @BenjaminUIX (UI UX Pro Max, taste-skill, Archify, diagram-design, Hallmark, AI Website Cloner Template, Frontend Slides, Krehel's skills, scroll-world, Stitch Skills) | 8 MIT, 2 Apache-2.0 (Archify, Stitch Skills) | skills run with your agent's permissions - review SKILL.md first; the website cloner can infringe others' copyright; Stitch Skills needs the Stitch MCP server |
| Scrolltide, Scroll Shaders | proprietary, paid (lifetime $299 and $239 offers seen 2026-12-02) | do not assume reuse rights beyond the plan |
| Refero Styles, CTA Gallery, Footer Design | inspiration galleries; access model not stated | content belongs to its authors |

### Added in run 5 (2026-12-02) - all referenced, none vendored
| Resource group | License / terms | Notes |
|---|---|---|
| Sakuga VFX, line-art-animation, huashu-motion, cinetic, mg-styles-15, Manim, Motion Canvas, Find Skills / skills CLI, Liquid Glass UI | MIT | skills: review SKILL.md first |
| **onetake** | **PolyForm Noncommercial 1.0.0** | **no commercial use**; the paid "onetake Pro" adds a commercial license (price not read) |
| **Lemo-Opuscar** | per path: code MIT, films CC BY 4.0, docs/prompts CC BY-NC 4.0 | excluded from any license: six narration tracks, the "Clawd" character (Anthropic's), third-party logos/UI; films you make are yours |
| HyperFrames | Apache-2.0 | HeyGen's hosted services are separate (terms not reviewed) |
| Remotion Skills | no license file; falls under the Remotion license | free up to 3 employees, company license above |
| **Garimpo** (separate product; an earlier note wrongly tied it to the "ZapFlow OS" post image) | MIT software | **legal/ToS risks**: Google Maps scraping + captcha workaround, unofficial WhatsApp client (Baileys), cold outreach (anti-spam, LGPD), AI messages written to look human; connected services cost money. Not legal advice |
| liquid-glass UI | MIT | depends on @ui-sdk/* (licenses not read); the shadcn command pulls code from the author's domain |
| skills.sh | directory | its install/star numbers are self-reported; Find Skills shows a Snyk warning |

### Added in run 6 (2026-12-02)
| Resource | License / terms | Notes |
|---|---|---|
| **ZapFlow OS** (`app.zapflow-os`) | MIT, Copyright (c) 2026 Matheus Mongarde | referenced, not vendored, not run. Ships its own Terms of Use: LGPD controller duties, unofficial WhatsApp (Baileys) can be banned, no spam. Binds to 0.0.0.0 by default. AI keys are BYOK (conversation text goes to the provider you choose). Not legal advice |
| **ZapFlow OS design tokens** (`palette.zapflow-os`) | MIT (same repository) | 13 color values + a paraphrase of the DESIGN.md rules stored here; keep attribution if you copy more |
| Fraunces, IBM Plex Mono | OFL 1.1 | free, commercial use allowed (Google Fonts); referenced, loaded from Google Fonts |

### Added in run 7 (2026-12-02) - all referenced, none vendored
| Resource | License / terms | Notes |
|---|---|---|
| anatomy (skill) | MIT; sound samples CC0 | needs an image + video model (about $3 per movement, README estimate), optional ElevenLabs key; AI-generated anatomy is an illustration |
| Emil Kowalski's skills | MIT | only README/LICENSE read; read each SKILL.md first |
| **AI Canvas Icons** | Line style free "with a one-line credit"; other styles Premium ($8.99/mo or $125) | **commercial use of the free style NOT verified** (terms page not found); read their Terms first |
| Details MCP | proprietary service, free tier + $9 / $19 per month | free-tier limits and reference/code terms not read |
| animos | proprietary, free 720p; Pro $9/mo or $90/yr | commercial rights are listed only under Pro; check the terms |
| **Nota Aberta** | **AGPL-3.0-only since 2026-11-27** (MIT before) or paid commercial license | network copyleft; you hand it your A1 certificate and it issues real tax documents: accountant review, not legal/tax advice |

Rule of thumb for agents: if `license.commercial_use` is not `true`, ask the user before using a resource in a commercial project.
