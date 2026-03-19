import React, { createContext, useContext, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

const DialogContext = createContext(null);

export function Dialog({ open, onOpenChange, children }) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = typeof open === "boolean";
  const currentOpen = isControlled ? open : internalOpen;
  const setOpen = onOpenChange ?? setInternalOpen;
  const ctx = useMemo(() => ({ open: currentOpen, setOpen }), [currentOpen, setOpen]);
  return <DialogContext.Provider value={ctx}>{children}</DialogContext.Provider>;
}

export function DialogTrigger({ asChild = false, children }) {
  const ctx = useContext(DialogContext);
  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children, {
      onClick: (e) => {
        children.props.onClick?.(e);
        ctx?.setOpen?.(true);
      },
    });
  }
  return <button type="button" onClick={() => ctx?.setOpen?.(true)}>{children}</button>;
}

export function DialogContent({ className = "", children }) {
  const ctx = useContext(DialogContext);
  if (!ctx?.open) return null;
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => ctx?.setOpen?.(false)}>
      <div className={cn("w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl", className)} onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>,
    document.body
  );
}

export function DialogHeader({ className = "", children }) {
  return <div className={cn("mb-4", className)}>{children}</div>;
}

export function DialogTitle({ className = "", children }) {
  return <h2 className={cn("text-lg font-semibold", className)}>{children}</h2>;
}
