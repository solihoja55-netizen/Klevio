'use client';

import { useIsSlow } from '@/hooks/useIsSlow';
import ru from '@/locales/ru.json';
import styles from './Loader.module.css';

// Пока Loader на экране, мы ждём ответа. Дольше 5 секунд — сервер, скорее всего, спал
export function Loader() {
  const isSlow = useIsSlow(true);

  return (
    <div className={styles.loader} role="status">
      <span className={styles.dots} aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <strong>{isSlow ? ru.loading.slow : ru.loading.text}</strong>
      {isSlow && <span className={styles.hint}>{ru.loading.slowHint}</span>}
    </div>
  );
}
