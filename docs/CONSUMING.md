# Consuming `@salesforce/next-design-system`

The package has a strictly isolated contract: zero imports from host app code. It ships TypeScript source plus CSS, so any Vite + React 18/19 app can consume it directly with no prebuild step.

## Install

```bash
pnpm add github:dylandersen/next-design-system
# or: npm install github:dylandersen/next-design-system
```

Peer dependencies: `react`, `react-dom` (18 or 19) and `lucide-react` (>= 0.469). Node >= 24.11.

To vendor it into a monorepo instead, clone it into `packages/design-system` and depend on it with `"@salesforce/next-design-system": "workspace:*"`.

## Use

Import the full stylesheet once and wrap the app in the provider:

```tsx
import "@salesforce/next-design-system/styles/all.css";
import { DesignSystemProvider, Button, Stat, Table } from "@salesforce/next-design-system";

<DesignSystemProvider initialSkin="next" initialMode="light">
  <App />
</DesignSystemProvider>
```

The provider writes `data-skin`, `data-mode`, and related attributes on `<html>`. Available skins: `next`, `slds`, `pa`, `obsidian`, `spectrum`, `colourfield`. Pass `scoped` to keep it from touching `<html>`.

With Tailwind v4, import the bundle into its own cascade layer so Tailwind utilities still win:

```css
@layer theme, base, sf, components, utilities;
@import "tailwindcss";
@import "@salesforce/next-design-system/styles/all.css" layer(sf);
```

For embedded Live Apps / MCP Apps rendered inside a host, import the embedded profile instead of mutating host themes:

```tsx
import "@salesforce/next-design-system/styles/tokens.css";
import "@salesforce/next-design-system/styles/skins.css";
import "@salesforce/next-design-system/styles/embedded.css";
```

## Discover components

```bash
node node_modules/@salesforce/next-design-system/cli/sfnxt.mjs search "<need>"
node node_modules/@salesforce/next-design-system/cli/sfnxt.mjs info <Component> --json
```

`generated/llms.txt`, `generated/manifest.json`, and `contract/contract.json` are machine-readable references for agents.

## Develop this package

```bash
npm install
npm run gate      # typecheck, color guard, tokens/contract, tests, lib + studio builds
npm run dev       # interactive Studio on http://localhost:5179
```

`npm run build:lib` emits prebuilt ESM, `.d.ts`, and CSS to `dist/`, matching `publishConfig.exports` for registry publishing.
