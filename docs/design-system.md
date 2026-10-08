# Design System & Visual Tokens

The design system directly implements the **Organic Tactile Modernism** philosophy extracted from Google Stitch (`projects/10709183407330582114`).

## 1. Active Color Palette (Electronics & Modern Lifestyle Decor)

*For all switchable theme presets and instructions, refer to [docs/color-palettes.md](file:///c:/Users/khademul/Herd/fahim-adde/docs/color-palettes.md).*

| Token | Hex Value | Role & Usage |
|---|---|---|
| `primary` | `#0f172a` | Jet Carbon Black; transactional CTAs, Add to Cart, header utility bar |
| `primary-container` | `#1e293b` | Dark Slate; Hover state for primary buttons & active items |
| `secondary` | `#d97706` | Warm Champagne Brass; promotional discount pills, badges, secondary actions |
| `bamboo-tan` | `#f59e0b` | Amber Gold; Rating stars, verified badges, icon accents |
| `wood-brown` | `#64748b` | Refined Slate; Technical specs, secondary metadata tags |
| `muted-olive` | `#64748b` | Neutral Slate Gray; Secondary typography, metadata, specs, breadcrumb paths |
| `success-leaf` | `#10b981` | Vibrant Emerald; Stock availability tags, free delivery highlights, verified seals |
| `surface` | `#fafafa` | Studio Off-White; Main application background canvas |
| `surface-card` | `#ffffff` | Product cards, dialogs, and input containers |
| `surface-subtle` | `#f4f4f5` | Zinc Off-White; Section backgrounds and subtle container mesh |
| `border-warm` | `#e4e4e7` | 1px containment borders on cards and modules |

## 2. Typography

| Role | Font Family | Weight | Purpose |
|---|---|---|---|
| **Editorial Display & Headlines** | `Playfair Display` | 600, 700 | Hero banners, section headers, brand titles |
| **System & Catalog UI** | `Inter` | 400, 500, 600, 700 | Product cards, navigation, forms, buttons |
| **Bengali Script Fallback** | `Hind Siliguri` | 400, 500, 600, 700 | Native high-legibility Bengali prose and labels |

## 3. Shapes & Spacing
- **Corners**: `rounded-2xl` (16px) for cards, `rounded-xl` (12px) for inputs and buttons, `rounded-full` for badges & chips.
- **Grid Layout**: 12-column responsive layout with 24px gutters on desktop, 16px on mobile.
