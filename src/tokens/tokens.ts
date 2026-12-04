import type {
  AccentPalette,
  AgentColor,
  DensityMode,
  ElevationLevel,
  SkinMetadata,
} from '../contracts';

export interface PaletteMetadata {
  id: AccentPalette;
  name: string;
  summary: string;
  swatches: {
    blue: string;
    green: string;
    amber: string;
    violet: string;
    rose: string;
    teal: string;
  };
}

export interface ElevationMetadata {
  id: ElevationLevel;
  name: string;
  summary: string;
  token: string;
  lightValue: string;
  darkValue: string;
}

export interface AgentColorMetadata {
  id: AgentColor;
  name: string;
  role: string;
  fillToken: string;
  onToken: string;
  edgeToken: string;
}

export interface TokenEntry {
  token: string;
  label: string;
  category: string;
  usage: string;
  fallback?: string;
}

export interface TypeScaleEntry {
  token: string;
  name: string;
  size: string;
  lineHeight: string;
  weight: number;
  tracking?: string;
  sample: string;
}

export interface RadiusScaleEntry {
  token: string;
  name: string;
  value: string;
  usage: string;
}

export interface MotionTokenEntry {
  token: string;
  name: string;
  value: string;
  kind: 'duration' | 'easing';
  usage: string;
}

export interface BrandCopyRule {
  id: string;
  title: string;
  rule: string;
  doExample: string;
  dontExample: string;
}

export interface TeamLineageEntry {
  id: string;
  name: string;
  role: string;
  contribution: string;
  tokens: string[];
}

export const SKINS: SkinMetadata[] = [
  {
    id: 'next',
    name: 'Salesforce Next',
    origin: 'Production Salesforce Workspace',
    summary:
      'Crisp light paper and deep obsidian dark surfaces with 1px structural borders and restrained 18px cards.',
    defaultMode: 'light',
    signatureTokens: ['--sfnxt-work', '--sfnxt-card', '--sfnxt-line', '--sfnxt-fg'],
  },
  {
    id: 'pa',
    name: 'Salesforce PA',
    origin: 'Next Salesforce PA handoff',
    summary: 'Cool Radix Slate surfaces (#f6f5f8 light, #101a27 dark), frosted shell, #0176d3/#7fc8ff focus, and 12px cards.',
    defaultMode: 'light',
    signatureTokens: ['--sfnxt-shell', '--sfnxt-work', '--sfnxt-focus', '--sfnxt-r-card'],
  },
  {
    id: 'obsidian',
    name: 'Obsidian Glass',
    origin: 'Next Salesforce v7',
    summary:
      'Translucent Liquid Glass layers, 20px squircle cards, pill primary actions, chromatic rims, and deep ambient shadows.',
    defaultMode: 'dark',
    signatureTokens: ['--lg-fill', '--lg-rim-cool', '--lg-rim-warm', '--lg-sh'],
  },
  {
    id: 'slds',
    name: 'SLDS+ Enterprise',
    origin: 'AIforce UI Kit / SLDS+',
    summary:
      'Salesforce #0176d3 primary actions and focus rings paired with a #032d60 navy shell, 12px cards, and 3:1 control borders.',
    defaultMode: 'light',
    signatureTokens: ['--sfnxt-shell', '--action-primary-bg', '--sfnxt-focus', '--sfnxt-r-card'],
  },
  {
    id: 'colourfield',
    name: 'Colourfield',
    origin: 'Bobforce Workspace',
    summary:
      'Warm oklch paper canvas, deep charcoal rail, borderless 24px color-blocked cards, and vivid role ownership fills.',
    defaultMode: 'light',
    signatureTokens: ['--sfnxt-cobalt', '--sfnxt-tomato', '--sfnxt-sun', '--sfnxt-forest'],
  },
  {
    id: 'spectrum',
    name: 'Prism Spectrum',
    origin: 'Prism Monochrome-Spectrum',
    summary:
      'Editorial warm monochrome surfaces with crisp hairlines and a 2px indigo-cyan-amber active accent stripe.',
    defaultMode: 'light',
    signatureTokens: ['--sfnxt-spectrum', '--sfnxt-work', '--sfnxt-line', '--sfnxt-fg'],
  },
];

export const PALETTES: PaletteMetadata[] = [
  {
    id: 'mist',
    name: 'Mist',
    summary: 'Calm desaturated production accents tuned for long enterprise sessions.',
    swatches: {
      blue: '#3a5b86',
      green: '#3d6b55',
      amber: '#86672f',
      violet: '#5d5486',
      rose: '#9a5252',
      teal: '#2f6e6e',
    },
  },
  {
    id: 'salesforce',
    name: 'Salesforce',
    summary: 'Official Salesforce cloud hues anchored by #0176d3 blue and #2e844a green.',
    swatches: {
      blue: '#0176d3',
      green: '#2e844a',
      amber: '#a96404',
      violet: '#7f3ed6',
      rose: '#ba0517',
      teal: '#0b827c',
    },
  },
  {
    id: 'vivid',
    name: 'Vivid',
    summary: 'High-clarity saturated accents for dense telemetry and multi-agent dashboards.',
    swatches: {
      blue: '#2f6fe0',
      green: '#1f9256',
      amber: '#b06f12',
      violet: '#6a4bd6',
      rose: '#d0435d',
      teal: '#11857c',
    },
  },
  {
    id: 'earth',
    name: 'Earth',
    summary: 'Warm mineral tones that keep editorial layouts grounded and low-glare.',
    swatches: {
      blue: '#46607a',
      green: '#56703f',
      amber: '#8f5f22',
      violet: '#6b4f6e',
      rose: '#93503f',
      teal: '#3f6c62',
    },
  },
  {
    id: 'aurora',
    name: 'Aurora',
    summary: 'Perceptually uniform oklch accents with balanced luminance across modes.',
    swatches: {
      blue: 'oklch(0.52 0.17 262)',
      green: 'oklch(0.55 0.13 165)',
      amber: 'oklch(0.58 0.14 55)',
      violet: 'oklch(0.52 0.19 295)',
      rose: 'oklch(0.56 0.19 0)',
      teal: 'oklch(0.55 0.11 210)',
    },
  },
  {
    id: 'dusk',
    name: 'Dusk',
    summary: 'Twilight oklch hues pairing indigo blues with warm amber and terracotta.',
    swatches: {
      blue: 'oklch(0.5 0.14 275)',
      green: 'oklch(0.54 0.12 145)',
      amber: 'oklch(0.58 0.15 45)',
      violet: 'oklch(0.5 0.17 325)',
      rose: 'oklch(0.55 0.19 18)',
      teal: 'oklch(0.53 0.09 200)',
    },
  },
  {
    id: 'mono',
    name: 'Mono',
    summary: 'Near-neutral tinted grays for monochrome focus and print-like review.',
    swatches: {
      blue: '#4a5868',
      green: '#4d5f53',
      amber: '#6e6046',
      violet: '#5a566e',
      rose: '#6e5252',
      teal: '#4b6262',
    },
  },
];

export const ELEVATIONS: ElevationMetadata[] = [
  {
    id: 'flat',
    name: 'Flat',
    summary: 'Border-only separation with zero drop shadow. Default for Salesforce Next.',
    token: '--sfnxt-e-1',
    lightValue: 'none',
    darkValue: 'none',
  },
  {
    id: 'soft',
    name: 'Soft',
    summary: 'Subtle resting shadow for cards over quiet workspace backgrounds.',
    token: '--sfnxt-e-1',
    lightValue: '0 1px 2px rgba(16,24,40,0.04), 0 2px 10px rgba(16,24,40,0.05)',
    darkValue: '0 1px 2px rgba(0,0,0,0.25), 0 4px 14px rgba(0,0,0,0.18)',
  },
  {
    id: 'lifted',
    name: 'Lifted',
    summary: 'Medium depth for focused panels, drawers, and interactive previews.',
    token: '--sfnxt-e-1',
    lightValue: '0 1px 2px rgba(16,24,40,0.05), 0 14px 32px -10px rgba(16,24,40,0.16)',
    darkValue: '0 2px 4px rgba(0,0,0,0.3), 0 16px 36px -8px rgba(0,0,0,0.45)',
  },
  {
    id: 'floating',
    name: 'Floating',
    summary: 'Deep ambient elevation for detached cards, command docks, and sheets.',
    token: '--sfnxt-e-1',
    lightValue: '0 2px 4px rgba(16,24,40,0.04), 0 24px 48px -14px rgba(16,24,40,0.22)',
    darkValue: '0 2px 6px rgba(0,0,0,0.3), 0 28px 56px -12px rgba(0,0,0,0.55)',
  },
];

export const AGENT_COLORS: AgentColorMetadata[] = [
  {
    id: 'cobalt',
    name: 'Cobalt',
    role: 'Sales, deals, and meeting coordination',
    fillToken: '--sfnxt-cobalt',
    onToken: '--sfnxt-cobalt-on',
    edgeToken: '--sfnxt-edge-cobalt',
  },
  {
    id: 'plum',
    name: 'Plum',
    role: 'Chief of staff, policy, and governance',
    fillToken: '--sfnxt-plum',
    onToken: '--sfnxt-plum-on',
    edgeToken: '--sfnxt-edge-plum',
  },
  {
    id: 'forest',
    name: 'Forest',
    role: 'Approvals, inbox triage, and pacing',
    fillToken: '--sfnxt-forest',
    onToken: '--sfnxt-forest-on',
    edgeToken: '--sfnxt-edge-forest',
  },
  {
    id: 'tomato',
    name: 'Tomato',
    role: 'Support cases, escalations, and triage',
    fillToken: '--sfnxt-tomato',
    onToken: '--sfnxt-tomato-on',
    edgeToken: '--sfnxt-edge-tomato',
  },
  {
    id: 'sun',
    name: 'Sun',
    role: 'Briefings, summaries, and daily rollups',
    fillToken: '--sfnxt-sun',
    onToken: '--sfnxt-sun-on',
    edgeToken: '--sfnxt-edge-sun',
  },
  {
    id: 'sky',
    name: 'Sky',
    role: 'Knowledge search, research, and cloud sync',
    fillToken: '--sfnxt-sky',
    onToken: '--sfnxt-sky-on',
    edgeToken: '--sfnxt-edge-sky',
  },
  {
    id: 'slate',
    name: 'Slate',
    role: 'Human owner and system workspace actions',
    fillToken: '--sfnxt-slate',
    onToken: '--sfnxt-slate-on',
    edgeToken: '--sfnxt-edge-slate',
  },
];

export const SURFACE_TOKENS: TokenEntry[] = [
  {
    token: '--sfnxt-shell',
    label: 'Shell',
    category: 'Shell',
    usage: 'Primary navigation rail and workspace frame background.',
  },
  {
    token: '--sfnxt-shell-2',
    label: 'Shell raised',
    category: 'Shell',
    usage: 'Hover rows and secondary containers inside the navigation shell.',
  },
  {
    token: '--sfnxt-shell-3',
    label: 'Shell active',
    category: 'Shell',
    usage: 'Pressed and selected control fill inside the navigation shell.',
  },
  {
    token: '--sfnxt-work',
    label: 'Work canvas',
    category: 'Workspace',
    usage: 'Main workspace canvas background.',
  },
  {
    token: '--sfnxt-card',
    label: 'Card',
    category: 'Workspace',
    usage: 'Primary content card, sheet, and dialog surface.',
  },
  {
    token: '--sfnxt-soft',
    label: 'Soft fill',
    category: 'Workspace',
    usage: 'Quiet container fill for secondary buttons, tracks, and wells.',
  },
  {
    token: '--sfnxt-soft-2',
    label: 'Soft hover',
    category: 'Workspace',
    usage: 'Hover and pressed state on quiet fills.',
  },
  {
    token: '--sfnxt-well',
    label: 'Recessed well',
    category: 'Workspace',
    usage: 'Translucent inset well for code blocks and diff views.',
  },
  {
    token: '--sfnxt-line',
    label: 'Subtle line',
    category: 'Border',
    usage: 'Hairline dividers and resting card borders.',
  },
  {
    token: '--sfnxt-line-2',
    label: 'Strong line',
    category: 'Border',
    usage: 'Input borders, emphasized rules, and 3:1 control outlines.',
  },
  {
    token: '--sfnxt-fg',
    label: 'Primary foreground',
    category: 'Text',
    usage: 'Headings, body text, and high-emphasis labels.',
  },
  {
    token: '--sfnxt-sub-2',
    label: 'Secondary foreground',
    category: 'Text',
    usage: 'Supporting copy and secondary icons.',
  },
  {
    token: '--sfnxt-sub',
    label: 'Muted foreground',
    category: 'Text',
    usage: 'Metadata, timestamps, and helper labels.',
  },
  {
    token: '--sfnxt-dim',
    label: 'Dim foreground',
    category: 'Text',
    usage: 'Placeholders and low-priority annotations.',
  },
];

export const SEMANTIC_TOKENS: TokenEntry[] = [
  {
    token: '--surface-page',
    label: 'Page surface',
    category: 'Surface',
    usage: 'Document root background across skins and modes.',
  },
  {
    token: '--surface-panel',
    label: 'Panel surface',
    category: 'Surface',
    usage: 'Cards, inspector panels, and modal sheets.',
  },
  {
    token: '--surface-raised',
    label: 'Raised surface',
    category: 'Surface',
    usage: 'Elevated controls, chips, and segmented tracks.',
  },
  {
    token: '--surface-hover',
    label: 'Hover surface',
    category: 'Surface',
    usage: 'Pointer hover fill for list rows and ghost actions.',
  },
  {
    token: '--surface-glass',
    label: 'Glass surface',
    category: 'Surface',
    usage: 'Translucent command bars and floating ask docks.',
  },
  {
    token: '--action-primary-bg',
    label: 'Primary action bg',
    category: 'Action',
    usage: 'Primary commit button background.',
  },
  {
    token: '--action-primary-fg',
    label: 'Primary action fg',
    category: 'Action',
    usage: 'Text and icon color on primary commit buttons.',
  },
  {
    token: '--action-secondary-bg',
    label: 'Secondary action bg',
    category: 'Action',
    usage: 'Secondary action background fill.',
  },
  {
    token: '--status-success',
    label: 'Success',
    category: 'Status',
    usage: 'Live, ready, approved, and healthy state indicators.',
  },
  {
    token: '--status-warning',
    label: 'Warning',
    category: 'Status',
    usage: 'Paused, queued, or pending review indicators.',
  },
  {
    token: '--status-danger',
    label: 'Danger',
    category: 'Status',
    usage: 'Failed runs, blocked actions, and destructive confirmations.',
  },
  {
    token: '--accent-info',
    label: 'Info accent',
    category: 'Accent',
    usage: 'Informational highlights, active links, and running telemetry.',
  },
  {
    token: '--accent-violet',
    label: 'Violet accent',
    category: 'Accent',
    usage: 'Policy, governance, and orchestration badges.',
  },
  {
    token: '--accent-teal',
    label: 'Teal accent',
    category: 'Accent',
    usage: 'Skill executions, connectors, and data sync badges.',
  },
  {
    token: '--tint-success',
    label: 'Success tint',
    category: 'Tint',
    usage: 'Subtle translucent badge and banner backdrop for success.',
  },
  {
    token: '--tint-warning',
    label: 'Warning tint',
    category: 'Tint',
    usage: 'Subtle translucent badge and banner backdrop for warnings.',
  },
  {
    token: '--tint-danger',
    label: 'Danger tint',
    category: 'Tint',
    usage: 'Subtle translucent badge and banner backdrop for risk.',
  },
  {
    token: '--tint-info',
    label: 'Info tint',
    category: 'Tint',
    usage: 'Subtle translucent badge and callout backdrop for info.',
  },
];

export const TYPE_SCALE: TypeScaleEntry[] = [
  {
    token: '--sfnxt-t-page',
    name: 'Page title',
    size: '34px',
    lineHeight: '1.15',
    weight: 500,
    tracking: '-0.028em',
    sample: 'Good morning, Maya. Three approvals are ready.',
  },
  {
    token: '--sfnxt-t-focus',
    name: 'Focus title',
    size: '30px',
    lineHeight: '1.15',
    weight: 500,
    tracking: '-0.03em',
    sample: 'Review quarterly renewal draft for Northstar',
  },
  {
    token: '--sfnxt-t-sheet',
    name: 'Sheet heading',
    size: '22px',
    lineHeight: '1.25',
    weight: 500,
    tracking: '-0.02em',
    sample: 'Agent permissions and workspace policies',
  },
  {
    token: '--sfnxt-t-card',
    name: 'Card title',
    size: '15px',
    lineHeight: '1.35',
    weight: 500,
    tracking: '-0.01em',
    sample: 'Customer briefing prepared by Sales Agent',
  },
  {
    token: '--sfnxt-t-lead',
    name: 'Lead copy',
    size: '15px',
    lineHeight: '1.55',
    weight: 400,
    sample: 'Every agent action carries a clear receipt and reversible window.',
  },
  {
    token: '--sfnxt-t-body',
    name: 'Body',
    size: '14.5px',
    lineHeight: '1.6',
    weight: 400,
    sample: 'Updated account notes and scheduled follow-up for Tuesday at 9:30 AM.',
  },
  {
    token: '--sfnxt-t-control',
    name: 'Control',
    size: '13px',
    lineHeight: '1',
    weight: 500,
    sample: 'Approve and send',
  },
  {
    token: '--sfnxt-t-small',
    name: 'Small',
    size: '13px',
    lineHeight: '1.5',
    weight: 400,
    sample: 'Undo remains available for 5 minutes after execution.',
  },
  {
    token: '--sfnxt-t-meta',
    name: 'Metadata',
    size: '12px',
    lineHeight: '1.4',
    weight: 400,
    sample: 'Updated 2 minutes ago in Salesforce Workspace',
  },
  {
    token: '--sfnxt-t-count',
    name: 'Counter',
    size: '10.5px',
    lineHeight: '1',
    weight: 600,
    sample: '12',
  },
  {
    token: '--sfnxt-t-code',
    name: 'Code',
    size: '12px',
    lineHeight: '1.5',
    weight: 400,
    sample: 'sfnxt.policy.evaluate({ scope: "workspace", risk: "low" })',
  },
];

export const RADIUS_SCALE: RadiusScaleEntry[] = [
  {
    token: '--sfnxt-r-row',
    name: 'Row',
    value: '10px',
    usage: 'Navigation rows, menu items, and tooltips.',
  },
  {
    token: '--sfnxt-r-ctl',
    name: 'Control',
    value: '12px',
    usage: 'Inputs, icon buttons, inline banners, and toasts.',
  },
  {
    token: '--sfnxt-r-item',
    name: 'Item',
    value: '16px',
    usage: 'Receipts, nested cards, attachments, and menus.',
  },
  {
    token: '--sfnxt-r-card',
    name: 'Card',
    value: '20px',
    usage: 'Primary workspace cards, popovers, and panels.',
  },
  {
    token: '--sfnxt-r-surface',
    name: 'Surface',
    value: '24px',
    usage: 'Side sheets, dialogs, command palettes, and composers.',
  },
  {
    token: '--sfnxt-r-work',
    name: 'Work frame',
    value: '28px',
    usage: 'Main workspace frame corner and hero cards.',
  },
  {
    token: '--sfnxt-r-pill',
    name: 'Pill',
    value: '999px',
    usage: 'Badges, filter chips, segmented controls, and pill buttons.',
  },
];

export const MOTION_TOKENS: MotionTokenEntry[] = [
  {
    token: '--sfnxt-m-fast',
    name: 'Fast',
    value: '140ms',
    kind: 'duration',
    usage: 'Hover fills, icon crossfades, and micro press feedback.',
  },
  {
    token: '--sfnxt-m-fade',
    name: 'Fade',
    value: '180ms',
    kind: 'duration',
    usage: 'Scrim opacity, tooltips, and quiet status updates.',
  },
  {
    token: '--sfnxt-m-rise',
    name: 'Rise',
    value: '200ms',
    kind: 'duration',
    usage: 'Receipts, toast arrival, and inline review disclosure.',
  },
  {
    token: '--sfnxt-m-spring',
    name: 'Spring',
    value: '420ms',
    kind: 'duration',
    usage: 'Overlay panels, side sheets, and command palette launch.',
  },
  {
    token: '--sfnxt-e-enter',
    name: 'Enter curve',
    value: 'cubic-bezier(0.22, 1, 0.36, 1)',
    kind: 'easing',
    usage: 'Decelerating entrance for cards, popovers, and sheets.',
  },
  {
    token: '--sfnxt-e-exit',
    name: 'Exit curve',
    value: 'cubic-bezier(0.23, 1, 0.32, 1)',
    kind: 'easing',
    usage: 'Brisk, clean dismissal without lingering tails.',
  },
  {
    token: '--sfnxt-e-spring',
    name: 'Spring curve',
    value: 'cubic-bezier(0.34, 1.2, 0.64, 1)',
    kind: 'easing',
    usage: 'Tactile overshoot for focus transitions and orb feedback.',
  },
];

export const BRAND_COPY_RULES: BrandCopyRule[] = [
  {
    id: 'product-name',
    title: 'Use Salesforce or Salesforce Workspace',
    rule: 'Always refer to the product as Salesforce or Salesforce Workspace in every user-facing label, heading, and message.',
    doExample: 'Open in Salesforce Workspace',
    dontExample: 'Open in legacy workspace codename',
  },
  {
    id: 'sentence-case',
    title: 'Sentence case everywhere',
    rule: 'Capitalize only the first word and proper nouns in headings, buttons, tabs, and badges.',
    doExample: 'Review pending approvals',
    dontExample: 'Review Pending Approvals',
  },
  {
    id: 'punctuation',
    title: 'Straight quotes and plain punctuation',
    rule: 'Use straight quotes, periods, colons, or commas. Avoid em dashes and decorative emoji in UI chrome.',
    doExample: 'Policy updated: 3 agents synced.',
    dontExample: 'Policy updated -- 3 agents synced!!! [sparkles]',
  },
  {
    id: 'ownership-vs-status',
    title: 'Color means ownership, words mean status',
    rule: 'Reserve agent colors for ownership badges and 6px left edges. Express status with a neutral glyph and a clear word; use risk red only for failed or needs-attention states.',
    doExample: 'Failed: connector token expired',
    dontExample: 'Red badge for routine unread count',
  },
  {
    id: 'reversible-receipts',
    title: 'State the consequence and undo window',
    rule: 'Confirmations and receipts must explain what changed in plain language and show how long undo stays open.',
    doExample: 'Applied to Northstar account. Undo until 9:45 AM.',
    dontExample: 'Success! Operation completed.',
  },
];

export const TEAM_LINEAGE: TeamLineageEntry[] = [
  {
    id: 'salesforce-next',
    name: 'Salesforce Next',
    role: 'Canonical token contract and production defaults',
    contribution:
      'Defines the --sfnxt-* surface, type, radius, focus, receipt, and reduced-motion foundation used across Salesforce Workspace.',
    tokens: ['--sfnxt-work', '--sfnxt-card', '--sfnxt-line', '--sfnxt-risk'],
  },
  {
    id: 'next-salesforce-v7',
    name: 'Next Salesforce v7',
    role: 'Obsidian dark mode, Liquid Glass, and accent palettes',
    contribution:
      'Contributes the 7 accent palettes, 4 card elevation steps, Inter stylistic sets, and Liquid Glass rim and blur recipes.',
    tokens: ['--lg-fill', '--lg-in', '--lg-sh', '--font-features'],
  },
  {
    id: 'aiforce-slds-plus',
    name: 'AIforce UI Kit / SLDS+',
    role: 'Enterprise Salesforce visual skin and accessibility baseline',
    contribution:
      'Provides #0176d3 primary action and focus treatments, #032d60 navy shell chrome, 12px cards, and 3:1 control border contrast.',
    tokens: ['--sfnxt-shell', '--action-primary-bg', '--sfnxt-focus', '--border-strong'],
  },
  {
    id: 'colourfield',
    name: 'Colourfield',
    role: 'Warm paper canvas and oklch agent ownership blocks',
    contribution:
      'Establishes the six-hue oklch agent ownership vocabulary (cobalt, plum, forest, tomato, sun, sky) and borderless color-blocked cards.',
    tokens: ['--sfnxt-cobalt', '--sfnxt-tomato', '--sfnxt-sun', '--sfnxt-forest'],
  },
  {
    id: 'prism-spectrum',
    name: 'Prism Monochrome-Spectrum',
    role: 'Editorial monochrome hierarchy with active spectrum stripe',
    contribution:
      'Introduces warm paper monochrome restraint paired with a 2px indigo-cyan-amber active accent stripe.',
    tokens: ['--sfnxt-spectrum', '--sfnxt-spectrum-h', '--sfnxt-line', '--sfnxt-fg'],
  },
  {
    id: 'command-center-v5',
    name: 'Command Center v5',
    role: 'Multi-agent telemetry, run steps, and live operational density',
    contribution:
      'Shapes status semantics, execution timelines, keyboard command palettes, and live operational monitoring cards.',
    tokens: ['--status-success', '--status-warning', '--status-danger', '--accent-info'],
  },
  {
    id: 'skill-widgets',
    name: 'Skill Widgets',
    role: 'Composable micro-surfaces inside agent replies',
    contribution:
      'Standardizes compact card padding, recessed wells, and inline disclosure drawers for embedded skill outputs.',
    tokens: ['--sfnxt-r-item', '--sfnxt-well', '--sfnxt-s-12', '--sfnxt-s-16'],
  },
  {
    id: 'spindle-cloud-ide',
    name: 'Spindle Cloud IDE',
    role: 'Monospace traces, diffs, and inspectable logs',
    contribution:
      'Defines JetBrains Mono code typography, compact technical metadata scales, and high-contrast diff surfaces.',
    tokens: ['--font-mono', '--sfnxt-t-code', '--sfnxt-t-meta', '--sfnxt-well'],
  },
  {
    id: 'enterprise-admin-spec',
    name: 'Enterprise Admin Spec',
    role: 'Governance, approvals, policies, and audit trails',
    contribution:
      'Governs reversible receipts, inline confirmations without modal bloat, policy lock badges, and WCAG AA focus rings.',
    tokens: ['--sfnxt-focus', '--sfnxt-focus-shell', '--sfnxt-risk-soft', '--sfnxt-z-modal'],
  },
];

export interface DensityMetadata {
  id: DensityMode;
  name: string;
  summary: string;
  rowHeight: string;
}

export const DENSITIES: DensityMetadata[] = [
  {
    id: 'default',
    name: 'Default',
    summary: 'Comfortable workspace density (40px rows, 36px touch targets).',
    rowHeight: '40px',
  },
  {
    id: 'compact',
    name: 'Compact',
    summary: 'High-density operational views, tables, and devtools inspectors (32px rows).',
    rowHeight: '32px',
  },
];

export const ON_SURFACE_PAIRS: TokenEntry[] = [
  { token: '--sfnxt-rail-bg', label: 'Rail background', category: 'On-surface', usage: 'Primary navigation rail container.' },
  { token: '--sfnxt-rail-fg', label: 'Rail ink', category: 'On-surface', usage: 'Active text and icons inside navigation rails.' },
  { token: '--sfnxt-inv-bg', label: 'Inverse background', category: 'On-surface', usage: 'Toasts, tooltips, and high-contrast popovers.' },
  { token: '--sfnxt-inv-fg', label: 'Inverse ink', category: 'On-surface', usage: 'Text rendered over inverse surfaces.' },
  { token: '--sfnxt-control-border', label: '3:1 Control border', category: 'Controls', usage: 'WCAG non-text 3:1 border for checkboxes, radios, switches, and inputs.' },
  { token: '--sfnxt-state-hover', label: 'Hover layer', category: 'States', usage: 'Subtle pointer hover tint over neutral surfaces.' },
  { token: '--sfnxt-state-selected', label: 'Selected layer', category: 'States', usage: 'Selected table row, tab, or combobox option fill.' },
  { token: '--sfnxt-search-match-bg', label: 'Search match', category: 'States', usage: 'Inline search highlight in CommandPalette and Combobox.' },
];

export const DATA_HONESTY_RULES: BrandCopyRule[] = [
  {
    id: 'never-zero-on-error',
    title: 'Never render a failed read as 0',
    rule: 'Use Unavailable (dash + reason) or SourceError (source + Retry) whenever a metric cannot be read.',
    doExample: '-- (Connector timed out)',
    dontExample: '0 active deals',
  },
  {
    id: 'mark-provenance',
    title: 'Always label sample, stale, or cached data',
    rule: 'Attach Provenance with origin, source, and asOf timestamp so users never mistake cached or sample data for live CRM state.',
    doExample: 'Stale · Salesforce Prod · as of 14m ago',
    dontExample: 'Unmarked static mock numbers',
  },
  {
    id: 'loader-ladder',
    title: 'Follow the loader timing ladder',
    rule: 'Under 300ms render nothing; 300ms to 2s use Skeleton (known layout) or Spinner; over 2s or measurable use Progress.',
    doExample: '<Loading elapsedMs={850} layout="rows" />',
    dontExample: 'Flashing a full-page spinner for a 90ms cache hit',
  },
  {
    id: 'destructive-ladder',
    title: 'Match confirmation friction to blast radius',
    rule: 'Undoable: Toast with Undo. Irreversible: ConfirmDialog with verb + count. High stakes: type-to-confirm with Escape locked while pending.',
    doExample: 'Type DELETE 14 RULES to revoke',
    dontExample: 'window.confirm("Are you sure?")',
  },
  {
    id: 'agent-safety',
    title: 'Annotate runtime agent safety attributes',
    rule: 'Use agentConfirm, agentSecret, and agentHidden (data-agent-confirm/secret/hidden) so automated agents never bypass approval or leak secrets.',
    doExample: '<Button agentConfirm="Revoke 3 active OAuth tokens" />',
    dontExample: 'Unmarked destructive button exposed to DOM agents',
  },
];
