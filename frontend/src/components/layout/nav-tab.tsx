import { NavLink } from "react-router-dom";
import { cn } from "#/utils/utils";
import React from "react";

export function NavTab({
  to,
  label,
  icon,
  isBeta,
}: {
  to: string;
  label: string | React.ReactNode;
  icon?: React.ReactNode;
  isBeta?: boolean;
}) {
  return (
    <NavLink
      to={to}
      end={to === ""}
      className={({ isActive }) =>
        cn(
          "segmented-tab flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-sm font-medium transition-colors",
          isActive 
            ? "active bg-muted text-foreground" 
            : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
        )
      }
    >
      {icon}
      <span>{label}</span>
      {isBeta && (
        <span className="ml-1 text-xs px-1.5 py-0.5 rounded bg-primary/10 text-primary">
          Beta
        </span>
      )}
    </NavLink>
  );
}