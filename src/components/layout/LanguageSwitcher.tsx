import React from "react";
import { useTranslation, type Language } from "../../lib/i18n";
import { SegmentedControl } from "@/components/ui/segmented-control";

const LANGUAGES = [
  { id: "en" as Language, label: "EN" },
  { id: "nl" as Language, label: "NL" },
] as const;

export const LanguageSwitcher: React.FC = () => {
  const { language, setLanguage } = useTranslation();

  return (
    <SegmentedControl
      ariaLabel="Select language"
      size="compact"
      layout="equal"
      variant="subtle"
      className="shrink-0"
      options={LANGUAGES}
      value={language}
      onChange={setLanguage}
    />
  );
};
