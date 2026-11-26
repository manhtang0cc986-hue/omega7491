import {
  getOrCreateI18n,
  I18n,
  type Language,
  SUPPORTED_LANGUAGES,
} from '@affine/i18n';

export { I18n, SUPPORTED_LANGUAGES };
export { I18nextProvider, useI18n } from '@affine/i18n';
export type { Language };

const STORAGE_KEY = 'affine-admin-i18n-lng';

export function setupI18n() {
  const i18next = getOrCreateI18n();

  const saved = localStorage.getItem(STORAGE_KEY) as Language | null;
  if (saved && SUPPORTED_LANGUAGES[saved]) {
    I18n.changeLanguage(saved).catch(() => {});
  }

  i18next.on('languageChanged', (lng: string) => {
    localStorage.setItem(STORAGE_KEY, lng);
    document.documentElement.lang = lng;
  });

  return i18next;
}
