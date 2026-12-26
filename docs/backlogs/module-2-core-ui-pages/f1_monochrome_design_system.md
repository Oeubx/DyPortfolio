# DP-M2-F1: B&W Monochrome Design System & Theme

## Overview
Defines semantic light/dark monochrome color tokens, typography scale, responsive gutters, and persistent theme toggling.

## Key Files
- [`../../../src/index.css`](../../../src/index.css)
- [`../../../tailwind.config.js`](../../../tailwind.config.js)
- [`../../../src/context/ThemeContext.tsx`](../../../src/context/ThemeContext.tsx)
- [`../../../src/components/common/ThemeToggle.tsx`](../../../src/components/common/ThemeToggle.tsx)
- [`../../ui-ux/dy-ui.md`](../../ui-ux/dy-ui.md)

## Acceptance Criteria
- Light and dark modes switch smoothly with `localStorage` persistence and OS preference fallback.
- Responsive layouts avoid horizontal overflow, sticky overlap, and cramped touch targets across mobile and desktop viewports.
