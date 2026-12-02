# Adding new sources (any platform)

1. **Queue** - append `{"url","platform","notes","added","status":"pending"}` to `sources/inbox.json` (the catalog's **+ Add source** builds the line).
2. **Investigate** (read-only): post text/media, linked site, repo (`git clone --depth 1` into a scratch dir), docs, license, pricing. Platform hints:
   - X/Twitter: `https://api.fxtwitter.com/<user>/status/<id>` (public mirror, JSON with media URLs; replies are not included).
   - GitHub: clone; read `LICENSE`, `package.json`, scripts. npm: `https://registry.npmjs.org/<pkg>`.
   - YouTube/Instagram/Dribbble/Behance: often not machine-readable - record what was reachable; do not invent.
   - CodePen/Figma: only public pens/files; respect licenses (CodePen = MIT by default unless stated; Figma community files vary).
3. **Security review** of any code before running (grep for `child_process`, network calls, `eval`, writes outside cwd).
4. **Extract** facts: hex codes → verify by sampling image pixels, round-trip OKLCH/contrast when printed; fonts → designer/license; code → license + deps.
5. **Implement**: permissive license → may vendor with its license in `licenses/`; otherwise write an original implementation, record `inspired_by`.
6. **Register**: add data files (`colors/*.json`, `typography/fonts.json`, `animations/recipes.json` + folder, `ui-components/components.json`, or `integrations/external.json`), add the post to `sources/publications.json`.
7. `node tools/build.mjs && node tools/test.mjs && node tools/browser-test.cjs`.
8. Mark the inbox line `status: "done"` with the resulting ids. **Dedupe first**: `node tools/lookup.mjs --q <name>`, compare repo/post URL and hex values.
