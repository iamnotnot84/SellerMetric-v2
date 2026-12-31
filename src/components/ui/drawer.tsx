import * as React from 'react';
import { Drawer as DrawerPrimitive } from 'vaul';
import { cn } from './utils';

/**
 * Bottom sheet on mobile, side drawer on desktop.
 * Used for SKU detail, filters, and mobile navigation.
 */
export const Drawer = DrawerPrimitive.Root;
export const DrawerTrigger = DrawerPrimitive.Trigger;
export const DrawerClose = DrawerPrimitive.Close;

export function DrawerContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Content>) {
  return (
    <DrawerPrimitive.Portal>
      <DrawerPrimitive.Overlay
        className="fixed inset-0 z-50 bg-navy-900/50"
        style={{ transitionDuration: '200ms' }}
      />
      <DrawerPrimitive.Content
        className={cn(
          'fixed inset-x-0 bottom-0 z-50 mt-24 flex max-h-[88vh] flex-col rounded-t-2xl border-t border-line bg-surface shadow-overlay outline-none',
          'sm:inset-y-0 sm:left-auto sm:right-0 sm:mt-0 sm:max-h-none sm:w-[420px] sm:rounded-none sm:border-l sm:border-t-0',
          className,
        )}
        {...props}
      >
        <div className="mx-auto mt-2.5 h-1.5 w-10 shrink-0 rounded-full bg-line-strong sm:hidden" aria-hidden="true" />
        {children}
      </DrawerPrimitive.Content>
    </DrawerPrimitive.Portal>
  );
}

export function DrawerHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('flex flex-col gap-1 border-b border-line px-5 py-4', className)} {...props} />;
}

export function DrawerTitle({ className, ...props }: React.ComponentProps<typeof DrawerPrimitive.Title>) {
  return (
    <DrawerPrimitive.Title className={cn('text-base font-semibold text-ink', className)} {...props} />
  );
}

export function DrawerDescription({ className, ...props }: React.ComponentProps<typeof DrawerPrimitive.Description>) {
  return (
    <DrawerPrimitive.Description className={cn('text-sm text-ink-muted', className)} {...props} />
  );
}

export function DrawerBody({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('scroll-slim flex-1 overflow-y-auto px-5 py-4', className)} {...props} />;
}
