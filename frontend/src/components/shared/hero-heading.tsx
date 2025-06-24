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
      {/* Badge (no glow) */}
      <div className="flex items-center justify-center mb-6">
        <button
          onMouseEnter={show}
          onMouseLeave={hide}
          onFocus={show}
          onBlur={hide}
          className="relative flex items-center gap-2.5 px-5 py-2.5 bg-card/90 border border-sky-500/30 rounded-xl
                     hover:bg-card/70 hover:border-sky-400/50 hover:scale-105 focus:scale-105
                     transition-all duration-300 cursor-pointer focus:outline-none
                     focus-visible:ring-2 focus-visible:ring-sky-400/50 focus-visible:ring-offset-1 focus-visible:ring-offset-background"
          aria-label="Kooder beta status"
        >
          <div className="w-1.5 h-1.5 bg-sky-500 rounded-full animate-pulse shadow-sm shadow-sky-500/50"></div>
          <span className="text-sm font-medium text-muted-foreground tracking-wide hover:text-foreground transition-colors duration-300">
            Kooder
          </span>
          <span className="px-2.5 py-1 text-xs font-semibold text-white bg-gradient-to-r from-sky-500 to-blue-500 rounded-lg shadow-sm
                           transition-all duration-300 hover:shadow-sky-500/30 hover:from-sky-400 hover:to-blue-400">
            BETA
          </span>

          {/* Tooltip */}
          {showTooltip && (
            <div className="absolute top-full mt-3 left-1/2 -translate-x-1/2 bg-card border border-sky-500/30 rounded-lg px-4 py-2.5
                            shadow-xl shadow-sky-900/20 z-10 whitespace-nowrap animate-in fade-in-0 zoom-in-95 duration-200">
              <div className="text-xs text-sky-100 font-medium">
                🚀 Kooder is in active development
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                New features added regularly
              </div>
              <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-card border-l border-t border-sky-500/30 rotate-45"></div>
            </div>
          )}
        </button>
      </div>

      {/* Main heading */}
      <h1 className="font-semibold tracking-tighter text-foreground text-[29px] sm:text-[32px] md:text-[46px] text-pretty">
        {t(I18nKey.LANDING$TITLE)}
      </h1>
    </div>
  );
}