import { useTranslation } from "react-i18next";
import { I18nKey } from "#/i18n/declaration";

export function HeroHeading() {
  const { t } = useTranslation();
  return (
    <div className="w-full text-center flex flex-col gap-4 items-center py-4 max-w-xl">
      <h1 className="font-semibold tracking-tighter text-foreground text-[29px] sm:text-[32px] md:text-[46px] text-pretty">
        {t(I18nKey.LANDING$TITLE)}
      </h1>
      <p className="mx-4 text-sm flex flex-col gap-2">
        Build anything with AI-powered coding assistance
      </p>
    </div>
  );
}