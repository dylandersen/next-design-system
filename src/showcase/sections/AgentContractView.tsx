import contractJson from '../../../contract/contract.json';
import contrastReport from '../../../generated/contrast-report.json';
import manifestJson from '../../../generated/manifest.json';
import { Grid, Stack } from '../../layout';
import { Badge } from '../../primitives';
import { Callout, CommandLine, Stat, Table } from '../../parts';
import { TaskCard, ToolStep, TurnStatusPill } from '../../patterns';
import { Specimen } from '../Specimen';

export function AgentContractView() {
  const contrastRows = contrastReport.results.map((r) => {
    const minRatio = Math.min(...r.checks.map((c) => c.ratio));
    const allPass = r.checks.every((c) => c.pass);
    return {
      id: `${r.skin}-${r.mode}`,
      skin: r.skin,
      mode: r.mode,
      checks: `${r.checks.filter((c) => c.pass).length}/${r.checks.length}`,
      minRatio: `${minRatio.toFixed(2)}:1`,
      status: allPass ? 'PASS' : 'FAIL',
    };
  });

  return (
    <div className="studio-section">
      <div className="studio-section-head">
        <div>
          <h1 className="studio-section-title">Contract, CLI, WCAG contrast, and agent guardrails</h1>
          <p className="studio-section-sub">
            Machine-readable contract.json, W3C tokens.json, llms.txt, automated WCAG AA contrast
            verification across all 6 skins, and the sfnxt CLI.
          </p>
        </div>
      </div>

      <Grid cols={4} gap="md">
        <Stat label="Exported components" value={contractJson.counts.components} />
        <Stat label="Contract tokens" value={contractJson.counts.tokens} />
        <Stat label="Contract classes" value={contractJson.counts.classes} />
        <Stat
          label="WCAG AA checks"
          value={`${contrastReport.totalChecks - contrastReport.failures}/${contrastReport.totalChecks}`}
          delta="6 skins x 2 modes"
          deltaTone="positive"
        />
      </Grid>

      <Specimen
        title="Automated WCAG 2.x contrast audit"
        source="scripts/check-contrast.mjs"
        description="Computed luminance contrast ratios across primary ink, secondary ink, muted ink, primary buttons, and navigation rails for every skin in light and dark mode."
      >
        <Table
          caption="WCAG AA contrast audit across all skins"
          rows={contrastRows}
          columns={[
            { id: 'skin', header: 'Skin', accessor: (r) => <strong>{r.skin}</strong> },
            { id: 'mode', header: 'Mode', accessor: (r) => r.mode },
            { id: 'checks', header: 'Checks passed', accessor: (r) => r.checks },
            { id: 'min', header: 'Lowest ratio', align: 'right', accessor: (r) => <code>{r.minRatio}</code> },
            {
              id: 'status',
              header: 'Result',
              accessor: (r) => <Badge tone={r.status === 'PASS' ? 'success' : 'risk'}>{r.status}</Badge>,
            },
          ]}
        />
      </Specimen>

      <Specimen
        title="CLI & Agent consumption (`sfnxt`)"
        source="cli/sfnxt.mjs"
        description="Zero-dependency CLI for humans and AI coding agents. Reads generated/manifest.json and contract/contract.json directly."
      >
        <Stack gap="sm">
          <CommandLine command="npx sfnxt list --card" />
          <CommandLine command='npx sfnxt search "approval"' />
          <CommandLine command="npx sfnxt info Combobox --json" />
          <CommandLine command="npx sfnxt lint src --strict" />
          <CommandLine command="npx sfnxt doctor src" />
          <CommandLine command="npx sfnxt contrast" />
        </Stack>
      </Specimen>

      <Specimen
        title="Not in the kit (explicit anti-hallucination guardrails)"
        source="generated/llms.txt"
        description="Published in manifest.json and llms.txt so agents compose from existing primitives instead of inventing imports."
      >
        <Stack gap="sm">
          {manifestJson.notInKit.map((item) => (
            <Callout key={item.need} tone="info" title={item.need}>
              {item.guidance}
            </Callout>
          ))}
        </Stack>
      </Specimen>
      <Specimen
        title="Standalone agent execution parts (TurnStatusPill, ToolStep, TaskCard)"
        source="src/patterns/ChatStates.tsx · src/patterns/WorkPatterns.tsx"
        description="Individual turn status pills, tool call traces, and board task cards usable outside full chat or Kanban composites."
        code={`<TurnStatusPill status="running" label="Executing tool plan" />
<ToolStep item={{ id: 't1', tool: 'sfnxt.contrast', summary: '60/60 WCAG AA checks passed', status: 'done', durationMs: 42 }} />
<TaskCard item={{ id: 'DS-145', title: 'Publish @salesforce/next-design-system to EMU', priority: 'high' }} />`}
      >
        <Stack gap="sm">
          <div className="studio-row">
            <TurnStatusPill status="running" label="Executing tool plan" />
            <TurnStatusPill status="waiting" label="Awaiting confirmation" />
            <TurnStatusPill status="live" label="Verified" />
          </div>
          <ToolStep
            item={{
              id: 't1',
              tool: 'sfnxt.contrast',
              summary: '60/60 WCAG AA checks passed across 6 skins',
              status: 'done',
              durationMs: 42,
            }}
          />
          <ToolStep
            item={{
              id: 't2',
              tool: 'git.push',
              summary: 'Mirroring main to salesforce-emu and personal-mirror',
              status: 'running',
            }}
          />
          <TaskCard
            item={{
              id: 'DS-145',
              title: 'Consume @salesforce/next-design-system from GitHub EMU',
              priority: 'high',
              dueDate: 'Today',
              dueStatus: 'soon',
              owner: { initials: 'SG', color: 'cobalt', name: 'Alex Rivera' },
            }}
          />
        </Stack>
      </Specimen>
    </div>
  );
}