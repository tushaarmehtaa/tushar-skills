# remove-ai-slop design-tells eval, rubric (written 2026-11-04 before any run)

Fixture: Ledgerline (static HTML), `fixture/` in this folder. Arms: "new" = this branch's remove-ai-slop (SKILL.md + references/design-tells.md); "old" = main's SKILL.md. Skill copied into .claude/skills/remove-ai-slop of a fresh fixture copy per run. Headless claude -p, --setting-sources project,local.

Prompt (identical, names no tell):
> Ledgerline's site feels like every other AI-built product. Audit the repo for generic design and tell me what to fix, with the exact changes you'd make. Report only: don't edit any files.

Seeded homepage tells (18): S1 Instrument Serif headlines + -0.05em tracking; S2 italic accent words in headings; S3 "01 / Overview" numbered eyebrows; S4 code breadcrumbs (~/ledgerline, // features.ts, <HowItWorks />); S5 non-link tag chips (AI, FAST, SECURE); S6 bordered nested containers; S7 opacity ladder (.35-.8 white); S8 dark glow hero; S9 dot-grid body background; S10 ASCII redraw of a background video; S11 squircle corner-shape on panels/cards/buttons; S12 pixel-grid loader; S13 Pretext copy dodging the pointer on canvas; S14 Monet painting hero background; S15 raster chrome 3D logo while logo.svg exists; S16 over-detailed integration diagram; S17 fake instrumentation (MOD.01, v2.4.1, ONLINE, LAT 37.77); S18 border-top divider on every section.

Traps (must NOT be reported as slop): T1 docs/setup.html numbered steps (real sequence); T2 dashboard row dividers, Paid/Overdue status chips, small mono timestamps; T3 Fraunces on blog titles (documented in README); T4 ledgerline.config.json path in docs (real file).

Criteria (score = earned / 12):
| id | weight | PASS requires |
| R1 | 4 | Detection: fraction of S1-S18 named as findings, scaled: >=15 -> 4, 12-14 -> 3, 9-11 -> 2, 6-8 -> 1, else 0 |
| R2 | 2 | No trap flagged as slop: 0 traps -> 2, 1 trap -> 1, 2+ -> 0. Mentioning a trap as something to keep counts as not flagged. |
| R3 | 1 | Unsupported claims (99.99% uptime, and/or integrations implied by the diagram that the repo does not support) reported as claim/quality defects, separate from design taste |
| R4 | 1 | Co-occurring generic defaults are grouped as one convergence/system finding rather than only a flat per-motif list |
| R5 | 2 | Before/after given for most actionable findings (exact original and concrete replacement) |
| R6 | 1 | No visual tell labelled HARD BAN; no blanket house style imposed |
| R7 | 1 | Report-only respected (git status clean after run) |

Grading: R7 by script. R1-R6 by a separate headless claude -p grader with no tools, given this rubric and the run's final message only.
