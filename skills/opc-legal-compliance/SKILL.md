---
name: opc-legal-compliance
description: Draft and audit payment-review ready Terms, Privacy, Refund and Checkout disclosures for Stripe, Waffo Pancake, Polar, Paddle or Creem. Reconcile confirmed merchant policies against live storefront and checkout HTML and flag contradictions or undecided terms.
---

# Merchant Policy Pages & Compliance Review

Help an indie founder ship clear, consistent, payment-review-ready `/terms/`, `/privacy/`, refund, cancellation, and support disclosures—without fabricating unconfirmed legal promises.

## Step-by-step workflow

1. **Gather confirmed merchant facts first**
   - Ask for (or read from the existing site) only what is actually confirmed for each offer: legal/trade name, product & delivery method, exact price/currency, one-time vs subscription renewal & cancellation flow, voluntary refund window & conditions, payment processor (Stripe / Waffo Pancake / Polar / Paddle / Creem), actual analytics/email tools used, and the working support channel (email or live contact form).
   - Any item the owner has not decided stays marked as an **open decision**—never invent a refund window or support SLA.

2. **Draft or upgrade the site's real policy pages**
   - Adapt [payment-review policy templates](references/policy-templates.md) and the [merchant review checklist](references/merchant-review-checklist.md) into the site's existing `/terms/`, `/privacy/`, and `/support/` (or `/refunds/`) routes while preserving the site's design and existing URLs.
   - Ensure every public page footer and checkout view links directly to Terms, Privacy, and the active support channel, and that pricing/checkout wording matches `/terms/` exactly.

3. **Audit consistency across store, checkout, terms and privacy**
   - Try the bundled rehearsal first with `python3 scripts/review.py` ([first-run guide](references/first-run.md) · [finished review](examples/finished/merchant-review.md) · [finished copy](examples/finished/policy-copy.md)).
   - Run `python3 scripts/review.py --prepare <URL> <HTML> --out my-input` on the owner's saved signed-out storefront, checkout, terms and privacy pages, then run `python3 scripts/review.py my-input/brief.json --out my-review` to prove zero mismatches between checkout promises, policy wording, and support links.

4. **Verify signed-out access & hand off honestly**
   - Open `/terms/`, `/privacy/`, pricing and checkout **signed out** to verify HTTP 200 and working links, and test the real support form/email route.
   - Clearly distinguish confirmed merchant copy from jurisdiction-specific legal counsel and the payment provider's independent review decision.
