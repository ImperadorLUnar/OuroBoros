---
name: resource-library
description: Use when the user asks to apply a palette, font pairing, animation, UI component or design system from their personal resource library (resource-library/), or to add new links/resources to it. Reads registry.json, checks licenses and dependencies, implements, verifies.
---
# resource-library skill

1. Read `resource-library/AGENTS.md` (hard rules: never edit the user's projects unprompted; never use `reference-only` fonts; never vendor third-party code).
2. `node resource-library/tools/lookup.mjs --q "<keywords>" [--type …] [--cost light] [--commercial]` to find ids; `--id <id> --deps` for the dependency tree.
3. Check `license`, `status`, `origin`, `cost_class`, `reduced_motion`.
4. Implement in the target project by copying only the needed files/snippets (`files` paths) - or link `design-tokens/tokens.css`.
5. Verify in a browser (interaction, console, mobile width, reduced motion). Report which resource ids and licenses were used.
6. New links: follow `resource-library/documentation/ADDING-SOURCES.md`, then run `tools/build.mjs`, `tools/test.mjs`.

Install this skill into a project with: `cp -r resource-library/ai-skills/resource-library <project>/.claude/skills/` (user-initiated only).
