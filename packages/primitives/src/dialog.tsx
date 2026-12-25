import {
  createDialogBehavior,
  lockBodyScroll,
} from '@ui-construction-library/behaviors';
import {
  type ButtonHTMLAttributes,
  cloneElement,
  createContext,
  type Dispatch,
  forwardRef,
  type HTMLAttributes,
  isValidElement,
  type MouseEvent,
  type ReactNode,
  type SetStateAction,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
import { trapFocus } from './internal/focusTrap';
import { Portal } from './internal/Portal';
import { Slottable } from './internal/Slottable';
import { useControllableState } from './internal/useControllableState';

type CountSetter = Dispatch<SetStateAction<number>>;

type DialogContextValue = {
  open: boolean;
  setOpen: (open: boolean) => void;
  titleId: string;
  descriptionId: string;
  hasTitle: boolean;
  hasDescription: boolean;
  setTitleCount: CountSetter;
  setDescriptionCount: CountSetter;
};

const DialogContext = createContext<DialogContextValue | null>(null);

function useDialogContext() {
  const ctx = useContext(DialogContext);
  if (!ctx)
    throw new Error('Dialog components must be used within Dialog.Root');
  return ctx;
}

/** Tells the dialog that a title or description is mounted. */
function useMountedPart(setCount: CountSetter) {
  useEffect(() => {
    setCount((count) => count + 1);
    return () => setCount((count) => count - 1);
  }, [setCount]);
}

export interface DialogRootProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: ReactNode;
}

function Root({ open, defaultOpen, onOpenChange, children }: DialogRootProps) {
  const [currentOpen, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen ?? false,
    onChange: onOpenChange,
  });
  const titleId = useId();
  const descriptionId = useId();
  const [titleCount, setTitleCount] = useState(0);
  const [descriptionCount, setDescriptionCount] = useState(0);

  return (
    <DialogContext.Provider
      value={{
        open: Boolean(currentOpen),
        setOpen,
        titleId,
        descriptionId,
        hasTitle: titleCount > 0,
        hasDescription: descriptionCount > 0,
        setTitleCount,
        setDescriptionCount,
      }}
    >
      {children}
    </DialogContext.Provider>
  );
}

const Trigger = forwardRef<
  HTMLButtonElement,
  HTMLAttributes<HTMLButtonElement> & { asChild?: boolean }
>(function Trigger({ asChild, onClick, children, ...props }, ref) {
  const { open, setOpen } = useDialogContext();
  const behavior = createDialogBehavior({ open });

  if (
    asChild &&
    isValidElement<ButtonHTMLAttributes<HTMLButtonElement> & { ref?: unknown }>(
      children
    )
  ) {
    return (
      <Slottable asChild>
        {cloneElement(children, {
          ref,
          type: 'button',
          ...(behavior.triggerAttrs as ButtonHTMLAttributes<HTMLButtonElement>),
          onClick: (e: MouseEvent<HTMLButtonElement>) => {
            onClick?.(e);
            if (!e.defaultPrevented) setOpen(true);
            children.props.onClick?.(e);
          },
          ...props,
        })}
      </Slottable>
    );
  }

  return (
    <button
      ref={ref}
      type="button"
      {...(behavior.triggerAttrs as ButtonHTMLAttributes<HTMLButtonElement>)}
      onClick={(e: MouseEvent<HTMLButtonElement>) => {
        onClick?.(e);
        if (!e.defaultPrevented) setOpen(true);
      }}
      {...props}
    >
      {children}
    </button>
  );
});

const Close = forwardRef<
  HTMLButtonElement,
  HTMLAttributes<HTMLButtonElement> & { asChild?: boolean }
>(function Close({ asChild, onClick, children, ...props }, ref) {
  const { setOpen } = useDialogContext();
  if (
    asChild &&
    isValidElement<ButtonHTMLAttributes<HTMLButtonElement> & { ref?: unknown }>(
      children
    )
  ) {
    return (
      <Slottable asChild>
        {cloneElement(children, {
          ref,
          type: 'button',
          onClick: (e: MouseEvent<HTMLButtonElement>) => {
            onClick?.(e);
            if (!e.defaultPrevented) setOpen(false);
            children.props.onClick?.(e);
          },
          ...props,
        })}
      </Slottable>
    );
  }

  return (
    <button
      ref={ref}
      type="button"
      onClick={(e: MouseEvent<HTMLButtonElement>) => {
        onClick?.(e);
        if (!e.defaultPrevented) setOpen(false);
      }}
      {...props}
    >
      {children}
    </button>
  );
});

function PortalWrapper({ children }: { children: ReactNode }) {
  const { open } = useDialogContext();
  if (!open) return null;
  return <Portal>{children}</Portal>;
}

const Overlay = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  function Overlay(props, ref) {
    const { open, setOpen } = useDialogContext();
    const behavior = createDialogBehavior({ open: Boolean(open) });
    return (
      // biome-ignore lint/a11y/noStaticElementInteractions: modal backdrop
      <div
        ref={ref}
        role="presentation"
        aria-hidden="true"
        {...behavior.overlayAttrs}
        tabIndex={-1}
        onClick={() => setOpen(false)}
        onKeyDown={(e) => {
          if (e.key !== 'Escape') return;
          // The focus trap listens on the document and would close again.
          e.stopPropagation();
          setOpen(false);
        }}
        {...props}
      />
    );
  }
);

const Content = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  function Content({ onClick, onKeyDown: onKeyDownProp, ...props }, ref) {
    const { open, setOpen, titleId, descriptionId, hasTitle, hasDescription } =
      useDialogContext();
    const contentRef = useRef<HTMLDivElement | null>(null);
    // Read during the first render: autoFocus moves focus before effects run.
    const [returnFocusTo] = useState(() =>
      typeof document === 'undefined' ? null : document.activeElement
    );
    const behavior = createDialogBehavior({
      open: Boolean(open),
      titleId: hasTitle ? titleId : undefined,
      descriptionId: hasDescription ? descriptionId : undefined,
    });

    useEffect(() => {
      const node = contentRef.current;
      if (!node) return;
      return trapFocus(node, () => setOpen(false));
    }, [setOpen]);

    useEffect(() => {
      const node = contentRef.current;
      return () => {
        const active = document.activeElement;
        const isFocusLost =
          !active || active === document.body || node?.contains(active);
        if (isFocusLost && returnFocusTo instanceof HTMLElement) {
          returnFocusTo.focus();
        }
      };
    }, [returnFocusTo]);

    useEffect(() => {
      if (!open) return;
      const cleanup = lockBodyScroll();
      return () => cleanup();
    }, [open]);

    return (
      <div
        ref={(node) => {
          contentRef.current = node;
          if (typeof ref === 'function') ref(node);
          else if (ref) ref.current = node;
        }}
        {...behavior.contentAttrs}
        role="dialog"
        onClick={(e) => {
          onClick?.(e);
          e.stopPropagation();
        }}
        onKeyDown={(e) => {
          onKeyDownProp?.(e);
          if (e.key === 'Escape') {
            e.stopPropagation();
            setOpen(false);
          } else {
            e.stopPropagation();
          }
        }}
        {...props}
      />
    );
  }
);

const Title = forwardRef<
  HTMLHeadingElement,
  HTMLAttributes<HTMLHeadingElement>
>(function Title(props, ref) {
  const { titleId, setTitleCount } = useDialogContext();
  useMountedPart(setTitleCount);
  return <h2 ref={ref} id={titleId} {...props} />;
});

const Description = forwardRef<
  HTMLParagraphElement,
  HTMLAttributes<HTMLParagraphElement>
>(function Description(props, ref) {
  const { descriptionId, setDescriptionCount } = useDialogContext();
  useMountedPart(setDescriptionCount);
  return <p ref={ref} id={descriptionId} {...props} />;
});

export const Dialog = {
  Root,
  Trigger,
  Close,
  Portal: PortalWrapper,
  Overlay,
  Content,
  Title,
  Description,
};
