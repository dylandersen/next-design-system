# Adding a Component (Spec-First Checklist)

Before writing component code, settle these seven decisions in the PR description:

1. **Pattern & semantics:** Which WAI-ARIA APG pattern applies (`dialog`, `combobox`, `listbox`, `tabs`, `grid`, `meter`, `alert`)?
2. **Focus on open & close:** Where does focus land when mounted/opened, and where does it return on close?
3. **Focus vs. selection:** Does arrowing move focus only (listbox/combobox) or also activate selection (automatic tabs)?
4. **Escape ownership:** Does Escape close this layer or delegate to a parent overlay? Is Escape blocked while an async destructive action is pending?
5. **Focus after removal:** If a focused item (toast, row, chip) leaves the DOM, where does focus move?
6. **The 7 data states:** Which of `ready`, `loading`, `empty`, `unavailable`, `partial`, `stale`, `error` apply, and how does each render?
7. **Canonical prop names:** Reuse established names (`variant`, `size`, `tone`, `state`, `loading`, `error`, `onRetry`, `provenance`, `agentConfirm`) so humans and agents guess right.

## Definition of Done
- Zero raw hex/`rgb()`/`hsl()` values (`npm run guard:colors` passes).
- Unit + keyboard + accessibility tests in `*.test.tsx`.
- Live specimen with JSX snippet, tokens list, and Props table in `src/showcase/`.
- Regenerate contract & docs (`npm run docs:all`) and verify `npm run gate` is green.
