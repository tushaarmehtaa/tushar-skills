# Deliverability and sender rules

Read this before recommending send volume, auditing deliverability, or designing a sequence that will run from a tool. The main skill controls intake, copy, output, and verification.

## Mailbox sender rules (checked 2026-11-04)

These are mailbox-provider rules, not law. Before acting on them, re-fetch each source if this check date is more than 90 days old, or whenever a bounce code or postmaster dashboard disagrees with the table. Volumes are messages per day to that provider's consumer mailboxes. Gmail counts every message from the same primary domain, subdomains included, and a domain that crosses 5,000 once is classified as a bulk sender permanently.

| Provider | Applies to | Requirement | Source |
|---|---|---|---|
| Gmail | All senders to personal Gmail | SPF or DKIM. Valid forward and reverse DNS (PTR). TLS. RFC 5322 format. Spam rate in Postmaster Tools under 0.3%. | [Gmail sender guidelines](https://support.google.com/mail/answer/81126), checked 2026-11-04 |
| Gmail | 5,000+ per day | SPF and DKIM. DMARC published at `p=none` minimum, with the From: domain aligned to SPF or DKIM. PTR and TLS. Spam rate under 0.3%, aiming under 0.1%. Marketing and subscribed mail carries one-click unsubscribe per RFC 8058 (`List-Unsubscribe: <https://...>` plus `List-Unsubscribe-Post: List-Unsubscribe=One-Click`) and a visible unsubscribe link in the body. Transactional mail is exempt from one-click. Honor unsubscribes within 48 hours. Since November 2025 non-compliant mail gets temporary and permanent rejections. | [Gmail sender guidelines](https://support.google.com/mail/answer/81126) and [sender guidelines FAQ](https://support.google.com/a/answer/14229414), checked 2026-11-04 |
| Yahoo | All senders | SPF or DKIM. Spam rate under 0.3%. Valid forward and reverse DNS. RFC 5321 and 5322. | [Yahoo sender requirements](https://senders.yahooinc.com/best-practices/), checked 2026-11-04 |
| Yahoo | Bulk senders (no numeric threshold published) | SPF and DKIM. DMARC at `p=none` minimum that passes, relaxed alignment accepted. One-click `List-Unsubscribe` for marketing and subscribed mail: RFC 8058 POST highly recommended, `mailto:` accepted. Visible unsubscribe link in the body. Honor unsubscribes within 2 days. Spam rate under 0.3%. | [Yahoo sender requirements](https://senders.yahooinc.com/best-practices/), checked 2026-11-04 |
| Outlook.com (outlook.com, hotmail.com, live.com) | Domains sending 5,000+ per day | SPF must pass. DKIM must pass. DMARC at `p=none` minimum, aligned with SPF or DKIM. Since 5 May 2025 non-compliant mail is rejected with `550 5.7.515 Access denied`. A functional unsubscribe link is recommended. | [Microsoft, 2 Apr 2025, updated 30 Apr 2025](https://techcommunity.microsoft.com/blog/microsoftdefenderforoffice365blog/strengthening-email-ecosystem-outlook%E2%80%99s-new-requirements-for-high%E2%80%90volume-senders/4399730), checked 2026-11-04 |

Google Workspace recipients are outside Gmail's sender guidelines; the table covers consumer mailboxes only.

## What applies to cold outreach

**One-to-one cold email.** A person writing individually to a handful of recipients a day from their own mailbox. The all-sender rows apply: SPF or DKIM, PTR, TLS, RFC 5322, and spam rate under 0.3%. The bulk-only rows (DMARC alignment, one-click headers) are not triggered at this volume, but publish DMARC anyway and include a plain way to decline. Every "report spam" from a stranger counts toward the same spam rate as everything else the domain sends.

**Bulk sequences.** Anything sent from a sequencing tool, or any volume that brings the primary domain near 5,000 a day to Gmail. All bulk rows apply, and Gmail's bulk classification never expires. Gmail exempts only transactional mail from one-click unsubscribe and says recipients, not the sender, decide what counts as promotional; a cold sales sequence is not transactional. Include `List-Unsubscribe` with `List-Unsubscribe-Post: List-Unsubscribe=One-Click`, a visible opt-out line, and suppression within 48 hours across every tool and channel.

**Primary-domain risk.** Cold email at volume from the company's primary domain is a deliverability risk. Gmail aggregates every subdomain under the primary domain, so complaints from a cold sequence lower the reputation that also carries invoices, password resets, and the founders' own replies. Yahoo recommends separating bulk or marketing mail from user and transactional mail by IP or DKIM domain. Say this plainly when the user asks for volume. A separate, clearly identified sending domain isolates reputation. It does not make unwanted mail acceptable, and rotating domains to escape complaints is evasion. Recommend lower volume and tighter targeting first.

**Thresholds are ceilings, not targets.** A spam rate of 0.1% to 0.3% already hurts Gmail delivery. Low reply rates combined with any complaint signal mean the list or the message is wrong. Fix targeting before raising volume.

**Law is separate.** These rows are mailbox-provider rules. Identification, opt-out, and consent law depend on sender and recipient jurisdiction and recipient type. Flag the jurisdiction when it is unknown; do not declare compliance from this table.

## Audit checks

- Sending domain: SPF, DKIM, and DMARC records exist and a received test message shows `spf=pass`, `dkim=pass`, `dmarc=pass` with alignment.
- Volume: expected daily volume per provider, and whether the primary domain is or has ever been a Gmail bulk sender.
- Complaints: spam rate from Google Postmaster Tools and Yahoo's Complaint Feedback Loop, not open rates.
- Opt-out: one-click headers present on sequence mail, a visible opt-out line, and suppression synced across tools within 48 hours.
- Bounces: hard bounces suppressed at once; list provenance recorded.
