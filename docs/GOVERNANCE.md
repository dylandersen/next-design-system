# Governance & Two-Tier Contract Model

## Tier 1: `@salesforce/next-design-system` (this repository)
Owns the stable cross-app contract:
- `--sfnxt-*` tokens, 6 skins, 7 palettes, 4 elevations, 2 densities, and W3C `tokens.json`
- Accessible layout, primitive, workspace part, chart, and agentic/devtools pattern components
- Machine-readable `contract/contract.json`, `generated/manifest.json`, `generated/llms.txt`, and WCAG `contrast-report.json`
- Standalone hosted Design System Studio (`dist-studio/`)

## Tier 2: App-Local Layer (e.g., `next-salesforce-workspace/ui`)
Owns domain-coupled and experimental UI tied to specific APIs, routes, or data hooks.

## Graduation Rule ("Rule of 2")
1. Incubate product-specific UI in the consumer app.
2. Mark workarounds for missing DS primitives with `/* Kit gap: <what> -- workaround: <how> */`.
3. Once a pattern is reused across 2+ screens or needed by a second surface (Standalone Admin, Live Apps, docs), graduate it into `@salesforce/next-design-system` following `docs/NEW_COMPONENT.md`.
