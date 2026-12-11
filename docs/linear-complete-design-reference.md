# Linear.app — Complete Design Reference

> **Source**: Direct inspection of [linear.app](https://linear.app/) production site (December 2026).  
> Full design system reference covering tokens, layout patterns, components, typography hierarchy, spacing, and visual language.  
> Use this as the single source when taking Linear as a reference for your own site.

---

## 1. Design Philosophy

Linear is defined by:
- Extreme precision and restraint
- Dark-first surfaces with carefully stepped elevation
- Typography as the primary hierarchy tool
- Single accent color used sparingly
- Subtle, high-quality motion and states
- Product-first, minimal marketing language

---

## 2. Design Tokens

### Colors

#### Brand & Accent
| Token | Value | Usage |
|-------|-------|-------|
| Accent | `#7170ff` | Primary interactive / highlights |
| Accent Hover | `#828fff` | Hover state |
| Brand / Primary Button | `#5e6ad2` | Main CTAs |
| Link | `#828fff` | Text links |

#### Surfaces (Dark Scale)
| Level | Value | Usage |
|-------|-------|-------|
| Marketing Deep | `#010102` | Deepest background |
| Level 0 / Primary | `#08090a` | Main background |
| Level 1 | `#0f1011` | Elevated panels |
| Level 2 | `#141516` | Cards / higher elevation |
| Level 3 | `#191a1b` | Further elevated |
| Secondary | `#1c1c1f` | Secondary surfaces |
| Tertiary | `#232326` | Tertiary |

#### Text
| Token | Value | Usage |
|-------|-------|-------|
| Primary | `#f7f8f8` | Headlines, body primary |
| Secondary | `#d0d6e0` | Supporting text |
| Tertiary | `#8a8f98` | Muted / meta |
| Quaternary | `#62666d` | Disabled / lowest |

#### Borders & Lines
| Token | Value |
|-------|-------|
| Line Primary | `#37393a` |
| Border Primary | `#23252a` |
| Border Secondary | `#34343a` |
| Translucent | `#ffffff0d` |

#### Semantic
| Role | Value |
|------|-------|
| Red | `#eb5757` |
| Green | `#27a644` |
| Orange | `#fc7840` |
| Blue | `#4ea7fc` |
| Teal | `#00b8cc` |

### Typography

**Font Stack**
```css
"Inter Variable", "SF Pro Display", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, "Open Sans", "Helvetica Neue", sans-serif
```

**Weights**
- 400 (normal)
- 510 (medium)
- 590 (semibold)
- 680 (bold)

**Type Scale (observed)**
| Role | Size | Weight | Line Height | Tracking |
|------|------|--------|-------------|----------|
| Hero / H1 | 44px | 590 | 44px (1:1) | Negative |
| H2 | 32px | 590 | 40px | Slightly negative |
| Body | 15–16px | 400 | 1.5–1.6 | Slightly negative |
| UI / Button | 13–14px | 400–510 | — | Normal |
| Caption | 12px | 400 | — | — |

### Spacing
| Token | Value |
|-------|-------|
| xs | 4–8px |
| sm | 12px |
| base | 16px |
| lg | 24px |
| xl | 32px |
| 2xl | 48px |
| Section | 64–96px+ |

### Border Radius
| Token | Value | Common Use |
|-------|-------|------------|
| 4 | 4px | Small elements |
| 6 | 6px | Default |
| 8 | 8px | Cards, inputs |
| 12–16 | 12–16px | Larger cards |
| 24 | 24px | — |
| Pill | 9999px | Buttons, chips |

### Shadows
- Low: `0px 2px 4px #0000001a`
- Medium: `0px 4px 24px #0003`
- High: `0px 7px 32px #00000059`
- Preference for subtle or none; elevation often done with color levels.

---

## 3. Layout Patterns

### Navigation
- Logo left
- Links: Product, Resources, Customers, Pricing
- Right side: Log in + Sign up (primary)
- Clean, dark, precise spacing
- Sticky behavior

### Hero
- Large centered or left-aligned headline: “Where your teams plan, build, and review software”
- Subtext minimal
- Two CTAs: “Get started” (primary) + “Request a demo”
- Product visual / workbench preview below or beside
- Generous vertical space

### Content Sections
- Alternating feature sections with product UI screenshots
- Property / issue examples shown in context
- Strong use of product interface as the main visual
- Clear section titles with supporting description

### Footer
- Multi-column link structure
- Dark background consistent with site
- Legal, social, and product links

### Overall Structure
1. Navigation
2. Hero + primary CTAs
3. Product showcase / workbench
4. Feature sections (issues, projects, cycles, etc.)
5. Customer / social proof
6. Pricing teaser
7. Final CTA
8. Footer

**Max width**: Comfortable reading width with generous side padding.  
**Section rhythm**: Consistent large vertical padding between major blocks.

---

## 4. Component Patterns

### Buttons
| Type | Appearance | Radius | Notes |
|------|------------|--------|-------|
| Primary | Solid `#5e6ad2`, white text | Pill or soft | Main “Get started” / “Sign up” |
| Secondary | Subtle or outline | Pill | “Request a demo”, Log in |
| Ghost | Text only or very light | — | Tertiary actions |

**Observed**: Many buttons use full pill radius. Height comfortable for touch. Weight 400–510.

### Cards / Panels
- Dark elevated backgrounds (`bg-level-1` to `level-3`)
- Subtle borders (`line-primary`)
- Soft radius (8–16px)
- Used heavily to showcase product UI

### Links
- Accent color (`#828fff`)
- Hover to lighter / white
- Medium weight

### Navigation Items
- Light text
- Precise spacing
- Clear active / hover states

### Forms / Inputs
- Dark surfaces
- Subtle borders
- Accent focus ring
- Clean labels

---

## 5. Typography Hierarchy in Practice

- **Hero headline** dominates with size + weight + tight line-height
- **Section titles** are clearly smaller but still strong (32px range)
- **Body text** is comfortable and secondary in color
- **UI elements** (buttons, labels) stay small and precise (13–14px)
- Negative tracking on large type creates a modern, tight feel
- Hierarchy is driven almost entirely by size + weight + color, not decoration

---

## 6. Visual Style

- Dark, near-black canvas
- High contrast light text
- Product screenshots as primary visual assets
- Minimal illustration or photography
- Extremely clean edges and alignment
- Premium, technical, calm aesthetic

---

## 7. Interaction Notes

- Subtle hover state changes (color shifts, slight background)
- Smooth transitions
- Focus states visible for accessibility
- Product UI elements feel interactive even in marketing context

---

## 8. How to Use This Reference

1. Start with the **color scale** and **type stack** exactly.
2. Adopt the **dark elevation system** (level 0 → 3).
3. Use **Inter Variable** (or closest variable font) with the weight scale.
4. Apply **pill radius** on primary buttons.
5. Keep accent usage minimal — only for CTAs and key links.
6. Let typography and spacing create hierarchy, not decoration.
7. Showcase product UI as the main visual language.

---

## Quick Token Cheat Sheet

```css
/* Core */
--color-accent: #7170ff;
--color-brand: #5e6ad2;
--color-bg-primary: #08090a;
--color-text-primary: #f7f8f8;
--color-text-secondary: #d0d6e0;
--color-border: #37393a;

/* Type */
--font: "Inter Variable", "SF Pro Display", -apple-system, sans-serif;
--weight-semibold: 590;

/* Radius */
--radius-pill: 9999px;
--radius-md: 8px;
```

---

*Complete Linear.app design reference extracted from the live site. Ready for direct use as a design system foundation.*
