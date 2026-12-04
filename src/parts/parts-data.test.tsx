import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  ErrorPage,
  Pagination,
  Provenance,
  SourceError,
  Stat,
  Table,
  TableBar,
  Unavailable,
} from './index';
import { BarChart, ChartFrame, Donut, LineChart, Sparkline, Waterfall } from '../charts';
import {
  AutoHeightFrame,
  Grid,
  Page,
  Stack,
} from '../layout';
import {
  Board,
  ChangeReview,
  DraftCard,
  ExchangeInspector,
  SchemaForm,
} from '../patterns';

describe('Data Honesty, Table Stack, Charts, Layout & Agentic Patterns', () => {
  it('never renders a failed or unavailable Stat as 0', () => {
    const onRetry = vi.fn();
    render(
      <>
        <Stat label="CSAT" state="unavailable" unavailableReason="Paused" />
        <Stat label="SLA" state="error" errorSource="Slack" onRetry={onRetry} />
        <Provenance provenance={{ origin: 'stale', source: 'Salesforce', asOf: '2h ago' }} />
        <Unavailable reason="No scope" />
        <SourceError source="Okta" onRetry={onRetry} />
      </>,
    );
    expect(screen.getByText('Paused')).toBeInTheDocument();
    expect(screen.getByText('Could not reach Slack.')).toBeInTheDocument();
    expect(screen.getByText('Stale')).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: 'Retry' })[0]);
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('supports sorting, selection, bulk TableBar, and Pagination', () => {
    const onSelect = vi.fn();
    const onPage = vi.fn();
    render(
      <>
        <TableBar selectedCount={1} onClear={() => undefined} actions={<button type="button">Pause</button>} />
        <Table
          selectable
          selectedIds={['1']}
          onSelectionChange={onSelect}
          rows={[
            { id: '1', name: 'Bravo', runs: 10 },
            { id: '2', name: 'Alpha', runs: 40 },
          ]}
          columns={[
            { id: 'name', header: 'Name', sortable: true, sortValue: (r) => r.name, accessor: (r) => r.name },
            { id: 'runs', header: 'Runs', sortable: true, sortValue: (r) => r.runs, accessor: (r) => r.runs },
          ]}
        />
        <Pagination page={1} totalPages={3} onPageChange={onPage} />
      </>,
    );
    expect(screen.getByText('1 selected')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Name' }));
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(onPage).toHaveBeenCalledWith(2);
  });

  it('renders all Chart primitives and respects ChartFrame states', () => {
    render(
      <>
        <ChartFrame title="Bars">
          <BarChart data={[{ label: 'A', value: 10 }, { label: 'B', value: 20 }]} />
        </ChartFrame>
        <ChartFrame title="Lines">
          <LineChart labels={['Mon', 'Tue']} series={[{ name: 'p50', values: [1, 2] }]} />
        </ChartFrame>
        <ChartFrame title="Donut">
          <Donut slices={[{ label: 'Auto', value: 5 }]} centerValue="5" />
        </ChartFrame>
        <ChartFrame title="Waterfall">
          <Waterfall spans={[{ id: '1', label: 'sf.query', startMs: 0, durationMs: 120 }]} />
        </ChartFrame>
        <Sparkline values={[1, 3, 2, 5]} />
        <ChartFrame title="Broken" state="error" errorSource="Telemetry">
          <div>hidden</div>
        </ChartFrame>
      </>,
    );
    expect(screen.getByText('Could not reach Telemetry.')).toBeInTheDocument();
    expect(screen.queryByText('hidden')).not.toBeInTheDocument();
  });

  it('renders Layout embedded profile, ErrorPage, ChangeReview, DraftCard, ExchangeInspector, SchemaForm, and Board', () => {
    const onApprove = vi.fn();
    const onSchemaSubmit = vi.fn();
    render(
      <Page embedded>
        <AutoHeightFrame title="Embedded app">
          <Stack gap="md">
            <Grid cols="main-aside">
              <ErrorPage title="Token expired" reason="Reconnect org." code="ERR_401" />
              <Board columns={[{ id: 'q', title: 'Queued', items: [{ id: 'W-1', title: 'Audit' }] }]} />
            </Grid>
            <ChangeReview
              title="CRM update"
              recordLabel="OPP-1"
              changes={[{ field: 'Stage', before: 'Open', after: 'Closed' }]}
              onDecline={() => undefined}
              onApprove={onApprove}
            />
            <DraftCard
              channel="Slack"
              recipient="#deals"
              subject="Update"
              initialBody="Ready to ship."
              onDiscard={() => undefined}
              onSend={() => undefined}
            />
            <ExchangeInspector
              method="POST"
              endpoint="/mcp/tool"
              statusCode={200}
              durationMs={45}
              requestPayload={{ ok: true }}
              responsePayload={{ id: '1' }}
            />
            <SchemaForm
              schema={{
                title: 'Tool input',
                properties: { accountId: { type: 'string', default: '001A' } },
              }}
              onSubmit={onSchemaSubmit}
            />
          </Stack>
        </AutoHeightFrame>
      </Page>,
    );
    const applyBtn = screen.getByRole('button', { name: 'Apply changes' });
    expect(applyBtn).toHaveAttribute('data-agent-confirm');
    fireEvent.click(applyBtn);
    expect(onApprove).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: 'Run tool' }));
    expect(onSchemaSubmit).toHaveBeenCalledWith({ accountId: '001A' });
  });
});
