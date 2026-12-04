import { useState } from 'react';
import {
  Check,
  Download,
  Lock,
  Plus,
  Search,
  Settings,
  Shield,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  Badge,
  Banner,
  Breadcrumb,
  Button,
  Card,
  CopyButton,
  IconButton,
  Kbd,
  RadioCardGroup,
  StatusDot,
  Checkbox,
  CopyField,
  Count,
  Dialog,
  Field,
  Input,
  RadioGroup,
  SegmentedControl,
  Select,
  Sheet,
  Switch,
  Tabs,
  Textarea,
  Tooltip,
  InlineConfirm,
  KeyCap,
  OperatorLockedBadge,
} from '../../primitives';
import { Specimen } from '../Specimen';

export function PrimitivesView() {
  const [loadingBtn, setLoadingBtn] = useState(false);
  const [pinned, setPinned] = useState(false);

  const [orgEmail, setOrgEmail] = useState('alex.rivera@salesforce.com');
  const [notes, setNotes] = useState(
    'Allow Revenue Leadership agents to read opportunities and queue stage changes for manager approval.',
  );

  const [ssoRequired, setSsoRequired] = useState(true);
  const [autoProvision, setAutoProvision] = useState(false);
  const [checkWriteGate, setCheckWriteGate] = useState(true);
  const [checkPartial, setCheckPartial] = useState(false);
  const [radioListVal, setRadioListVal] = useState('socket');
  const [radioCardVal, setRadioCardVal] = useState('approve_writes');
  const [segmentedVal, setSegmentedVal] = useState('all');
  const [connectorVal, setConnectorVal] = useState('sf_h360');

  const [lineTab, setLineTab] = useState('overview');
  const [pillTab, setPillTab] = useState('active');

  const [dialogOpen, setDialogOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetSide, setSheetSide] = useState<'right' | 'left'>('right');

  const [crumbPath, setCrumbPath] = useState('Security policies');
  const [confirmState, setConfirmState] = useState<'idle' | 'confirming' | 'done'>('idle');
  const [deployMode, setDeployMode] = useState('emu');

  const emailError =
    orgEmail.trim().length > 0 && !orgEmail.includes('@')
      ? 'Enter a valid corporate email address.'
      : undefined;

  const triggerLoadingDemo = () => {
    setLoadingBtn(true);
    window.setTimeout(() => setLoadingBtn(false), 1400);
  };

  return (
    <div className="studio-stack-lg">
      <div className="studio-section-head">
        <div>
          <h1 className="studio-section-title">Primitives</h1>
          <p className="studio-section-sub">
            Accessible building blocks exported from the Salesforce Next Design System. Every
            primitive adapts automatically across skins, light and dark modes, accent palettes, and
            reduced motion settings.
          </p>
        </div>
      </div>

      {/* 1. Buttons */}
      <Specimen
        id="prim-buttons"
        title="Buttons"
        source="Salesforce Next"
        description="Seven semantic variants, five density sizes, loading feedback, toggle state, and soft-disabled buttons with a hover reason."
        tokens={['--action-primary', '--action-primary-fg', '--sfnxt-fg', '--sfnxt-risk', '--sfnxt-r-sm']}
        code={`<Button variant="primary" icon={<Plus size={14} />}>New company</Button>
<Button variant="cta">Connect Salesforce</Button>
<Button variant="secondary">Export CSV</Button>
<Button variant="danger">Pause all org agents</Button>
<Button variant="secondary" reason="Locked by deployment policy">Rotate secret</Button>`}
      >
        <div className="studio-stack">
          <div>
            <div className="studio-label-cap">Variants</div>
            <div className="studio-row">
              <Button variant="primary" icon={<Plus size={14} />}>
                Primary
              </Button>
              <Button variant="cta" icon={<Sparkles size={14} />}>
                Call to action
              </Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="danger" icon={<Trash2 size={14} />}>
                Danger
              </Button>
              <Button variant="link">Text link</Button>
            </div>
          </div>

          <div>
            <div className="studio-label-cap">Sizes and states</div>
            <div className="studio-row">
              <Button variant="secondary" size="xs">
                Extra small
              </Button>
              <Button variant="secondary" size="sm">
                Small
              </Button>
              <Button variant="secondary" size="md">
                Medium
              </Button>
              <Button variant="secondary" size="lg">
                Large
              </Button>
              <Button
                variant="secondary"
                size="icon"
                icon={<Settings size={15} />}
                aria-label="Open workspace settings"
              />
              <Button
                variant="primary"
                loading={loadingBtn}
                onClick={triggerLoadingDemo}
              >
                {loadingBtn ? 'Saving changes' : 'Test loading'}
              </Button>
              <Button
                variant="outline"
                pressed={pinned}
                onClick={() => setPinned((p) => !p)}
              >
                {pinned ? 'Pinned' : 'Pin view'}
              </Button>
              <Button
                variant="secondary"
                reason="Managed by deployment environment variable SFNXT_SSO_LOCKED"
              >
                Soft disabled with reason
              </Button>
            </div>
          </div>
        </div>
      </Specimen>

      {/* 2. Badges, Counts, OperatorLockedBadge, KeyCap */}
      <Specimen
        id="prim-badges"
        title="Badges, counts, operator locks, and keycaps"
        source="Salesforce Next + Enterprise Governance"
        description="Compact inline metadata pills, tabular counters, mandatory deployment lock indicators, and keyboard shortcut hints."
        tokens={['--sfnxt-soft', '--status-success', '--status-warning', '--status-risk', '--status-info']}
        code={`<Badge tone="success" dot>Connected</Badge>
<Badge tone="risk">Blocked by policy</Badge>
<Count value={142} max={99} tone="info" />
<OperatorLockedBadge owner="deployment" reason="Set in DET Helix Secrets Manager" />
<KeyCap keys={['Cmd', 'K']} />`}
      >
        <div className="studio-stack">
          <div className="studio-row">
            <Badge tone="neutral">Neutral</Badge>
            <Badge tone="info" dot>
              Syncing
            </Badge>
            <Badge tone="success" dot>
              Connected
            </Badge>
            <Badge tone="warning" dot>
              Pending IT
            </Badge>
            <Badge tone="risk" dot>
              Attention
            </Badge>
            <Badge tone="agent" icon={<Sparkles size={11} />}>
              Revenue Ops
            </Badge>
            <Badge tone="locked" icon={<Lock size={11} />}>
              Read only
            </Badge>
          </div>
          <div className="studio-row">
            <span className="studio-muted">Counts:</span>
            <Count value={3} tone="neutral" />
            <Count value={12} tone="info" />
            <Count value={148} max={99} tone="risk" />
            <span className="studio-muted" style={{ marginLeft: 8 }}>
              Operator lock:
            </span>
            <OperatorLockedBadge
              owner="deployment"
              reason="Controlled by GOVERNANCE_OTLP_ENDPOINT in AWS Secrets Manager"
            />
            <span className="studio-muted" style={{ marginLeft: 8 }}>
              Shortcuts:
            </span>
            <KeyCap keys={['Cmd', 'K']} />
            <KeyCap keys={['Shift', 'Enter']} />
          </div>
        </div>
      </Specimen>

      {/* 3. Inputs, Textarea, Field, CopyField */}
      <Specimen
        id="prim-inputs"
        title="Inputs, textarea, field validation, and copy fields"
        source="Salesforce Next"
        description="Accessible text inputs with leading/trailing adornments, live validation messages, and one-click copy strips for OAuth callbacks and manifests."
        tokens={['--sfnxt-card', '--sfnxt-line', '--sfnxt-fg', '--sfnxt-risk']}
        code={`<Input
  label="Primary admin email"
  value={orgEmail}
  onChange={(e) => setOrgEmail(e.target.value)}
  error={emailError}
/>
<CopyField value="https://workspace.salesforce.com/api/scim/v2" />`}
      >
        <div className="studio-grid-2">
          <div className="studio-stack">
            <Input
              label="Primary admin email"
              required
              value={orgEmail}
              onChange={(e) => setOrgEmail(e.target.value)}
              error={emailError}
              hint="Remove the @ symbol to preview live validation state."
              leading={<Search size={14} />}
            />
            <Field
              id="scim-copy-field"
              label="SCIM 2.0 base URL"
              hint="Paste this endpoint into your Okta or Salesforce Identity provisioning app."
            >
              <CopyField value="https://workspace.salesforce.com/api/scim/v2" />
            </Field>
          </div>
          <div className="studio-stack">
            <Textarea
              label="Governance policy note"
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              hint="Stored in the immutable organization audit record when saved."
            />
          </div>
        </div>
      </Specimen>

      {/* 4. Controls */}
      <Specimen
        id="prim-controls"
        title="Switches, checkboxes, radio groups, segmented controls, and selects"
        source="Salesforce Next + Enterprise Governance"
        description="Form controls including operator-locked switches that preserve visibility while preventing unauthorized overrides."
        tokens={['--action-primary', '--sfnxt-line', '--sfnxt-soft', '--sfnxt-fg']}
        code={`<Switch
  checked={true}
  onChange={() => {}}
  locked
  lockedReason="Enforced by GOVERNANCE_OTLP_ENDPOINT"
  label="Mandatory governance telemetry"
/>`}
      >
        <div className="studio-stack-lg">
          <div className="studio-grid-2">
            <div className="studio-stack">
              <div className="studio-label-cap">Switches</div>
              <Switch
                checked={ssoRequired}
                onChange={setSsoRequired}
                label="Require SSO for all users"
                description="Disable email and password sign-in across all companies."
              />
              <Switch
                checked={autoProvision}
                onChange={setAutoProvision}
                label="Auto-create workspace on first IdP sign-in"
                description="Assign new users to the default viewer role until mapped."
                size="sm"
              />
              <Switch
                checked={true}
                onChange={() => undefined}
                locked
                lockedReason="Enforced by environment variable GOVERNANCE_OTLP_ENDPOINT."
                label="Stream telemetry to mandatory governance sink"
                description="Individual companies cannot disable governance logging."
              />
            </div>

            <div className="studio-stack">
              <div className="studio-label-cap">Checkboxes, segmented, and select</div>
              <Checkbox
                checked={checkWriteGate}
                onChange={setCheckWriteGate}
                label="Require human approval for Salesforce write tools"
                description="Read queries run automatically; updates enter the Decision Queue."
              />
              <Checkbox
                checked={checkPartial}
                indeterminate={!checkPartial}
                onChange={setCheckPartial}
                label="Select all regional companies (indeterminate demo)"
              />
              <div className="studio-row">
                <SegmentedControl
                  label="Audit event filter"
                  value={segmentedVal}
                  onChange={setSegmentedVal}
                  options={[
                    { value: 'all', label: 'All events' },
                    { value: 'writes', label: 'Writes' },
                    { value: 'blocked', label: 'Blocked' },
                  ]}
                />
              </div>
              <Select
                label="Primary data connector"
                value={connectorVal}
                onChange={setConnectorVal}
                options={[
                  { value: 'sf_h360', label: 'Salesforce Headless 360 (OBO)', group: 'CRM' },
                  { value: 'sf_data', label: 'Salesforce Data Cloud', group: 'CRM' },
                  { value: 'slack', label: 'Enterprise Slack App', group: 'Messaging' },
                  { value: 'snowflake', label: 'Snowflake Analytics', group: 'Warehouse' },
                ]}
              />
            </div>
          </div>

          <div className="studio-grid-2">
            <RadioGroup
              label="Slack transport mode (list)"
              variant="list"
              value={radioListVal}
              onChange={setRadioListVal}
              options={[
                {
                  value: 'socket',
                  label: 'Socket Mode',
                  description: 'Outbound WebSocket only. No public inbound webhook URL required.',
                  badge: <Badge tone="success" size="sm">Recommended</Badge>,
                },
                {
                  value: 'https',
                  label: 'HTTPS Events API',
                  description: 'Requires an approved public ingress endpoint.',
                },
              ]}
            />
            <RadioGroup
              label="Default write posture (cards)"
              variant="cards"
              columns={2}
              value={radioCardVal}
              onChange={setRadioCardVal}
              options={[
                {
                  value: 'read_only',
                  label: 'Read only',
                  description: 'Block all CRM record mutations.',
                },
                {
                  value: 'approve_writes',
                  label: 'Approve writes',
                  description: 'Queue updates for human review.',
                },
              ]}
            />
          </div>
        </div>
      </Specimen>

      {/* 5. Tabs */}
      <Specimen
        id="prim-tabs"
        title="Tabs"
        source="Salesforce Next"
        description="Line tabs for workspace and settings pages, and pill tabs for compact sub-filters, with full arrow-key navigation."
        tokens={['--sfnxt-fg', '--sfnxt-sub', '--sfnxt-line', '--action-primary']}
        code={`<Tabs
  variant="line"
  value={tab}
  onChange={setTab}
  tabs={[
    { id: 'overview', label: 'Overview' },
    { id: 'members', label: 'Members', count: 19 },
    { id: 'slack', label: 'Slack' },
  ]}
/>`}
      >
        <div className="studio-stack">
          <div className="studio-surface-box">
            <Tabs
              variant="line"
              value={lineTab}
              onChange={setLineTab}
              tabs={[
                { id: 'overview', label: 'Overview' },
                { id: 'members', label: 'Members', count: 19 },
                { id: 'slack', label: 'Slack routing', count: 3 },
                { id: 'locked', label: 'Custom adapters', disabled: true },
              ]}
            />
            <p className="studio-muted" style={{ marginTop: 14, marginBottom: 0 }}>
              Active line tab: <strong>{lineTab}</strong>. Use left and right arrow keys to move
              between enabled tabs.
            </p>
          </div>
          <div className="studio-row">
            <Tabs
              variant="pill"
              value={pillTab}
              onChange={setPillTab}
              tabs={[
                { id: 'active', label: 'Active', count: 12 },
                { id: 'pending', label: 'Pending IT', count: 2 },
                { id: 'paused', label: 'Paused', count: 1 },
              ]}
            />
          </div>
        </div>
      </Specimen>

      {/* 6. Cards */}
      <Specimen
        id="prim-cards"
        title="Cards and agent-edge surfaces"
        source="Salesforce Next + Colourfield + Obsidian"
        description="Default hairline cards, raised elevation, translucent liquid glass, interactive hover cards, and 6px left agent-ownership bands."
        tokens={['--sfnxt-card', '--sfnxt-line', '--sfnxt-r-card', '--tint-cobalt', '--tint-forest']}
        code={`<Card variant="default">Default hairline card</Card>
<Card variant="glass">Liquid glass surface</Card>
<Card agentColor="cobalt">Revenue Ops agent card</Card>`}
      >
        <div className="studio-grid-3">
          <Card variant="default">
            <div style={{ fontWeight: 600, fontSize: 14 }}>Default hairline</div>
            <p className="studio-muted" style={{ margin: '6px 0 0' }}>
              Standard Salesforce Next card with crisp 1px border and zero visual noise.
            </p>
          </Card>
          <Card variant="raised">
            <div style={{ fontWeight: 600, fontSize: 14 }}>Raised card</div>
            <p className="studio-muted" style={{ margin: '6px 0 0' }}>
              Responds to the topbar Elevation selector (flat, soft, lifted, floating).
            </p>
          </Card>
          <Card variant="glass">
            <div style={{ fontWeight: 600, fontSize: 14 }}>Liquid glass</div>
            <p className="studio-muted" style={{ margin: '6px 0 0' }}>
              Translucent backdrop surface inherited from Next Salesforce Obsidian.
            </p>
          </Card>
          <Card variant="interactive" onClick={() => undefined}>
            <div style={{ fontWeight: 600, fontSize: 14 }}>Interactive surface</div>
            <p className="studio-muted" style={{ margin: '6px 0 0' }}>
              Subtle hover lift for selectable workspace items and destinations.
            </p>
          </Card>
          <Card agentColor="cobalt">
            <div style={{ fontWeight: 600, fontSize: 14 }}>Cobalt agent band</div>
            <p className="studio-muted" style={{ margin: '6px 0 0' }}>
              6px left ownership accent identifying the Revenue Ops agent.
            </p>
          </Card>
          <Card agentColor="forest">
            <div style={{ fontWeight: 600, fontSize: 14 }}>Forest agent band</div>
            <p className="studio-muted" style={{ margin: '6px 0 0' }}>
              6px left ownership accent identifying the Support Triage agent.
            </p>
          </Card>
        </div>
      </Specimen>

      {/* 7. Overlays & Banners */}
      <Specimen
        id="prim-overlays"
        title="Dialogs, slide-over sheets, banners, and tooltips"
        source="Salesforce Next"
        description="Modal confirmations, non-disruptive right-hand detail drawers, single-surface status banners, and keyboard-annotated tooltips."
        tokens={['--sfnxt-card', '--status-info', '--status-warning', '--status-risk']}
        code={`<Banner tone="warning" title="Governance delivery degraded" body="3 retries queued." />
<Dialog open={open} onOpenChange={setOpen} title="Rotate SCIM token">...</Dialog>
<Sheet open={sheetOpen} onOpenChange={setSheetOpen} title="Event forensics">...</Sheet>`}
      >
        <div className="studio-stack">
          <div className="studio-row">
            <Button variant="primary" onClick={() => setDialogOpen(true)}>
              Open dialog
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                setSheetSide('right');
                setSheetOpen(true);
              }}
            >
              Open right sheet
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setSheetSide('left');
                setSheetOpen(true);
              }}
            >
              Open left sheet
            </Button>
            <Tooltip content="Export filtered audit records" kbd={['Cmd', 'E']}>
              <Button variant="secondary" icon={<Download size={14} />}>
                Hover for tooltip
              </Button>
            </Tooltip>
          </div>

          <div className="studio-stack-sm">
            <Banner
              tone="neutral"
              title="Managed by deployment configuration"
              body="Update AWS Secrets Manager and redeploy to rotate IdP credentials."
            />
            <Banner
              tone="info"
              title="Org Slack policy enforced"
              body="Linked users only, external Slack Connect blocked, and per-user Salesforce OBO required."
            />
            <Banner
              tone="warning"
              title="Governance telemetry delivery failed 3 times"
              body="Agent runs are still recorded locally in Postgres while retries run."
              actions={<Button variant="secondary" size="sm">Inspect sink</Button>}
            />
            <Banner
              tone="danger"
              title="Org-wide kill switch is active"
              body="Paused by Irwin Zarela at 09:14 UTC. Reason: Quarterly security drill."
              actions={<Button variant="primary" size="sm">Resume agents</Button>}
            />
          </div>
        </div>

        <Dialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          title="Rotate SCIM 2.0 bearer token?"
          description="Generating a new token immediately invalidates the previous secret in your identity provider."
          footer={
            <>
              <Button variant="secondary" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" onClick={() => setDialogOpen(false)}>
                Generate new token
              </Button>
            </>
          }
        >
          <p className="studio-muted" style={{ margin: 0 }}>
            The new secret will be displayed once with a copy button and recorded in the
            organization audit log.
          </p>
        </Dialog>

        <Sheet
          open={sheetOpen}
          onOpenChange={setSheetOpen}
          side={sheetSide}
          title="User access details"
          description="Inspect connected accounts and company roles without leaving the directory."
          footer={
            <Button variant="primary" onClick={() => setSheetOpen(false)}>
              Done
            </Button>
          }
        >
          <div className="studio-stack">
            <Banner
              tone="info"
              compact
              title="Okta SAML managed"
              body="Role assignments synced from group SF-RevOps-Admins."
            />
            <p className="studio-muted" style={{ margin: 0 }}>
              Press Escape or click outside the panel to close this slide-over sheet.
            </p>
          </div>
        </Sheet>
      </Specimen>

      {/* 8. Breadcrumb & InlineConfirm */}
      <Specimen
        id="prim-safety"
        title="Breadcrumbs and safe-first inline confirmations"
        source="Salesforce Next + Spindle Safety"
        description="Hierarchical navigation trail and destructive confirmations that always place the safe action on the left and the high-impact action on the right."
        tokens={['--sfnxt-sub', '--sfnxt-risk', '--sfnxt-line']}
        code={`<InlineConfirm
  question="Revoke Slack identity link for Alex Rivera?"
  sentence="Stephan will need to re-link before messaging company Slack agents."
  safeLabel="Keep link"
  actionLabel="Revoke link"
  risk
  onSafe={onCancel}
  onAction={onConfirm}
/>`}
      >
        <div className="studio-stack">
          <div className="studio-row-between">
            <Breadcrumb
              items={[
                { label: 'Org admin', onClick: () => setCrumbPath('Org admin') },
                { label: 'Governance', onClick: () => setCrumbPath('Governance') },
                { label: crumbPath },
              ]}
            />
            <span className="studio-muted">Active crumb: {crumbPath}</span>
          </div>

          {confirmState === 'idle' ? (
            <div className="studio-row">
              <Button
                variant="danger"
                size="sm"
                icon={<Shield size={14} />}
                onClick={() => setConfirmState('confirming')}
              >
                Revoke Slack link
              </Button>
              <span className="studio-muted">Click to inspect safe-first InlineConfirm.</span>
            </div>
          ) : confirmState === 'confirming' ? (
            <InlineConfirm
              question="Revoke Slack identity link for Alex Rivera?"
              sentence="Stephan will receive a private re-link prompt the next time he messages the company Slack app."
              safeLabel="Keep link"
              actionLabel="Revoke link"
              risk
              onSafe={() => setConfirmState('idle')}
              onAction={() => setConfirmState('done')}
            />
          ) : (
            <div className="studio-row">
              <Badge tone="success" icon={<Check size={12} />}>
                Slack link revoked and logged
              </Badge>
              <Button variant="ghost" size="sm" onClick={() => setConfirmState('idle')}>
                Reset demo
              </Button>
            </div>
          )}
        </div>
      </Specimen>
      <Specimen
        title="IconButton, CopyButton, Kbd, StatusDot, and RadioCardGroup"
        source="src/primitives/Button.tsx · src/primitives/Extras.tsx"
        description="Compact action helpers, keyboard shortcut caps, liveness indicators, and selectable card-style radio choices."
        code={`<IconButton label="Workspace settings" icon={<Settings size={14} />} />
<CopyButton value="npm install github:salesforce/next-salesforce-design-system" />
<Kbd keys={['⌘', 'K']} />
<StatusDot status="running" label="Agent running" pulse />
<RadioCardGroup label="Distribution target" value={mode} onChange={setMode} options={options} />`}
      >
        <div className="studio-stack">
          <div className="studio-row">
            <IconButton label="Workspace settings" icon={<Settings size={14} />} />
            <CopyButton value="github:salesforce/next-salesforce-design-system" label="Copy EMU package" />
            <Kbd keys={['⌘', 'K']} />
            <Kbd keys={['⇧', '⌘', 'P']} />
            <StatusDot status="live" label="Connected" />
            <StatusDot status="running" label="Syncing" pulse />
            <StatusDot status="waiting" label="Awaiting approval" />
          </div>
          <RadioCardGroup
            label="Package upstream"
            value={deployMode}
            onChange={setDeployMode}
            columns={2}
            options={[
              { value: 'emu', title: 'GitHub EMU (Canonical)', description: 'Import @salesforce/next-design-system from salesforce-emu.' },
              { value: 'personal', title: 'Personal Mirror', description: 'Mirrored branch parity on personal-mirror for prototyping.' },
            ]}
          />
        </div>
      </Specimen>
    </div>
  );
}