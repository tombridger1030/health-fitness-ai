# Health & Fitness AI Design System

**Aesthetic**: Clinical/Scientific
**Primary Font**: Geist Sans (Vercel)
**Monospace Font**: Geist Mono
**Density**: Balanced

---

## Color Tokens

### Core Palette

| Token               | Value     | Usage                      |
| ------------------- | --------- | -------------------------- |
| `--background`      | `#fafbfc` | Page background            |
| `--background-pure` | `#ffffff` | Card backgrounds           |
| `--foreground`      | `#0a0f1a` | Primary text, dark buttons |
| `--text-secondary`  | `#334155` | Secondary text (slate-700) |
| `--text-muted`      | `#64748b` | Muted text (slate-500)     |

### Borders & Surfaces

| Token             | Value                    | Usage                         |
| ----------------- | ------------------------ | ----------------------------- |
| `--border`        | `rgba(51, 65, 85, 0.12)` | Default borders               |
| `--border-hover`  | `rgba(51, 65, 85, 0.24)` | Hover state borders           |
| `--hover-bg`      | `rgba(51, 65, 85, 0.04)` | Subtle hover backgrounds      |
| `--surface`       | `#f1f5f9`                | Elevated surfaces (slate-100) |
| `--icon-bg`       | `#f1f5f9`                | Icon container backgrounds    |
| `--icon-bg-hover` | `#e2e8f0`                | Icon hover (slate-200)        |

### Accent Colors

| Token            | Value                      | Usage                        |
| ---------------- | -------------------------- | ---------------------------- |
| `--accent`       | `#0ea5e9`                  | Primary accent (sky-500)     |
| `--accent-light` | `rgba(14, 165, 233, 0.1)`  | Accent backgrounds           |
| `--accent-glow`  | `rgba(14, 165, 233, 0.15)` | Focus glow, card highlights  |
| `--secondary`    | `#6366f1`                  | AI/Tech accent (indigo-500)  |
| `--success`      | `#10b981`                  | Success states (emerald-500) |

### Semantic Colors

| Purpose | Color     | Tailwind    |
| ------- | --------- | ----------- |
| Success | `#10b981` | emerald-500 |
| Warning | `#f59e0b` | amber-500   |
| Error   | `#ef4444` | red-500     |
| Info    | `#0ea5e9` | sky-500     |

### Severity Scale (Skin Analysis)

| Severity | Background    | Border             | Text             |
| -------- | ------------- | ------------------ | ---------------- |
| Mild     | `bg-green-50` | `border-green-200` | `text-green-700` |
| Moderate | `bg-amber-50` | `border-amber-200` | `text-amber-700` |
| Severe   | `bg-red-50`   | `border-red-200`   | `text-red-700`   |

---

## Typography

### Font Families

```css
--font-sans:
  "Geist Sans", system-ui, -apple-system, sans-serif --font-mono: "Geist Mono",
  ui-monospace, monospace;
```

### Type Scale

| Class       | Size | Weight   | Usage                   |
| ----------- | ---- | -------- | ----------------------- |
| `text-xs`   | 12px | normal   | Labels, captions        |
| `text-sm`   | 14px | normal   | Body text, descriptions |
| `text-base` | 16px | normal   | Default body            |
| `text-lg`   | 18px | semibold | Card titles             |
| `text-xl`   | 20px | semibold | Section headings        |
| `text-2xl`  | 24px | bold     | Page titles             |
| `text-3xl`  | 30px | bold     | Hero subheadings        |
| `text-4xl`  | 36px | bold     | Hero headings           |
| `text-5xl`  | 48px | bold     | Large hero text         |

### Special Typography

| Pattern                                      | Usage                  |
| -------------------------------------------- | ---------------------- |
| `font-mono text-xs uppercase tracking-wider` | Section labels, badges |
| `font-semibold tracking-tight`               | Card titles            |
| `text-[#666]` or `text-muted`                | Secondary descriptions |
| `text-[#999]` or `text-muted`                | Placeholder text       |

---

## Spacing

### Base Unit: 4px

| Token  | Value   | Pixels | Usage                   |
| ------ | ------- | ------ | ----------------------- |
| `p-1`  | 0.25rem | 4px    | Tight padding           |
| `p-2`  | 0.5rem  | 8px    | Small padding           |
| `p-3`  | 0.75rem | 12px   | Medium padding          |
| `p-4`  | 1rem    | 16px   | Standard padding        |
| `p-6`  | 1.5rem  | 24px   | Card padding            |
| `p-8`  | 2rem    | 32px   | Section padding         |
| `p-12` | 3rem    | 48px   | Large section padding   |
| `p-16` | 4rem    | 64px   | Hero padding            |
| `p-24` | 6rem    | 96px   | Maximum section padding |

### Common Spacing Patterns

| Pattern     | Usage                   |
| ----------- | ----------------------- |
| `space-y-3` | Tight list items        |
| `space-y-4` | Standard list items     |
| `gap-4`     | Grid/flex gaps          |
| `gap-6`     | Card grid gaps          |
| `mb-2`      | Title to description    |
| `mb-4`      | Section element spacing |

---

## Border Radius

| Token          | Value  | Pixels | Usage                  |
| -------------- | ------ | ------ | ---------------------- |
| `rounded`      | 4px    | 4px    | Badges, small elements |
| `rounded-md`   | 6px    | 6px    | Inputs, buttons        |
| `rounded-lg`   | 8px    | 8px    | Cards, containers      |
| `rounded-xl`   | 12px   | 12px   | Large cards, modals    |
| `rounded-2xl`  | 16px   | 16px   | Feature highlights     |
| `rounded-full` | 9999px | -      | Pills, avatars         |

---

## Shadows

### Elevation Scale

| Name        | Value                            | Usage          |
| ----------- | -------------------------------- | -------------- |
| `shadow-sm` | `0 1px 2px rgba(0, 0, 0, 0.04)`  | Cards at rest  |
| `shadow-md` | `0 4px 12px rgba(0, 0, 0, 0.08)` | Cards on hover |
| `shadow-lg` | `0 8px 24px rgba(0, 0, 0, 0.08)` | Enhanced cards |

### Special Shadows

```css
/* Button shadow */
box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);

/* Button hover */
box-shadow: 0 4px 12px rgba(10, 15, 26, 0.2);

/* Card hover with accent glow */
box-shadow:
  0 4px 12px rgba(0, 0, 0, 0.08),
  0 0 0 1px var(--accent-glow);
```

---

## Motion

### Durations

| Token   | Value | Usage                |
| ------- | ----- | -------------------- |
| `150ms` | 0.15s | Dropdown, micro      |
| `200ms` | 0.2s  | Default interactions |
| `300ms` | 0.3s  | Medium transitions   |
| `500ms` | 0.5s  | Fade in              |
| `600ms` | 0.6s  | Page animations      |

### Easing Functions

| Name          | Value                               | Usage                 |
| ------------- | ----------------------------------- | --------------------- |
| `ease-out`    | `cubic-bezier(0.4, 0, 0.2, 1)`      | Default, most common  |
| `ease-in-out` | `cubic-bezier(0.4, 0, 0.2, 1)`      | Symmetric transitions |
| `spring`      | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Bouncy, playful       |

### Animation Classes

| Class                    | Animation                   |
| ------------------------ | --------------------------- |
| `.animate-fade-up`       | Fade + translateY(24px)     |
| `.animate-fade-in`       | Opacity fade                |
| `.animate-slide-left`    | Slide from left             |
| `.animate-slide-right`   | Slide from right            |
| `.animate-bounce-gentle` | Gentle bounce (scroll hint) |
| `.dropdown-animate`      | Dropdown reveal             |

### Stagger Delays

```css
.delay-100 {
  animation-delay: 75ms;
}
.delay-200 {
  animation-delay: 150ms;
}
.delay-300 {
  animation-delay: 225ms;
}
.delay-400 {
  animation-delay: 300ms;
}
.delay-500 {
  animation-delay: 375ms;
}
```

---

## Component Patterns

### Cards

```jsx
// Standard card
<div className="bg-white border border-[#eaeaea] rounded-lg">

// Hoverable card
<div className="bg-white border border-[#eaeaea] rounded-lg transition-colors hover:border-[#ccc]">

// Glass card (CSS class)
<div className="glass-card">

// Enhanced glass card
<div className="glass-card-enhanced">
```

### Buttons

```jsx
// Primary (dark)
<button className="bg-black text-white h-10 px-4 rounded-md hover:shadow-md active:scale-[0.98]">

// Secondary (bordered)
<button className="bg-white text-black border border-[#eaeaea] h-10 px-4 rounded-md hover:border-[#999]">

// Ghost
<button className="bg-transparent text-[#666] hover:bg-[#fafafa] hover:text-black">
```

### Inputs

```jsx
<input className="h-10 w-full rounded-md border border-[#eaeaea] bg-white px-3 py-2 text-sm placeholder:text-[#999] focus:ring-2 focus:ring-[#0070f3] focus:border-transparent" />
```

### Badges

```jsx
// Default
<span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-[#fafafa] text-[#666] border border-[#eaeaea]">

// Success
<span className="... bg-[#e6f4ed] text-[#0ea371]">

// Warning
<span className="... bg-[#fef3cd] text-[#946800]">

// Error
<span className="... bg-[#fee] text-[#ee0000]">
```

### Section Labels

```jsx
<p className="text-xs font-medium text-[#999] uppercase tracking-wider">
  Section Title
</p>
```

---

## Icons

### Library: Lucide React

### Size Scale

| Size | Class         | Usage                   |
| ---- | ------------- | ----------------------- |
| 14px | `h-3.5 w-3.5` | Inline with text        |
| 16px | `h-4 w-4`     | Buttons, small contexts |
| 20px | `h-5 w-5`     | List items, medium      |
| 24px | `h-6 w-6`     | Navigation              |
| 40px | `h-10 w-10`   | Feature icons           |

### Icon Containers

```jsx
// Standard icon container
<div className="w-12 h-12 rounded-lg bg-[#f1f5f9] flex items-center justify-center">
  <Icon className="h-6 w-6 text-[#334155]" />
</div>

// With hover effect (use group)
<div className="group">
  <div className="icon-gradient-bg">
    <Icon className="h-6 w-6" />
  </div>
</div>
```

---

## Layout

### Container Widths

| Class       | Max Width | Usage               |
| ----------- | --------- | ------------------- |
| `max-w-md`  | 448px     | Small forms         |
| `max-w-lg`  | 512px     | Wizard containers   |
| `max-w-xl`  | 576px     | Medium content      |
| `max-w-2xl` | 672px     | Standard content    |
| `max-w-4xl` | 896px     | Wide content        |
| `max-w-6xl` | 1152px    | Full-width sections |

### Grid Patterns

```jsx
// Two-column responsive
<div className="grid gap-4 md:grid-cols-2">

// Three-column responsive
<div className="grid gap-4 md:grid-cols-3">

// Product grid
<div className="grid gap-4 md:grid-cols-2">
```

---

## Accessibility

### Focus States

```css
*:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}
```

### Color Contrast

All text colors meet WCAG AA contrast requirements:

- `--foreground` (#0a0f1a) on `--background` (#fafbfc): 15.8:1
- `--text-secondary` (#334155) on white: 8.5:1
- `--text-muted` (#64748b) on white: 4.6:1

### Touch Targets

Minimum button height: `h-10` (40px) - meets 44px mobile recommendation with padding.

---

## Dark Mode (Not Implemented)

Future dark mode tokens would invert:

```css
:root.dark {
  --background: #0a0f1a;
  --background-pure: #18181b;
  --foreground: #fafbfc;
  --text-secondary: #94a3b8;
  --text-muted: #64748b;
  --border: rgba(148, 163, 184, 0.12);
  --surface: #27272a;
}
```

---

## Migration Notes

### Hardcoded Values to Replace

The following hex values should be migrated to CSS variables:

| Hardcoded | Replace With                                           |
| --------- | ------------------------------------------------------ |
| `#eaeaea` | `var(--border)` or `border-gray-200`                   |
| `#666`    | `var(--text-secondary)`                                |
| `#999`    | `var(--text-muted)`                                    |
| `#0070f3` | `var(--accent)` (note: currently sky-500 not blue-600) |
| `#fafafa` | `var(--surface)`                                       |
| `#0ea371` | `var(--success)`                                       |
| `#ccc`    | `var(--border-hover)`                                  |
