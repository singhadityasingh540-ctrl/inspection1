import React, { createContext, useContext, useMemo, useState } from "react";
import { cn } from "@/lib/utils";

const TabsContext = createContext(null);

export function Tabs({ defaultValue, value, onValueChange, children, className = "" }) {
  const [internal, setInternal] = useState(defaultValue);
  const current = value ?? internal;
  const setValue = onValueChange ?? setInternal;
  const ctx = useMemo(() => ({ value: current, setValue }), [current, setValue]);
  return <TabsContext.Provider value={ctx}><div className={className}>{children}</div></TabsContext.Provider>;
}

export function TabsList({ className = "", children }) {
  return <div className={cn("inline-grid gap-1 bg-slate-200 p-1", className)}>{children}</div>;
}

export function TabsTrigger({ value, className = "", children }) {
  const ctx = useContext(TabsContext);
  const active = ctx?.value === value;
  return (
    <button
      type="button"
      className={cn("px-4 py-2 text-sm font-medium", active ? "bg-white shadow-sm" : "text-slate-600", className)}
      onClick={() => ctx?.setValue?.(value)}
    >
      {children}
    </button>
  );
}

export function TabsContent({ value, className = "", children }) {
  const ctx = useContext(TabsContext);
  if (ctx?.value !== value) return null;
  return <div className={className}>{children}</div>;
}
