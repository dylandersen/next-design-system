import { DesignSystemProvider } from '../tokens';
import { CommandPalette, Drawer } from './AdvancedOverlays';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import {
  Badge,
  Banner,
  Breadcrumb,
  Button,
  Card,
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
} from './index';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('Button', () => {
  it('renders variants and triggers click handler when enabled', () => {
    const onClick = vi.fn();
    render(
      <Button variant="cta" size="lg" pressed onClick={onClick}>
        Publish policy
      </Button>,
    );

    const button = screen.getByRole('button', { name: 'Publish policy' });
    expect(button).toHaveClass('sf-btn');
    expect(button).toHaveAttribute('data-variant', 'cta');
    expect(button).toHaveAttribute('data-size', 'lg');
    expect(button).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('uses aria-disabled and title without blocking keyboard focus when reason is set', () => {
    const onClick = vi.fn();
    render(
      <Button
        variant="primary"
        reason="Requires Security Admin approval"
        onClick={onClick}
      >
        Enable SCIM
      </Button>,
    );

    const button = screen.getByRole('button', { name: 'Enable SCIM' });
    expect(button).not.toBeDisabled();
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).toHaveAttribute('title', 'Requires Security Admin approval');

    button.focus();
    expect(document.activeElement).toBe(button);

    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('sets aria-busy and suppresses clicks while loading', () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Saving
      </Button>,
    );

    const button = screen.getByRole('button', { name: 'Saving' });
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(button).toHaveAttribute('aria-disabled', 'true');

    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe('Badge, Count, OperatorLockedBadge, KeyCap', () => {
  it('renders badges, clamped counts, operator lock pill, and keycaps', () => {
    render(
      <div>
        <Badge tone="success" dot>
          Verified
        </Badge>
        <Count value={142} max={99} tone="risk" />
        <OperatorLockedBadge
          owner="Security team"
          reason="Enforced across production orgs"
        />
        <KeyCap keys={['⌘', 'K']} />
      </div>,
    );

    const verifiedLabel = screen.getByText('Verified');
    expect(verifiedLabel).toBeInTheDocument();
    expect(verifiedLabel.parentElement).toHaveClass('sf-badge');

    const countEl = screen.getByText('99+');
    expect(countEl).toBeInTheDocument();
    expect(countEl).toHaveClass('sf-count');

    const lockedPill = screen.getByTitle('Enforced across production orgs');
    expect(lockedPill).toHaveClass('sf-badge', 'sf-locked-badge');
    expect(lockedPill).toHaveTextContent('Locked by Security team');

    expect(screen.getByText('⌘').tagName).toBe('KBD');
    expect(screen.getByText('⌘')).toHaveClass('sf-keycap');
    expect(screen.getByText('K').tagName).toBe('KBD');
  });
});

describe('Field, Input, Textarea, CopyField', () => {
  it('connects labels, hints, and error messages accessibly', () => {
    render(
      <div>
        <Field id="custom-field" label="Workspace slug" hint="Lowercase alphanumeric only.">
          <input id="custom-field" />
        </Field>
        <Input
          label="SCIM endpoint"
          hint="Paste the provisioning URL from your identity provider."
          error="Endpoint must use HTTPS"
          required
          mono
        />
        <Textarea label="Allowed domains" hint="One domain per line." />
      </div>,
    );

    const customInput = screen.getByLabelText('Workspace slug');
    expect(customInput.closest('.sf-field')).not.toBeNull();
    expect(screen.getByText('Lowercase alphanumeric only.')).toHaveClass('sf-field-hint');

    const input = screen.getByLabelText(/SCIM endpoint/);
    expect(input).toHaveClass('sf-input');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    const errorEl = screen.getByRole('alert');
    expect(errorEl).toHaveTextContent('Endpoint must use HTTPS');
    expect(input).toHaveAttribute('aria-describedby', errorEl.id);

    const textarea = screen.getByLabelText('Allowed domains');
    expect(textarea).toHaveClass('sf-textarea');
    expect(textarea).toHaveAttribute('aria-describedby', `${textarea.id}-hint`);
  });

  it('copies value to clipboard and shows Copied feedback for 1.8s', async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    render(<CopyField value="sfnxt_live_98a7c4" label="sfnxt_live_98a7c4" />);

    const copyButton = screen.getByRole('button', {
      name: 'Copy sfnxt_live_98a7c4',
    });
    expect(copyButton).toHaveClass('sf-copy-btn');

    await act(async () => {
      fireEvent.click(copyButton);
    });

    expect(writeText).toHaveBeenCalledWith('sfnxt_live_98a7c4');
    expect(screen.getByText('Copied')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1800);
    });

    expect(screen.getByText('Copy')).toBeInTheDocument();
  });
});

describe('Controls', () => {
  it('toggles Switch when unlocked and blocks changes when operator-locked', () => {
    const onToggle = vi.fn();
    const onLockedToggle = vi.fn();

    render(
      <div>
        <Switch
          checked={false}
          onChange={onToggle}
          label="Allow external Slack channels"
        />
        <Switch
          checked={true}
          onChange={onLockedToggle}
          label="Require SSO for all members"
          locked
          lockedReason="Managed by corporate identity policy"
        />
      </div>,
    );

    const unlocked = screen.getByRole('switch', {
      name: 'Allow external Slack channels',
    });
    expect(unlocked).toHaveClass('sf-switch');
    expect(unlocked).toHaveAttribute('aria-checked', 'false');
    fireEvent.click(unlocked);
    expect(onToggle).toHaveBeenCalledWith(true);

    const locked = screen.getByRole('switch', {
      name: 'Require SSO for all members',
    });
    expect(locked).toHaveAttribute('aria-checked', 'true');
    expect(locked).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByText('Locked by Instance operator')).toBeInTheDocument();

    fireEvent.click(locked);
    expect(onLockedToggle).not.toHaveBeenCalled();
  });

  it('supports Checkbox, RadioGroup, SegmentedControl, and Select', () => {
    const onCheck = vi.fn();
    const onRadio = vi.fn();
    const onSegment = vi.fn();
    const onSelect = vi.fn();

    render(
      <div>
        <Checkbox
          checked={false}
          indeterminate
          label="Select all workspaces"
          onChange={onCheck}
        />
        <RadioGroup
          label="Routing mode"
          variant="cards"
          columns={2}
          value="auto"
          onChange={onRadio}
          options={[
            { value: 'auto', label: 'Automatic routing' },
            { value: 'manual', label: 'Manual approval' },
          ]}
        />
        <SegmentedControl
          label="View mode"
          value="list"
          onChange={onSegment}
          options={[
            { value: 'list', label: 'List' },
            { value: 'grid', label: 'Grid' },
          ]}
        />
        <Select
          label="Region"
          value="us-east"
          onChange={onSelect}
          options={[
            { value: 'us-east', label: 'US East', group: 'Americas' },
            { value: 'eu-west', label: 'EU West', group: 'Europe' },
          ]}
        />
      </div>,
    );

    const checkbox = screen.getByRole('checkbox', {
      name: 'Select all workspaces',
    });
    expect(checkbox).toHaveClass('sf-checkbox-input');
    expect(checkbox).toHaveAttribute('aria-checked', 'mixed');
    fireEvent.click(checkbox);
    expect(onCheck).toHaveBeenCalledWith(true);

    fireEvent.click(screen.getByLabelText('Manual approval'));
    expect(onRadio).toHaveBeenCalledWith('manual');

    const listSeg = screen.getByRole('radio', { name: 'List' });
    expect(listSeg).toHaveClass('sf-segmented-btn');
    fireEvent.keyDown(listSeg, { key: 'ArrowRight' });
    expect(onSegment).toHaveBeenCalledWith('grid');

    const select = screen.getByLabelText('Region');
    expect(select).toHaveClass('sf-select');
    fireEvent.change(select, { target: { value: 'eu-west' } });
    expect(onSelect).toHaveBeenCalledWith('eu-west');
  });
});

describe('Tabs', () => {
  it('supports selection and Left/Right arrow keyboard navigation skipping disabled tabs', () => {
    const onChange = vi.fn();
    render(
      <Tabs
        value="overview"
        onChange={onChange}
        tabs={[
          { id: 'overview', label: 'Overview', count: 4 },
          { id: 'policies', label: 'Policies', disabled: true },
          { id: 'audit', label: 'Audit log', count: 12 },
        ]}
      />,
    );

    const overviewTab = screen.getByRole('tab', { name: /Overview/ });
    const auditTab = screen.getByRole('tab', { name: /Audit log/ });

    expect(overviewTab).toHaveClass('sf-tab');
    expect(overviewTab).toHaveAttribute('aria-selected', 'true');
    expect(auditTab).toHaveAttribute('aria-selected', 'false');

    fireEvent.keyDown(overviewTab, { key: 'ArrowRight' });
    expect(onChange).toHaveBeenCalledWith('audit');
    expect(document.activeElement).toBe(auditTab);

    fireEvent.keyDown(auditTab, { key: 'ArrowLeft' });
    expect(onChange).toHaveBeenLastCalledWith('overview');
    expect(document.activeElement).toBe(overviewTab);
  });
});

describe('Card', () => {
  it('applies variant, padding, and agent ownership color attributes', () => {
    render(
      <Card variant="glass" padding="lg" agentColor="cobalt" data-testid="agent-card">
        Agent workspace summary
      </Card>,
    );

    const card = screen.getByTestId('agent-card');
    expect(card).toHaveClass('sf-card');
    expect(card).toHaveAttribute('data-variant', 'glass');
    expect(card).toHaveAttribute('data-padding', 'lg');
    expect(card).toHaveAttribute('data-agent-color', 'cobalt');
  });
});

describe('Overlay (Dialog, Sheet, Banner, Tooltip)', () => {
  it('opens Dialog and closes on Escape key and backdrop click', () => {
    const onOpenChange = vi.fn();
    render(
      <Dialog
        open={true}
        onOpenChange={onOpenChange}
        title="Rotate signing secret"
        description="Existing webhooks will stop verifying until updated."
      >
        <p>Dialog body content</p>
      </Dialog>,
    );

    const dialog = screen.getByRole('dialog', { name: 'Rotate signing secret' });
    expect(dialog).toHaveClass('sf-dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onOpenChange).toHaveBeenCalledWith(false);

    const backdrop = dialog.parentElement as HTMLElement;
    expect(backdrop).toHaveClass('sf-backdrop');
    fireEvent.click(backdrop);
    expect(onOpenChange).toHaveBeenCalledTimes(2);
  });

  it('opens Sheet and closes on Escape key', () => {
    const onOpenChange = vi.fn();
    render(
      <Sheet
        open={true}
        onOpenChange={onOpenChange}
        side="right"
        title="Event forensics"
      >
        <p>Trace payload</p>
      </Sheet>,
    );

    const sheet = screen.getByRole('dialog', { name: 'Event forensics' });
    expect(sheet).toHaveClass('sf-sheet');
    expect(sheet).toHaveAttribute('data-side', 'right');

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('renders Banner and Tooltip', () => {
    render(
      <div>
        <Banner
          tone="danger"
          title="Kill switch active"
          body="All autonomous runs are paused."
        />
        <Tooltip content="Open command menu" kbd={['⌘', 'K']}>
          <button type="button">Search</button>
        </Tooltip>
      </div>,
    );

    const alert = screen.getByRole('alert');
    expect(alert).toHaveClass('sf-banner');
    expect(alert).toHaveTextContent('Kill switch active');

    const tooltip = screen.getByRole('tooltip');
    expect(tooltip).toHaveClass('sf-tooltip');
    expect(tooltip).toHaveTextContent('Open command menu');
  });
});

describe('Breadcrumb & InlineConfirm', () => {
  it('renders breadcrumb hierarchy with current page and action callbacks', () => {
    const onOrgClick = vi.fn();
    render(
      <Breadcrumb
        items={[
          { label: 'Organization', onClick: onOrgClick },
          { label: 'Security', href: '#security' },
          { label: 'Audit log' },
        ]}
      />,
    );

    const nav = screen.getByRole('navigation', { name: 'Breadcrumb' });
    expect(nav).toHaveClass('sf-breadcrumb');

    fireEvent.click(screen.getByRole('button', { name: 'Organization' }));
    expect(onOrgClick).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Audit log')).toHaveAttribute('aria-current', 'page');
  });

  it('always renders the safe button first (left) before the consequential action button', () => {
    const onSafe = vi.fn();
    const onAction = vi.fn();

    render(
      <InlineConfirm
        question="Revoke Slack app credentials?"
        sentence="Connected channels will immediately stop receiving agent replies."
        safeLabel="Keep connected"
        actionLabel="Revoke credentials"
        onSafe={onSafe}
        onAction={onAction}
        risk
      />,
    );

    const region = screen.getByRole('region', {
      name: 'Revoke Slack app credentials?',
    });
    expect(region).toHaveClass('sf-inline-confirm');

    const buttons = within(region).getAllByRole('button');
    expect(buttons).toHaveLength(2);
    expect(buttons[0]).toHaveTextContent('Keep connected');
    expect(buttons[0]).toHaveAttribute('data-variant', 'secondary');
    expect(buttons[1]).toHaveTextContent('Revoke credentials');
    expect(buttons[1]).toHaveAttribute('data-variant', 'danger');

    fireEvent.click(buttons[0]);
    expect(onSafe).toHaveBeenCalledTimes(1);

    fireEvent.click(buttons[1]);
    expect(onAction).toHaveBeenCalledTimes(1);
  });
});

describe('Scoped dark-mode overlay portals', () => {
  it('inherits scoped dark-mode and skin attributes on Dialog, Sheet, Drawer, and CommandPalette portals', () => {
    render(
      <DesignSystemProvider scoped initialSkin="pa" initialMode="dark" initialPalette="salesforce">
        <Dialog open onOpenChange={() => undefined} title="Dark dialog">
          Body
        </Dialog>
        <Sheet open onOpenChange={() => undefined} title="Dark sheet">
          Sheet body
        </Sheet>
        <Drawer open onClose={() => undefined} title="Dark drawer">
          Drawer body
        </Drawer>
        <CommandPalette
          open
          onClose={() => undefined}
          items={[{ id: '1', label: 'Open Settings', group: 'Nav', onSelect: () => undefined }]}
        />
      </DesignSystemProvider>,
    );

    const portals = document.body.querySelectorAll('[data-sfnxt-portal="true"]');
    expect(portals.length).toBe(4);
    for (const portal of Array.from(portals)) {
      expect(portal).toHaveAttribute('data-sfnxt-scope', 'true');
      expect(portal).toHaveAttribute('data-skin', 'pa');
      expect(portal).toHaveAttribute('data-mode', 'dark');
      expect(portal).toHaveAttribute('data-theme', 'dark');
      expect(portal).toHaveAttribute('data-pal', 'salesforce');
    }
  });
});
