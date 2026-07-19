# Frontend Agent Instructions

## Design System

Use Tailwind utilities with the tokens from `src/design/tokens.css`. Keep global
CSS limited to Tailwind setup, tokens, base element defaults, and rare
browser-level behavior.

Build and extend the application's own design-system tokens before introducing
one-off values. Spacing, typography, colour, radius, shadow, and sizing should
use standard tokens so equivalent UI does not drift between pages or components.

## Component Design

Use Atomic Design to organise reusable UI:

- **Atoms** are small primitives such as buttons, inputs, text styles, and
  icons.
- **Molecules** combine atoms into focused reusable controls.
- **Organisms** combine molecules into larger reusable sections.

Keep reusable components domain-agnostic. A component must describe the UI role
it provides, not the service or entity that currently supplies its data.

Do not make generic components import feature/domain types, services, or
data-fetching code. Pages and feature-level adapters own that mapping.

## App Shape

This is a React and TypeScript Vite app. Keep UI work focused on clear, fast
learning and content-management flows for a spaced-repetition language-learning
game.

Use a `pages/` folder for page components. When a page needs internal components
that are used only by that page, place them in separate files directly in that
page's folder rather than promoting them to the shared component hierarchy.

## PWA and Responsive Design

The application is a mobile-first PWA. Design, implement, and verify every
learning and management flow first for narrow mobile screens and touch
interaction. Add responsive enhancements for larger screens afterwards; desktop
layouts must adapt the mobile experience rather than defining it.

Prioritise touch-friendly targets, readable mobile typography, safe-area-aware
layouts where relevant, fast perceived performance, and flows that remain usable
in an installed PWA context.
