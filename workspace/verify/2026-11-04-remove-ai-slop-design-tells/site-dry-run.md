# remove-ai-slop design tells: dry run on site/ (4 Nov 2026)

Branch `claude/design-slop-ca1c95`. Ran the new detection sweep from `remove-ai-slop/references/design-tells.md` against `site/`, then checked every lead in the live render at www.slashskills.xyz (home, /guides/codex, /remove-ai-slop). Nothing in site/ was changed.

Correction to the brief: the site is light (cream #FAF9F5 page, near-black panels), not dark overall.

## What the sweep found, and whether each flag is fair

| Lead | Where | Verdict |
|---|---|---|
| Tight tracking `tracking-[-0.04em]`, `-0.03em` | editorial-guide.tsx:55, guide-layout.tsx:32, site.css:110/370/376 | Not fair. brand.css overrides guide H1s to Cal Sans at -0.005em with `!important`; computed value on /guides/codex is -0.005em. Source-only false positive. Led to a new rule: judge the computed value. |
| No Instrument Serif | fonts are Cal Sans (display), Geist, Geist Mono | Clean. |
| Italic accent words | none in headings; `<em>` only inside demo mockups | Clean. |
| `[S] SKILLS`, `[1] REMOVE-AI-SLOP`, `[01]` guide steps | header, home tabs, guides | Not fair. Verified: pressing G navigates to /guides; "press 1-5" switches tabs; guide steps are a real sequence. Led to a new exception: working keyboard shortcuts are not section numbering. |
| Slug texture `/who-to-sell-to` behind hero | home, 100 `a.tk` links | Not fair. Real skill slugs (the actual slash commands), aria-hidden with tabindex -1, documented brand v3 direction "catalog as texture". Fits the "real command" exception for code breadcrumbs. |
| Pixel art (`image-rendering: pixelated`, `steps(1)`) | mascot sprite, astro, caret blinks | Not fair. Brand-wide documented mascot (homepage, footer, 26 poses). `steps(1)` hits are caret blinks, not loaders. No pixel loader exists. |
| `POPULAR`, `chat too` chips | directory.tsx:205-206 | Not fair. POPULAR is computed from install counts (lib/brand.ts:13), chat too from real surface data. |
| Row dividers in the skill list | home directory | Not fair. Dense list where rows must be told apart. |
| 93 elements under 12px | home | Not fair. Almost all inside the before/after Tallyroom mockups, which are recorded runs. |
| Seeded Tallyroom slop (purple gradient, "Revolutionize", sparkle pill) | home and skill pages demo | Not fair. Deliberate before/after demo. Led to a new rule: exclude slop shown on purpose. |
| Masked dot grid + amber radial gradient + pointer tilt on the demo "after" panel | brand.css:803-804, visuals.tsx:290 | Fair, low to medium. Three effects stacked in one region, repeated on the homepage and every skill page. Amber is the brand accent, so it earns the -2. Score about 3: report as a contextual signal, not a fix to push. The panel would read the same without the dot grid. |
| Footer orbit of skill icons around the astronaut | footer-scene.tsx | Not fair as an "over-detailed diagram": the icons are the real catalog, not implied integrations. |
| "disco" | mascot.tsx dance pose name | Not fair. Pose name. Search narrowed after "discovery" and "disconnect" flooded the first pass. |

Net: one fair signal (the stacked dot grid on the demo panel), nothing HIGH. The 2026 kit rule would have fired on raw counts (bracket labels, slug texture, pixel art, dot grid, terminal panel, chips), which is why it now counts only members that fail their own "not slop when" test.

## Sweep fixes made from this run

- Every `rg` now passes an explicit `.`: without it, rg in a non-interactive shell reads stdin and hangs.
- Code-breadcrumb search no longer matches `import ... from "./x"`.
- Italic search no longer matches empty `<i />` used as shapes.
- Disco search no longer matches "discovery" and "disconnect".
