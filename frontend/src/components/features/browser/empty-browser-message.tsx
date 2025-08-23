import { useTranslation } from "react-i18next";
import { I18nKey } from "#/i18n/declaration";

export function EmptyBrowserMessage() {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col items-center h-full justify-center gap-4 text-muted-foreground">
      <svg width="80" height="80" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className="opacity-50">
        <path fillRule="evenodd" clipRule="evenodd" d="M8 1C4.13401 1 1 4.13401 1 8C1 11.866 4.13401 15 8 15C11.866 15 15 11.866 15 8C15 4.13401 11.866 1 8 1ZM2.5 8C2.5 4.96243 4.96243 2.5 8 2.5V8H2.5ZM8 9.5H2.5C2.5 11.0376 3.46243 13.5 8 13.5V9.5ZM9.5 13.5C11.0376 13.5 13.5 11.0376 13.5 8H9.5V13.5ZM9.5 6.5V2.5C11.0376 2.5 13.5 4.96243 13.5 8H9.5V6.5Z" fill="currentColor"/>
      </svg>
      <div className="text-center">
        <p className="text-sm font-medium">{t(I18nKey.BROWSER$NO_PAGE_LOADED)}</p>
        <p className="text-xs mt-1 text-muted-foreground/70">Agent will navigate to websites as needed</p>
        <p className="text-xs mt-2 text-muted-foreground/50">Default: kooder.dev</p>
      </div>
    </div>
  );
}