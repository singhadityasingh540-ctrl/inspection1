import React from "react";
import { cn } from "@/lib/utils";

export const Textarea = React.forwardRef(function Textarea({ className = "", rows = 4, ...props }, ref) {
  return <textarea ref={ref} rows={rows} className={cn("w-full rounded-xl border border-slate-300 bg-white px-3 py-2 outline-none focus:ring-2 focus:ring-slate-300", className)} {...props} />;
});
