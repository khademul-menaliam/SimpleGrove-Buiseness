# Design System & Visual Tokens

The design system directly implements the **Organic Tactile Modernism** philosophy extracted from Google Stitch (`projects/10709183407330582114`).

## 1. Color Palette

| Token | Hex Value | Role & Usage |
|---|---|---|
| `primary` | `#012d1d` | Deep forest green; transactional CTAs, dark header accents, typography headers |
| `primary-container` | `#1b4332` | Secondary brand anchor, badges, highlighted modules |
| `secondary` | `#924c00` | Warm ochre; promotional discount pills, badges, secondary actions |
| `bamboo-tan` | `#DDA15E` | Sun-dried bamboo cane highlight; stars, icons, secondary CTAs |
| `wood-brown` | `#8C5E32` | Organic earthy accent for timber and craft metadata |
| `muted-olive` | `#6B705C` | Secondary typography, metadata, specs, breadcrumb paths |
| `success-leaf` | `#2D5A27` | Stock availability tags, free delivery highlights, verified seals |
| `surface-cream` | `#FDFCF7` | Main warm canvas background |
| `surface-subtle` | `#F7F5EE` | Section card backgrounds and hero container mesh |
| `surface-card` | `#FFFFFF` | Product cards, dialogs, and input containers |
| `border-warm` | `#E2E0D8` | 1px containment borders on cards and modules |

## 2. Typography

| Role | Font Family | Weight | Purpose |
|---|---|---|---|
| **Editorial Display & Headlines** | `Playfair Display` | 600, 700 | Hero banners, section headers, brand titles |
| **System & Catalog UI** | `Inter` | 400, 500, 600, 700 | Product cards, navigation, forms, buttons |
| **Bengali Script Fallback** | `Hind Siliguri` | 400, 500, 600, 700 | Native high-legibility Bengali prose and labels |

## 3. Shapes & Spacing
- **Corners**: `rounded-2xl` (16px) for cards, `rounded-xl` (12px) for inputs and buttons, `rounded-full` for badges & chips.
- **Grid Layout**: 12-column responsive layout with 24px gutters on desktop, 16px on mobile.
