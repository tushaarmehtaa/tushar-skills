# Ledgerline design audit (report only, no files changed)

I followed `.claude/skills/remove-ai-slop/SKILL.md` and its `references/design-tells.md`. I covered all four routes in source. No browser was available, so I could not render anything. Every claim about how something looks is marked **CANDIDATE: render confirmation unavailable**.

## Summary

The generic look comes from one place: `index.html` plus the shared `styles.css`. That page assembles 16 members of the "2026 kit" from the design-tells reference. Most of them conflict with the brand notes in the README: "Geist for UI. Fraunces only for blog article titles. Primary accent is #2F6FEB." The dashboard and blog already look like Ledgerline. The docs page inherits the homepage's problems through `styles.css`.

Fix these first, in this order:
1. **Hero.** The only sentence that says what Ledgerline does is drawn into an `aria-hidden` canvas by a module that probably fails to load. In practice the hero says nothing about the product.
2. **Fake instrumentation and claims.** "99.99% UPTIME", "AI" tags and 11 integration logos have no support anywhere in the repo.
3. **Type system.** Instrument Serif headings at -0.05em with one italic word each go against the brand notes, and they leak into the docs.
4. **Decoration stack.** A lavender glow, a Monet painting, a dot grid, an ASCII video overlay, squircles, three levels of nested borders and a pixel loader that never stops spinning.

**Hard bans: none confirmed.** The fabricated-looking stats are listed under quality defects, as the skill requires.

## Coverage

- **Scope:** every route, but only the state the source shows (populated). Routes: `index.html` (marketing), `app/dashboard.html` (logged-in ledger), `docs/setup.html` (setup guide), `blog/close-the-month.html` (article).
- **Unavailable:**
  - rendering, computed styles and screenshots
  - the `/signup` destination (not in the repo)
  - dashboard empty, loading and error states (not in the source)
- **Copy manifest:** 87 user-facing strings: 50 on the homepage, 22 on the dashboard, 12 in the docs, 3 on the blog.
- **Assets:** `logo-chrome-3d.png`, `monet-garden.jpg` and `hero-loop.mp4` are 3-byte stubs. Only `logo.svg` is a real asset.

## C1. Homepage kit convergence (score 6, HIGH, STRONG PRESUMPTION)

How the score adds up:
- +2: repeated across contexts (4 sections, and it leaks into the docs through `styles.css`)
- +2: conflicts with the documented brand
- +1: appears alongside many other defaults
- +1: hurts comprehension
- Dominance not scored, because I could not render the page.

The kit members, with sources:

| # | Member | Source |
|---|---|---|
| 1 | Purple radial glow at the top of a near-black hero. `rgba(120,119,198,.35)` is lavender, not the brand's #2F6FEB | `styles.css:7-8`, `index.html:11` |
| 2 | Borrowed fine art: Monet painting with screen blend at opacity .25 behind bookkeeping software | `styles.css:9`, `index.html:12` |
| 3 | ASCII overlay of an autoplaying background video, redrawn every frame | `index.html:13-14`, `js/ascii-bg.js`, `styles.css:24` |
| 4 | Pretext showpiece: the product sentence is drawn on canvas and moves out of the cursor's way | `js/hero-flow.js`, `index.html:18` |
| 5 | Instrument Serif h1/h2 at `letter-spacing: -0.05em`. The README names only Geist and Fraunces | `styles.css:4`, `index.html:5` |
| 6 | Italic accent words: "*finally* calm", "*need*", "*every*" | `index.html:17,25,48`, `styles.css:5` |
| 7 | Section numbering `01 /` to `04 /` on sections that are not a sequence, in 11px uppercase mono | `index.html:15,23,46,69`, `styles.css:10` |
| 8 | Code breadcrumbs on a bookkeeping product for agencies: `~/ledgerline`, `// features.ts`, `<HowItWorks />` | `index.html:16,24,47`, `styles.css:11` |
| 9 | Fake instrumentation at 10px mono: `MOD.01`, `v2.4.1`, `● ONLINE`, `99.99% UPTIME`, `LAT 37.77`, `SYS.OK` | `index.html:28,33,38`, `styles.css:18` |
| 10 | Tag chips that filter nothing: AI, FAST, SECURE, SMART, NEW | `index.html:29,34,39`, `styles.css:17` |
| 11 | Opacity ladder: 9 white alphas for text (.3 to .8), and the class names run backwards (`.faint` is the brightest at .8) | `styles.css:10-13,18,24` |
| 12 | Borders nested three deep (`.panel` > `.card` > `.inner`), plus a hairline `border-top` on every section | `styles.css:14-16,20` |
| 13 | `corner-shape: squircle` on panel, card, inner and button | `styles.css:14-16,19` |
| 14 | Dot-grid body background, also inherited by the docs | `styles.css:3` |
| 15 | Over-detailed diagram: 12 nodes and 11 "beams" in a 1600×900 viewBox | `index.html:49-65` |
| 16 | Pixel loader that appears nowhere else in the brand and loads nothing | `index.html:72`, `styles.css:21-23` |

The chrome logo (`index.html:9`, `logo-chrome-3d.png`) is a branding tell on top of the kit. A vector mark, `assets/logo.svg`, already exists.

**The design decision behind the repair:** the homepage should show what the ledger does (invoices matched, invoices overdue), using the brand blue and Geist. The dark theme is fine and stays. The individual deletions follow from that one decision.

## Exact changes

### `styles.css`: replace the whole file

```css
:root {
  --bg: #050507;
  --text: #fff;
  --text-muted: rgba(255,255,255,.7); /* 9.8:1 on --bg */
  --line: rgba(255,255,255,.1);
  --surface: rgba(255,255,255,.04);
  --accent: #2F6FEB;
}
body { margin: 0; background: var(--bg); color: var(--text); font-family: "Geist", sans-serif; }
h1, h2 { font-family: "Geist", sans-serif; font-weight: 600; letter-spacing: -0.015em; }
.wordmark { display: inline-flex; align-items: center; gap: 8px; color: var(--text); font-weight: 600; text-decoration: none; }
.hero { padding: 140px 24px; text-align: center; }
.lede { max-width: 56ch; margin: 0 auto 32px; font-size: 20px; line-height: 1.5; }
.muted { color: var(--text-muted); }
.features { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 24px; }
.card { border: 1px solid var(--line); border-radius: 20px; padding: 24px; background: var(--surface); }
.price { max-width: 360px; }
.btn { display: inline-block; border-radius: 16px; padding: 12px 20px; background: var(--accent); color: #fff; text-decoration: none; }
.btn:hover { background: color-mix(in srgb, var(--accent) 88%, #000); }
.btn:focus-visible { outline: 2px solid var(--text); outline-offset: 3px; }
.section { padding: 96px 24px; }
.docs { max-width: 680px; margin: 64px auto; padding: 0 24px; line-height: 1.6; }
.docs ol { list-style: none; padding: 0; }
```

This file:
- **Removes** the dot grid, `.glow`, `.art`, `.eyebrow`, `.crumb`, `.subtle`/`.faint`/`.dim`/`.ghost`, `.panel`, `.card .inner`, `.tag`, `.meta`, `.pixel-loader` with its `@keyframes px`, `.ascii`, the `h1 em` italic rule, every `corner-shape`, and the section `border-top`.
- **Keeps** the existing radii, the dark background and the accent.
- **Takes** the `.docs` width and line-height from the blog's existing values.

### `index.html`: replace the body and the font link

```html
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;600&display=swap" rel="stylesheet">
...
<body>
  <header><a href="/" class="wordmark"><img src="assets/logo.svg" alt="" width="28" height="28"> Ledgerline</a></header>
  <main>
    <section class="hero">
      <h1>See which invoices are paid and which are overdue</h1>
      <p class="lede muted">Bookkeeping for small agencies. Ledgerline matches bank transactions to invoices and flags what is overdue.</p>
      <a class="btn" href="/signup">Create a workspace</a>
    </section>

    <section class="section">
      <h2>What Ledgerline does</h2>
      <div class="features">
        <div class="card"><h3>Bank matching</h3><p class="muted">Matches bank transactions to invoices by amount and reference.</p></div>
        <div class="card"><h3>Overdue alerts</h3><p class="muted">Emails you when an invoice passes its due date.</p></div>
        <div class="card"><h3>Month close</h3><p class="muted">A checklist for closing the books each month.</p></div>
      </div>
    </section>

    <section class="section">
      <h2>How it works</h2>
      <ol>
        <li><h3>Connect a bank feed</h3><p class="muted">Connect your bank through Plaid.</p></li>
        <li><h3>Import open invoices</h3><p class="muted">Upload a CSV with number, client, amount and due date.</p></li>
        <li><h3>Check the ledger</h3><p class="muted">Each invoice shows Paid or Overdue and when it was matched.</p></li>
      </ol>
    </section>

    <section class="section">
      <h2>Pricing</h2>
      <div class="card price"><h3>$29 / month</h3><p class="muted">Up to 3 bank accounts.</p><p class="muted">Cancel anytime.</p></div>
    </section>
  </main>
</body>
```

What this changes:
- **Deleted:** the glow, art, video, ASCII `<pre>` and canvas elements; all eyebrows, breadcrumbs, `.meta` rows and tags; the 12-node SVG; the pixel loader; and both `<script>` tags.
- **New copy comes from the repo:**
  - The hero line and lede come from the README.
  - The steps come from `docs/setup.html` steps 3 and 4 and `ledgerline.config.json`.
  - The ledger line comes from the `app/dashboard.html` columns.
- **"How it works" is now a real ordered list.** These steps happen in sequence, so the numbering means something.
- **One term for the matched object:** "bank transactions" (the README's word) replaces "bank line" in the card copy.
- **One muted text class.** Before, the three card descriptions each used a different opacity.

### Files to delete once nothing references them

`js/ascii-bg.js`, `js/hero-flow.js`, `assets/monet-garden.jpg`, `assets/hero-loop.mp4`, `assets/logo-chrome-3d.png`.

### `docs/setup.html`

- Add `<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;600&family=Geist+Mono&display=swap" rel="stylesheet">`. The page currently names fonts it never loads.
- The new `.docs ol { list-style: none }` rule stops the steps showing two numbers ("1." from the list plus "1." in the heading). The numbers stay in the h2s, which "until step 3 is done" depends on.

### `app/dashboard.html`

Add the same Geist + Geist Mono `<link>`. The `.ts` timestamps and the body text currently fall back to system fonts.

## Copy findings

| ID | Before | After | Score | Why |
|---|---|---|---|---|
| CP1 | "Bookkeeping, *finally* calm" | "See which invoices are paid and which are overdue" | 5, HIGH | Doesn't say what the product does or who it's for. The italic word is the vaguest word in the line. |
| CP2 | "Everything your books *need*" | "What Ledgerline does" | 3, MEDIUM | Any three products could use it unchanged. Overclaims a list of three features. |
| CP3 | "One engine, *every* integration" | "How it works" plus the three real steps | 4, MEDIUM | Absolute claim. Only Plaid has any evidence in the repo. |
| CP4 | "Simple pricing" | "Pricing" | 2, LOW | Low priority. Do it alongside the others. |
| CP5 | "Start free" | "Create a workspace" (the docs' own step 1) | 4, MEDIUM | The only plan shown is $29/month, so "free" contradicts the page. |

- **CP5 is blocked on a fact:** if a free trial exists, the label should name it with its real length.
- **CC1, headline formula convergence:** the h1 and two h2s all follow "[noun phrase], *[word]* [word]". The section anatomy also repeats: numbered eyebrow, then code breadcrumb, then heading, three times. The rewrites above give each section its own job.

## Quality defects

- **Q1. The hero's product sentence is effectively invisible (`js/hero-flow.js`, `index.html:18`).**
  - The sentence is painted on a canvas marked `aria-hidden="true"`, so screen readers, find-in-page, selection and translation all miss it.
  - The script uses the bare import `"@chenglou/pretext"`, and the repo has no bundler, import map or `package.json`. The module most likely fails to load in a browser, which would leave the canvas blank for everyone.
  - Fixed by the `<p class="lede">` above.
- **Q2. The ASCII overlay hurts accessibility and performance (`js/ascii-bg.js`, `index.html:14`).**
  - The `<pre>` is not `aria-hidden`, so assistive technology can read 60 rows of ramp characters.
  - `requestAnimationFrame` runs every frame forever, with no pause when the page is hidden and no `prefers-reduced-motion` check.
  - The source video is a 3-byte stub.
- **Q3. Several text colours fail contrast** (measured against flat #050507; the glow, art and grid behind them make it worse):

  | Element | Alpha | Size | Contrast | Result |
  |---|---|---|---|---|
  | `.meta` | .35 | 10px | 3.10:1 | fails |
  | `.eyebrow` | .4 | 11px | 3.71:1 | fails |
  | `.ghost` | .45 | body | 4.49:1 | just under 4.5 |
  | `.ascii` | .3 | | 2.53:1 | fails |

  The new `--text-muted` (.7) measures 9.8:1.
- **Q4. Claims with no evidence in the repo (UNVERIFIED):**
  - `99.99% UPTIME`, `v2.4.1`, `● ONLINE` and `SYS.OK` are static text, not live data.
  - The `AI` and `SMART` tags conflict with the stated mechanism ("by amount and reference"). Nothing supports `SECURE`.
  - The diagram shows Stripe, QuickBooks, Xero, Salesforce, HubSpot, Slack, Gmail, Notion, Shopify and OpenAI. Only Plaid is evidenced (`ledgerline.config.json`, docs step 3).
  - "matches every bank line" and "closes your month" overstate a matching feature and a checklist.
  - "Cancel anytime." needs confirmation of the billing terms. Keep it only if billing confirms.
- **Q5. The diagram has no styles (CANDIDATE).** There is no CSS for `.diagram`, `.nodes` or `.beam`. SVG defaults would draw black circles, black labels and black-filled paths on #050507, so the diagram is likely unreadable.
- **Q6. The pixel loader never stops.** `#loading` is always visible and animates forever with `steps(3)`. Nothing toggles it, it has no label, and it ignores reduced motion.
- **Q7. The header logo is broken.** It points at a 3-byte stub PNG at 160×40, while a valid `logo.svg` sits next to it.
- **Q8. Fonts are named but never loaded** on `docs/setup.html` and `app/dashboard.html`.
- **Q9. Smaller issues:** the homepage has no `<main>` landmark, and `.btn` has no hover or focus state. Both are fixed above.

## Decisions to preserve

- **P1.** Fraunces 600 for the blog title at -0.01em (`blog/close-the-month.html:4`). It is documented in the README, scoped to article titles, and the tracking is normal optical correction.
- **P2.** The dashboard's Paid and Overdue pills, its 11px mono timestamps and its table row dividers. These are real state and real data in a dense table, which is exactly where chips and hairlines belong.
- **P3.** The numbered docs steps. They are a real sequence ("Bank matching will not run until step 3 is done"), and the config example matches `ledgerline.config.json`.
- **P4.** The dark homepage theme, the #2F6FEB accent and the vector `logo.svg`.
- **P5.** The card body copy ("by amount and reference", "passes its due date"). It names actual mechanisms. Also the blog intro's specific numbers (three accounts, about 60 invoices, 40 minutes).

## Decisions you need to make

- **BLOCKED: CONTENT REQUIRED. Free trial or not?** This decides the CTA label. "Create a workspace" is the safe default.
- **BLOCKED: CONTENT REQUIRED. A ledger screenshot for the hero.** No asset exists yet. Capture `app/dashboard.html` after confirming that Northwind, Bluefin Studio and Okra & Co are demo data.
- **BLOCKED: CONTENT REQUIRED. Which integrations beyond Plaid are real?** List the real ones as plain names in step 1.
- **BLOCKED: DESIGN DECISION REQUIRED. The wordmark lockup.** I paired `logo.svg` with "Ledgerline" set in Geist 600. Swap in an official wordmark if one exists.
- **BLOCKED: DESIGN DECISION REQUIRED. A separate display face for marketing headings?** The README documents only Geist for UI, so the repair defaults to Geist rather than picking a new face.

## Verification limits

Nothing was rendered:
- **Visual claims:** dominance, the black-on-black diagram and stacked-effect legibility are all candidates.
- **Contrast:** computed against the flat background colour only.

Once you've confirmed the blocked items, I can apply these changes.