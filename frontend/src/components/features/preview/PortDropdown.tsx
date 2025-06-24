// frontend/src/components/features/preview/PortDropdown.tsx
import React, { useEffect, useRef } from 'react';
import { PreviewInfo } from '#/api/open-hands.types';

interface PortDropdownProps {
  activePreviewIndex: number;
  setActivePreviewIndex: (index: number) => void;
  isDropdownOpen: boolean;
  setIsDropdownOpen: (value: boolean) => void;
  setHasSelectedPreview: (value: boolean) => void;
  previews: PreviewInfo[];
}

export function PortDropdown({
  activePreviewIndex,
  setActivePreviewIndex,
  isDropdownOpen,
  setIsDropdownOpen,
  setHasSelectedPreview,
  previews,
}: PortDropdownProps) {
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Sort previews by port in ascending order, preserving original index
  const sortedPreviews = previews
    .map((previewInfo, index) => ({ ...previewInfo, originalIndex: index }))
    .sort((a, b) => a.port - b.port);

  // The currently active port number (or undefined if none is active)
  const activePort = previews[activePreviewIndex]?.port;

  // Close dropdown if user clicks outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    if (isDropdownOpen) {
      window.addEventListener('mousedown', handleClickOutside);
    } else {
      window.removeEventListener('mousedown', handleClickOutside);
    }

    return () => {
      window.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDropdownOpen, setIsDropdownOpen]);

  return (
    <div className="relative z-50" ref={dropdownRef}>
      {/* 
        Clickable "kooder:" + port label. 
        - "kooder:" is plain text.
        - The port is highlighted in a small 'pill'.
        - The chevron indicates there's a dropdown. 
      */}
      <button
        type="button"
        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
        className="flex items-center space-x-1"
      >
        <span className="text-gray-400">kooder:</span>
        <span className="flex items-center px-2 py-1 bg-gray-700 rounded-md text-white hover:bg-gray-600">
          {activePort ?? 'Select Port'}
          <svg
            className="ml-1 h-4 w-4 text-white"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </span>
      </button>

      {isDropdownOpen && (
        <div className="absolute left-0 mt-2 bg-background border border-border rounded shadow-lg min-w-[140px] z-50">
          <div className="px-4 py-2 border-b border-border text-sm font-semibold text-foreground">
            Running Apps
          </div>
          {sortedPreviews.map((preview) => (
            <div
              key={preview.port}
              className="flex items-center px-4 py-2 cursor-pointer hover:bg-accent hover:text-accent-foreground"
              onClick={() => {
                setActivePreviewIndex(preview.originalIndex);
                setIsDropdownOpen(false);
                setHasSelectedPreview(true);
              }}
            >
              <span
                className={
                  activePreviewIndex === preview.originalIndex
                    ? 'text-blue-500' // highlight the active item
                    : 'text-muted-foreground hover:text-foreground'
                }
              >
                {preview.process
                  ? `${preview.process} (Port: ${preview.port})`
                  : `Port: ${preview.port}`}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}