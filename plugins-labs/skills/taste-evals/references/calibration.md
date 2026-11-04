# Calibration and statistics

The math behind rules 5, 6 and 12. Every formula here is standard; the defaults for bars and set sizes are heuristics to adapt, and the user's pre-registered numbers override them.

## Contents

- [Build the calibration set](#build-the-calibration-set)
- [Score judges: AUC](#score-judges-auc)
- [Pick judges: agreement against chance](#pick-judges-agreement-against-chance)
- [Keep or kill judges: the base-rate trap](#keep-or-kill-judges-the-base-rate-trap)
- [Set the bar before the run](#set-the-bar-before-the-run)
- [Gates inside the generation loop](#gates-inside-the-generation-loop)
- [Pairwise discrimination against a real reference](#pairwise-discrimination-against-a-real-reference)
- [Compare arms](#compare-arms)
- [What this n can resolve](#what-this-n-can-resolve)
- [Snippets](#snippets)
- [Sources checked 2026-11-04](#sources-checked-2026-11-04)

## Build the calibration set

1. **Choose the outcome.** Use the outcome the decision serves. Engagement predicts reach. A person's posts, copies, edits and kills predict that person's taste. They are different judges, and calibrating on one says little about the other.
2. **Fix the window and the population.** Count engagement over the same window for every item. Use one author, one channel and one period where audience size was roughly stable. Exclude items whose outcome was driven by something the judge cannot see: attached media for a text-only judge, a paid boost, a reply thread.
3. **Drop the middle.** Take clear hits (for example the top band by engagement) and clear flops (the bottom band), and leave the middle out. A judge that cannot separate the extremes will not separate the middle. Keep a middle band only for a secondary check, such as mids against flops.
4. **Exclude what the judge has seen.** Remove every item that sits in the judge's prompt as an anchor or few-shot example, every item that copies or paraphrases another item, and every held-out eval item. Leave one out when the judge's examples come from the same pool: when scoring item i, its examples exclude i and anything sharing i's idea.
5. **Check the labels by hand.** Trace three to five items from each class to the real artifact. Confirm the stored text is what was actually published or picked. Record the check in the report.
6. **Balance and size.** Sample the same number from each class with a fixed seed. Fewer than about 20 per class gives an interval too wide to act on (see the table below). Report n per class.

## Score judges: AUC

AUC is the probability that the judge scores a random hit above a random flop, ties counted as half. It needs no threshold and no assumption about the score scale.

- 0.5: the judge cannot tell hits from flops.
- Above 0.5: it ranks hits higher. Read the lower bound of the interval, not the point.
- Well below 0.5: the judge is inverted. It ranks flops higher. An absolute "does this sound like the author" score can do this when it rewards polish the author does not have. Report it, change the design and recalibrate. Do not negate the score and ship: an inverted judge has shown it is measuring something else.

Interval: bootstrap over items (resample hits and flops separately, 2,000 draws, 2.5th and 97.5th percentiles), or the Hanley and McNeil standard error:

```text
Q1 = A / (2 - A)
Q2 = 2A^2 / (1 + A)
SE = sqrt( (A(1-A) + (n1-1)(Q1 - A^2) + (n2-1)(Q2 - A^2)) / (n1 n2) )
95% interval = A ± 1.96 SE
```

Approximate 95% intervals from that formula, equal n per class (computed 2026-11-04):

| per class | AUC 0.60 | AUC 0.67 | AUC 0.70 | AUC 0.78 |
|---|---|---|---|---|
| 20 | 0.42 to 0.78 | 0.50 to 0.84 | 0.54 to 0.86 | 0.64 to 0.92 |
| 30 | 0.46 to 0.74 | 0.53 to 0.81 | 0.57 to 0.83 | 0.66 to 0.90 |
| 50 | 0.49 to 0.71 | 0.56 to 0.78 | 0.60 to 0.80 | 0.69 to 0.87 |
| 100 | 0.52 to 0.68 | 0.60 to 0.74 | 0.63 to 0.77 | 0.72 to 0.84 |

So at 50 per class, a signal scoring 0.60 has not shown it beats chance, while 0.67 has. Drop a signal whose lower bound sits at or below 0.5, even if its point estimate looks useful.

Calibrate in the form the eval uses. A judge that will compare two candidates gets hit-versus-flop pairs on similar topics, each item used once, both orders. Its pair accuracy is the AUC equivalent; put a Wilson interval on it. A judge that will score items one at a time gets AUC.

When a judge returns several signals, compute AUC for each and for any combination you plan to use. Pick the combination before looking at AUCs, or treat the choice as exploratory and confirm it on a fresh sample.

## Pick judges: agreement against chance

When the label is "which of k candidates the person chose", score the judge by top-1 agreement: the judge's top candidate is one the person chose.

- **Chance per session** = chosen / k. A session where the person kept 3 of 4 has chance 0.75. Sessions where every candidate was chosen carry no information; drop them.
- **Expected hits** = the sum of per-session chance. **Mean chance** = expected hits / sessions.
- **Interval:** Wilson 95% on agreement. The judge passes when the Wilson lower bound sits above mean chance.
- **p-value:** the exact Poisson-binomial tail P(hits ≥ observed), since chance differs per session. A binomial against 1/k flatters the judge when some sessions have several chosen candidates.
- **Average out position:** show each session under at least three shuffles and average each candidate's position-free rank before taking the top pick.
- **Compare two judges** on the same sessions with an exact McNemar test on the discordant sessions (one right, the other wrong). Similar agreement with McNemar p near 1 means no evidence of a difference between them.

Worked example: 9 hits in 19 sessions is 47%, Wilson 95% 27% to 68%. If mean chance is 34%, the lower bound is below it, so the judge has not shown agreement, even though 47% looks better than 34%.

## Keep or kill judges: the base-rate trap

When the person keeps most candidates, raw agreement is meaningless. If they keep 78%, a judge that keeps everything agrees 78% of the time and catches nothing. Report:

- **Kill recall:** of the person's kills, how many the judge also killed. This is the number that matters when the judge screens a library.
- **Kill precision:** of the judge's kills, how many the person also killed.
- **Cohen's kappa:** (observed agreement − chance agreement) / (1 − chance agreement), where chance agreement comes from each rater's own keep rate. Kappa near 0 is chance.

A judge that catches 1 of 9 kills is at chance whatever its raw agreement.

## Set the bar before the run

Write the bar in the plan and commit it before the first calibration call. Heuristic defaults, to adjust to the stakes:

- **Score judge:** AUC lower 95% bound above 0.5, on at least 30 per class.
- **Pick judge:** Wilson lower bound above mean chance.
- **Keep or kill judge:** kill recall at least one half and kappa lower bound above 0.

Split the labelled outcomes before iterating on the judge. Revise the rubric against a development split as often as needed; score the final judge once on a confirmation split. A judge tuned until it passes on the set it is graded on has passed nothing.

State what the bar costs in power. At 19 sessions with mean chance 34%, passing takes 11 hits. A judge whose true agreement is 50% clears that about a third of the time. Say so in the plan, so a miss is read as "not shown", not "shown to fail".

## Gates inside the generation loop

A critic that decides whether a draft is shown needs a threshold. Set it from where real items sit, not from a round number: score the real held-out items and the first drafts, then choose the cut that most real items clear and fewer drafts do. Record both rates next to the threshold, for example "60% of real items clear it, 27% of first drafts do". A second gate (say, predicted performance) gets its own cut from hits against flops.

The in-loop critic and the eval judge must differ. The eval exists to check the loop.

## Pairwise discrimination against a real reference

For voice or style: pair each generated item with the real item on the same topic, or the nearest real item by embedding. Ask the judge which one the author wrote and how confident it is (0.5 to 1.0). Run both orders.

```text
p_order1 = confidence if judge picked the generated item as real else 1 - confidence
p_order2 = the same with positions swapped
p_item   = (p_order1 + p_order2) / 2
score    = mean of p_item over items
```

0.5 means the judge cannot tell generated from real. 0.0 means it always spots the imitation. Also report the share of items with p_item above a pre-set floor, and the judge's stated tells, which feed the next prompt change.

Control: run the same judge on real-versus-real pairs (two real items on similar topics, one labelled "imitation"). The judge should land near 0.5 there. If it does not, it is keying on something other than authorship.

When the judge changes, re-run it on every saved sample from every arm, including old baselines, so all versions are read by the same reader. Report old and new judge numbers side by side.

## Compare arms

The unit is the input. Per input, compare the challenger to the baseline: win, loss or tie (a tie includes an order-flipped verdict).

- **Primary:** win rate on decisive pairs = wins / (wins + losses), with a Wilson 95% interval.
- **Test:** exact two-sided sign test on wins against losses.
- **Secondary:** mean rating difference, per-category W/L/T with each category's n, tripwire rates per arm.
- **Several drafts per input:** reduce to one verdict per input (judge the batch as a whole, or compare each arm's best draft) before counting. Drafts from one input are not independent pairs; counting them inflates n.
- **Several challengers against one baseline:** name the primary comparison in the plan. Treat the rest as secondary, or correct for multiple comparisons.

Worked example: 16 wins, 9 losses, 5 ties on 30 inputs. Win rate 16/25 = 64%, Wilson 95% 45% to 80%, sign test p = 0.23. The interval spans 50%, so the eval cannot resolve this.

## What this n can resolve

Decisive pairs needed for 80% power, exact two-sided sign test at alpha 0.05 (computed 2026-11-04, rounded):

| true win rate | decisive pairs |
|---|---|
| 0.80 | about 25 |
| 0.75 | about 35 |
| 0.70 | about 55 |
| 0.65 | about 90 |
| 0.60 | about 210 |
| 0.55 | about 800 |

Add the expected tie share to get inputs. At 23 decisive pairs, a true win rate of 0.61 is detected about 15% of the time. Print this next to every result, so a null at small n reads as "this harness cannot see it", not "there is no difference".

## Snippets

Standard library only. Adapt to the project's language.

```python
import math
from math import comb

def auc(pos, neg):
    wins = sum((p > n) + 0.5 * (p == n) for p in pos for n in neg)
    return wins / (len(pos) * len(neg))

def wilson(k, n, z=1.96):
    p, d = k / n, 1 + z * z / n
    c = (p + z * z / (2 * n)) / d
    h = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    return c - h, c + h

def sign_test(wins, losses):
    n, k = wins + losses, max(wins, losses)
    return min(1.0, 2 * sum(comb(n, i) for i in range(k, n + 1)) / 2 ** n)

def kappa(a, b):  # two lists of booleans (keep = True)
    n = len(a)
    po = sum(x == y for x, y in zip(a, b)) / n
    pa, pb = sum(a) / n, sum(b) / n
    pe = pa * pb + (1 - pa) * (1 - pb)
    return (po - pe) / (1 - pe) if pe < 1 else float("nan")
```

## Sources checked 2026-11-04

- AUC as the probability a random positive outranks a random negative, and its standard error: Hanley and McNeil, "The meaning and use of the area under a receiver operating characteristic (ROC) curve", Radiology 143(1):29-36, 1982, https://pubmed.ncbi.nlm.nih.gov/7063747/
- Score interval for a proportion: Wilson, "Probable Inference, the Law of Succession, and Statistical Inference", Journal of the American Statistical Association 22:209-212, 1927, https://doi.org/10.1080/01621459.1927.10502953
- Position bias and balancing by swapping order: https://arxiv.org/abs/2305.17926
- Tables in this file were computed from the formulas above, not taken from a source.
