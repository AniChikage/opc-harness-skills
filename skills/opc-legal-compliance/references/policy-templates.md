# Payment-Review Ready Policy Page Templates

Use these templates to draft or upgrade `/terms/`, `/privacy/`, and `/refunds/` (or integrated checkout/footer disclosures) for **Stripe, Waffo Pancake, Polar, Paddle, or Creem** merchant reviews.

**Mandatory rule:** Replace every `[MERCHANT_DECISION: ...]` placeholder ONLY with a fact confirmed by the owner. Never fabricate a refund window, legal entity name, street address, or support SLA. List any unresolved `[MERCHANT_DECISION]` items explicitly for the owner before publishing.

---

## 1. Terms of Use & Billing (`/terms/`)

```markdown
# Terms of Use

Effective date: [YYYY-MM-DD]

These terms govern your purchase and use of **[BRAND_NAME]** (`https://[YOUR-DOMAIN]`), operated by **[MERCHANT_DECISION: Legal entity or founder trade name]** (“we”, “us”).

## 1. What We Sell & Delivery
- **[PRODUCT_OR_PLAN_NAME]**: [Exact description of what the buyer receives — e.g., downloadable ZIP archive / web app workspace / monthly usage credits].
- **Delivery**: [MERCHANT_DECISION: e.g., Instant access in your account library at `https://[YOUR-DOMAIN]/account/` once payment confirmation is received.]

## 2. Pricing, Billing & Taxes
- Prices are displayed in **[CURRENCY]** on our pricing and checkout pages before you pay.
- **Payment processing**: Checkout and payment processing are handled by **[MERCHANT_DECISION: Stripe / Waffo Pancake / Polar / Paddle / Creem]**. [If using a Merchant of Record (Waffo Pancake / Polar / Paddle / Creem): Applicable sales tax or VAT is calculated and collected at checkout by the Merchant of Record.]
- **Subscriptions (include only if offering recurring plans)**: Plans renew automatically every **[billing period, e.g., month/year]** unless canceled before the next renewal date.

## 3. Cancellation (Subscriptions)
- You may cancel a recurring subscription at any time from **[MERCHANT_DECISION: Account -> Manage Billing portal / contacting support before renewal]**.
- Cancellation stops future renewals. Your access continues through the end of the current paid billing period.

## 4. Refunds & Statutory Consumer Rights
- **Voluntary refund policy**: [MERCHANT_DECISION: State exact window & conditions per offer — e.g., "You may request a full refund within 14 days of purchase by contacting [SUPPORT_CONTACT] with your order ID." OR "Because digital files are delivered immediately, voluntary refunds apply only if..." — confirm against your payment provider's minimum requirements.]
- **Effect of a full refund**: When a full refund is processed, access/license for that refunded order is revoked.
- **Statutory rights**: Nothing in these terms limits any mandatory consumer protection or withdrawal rights that apply under the laws of your country or region.

## 5. Acceptable Use & Account Suspension
- You may not share paid account credentials publicly, redistribute paid files outside the stated license, or abuse automated endpoints.
- If we suspend an account for suspected abuse or fraud, you may appeal by contacting **[SUPPORT_CONTACT]**.

## 6. Contact & Support
- Support channel: **[MERCHANT_DECISION: support@your-domain.example and/or https://your-domain.example/support/]**
- Typical response window: **[MERCHANT_DECISION: e.g., within 2 business days]**
```

---

## 2. Privacy Policy (`/privacy/`)

```markdown
# Privacy Policy

Effective date: [YYYY-MM-DD]

This Privacy Policy explains how **[BRAND_NAME]** (`https://[YOUR-DOMAIN]`) collects, uses, and protects personal data.

## 1. Information We Collect
- **Account data**: Email address, hashed password (if password login is enabled), or verified social login identifier (`provider`, `subject`, email) when you sign in.
- **Order & entitlement records**: Purchased SKU, order status, transaction/receipt identifiers, and active download/plan access. We do **not** store raw credit card numbers on our servers.
- **Support messages**: Information you send to **[SUPPORT_CONTACT]** to resolve your inquiry.
- **Technical & analytics data**: [MERCHANT_DECISION: List actual analytics/hosting logs used, e.g., Cloudflare server logs, Plausible/GA4 — omit any tool you do not actually run.]

## 2. Third-Party Processors
We share data only with service providers needed to operate the product:
- **Payments**: **[MERCHANT_DECISION: Waffo Pancake / Stripe / Paddle]** processes checkout, payment credentials, fraud prevention, and tax compliance under its own privacy policy.
- **Hosting & database**: **[MERCHANT_DECISION: Cloudflare / Vercel / Supabase / etc.]**
- **Transactional email (if enabled)**: **[MERCHANT_DECISION: Resend / Postmark / None]**

## 3. Data Retention
- Account and active entitlement records are kept while your account remains active.
- Transaction records required for accounting, tax, and dispute prevention are retained as required by applicable law.

## 4. Your Personal Data Rights
Depending on your jurisdiction, you may request:
- A **copy** (export) of the personal data we hold about your account;
- **Correction** of inaccurate account details;
- **Deletion** of your personal data or **account closure** (subject to mandatory tax/payment record retention).

**How to submit a request**: Contact **[SUPPORT_CONTACT]** from the email address registered on your account (or submit a signed-in request via your account page). We verify account ownership before fulfilling access or deletion requests and respond within **[MERCHANT_DECISION: e.g., 30 days]**.

## 5. Contact
- Privacy & support contact: **[SUPPORT_CONTACT]**
```

---

## 3. Checkout & Footer Disclosure Checklist (High-Frequency Rejection Causes)

Payment reviewers check these four surfaces while **signed out**:
1. **Footer on every public page** links clearly to `/terms/`, `/privacy/`, and your working support contact (`mailto:` or live contact form).
2. **Pricing & checkout pages** show exact currency, one-time vs recurring interval, and refund wording that **matches `/terms/` word-for-word** (never say "30 days" on pricing and "14 days" in Terms).
3. **No broken links, no placeholder copy (`Lorem ipsum`, `hello@example.com`), and no unreachable contact mailbox.**
4. **Clear distinction between free preview/trial and paid deliverable** before clicking Buy.
