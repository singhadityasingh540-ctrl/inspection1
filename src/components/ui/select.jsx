import React, { createContext, useContext, useMemo } from "react";
import { cn } from "@/lib/utils";

const SelectContext = createContext(null);

function collectItems(children, items = []) {
  React.Children.forEach(children, (child) => {
    if (!React.isValidElement(child)) return;
    if (child.type && child.type.displayName === "SelectItem") {
      items.push({ value: child.props.value, label: child.props.children });
    } else if (child.props?.children) {
      collectItems(child.props.children, items);
    }
  });
  return items;
}

export function Select({ value, onValueChange, children }) {
  const items = useMemo(() => collectItems(children, []), [children]);
  return <SelectContext.Provider value={{ value, onValueChange, items }}>{children}</SelectContext.Provider>;
}

export function SelectTrigger({ className = "", children }) {
  return <div className={cn("hidden", className)}>{children}</div>;
}

export function SelectValue() {
  return null;
}

export function SelectContent({ className = "" }) {
  const ctx = useContext(SelectContext);
  return (
    <select
      className={cn("w-full rounded-xl border border-slate-300 bg-white px-3 py-2 outline-none focus:ring-2 focus:ring-slate-300", className)}
      value={ctx?.value ?? ""}
      onChange={(e) => ctx?.onValueChange?.(e.target.value)}
    >
      {ctx?.items?.map((item) => (
        <option key={item.value} value={item.value}>{item.label}</option>
      ))}
    </select>
  );
}

export function SelectItem() {
  return null;
}
SelectItem.displayName = "SelectItem";
