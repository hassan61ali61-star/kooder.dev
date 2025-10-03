// Path: frontend/src/routes/settings.tsx
// Updated with "Agent Configuration" tab name

import React from "react";
import { NavLink, Outlet } from "react-router";
import { useTranslation } from "react-i18next";
import SettingsIcon from "#/icons/settings.svg?react";
import { cn } from "#/utils/utils";
import { useConfig } from "#/hooks/query/use-config";
import { t0, dt, diag } from "#/utils/diag";

function SettingsScreen() {
  const { t } = useTranslation();
  const { data: config } = useConfig();
  const isSaas = config?.APP_MODE === "saas";
  const billingIsEnabled = config?.FEATURE_FLAGS.ENABLE_BILLING;

  // Track first screen ready
  React.useEffect(() => {
    if (config) {
      const start = t0();
      const timer = setTimeout(() => {
        diag("firstScreenReady", { ms: dt(start), route: "settings" });
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [config]);

  // Define navigation tabs
  const navTabs = [
    { to: "/settings", text: "Account Settings", end: true },
    { to: "/settings/agent-config", text: "Agent Configuration", end: false }, // Changed text
    { to: "/settings/mcp", text: t("SETTINGS$NAV_MCP") },
    { to: "/settings/deployment", text: "Deployment", end: false }, // New deployment tab
  ];

  // Add billing tab if enabled
  if (isSaas && billingIsEnabled) {
    navTabs.push({ to: "/settings/billing", text: "Credits & Billing", end: false });
  }

  return (
    <main
      data-testid="settings-screen"
      className="bg-background min-h-screen"
    >
      {/* Header */}
      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-primary/10 rounded-lg border border-primary/20">
              <SettingsIcon className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Settings</h1>
              <p className="text-gray-400">Customize your workspace and preferences</p>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav
          data-testid="settings-navbar"
          className="flex items-center gap-1 mb-8 bg-neutral-800 rounded-xl p-1 max-w-fit"
        >
          {navTabs.map(({ to, text, end }) => (
            <NavLink
              end={end}
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  "px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                  isActive 
                    ? "bg-white text-black shadow-sm"  // Fixed: black text on white background
                    : "text-gray-400 hover:text-white hover:bg-neutral-700/50"
                )
              }
            >
              {text}
            </NavLink>
          ))}
        </nav>

        {/* Content */}
        <div className="w-full">
          <Outlet />
        </div>
      </div>
    </main>
  );
}

export default SettingsScreen;