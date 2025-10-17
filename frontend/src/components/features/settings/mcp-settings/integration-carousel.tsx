import React from "react";
import { ChevronLeft } from "#/assets/chevron-left";
import { ChevronRight } from "#/assets/chevron-right";
import { IntegrationCard } from "./integration-card";
import type { Integration } from "#/data/integrations";

interface IntegrationCarouselProps {
  integrations: Integration[];
  connectionStatus?: Record<string, { connected: boolean; enabled: boolean }>;
  onConnect?: (provider: string) => void;
  onDisconnect?: (provider: string) => void;
  onToggleEnabled?: (provider: string, enabled: boolean) => void;
}

export function IntegrationCarousel({
  integrations,
  connectionStatus = {},
  onConnect,
  onDisconnect,
  onToggleEnabled,
}: IntegrationCarouselProps) {
  const scrollContainerRef = React.useRef<HTMLDivElement>(null);
  const [isScrollable, setIsScrollable] = React.useState(false);
  const [isAtStart, setIsAtStart] = React.useState(true);
  const [isAtEnd, setIsAtEnd] = React.useState(false);

  React.useEffect(() => {
    const scrollContainer = scrollContainerRef.current;

    if (scrollContainer) {
      const hasScroll =
        scrollContainer.scrollWidth > scrollContainer.clientWidth;
      setIsScrollable(hasScroll);
      
      // Check initial scroll position
      setIsAtStart(scrollContainer.scrollLeft === 0);
      setIsAtEnd(
        scrollContainer.scrollLeft + scrollContainer.clientWidth >=
          scrollContainer.scrollWidth - 1
      );
    }
  }, [integrations]);

  const handleScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const scrollContainer = event.currentTarget;
    setIsAtStart(scrollContainer.scrollLeft === 0);
    setIsAtEnd(
      scrollContainer.scrollLeft + scrollContainer.clientWidth >=
        scrollContainer.scrollWidth - 1 // buffer for precision issues
    );
  };

  const scrollLeft = () => {
    if (scrollContainerRef.current) {
      // Scroll by approximately 3 cards width (280px * 3 + gaps)
      scrollContainerRef.current.scrollBy({
        left: -900,
        behavior: "smooth",
      });
    }
  };

  const scrollRight = () => {
    if (scrollContainerRef.current) {
      // Scroll by approximately 3 cards width (280px * 3 + gaps)
      scrollContainerRef.current.scrollBy({
        left: 900,
        behavior: "smooth",
      });
    }
  };

  return (
    <div className="relative flex items-center gap-4">
      {/* Left Arrow */}
      {isScrollable && !isAtStart && (
        <button
          onClick={scrollLeft}
          className="flex-shrink-0 w-8 h-8 rounded-full bg-neutral-800 hover:bg-neutral-700 flex items-center justify-center transition-colors"
          aria-label="Scroll left"
        >
          <ChevronLeft active={true} />
        </button>
      )}

      {/* Scrollable Container */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex overflow-x-auto gap-4 scrollbar-hide flex-1"
        style={{
          scrollbarWidth: "none", // Firefox
          msOverflowStyle: "none", // IE/Edge
        }}
      >
        {integrations.map((integration) => {
          const status = connectionStatus[integration.id] || { connected: false, enabled: true };
          return (
            <div key={integration.id} className="flex-shrink-0 w-[280px]">
              <IntegrationCard
                {...integration}
                connected={status.connected}
                enabled={status.enabled}
                onConnect={onConnect}
                onDisconnect={onDisconnect}
                onToggleEnabled={onToggleEnabled}
              />
            </div>
          );
        })}
      </div>

      {/* Right Arrow */}
      {isScrollable && !isAtEnd && (
        <button
          onClick={scrollRight}
          className="flex-shrink-0 w-8 h-8 rounded-full bg-neutral-800 hover:bg-neutral-700 flex items-center justify-center transition-colors"
          aria-label="Scroll right"
        >
          <ChevronRight active={true} />
        </button>
      )}
    </div>
  );
}
