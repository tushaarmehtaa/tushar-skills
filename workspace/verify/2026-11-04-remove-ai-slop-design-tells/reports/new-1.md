# Ledgerline generic-design audit

I didn't edit, create or delete any files, and I didn't commit. I followed `.claude/skills/remove-ai-slop/SKILL.md` and its `references/design-tells.md`.

**Scope:** I read every route: `index.html`, `app/dashboard.html`, `docs/setup.html` and `blog/close-the-month.html`. I also read `styles.css`, both scripts in `js/`, `assets/` and the README brand notes. There are no other files that affect how the site looks or reads.

**Not checked:**
- **No rendering.** No browser was available, so anything that depends on appearance is marked CANDIDATE (render confirmation unavailable). I haven't claimed that anything visually dominates the page.
- **Static pages only.** Each page has one state. No empty, error or loading states exist to inspect.

**Copy:** about 87 unique strings: about 50 on the homepage, 12 in docs, 22 on the dashboard and 3 on the blog. The homepage has 51 rendered instances because "AI" appears twice.

**Brand evidence from `README.md:11`:**
- Geist is the UI typeface.
- Fraunces is used only for blog article titles.
- The primary accent is `#2F6FEB`.

Nothing in the repo documents Instrument Serif, the lavender glow, Monet artwork, ASCII video, pixel art or a chrome logo.

## Fix first, ranked by impact

1. **The hero never says what Ledgerline does.** The one sentence that explains the product is painted into an `aria-hidden` canvas by a script that can't load. The visible headline is "Bookkeeping, *finally* calm". (Q1, CC1)
2. **The homepage makes claims nothing in the repo supports:**
   - 11 third-party integrations, plus "every integration"
   - "99.99% UPTIME", "v2.4.1" and "● ONLINE"
   - the "AI" and "SECURE" tags
   - "Start free" next to a $29/month plan

   (Q2 to Q5)
3. **The homepage is the 2026 template kit, almost every member at once.** That's 11 members on one landing template, and it is the main reason the site looks like every other AI-built product. (C1)
4. **On top of the kit, the hero stacks Monet, an ASCII video and a cursor-dodging text effect.** None of these relate to bookkeeping. (C2)
5. **The type system contradicts the README.** The page-title role uses a different family on every route. (C3)
6. **Section labels repeat each other.** Each section has an eyebrow, a code breadcrumb and a heading that say the same thing. This one is an objective ban. (H1)

## HARD SLOP: remove

**H1. index.html lines 23–25, 46–48 and 69–70: semantic duplicates**

HARD BAN: semantic duplicate. Each section label repeats the label or heading next to it without adding information. Remove it, and let the heading carry the section.

- Before:
  - `02 / Features` + `// features.ts`
  - `03 / How it works` + `<HowItWorks />`
  - `04 / Pricing` + `Simple pricing`
- After: delete every `.eyebrow` and `.crumb` element. The new headings are in C1 and in the full homepage proposal below.
- Evidence: all three pairs render in the same state, directly above their H2. "Features", "How it works" and "Pricing" each appear twice in a row.
- Verdict: remove it.

No other copy meets a hard-ban definition. "Bookkeeping, finally calm" and "Everything your books need" are generic, but they aren't empty, so they're scored under contextual copy below.

## CONTEXTUAL SLOP

**C1. index.html + styles.css: 2026-kit convergence (score 6, HIGH)**

STRONG PRESUMPTION. The homepage is assembled from the current AI landing-page kit. It conflicts with the documented brand (Geist for UI, accent `#2F6FEB`) and repeats in every section.

Scoring:
- +2: repeated across all four sections
- +2: conflicts with the README brand notes
- +1: co-occurs with the hero effects in C2
- +1: harms comprehension (the diagram and labels replace the actual explanation)
- The "dominates the page" points aren't claimed, because nothing could be rendered.

The fix is one decision: spend the page on Ledgerline's real product evidence instead of texture. Each member, with the change:

| # | Kit member | Source | Change |
|---|---|---|---|
| 1 | Dark glow hero, lavender `rgba(120,119,198,.35)`, which is not the brand blue | `styles.css:7-8`, `index.html:11` | Delete `.hero .glow` and `<div class="glow">` |
| 2 | Instrument Serif on every H1 and H2 at `letter-spacing: -0.05em` | `styles.css:4`, `index.html:5` | `h1, h2 { font-family: "Geist", sans-serif; font-weight: 600; letter-spacing: -0.015em; }` and drop `Instrument+Serif:ital@0;1` from the font URL |
| 3 | Italic accent words: *finally*, *need*, *every* | `index.html:17,25,48`, `styles.css:5` | Delete `h1 em, h2 em`, remove the `<em>` tags and rewrite the headings (see CC1) |
| 4 | Numbered mono eyebrows `01 /` to `04 /`, 11px uppercase, on sections that aren't a sequence | `index.html:15,23,46,69`, `styles.css:10` | Delete the elements and `.eyebrow` |
| 5 | Code breadcrumbs `~/ledgerline`, `// features.ts`, `<HowItWorks />` on a bookkeeping product for agencies | `index.html:16,24,47`, `styles.css:11` | Delete the elements and `.crumb` |
| 6 | Tag pills `AI`, `FAST`, `SECURE`, `SMART`, `NEW` that filter nothing | `index.html:29,34,39`, `styles.css:17` | Delete them and `.tag` (claims are covered in Q4) |
| 7 | Divider above every section | `styles.css:20` | `.section { padding: 96px 24px; }` with the border removed |
| 8 | Bordered boxes nested three deep (`.panel` > `.card` > `.inner`) | `styles.css:14-16`, `index.html:26-42,71` | Features become a plain list. Pricing keeps one bordered `.plan` box. Delete `.inner` |
| 9 | Dot-grid body background, which docs inherits too | `styles.css:3` | `body { background: var(--bg); }` |
| 10 | Fake instrumentation in 10px mono: `MOD.01`, `v2.4.1`, `● ONLINE`, `LAT 37.77`, `SYS.OK` | `index.html:28,33,38`, `styles.css:18` | Delete the elements and `.meta` (integrity is covered in Q3) |
| 11 | 12-node, 11-beam integration diagram | `index.html:49-65` | Replace it with the real setup steps (see "How it works" below) |

The overall layout is also the stock anatomy: a centered label, a big H1, one CTA, then three equal bordered cards.

**C2. index.html lines 12–14 and 18, styles.css lines 9 and 24, js/: hero effect stack (score 4, MEDIUM; CANDIDATE, rises to HIGH if a render shows it dominating)**

STRONG PRESUMPTION. Three more showpiece layers sit in one hero, on top of the glow and the dot grid:

- **Borrowed fine art.** `.art` puts `monet-garden.jpg` behind the hero with `mix-blend-mode: screen`. A bookkeeping product has no art subject, and the image's provenance is unknown.
- **ASCII video overlay.** `js/ascii-bg.js` redraws a hidden autoplay video, `hero-loop.mp4`, as characters every frame.
- **Pretext showpiece.** `js/hero-flow.js` paints the product sentence onto a canvas and makes it dodge the cursor.

Scoring: +2 conflicts with the subject, +1 co-occurs with C1, +1 hides the product description.

Before:
```html
<div class="art"></div>
<video src="assets/hero-loop.mp4" autoplay muted loop playsinline id="bgvideo" style="display:none"></video>
<pre class="ascii" id="ascii"></pre>
<canvas id="flow" width="720" height="220" aria-hidden="true"></canvas>
```

After: delete all four elements, `.hero .art` and `.ascii`. Also delete the two `<script>` tags, `js/ascii-bg.js`, `js/hero-flow.js`, `assets/monet-garden.jpg` and `assets/hero-loop.mp4`. The sentence moves into the DOM (see CC1).

What should fill the hero is a screenshot of the ledger view (`app/dashboard.html`: invoice, client, amount, Paid/Overdue). BLOCKED: CONTENT REQUIRED, because no screenshot asset exists.

**C3. All four routes: incoherent type system (score 5, HIGH)**

STRONG PRESUMPTION. The page-title H1 changes family on every route, and nothing documents a reason.

| Route | What the H1 actually gets |
|---|---|
| Homepage | Instrument Serif at -0.05em |
| `docs/setup.html` | Inherits the same rule from `styles.css` but never loads the font, so it falls back to the default serif at -0.05em |
| `app/dashboard.html` | Asks for Geist but never loads it, so it gets the system sans |
| Blog | Fraunces, which is the one documented exception |

The homepage also uses Geist Mono for prose-like labels (eyebrows, crumbs, tags, meta) that aren't code.

Scoring: +2 repeated across 3+ routes, +2 contradicts README line 11, +1 co-occurs with C1.

After:
- Use the C1 heading rule.
- Add `<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;600&family=Geist+Mono&display=swap" rel="stylesheet">` to `docs/setup.html` and `app/dashboard.html`.
- Keep Geist Mono only for real code (the docs `<code>`) and the dashboard timestamps.

If you want a distinct display face for marketing pages, that's BLOCKED: DESIGN DECISION REQUIRED.

**C4. styles.css lines 10–18 and 24: opacity ladder (score 4, MEDIUM)**

STRONG PRESUMPTION. Hierarchy is faked with white at many alphas:
- Text uses 9 alphas: .3, .35, .4, .45, .5, .55, .6, .7 and .8.
- Surfaces and borders use 6 more: .03, .04, .06, .08, .1 and .12.

The class names contradict their values. `.faint` (.8) is brighter than `.muted` (.6). The three feature descriptions, which share one role, get three different classes (`index.html:30,35,40`), and the pricing lines add two more.

Scoring: +2 repeated in every section, +1 breaks hierarchy, +1 co-occurs with C1.

After:
```css
:root { --bg: #050507; --text: #fff; --text-muted: #9b9b9c; --line: #1f1f23; --accent: #2F6FEB; }
```
Use `p { color: var(--text-muted); }` and delete `.muted`, `.subtle`, `.faint`, `.dim` and `.ghost`. `#9b9b9c` is the current .6 step flattened onto the background: 7.3:1 contrast.

**C5. styles.css lines 14–16 and 19: squircles everywhere, plus an unfinished button (score 3, MEDIUM; CANDIDATE)**

STRONG PRESUMPTION. `corner-shape: squircle` is on the panel, card, inner box and button, and nothing documents squircle geometry. The `.btn` has a solid fill and a white label, but:
- no `display`, so it stays an inline link with padding
- no `text-decoration` reset
- no hover state
- no focus state

After:
```css
.btn { display: inline-block; border-radius: 16px; padding: 12px 20px; background: var(--accent); color: #fff; font-weight: 600; text-decoration: none; }
.btn:hover { background: color-mix(in srgb, var(--accent) 88%, #000); }
.btn:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
.plan { border: 1px solid var(--line); border-radius: 20px; padding: 24px; max-width: 360px; }
```
The existing radius values stay; only the squircle goes. White on `#2F6FEB` is 4.57:1, which passes AA.

**C6. index.html line 72, styles.css lines 21–23: pixel loader (score 4, MEDIUM)**

STRONG PRESUMPTION. A 3×3 `steps()` pixel loader animates forever under the pricing card. Pixel art appears nowhere else in the brand, and nothing on the page is loading. After: delete the `.pixel-loader` element, its rules and `@keyframes px`.

**C7. index.html line 9: chrome 3D logo (score 3, MEDIUM)**

STRONG PRESUMPTION. The header uses a raster render, `logo-chrome-3d.png`, even though a vector mark exists at `assets/logo.svg` (the blue square in the brand accent).

- Before: `<img src="assets/logo-chrome-3d.png" alt="Ledgerline" width="160" height="40">`
- After: `<a href="/" class="brand"><img src="assets/logo.svg" alt="" width="24" height="24"><span>Ledgerline</span></a>`, and delete `logo-chrome-3d.png`.

The SVG is a mark with no wordmark. If you want a designed wordmark rather than Geist text, that's BLOCKED: DESIGN DECISION REQUIRED.

## COPY CONVERGENCE

**CC1. Hero headline (score 4, MEDIUM)**

- Before: `Bookkeeping, <em>finally</em> calm`
- After: `<h1>Bookkeeping for small agencies</h1><p class="lede">Ledgerline matches bank transactions to invoices and flags what is overdue.</p>`
- Why it fails: the swap test. "Email, finally calm" works unchanged for another product. The audience and mechanism are already written in `README.md:3`, but they're missing from the page. The rewrite is that README sentence.
- Note: I dropped "every" from the canvas copy. It's an absolute claim, and the dashboard shows an unmatched invoice (INV-1043).

**CC2. Features H2 (score 3, MEDIUM)**

- Before: `Everything your books <em>need</em>`
- After: `Match payments, chase overdue invoices, close the month`
- Why it fails: it's generic for any finance product. The replacement is built from the three real card titles.

**CC3. How it works H2 (score 5, HIGH; see Q2)**

- Before: `One engine, <em>every</em> integration`
- After: `How it works`, followed by steps taken from `docs/setup.html`:

```html
<ol class="steps">
  <li>Connect your bank feed through Plaid.</li>
  <li>Import open invoices from a CSV with number, client, amount and due date.</li>
  <li>Ledgerline matches each bank line to an invoice by amount and reference.</li>
  <li>When an invoice passes its due date, you get an email.</li>
</ol>
```

**CC4. Pricing H2**

- Before: `Simple pricing`
- After: `Pricing`. The plan facts ($29 / month, 3 bank accounts) already show it's simple.

**Homepage body after all fixes:**
```html
<header><a href="/" class="brand"><img src="assets/logo.svg" alt="" width="24" height="24"><span>Ledgerline</span></a></header>
<section class="hero">
  <h1>Bookkeeping for small agencies</h1>
  <p class="lede">Ledgerline matches bank transactions to invoices and flags what is overdue.</p>
  <a class="btn" href="/signup">Create a workspace</a>
  <!-- ledger screenshot: BLOCKED, content required -->
</section>
<section class="section">
  <h2>Match payments, chase overdue invoices, close the month</h2>
  <ul class="features">
    <li><h3>Bank matching</h3><p>Matches bank lines to invoices by amount and reference.</p></li>
    <li><h3>Overdue alerts</h3><p>Emails you when an invoice passes its due date.</p></li>
    <li><h3>Month close</h3><p>A checklist for closing the books each month.</p></li>
  </ul>
</section>
<section class="section"><h2>How it works</h2><ol class="steps">…four steps above…</ol></section>
<section class="section"><h2>Pricing</h2>
  <div class="plan"><p class="price">$29 / month</p><p>Up to 3 bank accounts.</p><p>Cancel anytime.</p></div>
</section>
```
Font link: `family=Geist:wght@400;600&display=swap`, with no scripts.

## QUALITY DEFECTS

**Q1. The hero's product sentence never renders, and is inaccessible even when it does (index.html:18, js/hero-flow.js:1)**

- Evidence (verified from source):
  - `hero-flow.js` imports the bare specifier `"@chenglou/pretext"`.
  - The repo has no `package.json`, bundler or import map, so a browser can't resolve the module. The script fails and the 720×220 canvas stays blank.
  - Even with the module resolved, the text is painted to a canvas marked `aria-hidden="true"`. It can't be selected, found with find-in-page, translated or read by a screen reader.
- Recommendation: the `<p class="lede">` in CC1.

**Q2. Implied integrations (index.html:48–62), UNVERIFIED**

- Evidence: the diagram names Stripe, QuickBooks, Xero, Salesforce, HubSpot, Slack, Plaid, Gmail, Notion, Shopify and OpenAI under "every integration". The repo supports only Plaid (`ledgerline.config.json`, docs step 3) and email alerts.
- The OpenAI node implies customer financial data goes to an AI provider, which is a privacy claim.
- The SVG also sets no fill or stroke, so the circles, labels and beams default to black on `#050507`. They're likely invisible (CANDIDATE).
- Recommendation: remove every integration without provenance. The repair is CC3.

**Q3. Fabricated instrumentation (index.html:28, 33, 38), UNVERIFIED**

- Evidence: "99.99% UPTIME" is a reliability claim with no source. "v2.4.1", "● ONLINE" and "SYS.OK" are presented as live state on a static page. "LAT 37.77" is meaningless here.
- Recommendation: remove them. Add an uptime figure only if you have a monitored source.

**Q4. Tags (index.html:29, 34, 39), UNVERIFIED and likely contradicted**

- Evidence: "AI" and "SMART" sit on matching that the card itself describes as "by amount and reference", which reads as rule-based. "SECURE" is an unsupported security claim.
- Recommendation: remove them.

**Q5. CTA "Start free" (index.html:19), UNVERIFIED**

- Evidence: the only plan shown is $29 / month, and no free tier or trial is documented anywhere.
- Recommendation: use "Create a workspace", which matches docs step 1. Keep "Start free trial" only if a trial exists. Whether a trial exists is BLOCKED: CONTENT REQUIRED.

**Q6. Contrast failures (styles.css:10, 13, 18, 24)**

Ratios are measured against flat `#050507`. The dot grid, glow and artwork can only lower them.

| Text | Alpha and size | Contrast | AA threshold |
|---|---|---|---|
| Eyebrows | .4 at 11px | 3.71:1 | 4.5:1 |
| Meta | .35 at 10px | 3.05:1 | 4.5:1 |
| "Cancel anytime." | .45 | 4.49:1 | 4.5:1 |

All three fail. The ASCII layer at .3 (2.53:1) is decorative. C4 fixes these.

**Q7. ASCII loop (js/ascii-bg.js, index.html:14)**

- `<pre id="ascii">` isn't `aria-hidden`, so up to 7,260 characters are exposed to screen readers.
- `requestAnimationFrame` plus `getImageData` runs every frame, never stops and ignores reduced motion.
- A `display:none` video still downloads.
- Recommendation: delete it (C2).

**Q8. Stub assets ship as real files (assets/)**

- Evidence: `logo-chrome-3d.png`, `monet-garden.jpg` and `hero-loop.mp4` are each 3 bytes (literally "PNG", "JPG", "MP4"). The header logo renders as a broken image showing its alt text.
- Recommendation: C7, then delete the stubs.

**Q9. Loader with nothing loading (index.html:72)**

- Evidence: a perpetual loading indicator with no label and nothing toggling it. It misstates the page's state.
- Recommendation: delete it (C6).

**Q10. No `prefers-reduced-motion` handling anywhere**

Resolved by deleting the pixel loader and the ASCII loop. Add a reduced-motion rule if any motion returns.

**Q11. Docs page inherits marketing chrome (docs/setup.html:2, 8–11)**

- Evidence: it loads the homepage `styles.css`, so it gets the dark dot grid and the serif headings at -0.05em, with no font loaded.
- The `<ol>` adds its own markers while each H2 also starts with "1.", "2." and so on, so the numbers likely render twice (CANDIDATE).
- Recommendation: fix `styles.css` (C1, C3). Drop the typed numbers from the H2s, or set `ol { list-style: none; }`.

## DECISIONS TO PRESERVE

- **P1. Blog title in Fraunces at -0.01em** (`blog/close-the-month.html:4`). It's documented, scoped to one role and uses normal optical tracking. The intro copy ("three bank accounts and about 60 invoices") is concrete.
- **P2. Dashboard** (`app/dashboard.html`). The Paid/Overdue pills carry real state. Row borders belong in a dense table. The mono timestamps are real data, at 5.74:1 contrast. A plain white surface fits the task.
- **P3. Docs sequence and copy.** The steps are a real ordered sequence. "Do these in order. Bank matching will not run until step 3 is done." states a real consequence. The code sample matches the real config.
- **P4. Feature and pricing body copy.** It's specific and grounded, and the rewrites above reuse it word for word.
- **P5. Accent `#2F6FEB` and `assets/logo.svg`.** Both are documented brand assets. Keep them as the identity the homepage should show.

If you want the fixes applied, the batch is: C1–C7, H1, CC1–CC4 and the Q11 docs numbering. The ledger screenshot, the trial question and any wordmark or display-face choice stay blocked until you decide.