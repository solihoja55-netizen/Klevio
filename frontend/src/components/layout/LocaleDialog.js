import { useState } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import { useLocale } from '@/context/LocaleContext';
import { LOCALES } from '@/lib/locales';
import styles from './LocaleDialog.module.css';

// Язык находится по своему названию, по английскому, по русскому и по названию на языке страницы
function getSearchText({ code, name }, pageCode, ui) {
  const names = [pageCode, 'en', 'ru'].map((tag) =>
    new Intl.DisplayNames([tag, 'en'], { type: 'language' }).of(code),
  );
  return [name, code, ui.intl?.languages[code], ...names].join(' ');
}

// Окно «Выберите язык». Каждый язык написан на самом себе, язык браузера первый.
// Если при первом заходе окно закрыть, останется язык, на котором уже открыта страница
export function LocaleDialog({ browser, isFirstVisit, isSaving, hasError, onChoose, onClose }) {
  const { ui, code, matches } = useLocale();
  const t = ui.locale;
  const [query, setQuery] = useState('');

  const found = LOCALES.filter((item) => matches(getSearchText(item, code, ui), query.trim())).sort(
    (a, b) => (b.code === browser) - (a.code === browser),
  );

  function close() {
    if (isSaving) {
      return;
    }
    if (isFirstVisit) {
      onChoose(code); // запоминаем, чтобы не спрашивать каждый раз
    } else {
      onClose();
    }
  }

  return (
    <Dialog title={t.title} onClose={close}>
      <Input
        label={t.search}
        hideLabel
        type="search"
        placeholder={t.search}
        maxLength={50}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <ul className={styles.list}>
        {found.map((item) => (
          <li key={item.code}>
            <button
              type="button"
              className={styles.language}
              lang={item.code}
              dir={item.dir ?? 'ltr'}
              aria-pressed={item.code === code}
              disabled={isSaving}
              onClick={() => onChoose(item.code)}
            >
              {item.name}
              {item.code === code && <span aria-hidden="true">✓</span>}
            </button>
          </li>
        ))}
      </ul>
      <p role="status">{found.length === 0 && t.nothing}</p>
      {hasError && (
        <p className={styles.error} role="alert">
          {t.error}
        </p>
      )}
    </Dialog>
  );
}
