# Design tells, November 2026

Read this reference in Phase 4 before judging any design candidate. Each tell gives the code to search for, why it reads as generated, a before/after repair, and when it is not slop. Use it to decide the verdict and the repair. It does not replace rendering, scoring, or the approval gate in `SKILL.md`.

These are fashion, dated November 2026. What reads as a default shifts every few months. Treat a motif as a tell because it is saturated in current AI-built and template work, not because it is wrong in itself. If a tell here no longer matches what you see in the wild, say so in the report instead of enforcing it.

## Contents

- [How to use these tells](#how-to-use-these-tells)
- [Detection sweep](#detection-sweep)
- [The 2026 kit](#the-2026-kit)
- [Typography](#typography)
- [Color and surface](#color-and-surface)
- [Layout chrome](#layout-chrome)
- [Motion and texture](#motion-and-texture)
- [Imagery and backgrounds](#imagery-and-backgrounds)
- [Branding](#branding)

## How to use these tells

- Every tell here is a `STRONG PRESUMPTION` or `CONTEXTUAL SIGNAL`. None is a `HARD BAN`. Visual taste never qualifies for a hard ban.
- A search hit is a lead, not a finding. Confirm it in the render, then score it with the Phase 5 heuristic. Source classes are often overridden: a `tracking-[-0.04em]` class can render at -0.005em under a later `!important` rule. Judge the computed value.
- Exclude slop shown on purpose: before/after demos, screenshots of other products, recorded runs, and examples a page exists to critique.
- One instance is rarely a finding. Repetition across page roles, dominance in the first viewport, and co-occurrence with other tells are what raise confidence.
- Check the product before the motif. A canvas tool may use an infinite canvas. An art archive may use paintings. A retro game may use pixel loaders. Evidence that the motif is the product, or is a documented brand system used consistently, earns the `-2`.
- Repair the job the motif was faking. Removing borders, dividers or a serif without restoring grouping, hierarchy or character just produces a different default. Do not flatten everything to monochrome rectangles.

## Detection sweep

Run these from the repository root to find candidates. Adjust globs to the stack. Keep the explicit `.` path: without one, `rg` in a non-interactive shell reads standard input and waits forever. Read each hit in context before reporting it.

```bash
G=(-g '!node_modules/**' -g '!.next/**' -g '!dist/**' -g '!build/**')

# Typography: Instrument Serif, tight display tracking, italic accent words
rg -n -i "instrument[ _+-]?serif" . "${G[@]}"
rg -n "tracking-(tighter|\[-0?\.0[3-9]|\[-0?\.[1-9])|letter-spacing:\s*-0?\.0[3-9]em|letterSpacing:\s*['\"]?-0?\.0[3-9]" . "${G[@]}"
rg -n "<(em|i)\b[^>/]*>\s*[A-Za-z{]|font-style:\s*italic|\bitalic\b" . "${G[@]}" -g '*.{tsx,jsx,html,vue,svelte,astro,css,scss}'

# Color and surface: opacity ladders, border counts, squircles, glow heroes
rg -o "(text|bg|border|fill|stroke)-(white|black|[a-z]+-\d{2,3})/\d{1,2}" . "${G[@]}" | sed 's/.*://' | sort | uniq -c | sort -rn | head -30
rg -o "rgba?\([^)]*,\s*0?\.\d+\)|color-mix\([^)]*\d+%" . "${G[@]}" | sed 's/.*://' | sort | uniq -c | sort -rn | head -30
rg -c "\bborder(-[trblxy])?\b|divide-[xy]|<hr\b|border(-top|-bottom)?:\s*1px" . "${G[@]}" -g '*.{tsx,jsx,html,vue,svelte,astro,css,scss}' | sort -t: -k2 -rn | head
rg -n -i "corner-shape|superellipse|squircle" . "${G[@]}"
rg -n "radial-gradient\((ellipse|circle)?[^)]*at (top|50% 0|center top)|from-(black|neutral-950|zinc-950|slate-950).*(via|to)-" . "${G[@]}"

# Layout chrome: numbered eyebrows, code breadcrumbs, micro-labels, tag rows
rg -n "[>'\"\`]\s*(\[0\d\]|\(0\d\)|0\d\s*[/.·—–-]|§\s?\d|N[°º]\s?\d|00\d)" . "${G[@]}" -g '*.{tsx,jsx,html,vue,svelte,astro,md,mdx}'
rg -n ">\s*(~/[a-z]|\./[a-z]|src/[a-z]|app/[a-z]|//\s?[a-z]|&lt;[A-Z]\w*\s*/&gt;|\\\$\s[a-z])|[\"'\`](~/[a-z]|<[A-Z]\w*\s*/>[\"'\`])" . "${G[@]}" -g '*.{tsx,jsx,html,vue,svelte,astro}'
rg -n "text-\[(8|9|10|11)px\]|font-size:\s*(8|9|10|11)px|text-\[0?\.(5|6|65|7)rem\]" . "${G[@]}"
rg -n -i "badge|chip|\btag\b|pill" . "${G[@]}" -g '*.{tsx,jsx,vue,svelte,astro}' -l

# Motion and texture: dithering, ASCII, pixel loaders, Pretext showpieces
rg -n -i "dither|bayer|floyd|ordered.?noise|@paper-design/shaders" . "${G[@]}"
rg -n -i "ascii|asciify|charRamp|[\"'] \.:-=\+\*#%@[\"']" . "${G[@]}"
rg -n "<video\b[^>]*(autoplay|autoPlay)" . "${G[@]}"
rg -n -i "image-rendering:\s*pixelated|steps\(\d+|pixel.?(loader|spinner)|press.?start.?2p|silkscreen|pixelify" . "${G[@]}"
rg -n "@chenglou/pretext|prepareWithSegments|layoutNextLine(Range)?|walkLineRanges" . "${G[@]}"

# Imagery and backgrounds: grids, pan/zoom canvases, borrowed fine art, diagrams
rg -n "(radial|linear)-gradient\([^)]*1px[^)]*\)|bg-\[size:|background-size:\s*\d+px\s+\d+px|bg-(grid|dot)" . "${G[@]}"
rg -n -i "react-zoom-pan-pinch|panzoom|@use-gesture|tldraw|@xyflow|reactflow|infinite.?canvas|cursor:\s*grab" . "${G[@]}"
rg --files . "${G[@]}" | rg -i "monet|impression|painting|oil|fresco|renaissance|baroque|statue|bust|marble|cherub|venus|david"
rg -n -i "animated-?beam|orbiting-?circles|mermaid|@xyflow|reactflow|<svg[^>]*viewBox=\"0 0 (1[0-9]{3}|[2-9][0-9]{3})" . "${G[@]}" -g '*.{tsx,jsx,html,vue,svelte,astro,mdx}'

# Branding: chrome, holographic or mirror-ball marks
rg --files . "${G[@]}" | rg -i "logo.*(3d|chrome|disco|mirror|holo|glass|render)"
rg -n -i "conic-gradient|iridescen|holograph|mirror.?ball|\bdisco(morph\w*)?\b" . "${G[@]}"
```

Count, do not just list. Twelve opacity steps of one base color is a finding. Two is a scale.

## The 2026 kit

Most of these tells arrive together as one assembled look: a dark gradient or dithered hero, an Instrument Serif headline with tight tracking and one italic word, a mono `01 /` eyebrow or `~/features` breadcrumb, tag chips, hairline dividers framing the page, every block in a 1px translucent border, a dot or line grid behind it, tiny mono metadata in the corners, and a detailed animated diagram under "How it works."

Count only kit members that fail their own "Not slop when" test. A bracketed `[S]` label that is a working keyboard shortcut, or a slug that is a real link, is not a kit member. When four or more failing members appear in the same first viewport or across the same landing template, report them as one convergence finding that lists each member with its source, rather than as separate findings. The repair is one design decision about what this product's surface should express, not a list of deletions. A single kit member on its own, with evidence of intent, is usually fine.

## Typography

### Instrument Serif display headlines with negative tracking

**In code:** `Instrument_Serif` from `next/font/google`, `family=Instrument+Serif` in a Google Fonts URL, `font-family: "Instrument Serif"`, often paired with Inter, Geist or Space Grotesk for body. Display text carries `tracking-tighter`, `tracking-[-0.04em]`, `letter-spacing: -0.05em` or tighter. Every H1 and H2 uses the serif, usually at weight 400, often in a muted gray with one word in the foreground color.

**Why it reads as generated:** it became the default "tasteful" pairing for AI-built landing pages. A high-contrast condensed serif with heavy negative tracking signals "editorial" without any editorial content, and the same pairing appears across thousands of unrelated products.

**Before:**

```css
h1, h2 { font-family: "Instrument Serif", serif; font-weight: 400; letter-spacing: -0.05em; }
```

**After** (when the product has no documented reason for the serif):

```css
h1, h2 { font-family: var(--font-display); font-weight: 600; letter-spacing: -0.015em; }
```

Use the project's existing display token. If none exists, propose a type role based on the product's voice and content shape, and state why. Do not swap one fashionable face for another, and do not default to Inter or Geist.

**Not slop when:** one serif accent is chosen on purpose and used in a stable role, such as a publication's article titles, a literary product, or a wordmark. Slight negative tracking at display sizes (about -0.01em to -0.02em) is normal optical correction and not a finding by itself. The tell is the serif on every headline plus tracking tight enough to make letters collide.

### Italicized accent words

**In code:** `<em>` or `<i>` inside an `h1`/`h2`; a `<span className="italic font-serif">` around one word in a sans headline; `font-style: italic` on a single span in hero copy. Often combined with a font-family switch on that word only.

**Why it reads as generated:** it emphasizes a word for rhythm, not meaning. "Ship *faster*", "Design, *reimagined*". The italic word is usually the vaguest word in the sentence.

**Before:**

```html
<h1>Build products people <em class="font-serif">love</em></h1>
```

**After:**

```html
<h1>Invoices your accountant can read without asking</h1>
```

When the italic is the only thing carrying the headline, the headline has a copy problem. Route the repair through Phase 6 and mark it `BLOCKED — CONTENT REQUIRED` if the real proposition is missing.

**Not slop when:** the italic changes meaning (stress that alters the sentence), marks a title of a work, a foreign term, a variable, or a defined term, or follows an established editorial style used consistently in long-form content.

## Color and surface

### Opacity ladders and too many shades

**In code:** one base color at many alphas: `text-white/40`, `/50`, `/60`, `/70`, `/80`, `/90` across the same page; `rgba(255,255,255,0.04)`, `0.06`, `0.08`, `0.12` for surfaces and borders; four or more neutral steps (`zinc-400` through `zinc-700`) for text without named roles; `opacity-60` on text to demote it.

**Why it reads as generated:** hierarchy is faked by fading things instead of deciding what matters. Each component picks its own alpha, so the system has no roles. Low-alpha text also tends to fail contrast.

**Before:**

```tsx
<p className="text-white/60">…</p>
<span className="text-white/40">…</span>
<small className="text-white/50">…</small>
<div className="border-white/[0.08] bg-white/[0.03]">…</div>
```

**After:**

```css
:root { --text: #ededed; --text-muted: #a1a1a1; --text-subtle: #737373; --surface-raised: #161616; --line: #262626; }
```

```tsx
<p className="text-[--text-muted]">…</p>
```

Two or three text roles, one or two surface steps, one line color. Check every role against WCAG contrast and report failures under `QUALITY DEFECTS`.

**Not slop when:** the project already defines a small named scale and the alphas map to it, or alpha is functional (overlays, scrims, disabled states, glass over real imagery that changes).

### Bordered containers everywhere

**In code:** `border border-white/10 rounded-xl` or `border: 1px solid var(--border)` on nearly every section, card, list and stat; cards nested inside bordered sections inside a bordered page frame. A border count far above the number of real interactive groups is the signal.

**Why it reads as generated:** a border is the cheapest way to make a block look designed. When every block has one, nothing is grouped because everything is.

**Before:**

```tsx
<section className="rounded-2xl border border-white/10 p-8">
  <div className="rounded-xl border border-white/10 p-6">
    <div className="rounded-lg border border-white/10 p-4">…</div>
  </div>
</section>
```

**After:**

```tsx
<section className="py-16">
  <h2>…</h2>
  <ul className="mt-6 grid gap-8">…</ul>
</section>
```

Group with spacing, alignment and type first. Keep a border where it marks a real boundary: an input, a selectable card, a table, a code block, a dialog.

**Not slop when:** borders separate real, independent, interactive items, or the brand uses a drawn, ruled language on purpose and consistently (a blueprint tool, a print-inspired publication).

### Squircles

**In code:** `corner-shape: squircle` or `corner-shape: superellipse(…)`; `figma-squircle`, `@squircle-js/react` or a `smooth-corners` paint worklet; an SVG `clip-path` or `mask-image` with a squircle path applied to cards, buttons and avatars.

**Why it reads as generated:** smooth iOS-style corners spread from icon design to every surface once a one-line CSS property made them free. Applied to cards and buttons on the web, they read as "premium" by default rather than by the product's own geometry.

**Before:**

```css
.card, .button, .avatar, .input { corner-shape: squircle; border-radius: 28px; }
```

**After:**

```css
.card { border-radius: var(--radius-surface); }
.button { border-radius: var(--radius-control); }
```

Pick radii from the product's geometry. Different roles may need different corners.

**Not slop when:** the surface is an app icon, a platform-matching native shell, or the brand mark itself is a squircle and the geometry is a documented system.

### Dark mode gradient hero

**In code:** a hero on near-black with a radial glow behind the headline: `radial-gradient(ellipse at top, rgba(120,119,198,0.3), transparent)`, `bg-gradient-to-b from-black via-[#0b0b1a] to-black`, a blurred colored blob (`blur-3xl` on an absolutely positioned `div`), sometimes a gradient-clipped headline. The glow sits centered at the top of the page and fades out below the fold.

**Why it reads as generated:** it is the most copied launch-page hero of the last few years. A colored glow on black says "AI startup" before the copy says anything.

**Before:**

```tsx
<section className="relative bg-black">
  <div className="absolute left-1/2 top-0 h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-violet-600/30 blur-3xl" />
  <h1 className="bg-gradient-to-b from-white to-white/60 bg-clip-text text-transparent">…</h1>
</section>
```

**After:**

```tsx
<section className="bg-[--bg]">
  <h1 className="text-[--text]">…</h1>
  <ProductScreenshot />
</section>
```

Spend the hero on product evidence. If the brand needs color, use its own palette on something that carries meaning.

**Not slop when:** the gradient is a documented brand asset used across the identity, or the glow represents something real (a light, a scan, live state). A dark theme alone is never the finding.

## Layout chrome

### Tags and chips on everything

**In code:** rows of `rounded-full border px-2 py-0.5 text-xs` chips on every card; mono uppercase tags such as `[AI]`, `[OPEN SOURCE]`, `NEW`; a pill above every heading; tags that are not links and filter nothing.

**Why it reads as generated:** tags imitate a taxonomy. When nobody can click them and they repeat the card's own heading, they are decoration in the shape of metadata.

**Before:**

```tsx
<Card>
  <div className="flex gap-2"><Tag>AI</Tag><Tag>Fast</Tag><Tag>Secure</Tag></div>
  <h3>Smart invoicing</h3>
</Card>
```

**After:**

```tsx
<Card>
  <h3>Smart invoicing</h3>
  <p>Matches bank lines to invoices by amount and reference.</p>
</Card>
```

**Not slop when:** the tags are real filters or links, carry state (draft, paid, failed), show taxonomy the user navigates by, or are computed from real data (a "popular" badge from install counts).

### Dividers and ruled-page frames

**In code:** `<hr>` or `border-t` between every section; `divide-y` on every list; a page container with `border-x` plus horizontal rules that meet at crosshair marks; full-width 1px lines above and below every heading.

**Why it reads as generated:** hairlines stand in for spacing decisions. The ruled-grid frame became a template look of its own, used whether or not the content has a grid.

**Before:**

```tsx
<main className="mx-auto max-w-6xl border-x border-white/10">
  <section className="border-b border-white/10">…</section>
  <section className="border-b border-white/10">…</section>
</main>
```

**After:**

```tsx
<main className="mx-auto max-w-6xl">
  <section className="py-20">…</section>
  <section className="py-20">…</section>
</main>
```

**Not slop when:** dividers separate rows in a dense list, table, log or settings page, or split independent regions a reader must tell apart.

### Section numbering on landing pages

**In code:** eyebrows such as `01 /`, `[01]`, `(01)`, `001`, `§1`, `N°01` above section headings; numbered steps for content that is not a sequence; a mono counter beside each feature.

**Why it reads as generated:** numbering borrows the authority of a spec or a manual. On a landing page the sections are not a sequence, nobody cites them by number, and the numbers carry no information.

**Before:**

```tsx
<p className="font-mono text-xs">02 / FEATURES</p>
<h2>Everything you need</h2>
```

**After:**

```tsx
<h2>Send an invoice from a bank transaction</h2>
```

**Not slop when:** the content is a real sequence (setup steps, a process users follow in order), a document people cite by section (docs, legal terms, specs, changelogs), a numbered list where order matters, or the number or letter is a working keyboard shortcut.

### Code breadcrumbs

**In code:** section labels styled as file paths or code: `~/features`, `src/app/pricing.tsx`, `// how it works`, `<Pricing />`, `$ npm run magic`, `features.ts` in mono above a marketing heading. Related to fake terminal chrome, which `SKILL.md` already covers.

**Why it reads as generated:** it signals "made by developers" without showing anything developers would recognize. The path does not exist, and the label adds nothing the heading does not say.

**Before:**

```tsx
<span className="font-mono text-xs text-white/40">~/pricing</span>
<h2>Simple, transparent pricing</h2>
```

**After:**

```tsx
<h2>Pricing</h2>
```

**Not slop when:** the product is a developer tool and the path, command or component is real and useful (a docs page showing the file to edit, a CLI command the reader will run), or the element is a real navigational breadcrumb.

### Over-detailed UI and fake instrumentation

**In code:** many text sizes below 12px (`text-[10px]`, `text-[11px]`) carrying coordinates, version strings, timestamps, `SYS.01`, `LAT 37.77`, build hashes or status dots that change nothing; crosshair `+` marks at card corners via `::before`/`::after`; tiny mono captions on every image; spec-sheet rows of made-up attributes.

**Why it reads as generated:** detail is used as texture. It looks like an instrument panel, but none of it is data the reader needs, and some of it is fabricated.

**Before:**

```tsx
<Card>
  <div className="flex justify-between font-mono text-[10px] text-white/40">
    <span>MOD.03</span><span>v2.4.1</span><span>● ONLINE</span>
  </div>
  <h3>Reconciliation</h3>
</Card>
```

**After:**

```tsx
<Card>
  <h3>Reconciliation</h3>
  <p>Matched 1,204 of 1,210 lines last month.</p>
</Card>
```

Only keep a number if it is real and sourced. Otherwise drop it, and mark the slot `BLOCKED — CONTENT REQUIRED`. Invented version numbers or live status are claim-integrity defects; report them under `QUALITY DEFECTS`.

**Not slop when:** the surface is a dashboard, console or tool where the metadata is real, current and actionable.

## Motion and texture

### Dithering

**In code:** `@paper-design/shaders-react` `Dithering`, a GLSL fragment shader with a Bayer matrix or ordered threshold, a canvas Floyd-Steinberg pass, `image-rendering: pixelated` on processed hero images, class names such as `dither`, `halftone`, `bayer`. Often animated behind the hero.

**Why it reads as generated:** shader packages made a 1-bit dither one import away, and it now stands in for "texture" on launch pages that have no reason to look like a 1990s display or a newspaper.

**Before:**

```tsx
<Dithering colorBack="#000" colorFront="#7c5cff" shape="warp" type="4x4" className="absolute inset-0 -z-10" />
```

**After:** remove the background, or replace it with a product image, real photography, or a texture from the existing brand assets.

**Not slop when:** the product is about imaging, print, retro computing or games, or the dither is part of a documented identity used across the brand, including outside the hero.

### ASCII overlay on background video

**In code:** an autoplaying muted looping `<video>` behind the hero, sampled to a `<canvas>` or `<pre>` and redrawn as characters from a ramp like `" .:-=+*#%@"`; packages or components named `ascii`, `asciify`, `AsciiVideo`; `mix-blend-mode` over the video.

**Why it reads as generated:** it is a showpiece effect that costs CPU, battery and readability, and it appears on products unrelated to terminals or text.

**Before:**

```tsx
<div className="absolute inset-0 -z-10">
  <video src="/bg.mp4" autoPlay muted loop playsInline />
  <AsciiCanvas source="video" charset=" .:-=+*#%@" />
</div>
```

**After:** remove it, or show a short real product clip without the filter. Report any missing `prefers-reduced-motion` handling and the video's weight under `QUALITY DEFECTS`.

**Not slop when:** the product works in text or terminals and the ASCII output is the product's own output, or the effect is the subject (an art or creative-coding piece).

### Pixel loaders

**In code:** loading states drawn as a 3×3 or 4×4 grid of squares animated with `steps()`; pixel fonts (`Press Start 2P`, `Silkscreen`, `Pixelify Sans`) only in spinners and progress text; `image-rendering: pixelated` sprites used only for loading.

**Why it reads as generated:** pixel grids became a fashionable loader that signals "crafted" without connecting to anything else in the interface.

**Before:**

```tsx
{loading && <PixelGridLoader size={4} />}
```

**After:**

```tsx
{loading && <Spinner label="Loading invoices" />}
```

Or, if the product has a real pixel identity, draw the loader from that identity so it belongs to the same system.

**Not slop when:** pixel art is a documented, product-wide identity (a pixel mascot, pixel brand marks, a game) and the loader comes from that system. Check this before flagging.

### Pretext text-reflow showpieces

"Pretext" here means `@chenglou/pretext`, a JavaScript text measurement and layout library released in March 2026. Its viral demos lay text out around moving or draggable shapes, and copies of those demos spread to landing pages.

**In code:** imports from `@chenglou/pretext` (`prepare`, `layout`, `prepareWithSegments`, `layoutWithLines`, `layoutNextLine`, `layoutNextLineRange`, `walkLineRanges`); marketing copy painted line by line into a `<canvas>` or absolutely positioned spans; paragraphs that flow around a draggable blob, the cursor, or an animated object; text that dodges the pointer.

**Why it reads as generated:** the library solves a real measurement problem, but the copied demo turns marketing copy into a toy. Text painted to canvas also loses selection, find-in-page, translation and screen-reader access unless the author rebuilt them.

**Before:**

```tsx
const lines = layoutWithLines(prepareWithSegments(copy, "20px Inter"), width, 28).lines;
lines.forEach((l, i) => ctx.fillText(l.text, x(i, blob), i * 28));
```

**After:**

```tsx
<p className="max-w-prose text-lg">{copy}</p>
```

Report canvas-only text with no accessible DOM equivalent under `QUALITY DEFECTS`.

**Not slop when:** Pretext does layout work the product needs: virtualized lists with exact heights, chat bubbles shrink-wrapped to their widest line, preventing layout shift, editors, or text that must flow around real content such as images in an article.

## Imagery and backgrounds

### Infinite canvas and grid backgrounds

**In code:** a homepage that pans and zooms (`react-zoom-pan-pinch`, `panzoom`, `@use-gesture`, `tldraw` or `@xyflow/react` used for marketing, `cursor: grab` on the page body); backgrounds made of 1px lines or dots: `linear-gradient(to right, rgba(255,255,255,.06) 1px, transparent 1px)` with `background-size: 24px 24px`, `radial-gradient(circle, #333 1px, transparent 1px)`, `bg-grid`, `bg-dot`, often masked to fade at the edges.

**Why it reads as generated:** the grid backdrop says "technical" with no technical content, and the pannable canvas turns a page that should be read top to bottom into one that has to be explored.

**Before:**

```css
body { background-image: radial-gradient(circle, #2a2a2a 1px, transparent 1px); background-size: 20px 20px; }
```

**After:**

```css
body { background: var(--bg); }
```

For a pannable homepage, confirm the primary task (find, compare, buy, install) is reachable without panning, by keyboard, and on mobile. Report failures under `QUALITY DEFECTS`.

**Not slop when:** the product is a canvas, whiteboard, map, node editor or design tool and the page shows it; or the grid is functional (alignment guides, graph paper in a drawing tool); or a canvas homepage is a documented product decision that still serves the primary task on every device.

### Borrowed fine art: impressionist painting backgrounds and Renaissance imagery

**In code:** hero or section backgrounds of impressionist landscapes, water lilies, clouds or haystacks, often generated or public-domain files named `monet`, `painting`, `impressionist`, `landscape`, `clouds`; classical busts, marble statues, cherubs, frescoes or Old Master portraits used as brand imagery, usually with a serif headline and sepia or cream tones; `object-cover` full-bleed art behind white text.

**Why it reads as generated:** fine art borrows taste and cultural weight the product has not earned, and the same few paintings and statues now sit behind software that has nothing to do with them. Generated "painterly" images make it worse: smooth, symmetrical and subject-free.

**Before:**

```tsx
<section className="relative">
  <Image src="/monet-garden.jpg" alt="" fill className="object-cover" />
  <h1 className="font-serif text-white">The calm way to manage your inbox</h1>
</section>
```

**After:**

```tsx
<section>
  <h1>The calm way to manage your inbox</h1>
  <Image src="/inbox-zero-state.png" alt="An empty inbox with three snoozed threads" width={1200} height={760} />
</section>
```

Check licensing and provenance of any artwork. Report text-over-image contrast failures under `QUALITY DEFECTS`.

**Not slop when:** the product is about art, history, museums, publishing or education and the work is the subject; or the artwork is commissioned and part of a documented identity.

### Over-detailed diagrams

**In code:** marketing "How it works" diagrams with many nodes, animated connectors (`AnimatedBeam`, `OrbitingCircles`), logos of every integration orbiting a center, `@xyflow/react` or Mermaid on a landing page, very large SVG viewBoxes packed with labels. The more nodes, beams and icons, the stronger the tell.

**Why it reads as generated:** a dense diagram looks like explanation but rarely explains. Readers cannot follow ten animated connections, and the logos often imply integrations that do not exist.

**Before:** a 14-node animated diagram connecting the product to every logo in the industry.

**After:** the three steps the user actually takes, in order, each with a real screenshot or one sentence. If a diagram stays, show only the components the user touches, label them in product language, and keep it static.

Check every logo against real integrations. Implied integrations that do not exist are claim-integrity defects under `QUALITY DEFECTS`.

**Not slop when:** the page is documentation or an architecture explainer for a technical reader, every node is real, and the detail is what the reader needs to make a decision.

## Branding

### Disco, chrome and mirror-ball logos

**In code and assets:** logo files named or rendered as 3D, chrome, glass, holographic or mirror-ball (`logo-3d.png`, `logo-chrome.webp`); `conic-gradient` or iridescent gradients on the mark; a faceted sphere or beveled metallic glyph exported as a raster image where a vector mark would serve. These spread through 2026 as AI image prompts made "disco" logos one generation away.

**Why it reads as generated:** a rendered effect replaces the mark. It fails at favicon and small sizes, cannot be recolored, and looks like every other generated logo from the same month.

**Before:**

```html
<img src="/logo-chrome-3d.png" alt="Acme" width="160" height="40" />
```

**After:** keep the existing vector mark (`/logo.svg`) and drop the render, or report `BLOCKED — DESIGN DECISION REQUIRED` if no vector mark exists. Never redraw or regenerate a brand mark without the owner's approval.

**Not slop when:** the effect is a time-bound campaign layered on a stable mark, or the brand owns the effect as a documented identity across every surface and size.
