# Vercel Design System Analysis

**URL**: https://vercel.com/design
**Extracted**: 2026-01-16

---

## Visual Style

Vercel employs a **minimalist, high-contrast monochrome** aesthetic with strategic use of gradients for visual interest. The design system emphasizes clarity, precision, and developer-focused professionalism. Dark mode is the primary presentation.

Key characteristics:

- Extreme black/white contrast
- Minimal accent colors (mostly grayscale)
- Heavy use of SVG gradients for decorative elements
- Clean typography with Geist font family
- Generous whitespace

---

## Color Palette

### Primary

Vercel uses **pure black and white** as the core palette:

- `#000000` / `rgb(0, 0, 0)` - Pure black
- `#0a0a0a` / `rgb(10, 10, 10)` - Near-black (primary background)
- `#ffffff` / `rgb(255, 255, 255)` - Pure white

### Neutral Scale

| Token | Hex     | RGB                | Usage             |
| ----- | ------- | ------------------ | ----------------- |
| 50    | #fafafa | rgb(250, 250, 250) | Light backgrounds |
| 100   | #ededed | rgb(237, 237, 237) | Borders, dividers |
| 200   | #a1a1a1 | rgb(161, 161, 161) | Muted text        |
| 300   | #888888 | rgb(136, 136, 136) | Secondary text    |
| 400   | #666666 | rgb(102, 102, 102) | Focus rings       |
| 500   | #404040 | rgb(64, 64, 64)    | Subtle borders    |
| 600   | #333333 | rgb(51, 51, 51)    | Card backgrounds  |
| 700   | #222222 | rgb(34, 34, 34)    | Elevated surfaces |
| 800   | #111111 | rgb(17, 17, 17)    | Primary surfaces  |
| 900   | #0a0a0a | rgb(10, 10, 10)    | Page background   |

### Special Colors

- **Focus ring**: `rgb(102, 102, 102)` - Gray, not blue (unusual)
- **Overlay**: `rgba(22, 22, 22, 0.3)` - Semi-transparent dark
- **Glass effect**: `rgba(255, 255, 255, 0.08)` - Subtle white overlay

### Accent Strategy

Vercel notably **avoids vibrant accent colors**. Instead, they use:

- Linear gradients in SVG for decorative elements
- Radial gradients for depth
- The brand relies on black/white contrast rather than color

---

## Typography

### Fonts

| Purpose      | Font    | Fallback         |
| ------------ | ------- | ---------------- |
| Primary      | Geist   | Inter, system-ui |
| Serif (rare) | Georgia | Times New Roman  |

**Geist** is Vercel's custom font family, designed specifically for their design system. It's a modern, geometric sans-serif optimized for UI.

### Type Scale

| Token   | Size  | Usage                   |
| ------- | ----- | ----------------------- |
| xs      | 12px  | Labels, captions        |
| sm      | 14px  | Body text, descriptions |
| base    | 16px  | Primary body            |
| lg      | 20px  | Subheadings             |
| 2xl     | 40px  | Section headers         |
| 3xl     | 52px  | Page titles             |
| display | 100px | Hero headlines          |

### Weights

- **400** (normal) - Body text
- **500** (medium) - UI elements, links
- **600** (semibold) - Headings, emphasis

Note: Vercel does not use **700** (bold) heavily, preferring medium weights for a lighter feel.

---

## Spacing System

**Base unit**: 4px

The spacing follows a standard 4px grid:

| Token | Value | Usage             |
| ----- | ----- | ----------------- |
| 1     | 4px   | Tight gaps        |
| 2     | 8px   | Small padding     |
| 3     | 12px  | Medium gaps       |
| 4     | 16px  | Standard spacing  |
| 5     | 20px  | Component padding |
| 6     | 24px  | Card padding      |
| 8     | 32px  | Section gaps      |
| 10    | 40px  | Large spacing     |
| 12    | 48px  | Section padding   |
| 16    | 64px  | Hero spacing      |

---

## Border Radius

| Token | Value  | Usage                 |
| ----- | ------ | --------------------- |
| sm    | 3px    | Small buttons, badges |
| md    | 12px   | Cards, containers     |
| lg    | 16px   | Large cards           |
| xl    | 20px   | Feature sections      |
| full  | 9999px | Pills, avatars        |

Vercel uses relatively **rounded corners** (12-20px) for a modern, friendly feel while maintaining professionalism.

---

## Shadows

Vercel minimizes shadow usage, preferring border-based elevation:

| Type       | Value               | Usage          |
| ---------- | ------------------- | -------------- |
| Focus ring | `0 0 0 2px #666666` | Keyboard focus |
| Outline    | `0 0 0 1px #666666` | Active states  |

**Notable**: No traditional drop shadows observed. Elevation is achieved through:

- Border color changes
- Background color shifts
- Subtle opacity changes

---

## Notable Patterns

### Components Observed

1. **Navigation**
   - Sticky header with glass effect
   - Minimal navigation items
   - High contrast on dark background

2. **Cards**
   - Dark backgrounds (#111111, #222222)
   - Subtle border (1px, low opacity)
   - Large border radius (12-16px)
   - No drop shadows

3. **Buttons**
   - Primary: White on black
   - Secondary: Bordered with transparent bg
   - Focus: Gray ring (not blue)

4. **Links**
   - Medium weight (500)
   - No underline by default
   - Hover: subtle color shift

### Animations

- **Transitions**: Smooth, 200ms default
- **Hover effects**: Subtle, opacity/color based
- **No bounce or spring** animations
- Professional, restrained motion

### Unique Elements

1. **Gradient meshes** - Complex SVG gradients for decorative backgrounds
2. **Focus ring color** - Gray instead of blue (accessibility trade-off for brand)
3. **No vibrant accents** - Brand recognition through typography and layout
4. **Display type** - Very large (100px) for dramatic headlines

---

## Recommendations for Adoption

### What to Take

1. **Geist font** - Already in use, excellent choice
2. **Gray focus rings** - Matches clinical aesthetic
3. **Minimal shadows** - Border-based elevation is cleaner
4. **Large border radius** - 12-16px creates modern feel
5. **Type scale** - Clean progression from 12px to display

### What to Adapt

1. **Add accent color** - Health app needs success/warning colors
2. **Lighten background** - Pure black may be too intense for health context
3. **Add semantic colors** - Success green, warning amber for conditions

### What to Skip

1. **100px display type** - Likely too large for wizard interfaces
2. **Purely monochrome** - Health apps benefit from semantic color coding
3. **Complex gradients** - Keep it simpler for clinical feel

---

## Comparison to Current Design System

| Aspect     | Vercel          | Health App      | Recommendation              |
| ---------- | --------------- | --------------- | --------------------------- |
| Primary bg | #0a0a0a (black) | #fafbfc (light) | Keep light for clinical     |
| Font       | Geist           | Geist           | Already aligned             |
| Accent     | None (gray)     | #0ea5e9 (cyan)  | Keep cyan for health        |
| Radius     | 12-20px         | 8px             | Consider increasing to 12px |
| Shadows    | None (borders)  | Subtle          | Could reduce further        |
| Focus      | Gray ring       | Cyan ring       | Both valid                  |

The current health-fitness-ai design system already borrows heavily from Vercel's approach (Geist font, minimal shadows, clean spacing) but correctly adapts it for a health context with semantic colors and light mode.
