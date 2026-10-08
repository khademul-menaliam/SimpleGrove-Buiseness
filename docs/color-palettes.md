# SimpleGrove Design System & Color Palette Guide

This document contains the complete color token specifications, active theme details, and pre-configured preset palettes for SimpleGrove.

---

## 💬 Quick AI Recall In Chat

You can switch the entire website's color palette anytime by saying any of these simple commands in chat:

- **`"Set to Color 1"`** or **`"Switch to Set 1"`** ➔ **Jet Carbon & Champagne Gold**
- **`"Set to Color 2"`** or **`"Switch to Set 2"`** ➔ **Obsidian Studio & Sunset Amber**
- **`"Set to Color 3"`** or **`"Switch to Set 3"`** ➔ **Modern Tech Indigo & Electric Cyan**
- **`"Set to Color 4"`** or **`"Switch to Set 4"`** ➔ **Minimalist Slate Monochrome & Platinum**
- **`"Set to Color 5"`** or **`"Switch to Set 5"`** ➔ **Organic Botanical Forest (Original Green)**
- **`"Set to Color 6"`** or **`"Switch to Set 6"`** ➔ **Pure White & Royal Blue (#2563EB)** *(Current Active)*

---

## 🎨 Active Theme: Set 1 — "Jet Carbon & Champagne Gold"
*Optimized for Electronics, Modern Home Decor & Digital Lifestyle Trading.*

### 1. Color Tokens & Usage
| Token | Hex | Role & Usage |
|---|---|---|
| `--primary` | `#0f172a` | Jet Carbon Black; Main CTAs, Add to Cart, Primary Buttons, Header utility bar |
| `--primary-container` | `#1e293b` | Dark Slate; Hover state for primary buttons & active items |
| `--on-primary` | `#ffffff` | Pure White; Text on primary buttons and badges |
| `--secondary` | `#d97706` | Warm Champagne Brass; Flash sale badges, promotional pills, highlight banners |
| `--secondary-container` | `#b45309` | Deep Amber Brass; Hover state for promotional buttons |
| `--bamboo-tan` | `#f59e0b` | Amber Gold; Rating stars, verified badges, icon accents |
| `--wood-brown` | `#64748b` | Refined Slate; Technical specs, secondary metadata tags |
| `--muted-olive` | `#64748b` | Neutral Gray; Breadcrumbs, subtitle metadata, borders |
| `--success-leaf` | `#10b981` | Vibrant Emerald; "In Stock" indicators, live status pills |
| `--surface` | `#fafafa` | Studio Off-White; Main application background canvas |
| `--surface-card` | `#ffffff` | Pure White; Product cards, dialogs, drawers, dropdowns |
| `--surface-subtle` | `#f4f4f5` | Zinc Off-White; Input background, secondary button surfaces |
| `--border-warm` | `#e4e4e7` | Zinc Border; 1px card boundaries, divider lines |
| `--on-surface` | `#0f172a` | Obsidian Black; High-legibility headlines and body text |
| `--on-surface-variant` | `#52525b` | Muted Charcoal; Descriptions, secondary text, specs |
| `--error` | `#ef4444` | Crimson Red; Out of stock, error alerts, validation messages |

---

## 📋 Copy-Paste Ready Color Presets

To switch the entire site to any of the following palettes manually or via AI:

### 🌟 Set 1: Jet Carbon & Champagne Gold (Current Active)
*Luxury minimalist electronics & modern interior decor (Bang & Olufsen / Nothing style)*

```css
:root {
  --primary: #0f172a;
  --primary-container: #1e293b;
  --on-primary: #ffffff;
  --on-primary-container: #f8fafc;
  --secondary: #d97706;
  --secondary-container: #b45309;
  --on-secondary: #ffffff;
  --on-secondary-container: #fef3c7;
  --secondary-fixed: #fef3c7;
  --on-secondary-fixed: #78350f;
  --bamboo-tan: #f59e0b;
  --wood-brown: #64748b;
  --muted-olive: #64748b;
  --success-leaf: #10b981;
  --charcoal-deep: #020617;
  --surface: #fafafa;
  --surface-cream: #ffffff;
  --surface-subtle: #f4f4f5;
  --surface-card: #ffffff;
  --surface-container-lowest: #ffffff;
  --surface-container-low: #fafafa;
  --surface-container: #f4f4f5;
  --surface-container-high: #e4e4e7;
  --surface-container-highest: #d4d4d8;
  --on-surface: #0f172a;
  --on-surface-variant: #52525b;
  --border-warm: #e4e4e7;
  --outline: #a1a1aa;
  --outline-variant: #e4e4e7;
  --error: #ef4444;
  --error-container: #fee2e2;
}
```

---

### 🔥 Set 2: Obsidian Studio & Sunset Amber
*High-conversion gadget store & electronics marketplace with energetic orange CTAs*

```css
:root {
  --primary: #ea580c;
  --primary-container: #c2410c;
  --on-primary: #ffffff;
  --on-primary-container: #ffedd5;
  --secondary: #0f172a;
  --secondary-container: #1e293b;
  --on-secondary: #ffffff;
  --on-secondary-container: #e2e8f0;
  --secondary-fixed: #f8fafc;
  --on-secondary-fixed: #0f172a;
  --bamboo-tan: #f59e0b;
  --wood-brown: #475569;
  --muted-olive: #64748b;
  --success-leaf: #10b981;
  --charcoal-deep: #020617;
  --surface: #f8fafc;
  --surface-cream: #ffffff;
  --surface-subtle: #f1f5f9;
  --surface-card: #ffffff;
  --surface-container-lowest: #ffffff;
  --surface-container-low: #f8fafc;
  --surface-container: #f1f5f9;
  --surface-container-high: #e2e8f0;
  --surface-container-highest: #cbd5e1;
  --on-surface: #0f172a;
  --on-surface-variant: #475569;
  --border-warm: #e2e8f0;
  --outline: #94a3b8;
  --outline-variant: #e2e8f0;
  --error: #ef4444;
  --error-container: #fee2e2;
}
```

---

### ⚡ Set 3: Modern Tech Indigo & Electric Cyan
*Sleek tech-forward digital accessories & smart devices*

```css
:root {
  --primary: #2563eb;
  --primary-container: #1d4ed8;
  --on-primary: #ffffff;
  --on-primary-container: #dbeafe;
  --secondary: #0891b2;
  --secondary-container: #0ea5e9;
  --on-secondary: #ffffff;
  --on-secondary-container: #082f49;
  --secondary-fixed: #e0f2fe;
  --on-secondary-fixed: #0369a1;
  --bamboo-tan: #f59e0b;
  --wood-brown: #6366f1;
  --muted-olive: #64748b;
  --success-leaf: #10b981;
  --charcoal-deep: #0f172a;
  --surface: #f8fafc;
  --surface-cream: #ffffff;
  --surface-subtle: #f1f5f9;
  --surface-card: #ffffff;
  --surface-container-lowest: #ffffff;
  --surface-container-low: #f8fafc;
  --surface-container: #f1f5f9;
  --surface-container-high: #e2e8f0;
  --surface-container-highest: #cbd5e1;
  --on-surface: #0f172a;
  --on-surface-variant: #64748b;
  --border-warm: #e2e8f0;
  --outline: #94a3b8;
  --outline-variant: #e2e8f0;
  --error: #ef4444;
  --error-container: #fee2e2;
}
```

---

### ⚙️ Set 4: Minimalist Slate Monochrome & Platinum
*Clean monochrome aesthetic (Apple / Braun industrial design)*

```css
:root {
  --primary: #18181b;
  --primary-container: #27272a;
  --on-primary: #ffffff;
  --on-primary-container: #fafafa;
  --secondary: #475569;
  --secondary-container: #334155;
  --on-secondary: #ffffff;
  --on-secondary-container: #f1f5f9;
  --secondary-fixed: #f1f5f9;
  --on-secondary-fixed: #0f172a;
  --bamboo-tan: #f59e0b;
  --wood-brown: #64748b;
  --muted-olive: #71717a;
  --success-leaf: #10b981;
  --charcoal-deep: #09090b;
  --surface: #f4f4f5;
  --surface-cream: #ffffff;
  --surface-subtle: #e4e4e7;
  --surface-card: #ffffff;
  --surface-container-lowest: #ffffff;
  --surface-container-low: #fafafa;
  --surface-container: #f4f4f5;
  --surface-container-high: #e4e4e7;
  --surface-container-highest: #d4d4d8;
  --on-surface: #18181b;
  --on-surface-variant: #52525b;
  --border-warm: #e4e4e7;
  --outline: #a1a1aa;
  --outline-variant: #e4e4e7;
  --error: #ef4444;
  --error-container: #fee2e2;
}
```

---

### 🌿 Set 5: Organic Forest & Amber Ochre (Original Botanical Theme)
*Eco-friendly bamboo, herbal, and wooden baby essentials*

```css
:root {
  --primary: #047857;
  --primary-container: #065f46;
  --on-primary: #ffffff;
  --on-primary-container: #a7f3d0;
  --secondary: #d97706;
  --secondary-container: #f59e0b;
  --on-secondary: #ffffff;
  --on-secondary-container: #78350f;
  --secondary-fixed: #fde68a;
  --on-secondary-fixed: #451a03;
  --bamboo-tan: #dda15e;
  --wood-brown: #8c5e32;
  --muted-olive: #6b705c;
  --success-leaf: #059669;
  --charcoal-deep: #0b1207;
  --surface: #f8f9fa;
  --surface-cream: #ffffff;
  --surface-subtle: #ffffff;
  --surface-card: #ffffff;
  --surface-container-lowest: #ffffff;
  --surface-container-low: #f8f9fa;
  --surface-container: #f3f4f6;
  --surface-container-high: #e5e7eb;
  --surface-container-highest: #d1d5db;
  --on-surface: #111827;
  --on-surface-variant: #4b5563;
  --border-warm: #e5e7eb;
  --outline: #9ca3af;
  --outline-variant: #e5e7eb;
  --error: #dc2626;
  --error-container: #fee2e2;
}
```

---

### 💎 Set 6: Pure White & Royal Blue (#2563EB) (Currently Active)
*High-contrast modern tech e-commerce store with crisp white canvas and vibrant blue CTAs*

```css
:root {
  --primary: #2563eb;
  --primary-container: #1d4ed8;
  --on-primary: #ffffff;
  --on-primary-container: #eff6ff;
  --secondary: #2563eb;
  --secondary-container: #1d4ed8;
  --on-secondary: #ffffff;
  --on-secondary-container: #eff6ff;
  --secondary-fixed: #dbeafe;
  --on-secondary-fixed: #1e40af;
  --bamboo-tan: #f59e0b;
  --wood-brown: #64748b;
  --muted-olive: #64748b;
  --success-leaf: #10b981;
  --charcoal-deep: #0f172a;
  --surface: #ffffff;
  --surface-cream: #ffffff;
  --surface-subtle: #f8fafc;
  --surface-card: #ffffff;
  --surface-container-lowest: #ffffff;
  --surface-container-low: #ffffff;
  --surface-container: #f1f5f9;
  --surface-container-high: #e2e8f0;
  --surface-container-highest: #cbd5e1;
  --on-surface: #0f172a;
  --on-surface-variant: #64748b;
  --border-warm: #e2e8f0;
  --outline: #94a3b8;
  --outline-variant: #e2e8f0;
  --error: #ef4444;
  --error-container: #fee2e2;
}
```

---

## 🛠️ How the Global Theme System Works

All store components across the entire repository dynamically reference either:
1. **CSS Variables**: `var(--primary)`, `var(--secondary)`, `var(--surface)`, `var(--border-warm)`
2. **Tailwind Utility Classes**: `bg-primary`, `text-primary`, `bg-secondary`, `border-warm`
3. **Compatibility Bridge**: The global bridge in `globals.css` automatically translates any component with legacy classes (`bg-emerald-600`, `text-emerald-700`, etc.) to the active `--primary` and `--secondary` tokens.

Whenever you change the `:root` variables in `src/app/globals.css`, **100% of all pages, drawers, cards, headers, footers, filters, and checkout screens** will update immediately.
