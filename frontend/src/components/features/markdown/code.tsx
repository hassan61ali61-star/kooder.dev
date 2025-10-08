import React from "react";
import { ExtraProps } from "react-markdown";

// Lazy load syntax highlighter to reduce initial bundle size
const SyntaxHighlighter = React.lazy(() =>
  import("react-syntax-highlighter").then((mod) => ({
    default: mod.Prism,
  }))
);

const vscDarkPlusLoader = React.lazy(() =>
  import("react-syntax-highlighter/dist/esm/styles/prism").then((mod) => ({
    default: () => mod.vscDarkPlus,
  }))
);

// See https://github.com/remarkjs/react-markdown?tab=readme-ov-file#use-custom-components-syntax-highlight

/**
 * Component to render code blocks in markdown.
 * Optimized with lazy loading and suspense for better performance.
 */
export function code({
  children,
  className,
}: React.ClassAttributes<HTMLElement> &
  React.HTMLAttributes<HTMLElement> &
  ExtraProps) {
  const match = /language-(\w+)/.exec(className || ""); // get the language

  if (!match) {
    const isMultiline = String(children).includes("\n");

    if (!isMultiline) {
      return (
        <code
          className={className}
          style={{
            backgroundColor: "#2a3038",
            padding: "0.2em 0.4em",
            borderRadius: "4px",
            color: "#e6edf3",
            border: "1px solid #30363d",
          }}
        >
          {children}
        </code>
      );
    }

    return (
      <pre
        style={{
          backgroundColor: "#2a3038",
          padding: "1em",
          borderRadius: "4px",
          color: "#e6edf3",
          border: "1px solid #30363d",
          overflow: "auto",
        }}
      >
        <code className={className}>{String(children).replace(/\n$/, "")}</code>
      </pre>
    );
  }

  // Use Suspense for lazy-loaded syntax highlighter
  return (
    <React.Suspense
      fallback={
        <pre
          style={{
            backgroundColor: "#2a3038",
            padding: "1em",
            borderRadius: "4px",
            color: "#e6edf3",
            border: "1px solid #30363d",
            overflow: "auto",
          }}
        >
          <code className={className}>{String(children).replace(/\n$/, "")}</code>
        </pre>
      }
    >
      <SyntaxHighlighterWrapper language={match?.[1]}>
        {String(children).replace(/\n$/, "")}
      </SyntaxHighlighterWrapper>
    </React.Suspense>
  );
}

// Wrapper component to handle the async style loading
const SyntaxHighlighterWrapper = React.memo(
  ({ children, language }: { children: string; language: string }) => {
    const [style, setStyle] = React.useState<any>(null);

    React.useEffect(() => {
      import("react-syntax-highlighter/dist/esm/styles/prism").then((mod) => {
        setStyle(mod.vscDarkPlus);
      });
    }, []);

    if (!style) {
      return (
        <pre
          style={{
            backgroundColor: "#2a3038",
            padding: "1em",
            borderRadius: "4px",
            color: "#e6edf3",
            border: "1px solid #30363d",
            overflow: "auto",
          }}
        >
          <code>{children}</code>
        </pre>
      );
    }

    return (
      <SyntaxHighlighter
        className="rounded-lg"
        style={style}
        language={language}
        PreTag="div"
      >
        {children}
      </SyntaxHighlighter>
    );
  }
);
