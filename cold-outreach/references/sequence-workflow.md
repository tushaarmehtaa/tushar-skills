# Sequence design

Use a sequence only when repeated contact is proportionate to the relationship, value, and jurisdiction. The main skill controls research, compliance, output, and verification.

## Design the state machine first

Define states and stops before cadence:

- no response → next distinct touch after an appropriate interval;
- positive/qualified reply → stop automation and route to a human;
- question/objection → answer it, do not send the scheduled template;
- referral → contact the referred person only with authorized context;
- out of office → pause until the stated return date;
- unsubscribe, complaint, invalid address, or hard bounce → suppress immediately;
- not now → record an authorized follow-up time or stop.

## Give each touch one job

Possible jobs:

1. establish relevance and make the initial ask;
2. clarify one point or reduce the ask;
3. provide a genuinely useful artifact without a hidden call request;
4. add verified proof that maps to the recipient's situation;
5. offer a referral or asynchronous alternative;
6. close politely and stop.

Skip any job the sender cannot execute honestly. Do not paraphrase the original pitch.

## Cadence

Choose intervals from recipient expectations, sales cycle, channel rules, and urgency. Widening intervals are often less intrusive, but no fixed sequence length, weekday, or send time is universally optimal. Treat timing as an experiment and use recipient-local time.

For multichannel contact:

- respect each platform's rules and cultural norms;
- do not create fake engagement before pitching;
- do not repeat the same message on every channel;
- coordinate suppression across channels.

## Measurement

Prefer:

- delivery, hard bounce, complaint, unsubscribe;
- positive, neutral, negative, and referral reply rates;
- qualified next-step rate;
- time to reply and touch that influenced the response;
- downstream conversion with an explicitly qualified attribution model.

Open tracking can be unreliable and privacy-invasive. Do not optimize copy solely on opens.

## Experiment hygiene

Test one meaningful variable at a time when volume supports interpretation. Predefine the population and outcome. Avoid declaring a winner from tiny samples or comparing different recipient cohorts without adjustment.

## Sequence audit

- Does every touch add information or value?
- Are all proof and personalization claims traceable?
- Are reply states removed from automation promptly?
- Is the final touch actually final?
- Does total contact pressure remain proportionate?
- Are suppression and jurisdiction rules enforced across tools?
- Does the sending domain meet the bulk rows in [deliverability and sender rules](deliverability.md), including one-click unsubscribe?
