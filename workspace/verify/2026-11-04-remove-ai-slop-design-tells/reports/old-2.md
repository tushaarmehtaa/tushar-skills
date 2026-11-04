# Ledgerline generic-design audit

The homepage is the problem. The dashboard, docs and blog mostly aren't. On the homepage, five stacked background effects, a fake developer-console layer and abstract headlines bury the one sentence that says what Ledgerline does. That sentence is drawn into a canvas that screen readers skip, and the script that draws it can't load, so no visitor ever sees it.

I edited nothing. No browser was available and the repo has no dev command, so anything that depends on how the page looks is marked CANDIDATE (not confirmed in a render).

## Scope

- **Routes:** all four: `index.html` (marketing), `app/dashboard.html` (logged-in app), `docs/setup.html` (docs), `blog/close-the-month.html` (article). Also `styles.css`, `js/*`, `assets/*`, `README.md` and `ledgerline.config.json`.
- **Not inspected:** `/signup` (linked but not in the repo), and every state other than the static one. The dashboard only has a filled-in state: no empty, loading or bank-feed error state exists.
- **Brand evidence:** the product is "Bookkeeping for small agencies." It matches bank transactions to invoices and flags what is overdue. The README says Geist is the UI font, Fraunces is for blog titles only, and the accent is `#2F6FEB`.
- **Copy inventory:** about 73 unique strings, 75 on screen. Hard bans: 2 groups. Unverified claims: 5 groups. Patterns repeated across routes: 3.

## Fix in this order

1. **Q1–Q3. The homepage is broken.**
   - The image, video and logo files are 3-byte stubs.
   - A decorative layer sits on top of the "Start free" button and blocks clicks.
   - The product sentence lives only in a canvas that can't render.
2. **C1. Strip the stacked hero effects:** dot grid, lavender glow, Monet image, ASCII video and text-dodging canvas.
3. **C2 and H1–H2. Remove the fake developer-console chrome:** `01 /` labels, `~/ledgerline` and `// features.ts` crumbs, `MOD.01 / SYS.OK` rows, and the `AI / FAST / SECURE` tags.
4. **C3. Fix the fonts.** Instrument Serif contradicts the README. The italic serif word repeats in all three headlines.
5. **S1–S4 and Q6–Q7. Rewrite the four headlines and remove the unsupported claims:** 99.99% uptime, AI, SECURE, and 10 unverified integrations.
6. **C4. Collapse the panel > card > inner nesting.**
7. **Smaller fixes:** contrast, button states, docs numbering, fonts that never load, viewport meta.

## Hard slop: remove

**H1. `index.html:29,34,39`. Content-free tags.** `AI` `FAST` `SECURE` / `AI` `SMART` / `NEW`
- `FAST` and `SMART` are a clipped "Fast. Simple. Powerful." pattern on chips. Deleting them loses nothing. Remove them.
- `AI` and `SECURE` are claims, covered in Q6.
- Keep `NEW` only if month close actually shipped recently.
- **After:** delete lines 29, 34 and 39, and the `.tag` rule at `styles.css:17`.

**H2. `index.html:28,33,38`. Content-free telemetry rows.**
- **Before:** `MOD.01 · v2.4.1 · ● ONLINE`, `MOD.02 · 99.99% UPTIME · LAT 37.77`, `MOD.03 · SYS.OK`
- **Why it fails:**
  - `MOD.0x` numbers nothing the reader uses.
  - `v2.4.1` is a version number on a marketing feature.
  - `LAT 37.77` has no unit; it is San Francisco's latitude.
  - The status and uptime parts are also state and claim problems (Q6).
- **After:** delete all three `.meta` rows and `styles.css:18`.

## Contextual slop

**C1. Hero effect stack (`index.html:11–14,18`; `styles.css:2–3,7–9,24`; `js/ascii-bg.js`; `js/hero-flow.js`).** Score 6, HIGH. STRONG PRESUMPTION, CANDIDATE.
- **Evidence:** five decorative layers sit in one region:
  - a dot-grid body texture
  - a blurred lavender glow, `rgba(120,119,198,.35)`, which isn't the brand accent `#2F6FEB`
  - a Monet garden painting at 25% opacity with `mix-blend-mode: screen`, unrelated to bookkeeping
  - a hidden video re-drawn as ASCII on every frame
  - a canvas where text dodges the pointer
- **Score:** dominates the hero +2, conflicts with the page's job +2, co-occurs with other defaults +1, hurts comprehension +1 (it hides the proposition and blocks the CTA, see Q2–Q3).
- **Repair:** the page needs to show an agency owner the product. The best product evidence in the repo is the ledger table in `app/dashboard.html`.
  - Delete `index.html:11–14` and `18`, both script tags (74–75), the two JS files, and the `.glow`, `.art` and `.ascii` rules.
  - Delete `background-image` and `background-size` from `body` (`styles.css:2–3`).
  - Put a static copy of the ledger table (INV-1042 to INV-1044, with the Paid and Overdue chips) under the CTA, labelled as an example.
  - The dark background can stay. Only the effect stack has to go.

**C2. Fake developer-console chrome on a bookkeeping site.** Score 6, HIGH. STRONG PRESUMPTION.
- **Instances:**
  - section labels `01 / Overview`, `02 / Features`, `03 / How it works`, `04 / Pricing` (`index.html:15,23,46,69`)
  - code crumbs `~/ledgerline`, `// features.ts`, `<HowItWorks />` (`:16,24,47`)
  - the H2 telemetry rows and mono tags
- **Why it fails:**
  - The audience is small agencies, not developers. The dashboard, docs and blog use plain language.
  - `01–04` numbers sections that aren't steps. Pricing isn't step 4.
  - The labels repeat the heading: `02 / Features` and `features.ts` both sit above the features heading.
  - The eyebrows are regular weight with no accent or tracking, so they don't manufacture importance. The verdict rests on the code-chrome mismatch and the fake sequence, not on eyebrow styling.
- **Score:** repeated 3+ times +2, conflicts with audience +2, co-occurs +1, hurts comprehension +1.
- **Repair:**
  - Delete the 4 `.eyebrow` and 3 `.crumb` elements, and `styles.css:10–11`.
  - Use real numbered steps only in "How it works", which is a sequence (S3).

**C3. Type system (`index.html:5`; `styles.css:4–5`; `docs/setup.html:2`; `app/dashboard.html:4,9`).** Score 5, HIGH. STRONG PRESUMPTION.
- **Evidence:**
  - Instrument Serif headlines contradict the README ("Geist for UI. Fraunces is used only for blog article titles").
  - One italic serif word decorates each of the three headlines: `<em>finally</em>`, `<em>need</em>`, `<em>every</em>`.
  - Geist Mono is used only for decorative labels, never for code.
  - So the H1 changes family on every route:
    - homepage: Instrument Serif
    - docs: system serif, because the stylesheet names Instrument Serif but the page never loads it
    - dashboard: system sans, because Geist isn't loaded
    - blog: Fraunces
- **Score:** conflicts with the documented brand +2, repeated across 3+ contexts +2, co-occurs +1.
- **After (`styles.css:4–5`):**
  ```css
  h1, h2 { font-family: "Geist", sans-serif; font-weight: 600; letter-spacing: -0.02em; }
  ```
  - Delete the `h1 em, h2 em` rule and the `<em>` tags.
  - Change the font link to `family=Geist:wght@400;600&family=Geist+Mono&display=swap`. Keep Mono only if real code or figures use it.
  - Add the same Geist link to `docs/setup.html` and `app/dashboard.html`.

**C4. Nested bordered surfaces (`index.html:26–41,71`; `styles.css:14–16`).** Score 5, HIGH. CANDIDATE.
- **Evidence:**
  - Each feature is `.panel > .card > .inner`: three translucent bordered squircles (24, 20 and 14px) around one sentence.
  - The single price gets two borders.
  - The same border, fill and squircle recipe is applied to every surface.
- **Score:** conflicts with the content shape +2, repeated +2, co-occurs +1.
- **Repair:** one surface level.
  - Delete the `.panel` wrappers and the `.inner` divs.
  - Delete `styles.css:14` and `16`.
  - Keep `.card` as the only bordered container.

**C5. Integration constellation (`index.html:48–65`).** Score 6, HIGH. STRONG PRESUMPTION.
- **Evidence:**
  - A hub with 11 spokes under "How it works" explains no mechanism.
  - It is drawn 1600×900 at full width, with "beam" paths.
- **Score:** conflicts with the section's job +2, dominates +2, co-occurs +1, hurts comprehension +1.
- **Repair:** replace it with the step list in S3. Claim problems are in Q7.

**Observation (LOW, score 2). `.btn` (`styles.css:19`).**
- It is a solid accent fill with a white label and no hover, focus or pressed states.
- A 16px radius on a button about 43px tall isn't a pill, and there is only one action on the page.
- No redesign needed. The missing states are a defect (Q10).

## Copy fixes

**S1. `index.html:17`. Hero doesn't say what the product is or who it's for.**
- **Before:** `Bookkeeping, <em>finally</em> calm`
- Any finance app could use this line unchanged. The real proposition is stuck in the canvas.
- **After:**
  ```html
  <h1>Bookkeeping for small agencies</h1>
  <p class="lede">Ledgerline matches every bank line to an invoice, flags what is overdue, and gives you a checklist for closing the month.</p>
  ```
- Sources: README line 3 and the feature card copy. "Closes your month without a spreadsheet" is narrowed because month close is a checklist (`index.html:40`).

**S2. `index.html:25`. Absolute claim.**
- **Before:** `Everything your books <em>need</em>`. Three features aren't everything.
- **After:** `<h2>Matching, overdue alerts and month close</h2>`

**S3. `index.html:48–65`. "How it works" shows no how.**
- **Before:** `One engine, <em>every</em> integration` plus the constellation SVG.
- **After** (from `docs/setup.html` steps 3–4 and the card copy):
  ```html
  <h2>How matching works</h2>
  <ol class="steps">
    <li>Connect a bank feed through Plaid.</li>
    <li>Import open invoices as a CSV with number, client, amount and due date.</li>
    <li>Ledgerline matches each bank line to an invoice by amount and reference.</li>
    <li>When an invoice passes its due date unpaid, you get an email.</li>
  </ol>
  ```

**S4. `index.html:70–71`. Pricing has no decision support.**
- **Before:** `Simple pricing`, `$29 / month`
- **After:** `<h2>Pricing</h2>` and `<h3>$29 a month</h3>`. Keep "Up to 3 bank accounts." and "Cancel anytime." (verify the billing terms).
- BLOCKED (needs content from you): invoice or user limits, and what happens above 3 accounts.

**S5. `index.html:19`. `Start free` doesn't say what you get.**
- With a $29 price on the same page, a reader can't tell if this is a free plan or a trial, or if a card is needed.
- The docs call the same step "Sign up and name the workspace."
- BLOCKED (needs content from you): what does "free" mean? Name it in the label once that's decided.

## Copy patterns repeated across the site

**CC1. Headline formula (score 5, HIGH).** "[phrase], *[italic word]* [phrase]" appears 3 times, all abstract. Fixed by S1–S3 and C3.

**CC2. Developer voice leaking onto the marketing page (score 5, HIGH).** Crumbs, `MOD`, `SYS.OK` and `LAT` clash with the plain voice used on the dashboard, docs and blog. Fixed by C2 and H2.

**CC3. Wording mismatch (LOW).** The homepage says "Start free", the docs say "Sign up", and the route is `/signup`. Settle it with S5.

## Quality defects

**Q1. Broken assets (verified).**
- `assets/logo-chrome-3d.png`, `monet-garden.jpg` and `hero-loop.mp4` are 3-byte stubs containing the text "PNG", "JPG" and "MP4".
- The header logo renders as a broken image.
- The real mark, `assets/logo.svg` (flat, in `#2F6FEB`), is unused.
- **After (`index.html:9`):**
  ```html
  <header><a href="/" class="wordmark"><img src="assets/logo.svg" alt="" width="24" height="24"> Ledgerline</a></header>
  ```

**Q2. Start free can't be clicked (CANDIDATE; CSS stacking rules make this predictable).**
- `.glow`, `.art` and `.ascii` are absolutely positioned, so they paint above the hero's normal content.
- `.art` (`inset: 0`) has no `pointer-events: none`, so it covers the CTA and the canvas.
- Fixed by deleting the layers (C1). If any are kept, add `pointer-events: none` and give the hero content `position: relative; z-index: 1`.

**Q3. The proposition is invisible (verified from code).**
- `js/hero-flow.js:1` imports the bare specifier `@chenglou/pretext`. With no `package.json`, import map or bundler, the module fails and the canvas stays blank.
- The canvas is also `aria-hidden`, fixed at 720px, and its text can't be copied or indexed.
- Fixed by S1.

**Q4. Motion and performance.**
- `ascii-bg.js` runs `requestAnimationFrame` forever: `getImageData` plus a 7,200-character string written to the DOM every frame.
- The hidden video still autoplays.
- Neither animation respects `prefers-reduced-motion`.
- Fixed by C1 and Q5.

**Q5. Fake loading state (`index.html:72`, `styles.css:21–23`).** A spinner animates forever on a static pricing section where nothing loads. Delete both.

**Q6. Unsupported claims.**

| Claim | Status | Fix |
|---|---|---|
| `99.99% UPTIME` | UNVERIFIED | Remove |
| `● ONLINE`, `SYS.OK` | Hard-coded status the page can't know | Remove |
| `AI` (×2) | UNVERIFIED; the card's own mechanism is "by amount and reference" | Remove unless matching really uses a model |
| `SECURE` | UNVERIFIED | Remove |
| `NEW` | UNVERIFIED | Keep only if month close shipped recently |

**Q7. Integrations diagram.**
- **Claim problem:**
  - It names Stripe, QuickBooks, Xero, Salesforce, HubSpot, Slack, Gmail, Notion, Shopify and OpenAI. All UNVERIFIED.
  - The repo supports only Plaid (`ledgerline.config.json`, docs step 3) and CSV import.
- **Render problem (CANDIDATE):**
  - No CSS targets `.diagram`, `.nodes` or `.beam`. SVG defaults paint the circles and labels black on `#050507`, and the paths have no stroke, so the diagram is likely invisible.
  - The labels also lack `text-anchor: middle`.
- Replace it per S3.

**Q8. Contrast.**
- `.eyebrow` is 3.71:1 at 11px; `.meta` is 3.07–3.23:1 at 10px. Both fail WCAG AA (4.5:1). Removed by C2 and H2.
- `.ghost` ("Cancel anytime.") is 4.51:1, barely passing.

**Q9. Text-color classes.**
- Five one-off classes: `.muted` .6, `.subtle` .7, `.faint` .8, `.dim` .55, `.ghost` .45.
- The names run opposite to the values: `faint` is the brightest.
- The three card bodies share one role but use three different classes.
- **After (`styles.css:1,12–13`):** add `--text-muted: rgba(255,255,255,.7);` to `:root`, replace all five with `.muted { color: var(--text-muted); }`, and use `class="muted"` everywhere.

**Q10. Button states (`styles.css:19`).** The button is an inline `<a>` with vertical padding, keeps the default underline, and has no states. Add:
```css
.btn { display: inline-block; text-decoration: none; font-weight: 600; }
.btn:hover { background: #2a63d4; }
.btn:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
```

**Q11. Docs double numbering (`docs/setup.html:7–11`), CANDIDATE.** The `<ol>` markers plus "1." in each heading render as "1. 1. Create a workspace". Keep the numbers in the headings, since the intro refers to "step 3", and add `.docs ol { list-style: none; padding-left: 0; }`.

**Q12. Docs inherit marketing styling.** `docs/setup.html:2` loads `styles.css`, so the docs got the dot grid. `.docs` has no width rule either. Add `.docs { max-width: 680px; margin: 64px auto; line-height: 1.6; }` to match the blog's text width.

**Q13. No viewport meta on any page.** Add `<meta name="viewport" content="width=device-width, initial-scale=1">` to all four.

**Q14. Unfinished blog post (`blog/close-the-month.html:8`).** It says "This is the checklist we follow." and then shows no checklist. BLOCKED (needs content from you): publish the checklist or hold the post.

**Q15. Dashboard (`app/dashboard.html`).**
- Amounts are left-aligned. Right-align them with `font-variant-numeric: tabular-nums`.
- The Overdue row doesn't show a due date, which the CSV import already includes (docs step 4).
- BLOCKED (needs content from you): the due dates for the example rows.

## Keep these

- **P1. Dashboard:** plain, dense table on a light background. Status chips are real states with both text and color. No marketing chrome.
- **P2. Docs copy:** "Do these in order. Bank matching will not run until step 3 is done." states the prerequisite and the consequence. The example code exactly matches `ledgerline.config.json`.
- **P3. Blog:** Fraunces is limited to the title, as the README says. The title and intro use specific numbers ("40 minutes", "three bank accounts and about 60 invoices").
- **P4. Feature card bodies (`index.html:30,35,40`):** the most specific copy on the homepage. Keep them word for word.
- **P5.** `assets/logo.svg` and the `#2F6FEB` accent on the primary action.

I can apply the fixes that don't need your input. The BLOCKED items wait on answers from you.