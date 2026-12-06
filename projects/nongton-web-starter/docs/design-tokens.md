# Design Tokens Specification (`Blue & White` Default)

| Token Name | Value | Intended Usage | Verified Contrast (WCAG 2.2 AA) |
|---|---|---|---|
| `--color-bg` | `#FFFFFF` | Main page background | Base light surface |
| `--color-surface` | `#F4F8FD` | Cards, sections, inputs background | Soft blue surface |
| `--color-text` | `#0F172A` | Headings and primary body text | `17.85:1` on `#FFFFFF`, `16.74:1` on `#F4F8FD` |
| `--color-text-muted` | `#475569` | Secondary descriptions & muted labels | `7.58:1` on `#FFFFFF`, `7.11:1` on `#F4F8FD` |
| `--color-border-control` | `#475569` | Interactive input & button borders | `7.58:1` on `#FFFFFF` (`>= 3:1` UI) |
| `--color-border-subtle` | `#DBEAFE` | Decorative card & section dividers only | Decorative |
| `--color-primary` | `#1D4ED8` | Primary CTA buttons, links, active states | `6.70:1` on `#FFFFFF`, `6.28:1` on `#F4F8FD` |
| `--color-primary-hover` | `#1E40AF` | Hover state for primary buttons | `8.72:1` with `#FFFFFF` text |
| `--color-error` / `--color-error-bg` | `#B91C1C` / `#FEF2F2` | Validation & error alert banners | `>= 4.5:1` |
| `--color-success` / `--color-success-bg` | `#15803D` / `#F0FDF4` | Copy & loading completion banners | `>= 4.5:1` |
