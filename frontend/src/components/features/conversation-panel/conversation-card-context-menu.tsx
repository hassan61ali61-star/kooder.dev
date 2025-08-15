import React, { useEffect, useRef, useState } from "react";
import { useClickOutsideElement } from "#/hooks/use-click-outside-element";
import { cn } from "#/utils/utils";
import { ContextMenu } from "../context-menu/context-menu";
import { ContextMenuListItem } from "../context-menu/context-menu-list-item";

interface ConversationCardContextMenuProps {
  onClose: () => void;
  onDelete?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  onEdit?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  onDisplayCost?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  onDownloadViaVSCode?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  position?: "top" | "bottom" | "auto";
}

export function ConversationCardContextMenu({
  onClose,
  onDelete,
  onEdit,
  onDisplayCost,
  onDownloadViaVSCode,
  position = "auto",
}: ConversationCardContextMenuProps) {
  const ref = useClickOutsideElement<HTMLUListElement>(onClose);
  const menuRef = useRef<HTMLUListElement>(null);
  const [actualPosition, setActualPosition] = useState<"top" | "bottom">("bottom");

  useEffect(() => {
    if (position === "auto" && menuRef.current) {
      const rect = menuRef.current.getBoundingClientRect();
      const parentRect = menuRef.current.offsetParent?.getBoundingClientRect();
      
      if (parentRect) {
        // Check if menu would overflow at the bottom
        const wouldOverflowBottom = rect.bottom > parentRect.bottom;
        // Check if there's enough space at the top
        const hasSpaceTop = rect.top - rect.height > parentRect.top;
        
        if (wouldOverflowBottom && hasSpaceTop) {
          setActualPosition("top");
        } else {
          setActualPosition("bottom");
        }
      }
    } else if (position !== "auto") {
      setActualPosition(position);
    }
  }, [position]);

  const finalPosition = position === "auto" ? actualPosition : position;

  return (
    <ContextMenu
      ref={(el) => {
        // Handle both refs
        if (typeof ref === 'function') {
          ref(el);
        } else if (ref) {
          ref.current = el;
        }
        if (menuRef) {
          menuRef.current = el;
        }
      }}
      testId="context-menu"
      className={cn(
        "right-0 absolute z-50",
        finalPosition === "top" ? "bottom-full mb-1" : "top-full mt-1",
        "bg-background border border-border rounded-md shadow-lg",
        "min-w-[160px]"
      )}
      style={{
        backgroundColor: 'hsl(var(--background))',
        backdropFilter: 'blur(8px)',
      }}
    >
      {onDelete && (
        <ContextMenuListItem testId="delete-button" onClick={onDelete}>
          Delete
        </ContextMenuListItem>
      )}
      {onEdit && (
        <ContextMenuListItem testId="edit-button" onClick={onEdit}>
          Edit Title
        </ContextMenuListItem>
      )}
      {onDownloadViaVSCode && (
        <ContextMenuListItem
          testId="download-vscode-button"
          onClick={onDownloadViaVSCode}
        >
          Download via VS Code
        </ContextMenuListItem>
      )}
      {onDisplayCost && (
        <ContextMenuListItem
          testId="display-cost-button"
          onClick={onDisplayCost}
        >
          Display Cost
        </ContextMenuListItem>
      )}
    </ContextMenu>
  );
}