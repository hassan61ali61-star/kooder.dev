// frontend/src/components/features/browser/browser.tsx
import { useSelector } from "react-redux";
import { RootState } from "#/store";
import { BrowserSnapshot } from "./browser-snapshot";
import { EmptyBrowserMessage } from "./empty-browser-message";

export function BrowserPanel() {
  const { url, screenshotSrc } = useSelector(
    (state: RootState) => state.browser,
  );

  const imgSrc =
    screenshotSrc && screenshotSrc.startsWith("data:image/png;base64,")
      ? screenshotSrc
      : `data:image/png;base64,${screenshotSrc || ""}`;

  return (
    <div className="h-full w-full flex flex-col bg-background">
      {/* URL Bar */}
      <div className="flex items-center gap-2 px-3 py-2 border-b border-border bg-muted/50">
        <div className="flex items-center gap-1">
          {/* Navigation buttons */}
          <button className="p-1 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground" disabled>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path fillRule="evenodd" clipRule="evenodd" d="M9.53033 2.21968L9 1.68935L7.93934 2.75001L8.46967 3.28034L12.1893 7.00001H1.75H1V8.00001H1.75H12.1893L8.46967 11.7197L7.93934 12.25L9 13.3107L9.53033 12.7803L14.0303 8.28034C14.3232 7.98745 14.3232 7.51257 14.0303 7.21968L9.53033 2.21968Z" fill="currentColor" transform="rotate(180 8 8)"/>
            </svg>
          </button>
          <button className="p-1 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground" disabled>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path fillRule="evenodd" clipRule="evenodd" d="M9.53033 2.21968L9 1.68935L7.93934 2.75001L8.46967 3.28034L12.1893 7.00001H1.75H1V8.00001H1.75H12.1893L8.46967 11.7197L7.93934 12.25L9 13.3107L9.53033 12.7803L14.0303 8.28034C14.3232 7.98745 14.3232 7.51257 14.0303 7.21968L9.53033 2.21968Z" fill="currentColor"/>
            </svg>
          </button>
          <button className="p-1 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path fillRule="evenodd" clipRule="evenodd" d="M8 2.5C4.96243 2.5 2.5 4.96243 2.5 8C2.5 11.0376 4.96243 13.5 8 13.5C11.0376 13.5 13.5 11.0376 13.5 8C13.5 7.16745 13.3234 6.37483 13.0036 5.65467L14.2662 4.39206C14.7358 5.47702 15 6.70707 15 8C15 11.866 11.866 15 8 15C4.13401 15 1 11.866 1 8C1 4.13401 4.13401 1 8 1C9.29293 1 10.523 1.26425 11.608 1.73382L10.3454 2.99643C9.62517 2.67657 8.83255 2.5 8 2.5Z" fill="currentColor"/>
              <path d="M14.5 2.5L8 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </button>
        </div>
        
        {/* URL Display */}
        <div className="flex-1 px-3 py-1 bg-background rounded-md border border-border">
          <div className="flex items-center gap-2">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-muted-foreground flex-shrink-0">
              <path fillRule="evenodd" clipRule="evenodd" d="M8 2C4.68629 2 2 4.68629 2 8C2 11.3137 4.68629 14 8 14C11.3137 14 14 11.3137 14 8C14 4.68629 11.3137 2 8 2ZM0.5 8C0.5 3.85786 3.85786 0.5 8 0.5C12.1421 0.5 15.5 3.85786 15.5 8C15.5 12.1421 12.1421 15.5 8 15.5C3.85786 15.5 0.5 12.1421 0.5 8Z" fill="currentColor"/>
              <path d="M8 3.5V8L11 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
            <span className="text-sm text-foreground truncate">
              {url || "No page loaded"}
            </span>
          </div>
        </div>
        
        {/* Additional controls */}
        <button className="p-1 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="8" cy="8" r="1.5" fill="currentColor"/>
            <circle cx="8" cy="3" r="1.5" fill="currentColor"/>
            <circle cx="8" cy="13" r="1.5" fill="currentColor"/>
          </svg>
        </button>
      </div>
      
      {/* Browser content */}
      <div className="flex-1 overflow-auto custom-scrollbar bg-muted/30">
        {screenshotSrc ? (
          <BrowserSnapshot src={imgSrc} />
        ) : (
          <EmptyBrowserMessage />
        )}
      </div>
    </div>
  );
}