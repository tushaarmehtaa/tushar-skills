# Landing-page review

Use this reference for Audit mode, a copy audit, or the final review of implemented work.

## Capture the evidence first

Record before evaluating, for the user's page, a competitor's page or a reference page:

- product and page names, URLs or artifact names;
- capture date and time zone;
- viewport and device, browser if it matters;
- authentication state (logged out, trial, paid) and locale or region;
- pages, routes and states covered, and those not reached.

Label every finding by evidence class:

- **Visible:** seen on the rendered page or a supplied screenshot. Cite the URL and the exact screen, state or copy.
- **User-provided:** behavior or data the user reported but you did not observe.
- **Sourced fact:** from a cited document, changelog, pricing page or public filing, with its date.
- **Inference:** your interpretation. Say so.

State access gaps rather than extrapolating. Do not infer conversion, retention, revenue, strategy or user sentiment from UI alone. Do not infer pricing, onboarding or product behavior from a landing page; mark them unknown until observed.

For a competitor or reference page, turn findings into transferable principles with the condition under which each fits the user's product and when not to apply it. Do not copy distinctive language, artwork, interaction or brand assets.

When rendering is unavailable, label visual findings provisional.

## Record each finding

- route, viewport, state and evidence class;
- the visitor question left unanswered;
- the source component or content owner when known;
- the likely consequence for comprehension, trust, action, accessibility or performance;
- the smallest coherent repair and how to verify it.

Report missing evidence (no proof exists yet) separately from writing defects (the words are wrong). Do not mark copy down because the company has not supplied proof. Name the content gap and narrow the claim.

## Review lenses

### Comprehension

- Can the intended visitor identify the product, consequence and next step from the first viewport?
- Does terminology match the product and the visitor's language?
- Does each section add a new claim, mechanism, proof, objection answer or action?
- Do the headline and main propositions pass the swap test in [claim-first.md](claim-first.md)?

### Trust

- Is every statistic, testimonial, comparison, badge, logo and availability claim traceable to a ledger row?
- Is differentiation visible where alternatives enter the decision?
- Does product evidence show realistic content and limitations?
- Are pricing, privacy, compatibility and operational constraints visible where they affect the decision?

### Action

- Is there one clear primary action with an honest destination?
- Do CTA text, destination and actual commitment agree?
- Are form requirements, success, failure and recovery states clear?
- Do secondary paths help the same decision rather than compete with it?

### Voice

- Does the voice match the brand, audience and stakes?
- Was effective existing language preserved rather than normalized into one cadence?

### Interface

- Does the hierarchy follow the page argument rather than a stock section pattern?
- Does the page preserve the existing brand and component language?
- Do narrow layouts, keyboard use, zoom, contrast, focus and reduced motion remain usable?

### Performance and discovery

- Is the primary content server-rendered or otherwise reliably available to the intended audience?
- Is the likely LCP element identified and measured rather than guessed?
- Are title, description, canonical, share preview, structured data and analytics accurate for this route?

## Severity

- **Blocker:** prevents the primary action, makes a consequential claim unsafe, or causes a serious accessibility failure.
- **High:** obscures the proposition, proof, price, commitment or conversion path.
- **Medium:** adds friction, weakens hierarchy or creates avoidable uncertainty.
- **Low:** polish whose repair does not displace higher-value work.

## Audit output

Lead with the verdict and the top three causes. Include the capture record and an evidence table, preserve strong existing decisions, and end with a sequenced repair plan. Do not rewrite or redesign unless the user asked for changes.
