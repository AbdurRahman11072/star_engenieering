'use client';

import React, { useEffect, useRef, useId } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Native HTML <dialog> Modal Component following modern-web-guidance:
 * - Uses dialog.showModal() (provides top-layer, inert background, focus return, Esc close)
 * - No redundant role="dialog" or aria-modal
 * - Uses closedby="any" with progressive-enhancement pointer bounds fallback
 * - Uses overscroll-behavior: contain via CSS instead of mutating body overflow
 */
export function NativeModal({ open, onClose, title, subtitle, children, className }) {
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      onClose?.();
    };
    dialog.addEventListener('close', handleClose);

    // Fallback light-dismiss when native closedBy is unavailable
    let cleanupLightDismiss = null;
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const isOutside = (e) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      const onDown = (e) => {
        pressedOutside = isOutside(e);
      };
      const onUp = (e) => {
        if (pressedOutside && isOutside(e)) dialog.close();
      };
      dialog.addEventListener('pointerdown', onDown);
      dialog.addEventListener('pointerup', onUp);
      cleanupLightDismiss = () => {
        dialog.removeEventListener('pointerdown', onDown);
        dialog.removeEventListener('pointerup', onUp);
      };
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
      cleanupLightDismiss?.();
    };
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      {...{ closedby: 'any' }}
      aria-labelledby={titleId}
      className={cn(
        'm-auto w-[min(92vw,920px)] rounded-3xl border border-border bg-white p-0 text-foreground shadow-2xl open:flex open:flex-col',
        className
      )}
    >
      <div className="flex items-center justify-between border-b border-border px-6 py-4">
        <div>
          <h1 id={titleId} className="font-serif text-2xl font-bold text-foreground m-0">
            {title}
          </h1>
          {subtitle && <p className="mt-0.5 text-xs font-medium text-muted-foreground m-0">{subtitle}</p>}
        </div>
        <form method="dialog">
          <button
            type="submit"
            value="close"
            aria-label="Close modal"
            className="inline-flex size-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition-colors hover:bg-slate-200 hover:text-slate-900 cursor-pointer border-0"
          >
            <X className="size-4" />
          </button>
        </form>
      </div>
      <div className="max-h-[78vh] overflow-y-auto p-6">{children}</div>
    </dialog>
  );
}
