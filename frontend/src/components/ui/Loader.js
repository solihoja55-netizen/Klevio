'use client';

import { useLocale } from '@/context/LocaleContext';
import { useIsSlow } from '@/hooks/useIsSlow';
import styles from './Loader.module.css';

// Пока Loader на экране, мы ждём ответа. Дольше 5 секунд — сервер, скорее всего, спал
export function Loader() {
  const { ui } = useLocale();
  const isSlow = useIsSlow(true);

  return (
    <div className={styles.loader} role="status">
      <span className={styles.dots} aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <strong>{isSlow ? ui.loading.slow : ui.loading.text}</strong>
      {isSlow && <span className={styles.hint}>{ui.loading.slowHint}</span>}
    </div>
  );
}
