# Component Inventory (`nongton-web-starter`)

| Component | Location | Supported States | Notes |
|---|---|---|---|
| `site-header` + `lang-toggle` | `index.html`, `src/styles/components.css`, `src/i18n/translator.js` | default, hover, focus-visible, active (`aria-pressed`) | Sticky header with `44px` tap targets and `TH`/`EN` toggle |
| `command-builder-form` | `src/features/command-builder.js`, `src/main.js` | default, focus, error (`role="alert"`), success (generated + copy feedback) | Validates minimum 3-char prompt before generating |
| `domain-card` + `empty-state` | `src/features/domains-data.js`, `src/main.js` | default, hover, focus, empty (with Reset button) | Filters 7 Domain Packs in Thai and English |
| `swatch-btn` & `states-demo` | `src/features/ui-states-demo.js` | default, hover, disabled, loading (`aria-busy`), error, success | Click-to-copy CSS variable tokens and live state preview |
