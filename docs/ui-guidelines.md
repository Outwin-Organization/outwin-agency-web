# Outwin UI Guidelines

This document records the shared visual direction shown in the UI reference. It applies
across marketing, studio, and admin surfaces unless a route has an explicit accessibility
or product constraint.

## Visual Language

- Use a dark, high-contrast foundation with restrained teal accents and pale text/surfaces.
- Keep layouts clean and information-dense; use subtle borders/dividers instead of heavy
  shadows or decorative effects.
- Preserve Arabic RTL behavior and provide the equivalent English treatment without changing
  hierarchy or interaction intent.

## Color Palette

| Token | Hex | Intended use |
| --- | --- | --- |
| `brand-deep` | `#04364A` | Primary dark background and deep surfaces |
| `brand-blue` | `#176B87` | Secondary surfaces, links, and emphasis |
| `brand-teal` | `#64C0C5` | Section bars, active states, and accent lines |
| `brand-pale` | `#DAFFFF` | Light text, highlights, and contrast surfaces |

Use the palette as accents within a balanced interface; do not turn every component into a
filled teal card.

## Motion Contract

| Area | Behavior | Timing |
| --- | --- | --- |
| Hero sections | Fade in + slide up | `0.8s ease` |
| Service cards | Staggered entrance | `0.1s` stagger |
| Stats | Count up from zero | `1.5s` |
| Section titles | RTL-aware fade in on scroll | `0.5s` |
| CTA buttons | Subtle pulse on hover + ripple on click | CSS only |
| Project cards | Hover scale to `1.03` + shadow; image zoom | `0.3s` |
| Form steps | Slide transition | `0.3s` |
| Page transitions | Fade in/out | `0.2s` |

Motion must respect `prefers-reduced-motion`, remain performant on mobile, and never block
the primary action or cause layout shift.

## Visual Accents

- Use a light gradient treatment only within section backgrounds where it improves grouping.
- Add subtle noise/texture to dark sections sparingly.
- Use glow effects for CTA buttons only when the action is emphasized.
- Prefer abstract shapes or imagery as section decoration; avoid decorative clutter.
- Use brand-colored accent lines/dividers to connect sections and reinforce hierarchy.

## Implementation Notes

- Treat this file as the source of truth for future UI work; component-level exceptions should
  be documented beside the component.
- Keep all user-facing copy in the existing `ar`/`en` message system.

## Shared Header And Components

- Keep the header fixed across all pages as a compact floating bar with a solid dark treatment,
  restrained shadow, and active navigation underline.
- Use `ClashDisplay` for English and `Ping AR + LT Hairline` for Arabic, preserving the existing
  font assets and locale direction.
- Keep card radius within `8px` to `12px`; use teal-filled primary buttons, outlined teal
  secondary buttons, and text-only ghost actions.
- Use `80px` desktop and `48px` mobile section top/bottom spacing as the default rhythm.
- Define colors through Tailwind theme tokens or CSS variables, and use Lucide React or
  Heroicons for interface icons instead of hand-drawn SVG icons.
