import React from "react";
import { cn } from "@/lib/utils";

export function Button({ className = "", variant = "default", asChild = false, ...props }) {
  const Comp = asChild ? "span" : "button";
  const variantClass =
    variant === "outline"
      ? "bg-white text-slate-900 border border-slate-300 hover:bg-slate-50"
      : "bg-slate-900 text-white border border-slate-900 hover:bg-slate-800";
  return (
    <Comp
      className={cn("inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium transition disabled:opacity-50 disabled:pointer-events-none", variantClass, className)}
      {...props}
    />
  );
}
