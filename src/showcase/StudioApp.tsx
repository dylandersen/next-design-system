import { useEffect, useRef, useState, type ReactNode } from 'react';
import './showcase.css';
import {
  Activity,
  ArrowLeft,
  BarChart3,
  Blocks,
  Building2,
  Component,
  FileCode2,
  FileSearch,
  Layers,
  LayoutGrid,
  Link2,
  MessageSquare,
  Moon,
  Palette,
  Search,
  Shield,
  Sparkles,
  Sun,
  Users,
  Wind,
} from 'lucide-react';
import type { AccentPalette, DensityMode, ElevationLevel } from '../contracts';
import {
  DENSITIES,
  DesignSystemProvider,
  ELEVATIONS,
  PALETTES,
  SKINS,
  useDesignSystem,
} from '../tokens';
import { AnnouncerProvider, ToastProvider } from '../primitives';
import { FoundationsView } from './sections/FoundationsView';
import { PrimitivesView } from './sections/PrimitivesView';
import { LayoutDataView } from './sections/LayoutDataView';
import { ChartsD3View } from './sections/ChartsD3View';
import { PartsView } from './sections/PartsView';
import { PatternsView } from './sections/PatternsView';
import { StatesMotionView } from './sections/StatesMotionView';
import {
  EnterpriseScreensView,
  type EnterpriseScreenId,
} from './sections/EnterpriseScreensView';
import { AgentContractView } from './sections/AgentContractView';

type StudioSectionId =
  | 'foundations'
  | 'primitives'
  | 'layout-data'
  | 'charts-d3'
  | 'parts'
  | 'patterns'
  | 'states-motion'
  | 'enterprise'
  | 'contract';

type ViewportPreset = 'full' | '1120' | '760';

interface SectionEntry {
  id: StudioSectionId;
  label: string;
  count: number;
  keywords: string;
  icon: ReactNode;
}

const PRIMARY_SECTIONS: SectionEntry[] = [
  {
    id: 'foundations',
    label: 'Foundations',
    count: 8,
    keywords: 'tokens skins pa next obsidian slds colors typography radii elevation motion brand lineage',
    icon: <Palette size={15} />,
  },
  {
    id: 'primitives',
    label: 'Primitives',
    count: 34,
    keywords: 'button icon copy badge count lock kbd input number slider field textarea switch checkbox radio choice segmented select combobox datepicker form errorsummary savebar tabs card dialog sheet drawer popover confirm hovercard tooltip commandpalette shortcuts toast announcer progress meter spinner skeleton loading',
    icon: <Component size={15} />,
  },
  {
    id: 'layout-data',
    label: 'Layout & data',
    count: 24,
    keywords: 'stack grid box page split panelayout appshell topbar sidebar sidenav detailpanel autoheightframe previewframe schemeisland table toolbar bulk pagination savedviews provenance sourceerror unavailable stat chart bar line donut sparkline waterfall meter',
    icon: <LayoutGrid size={15} />,
  },
  {
    id: 'charts-d3',
    label: 'Charts & D3',
    count: 14,
    keywords: 'd3 chart graph line area bar donut pie scatter bubble heatmap treemap sankey force network radar spider funnel histogram gauge sparkline analytics visualization',
    icon: <BarChart3 size={15} />,
  },
  {
    id: 'parts',
    label: 'Workspace parts',
    count: 22,
    keywords: 'pagehead settings status glyph word agent picture list row group header keyvalue tool row search empty skeleton receipt chip source codeblock commandline callout jsonview activityfeed errorpage authcard firstrun setupsteps',
    icon: <Blocks size={15} />,
  },
  {
    id: 'patterns',
    label: 'Agentic patterns',
    count: 34,
    keywords: 'askdock composer presence orb liveness heartbeat approval gate changereview draftcard askcard suggestion verdict widget kpi tool plan runtimeline readiness checklist exchangeinspector schemaform board taskcard chat turn handoff reasoning trace grounded citation delegation graph context budget guardrail dlp obo scope eval scorecard memory artifact human escalation',
    icon: <Sparkles size={15} />,
  },
  {
    id: 'states-motion',
    label: 'States & devtools',
    count: 14,
    keywords: 'states matrix loading empty unavailable partial stale error wordreveal motion combobox datepicker destructive ladder confirm toast commandpalette shortcuts devtools exchangeinspector schemaform board',
    icon: <Activity size={15} />,
  },
  {
    id: 'enterprise',
    label: 'Enterprise screens',
    count: 6,
    keywords: 'admin org overview kill switch identity sso scim policies dlp slack routing connect accounts audit forensics',
    icon: <Layers size={15} />,
  },
  {
    id: 'contract',
    label: 'Contract & CLI',
    count: 4,
    keywords: 'contract json tokens llms cli sfnxt wcag contrast audit guardrails not in kit',
    icon: <FileCode2 size={15} />,
  },
];

const ENTERPRISE_LINKS: Array<{
  id: EnterpriseScreenId;
  label: string;
  keywords: string;
  icon: ReactNode;
}> = [
  { id: 'org', label: 'Org overview', keywords: 'overview companies seats kill switch', icon: <Building2 size={13} /> },
  { id: 'identity', label: 'Identity and SSO', keywords: 'saml oidc scim domains roles', icon: <Users size={13} /> },
  { id: 'policies', label: 'Security policies', keywords: 'governance dlp allowlist operator locked', icon: <Shield size={13} /> },
  { id: 'slack', label: 'Company Slack app', keywords: 'slack manifest socket mode routing channels', icon: <MessageSquare size={13} /> },
  { id: 'connect', label: 'Connect accounts', keywords: 'onboarding oauth salesforce google calendar', icon: <Link2 size={13} /> },
  { id: 'audit', label: 'Org audit forensics', keywords: 'audit logs forensics drawer csv siem', icon: <FileSearch size={13} /> },
];

function StudioWorkbench({ backHref, backLabel }: { backHref?: string; backLabel?: string }) {
  const {
    skin,
    mode,
    palette,
    elevation,
    density,
    reducedMotion,
    setSkin,
    setMode,
    setPalette,
    setElevation,
    setDensity,
    setReducedMotion,
  } = useDesignSystem();

  const [activeSection, setActiveSection] = useState<StudioSectionId>('foundations');
  const [enterpriseScreen, setEnterpriseScreen] = useState<EnterpriseScreenId>('org');
  const [sidebarFilter, setSidebarFilter] = useState('');
  const [viewport, setViewport] = useState<ViewportPreset>('full');
  const shellRef = useRef<HTMLDivElement>(null);
  const canvasWrapRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (canvasWrapRef.current) {
      canvasWrapRef.current.scrollTop = 0;
    }
    if (shellRef.current) {
      shellRef.current.scrollTop = 0;
    }
  }, [activeSection, enterpriseScreen]);

  const query = sidebarFilter.trim().toLowerCase();

  const visibleSections = PRIMARY_SECTIONS.filter(
    (sec) => !query || sec.label.toLowerCase().includes(query) || sec.keywords.includes(query),
  );

  const visibleEnterpriseLinks = ENTERPRISE_LINKS.filter(
    (item) => !query || item.label.toLowerCase().includes(query) || item.keywords.includes(query),
  );

  const activeSkinMeta = SKINS.find((item) => item.id === skin) ?? SKINS[0];

  const handleJumpEnterprise = (screenId: EnterpriseScreenId) => {
    setEnterpriseScreen(screenId);
    setActiveSection('enterprise');
  };

  return (
    <div ref={shellRef} className="studio-shell">
      <aside className="studio-rail" aria-label="Studio navigation">
        <div className="studio-rail__brand">
          <span className="studio-rail__mark" aria-hidden="true">
            SF
          </span>
          <div>
            <div className="studio-rail__title">Salesforce Next</div>
            <div className="studio-rail__sub">Design System Studio</div>
          </div>
        </div>

        <div className="studio-rail__search">
          <div className="studio-rail__search-wrap">
            <Search size={13} className="studio-rail__search-icon" aria-hidden="true" />
            <input
              type="search"
              className="studio-rail__search-input"
              placeholder="Filter components or screens"
              aria-label="Filter components or screens"
              value={sidebarFilter}
              onChange={(e) => setSidebarFilter(e.target.value)}
            />
          </div>
        </div>

        <nav className="studio-rail__nav">
          <div>
            <div className="studio-rail__group-label">System</div>
            <div className="studio-rail__list">
              {visibleSections.map((sec) => {
                const isActive = activeSection === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    className={`studio-rail__item ${isActive ? 'is-active' : ''}`}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => setActiveSection(sec.id)}
                  >
                    <span className="studio-rail__item-left">
                      <span aria-hidden="true">{sec.icon}</span>
                      <span className="studio-rail__item-label">{sec.label}</span>
                    </span>
                    <span className="studio-rail__count">{sec.count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {visibleEnterpriseLinks.length > 0 ? (
            <div>
              <div className="studio-rail__group-label">Enterprise screens</div>
              <div className="studio-rail__list">
                {visibleEnterpriseLinks.map((item) => {
                  const isActive =
                    activeSection === 'enterprise' && enterpriseScreen === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`studio-rail__item studio-rail__item--sub ${isActive ? 'is-active' : ''}`}
                      onClick={() => handleJumpEnterprise(item.id)}
                    >
                      <span className="studio-rail__item-left">
                        <span aria-hidden="true">{item.icon}</span>
                        <span className="studio-rail__item-label">{item.label}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}
        </nav>

        <div className="studio-rail__footer">
          {backHref ? (
            <a href={backHref} className="studio-rail__item" style={{ textDecoration: 'none', marginBottom: 6 }}>
              <span className="studio-rail__item-left">
                <ArrowLeft size={14} aria-hidden="true" />
                <span className="studio-rail__item-label">{backLabel ?? 'Back to workspace'}</span>
              </span>
            </a>
          ) : null}
          <div className="studio-rail__meta-row">
            <span>Active skin</span>
            <strong>{activeSkinMeta.name}</strong>
          </div>
          <div className="studio-rail__meta-row">
            <span>Mode / Density</span>
            <span>
              {mode} · {density}
            </span>
          </div>
          <div className="studio-rail__meta-row">
            <span>Package</span>
            <span>v0.2.0</span>
          </div>
        </div>
      </aside>

      <div className="studio-main">
        <header className="studio-topbar" aria-label="Theme workbench controls">
          <div className="studio-skin-pills" role="group" aria-label="Skin selector">
            {SKINS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`studio-skin-pill ${skin === item.id ? 'is-active' : ''}`}
                aria-pressed={skin === item.id}
                onClick={() => setSkin(item.id)}
              >
                {item.name}
              </button>
            ))}
          </div>

          <div className="studio-controls">
            <button
              type="button"
              className="studio-control-btn"
              onClick={() => setMode(mode === 'light' ? 'dark' : 'light')}
              aria-label={`Switch to ${mode === 'light' ? 'dark' : 'light'} mode`}
            >
              {mode === 'light' ? <Moon size={13} /> : <Sun size={13} />}
              <span>{mode === 'light' ? 'Light' : 'Dark'}</span>
            </button>

            <select
              className="studio-control-select"
              aria-label="Accent palette"
              value={palette}
              onChange={(e) => setPalette(e.target.value as AccentPalette)}
            >
              {PALETTES.map((item) => (
                <option key={item.id} value={item.id}>
                  Palette: {item.name}
                </option>
              ))}
            </select>

            <select
              className="studio-control-select"
              aria-label="Card elevation"
              value={elevation}
              onChange={(e) => setElevation(e.target.value as ElevationLevel)}
            >
              {ELEVATIONS.map((item) => (
                <option key={item.id} value={item.id}>
                  Elevation: {item.name}
                </option>
              ))}
            </select>

            <select
              className="studio-control-select"
              aria-label="Layout density"
              value={density}
              onChange={(e) => setDensity(e.target.value as DensityMode)}
            >
              {DENSITIES.map((item) => (
                <option key={item.id} value={item.id}>
                  Density: {item.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              className={`studio-control-btn ${reducedMotion ? 'is-active' : ''}`}
              aria-pressed={reducedMotion}
              onClick={() => setReducedMotion(!reducedMotion)}
              title="Toggle reduced motion"
            >
              <Wind size={13} />
              <span>{reducedMotion ? 'Motion off' : 'Motion on'}</span>
            </button>

            <div className="studio-viewport-group" role="group" aria-label="Viewport width">
              {(['full', '1120', '760'] as const).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={`studio-viewport-btn ${viewport === preset ? 'is-active' : ''}`}
                  aria-pressed={viewport === preset}
                  onClick={() => setViewport(preset)}
                >
                  {preset === 'full' ? 'Full' : `${preset}px`}
                </button>
              ))}
            </div>
          </div>
        </header>

        <main ref={canvasWrapRef} className="studio-canvas-wrap">
          <div className={`studio-canvas studio-canvas--${viewport}`}>
            {activeSection === 'foundations' ? <FoundationsView /> : null}
            {activeSection === 'primitives' ? <PrimitivesView /> : null}
            {activeSection === 'layout-data' ? <LayoutDataView /> : null}
            {activeSection === 'charts-d3' ? <ChartsD3View /> : null}
            {activeSection === 'parts' ? <PartsView /> : null}
            {activeSection === 'patterns' ? <PatternsView /> : null}
            {activeSection === 'states-motion' ? <StatesMotionView /> : null}
            {activeSection === 'enterprise' ? (
              <EnterpriseScreensView
                activeScreen={enterpriseScreen}
                onSelectScreen={setEnterpriseScreen}
              />
            ) : null}
            {activeSection === 'contract' ? <AgentContractView /> : null}

            <footer className="studio-footer">
              <span>
                Salesforce Next Design System · @salesforce/next-design-system
              </span>
              <span className="studio-mono">
                skin={skin} · mode={mode} · pal={palette} · elev={elevation} · density={density}
              </span>
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}

export interface StudioAppProps {
  scoped?: boolean;
  backHref?: string;
  backLabel?: string;
}

export function StudioApp({ scoped = false, backHref, backLabel }: StudioAppProps = {}) {
  return (
    <DesignSystemProvider
      initialSkin="next"
      initialMode="light"
      initialPalette="mist"
      initialElevation="flat"
      initialDensity="default"
      scoped={scoped}
    >
      <AnnouncerProvider>
        <ToastProvider>
          <StudioWorkbench backHref={backHref} backLabel={backLabel} />
        </ToastProvider>
      </AnnouncerProvider>
    </DesignSystemProvider>
  );
}
