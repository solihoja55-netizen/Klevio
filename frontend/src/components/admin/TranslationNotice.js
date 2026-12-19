import { getContentLang } from '@/components/lesson/ContentLanguage';
import { useLocale } from '@/context/LocaleContext';
import { LOCALES } from '@/lib/locales';
import styles from './Admin.module.css';

export function hasOutdated(translations) {
  return translations.some(({ isOutdated }) => isOutdated);
}

// Русский текст изменили после перевода. translations: [{ locale: 'uz', isOutdated: true }]
export function TranslationNotice({ translations }) {
  const { ui, fill } = useLocale();
  if (!hasOutdated(translations)) {
    return null;
  }
  const languages = translations
    .filter(({ isOutdated }) => isOutdated)
    .map(({ locale }) => LOCALES.find(({ code }) => code === locale)?.name ?? locale)
    .join(', ');
  return (
    <div className={styles.notice} role="status">
      <p>⚠️ {fill(ui.admin.translation.outdated, { languages })}</p>
    </div>
  );
}

// Подпись над полями: здесь всегда оригинал, на каком бы языке ни была админ-панель
export function OriginalNote({ track }) {
  const { ui } = useLocale();
  return <p className={styles.soft}>{ui.admin.translation.original[getContentLang({ track })]}</p>;
}
