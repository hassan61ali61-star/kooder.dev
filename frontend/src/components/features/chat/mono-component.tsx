// frontend/src/components/features/chat/mono-component.tsx
import { ReactNode } from "react";
import EventLogger from "#/utils/event-logger";

const decodeHtmlEntities = (text: string): string => {
  const textarea = document.createElement("textarea");
  textarea.innerHTML = text;
  return textarea.value;
};

function MonoComponent(props: { children?: ReactNode }) {
  const { children } = props;

  const decodeString = (str: string): string => {
    try {
      return decodeHtmlEntities(str);
    } catch (e) {
      EventLogger.error(String(e));
      return str;
    }
  };

  const wrapInStyledSpan = (content: ReactNode) => (
    <span className="font-mono bg-muted/50 px-1.5 py-0.5 rounded text-[11px]">
      {content}
    </span>
  );

  if (Array.isArray(children)) {
    const processedChildren = children.map((child) =>
      typeof child === "string" ? wrapInStyledSpan(decodeString(child)) : child,
    );

    return <strong className="font-mono">{processedChildren}</strong>;
  }

  if (typeof children === "string") {
    return <strong>{wrapInStyledSpan(decodeString(children))}</strong>;
  }

  return <strong className="font-mono">{wrapInStyledSpan(children)}</strong>;
}

export { MonoComponent };