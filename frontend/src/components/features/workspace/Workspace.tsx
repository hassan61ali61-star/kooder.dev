import React, { useState, useRef, useCallback, useEffect } from "react";
import { Outlet } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { FaServer } from "react-icons/fa";
import { VscChevronDown, VscChevronUp } from "react-icons/vsc";

import CodeIcon from "#/icons/code.svg?react";
import GlobeIcon from "#/icons/globe.svg?react";
import ListIcon from "#/icons/list-type-number.svg?react";
import { I18nKey } from "#/i18n/declaration";
import { FilesProvider } from "#/context/files";
import { TerminalStatusLabel } from "#/components/features/terminal/terminal-status-label";
import { ServedAppLabel } from "#/components/layout/served-app-label";
import { NavTab } from "#/components/layout/nav-tab";
import { cn } from "#/utils/utils";

interface WorkspaceProps {
  Terminal: React.LazyExoticComponent<(props: { secrets: string[] }) => React.ReactElement>;
  secrets: string[];
}

export function Workspace({ Terminal, secrets }: WorkspaceProps) {
  const { t } = useTranslation();
  const [isTerminalOpen, setIsTerminalOpen] = useState(true);
  const [terminalHeight, setTerminalHeight] = useState(300);
  const [isResizing, setIsResizing] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const startResizing = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
  }, []);

  const stopResizing = useCallback(() => {
    setIsResizing(false);
  }, []);

  const resize = useCallback(
    (mouseMoveEvent: MouseEvent) => {
      if (isResizing && containerRef.current) {
        const newHeight = containerRef.current.getBoundingClientRect().bottom - mouseMoveEvent.clientY;
        if (newHeight >= 36) { // min height for header
          setTerminalHeight(newHeight);
          if (newHeight > 36 && !isTerminalOpen) {
            setIsTerminalOpen(true);
          }
        }
      }
    },
    [isResizing, isTerminalOpen],
  );

  useEffect(() => {
    if (isResizing) {
      document.addEventListener("mousemove", resize);
      window.addEventListener("mouseup", stopResizing);
    }
    return () => {
      window.removeEventListener("mousemove", resize);
      window.removeEventListener("mouseup", stopResizing);
    };
  }, [resize, stopResizing]);
  
  const labels = [
    {
      label: t(I18nKey.WORKSPACE$TITLE),
      to: "",
      icon: <CodeIcon />,
    },
    { label: "Jupyter", to: "jupyter", icon: <ListIcon /> },
    {
      label: <ServedAppLabel />,
      to: "served",
      icon: <FaServer />,
    },
    {
      label: (<div className="flex items-center gap-1">{t(I18nKey.BROWSER$TITLE)}</div>),
      to: "browser",
      icon: <GlobeIcon />,
    },
  ];

  return (
    <div ref={containerRef} className="bg-background rounded-xl border border-border flex flex-col h-full w-full overflow-hidden">
      <div className="flex text-xs h-[36px] border-b border-border shrink-0">
        {labels.map(({ label: l, to, icon }) => (
          <NavTab key={to} to={to} label={l} icon={icon} />
        ))}
      </div>

      <div className="flex flex-col flex-grow min-h-0">
        <div className="flex-grow min-h-0 overflow-hidden">
          <FilesProvider>
            <Outlet />
          </FilesProvider>
        </div>
        
        <div
          className="w-full h-1.5 cursor-row-resize bg-border/20 hover:bg-ring transition-colors shrink-0"
          onMouseDown={startResizing}
        />

        <div style={{ height: isTerminalOpen ? terminalHeight : '36px' }} className="shrink-0 flex flex-col transition-[height]">
          <div
            className="flex items-center h-[36px] px-2 text-xs cursor-pointer select-none shrink-0"
            onClick={() => setIsTerminalOpen(!isTerminalOpen)}
          >
            <div className="flex-grow">
              <TerminalStatusLabel />
            </div>
            {isTerminalOpen ? <VscChevronDown /> : <VscChevronUp />}
          </div>
          <div className={cn("flex-grow min-h-0", !isTerminalOpen && "hidden")}>
              <React.Suspense fallback={<div className="h-full bg-background" />}>
                <Terminal secrets={secrets} />
              </React.Suspense>
          </div>
        </div>
      </div>
    </div>
  );
}