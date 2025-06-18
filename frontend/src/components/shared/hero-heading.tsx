import { useTranslation } from "react-i18next";
import BuildIt from "#/icons/build-it.svg?react";
import { I18nKey } from "#/i18n/declaration";

export function HeroHeading() {
  const { t } = useTranslation();
  return (
    <div className="w-full text-center flex flex-col gap-4 items-center py-4 max-w-xl">
      <h1 className="font-semibold tracking-tighter text-foreground text-3xl sm:text-4xl md:text-5xl">
        {t(I18nKey.LANDING$TITLE)}
      </h1>
    </div>
  );
}