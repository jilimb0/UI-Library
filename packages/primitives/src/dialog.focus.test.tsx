import { act, cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { type ReactNode, useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Dialog } from './dialog';

afterEach(cleanup);

type FixtureProps = {
  children?: ReactNode;
  onOpenChange?: (open: boolean) => void;
};

function Fixture({ children, onOpenChange }: FixtureProps) {
  return (
    <>
      <Dialog.Root onOpenChange={onOpenChange}>
        <Dialog.Trigger>Open</Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay />
          <Dialog.Content data-testid="content">{children}</Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      <button type="button">Behind</button>
    </>
  );
}

const open = async () => {
  const user = userEvent.setup();
  await user.click(screen.getByText('Open'));
  return user;
};

const blurActive = () =>
  act(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  });

describe('Dialog focus management', () => {
  it('focuses the dialog itself when it has no focusable child', async () => {
    render(<Fixture>Only text</Fixture>);
    const user = await open();
    const content = screen.getByTestId('content');
    expect(document.activeElement).toBe(content);
    await user.tab();
    expect(document.activeElement).toBe(content);
  });

  it('keeps Tab inside when elements appear after opening', async () => {
    let addButton = () => {};
    function Late() {
      const [late, setLate] = useState(false);
      addButton = () => setLate(true);
      return (
        <>
          <button type="button">First</button>
          {late ? <button type="button">Late</button> : null}
        </>
      );
    }
    render(
      <Fixture>
        <Late />
      </Fixture>
    );
    const user = await open();
    act(() => addButton());
    await user.tab();
    expect(document.activeElement).toBe(screen.getByText('Late'));
    await user.tab();
    expect(document.activeElement).toBe(screen.getByText('First'));
    await user.tab({ shift: true });
    expect(document.activeElement).toBe(screen.getByText('Late'));
  });

  it('returns focus to the trigger on close, also after autoFocus', async () => {
    render(
      <Fixture>
        {/* biome-ignore lint/a11y/noAutofocus: the case under test */}
        <input autoFocus aria-label="Name" />
      </Fixture>
    );
    const user = await open();
    expect(document.activeElement).toBe(screen.getByLabelText('Name'));
    await user.keyboard('{Escape}');
    expect(screen.queryByTestId('content')).toBeNull();
    expect(document.activeElement).toBe(screen.getByText('Open'));
  });

  it('reports one close per Escape', async () => {
    const onOpenChange = vi.fn();
    render(
      <Fixture onOpenChange={onOpenChange}>
        <button type="button">Inside</button>
      </Fixture>
    );
    const user = await open();
    onOpenChange.mockClear();
    await user.keyboard('{Escape}');
    expect(onOpenChange.mock.calls).toEqual([[false]]);
  });

  it('closes only the top dialog when focus was lost to the page', async () => {
    const closed: string[] = [];
    const nested = (name: string, children?: ReactNode) => (
      <Dialog.Root defaultOpen onOpenChange={() => closed.push(name)}>
        <Dialog.Portal>
          <Dialog.Content>
            <button type="button">{name}</button>
            {children}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    );
    render(nested('outer', nested('inner')));
    const user = userEvent.setup();
    blurActive();
    await user.keyboard('{Escape}');
    expect(closed).toEqual(['inner']);
    blurActive();
    await user.keyboard('{Escape}');
    expect(closed).toEqual(['inner', 'outer']);
  });

  it('points to a title and description only while they are mounted', async () => {
    const { rerender } = render(<Fixture>Text</Fixture>);
    await open();
    const content = screen.getByTestId('content');
    expect(content.hasAttribute('aria-labelledby')).toBe(false);
    expect(content.hasAttribute('aria-describedby')).toBe(false);

    rerender(
      <Fixture>
        <Dialog.Title>Title</Dialog.Title>
        <Dialog.Description>Description</Dialog.Description>
      </Fixture>
    );
    expect(content.getAttribute('aria-labelledby')).toBe(
      screen.getByText('Title').id
    );
    expect(content.getAttribute('aria-describedby')).toBe(
      screen.getByText('Description').id
    );
  });
});
