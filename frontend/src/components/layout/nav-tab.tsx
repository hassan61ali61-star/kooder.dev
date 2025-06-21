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
      end
      className={({ isActive }) =>
        cn(
          "flex items-center px-3 gap-2 border-b-2 h-full",
          isActive
            ? "text-foreground border-foreground"
            : "text-muted-foreground border-transparent hover:text-foreground",
        )
      }
    >
      {icon}
      {label}
      {isBeta && (
        <span className="text-xs bg-purple-500 text-white rounded-full px-2 py-0.5">
          Beta
        </span>
      )}
    </NavLink>
  );
}