# Salesforce Next Design Guide

## Core Principles
1. **One token source:** All styling flows from `--sfnxt-*` tokens in `src/tokens/tokens.css` and skin overrides in `src/tokens/skins.css`.
2. **Agent color = ownership, words = status:** Agent hues (`cobalt`, `plum`, `forest`, `tomato`, `sun`, `sky`, `slate`) identify ownership on avatars, orbs, and left borders. Status uses a neutral glyph + clear word; `--sfnxt-risk` is reserved strictly for `failed` and `attention`.
3. **Safe action first:** `InlineConfirm`, `PopoverConfirm`, `ConfirmDialog`, `ApprovalGate`, and `ChangeReview` always place Cancel / Decline to the left of the consequential action.
4. **Copy discipline:** Always refer to **Salesforce** or **Salesforce Workspace**. Sentence case everywhere, straight quotes, no em dashes, no decorative emoji in UI chrome.

## Data Honesty (Live, Sample, Stale, Unavailable)
- Never infer a missing value or render a failed read as `0`.
- Mark sample, stale, or cached data with `Provenance` (`origin`, `source`, `asOf`).
- Display failed reads with `SourceError` (`Could not reach <source>.` + `Retry`).
- Display unreadable metrics with `Unavailable` (`--` + plain-language reason).

## Loader Timing Ladder
- `< 300ms`: render nothing (avoid flicker on cache hits).
- `300ms - 2000ms`: render `Skeleton` when layout is known, otherwise `Spinner`.
- `> 2000ms` or measurable progress: render `Progress` with percentage.
- Use `<Loading elapsedMs={...} layout="known" | "unknown" progress={...} />` to enforce this consistently.

## Destructive Confirmation Ladder
1. **Undoable:** apply optimistically (`data-pending` row state), show `Toast` with `Undo` (or `Receipt` with 15-minute undo window).
2. **Irreversible:** `ConfirmDialog` with an explicit verb + count (`Revoke 3 tokens`).
3. **High-stakes:** `ConfirmDialog` with `requirePhrase` (type-to-confirm). Escape and Cancel are locked while an async mutation is pending, and rejections stay inline.

## Runtime Agent Safety Attributes
- `data-agent-confirm="<prompt>"`: signals to an automated agent/runtime that a human must approve before clicking.
- `data-agent-secret="true"`: masks field values in agent snapshots and logs.
- `data-agent-hidden="true"`: excludes decorative or sensitive subtrees from agent inspection.
