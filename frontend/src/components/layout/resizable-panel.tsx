import React, { CSSProperties, JSX, useEffect, useRef, useState } from 'react';
import { twMerge } from "tailwind-merge";

export enum Orientation {
  HORIZONTAL = "horizontal",
  VERTICAL = "vertical",
}

type ResizablePanelProps = {
  firstChild: React.ReactNode;
  firstClassName: string | undefined;
  secondChild: React.ReactNode;
  secondClassName: string | undefined;
  className: string | undefined;
  orientation: Orientation;
  initialSize: number;
};

export function ResizablePanel({
  firstChild,
  firstClassName,
  secondChild,
  secondClassName,
  className,
  orientation,
  initialSize,
}: ResizablePanelProps): JSX.Element {
  const [firstSize, setFirstSize] = useState<number>(initialSize);
  const [dividerPosition, setDividerPosition] = useState<number | null>(null);
  const firstRef = useRef<HTMLDivElement>(null);
  const isHorizontal = orientation === Orientation.HORIZONTAL;

  useEffect(() => {
    if (dividerPosition == null || !firstRef.current) {
      return undefined;
    }
    const getNewSize = (e: MouseEvent) => {
      const position = isHorizontal ? e.clientX : e.clientY;
      return firstSize + position - dividerPosition;
    };
    const onMouseMove = (e: MouseEvent) => {
      e.preventDefault();
      const newFirstSize = `${getNewSize(e)}px`;
      const { current } = firstRef;
      if (current) {
        if (isHorizontal) {
          current.style.width = newFirstSize;
          current.style.minWidth = newFirstSize;
        } else {
          current.style.height = newFirstSize;
          current.style.minHeight = newFirstSize;
        }
      }
    };
    const onMouseUp = (e: MouseEvent) => {
      e.preventDefault();
      setFirstSize(getNewSize(e));
      setDividerPosition(null);
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
    };
    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
    return () => {
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
    };
  }, [dividerPosition, firstSize, orientation]);

  const onMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    const position = isHorizontal ? e.clientX : e.clientY;
    setDividerPosition(position);
  };

  const getStyleForFirst = () => {
    const style: CSSProperties = { overflow: "hidden", flexShrink: 0 };
    const size = `${firstSize}px`;
    if (isHorizontal) {
      style.width = size;
      style.minWidth = size;
    } else {
      style.height = size;
      style.minHeight = size;
    }
    return style;
  };

  return (
    <div className={twMerge("flex h-full w-full", !isHorizontal && "flex-col", className)}>
      <div
        ref={firstRef}
        className={twMerge("h-full overflow-hidden", firstClassName)}
        style={getStyleForFirst()}
      >
        {firstChild}
      </div>
      <div className="flex items-center justify-center w-2 shrink-0">
        <div
          className={twMerge(
            isHorizontal ? "cursor-ew-resize w-1 h-full" : "cursor-ns-resize h-1 w-full",
            "bg-transparent hover:bg-border/50 transition-colors",
          )}
          onMouseDown={onMouseDown}
        />
      </div>
      <div
        className={twMerge("flex-1 h-full overflow-hidden", secondClassName)}
      >
        {secondChild}
      </div>
    </div>
  );
}