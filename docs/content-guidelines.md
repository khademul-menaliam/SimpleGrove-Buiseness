# Content Guidelines & Branding Policy

## 1. Centralized Site Configuration (`src/config/site.ts`)

All user-facing copy, logos, hotline numbers, email addresses, and shipping rates are centralized inside `src/config/site.ts`.

### Changing the Brand Identity
To rename the store or replace logos:
1. Open `src/config/site.ts`.
2. Modify `siteConfig.name`, `siteConfig.taglineBn`, `siteConfig.logo.src`, etc.
3. Save the file. The entire storefront, metadata, Open Graph cards, structured data, emails, and footer update automatically.

---

## 2. Content Tone & Rules

- **Authentic & Grounded**: Use warm, respectful language that celebrates traditional Bangladeshi artisans without exaggerated superlatives (e.g. avoided "No 1 in the world" or "cheapest prices").
- **Clear Product Specs**: Clearly describe bamboo species (তল্লা বাঁশ, মুলি বাঁশ), treatment processes (নিম তেল ও লবণাক্ত পানির হারবাল কোট), and electrical specifications (E27 standard holders).
- **Localized Pricing**: Use Bangladeshi Taka symbol (`৳`) formatted with standard thousand separators.
