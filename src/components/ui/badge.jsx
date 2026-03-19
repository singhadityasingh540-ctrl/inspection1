import React from "react";
import { cn } from "@/lib/utils";

export function Badge({ className = "", variant = "default", ...props }) {
  return <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium border", className)} {...props} />;
}
