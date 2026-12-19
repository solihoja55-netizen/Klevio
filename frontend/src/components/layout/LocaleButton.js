'use client';

import { useLocaleDialog } from '@/context/LocaleChoiceContext';
import { useLocale } from '@/context/LocaleContext';
import { LOCALES } from '@/lib/locales';
import styles from './LocaleButton.module.css';

// Кнопка с глобусом: открывает выбор языка интерфейса. withName — рядом название языка
export function LocaleButton({ withName = false }) {
  const { ui, code } = useLocale();
  const open = useLocaleDialog();
  const { name } = LOCALES.find((item) => item.code === code);

  return (
    <button
      type="button"
      className={`${styles.button} ${withName ? styles.wide : ''}`}
      onClick={open}
      aria-label={`${ui.locale.button}: ${name}`}
      title={ui.locale.button}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <g fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="9" />
          <ellipse cx="12" cy="12" rx="4" ry="9" />
          <path d="M3.500 9h17M3.500 15h17" />
        </g>
      </svg>
      {withName && <span lang={code}>{name}</span>}
    </button>
  );
}
