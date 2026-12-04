# Agent Authoring Rules — Salesforce Next Design System

1. **Search before building.** Run `npm run sfnxt -- search "<need>"` and `npm run sfnxt -- info <Component> --json` (or read `generated/llms.txt`) before writing UI code. Check the **"Not in the kit"** table so you never invent non-existent imports.
2. **Probe, don't guess.** If a component's keyboard, focus, or callback behavior isn't clear from `sfnxt info`, write a small throwaway Vitest test to observe real DOM behavior, then delete the scratch test.
3. **One token source, zero raw colors.** Components consume `--sfnxt-*` and semantic tokens only. Never introduce hex, `rgb()`, or `hsl()` literals outside `src/tokens/`. Run `npm run guard:colors` before finishing.
4. **Honest states & data.** Loading, empty, unavailable, partial, stale, and error are distinct states. Never render a failed read as `0`; use `Unavailable`, `SourceError`, `Provenance`, `Stat`, or `ChartFrame`.
5. **Safety ladders & runtime attributes.**
   - Destructive actions follow the 3-tier ladder: undoable (`Toast` with Undo) -> irreversible (`ConfirmDialog` with verb + count) -> high-stakes (`ConfirmDialog` with `requirePhrase`).
   - Safe action first: `Cancel` / `Decline` always sits on the left before the consequential action.
   - Annotate sensitive elements with `agentConfirm`, `agentSecret`, or `agentHidden` (`data-agent-confirm`, `data-agent-secret`, `data-agent-hidden`).
6. **Embedded profile.** Live Apps and MCP Apps rendered inside a host shell must set `data-sfnxt-profile="embedded"` (or `<Page embedded>` / `<AutoHeightFrame>`): no `AppShell`, no `h1`, and no global `data-skin` / `data-mode` mutation.
7. **Mark gaps explicitly.** Where an app works around a missing DS primitive, leave `/* Kit gap: <missing> -- workaround: <approach> */` so `sfnxt doctor` surfaces it for graduation.
8. **Spec-first & unslop.** Follow `docs/NEW_COMPONENT.md` before adding any component, and strip redundant narration comments or unused helpers before committing.
