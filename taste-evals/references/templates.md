# Plan and results templates

Fill the plan before any generation or judge call, commit it, then fill the results from the same headings. Leave a heading in with "not run" rather than deleting it. Every number carries its n.

## Contents

- [Eval plan](#eval-plan)
- [Results](#results)
- [Audit](#audit)

## Eval plan

```markdown
# Eval plan: <change in one line>

Committed: <date, commit hash or file hash> (before any generation or judge call)
Decision this serves: <ship B over A as the default for X>
Decider and tiebreaker: <who reviews blind when the judge cannot settle it>

## Held-out set
- Source and selection rule: <e.g. 30 real items from <period>, fixed seed, filters>
- Exclusion enforced in: <file and function that removes held-out IDs from prompts, retrieval, anchors>
- Brief per item: <neutral one-line topic; how it was written so it carries no wording from the original>
- Manifest: <path; contains prompts per slot, retrieval, examples, model, settings, seeds, judge rubric and anchors>

## Arms
| arm | what changes | held constant |
|---|---|---|
| baseline | what production runs today | |
| challenger | | model, retrieval, examples |

## Judge
- Model family: <differs from generator family and from in-loop critic family>
- Form: <pairwise vs nearest real item | pick best of k | keep or kill>, both orders, position seeded per input
- Calibration set: <outcome used as label, window, hits n, flops n, middle band dropped, exclusions, leave-one-out rule>
- Label check: <which items were traced to the real artifact>
- Bar: <e.g. AUC lower 95% bound above 0.5>. If missed: judge not used; blind human review decides.

## Tripwires (deterministic, per arm)
- <length range, banned phrases, em dashes, hashtags, repeated openers, named templates, invented numbers, invented first-person claims>
- Distribution fit against the real corpus: <features and their base rates>

## Decision rule
- Primary metric: <win rate on decisive pairs, challenger vs baseline>
- n: <inputs>, expected decisive pairs <n>, smallest detectable win rate at 80% power: <x>
- Ship challenger if: <Wilson lower bound above 0.5 and no tripwire rate worse by more than <y> points>
- Keep baseline if: <upper bound below 0.5, or a tripwire regression>
- Otherwise: the eval cannot resolve this. Then: <ship on mechanism and label unmeasured | blind human review | grow n to <z>>
- No re-scoring: judge, rubric, anchors, exclusions and thresholds are fixed by this file.

## Spend
- Estimated calls and cost: <n calls, ceiling>. A run that stops at the ceiling is not interpreted.
```

## Results

```markdown
# Eval results: <change in one line>

Plan: <path and commit>  Run: <id, date>  Manifest: <path>
Status: <ship | keep baseline | cannot resolve | invalid run>

## Set and arms
<n inputs, n per arm generated, n failed per arm (kept as worst outcome)>

## Judge calibration
| signal | n hits | n flops | AUC or agreement | 95% interval | bar | passed |
|---|---|---|---|---|---|---|
<for pick judges: hits, sessions, mean chance, Wilson interval, Poisson-binomial p>
<for keep or kill: kill recall, kill precision, kappa>
Position flip rate: <x% of pairs changed verdict with order>
Finding: <e.g. absolute critic inverted; pairwise variant passed>

## Tripwires
| arm | template match | banned phrase | repeated opener | invented claim | median length | other |
|---|---|---|---|---|---|---|

## Results
| comparison | W | L | T | win rate (decisive) | Wilson 95% | sign test p |
|---|---|---|---|---|---|---|
Per category: <category, n, W/L/T>
What this n can resolve: <decisive pairs, power at the observed effect, n needed for 80% power>

## Human blind review
<deck size, cards reviewed, picks by arm, notes; or "not needed" with the reason>

## Decision
<the pre-registered rule applied, in one paragraph. If decided on other grounds, say so and label it unmeasured.>

## What would change it
<the result, n or calibration outcome that would reverse the decision>

## Kept for analysis
<paths to failed candidates, rejected drafts, judge reasons, tells>
```

## Audit

```markdown
# Eval audit: <eval or claim audited>

Verdict under audit: <the claim as stated>
Survives: <yes | no | not shown>

| # | rule broken | evidence (file:line or run id) | bias it introduces | direction | fix |
|---|---|---|---|---|---|

Smallest change that makes the verdict trustworthy: <one paragraph>
```
