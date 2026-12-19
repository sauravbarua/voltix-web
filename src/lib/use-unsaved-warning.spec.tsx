// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useUnsavedWarning } from './use-unsaved-warning';

function Page({ active, onLink }: { active: boolean; onLink: () => void }) {
  useUnsavedWarning(active);
  return (
    <>
      <a
        href="/elsewhere"
        onClick={(event) => {
          event.preventDefault();
          onLink();
        }}
      >
        Away
      </a>
      <a href={window.location.href} onClick={(event) => event.preventDefault()}>
        Here
      </a>
      <a href="/elsewhere" target="_blank" onClick={(event) => event.preventDefault()}>
        New tab
      </a>
    </>
  );
}

function leave(): Event {
  const event = new Event('beforeunload', { cancelable: true });
  window.dispatchEvent(event);
  return event;
}

afterEach(cleanup);

describe('useUnsavedWarning', () => {
  it('asks the browser to confirm a reload or a tab close only while active', () => {
    const { rerender } = render(<Page active onLink={() => undefined} />);
    expect(leave().defaultPrevented).toBe(true);
    rerender(<Page active={false} onLink={() => undefined} />);
    expect(leave().defaultPrevented).toBe(false);
  });

  it('stops an in-app link when the visitor declines', () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    const onLink = vi.fn();
    render(<Page active onLink={onLink} />);
    fireEvent.click(screen.getByText('Away'));
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(onLink).not.toHaveBeenCalled();
  });

  it('lets the link through when the visitor confirms', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const onLink = vi.fn();
    render(<Page active onLink={onLink} />);
    fireEvent.click(screen.getByText('Away'));
    expect(onLink).toHaveBeenCalledTimes(1);
  });

  it('does not ask for the same page, a new tab or a modified click', () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    render(<Page active onLink={() => undefined} />);
    fireEvent.click(screen.getByText('Here'));
    fireEvent.click(screen.getByText('New tab'));
    fireEvent.click(screen.getByText('Away'), { ctrlKey: true });
    expect(confirm).not.toHaveBeenCalled();
  });
});
