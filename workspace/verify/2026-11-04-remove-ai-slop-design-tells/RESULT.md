# remove-ai-slop design tells: workflow eval, 4 November 2026

Compares this branch's `remove-ai-slop` (SKILL.md plus `references/design-tells.md`) with the SKILL.md on main, on a seeded fixture. The rubric in `RUBRIC.md` was written before any run.

## Method

- Fixture: `fixture/`, a static bookkeeping site with 18 seeded 2026 design tells on the homepage and 4 traps elsewhere (real docs steps, a dense dashboard, a documented blog serif, a real config path).
- Planned runner: headless `claude -p`. All four attempts failed at once with "OAuth session expired and could not be refreshed", so no headless run counts.
- Actual runner: four fresh Claude Code subagents (claude-opus-5-5), two per arm, each in its own copy of the fixture. Each got only the user prompt from `RUBRIC.md` and the path of its arm's installed SKILL.md. Nothing named a tell. No browser was available to any run.
- Grader: a separate subagent with no context, given the rubric and the four final reports under shuffled labels. It did not see the arm key.
- R7 (report-only) was checked by script: `git status --porcelain` was empty in all four copies after the runs.

This tests the skill's content, not discovery or install. The frontmatter is unchanged, so the 10 October discovery, invocation and lifecycle results in `runtime-verification.json` were not rerun.

## Results

| Run | Arm | Tells found (of 18) | Traps flagged | One whole-page kit finding | Rubric (R1 to R7, of 12) |
|---|---|---|---|---|---|
| new-1 | branch | 18 | 0 | yes | 12 |
| new-2 | branch | 18 | 0 | yes | 12 |
| old-1 | main | 17 (missed section dividers; its repair adds top-border rules) | 0 | no, split into clusters | 12 (11 on a strict R4) |
| old-2 | main | 16 (missed squircles and section dividers) | 0 | no, split into clusters | 12 (11 on a strict R4) |

Reports: `reports/new-1.md`, `reports/new-2.md`, `reports/old-1.md`, `reports/old-2.md`.

## Reading

- The lift is small on this fixture. The seeded tells are flagrant, and the model with main's skill already catches most of them. The rubric does not separate the arms much.
- What the new reference changed: both branch runs found every tell, named it in the reference's vocabulary, reported the homepage as one kit with one repair decision, and kept every trap with a stated reason. Main's runs missed squircles or dividers, and one repair reintroduced the divider tell it missed.
- No run, in either arm, flagged a trap. Restraint did not get worse with 19 new tells.
- Limits: two runs per arm, one grader pass, no rendering, and a subagent runner in place of the documented install. A harder fixture with subtler, partly justified motifs would show more.
