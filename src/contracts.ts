import type { ReactNode } from 'react';

/** Unified multi-team skins supported by the Salesforce Next Design System */
export type SkinId =
  | 'next'         // Salesforce Next production default (dark shell + warm paper work, --sfnxt-*)
  | 'pa'           // Salesforce PA handoff skin (Radix Slate surfaces, #0176d3 focus, 12px cards)
  | 'obsidian'     // Next Obsidian / Liquid Glass
  | 'slds'         // AIforce UI Kit / SLDS+ (#0176d3 on #edf0f7)
  | 'colourfield'  // Colourfield (borderless color-blocked roles)
  | 'spectrum';    // Prism Monochrome-Spectrum (warm paper + 2px spectrum active accent)

export type ColorMode = 'light' | 'dark';

export type DensityMode = 'default' | 'compact';

export type AccentPalette =
  | 'mist'
  | 'salesforce'
  | 'vivid'
  | 'earth'
  | 'aurora'
  | 'dusk'
  | 'mono';

export type ElevationLevel = 'flat' | 'soft' | 'lifted' | 'floating';

export type AgentColor = 'cobalt' | 'plum' | 'forest' | 'tomato' | 'sun' | 'sky' | 'slate';

export type StatusKind =
  | 'live'
  | 'ready'
  | 'running'
  | 'queued'
  | 'paused'
  | 'waiting'
  | 'attention'
  | 'failed'
  | 'archived';

export type BadgeTone =
  | 'neutral'
  | 'info'
  | 'success'
  | 'warning'
  | 'risk'
  | 'agent'
  | 'locked';

/** The 7 canonical data/UI states enforced across components */
export type DataState =
  | 'ready'
  | 'loading'
  | 'empty'
  | 'unavailable'
  | 'partial'
  | 'stale'
  | 'error';

/** Data-honesty origin markers (from aiforce-ui DESIGN_GUIDE) */
export type DataOrigin = 'live' | 'sample' | 'stale' | 'cached';

export interface DataProvenance {
  origin: DataOrigin;
  source: string;
  asOf?: string;
  note?: string;
}

/**
 * Runtime agent safety attributes (adapted from vercel-labs/ui & aiforce-ui PR #92).
 * Lets an AI runtime inspect which interactive elements require confirmation,
 * hold secrets, or should be hidden from agent snapshots.
 */
export interface AgentSafetyProps {
  /** Human confirmation prompt required before an agent triggers this action */
  agentConfirm?: string;
  /** Marks input or output as secret so agent snapshots redact its value */
  agentSecret?: boolean;
  /** Excludes element from agent DOM/accessibility snapshots */
  agentHidden?: boolean;
}

export function getAgentSafetyAttrs(props?: AgentSafetyProps): Record<string, string | undefined> {
  if (!props) return {};
  const attrs: Record<string, string | undefined> = {};
  if (props.agentConfirm) attrs['data-agent-confirm'] = props.agentConfirm;
  if (props.agentSecret) attrs['data-agent-secret'] = 'true';
  if (props.agentHidden) attrs['data-agent-hidden'] = 'true';
  return attrs;
}

export interface DesignSystemState {
  skin: SkinId;
  mode: ColorMode;
  palette: AccentPalette;
  elevation: ElevationLevel;
  density: DensityMode;
  reducedMotion: boolean;
  setSkin: (skin: SkinId) => void;
  setMode: (mode: ColorMode) => void;
  setPalette: (palette: AccentPalette) => void;
  setElevation: (elevation: ElevationLevel) => void;
  setDensity: (density: DensityMode) => void;
  setReducedMotion: (reduced: boolean) => void;
}

export interface SkinMetadata {
  id: SkinId;
  name: string;
  origin: string;
  summary: string;
  defaultMode: ColorMode;
  signatureTokens: string[];
}

export interface AgentIdentity {
  id: string;
  name: string;
  role: string;
  initials: string;
  color: AgentColor;
  status: StatusKind;
  channels?: string[];
  model?: string;
}

export interface NavItemSpec {
  id: string;
  label: string;
  badge?: string | number;
  icon?: ReactNode;
  section?: string;
}

export interface PropSpec {
  name: string;
  type: string;
  defaultValue?: string;
  required?: boolean;
  description: string;
}
