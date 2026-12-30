# DY UI — Portfolio Design Standard

> **Version:** 1.0 (Monochrome Black & White Baseline)  
> **Scope:** DyPortfolio Web Application, Dynamic Resume Builder, Modals & Admin Portal

---

## 1. Introduction

The **DY UI Design Standard** defines the visual language, semantic design tokens, component states, and Light/Dark theming rules for **DyPortfolio**. This document serves as the single source of truth for maintaining visual consistency, WCAG AA contrast, and effortless future palette evolution.

### 1.1 Purpose

This standard enforces a strict, minimalist **Black & White** visual hierarchy across both Light Mode and Dark Mode. By defining all visual values as semantic CSS custom properties mapped to Tailwind CSS tokens, future accent or brand color themes can be introduced by updating a single token layer without refactoring components.

### 1.2 Scope

These standards apply to every view in `DyPortfolio`:

- Public portfolio sections (`Home`, `Projects`, `Experiences`, `Languages`, `Skills`, `Certificates`, `About`)
- Interactive `Dynamic Resume` builder and controls (note: the ATS Resume Preview paper sheet intentionally remains fixed white `#FFFFFF` with dark ink `#09090B` to mirror printed PDF output)
- Modals (`Demo Video`, `Post-Download Feedback`, `Admin Portal`)
- Navigation header and footer

---

## 2. Brand Identity

The portfolio visual identity prioritizes **clarity, technical precision, and restraint**.

### 2.1 Wordmark

- Rendered as the portfolio owner's name (`portfolioConfig.personal.name`) in bold sans-serif (`font-bold text-lg tracking-tight`).
- Uses `fg/primary` (`#09090B` in Light Mode, `#FAFAFA` in Dark Mode).
- Hover state reduces opacity subtly (`hover:opacity-80`).
- Do not apply drop shadows, gradients, or decorative borders to the wordmark.

---

## 3. Color System (Black & White — Light vs. Dark Comparison)

All colors are defined as semantic CSS custom properties in `src/index.css` (`:root` for Light Mode, `.dark` for Dark Mode) and exposed through `tailwind.config.js`. Never hard-code raw hex values or ad-hoc `zinc-*` / `black` / `white` utilities in components.

### 3.1 Surfaces & Backgrounds

| Token | CSS Variable | Tailwind Class | Light Mode (Hex / RGB) | Dark Mode (Hex / RGB) | Usage |
|---|---|---|---|---|---|
| `bg/primary` | `--bg-primary` | `bg-bg-primary` | `#FFFFFF` (`255, 255, 255`) | `#09090B` (`9, 9, 11`) | Page canvas, modal canvas, sticky header backdrop |
| `bg/surface` | `--bg-surface` | `bg-bg-surface` | `#F4F4F5` (`244, 244, 245`) | `#18181B` (`24, 24, 27`) | Cards, badges, segmented controls, input fills |
| `bg/elevated` | `--bg-elevated` | `bg-bg-elevated` | `#FAFAFA` (`250, 250, 250`) | `#27272A` (`39, 39, 42`) | Subtle elevated panels, interactive hover surfaces |

### 3.2 Foreground & Text

| Token | CSS Variable | Tailwind Class | Light Mode (Hex / RGB) | Dark Mode (Hex / RGB) | Usage |
|---|---|---|---|---|---|
| `fg/primary` | `--fg-primary` | `text-fg-primary` | `#09090B` (`9, 9, 11`) | `#FAFAFA` (`250, 250, 250`) | Headings, primary copy, active nav items, emphasis |
| `fg/secondary` | `--fg-secondary` | `text-fg-secondary` | `#52525B` (`82, 82, 91`) | `#A1A1AA` (`161, 161, 170`) | Body paragraphs, subtitles, inactive nav links |
| `fg/muted` | `--fg-muted` | `text-fg-muted` | `#71717A` (`113, 113, 122`) | `#71717A` (`113, 113, 122`) | Section kickers, metadata, timestamps, placeholders |

### 3.3 Accent (Inverted Monochrome CTA)

| Token | CSS Variable | Tailwind Class | Light Mode (Hex / RGB) | Dark Mode (Hex / RGB) | Usage |
|---|---|---|---|---|---|
| `accent/bg` | `--accent-bg` | `bg-accent-bg` | `#09090B` (`9, 9, 11`) | `#FAFAFA` (`250, 250, 250`) | Primary filled buttons, active filter pills, checked states |
| `accent/fg` | `--accent-fg` | `text-accent-fg` | `#FFFFFF` (`255, 255, 255`) | `#09090B` (`9, 9, 11`) | Text and icons rendered on `accent/bg` |
| `accent/hover` | `--accent-hover` | `hover:bg-accent-hover` | `#27272A` (`39, 39, 42`) | `#E4E4E7` (`228, 228, 231`) | Hover state for filled primary buttons |

### 3.4 Borders & Dividers

| Token | CSS Variable | Tailwind Class | Light Mode (Hex / RGB) | Dark Mode (Hex / RGB) | Usage |
|---|---|---|---|---|---|
| `border/default` | `--border-default` | `border-border-default` | `#E4E4E7` (`228, 228, 231`) | `#27272A` (`39, 39, 42`) | Section dividers, cards, inputs, outlined buttons |
| `border/strong` | `--border-strong` | `border-border-strong` | `#A1A1AA` (`161, 161, 170`) | `#52525B` (`82, 82, 91`) | Hover borders on cards, active input focus outlines |

### 3.5 Status & Semantic Feedback

| Token | CSS Variable | Tailwind Class | Light Mode (Hex / RGB) | Dark Mode (Hex / RGB) | Usage |
|---|---|---|---|---|---|
| `status/error` | `--status-error` | `text-status-error` / `border-status-error` | `#DC2626` (`220, 38, 38`) | `#EF4444` (`239, 68, 68`) | Destructive hover/delete actions and validation errors |
| `status/disabled` | `--status-disabled` | `text-status-disabled` | `#A1A1AA` (`161, 161, 170`) | `#52525B` (`82, 82, 91`) | Disabled controls and unavailable actions |

### Color Usage Rules

- Always reference semantic Tailwind classes (`bg-bg-primary`, `text-fg-primary`, `border-border-default`, etc.) rather than raw hex values or duplicate `dark:*` color overrides.
- Text placed on `accent/bg` must always use `accent/fg` to guarantee maximum monochrome contrast in both themes.
- Reserve `status/error` strictly for destructive actions (e.g., Delete) and validation errors.
- Exception: `ResumePreview` represents a physical white paper ATS sheet (`#FFFFFF` background, `#09090B` ink) in both themes; only its outer container and controls follow the Light/Dark theme.

---

## 4. Typography

DY UI uses the native system sans-serif stack for interface clarity and native monospace for technical tags, counts, and timestamps.

### 4.1 Font Families

| Role | Stack | Usage |
|---|---|---|
| **Primary (`font-sans`)** | System UI Sans (`ui-sans-serif, system-ui, ...`) | Headings, navigation, body copy, forms, buttons |
| **Monospace (`font-mono`)** | System Monospace (`ui-monospace, SFMono-Regular, ...`) | Tech stack pills, filter counts, dates, IDs |

### 4.2 Type Scale

| Style Name | Tailwind Class | Size | Weight | Usage |
|---|---|---|---|---|
| **Hero H1** | `text-4xl sm:text-6xl font-extrabold tracking-tight` | 36px / 60px | ExtraBold (800) | Portfolio hero name |
| **Section H2** | `text-3xl font-extrabold tracking-tight` | 30px | ExtraBold (800) | Major section titles |
| **Card H3** | `text-lg font-bold` | 18px | Bold (700) | Project, experience, and modal titles |
| **Body Lead** | `text-base sm:text-lg leading-relaxed` | 16px / 18px | Regular (400) | Hero bio and section introductions |
| **Body / Nav** | `text-sm font-medium` | 14px | Medium (500) | Navigation links, buttons, form inputs |
| **Small / Detail** | `text-xs leading-relaxed` | 12px | Regular / Semibold | Card descriptions, bullet points, badges |
| **Micro / Kicker** | `text-[10px]–text-[11px] uppercase tracking-wider` | 10px–11px | Semibold (600) | Section kickers, origin tags, counts |

---

## 5. Spacing & Border Radius

### 5.1 Spacing Scale

| Token | Value (px) | Value (rem) | Usage Example |
|---|---|---|---|
| `space-1` | 4px | 0.25rem | Micro icon-to-text gap, tight inline nudges |
| `space-2` | 8px | 0.5rem | Button icon gap, compact badge padding |
| `space-3` | 12px | 0.75rem | Input padding, compact list item gap |
| `space-4` | 16px | 1rem | Grid gap, button group gap, modal header margin |
| `space-6` | 24px | 1.5rem | Card inner padding, container horizontal padding |
| `space-10` | 40px | 2.5rem | Section header bottom margin |
| `space-20` | 80px | 5rem | Standard vertical section padding (`py-20`) |

### 5.2 Border Radius

| Component | Radius | Tailwind Class |
|---|---|---|
| Inline tags / tech pills | 4px | `rounded` |
| Compact buttons / links | 6px | `rounded-md` |
| Standard buttons / inputs / toggle | 8px | `rounded-lg` |
| Highlight cards / segmented controls | 12px | `rounded-xl` |
| Major cards / modals | 16px | `rounded-2xl` |
| Filter chips / availability pills | Full | `rounded-full` |

---

## 6. Core Components

### 6.1 Buttons

| Variant | State | Light Mode | Dark Mode | Semantic Classes |
|---|---|---|---|---|
| **Primary (Filled)** | Default | `#09090B` bg, `#FFFFFF` text | `#FAFAFA` bg, `#09090B` text | `bg-accent-bg text-accent-fg` |
| **Primary (Filled)** | Hover | `#27272A` bg | `#E4E4E7` bg | `hover:bg-accent-hover` |
| **Primary (Filled)** | Disabled | Muted opacity | Muted opacity | `disabled:opacity-50 disabled:cursor-not-allowed` |
| **Secondary (Outlined)** | Default | Transparent bg, `#E4E4E7` border, `#09090B` text | Transparent bg, `#27272A` border, `#FAFAFA` text | `border border-border-default text-fg-primary` |
| **Secondary (Outlined)** | Hover | `#F4F4F5` bg | `#18181B` bg | `hover:bg-bg-surface` |
| **Ghost / Icon** | Default → Hover | `#52525B` → `#09090B` on `#F4F4F5` | `#A1A1AA` → `#FAFAFA` on `#18181B` | `text-fg-secondary hover:text-fg-primary hover:bg-bg-surface` |
| **Destructive Icon** | Hover | `#DC2626` text | `#EF4444` text | `text-fg-muted hover:text-status-error` |

### 6.2 Text Inputs & Textareas

| State | Semantic Classes | Notes |
|---|---|---|
| **Default** | `bg-bg-primary border border-border-default text-fg-primary placeholder:text-fg-muted rounded-lg` | Resting input state |
| **Focus** | `focus:outline-none focus:border-border-strong focus:ring-2 focus:ring-fg-primary/20` | Clear monochrome focus indicator |
| **Error** | `border-status-error text-status-error` | Paired with descriptive error text |
| **Disabled** | `bg-bg-surface text-status-disabled cursor-not-allowed` | Non-interactive field |

### 6.3 Cards & Containers

- **Standard Card:** `rounded-2xl border border-border-default bg-bg-primary hover:border-border-strong transition`
- **Subtle / Surface Card:** `rounded-xl border border-border-default bg-bg-surface/60`
- **Empty State Container:** `rounded-2xl border border-dashed border-border-default text-fg-muted`

### 6.4 Filter Pills & Segmented Controls

- **Segmented Container:** `p-1 rounded-xl border border-border-default bg-bg-surface`
- **Active Option / Pill:** `bg-accent-bg text-accent-fg shadow-sm`
- **Inactive Option / Pill:** `text-fg-secondary hover:text-fg-primary`

### 6.5 Modals

- **Backdrop:** `fixed inset-0 z-50 bg-black/70 backdrop-blur-sm`
- **Dialog Surface:** `rounded-2xl border border-border-default bg-bg-primary text-fg-primary shadow-2xl`
- **Dismissal:** Top-right close icon button (`aria-label="Close ..."`), Escape key handler, and backdrop click.

---

## 7. Data Lists & Resume Preview

- **Section Lists & Grids:** Use `border-border-default` dividers and `bg-bg-surface` badges to separate hierarchy without color noise.
- **Admin Analytics / Managers:** Structured rows use `border-b border-border-default` with `text-fg-primary` titles and `text-fg-muted` timestamps.
- **ATS Resume Preview:** Always renders on a fixed white `#FFFFFF` sheet with `#09090B` text to accurately preview the downloadable PDF, framed inside a `border-border-default bg-bg-surface` preview stage.

---

## 8. Iconography

All UI icons are sourced exclusively from `lucide-react`.

### 8.1 Icon Sizes

- `w-3.5 h-3.5` (14px) — Inline buttons, badges, email/action links
- `w-4 h-4` (16px) — Standard controls (`ThemeToggle`, section kickers, social buttons, card icons)
- `w-5 h-5` (20px) — Mobile menu toggle, modal close buttons

### 8.2 Icon Color Rules

- Inherit surrounding text token (`text-fg-primary`, `text-fg-secondary`, `text-fg-muted`, or `text-accent-fg`).
- Always provide `aria-label` or `title` on icon-only buttons.

---

## 9. Accessibility

All interfaces must meet **WCAG 2.1 Level AA** standards in both Light and Dark modes:

- **Contrast:**
  - `fg/primary` on `bg/primary`: `#09090B` on `#FFFFFF` (**19.9:1**) / `#FAFAFA` on `#09090B` (**19.0:1**).
  - `fg/secondary` on `bg/primary`: `#52525B` on `#FFFFFF` (**7.5:1**) / `#A1A1AA` on `#09090B` (**7.7:1**).
  - `fg/muted` on `bg/primary`: `#71717A` on `#FFFFFF` (**4.8:1**) / `#71717A` on `#09090B` (**4.6:1**).
- **Keyboard Focus:** Every interactive element uses a visible `focus-visible` ring (`focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fg-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary`).
- **ARIA Semantics:** Modals use `role="dialog"` and `aria-modal="true"`; segmented filters use `role="tablist"` / `role="tab"` with `aria-selected`; `ThemeToggle` exposes `aria-pressed` and a descriptive `aria-label`.

---

## 10. Theme Toggling Contract

1. **Pre-Paint Boot (`index.html`):** A synchronous inline script in `<head>` reads `localStorage.getItem('dy_theme')`, falls back to `window.matchMedia('(prefers-color-scheme: dark)').matches`, and applies `.dark` and `data-theme` to `<html>` before first paint to prevent FOUC.
2. **State Management (`src/context/ThemeContext.tsx`):** Exposes `{ theme, setTheme, toggleTheme }`, keeps `<html>` `.dark` class and `data-theme` synchronized, persists manual selections to `localStorage('dy_theme')`, and reacts to OS theme changes when no manual override is stored.
3. **Toggle Control (`src/components/common/ThemeToggle.tsx`):** Accessible icon button in `Navbar` (desktop + mobile) switching instantaneously between Light Mode and Dark Mode.
