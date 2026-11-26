import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@affine/admin/components/ui/select';
import { I18n, SUPPORTED_LANGUAGES, useI18n } from '@affine/admin/i18n';
import { useCallback } from 'react';

export function LanguageSwitcher({
  isCollapsed,
}: {
  isCollapsed?: boolean;
}) {
  const i18n = useI18n();
  const current = i18n.language || 'en';

  const onChange = useCallback((value: string) => {
    I18n.changeLanguage(value).catch(() => {});
  }, []);

  if (isCollapsed) {
    return null;
  }

  return (
    <Select value={current} onValueChange={onChange}>
      <SelectTrigger
        className="h-8 w-full text-xs"
        aria-label="Language"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {Object.entries(SUPPORTED_LANGUAGES).map(([key, info]) => (
          <SelectItem key={key} value={key}>
            {info.flagEmoji} {info.originalName}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
