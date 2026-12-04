import { useState } from 'react';
import type { DataState } from '../../contracts';
import { Grid, Stack } from '../../layout';
import {
  Button,
  ChoiceGroup,
  Combobox,
  CommandPalette,
  ConfirmDialog,
  DatePicker,
  Drawer,
  DueDate,
  ErrorSummary,
  Form,
  HoverCard,
  FormBar,
  FormSection,
  Input,
  Loading,
  NumberInput,
  Popover,
  PopoverConfirm,
  Progress,
  RichTooltip,
  SaveBar,
  SegmentedControl,
  ShortcutsSheet,
  Skeleton,
  Slider,
  Spinner,
  ToastCard,
  useToast,
  WordReveal,
} from '../../primitives';
import {
  ActivityFeed,
  AuthCard,
  Callout,
  CodeBlock,
  CommandLine,
  ErrorPage,
  FirstRun,
  QueryState,
  SetupSteps,
  Stat,
} from '../../parts';
import {
  AgentOrb,
  AskCard,
  Board,
  ChangeReview,
  CheckList,
  CoordinatingGroup,
  DraftCard,
  ExchangeInspector,
  FollowUps,
  Handoff,
  HeartbeatStrip,
  LivenessRing,
  Milestone,
  OrbStack,
  RunTimeline,
  SchemaForm,
  StepsSummary,
  SuggestionCard,
  ThinkingLine,
  TurnHead,
} from '../../patterns';
import { Specimen } from '../Specimen';

export function StatesMotionView() {
  const { pushToast } = useToast();
  const [matrixState, setMatrixState] = useState<DataState>('ready');
  const [elapsedMs, setElapsedMs] = useState(800);
  const [revealKey, setRevealKey] = useState(0);

  // Interactive form / combobox / datepicker / overlays state
  const [comboVal, setComboVal] = useState<string | string[]>(['sf-prod', 'slack']);
  const [dueVal, setDueVal] = useState('2026-12-04');
  const [retries, setRetries] = useState(3);
  const [temp, setTemp] = useState(40);
  const [modeChoice, setModeChoice] = useState<string | string[]>('review');
  const [formErrors, setFormErrors] = useState<Array<{ fieldId: string; message: string }>>([]);
  const [dirty, setDirty] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [cmdkOpen, setCmdkOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [checklist, setChecklist] = useState([
    { id: 'c1', label: 'Verify SAML metadata certificate', done: true },
    { id: 'c2', label: 'Map Salesforce permission sets', done: true },
    { id: 'c3', label: 'Enable Slack approval routing', done: false },
  ]);

  return (
    <div className="studio-section">
      <div className="studio-section-head">
        <div>
          <h1 className="studio-section-title">States matrix, motion, inputs, and agentic devtools</h1>
          <p className="studio-section-sub">
            Interactive verification of the 7 data states, loader timing ladder, destructive safety
            ladder, advanced form inputs, chat turn states, and DevTools.
          </p>
        </div>
      </div>

      <Specimen
        title="7-State Matrix & Loader Timing Ladder"
        source="aiforce-ui + Next"
        description="Toggle any of the 7 canonical states and observe Stat, QueryState, and the 300ms / 2s / >2s Loading ladder."
        tokens={['--sfnxt-m-rise', '--sfnxt-reveal-duration', '--sfnxt-e-enter']}
      >
        <Stack gap="md">
          <SegmentedControl
            label="Select data state"
            value={matrixState}
            onChange={(v) => setMatrixState(v as DataState)}
            options={[
              { value: 'ready', label: 'Ready' },
              { value: 'loading', label: 'Loading' },
              { value: 'empty', label: 'Empty' },
              { value: 'unavailable', label: 'Unavailable' },
              { value: 'partial', label: 'Partial' },
              { value: 'stale', label: 'Stale' },
              { value: 'error', label: 'Error' },
            ]}
          />

          <Grid cols={2} gap="md">
            <Stat
              label="Active enterprise seats"
              value="1,284"
              delta="+6%"
              deltaTone="positive"
              state={matrixState}
              errorSource="Org Directory API"
              unavailableReason="SCIM directory sync disabled"
              onRetry={() => setMatrixState('ready')}
            />
            <QueryState
              state={matrixState}
              source="Salesforce Production"
              onRetry={() => setMatrixState('ready')}
            >
              <Callout tone="tip" title="QueryState ready">
                All connected sources responded within SLA.
              </Callout>
            </QueryState>
          </Grid>

          <Stack gap="sm">
            <Slider
              label="Simulated wait duration (drives <300ms / 300ms-2s / >2s Loading ladder)"
              min={100}
              max={3000}
              step={100}
              unit="ms"
              value={elapsedMs}
              onChange={setElapsedMs}
            />
            <Loading elapsedMs={elapsedMs} layout="known" label="Fetching Salesforce records" />
          </Stack>

          <Stack direction="horizontal" justify="between" align="center" wrap>
            <WordReveal
              key={revealKey}
              as="h3"
              text="Welcome back to Salesforce Workspace."
            />
            <Button variant="outline" size="xs" onClick={() => setRevealKey((k) => k + 1)}>
              Replay WordReveal
            </Button>
          </Stack>
        </Stack>
      </Specimen>

      <Specimen
        title="Advanced inputs, Form + ErrorSummary, and 3-tier Destructive Ladder"
        source="aiforce-ui + Next"
        description="Combobox, DatePicker, NumberInput, Slider, ChoiceGroup, SaveBar, Toast Undo, PopoverConfirm, ConfirmDialog type-to-confirm, CommandPalette, and ShortcutsSheet."
      >
        <Stack gap="lg">
          <Form
            errors={formErrors}
            onSubmit={(e) => {
              e.preventDefault();
              setFormErrors([
                { fieldId: 'demo-workspace-name', message: 'Workspace name: Enter at least 4 characters.' },
              ]);
            }}
          >
            <FormSection
              title="Connector & schedule settings"
              description="Label-left layout in settings, stacked inside modals."
              layout="settings"
            >
              <Input
                id="demo-workspace-name"
                placeholder="Northstar Enterprise"
                aria-label="Workspace name"
              />
              <Combobox
                label="Connected systems"
                multiple
                value={comboVal}
                onChange={setComboVal}
                options={[
                  { value: 'sf-prod', label: 'Salesforce Production', description: 'OAuth 2.0 · Live' },
                  { value: 'slack', label: 'Slack Enterprise Grid', description: 'Socket Mode · Live' },
                  { value: 'gdrive', label: 'Google Workspace', description: 'Read-only drive' },
                  { value: 'jira', label: 'Jira Cloud', description: 'Pending admin consent', disabled: true },
                ]}
              />
              <Stack direction="horizontal" gap="md" wrap align="center">
                <DatePicker label="Review deadline" value={dueVal} onChange={setDueVal} name="review_due" />
                <DueDate date={dueVal || 'Unset'} status="soon" />
                <NumberInput label="Max retries" value={retries} min={0} max={10} onChange={setRetries} unit="tries" />
              </Stack>
              <Slider label="Confidence threshold" value={temp} onChange={setTemp} unit="%" />
              <ChoiceGroup
                label="Execution policy"
                value={modeChoice}
                onChange={setModeChoice}
                options={[
                  { value: 'review', title: 'Human approval', description: 'Require ApprovalGate before external writes.', meta: 'Default' },
                  { value: 'autonomous', title: 'Autonomous with receipt', description: 'Execute immediately with 15-min Undo receipt.', meta: 'Trusted' },
                ]}
              />
            </FormSection>

            <FormBar
              status={formErrors.length > 0 ? `${formErrors.length} validation issue` : 'Ready to validate'}
              actions={
                <>
                  <Button variant="ghost" size="sm" onClick={() => setFormErrors([])}>
                    Clear errors
                  </Button>
                  <Button type="submit" variant="primary" size="sm">
                    Trigger ErrorSummary
                  </Button>
                </>
              }
            />
          </Form>

          <SaveBar
            dirty={dirty}
            onDiscard={() => setDirty(false)}
            onSave={() => {
              setDirty(false);
              pushToast({
                message: 'Workspace settings saved',
                detail: 'Synced to 3 agents.',
                actionLabel: 'Undo',
                onAction: () => setDirty(true),
              });
            }}
          />

          <Stack direction="horizontal" gap="sm" wrap>
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                pushToast({
                  message: 'Archived 2 stale drafts',
                  actionLabel: 'Undo',
                  onAction: () => undefined,
                })
              }
            >
              Tier 1: Toast with Undo
            </Button>
            <PopoverConfirm
              triggerLabel="Tier 2: PopoverConfirm"
              title="Disconnect sandbox?"
              description="Agents will lose read access immediately."
              confirmLabel="Disconnect"
              onConfirm={() => pushToast({ message: 'Sandbox disconnected' })}
            />
            <Button variant="danger" size="sm" onClick={() => setConfirmOpen(true)}>
              Tier 3: Type-to-confirm Dialog
            </Button>
            <Button variant="outline" size="sm" onClick={() => setCmdkOpen(true)}>
              Open CommandPalette
            </Button>
            <Button variant="outline" size="sm" onClick={() => setShortcutsOpen(true)}>
              Open ShortcutsSheet (?)
            </Button>
          </Stack>

          <ConfirmDialog
            open={confirmOpen}
            onClose={() => setConfirmOpen(false)}
            title="Revoke 14 OAuth tokens"
            description="This immediately signs out all connected service accounts and cannot be undone."
            confirmLabel="Revoke 14 tokens"
            requirePhrase="REVOKE 14"
            onConfirm={() => {
              pushToast({ message: 'Revoked 14 OAuth tokens', tone: 'risk' });
            }}
          />

          <CommandPalette
            open={cmdkOpen}
            onClose={() => setCmdkOpen(false)}
            items={[
              { id: '1', group: 'Workspace', label: 'Switch to Salesforce PA skin', shortcut: ['Mod', 'P'], onSelect: () => undefined },
              { id: '2', group: 'Workspace', label: 'Open Organization Admin', shortcut: ['G', 'A'], onSelect: () => undefined },
              { id: '3', group: 'Agents', label: 'Review pending approvals', shortcut: ['G', 'R'], onSelect: () => undefined },
            ]}
          />

          <ShortcutsSheet
            open={shortcutsOpen}
            onClose={() => setShortcutsOpen(false)}
            groups={[
              {
                title: 'Global',
                items: [
                  { label: 'Open command palette', keys: ['Mod', 'K'] },
                  { label: 'Show keyboard shortcuts', keys: ['?'] },
                ],
              },
              {
                title: 'Navigation',
                items: [
                  { label: 'Go to Desk', keys: ['G', 'D'] },
                  { label: 'Go to Approvals', keys: ['G', 'R'] },
                ],
              },
            ]}
          />
        </Stack>
      </Specimen>

      <Specimen
        title="Agentic presence, Chat turn states, ChangeReview, DraftCard, and DevTools"
        source="Next + aiforce-ui"
        description="Complete agentic workflow surfaces: Orbs, LivenessRing, HeartbeatStrip, TurnHead, ToolStep, ChangeReview, DraftCard, AskCard, ExchangeInspector, SchemaForm, and Board."
      >
        <Stack gap="lg">
          <Stack direction="horizontal" gap="md" wrap align="center">
            <AgentOrb initials="DD" color="cobalt" size="md" live label="Deal Desk" />
            <OrbStack
              agents={[
                { id: '1', initials: 'DD', color: 'cobalt', name: 'Deal Desk' },
                { id: '2', initials: 'CT', color: 'forest', name: 'Case Triage' },
                { id: '3', initials: 'RS', color: 'plum', name: 'Risk Scout' },
                { id: '4', initials: 'RO', color: 'sun', name: 'RevOps' },
                { id: '5', initials: 'PA', color: 'tomato', name: 'Planner' },
              ]}
            />
            <LivenessRing status="live" lastHeartbeat="12s ago" label="Healthy" />
            <HeartbeatStrip
              summary="99.8% uptime"
              beats={[
                { id: '1', status: 'ok', label: '12:00 OK' },
                { id: '2', status: 'ok', label: '12:05 OK' },
                { id: '3', status: 'warn', label: '12:10 Slow (1.8s)' },
                { id: '4', status: 'ok', label: '12:15 OK' },
                { id: '5', status: 'ok', label: '12:20 OK' },
                { id: '6', status: 'ok', label: '12:25 OK' },
              ]}
            />
          </Stack>

          <Stack gap="sm">
            <TurnHead agentName="Deal Desk Advisor" initials="DD" color="cobalt" timestamp="12:58 PM" status="running" />
            <ThinkingLine label="Comparing Q4 discount guardrails against Northstar contract..." />
            <StepsSummary
              defaultOpen
              steps={[
                { id: 's1', tool: 'sf.queryOpportunity', summary: 'Fetched OPP-4021 ($420k ARR)', status: 'done', durationMs: 210 },
                { id: 's2', tool: 'policy.checkDiscount', summary: 'Verified 18% cap for Enterprise tier', status: 'done', durationMs: 95 },
              ]}
            />
            <Handoff fromAgent="Deal Desk Advisor" toAgent="Legal Reviewer" reason="Non-standard indemnity clause" />
            <CoordinatingGroup
              label="Coordinating specialists"
              agents={[
                { id: '1', name: 'Deal Desk', role: 'Pricing', initials: 'DD', color: 'cobalt' },
                { id: '2', name: 'Legal Reviewer', role: 'MSA', initials: 'LR', color: 'plum' },
              ]}
            />
            <FollowUps
              prompts={['Compare against last renewal', 'Draft executive summary', 'Route to VP Sales']}
              onSelect={(p) => pushToast({ message: `Queued prompt: ${p}` })}
            />
          </Stack>

          <Grid cols={2} gap="md">
            <ChangeReview
              title="Proposed CRM field updates"
              recordLabel="Opportunity · Northstar Renewal (OPP-4021)"
              changes={[
                { field: 'Stage', before: 'Negotiation', after: 'Commit' },
                { field: 'Discount', before: '22%', after: '16%' },
              ]}
              onDecline={() => pushToast({ message: 'Changes declined' })}
              onApprove={() => pushToast({ message: 'Applied 2 CRM updates', actionLabel: 'Undo', onAction: () => undefined })}
            />
            <DraftCard
              channel="Slack #deal-desk"
              recipient="@vp-sales"
              subject="Northstar Q4 renewal ready for sign-off"
              initialBody="We reduced the proposed discount to 16% and aligned the MSA terms with standard Enterprise guardrails."
              onDiscard={() => pushToast({ message: 'Draft discarded' })}
              onSend={() => pushToast({ message: 'Sent to #deal-desk', actionLabel: 'Undo', onAction: () => undefined })}
            />
          </Grid>

          <Grid cols={2} gap="md">
            <AskCard
              question="Which Salesforce org should this workflow target?"
              context="Two connected orgs match the Northstar account domain."
              options={['Northstar Prod', 'Northstar Staging']}
              onAnswer={(c) => pushToast({ message: `Selected ${c}` })}
            />
            <SuggestionCard
              title="Auto-approve renewals under 10% discount"
              summary="14 of your last 15 approvals met policy without edits. Enabling auto-approve saves ~40m/week."
              impact="Low risk"
              onAccept={() => pushToast({ message: 'Drafted policy update' })}
              onDismiss={() => undefined}
            />
          </Grid>

          <Grid cols={2} gap="md">
            <ExchangeInspector
              method="POST"
              endpoint="/mcp/salesforce/tools/updateRecord"
              statusCode={200}
              durationMs={184}
              requestPayload={{ object: 'Opportunity', id: '006xx000004TmiQ', fields: { StageName: 'Commit' } }}
              responsePayload={{ ok: true, id: '006xx000004TmiQ', auditId: 'aud_9921' }}
              headers={{ 'x-sfnxt-trace': 'trc_4410a', 'content-type': 'application/json' }}
            />
            <SchemaForm
              schema={{
                title: 'MCP Tool Input (SchemaForm)',
                required: ['accountId'],
                properties: {
                  accountId: { type: 'string', title: 'Salesforce Account ID', default: '001xx000003DGbY' },
                  tier: { type: 'string', title: 'Priority tier', enum: ['Enterprise', 'Mid-Market', 'SMB'], default: 'Enterprise' },
                  dryRun: { type: 'boolean', title: 'Dry run', description: 'Preview diff without writing', default: true },
                },
              }}
              onSubmit={(vals) => pushToast({ message: `Invoked tool for ${String(vals.accountId)}` })}
            />
          </Grid>

          <RunTimeline
            phases={[
              { id: '1', label: 'Context retrieval', status: 'done', duration: '210ms' },
              { id: '2', label: 'Policy verification', status: 'done', duration: '95ms' },
              { id: '3', label: 'Approval wait', status: 'running', duration: 'live' },
              { id: '4', label: 'Write & receipt', status: 'pending' },
            ]}
          />

          <Board
            columns={[
              {
                id: 'todo',
                title: 'Queued',
                items: [
                  { id: 'WRK-104', title: 'Verify SCIM group mappings', priority: 'high', dueDate: 'Dec 2', dueStatus: 'soon', owner: { initials: 'DD', color: 'cobalt', name: 'Deal Desk' } },
                ],
              },
              {
                id: 'prog',
                title: 'In progress',
                items: [
                  { id: 'WRK-108', title: 'Audit Slack approval receipts', priority: 'urgent', dueDate: 'Nov 28', dueStatus: 'overdue', owner: { initials: 'LR', color: 'plum', name: 'Legal' } },
                ],
              },
              {
                id: 'done',
                title: 'Completed',
                items: [
                  { id: 'WRK-099', title: 'Migrate tokens to --sfnxt-*', priority: 'medium', dueDate: 'Nov 26', dueStatus: 'done', owner: { initials: 'CT', color: 'forest', name: 'Triage' } },
                ],
              },
            ]}
          />

          <Grid cols={2} gap="md">
            <CheckList
              items={checklist}
              onToggle={(id) =>
                setChecklist((prev) => prev.map((c) => (c.id === id ? { ...c, done: !c.done } : c)))
              }
            />
            <Milestone title="Q4 Enterprise Readiness" targetDate="Dec 15" completed={11} total={14} />
          </Grid>
        </Stack>
      </Specimen>

      <Specimen
        title="System pages & content primitives"
        source="aiforce-ui"
        description="ErrorPage, AuthCard, FirstRun, SetupSteps, CodeBlock, CommandLine, and ActivityFeed."
      >
        <Stack gap="md">
          <Grid cols={2} gap="md">
            <ErrorPage
              title="Connector token expired"
              reason="Your Salesforce Production OAuth refresh token was revoked by an org admin."
              code="ERR_SF_OAUTH_REVOKED"
              primaryAction={{ label: 'Reconnect Salesforce', onClick: () => undefined }}
              secondaryAction={{ label: 'View audit log', onClick: () => undefined }}
            />
            <AuthCard
              title="Sign in with enterprise SSO"
              description="Use your company identity provider to access Salesforce Workspace."
              status="SAML 2.0 verified for northstar.com"
              footer="Protected by Okta SCIM provisioning."
            >
              <Input placeholder="name@northstar.com" aria-label="Work email" />
              <Button variant="primary" size="sm">Continue with SSO</Button>
            </AuthCard>
          </Grid>

          <Grid cols={2} gap="md">
            <FirstRun
              title="Connect your first Salesforce org"
              description="Read-only metadata discovery takes under 30 seconds and never writes without approval."
              step={1}
              totalSteps={3}
              primaryLabel="Connect org"
              onPrimary={() => undefined}
              onSkip={() => undefined}
            />
            <SetupSteps
              steps={[
                { id: '1', title: 'Authenticate identity provider', description: 'Okta SAML + SCIM active', done: true },
                { id: '2', title: 'Connect Salesforce org', description: 'Select Production or Sandbox', current: true, action: <Button size="xs" variant="primary">Connect</Button> },
                { id: '3', title: 'Install company Slack app', description: 'Route approvals to channels' },
              ]}
            />
          </Grid>

          <CommandLine command="npx sfnxt lint src --strict && npx sfnxt contrast" />
          <CodeBlock
            filename="workspace.tsx"
            language="tsx"
            showLineNumbers
            code={`import { DesignSystemProvider, Stat, Table } from '@salesforce/next-design-system';\n\nexport function PipelineCard() {\n  return <Stat label="Pipeline" value="$4.8M" provenance={{ origin: 'live', source: 'Salesforce' }} />;\n}`}
          />
          <ActivityFeed
            items={[
              { id: 'a1', actor: 'Deal Desk Advisor', action: 'proposed 2 field updates on', target: 'Northstar Renewal', timestamp: '2m ago' },
              { id: 'a2', actor: 'Alex Rivera', action: 'approved policy change in', target: 'Enterprise Governance', timestamp: '18m ago', detail: 'Enabled 15-minute undo receipt window.' },
            ]}
          />
        </Stack>
      </Specimen>
      <Specimen
        title="Drawer, Popover, HoverCard, RichTooltip, ErrorSummary, and Progress / Spinner / Skeleton / ToastCard"
        source="src/primitives/AdvancedOverlays.tsx · src/primitives/Feedback.tsx · src/primitives/Form.tsx"
        description="Standalone overlay triggers, form error summaries, inline progress indicators, and static toast previews."
        code={`<Popover trigger={<Button variant="outline">Quick actions</Button>}>...</Popover>
<HoverCard trigger={<span>Deal Desk Advisor</span>} title="Deal Desk Advisor" subtitle="Approval agent" />
<RichTooltip trigger={<Button variant="ghost">Run checks</Button>} title="Run design gate" shortcut={['⌘', 'Enter']} />
<Drawer open={open} onClose={close} title="Policy audit">...</Drawer>`}
      >
        <Stack gap="md">
          <div className="studio-row">
            <Button variant="outline" size="sm" onClick={() => setDrawerOpen(true)}>
              Open Drawer
            </Button>
            <Popover
              open={popoverOpen}
              onOpenChange={setPopoverOpen}
              ariaLabel="Quick filters"
              trigger={<Button variant="outline" size="sm">Toggle Popover</Button>}
            >
              <Stack gap="xs">
                <strong>Quick filter</strong>
                <span>Filter records by EMU-verified origin.</span>
              </Stack>
            </Popover>
            <HoverCard
              trigger={<Button variant="ghost" size="sm">Hover agent card</Button>}
              title="Deal Desk Advisor"
              subtitle="Renewal governance agent"
              meta="98.4% approval accuracy"
            >
              <span>Inspects CRM pricing rules before proposing updates.</span>
            </HoverCard>
            <RichTooltip
              trigger={<Button variant="ghost" size="sm">Hover rich tooltip</Button>}
              title="Run contract gate"
              description="Verifies typecheck, zero raw colors, and WCAG AA contrast."
              shortcut={['⌘', 'G']}
            />
          </div>

          <ErrorSummary
            title="Fix 2 fields before saving"
            autoFocus={false}
            errors={[
              { fieldId: 'org-url', message: 'Salesforce org URL: Enter a valid https:// instance.' },
              { fieldId: 'window', message: 'Undo window: Choose a duration between 5 and 60 minutes.' },
            ]}
          />

          <Grid cols={3} gap="md">
            <Stack gap="xs">
              <Progress label="Token migration" value={84} max={100} showValue />
            </Stack>
            <div className="studio-row">
              <Spinner size="sm" label="Syncing metadata" />
              <Spinner size="md" label="Checking WCAG contrast" />
            </div>
            <Stack gap="xs">
              <Skeleton width="100%" height="12px" />
              <Skeleton width="72%" height="12px" />
            </Stack>
          </Grid>

          <ToastCard
            item={{
              id: 'preview-toast',
              tone: 'success',
              message: 'Design contract synced to GitHub EMU',
              detail: '145 components verified across 6 skins.',
              actionLabel: 'View report',
              onAction: () => undefined,
            }}
          />

          <Drawer
            open={drawerOpen}
            onClose={() => setDrawerOpen(false)}
            eyebrow="Governance"
            title="Token & safety policy audit"
            footer={<Button variant="primary" size="sm" onClick={() => setDrawerOpen(false)}>Close drawer</Button>}
          >
            <Stack gap="sm">
              <span>All 60 WCAG AA contrast pairs pass across 6 skins and 2 modes.</span>
              <span>Zero raw color literals detected outside src/tokens/.</span>
            </Stack>
          </Drawer>
        </Stack>
      </Specimen>
    </div>
  );
}