import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { StudioApp } from './StudioApp';

describe('StudioApp interactive workbench', () => {
  it('navigates across all 5 library sections and all 6 Enterprise screens without errors', () => {
    render(<StudioApp />);
    const nav = screen.getByLabelText('Studio navigation');

    // Default Foundations view renders with Salesforce Next skin
    expect(document.documentElement.getAttribute('data-skin')).toBe('next');

    // Navigate to Primitives
    fireEvent.click(within(nav).getByRole('button', { name: /Primitives/i }));
    expect(screen.getAllByRole('heading', { name: /Buttons/i }).length).toBeGreaterThan(0);

    // Navigate to Workspace parts
    fireEvent.click(within(nav).getByRole('button', { name: /Workspace parts/i }));
    expect(screen.getAllByRole('heading', { name: /Status/i }).length).toBeGreaterThan(0);

    // Navigate to Agentic patterns
    fireEvent.click(within(nav).getByRole('button', { name: /Agentic patterns/i }));
    expect(screen.getAllByRole('heading', { name: /Approval/i }).length).toBeGreaterThan(0);

    // Jump through all 6 Enterprise Admin & Slack screens via sidebar quick links
    for (const label of [
      'Org overview',
      'Identity and SSO',
      'Security policies',
      'Company Slack app',
      'Connect accounts',
      'Org audit forensics',
    ]) {
      fireEvent.click(within(nav).getByRole('button', { name: new RegExp(label, 'i') }));
      expect(screen.getByRole('main')).toBeInTheDocument();
    }
  });

  it('switches skins and toggles light/dark mode on documentElement', () => {
    render(<StudioApp />);
    const skinGroup = screen.getByRole('group', { name: 'Skin selector' });

    fireEvent.click(within(skinGroup).getByRole('button', { name: /Obsidian/i }));
    expect(document.documentElement.getAttribute('data-skin')).toBe('obsidian');

    fireEvent.click(within(skinGroup).getByRole('button', { name: /Colourfield/i }));
    expect(document.documentElement.getAttribute('data-skin')).toBe('colourfield');

    const initialMode = document.documentElement.getAttribute('data-mode');
    const modeBtn = screen.getByRole('button', {
      name: /^Switch to (dark|light) mode$/i,
    });
    fireEvent.click(modeBtn);
    expect(document.documentElement.getAttribute('data-mode')).not.toBe(initialMode);
  });

  it('resets canvas scroll on section change and does not auto-focus static ErrorSummary', () => {
    render(<StudioApp scoped />);
    const nav = screen.getByLabelText('Studio navigation');
    const main = screen.getByRole('main');

    main.scrollTop = 480;
    fireEvent.click(within(nav).getByRole('button', { name: /Agentic patterns/i }));
    expect(main.scrollTop).toBe(0);

    main.scrollTop = 320;
    fireEvent.click(within(nav).getByRole('button', { name: /States & devtools/i }));
    expect(main.scrollTop).toBe(0);
    expect(document.activeElement?.getAttribute('role')).not.toBe('alert');
  });
});
