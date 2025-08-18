// frontend/src/components/features/chat/generic-event-message.tsx
import React from "react";

interface GenericEventMessageProps {
  title: React.ReactNode;
  details: string | React.ReactNode;
  success?: boolean;
  initiallyExpanded?: boolean;
}

export function GenericEventMessage({
  title,
  details,
  success,
  initiallyExpanded = false,
}: GenericEventMessageProps) {
  const [showDetails, setShowDetails] = React.useState(initiallyExpanded);

  return (
    <div className="flex flex-col gap-2 border-l-2 pl-2 my-2 py-2 border-neutral-300 text-sm w-full">
      <div className="flex items-center gap-2">
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="text-xs font-medium hover:underline"
        >
          {showDetails ? "▼" : "▶"} {title}
        </button>
        {success !== undefined && (
          <span className={success ? "text-green-500" : "text-red-500"}>
            {success ? "✓" : "✗"}
          </span>
        )}
      </div>
      {showDetails && (
        <div className="pl-4 text-xs text-gray-600">
          {details}
        </div>
      )}
    </div>
  );
}