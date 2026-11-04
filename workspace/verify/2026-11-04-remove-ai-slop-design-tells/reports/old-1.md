# Ledgerline generic design audit

I read and followed `.claude/skills/remove-ai-slop/SKILL.md`. It doesn't point to any reference files. I edited nothing.

**Scope:** I read the source of all four routes: `index.html`, `app/dashboard.html`, `docs/setup.html` and `blog/close-the-month.html`. I also read `styles.css`, both scripts in `js/`, `assets/` and the README.

**Not checked:**
- **No rendering.** No browser was available, so every finding that depends on how a page looks is marked CANDIDATE.
- **Missing routes.** `/signup` and any state other than the populated dashboard don't exist in the repo.

**Brand facts the repo documents** (README line 11):
- Geist for UI.
- Fraunces only for blog titles.
- Accent `#2F6FEB`.
- The product: "Bookkeeping for small agencies. Ledgerline matches bank transactions to invoices and flags what is overdue."

**Copy coverage:** about 88 rendered strings across 4 routes.
- `index.html`: 51
- `docs/setup.html`: 12
- `app/dashboard.html`: 22
- `blog/close-the-month.html`: 3

**Where the problem is:** almost all of it is on the homepage, plus `styles.css`, which `docs/setup.html` also loads. The dashboard, docs copy and blog are specific and mostly fine.

## Priority order

1. **The hero hides what Ledgerline does.** The H1 is a mood. The real one-sentence pitch is drawn into a `<canvas>` by a script that fails to load, and the canvas is `aria-hidden`. A decorative overlay probably also blocks clicks on the CTA.
2. **Claims nobody has checked.** "99.99% UPTIME", the "AI", "SECURE" and "SMART" tags, "● ONLINE", 11 integration names, and "Start free" sitting next to "$29 / month".
3. **Fake developer chrome on a bookkeeping site.** Numbered mono eyebrows, `// features.ts` crumbs, `MOD.01` metadata and an ASCII video background.
4. **Five decorative effects stacked in the hero.** A dot grid, a lavender glow, a Monet painting, ASCII video and a text-dodging canvas. A loader that never finishes also sits in pricing.
5. **Off-brand type.** Instrument Serif with one italic word per heading, which contradicts the documented Geist/Fraunces split.
6. **Three levels of nested squircle boxes and a stock button.**
7. **Docs inherits all of the marketing styling.**

---

## HARD SLOP: REMOVE

**H1. `index.html:15-16, 23-24, 46-47, 69-70`: semantic duplicates (eyebrow + crumb + heading)**

Before:
```html
<p class="eyebrow">02 / Features</p>
<span class="crumb">// features.ts</span>
<h2>Everything your books <em>need</em></h2>
...
<p class="eyebrow">03 / How it works</p>
<span class="crumb">&lt;HowItWorks /&gt;</span>
...
<p class="eyebrow">04 / Pricing</p>
<h2>Simple pricing</h2>
```

After: delete every `.eyebrow` and `.crumb` element (lines 15, 16, 23, 24, 46, 47, 69). The H2 is the only label each section needs.

- **Evidence:** "Features" and "features.ts" say the same thing in the same view, and so do "How it works" and `<HowItWorks />`. "Pricing" repeats the "Simple pricing" heading right below it.
- **Why it fails:** each pair restates one label two or three times and adds nothing.
- **Verdict:** remove it.

---

## CONTEXTUAL SLOP

**C1. `index.html:17` and `js/hero-flow.js:3`: the hero hides the product (score 6, HIGH)**

**Verdict:** STRONG PRESUMPTION.

"Bookkeeping, *finally* calm" doesn't say what the product does or who it's for. The sentence that does say it lives only inside a canvas:

```js
const copy = "Ledgerline matches every bank line to an invoice, flags what is overdue, and closes your month without a spreadsheet.";
```

That canvas is `aria-hidden="true"`. Its script also imports a bare specifier (`import ... from "@chenglou/pretext"`), and there is no bundler, `package.json` or import map, so the browser fails to load the module and nothing is drawn. The page's only real pitch never appears.

Before (`index.html:10-20`):
```html
<section class="hero">
  <div class="glow"></div>
  <div class="art"></div>
  <video src="assets/hero-loop.mp4" ... id="bgvideo" style="display:none"></video>
  <pre class="ascii" id="ascii"></pre>
  <p class="eyebrow">01 / Overview</p>
  <span class="crumb">~/ledgerline</span>
  <h1>Bookkeeping, <em>finally</em> calm</h1>
  <canvas id="flow" width="720" height="220" aria-hidden="true"></canvas>
  <a class="btn" href="/signup">Start free</a>
</section>
```

After (all wording comes from the README and the feature cards on lines 30 and 35):
```html
<main>
<section class="hero">
  <h1>Bookkeeping for small agencies</h1>
  <p class="lede">Ledgerline matches bank transactions to invoices by amount and reference, and emails you when an invoice passes its due date.</p>
  <a class="btn" href="/signup">Create a workspace</a>
</section>
```

- Delete `js/hero-flow.js`, `js/ascii-bg.js`, and the `<script>` tags on lines 74-75.
- I dropped "every bank line" because the product's own ledger shows a "not matched" row (`app/dashboard.html:17`). "Every" is false.
- The CTA wording is covered in Q2.

**C2. `index.html:11-14`, `styles.css:2-3, 7-9, 24`: decorative effects stacked in the hero (score 6, HIGH; CANDIDATE, not rendered)**

**Verdict:** STRONG PRESUMPTION.

The hero stacks five effects:
- a dot-grid texture on `body`
- a blurred lavender glow, `rgba(120,119,198,.35)`, which isn't the brand accent
- `monet-garden.jpg` at 25% opacity with `mix-blend-mode: screen`
- a hidden video turned into ASCII characters
- the text-dodging canvas

None of them shows bookkeeping. The README never mentions an impressionist painting, and the documented accent is blue `#2F6FEB`, not lavender.

Keep them only if they're a documented brand direction. Otherwise, in `styles.css`:
- Line 3: delete `background-image: radial-gradient(...); background-size: 22px 22px;`
- Delete lines 7-8 (`.hero .glow`), line 9 (`.hero .art`) and line 24 (`.ascii`).

Also delete these files. Each is a 3-byte stub, so all three would show as broken media anyway:
- `assets/hero-loop.mp4`
- `assets/monet-garden.jpg`
- `assets/logo-chrome-3d.png`

**C3. `index.html:15, 23, 46, 69`, `styles.css:10`: numbered all-caps mono eyebrows (score 6, HIGH)**

**Verdict:** STRONG PRESUMPTION.

"01 / Overview", "02 / Features", "03 / How it works" and "04 / Pricing" put sequence numbers on sections that aren't steps. They repeat four times in uppercase mono at 11px and `rgba(255,255,255,.4)`, which is 3.7:1 contrast and fails AA.

Fix: delete them as in H1, and delete the `.eyebrow` rule on `styles.css:10`.

**C4. `index.html:16, 24, 28, 33, 38, 47`: fake terminal and system chrome (score 6, HIGH)**

**Verdict:** STRONG PRESUMPTION.

The audience is small-agency owners closing their books. The page dresses them up as an ops console:
- `~/ledgerline`, `// features.ts` and `<HowItWorks />`
- `MOD.01 v2.4.1 ● ONLINE`, `MOD.02 99.99% UPTIME LAT 37.77` and `MOD.03 SYS.OK`
- the ASCII background

None of these labels describes a state the page actually knows. "LAT 37.77" means nothing to a bookkeeper. Keep it only if Ledgerline is meant for developers; nothing in the repo says so.

Before (line 28, same pattern on 33 and 38):
```html
<div class="meta"><span>MOD.01</span><span>v2.4.1</span><span>● ONLINE</span></div>
<span class="tag">AI</span><span class="tag">FAST</span><span class="tag">SECURE</span>
```

After: delete every `.meta` and `.tag` element, and delete `.tag` and `.meta` in `styles.css:17-18`.

**C5. `styles.css:4-5`, `index.html:5, 17, 25, 48`: off-brand display serif with one decorative italic word (score 5, HIGH)**

**Verdict:** STRONG PRESUMPTION.

The README says Geist is for UI and Fraunces is used only for blog titles. The homepage loads Instrument Serif instead and puts one italic word in every heading: "*finally*", "*need*", "*every*". The italic carries no meaning, and the same pattern repeats three times.

Because `docs/setup.html` links `styles.css` without loading the font, its headings fall back to the browser's default serif.

All told, the homepage uses three families (Instrument Serif, Geist and Geist Mono), and the mono is spent on decoration rather than code.

Before:
```css
h1, h2 { font-family: "Instrument Serif", serif; font-weight: 400; letter-spacing: -0.05em; }
h1 em, h2 em { font-style: italic; }
```

After:
```css
h1, h2 { font-family: "Geist", sans-serif; font-weight: 600; letter-spacing: -0.02em; }
```

- **Font link** (`index.html:5`): change it to `family=Geist:wght@400;600&family=Geist+Mono&display=swap`. Keep Geist Mono only for real data such as invoice numbers and timestamps, the way `app/dashboard.html:9` uses it.
- **Headings:** remove the `<em>` tags from lines 17, 25 and 48.
- **Blog:** leave the Fraunces blog title alone. It matches the documented brand.

**C6. `styles.css:14-16`, `index.html:26-42, 71`: three levels of nested squircle boxes (score 5, HIGH)**

**Verdict:** STRONG PRESUMPTION.

Each card is `.panel` (24px radius) inside `.card` (20px) inside `.inner` (14px), and all three have borders, translucent fills and `corner-shape: squircle`. That's three bordered boxes around two lines of text. The single pricing card is also wrapped in a panel.

The brand's own geometry points another way:
- `assets/logo.svg` is an unrounded square with a ruled corner line.
- The dashboard is built from hairline row rules (`border-bottom: 1px solid #e5e5e5`).

So the house shape is a ledger rule, not a pill or a squircle.

Repair:
- Delete `.card .inner` (line 16) and unwrap the `<div class="inner">` elements.
- Drop `.panel` as a box.
- Separate the three features with top rules:
```css
.features { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 32px; }
.feature { border-top: 1px solid var(--rule); padding-top: 16px; }
```
- Remove `corner-shape: squircle` everywhere. It's experimental, Chromium-only, and here it's a trend signal rather than a brand choice.

**C7. `styles.css:19`, `index.html:19`: stock CTA recipe (score 3, MEDIUM; CANDIDATE)**

**Verdict:** STRONG PRESUMPTION.

```css
.btn { corner-shape: squircle; border-radius: 16px; padding: 12px 20px; background: var(--accent); color: #fff; }
```

Problems:
- It has no hover, focus-visible or pressed states.
- It sits on an inline `<a>` without `display: inline-block`.
- The rounded squircle doesn't match the square logo.

Keep the documented accent fill and fix the rest:
```css
.btn { display: inline-block; border-radius: 4px; padding: 12px 20px; background: var(--accent); color: #fff; font-weight: 600; text-decoration: none; }
.btn:hover { background: #2559c4; }
.btn:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
```

**C8. `index.html:9`: chrome 3D logo instead of the brand mark (score 3, MEDIUM)**

**Verdict:** STRONG PRESUMPTION.

The header uses `logo-chrome-3d.png`, which is a 3-byte stub and so a broken image. The repo already has a flat, on-brand `assets/logo.svg`.

Before:
```html
<header><img src="assets/logo-chrome-3d.png" alt="Ledgerline" width="160" height="40"></header>
```

After:
```html
<header><a href="/" class="wordmark"><img src="assets/logo.svg" alt="" width="24" height="24"> Ledgerline</a></header>
```

**C9. `index.html:45-66`: integration constellation instead of product evidence (score 5, HIGH)**

**Verdict:** STRONG PRESUMPTION.

"One engine, *every* integration" sits above a hub-and-spoke diagram with 11 logo names, including OpenAI, Notion and Shopify. The homepage shows no screenshot or excerpt of the product. Meanwhile `app/dashboard.html` already has the clearest product evidence in the repo: a ledger with Paid and Overdue statuses and match timestamps.

After: replace lines 45-66 with a labelled sample of that ledger.
```html
<section class="section">
  <h2>Paid, overdue, not matched</h2>
  <p class="secondary">Each invoice shows its status and when its bank transaction matched. Sample data.</p>
  <table class="ledger">
    <thead><tr><th>Invoice</th><th>Client</th><th>Amount</th><th>Status</th><th>Matched</th></tr></thead>
    <tbody>
      <tr><td>INV-1042</td><td>Northwind</td><td>$4,200.00</td><td>Paid</td><td class="ts">2026-10-28 14:02</td></tr>
      <tr><td>INV-1043</td><td>Bluefin Studio</td><td>$1,150.00</td><td>Overdue</td><td class="ts">not matched</td></tr>
    </tbody>
  </table>
</section>
```
Use `font-variant-numeric: tabular-nums` on the amounts.

The integrations list is **BLOCKED: CONTENT REQUIRED**. The only integration with any evidence is Plaid (`ledgerline.config.json`: `"bankFeed": "plaid-sandbox"`). Add a plain text list once you've confirmed which integrations actually ship.

**C10. `index.html:25`: abstract section heading (score 4, MEDIUM)**

**Verdict:** STRONG PRESUMPTION.

"Everything your books need" passes the three-product swap test: any finance tool could use it unchanged. The card copy underneath is specific and good.

After:
```html
<h2>Match, chase, close</h2>
```
Each verb maps to one of the three cards (Bank matching, Overdue alerts, Month close).

---

## COPY CONVERGENCE

**CC1. Homepage heading skeleton: "[Noun phrase], *[italic word]* [noun]" (score 5, HIGH)**

Instances:
- `index.html:17`: "Bookkeeping, *finally* calm"
- `index.html:25`: "Everything your books *need*"
- `index.html:48`: "One engine, *every* integration"

All three use the same eyebrow, then crumb, then italic-word heading anatomy.

**Impact:** three different jobs (what it is, what it does, how it connects) read as one template.

**Repair:** C1, C5, C9 and C10 replace all three.

**Preserve:** docs, dashboard and blog copy don't use this voice. Keep them that way.

**CC2. `docs/setup.html:2`: documentation inherits the marketing stylesheet**

Docs links `../styles.css`, so it gets the near-black background, the dot grid and the serif headings (without the serif font loaded). It also references a `.docs` class that doesn't exist.

**Repair:** C2 and C5 fix most of this. Then add a font link to docs:
```html
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;600&family=Geist+Mono&display=swap" rel="stylesheet">
```
and define a reading measure:
```css
.docs { max-width: 680px; margin: 64px auto; padding: 0 24px; line-height: 1.6; }
```

---

## QUALITY DEFECTS

**Q1. `index.html:33, 28, 38`: invented operational claims**

- **Problem:** "99.99% UPTIME", "● ONLINE", "SYS.OK" and "v2.4.1" appear on marketing cards with no monitoring source behind them.
- **Provenance:** UNVERIFIED.
- **Fix:** remove them (C4). If an uptime figure matters, link it to a real status page.

**Q2. `index.html:19` vs `index.html:71`: "Start free" contradicts "$29 / month"**

- **Problem:** the page doesn't mention a trial or a free tier.
- **Fix:** use "Create a workspace", the wording of the docs' first step (`docs/setup.html:8`).
- **BLOCKED: CONTENT REQUIRED:** if a trial exists, state its length next to the button and in pricing.

**Q3. `index.html:29, 34`: "AI" and "SMART" tags contradict the described behaviour**

- **Problem:** the README and the card copy describe matching "by amount and reference" and alerts that fire when "an invoice passes its due date". Those are rules and date checks, not AI.
- **"SECURE" and "FAST":** unsupported security and performance claims.
- **Provenance:** contradicted.
- **Fix:** remove the tags.

**Q4. `index.html:49-64`: integrations claimed without evidence**

- **Problem:** 11 integration names with no evidence (Plaid is the only one the config backs up), and it's `aria-hidden`, so screen reader users don't get the list at all.
- **Provenance:** UNVERIFIED.
- **Fix:** see C9.

**Q5. `styles.css:7-9`: hero overlay likely blocks the CTA (CANDIDATE, follows from CSS stacking rules)**

- **Problem:** `.glow` and `.art` are absolutely positioned and come before the in-flow content, so they paint on top of it. `.art` covers the whole hero (`inset: 0`) and has no `pointer-events: none`, so it intercepts clicks on "Start free" and washes over the H1 with `mix-blend-mode: screen`.
- **Fix:** deleting both (C2) fixes it.

**Q6. `index.html:49-65`: diagram probably renders invisible (CANDIDATE)**

- **Problem:** no CSS styles `circle`, `text` or `.beam`, so SVG defaults to black fills on a `#050507` background. The `<text>` labels have no `text-anchor` either.
- **Fix:** removed by C9.

**Q7. `index.html:72`, `styles.css:21-23`: loader that never resolves**

- **Problem:** `#loading` animates forever in the pricing section, and nothing is loading. That's a false state.
- **Fix:** delete it and its CSS.

**Q8. No `prefers-reduced-motion` anywhere**

- **Problem:** the pixel loader loops forever. `ascii-bg.js` calls `getImageData` and rebuilds a 7,200-character string every animation frame, with no way to stop it.
- **Fix:** removed by C2 and Q7. If any motion stays, gate it with a `prefers-reduced-motion` query.

**Q9. `styles.css:10-13, 18, 24`: low contrast, and five gray tiers with backwards names**

Measured against `#050507`:

| Style | Contrast | Result |
|---|---|---|
| `.ascii` (.3) | 2.5:1 | fails |
| `.meta` (.35) | 3.1:1 | fails |
| `.eyebrow` (.4) | 3.7:1 | fails |
| `.ghost` (.45) | 4.45:1 | just fails |

- **Inconsistent tiers:** the three card bodies use `.muted`, `.subtle` and `.faint` for the same role, at three different opacities.
- **Backwards names:** `.faint` (.8) is the brightest.
- **Fix:** collapse them into one token:
```css
:root { --bg:#050507; --text:#fff; --text-2: rgba(255,255,255,.7); --rule: rgba(255,255,255,.12); --accent:#2F6FEB; }
.secondary { color: var(--text-2); }
```
Then replace `.muted`, `.subtle`, `.faint`, `.dim` and `.ghost` in `index.html:30, 35, 40, 71` with `.secondary`.

**Q10. All four routes: missing basics**

- **Viewport:** none has `<meta name="viewport" content="width=device-width, initial-scale=1">`.
- **Landmarks:** the homepage has no `<main>`.
- **Fixed-width canvas:** the 720px canvas would overflow on phones. It's removed by C1.

**Q11. `app/dashboard.html`, `docs/setup.html`: Geist is never loaded**

- **Problem:** they name Geist but don't load it, so text falls back to the system sans unless the user has Geist installed.
- **Fix:** add the same Google Fonts link as in CC2.

**Q12. `docs/setup.html:8-11`: steps are numbered twice**

- **Problem:** an `<ol>` adds automatic numbers and each `<h2>` also starts with "1.", "2." and so on, so readers see "1. 1. Create a workspace".
- **Fix:** delete the manual numbers, for example `<h2>Create a workspace</h2>`.

---

## DECISIONS TO PRESERVE

- **P1. `app/dashboard.html`:** dense table, real states (Paid, Overdue, "not matched"), status chips, and mono reserved for timestamps. That's the right use of mono and chips. Make the homepage borrow from it, not the reverse.
- **P2. `docs/setup.html` copy:** "Do these in order. Bank matching will not run until step 3 is done." It states the order and the consequence, and the numbered steps really are sequential.
- **P3. `blog/close-the-month.html`:** Fraunces used only for the title, as the README says, with a 680px measure and a specific headline ("40 minutes", "three bank accounts and about 60 invoices"). Leave it alone.
- **P4. Feature and pricing copy on `index.html:30, 35, 40, 71`:**
  - "Matches bank lines to invoices by amount and reference."
  - "Up to 3 bank accounts."
  - "Cancel anytime."

  These are concrete. Keep the words and strip the chrome around them.
- **P5. Accent `#2F6FEB` and `assets/logo.svg`:** both are documented brand. Keep the accent on the primary action and use the square, ruled mark as the reference for geometry.

**Not verified:** none of this was rendered, so C2, C7, Q5 and Q6 need a browser check. `/signup` isn't in the repo. I can apply the fixes if you want; nothing has been edited.