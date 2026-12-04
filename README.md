# Salesforce Next Design System (`@salesforce/next-design-system`)

**Design System vs. Component Library:** This repository is the **Salesforce Next Design System** — the unified contract of design tokens, multi-skin semantics, accessibility & data-honesty rules, machine-readable agent metadata (`contract.json`, `llms.txt`), CLI (`sfnxt`), and interactive Studio workbench. Its **Component Library** is the installable React package (`@salesforce/next-design-system`) exported across layered entry points (`./tokens`, `./layout`, `./primitives`, `./parts`, `./charts`, `./patterns`).

## Architecture

```text
next-salesforce-design-system/
├── src/
│   ├── contracts.ts      Shared types (6 skins, 7 palettes, 4 elevations, 2 densities, 7 data states, agent safety)
│   ├── tokens/           3-tier --sfnxt-* CSS variables, 6 skins (next, pa, obsidian, slds, colourfield, spectrum), embedded profile, SchemeIsland
│   ├── layout/           Stack, Grid, Box (measures), Page, Split, PaneLayout, AppShell, TopBar, Sidebar, SideNav, DetailPanel, AutoHeightFrame, PreviewFrame
│   ├── primitives/       Button/IconButton/CopyButton, Badge/Kbd/StatusDot, Input/NumberInput/Slider, Controls/ChoiceGroup/RadioCardGroup, Combobox, DatePicker/DueDate, Form/ErrorSummary/FormBar/SaveBar, Tabs, Card, Overlay/Popover/PopoverConfirm/ConfirmDialog/HoverCard/RichTooltip/Drawer/CommandPalette/ShortcutsSheet, Feedback/Announcer/Toast/Progress/Meter/Spinner/Skeleton/Loading, WordReveal
│   ├── parts/            PageHead, SettingsLayout, StatusParts, DataParts, DataHonesty (Provenance/SourceError/Unavailable/Stat), Table/TableToolbar/TableBar/Pagination/SavedViews, FeedbackParts (Receipt), SystemPages (ErrorPage/AuthCard/FirstRun/SetupSteps), ContentParts (CodeBlock/CommandLine/Callout/JsonView/ActivityFeed)
│   ├── charts/           ChartFrame, BarChart, LineChart, Donut, Sparkline, Waterfall
│   ├── patterns/         AskDock, AgentPresenceCard, AgentOrb/OrbStack/LivenessRing/HeartbeatStrip, ApprovalGate, ChangeReview/DraftCard/AskCard/SuggestionCard, ChatStates, DevTools (ExchangeInspector/SchemaForm), VerdictStatusPanel, WidgetShell/FlushKpiStrip, ToolPlanTimeline/RunTimeline, ReadinessChecklist, WorkPatterns (Board/TaskCard/CheckList/Milestone)
│   └── showcase/         Interactive Design System Studio (8 sections + 6 Enterprise Admin reference screens)
├── contract/             Generated contract.json (tokens, classes, data-* attributes, skins)
├── generated/            W3C tokens.json, manifest.json, llms.txt, llms-full.txt, contrast-report.json
├── cli/                  Zero-dependency sfnxt CLI (search, info, list, lint, doctor, contrast)
├── scripts/              Token builder, contract generator, WCAG contrast auditor, color guard
└── docs/                 DESIGN_GUIDE.md, NEW_COMPONENT.md, GOVERNANCE.md, CONSUMING.md
```

## Quick Commands

```bash
npm run dev            # Launch Design System Studio at http://localhost:5179
npm run gate           # Full verification gate: typecheck, color-guard, docs:all, test, build:lib, build:studio
npm run docs:all       # Regenerate tokens.json, contract.json, manifest.json, llms.txt, contrast-report.json
npm run sfnxt -- list --card
npm run sfnxt -- search "table"
npm run sfnxt -- info Combobox --json
npm run sfnxt -- contrast
```
