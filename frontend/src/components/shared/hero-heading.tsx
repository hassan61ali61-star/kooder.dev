import { useTranslation } from "react-i18next";
import { I18nKey } from "#/i18n/declaration";
import React from "react";

export function HeroHeading() {
  const { t } = useTranslation();
  const [showTooltip, setShowTooltip] = React.useState(false);

  const show = () => setShowTooltip(true);
  const hide = () => setShowTooltip(false);

  return (
    <div className="w-full text-center flex flex-col gap-2 items-center py-4 max-w-xl">
      {/* Classic Azure Blue Badge – semi-rounded */}
      <div className="flex items-center justify-center mb-6">
        <div className="relative group">
          {/* Primary glow (softer) */}
          <div className="absolute -inset-1 bg-gradient-to-r from-sky-500 via-blue-500 to-sky-500 rounded-xl blur-sm opacity-20 group-hover:opacity-40 transition-all duration-500 animate-pulse"></div>
          {/* Secondary glow */}
          <div className="absolute -inset-2 bg-gradient-to-r from-sky-500/20 via-blue-500/20 to-sky-500/20 rounded-xl blur-md opacity-40 group-hover:opacity-60 transition-all duration-500"></div>

          {/* Badge button */}
          <button
            onMouseEnter={show}
            onMouseLeave={hide}
            onFocus={show}
            onBlur={hide}
            className="relative flex items-center gap-2.5 px-5 py-2.5 bg-gray-900/90 border border-sky-500/30 rounded-xl cursor-pointer
                       hover:bg-gray-800/90 hover:border-sky-400/50 group-hover:scale-105 focus:scale-105
                       transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-sky-400/50 focus:ring-offset-1 focus:ring-offset-gray-900"
            aria-label="Kooder beta status"
          >
            <div className="w-1.5 h-1.5 bg-sky-500 rounded-full animate-pulse shadow-sm shadow-sky-500/50"></div>
            <span className="text-sm font-medium text-slate-200 tracking-wide group-hover:text-white transition-colors duration-300">
              Kooder
            </span>
            <span className="px-2.5 py-1 text-xs font-semibold text-white bg-gradient-to-r from-sky-500 to-blue-500 rounded-lg shadow-sm
                             transition-all duration-300 group-hover:shadow-sky-500/30 group-hover:from-sky-400 group-hover:to-blue-400">
              BETA
            </span>
          </button>

          {/* Tooltip */}
          {showTooltip && (
            <div className="absolute top-full mt-3 left-1/2 -translate-x-1/2 bg-gray-900 border border-sky-500/30 rounded-lg px-4 py-2.5
                            shadow-xl shadow-sky-900/20 z-10 whitespace-nowrap animate-in fade-in-0 zoom-in-95 duration-200">
              <div className="text-xs text-sky-100 font-medium">
                🚀 Kooder is in active development
              </div>
              <div className="text-xs text-gray-400 mt-1">
                New features added regularly
              </div>
              <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-gray-900 border-l border-t border-sky-500/30 rotate-45"></div>
            </div>
          )}
        </div>
      </div>

      {/* Main heading */}
      <h1 className="font-semibold tracking-tighter text-foreground text-[29px] sm:text-[32px] md:text-[46px] text-pretty">
        {t(I18nKey.LANDING$TITLE)}
      </h1>

    </div>
  );
}
