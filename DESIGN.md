# GovBiz Finder Design System

## 1. Atmosphere & Identity

GovBiz Finder is a quiet administrative command center for public funding collection work. The signature is a navy operations rail with pale blue work surfaces, compact panels, and clear status badges that make crawler state easy to scan.

## 2. Color

### Palette

| Role | Token | Light | Dark | Usage |
|------|-------|-------|------|-------|
| Surface/primary | --surface-primary | #f4f7fb | #061a36 | App background |
| Surface/secondary | --surface-secondary | #ffffff | #082852 | Panels and tables |
| Surface/soft | --surface-soft | #eef6ff | #0b2a52 | Expanded admin sections |
| Text/primary | --text-primary | #0f172a | #ffffff | Headlines and key labels |
| Text/secondary | --text-secondary | #64748b | #9fb4d7 | Supporting text |
| Text/inverse | --text-inverse | #ffffff | #ffffff | Sidebar active text |
| Border/default | --border-default | #d7deea | #1e3a5f | Cards and dividers |
| Accent/primary | --accent-primary | #2563eb | #60a5fa | Active navigation, focus, links |
| Accent/hover | --accent-hover | #1d4ed8 | #93c5fd | Hover state |
| Status/success | --status-success | #16a34a | #22c55e | Successful crawler state |
| Status/error | --status-error | #ef4444 | #f87171 | Failed crawler state |
| Status/warning | --status-warning | #d97706 | #fbbf24 | Needs attention |

### Rules

- Use blue only for actionable or selected elements.
- Status colors are reserved for crawler result and enablement state.
- New colors must be added here before use.

## 3. Typography

### Scale

| Level | Size | Weight | Line Height | Tracking | Usage |
|-------|------|--------|-------------|----------|-------|
| H1 | 32px | 900 | 1.2 | 0 | Page title |
| H2 | 22px | 900 | 1.3 | 0 | Admin section title |
| H3 | 16px | 800 | 1.4 | 0 | Card title |
| Body | 15px | 600 | 1.6 | 0 | Default readable text |
| Body/sm | 13px | 600 | 1.5 | 0 | Metadata and table cells |
| Caption | 12px | 700 | 1.4 | 0 | Badges and compact labels |

### Font Stack

- Primary: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif
- Mono: ui-monospace, SFMono-Regular, Consolas, monospace

### Rules

- Body text never drops below 13px in dense admin tables.
- Letter spacing stays at 0.

## 4. Spacing & Layout

### Base Unit

All spacing derives from 4px.

| Token | Value | Usage |
|-------|-------|-------|
| --space-1 | 4px | Icon-to-label |
| --space-2 | 8px | Dense inline groups |
| --space-3 | 12px | Field padding |
| --space-4 | 16px | Compact panel padding |
| --space-5 | 20px | Page content gutter |
| --space-6 | 24px | Panel padding |
| --space-8 | 32px | Section separation |

### Grid

- Max content width: fluid within the dashboard main area.
- Breakpoints: xs, sm, md, lg from MUI defaults.

### Rules

- Admin surfaces use 8px radius or less.
- Fixed-height app shells use `100vh` because the existing dashboard is a desktop admin surface.

## 5. Components

### Sidebar Navigation

- **Structure**: permanent MUI Drawer, logo block, vertical Button list.
- **Variants**: active, inactive, disabled.
- **Spacing**: --space-2 between rows, --space-4 horizontal padding.
- **States**: hover changes background; disabled is MUI default.
- **Accessibility**: buttons remain keyboard-focusable unless disabled.
- **Motion**: no decorative motion.

### Admin Panel

- **Structure**: bordered white or pale-blue section with title, helper copy, and either settings fields or a table.
- **Variants**: link settings, collection logs.
- **Spacing**: --space-6 internal padding, --space-4 row gaps.
- **States**: loading, empty, success, failed.
- **Accessibility**: section headings are text, settings fields have labels, status has text labels.
- **Motion**: hover only on clickable table links.

## 6. Motion & Interaction

| Type | Duration | Easing | Usage |
|------|----------|--------|-------|
| Micro | 120ms | ease-out | Button hover and active feedback |
| Standard | 200ms | ease-in-out | Panel emphasis only if needed |

### Rules

- Do not animate layout properties.
- Every interactive control must have hover, focus, and disabled states through MUI defaults or explicit `sx`.

## 7. Depth & Surface

### Strategy

Mixed: borders define the admin layout, with one subtle shadow only on the active sidebar item.

| Type | Value | Usage |
|------|-------|-------|
| Default border | 1px solid var(--border-default) | Cards and tables |
| Active shadow | 0 12px 24px rgba(37, 99, 235, 0.28) | Active sidebar item |
