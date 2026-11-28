import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from '../App';
import { wouldCreateCycle } from '../utils/constraints';

describe('Stagecraft baseline smoke tests', () => {
  it('renders the stage canvas, timeline, outliner, and inspector', () => {
    render(<App />);
    expect(screen.getByText('Stagecraft')).toBeInTheDocument();
    expect(screen.getByTestId('stage-canvas')).toBeInTheDocument();
    expect(screen.getByTestId('cue-timeline')).toBeInTheDocument();
    expect(screen.getByTestId('outliner-fixture-fix-1')).toBeInTheDocument();
    expect(screen.getByTestId('cue-span-cue-1')).toBeInTheDocument();
  });

  it('switches to the high-density stress scene', async () => {
    const user = userEvent.setup();
    render(<App />);
    const select = screen.getByLabelText('Scene Preset');
    await user.selectOptions(select, 'stress');
    expect(screen.getByText(/Stage Fixtures \(160\)/)).toBeInTheDocument();
  });
});

describe('Stagecraft baseline failing regressions (fix these + expand coverage)', () => {
  it('rejects transitive cycles in cue trigger links (A -> B -> C -> A)', () => {
    const links = [
      { id: 'l1', fromCueId: 'cue-a', toCueId: 'cue-b', kind: 'triggers' as const },
      { id: 'l2', fromCueId: 'cue-b', toCueId: 'cue-c', kind: 'triggers' as const },
    ];
    expect(wouldCreateCycle(links, 'cue-c', 'cue-a')).toBe(true);
  });

  it('does not delete the selected fixture when pressing Backspace inside the Fixture Name input', async () => {
    const user = userEvent.setup();
    render(<App />);

    const nameInput = screen.getByTestId('fixture-name-input') as HTMLInputElement;
    expect(nameInput.value).toBe('Center Key Beam');

    await user.click(nameInput);
    await user.keyboard('{Backspace}');

    // The fixture must still exist in the outliner after editing its name
    expect(screen.getByTestId('outliner-fixture-fix-1')).toBeInTheDocument();
  });

  it('atomically removes cues and links belonging to a deleted fixture and restores them on Undo', async () => {
    const user = userEvent.setup();
    render(<App />);

    // fix-1 owns cue-1, cue-2, cue-3 and participates in links link-1, link-2, link-4
    expect(screen.getByTestId('outliner-fixture-fix-1')).toBeInTheDocument();
    expect(screen.getByTestId('cue-span-cue-1')).toBeInTheDocument();
    expect(screen.getByTestId('link-row-link-1')).toBeInTheDocument();

    // Delete via Inspector button
    await user.click(screen.getByRole('button', { name: /delete/i }));

    expect(screen.queryByTestId('outliner-fixture-fix-1')).not.toBeInTheDocument();
    expect(screen.queryByTestId('cue-span-cue-1')).not.toBeInTheDocument();
    expect(screen.queryByTestId('link-row-link-1')).not.toBeInTheDocument();

    // Single Undo must restore fixture, cues, and links together
    await user.click(screen.getByRole('button', { name: 'Undo' }));

    expect(screen.getByTestId('outliner-fixture-fix-1')).toBeInTheDocument();
    expect(screen.getByTestId('cue-span-cue-1')).toBeInTheDocument();
    expect(screen.getByTestId('link-row-link-1')).toBeInTheDocument();
  });

  it('coalesces a continuous intensity slider adjustment into a single undo entry', () => {
    render(<App />);
    const slider = screen.getByTestId('fixture-intensity-slider');

    fireEvent.pointerDown(slider);
    fireEvent.change(slider, { target: { value: '70' } });
    fireEvent.change(slider, { target: { value: '60' } });
    fireEvent.change(slider, { target: { value: '50' } });
    fireEvent.change(slider, { target: { value: '40' } });
    fireEvent.pointerUp(slider);

    expect(screen.getByTestId('history-count').textContent).toBe('1');
  });
});
