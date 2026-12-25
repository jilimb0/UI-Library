/**
 * Focus trap utility — framework-agnostic DOM helper.
 *
 * Traps keyboard focus within a container element, cycling through
 * focusable elements on Tab/Shift+Tab. Calls `onEscape` when Escape
 * is pressed. When several traps are open, only the newest one reacts.
 * A container without focusable elements receives focus itself.
 *
 * Returns a cleanup function that removes the event listeners.
 */

const FOCUSABLE =
  'a[href],button:not([disabled]),textarea,input:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])';

export function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) => !el.hasAttribute('disabled') && el.tabIndex !== -1
  );
}

/** Open traps, oldest first. Only the last one reacts to the keyboard. */
const openTraps: symbol[] = [];

function focusContainer(container: HTMLElement) {
  if (!container.hasAttribute('tabindex')) {
    container.setAttribute('tabindex', '-1');
  }
  container.focus();
}

export function trapFocus(container: HTMLElement, onEscape?: () => void) {
  const trap = Symbol('focus-trap');
  const isTopTrap = () => openTraps[openTraps.length - 1] === trap;
  openTraps.push(trap);

  // Only auto-focus if nothing inside the container already has focus
  if (!container.contains(document.activeElement)) {
    const first = getFocusableElements(container)[0];
    if (first) first.focus();
    else focusContainer(container);
  }

  const onEscapeKey = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && isTopTrap()) onEscape?.();
  };

  const onTabKey = (event: KeyboardEvent) => {
    if (event.key !== 'Tab' || !isTopTrap()) return;

    // Read on every Tab: the content may have changed since the trap opened.
    const focusables = getFocusableElements(container);
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (!first || !last) {
      event.preventDefault();
      focusContainer(container);
      return;
    }

    const active = document.activeElement;
    const isOutside = !container.contains(active);
    if (
      event.shiftKey &&
      (active === first || active === container || isOutside)
    ) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (active === last || isOutside)) {
      event.preventDefault();
      first.focus();
    }
  };

  // Capture: a handler inside the container may stop Tab from bubbling here.
  document.addEventListener('keydown', onTabKey, true);
  document.addEventListener('keydown', onEscapeKey);
  return () => {
    document.removeEventListener('keydown', onTabKey, true);
    document.removeEventListener('keydown', onEscapeKey);
    const index = openTraps.indexOf(trap);
    if (index !== -1) openTraps.splice(index, 1);
  };
}
