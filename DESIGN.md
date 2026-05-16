# Design Brief

## Tone
Warm, purposeful, community-focused. Conveys trust and sustainability without being saccharine.

## Differentiation
Practical urgency signaling (priority tagging) balanced with accessible, legible layouts for non-profit volunteers and food donors.

## Palette
| Semantic | OKLCH (Light) | OKLCH (Dark) |
|----------|---------------|-------------|
| Primary | 0.52 0.13 142 | 0.72 0.12 140 |
| Secondary | 0.85 0.15 89 | 0.65 0.14 88 |
| Accent | 0.68 0.18 63 | 0.75 0.16 65 |
| Destructive | 0.55 0.24 15 | 0.65 0.22 18 |
| Foreground | 0.2 0 0 | 0.94 0 0 |
| Background | 0.98 0 0 | 0.13 0 0 |

## Typography
| Layer | Font | Use |
|-------|------|-----|
| Display | Fraunces (serif) | H1/H2, headers, permanence signals |
| Body | General Sans (sans-serif) | Paragraph, labels, high legibility |
| Mono | Geist Mono | IDs, codes, quantities |

## Elevation & Depth
Subtle shadows: `shadow-subtle` (cards), `shadow-elevated` (modals, popovers). Soft rounded corners (`rounded-md`). Dark mode: elevated cards on darker backgrounds for clarity.

## Structural Zones
| Zone | Treatment | Purpose |
|------|-----------|----------|
| Header | `bg-sidebar border-b border-border` | Role badge, navigation, primary action |
| Main Feed | `bg-background` | Card-based feed (donations/requests) |
| Card | `bg-card border border-border shadow-subtle rounded-md` | Donation post, volunteer suggestion |
| Priority Indicators | Left border + tinted background | High (red/destructive), Medium (amber), Low (green/primary) |
| Admin Table | Sortable columns, high contrast, `font-mono` for codes | Data density, searchability |
| Footer | `bg-muted/20 border-t border-border` | Secondary links, metadata |

## Spacing & Rhythm
Base unit: 0.625rem (10px). Padding: 4px–32px in multiples. Gap: 8px–24px. Ample whitespace around donation cards. Dense table rows in admin view.

## Component Patterns
- Donation cards: title, location, quantity (mono), time window, urgency tag, action button.
- Volunteer suggestion: avatar, name, match score (%), distance, accept/decline buttons.
- Priority tags: destructive for high urgency, accent for medium, primary for low. Apply `.priority-high/medium/low` utilities.
- Buttons: Primary (green) for affirmative actions, secondary for neutral, destructive for cancel/reject.

## Motion
Smooth transitions (0.3s cubic-bezier) on button hover, card focus, priority indicator reveal. No animations on page load — prioritize perceived performance.

## Constraints
- No decorative gradients or blur effects — clarity for accessibility.
- Maintain 5.5:1 contrast ratio (AA+) on all text.
- Mobile-first responsive (`sm`, `md`, `lg` breakpoints).
- Donation urgency must be immediately scannable.

## Signature Detail
Left border accent on cards (`priority-*` utilities) creates a visual scanning pattern for urgency. This detail makes the feed scannable at a glance while maintaining a professional, organized appearance.
