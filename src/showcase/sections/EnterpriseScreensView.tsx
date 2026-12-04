import { useState } from 'react';
import {
  Activity,
  Building2,
  Download,
  FileSearch,
  KeyRound,
  Link2,
  MessageSquare,
  Plus,
  RefreshCw,
  Shield,
  ShieldAlert,
  Trash2,
  Users,
} from 'lucide-react';
import type { NavItemSpec } from '../../contracts';
import {
  Badge,
  Banner,
  Breadcrumb,
  Button,
  Card,
  Checkbox,
  CopyField,
  Dialog,
  Input,
  RadioGroup,
  SegmentedControl,
  Select,
  Sheet,
  Switch,
  Tabs,
  InlineConfirm,
  OperatorLockedBadge,
} from '../../primitives';
import {
  AgentPicture,
  Chip,
  ChipPair,
  GroupHeader,
  KeyValueList,
  ListRow,
  PageHead,
  Receipt,
  SearchField,
  SettingsLayout,
  StatusWord,
} from '../../parts';
import { ReadinessChecklist, type ModeOption } from '../../patterns';

export type EnterpriseScreenId =
  | 'org'
  | 'identity'
  | 'policies'
  | 'slack'
  | 'connect'
  | 'audit';

export interface EnterpriseScreensViewProps {
  activeScreen?: EnterpriseScreenId;
  onSelectScreen?: (id: EnterpriseScreenId) => void;
}

interface ScreenMeta {
  id: EnterpriseScreenId;
  label: string;
  route: string;
  persona: string;
}

const SCREEN_META: Record<EnterpriseScreenId, ScreenMeta> = {
  org: {
    id: 'org',
    label: 'Org overview',
    route: '/settings/org',
    persona: 'Org admin',
  },
  identity: {
    id: 'identity',
    label: 'Identity and provisioning',
    route: '/settings/identity',
    persona: 'IT / IAM admin',
  },
  policies: {
    id: 'policies',
    label: 'Security policies',
    route: '/settings/policies',
    persona: 'Security reviewer',
  },
  slack: {
    id: 'slack',
    label: 'Company Slack app',
    route: '/settings/slack',
    persona: 'Company owner',
  },
  connect: {
    id: 'connect',
    label: 'Connect accounts',
    route: '/connect',
    persona: 'End user',
  },
  audit: {
    id: 'audit',
    label: 'Org audit and forensics',
    route: '/settings/audit',
    persona: 'Compliance',
  },
};

interface MemberRecord {
  id: string;
  name: string;
  email: string;
  role: 'Owner' | 'Admin' | 'Operator' | 'Member';
  idpSynced: boolean;
  idpGroup?: string;
  oboStatus: 'linked' | 'not_linked';
  slackHandle?: string;
}

interface SlackRoute {
  id: string;
  channel: string;
  agent: string;
  trigger: 'mention' | 'all';
  privateChannel: boolean;
}

interface AuditEventRecord {
  id: string;
  timestamp: string;
  category: 'read' | 'write' | 'blocked' | 'admin';
  agent: string;
  human: string;
  email: string;
  origin: 'Slack DM' | 'Slack channel' | 'Web app' | 'Scheduled routine';
  tool: string;
  summary: string;
  company: string;
  ipAddress: string;
  sessionId: string;
  traceId: string;
  governanceStatus: 'Exported' | 'Retry queued';
  payloadDiff: string;
}

const INITIAL_MEMBERS: MemberRecord[] = [
  {
    id: 'u1',
    name: 'Alex Rivera',
    email: 'alex.rivera@salesforce.com',
    role: 'Owner',
    idpSynced: true,
    idpGroup: 'SF-RevOps-Owners',
    oboStatus: 'linked',
    slackHandle: '@stephan',
  },
  {
    id: 'u2',
    name: 'Rachel Chen',
    email: 'rachel.chen@salesforce.com',
    role: 'Admin',
    idpSynced: false,
    oboStatus: 'linked',
    slackHandle: '@rachel.chen',
  },
  {
    id: 'u3',
    name: 'Irwin Zarela',
    email: 'irwin.zarela@salesforce.com',
    role: 'Admin',
    idpSynced: true,
    idpGroup: 'SF-SecOps-Reviewers',
    oboStatus: 'linked',
    slackHandle: '@irwin',
  },
  {
    id: 'u4',
    name: 'Shannon Patel',
    email: 'shannon.patel@salesforce.com',
    role: 'Operator',
    idpSynced: false,
    oboStatus: 'linked',
  },
  {
    id: 'u5',
    name: 'Marcus Levi',
    email: 'marcus.levi@salesforce.com',
    role: 'Member',
    idpSynced: false,
    oboStatus: 'not_linked',
  },
];

const INITIAL_ROUTES: SlackRoute[] = [
  {
    id: 'r1',
    channel: '#rev-ops',
    agent: 'Revenue Ops Agent',
    trigger: 'mention',
    privateChannel: true,
  },
  {
    id: 'r2',
    channel: '#deal-desk',
    agent: 'Deal Desk Agent',
    trigger: 'mention',
    privateChannel: true,
  },
  {
    id: 'r3',
    channel: '#exec-briefs',
    agent: 'Chief of Staff',
    trigger: 'all',
    privateChannel: true,
  },
];

const SLACK_MANIFEST_JSON = `{
  "display_information": {
    "name": "Revenue Leadership Assistant",
    "description": "Dedicated Salesforce Workspace agent app for Revenue Leadership"
  },
  "features": {
    "bot_user": { "display_name": "Revenue Leadership Assistant", "always_online": true }
  },
  "oauth_config": {
    "scopes": {
      "bot": [
        "app_mentions:read",
        "assistant:write",
        "chat:write",
        "im:history",
        "im:read",
        "reactions:write",
        "users:read",
        "users:read.email"
      ]
    }
  },
  "settings": { "socket_mode_enabled": true, "org_deploy_enabled": true }
}`;

const SLACK_READINESS_MODES: ModeOption[] = [
  {
    id: 'socket_mode',
    title: 'Socket Mode (outbound WebSocket)',
    subtitle: 'Recommended for Enterprise Grid deployments without public webhook ingress.',
    badge: 'Recommended',
    items: [
      {
        id: 'sm1',
        label: 'Least-privilege manifest (8 scopes, zero channel-wide history)',
        detail: 'Approved for NSEC review.',
        status: 'ready',
      },
      {
        id: 'sm2',
        label: 'App-Level Token (xapp-) with connections:write scope',
        detail: 'Encrypted in AWS Secrets Manager on save.',
        status: 'ready',
      },
      {
        id: 'sm3',
        label: 'Bot User OAuth Token (xoxb-) and Signing Secret verified',
        detail: 'Click Verify and connect Slack to run auth.test.',
        status: 'pending',
      },
    ],
  },
  {
    id: 'https_events',
    title: 'HTTPS Events API',
    subtitle: 'Inbound signed webhook delivery to your approved DET Helix ingress URL.',
    badge: 'Requires NSEC ingress',
    items: [
      {
        id: 'ht1',
        label: 'TLS 1.3 ingress certificate provisioned',
        status: 'ready',
      },
      {
        id: 'ht2',
        label: 'Public webhook URL allowlisted by security policy',
        detail: 'Blocked while Require Socket Mode only is enforced.',
        status: 'blocked',
      },
    ],
  },
];

const AUDIT_EVENTS: AuditEventRecord[] = [
  {
    id: 'evt_01J9SF9821',
    timestamp: '2026-11-25 03:28:14 UTC',
    category: 'write',
    agent: 'Deal Desk Agent',
    human: 'Alex Rivera',
    email: 'alex.rivera@salesforce.com',
    origin: 'Slack channel',
    tool: 'salesforce.update_opportunity_stage',
    summary: 'Approved write: Acme Global Renewal moved to Negotiation',
    company: 'Revenue Leadership',
    ipAddress: '10.42.18.91 (DET Helix VPC)',
    sessionId: 'sess_obo_882f91c',
    traceId: 'trc_01J9SF9821AA',
    governanceStatus: 'Exported',
    payloadDiff: `{
  "recordId": "0068c00000x9Q2PAAU",
  "approvalId": "apr_9921c",
  "approvedBy": "alex.rivera@salesforce.com",
  "before": { "StageName": "Proposal", "CloseDate": "2026-12-18" },
  "after":  { "StageName": "Negotiation", "CloseDate": "2026-12-11" }
}`,
  },
  {
    id: 'evt_01J9SF9790',
    timestamp: '2026-11-25 03:24:02 UTC',
    category: 'read',
    agent: 'Revenue Ops Agent',
    human: 'Rachel Chen',
    email: 'rachel.chen@salesforce.com',
    origin: 'Slack DM',
    tool: 'salesforce.query_opportunities',
    summary: 'Read 14 Q4 renewals under caller Salesforce OBO token',
    company: 'Enterprise Sales',
    ipAddress: '10.42.18.94 (DET Helix VPC)',
    sessionId: 'sess_obo_712a08b',
    traceId: 'trc_01J9SF9790BB',
    governanceStatus: 'Exported',
    payloadDiff: `{
  "accessMode": "obo_read_only",
  "recordsReturned": 14,
  "soql": "SELECT Id, Name, StageName, Amount FROM Opportunity WHERE CloseDate = THIS_QUARTER",
  "dlpRedactions": 0
}`,
  },
  {
    id: 'evt_01J9SF9744',
    timestamp: '2026-11-25 03:17:49 UTC',
    category: 'blocked',
    agent: 'Chief of Staff',
    human: 'Unlinked Slack user (U09EXT88)',
    email: 'unverified@partner-external.com',
    origin: 'Slack channel',
    tool: 'slack.message_blocked',
    summary: 'Blocked message from external Slack Connect channel (is_ext_shared_channel)',
    company: 'Revenue Leadership',
    ipAddress: 'slack-socket-gateway',
    sessionId: 'sess_blocked_004',
    traceId: 'trc_01J9SF9744CC',
    governanceStatus: 'Exported',
    payloadDiff: `{
  "policyFloor": "slack.blockExternalSlackConnect",
  "channelId": "C09EXTSHARE",
  "modelInvoked": false,
  "actionTaken": "dropped_before_inference"
}`,
  },
  {
    id: 'evt_01J9SF9612',
    timestamp: '2026-11-25 02:55:11 UTC',
    category: 'admin',
    agent: 'System Governance',
    human: 'Irwin Zarela',
    email: 'irwin.zarela@salesforce.com',
    origin: 'Web app',
    tool: 'admin.policies.update',
    summary: 'Enabled DLP redaction for secret tokens in Slack thread outputs',
    company: 'Organization wide',
    ipAddress: '10.12.4.202 (Salesforce Corp VPN)',
    sessionId: 'sess_web_4419ef',
    traceId: 'trc_01J9SF9612DD',
    governanceStatus: 'Exported',
    payloadDiff: `{
  "policyKey": "dlp.blockSecretTokensInOutputs",
  "before": false,
  "after": true,
  "reason": "Quarterly DET compliance review"
}`,
  },
  {
    id: 'evt_01J9SF9508',
    timestamp: '2026-11-25 02:30:00 UTC',
    category: 'read',
    agent: 'Chief of Staff',
    human: 'Alex Rivera',
    email: 'alex.rivera@salesforce.com',
    origin: 'Scheduled routine',
    tool: 'calendar.list_executive_briefs',
    summary: 'Delivered private morning briefing to owner Slack DM',
    company: 'Revenue Leadership',
    ipAddress: '10.42.19.11 (DET Helix Worker)',
    sessionId: 'sess_sched_1102a',
    traceId: 'trc_01J9SF9508EE',
    governanceStatus: 'Retry queued',
    payloadDiff: `{
  "routineId": "rtn_morning_exec_brief",
  "recipientPolicy": "owner_dm_only",
  "meetingsSummarized": 5,
  "governanceDelivery": "retry_1_of_5"
}`,
  },
];

export function EnterpriseScreensView({
  activeScreen,
  onSelectScreen,
}: EnterpriseScreensViewProps) {
  const [internalScreen, setInternalScreen] = useState<EnterpriseScreenId>('org');
  const currentScreen = activeScreen ?? internalScreen;

  const setScreen = (next: EnterpriseScreenId) => {
    setInternalScreen(next);
    onSelectScreen?.(next);
  };

  // Screen 1: Org Overview state
  const [killSwitchActive, setKillSwitchActive] = useState(false);
  const [confirmKillOpen, setConfirmKillOpen] = useState(false);
  const [selectedCompanySheet, setSelectedCompanySheet] = useState<string | null>(null);

  // Screen 2: Identity & Provisioning state
  const [scimEnabled, setScimEnabled] = useState(true);
  const [scimTokenMask, setScimTokenMask] = useState('scim_************8f2a');
  const [scimNotice, setScimNotice] = useState<string | null>(null);
  const [ssoTestReceipt, setSsoTestReceipt] = useState<string | null>(null);
  const [members, setMembers] = useState<MemberRecord[]>(INITIAL_MEMBERS);

  // Screen 3: Security & Governance Policies state
  const [approvalPosture, setApprovalPosture] = useState('approve_writes');
  const [redactPiiSlack, setRedactPiiSlack] = useState(true);
  const [blockSecretsOut, setBlockSecretsOut] = useState(true);
  const [requireObo, setRequireObo] = useState(true);
  const [connectorPolicies, setConnectorPolicies] = useState<Record<string, string>>({
    salesforce: 'read_and_approved_writes',
    slack: 'enterprise_only',
    snowflake: 'read_only',
    fireflies: 'blocked',
  });
  const [otlpTestReceipt, setOtlpTestReceipt] = useState<string | null>(null);

  // Screen 4: Company Slack App state
  const [slackMode, setSlackMode] = useState<'setup' | 'connected'>('connected');
  const [slackTransportMode, setSlackTransportMode] = useState('socket_mode');
  const [slackAppToken, setSlackAppToken] = useState('demo-slack-app-token-01');
  const [slackBotToken, setSlackBotToken] = useState('demo-slack-bot-token-01');
  const [slackPaused, setSlackPaused] = useState(false);
  const [slackDisconnectConfirm, setSlackDisconnectConfirm] = useState(false);
  const [slackTestReceipt, setSlackTestReceipt] = useState<string | null>(null);
  const [routes, setRoutes] = useState<SlackRoute[]>(INITIAL_ROUTES);
  const [newChannelName, setNewChannelName] = useState('');
  const [newRouteAgent, setNewRouteAgent] = useState('Revenue Ops Agent');
  const [newRouteTrigger, setNewRouteTrigger] = useState<'mention' | 'all'>('mention');

  // Screen 5: End-User Connect Accounts state
  const [connectModalOpen, setConnectModalOpen] = useState(false);
  const [connections, setConnections] = useState<Record<string, boolean>>({
    salesforce: true,
    slack: true,
    google: false,
    calendar: true,
  });

  // Screen 6: Org Audit & Forensics state
  const [auditSearch, setAuditSearch] = useState('');
  const [auditCategory, setAuditCategory] = useState('all');
  const [selectedEvent, setSelectedEvent] = useState<AuditEventRecord | null>(null);
  const [exportFeedback, setExportFeedback] = useState<string | null>(null);

  const navItems: NavItemSpec[] = [
    {
      id: 'org',
      label: 'Org overview',
      section: 'Org admin',
      icon: <Building2 size={15} />,
      badge: killSwitchActive ? 'Paused' : 4,
    },
    {
      id: 'identity',
      label: 'Identity and SSO',
      section: 'Org admin',
      icon: <Users size={15} />,
      badge: members.length,
    },
    {
      id: 'policies',
      label: 'Security policies',
      section: 'Org admin',
      icon: <Shield size={15} />,
    },
    {
      id: 'audit',
      label: 'Org audit log',
      section: 'Org admin',
      icon: <FileSearch size={15} />,
      badge: AUDIT_EVENTS.length,
    },
    {
      id: 'slack',
      label: 'Company Slack app',
      section: 'Company settings',
      icon: <MessageSquare size={15} />,
      badge: slackMode === 'connected' ? (slackPaused ? 'Paused' : 'Live') : 'Setup',
    },
    {
      id: 'connect',
      label: 'Connect accounts',
      section: 'End-user onboarding',
      icon: <Link2 size={15} />,
      badge: `${Object.values(connections).filter(Boolean).length}/4`,
    },
  ];

  const handleRoleChange = (memberId: string, role: MemberRecord['role']) => {
    setMembers((prev) =>
      prev.map((m) => (m.id === memberId ? { ...m, role } : m)),
    );
  };

  const handleRotateScim = () => {
    const suffix = Math.random().toString(16).slice(2, 6);
    setScimTokenMask(`scim_************${suffix}`);
    setScimNotice(
      `New SCIM bearer token generated (fingerprint ...${suffix}). Previous token revoked and logged.`,
    );
  };

  const handleAddRoute = () => {
    const raw = newChannelName.trim();
    if (!raw) return;
    const normalized = raw.startsWith('#') ? raw : `#${raw}`;
    setRoutes((prev) => [
      ...prev,
      {
        id: `route-${Date.now()}`,
        channel: normalized,
        agent: newRouteAgent,
        trigger: newRouteTrigger,
        privateChannel: true,
      },
    ]);
    setNewChannelName('');
  };

  const toggleConnection = (key: string) => {
    setConnections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const filteredAuditEvents = AUDIT_EVENTS.filter((evt) => {
    if (auditCategory !== 'all' && evt.category !== auditCategory) return false;
    if (!auditSearch.trim()) return true;
    const q = auditSearch.toLowerCase();
    return (
      evt.human.toLowerCase().includes(q) ||
      evt.email.toLowerCase().includes(q) ||
      evt.tool.toLowerCase().includes(q) ||
      evt.summary.toLowerCase().includes(q) ||
      evt.traceId.toLowerCase().includes(q) ||
      evt.company.toLowerCase().includes(q)
    );
  });

  const activeMeta = SCREEN_META[currentScreen];
  const connectedCount = Object.values(connections).filter(Boolean).length;

  return (
    <div className="studio-stack-lg">
      <div className="studio-section-head">
        <div>
          <h1 className="studio-section-title">Enterprise Admin and Slack screens</h1>
          <p className="studio-section-sub">
            All six interactive Enterprise reference screens composed strictly from Salesforce Next
            primitives, workspace parts, and patterns. Switch skins or viewport width (760px) in
            the top workbench bar to test responsive and dark-mode parity.
          </p>
        </div>
        <Badge tone="info" dot>
          6 interactive screens
        </Badge>
      </div>

      {/* Top Quick Tab Switcher */}
      <div className="studio-enterprise-shell">
        <div className="studio-enterprise-chrome">
          <Tabs
            variant="pill"
            value={currentScreen}
            onChange={(val) => setScreen(val as EnterpriseScreenId)}
            tabs={[
              { id: 'org', label: '1. Org overview' },
              { id: 'identity', label: '2. Identity' },
              { id: 'policies', label: '3. Policies' },
              { id: 'slack', label: '4. Slack app' },
              { id: 'connect', label: '5. Connect accounts' },
              { id: 'audit', label: '6. Audit forensics' },
            ]}
          />
          <div className="studio-row">
            <span className="studio-enterprise-path">{activeMeta.route}</span>
            <Badge tone="neutral" size="sm">
              {activeMeta.persona}
            </Badge>
          </div>
        </div>

        <div className="studio-enterprise-body">
          {killSwitchActive ? (
            <div style={{ marginBottom: 18 }}>
              <Banner
                tone="danger"
                title="Org-wide kill switch is active"
                body="Paused by Alex Rivera just now. All running agents, Slack sessions, and outbound connector calls are halted."
                actions={
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setKillSwitchActive(false)}
                  >
                    Resume org agents
                  </Button>
                }
              />
            </div>
          ) : null}

          <SettingsLayout
            navTitle="Salesforce Enterprise"
            items={navItems}
            activeId={currentScreen}
            onSelect={(id) => setScreen(id as EnterpriseScreenId)}
          >
            {/* ============================================================
                SCREEN 1: ORG OVERVIEW (/settings/org)
               ============================================================ */}
            {currentScreen === 'org' ? (
              <div className="studio-stack-lg">
                <PageHead
                  breadcrumb={
                    <Breadcrumb
                      items={[{ label: 'Org admin' }, { label: 'Org overview' }]}
                    />
                  }
                  eyebrow="Salesforce Enterprise Org · org-sf-prod-01 · DET Helix"
                  title="Org overview"
                  sentence="Inspect company workspaces, seat allocation, governance health, and org-wide safety controls."
                  actions={
                    <Button
                      variant="primary"
                      size="sm"
                      icon={<Plus size={14} />}
                      onClick={() => setSelectedCompanySheet('New company draft')}
                    >
                      New company
                    </Button>
                  }
                />

                <Card>
                  <div className="studio-row-between" style={{ marginBottom: 12 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>
                      Operational status and seat allocation
                    </div>
                    <Badge tone="success" dot size="sm">
                      Enterprise plan
                    </Badge>
                  </div>
                  <KeyValueList
                    columns={2}
                    items={[
                      { label: 'Company identity', value: 'Salesforce North America Enterprise' },
                      { label: 'Seat allocation', value: '38 of 50 licensed seats active (76%)' },
                      { label: 'Active companies', value: '4 active · 1 paused' },
                      {
                        label: '24/7 agents',
                        value: killSwitchActive
                          ? '0 running (halted by kill switch)'
                          : '12 running · 8 scheduled routines',
                      },
                      {
                        label: 'Security posture',
                        value: 'Okta SSO + SCIM 2.0 + Salesforce OBO enforced',
                      },
                      {
                        label: 'Connected Slack apps',
                        value: (
                          <StatusWord
                            status={slackPaused ? 'paused' : 'live'}
                            label={slackPaused ? '2 active · 1 paused' : '2 connected · 1 pending IT'}
                            size="sm"
                          />
                        ),
                      },
                    ]}
                  />
                </Card>

                <Card padding="none">
                  <div style={{ padding: '13px 20px', borderBottom: '1px solid var(--sfnxt-line)' }}>
                    <GroupHeader
                      label="Companies in this org"
                      count={3}
                      actions={
                        <Button
                          variant="ghost"
                          size="xs"
                          onClick={() => setScreen('slack')}
                        >
                          Configure Slack apps
                        </Button>
                      }
                    />
                  </div>
                  <ListRow
                    title="Revenue Leadership"
                    meta="Owner: Alex Rivera · 12 members · 4 agents · Slack: Connected · SF H360: OBO enforced"
                    accentColor="cobalt"
                    onClick={() => setSelectedCompanySheet('Revenue Leadership')}
                    trailing={
                      <div className="studio-row">
                        <StatusWord
                          status={killSwitchActive ? 'paused' : 'live'}
                          label={killSwitchActive ? 'Paused' : 'Active'}
                          size="sm"
                        />
                        <Button variant="secondary" size="xs">
                          Manage
                        </Button>
                      </div>
                    }
                  />
                  <ListRow
                    title="Enterprise Sales"
                    meta="Owner: Rachel Chen · 19 members · 5 agents · Slack: Pending IT · SF H360: OBO enforced"
                    accentColor="plum"
                    onClick={() => setSelectedCompanySheet('Enterprise Sales')}
                    trailing={
                      <div className="studio-row">
                        <StatusWord status="waiting" label="Setup" size="sm" />
                        <Button variant="secondary" size="xs">
                          Manage
                        </Button>
                      </div>
                    }
                  />
                  <ListRow
                    title="Customer Support"
                    meta="Owner: Marcus Levi · 7 members · 3 agents · Slack: Not configured · SF H360: Read-only"
                    accentColor="forest"
                    onClick={() => setSelectedCompanySheet('Customer Support')}
                    trailing={
                      <div className="studio-row">
                        <StatusWord status="paused" label="Paused" size="sm" />
                        <Button variant="secondary" size="xs">
                          Manage
                        </Button>
                      </div>
                    }
                  />
                </Card>

                {/* Emergency Kill Switch */}
                <Card className="studio-kill-card">
                  <div className="studio-stack">
                    <div className="studio-row-between">
                      <div>
                        <div className="studio-row" style={{ gap: 6 }}>
                          <ShieldAlert size={16} />
                          <span style={{ fontWeight: 600, fontSize: 14.5 }}>
                            Org-wide agent kill switch
                          </span>
                        </div>
                        <p className="studio-muted" style={{ margin: '6px 0 0' }}>
                          Immediately pause every running and scheduled agent across all companies,
                          close active Slack sessions, and block outbound connector tool calls.
                        </p>
                      </div>
                      {!killSwitchActive && !confirmKillOpen ? (
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => setConfirmKillOpen(true)}
                        >
                          Pause all org agents
                        </Button>
                      ) : killSwitchActive ? (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => setKillSwitchActive(false)}
                        >
                          Resume org agents
                        </Button>
                      ) : null}
                    </div>

                    {confirmKillOpen ? (
                      <InlineConfirm
                        question="Pause all running and scheduled agents across this org?"
                        sentence="12 active agents will stop, 8 routines will pause, and connected Slack apps will reply with a maintenance notice."
                        safeLabel="Keep agents running"
                        actionLabel="Pause all org agents"
                        risk
                        onSafe={() => setConfirmKillOpen(false)}
                        onAction={() => {
                          setConfirmKillOpen(false);
                          setKillSwitchActive(true);
                        }}
                      />
                    ) : null}
                  </div>
                </Card>

                <Sheet
                  open={Boolean(selectedCompanySheet)}
                  onOpenChange={(open) => {
                    if (!open) setSelectedCompanySheet(null);
                  }}
                  title={selectedCompanySheet ?? 'Company details'}
                  description="Quick operational actions for this isolated company workspace."
                  footer={
                    <Button variant="primary" onClick={() => setSelectedCompanySheet(null)}>
                      Close
                    </Button>
                  }
                >
                  <div className="studio-stack">
                    <KeyValueList
                      items={[
                        { label: 'Workspace', value: selectedCompanySheet ?? '' },
                        { label: 'Salesforce access', value: 'Headless 360 OBO enforced' },
                        { label: 'Governance stream', value: 'Rohan OTLP (mandatory)' },
                      ]}
                    />
                    <div className="studio-row">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          setSelectedCompanySheet(null);
                          setScreen('slack');
                        }}
                      >
                        Open Slack routing
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          setSelectedCompanySheet(null);
                          setScreen('audit');
                        }}
                      >
                        View company audit
                      </Button>
                    </div>
                  </div>
                </Sheet>
              </div>
            ) : null}

            {/* ============================================================
                SCREEN 2: IDENTITY & PROVISIONING (/settings/identity)
               ============================================================ */}
            {currentScreen === 'identity' ? (
              <div className="studio-stack-lg">
                <PageHead
                  breadcrumb={
                    <Breadcrumb
                      items={[{ label: 'Org admin' }, { label: 'Identity and provisioning' }]}
                    />
                  }
                  eyebrow="Okta SAML 2.0 · SCIM 2.0 · Member roles"
                  title="Identity and provisioning"
                  sentence="Manage corporate SSO, verified domains, automated SCIM deprovisioning, and company role assignments."
                />

                <Card>
                  <div className="studio-stack">
                    <div className="studio-row-between">
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 14.5 }}>
                          Single Sign-On (SAML 2.0 / OIDC)
                        </div>
                        <div className="studio-muted">
                          Require corporate identity authentication before granting access to
                          Salesforce agents.
                        </div>
                      </div>
                      <StatusWord status="live" label="Active" size="sm" />
                    </div>

                    <div className="studio-grid-2">
                      <div>
                        <div className="studio-label-cap">ACS / Callback URL</div>
                        <CopyField value="https://workspace.salesforce.com/api/auth/saml/callback" />
                      </div>
                      <div>
                        <div className="studio-label-cap">Entity ID / Issuer</div>
                        <CopyField value="https://workspace.salesforce.com/saml/metadata/org-sf-prod-01" />
                      </div>
                    </div>

                    <div>
                      <div className="studio-label-cap">Verified email domains</div>
                      <div className="studio-row">
                        <ChipPair
                          first="salesforce.com"
                          second={<StatusWord status="live" label="Verified" size="sm" />}
                        />
                        <ChipPair
                          first="slack-corp.com"
                          second={<StatusWord status="live" label="Verified" size="sm" />}
                        />
                        <ChipPair
                          first="mulesoft.com"
                          second={<StatusWord status="waiting" label="DNS check" size="sm" />}
                        />
                      </div>
                    </div>

                    <div className="studio-row-between">
                      <Button
                        variant="secondary"
                        size="sm"
                        icon={<Activity size={14} />}
                        onClick={() =>
                          setSsoTestReceipt(
                            'Metadata reachable (HTTP 200 in 84 ms). Signing certificate valid until Nov 2027.',
                          )
                        }
                      >
                        Test SSO metadata
                      </Button>
                      <OperatorLockedBadge
                        owner="deployment"
                        reason="IdP certificate fingerprint pinned in AWS Secrets Manager."
                      />
                    </div>

                    {ssoTestReceipt ? (
                      <Receipt
                        sentence="SSO metadata verified"
                        sub={ssoTestReceipt}
                        agentColor="forest"
                        kind="applied"
                      />
                    ) : null}
                  </div>
                </Card>

                <Card>
                  <div className="studio-stack">
                    <div className="studio-row-between">
                      <div style={{ fontWeight: 600, fontSize: 14.5 }}>
                        SCIM 2.0 automated provisioning
                      </div>
                      <StatusWord
                        status={scimEnabled ? 'live' : 'paused'}
                        label={scimEnabled ? 'Syncing' : 'Disabled'}
                        size="sm"
                      />
                    </div>
                    <Switch
                      checked={scimEnabled}
                      onChange={setScimEnabled}
                      label="Enable SCIM 2.0 lifecycle sync"
                      description="Immediately revokes web sessions, Slack links, Salesforce OBO tokens, and scheduled routines when an employee leaves."
                    />
                    <div className="studio-grid-2">
                      <div>
                        <div className="studio-label-cap">SCIM base URL</div>
                        <CopyField value="https://workspace.salesforce.com/api/scim/v2" />
                      </div>
                      <div>
                        <div className="studio-label-cap">Bearer token</div>
                        <div className="studio-row">
                          <span className="studio-mono" style={{ padding: '6px 10px', borderRadius: 6, background: 'var(--sfnxt-soft)' }}>
                            {scimTokenMask}
                          </span>
                          <Button
                            variant="secondary"
                            size="sm"
                            icon={<RefreshCw size={13} />}
                            onClick={handleRotateScim}
                          >
                            Rotate token
                          </Button>
                        </div>
                      </div>
                    </div>
                    {scimNotice ? (
                      <Receipt
                        sentence="SCIM bearer token rotated"
                        sub={scimNotice}
                        agentColor="cobalt"
                        kind="applied"
                      />
                    ) : null}
                  </div>
                </Card>

                <Card padding="none">
                  <div style={{ padding: '13px 20px', borderBottom: '1px solid var(--sfnxt-line)' }}>
                    <GroupHeader label="Member role matrix" count={members.length} />
                  </div>
                  {members.map((member) => (
                    <ListRow
                      key={member.id}
                      title={
                        <div className="studio-row" style={{ gap: 8 }}>
                          <span>{member.name}</span>
                          {member.idpSynced ? (
                            <Badge tone="locked" size="sm">
                              IdP group: {member.idpGroup}
                            </Badge>
                          ) : null}
                        </div>
                      }
                      meta={`${member.email} · SF OBO: ${
                        member.oboStatus === 'linked' ? 'Linked' : 'Not linked'
                      } · Slack: ${member.slackHandle ?? 'Not linked'}`}
                      trailing={
                        <div style={{ minWidth: 140 }}>
                          <Select
                            value={member.role}
                            disabled={member.idpSynced}
                            onChange={(val) =>
                              handleRoleChange(member.id, val as MemberRecord['role'])
                            }
                            options={[
                              { value: 'Owner', label: 'Owner' },
                              { value: 'Admin', label: 'Admin' },
                              { value: 'Operator', label: 'Operator' },
                              { value: 'Member', label: 'Member' },
                            ]}
                          />
                        </div>
                      }
                    />
                  ))}
                </Card>
              </div>
            ) : null}

            {/* ============================================================
                SCREEN 3: SECURITY & GOVERNANCE POLICIES (/settings/policies)
               ============================================================ */}
            {currentScreen === 'policies' ? (
              <div className="studio-stack-lg">
                <PageHead
                  breadcrumb={
                    <Breadcrumb
                      items={[{ label: 'Org admin' }, { label: 'Security and governance' }]}
                    />
                  }
                  eyebrow="Mandatory compliance posture · DET Helix"
                  title="Security and governance policies"
                  sentence="Define org-wide approval floors, DLP redaction, connector allowlists, and locked deployment controls."
                />

                {/* Card 1: Mandatory Governance Feed (Operator Locked) */}
                <Card>
                  <div className="studio-stack">
                    <div className="studio-row-between">
                      <div className="studio-row" style={{ gap: 8 }}>
                        <span style={{ fontWeight: 600, fontSize: 14.5 }}>
                          Governance and observability feed
                        </span>
                        <OperatorLockedBadge
                          owner="deployment"
                          reason="Controlled by environment variable GOVERNANCE_OTLP_ENDPOINT."
                        />
                      </div>
                      <StatusWord status="live" label="Connected" size="sm" />
                    </div>

                    <Switch
                      checked={true}
                      onChange={() => undefined}
                      locked
                      lockedReason="Controlled by GOVERNANCE_OTLP_ENDPOINT in AWS Secrets Manager."
                      label="Stream all agent turns, tool calls, and approvals to Rohan Governance OTLP"
                      description="Individual companies cannot disable or filter this telemetry feed."
                    />

                    <KeyValueList
                      columns={2}
                      density="compact"
                      items={[
                        { label: 'Destination', value: 'https://gov-ingest.internal/v1/traces', mono: true },
                        { label: 'Delivery health', value: '1,428 events (24h) · 0 dropped' },
                      ]}
                    />

                    <div className="studio-row">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() =>
                          setOtlpTestReceipt(
                            'HTTP 202 Accepted in 61 ms · Trace ID trc_test_01J9SF0042',
                          )
                        }
                      >
                        Send test event
                      </Button>
                    </div>
                    {otlpTestReceipt ? (
                      <Receipt
                        sentence="Synthetic governance trace delivered"
                        sub={otlpTestReceipt}
                        agentColor="forest"
                        kind="applied"
                      />
                    ) : null}
                  </div>
                </Card>

                {/* Card 2: Approval Posture + DLP */}
                <Card>
                  <div className="studio-stack-lg">
                    <RadioGroup
                      label="Default Salesforce write approval posture"
                      variant="cards"
                      columns={3}
                      value={approvalPosture}
                      onChange={setApprovalPosture}
                      options={[
                        {
                          value: 'read_only',
                          label: 'Read only',
                          description: 'Block all CRM record mutations org-wide.',
                        },
                        {
                          value: 'approve_writes',
                          label: 'Human approval',
                          description: 'Reads run live; writes enter the Decision Queue.',
                          badge: <Badge tone="success" size="sm">Recommended</Badge>,
                        },
                        {
                          value: 'dual_approval',
                          label: 'Dual approval',
                          description: 'Require owner plus Deal Desk sign-off for writes.',
                        },
                      ]}
                    />

                    <div className="studio-stack">
                      <div className="studio-label-cap">DLP redaction and runtime floors</div>
                      <Switch
                        checked={redactPiiSlack}
                        onChange={setRedactPiiSlack}
                        label="Redact PII in Slack threads"
                        description="Masks SSNs, credit card numbers, and private phone numbers before posting."
                      />
                      <Switch
                        checked={blockSecretsOut}
                        onChange={setBlockSecretsOut}
                        label="Block secret tokens in agent outputs"
                        description="Prevents API keys, OAuth bearers, and xoxb/xapp tokens from appearing in replies."
                      />
                      <Switch
                        checked={requireObo}
                        onChange={setRequireObo}
                        label="Require Salesforce On-Behalf-Of (OBO) credentials"
                        description="Enforces the requesting human's Salesforce sharing rules on every query."
                      />
                      <Switch
                        checked={true}
                        onChange={() => undefined}
                        locked
                        lockedReason="Enforced by SFNXT_BLOCK_LOCAL_STDIO=true in DET deployment."
                        label="Block local command-line connectors (local_stdio)"
                        description="Prevents agents from executing unvetted local binaries in cloud containers."
                      />
                      <Switch
                        checked={true}
                        onChange={() => undefined}
                        locked
                        lockedReason="Enforced by SFNXT_SLACK_BLOCK_EXTERNAL=true."
                        label="Block external Slack Connect channels (is_ext_shared_channel)"
                        description="Drops messages from external partner channels before model invocation."
                      />
                    </div>
                  </div>
                </Card>

                {/* Card 3: Tool Allowlist */}
                <Card padding="none">
                  <div style={{ padding: '13px 20px', borderBottom: '1px solid var(--sfnxt-line)' }}>
                    <GroupHeader label="Approved connector allowlist" count={4} />
                  </div>
                  {[
                    {
                      slug: 'salesforce',
                      name: 'Salesforce Headless 360',
                      meta: 'https://api.salesforce.com/h360 · Active across 4 companies',
                    },
                    {
                      slug: 'slack',
                      name: 'Enterprise Slack App',
                      meta: 'Socket Mode outbound · Dedicated app per company',
                    },
                    {
                      slug: 'snowflake',
                      name: 'Snowflake Analytics',
                      meta: 'https://sf-prod.snowflakecomputing.com · Active across 2 companies',
                    },
                    {
                      slug: 'fireflies',
                      name: 'Fireflies Meeting Notes',
                      meta: 'External SaaS connector · Pending security review',
                    },
                  ].map((item) => (
                    <ListRow
                      key={item.slug}
                      title={item.name}
                      meta={item.meta}
                      trailing={
                        <div style={{ minWidth: 190 }}>
                          <Select
                            value={connectorPolicies[item.slug]}
                            onChange={(val) =>
                              setConnectorPolicies((prev) => ({ ...prev, [item.slug]: val }))
                            }
                            options={[
                              { value: 'read_and_approved_writes', label: 'Read + approved writes' },
                              { value: 'enterprise_only', label: 'Allowed (Enterprise app)' },
                              { value: 'read_only', label: 'Read only' },
                              { value: 'blocked', label: 'Blocked' },
                            ]}
                          />
                        </div>
                      }
                    />
                  ))}
                </Card>
              </div>
            ) : null}

            {/* ============================================================
                SCREEN 4: COMPANY SLACK APP (/settings/slack)
               ============================================================ */}
            {currentScreen === 'slack' ? (
              <div className="studio-stack-lg">
                <PageHead
                  breadcrumb={
                    <Breadcrumb
                      items={[
                        { label: 'Revenue Leadership' },
                        { label: 'Company Slack app' },
                      ]}
                    />
                  }
                  eyebrow="Dedicated per-company Slack app · Socket Mode"
                  title="Company Slack app"
                  sentence="Connect one IT-approved Slack app for Revenue Leadership and route channels to specialist agents."
                  actions={
                    <SegmentedControl
                      size="sm"
                      label="Slack setup mode"
                      value={slackMode}
                      onChange={(val) => setSlackMode(val as 'setup' | 'connected')}
                      options={[
                        { value: 'setup', label: 'Setup wizard' },
                        { value: 'connected', label: 'Connected' },
                      ]}
                    />
                  }
                />

                <Banner
                  tone="info"
                  compact
                  title="Org policy enforced"
                  body="Linked users only, external Slack Connect channels blocked, and per-user Salesforce OBO permissions required."
                />

                {slackMode === 'setup' ? (
                  <div className="studio-stack-lg">
                    <Card>
                      <div className="studio-stack">
                        <div style={{ fontWeight: 600, fontSize: 14.5 }}>
                          Step 1: Choose transport and copy least-privilege manifest
                        </div>
                        <ReadinessChecklist
                          modes={SLACK_READINESS_MODES}
                          selectedModeId={slackTransportMode}
                          onSelectMode={setSlackTransportMode}
                        />
                        <div>
                          <div className="studio-label-cap">
                            Included minimal scopes (8 scopes, zero channel-wide history)
                          </div>
                          <div className="studio-row">
                            {[
                              'app_mentions:read',
                              'assistant:write',
                              'chat:write',
                              'im:history',
                              'im:read',
                              'reactions:write',
                              'users:read',
                              'users:read.email',
                            ].map((scope) => (
                              <Chip key={scope} label={scope} />
                            ))}
                          </div>
                        </div>
                        <div>
                          <div className="studio-label-cap">Slack app manifest JSON</div>
                          <CopyField
                            value={SLACK_MANIFEST_JSON}
                            label="Copy dedicated Slack app manifest JSON (Socket Mode enabled)"
                          />
                        </div>
                      </div>
                    </Card>

                    <Card>
                      <div className="studio-stack">
                        <div style={{ fontWeight: 600, fontSize: 14.5 }}>
                          Step 2: Paste Socket Mode and Bot credentials
                        </div>
                        <div className="studio-grid-2">
                          <Input
                            label="App-Level Token (xapp-)"
                            type="password"
                            mono
                            value={slackAppToken}
                            onChange={(e) => setSlackAppToken(e.target.value)}
                            hint="Requires connections:write scope for outbound Socket Mode."
                          />
                          <Input
                            label="Bot User OAuth Token (xoxb-)"
                            type="password"
                            mono
                            value={slackBotToken}
                            onChange={(e) => setSlackBotToken(e.target.value)}
                            hint="Encrypted immediately in AWS Secrets Manager and never shown again."
                          />
                        </div>
                        <div className="studio-row-between">
                          <span className="studio-muted">
                            Each company requires its own Slack App ID to preserve workspace
                            isolation.
                          </span>
                          <Button
                            variant="primary"
                            onClick={() => {
                              setSlackPaused(false);
                              setSlackMode('connected');
                              setSlackTestReceipt(
                                'Verified auth.test for @rev-leadership-assistant (App A08XYZ123). Socket Mode stream connected.',
                              );
                            }}
                          >
                            Verify and connect Slack
                          </Button>
                        </div>
                      </div>
                    </Card>
                  </div>
                ) : (
                  <div className="studio-stack-lg">
                    <Card>
                      <div className="studio-stack">
                        <div className="studio-row-between">
                          <div>
                            <div className="studio-row" style={{ gap: 8 }}>
                              <span style={{ fontWeight: 600, fontSize: 15 }}>
                                @rev-leadership-assistant
                              </span>
                              <StatusWord
                                status={slackPaused ? 'paused' : 'live'}
                                label={slackPaused ? 'Paused' : 'Connected'}
                                size="sm"
                              />
                              <Badge tone="neutral" size="sm">
                                Socket Mode (outbound)
                              </Badge>
                            </div>
                            <div className="studio-muted" style={{ marginTop: 4 }}>
                              Salesforce Enterprise Grid (E01ABC) · App ID: A08XYZ123 · Last
                              heartbeat 8s ago
                            </div>
                          </div>
                          <div className="studio-row">
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() =>
                                setSlackTestReceipt(
                                  'Sent private test DM to @stephan (U04ABCD12) via Socket Mode in 142 ms.',
                                )
                              }
                            >
                              Send test DM
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setSlackPaused((p) => !p)}
                            >
                              {slackPaused ? 'Resume app' : 'Pause app'}
                            </Button>
                          </div>
                        </div>

                        {slackTestReceipt ? (
                          <Receipt
                            sentence="Slack connection verified"
                            sub={slackTestReceipt}
                            agentColor="cobalt"
                            kind="applied"
                          />
                        ) : null}
                      </div>
                    </Card>

                    {/* Channel to Agent Routing */}
                    <Card padding="none">
                      <div
                        style={{
                          padding: '13px 20px',
                          borderBottom: '1px solid var(--sfnxt-line)',
                        }}
                      >
                        <GroupHeader
                          label="Channel to agent routing"
                          count={routes.length}
                        />
                      </div>

                      {routes.map((route) => (
                        <ListRow
                          key={route.id}
                          title={
                            <div className="studio-row" style={{ gap: 8 }}>
                              <span className="studio-mono" style={{ fontWeight: 600 }}>
                                {route.channel}
                              </span>
                              <span className="studio-muted">-&gt;</span>
                              <span>{route.agent}</span>
                            </div>
                          }
                          meta={`${route.privateChannel ? 'Private channel' : 'Public channel'} · Trigger: ${
                            route.trigger === 'mention' ? '@mention only' : 'All messages'
                          } · Caller OBO enforced`}
                          trailing={
                            <Button
                              variant="ghost"
                              size="xs"
                              icon={<Trash2 size={13} />}
                              onClick={() =>
                                setRoutes((prev) => prev.filter((r) => r.id !== route.id))
                              }
                            >
                              Remove
                            </Button>
                          }
                        />
                      ))}

                      {/* Live Add Route Form */}
                      <div
                        style={{
                          padding: 16,
                          borderTop: '1px solid var(--sfnxt-line)',
                          background: 'var(--sfnxt-soft)',
                        }}
                      >
                        <div className="studio-label-cap">Add channel route</div>
                        <div className="studio-grid-3" style={{ alignItems: 'end' }}>
                          <Input
                            label="Slack channel"
                            placeholder="#q4-renewals"
                            value={newChannelName}
                            onChange={(e) => setNewChannelName(e.target.value)}
                          />
                          <Select
                            label="Assigned agent"
                            value={newRouteAgent}
                            onChange={setNewRouteAgent}
                            options={[
                              { value: 'Revenue Ops Agent', label: 'Revenue Ops Agent' },
                              { value: 'Deal Desk Agent', label: 'Deal Desk Agent' },
                              { value: 'Chief of Staff', label: 'Chief of Staff' },
                              { value: 'Support Triage Agent', label: 'Support Triage Agent' },
                            ]}
                          />
                          <div className="studio-row" style={{ alignItems: 'flex-end' }}>
                            <div style={{ flex: 1 }}>
                              <Select
                                label="Trigger"
                                value={newRouteTrigger}
                                onChange={(val) =>
                                  setNewRouteTrigger(val as 'mention' | 'all')
                                }
                                options={[
                                  { value: 'mention', label: '@mention only' },
                                  { value: 'all', label: 'All messages' },
                                ]}
                              />
                            </div>
                            <Button
                              variant="primary"
                              size="sm"
                              icon={<Plus size={14} />}
                              onClick={handleAddRoute}
                              disabled={!newChannelName.trim()}
                            >
                              Add route
                            </Button>
                          </div>
                        </div>
                      </div>
                    </Card>

                    {/* Disconnect Safe-First Confirm */}
                    <Card>
                      {!slackDisconnectConfirm ? (
                        <div className="studio-row-between">
                          <div>
                            <div style={{ fontWeight: 600, fontSize: 14 }}>
                              Disconnect company Slack app
                            </div>
                            <div className="studio-muted">
                              Stops Socket Mode delivery and unlinks member Slack handles for this
                              company.
                            </div>
                          </div>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => setSlackDisconnectConfirm(true)}
                          >
                            Disconnect Slack
                          </Button>
                        </div>
                      ) : (
                        <InlineConfirm
                          question="Disconnect @rev-leadership-assistant from Revenue Leadership?"
                          sentence="All channel routes will pause immediately and users will need to re-link after reconnecting."
                          safeLabel="Keep connected"
                          actionLabel="Disconnect app"
                          risk
                          onSafe={() => setSlackDisconnectConfirm(false)}
                          onAction={() => {
                            setSlackDisconnectConfirm(false);
                            setSlackMode('setup');
                          }}
                        />
                      )}
                    </Card>
                  </div>
                )}
              </div>
            ) : null}

            {/* ============================================================
                SCREEN 5: END-USER CONNECT ACCOUNTS (/connect)
               ============================================================ */}
            {currentScreen === 'connect' ? (
              <div className="studio-stack-lg">
                <PageHead
                  breadcrumb={
                    <Breadcrumb
                      items={[{ label: 'Profile' }, { label: 'Connect accounts' }]}
                    />
                  }
                  eyebrow="Personal On-Behalf-Of (OBO) authorization"
                  title="Connect your accounts"
                  sentence="Link your Salesforce, Slack, Google Workspace, and Calendar accounts so agents work with your real permissions."
                  actions={
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => setConnectModalOpen(true)}
                    >
                      Preview first-login modal
                    </Button>
                  }
                />

                <Card padding="none">
                  <div style={{ padding: '13px 20px', borderBottom: '1px solid var(--sfnxt-line)' }}>
                    <GroupHeader
                      label="Your connected accounts"
                      count={connectedCount}
                      actions={
                        <span className="studio-muted">
                          {connectedCount} of 4 connected
                        </span>
                      }
                    />
                  </div>

                  {[
                    {
                      key: 'salesforce',
                      initials: 'SF',
                      color: 'cobalt' as const,
                      name: 'Personal Salesforce OAuth (Headless 360)',
                      scope:
                        'Read access to the exact Salesforce records you can view. Record writes always ask for your approval first.',
                      account: 'alex.rivera@salesforce.com · OBO enforced',
                    },
                    {
                      key: 'slack',
                      initials: 'SL',
                      color: 'plum' as const,
                      name: 'Slack identity link',
                      scope:
                        'Lets you DM @rev-leadership-assistant and receive private scheduled executive briefings.',
                      account: '@stephan in Salesforce Enterprise Grid',
                    },
                    {
                      key: 'google',
                      initials: 'GW',
                      color: 'forest' as const,
                      name: 'Google Workspace (Drive and Docs)',
                      scope:
                        'Read-only grounding for customer account plans and quarterly review decks you can open.',
                      account: 'alex.rivera@salesforce.com · Drive read-only',
                    },
                    {
                      key: 'calendar',
                      initials: 'CA',
                      color: 'sun' as const,
                      name: 'Calendar',
                      scope:
                        'Reads upcoming customer calls to prepare 10-minute pre-meeting Salesforce account briefs.',
                      account: 'Primary work calendar · Read-only',
                    },
                  ].map((item) => {
                    const isLinked = connections[item.key];
                    return (
                      <ListRow
                        key={item.key}
                        leading={
                          <AgentPicture
                            initials={item.initials}
                            name={item.name}
                            color={item.color}
                            size={34}
                            status={isLinked ? 'live' : 'paused'}
                          />
                        }
                        title={item.name}
                        meta={
                          <div className="studio-stack-sm" style={{ gap: 3 }}>
                            <span>{item.scope}</span>
                            <span className="studio-mono" style={{ fontSize: 11.5 }}>
                              {isLinked ? item.account : 'Not connected'}
                            </span>
                          </div>
                        }
                        trailing={
                          <div className="studio-row">
                            <StatusWord
                              status={isLinked ? 'live' : 'paused'}
                              label={isLinked ? 'Connected' : 'Not linked'}
                              size="sm"
                            />
                            <Button
                              variant={isLinked ? 'secondary' : 'primary'}
                              size="xs"
                              onClick={() => toggleConnection(item.key)}
                            >
                              {isLinked ? 'Disconnect' : 'Connect'}
                            </Button>
                          </div>
                        }
                      />
                    );
                  })}
                </Card>

                <Banner
                  tone="neutral"
                  title="Privacy and organization audit"
                  body="Agents act on your behalf using your permissions. Every query, write approval, and Slack reply is recorded in the organization audit log."
                />

                <Dialog
                  open={connectModalOpen}
                  onOpenChange={setConnectModalOpen}
                  title="Connect your accounts"
                  description="Link Salesforce and Slack so agents can work with your permissions and reach you privately."
                  footer={
                    <>
                      <Button variant="ghost" onClick={() => setConnectModalOpen(false)}>
                        Skip for now
                      </Button>
                      <Button variant="primary" onClick={() => setConnectModalOpen(false)}>
                        {connections.salesforce && connections.slack
                          ? 'Go to workspace'
                          : 'Continue'}
                      </Button>
                    </>
                  }
                >
                  <div className="studio-stack">
                    <div className="studio-surface-box studio-row-between">
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 13.5 }}>1. Salesforce OAuth</div>
                        <div className="studio-muted">
                          Read access to your visible records; writes always ask you first.
                        </div>
                      </div>
                      <Button
                        variant={connections.salesforce ? 'secondary' : 'primary'}
                        size="sm"
                        onClick={() => toggleConnection('salesforce')}
                      >
                        {connections.salesforce ? 'Connected' : 'Connect Salesforce'}
                      </Button>
                    </div>
                    <div className="studio-surface-box studio-row-between">
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 13.5 }}>2. Slack identity</div>
                        <div className="studio-muted">
                          Verify @stephan to message @rev-leadership-assistant in DM.
                        </div>
                      </div>
                      <Button
                        variant={connections.slack ? 'secondary' : 'primary'}
                        size="sm"
                        onClick={() => toggleConnection('slack')}
                      >
                        {connections.slack ? 'Linked' : 'Link Slack'}
                      </Button>
                    </div>
                  </div>
                </Dialog>
              </div>
            ) : null}

            {/* ============================================================
                SCREEN 6: ORG AUDIT & FORENSICS (/settings/audit)
               ============================================================ */}
            {currentScreen === 'audit' ? (
              <div className="studio-stack-lg">
                <PageHead
                  breadcrumb={
                    <Breadcrumb
                      items={[{ label: 'Org admin' }, { label: 'Organization audit log' }]}
                    />
                  }
                  eyebrow="Immutable governance trail · All companies"
                  title="Organization audit log"
                  sentence="Inspect who triggered which agent, what Salesforce data was accessed, and whether telemetry reached the governance sink."
                  actions={
                    <div className="studio-row">
                      <Button
                        variant="secondary"
                        size="sm"
                        icon={<Download size={13} />}
                        onClick={() =>
                          setExportFeedback(
                            `Exported ${filteredAuditEvents.length} audit events to CSV. Export action logged as evt_export_csv.`,
                          )
                        }
                      >
                        Export CSV
                      </Button>
                      <Button
                        variant="primary"
                        size="sm"
                        icon={<KeyRound size={13} />}
                        onClick={() =>
                          setExportFeedback(
                            `Forwarded ${filteredAuditEvents.length} events to SIEM webhook (HTTP 202 Accepted).`,
                          )
                        }
                      >
                        Send to SIEM
                      </Button>
                    </div>
                  }
                />

                {exportFeedback ? (
                  <Receipt
                    sentence="Audit export completed"
                    sub={exportFeedback}
                    agentColor="forest"
                    kind="applied"
                  />
                ) : null}

                <div className="studio-row-between">
                  <div style={{ flex: '1 1 280px' }}>
                    <SearchField
                      value={auditSearch}
                      onChange={setAuditSearch}
                      placeholder="Filter by email, tool, company, or trace ID"
                    />
                  </div>
                  <SegmentedControl
                    size="sm"
                    label="Event category"
                    value={auditCategory}
                    onChange={setAuditCategory}
                    options={[
                      { value: 'all', label: 'All' },
                      { value: 'read', label: 'Reads' },
                      { value: 'write', label: 'Writes' },
                      { value: 'blocked', label: 'Blocked' },
                      { value: 'admin', label: 'Admin' },
                    ]}
                  />
                </div>

                <Card padding="none">
                  <div style={{ padding: '13px 20px', borderBottom: '1px solid var(--sfnxt-line)' }}>
                    <GroupHeader
                      label="Audit events (click any row to open forensics drawer)"
                      count={filteredAuditEvents.length}
                    />
                  </div>
                  {filteredAuditEvents.map((evt) => (
                    <ListRow
                      key={evt.id}
                      onClick={() => setSelectedEvent(evt)}
                      selected={selectedEvent?.id === evt.id}
                      accentColor={
                        evt.category === 'blocked'
                          ? 'tomato'
                          : evt.category === 'write'
                            ? 'plum'
                            : evt.category === 'admin'
                              ? 'sun'
                              : 'cobalt'
                      }
                      title={
                        <div className="studio-row" style={{ gap: 8 }}>
                          <span className="studio-mono" style={{ fontWeight: 600 }}>
                            {evt.tool}
                          </span>
                          <Badge
                            size="sm"
                            tone={
                              evt.category === 'blocked'
                                ? 'risk'
                                : evt.category === 'write'
                                  ? 'info'
                                  : evt.category === 'admin'
                                    ? 'warning'
                                    : 'neutral'
                            }
                          >
                            {evt.category === 'blocked'
                              ? 'Blocked'
                              : evt.category === 'write'
                                ? 'Write · Approved'
                                : evt.category === 'admin'
                                  ? 'Admin'
                                  : 'Read'}
                          </Badge>
                        </div>
                      }
                      meta={
                        <div className="studio-stack-sm" style={{ gap: 3 }}>
                          <span>{evt.summary}</span>
                          <span className="studio-mono" style={{ fontSize: 11.5 }}>
                            {evt.timestamp} · {evt.agent} (on behalf of {evt.human}) ·{' '}
                            {evt.company}
                          </span>
                        </div>
                      }
                      trailing={
                        <div className="studio-row">
                          <Chip label={evt.origin} />
                          <StatusWord
                            status={evt.governanceStatus === 'Exported' ? 'live' : 'waiting'}
                            label={evt.governanceStatus}
                            size="sm"
                          />
                        </div>
                      }
                    />
                  ))}
                </Card>

                {/* Forensics Slide-Over Drawer */}
                <Sheet
                  open={Boolean(selectedEvent)}
                  onOpenChange={(open) => {
                    if (!open) setSelectedEvent(null);
                  }}
                  side="right"
                  title="Event forensics"
                  description={
                    selectedEvent
                      ? `${selectedEvent.tool} · ${selectedEvent.timestamp}`
                      : undefined
                  }
                  footer={
                    <>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          if (selectedEvent) {
                            setExportFeedback(
                              `Exported forensics bundle for ${selectedEvent.traceId} to SIEM.`,
                            );
                          }
                          setSelectedEvent(null);
                        }}
                      >
                        Export to SIEM
                      </Button>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => setSelectedEvent(null)}
                      >
                        Done
                      </Button>
                    </>
                  }
                >
                  {selectedEvent ? (
                    <div className="studio-stack">
                      <KeyValueList
                        density="compact"
                        items={[
                          { label: 'Event ID', value: selectedEvent.id, mono: true },
                          { label: 'Responsible human', value: `${selectedEvent.human} (${selectedEvent.email})` },
                          { label: 'Agent', value: selectedEvent.agent },
                          { label: 'Company', value: selectedEvent.company },
                          { label: 'Origin', value: selectedEvent.origin },
                          { label: 'Source IP', value: selectedEvent.ipAddress, mono: true },
                          { label: 'Session ID', value: selectedEvent.sessionId, mono: true },
                          {
                            label: 'Governance sink',
                            value: (
                              <StatusWord
                                status={
                                  selectedEvent.governanceStatus === 'Exported'
                                    ? 'live'
                                    : 'waiting'
                                }
                                label={selectedEvent.governanceStatus}
                                size="sm"
                              />
                            ),
                          },
                        ]}
                      />

                      <div>
                        <div className="studio-label-cap">Governance trace ID</div>
                        <CopyField value={selectedEvent.traceId} />
                      </div>

                      <div>
                        <div className="studio-label-cap">Sanitized payload diff</div>
                        <pre className="studio-json-pre">
                          <code>{selectedEvent.payloadDiff}</code>
                        </pre>
                      </div>

                      <Checkbox
                        checked={true}
                        onChange={() => undefined}
                        disabled
                        label="Secrets and OAuth tokens stripped prior to storage"
                      />
                    </div>
                  ) : null}
                </Sheet>
              </div>
            ) : null}
          </SettingsLayout>
        </div>
      </div>
    </div>
  );
}
