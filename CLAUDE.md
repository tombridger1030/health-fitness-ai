# Health & Fitness AI - Project Instructions

## Frontend Design Rules

### Design System

This project has a formalized design system. Before making UI changes:

1. **Read** `.ui/design-system.md` for token definitions and component patterns
2. **Use** design tokens instead of hardcoded values
3. **Run** `/ui-review` after building UI to check quality

### Color Usage

**DO**: Use CSS variables or Tailwind preset classes

```jsx
// Good
className = "text-text-secondary";
className = "border-border";
className = "bg-accent";
```

**DON'T**: Use hardcoded hex values

```jsx
// Bad - hardcoded colors
className = "text-[#666]";
className = "border-[#eaeaea]";
className = "bg-[#0070f3]";
```

### Component Patterns

- Cards: Use `Card` component from `@/components/ui/card`
- Buttons: Use `Button` component with `variant` prop
- Inputs: Use `Input` component with consistent styling
- Badges: Use `Badge` component with semantic variants

### Typography

- Section labels: `text-xs font-medium text-[#999] uppercase tracking-wider`
- Card titles: `text-lg font-semibold tracking-tight`
- Body text: `text-sm text-[#666]`
- Use Geist Sans for UI, Geist Mono for technical content

### Spacing

Follow the 4px base unit spacing scale:

- Tight: `space-y-2` (8px)
- Standard: `space-y-4` (16px)
- Card padding: `p-6` (24px)
- Section padding: `p-8` to `p-16`

### Icons

- Library: Lucide React
- Standard sizes: `h-4 w-4` (buttons), `h-5 w-5` (lists), `h-6 w-6` (nav)
- No emojis in frontend code

---

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **React**: 19.x with Server Components
- **Styling**: Tailwind CSS 4
- **State**: Zustand with localStorage persistence
- **AI**: Vercel AI SDK + Anthropic (Claude)
- **Icons**: Lucide React
- **Fonts**: Geist Sans/Mono

---

## Key Directories

```
src/
  app/           # Next.js App Router pages
  components/
    ui/          # Base UI components (Button, Card, Input, etc.)
    skin/        # Skin analysis feature components
    fitness/     # Fitness transformation components
    practice/    # Deliberate practice components
    landing/     # Landing page sections
    wizard/      # Multi-step wizard infrastructure
  lib/
    hooks/       # Zustand stores
    types/       # TypeScript type definitions
    ai/          # AI prompt engineering
```

---

## Commands

```sh
bun run dev          # Start development server
bun run build        # Production build
bun run lint         # ESLint
bun run typecheck    # TypeScript check
```
