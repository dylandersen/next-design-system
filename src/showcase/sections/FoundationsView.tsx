import { Check } from 'lucide-react';
import {
  AGENT_COLORS,
  BRAND_COPY_RULES,
  ELEVATIONS,
  MOTION_TOKENS,
  PALETTES,
  RADIUS_SCALE,
  SEMANTIC_TOKENS,
  SKINS,
  SURFACE_TOKENS,
  TEAM_LINEAGE,
  TYPE_SCALE,
  useDesignSystem,
} from '../../tokens';
import { Badge, Card } from '../../primitives';
import { Specimen } from '../Specimen';

export function FoundationsView() {
  const {
    skin,
    mode,
    palette,
    elevation,
    reducedMotion,
    setSkin,
    setPalette,
    setElevation,
  } = useDesignSystem();

  const activeSkinMeta = SKINS.find((entry) => entry.id === skin) ?? SKINS[0];

  return (
    <div className="studio-stack-lg">
      <div className="studio-section-head">
        <div>
          <h1 className="studio-section-title">Foundations</h1>
          <p className="studio-section-sub">
            One token architecture unifying Salesforce Next, Next Salesforce Obsidian, SLDS+ Enterprise,
            Colourfield, and Prism Spectrum. Switch skins, modes, palettes, or elevations in the
            workbench bar to inspect live transformations.
          </p>
        </div>
        <div className="studio-row">
          <Badge tone="info" dot>
            Skin: {activeSkinMeta.name}
          </Badge>
          <Badge tone="neutral">Mode: {mode}</Badge>
          <Badge tone="neutral">Palette: {palette}</Badge>
          {reducedMotion ? <Badge tone="warning">Reduced motion</Badge> : null}
        </div>
      </div>

      {/* 1. Five-Skin Switcher Overview */}
      <Specimen
        id="found-skins"
        title="Multi-team skins"
        source="Unified Theme Layer"
        description="Click any skin card to apply its surface geometry, chrome, borders, and typographic accents across the entire Studio."
        tokens={activeSkinMeta.signatureTokens}
        code={`<DesignSystemProvider initialSkin="${skin}" initialMode="${mode}" initialPalette="${palette}" initialElevation="${elevation}">
  <App />
</DesignSystemProvider>`}
      >
        <div className="studio-grid-3">
          {SKINS.map((entry) => {
            const isActive = entry.id === skin;
            return (
              <button
                key={entry.id}
                type="button"
                className={`studio-skin-card ${isActive ? 'is-active' : ''}`}
                onClick={() => setSkin(entry.id)}
              >
                <div className="studio-skin-card__name">
                  <span>{entry.name}</span>
                  {isActive ? (
                    <Badge tone="info" size="sm" icon={<Check size={11} />}>
                      Active
                    </Badge>
                  ) : (
                    <span className="studio-muted" style={{ fontSize: 11 }}>
                      Default {entry.defaultMode}
                    </span>
                  )}
                </div>
                <div className="studio-skin-card__origin">{entry.origin}</div>
                <div className="studio-skin-card__desc">{entry.summary}</div>
              </button>
            );
          })}
        </div>
      </Specimen>

      {/* 2. Surface & Semantic Color Swatches */}
      <Specimen
        id="found-colors"
        title="Live surface and semantic color tokens"
        source="Salesforce Next + Semantic Alias Layer"
        description="Every swatch renders directly from live CSS custom properties. Toggle Light and Dark mode or switch skins to verify parity."
        tokens={SURFACE_TOKENS.slice(0, 8).map((entry) => entry.token)}
      >
        <div className="studio-stack-lg">
          <div>
            <div className="studio-label-cap">Surface and foreground tokens (--sfnxt-*)</div>
            <div className="studio-grid-auto">
              {SURFACE_TOKENS.map((entry) => (
                <div key={entry.token} className="studio-swatch-card">
                  <div
                    className="studio-swatch-card__fill"
                    style={{ background: `var(${entry.token})` }}
                  />
                  <div className="studio-swatch-card__meta">
                    <div className="studio-swatch-card__label">{entry.label}</div>
                    <div className="studio-swatch-card__token">{entry.token}</div>
                    <div className="studio-muted" style={{ fontSize: 11.5, marginTop: 4 }}>
                      {entry.usage}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="studio-label-cap">Semantic status, action, and tint tokens</div>
            <div className="studio-grid-auto">
              {SEMANTIC_TOKENS.map((entry) => (
                <div key={entry.token} className="studio-swatch-card">
                  <div
                    className="studio-swatch-card__fill"
                    style={{ background: `var(${entry.token})` }}
                  />
                  <div className="studio-swatch-card__meta">
                    <div className="studio-swatch-card__label">{entry.label}</div>
                    <div className="studio-swatch-card__token">{entry.token}</div>
                    <div className="studio-muted" style={{ fontSize: 11.5, marginTop: 4 }}>
                      {entry.usage}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="studio-label-cap">Accent palettes (Next Salesforce v7)</div>
            <div className="studio-grid-3">
              {PALETTES.map((item) => {
                const isActive = item.id === palette;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`studio-skin-card ${isActive ? 'is-active' : ''}`}
                    onClick={() => setPalette(item.id)}
                  >
                    <div className="studio-skin-card__name">
                      <span>{item.name}</span>
                      {isActive ? <Badge tone="info" size="sm">Active</Badge> : null}
                    </div>
                    <div className="studio-row" style={{ gap: 6, margin: '4px 0' }}>
                      {Object.entries(item.swatches).map(([key, color]) => (
                        <span
                          key={key}
                          title={`${key}: ${color}`}
                          style={{
                            width: 18,
                            height: 18,
                            borderRadius: 999,
                            background: color,
                            border: '1px solid var(--sfnxt-line)',
                          }}
                        />
                      ))}
                    </div>
                    <div className="studio-skin-card__desc">{item.summary}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </Specimen>

      {/* 3. Agent Ownership Palette */}
      <Specimen
        id="found-agent-colors"
        title="Agent ownership palette and 6px left edge"
        source="Colourfield + Salesforce Next"
        description="Color denotes which agent owns an artifact, never routine status. Each role maps to a consistent fill, foreground, and 6px left edge token."
        tokens={AGENT_COLORS.map((entry) => entry.fillToken)}
        code={`<Card agentColor="cobalt">Revenue Ops agent card</Card>
<AgentPicture initials="DD" name="Deal Desk" color="plum" />`}
      >
        <div className="studio-grid-3">
          {AGENT_COLORS.map((agent) => (
            <div
              key={agent.id}
              className="studio-agent-demo"
              style={{ borderLeftColor: `var(${agent.fillToken})` }}
            >
              <div className="studio-row-between">
                <span style={{ fontWeight: 600, fontSize: 14 }}>{agent.name}</span>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 600,
                    padding: '2px 8px',
                    borderRadius: 999,
                    background: `var(${agent.fillToken})`,
                    color: `var(${agent.onToken})`,
                  }}
                >
                  {agent.id}
                </span>
              </div>
              <div className="studio-muted">{agent.role}</div>
              <div className="studio-mono studio-muted" style={{ fontSize: 11, marginTop: 4 }}>
                {agent.fillToken} · {agent.edgeToken}
              </div>
            </div>
          ))}
        </div>
      </Specimen>

      {/* 4. Typography Scale */}
      <Specimen
        id="found-type"
        title="Typography scale"
        source="Salesforce Next + Spindle Monospace"
        description="Inter with tabular numerals for counts, timestamps, and IDs, paired with JetBrains Mono for SOQL, JSON payloads, and trace IDs."
        tokens={TYPE_SCALE.slice(0, 6).map((entry) => entry.token)}
      >
        <div
          style={{
            borderRadius: 'var(--sfnxt-r-item, 12px)',
            border: '1px solid var(--sfnxt-line)',
            overflow: 'hidden',
          }}
        >
          {TYPE_SCALE.map((step) => (
            <div key={step.token} className="studio-type-row">
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div
                    style={{
                      font: `var(${step.token})`,
                      letterSpacing: step.tracking,
                      color: 'var(--sfnxt-fg)',
                    }}
                  >
                    {step.sample}
                  </div>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div className="studio-mono" style={{ fontWeight: 600 }}>
                    {step.token}
                  </div>
                  <div className="studio-muted" style={{ fontSize: 11.5 }}>
                    {step.name} · {step.size} / {step.lineHeight} · w{step.weight}
                  </div>
                </div>
            </div>
          ))}
        </div>
      </Specimen>

      {/* 5. Radii, Elevation, Motion, Liquid Glass */}
      <Specimen
        id="found-radii-elevation"
        title="Radii, elevation, liquid glass, and motion"
        source="Salesforce Next + Next Salesforce Obsidian"
        description="Click an elevation level to apply it live across cards. Motion tokens automatically collapse under reduced motion."
        tokens={[
          ...RADIUS_SCALE.slice(0, 4).map((r) => r.token),
          '--sfnxt-e-1',
          '--surface-glass',
        ]}
      >
        <div className="studio-stack-lg">
          <div>
            <div className="studio-label-cap">Radius scale</div>
            <div className="studio-grid-auto">
              {RADIUS_SCALE.map((r) => (
                <div key={r.token} className="studio-surface-box" style={{ padding: 14 }}>
                  <div
                    style={{
                      height: 36,
                      width: 64,
                      borderRadius: `var(${r.token}, ${r.value})`,
                      border: '2px solid var(--action-primary-bg, var(--sfnxt-fg))',
                      background: 'var(--sfnxt-soft)',
                      marginBottom: 10,
                    }}
                  />
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{r.name}</div>
                  <div className="studio-mono studio-muted" style={{ fontSize: 11 }}>
                    {r.token} ({r.value})
                  </div>
                  <div className="studio-muted" style={{ fontSize: 11.5, marginTop: 4 }}>
                    {r.usage}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="studio-label-cap">Elevation levels and liquid glass</div>
            <div className="studio-grid-2">
              {ELEVATIONS.map((el) => {
                const isActive = el.id === elevation;
                return (
                  <button
                    key={el.id}
                    type="button"
                    className={`studio-skin-card ${isActive ? 'is-active' : ''}`}
                    style={{
                      boxShadow: mode === 'dark' ? el.darkValue : el.lightValue,
                    }}
                    onClick={() => setElevation(el.id)}
                  >
                    <div className="studio-skin-card__name">
                      <span>{el.name}</span>
                      {isActive ? <Badge tone="info" size="sm">Active</Badge> : null}
                    </div>
                    <div className="studio-skin-card__desc">{el.summary}</div>
                    <div className="studio-mono studio-muted" style={{ fontSize: 11 }}>
                      {el.token}
                    </div>
                  </button>
                );
              })}
            </div>
            <div style={{ marginTop: 14 }}>
              <Card variant="glass">
                <div className="studio-row-between">
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>Liquid glass specimen</div>
                    <div className="studio-muted" style={{ marginTop: 4 }}>
                      Uses backdrop blur and translucent glass tokens (--surface-glass, --lg-fill).
                      Switch to the Obsidian Glass skin in the top bar for full chromatic rim
                      fidelity.
                    </div>
                  </div>
                  <Badge tone="agent">Obsidian recipe</Badge>
                </div>
              </Card>
            </div>
          </div>

          <div>
            <div className="studio-label-cap">Motion durations and easing curves</div>
            <table className="studio-table">
              <thead>
                <tr>
                  <th>Token</th>
                  <th>Name</th>
                  <th>Value</th>
                  <th>Usage</th>
                </tr>
              </thead>
              <tbody>
                {MOTION_TOKENS.map((m) => (
                  <tr key={m.token}>
                    <td className="studio-mono">{m.token}</td>
                    <td>{m.name}</td>
                    <td className="studio-mono">{m.value}</td>
                    <td className="studio-muted">{m.usage}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Specimen>

      {/* 6. Brand & Copy Rules */}
      <Specimen
        id="found-copy"
        title="Brand and copy rules"
        source="Salesforce Enterprise Governance"
        description="Mandatory copy mechanics across all Enterprise Admin, Slack onboarding, and agent surfaces."
      >
        <table className="studio-table">
          <thead>
            <tr>
              <th>Principle</th>
              <th>Rule</th>
              <th>Do</th>
              <th>Do not</th>
            </tr>
          </thead>
          <tbody>
            {BRAND_COPY_RULES.map((rule) => (
              <tr key={rule.id}>
                <td style={{ fontWeight: 600 }}>{rule.title}</td>
                <td className="studio-muted">{rule.rule}</td>
                <td>
                  <Badge tone="success" size="sm">
                    {rule.doExample}
                  </Badge>
                </td>
                <td>
                  <Badge tone="risk" size="sm">
                    {rule.dontExample}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Specimen>

      {/* 7. Unified Design Lineage */}
      <Specimen
        id="found-lineage"
        title="Unified design lineage"
        source="Cross-Team Architecture"
        description="How all nine Salesforce team design systems converge into this single token contract and component library."
      >
        <table className="studio-table">
          <thead>
            <tr>
              <th>System</th>
              <th>Role in unified library</th>
              <th>Key contribution</th>
              <th>Signature tokens</th>
            </tr>
          </thead>
          <tbody>
            {TEAM_LINEAGE.map((entry) => (
              <tr key={entry.id}>
                <td style={{ fontWeight: 600 }}>{entry.name}</td>
                <td>{entry.role}</td>
                <td className="studio-muted">{entry.contribution}</td>
                <td className="studio-mono">{entry.tokens.join(', ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Specimen>
    </div>
  );
}
