import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  Button,
  Combobox,
  ConfirmDialog,
  DatePicker,
  ErrorSummary,
  Loading,
  Meter,
  NumberInput,
  ToastProvider,
  useToast,
  WordReveal,
} from './index';

describe('Advanced Primitives & Safety Contracts', () => {
  it('renders runtime data-agent-* safety attributes on Button', () => {
    render(
      <Button agentConfirm="Revoke 3 tokens" agentSecret agentHidden>
        Revoke
      </Button>,
    );
    const btn = screen.getByRole('button', { name: 'Revoke' });
    expect(btn).toHaveAttribute('data-agent-confirm', 'Revoke 3 tokens');
    expect(btn).toHaveAttribute('data-agent-secret', 'true');
    expect(btn).toHaveAttribute('data-agent-hidden', 'true');
  });

  it('filters options and selects values in Combobox', () => {
    const onChange = vi.fn();
    render(
      <Combobox
        label="Systems"
        value=""
        onChange={onChange}
        options={[
          { value: 'sf', label: 'Salesforce Production' },
          { value: 'slack', label: 'Slack Grid' },
        ]}
      />,
    );
    fireEvent.click(screen.getByRole('combobox', { name: 'Systems' }));
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search Systems' }), {
      target: { value: 'slack' },
    });
    expect(screen.queryByText('Salesforce Production')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('option', { name: 'Slack Grid' }));
    expect(onChange).toHaveBeenCalledWith('slack');
  });

  it('picks quick date in DatePicker and binds ISO value', () => {
    const onChange = vi.fn();
    render(<DatePicker label="Deadline" value="" name="due" onChange={onChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'Deadline' }));
    fireEvent.click(screen.getByRole('button', { name: 'Today' }));
    expect(onChange).toHaveBeenCalledWith(expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/));
  });

  it('requires exact phrase match in ConfirmDialog high-stakes tier', async () => {
    const onConfirm = vi.fn();
    render(
      <ConfirmDialog
        open
        onClose={() => undefined}
        title="Revoke 14 tokens"
        description="Irreversible action"
        confirmLabel="Revoke now"
        requirePhrase="REVOKE 14"
        onConfirm={onConfirm}
      />,
    );
    const confirmBtn = screen.getByRole('button', { name: 'Revoke now' });
    expect(confirmBtn).toBeDisabled();
    fireEvent.change(screen.getByPlaceholderText('REVOKE 14'), { target: { value: 'REVOKE 14' } });
    expect(confirmBtn).not.toBeDisabled();
    fireEvent.click(confirmBtn);
    await waitFor(() => expect(onConfirm).toHaveBeenCalledTimes(1));
  });

  it('enforces the 300ms / 2s / >2s Loading timing ladder', () => {
    const { container, rerender } = render(<Loading elapsedMs={150} />);
    expect(container).toBeEmptyDOMElement();

    rerender(<Loading elapsedMs={900} layout="known" />);
    expect(screen.getByRole('status')).toBeInTheDocument();

    rerender(<Loading elapsedMs={2500} />);
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('renders ErrorSummary alert, Meter thresholds, NumberInput clamping, Toast Undo, and WordReveal', () => {
    const onNum = vi.fn();
    function ToastDemo() {
      const { pushToast } = useToast();
      return (
        <Button onClick={() => pushToast({ message: 'Saved', actionLabel: 'Undo', onAction: () => undefined })}>
          Notify
        </Button>
      );
    }

    render(
      <ToastProvider>
        <ErrorSummary errors={[{ fieldId: 'name', message: 'Name: Enter a name.' }]} />
        <Meter label="Quota" value={95} warnAt={75} dangerAt={90} />
        <NumberInput label="Retries" value={5} min={0} max={5} onChange={onNum} />
        <ToastDemo />
        <WordReveal text="Hello Salesforce" />
      </ToastProvider>,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Name: Enter a name.');
    expect(screen.getByRole('meter', { name: 'Quota' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Increase Retries' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Notify' }));
    expect(screen.getByText('Saved')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Undo' })).toBeInTheDocument();
    expect(screen.getByText('Salesforce')).toBeInTheDocument();
  });
});
