# Instruction loading matrix

Which files Claude Code, Codex and Cursor load, in what order, and with which limits. Checked 2026-11-04 against Claude Code 2.1.318, Codex CLI 0.166.0 (npm `@openai/codex`) and Cursor's rules docs.

Run-time rule: these loaders change often. Before choosing files from this table, re-check the source for any runtime you are targeting if this check date is more than about 90 days old, or if the installed version is older than a version named here. When the docs and this file disagree, follow the docs and say so in the report. For any runtime not listed, read its docs; do not assume it treats `AGENTS.md` like these three.

## Contents

- [Summary](#summary)
- [Claude Code](#claude-code)
- [Codex](#codex)
- [Cursor](#cursor)
- [Cross-runtime traps](#cross-runtime-traps)
- [Sources checked 2026-11-04](#sources-checked-2026-11-04)

## Summary

| | Claude Code | Codex | Cursor |
| --- | --- | --- | --- |
| Reads root `AGENTS.md` | Yes, since v2.1.277, **only if no `CLAUDE.md`, `.claude/CLAUDE.md` or `CLAUDE.local.md` exists in cwd or above** | Yes | Yes |
| Own file | `CLAUDE.md`, `.claude/CLAUDE.md`, `CLAUDE.local.md`, `.claude/rules/**/*.md` | `AGENTS.override.md`, then `AGENTS.md`, then configured fallback names | `.cursor/rules/**/*.mdc` |
| Ancestors above cwd | All loaded at launch, root first | From project root (usually git root) down to cwd only | Not documented |
| Subdirectories below cwd | Loaded on demand when Claude reads a file there | **Never.** Only directories between root and cwd | Nested `AGENTS.md` applies when working with files in that directory |
| Files per directory | `CLAUDE.md` then `CLAUDE.local.md` | One: the first of override, `AGENTS.md`, fallbacks | All matching rules |
| Order and conflicts | Concatenated root to cwd; nearer files read last. Conflicts are not resolved; Claude may follow either | Concatenated root to cwd; nearer files override because they come later | Nested `AGENTS.md` combined with parents, more specific wins. Rule order: Team, then Project, then User; earlier wins |
| Import syntax | `@path` in `CLAUDE.md` and in an `AGENTS.md` Claude reads, relative to the file, max 4 hops | None documented | `@file` in a rule is a pointer the agent may read. Not inlined |
| Size | Target under 200 lines per `CLAUDE.md`. Files over 4 MiB skipped. On-demand files (subdirectory `CLAUDE.md`, path-scoped rules) truncated past 40,000 characters on a 200K context window | Combined cap `project_doc_max_bytes`, 32 KiB by default. Files past the cap are not added | Keep each rule under 500 lines (guidance) |
| Check what loaded | `/context all` (Memory files) or `/memory` | `codex --ask-for-approval never "Summarize the current instructions."`, or `--cd <dir>` for a subtree | Customize, Rules shows each rule's status |

## Claude Code

- Load order: managed policy `CLAUDE.md`, then `~/.claude/CLAUDE.md`, then project files from the filesystem root down to cwd. In each directory `CLAUDE.local.md` follows `CLAUDE.md`. All are concatenated; none overrides another.
- `.claude/rules/*.md` (recursive) without `paths:` load at launch with `.claude/CLAUDE.md` priority. With `paths:` frontmatter (globs relative to the folder that holds `.claude`), they load when Claude reads, writes or edits a matching file. `paths` is the only frontmatter field read.
- `AGENTS.md` shadowing: by default (**Project instructions** = `claude-md-or-agents-md`) Claude reads `AGENTS.md` only when none of `CLAUDE.md`, `.claude/CLAUDE.md` or `CLAUDE.local.md` exists in cwd or above. `~/.claude/CLAUDE.md`, a managed `CLAUDE.md` and `.claude/rules/` do not count and load alongside `AGENTS.md`.
- With both files present, the documented shared setup is a `CLAUDE.md` whose first line is `@AGENTS.md`, Claude-only notes below. Claude skips an `AGENTS.md` it already loaded, so the import never doubles it. A symlink `CLAUDE.md -> AGENTS.md` also works, but breaks on Windows clones without `core.symlinks`, and Claude's edit tools refuse to write through it.
- When reading `AGENTS.md` directly, Claude also loads `.claude/AGENTS.md`, and a subdirectory `AGENTS.md` when it opens a file there and that subdirectory has no `CLAUDE.md` of its own. It never reads `AGENTS.local.md`, `AGENTS.override.md` or `.agents/`.
- Some sessions cannot read `AGENTS.md` directly: versions before 2.1.277, the built-in plugin disabled, the first session after upgrading from 2.1.276 or earlier, and before 2.1.281 some Bedrock or telemetry-off sessions. The `@AGENTS.md` import covers all of these.
- Other users can change the default with **Project instructions** in `/config` (`claude-md-and-agents-md`, `claude-md`, `managed-only`). That is personal configuration. Do not depend on it in a repository file.
- `claudeMdExcludes` (any settings layer) skips instruction files by glob. Use it in `.claude/settings.local.json` for files a user should not load, such as fixture instruction files.
- Block-level HTML comments in `CLAUDE.md` are stripped before injection. Use them for maintainer notes.
- A git worktree nested inside the main checkout (for example under `.claude/worktrees/`) has the main checkout's files as ancestors. The memory docs point to separate handling for `.claude/worktrees/` that this check did not cover. Read that section before assuming the parent checkout's files load or shadow.

## Codex

- Global: in `~/.codex` (or `CODEX_HOME`), `AGENTS.override.md` if present, otherwise `AGENTS.md`. First non-empty file only.
- Project: from the project root (typically the git root; in a git worktree, the worktree) down to cwd. In each directory: `AGENTS.override.md`, else `AGENTS.md`, else each name in `project_doc_fallback_filenames`. At most one file per directory. Empty files skipped.
- Merge: concatenated root down with blank lines. Later (nearer) files override earlier guidance.
- Cap: stops adding files once the combined size reaches `project_doc_max_bytes` (32 KiB default). Root guidance that is too long can push nested guidance out entirely.
- Started at the repository root, Codex does not see `services/payments/AGENTS.md` while editing files under `services/payments/`. Nested files reach Codex only when it starts in or below that directory.
- The chain is built once per run or TUI session. Restart after editing instruction files.
- Code review in GitHub reads a `## Code Review Rules` section from the `AGENTS.md` nearest the code.

## Cursor

- Project rules live in `.cursor/rules/` (subfolders allowed) and must use `.mdc`. A plain `.md` file there is ignored.
- Frontmatter `alwaysApply`, `description`, `globs` decide activation:
  - `alwaysApply: true`: always included; `globs` and `description` ignored.
  - `globs` set, `alwaysApply: false`: attached when a matching file is in context. Comma-separate multiple globs.
  - only `description`: the agent decides from the description.
  - none: only when @-mentioned.
- `AGENTS.md` is supported at the root and in subdirectories. Nested files combine with parents, more specific wins. Plain markdown, no frontmatter.
- `@file` inside a rule tells the agent where to look; the file is not inlined. Put must-have content in the rule body.
- Rules do not affect Cursor Tab.
- Legacy `.cursorrules` is not described on the rules page checked 2026-11-04. Treat an existing one as legacy: migrate its live content rather than extending it.

## Cross-runtime traps

- **Shadowing.** Adding any `CLAUDE.md`, `.claude/CLAUDE.md` or `CLAUDE.local.md` to a repository that relies on `AGENTS.md` silently drops `AGENTS.md` for Claude Code unless that file imports `@AGENTS.md`. This includes a personal `CLAUDE.local.md`.
- **Import asymmetry.** `@path` expands for Claude Code only. Content behind an import in `AGENTS.md` is invisible to Codex and only a pointer to Cursor. Keep shared content inline in `AGENTS.md`.
- **Override asymmetry.** `AGENTS.override.md` changes Codex only. Shared rules placed there never reach Claude Code or Cursor.
- **Nested reach.** Claude Code and Cursor pick up nested files when work touches that directory. Codex does not unless started there. A rule that must hold for Codex in a subtree needs a pointer in the root file or an instruction to start Codex in that directory.
- **Fixtures load as instructions.** Example or fixture directories that contain `AGENTS.md` or `CLAUDE.md` are loaded by Claude Code on demand and applied by Cursor when files there are touched. Rename them (for example `AGENTS.example.md`) or exclude them.
- **Byte budget.** A root `AGENTS.md` near 32 KiB leaves no room for Codex to load nested files.

## Sources checked 2026-11-04

- Claude Code memory and `AGENTS.md`: https://code.claude.com/docs/en/memory
- Claude Code release dates: npm registry `npm view @anthropic-ai/claude-code time` (2.1.277 on 2026-09-18, 2.1.281 on 2026-09-23, latest 2.1.318)
- Codex `AGENTS.md`: https://developers.openai.com/codex/guides/agents-md (redirects to https://learn.chatgpt.com/docs/agent-configuration/agents-md)
- Codex CLI version: npm registry `npm view @openai/codex version` (0.166.0)
- Cursor rules and `AGENTS.md`: https://cursor.com/docs/context/rules (redirects to https://cursor.com/docs/rules)
